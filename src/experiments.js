// Expériences guidées pas à pas.
import { H, W, findN, newObj, type } from './grid.js';
import { AL, CD, H2O2, KI, MG, NAOH, OIL, ORE, SAND, SOAP, SODA, STONE, WATER } from './materials.js';
import { evt, tintSeen } from './reactions.js';
import { FLOOR, SCENES, area, beaker, burner, burnerOn, clearAll, countAll, countIn, floor, put, rect, tripod } from './scenes.js';
import { nNeut } from './sim/particles.js';
import { CATS, setTool, toast } from './ui.js';
export const findTool=spec=>{for(let c=0;c<CATS.length;c++){const it=CATS[c][1].find(it=>spec.k?it.k===spec.k:(spec.z?it.z===spec.z:(it.t===spec.t&&(spec.q===undefined||it.q===spec.q))));if(it)return[c,it];}return null;};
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
  res:"Un neutron rapide fissionne peu l'uranium ; l'eau le ralentit et la fission devient bien plus probable. Le cadmium absorbe les neutrons lents et arrête la chaîne. Sans eau, les neutrons restent rapides et s'échappent : c'est pourquoi un réacteur à eau perd sa réactivité si l'eau bout ou disparaît."}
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
