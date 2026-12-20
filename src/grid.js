// État de la grille : un automate cellulaire où chaque cellule est un petit volume de matière.
// Les tableaux sont exportés en liaison vivante : alloc() les remplace et tous les modules voient la nouvelle version.
import { ST, DENS, AMB, NX, NY } from './materials.js';

export let W = 0, H = 0, N = 0, frame = 0;
export let type, temp, vy, vx, shade, stamp, q, lat, dmg, aux, flash, cher, obj;
// bodyMark[i] = numéro du corps rigide (Rapier) qui occupe la cellule, + 1 ; 0 si aucun
export let bodyMark;
export let objSeq = 0, curObj = 0;

export function newObj() { curObj = ++objSeq; return curObj; }
export function nextObj() { return ++objSeq; }
export function tick() { frame++; }

export function alloc(w, h) {
  W = w; H = h; N = w * h;
  type = new Uint16Array(N); temp = new Float32Array(N).fill(AMB); vy = new Float32Array(N); vx = new Float32Array(N);
  shade = new Uint8Array(N); stamp = new Uint32Array(N); q = new Float32Array(N).fill(.21);
  lat = new Float32Array(N); dmg = new Float32Array(N); aux = new Uint16Array(N);
  flash = new Float32Array(N); cher = new Float32Array(N); obj = new Uint32Array(N);
  bodyMark = new Int32Array(N);
  for (let i = 0; i < N; i++) shade[i] = Math.random() * 255 | 0;
}

export function adoptObj(i, t) {
  const x = i % W;
  for (let k = 0; k < 4; k++) {
    const nx = x + NX[k]; if (nx < 0 || nx >= W) continue;
    const j = i + NX[k] + NY[k] * W;
    if (j >= 0 && j < N && type[j] === t && !bodyMark[j]) return obj[j];
  }
  return ++objSeq;
}
export function setT(i, t, T, qq, a) {
  if (ST[t] === 1 && type[i] !== t && !bodyMark[i]) obj[i] = adoptObj(i, t);
  type[i] = t; temp[i] = T; q[i] = qq; aux[i] = a; lat[i] = 0; vy[i] = 0; vx[i] = 0; dmg[i] = 0;
}
export function swap(a, b) {
  let t = type[a]; type[a] = type[b]; type[b] = t;
  t = shade[a]; shade[a] = shade[b]; shade[b] = t;
  t = aux[a]; aux[a] = aux[b]; aux[b] = t;
  let f = temp[a]; temp[a] = temp[b]; temp[b] = f;
  f = vy[a]; vy[a] = vy[b]; vy[b] = f;
  f = vx[a]; vx[a] = vx[b]; vx[b] = f;
  f = q[a]; q[a] = q[b]; q[b] = f;
  f = lat[a]; lat[a] = lat[b]; lat[b] = f;
  f = dmg[a]; dmg[a] = dmg[b]; dmg[b] = f;
  { const o = obj[a]; obj[a] = obj[b]; obj[b] = o; }
  { const m = bodyMark[a]; bodyMark[a] = bodyMark[b]; bodyMark[b] = m; }
  stamp[a] = frame; stamp[b] = frame;
}
export const fluid = t => { const s = ST[t]; return s === 0 || s === 3 || s === 4; };
export const gasRho = (t, T) => DENS[t] * 293 / (T > -200 ? T + 273 : 73);

// ---- voisinage ----
export function findN(x, y, tt) { const k0 = Math.random() * 4 | 0; for (let s = 0; s < 4; s++) { const k = (k0 + s) & 3, nx = x + NX[k], ny = y + NY[k]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny * W + nx; if (type[j] === tt) return j; } return -1; }
export function findAir(x, y, min) { const k0 = Math.random() * 4 | 0; for (let s = 0; s < 4; s++) { const k = (k0 + s) & 3, nx = x + NX[k], ny = y + NY[k]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny * W + nx; if (type[j] === 0 && q[j] > min) return j; } return -1; }
export function hotN(x, y, T) { for (let k = 0; k < 4; k++) { const nx = x + NX[k], ny = y + NY[k]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny * W + nx; if (temp[j] > T && ST[type[j]] !== 0 && ST[type[j]] !== 4) return true; } return false; }
export function heatTo(x, y, T) { for (let k = 0; k < 4; k++) { const nx = x + NX[k], ny = y + NY[k]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny * W + nx; if (ST[type[j]] !== 0) temp[j] = Math.max(temp[j], T); } }
export function heatAround(x, y, d) { for (let k = 0; k < 4; k++) { const nx = x + NX[k], ny = y + NY[k]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny * W + nx; temp[j] = Math.min(temp[j] + d, 3000); } }
