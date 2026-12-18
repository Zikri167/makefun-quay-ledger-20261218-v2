// Boot: size the table to the window, run the animation loop, expose shot staging.
import { TABLE_HEIGHT, TABLE_WIDTH } from './config.js';
import { createAudio } from './audio.js';
import { attachInput } from './input.js';
import { drawTable } from './render.js';
import { applyShotMode } from './shots.js';
import { createWorld } from './world.js';

const canvas = document.getElementById('quay-ledger-table');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 20261218);
const state = createWorld(Number.isFinite(seed) ? seed : 20261218);
const sound = createAudio(state);
applyShotMode(state, params.get('shot'));
attachInput(canvas, state, sound);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / TABLE_WIDTH, window.innerHeight / TABLE_HEIGHT);
  canvas.style.width = `${Math.floor(TABLE_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(TABLE_HEIGHT * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

let lastFrame = performance.now();
function frame(now) {
  const delta = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!state.paused) {
    state.time += delta * 1000;
    state.shake *= 0.86;
    for (const particle of state.particles) {
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.vy += 260 * delta;
      particle.life -= delta;
    }
    state.particles = state.particles.filter((particle) => particle.life > 0);
  }
  drawTable(ctx, state);
  if (state.shotMode) window.__quayShotReady = state.shotMode;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__quayLedger = state;
