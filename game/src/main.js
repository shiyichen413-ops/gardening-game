// Verdant Acres — boot and frame loop.
// Sets up the canvas, reads the ?shot= scene selector used for the
// entry screenshots, and runs a plain requestAnimationFrame loop:
// update the world, then draw it. No build step, no network, no library.

import { newGame, update, stageScene } from './world.js';
import { render, VIEW_W, VIEW_H } from './render.js';
import { bindInput } from './input.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

// The holder lets a restart swap the whole state object while the one
// set of input listeners keeps working — they always read holder.state.
const holder = { state: newGame() };

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageScene(holder.state, shot);

bindInput(canvas, holder, {
  restart() {
    holder.state = newGame();
    holder.state.screen = 'play';
  },
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(holder.state, dt);
  render(g, holder.state, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
