// Verdant Acres — everything the player sees.
// Pure canvas drawing from the world state: grass and soil, crops drawn
// shape by shape for each growth stage, the gardener, the well, the
// shop panel with the season calendar, and the toolbar. While drawing,
// it also records the clickable rectangles the input layer hit-tests.

import { CROPS, CROP_ORDER, SEASONS, SEASON_ORDER, TOOLS, CAN_CAPACITY } from './config.js';
import { COLS, ROWS, seasonOf, seasonDay, stageOf, scoreOf, makeRng } from './world.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;

// Field geometry, shared with the input layer.
export const FIELD = { x: 36, y: 168, plot: 118, gap: 10 };
export const WELL = { x: 762, y: 108, r: 27 };
export const PANEL = { x: 820, y: 76, w: 424, h: 594 };
export const BAR = { y: 692, h: 92 };

export function plotRect(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return {
    x: FIELD.x + col * (FIELD.plot + FIELD.gap),
    y: FIELD.y + row * (FIELD.plot + FIELD.gap),
    w: FIELD.plot,
    h: FIELD.plot,
  };
}

// Clickable regions for the current frame, rebuilt by every render.
export const uiRects = [];
function hit(x, y, w, h, action, data) {
  uiRects.push({ x, y, w, h, action, data });
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function text(g, str, x, y, size, color, align = 'left', weight = 600) {
  g.fillStyle = color;
  g.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(str, x, y);
}

// Ambient particles (petals, sparkles, leaves, snow) with fixed seeds,
// so a staged scene looks the same in every render.
const PARTICLES = [];
{
  const rng = makeRng(777);
  for (let i = 0; i < 42; i++) {
    PARTICLES.push({ x: rng() * VIEW_W, y: rng() * VIEW_H, s: 0.5 + rng(), o: rng() * 100 });
  }
}

function drawParticles(g, state, t) {
  const kind = SEASONS[seasonOf(state)].particle;
  for (const p of PARTICLES) {
    const y = (p.y + t * 14 * p.s + p.o) % VIEW_H;
    const x = p.x + Math.sin(t * 0.7 + p.o) * 12;
    if (kind === 'snow') {
      g.fillStyle = 'rgba(255,255,255,0.85)';
      g.beginPath(); g.arc(x, y, 2.4 * p.s, 0, Math.PI * 2); g.fill();
    } else if (kind === 'petal') {
      g.fillStyle = 'rgba(255,170,200,0.75)';
      g.beginPath(); g.ellipse(x, y, 5 * p.s, 3 * p.s, p.o, 0, Math.PI * 2); g.fill();
    } else if (kind === 'leaf') {
      g.fillStyle = 'rgba(230,130,40,0.7)';
      g.beginPath(); g.ellipse(x, y, 5.5 * p.s, 3 * p.s, p.o + t, 0, Math.PI * 2); g.fill();
    } else {
      g.fillStyle = 'rgba(255,240,170,0.8)';
      g.fillRect(x, y, 2.6 * p.s, 2.6 * p.s);
    }
  }
}

function drawBackground(g, state, t) {
  const season = SEASONS[seasonOf(state)];
  g.fillStyle = season.grass;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  // Mown stripes so the lawn reads as a garden, not a void.
  g.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 8; i++) if (i % 2 === 0) g.fillRect(i * 160, 0, 160, VIEW_H);
  g.fillStyle = season.tint;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  // A low fence along the top of the field, stopping before the well.
  g.fillStyle = '#8a6844';
  g.fillRect(FIELD.x - 12, FIELD.y - 26, 692, 8);
  for (let x = FIELD.x - 6; x < FIELD.x + 692; x += 42) {
    g.fillRect(x, FIELD.y - 34, 7, 24);
  }
  drawParticles(g, state, t);
}

// ---- crops, drawn per type and stage --------------------------------

function leafBlob(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x - r * 0.7, y, r, r * 0.55, -0.5, 0, Math.PI * 2);
  g.ellipse(x + r * 0.7, y, r, r * 0.55, 0.5, 0, Math.PI * 2);
  g.ellipse(x, y - r * 0.5, r, r * 0.55, 0, 0, Math.PI * 2);
  g.fill();
}

