// Chimie générique des éléments, composés et alliages ajoutés par le registre :
// changements de phase, combustions, attaque par les halogènes et les acides, sulfures, alliages,
// décompositions thermiques, catalyse, radioactivité.
import { H, W, aux, cher, findAir, findN, flash, heatTo, q, setT, temp, type } from '../grid.js';
import { blast } from './blast.js';
import {
  CARB, CO2, E, FIRE, FOAM, FP, GLASS, GLASSL, GLYC, H2, KI, MG, NAOH, NT, NX, NY, O2, OIL, SAND, SMOKE, SO2, SODA, ST, STEAM, SUL, WATER, WOOD, AL,
  addMat, METAL, PH_HI, PH_HIT, PH_L, PH_LO, PH_LOT, PH_V, RAD, ZOF,
} from '../materials.js';
import { found } from '../reactions.js';
import { ACID, ALLOYP, ALLOYS, ALLOY_OF, BASE, C, CARBO, CATAL, EL, ELPH, FUEL, HALZ, OXZ, SOLSALT, isMetalZ, saltOf, solutionOf, sym } from '../chem/registry.js';
import { EDATA } from '../chem/data.js';
import { findOx, pushUp, trans, useOx } from './heat.js';
import { neutron, spark } from './particles.js';

// fumée blanche de chlorure d'ammonium : un aérosol qui retombe lentement en poudre
export const NH4SMOKE = addMat({ name: "Fumée de chlorure d'ammonium", form: 'NH₄Cl', st: 4, dens: 2.4, col: [244, 244, 244], ga: .6, diff: .15, info: '' });

// voisin dont la matière satisfait f ; départ aléatoire pour ne pas favoriser une direction
function nb(x, y, f) {
  const k0 = Math.random() * 4 | 0;
  for (let s = 0; s < 4; s++) {
    const k = (k0 + s) & 3, nx = x + NX[k], ny = y + NY[k];
    if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
    const j = ny * W + nx; if (f(type[j], j)) return j;
  }
  return -1;
}
const empty = (x, y) => findN(x, y, E);
function emit(x, y, t, T) { const e = empty(x, y); if (e >= 0) setT(e, t, T ?? temp[e], 0, 0); return e; }
function flame(x, y, T, tint) { const e = empty(x, y); if (e >= 0) setT(e, FIRE, T, 0, tint); }
const solidOf = (z, T) => { const p = ELPH[z]; if (!p) return EL[z]; if (p.g && T >= (EDATA[z].tb ?? 1e9)) return p.g; if (p.l && T >= (EDATA[z].tf ?? 1e9)) return p.l; return p.s || EL[z]; };

// ---- données de réactivité ----
// combustion vive : [température d'inflammation, teinte de flamme, température atteinte, probabilité]
const BURNZ = { 4: [900, 6, 2400, .2], 5: [700, 13, 2000, .2], 14: [1400, 6, 2000, .1], 15: [34, 16, 900, .4], 20: [790, 10, 2000, .2], 22: [1200, 6, 2600, .2],
  30: [900, 14, 1800, .15], 33: [350, 19, 900, .1], 34: [300, 19, 800, .1], 37: [15, 8, 1100, .02], 38: [700, 11, 1800, .2], 40: [1100, 6, 2500, .2], 51: [630, 19, 1000, .1],
  55: [15, 9, 1000, .02], 56: [550, 12, 1800, .2], 58: [160, 6, 1800, .3], 63: [150, 0, 1200, .05], 72: [1000, 6, 2500, .2], 90: [500, 6, 2500, .1], 87: [15, 8, 900, .02] };
