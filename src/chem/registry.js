// Registre chimique : crée les matières des 118 éléments (avec leurs phases), des composés et des alliages,
// et fournit les fonctions qui trouvent ou fabriquent le produit d'une combinaison d'atomes.
import { EDATA, molar } from './data.js';
import { SYMS } from '../elements-syms.js';
import { ANIONS, ZBY, cationName, deOf, ionic, keyOf, parseFormula, subs } from './formula.js';
import {
  AL, BIC, CARB, CD, COR, FEL, CL2, CO2, CU, FE, GLYC, H2, H2O2, HE, KI, LI, MG, NA, NACL, NAME, NAOH, NT, O2, ORE, OXI, POT, SAND, SO2, SODA, STEAM, SUL, URA, VIN, WATER,
  addMat, link, GLOW, PH_HI, PH_HIT, PH_V, GEN, ST, TINT_OF, ZOF,
} from '../materials.js';

const METALC = new Set(['alc', 'alt', 'tr', 'pt', 'lan', 'act', 'sh']);
export const isMetalZ = z => METALC.has(EDATA[z].c);
export const sym = z => SYMS[z - 1];
const EXIST = { 1: H2, 2: HE, 3: LI, 6: CARB, 8: O2, 11: NA, 12: MG, 13: AL, 16: SUL, 17: CL2, 19: POT, 26: FE, 29: CU, 48: CD, 92: URA };
const ADDPH = { 8: 'l', 17: 'ls', 29: 'l', 48: 'lg' };    // phases ajoutées aux matières qui existaient déjà
const DIAT = new Set([1, 7, 8, 9, 17, 35, 53]);
const STRM = { 4: 300, 21: 250, 22: 400, 23: 500, 24: 400, 25: 300, 27: 600, 28: 450, 31: 15, 39: 150, 40: 330, 41: 275, 42: 600, 43: 400, 44: 500, 45: 900, 46: 200,
  47: 170, 49: 3, 50: 20, 57: 130, 72: 450, 73: 350, 74: 1000, 75: 1000, 76: 1000, 77: 1000, 78: 140, 79: 120, 80: 20, 81: 10, 82: 15, 83: 30, 84: 50, 90: 230 };
const BRITZ = new Set([5, 14, 24, 25, 32, 33, 44, 51, 52, 76, 77, 83]);
const TINTZ = { 37: 8, 55: 9, 20: 10, 38: 11, 56: 12, 5: 13, 30: 14, 15: 16, 81: 17, 49: 18, 34: 19 };
export const GLOWZ = { 1: [255, 90, 200], 2: [255, 150, 120], 7: [220, 120, 255], 10: [255, 70, 30], 18: [170, 90, 255], 36: [210, 220, 255], 54: [110, 130, 255], 86: [150, 255, 170] };
const GASA = { 9: .2, 35: .55, 53: .5, 7: .04, 10: .05, 18: .05, 36: .05, 54: .05, 86: .08 };
const GASC = { 35: [170, 60, 30], 53: [150, 60, 200] };
const ABSZ = { 5: .5, 62: .5, 63: .5, 64: .9, 72: .4 };
const KCZ = { 29: .22, 47: .22, 79: .2, 13: .2 };
// masse volumique des gaz liquéfiés (g/cm³)
const LIQD = { 7: .81, 8: 1.14, 9: 1.5, 17: 1.56, 18: 1.4, 36: 2.41, 54: 2.94, 86: 4.4 };
const LIQC = { 7: [200, 215, 240], 8: [140, 180, 255], 9: [240, 230, 120], 17: [200, 220, 80], 35: [120, 30, 14] };
const GASN = { 7: 'Diazote', 9: 'Difluor' };

export const EL = new Uint16Array(119);   // matière de l'élément à 20 °C
export const ELPH = [];                   // { s, l, g } : matières de chaque phase
export const HALZ = new Uint8Array(NT);   // halogène (toutes phases)
const fz = z => DIAT.has(z) ? sym(z) + '₂' : z === 15 ? 'P₄' : sym(z);
const nm = z => EDATA[z].n;

