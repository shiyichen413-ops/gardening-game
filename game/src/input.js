// Verdant Acres — mouse and keyboard.
// Clicks are resolved against the rectangle list the renderer built for
// the current frame, so what you see is exactly what you can click.
// Keys pick tools, stroll the gardener, and drive the end screens.
// The listeners read holder.state fresh on every event, so a restart
// can swap the state object without rebinding anything.

import { TOOLS, CROPS } from './config.js';
import { uiRects, plotRect } from './render.js';
import { usePlot, refillCan, buySeed, sellProduce } from './world.js';

export function bindInput(canvas, holder, callbacks) {
  function toGame(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((evt.clientX - rect.left) / rect.width) * canvas.width,
      y: ((evt.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('pointerdown', (evt) => {
    const state = holder.state;
    const { x, y } = toGame(evt);
    // Later rects were drawn on top of earlier ones, so test in reverse.
    for (let i = uiRects.length - 1; i >= 0; i--) {
      const r = uiRects[i];
      if (x < r.x || x > r.x + r.w || y < r.y || y > r.y + r.h) continue;
      handle(state, r, callbacks);
      return;
    }
  });

  window.addEventListener('keydown', (evt) => {
    const state = holder.state;
    const key = evt.key.toLowerCase();
    if (state.screen === 'title' && (key === ' ' || key === 'enter')) {
      state.screen = 'play';
      return;
    }
    if (state.screen === 'summary') {
      if (key === 'c') state.screen = 'play';
      if (key === 'r') callbacks.restart();
      return;
    }
    const tool = TOOLS.find((t) => t.key === key);
    if (tool) { state.tool = tool.id; return; }
    if (key === 'q' || key === 'e') {
      const order = Object.keys(CROPS);
      let idx = order.indexOf(state.selectedSeed);
      idx = (idx + (key === 'e' ? 1 : order.length - 1)) % order.length;
      state.selectedSeed = order[idx];
      state.tool = 'seed';
      return;
    }
    if (key === 'r') { callbacks.restart(); return; }
    const step = 52;
    const g = state.gardener;
    if (key === 'arrowup' || key === 'w') g.ty = Math.max(120, g.ty - step);
    if (key === 'arrowdown' || key === 's') g.ty = Math.min(672, g.ty + step);
    if (key === 'arrowleft' || key === 'a') g.tx = Math.max(40, g.tx - step);
    if (key === 'arrowright' || key === 'd') g.tx = Math.min(800, g.tx + step);
  });
}

function handle(state, rect, callbacks) {
  if (rect.action === 'start') { state.screen = 'play'; return; }
  if (rect.action === 'continue') { state.screen = 'play'; return; }
  if (rect.action === 'restart') { callbacks.restart(); return; }
  if (state.screen !== 'play') return;
  if (rect.action === 'plot') {
    const p = plotRect(rect.data);
    state.gardener.tx = p.x + p.w / 2;
    state.gardener.ty = p.y + p.h - 6;
    usePlot(state, rect.data);
  } else if (rect.action === 'well') {
    refillCan(state);
  } else if (rect.action === 'tool') {
    state.tool = rect.data;
  } else if (rect.action === 'seedRow') {
    state.selectedSeed = rect.data;
    state.tool = 'seed';
  } else if (rect.action === 'buy') {
    buySeed(state, rect.data);
  } else if (rect.action === 'sell') {
    sellProduce(state);
  }
}
