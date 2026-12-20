// Souffle et surpression des gaz.
// Les réactions qui dégagent brutalement du gaz chaud déclarent ici le volume de gaz qu'elles produisent
// (en volumes de cellule). Ce volume s'ajoute à la poche de gaz qui entoure le foyer (air et gaz connexes,
// bornés par les solides et les liquides) : la surpression vaut volume ajouté / volume de la poche, elle
// s'égalise dans toute la poche et pousse chaque paroi selon sa normale (p × surface). Dans une enceinte
// fermée, elle monte jusqu'à soulever le couvercle ; dès que la poche s'ouvre sur l'extérieur, elle retombe.
// À l'air libre ne reste qu'un coup de souffle local, qui repousse aussi la matière meuble.
import { W, H, N, type, bodyMark, swap, flash, vx, vy } from '../grid.js';
import { ST } from '../materials.js';
import { blastBodies, pressBody } from './rigid.js';

const CAP = 4000;          // au-delà, la poche est considérée ouverte sur l'extérieur
const LEAK = .93;          // pertes par pas (refroidissement, fuites)
const P_FORCE = 32000;     // force d'1 atm sur une face de cellule (10 cm × 10 cm), à l'échelle de la gravité du jeu

let p, seen, bfs, gen = 0, seeds = [];
let events = [];
export function allocBlast() { p = new Float32Array(N); seen = new Int32Array(N); bfs = new Int32Array(N); gen = 0; seeds = []; events = []; }
export function clearBlast() { if (p) p.fill(0); seeds = []; events = []; }

// e : volume de gaz produit, en volumes de cellule
export function blast(x, y, e) { events.push(x, y, e); }

const isGas = i => { const s = ST[type[i]]; return (s === 0 || s === 4) && !bodyMark[i]; };

// surpression d'une cellule, pour l'affichage
export function overpressure(i) { return p ? p[i] : 0; }

export function processBlasts() {
  if (!p) return;
  // 1. sources : on dépose le gaz produit sur la cellule de gaz la plus proche du foyer
  const src = [];
  for (let k = 0; k < events.length; k += 3) {
    const x = events[k] | 0, y = events[k + 1] | 0, e = events[k + 2];
    let i = y * W + x;
    if (!isGas(i)) { i = -1; for (let r = 1; r <= 2 && i < 0; r++) for (let d = 0; d < 4 && i < 0; d++) { const nx = x + (d === 0 ? r : d === 1 ? -r : 0), ny = y + (d === 2 ? r : d === 3 ? -r : 0); if (nx >= 0 && ny >= 0 && nx < W && ny < H && isGas(ny * W + nx)) i = ny * W + nx; } }
    if (i < 0) continue;
    p[i] += e; src.push(i, x, y, e);
  }
  events = [];
  // 2. égalisation par poche de gaz, forces sur les parois
  const starts = seeds.concat(src.filter((_, k) => k % 4 === 0));
  const next = [];
  if (++gen > 2e9) { seen.fill(0); gen = 1; }
  for (const s0 of starts) {
    if (seen[s0] === gen || !isGas(s0)) continue;
    let head = 0, tail = 0, total = 0, open = false;
    bfs[tail++] = s0; seen[s0] = gen;
    while (head < tail) {
      const i = bfs[head++], x = i % W, y = (i / W) | 0;
      total += p[i];
      if (y === 0 || tail >= CAP) { open = true; }
      if (open) continue;
      for (let k = 0; k < 4; k++) {
        const nx = k === 0 ? x - 1 : k === 1 ? x + 1 : x, ny = k === 2 ? y - 1 : k === 3 ? y + 1 : y;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if (seen[j] !== gen && isGas(j)) { seen[j] = gen; bfs[tail++] = j; }
      }
    }
    if (open) {
      // poche ouverte : la surpression s'échappe ; coup de souffle local autour des foyers de ce pas
      for (let k = 0; k < tail; k++) p[bfs[k]] = 0;
      continue;
    }
    const V = tail, pr = total * LEAK / V;
    if (pr < 1e-3) { for (let k = 0; k < V; k++) p[bfs[k]] = 0; continue; }
    for (let k = 0; k < V; k++) p[bfs[k]] = pr;
    next.push(s0);
    // parois mobiles : chaque face entre la poche et un corps reçoit p × surface
    const J = pr * P_FORCE / 30;
    for (let k = 0; k < V; k++) {
      const i = bfs[k], x = i % W, y = (i / W) | 0;
      for (let d = 0; d < 4; d++) {
        const dx = d === 0 ? -1 : d === 1 ? 1 : 0, dy = d === 2 ? -1 : d === 3 ? 1 : 0, nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if (bodyMark[j]) pressBody(bodyMark[j] - 1, nx + .5 - dx * .5, ny + .5 - dy * .5, dx * J, dy * J);
      }
    }
  }
  seeds = next;
  // 3. coup de souffle local (air libre comme enceinte), et éclair
  const zones = new Map();
  for (let k = 0; k < src.length; k += 4) {
    const x = src[k + 1], y = src[k + 2], e = src[k + 3], key = ((y / 6) | 0) * 4096 + ((x / 6) | 0);
    const z = zones.get(key); if (z) { z.e += e; z.sx += x * e; z.sy += y * e; } else zones.set(key, { e, sx: x * e, sy: y * e });
  }
  for (const z of zones.values()) {
    if (z.e < .5) continue;
    const cx = z.sx / z.e, cy = z.sy / z.e, E = z.e;
    blastBodies(cx, cy, E, Math.min(30, 4 + 3 * Math.sqrt(E)));
    pushOut(cx, cy, Math.min(8, 1.5 + Math.sqrt(E)));
    const fi = (cy | 0) * W + (cx | 0); if (fi >= 0 && fi < N) flash[fi] = Math.min(1.5, flash[fi] + .1 * E);
  }
}

// Repousse les poudres, liquides et gaz d'une case vers l'extérieur, en partant du bord du disque,
// et lance les poudres et les liquides : ils retombent ensuite en cloche, plus vite près du foyer.
function pushOut(cx, cy, r) {
  const cells = [];
  const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(W - 1, Math.ceil(cx + r));
  const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(H - 1, Math.ceil(cy + r));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = x + .5 - cx, dy = y + .5 - cy, d = Math.hypot(dx, dy);
    if (d > r || d < .5) continue;
    const i = y * W + x, s = ST[type[i]];
    if ((s === 2 || s === 3 || s === 4) && !bodyMark[i]) cells.push([d, i, dx / d, dy / d]);
  }
  cells.sort((a, b) => b[0] - a[0]);
  for (const [d, i, ux, uy] of cells) {
    const x = i % W, y = (i / W) | 0, nx = x + Math.round(ux), ny = y + Math.round(uy);
    const s = ST[type[i]];
    if (s === 2 || s === 3) {
      const sp = Math.min(6, r * .9) * (1 - .6 * d / r);
      vx[i] += ux * sp; vy[i] = Math.min(vy[i], uy * sp - sp * .4);   // un peu vers le haut : les débris partent en gerbe
    }
    if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
    const j = ny * W + nx;
    if (type[j] === 0 && !bodyMark[j]) swap(i, j);
  }
}
