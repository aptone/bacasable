// Interface : barre d'outils, vues, scènes, vitesse, tableau périodique, carnet.
import { CATC, CATN, ELEM, FAV, SYMS, elemLine, ptPos } from './elements.js';
import { ALLOYS, C, ELPH } from './chem/registry.js';
import { closeX, stopGuide } from './experiments.js';
import { hooks } from './hooks.js';
import { BIC, CO2, COL, FE, FE_COL, FIRE, GLASS, H2O2, ICE, KI, LAVA, LEST, NACL, NAOH, OIL, ORE, SAND, STONE, VIN, WATER, WOOD, feCls } from './materials.js';
import { CH, RX, flags } from './reactions.js';
import { setViewMode, viewMode } from './render/gl.js';
import { SCENES, clearAll, floor } from './scenes.js';
const elTool=z=>{const e=ELEM[z];return{t:e.t,q:e.q,l:e.n,sym:SYMS[z-1],z,chip:CATC[e.c]};};
export const ELEM_TOOLS=FAV.map(elTool);
// ajoute un élément à la barre (s'il n'y est pas) et renvoie son outil
export function elemTool(z){let it=ELEM_TOOLS.find(t=>t.z===z); if(!it){it=elTool(z);ELEM_TOOLS.push(it);CATS[0][1].push(it);} return it;}
const AL_=id=>{const a=ALLOYS.find(a=>a.id===id);return a.t;};

