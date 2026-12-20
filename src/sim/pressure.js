// Pression dans les liquides : vases communicants.
// L'automate fait couler et s'étaler le liquide, mais ne transmet pas la pression : dans un tube en U, les deux
// niveaux ne s'égalisent jamais. Ici, chaque masse de liquide connexe fait passer du liquide de sa surface libre
// la plus haute vers sa case libre la plus basse, tant que l'écart dépasse une case. La masse est conservée.
import { W, H, N, type, vy, vx, bodyMark, swap } from '../grid.js';
import { ST, VISC } from '../materials.js';

let label, queue, gen = 0;
export function allocPressure() { label = new Int32Array(N); queue = new Int32Array(N); gen = 0; }

const isLiq = i => ST[type[i]] === 3;
const isFree = i => { const s = ST[type[i]]; return (s === 0 || s === 4) && !bodyMark[i]; };

export function pressure() {
  if (++gen > 2e9) { label.fill(0); gen = 1; }
  const tag0 = gen;
  for (let i0 = 0; i0 < N; i0++) {
    if (!isLiq(i0) || label[i0] >= tag0) continue;
    // région connexe de liquide
    const id = ++gen;
    let head = 0, tail = 0; queue[tail++] = i0; label[i0] = id;
    const surf = [], free = [];
    let visc = 0;
    while (head < tail) {
      const i = queue[head++], x = i % W, y = (i / W) | 0;
      visc += VISC[type[i]];
      // surface libre au repos : de l'air au-dessus, et pas en train de tomber
      if (y > 0 && isFree(i - W) && vy[i] === 0) surf.push(i);
      for (let k = 0; k < 4; k++) {
        const nx = k === 0 ? x - 1 : k === 1 ? x + 1 : x, ny = k === 2 ? y - 1 : k === 3 ? y + 1 : y;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if (isLiq(j)) { if (label[j] < tag0) { label[j] = id; queue[tail++] = j; } continue; }
        // case libre bordant la région ; une bulle (liquide au-dessus) n'en est pas une
        if (isFree(j) && label[j] !== id && (ny === 0 || !isLiq(j - W))) { label[j] = id; free.push(j); }
      }
    }
    if (!surf.length || !free.length) continue;
    // nombre de transferts par pas : proportionnel à la taille, ralenti par la viscosité
    const size = tail, moves = Math.max(1, Math.round(size / 120 * (visc / size)));
    surf.sort((a, b) => a - b);              // indice croissant = plus haut d'abord
    free.sort((a, b) => b - a);              // plus bas d'abord
    let s = 0, f = 0;
    for (let m = 0; m < moves && s < surf.length && f < free.length; m++) {
      // à hauteur égale, on tire au hasard parmi les surfaces les plus hautes
      const ys = (surf[s] / W) | 0;
      let e = s; while (e < surf.length && ((surf[e] / W) | 0) === ys) e++;
      const k = s + ((Math.random() * (e - s)) | 0);
      const a = surf[k], b = free[f], yb = (b / W) | 0;
      if (yb < ys + 2) break;
      swap(a, b); vy[b] = 0; vx[b] = 0;
      surf[k] = surf[s]; s++; f++;
    }
  }
}
