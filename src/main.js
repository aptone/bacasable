// Point d'entrée : initialise Rapier et le rendu, dimensionne la grille, puis lance la boucle.
import './style.css';
import { W, H, frame, alloc, N } from './grid.js';
import { allocStructure } from './sim/structure.js';
import { allocPressure } from './sim/pressure.js';
import { allocBlast } from './sim/blast.js';
import { initRigid, allocRigid, SPS, rigidStats, bodies, pokeAt } from './sim/rigid.js';
import * as grid from './grid.js';
import * as reg from './chem/registry.js';
import * as mats from './materials.js';
import * as scenes from './scenes.js';
import * as ui from './ui.js';
import { step } from './sim/step.js';
import { initRender, sizeRender, render } from './render/gl.js';
import { cv, stage } from './dom.js';
import { paused, simSpeed, takeSteps, renderTools, buildPt, loadScene, toast } from './ui.js';
import { checkGuide } from './experiments.js';
import { scanSeen } from './synth.js';
import { applyBrush, updateRead } from './brush.js';

function fit() {
  const r = stage.getBoundingClientRect(), cs = getComputedStyle(stage);
  const aw = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const ah = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  if (aw < 20 || ah < 20) return;
  if (!W) {
    const cell = Math.max(3, Math.round(Math.sqrt(aw * ah / 14000)));
    alloc(Math.min(280, Math.max(70, Math.floor(aw / cell))), Math.min(220, Math.max(80, Math.floor(ah / cell))));
    allocStructure(N); allocPressure(); allocBlast(); allocRigid(); sizeRender();
    buildPt(); renderTools(); loadScene('paillasse');
  }
  const s = Math.min(aw / W, ah / H), cw = Math.floor(W * s), ch = Math.floor(H * s), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
}

let stepAcc = 0, lastT = 0;
// mesures de performance, consultables dans la console : __lab
const perf = { step: 0, render: 0 };
window.__lab = { perf, rigidStats, grid: () => [W, H], bodies, g: grid, pokeAt, reg, mats, step, scenes, ui };
function loop(now) {
  const dt = lastT ? Math.min(now - lastT, 100) : 0; lastT = now;
  if (W) {
    applyBrush();
    let n = 0;
    if (!paused) { stepAcc += dt * SPS * simSpeed / 1000; n = Math.min(stepAcc | 0, 4); stepAcc -= n; if (stepAcc > 4) stepAcc = 0; }
    else n = takeSteps();
    const t0 = performance.now();
    for (let k = 0; k < n; k++) { step(); if (frame % 10 === 0) checkGuide(); if (frame % 90 === 0) scanSeen(); }
    const t1 = performance.now();
    render(now);
    const t2 = performance.now();
    if (n) perf.step = perf.step * .9 + (t1 - t0) / n * .1; perf.render = perf.render * .9 + (t2 - t1) * .1; if (frame % 6 === 0 || paused) updateRead();
  }
  requestAnimationFrame(loop);
}

async function start() {
  await initRigid();
  if (!initRender(cv)) toast('WebGL2 indisponible : rendu simplifié.', 5000);
  new ResizeObserver(fit).observe(stage);
  fit();
  requestAnimationFrame(loop);
}
start();
