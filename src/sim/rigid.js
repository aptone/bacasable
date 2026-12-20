// Corps rigides : chaque objet solide (cellules connexes de même identifiant) devient un corps Rapier
// avec rotation, quantité de mouvement et chocs. Le corps reste « tamponné » dans la grille :
// la chaleur, la chimie, la résistance des matériaux et le rendu continuent de travailler sur les cellules.
//
// Cycle à chaque pas :
//   1. relecture : la grille rend aux corps les cellules modifiées (température, carbone, type…),
//      les cellules perdues (fondues, brûlées, rompues, gommées) sont retirées et le corps se fragmente si besoin ;
//   2. conversion des nouveaux solides en corps ;
//   3. mise à jour du terrain (poudres, paillasse) sous forme de voxels Rapier, par blocs de 16 × 16 ;
//   4. forces de couplage : poussée d'Archimède, traînée dans les liquides, poids des poudres et liquides posés ;
//   5. pas Rapier ;
//   6. chocs : un matériau fragile qui décélère trop brutalement casse du côté de l'impact ;
//   7. retamponnage des corps qui ont bougé, en écartant poudres et liquides.
import RAPIER from '@dimforge/rapier2d-compat';
import { ST, DENS, AV, LEST, BENCH, GLASS, ICE, STONE, FE, FP, DEBRIS, NX, NY } from '../materials.js';
import { W, H, N, type, temp, q, lat, dmg, aux, shade, obj, bodyMark, vy, vx, nextObj } from '../grid.js';

export const SPS = 30;              // pas de simulation par seconde simulée
const DT = 1 / SPS;
export const GRAV = 0.35 * SPS * SPS; // même gravité que les poudres de l'automate (cellules/s²)
const CHUNK = 16;
const VMAXB = 6 * SPS;              // vitesse maximale, comme la chute des poudres (cellules/s)

let world = null, terrainBody = null;
export const bodies = [];           // indexé par id ; null si libre
const freeIds = [];
let claim, chunkCol, chunkHash, nCx = 0, nCy = 0;
export let pendingObj = 0;          // trait de pinceau en cours : pas encore converti en corps
export function setPending(o) { pendingObj = o; }


export async function initRigid() {
  await RAPIER.init();
}

export function allocRigid() {
  claim = new Uint8Array(N); terr = new Uint8Array(N); vis = new Int32Array(N); bfs = new Int32Array(N); visGen = 0;
  nCx = Math.ceil(W / CHUNK); nCy = Math.ceil(H / CHUNK);
  chunkCol = new Array(nCx * nCy).fill(null);
  chunkHash = new Uint32Array(nCx * nCy);
  resetWorld();
}

function resetWorld() {
  if (world) world.free();
  world = new RAPIER.World({ x: 0, y: GRAV });
  world.timestep = DT;
  world.integrationParameters.numSolverIterations = 8;
  terrainBody = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
  // bords de la zone : murs latéraux et fond
  [
    RAPIER.ColliderDesc.cuboid(2, H).setTranslation(-2, H / 2),
    RAPIER.ColliderDesc.cuboid(2, H).setTranslation(W + 2, H / 2),
    RAPIER.ColliderDesc.cuboid(W, 2).setTranslation(W / 2, H + 2),
  ].map(d => world.createCollider(d, terrainBody));
  bodies.length = 0; freeIds.length = 0;
  if (chunkCol) { chunkCol.fill(null); chunkHash.fill(0); }
}

export function clearBodies() {
  if (!world) return;
  resetWorld();
  bodyMark.fill(0);
}

// ---------- propriétés des matériaux ----------
function cellMass(t, qq) { return t === LEST ? qq : DENS[t] * AV; }
function friction(t) { return t === ICE ? .05 : t === GLASS ? .35 : t === LEST ? .8 : .6; }
// variation de vitesse (cellules/s) au-delà de laquelle un matériau fragile casse au choc
function impactLimit(t, qq) {
  switch (t) {
    case GLASS: return 70; case ICE: return 60; case STONE: return 110; case FP: return 100;
    case FE: return qq > 2.1 ? 120 : 0;
  }
  return 0;
}

