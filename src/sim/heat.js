// Conduction thermique, changements de phase avec chaleur latente, et utilitaires de réaction.
import { H, W, adoptObj, findAir, findN, lat, obj, q, setT, swap, temp, type, vy } from '../grid.js';
import { AMB, CAP, E, FE, FEL, FOAM, KC, O2, ST } from '../materials.js';
export function pair(i,j){
  const a=type[i],b=type[j],k=KC[a]<KC[b]?KC[a]:KC[b],d=(temp[j]-temp[i])*k;
  temp[i]+=d/CAP[a];temp[j]-=d/CAP[b];
  if(a===E){if(b===E){const dq=(q[j]-q[i])*.1;q[i]+=dq;q[j]-=dq;}}
  else if((a===FE||a===FEL)&&(b===FE||b===FEL)){const r=(a===FEL&&b===FEL)?.15:(a===FEL||b===FEL)?.01:.002,dq=(q[j]-q[i])*r;q[i]+=dq;q[j]-=dq;}
}
export function conduct(){
  for(let y=0;y<H;y++){const row=y*W;
    for(let x=0;x<W;x++){const i=row+x;
      if(x<W-1)pair(i,i+1); if(y<H-1)pair(i,i+W);
      if(type[i]===E){temp[i]+=(AMB-temp[i])*0.01; if(y===0){q[i]+=(.21-q[i])*.2;temp[i]+=(AMB-temp[i])*.1;}}
      else if(y===0&&ST[type[i]]===4&&Math.random()<.05)setT(i,E,AMB,.21,0);
    }}
}
export function trans(i,tl,Ll,lowT,th,Lh,highT){
  let T=temp[i],L=lat[i];
  if(highT>=0&&T>th){L+=T-th;T=th; if(L>=Lh){temp[i]=T;lat[i]=0;if(ST[highT]===1)obj[i]=adoptObj(i,highT);type[i]=highT;vy[i]=0;return true;}}
  else if(lowT>=0&&T<tl){L-=tl-T;T=tl; if(L<=-Ll){temp[i]=T;lat[i]=0;if(ST[lowT]===1)obj[i]=adoptObj(i,lowT);type[i]=lowT;vy[i]=0;return true;}}
  else if(L>0&&highT>=0){const d=Math.min(L,th-T);L-=d;T+=d;}
  else if(L<0&&lowT>=0){const d=Math.min(-L,T-tl);L+=d;T-=d;}
  temp[i]=T;lat[i]=L;return false;
}
export function findOx(x,y){const j=findN(x,y,O2); if(j>=0)return j; return findAir(x,y,.1);}
export function useOx(j,amt){if(type[j]===O2)setT(j,E,temp[j],0,0); else q[j]-=amt;}
// insère une cellule au-dessus de i en poussant la colonne (mousse qui gonfle)
export function pushUp(i,t,T,a){
  let j=i-W,n=0;
  while(j>=0&&n<60){const tj=type[j]; if(tj===E||ST[tj]===4)break; if(tj!==FOAM&&ST[tj]!==3&&ST[tj]!==2)return false; j-=W;n++;}
  if(j<0||n>=60)return false;
  for(let k=j;k<i-W;k+=W)swap(k,k+W);
  setT(i-W,t,T,0,a);return true;
}