for (const z of [57, 59, 60, 61, 62, 64, 65, 66, 67, 68, 69, 70, 71]) BURNZ[z] = [450, 0, 1600, .05];
const OXV = { 5: 3, 14: 4, 15: 5, 33: 3, 34: 4, 51: 3, 52: 4, 26: 3, 82: 2, 50: 4 };
const NOBLE = new Set([44, 45, 46, 47, 76, 77, 78, 79, 73]);
// réaction avec l'eau froide : probabilité, chauffe
const WATZ = { 20: [.04, 25], 38: [.06, 35], 56: [.1, 45], 88: [.1, 45], 63: [.02, 10] };
for (const z of [57, 58, 59, 60, 61, 62, 64, 65, 66, 67, 68, 69, 70, 71]) WATZ[z] = WATZ[z] || [.002, 5];
// halogènes : réactivité de base
const KH = { 9: .5, 17: .12, 35: .05, 53: .015, 85: .01 };
const THAL = { 9: 0, 17: 250, 35: 200, 53: 150, 85: 150 };
// réduction des oxydes par le carbone : température minimale
const REDT = { 29: 700, 82: 700, 50: 900, 30: 1000, 28: 1000, 27: 1000, 26: 1000, 47: 300, 83: 800, 51: 800, 48: 900, 42: 1200, 74: 1300, 25: 1400 };
// sulfuration : température minimale, violence
const SULT = { 80: [0, 0], 47: [0, 0], 30: [400, 2], 26: [500, 1], 29: [300, 1], 82: [400, 1], 11: [100, 2], 19: [100, 2], 48: [300, 1], 28: [500, 1], 27: [500, 1], 50: [300, 1] };
// combustibles : [inflammation, produit, souffle]
const FUELS = [null, [580, CO2, .4], [600, CO2, .1], [260, SO2, .2], [365, CO2, .05]];

// ---- règles par matière ----
export function genchem(i, x, y, t) {
  const T = temp[i];
  // solutions : à ébullition, l'eau part et le sel cristallise
  if (SOLSALT[t]) {
    if (T >= 100 && Math.random() < .12) { let s = SOLSALT[t]; if (s === C.CuSO4) s = C['CuSO4·5H2O']; if (Math.random() < .35) setT(i, s, T, 0, 0); else setT(i, STEAM, 101, 0, 0); found('cristal'); return; }
  } else if (PH_HI[t] || PH_LO[t]) {
    // liquides volatils (brome, éthanol, gaz liquéfiés) : évaporation en surface sous le point d'ébullition
    const hi = PH_HI[t];
    if (hi && ST[t] === 3 && ST[hi] === 4 && PH_HIT[t] < 100 && T > PH_HIT[t] - 70 && Math.random() < .004) {
      const e = empty(x, y); if (e >= 0) { setT(e, hi, T, 0, 0); temp[i] -= 1.5; }
    }
    if (trans(i, PH_LOT[t], PH_L[t], PH_LO[t] || -1, PH_HIT[t], PH_V[t], PH_HI[t] || -1)) { if (ALLOY_OF[t] >= 0 && type[i] === ALLOYS[ALLOY_OF[t]].ts && aux[i]) aux[i] = 0; return; }
  }
  const z = ZOF[t];
  if (RAD[t] && radio(i, x, y, t, z)) return;
  if (z) { if (element(i, x, y, t, z, T)) return; }
  if (HALZ[t]) { halogen(i, x, y, t, HALZ[t], T); return; }
  if (ACID[t]) { acid(i, x, y, t, ACID[t], T); return; }
  if (FUEL[t]) { fuel(i, x, y, t, T); return; }
  if (OXZ[t] && T > (REDT[OXZ[t]] ?? 1e9)) { const j = findN(x, y, CARB); if (j >= 0 && Math.random() < .2) { const zz = OXZ[t]; setT(i, solidOf(zz, T), T, zz === 26 ? .3 : 0, 0); q[j] -= .3; if (q[j] <= 0) setT(j, CO2, temp[j], 0, 0); found('red2'); return; } }
  if (ALLOY_OF[t] >= 0) { alloySide(i, x, y, t, T); return; }
  compound(i, x, y, t, T);
}