// ---------- création d'un corps ----------
function makeBody(lw, lh, tx, ty, angle, objId) {
  let id = freeIds.length ? freeIds.pop() : bodies.length;
  const n = lw * lh;
  const b = {
    id, objId, lw, lh,
    lt: new Uint16Array(n), lT: new Float32Array(n), lq: new Float32Array(n), llat: new Float32Array(n),
    ldmg: new Float32Array(n), laux: new Uint16Array(n), lsh: new Uint8Array(n),
    pw: [], pl: [],                // couples (cellule de la grille, cellule locale) actuellement tamponnés
    rb: world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(tx, ty).setRotation(angle)
      .setCcdEnabled(true).setLinearDamping(.05).setAngularDamping(.2)),
    colliders: [], cav: [], sx: tx, sy: ty, sa: angle, pv: { x: 0, y: 0 }, load: 0, count: 0, minImpact: 0,
  };
  bodies[id] = b;
  return b;
}

// Découpe les cellules locales en rectangles de même matière, un collider boîte par rectangle.
function buildColliders(b) {
  for (const c of b.colliders) world.removeCollider(c, false);
  b.colliders.length = 0;
  const { lw, lh, lt, lq } = b, used = new Uint8Array(lw * lh);
  let count = 0, minImp = 0;
  for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
    const l = y * lw + x, t = lt[l]; if (!t || used[l]) continue;
    const qq = lq[l], same = k => lt[k] === t && !used[k] && (t !== LEST || lq[k] === qq);
    let w = 1; while (x + w < lw && same(l + w)) w++;
    let h = 1;
    grow: while (y + h < lh) { for (let k = 0; k < w; k++) if (!same((y + h) * lw + x + k)) break grow; h++; }
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) used[yy * lw + xx] = 1;
    const d = RAPIER.ColliderDesc.cuboid(w / 2, h / 2).setTranslation(x + w / 2, y + h / 2)
      .setDensity(cellMass(t, qq)).setFriction(friction(t)).setRestitution(.05);
    b.colliders.push(world.createCollider(d, b.rb));
    count += w * h;
    const lim = impactLimit(t, qq); if (lim && (!minImp || lim < minImp)) minImp = lim;
  }
  b.count = count; b.minImpact = minImp;
  // Cavité : cases vides bordées par le corps à gauche, à droite et en dessous (l'intérieur d'un bécher).
  // Tant qu'elle n'est pas noyée, l'air qu'elle contient déplace du liquide : un récipient vide flotte.
  const cav = [];
  for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
    const l = y * lw + x; if (lt[l]) continue;
    let a = x - 1; while (a >= 0 && !lt[y * lw + a]) a--;
    let c = x + 1; while (c < lw && !lt[y * lw + c]) c++;
    let d = y + 1; while (d < lh && !lt[d * lw + x]) d++;
    if (a >= 0 && c < lw && d < lh) cav.push(x, y);
  }
  b.cav = cav;
}

// Crée un corps à partir de cellules de la grille alignées sur les axes (angle nul).
function bodyFromCells(cells, objId) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (const i of cells) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const lw = x1 - x0 + 1, lh = y1 - y0 + 1, b = makeBody(lw, lh, x0, y0, 0, objId);
  for (const i of cells) {
    const l = ((i / W | 0) - y0) * lw + (i % W - x0);
    b.lt[l] = type[i]; b.lT[l] = temp[i]; b.lq[l] = q[i]; b.llat[l] = lat[i]; b.ldmg[l] = dmg[i]; b.laux[l] = aux[i]; b.lsh[l] = shade[i];
    bodyMark[i] = b.id + 1; obj[i] = objId;
    b.pw.push(i); b.pl.push(l);
  }
  buildColliders(b);
  return b;
}

function removeBody(b) {
  world.removeRigidBody(b.rb);
  bodies[b.id] = null; freeIds.push(b.id);
}