function buildElement(z) {
  const d = EDATA[z], metal = isMetalZ(z), eph = d.rad === 3;
  const base = d.tb !== null && d.tb < 20 ? 4 : d.tf !== null && d.tf < 20 ? 3 : 0;
  const com = { z, metal, rad: d.rad, absn: ABSZ[z], fiss: z === 94, info: d.info, tint: TINTZ[z], kc: KCZ[z] ?? (metal ? .15 : .04) };
  const ph = { s: 0, l: 0, g: 0 };
  const ex = EXIST[z];
  if (ex) { if (ST[ex] === 4) ph.g = ex; else if (ST[ex] === 3) ph.l = ex; else ph.s = ex; }
  const want = k => ex ? (ADDPH[z] || '').includes(k) : true;
  const rhoS = base === 4 ? (LIQD[z] || 2) * 1150 : base === 3 ? d.rho * 1050 : d.rho * 1000;
  const rhoL = base === 4 ? (LIQD[z] || 2) * 1000 : base === 3 ? d.rho * 1000 : d.rho * (z === 31 || z === 83 ? 1030 : 930);
  const rhoG = base === 4 ? d.rho : molar(z) * (DIAT.has(z) ? 2 : z === 15 ? 4 : 1) / 24.06;
  const sub = d.tf !== null && d.tf === d.tb;
  // solide
  if (!ph.s && want('s') && (base === 0 || (d.tf !== null && d.tf > -200))) {
    const st = base !== 0 ? (metal ? 1 : 2) : d.form === 'b' ? 1 : d.form === 'p' ? 2 : metal ? 1 : 2;
    ph.s = addMat({ ...com, name: base === 0 ? d.n : d.n + ' solide', form: fz(z), st, dens: rhoS, col: d.col,
      str: STRM[z] ?? 150, brit: BRITZ.has(z), pat: st === 1 ? 4 : 1 });
  }
  // liquide
  if (!ph.l && want('l') && !eph && (base === 3 || (d.tf !== null && d.tb !== null && !sub && d.tf < 3000 && d.tb > -200))) {
    const c = LIQC[z] || d.col.map(v => Math.min(255, v * 1.04)), cryo = base === 4;
    ph.l = addMat({ ...com, name: base === 3 ? d.n : (ex ? nm(z) : d.n) + ' liquide', form: fz(z), st: 3, dens: rhoL, col: c,
      disp: z === 80 ? 4 : cryo ? 5 : metal ? 2 : 4, la: cryo ? (z === 8 ? 170 : 120) : 245, pat: 0, kc: metal ? com.kc : .06 });
  }
  // gaz
  if (!ph.g && want('g') && !eph && (base === 4 || (d.tb !== null && d.tb < 3000))) {
    ph.g = addMat({ ...com, name: base === 4 ? (GASN[z] || d.n) : 'Vapeur ' + deOf(d.n), form: metal ? sym(z) : fz(z), st: 4, dens: rhoG,
      col: GASC[z] || d.col, ga: GASA[z] ?? .15, diff: .3, glow: GLOWZ[z], kc: .02 });
  }
  if (GLOWZ[z] && ph.g) GLOWZ_T.push([ph.g, GLOWZ[z]]);
  // changements de phase
  const LF = metal ? 120 : 80, LV = base === 4 ? 150 : 400;
  if (ph.s && ph.l && d.tf !== null) link(ph.s, ph.l, d.tf, LF);
  if (ph.l && ph.g && d.tb !== null) link(ph.l, ph.g, d.tb, LV);
  if (ph.s && ph.g && !ph.l && d.tb !== null && !eph) link(ph.s, ph.g, d.tb, LV);
  EL[z] = base === 4 ? ph.g : base === 3 ? ph.l : ph.s;
  if (ex) EL[z] = ex;
  ELPH[z] = ph;
  for (const t of [ph.s, ph.l, ph.g]) if (t) { ZOF[t] = z; if (d.c === 'hal') HALZ[t] = z; if (TINTZ[z]) TINT_OF[t] = TINTZ[z]; }
}
export const GLOWZ_T = [];
for (let z = 1; z <= 118; z++) buildElement(z);
// le fer et l'uranium ont déjà leurs phases liquides (métal en fusion, corium)
ELPH[26].l = FEL; ELPH[92].l = COR;
GLOW[H2] = GLOWZ[1]; GLOW[HE] = GLOWZ[2];

