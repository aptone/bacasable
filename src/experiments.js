// Expériences guidées pas à pas.
import { H, W, findN, newObj, type } from './grid.js';
import { AL, CD, CU, H2O2, KI, MG, NAOH, OIL, ORE, SAND, SOAP, SODA, STONE, WATER } from './materials.js';
import { evt, tintSeen } from './reactions.js';
import { FLOOR, SCENES, area, beaker, burner, burnerOn, clearAll, countAll, countIn, fillIn, floor, put, rect, tripod } from './scenes.js';
import { nNeut } from './sim/particles.js';
import { CATS, elemTool, setTool, toast } from './ui.js';
import { C, EL, ELPH } from './chem/registry.js';
import { FE, GLASS, SUL } from './materials.js';
import { temp } from './grid.js';
export const findTool=spec=>{if(spec.z&&!CATS[0][1].some(it=>it.z===spec.z))elemTool(spec.z);for(let c=0;c<CATS.length;c++){const it=CATS[c][1].find(it=>spec.k?it.k===spec.k:(spec.z?it.z===spec.z:(it.t===spec.t&&(spec.q===undefined||it.q===spec.q))));if(it)return[c,it];}return null;};
export function mixRatio(z,a,b){let n=0,m=0;for(let y=z[3];y<=z[2];y++)for(let x=z[0];x<=z[1];x++){const i=y*W+x;if(type[i]!==a)continue;n++;if(findN(x,y,b)>=0)m++;}return n?m/n:0;}
export const EXPS=[
 {id:'savon',title:'Fabriquer du savon',intro:"La saponification : une graisse et une base forte donnent du savon et de la glycérine.",
  setup(){clearAll();floor();const g=H-FLOOR-1,cx=W>>1;burner(cx,g,false);const yt=tripod(cx,g);return{z:beaker(cx,yt-1,18,Math.min(24,Math.round(H*.3)))};},
  steps:[
   {t:"Versez de l'eau dans le bécher, environ un tiers.",tool:{t:WATER},ok:d=>countIn(d.z,WATER)+countIn(d.z,SODA)>=area(d.z)*.25},
   {t:"Ajoutez de la soude caustique NaOH. En se dissolvant, elle chauffe l'eau.",tool:{t:NAOH},ok:d=>countIn(d.z,SODA)>=area(d.z)*.2},
   {t:"Versez de l'huile par-dessus. Plus légère, elle flotte sur la solution.",tool:{t:OIL},ok:d=>countIn(d.z,OIL)>=area(d.z)*.12},
   {t:"Allumez le bec Bunsen : outil Robinet, puis touchez le brûleur.",tool:{k:'valve'},ok:()=>burnerOn()},
   {t:"Au-delà de 60 °C, remuez avec l'agitateur pour mettre l'huile en contact avec la soude.",tool:{k:'stir'},ok:d=>countIn(d.z,SOAP)>=area(d.z)*.1}
  ],
  eq:'triglycéride + 3 NaOH → 3 R–COONa + glycérol',
  res:"Le savon (crème) s'est formé à l'interface et remonte ; la glycérine reste dans la phase aqueuse. Sans chauffer ni remuer, la réaction est très lente, car l'huile et l'eau ne se mélangent pas. En vrai, la soude est corrosive : gants et lunettes obligatoires, et le savon doit mûrir plusieurs semaines avant usage."},
 {id:'ele',title:"Dentifrice d'éléphant",intro:"Un catalyseur décompose brutalement l'eau oxygénée et la mousse jaillit du bécher.",
  setup(){clearAll();floor();const g=H-FLOOR-1;return{z:beaker(W>>1,g,16,Math.min(26,Math.round(H*.32)))};},
  steps:[
   {t:"Versez l'eau oxygénée colorée (avec du liquide vaisselle) dans le bécher, jusqu'à la moitié.",tool:{t:H2O2},ok:d=>countIn(d.z,H2O2)>=area(d.z)*.35},
   {t:"Ajoutez une pincée d'iodure de potassium KI, le catalyseur.",tool:{t:KI},ok:()=>(evt.ele||0)>150}
  ],
  eq:'2 H₂O₂ → 2 H₂O + O₂ (catalyseur : I⁻)',
  res:"Les ions iodure accélèrent énormément la décomposition. L'oxygène libéré est piégé par le savon et forme la mousse. La réaction est exothermique : la mousse est tiède. Le KI n'est pas consommé, c'est un catalyseur."},
 {id:'flamme',title:'Tests de flamme',intro:"Chaque élément colore la flamme à sa manière, comme dans un feu d'artifice.",
  setup(){clearAll();floor();const g=H-FLOOR-1;burner(W>>1,g,false);tintSeen.fill(0);return{};},
  steps:[
   {t:"Allumez le bec Bunsen : outil Robinet, puis touchez le brûleur.",tool:{k:'valve'},ok:()=>burnerOn()},
   {t:"Posez un peu de cuivre sur la buse, dans la flamme.",tool:{z:29},ok:()=>tintSeen[4]},
   {t:"Effacez le cuivre (Gomme), puis essayez le sodium.",tool:{z:11},ok:()=>tintSeen[2]},
   {t:"Puis le lithium.",tool:{z:3},ok:()=>tintSeen[1]},
   {t:"Et enfin le potassium.",tool:{z:19},ok:()=>tintSeen[3]}
  ],
  eq:'émission atomique : vert Cu, jaune Na, rouge Li, lilas K',
  res:"La chaleur porte les électrons sur des niveaux d'énergie plus élevés. En retombant, ils émettent une lumière de longueur d'onde précise, propre à chaque élément : c'est une signature, utilisée en analyse chimique et dans les feux d'artifice."},
 {id:'thermite',title:'Thermite',intro:"L'aluminium arrache l'oxygène de la rouille en libérant assez de chaleur pour fondre le fer.",
  setup(){clearAll();floor();const g=H-FLOOR-1,cx=W>>1;rect(cx-24,g-5,cx+24,g,SAND);newObj();const w=12,top=g-6-18;
    for(let y=top;y<=g-6;y++){put(cx-w,y,STONE);put(cx+w,y,STONE);}for(let x=cx-w;x<=cx+w;x++)put(x,g-6,STONE);return{z:[cx-w+1,cx+w-1,g-7,top]};},
  steps:[
   {t:"Versez de la rouille Fe₂O₃ dans le creuset.",tool:{t:ORE},ok:d=>countIn(d.z,ORE)>=area(d.z)*.18},
   {t:"Ajoutez de la poudre d'aluminium.",tool:{z:13},ok:d=>countIn(d.z,AL)>=area(d.z)*.18},
   {t:"Mélangez les deux poudres avec l'agitateur.",tool:{k:'stir'},ok:d=>mixRatio(d.z,AL,ORE)>.6},
   {t:"Déposez une couche de magnésium sur le dessus, comme allumeur.",tool:{z:12},ok:d=>countIn(d.z,MG)>=5},
   {t:"Allumez le magnésium avec l'étincelle.",tool:{k:'spark'},ok:()=>(evt.thermite||0)>40}
  ],
  eq:'2 Al + Fe₂O₃ → Al₂O₃ + 2 Fe',
  res:"L'aluminium a plus d'affinité pour l'oxygène que le fer. La réaction dégage environ 850 kJ par mole et le fer sort liquide vers 2500 °C. Il faut un allumeur très chaud, car la thermite ne s'enflamme qu'au-delà de 1400 °C. On l'utilise pour souder les rails."},
 {id:'reacteur',title:'Réaction en chaîne',intro:"Modérateur, barres de contrôle et masse critique dans une cuve d'eau.",
  setup(){SCENES.reacteur();return{cd:countAll(CD),w:countAll(WATER)};},
  steps:[
   {t:"Observez : avec les barres de cadmium, les rares neutrons spontanés s'éteignent vite.",manual:true},
   {t:"Retirez les barres de cadmium avec la gomme.",tool:{k:'erase'},ok:d=>countAll(CD)<d.cd*.35},
   {t:"La réaction diverge : attendez plus de 300 neutrons.",ok:()=>nNeut>300},
   {t:"Retirez l'eau avec la gomme. Sans modérateur, la réaction s'éteint.",tool:{k:'erase'},ok:d=>nNeut<25&&countAll(WATER)<d.w*.4}
  ],
  eq:'²³⁵U + n → produits de fission + 2 à 3 n + 200 MeV',
  res:"Un neutron rapide fissionne peu l'uranium ; l'eau le ralentit et la fission devient bien plus probable. Le cadmium absorbe les neutrons lents et arrête la chaîne. Sans eau, les neutrons restent rapides et s'échappent : c'est pourquoi un réacteur à eau perd sa réactivité si l'eau bout ou disparaît."},
 {id:'mercure',title:"L'acier flotte sur le mercure",intro:"Le mercure est si dense (13,5 g/cm³) que l'acier y flotte, mais pas l'or.",
  setup(){clearAll();floor();const g=H-FLOOR-1;return{z:beaker(W>>1,g,Math.min(40,W-20),Math.min(26,Math.round(H*.32)))};},
  steps:[
   {t:"Versez du mercure dans le bécher, jusqu'à la moitié environ.",tool:{z:80},ok:d=>countIn(d.z,EL[80])>=area(d.z)*.4},
   {t:"Dessinez un petit bloc d'acier au-dessus du mercure : il tombe et flotte.",tool:{t:FE,q:.4},ok:d=>countIn(d.z,FE)>=10},
   {t:"Ajoutez un bloc d'or à côté : 19,3 g/cm³, il coule.",tool:{z:79},ok:d=>countIn(d.z,EL[79])>=10}
  ],
  eq:'ρ(acier) 7,9 < ρ(Hg) 13,5 < ρ(Au) 19,3 g/cm³',
  res:"La poussée d'Archimède vaut le poids du liquide déplacé. Un corps flotte si sa masse volumique est inférieure à celle du liquide : l'acier flotte sur le mercure comme le bois sur l'eau, l'or coule. Le plomb (11,3 g/cm³) flotte lui aussi : essayez. Attention, le mercure dissout peu à peu l'or à son contact (amalgame)."},
 {id:'phosphore',title:'Le phosphore blanc',intro:"Il s'enflamme tout seul à l'air : on le conserve sous l'eau.",
  setup(){clearAll();floor();const g=H-FLOOR-1,z=beaker(W>>1,g,20,Math.min(22,Math.round(H*.28)));fillIn(z,EL[15],.12,20,1);fillIn(z,WATER,.75);return{z};},
  steps:[
   {t:"Sous l'eau, privé d'air, le phosphore ne réagit pas. Observez un instant.",manual:true},
   {t:"Retirez l'eau avec la gomme pour mettre le phosphore à l'air.",tool:{k:'erase'},ok:()=>(evt.phos||0)>15}
  ],
  eq:'P₄ + 5 O₂ → P₄O₁₀',
  res:"À l'air, le phosphore blanc s'oxyde lentement, et cette oxydation le réchauffe. Vers 34 °C, il s'enflamme et dégage une épaisse fumée blanche de pentoxyde de phosphore. Sa lueur dans le noir lui a donné son nom : « porteur de lumière »."},
 {id:'nh4cl',title:'Deux gaz, une fumée',intro:"Ammoniac et chlorure d'hydrogène, invisibles, se rencontrent dans un tube et forment un solide.",
  setup(){clearAll();floor();const g=H-FLOOR-1,x0=Math.round(W*.12),x1=Math.round(W*.88),yb=g-6,yt=yb-10;newObj();for(let x=x0;x<=x1;x++){put(x,yt,GLASS);put(x,yb,GLASS);}for(let y=yt;y<=yb;y++){put(x0,y,GLASS);put(x1,y,GLASS);}return{z:[x0+1,x1-1,yb-1,yt+1]};},
  steps:[
   {t:"Lâchez de l'ammoniac à l'extrémité gauche du tube.",tool:{t:C.NH3},ok:()=>countAll(C.NH3)>=30},
   {t:"Lâchez du chlorure d'hydrogène à l'extrémité droite.",tool:{t:C.HCl},ok:()=>(evt.nh4cl||0)>25}
  ],
  eq:'NH₃(g) + HCl(g) → NH₄Cl(s)',
  res:"Les deux gaz diffusent l'un vers l'autre. Là où ils se rencontrent, ils se combinent en un solide ionique : une fumée blanche de chlorure d'ammonium. Dans le vrai tube, l'anneau blanc se forme plus près du côté HCl, car l'ammoniac, plus léger, diffuse plus vite (loi de Graham)."},
 {id:'bronze',title:"L'âge du bronze",intro:"Cuivre et étain fondus ensemble donnent un alliage plus dur que chacun d'eux.",
  setup(){clearAll();floor();const g=H-FLOOR-1,cx=W>>1;newObj();const w=10,top=g-16;for(let y=top;y<=g;y++){put(cx-w,y,STONE);put(cx+w,y,STONE);}for(let x=cx-w;x<=cx+w;x++)put(x,g,STONE);return{z:[cx-w+1,cx+w-1,g-1,top]};},
  steps:[
   {t:'Déposez du cuivre dans le creuset.',tool:{z:29},ok:d=>countIn(d.z,CU)>=20},
   {t:"Ajoutez de l'étain par-dessus.",tool:{z:50},ok:d=>countIn(d.z,EL[50])>=8},
   {t:"Chauffez fort avec l'outil Chauffer : l'étain fond à 232 °C, mais il faut dépasser 950 °C.",tool:{k:'heat'},ok:()=>(evt.alliage||0)>20}
  ],
  eq:'Cu + Sn → bronze (Cu₈₈Sn₁₂)',
  res:"Les atomes d'étain, plus gros, se glissent dans le réseau du cuivre et gênent le glissement de ses plans atomiques : le bronze est bien plus dur que ses deux composants. Vers −3000, cette découverte ouvre l'âge du bronze. En chauffant à l'air, une partie du métal s'oxyde : c'est la crasse noire en surface."},
 {id:'zns',title:'Zinc et soufre',intro:"Deux poudres inoffensives qui réagissent dans un éclair.",
  setup(){clearAll();floor();const g=H-FLOOR-1,cx=W>>1;rect(cx-22,g-3,cx+22,g,SAND);return{z:[cx-20,cx+20,g-4,g-16]};},
  steps:[
   {t:'Versez de la poudre de zinc sur le sable.',tool:{z:30},ok:d=>countIn(d.z,EL[30])>=40},
   {t:'Ajoutez du soufre.',tool:{z:16},ok:d=>countIn(d.z,SUL)>=40},
   {t:"Mélangez avec l'agitateur.",tool:{k:'stir'},ok:d=>mixRatio(d.z,EL[30],SUL)>.45},
   {t:"Allumez avec l'étincelle.",tool:{k:'spark'},ok:()=>(evt.zns||0)>30}
  ],
  eq:'Zn + S → ZnS   ΔH = −206 kJ/mol',
  res:"Une fois amorcée, la réaction dégage assez de chaleur pour se propager seule dans tout le mélange. Le sulfure de zinc formé est un luminophore : il brillait au fond des anciens écrans de télévision."},
 {id:'nitrique',title:"L'acide nitrique et le cuivre",intro:"Le cuivre résiste à l'acide chlorhydrique, mais pas à l'acide nitrique.",
  setup(){clearAll();floor();const g=H-FLOOR-1,z=beaker(W>>1,g,22,Math.min(24,Math.round(H*.3)));fillIn(z,C.HNO3,.5);return{z};},
  steps:[
   {t:"Plongez du cuivre dans l'acide nitrique.",tool:{z:29},ok:()=>(evt.nitric||0)>25}
  ],
  eq:'Cu + 4 HNO₃ → Cu(NO₃)₂ + 2 NO₂ + 2 H₂O',
  res:"Le cuivre est moins réducteur que l'hydrogène : les ions H⁺ ne l'attaquent pas. Mais l'ion nitrate est un oxydant puissant. Il se dégage du dioxyde d'azote, gaz brun et toxique, et la solution bleuit, couleur des ions Cu²⁺. Chauffez-la jusqu'à ébullition : des cristaux bleus se déposent."},
 {id:'regale',title:"Dissoudre de l'or",intro:"Aucun acide seul n'attaque l'or. Leur mélange, l'eau régale, y parvient.",
  setup(){clearAll();floor();const g=H-FLOOR-1,z=beaker(W>>1,g,22,Math.min(24,Math.round(H*.3)));fillIn(z,C['x:regale'],.5);return{z};},
  steps:[
   {t:"Plongez de l'or dans l'eau régale.",tool:{z:79},ok:()=>(evt.regale||0)>25}
  ],
  eq:'Au + HNO₃ + 4 HCl → HAuCl₄ + NO + 2 H₂O',
  res:"L'acide nitrique oxyde un peu d'or en ions Au³⁺, et les ions chlorure les capturent aussitôt en ions AuCl₄⁻ : l'équilibre est sans cesse déplacé et l'or se dissout. En 1940, George de Hevesy a ainsi caché dans un flacon les médailles Nobel de deux physiciens allemands ; l'or fut ensuite récupéré et les médailles refrappées."},
 {id:'neon',title:'Enseignes lumineuses',intro:"Chaque gaz rare luit d'une couleur propre quand une décharge électrique le traverse.",
  setup(){clearAll();floor();const g=H-FLOOR-1,gases=[EL[2],EL[10],EL[18],EL[36],EL[54]],n=5,w=Math.floor((W-12)/n);
    gases.forEach((t,k)=>{const x0=6+k*w,x1=x0+w-4,yb=g-4,yt=yb-Math.min(26,Math.round(H*.3));newObj();for(let x=x0;x<=x1;x++){put(x,yt,GLASS);put(x,yb,GLASS);}for(let y=yt;y<=yb;y++){put(x0,y,GLASS);put(x1,y,GLASS);}for(let y=yt+1;y<yb;y++)for(let x=x0+1;x<x1;x++)put(x,y,t);});
    return{gases,lit:new Set()};},
  steps:[
   {t:"Prenez l'outil Étincelle et touchez chacun des cinq tubes : hélium, néon, argon, krypton, xénon.",tool:{k:'spark'},ok:d=>{for(const t of d.gases){if(d.lit.has(t))continue;for(let i=0;i<W*H;i++)if(type[i]===t&&temp[i]>300){d.lit.add(t);break;}}return d.lit.size>=5;}}
  ],
  eq:'atome excité → atome + photon de couleur propre',
  res:"La décharge arrache et excite les électrons des atomes ; en retombant ils émettent des raies de longueurs d'onde précises : rose orangé pour l'hélium, rouge orangé pour le néon, violet pour l'argon, blanc pour le krypton, bleu pour le xénon. Dans le jeu, l'étincelle chauffe le gaz pour figurer la décharge."},
 {id:'chaux',title:'La chaux',intro:"Du calcaire à la chaux vive, puis à la chaux éteinte : le cycle des mortiers.",
  setup(){clearAll();floor();const g=H-FLOOR-1,cx=W>>1;newObj();const w=10,top=g-14;for(let y=top;y<=g;y++){put(cx-w,y,STONE);put(cx+w,y,STONE);}for(let x=cx-w;x<=cx+w;x++)put(x,g,STONE);const z=[cx-w+1,cx+w-1,g-1,top];fillIn(z,C.CaCO3,.4);return{z};},
  steps:[
   {t:"Chauffez le calcaire au-delà de 825 °C avec l'outil Chauffer.",tool:{k:'heat'},ok:d=>countIn(d.z,C.CaO)>=20},
   {t:"Versez de l'eau sur la chaux vive.",tool:{t:WATER},ok:()=>(evt.chaux||0)>20}
  ],
  eq:'CaCO₃ → CaO + CO₂   puis   CaO + H₂O → Ca(OH)₂',
  res:"La calcination chasse le CO₂ : c'est ce que font les fours à chaux et les cimenteries, grosses émettrices de CO₂. La chaux vive reprend l'eau avec violence et beaucoup de chaleur. La chaux éteinte, au contact du CO₂ de l'air, redevient lentement du calcaire : c'est la prise d'un mortier à la chaux."},
 {id:'sucre',title:'Le serpent de carbone',intro:"L'acide sulfurique concentré arrache l'eau du sucre.",
  setup(){clearAll();floor();const g=H-FLOOR-1,z=beaker(W>>1,g,16,Math.min(26,Math.round(H*.32)));fillIn(z,C['C12H22O11'],.3);return{z};},
  steps:[
   {t:"Versez de l'acide sulfurique sur le sucre.",tool:{t:C.H2SO4},ok:()=>(evt.sucre||0)>40}
  ],
  eq:'C₁₂H₂₂O₁₁ → 12 C + 11 H₂O',
  res:"L'acide sulfurique est si avide d'eau qu'il l'arrache aux molécules de sucre : il reste du carbone noir. La réaction chauffe, l'eau se vaporise et fait gonfler le carbone en une colonne poreuse qui sort du bécher."},
 {id:'azote',title:"L'azote liquide",intro:"Refroidi sous −196 °C, l'azote de l'air devient liquide.",
  setup(){clearAll();floor();const g=H-FLOOR-1,cx=W>>1,w=14,yb=g,yt=g-Math.min(24,Math.round(H*.3));newObj();for(let x=cx-w;x<=cx+w;x++){put(x,yt,GLASS);put(x,yb,GLASS);}for(let y=yt;y<=yb;y++){put(cx-w,y,GLASS);put(cx+w,y,GLASS);}for(let y=yt+1;y<yb;y++)for(let x=cx-w+1;x<cx+w;x++)put(x,y,EL[7]);return{};},
  steps:[
   {t:"Refroidissez le diazote de l'enceinte avec l'outil Refroidir, sous −196 °C.",tool:{k:'cool'},ok:()=>countAll(ELPH[7].l)>=12},
   {t:"Arrêtez de refroidir et observez : le liquide se réchauffe et se remet à bouillir.",manual:true}
  ],
  eq:'N₂(g) ⇌ N₂(l) à −196 °C',
  res:"Le liquide se rassemble au fond, mille fois plus dense que le gaz. Dès qu'on cesse de refroidir, la chaleur de l'enceinte le fait bouillir : l'azote liquide garde sa température de −196 °C tant qu'il en reste, car toute la chaleur reçue part dans l'ébullition (chaleur latente)."}
];
export let guide=null;
export function stopGuide(){guide=null;renderGuide();}
export const guideEl=document.getElementById('guide');
export function startExp(id){
  const ex=EXPS.find(e=>e.id===id);for(const k in evt)delete evt[k];tintSeen.fill(0);
  guide={ex,d:ex.setup(),k:0,done:false};closeX();renderGuide();
}
export function guideTool(spec){const f=findTool(spec);if(!f)return;setTool(f[1],f[0]);}
export function renderGuide(){
  if(!guide){guideEl.hidden=true;return;}
  const{ex,k,done}=guide;guideEl.hidden=false;
  let h=`<div class="g-h"><b>${ex.title}</b><span>${done?'TERMINÉ':`ÉTAPE ${k+1}/${ex.steps.length}`}</span></div><ol class="g-steps">`;
  ex.steps.forEach((st,j)=>{h+=`<li class="${j<k||done?'done':j===k?'cur':''}">${st.t}</li>`;});
  h+='</ol>';
  if(done)h+=`<div class="g-res"><p class="eqn">${ex.eq}</p><p>${ex.res}</p></div>`;
  h+='<div class="g-act">';
  const st=ex.steps[k];
  if(!done&&st.tool){const f=findTool(st.tool);if(f)h+=`<button class="go" id="gTool">Prendre : ${f[1].l}</button>`;}
  if(!done&&st.manual)h+='<button class="go" id="gNext">Continuer</button>';
  h+='<button id="gRestart">Recommencer</button><button id="gQuit">Quitter</button></div>';
  guideEl.innerHTML=h;
  const gt=document.getElementById('gTool');if(gt)gt.onclick=()=>guideTool(st.tool);
  const gn=document.getElementById('gNext');if(gn)gn.onclick=()=>advance();
  document.getElementById('gRestart').onclick=()=>startExp(ex.id);
  document.getElementById('gQuit').onclick=()=>{guide=null;renderGuide();};
}
export function advance(){
  guide.k++; if(guide.k>=guide.ex.steps.length){guide.done=true;guide.k=guide.ex.steps.length-1;toast('Expérience réussie !',2500);} else toast('Étape réussie',1500);
  renderGuide();
}
export function checkGuide(){if(!guide||guide.done)return;const st=guide.ex.steps[guide.k];if(!st.manual&&st.ok&&st.ok(guide.d))advance();}
export const xSheet=document.getElementById('xSheet');
document.getElementById('xlist').innerHTML=EXPS.map(e=>`<button type="button" data-x="${e.id}"><b>${e.title}</b><span>${e.intro}</span><em>${e.steps.length} étapes</em></button>`).join('');
document.querySelectorAll('#xlist button').forEach(b=>b.onclick=()=>startExp(b.dataset.x));
export function closeX(){xSheet.hidden=true;}
document.getElementById('openExp').onclick=()=>{xSheet.hidden=false;};
document.getElementById('closeX').onclick=closeX;
xSheet.addEventListener('click',e=>{if(e.target===xSheet)closeX();});