// ---------- 1. relecture de la grille ----------
function readback(b) {
  const tag = b.id + 1; let lost = false;
  for (let k = 0; k < b.pw.length; k++) {
    const i = b.pw[k], l = b.pl[k];
    if (bodyMark[i] === tag && ST[type[i]] === 1 && type[i] !== DEBRIS) {
      b.lt[l] = type[i]; b.lT[l] = temp[i]; b.lq[l] = q[i]; b.llat[l] = lat[i]; b.ldmg[l] = dmg[i]; b.laux[l] = aux[i];
    } else { if (b.lt[l]) { b.lt[l] = 0; lost = true; } if (bodyMark[i] === tag) bodyMark[i] = 0; }
  }
  if (!lost) return;
  // une cellule locale perdue peut encore apparaître sur une autre cellule de la grille (rotation) : on la libère
  const keepW = [], keepL = [];
  for (let k = 0; k < b.pw.length; k++) {
    const i = b.pw[k], l = b.pl[k];
    if (!b.lt[l]) { if (bodyMark[i] === tag) { bodyMark[i] = 0; aux[i] = type[i]; type[i] = DEBRIS; } continue; }
    keepW.push(i); keepL.push(l);
  }
  b.pw = keepW; b.pl = keepL;
  fragment(b);
}

// Sépare un corps en morceaux connexes après la perte de cellules.
function fragment(b) {
  const { lw, lh, lt } = b, n = lw * lh, comp = new Int32Array(n).fill(-1), stack = [];
  let nc = 0;
  for (let l0 = 0; l0 < n; l0++) {
    if (!lt[l0] || comp[l0] >= 0) continue;
    comp[l0] = nc; stack.push(l0);
    while (stack.length) {
      const l = stack.pop(), x = l % lw, y = (l / lw) | 0;
      for (let k = 0; k < 4; k++) {
        const nx = x + NX[k], ny = y + NY[k]; if (nx < 0 || ny < 0 || nx >= lw || ny >= lh) continue;
        const m = ny * lw + nx; if (lt[m] && comp[m] < 0) { comp[m] = nc; stack.push(m); }
      }
    }
    nc++;
  }
  if (nc === 0) { removeBody(b); return; }
  if (nc > 1) {
    const t = b.rb.translation(), a = b.rb.rotation(), c = Math.cos(a), s = Math.sin(a), av = b.rb.angvel();
    for (let ci = 1; ci < nc; ci++) {
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let l = 0; l < n; l++) if (comp[l] === ci) { const x = l % lw, y = (l / lw) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const nw = x1 - x0 + 1, nh = y1 - y0 + 1;
      const nb = makeBody(nw, nh, t.x + c * x0 - s * y0, t.y + s * x0 + c * y0, a, nextObj());
      for (let l = 0; l < n; l++) if (comp[l] === ci) {
        const m = ((l / lw | 0) - y0) * nw + (l % lw - x0);
        nb.lt[m] = lt[l]; nb.lT[m] = b.lT[l]; nb.lq[m] = b.lq[l]; nb.llat[m] = b.llat[l]; nb.ldmg[m] = b.ldmg[l]; nb.laux[m] = b.laux[l]; nb.lsh[m] = b.lsh[l];
        lt[l] = 0;
      }
      // reprend les cellules de la grille qui lui appartiennent
      const bw = [], bl = [];
      for (let k = 0; k < b.pw.length; k++) {
        const l = b.pl[k]; if (comp[l] !== ci) { bw.push(b.pw[k]); bl.push(l); continue; }
        const i = b.pw[k]; bodyMark[i] = nb.id + 1; obj[i] = nb.objId;
        nb.pw.push(i); nb.pl.push(((l / lw | 0) - y0) * nw + (l % lw - x0));
      }
      b.pw = bw; b.pl = bl;
      buildColliders(nb);
      // vitesse du morceau = vitesse du corps d'origine en son centre
      const com = nb.rb.worldCom();
      nb.rb.setLinvel(b.rb.velocityAtPoint(com), true); nb.rb.setAngvel(av, true);
      nb.sx = nb.rb.translation().x; nb.sy = nb.rb.translation().y; nb.sa = a;
    }
  }
  buildColliders(b); b.rb.wakeUp();
}

