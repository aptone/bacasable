// Prépare, à chaque image, les textures de la grille envoyées au GPU :
//   alb : couleur de base (alpha droit) des solides et poudres, et du rendu des vues thermique / contraintes
//   em  : émission (incandescence, flammes, éclairs, neutrons), source du halo et de la lumière portée
//   liq : liquides en alpha prémultiplié, échantillonnés en linéaire pour une surface lisse
//   gas : gaz et flammes en alpha prémultiplié, flous
//   aux : r occupation (relief, ombrage), g chaleur (ondulation de l'air), b motif de matière, a variation aléatoire
import {
  ST, CR, CG, CB, GAS_A, LALPHA, FE_COL, FOAM_COL, FTINT, NT, PATD, GLOW,
  E, FIRE, FE, FEL, DEBRIS, LEST, FOAM, H2O2, BURN, GLASS, BENCH,
  SAND, STONE, WOOD, ICE, CU, AL, MG, NA, POT, LI, CD, URA, FP, CARB, ORE, NACL, KI, BIC, NAOH, OXI, SUL, SOAP, LAVA, GLASSL, COR,
} from '../materials.js';
import { W, H, type, temp, q, aux, shade, flash, cher, dmg } from '../grid.js';
import { R } from '../sim/structure.js';
import { pn, pxA, pyA, pk } from '../sim/particles.js';

export let alb, em, liq, gas, auxB, colD;
export function allocBuffers() {
  const n = W * H * 4;
  alb = new Uint8Array(n); em = new Uint8Array(n); liq = new Uint8Array(n); gas = new Uint8Array(n); auxB = new Uint8Array(n);
  colD = new Uint16Array(W);
}

// motif procédural appliqué par le shader
export const PAT = new Uint8Array(NT);
[SAND, CARB, ORE, NACL, KI, BIC, NAOH, OXI, SUL, DEBRIS, FP].forEach(t => PAT[t] = 1);  // grains
[STONE].forEach(t => PAT[t] = 2);                                                       // roche veinée
[WOOD].forEach(t => PAT[t] = 3);                                                        // fibres
[FE, CU, AL, MG, NA, POT, LI, CD, URA].forEach(t => PAT[t] = 4);                        // métal brossé
[GLASS, ICE].forEach(t => PAT[t] = 5);                                                  // verre
[LEST].forEach(t => PAT[t] = 7);
[BENCH, BURN].forEach(t => PAT[t] = 8);
[FOAM, SOAP].forEach(t => PAT[t] = 9);                                                  // mousse
[LAVA, FEL, GLASSL, COR].forEach(t => PAT[t] = 6);                                      // liquide visqueux chaud

const TSTOPS = [[-50, [90, 200, 255]], [0, [40, 90, 200]], [20, [22, 26, 64]], [100, [120, 30, 140]], [400, [220, 50, 40]], [900, [255, 170, 20]], [2500, [255, 255, 235]]];
const TL = 2551, TLUT = new Uint8Array(TL * 3);
for (let k = 0; k < TL; k++) { const T = k - 50; let s = 0; while (s < TSTOPS.length - 2 && T > TSTOPS[s + 1][0]) s++; const [t0, c0] = TSTOPS[s], [t1, c1] = TSTOPS[s + 1], u = Math.min(Math.max((T - t0) / (t1 - t0), 0), 1); for (let c = 0; c < 3; c++) TLUT[k * 3 + c] = c0[c] + (c1[c] - c0[c]) * u; }
const SSTOPS = [[0, [38, 70, 150]], [.5, [50, 180, 120]], [.8, [235, 200, 50]], [1, [235, 55, 40]]];
const SL = 121, SLUT = new Uint8Array(SL * 3);
for (let k = 0; k < SL; k++) { const v = k / 100; let s = 0; while (s < SSTOPS.length - 2 && v > SSTOPS[s + 1][0]) s++; const [t0, c0] = SSTOPS[s], [t1, c1] = SSTOPS[s + 1], u = Math.min(Math.max((v - t0) / (t1 - t0), 0), 1); for (let c = 0; c < 3; c++) SLUT[k * 3 + c] = v > 1 ? 255 - (v - 1) * 300 : c0[c] + (c1[c] - c0[c]) * u; }