function radio(i, x, y, t, z) {
  const r = RAD[t];
  if (r === 1) { if (Math.random() < .05) temp[i] += .3; return false; }
  if (r === 2) {
    if (temp[i] < (z === 84 ? 650 : 160)) temp[i] += z === 84 ? 2 : .4;
    cher[i] = Math.max(cher[i], z === 88 || z === 89 ? .55 : .25);
    if (z === 98 && Math.random() < .004) neutron(x, y);
    if (Math.random() < 2e-4) found('radio');
    return false;
  }
  // éphémère : se désintègre en produits de désintégration
  const p = z >= 104 ? .05 : z === 87 ? .0015 : z === 85 ? .003 : .004;
  if (Math.random() < p) {
    setT(i, FP, temp[i] + 200, 0, 0); flash[i] = Math.min(flash[i] + 1, 2); found('radio');
    if (z >= 100 && Math.random() < .4) neutron(x, y);
    return true;
  }
  cher[i] = Math.max(cher[i], .4);
  return false;
}

function element(i, x, y, t, z, T) {
  const metal = METAL[t], s = ST[t];
  // alliages : métal au contact d'un autre métal, l'un des deux liquide
  if (metal) {
    const j = nb(x, y, (tt, jj) => METAL[tt] && ZOF[tt] && ZOF[tt] !== z && ALLOYP[Math.min(z, ZOF[tt]) + '-' + Math.max(z, ZOF[tt])] !== undefined && (s === 3 || ST[tt] === 3));
    if (j >= 0) {
      const z2 = ZOF[type[j]], a = ALLOYS[ALLOYP[Math.min(z, z2) + '-' + Math.max(z, z2)]], Tm = Math.max(T, temp[j]);
      const cold = a.id === 'amalgame' || a.id === 'galinstan';
      if ((cold || Tm > a.tf) && Math.random() < (cold ? .03 : .2)) {
        const Tn = (T + temp[j]) / 2, other = z === 80 ? type[j] : t;
        setT(i, a.tl, Tn, 0, a.id === 'amalgame' ? EL[ZOF[other]] : 0); setT(j, a.tl, Tn, 0, a.id === 'amalgame' ? EL[ZOF[other]] : 0);
        found(a.id === 'amalgame' ? 'amalgame' : 'alliage'); return true;
      }
    }
  }
  // phosphore blanc : s'oxyde lentement à l'air, s'échauffe et finit par s'enflammer (sous l'eau, rien)
  if (z === 15 && T <= 40 && s === 2) { if (findAir(x, y, .1) >= 0) temp[i] += .3; }
  // palladium : éponge à hydrogène
  if (z === 46) {
    if (T < 200 && q[i] < 40) { const j = findN(x, y, H2); if (j >= 0 && Math.random() < .3) { setT(j, E, temp[j], 0, 0); q[i] += 1; found('pd'); return true; } }
    else if (T >= 200 && q[i] >= 1 && Math.random() < .1) { if (emit(x, y, H2, T) >= 0) q[i] -= 1; }
  }
  // platine : catalyse l'inflammation de l'hydrogène à froid
  if (z === 78 && Math.random() < .1) { const j = findN(x, y, H2); if (j >= 0) { temp[j] = Math.max(temp[j], 700); temp[i] = Math.max(T, 650); heatTo(x, y, 650); found('pt'); } }
  // mercure chauffé à l'air : oxyde rouge (expérience de Lavoisier)
  if (z === 80 && T > 300 && T < 450 && Math.random() < .004) { const j = findOx(x, y); if (j >= 0) { useOx(j, .05); setT(i, C.HgO, T, 0, 0); found('lavoisier'); return true; } }
  // réaction avec l'eau (alcalino-terreux, lanthanides)
  const w = WATZ[z];
  if (w && s !== 4) {
    const j = findN(x, y, WATER);
    if (j >= 0 && Math.random() < w[0]) {
      temp[i] = Math.min(T + w[1], 900);
      if (Math.random() < .35) setT(i, saltOf(z, 'OH'), temp[i], 0, 0);
      if (emit(x, y, H2, Math.max(60, temp[i])) < 0 && Math.random() < .3) setT(j, H2, 60, 0, 0);
      found('alt'); return true;
    }
  }
  // combustion vive ou oxydation lente
  const b = BURNZ[z];
  if (b && T > b[0] && Math.random() < b[3]) {
    const j = findOx(x, y);
    if (j >= 0) {
      useOx(j, .05);
      const ox = z === 15 ? C.P4O10 : saltOf(z, 'O', OXV[z]);
      setT(i, ox, Math.max(T, b[2]), 0, 0); flame(x, y, b[2], b[1]);
      if (z === 58 || z === 22 || z === 40) spark(x, y, 2);
      if (z === 15) { const e = empty(x, y); if (e >= 0) setT(e, SMOKE, 400, 0, 0); }
      heatTo(x, y, Math.min(b[2], 900));
      found(z === 15 ? 'phos' : 'oxyd'); return true;
    }
  } else if (metal && !b && !NOBLE.has(z) && z !== 80 && T > 400 && s !== 4 && Math.random() < .004) {
    const j = findOx(x, y); if (j >= 0) { useOx(j, .02); setT(i, saltOf(z, 'O', OXV[z]), T, 0, 0); found('oxyd'); return true; }
  }
  // gaz : azote et hydrogène sur du fer vers 450 °C (procédé Haber-Bosch)
  if (z === 7 && T > 380 && T < 650 && Math.random() < .05) {
    const j = findN(x, y, H2), f = nb(x, y, tt => ZOF[tt] === 26);
    if (j >= 0 && f >= 0) { setT(i, C.NH3, T, 0, 0); setT(j, C.NH3, temp[j], 0, 0); found('haber'); return true; }
  }
  return false;
}