// ---------- 2. conversion des nouveaux solides ----------
function convertNew() {
  const seen = claim; // réutilisé comme marqueur, remis à zéro en fin de fonction
  const touched = [];
  for (let i0 = 0; i0 < N; i0++) {
    const t0 = type[i0];
    if (ST[t0] !== 1 || bodyMark[i0] || seen[i0] || t0 === BENCH || t0 === DEBRIS) continue;
    const o = obj[i0]; if (o === pendingObj && pendingObj) continue;
    // composante connexe : cellules solides libres de même identifiant, plus les corps soudés de même identifiant
    const cells = [i0], merge = new Set(); seen[i0] = 1; touched.push(i0);
    for (let a = 0; a < cells.length; a++) {
      const i = cells[a], x = i % W;
      for (let k = 0; k < 4; k++) {
        const nx = x + NX[k]; if (nx < 0 || nx >= W) continue;
        const j = i + NX[k] + NY[k] * W; if (j < 0 || j >= N || seen[j] || obj[j] !== o || ST[type[j]] !== 1) continue;
        if (bodyMark[j]) { merge.add(bodyMark[j] - 1); continue; }
        seen[j] = 1; touched.push(j); cells.push(j);
      }
    }
    for (const bid of merge) { const mb = bodies[bid]; if (!mb) continue; for (const i of mb.pw) if (bodyMark[i] === bid + 1) { bodyMark[i] = 0; cells.push(i); } removeBody(mb); }
    bodyFromCells(cells, o);
  }
  for (const i of touched) seen[i] = 0;
}

// ---------- 3. terrain ----------
// Terrain pour Rapier : solides qui ne sont pas des corps (paillasse, trait de pinceau en cours), et poudres
// qui reposent sur ce terrain par une colonne continue. Une poudre posée sur un corps ou flottant dans un liquide
// n'est pas un obstacle fixe : elle pèse sur le corps (voir coupling) et s'écarte quand il bouge.
let terr;
function computeTerrain() {
  for (let x = 0; x < W; x++) {
    let below = 1; // le fond de la zone porte
    for (let y = H - 1; y >= 0; y--) {
      const i = y * W + x, s = ST[type[i]];
      let v = 0;
      if (s === 1 && !bodyMark[i]) v = 1;
      else if (s === 2 && below) v = 1;
      terr[i] = v; below = v;
    }
  }
}
const isTerrain = i => terr[i] === 1;
function updateChunk(c, wakeNear) {
  const cx = c % nCx, cy = (c / nCx) | 0, x0 = cx * CHUNK, y0 = cy * CHUNK, x1 = Math.min(W, x0 + CHUNK), y1 = Math.min(H, y0 + CHUNK);
  let h = 2166136261 >>> 0, n = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = isTerrain(y * W + x) ? 1 : 0; n += v; h = Math.imul(h ^ (v * (x + 1) * (y + 7)), 16777619) >>> 0; }
  h = (h ^ n) >>> 0;
  if (h === chunkHash[c] && (chunkCol[c] !== null || n === 0)) return false;
  chunkHash[c] = h;
  if (chunkCol[c]) { world.removeCollider(chunkCol[c], false); chunkCol[c] = null; }
  if (n) {
    const v = new Int32Array(n * 2); let k = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (isTerrain(y * W + x)) { v[k++] = x; v[k++] = y; }
    chunkCol[c] = world.createCollider(RAPIER.ColliderDesc.voxels(v, { x: 1, y: 1 }).setFriction(.7), terrainBody);
  }
  if (wakeNear) for (const b of bodies) if (b && b.rb.isSleeping() && overlapsChunk(b, cx, cy)) b.rb.wakeUp();
  return true;
}
function bodyAabb(b, m) {
  const t = b.rb.translation(), a = b.rb.rotation(), c = Math.cos(a), s = Math.sin(a);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [px, py] of [[0, 0], [b.lw, 0], [0, b.lh], [b.lw, b.lh]]) {
    const wx = t.x + c * px - s * py, wy = t.y + s * px + c * py;
    if (wx < x0) x0 = wx; if (wx > x1) x1 = wx; if (wy < y0) y0 = wy; if (wy > y1) y1 = wy;
  }
  return [x0 - m, y0 - m, x1 + m, y1 + m];
}
function overlapsChunk(b, cx, cy) {
  const [x0, y0, x1, y1] = bodyAabb(b, 2);
  return x1 >= cx * CHUNK && x0 <= (cx + 1) * CHUNK && y1 >= cy * CHUNK && y0 <= (cy + 1) * CHUNK;
}
let terrainTick = 0;
function updateTerrain() {
  terrainTick++;
  computeTerrain();
  const mark = new Uint8Array(nCx * nCy);
  for (const b of bodies) {
    if (!b) continue;
    const sleeping = b.rb.isSleeping();
    if (sleeping && terrainTick % 6 !== b.id % 6) continue; // corps endormis : vérification espacée
    const v = b.rb.linvel(), m = 2 + (Math.abs(v.x) + Math.abs(v.y)) * DT * 2;
    const [x0, y0, x1, y1] = bodyAabb(b, m);
    for (let cy = Math.max(0, Math.floor(y0 / CHUNK)); cy <= Math.min(nCy - 1, Math.floor(y1 / CHUNK)); cy++)
      for (let cx = Math.max(0, Math.floor(x0 / CHUNK)); cx <= Math.min(nCx - 1, Math.floor(x1 / CHUNK)); cx++)
        mark[cy * nCx + cx] = sleeping ? Math.max(mark[cy * nCx + cx], 1) : 2;
  }
  for (let c = 0; c < mark.length; c++) if (mark[c]) updateChunk(c, true);
}