function drawCrop(g, plot, cx, cy) {
  const stage = stageOf(plot);
  if (!stage) return;
  if (stage === 'seed') {
    g.fillStyle = '#3d2b18';
    for (const [dx, dy] of [[-16, -6], [0, 4], [16, -6], [-8, 12], [10, 12]]) {
      g.beginPath(); g.ellipse(cx + dx, cy + dy, 4.5, 3, 0.4, 0, Math.PI * 2); g.fill();
    }
    return;
  }
  if (stage === 'withered') {
    g.strokeStyle = '#7a6a42';
    g.lineWidth = 3;
    for (const dx of [-14, 0, 14]) {
      g.beginPath(); g.moveTo(cx + dx, cy + 16);
      g.quadraticCurveTo(cx + dx + 6, cy, cx + dx + 12, cy + 8); g.stroke();
    }
    leafBlob(g, cx, cy + 14, 12, '#9a8a58');
    return;
  }
  const f = stage === 'mature' ? 1 : stage === 'sprout' ? 0.35 : 0.7;
  if (plot.crop === 'carrot') {
    const h = 14 + 26 * f;
    g.strokeStyle = '#3f8f3a';
    g.lineWidth = 3.5;
    for (const dx of [-12, 0, 12]) {
      g.beginPath(); g.moveTo(cx + dx, cy + 14);
      g.quadraticCurveTo(cx + dx * 1.4, cy + 14 - h * 0.6, cx + dx * 1.7, cy + 14 - h); g.stroke();
    }
    if (stage === 'mature') {
      g.fillStyle = '#e8762a';
      g.beginPath(); g.ellipse(cx, cy + 16, 7, 4.5, 0, 0, Math.PI * 2); g.fill();
    }
  } else if (plot.crop === 'strawberry') {
    leafBlob(g, cx, cy + 8, 13 + 12 * f, '#2f7d33');
    if (stage !== 'sprout') {
      g.fillStyle = '#ffffff';
      for (const dx of [-12, 10]) { g.beginPath(); g.arc(cx + dx, cy - 2, 3, 0, Math.PI * 2); g.fill(); }
    }
    if (stage === 'mature') {
      g.fillStyle = '#d92b3a';
      for (const [dx, dy] of [[-14, 10], [0, 14], [14, 8]]) {
        g.beginPath(); g.ellipse(cx + dx, cy + dy, 5.5, 7, 0, 0, Math.PI * 2); g.fill();
      }
    }
  } else if (plot.crop === 'tomato') {
    leafBlob(g, cx, cy + 4, 15 + 15 * f, '#2c6e2e');
    leafBlob(g, cx, cy - 10 * f, 11 + 10 * f, '#37913c');
    if (stage === 'mature') {
      g.fillStyle = '#d63a2a';
      for (const [dx, dy] of [[-13, 6], [2, 12], [13, 0], [-4, -4]]) {
        g.beginPath(); g.arc(cx + dx, cy + dy, 6.5, 0, Math.PI * 2); g.fill();
      }
    } else if (stage === 'growing') {
      g.fillStyle = '#8fce62';
      for (const [dx, dy] of [[-10, 4], [10, 8]]) { g.beginPath(); g.arc(cx + dx, cy + dy, 4.5, 0, Math.PI * 2); g.fill(); }
    }
  } else if (plot.crop === 'sunflower') {
    const h = 22 + 44 * f;
    g.strokeStyle = '#35702f';
    g.lineWidth = 4.5;
    g.beginPath(); g.moveTo(cx, cy + 18); g.lineTo(cx, cy + 18 - h); g.stroke();
    leafBlob(g, cx, cy + 12, 11, '#2f7d33');
    if (stage === 'mature') {
      g.fillStyle = '#f7b731';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        g.beginPath();
        g.ellipse(cx + Math.cos(a) * 11, cy + 18 - h + Math.sin(a) * 11, 7, 4, a, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = '#6d4c1e';
      g.beginPath(); g.arc(cx, cy + 18 - h, 9, 0, Math.PI * 2); g.fill();
    } else {
      leafBlob(g, cx, cy + 18 - h, 8, '#57a047');
    }
  } else if (plot.crop === 'pumpkin') {
    g.strokeStyle = '#3c7a34';
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(cx - 22, cy + 14);
    g.quadraticCurveTo(cx, cy + 2, cx + 22, cy + 14); g.stroke();
    leafBlob(g, cx - 10, cy + 8, 12 + 8 * f, '#2f7d33');
    leafBlob(g, cx + 12, cy + 10, 10 + 7 * f, '#37913c');
    if (stage === 'mature') {
      g.fillStyle = '#e07b24';
      g.beginPath(); g.ellipse(cx, cy + 10, 19, 14, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#b85f16';
      g.lineWidth = 2;
      for (const dx of [-9, 0, 9]) {
        g.beginPath(); g.ellipse(cx + dx, cy + 10, 5, 13, 0, 0, Math.PI * 2); g.stroke();
      }
      g.fillStyle = '#4a7023';
      g.fillRect(cx - 2.5, cy - 8, 5, 7);
    } else if (stage === 'growing') {
      g.fillStyle = '#a8c256';
      g.beginPath(); g.ellipse(cx, cy + 12, 9, 7, 0, 0, Math.PI * 2); g.fill();
    }
  }
  if (plot.fed && stage !== 'mature') {
    text(g, '+', cx + 24, cy - 20, 17, '#ffe066', 'center', 800);
  }
}

function drawPlot(g, state, index) {
  const plot = state.plots[index];
  const { x, y, w, h } = plotRect(index);
  const cx = x + w / 2;
  const cy = y + h / 2;
  if (!plot.tilled) {
    g.fillStyle = 'rgba(0,0,0,0.10)';
    roundRect(g, x + 3, y + 3, w - 6, h - 6, 10); g.fill();
  } else {
    // Moisture shows as soil darkness: soaked is near-black, dry is pale.
    const m = plot.moisture / 100;
    const r = Math.round(146 - 62 * m);
    const gg = Math.round(104 - 44 * m);
    const b = Math.round(62 - 28 * m);
    g.fillStyle = `rgb(${r},${gg},${b})`;
    roundRect(g, x + 3, y + 3, w - 6, h - 6, 10); g.fill();
    g.strokeStyle = 'rgba(70,45,20,0.55)';
    g.lineWidth = 2;
    for (let i = 1; i <= 3; i++) {
      g.beginPath(); g.moveTo(x + 12, y + i * (h / 4)); g.lineTo(x + w - 12, y + i * (h / 4)); g.stroke();
    }
    if (plot.moisture > 78) {
      g.fillStyle = 'rgba(255,255,255,0.5)';
      for (const [dx, dy] of [[-30, -28], [26, -34], [8, 30]]) g.fillRect(cx + dx, cy + dy, 3, 3);
    }
  }
  if (plot.weed) {
    g.strokeStyle = '#4d7c2a';
    g.lineWidth = 3;
    for (const dx of [-14, -4, 6, 15]) {
      g.beginPath(); g.moveTo(cx + dx, cy + 18);
      g.quadraticCurveTo(cx + dx - 5, cy - 4, cx + dx - 9, cy - 14); g.stroke();
    }
    text(g, 'weed', cx, cy + 30, 12, '#2c4d16', 'center', 700);
  }
  drawCrop(g, plot, cx, cy);
  const stage = stageOf(plot);
  if (stage === 'mature') {
    g.strokeStyle = '#ffd93b';
    g.lineWidth = 3;
    roundRect(g, x + 5, y + 5, w - 10, h - 10, 9); g.stroke();
  }
  hit(x, y, w, h, 'plot', index);
}

// ---- characters and furniture ----------------------------------------

function drawGardener(g, state) {
  const { x, y } = state.gardener;
  g.fillStyle = 'rgba(0,0,0,0.18)';
  g.beginPath(); g.ellipse(x, y + 26, 17, 6, 0, 0, Math.PI * 2); g.fill();
  // Boots and overalls.
  g.fillStyle = '#3b5bdb';
  g.fillRect(x - 10, y + 2, 8, 22);
  g.fillRect(x + 2, y + 2, 8, 22);
  g.fillStyle = '#5b3a1e';
  g.fillRect(x - 11, y + 22, 10, 5);
  g.fillRect(x + 1, y + 22, 10, 5);
  // Shirt and arms.
  g.fillStyle = '#e05252';
  roundRect(g, x - 12, y - 18, 24, 24, 7); g.fill();
  g.strokeStyle = '#e05252';
  g.lineWidth = 6;
  g.beginPath(); g.moveTo(x - 12, y - 12); g.lineTo(x - 20, y + 4); g.stroke();
  g.beginPath(); g.moveTo(x + 12, y - 12); g.lineTo(x + 21, y + 2); g.stroke();
  // Head and straw hat.
  g.fillStyle = '#f2c79b';
  g.beginPath(); g.arc(x, y - 26, 10, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e8c766';
  g.beginPath(); g.ellipse(x, y - 31, 17, 5.5, 0, 0, Math.PI * 2); g.fill();
  g.fillRect(x - 8, y - 38, 16, 8);
  // The tool in hand.
  g.fillStyle = '#20242a';
  if (state.tool === 'water') {
    g.fillStyle = '#4dabf7';
    roundRect(g, x + 16, y - 6, 16, 12, 4); g.fill();
    g.fillRect(x + 30, y - 9, 7, 4);
  } else if (state.tool === 'hoe') {
    g.strokeStyle = '#8a6844';
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(x + 14, y - 14); g.lineTo(x + 24, y + 8); g.stroke();
    g.fillStyle = '#9aa5b1';
    g.fillRect(x + 20, y - 18, 10, 6);
  } else if (state.tool === 'seed') {
    g.fillStyle = '#f2d38a';
    roundRect(g, x + 15, y - 8, 13, 15, 3); g.fill();
  } else if (state.tool === 'harvest') {
    g.fillStyle = '#ffd93b';
    roundRect(g, x + 15, y - 8, 15, 13, 4); g.fill();
  } else {
    g.fillStyle = '#6d4c1e';
    roundRect(g, x + 15, y - 8, 13, 13, 5); g.fill();
  }
}

function drawWell(g, state) {
  const { x, y, r } = WELL;
  g.fillStyle = '#868e96';
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#3b6ea5';
  g.beginPath(); g.arc(x, y, r - 7, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.55)';
  g.beginPath(); g.ellipse(x - 6, y - 6, 8, 4.5, -0.5, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#5b3a1e';
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(x - r - 6, y - r - 16); g.lineTo(x, y - r - 30); g.lineTo(x + r + 6, y - r - 16); g.stroke();
  text(g, 'WELL', x, y + r + 13, 12, '#22354a', 'center', 800);
  text(g, `can ${state.can}/${CAN_CAPACITY}`, x, y + r + 29, 12, '#22354a', 'center', 600);
  hit(x - r - 8, y - r - 32, (r + 8) * 2, (r + 20) * 2, 'well');
}

function drawScarecrow(g) {
  // Perched on the fence line at the field's top-left corner.
  const x = 58;
  const y = 128;
  g.strokeStyle = '#6d4c1e';
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x, y + 14); g.stroke();
  g.beginPath(); g.moveTo(x - 17, y - 18); g.lineTo(x + 17, y - 18); g.stroke();
  g.fillStyle = '#7a9e43';
  roundRect(g, x - 9, y - 30, 18, 24, 5); g.fill();
  g.fillStyle = '#f2c79b';
  g.beginPath(); g.arc(x, y - 37, 8, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e8c766';
  g.beginPath(); g.ellipse(x, y - 41, 13, 4, 0, 0, Math.PI * 2); g.fill();
}

// ---- header, panel, toolbar ------------------------------------------

function drawHeader(g, state) {
  g.fillStyle = 'rgba(24,32,24,0.78)';
  roundRect(g, 24, 12, 700, 52, 12); g.fill();
  text(g, 'VERDANT ACRES', 44, 38, 24, '#ffe066', 'left', 800);
  const season = SEASONS[seasonOf(state)];
  text(g, `${season.label} · Day ${state.day} of 28 · Year ${state.year}`, 300, 38, 19, '#ffffff');
  text(g, `${state.coins} coins`, 700, 38, 19, state.flash > 0 ? '#ff8787' : '#ffd93b', 'right', 800);
}

function drawPanel(g, state) {
  const { x, y, w, h } = PANEL;
  g.fillStyle = 'rgba(252,250,240,0.96)';
  roundRect(g, x, y, w, h, 14); g.fill();
  g.strokeStyle = '#b09a6a';
  g.lineWidth = 2;
  roundRect(g, x, y, w, h, 14); g.stroke();
  let cy = y + 26;
  text(g, 'SEASON CALENDAR', x + 20, cy, 15, '#5b4a22', 'left', 800);
  cy += 26;
  SEASON_ORDER.forEach((key, i) => {
    const bx = x + 20 + i * 99;
    const active = seasonOf(state) === key;
    g.fillStyle = active ? '#ffd93b' : '#e8e2cf';
    roundRect(g, bx, cy - 14, 90, 28, 8); g.fill();
    text(g, SEASONS[key].label, bx + 45, cy, 13.5, '#3d3418', 'center', active ? 800 : 600);
  });
  cy += 24;
  const sd = seasonDay(state);
  for (let d = 1; d <= 7; d++) {
    g.fillStyle = d < sd ? '#8fce62' : d === sd ? '#e8762a' : '#d8d2ba';
    g.beginPath(); g.arc(x + 32 + (d - 1) * 26, cy, 7, 0, Math.PI * 2); g.fill();
  }
  text(g, `day ${sd} of ${SEASONS[seasonOf(state)].label}`, x + 240, cy, 13.5, '#5b4a22');
  cy += 34;
  g.fillStyle = '#d8d2ba';
  g.fillRect(x + 16, cy - 2, w - 32, 2);
  cy += 18;
  text(g, 'SEED SHOP — click a row to select, BUY to stock up', x + 20, cy, 13.5, '#5b4a22', 'left', 800);
  cy += 12;
  for (const key of CROP_ORDER) {
    cy += 46;
    const crop = CROPS[key];
    const selected = state.selectedSeed === key;
    g.fillStyle = selected ? '#fff3bf' : '#f4f0dd';
    roundRect(g, x + 14, cy - 19, w - 28, 38, 8); g.fill();
    if (selected) { g.strokeStyle = '#e8a13a'; g.lineWidth = 2; roundRect(g, x + 14, cy - 19, w - 28, 38, 8); g.stroke(); }
    text(g, crop.label, x + 26, cy - 6, 15, '#2e2a18', 'left', 700);
    text(g, `sells ${crop.sellPrice} · ${crop.growHours}h · best in ${crop.bestSeason}`, x + 26, cy + 11, 11.5, '#7a6c42');
    text(g, `have ${state.seeds[key]}`, x + 252, cy, 14, '#2e2a18', 'center', 700);
    g.fillStyle = state.coins >= crop.seedPrice ? '#2f9e44' : '#adb5bd';
    roundRect(g, x + w - 118, cy - 14, 92, 28, 8); g.fill();
    text(g, `BUY ${crop.seedPrice}c`, x + w - 72, cy, 13.5, '#ffffff', 'center', 800);
    hit(x + 14, cy - 19, w - 146, 38, 'seedRow', key);
    hit(x + w - 118, cy - 14, 92, 28, 'buy', key);
  }
  cy += 40;
  g.fillStyle = '#d8d2ba';
  g.fillRect(x + 16, cy - 2, w - 32, 2);
  cy += 20;
  text(g, 'HARVEST BASKET', x + 20, cy, 15, '#5b4a22', 'left', 800);
  cy += 24;
  const parts = CROP_ORDER.filter((k) => state.produce[k] > 0).map((k) => `${CROPS[k].label} ×${state.produce[k]}`);
  text(g, parts.length ? parts.join('   ') : 'empty — harvest a golden-outlined crop', x + 20, cy, 13.5, '#2e2a18');
  cy += 28;
  g.fillStyle = '#e8762a';
  roundRect(g, x + 14, cy - 17, 190, 34, 9); g.fill();
  text(g, 'SELL PRODUCE', x + 109, cy, 14.5, '#ffffff', 'center', 800);
  hit(x + 14, cy - 17, 190, 34, 'sell');
  text(g, `compost ×${state.fertilizer}`, x + 232, cy, 14, '#2e2a18', 'left', 700);
  cy += 34;
  text(g, `score ${scoreOf(state)} · planted ${state.stats.planted} · picked ${state.stats.harvested}`, x + 20, cy, 13, '#7a6c42');
}

function drawToolbar(g, state) {
  g.fillStyle = 'rgba(24,32,24,0.85)';
  roundRect(g, 24, BAR.y, 1232, BAR.h, 14); g.fill();
  TOOLS.forEach((tool, i) => {
    const bx = 40 + i * 168;
    const active = state.tool === tool.id;
    g.fillStyle = active ? '#ffd93b' : '#3a453a';
    roundRect(g, bx, BAR.y + 14, 156, 44, 9); g.fill();
    const label = tool.id === 'seed' ? `Seeds: ${CROPS[state.selectedSeed].label}` : tool.label;
    text(g, `${tool.key} ${label}`, bx + 78, BAR.y + 36, 14.5, active ? '#2e2a18' : '#e8f0e8', 'center', 800);
    hit(bx, BAR.y + 14, 156, 44, 'tool', tool.id);
  });
  const tone = state.messageTone === 'warn' ? '#ffa8a8' : '#d3f9d8';
  text(g, state.message, 40, BAR.y + 76, 14.5, tone);
  text(g, 'WASD/arrows: stroll · click: use tool · R: restart', 1216, BAR.y + 76, 12.5, '#9fb3a0', 'right', 600);
}

// ---- full screens ------------------------------------------------------

function drawTitle(g, state, t) {
  drawBackground(g, state, t);
  g.fillStyle = 'rgba(20,30,18,0.55)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  text(g, 'VERDANT ACRES', VIEW_W / 2, 240, 84, '#ffe066', 'center', 800);
  text(g, 'a small garden, four seasons, one harvest festival', VIEW_W / 2, 300, 24, '#ffffff', 'center', 600);
  const lines = [
    'Till the soil, plant seeds, keep them watered, and pick each crop while it glows gold.',
    'Every crop has a favourite season — and one it hates. The calendar is on the right.',
    'Sell at the basket, buy better seeds, and turn withered crops into compost.',
    'Tools: 1 hoe · 2 seeds · 3 watering can · 4 harvest · 5 compost. Refill the can at the well.',
  ];
  lines.forEach((line, i) => text(g, line, VIEW_W / 2, 372 + i * 34, 18, '#e8f0e8', 'center', 600));
  g.fillStyle = '#2f9e44';
  roundRect(g, VIEW_W / 2 - 130, 540, 260, 58, 12); g.fill();
  text(g, 'START GARDENING', VIEW_W / 2, 569, 20, '#ffffff', 'center', 800);
  hit(VIEW_W / 2 - 130, 540, 260, 58, 'start');
}

function drawSummary(g, state) {
  drawBackground(g, state, 0);
  g.fillStyle = 'rgba(20,30,18,0.6)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  text(g, 'THE HARVEST FESTIVAL', VIEW_W / 2, 220, 54, '#ffe066', 'center', 800);
  text(g, `Year ${state.year - 1} is done. The village weighs your baskets and counts your coins.`, VIEW_W / 2, 280, 20, '#ffffff', 'center', 600);
  const rows = [
    `Coins earned from selling: ${state.stats.earned}`,
    `Crops planted: ${state.stats.planted} · Crops harvested: ${state.stats.harvested}`,
    `Coins in purse: ${state.coins}`,
    `FINAL SCORE: ${scoreOf(state)}`,
  ];
  rows.forEach((line, i) => text(g, line, VIEW_W / 2, 350 + i * 40, i === 3 ? 28 : 20, i === 3 ? '#ffd93b' : '#e8f0e8', 'center', i === 3 ? 800 : 600));
  g.fillStyle = '#2f9e44';
  roundRect(g, VIEW_W / 2 - 270, 540, 250, 54, 12); g.fill();
  text(g, 'KEEP GOING (C)', VIEW_W / 2 - 145, 567, 17, '#ffffff', 'center', 800);
  hit(VIEW_W / 2 - 270, 540, 250, 54, 'continue');
  g.fillStyle = '#5c6b5c';
  roundRect(g, VIEW_W / 2 + 20, 540, 250, 54, 12); g.fill();
  text(g, 'NEW GARDEN (R)', VIEW_W / 2 + 145, 567, 17, '#ffffff', 'center', 800);
  hit(VIEW_W / 2 + 20, 540, 250, 54, 'restart');
}

// The one entry point the game loop calls each frame.
export function render(g, state, t) {
  uiRects.length = 0;
  if (state.screen === 'title') { drawTitle(g, state, t); return; }
  if (state.screen === 'summary') { drawSummary(g, state); return; }
  drawBackground(g, state, t);
  drawHeader(g, state);
  drawWell(g, state);
  for (let i = 0; i < state.plots.length; i++) drawPlot(g, state, i);
  drawScarecrow(g);
  drawGardener(g, state);
  drawPanel(g, state);
  drawToolbar(g, state);
}