// ---------------- composés ----------------
// entrée : formule, nom, nature (ion, cov, met, mix), fusion, ébullition (°C, null : se décompose), ρ (g/cm³ ; g/L pour un gaz),
// couleur, options. t : matière existante.
const RAWC = [
  ['H2O', 'Eau', 'cov', 0, 100, 1, '#3078dc', { t: WATER, info: "Molécule coudée et polaire : liaisons hydrogène, d'où un point d'ébullition élevé pour une si petite molécule." }],
  ['H2O2', 'Eau oxygénée', 'cov', -0.4, 150, 1.11, '#c8e2f2', { t: H2O2, info: "Se décompose en eau et oxygène, très vite en présence d'un catalyseur (iodure de potassium, dioxyde de manganèse, platine)." }],
  ['NaCl', 'Sel (chlorure de sodium)', 'ion', 801, 1465, 2.165, '#eeeeee', { t: NACL, info: "Réseau cubique d'ions Na⁺ et Cl⁻. Colore les flammes en jaune." }],
  ['CO2', 'Dioxyde de carbone', 'cov', -78, -78, 1.84, '#96a58c', { t: CO2, info: "Produit des combustions. Plus dense que l'air, il éteint les flammes." }],
  ['NaOH', 'Soude caustique', 'ion', 318, 1388, 2.13, '#f6f6f6', { t: NAOH, info: "Base forte. Se dissout dans l'eau en chauffant. Avec une graisse, elle donne du savon." }],
  ['NaHCO3', 'Bicarbonate de soude', 'ion', null, null, 2.2, '#f2f2ee', { t: BIC, info: "Avec un acide, il libère du dioxyde de carbone." }],
  ['C2H4O2', 'Acide acétique (vinaigre)', 'cov', 16.6, 118, 1.01, '#dcc484', { t: VIN, info: "Acide faible du vinaigre (5 % dans l'eau). Dans le jeu, l'outil donne du vinaigre." }],
  ['Fe2O3', 'Oxyde de fer(III) (rouille)', 'ion', 1565, null, 5.24, '#964228', { t: ORE, info: "Rouille et minerai d'hématite. Réduit par le carbone dans le haut fourneau, ou par l'aluminium dans la thermite." }],
  ['KI', 'Iodure de potassium', 'ion', 681, 1330, 3.12, '#f4f2e6', { t: KI, info: "Catalyseur de la décomposition de l'eau oxygénée." }],
  ['SO2', 'Dioxyde de soufre', 'cov', -72, -10, 2.6, '#dede96', { t: SO2, info: "Gaz suffocant produit par la combustion du soufre. Responsable des pluies acides." }],
  ['SiO2', 'Silice (sable)', 'cov', 1713, 2950, 2.2, '#d6b778', { t: SAND, info: "Réseau covalent géant : chaque silicium lié à quatre oxygènes. Fondue puis refroidie, elle donne le verre." }],
  ['C3H8O3', 'Glycérine', 'cov', 18, 290, 1.26, '#d6e0cc', { t: GLYC, info: "Liquide sirupeux, sous-produit du savon. Avec le permanganate de potassium, elle s'enflamme spontanément." }],
  ['Al2O3', "Oxyde d'aluminium (alumine)", 'ion', 2072, 2977, 3.95, '#ececE6', { t: OXI, a: 1, info: "Corindon : rubis et saphirs en sont des variétés colorées. Produit de la thermite." }],
  ['MgO', 'Oxyde de magnésium', 'ion', 2852, 3600, 3.58, '#ececE6', { t: OXI, a: 0, info: "Poudre blanche laissée par la combustion du magnésium." }],
  // gaz
  ['NH3', 'Ammoniac', 'cov', -78, -33, 0.72, '#e8f0ff', { ga: .05, base: 1, info: "Gaz piquant, extrêmement soluble dans l'eau (ammoniaque). Avec le chlorure d'hydrogène il forme une fumée blanche. Synthèse Haber-Bosch : N₂ + 3 H₂ sur du fer vers 450 °C." }],
  ['HCl', "Chlorure d'hydrogène", 'cov', -114, -85, 1.52, '#f0fff0', { ga: .05, info: "Gaz qui fume à l'air humide. Dissous dans l'eau, il donne l'acide chlorhydrique." }],
  ['HF', "Fluorure d'hydrogène", 'cov', -83, 19.5, 0.83, '#f8fff0', { ga: .05, st: 4, info: "Attaque le verre (SiO₂) : on s'en sert pour le graver. Très dangereux, il traverse la peau." }],
  ['CH4', 'Méthane', 'cov', -182, -162, 0.67, '#e6ecff', { ga: .03, fuel: 1, info: "Gaz naturel. Brûle avec une flamme bleue : CH₄ + 2 O₂ → CO₂ + 2 H₂O." }],
  ['CO', 'Monoxyde de carbone', 'cov', -205, -191, 1.16, '#eaeaea', { ga: .03, fuel: 2, info: "Gaz invisible, inodore et très toxique, issu des combustions sans assez d'air. Brûle en flamme bleue." }],
  ['H2S', "Sulfure d'hydrogène", 'cov', -82, -60, 1.42, '#f0f0d0', { ga: .05, fuel: 3, info: "Odeur d'œuf pourri. Toxique. Brûle en flamme bleue en donnant du SO₂." }],
  ['NO2', "Dioxyde d'azote", 'cov', -11, 21, 1.9, '#b04a18', { ga: .55, st: 4, noph: 1, info: "Gaz brun roux et toxique, dégagé quand l'acide nitrique attaque le cuivre." }],
  ['N2O', "Protoxyde d'azote", 'cov', -91, -88, 1.84, '#eef0ff', { ga: .03, info: "Gaz hilarant, anesthésique. Entretient les combustions presque comme l'oxygène." }],
  ['O3', 'Ozone', 'cov', -192, -112, 2.0, '#90b8ff', { ga: .14, info: "Trois atomes d'oxygène. Filtre les UV dans la stratosphère. Instable : redevient O₂." }],
  ['SiF4', 'Tétrafluorure de silicium', 'cov', -90, -86, 4.3, '#f4f4f4', { ga: .04, info: "Gaz qui se dégage quand l'acide fluorhydrique ronge le verre." }],
  // liquides
  ['H2SO4', 'Acide sulfurique', 'cov', 10, 337, 1.83, '#f0eee0', { la: 150, acid: 2, visc: .6, info: "Acide fort et déshydratant. Sa dilution dégage tant de chaleur qu'on verse toujours l'acide dans l'eau, jamais l'inverse. Il carbonise le sucre." }],
  ['HNO3', 'Acide nitrique', 'cov', -42, 83, 1.51, '#fff6d0', { la: 170, acid: 3, info: "Acide fort et oxydant : il attaque le cuivre et l'argent en dégageant du NO₂ brun." }],
  ['C2H6O', 'Éthanol', 'cov', -114, 78, 0.789, '#e0eeff', { la: 140, fuel: 4, info: "Alcool. Très volatil, il brûle avec une flamme bleue presque invisible." }],
  ['C12H22O11', 'Sucre (saccharose)', 'cov', 186, null, 1.59, '#fafaf6', { noph: 1, info: "Fond vers 186 °C en caramel. L'acide sulfurique l'arrache de son eau : il reste une colonne de carbone." }],
  // solides
  ['CaCO3', 'Carbonate de calcium (calcaire)', 'ion', null, null, 2.71, '#f2f0e8', { carbo: 1, info: "Craie, calcaire, marbre, coquillages. Chauffé au-delà de 825 °C, il perd du CO₂ et devient de la chaux vive." }],
  ['CaO', 'Chaux vive', 'ion', 2613, 2850, 3.34, '#f6f4ec', { info: "Oxyde de calcium. Avec l'eau, elle chauffe violemment en devenant chaux éteinte." }],
  ['Ca(OH)2', 'Chaux éteinte', 'ion', null, null, 2.21, '#f4f4f0', { base: 1, info: "Hydroxyde de calcium. Avec le CO₂ de l'air, elle redevient du calcaire : c'est la prise des mortiers à la chaux." }],
  ['CaSO4', 'Plâtre (sulfate de calcium)', 'ion', 1460, null, 2.6, '#f6f2ea', { info: "Le plâtre du commerce est un semi-hydrate (CaSO₄·½H₂O). Gâché avec l'eau, il reprend son eau et durcit en gypse." }],
  ['CuSO4', 'Sulfate de cuivre anhydre', 'ion', null, null, 3.6, '#e8eef0', { info: "Poudre blanche qui bleuit au contact de l'eau : test de présence d'eau." }],
  ['CuSO4·5H2O', 'Sulfate de cuivre pentahydraté', 'ion', null, null, 2.29, '#2a6ae0', { info: "Cristaux bleus. Chauffés au-delà de 150 °C, ils perdent leur eau et blanchissent." }],
  ['CuO', 'Oxyde de cuivre(II)', 'ion', 1326, null, 6.31, '#221e1e', { oxz: 29, info: "Poudre noire qui couvre le cuivre chauffé à l'air. Le carbone le réduit en cuivre vers 700 °C." }],
  ['Cu2O', 'Oxyde de cuivre(I)', 'ion', 1232, null, 6.0, '#a02818', { oxz: 29, info: "Poudre rouge. Colore les verres et les émaux en rouge." }],
  ['HgO', 'Oxyde de mercure(II)', 'ion', null, null, 11.14, '#d04818', { info: "Poudre rouge orangé. Au-delà de 500 °C, elle se décompose en mercure et oxygène : c'est par elle que Priestley et Lavoisier ont isolé l'oxygène." }],
  ['HgS', 'Sulfure de mercure (cinabre)', 'ion', null, null, 8.1, '#c81e1e', { info: "Pigment vermillon. Le soufre fixe ainsi le mercure renversé, même à froid." }],
  ['ZnO', 'Oxyde de zinc', 'ion', 1975, null, 5.6, '#f4f4f2', { oxz: 30, info: "Poudre blanche des crèmes solaires et de la pommade pour bébé." }],
  ['ZnS', 'Sulfure de zinc', 'ion', 1185, null, 4.09, '#f0ecd0', { info: "Luminophore des anciens écrans cathodiques. Sa formation à partir de zinc et de soufre est violente." }],
  ['FeS', 'Sulfure de fer(II)', 'ion', 1194, null, 4.84, '#2a2420', { info: "Se forme quand on chauffe un mélange de fer et de soufre." }],
  ['CdS', 'Sulfure de cadmium', 'ion', 1750, null, 4.82, '#f0c020', { info: "Pigment jaune de cadmium des peintres." }],
  ['PbS', 'Sulfure de plomb (galène)', 'ion', 1118, null, 7.6, '#50545c', { info: "Principal minerai de plomb, en cubes gris brillants. Détecteur des premières radios à galène." }],
  ['Ag2S', "Sulfure d'argent", 'ion', 825, null, 7.23, '#202020', { info: "Noircissement de l'argenterie au contact des composés soufrés." }],
  ['AgCl', "Chlorure d'argent", 'ion', 455, 1547, 5.56, '#f0f0e8', { info: "Blanc, il noircit à la lumière en libérant de l'argent : principe de la photographie argentique." }],
  ['TiO2', 'Dioxyde de titane', 'ion', 1843, 2972, 4.23, '#fbfbfb', { info: "Pigment blanc le plus utilisé au monde : peintures, dentifrice, papier." }],
  ['MnO2', 'Dioxyde de manganèse', 'ion', null, null, 5.03, '#2a2420', { catal: 1, info: "Catalyseur de la décomposition de l'eau oxygénée. Électrode des piles salines et alcalines." }],
  ['KMnO4', 'Permanganate de potassium', 'ion', null, null, 2.7, '#4a1050', { info: "Cristaux violet noir, oxydant puissant. Sur la glycérine, il déclenche après quelques secondes une flamme violette." }],
  ['KNO3', 'Nitrate de potassium (salpêtre)', 'ion', 334, null, 2.11, '#f6f6f2', { info: "Oxydant de la poudre noire. Chaud, il fournit son oxygène au carbone et au soufre, qui brûlent alors très vite." }],
  ['NH4Cl', "Chlorure d'ammonium", 'ion', null, null, 1.53, '#f8f8f8', { info: "Fumée blanche née de la rencontre de l'ammoniac et du chlorure d'hydrogène. Chauffé, il se redécompose en ces deux gaz." }],
  ['P4O10', 'Pentoxyde de phosphore', 'cov', null, null, 2.39, '#fafafa', { info: "Fumée blanche du phosphore qui brûle. Avide d'eau, c'est un desséchant puissant." }],
  ['Fe3O4', 'Magnétite', 'ion', 1597, null, 5.17, '#24242a', { oxz: 26, info: "Oxyde de fer noir et magnétique : la pierre d'aimant des premières boussoles. Formé par le fer chaud dans la vapeur." }],
  ['SiC', 'Carbure de silicium', 'cov', null, null, 3.21, '#303a38', { info: "Presque aussi dur que le diamant. Abrasifs, freins céramiques, électronique de puissance." }],
  ['WC', 'Carbure de tungstène', 'cov', 2870, null, 15.6, '#6a6e72', { info: "Très dur et très dense : outils de coupe, forets, pointes de stylo bille." }],
  ['Na2CO3', 'Carbonate de sodium', 'ion', 851, null, 2.54, '#f4f4f0', { carbo: 1, info: "Soude Solvay. Fondant du verre : il abaisse la température de fusion de la silice." }],
  ['CaF2', 'Fluorure de calcium (fluorine)', 'ion', 1418, 2533, 3.18, '#c8b0e8', { info: "Minéral qui a donné son nom à la fluorescence. Lentilles pour l'ultraviolet." }],
  ['Cr2O3', 'Oxyde de chrome(III)', 'ion', 2435, null, 5.22, '#3a7a3a', { info: "Pigment vert des billets et des peintures. La couche invisible qui rend l'inox inoxydable." }],
  ['BaSO4', 'Sulfate de baryum', 'ion', 1580, null, 4.5, '#f6f6f6', { info: "Opaque aux rayons X et insoluble : on le boit avant une radio de l'estomac." }],
  ['UF6', "Hexafluorure d'uranium", 'cov', 56, 56, 5.09, '#f4f4f0', { info: "Se sublime à 56 °C : c'est sous forme gazeuse que l'on enrichit l'uranium par centrifugation." }],
  ['XeF2', 'Difluorure de xénon', 'cov', 129, 155, 4.32, '#f6f6fa', { info: "Un gaz noble combiné ! Bartlett montra en 1962 que le xénon pouvait réagir avec le fluor." }],
  ['PbO', 'Oxyde de plomb (litharge)', 'ion', 888, null, 9.53, '#e0c040', { oxz: 82, info: "Pigment jaune. Rend le cristal plus réfringent." }],
  ['SnO2', "Oxyde d'étain (cassitérite)", 'ion', 1630, null, 6.95, '#e8e4dc', { oxz: 50, info: "Minerai d'étain. Réduit par le charbon, il a fourni l'étain du bronze." }],
];
// matériaux et mélanges (pas une seule formule)
const RAWX = [
  ['x:hcl', 'Acide chlorhydrique', 'HCl(aq)', 'sol', 1.1, '#bfe2e8', { st: 3, acid: 1, la: 185, info: "Chlorure d'hydrogène dissous dans l'eau. Acide fort : il attaque les métaux plus réducteurs que l'hydrogène (zinc, fer, magnésium…), mais pas le cuivre, l'argent ni l'or." }],
  ['x:regale', 'Eau régale', 'HNO₃ + 3 HCl', 'sol', 1.2, '#f0a040', { st: 3, acid: 4, la: 200, info: "Mélange d'acides nitrique et chlorhydrique, le seul à dissoudre l'or et le platine, les métaux « royaux »." }],
  ['x:nh3aq', 'Ammoniaque', 'NH₃(aq)', 'sol', 0.9, '#c8e4f2', { st: 3, base: 1, la: 180, info: "Ammoniac dissous dans l'eau. Base faible, odeur piquante." }],
  ['x:caramel', 'Caramel', '', 'mix', 1.5, '#8a4a14', { st: 3, visc: .12, disp: 1, la: 245, info: "Sucre fondu et en partie décomposé. Au-delà de 350 °C, il se carbonise." }],
  ['x:poudre', 'Poudre noire', 'KNO₃ + S + C', 'mix', 1.7, '#3a3a3c', { st: 2, info: "75 % de salpêtre, 10 % de soufre, 15 % de charbon. Le salpêtre apporte l'oxygène : elle brûle très vite sans air, en dégageant des gaz chauds." }],
  ['x:ciment', 'Ciment', 'CaO + SiO₂ + Al₂O₃', 'mix', 1.5, '#a8a8a0', { st: 2, info: "Poudre de clinker. Gâchée avec de l'eau, elle fait prise et durcit en quelques heures : ici en quelques secondes." }],
  ['x:betonf', 'Béton frais', '', 'mix', 2.3, '#8c8c86', { st: 3, visc: .08, disp: 1, la: 255, info: "Pâte de ciment et d'eau en train de faire prise." }],
  ['x:beton', 'Béton', '', 'mix', 2.4, '#9a9a94', { st: 1, str: 3, cstr: 30, brit: 1, info: "Résiste bien à la compression (30 MPa) et mal à la traction (3 MPa) : d'où les armatures d'acier du béton armé." }],
  ['x:platre', 'Plâtre pris', 'CaSO₄·2H₂O', 'mix', 1.3, '#f2ede2', { st: 1, str: 2, cstr: 8, brit: 1, info: "Gypse reformé : le plâtre a repris son eau." }],
];
// alliages : composants (numéros atomiques), fusion, ρ, couleur, résistance (MPa)
const RAWA = [
  ['bronze', 'Bronze', 'Cu₈₈Sn₁₂', [29, 50], 950, 8.8, '#b08a4a', 350, "Cuivre et étain. Plus dur que ses deux composants, il a donné son nom à un âge de l'humanité, vers −3000."],
  ['laiton', 'Laiton', 'Cu₆₅Zn₃₅', [29, 30], 920, 8.5, '#d8b850', 340, "Cuivre et zinc, couleur d'or. Instruments de musique, robinetterie, douilles."],
  ['soudure', 'Soudure étain-plomb', 'Sn₆₃Pb₃₇', [50, 82], 183, 8.4, '#b4b8bc', 50, "Eutectique : fond à 183 °C, plus bas que l'étain (232) et le plomb (327)."],
  ['electrum', 'Électrum', 'Au–Ag', [47, 79], 1000, 15, '#e8d070', 150, "Or et argent mêlés, natif ou fabriqué. Les premières pièces de monnaie (Lydie, vers −600)."],
  ['orrose', 'Or rose', 'Au₇₅Cu₂₅', [29, 79], 900, 14, '#e8a080', 300, "Or 18 carats coloré par le cuivre."],
  ['inox', 'Acier inoxydable', 'Fe₇₄Cr₁₈Ni₈', [24, 26, 28], 1450, 7.9, '#c8ccd0', 550, "Plus de 10,5 % de chrome : une couche d'oxyde invisible protège le métal et se reforme d'elle-même."],
  ['galinstan', 'Galinstan', 'Ga₆₈In₂₂Sn₁₀', [31, 49, 50], -19, 6.44, '#c8ccd4', 10, "Alliage liquide à température ambiante, non toxique : remplace le mercure des thermomètres."],
  ['amalgame', 'Amalgame', 'Hg–métal', [80], -30, 13, '#bcc0c8', 10, "Métal dissous dans le mercure. Chauffé, le mercure s'évapore et rend le métal : c'est la dorure au mercure, très toxique."],
];

