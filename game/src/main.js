// Boot: sizes the canvas (device-pixel aware, letterboxed to the window), builds the game from the
// URL's ?seed= when present, applies a ?shot= scene for screenshots, wires input and runs the
// requestAnimationFrame loop that updates and draws every tick.

import { VIEW } from './config.js';
import { createGame } from './game.js';
import { attachInput } from './input.js';
import { drawFrame } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function resize() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(VIEW.width * dpr);
  canvas.height = Math.round(VIEW.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

const params = new URLSearchParams(window.location.search);
const seedParam = params.get('seed');
const seed = seedParam !== null ? Number(seedParam) >>> 0 : Date.now() >>> 0;
const game = createGame(seed === 0 ? 1 : seed);
window.__spellwright = game;

attachInput(canvas, game);

const shot = params.get('shot');
if (shot !== null) stageShot(shot, game);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(dt);
  // The spell scene freezes its effects right after staging so a screenshot catches the burst
  // mid-flight instead of after it has faded; every other scene animates normally.
  if (shot !== 'spell') game.effects.update(dt);
  drawFrame(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