const cl = v => v < 0 ? 0 : v > 255 ? 255 : v;

export function fillBuffers(vm) {
  colD.fill(0);
  for (let y = 0, i = 0, p = 0; y < H; y++) for (let x = 0; x < W; x++, i++, p += 4) {
    const t = type[i], T = temp[i], s = ST[t];
    let r = 0, g = 0, b = 0, a = 0, er = 0, eg = 0, ebb = 0;
    let lr = 0, lg = 0, lb = 0, la = 0, gr = 0, gg = 0, gb = 0, ga = 0;
    let occ = 0, pat = 0;
    if (vm === 1) {
      let k = (T + 50) | 0; if (k < 0) k = 0; else if (k >= TL) k = TL - 1; k *= 3;
      r = TLUT[k]; g = TLUT[k + 1]; b = TLUT[k + 2]; a = 255;
      if (t !== E && s !== 4) { r = r * .85 + 20; g = g * .85 + 20; b = b * .85 + 20; }
    } else if (t === E) {
      if (T > 70) { const v = Math.min(40, (T - 70) * .12) / 255; ga = v; gr = 255 * v; gg = 150 * v; gb = 80 * v; }
    } else if (t === FIRE) {
      const u = Math.min(Math.max((T - 300) / 1300, 0), 1), c = FTINT[aux[i]], k = .3 + u * .7;
      if (aux[i] === 0) { er = 255 * k; eg = (70 + u * 160) * k; ebb = (20 + u * 60) * k; } else { er = c[0] * k; eg = c[1] * k; ebb = c[2] * k; }
      ga = .55; gr = er * .5 * ga; gg = eg * .5 * ga; gb = ebb * .5 * ga;
    } else if (s === 4) {
      ga = GAS_A[t]; gr = CR[t] * ga; gg = CG[t] * ga; gb = CB[t] * ga;
      // décharge électrique dans les gaz rares (l'étincelle les chauffe) : lueur colorée
      const gl = GLOW[t]; if (gl && T > 250) { const u = Math.min((T - 250) / 700, 1); er = gl[0] * u; eg = gl[1] * u; ebb = gl[2] * u; ga = Math.max(ga, .35 * u); gr = er * ga; gg = eg * ga; gb = ebb * ga; }
    } else {
      let cr, cg, cb;
      if (t === FE || t === FEL) { const c = FE_COL[q[i] < .02 ? 0 : q[i] <= 2.1 ? 1 : 2]; cr = c[0]; cg = c[1]; cb = c[2]; }
      else if (t === DEBRIS) { const sr = aux[i]; if (sr === FE) { const c = FE_COL[q[i] < .02 ? 0 : q[i] <= 2.1 ? 1 : 2]; cr = c[0] * .7; cg = c[1] * .7; cb = c[2] * .7; } else { cr = CR[sr] * .7; cg = CG[sr] * .7; cb = CB[sr] * .7; } }
      else if (t === LEST) { const hz = ((x + y) >> 1) & 1; cr = hz ? 205 : 44; cg = hz ? 165 : 44; cb = hz ? 40 : 48; }
      else if (t === FOAM) { const c = FOAM_COL[aux[i] % 6]; cr = c[0]; cg = c[1]; cb = c[2]; }
      else if (t === H2O2 && aux[i]) { const c = FOAM_COL[aux[i] % 6]; cr = CR[t] * .6 + c[0] * .4; cg = CG[t] * .6 + c[1] * .4; cb = CB[t] * .6 + c[2] * .4; }
      else if (t === BURN && aux[i]) { cr = 200; cg = 168; cb = 86; }
      else { cr = CR[t]; cg = CG[t]; cb = CB[t]; }
      let f = (t === LEST || t === BENCH) ? 1 : .9 + shade[i] * .0008;
      if (s === 3) { const d = colD[x]; f *= 1 - Math.min(d, 30) * .011; }
      r = cr * f; g = cg * f; b = cb * f;
      if (T > 500) {
        const u = Math.min((T - 500) / 1600, 1); er = 255 * Math.min(1, u * 1.6); eg = 255 * u * .72; ebb = 255 * u * u * .55;
        const m = Math.min(u * 1.5, 1) * .7; r += (255 - r) * m; g += (110 - g) * m * .5; b *= 1 - m * .5;
      }
      if (s === 3) {
        la = LALPHA[t] / 255; lr = r * la; lg = g * la; lb = b * la; occ = 150;
        pat = PAT[t] || PATD[t];
      } else {
        a = t === GLASS ? 200 : 255; occ = 255; pat = PAT[t] || PATD[t];
        if (dmg[i] > 0) { const d = Math.min(dmg[i], 1) * .35; r *= 1 - d; g *= 1 - d; b *= 1 - d; }
      }
    }
    colD[x] = s === 3 ? colD[x] + 1 : 0;
    if (vm === 2) {
      if (s === 1 && t !== LEST) { let k = Math.round(R[i] * 100); if (k >= SL) k = SL - 1; if (k < 0) k = 0; k *= 3; r = SLUT[k]; g = SLUT[k + 1]; b = SLUT[k + 2]; a = 255; if (dmg[i] > 0) r = Math.min(255, r + dmg[i] * 80); er = eg = ebb = 0; }
      else if (t !== LEST) { a *= .3; la *= .3; lr *= .3; lg *= .3; lb *= .3; ga *= .3; gr *= .3; gg *= .3; gb *= .3; }
    }
    const fl = flash[i]; if (fl > .01) { er += 255 * fl; eg += 225 * fl; ebb += 180 * fl; flash[i] = fl * .78; }
    const chv = cher[i]; if (chv > .01) { er += 30 * chv; eg += 110 * chv; ebb += 255 * chv; cher[i] = chv * .85; }
    alb[p] = cl(r); alb[p + 1] = cl(g); alb[p + 2] = cl(b); alb[p + 3] = a;
    em[p] = cl(er); em[p + 1] = cl(eg); em[p + 2] = cl(ebb); em[p + 3] = 255;
    liq[p] = cl(lr); liq[p + 1] = cl(lg); liq[p + 2] = cl(lb); liq[p + 3] = la * 255;
    gas[p] = cl(gr); gas[p + 1] = cl(gg); gas[p + 2] = cl(gb); gas[p + 3] = cl(ga * 255);
    const heat = T > 120 && (s === 0 || s === 4) ? cl((T - 120) / 6) : T > 400 ? cl((T - 400) / 10) : 0;
    auxB[p] = occ; auxB[p + 1] = heat; auxB[p + 2] = pat * 16; auxB[p + 3] = shade[i];
  }
  for (let n = 0; n < pn; n++) {
    const x = pxA[n] | 0, y = pyA[n] | 0; if (x < 0 || y < 0 || x >= W || y >= H) continue;
    const p = (y * W + x) * 4, k = pk[n];
    if (k === 1) { em[p] = cl(em[p] + 255); em[p + 1] = cl(em[p + 1] + 190); em[p + 2] = cl(em[p + 2] + 90); }
    else if (k === 0) { em[p] = cl(em[p] + 90); em[p + 1] = cl(em[p + 1] + 150); em[p + 2] = cl(em[p + 2] + 170); }
    else { em[p] = cl(em[p] + 25); em[p + 1] = cl(em[p + 1] + 60); em[p + 2] = cl(em[p + 2] + 130); }
  }
}