// ---------- 4. forces de couplage avec les fluides ----------
const isLiq = t => ST[t] === 3;
// Ligne de flottaison : sommet du liquide dans les colonnes juste à gauche et à droite du corps.
function sideLevel(x, y0, y1) {
  if (x < 0 || x >= W) return null;
  for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) {
    const i = y * W + x; if (bodyMark[i]) continue;
    if (isLiq(type[i])) {
      const below = y + 1 < H ? type[i + W] : 1;
      if (isLiq(below) || ST[below] === 1 || bodyMark[i + W]) return [y, DENS[type[i]]];
    }
  }
  return null;
}
// Charge : poudres posées sur le corps, et liquides au-dessus du niveau extérieur (fond d'un récipient).
// Plutôt qu'une force, la matière au repos posée dessus devient une masse ajoutée au corps, à sa position :
// la gravité agit sur elle, elle participe à l'inertie, et l'énergie est conservée (une force extérieure
// changeante, elle, pompait de l'énergie quand la poudre glissait : effet catapulte).
function updateLoad(b, level) {
  const tag = b.id + 1, t = b.rb.translation(), a = b.rb.rotation(), c = Math.cos(a), s = Math.sin(a);
  let M = 0, mx = 0, my = 0;
  const pts = [];
  for (let k = 0; k < b.pw.length; k++) {
    const i = b.pw[k], x = i % W, y = (i / W) | 0;
    if (y === 0 || bodyMark[i - W] === tag) continue;
    const wet = level !== null && y + .5 > level;
    let j = i - W, m = 0, n = 0;
    while (j >= 0 && n < 48) {
      const tt = type[j], st = ST[tt];
      if (vy[j] > .5 || vy[j] < -.5) break;                        // matière encore en chute : pas portée
      if (st === 2) m += DENS[tt] * AV;
      else if (st === 3) { if (wet) break; m += DENS[tt] * AV; }
      else break;
      j -= W; n++;
    }
    if (m <= 0) continue;
    // centre de la colonne, ramené dans le repère du corps
    const wx = x + .5 - t.x, wy = y - n / 2 - t.y, lx = c * wx + s * wy, ly = -s * wx + c * wy;
    M += m; mx += m * lx; my += m * ly; pts.push(m, lx, ly, n);
  }
  if (M > 0) { mx /= M; my /= M; }
  const old = b.load || 0;
  if (Math.abs(M - old) <= .05 * (old + b.rb.mass() * .2) && Math.hypot(mx - (b.lmx || 0), my - (b.lmy || 0)) < .5) return;
  let I = 0;
  for (let k = 0; k < pts.length; k += 4) { const m = pts[k], dx = pts[k + 1] - mx, dy = pts[k + 2] - my, n = pts[k + 3]; I += m * (dx * dx + dy * dy + n * n / 12); }
  b.load = M; b.lmx = mx; b.lmy = my;
  b.rb.setAdditionalMassProperties(M, { x: mx, y: my }, Math.max(I, 1e-3), M > old * 1.1 + .5);
}
function coupling(b) {
  b.rb.resetForces(false);
  if (b.rb.isSleeping()) { if ((terrainTick + b.id) % 6 === 0) updateLoad(b, null); return false; }
  const p = { x: 0, y: 0 }, f = { x: 0, y: 0 };
  // niveau du liquide autour du corps
  const [ax0, ay0, ax1, ay1] = bodyAabb(b, 0);
  const yA = Math.floor(ay0) - 3, yB = Math.ceil(ay1) + 1;
  let level = null, rhoL = 0, nl = 0;
  for (const x of [Math.floor(ax0) - 1, Math.ceil(ax1)]) {
    const r = sideLevel(x, yA, yB); if (!r) continue;
    level = (level === null ? 0 : level) + r[0]; rhoL += r[1]; nl++;
  }
  if (nl) { level /= nl; rhoL = rhoL / nl * AV; }
  // poussée d'Archimède et traînée, cellule par cellule, en coordonnées continues
  let sub = 0;
  if (nl) {
    const t = b.rb.translation(), a = b.rb.rotation(), c = Math.cos(a), s = Math.sin(a), drag = 12 * rhoL;
    for (let ly = 0; ly < b.lh; ly++) for (let lx = 0; lx < b.lw; lx++) {
      if (!b.lt[ly * b.lw + lx]) continue;
      const px = lx + .5, py = ly + .5, wx = t.x + c * px - s * py, wy = t.y + s * px + c * py;
      const fr = Math.min(Math.max(wy + .5 - level, 0), 1); if (!fr) continue;
      p.x = wx; p.y = wy; sub += fr;
      const v = b.rb.velocityAtPoint(p);
      f.x = -drag * fr * v.x; f.y = -rhoL * GRAV * fr - drag * fr * v.y;
      b.rb.addForceAtPoint(f, p, false);
    }
    // air contenu dans la cavité, sous la ligne de flottaison et pas encore envahi par le liquide
    const cav = b.cav;
    for (let k = 0; k < cav.length; k += 2) {
      const px = cav[k] + .5, py = cav[k + 1] + .5, wx = t.x + c * px - s * py, wy = t.y + s * px + c * py;
      const fr = Math.min(Math.max(wy + .5 - level, 0), 1); if (!fr) continue;
      const gx = Math.floor(wx), gy = Math.floor(wy); if (gx < 0 || gy < 0 || gx >= W || gy >= H) continue;
      const g = gy * W + gx; if (isLiq(type[g]) || bodyMark[g]) continue;
      p.x = wx; p.y = wy; f.x = 0; f.y = -rhoL * GRAV * fr;
      b.rb.addForceAtPoint(f, p, false);
    }
  }
  const wetFrac = b.count ? sub / b.count : 0;
  if (Math.abs(wetFrac - (b.wet || 0)) > .05) { b.wet = wetFrac; b.rb.setAngularDamping(.2 + 2.5 * wetFrac); }
  updateLoad(b, nl ? level : null);
  return true;
}

