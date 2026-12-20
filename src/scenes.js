// Scènes prêtes à l'emploi et matériel de laboratoire (béchers, bec Bunsen, trépied, lests).
import { H, N, W, aux, cher, curObj, dmg, flash, lat, newObj, obj, q, setT, temp, type, vx, vy } from './grid.js';
import { AL, AMB, BENCH, BURN, CARB, CD, E, FE, GLASS, H2, H2O2, KI, LEST, MG, O2, ORE, POT, SAND, ST, STONE, URA, WATER, WOOD, fr } from './materials.js';
import { clearParticles } from './sim/particles.js';
import { clearBodies } from './sim/rigid.js';
import { clearBlast } from './sim/blast.js';
export const FLOOR=4;
export function rect(x0,y0,x1,y1,t,T=AMB,qq=t===E?.21:0,a=0){
  const id=newObj();
  for(let y=Math.max(0,y0|0);y<=Math.min(H-1,y1|0);y++)for(let x=Math.max(0,x0|0);x<=Math.min(W-1,x1|0);x++){const i=y*W+x;setT(i,t,T,qq,a);obj[i]=id;}
}
export function freeCell(i){const s=ST[type[i]];return s===0||s===4;}
export function put(x,y,t,qq=0,a=0){if(x<0||y<0||x>=W||y>=H)return;const i=y*W+x;if(freeCell(i)){setT(i,t,AMB,qq,a);obj[i]=curObj;}}
export function countIn(z,t){let n=0;for(let y=z[3];y<=z[2];y++)for(let x=z[0];x<=z[1];x++)if(type[y*W+x]===t)n++;return n;}
export function countAll(t){let n=0;for(let i=0;i<N;i++)if(type[i]===t)n++;return n;}
export const area=z=>(z[1]-z[0]+1)*(z[2]-z[3]+1);
export function burnerOn(){for(let i=0;i<N;i++)if(type[i]===BURN&&aux[i]===1)return true;return false;}
export function clearAll(){type.fill(E);temp.fill(AMB);vy.fill(0);vx.fill(0);q.fill(.21);lat.fill(0);dmg.fill(0);aux.fill(0);flash.fill(0);cher.fill(0);clearParticles();clearBodies();clearBlast();}
export function floor(){rect(0,H-FLOOR,W-1,H-1,BENCH);}
export function beaker(cx,yb,w,h){newObj();const x0=cx-(w>>1),x1=x0+w;for(let x=x0;x<=x1;x++)put(x,yb,GLASS);for(let y=yb-h;y<yb;y++){put(x0,y,GLASS);put(x1,y,GLASS);} put(x0-1,yb-h,GLASS);put(x1+1,yb-h,GLASS);return[x0+1,x1-1,yb-1,yb-h+1];}
export function burner(cx,yb,on=true){newObj();for(let x=cx-3;x<=cx+3;x++){put(x,yb,BURN);put(x,yb-1,BURN);} for(let y=yb-9;y<=yb-2;y++){put(cx-1,y,BURN);put(cx,y,BURN);} [cx-1,cx].forEach(x=>{if(x<0||x>=W||yb-9<0)return;const i=(yb-9)*W+x; if(type[i]===BURN)aux[i]=on?1:2;});}
export function tripod(cx,yb){newObj();const x0=cx-10,x1=cx+10,yt=yb-15;for(let x=x0;x<=x1;x++)put(x,yt,FE,.2);for(let y=yt+1;y<=yb;y++){put(x0,y,FE,.2);put(x1,y,FE,.2);}return yt;}
export function fillIn(r,t,frac,T=AMB,qq=0,a=0){const[x0,x1,yb,yt]=r,top=Math.round(yb-(yb-yt)*frac);for(let y=top;y<=yb;y++)for(let x=x0;x<=x1;x++)put(x,y,t,qq,a);}
export function lestBlock(cx,yb,mass){rect(cx-2,yb-3,cx+1,yb,LEST,AMB,mass/16);}
export const SCENES={
  paillasse(){
    clearAll();floor();const g=H-FLOOR-1;
    const cA=Math.round(W*.17),cB=Math.round(W*.45),cC=Math.round(W*.77);
    const rA=beaker(cA,g,Math.min(22,Math.round(W*.2)),Math.round(H*.26));fillIn(rA,WATER,.62);
    const sy=Math.round(rA[2]-(rA[2]-rA[3])*.62)-1;
    for(let x=cA-2;x<=cA+1;x++){put(x,sy,POT,1);put(x,sy-1,POT,1);}
    const rB=beaker(cB,g,Math.min(18,Math.round(W*.15)),Math.round(H*.24));fillIn(rB,H2O2,.55,AMB,0,1);
    const ky=Math.round(rB[2]-(rB[2]-rB[3])*.55)-6;
    for(let x=cB-1;x<=cB+1;x++)for(let y=ky-1;y<=ky;y++)put(x,y,KI);
    burner(cC,g);const yt=tripod(cC,g);
    const rC=beaker(cC,yt-1,Math.min(14,Math.round(W*.12)),Math.round(H*.16));fillIn(rC,WATER,.6);
    return "À gauche du potassium sur l'eau, au centre de l'eau oxygénée et du KI, à droite un bec Bunsen : glissez-y du cuivre ou du lithium pour colorer la flamme. Ouvrez le tableau périodique pour d'autres éléments.";
  },
  thermite(){
    clearAll();floor();const g=H-FLOOR-1,cx=W>>1;
    rect(cx-24,g-5,cx+24,g,SAND);
    const w=Math.min(14,(W>>2)),top=g-6-Math.min(20,Math.round(H*.18));
    newObj();for(let y=top;y<=g-6;y++){put(cx-w,y,STONE);put(cx+w,y,STONE);} for(let x=cx-w;x<=cx+w;x++)put(x,g-6,STONE);
    for(let y=top+3;y<g-6;y++)for(let x=cx-w+1;x<cx+w;x++)put(x,y,Math.random()<.5?AL:ORE);
    for(let x=cx-3;x<=cx+3;x++)put(x,top+2,MG,1);
    return "Creuset de thermite (aluminium + rouille) sous du magnésium. Allumez le magnésium avec l'outil Étincelle.";
  },
  reacteur(){
    clearAll();floor();const g=H-FLOOR-1,cx=W>>1;
    const w=Math.min(64,W-12),h=Math.min(Math.round(H*.55),60);
    const r=beaker(cx,g,w,h);fillIn(r,WATER,.85);
    const rodH=Math.round(h*.6),yb=g-1,x0=r[0]+4,x1=r[1]-4,n=4,pitch=(x1-x0)/(n-1);
    for(let k=0;k<n;k++){const xc=Math.round(x0+k*pitch),o=newObj();for(let y=yb-rodH;y<=yb;y++)for(let x=xc-1;x<=xc+1;x++){setT(y*W+x,URA,AMB,30,0);obj[y*W+x]=o;}}
    for(let k=0;k<n-1;k++){const xc=Math.round(x0+(k+.5)*pitch),o=newObj();for(let y=yb-rodH-6;y<=yb;y++)for(let x=xc;x<=xc+1;x++){setT(y*W+x,CD,AMB,0,0);obj[y*W+x]=o;}}
    return "Cuve d'eau avec 4 crayons d'uranium et 3 barres de cadmium. Effacez les barres (Gomme) pour démarrer la réaction en chaîne.";
  },
  flexion(){
    clearAll();floor();const g=H-FLOOR-1;
    const span=Math.min(70,W-24),cx=W>>1,p0=cx-(span>>1)-3,p1=cx+(span>>1)+3;
    const y0=g-Math.round(H*.22),y1=g-Math.round(H*.47),y2=g-Math.round(H*.72);
    // poutres simplement posées sur des piles empilées
    rect(p0,y0+1,p0+2,g,STONE);rect(p1-2,y0+1,p1,g,STONE);rect(p0,y0,p1,y0,FE,AMB,.4);
    rect(p0,y1+1,p0+2,y0-1,STONE);rect(p1-2,y1+1,p1,y0-1,STONE);rect(p0,y1-1,p1,y1,WOOD);
    rect(p0,y2+1,p0+2,y1-2,STONE);rect(p1-2,y2+1,p1,y1-2,STONE);rect(p0,y2-1,p1,y2,STONE);
    lestBlock(cx,y2-2,100);lestBlock(cx,y1-2,100);lestBlock(cx,y0-1,100);
    return `Portée ${fr(span/10,1)} m (1 cellule = 10 cm ici). Pierre, bois et acier chargés de 100 kg. Ajoutez des lests au centre.`;
  },
  fourneau(){
    clearAll();floor();const g=H-FLOOR-1;
    const cx=W>>1,hw=Math.min(22,(W>>1)-6),x0=cx-hw,x1=cx+hw,top=g-Math.min(Math.round(H*.6),70);
    rect(x0,top,x0+1,g,STONE);rect(x1-1,top,x1,g,STONE);
    rect(x0+2,g-3,x1-2,g,CARB,1400,1);
    let y=g-4,layer=0;const fillTop=top+Math.round((g-top)*.25),span=Math.max(1,g-4-fillTop);
    while(y-2>=fillTop){const T=1250-750*(g-4-y)/span;rect(x0+2,y-2,x1-2,y,layer%2?CARB:ORE,T,layer%2?1:0);y-=3;layer++;}
    return "Charge préchauffée de 1400 °C au fond à 500 °C en haut. La rouille se réduit et la fonte coule au fond.";
  },
  h2(){
    clearAll();floor();const g=H-FLOOR-1;
    const bw=Math.min(50,W-20),x0=(W-bw)>>1,x1=x0+bw,top=g-Math.min(40,Math.round(H*.4));
    rect(x0,top+2,x0+1,g,STONE);rect(x1-1,top+2,x1,g,STONE);rect(x0,top,x1,top+1,STONE);
    for(let y=top+2;y<=g;y++)for(let x=x0+2;x<=x1-2;x++){const i=y*W+x;if(Math.random()<.667)setT(i,H2,AMB,0,0);else setT(i,O2,AMB,2,0);}
    return "Enceinte remplie du mélange 2 H₂ + O₂. Allumez-le avec l'outil Étincelle.";
  }
};