export const CATS=[
 ['Éléments',[{k:'table',l:'Tableau périodique',c:'#5cc8ff'},...ELEM_TOOLS]],
 ['Composés',[{t:WATER,l:'Eau'},{t:H2O2,l:'Eau oxygénée colorée',foam:true},{t:KI,l:'Iodure de potassium KI'},{t:BIC,l:'Bicarbonate'},{t:VIN,l:'Vinaigre'},{t:ORE,l:'Rouille Fe₂O₃'},{t:NAOH,l:'Soude caustique NaOH'},{t:NACL,l:'Sel NaCl'},{t:CO2,l:'CO₂'},{t:OIL,l:'Huile'},
   {t:C['x:hcl'],l:'Acide chlorhydrique'},{t:C.H2SO4,l:'Acide sulfurique'},{t:C.HNO3,l:'Acide nitrique'},{t:C['x:regale'],l:'Eau régale'},
   {t:C.NH3,l:'Ammoniac NH₃'},{t:C.HCl,l:"Chlorure d'hydrogène HCl"},{t:C['x:nh3aq'],l:'Ammoniaque'},{t:C.CH4,l:'Méthane'},{t:C.C2H6O,l:'Éthanol'},
   {t:C['C12H22O11'],l:'Sucre'},{t:C.CaCO3,l:'Calcaire CaCO₃'},{t:C.CaO,l:'Chaux vive CaO'},{t:C['CuSO4·5H2O'],l:'Sulfate de cuivre'},
   {t:C.KNO3,l:'Salpêtre KNO₃'},{t:C.KMnO4,l:'Permanganate KMnO₄'},{t:C.MnO2,l:'Dioxyde de manganèse'},{t:C.HgO,l:'Oxyde de mercure'}]],
 ['Matériaux',[{t:SAND,l:'Sable'},{t:STONE,l:'Pierre'},{t:WOOD,l:'Bois'},{t:ICE,l:'Glace'},{t:LAVA,l:'Lave'},{t:FIRE,l:'Feu'},{t:FE,l:'Acier 0,4 % C',q:.4},{t:FE,l:'Fonte 4 % C',q:4},{t:GLASS,l:'Verre'},
   {t:AL_('bronze'),l:'Bronze'},{t:AL_('laiton'),l:'Laiton'},{t:AL_('inox'),l:'Inox'},{t:AL_('soudure'),l:'Soudure'},{t:AL_('galinstan'),l:'Galinstan'},
   {t:C['x:ciment'],l:'Ciment'},{t:C.CaSO4,l:'Plâtre'},{t:C['x:poudre'],l:'Poudre noire'},{t:ELPH[7].l,l:'Azote liquide'}]],
 ['Matériel',[{k:'stamp',s:'beaker',l:'Bécher',c:'#bfe3f0'},{k:'stamp',s:'bigbeaker',l:'Grand bécher',c:'#bfe3f0'},{k:'stamp',s:'burner',l:'Bec Bunsen',c:'#c8a856'},{k:'stamp',s:'tripod',l:'Trépied',c:'#8a96a8'},{t:LEST,l:'Lest 100 kg',q:100},{t:LEST,l:'Lest 1 t',q:1000}]],
 ['Créations',[{k:'synth',l:'Atelier de synthèse',c:'#ffd36a'}]],
 ['Outils',[{k:'hand',l:'Main',c:'#e8d2b0'},{k:'spark',l:'Étincelle',c:'#fff3b0'},{k:'heat',l:'Chauffer',c:'#ff5a2a'},{k:'cool',l:'Refroidir',c:'#5ac8ff'},{k:'stir',l:'Agitateur',c:'#c9d3e0'},{k:'valve',l:'Robinet du bec',c:'#c8a856'},{k:'neutron',l:'Source de neutrons',c:'#9fe0ff'},{k:'erase',l:'Gomme',c:'#2a2f3a'}]]
];
export const PLACE_T={[ICE]:-15,[LAVA]:1250,[FIRE]:950,[ELPH[7].l]:-197};
export let tool=ELEM_TOOLS.find(t=>t.z===11),catIdx=0,brush=3,paused=false;
export const catsEl=document.getElementById('cats'),toolsEl=document.getElementById('tools');
export function swatch(it){
  if(it.c)return it.c;
  if(it.t===FE){const c=FE_COL[feCls(it.q)];return `rgb(${c.join(',')})`;}
  if(it.t===LEST)return 'repeating-linear-gradient(45deg,#cda528 0 3px,#2c2c30 3px 6px)';
  if(it.foam)return 'linear-gradient(90deg,#ff78b0,#60baff,#7ce87e)';
  const c=COL[it.t];return `rgb(${c.join(',')})`;
}
// Barres défilantes : flèches ‹ ›, molette de la souris, glisser au doigt ou à la souris, barre de défilement visible.
function scroller(el){
  const wrap=document.createElement('div');wrap.className='scr';el.parentNode.insertBefore(wrap,el);
  const mk=(d,txt,lab)=>{const b=document.createElement('button');b.type='button';b.className='scr-arr scr-'+(d<0?'l':'r');b.textContent=txt;b.setAttribute('aria-label',lab);
    b.onclick=()=>el.scrollBy({left:d*el.clientWidth*.8,behavior:'smooth'});return b;};
  const L=mk(-1,'‹','Défiler vers la gauche'),R=mk(1,'›','Défiler vers la droite');
  wrap.append(L,el,R);
  const upd=()=>{const max=el.scrollWidth-el.clientWidth;L.hidden=el.scrollLeft<=2;R.hidden=el.scrollLeft>=max-2;wrap.classList.toggle('over',max>2);};
  el.addEventListener('scroll',upd,{passive:true});new ResizeObserver(upd).observe(el);
  el.addEventListener('wheel',e=>{if(el.scrollWidth<=el.clientWidth)return;const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(!d)return;e.preventDefault();el.scrollLeft+=d;},{passive:false});
  let sx=0,sl=0,drag=false,movedD=false;
  el.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;drag=true;movedD=false;sx=e.clientX;sl=el.scrollLeft;});
  window.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-sx;if(Math.abs(d)>5)movedD=true;if(movedD)el.scrollLeft=sl-d;});
  window.addEventListener('pointerup',()=>{drag=false;});
  el.addEventListener('click',e=>{if(movedD){e.stopPropagation();e.preventDefault();movedD=false;}},true);
  return upd;
}
const updCats=scroller(catsEl),updTools=scroller(toolsEl);
export function renderTools(){
  const keepC=catsEl.scrollLeft,keepT=toolsEl.dataset.cat===String(catIdx)?toolsEl.scrollLeft:0;
  catsEl.innerHTML='';
  CATS.forEach(([name],k)=>{const b=document.createElement('button');b.type='button';b.id='cat-'+k;b.textContent=name;b.setAttribute('role','tab');b.setAttribute('aria-pressed',String(k===catIdx));b.onclick=()=>{catIdx=k;renderTools();};catsEl.appendChild(b);});
  toolsEl.innerHTML='';
  CATS[catIdx][1].forEach((it,k)=>{
    const b=document.createElement('button');b.type='button';b.id=`tool-${catIdx}-${k}`;
    b.innerHTML=it.sym?`<span class="sym" style="--chip:${it.chip}">${it.sym}</span>${it.l}`:`<span class="sw" style="background:${swatch(it)}"></span>${it.l}`;
    b.setAttribute('aria-pressed',String(it===tool));
    b.onclick=()=>{if(it.k==='table'){openPt();return;} if(it.k==='synth'){hooks.openSynth();return;} tool=it;renderTools(); if(it.z)toast(elemInfo(it.z),4500);};
    toolsEl.appendChild(b);
  });
  catsEl.scrollLeft=keepC;toolsEl.scrollLeft=keepT;toolsEl.dataset.cat=String(catIdx);updCats();updTools();
}
export function elemInfo(z){const e=ELEM[z];return `${e.n} (${SYMS[z-1]}, Z = ${z}, ${e.m} u) : ${e.i}`;}
export function elemCard(z){const e=ELEM[z];return `<b>${e.n}</b> <span class="ptz">${SYMS[z-1]} · Z = ${z} · ${e.m} u</span><br><span class="ptp">${elemLine(z)}</span><br>${e.i}`;}
export const brushEl=document.getElementById('brush'),brushOut=document.getElementById('brushOut');
brushEl.oninput=()=>{brush=+brushEl.value;brushOut.textContent=brush;};
export const viewEl=document.getElementById('view'),legend=document.getElementById('legend'),legBar=document.getElementById('legBar'),legTxt=document.getElementById('legTxt');
export function setView(v){
  setViewMode(v);viewEl.value=String(v);legend.hidden=v===0;
  if(v===1){legBar.style.background='linear-gradient(90deg,#5ac8ff 0%,#285ac8 2%,#161a40 2.7%,#781e8c 5.9%,#dc3228 17.6%,#ffaa14 37.3%,#ffffeb 100%)';legTxt.innerHTML='<span>−50</span><span>400</span><span>900</span><span>2500 °C</span>';}
  if(v===2){legBar.style.background='linear-gradient(90deg,#264696 0%,#32b478 50%,#ebc832 80%,#eb3728 100%)';legTxt.innerHTML='<span>0</span><span>50</span><span>80</span><span>100 % de σ rupture</span>';}
}
viewEl.onchange=()=>setView(+viewEl.value);
export const pauseBtn=document.getElementById('pause');
export function setPause(v){paused=v;pauseBtn.setAttribute('aria-pressed',String(v));pauseBtn.textContent=v?'Reprendre':'Pause';}
pauseBtn.onclick=()=>setPause(!paused);
// Pas de temps fixe : BASE_SPS pas/s à ×1, indépendant de la fréquence de l'écran
export let simSpeed=1,stepReq=0;
export function takeSteps(){const n=stepReq;stepReq=0;return n;}
export function setTool(it,cat){tool=it;if(cat!==undefined)catIdx=cat;renderTools();}
export const speedEl=document.getElementById('speed');
speedEl.onchange=()=>{simSpeed=+speedEl.value;};
document.getElementById('stepBtn').onclick=()=>{setPause(true);stepReq++;};
export const sceneEl=document.getElementById('scene');
export function loadScene(name){stopGuide();const hint=SCENES[name]();if(hint)toast(hint,7000);}
sceneEl.onchange=()=>loadScene(sceneEl.value);
document.getElementById('clear').onclick=()=>{clearAll();floor();stopGuide();};
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;
  if(e.code==='Space'){e.preventDefault();setPause(!paused);}
  else if(e.key==='v'||e.key==='V')setView((viewMode+1)%3);
  else if(e.key==='n'||e.key==='N'){setPause(true);stepReq++;}
  else if(e.key==='-'){speedEl.selectedIndex=Math.max(0,speedEl.selectedIndex-1);speedEl.onchange();}
  else if(e.key==='+'||e.key==='='){speedEl.selectedIndex=Math.min(speedEl.options.length-1,speedEl.selectedIndex+1);speedEl.onchange();}
  else if(e.key==='['){brushEl.value=Math.max(1,brush-1);brushEl.oninput();}
  else if(e.key===']'){brushEl.value=Math.min(10,brush+1);brushEl.oninput();}
  else if(e.key==='Escape'){closeSheet();closePt();closeX();}
});
export const toastEl=document.getElementById('toast');let toastTimer=0;
export function toast(msg,ms=3500){toastEl.textContent=msg;toastEl.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove('on'),ms);}
hooks.toast=toast;
hooks.onFound=()=>{if(!sheet.hidden)renderCarnet();};