// ---------- 6. chocs ----------
function impacts(b, broken) {
  if (!b.minImpact || b.rb.isSleeping()) { const v = b.rb.linvel(); b.pv.x = v.x; b.pv.y = v.y; return; }
  const v = b.rb.linvel(), dvx = v.x - b.pv.x, dvy = v.y - b.pv.y - GRAV * DT, dv = Math.hypot(dvx, dvy);
  const sp = Math.hypot(b.pv.x, b.pv.y);
  if (dv > b.minImpact && sp > 1) {
    // cellules fragiles du côté de l'impact : les plus avancées dans la direction du mouvement
    const ux = b.pv.x / sp, uy = b.pv.y / sp, cand = [];
    for (let k = 0; k < b.pw.length; k++) {
      const i = b.pw[k], l = b.pl[k], lim = impactLimit(b.lt[l], b.lq[l]); if (!lim || dv < lim) continue;
      cand.push([(i % W) * ux + ((i / W) | 0) * uy, i]);
    }
    cand.sort((a, c) => c[0] - a[0]);
    const nb = Math.min(cand.length, 2 + Math.round((dv / b.minImpact - 1) * 6), 14);
    for (let k = 0; k < nb; k++) broken.push(cand[k][1]);
  }
  b.pv.x = v.x; b.pv.y = v.y;
}

