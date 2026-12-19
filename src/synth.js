// Atelier de synthèse : on combine des atomes, le jeu dit ce qu'ils donnent (composé connu, sel équilibré
// par les charges, alliage, mélange), avec ses propriétés, la façon de l'obtenir dans le bac, et l'outil pour le poser.
import { EDATA, molar } from './chem/data.js';
import { ANIONS, ZBY, fmtCounts, ionic, keyOf, subs } from './chem/formula.js';
import { ALLOYS, COMP, CTYPE, EL, compoundOf, isMetalZ, saltOf } from './chem/registry.js';
import { CATC, ELEM, SYMS } from './elements.js';
import { N, type } from './grid.js';
import { hooks } from './hooks.js';
import { DENS, FE, ST } from './materials.js';
import { CATS, elemCard, elemTool, ptGrid, setTool, toast } from './ui.js';

const sheet = document.getElementById('synSheet'), ptEl = document.getElementById('synPt'), trayEl = document.getElementById('synTray'),
  resEl = document.getElementById('synRes'), bookEl = document.getElementById('synBook');
let tray = {}, forced = null;
const fr = (v, d = 2) => v === null || v === undefined ? '—' : (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');

// ---- objets découverts (posés dans le bac, ou fabriqués ici) ----
const SEEN_KEY = 'bacasable.synth.seen';
let seen = new Set();
try { seen = new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); } catch { /* stockage indisponible */ }
const idOf = e => e.key || e.id;
function markSeen(e) { const k = idOf(e); if (!k || seen.has(k)) return false; seen.add(k); try { localStorage.setItem(SEEN_KEY, JSON.stringify([...seen])); } catch { /* idem */ } return true; }
// parcourt la grille de temps en temps : un composé apparu par réaction compte comme découvert
export function scanSeen() {
  let nw = null;
  for (let i = 0; i < N; i += 3) { const e = CTYPE[type[i]]; if (e && (e.curated || e.kind === 'met') && markSeen(e)) nw = e; }
  if (nw) toast(`Nouveau dans le catalogue : ${nw.name}`, 3000);
}

// ---- comment l'obtenir dans le bac ----
const HOW = {
  H2O: "Dihydrogène chauffé au-delà de 560 °C au contact d'oxygène ou d'air.", NaCl: 'Sodium au contact de dichlore.', CO2: "Carbone chauffé au-delà de 700 °C à l'air.",
  Fe2O3: "Fer froid au contact d'eau et d'air (lent), ou fer chaud sans carbone dans l'oxygène.", SO2: "Soufre chauffé au-delà de 250 °C à l'air.",
  MgO: 'Magnésium enflammé.', Al2O3: 'Thermite : aluminium et rouille enflammés.', NH3: 'Diazote et dihydrogène au contact de fer, entre 380 et 650 °C (Haber-Bosch).',
  HCl: 'Dihydrogène et dichlore, plus une étincelle.', HF: 'Dihydrogène et difluor : explosif même à froid.', NH4Cl: "Ammoniac et chlorure d'hydrogène qui se rencontrent.",
  CaO: 'Calcaire chauffé au-delà de 825 °C.', 'Ca(OH)2': "Chaux vive arrosée d'eau, ou calcium dans l'eau.", CaCO3: 'Chaux éteinte au contact de CO₂.',
  CuSO4: 'Sulfate de cuivre bleu chauffé au-delà de 150 °C.', 'CuSO4·5H2O': 'Sulfate anhydre mouillé, ou solution de sulfate de cuivre portée à ébullition.',
  CuO: "Cuivre chauffé au-delà de 400 °C à l'air.", HgO: "Mercure chauffé entre 300 et 450 °C à l'air (expérience de Lavoisier).", HgS: 'Mercure au contact de soufre, même à froid.',
  ZnS: 'Zinc et soufre mélangés puis enflammés (au-delà de 400 °C).', ZnO: "Zinc chauffé au-delà de 900 °C à l'air.", FeS: 'Fer et soufre au-delà de 500 °C.',
  Ag2S: "Argent au contact de soufre (lent).", MnO2: 'Permanganate de potassium chauffé, ou posé sur de la glycérine.', P4O10: "Phosphore blanc laissé à l'air.",
  SiF4: 'Acide fluorhydrique ou difluor sur du verre ou du sable.', XeF2: 'Xénon et difluor au-delà de 300 °C.', UF6: "Uranium au contact de difluor.",
  NO2: "Acide nitrique sur du cuivre ou de l'argent.", PbO: "Plomb chauffé à l'air.", SnO2: "Étain chauffé à l'air.", AgCl: "Argent dans l'eau régale… ou plus simplement argent et dichlore à chaud.",
  CdS: 'Cadmium et soufre au-delà de 300 °C.', PbS: 'Plomb et soufre au-delà de 400 °C.', Cr2O3: "Chrome chauffé à l'air.", TiO2: "Titane enflammé dans l'air ou l'oxygène.",
  'x:caramel': 'Sucre chauffé au-delà de 186 °C.', 'x:beton': "Ciment gâché avec de l'eau, puis laissé prendre.", 'x:platre': "Plâtre gâché avec de l'eau.",
  'x:nh3aq': "Ammoniac au contact de l'eau.", 'x:hcl': "Chlorure d'hydrogène au contact de l'eau.",
};
const ANSRC = { Cl: 'dichlore (ou acide chlorhydrique, puis évaporez la solution)', F: 'difluor', Br: 'brome', I: 'iode chauffé', O: "l'air ou du dioxygène, en chauffant",
  S: 'soufre, en chauffant', OH: "l'eau (métaux alcalins et alcalino-terreux)", SO4: "l'acide sulfurique, puis évaporez la solution", NO3: "l'acide nitrique, puis évaporez la solution" };