export const COMP = {};            // clé → entrée
export const CTYPE = [];            // matière → entrée (pour la fiche)
export const C = {};                // raccourcis : C.NH3, C.HCl …
export const ACID = new Uint8Array(NT), BASE = new Uint8Array(NT), CARBO = new Uint8Array(NT), FUEL = new Uint8Array(NT), CATAL = new Uint8Array(NT), OXZ = new Uint8Array(NT);
export const SOLSALT = new Uint16Array(NT), ALLOY_OF = new Int8Array(NT).fill(-1);
const hex = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16));
const PH_MAX = 3000;

function flagType(t, o) {
  if (o.acid) ACID[t] = o.acid; if (o.base) BASE[t] = o.base; if (o.carbo) CARBO[t] = 1; if (o.fuel) FUEL[t] = o.fuel; if (o.catal) CATAL[t] = 1; if (o.oxz) OXZ[t] = o.oxz;
}
// crée la matière de base et les phases utiles d'un composé
function mkCompound(e) {
  const o = e.o, col = hex(e.col);
  if (o.t !== undefined) {
    e.t = o.t; CTYPE[o.t] = CTYPE[o.t] || e; flagType(o.t, o); return e;
  }
  const tf = o.noph ? null : e.tf, tb = o.noph ? null : e.tb;
  const base = o.st ?? (tb !== null && tb < 20 ? 4 : tf !== null && tf < 20 ? 3 : 2);
  const rho = base === 4 ? e.rho : e.rho * 1000;
  const fm = e.formula ? subs(e.formula) : '';
  const com = { form: fm, info: o.info || '', tint: e.tint };
  const mk = (st, extra) => { const t = addMat({ ...com, st, ...extra }); CTYPE[t] = e; flagType(t, o); return t; };
  if (base === 4) {
    e.t = mk(4, { name: e.name, dens: rho, col, ga: o.ga ?? .1 });
    if (tb !== null && tb > -200 && tb !== tf) { e.tl = mk(3, { name: e.name + ' liquide', dens: e.rho * 650, col: col.map(v => v * .9), la: 150, disp: 4 }); link(e.tl, e.t, tb, 150); }
  } else if (base === 3) {
    e.t = mk(3, { name: e.name, dens: rho, col, la: o.la ?? 200, visc: o.visc, disp: o.disp });
    if (tf !== null && tf > -200) { e.ts = mk(2, { name: e.name + ' solide', dens: rho * 1.1, col }); link(e.ts, e.t, tf, 80); }
    if (tb !== null && tb < PH_MAX) { e.tg = mk(4, { name: 'Vapeur ' + deOf(e.name), dens: molarOf(e.counts) / 24.06, col, ga: o.acid ? .1 : .06 }); link(e.t, e.tg, tb, 300); }
  } else {
    e.t = mk(base, { name: e.name, dens: rho, col, str: o.str, cstr: o.cstr, brit: o.brit });
    if (tf !== null && tf === tb) { e.tg = mk(4, { name: e.name + ' gazeux', dens: molarOf(e.counts) / 24.06, col, ga: .05 }); link(e.t, e.tg, tf, 150); }
    else if (tf !== null && tf < 1200) {
      e.tl = mk(3, { name: e.name + ' fondu', dens: rho * .92, col, la: 255, disp: 2 }); link(e.t, e.tl, tf, 100);
      if (tb !== null && tb < 1500) { e.tg = mk(4, { name: e.name + ' gazeux', dens: molarOf(e.counts) / 24.06, col, ga: .05 }); link(e.tl, e.tg, tb, 300); }
    }
  }
  return e;
}
const molarOf = c => { let m = 0; for (const k in c) m += molar(ZBY[k]) * c[k]; return m || 30; };
function tintOf(counts) { for (const k in counts) { const z = ZBY[k], t = EL[z]; if (TINT_OF[t] && isMetalZ(z)) return TINT_OF[t]; } return 0; }