// ---------- 7. tamponnage ----------
function unstamp(b) {
  const tag = b.id + 1;
  for (const i of b.pw) if (bodyMark[i] === tag) { type[i] = 0; q[i] = .21; lat[i] = 0; dmg[i] = 0; aux[i] = 0; obj[i] = 0; bodyMark[i] = 0; vy[i] = 0; }
  b.pw.length = 0; b.pl.length = 0;
}
const freeFor = i => { const s = ST[type[i]]; return (s === 0 || s === 4) && !bodyMark[i] && !claim[i] && type[i] === 0; };
// kx, ky : élan donné à la matière chassée par un corps rapide (éclaboussure quand un objet tombe dans l'eau)
let kickX = 0, kickY = 0, kickCx = 0;
function moveCell(i, j) {
  type[j] = type[i]; temp[j] = temp[i]; q[j] = q[i]; lat[j] = lat[i]; aux[j] = aux[i]; shade[j] = shade[i]; obj[j] = obj[i];
  const s = ST[type[j]];
  if ((s === 2 || s === 3) && (kickX || kickY)) { vy[j] = kickY * (.6 + Math.random() * .6); vx[j] = (j % W + .5 < kickCx ? -1 : 1) * kickX * (.5 + Math.random()); }
  else { vy[j] = 0; vx[j] = 0; }
}
// Matière déplacée par un corps qui entre dans une case : elle part vers la case d'air libre la plus proche
// en traversant le liquide ou la poudre (recherche en largeur). La masse est conservée et le niveau monte.
let vis, bfs, visGen = 0;
const DIRS = [[0, -1], [-1, 0], [1, 0], [0, 1]];
function displace(i) {
  if (++visGen > 2e9) { vis.fill(0); visGen = 1; }
  let head = 0, tail = 0; bfs[tail++] = i; vis[i] = visGen;
  while (head < tail && head < 900) {
    const c = bfs[head++], x = c % W, y = (c / W) | 0;
    for (let k = 0; k < 4; k++) {
      const nx = x + DIRS[k][0], ny = y + DIRS[k][1]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx; if (vis[j] === visGen) continue; vis[j] = visGen;
      if (freeFor(j)) { moveCell(i, j); return true; }
      const sj = ST[type[j]];
      if (!bodyMark[j] && (claim[j] === 1 || ((sj === 2 || sj === 3 || sj === 4) && !claim[j]))) bfs[tail++] = j;
    }
  }
  return false;
}
function stamp(b) {
  const t = b.rb.translation(), a = b.rb.rotation(), c = Math.cos(a), s = Math.sin(a), tag = b.id + 1;
  const [x0, y0, x1, y1] = bodyAabb(b, 0);
  const tw = [], tl = [];
  for (let wy = Math.max(0, Math.floor(y0)); wy <= Math.min(H - 1, Math.floor(y1)); wy++)
    for (let wx = Math.max(0, Math.floor(x0)); wx <= Math.min(W - 1, Math.floor(x1)); wx++) {
      const dx = wx + .5 - t.x, dy = wy + .5 - t.y, lx = Math.floor(c * dx + s * dy), ly = Math.floor(-s * dx + c * dy);
      if (lx < 0 || ly < 0 || lx >= b.lw || ly >= b.lh) continue;
      const l = ly * b.lw + lx; if (!b.lt[l]) continue;
      const i = wy * W + wx;
      if (bodyMark[i] && bodyMark[i] !== tag) continue;         // un autre corps est déjà là
      if (ST[type[i]] === 1 && !bodyMark[i]) continue;          // paillasse ou trait en cours
      tw.push(i); tl.push(l); claim[i] = 1;
    }
  // la cavité du corps (intérieur d'un récipient) n'accueille pas la matière déplacée
  const cw = [];
  for (let k = 0; k < b.cav.length; k += 2) {
    const px = b.cav[k] + .5, py = b.cav[k + 1] + .5, gx = Math.floor(t.x + c * px - s * py), gy = Math.floor(t.y + s * px + c * py);
    if (gx < 0 || gy < 0 || gx >= W || gy >= H) continue;
    const g = gy * W + gx; if (!claim[g]) { claim[g] = 2; cw.push(g); }
  }
  // élan de la matière chassée : un corps qui entre vite dans un liquide le projette en gerbe
  const lv = b.rb.linvel(), sp = Math.hypot(lv.x, lv.y) * DT;
  if (sp > 1.2) { kickY = -Math.min(5, sp * .7); kickX = Math.min(3, sp * .45); kickCx = t.x; } else { kickX = kickY = 0; }
  for (let k = 0; k < tw.length; k++) {
    const i = tw[k], l = tl[k];
    if (type[i] !== 0 && ST[type[i]] !== 1) displace(i);
    type[i] = b.lt[l]; temp[i] = b.lT[l]; q[i] = b.lq[l]; lat[i] = b.llat[l]; dmg[i] = b.ldmg[l]; aux[i] = b.laux[l]; shade[i] = b.lsh[l];
    obj[i] = b.objId; bodyMark[i] = tag; vy[i] = 0; vx[i] = 0;
  }
  kickX = kickY = 0;
  for (const i of tw) claim[i] = 0;
  for (const i of cw) claim[i] = 0;
  b.pw = tw; b.pl = tl; b.sx = t.x; b.sy = t.y; b.sa = a;
}
function moved(b) {
  const t = b.rb.translation(), a = b.rb.rotation(), r = Math.max(b.lw, b.lh);
  return Math.abs(t.x - b.sx) > .2 || Math.abs(t.y - b.sy) > .2 || Math.abs(a - b.sa) * r > .2;
}