function halogen(i, x, y, t, zh, T) {
  if (zh === 85) return;
  const k = KH[zh] || .01;
  const j = nb(x, y, tt => tt === H2 || tt === WATER || tt === KI || tt === GLASS || tt === SAND || (ZOF[tt] && (METAL[tt] || ZOF[tt] === 54 || ZOF[tt] === 14)));
  if (j < 0) return;
  const tj = type[j], Tj = temp[j], Tm = Math.max(T, Tj);
  if (tj === H2) {
    if (zh === 9 || (zh === 17 && Tm > 250) || (zh === 35 && Tm > 300)) {
      const p = zh === 9 ? C.HF : zh === 17 ? C.HCl : 0; if (!p) return;
      setT(i, p, 1200, 0, 0); setT(j, p, 1200, 0, 0); heatTo(x, y, 900); blast(x, y, zh === 9 ? .8 : .35); found('hcl');
    }
    return;
  }
  if (tj === KI) { if (zh === 17 && Math.random() < .05) { setT(j, ELPH[53].s, Tj, 0, 0); setT(i, saltOf(19, 'Cl'), T, 0, 0); found('deplace'); } return; }
  if (tj === WATER) { if (zh === 9 && Math.random() < .2) { setT(j, C.HF, Tj + 40, 0, 0); setT(i, O2, T + 40, 0, 0); found('halog'); } return; }
  if (tj === GLASS || tj === SAND) { if (zh === 9 && Math.random() < .03) { setT(j, C.SiF4, Tj + 100, 0, 0); setT(i, O2, T, 0, 0); found('hf'); } return; }
  const z = ZOF[tj], cat = EDATA[z].c, fast = cat === 'alc' || cat === 'alt';
  if (z === 54) { if (zh === 9 && Tm > 300 && Math.random() < .05) { setT(j, C.XeF2, Tj, 0, 0); setT(i, E, T, 0, 0); found('xef2'); } return; }
  if (z === 14 && zh !== 9) return;
  if (!fast && zh !== 9 && Tm < THAL[zh]) return;
  if (Math.random() > k * (fast ? 2 : 1)) return;
  const v = z === 92 && zh === 9 ? 6 : undefined;
  const prod = z === 14 ? C.SiF4 : saltOf(z, sym(zh), v);
  const heat = 150 + (EDATA[zh].en - (EDATA[z].en || 1.5)) * 250;
  setT(j, prod, Math.min(Tj + heat, 2000), 0, 0); setT(i, E, T + heat * .5, 0, 0);
  if (zh === 9 || fast) { flame(x, y, 1300, 0); flash[j] = Math.min(flash[j] + .5, 2); }
  found('halog');
}