// tableau périodique
export function ptGrid(){
  let h='';
  for(let z=1;z<=118;z++){const[r,c]=ptPos(z),e=ELEM[z],row=r>=9?r+1:r;
    h+=`<button type="button" style="grid-row:${row};grid-column:${c};--chip:${CATC[e.c]}" class="on${e.d.rad?' rad':''}" data-z="${z}" title="${e.n}">${SYMS[z-1]}<small>${z}</small></button>`;}
  return h+'<div class="gap" style="grid-row:8"></div>';
}
export const ptSheet=document.getElementById('ptSheet'),ptEl=document.getElementById('pt'),ptInfo=document.getElementById('ptinfo');
export function buildPt(){
  const h=ptGrid();
  ptEl.innerHTML=h;
  document.getElementById('ptkey').innerHTML=Object.entries(CATN).map(([k,n])=>`<span><i style="background:${CATC[k]}"></i>${n}</span>`).join('');
  ptEl.querySelectorAll('button.on').forEach(b=>{
    const z=+b.dataset.z;
    b.onmouseenter=()=>{ptInfo.innerHTML=elemCard(z);};
    b.onfocus=b.onmouseenter;
    b.onclick=()=>{tool=elemTool(z);catIdx=0;renderTools();closePt();toast(elemInfo(z),5000);};
  });
}
export function openPt(){ptSheet.hidden=false;}
export function closePt(){ptSheet.hidden=true;}
document.getElementById('closePt').onclick=closePt;
ptSheet.addEventListener('click',e=>{if(e.target===ptSheet)closePt();});