const ALLOY_HOW = { amalgame: "Mercure au contact d'or, d'argent, d'étain, de zinc, de cuivre ou de sodium, même à froid.", galinstan: "Gallium fondu (plus de 30 °C) au contact d'indium ou d'étain.",
  inox: 'Fer en fusion au contact de chrome ou de nickel.' };

// ---- analyse du creuset ----
const BV = { H: 1, C: 4, N: 3, O: 2, S: 2, F: 1, Cl: 1, Br: 1, I: 1, P: 3, Si: 4, B: 3, Se: 2, Te: 2, As: 3 };
const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));
function analyze() {
  if (forced) return forced;
  const syms = Object.keys(tray).filter(s => tray[s] > 0);
  if (!syms.length) return { kind: 'empty' };
  const zs = syms.map(s => ZBY[s]);
  if (syms.length === 1) return { kind: 'elem', z: zs[0], n: tray[syms[0]] };
  const e = COMP[keyOf(tray)];
  if (e) return { kind: 'comp', e };
  if (sameSet(syms, ['K', 'N', 'O', 'S', 'C'])) return { kind: 'comp', e: COMP['x:poudre'], note: 'Ce n’est pas une molécule mais un mélange de trois poudres : salpêtre KNO₃, soufre et charbon.' };
  if (sameSet(syms, ['Fe', 'C'])) {
    const pc = 12 * tray.C / (55.845 * tray.Fe + 12 * tray.C) * 100;
    if (pc <= 6.7) return { kind: 'steel', pc };
    return { kind: 'none', msg: `Avec ${fr(pc, 1)} % de carbone en masse, on dépasse ce que le fer peut dissoudre (6,7 %, la cémentite Fe₃C). Ajoutez du fer.` };
  }
  if (zs.every(isMetalZ)) {
    const a = ALLOYS.find(a => a.id === 'amalgame' ? zs.includes(80) && zs.length === 2 : zs.every(z => a.parts.includes(z)) && (a.id !== 'inox' || (zs.includes(26) && zs.includes(24))) && (a.id !== 'galinstan' || (zs.includes(31) && zs.includes(49))));
    if (a) return { kind: 'alloy', a };
    return { kind: 'none', msg: 'Des métaux seuls ne se combinent pas en molécule : ils forment des alliages. Celui-ci ne figure pas dans le catalogue du jeu.' };
  }
  // sel : un métal + un anion (simple ou polyatomique), charges équilibrées
  const metals = zs.filter(isMetalZ);
  if (metals.length === 1) {
    const z = metals[0], ms = SYMS[z - 1], nM = tray[ms], rest = { ...tray }; delete rest[ms];
    for (const a in ANIONS) {
      const ac = ANIONS[a].c, ks = Object.keys(ac);
      if (!sameSet(ks, Object.keys(rest))) continue;
      const k = rest[ks[0]] / ac[ks[0]];
      if (!Number.isInteger(k) || ks.some(s => rest[s] !== ac[s] * k)) continue;
      const q = ANIONS[a].q, v = k * q / nM, vals = EDATA[z].val;
      if (Number.isInteger(v) && vals.includes(v)) {
        const r = ionic(z, v, a), t = saltOf(z, a, v), e2 = CTYPE[t] || COMP[keyOf(r.counts)];
        const note = keyOf(r.counts) !== keyOf(tray) ? `Formule simplifiée : ${subs(r.formula)}.` : '';
        return { kind: 'comp', e: e2, note, z, a };
      }
      const v0 = vals[0], r = ionic(z, v0, a);
      return { kind: 'fix', msg: `Les charges ne s'équilibrent pas : ${EDATA[z].n.toLowerCase()} donne des ions ${SYMS[z - 1]}${sup(v0)} et l'anion ${ANIONS[a].n} porte ${q} charge${q > 1 ? 's' : ''} négative${q > 1 ? 's' : ''}. Il faut ${subs(r.formula)}.`, counts: r.counts };
    }
  }
  // molécule covalente non répertoriée : les valences peuvent-elles se compléter ?
  const sugg = Object.values(COMP).filter(c => c.curated && c.counts && Object.keys(c.counts).length && syms.every(s => c.counts[s])).slice(0, 8);
  let msg = '';
  if (!metals.length && syms.every(s => BV[s])) {
    let S = 0, n = 0; for (const s of syms) { S += BV[s] * tray[s]; n += tray[s]; }
    msg = S % 2 === 0 && S >= 2 * (n - 1) ? 'Les valences de ces atomes peuvent se compléter : une molécule est possible, mais elle ne figure pas dans le catalogue du jeu.' : 'Les valences ne se complètent pas : il resterait des liaisons pendantes. Changez les proportions.';
  } else msg = "Cette combinaison ne correspond à aucun composé du catalogue.";
  return { kind: 'none', msg, sugg };
}
const SUPD = { 1: '⁺', 2: '²⁺', 3: '³⁺', 4: '⁴⁺', 5: '⁵⁺', 6: '⁶⁺', 7: '⁷⁺' };
const sup = v => SUPD[v] || '';