function acid(i, x, y, t, a, T) {
  const j = nb(x, y, tt => (METAL[tt] && ZOF[tt]) || BASE[tt] || CARBO[tt] || tt === WATER || tt === C['C12H22O11'] || tt === C['x:caramel'] || tt === NAOH || tt === SODA || tt === GLASS || tt === C.NH3);
  if (j < 0) return;
  const tj = type[j];
  if (tj === WATER) { if (a === 2 && T < 110 && Math.random() < .05) { temp[i] += 8; temp[j] += 8; found('dilution'); } return; }
  if (tj === GLASS) return;
  if (tj === C['C12H22O11'] || tj === C['x:caramel']) {
    if (a === 2 && Math.random() < .08) { setT(j, CARB, Math.max(temp[j], 120), 1, 0); if (!pushUp(j, CARB, 120, 0)) emit(x, y, STEAM, 120); else emit(x, y, STEAM, 120); temp[i] += 20; found('sucre'); }
    return;
  }
  if (tj === C.NH3) { if (a === 1 && Math.random() < .3) { setT(j, NH4SMOKE, temp[j], 0, 0); setT(i, WATER, T + 10, 0, 0); found('nh4cl'); } return; }
  if (BASE[tj] || tj === NAOH || tj === SODA) {
    if (Math.random() < .2) { const salt = (tj === NAOH || tj === SODA) && a === 1 ? solutionOf(11, 'Cl') : WATER; setT(i, salt, T + 25, 0, 0); setT(j, WATER, temp[j] + 25, 0, 0); found('neut'); }
    return;
  }
  if (CARBO[tj]) {
    if (Math.random() < .25) { setT(j, CO2, temp[j], 0, 0); if (!pushUp(i, FOAM, T, 5)) emit(x, y, FOAM, T); if (Math.random() < .3) setT(i, WATER, T, 0, 0); found('carbonate'); }
    return;
  }
  // métal attaqué par l'acide
  const z = ZOF[tj], en = EDATA[z].en || 1;
  let r;
  if (a === 4) r = (z === 73 || z === 77) ? 0 : .5;
  else if (a === 3) r = (NOBLE.has(z) && z !== 47 && z !== 46) || z === 79 ? 0 : .5;
  else r = Math.max(0, Math.min(1, (1.95 - en) * 1.2)) * (z === 82 ? .2 : 1);
  if (z === 29 || z === 80 || z === 47) r = a >= 3 ? .5 : 0;
  if (!r || Math.random() > r * (a === 5 ? .04 : .2)) return;
  const an = a === 2 ? 'SO4' : a === 3 ? 'NO3' : a === 4 && z === 79 ? 'AuCl4' : 'Cl';
  setT(i, a === 5 ? WATER : solutionOf(z, an), T + 15, 0, 0);
  const gas = a >= 3 ? C.NO2 : H2;
  if (Math.random() < .35) setT(j, gas, temp[j] + 15, 0, 0); else emit(x, y, gas, T + 15);
  found(a === 3 ? 'nitric' : a === 4 ? 'regale' : 'acidm');
}

function fuel(i, x, y, t, T) {
  const f = FUELS[FUEL[t]]; if (!f || T < f[0]) return;
  const j = findOx(x, y); if (j < 0) return;
  useOx(j, .1);
  setT(i, Math.random() < .5 ? f[1] : STEAM, 1500, 0, 0);
  flame(x, y, 1500, 15);
  if (ST[t] === 4 && f[2]) blast(x, y, f[2]);
  found('fuel');
}

