// Formules chimiques : lecture, clé canonique, écriture avec indices, noms français des composés ioniques.
import { EDATA } from './data.js';
import { SYMS } from '../elements-syms.js';

export const ZBY = Object.fromEntries(SYMS.map((s, k) => [s, k + 1]));

// "Ca(OH)2", "CuSO4·5H2O" → { Ca:1, O:2, H:2 } …
export function parseFormula(f) {
  const parts = f.split(/[·.]/);
  const tot = {};
  for (let p of parts) {
    let mult = 1; const m = p.match(/^(\d+)(.*)$/); if (m) { mult = +m[1]; p = m[2]; }
    const c = parseGroup(p);
    for (const k in c) tot[k] = (tot[k] || 0) + c[k] * mult;
  }
  return tot;
}
function parseGroup(s) {
  const stack = [{}]; let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === '(') { stack.push({}); i++; continue; }
    if (ch === ')') {
      i++; let n = ''; while (i < s.length && /\d/.test(s[i])) n += s[i++];
      const g = stack.pop(), k = n ? +n : 1, top = stack[stack.length - 1];
      for (const e in g) top[e] = (top[e] || 0) + g[e] * k; continue;
    }
    const m = s.slice(i).match(/^([A-Z][a-z]?)(\d*)/);
    if (!m) { i++; continue; }
    const top = stack[stack.length - 1]; top[m[1]] = (top[m[1]] || 0) + (m[2] ? +m[2] : 1); i += m[0].length;
  }
  return stack[0];
}
// clé indépendante de l'ordre d'écriture
export const keyOf = c => Object.keys(c).filter(k => c[k] > 0).sort().map(k => k + c[k]).join('');
const SUBD = '₀₁₂₃₄₅₆₇₈₉';
export const subs = f => f.replace(/(·)?(\d+)/g, (m, dot, n) => dot ? m : [...n].map(d => SUBD[d]).join(''));
// formule d'un comptage : le moins électronégatif d'abord (convention des sels), C et H en tête pour l'organique
export function fmtCounts(c) {
  const ks = Object.keys(c).filter(k => c[k] > 0);
  if (ks.includes('C') && ks.includes('H')) ks.sort((a, b) => (a === 'C' ? -2 : a === 'H' ? -1 : 0) - (b === 'C' ? -2 : b === 'H' ? -1 : 0) || a.localeCompare(b));
  else ks.sort((a, b) => (EDATA[ZBY[a]].en || 0) - (EDATA[ZBY[b]].en || 0));
  return ks.map(k => k + (c[k] > 1 ? c[k] : '')).join('');
}

// ---- nomenclature des composés ioniques ----
// anions : nom, charge, et composition
export const ANIONS = {
  F: { n: 'fluorure', q: 1, c: { F: 1 } }, Cl: { n: 'chlorure', q: 1, c: { Cl: 1 } }, Br: { n: 'bromure', q: 1, c: { Br: 1 } }, I: { n: 'iodure', q: 1, c: { I: 1 } },
  O: { n: 'oxyde', q: 2, c: { O: 1 } }, S: { n: 'sulfure', q: 2, c: { S: 1 } }, Se: { n: 'séléniure', q: 2, c: { Se: 1 } }, Te: { n: 'tellurure', q: 2, c: { Te: 1 } },
  N: { n: 'nitrure', q: 3, c: { N: 1 } }, P: { n: 'phosphure', q: 3, c: { P: 1 } }, As: { n: 'arséniure', q: 3, c: { As: 1 } },
  C: { n: 'carbure', q: 4, c: { C: 1 } }, H: { n: 'hydrure', q: 1, c: { H: 1 } }, B: { n: 'borure', q: 3, c: { B: 1 } }, Si: { n: 'siliciure', q: 4, c: { Si: 1 } },
  OH: { n: 'hydroxyde', q: 1, c: { O: 1, H: 1 }, poly: true }, SO4: { n: 'sulfate', q: 2, c: { S: 1, O: 4 }, poly: true },
  NO3: { n: 'nitrate', q: 1, c: { N: 1, O: 3 }, poly: true }, CO3: { n: 'carbonate', q: 2, c: { C: 1, O: 3 }, poly: true },
  PO4: { n: 'phosphate', q: 3, c: { P: 1, O: 4 }, poly: true }, ClO3: { n: 'chlorate', q: 1, c: { Cl: 1, O: 3 }, poly: true },
  MnO4: { n: 'permanganate', q: 1, c: { Mn: 1, O: 4 }, poly: true },
};
const lc1 = n => n.charAt(0).toLowerCase() + n.slice(1);
export const deOf = n => (/^[aeiouyéèêâîôûhAEIOUYÉH]/.test(n) ? "d'" : 'de ') + lc1(n);
const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const gcd = (a, b) => b ? gcd(b, a % b) : a;
export function cationName(z, v) {
  const d = EDATA[z]; let n = d.n.replace(/ \d+$/, '');
  if (d.val.length > 1 && v) n += `(${ROM[v]})`;
  return n;
}
// composé ionique : métal z de valence v, anion a → { counts, name, formula }
export function ionic(z, v, a) {
  const an = ANIONS[a], g = gcd(v, an.q), nm = an.q / g, na = v / g, sym = SYMS[z - 1];
  const counts = { [sym]: nm };
  for (const e in an.c) counts[e] = (counts[e] || 0) + an.c[e] * na;
  const fa = an.poly ? (na > 1 ? `(${a})${na}` : a) : a + (na > 1 ? na : '');
  const name = `${an.n} ${deOf(cationName(z, v))}`;
  return { counts, formula: sym + (nm > 1 ? nm : '') + fa, name: name.charAt(0).toUpperCase() + name.slice(1) };
}