// ---- rendu ----
const stName = t => { const s = ST[t]; return s === 4 ? 'gaz' : s === 3 ? 'liquide' : s === 1 ? 'solide' : 'solide (poudre)'; };
function molarMass(c) { let m = 0; for (const s in c) m += molar(ZBY[s]) * c[s]; return m; }
function bondOf(c) {
  const ens = Object.keys(c).map(s => EDATA[ZBY[s]].en).filter(v => v > 0);
  if (ens.length < 2) return null;
  const d = Math.max(...ens) - Math.min(...ens);
  return `ΔEN = ${fr(d, 2)} : ${d >= 1.7 ? 'ionique' : d >= .4 ? 'covalente polaire' : 'covalente'}`;
}
function row(k, v) { return `<div><dt>${k}</dt><dd>${v}</dd></div>`; }
function compCard(e, note, z, a) {
  const t = e.t, est = e.est ? ' <span class="est">estimé</span>' : '';
  const isGas = ST[t] === 4, rho = DENS[t];
  const props = [row('État à 20 °C', stName(t))];
  if (e.kind !== 'mix' && e.kind !== 'sol') {
    props.push(row('Fusion', e.tf === null ? 'se décompose' : `${fr(e.tf, 1)} °C${est}`), row('Ébullition', e.tb === null ? '—' : `${fr(e.tb, 1)} °C`));
  }
  props.push(row('Masse volumique', (isGas ? `${fr(e.curated && e.rho ? e.rho : rho, 2)} g/L` : `${fr(e.curated && e.rho ? e.rho : rho / 1000, 2)} g/cm³`) + est));
  if (e.counts && Object.keys(e.counts).length) { props.push(row('Masse molaire', `${fr(molarMass(e.counts), 1)} g/mol`)); const b = bondOf(e.counts); if (b) props.push(row('Liaison', b)); }
  const form = e.formula ? subs(e.formula) : e.dispForm || '';
  const kind = { ion: 'Ionique', cov: 'Covalent', mix: 'Mélange', met: 'Alliage', sol: 'Solution' }[e.kind] || '';
  let how = HOW[e.formula] || HOW[e.key];
  if (!how && z && a && ANSRC[a]) how = `${EDATA[z].n} au contact de ${ANSRC[a]}.`;
  return card(form, e.name, kind, props, (note ? `<p class="syn-note">${note}</p>` : '') + `<p>${e.o?.info || (e.est ? 'Composé ionique construit par le jeu à partir des charges des ions : ses propriétés sont estimées.' : '')}</p>` + (how ? `<p class="syn-how"><b>Dans le bac</b> · ${how}</p>` : ''), e);
}
function card(form, name, kind, props, body, ent) {
  return `<div class="syn-card"><div class="syn-head"><span class="syn-f">${form}</span><span class="syn-n">${name}</span>${kind ? `<em class="badge">${kind}</em>` : ''}</div>
    <dl class="syn-props">${props.join('')}</dl>${body}<div class="syn-act"><button type="button" class="ctrl primary" id="synTake">Prendre en main</button>${ent ? '' : ''}</div></div>`;
}
let takeIt = null;
function renderRes() {
  const r = analyze(); takeIt = null;
  let h = '';
  if (r.kind === 'empty') h = '<p class="syn-empty">Le creuset est vide. Touchez des éléments du tableau pour y mettre des atomes : par exemple deux H et un O, ou un Na et un Cl.</p>';
  else if (r.kind === 'elem') {
    const z = r.z, d = EDATA[z];
    const note = r.n > 1 ? `<p class="syn-note">${r.n} atomes d'un même élément : c'est toujours ${d.n.toLowerCase()}${[1, 7, 8, 9, 17, 35, 53].includes(z) ? `, qui existe sous forme de molécules ${SYMS[z - 1]}₂` : ''}.</p>` : '';
    h = `<div class="syn-card"><p class="ptinfo">${elemCard(z)}</p>${note}<div class="syn-act"><button type="button" class="ctrl primary" id="synTake">Prendre en main</button></div></div>`;
    takeIt = () => { setTool(elemTool(z), 0); };
  } else if (r.kind === 'comp') {
    h = compCard(r.e, r.note, r.z, r.a); const e = r.e;
    takeIt = () => { markSeen(e); take({ t: e.t, l: e.name, a: e.o?.a, q: e.t === EL[6] ? 1 : undefined }); };
  } else if (r.kind === 'alloy') {
    const a = r.a, t = a.t;
    h = card(a.form, a.name, 'Alliage', [row('État à 20 °C', stName(t)), row('Fusion', `${fr(a.tf, 0)} °C`), row('Masse volumique', `${fr(a.rho, 2)} g/cm³`), row('Liaison', 'métallique')],
      `<p>${a.info}</p><p class="syn-how"><b>Dans le bac</b> · ${ALLOY_HOW[a.id] || `Faites fondre ${a.parts.map(z => EDATA[z].n.toLowerCase()).join(' et ')} ensemble (au-delà de ${a.tf} °C).`}</p>`);
    takeIt = () => { markSeen(a); take({ t, l: a.name }); };
  } else if (r.kind === 'steel') {
    const pc = Math.round(r.pc * 100) / 100, n = pc < .02 ? 'Fer pur' : pc <= 2.1 ? 'Acier' : 'Fonte';
    h = card(`Fe–C ${fr(pc, 2)} %`, n, 'Alliage', [row('Carbone (masse)', `${fr(pc, 2)} %`), row('Fusion', `${Math.round(1538 - 391 * Math.min(pc / 4.3, 1))} °C`), row('Masse volumique', '7,87 g/cm³')],
      `<p>Le carbone, même en petite quantité, durcit le fer : jusqu'à 2,1 % c'est de l'acier, au-delà de la fonte, qui fond plus bas et se moule mais casse net.</p><p class="syn-how"><b>Dans le bac</b> · Fer chauffé au-delà de 900 °C au contact de carbone (carburation).</p>`);
    takeIt = () => take({ t: FE, q: pc, l: `${n} ${fr(pc, 2)} % C` });
  } else if (r.kind === 'fix') {
    h = `<div class="syn-card"><p>${r.msg}</p><div class="syn-act"><button type="button" class="ctrl primary" id="synFix">Équilibrer</button></div></div>`;
  } else {
    h = `<div class="syn-card"><p>${r.msg}</p>${r.sugg && r.sugg.length ? `<p class="syn-note">Avec ces éléments, le catalogue connaît :</p><div class="syn-sugg">${r.sugg.map(c => `<button type="button" data-k="${c.key}">${subs(c.formula)} <span>${c.name}</span></button>`).join('')}</div>` : ''}</div>`;
  }
  resEl.innerHTML = h;
  const tk = document.getElementById('synTake'); if (tk) tk.onclick = () => { takeIt(); close(); };
  const fx = document.getElementById('synFix'); if (fx) fx.onclick = () => { tray = { ...r.counts }; renderAll(); };
  resEl.querySelectorAll('.syn-sugg button').forEach(b => b.onclick = () => { tray = { ...COMP[b.dataset.k].counts }; renderAll(); });
}
function take(it) {
  const cat = CATS.findIndex(c => c[0] === 'Créations'), list = CATS[cat][1];
  let have = list.find(x => x.t === it.t && x.q === it.q);
  if (!have) { have = it; list.push(it); }
  setTool(have, cat); toast(`${it.l} : posez-le dans le bac.`, 2500);
}
function renderTray() {
  const syms = Object.keys(tray).filter(s => tray[s] > 0);
  const f = syms.length ? subs(fmtCounts(tray)) : '';
  trayEl.innerHTML = `<div class="syn-trayh"><span>Creuset</span><b>${f}</b>${syms.length ? '<button type="button" class="ctrl" id="synClear">Vider</button>' : ''}</div><div class="syn-chips">` +
    syms.map(s => `<span class="syn-chip"><i style="--chip:${CATC[ELEM[ZBY[s]].c]}">${s}</i><button type="button" data-m="${s}" aria-label="Retirer un ${s}">−</button><b>${tray[s]}</b><button type="button" data-p="${s}" aria-label="Ajouter un ${s}">+</button></span>`).join('') + '</div>';
  trayEl.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { tray[b.dataset.m]--; if (tray[b.dataset.m] <= 0) delete tray[b.dataset.m]; forced = null; renderAll(); });
  trayEl.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { tray[b.dataset.p] = Math.min(24, tray[b.dataset.p] + 1); forced = null; renderAll(); });
  const c = document.getElementById('synClear'); if (c) c.onclick = () => { tray = {}; forced = null; renderAll(); };
}
function renderBook() {
  const comps = Object.values(COMP).filter(c => c.curated), items = [...comps, ...ALLOYS];
  const n = items.filter(e => seen.has(idOf(e))).length;
  bookEl.innerHTML = `<p class="syn-count">${n} sur ${items.length} obtenus dans le bac ou fabriqués ici</p><div class="syn-sugg book">` +
    items.map((e, k) => `<button type="button" data-b="${k}" class="${seen.has(idOf(e)) ? 'seen' : ''}">${e.formula ? subs(e.formula) : e.form || e.dispForm || '·'} <span>${e.name}</span></button>`).join('') + '</div>';
  bookEl.querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
    const e = items[+b.dataset.b];
    if (e.counts && Object.keys(e.counts).length) { tray = { ...e.counts }; forced = null; }
    else if (e.kind === 'met') { tray = Object.fromEntries((e.id === 'amalgame' ? [80, 79] : e.parts).map(z => [SYMS[z - 1], 1])); forced = null; }
    else { tray = {}; forced = { kind: 'comp', e }; }
    renderAll(); sheet.querySelector('.sheet-b').scrollTo({ top: 0, behavior: 'smooth' });
  });
}
function renderAll() { renderTray(); renderRes(); renderBook(); }

ptEl.innerHTML = ptGrid();
ptEl.querySelectorAll('button.on').forEach(b => b.onclick = () => { const s = SYMS[+b.dataset.z - 1]; tray[s] = Math.min(24, (tray[s] || 0) + 1); forced = null; renderAll(); });
function open() { renderAll(); sheet.hidden = false; }
function close() { sheet.hidden = true; }
hooks.openSynth = open;
document.getElementById('openSynth').onclick = open;
document.getElementById('closeSynth').onclick = close;
sheet.addEventListener('click', e => { if (e.target === sheet) close(); });
addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
export { compoundOf };