function alloySide(i, x, y, t, T) {
  const a = ALLOYS[ALLOY_OF[t]];
  if (a.id === 'amalgame') {
    if (T > 357 && Math.random() < .03) { const m = aux[i]; setT(i, m && Math.random() < .6 ? solidOf(ZOF[m], T) : ELPH[80].g, T, 0, 0); found('dorure'); }
    return;
  }
  if (ST[t] !== 3) return;
  const j = nb(x, y, tt => ZOF[tt] && a.parts.includes(ZOF[tt]) && METAL[tt]);
  if (j >= 0 && T > a.tf && Math.random() < .03) setT(j, a.tl, (T + temp[j]) / 2, 0, 0);
}

// composés : décompositions et réactions particulières
function compound(i, x, y, t, T) {
  switch (t) {
    case C.CaCO3: if (T > 825 && Math.random() < .05) { setT(i, C.CaO, T - 20, 0, 0); emit(x, y, CO2, T); found('caco3'); } break;
    case C.CaO: { const j = findN(x, y, WATER); if (j >= 0 && Math.random() < .3) { setT(i, C['Ca(OH)2'], Math.min(T + 150, 320), 0, 0); if (temp[j] + 80 > 100 && Math.random() < .5) setT(j, STEAM, 110, 0, 0); else setT(j, C['Ca(OH)2'], Math.min(temp[j] + 100, 300), 0, 0); found('chaux'); } } break;
    case C['Ca(OH)2']: {
      if (T > 580 && Math.random() < .05) { setT(i, C.CaO, T, 0, 0); emit(x, y, STEAM, T); break; }
      const j = findN(x, y, CO2); if (j >= 0 && Math.random() < .05) { setT(i, C.CaCO3, T, 0, 0); setT(j, WATER, temp[j], 0, 0); found('carbonatation'); }
    } break;
    case C.HgO: if (T > 500 && Math.random() < .05) { setT(i, solidOf(80, T), T, 0, 0); emit(x, y, O2, T); found('hgo'); } break;
    case C['CuSO4·5H2O']: if (T > 150 && Math.random() < .05) { setT(i, C.CuSO4, T, 0, 0); emit(x, y, STEAM, T); found('cuso4'); } break;
    case C.CuSO4: { const j = findN(x, y, WATER); if (j >= 0 && Math.random() < .1) { setT(i, C['CuSO4·5H2O'], T + 20, 0, 0); setT(j, solutionOf(29, 'SO4'), temp[j] + 10, 0, 0); found('cuso4'); } } break;
    case C.KNO3: case C.KNO3 + 1: case C['x:poudre']: {
      const pd = t === C['x:poudre'];
      if (T < (pd ? 280 : 300)) break;
      const j = pd ? i : nb(x, y, tt => tt === CARB || tt === SUL || tt === WOOD || tt === OIL || tt === MG || tt === AL || tt === C['C12H22O11'] || tt === C['x:caramel']);
      if (j < 0 || Math.random() > .5) break;
      if (j !== i) setT(j, type[j] === SUL ? SO2 : CO2, 1500, 0, 0);
      setT(i, Math.random() < .5 ? SMOKE : FIRE, 1400, 0, 3);
      heatTo(x, y, 900); blast(x, y, pd ? .9 : .5); if (Math.random() < .2) spark(x, y, 1); found('poudre');
    } break;
    case C.KMnO4: {
      if (T > 240 && Math.random() < .03) { setT(i, C.MnO2, T, 0, 0); emit(x, y, O2, T); break; }
      const j = findN(x, y, GLYC); if (j >= 0 && Math.random() < .006) { setT(j, FIRE, 1200, 0, 3); setT(i, C.MnO2, 700, 0, 0); heatTo(x, y, 600); found('kmno4'); }
    } break;
    case C.NH4Cl: if (T > 338 && Math.random() < .1) { setT(i, C.NH3, T, 0, 0); emit(x, y, C.HCl, T); found('nh4cl'); } break;
    case NH4SMOKE: if (Math.random() < .004) setT(i, C.NH4Cl, T, 0, 0); break;
    case C.HCl: {
      const j = nb(x, y, tt => tt === C.NH3 || tt === WATER);
      if (j >= 0) { if (type[j] === C.NH3) { setT(i, NH4SMOKE, T, 0, 0); setT(j, NH4SMOKE, temp[j], 0, 0); found('nh4cl'); } else if (Math.random() < .3) { setT(j, C['x:hcl'], temp[j] + 5, 0, 0); setT(i, E, T, 0, 0); found('dissol'); } }
    } break;
    case C.NH3: { const j = findN(x, y, WATER); if (j >= 0 && Math.random() < .3) { setT(j, C['x:nh3aq'], temp[j] + 5, 0, 0); setT(i, E, T, 0, 0); found('dissol'); } } break;
    case C.HF: case C.HF + 1: { const j = nb(x, y, tt => tt === GLASS || tt === SAND || tt === GLASSL); if (j >= 0 && Math.random() < .03) { setT(j, C.SiF4, temp[j], 0, 0); setT(i, WATER, T, 0, 0); found('hf'); } } break;
    case C['C12H22O11']: if (T > 186 && Math.random() < .1) setT(i, C['x:caramel'], T, 0, 0); break;
    case C['x:caramel']:
      if (T > 350 && Math.random() < .05) { setT(i, CARB, T, 1, 0); emit(x, y, STEAM, T); found('caramel'); }
      else if (T > 300 && Math.random() < .05) { const j = findAir(x, y, .1); if (j >= 0) { q[j] -= .05; flame(x, y, 900, 0); } }
      break;
    case C['x:ciment']: { const j = findN(x, y, WATER); if (j >= 0 && Math.random() < .2) { setT(i, C['x:betonf'], T, 0, 0); if (Math.random() < .5) setT(j, C['x:betonf'], temp[j], 0, 0); } } break;
    case C['x:betonf']: if (Math.random() < (T > 60 ? .01 : .003)) { setT(i, C['x:beton'], T + 5, 0, 0); found('beton'); } break;
    case C.CaSO4: { const j = findN(x, y, WATER); if (j >= 0 && Math.random() < .05) { setT(i, C['x:platre'], T + 5, 0, 0); setT(j, C['x:platre'], temp[j] + 5, 0, 0); found('platre'); } } break;
    case C.O3: if (Math.random() < .001) setT(i, O2, T, 0, 0); break;
  }
}