// carnet
export const sheet=document.getElementById('sheet'),carnetEl=document.getElementById('carnet');
export function renderCarnet(){
  const nd=CH.filter(c=>flags[c.id]).length;
  let h=`<h3>Défis · ${nd} / ${CH.length}</h3><ul class="chal">`;
  CH.forEach((c,k)=>{h+=`<li class="${flags[c.id]?'done':''}"><b>${flags[c.id]?'✓':String(k+1)}</b><span>${c.label}</span></li>`;});
  h+=`</ul><h3>Réactions · ${RX.filter(r=>flags[r.id]).length} observées sur ${RX.length}</h3><div class="rx">`;
  RX.forEach(r=>{h+=`<div class="${flags[r.id]?'found':''}"><div class="eq"><span>${r.eq}</span><em>${flags[r.id]?'OBSERVÉE':r.name.toUpperCase()}</em></div><p>${r.cond} ${r.note}</p></div>`;});
  h+=`</div><h3>Le modèle</h3><div class="note">
  <p>Chaque cellule est un petit volume de matière, pas un atome. Les réactions se déclenchent au contact quand leur condition est remplie, avec les vraies équations, des seuils de température réalistes et un dégagement ou une absorption de chaleur. Les quantités de matière sont simplifiées.</p>
  <p>Les neutrons sont suivis un par un. Un neutron rapide fissionne rarement l'uranium ; ralenti par l'eau ou le carbone, il le fissionne six fois plus souvent. Le cadmium les absorbe. La masse critique dépend donc de la géométrie et du modérateur. La lueur bleue dans l'eau évoque l'effet Tcherenkov.</p>
  <p>Les solides sont calculés en résistance des matériaux avec 1 cellule = 10 cm : poids propre, moment fléchissant, σ = 6M/(b·t²). Les changements de phase consomment de la chaleur latente, et la densité des gaz suit la loi des gaz parfaits.</p></div>`;
  carnetEl.innerHTML=h;
}
export function openSheet(){renderCarnet();sheet.hidden=false;}
export function closeSheet(){sheet.hidden=true;}
document.getElementById('openCarnet').onclick=openSheet;
document.getElementById('closeCarnet').onclick=closeSheet;
sheet.addEventListener('click',e=>{if(e.target===sheet)closeSheet();});