// ---------- pas complet ----------
export function rigidStep() {
  if (!world) return;
  for (const b of bodies) if (b) readback(b);
  convertNew();
  updateTerrain();
  for (const b of bodies) if (b) coupling(b);
  world.step();
  // garde-fou : vitesses bornées (le couplage avec la grille reste explicite)
  for (const b of bodies) {
    if (!b || b.rb.isSleeping()) continue;
    const v = b.rb.linvel(), s = Math.hypot(v.x, v.y);
    if (s > VMAXB) b.rb.setLinvel({ x: v.x * VMAXB / s, y: v.y * VMAXB / s }, false);
    const w = b.rb.angvel(); if (Math.abs(w) > 12) b.rb.setAngvel(Math.sign(w) * 12, false);
  }
  const broken = [];
  for (const b of bodies) if (b) impacts(b, broken);
  const mv = bodies.filter(b => b && moved(b));
  for (const b of mv) unstamp(b);
  for (const b of mv) stamp(b);
  // les cellules cassées au choc deviennent des gravats ; la relecture du pas suivant fragmente le corps
  for (const i of broken) if (bodyMark[i]) { const o = type[i]; type[i] = DEBRIS; aux[i] = o; dmg[i] = 0; }
  return broken.length;
}

// Nombre de corps et de corps éveillés, pour l'affichage.
export function rigidStats() {
  let n = 0, awake = 0;
  for (const b of bodies) if (b) { n++; if (!b.rb.isSleeping()) awake++; }
  return { n, awake };
}

// Souffle d'une explosion : impulsion radiale sur chaque corps à portée, appliquée à sa cellule la plus proche.
const BLAST_K = 1500;
export function blastBodies(cx, cy, E, R) {
  for (const b of bodies) {
    if (!b) continue;
    const [x0, y0, x1, y1] = bodyAabb(b, R);
    if (cx < x0 || cx > x1 || cy < y0 || cy > y1) continue;
    let best = 1e9, bx = 0, by = 0;
    for (const i of b.pw) { const x = i % W + .5, y = ((i / W) | 0) + .5, d = Math.hypot(x - cx, y - cy); if (d < best) { best = d; bx = x; by = y; } }
    if (best >= R) continue;
    const d = Math.max(best, 1), f = 1 - best / R, J = BLAST_K * E * f * f;
    b.rb.applyImpulseAtPoint({ x: (bx - cx) / d * J, y: (by - cy) / d * J }, { x: bx, y: by }, true);
  }
}

// Impulsion de pression sur une face d'un corps (voir blast.js).
export function pressBody(id, x, y, jx, jy) {
  const b = bodies[id]; if (!b) return;
  b.rb.applyImpulseAtPoint({ x: jx, y: jy }, { x, y }, true);
}

// Pousse les corps sous le pinceau (outil « main »).
export function pokeAt(x, y, r, vx, vy2) {
  for (const b of bodies) {
    if (!b) continue;
    const [x0, y0, x1, y1] = bodyAabb(b, r);
    if (x < x0 || x > x1 || y < y0 || y > y1) continue;
    const m = b.rb.mass();
    b.rb.applyImpulseAtPoint({ x: vx * m * .5, y: vy2 * m * .5 }, { x, y }, true);
  }
}