// le soufre (case SUL de chem.js) se combine aux métaux : sulfures
export function sulfide(i, x, y) {
  const j = nb(x, y, tt => METAL[tt] && ZOF[tt] && SULT[ZOF[tt]] !== undefined);
  if (j < 0) return false;
  const z = ZOF[type[j]], [Tmin, vio] = SULT[z], Tm = Math.max(temp[i], temp[j]);
  if (Tm < Tmin || Math.random() > (Tmin === 0 ? (z === 47 ? .002 : .02) : .3)) return false;
  const prod = saltOf(z, 'S', z === 26 || z === 29 ? 2 : undefined), Tn = vio === 2 ? 1500 : vio === 1 ? Math.max(Tm, 900) : Tm;
  setT(j, prod, Tn, 0, 0); setT(i, Math.random() < .5 ? prod : E, Tn, 0, 0);
  if (vio === 2) { flash[j] = Math.min(flash[j] + 1, 2); blast(x, y, .5); flame(x, y, 1300, z === 30 ? 14 : 0); }
  heatTo(x, y, Tn * .7);
  found(z === 30 ? 'zns' : z === 80 ? 'hgs' : 'sulfure');
  return true;
}
// catalyse de l'eau oxygénée (MnO₂, platine) : utilisée par chem.js
export const catalN = (x, y) => nb(x, y, tt => CATAL[tt]) >= 0;
export { NT };
export const isMetalType = t => METAL[t] === 1;
export const isMZ = isMetalZ;