for (const [f, name, kind, tf, tb, rho, col, o] of RAWC) {
  const counts = parseFormula(f), key = keyOf(counts);
  const e = { key, formula: f, name, kind, tf, tb, rho, col, o, counts, tint: tintOf(counts), curated: true };
  COMP[key] = e; mkCompound(e); C[f] = e.t;
}
for (const [key, name, form, kind, rho, col, o] of RAWX) {
  const e = { key, formula: '', disp: form, name, kind, tf: null, tb: null, rho, col, o, counts: {}, curated: true };
  COMP[key] = e; mkCompound(e); C[key] = e.t; e.dispForm = form;
}
// les solutions bouillent : la vapeur part, le reste cristallise (voir genchem)
for (const k of ['x:hcl', 'x:regale', 'x:nh3aq']) { PH_HI[C[k]] = STEAM; PH_HIT[C[k]] = 100; PH_V[C[k]] = 300; GEN[C[k]] = 1; }
ACID[VIN] = 5; BASE[NAOH] = 2; BASE[SODA] = 2; CARBO[BIC] = 1; GEN[VIN] = 1;
CATAL[ELPH[78].s] = 2; CATAL[KI] = 1;

// ---- alliages ----
export const ALLOYS = [];
export const ALLOYP = {};           // 'z1-z2' → indice d'alliage
for (const [id, name, form, parts, tf, rho, col, str, info] of RAWA) {
  const c = hex(col), a = { id, name, form, parts, tf, rho, col, info, kind: 'met' };
  if (id === 'amalgame') a.tl = addMat({ name, form, st: 3, dens: rho * 1000, col: c, metal: true, disp: 1, visc: .25, la: 255, info });
  else if (tf < 20) { a.tl = addMat({ name, form, st: 3, dens: rho * 1000, col: c, metal: true, disp: 3, la: 255, info }); a.ts = addMat({ name: name + ' solide', form, st: 1, dens: rho * 1050, col: c, metal: true, str, info }); link(a.ts, a.tl, tf, 100); }
  else { a.ts = addMat({ name, form, st: 1, dens: rho * 1000, col: c, metal: true, str, info }); a.tl = addMat({ name: name + ' liquide', form, st: 3, dens: rho * 930, col: c.map(v => Math.min(255, v * 1.05)), metal: true, disp: 2, la: 255, info }); link(a.ts, a.tl, tf, 120); }
  a.t = a.ts && tf >= 20 ? a.ts : a.tl;
  const k = ALLOYS.length; ALLOYS.push(a);
  for (const t of [a.ts, a.tl]) if (t) { ALLOY_OF[t] = k; CTYPE[t] = a; }
  if (parts.length > 1) for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) ALLOYP[Math.min(parts[i], parts[j]) + '-' + Math.max(parts[i], parts[j])] = k;
}
for (const z of [79, 47, 50, 30, 11, 29, 19]) ALLOYP[Math.min(80, z) + '-' + Math.max(80, z)] = ALLOYS.findIndex(a => a.id === 'amalgame');
C.galinstan = ALLOYS.find(a => a.id === 'galinstan').tl; C.amalgame = ALLOYS.find(a => a.id === 'amalgame').tl;
C.bronze = ALLOYS[0].ts;

