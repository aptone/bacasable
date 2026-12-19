// Résistance des matériaux : chemin des charges, flexion σ = 6M/(b·t²), compression, rupture.
// La dynamique (chute, rotation, chocs) est confiée à Rapier dans rigid.js ; ici on ne calcule que les contraintes.
import { hooks } from '../hooks.js';
import { H, N, W, aux, bodyMark, dmg, obj, q, temp, type, vy } from '../grid.js';
import { BRIT, CSTRT, STRT, A, AV, CD, CU, DEBRIS, DENS, FE, FP, GLASS, GR, ICE, LEST, NX, NY, ST, STONE, URA, WOOD, feStr, fr } from '../materials.js';
import { matName } from '../names.js';
import { found } from '../reactions.js';
export let grounded,hh,Wt,Mm,R,comp,queue,cellsBuf,cStart,cLen;
const nbs=new Int32Array(4);
export function allocStructure(N){grounded=new Uint8Array(N);hh=new Int32Array(N);Wt=new Float64Array(N);Mm=new Float64Array(N);R=new Float32Array(N);comp=new Int32Array(N);queue=new Int32Array(N);cellsBuf=new Int32Array(N);cStart=new Int32Array(N);cLen=new Int32Array(N);}
export function weightOf(i){const t=type[i];return t===LEST?q[i]*GR:DENS[t]*AV*GR;}
export function strength(i){
  const t=type[i],T=temp[i];
  switch(t){
    case STONE:return 15e6;case ICE:return 1.5e6;case GLASS:return 45e6;case WOOD:return T>200?20e6:40e6;
    case CU:return 220e6;case URA:return 400e6;case CD:return 70e6;case FP:return 50e6;
    case FE:{let s=feStr(q[i])*1e6;if(T>400)s*=Math.max(.03,1-(T-400)/400);return s;}
  } return STRT[t]||1e12;
}
export function compStr(i){switch(type[i]){case STONE:return 150e6;case ICE:return 5e6;case WOOD:return 30e6;case GLASS:return 800e6;case FE:return strength(i);case CU:return 220e6;case CD:return 70e6;case FP:return 50e6;}return CSTRT[type[i]]||1e12;}
export function brittle(i){const t=type[i];return t===STONE||t===ICE||t===GLASS||t===FP||(t===FE&&q[i]>2.1)||BRIT[t]===1;}
export let lastBreakToast=0,heavyHold=0;
export function failCell(j,ratio,sig,str){
  let broke=false;
  if(brittle(j))broke=true; else{dmg[j]+=.02+(ratio-1)*.15; if(dmg[j]>=1)broke=true;}
  if(!broke)return;
  const nm=matName(j),old=type[j];bodyMark[j]=0;
  type[j]=DEBRIS;aux[j]=old;dmg[j]=0;vy[j]=0;
  const now=performance.now();
  if(now-lastBreakToast>2500){lastBreakToast=now;hooks.toast(`Rupture : ${nm}, ${fr(sig/1e6)} MPa pour une résistance de ${fr(str/1e6)} MPa`);}
}
export function structure(){
  // 0. objets rigides : cellules solides connexes appartenant au même objet
  comp.fill(-1);let nc=0,cb=0;
  for(let i0=0;i0<N;i0++){
    if(ST[type[i0]]!==1||comp[i0]>=0)continue;
    const id=nc++,o=obj[i0];cStart[id]=cb;comp[i0]=id;cellsBuf[cb++]=i0;
    for(let a=cStart[id];a<cb;a++){const i=cellsBuf[a],x=i%W;
      for(let k=0;k<4;k++){const nx=x+NX[k];if(nx<0||nx>=W)continue;const j=i+NX[k]+NY[k]*W;if(j<0||j>=N||comp[j]>=0)continue;
        if(ST[type[j]]===1&&obj[j]===o){comp[j]=id;cellsBuf[cb++]=j;}}}
    cLen[id]=cb-cStart[id];
  }
  // A. appuis verticaux : sol, poudre, ou objet lui-même appuyé (simple contact par-dessous)
  for(let y=H-1;y>=0;y--)for(let x=0;x<W;x++){
    const i=y*W+x;let g=0;
    if(ST[type[i]]===1){if(y===H-1)g=1;else{const b=i+W;if(grounded[b]||ST[type[b]]===2)g=1;}}
    grounded[i]=g;
  }
  // B. chemin des charges : dans un même objet dans toutes les directions, entre objets seulement par appui vertical
  let qh=0,qt=0;
  for(let i=0;i<N;i++){Wt[i]=0;Mm[i]=0;R[i]=0; if(grounded[i]){hh[i]=0;queue[qt++]=i;} else hh[i]=-1;}
  while(qh<qt){
    const i=queue[qh++],x=i%W,h=hh[i]+1,c=comp[i];
    if(x>0){const j=i-1; if(hh[j]<0&&comp[j]===c){hh[j]=h;queue[qt++]=j;}}
    if(x<W-1){const j=i+1; if(hh[j]<0&&comp[j]===c){hh[j]=h;queue[qt++]=j;}}
    if(i>=W){const j=i-W; if(hh[j]<0&&ST[type[j]]===1){hh[j]=h;queue[qt++]=j;}}
    if(i<N-W){const j=i+W; if(hh[j]<0&&comp[j]===c){hh[j]=h;queue[qt++]=j;}}
  }
  for(let k=0;k<qt;k++){
    const i=queue[k];Wt[i]+=weightOf(i);
    if(i>=W&&ST[type[i-W]]!==1){let j=i-W,load=0; while(j>=0){const s=ST[type[j]]; if(s===2||s===3){load+=weightOf(j);j-=W;} else break;} Wt[i]+=load;}
  }
  for(let k=qt-1;k>=0;k--){
    const i=queue[k],h=hh[i]; if(h===0)continue;
    const x=i%W,c=comp[i];let n=0;
    if(x>0&&hh[i-1]===h-1&&comp[i-1]===c)nbs[n++]=i-1;
    if(x<W-1&&hh[i+1]===h-1&&comp[i+1]===c)nbs[n++]=i+1;
    if(i>=W&&hh[i-W]===h-1&&comp[i-W]===c)nbs[n++]=i-W;
    if(i<N-W&&hh[i+W]===h-1)nbs[n++]=i+W;
    if(!n)continue;
    const f=1/n,w=Wt[i],m=Mm[i];
    for(let s=0;s<n;s++){const j=nbs[s];Wt[j]+=f*w;Mm[j]+=(j===i-1||j===i+1)?f*(m+w*A):f*m;}
  }
  for(let x=0;x<W;x++){let y=0;
    while(y<H){
      const i0=y*W+x;
      if(hh[i0]>0){
        const y0=y,c=comp[i0];let Ms=0; while(y<H&&hh[y*W+x]>0&&comp[y*W+x]===c){Ms+=Mm[y*W+x];y++;}
        const th=(y-y0)*A,sig=6*Ms/(A*th*th);
        let worst=-1,wr=0,ws=0;
        for(let yy=y0;yy<y;yy++){const j=yy*W+x,s=strength(j),r=sig/s;R[j]=r; if(r>wr){wr=r;worst=j;ws=s;}}
        if(wr>1)failCell(worst,wr,sig,ws);
      } else y++;
    }}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=y*W+x; if(!grounded[i])continue;
    const w=Wt[i],sc=w/(A*A),cs=compStr(i),r=sc/cs;
    if(r>R[i])R[i]=r;
    if(r>1){failCell(i,r,sc,cs);continue;}
    if(y<H-1&&grounded[i+W]){let share=w;
      if(x>0&&grounded[i+W-1]){Wt[i+W-1]+=w*.25;share-=w*.25;}
      if(x<W-1&&grounded[i+W+1]){Wt[i+W+1]+=w*.25;share-=w*.25;}
      Wt[i+W]+=share;}
  }
  // G. défi « poutre » : un lest d'une tonne posé sur une poutre portée
  let heavy=false;
  for(let id=0;id<nc&&!heavy;id++){
    const s0=cStart[id],n=cLen[id];let mass=0,isL=true;
    for(let k=0;k<n;k++){const i=cellsBuf[s0+k]; if(type[i]!==LEST){isL=false;break;} mass+=q[i];}
    if(!isL||mass<999)continue;
    for(let k=0;k<n;k++){const i=cellsBuf[s0+k]; if(i<N-W){const b=i+W; if(ST[type[b]]===1&&comp[b]!==id&&hh[b]>0){heavy=true;break;}}}
  }
  heavyHold=heavy?heavyHold+1:0; if(heavyHold>90)found('beam');
}