// ---- composés générés à la demande (sels, oxydes, solutions) ----
const SALT_COL = { 29: '#3070e0', 28: '#50b050', 27: '#e06090', 24: '#3a8a4a', 26: '#c08a30', 25: '#e8c0c8', 23: '#4060c0', 79: '#f0c020', 59: '#a8d070', 60: '#c8a0d0', 68: '#f0b0c0', 92: '#d8e040' };
const OX_COL = { 29: '#221e1e', 27: '#1e1e22', 28: '#5a7a5a', 24: '#3a7a3a', 25: '#2a2420', 23: '#e08020', 74: '#e0d040', 92: '#3a4030', 58: '#f0e8c0', 83: '#f0d060', 47: '#3a2a20', 82: '#e0c040', 80: '#d04818', 34: '#f0f0f0', 33: '#f6f6f6' };
const SULF_COL = { 30: '#f0ecd0', 48: '#f0c020', 80: '#c81e1e', 33: '#e8b020', 51: '#c85020', 3: '#f6f6f6', 11: '#f6f2d8', 19: '#f6f2d8', 20: '#f6f6f6', 38: '#f6f6f6', 56: '#f6f6f6', 12: '#f6f6f6' };
const IOD_COL = { 82: '#f0d020', 47: '#f0e8a0', 80: '#d02020', 29: '#f0f0e8' };
const TF_EST = { O: 1800, S: 1100, F: 1000, Cl: 700, Br: 650, I: 600, N: 2000, C: 2500, H: 600, P: 1500, B: 2200, Si: 1800, Se: 1000, Te: 900, As: 1100, SO4: 900, NO3: 400, CO3: 800, OH: 500, PO4: 1500, ClO3: 350, MnO4: 240 };
export function saltColor(z, a) {
  if (a === 'O') return OX_COL[z] || '#f2f2ee';
  if (a === 'S' || a === 'Se' || a === 'Te') return SULF_COL[z] || '#3a3a3a';
  if (a === 'I') return IOD_COL[z] || '#f4f2e6';
  if (a === 'C' || a === 'Si' || a === 'B' || a === 'N' || a === 'P' || a === 'As') return '#4a4a4c';
  if (z === 29 && a === 'Cl') return '#40b0a0';
  if (z === 26 && a !== 'Cl') return '#c4d890';
  return SALT_COL[z] || '#f2f2ee';
}
// entrée (et matière) d'un composé décrit par ses atomes ; crée la matière à la première demande
export function compoundOf(counts, gen) {
  const key = keyOf(counts);
  if (COMP[key]) return COMP[key];
  if (!gen) return null;
  const e = { key, formula: gen.formula, name: gen.name, kind: 'ion', tf: gen.tf ?? null, tb: null, rho: gen.rho, col: gen.col, counts, est: true, tint: tintOf(counts),
    o: { st: 2, info: gen.info || '', oxz: gen.anion === 'O' ? gen.z : 0 } };
  COMP[key] = e; mkCompound(e);
  return e;
}
// sel ou oxyde du métal z avec l'anion a (valence usuelle par défaut)
export function saltOf(z, a, v) {
  v = v || EDATA[z].val[0] || 1;
  if (z === 26 && a === 'O') return ORE;
  const r = ionic(z, v, a), d = EDATA[z];
  const e = compoundOf(r.counts, { ...r, z, anion: a, tf: TF_EST[a], rho: Math.min(9, Math.max(1.5, .6 * (d.rho > 50 ? 2 : d.rho) + 1.5)), col: saltColor(z, a) });
  return e.t;
}
// solution aqueuse d'un sel (attaque d'un métal par un acide)
const SOLS = {};
export function solutionOf(z, a) {
  const k = z + a; if (SOLS[k]) return SOLS[k];
  const v = a === 'AuCl4' ? 3 : EDATA[z].val[0] || 1;
  const salt = a === 'AuCl4' ? saltOf(79, 'Cl', 3) : saltOf(z, a, v);
  const r = a === 'AuCl4' ? { formula: 'HAuCl4', name: "acide chloraurique" } : ionic(z, v, a);
  const c = a === 'AuCl4' ? '#f0c020' : SALT_COL[z] || null;
  const col = c ? hex(c).map((x, i) => x * .55 + [48, 120, 220][i] * .45) : [150, 196, 236];
  const t = addMat({ name: 'Solution ' + deOf(r.name), form: subs(r.formula) + '(aq)', st: 3, dens: 1080, col, la: c ? 215 : 190, disp: 5, info: 'Sel dissous dans l’eau. En chauffant, l’eau s’évapore et le sel cristallise.' });
  PH_HI[t] = STEAM; PH_HIT[t] = 100; PH_V[t] = 300; SOLSALT[t] = salt; CTYPE[t] = { name: NAME[t], kind: 'sol', est: true, formula: '', o: {} };
  SOLS[k] = t; return t;
}
// symboles et noms utiles ailleurs
export const ZOFSYM = s => ZBY[s];
export { cationName, ANIONS };
