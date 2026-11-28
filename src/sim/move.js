// Mouvement des poudres, liquides et gaz.
import { H, W, fluid, gasRho, swap, temp, type, vy } from '../grid.js';
import { DENS, DIFF, DISP, E, FIRE, FOAM, G, GLASSL, NX, NY, SMOKE, ST, VISC, VMAX } from '../materials.js';
export function fall(i,x,y,t,s){
  if((t===GLASSL||t===FOAM)&&Math.random()>VISC[t]){vy[i]=0;return;}
  let v=vy[i]+G; if(v>VMAX)v=VMAX;
  let ci=i,cy=y,moved=false;
  const n=v<1?1:v|0;
  for(let k=0;k<n&&cy<H-1;k++){
    const j=ci+W,tj=type[j],sj=ST[tj];
    if(sj===0||sj===4){swap(ci,j);ci=j;cy++;moved=true;}
    else if(s===3&&sj===2&&DENS[t]>DENS[tj]){if(Math.random()<.15){swap(ci,j);ci=j;cy++;moved=true;} v=G;break;}
    else if(sj===3&&DENS[t]>DENS[tj]){if(Math.random()<(s===2?0.5:0.3)){swap(ci,j);ci=j;cy++;moved=true;} v=G;break;}
    else break;
  }
  if(moved){vy[ci]=v;return;}
  vy[i]=0;
  const d=Math.random()<0.5?1:-1;
  if(y<H-1){
    for(let r=0;r<2;r++){
      const dd=r?-d:d,nx=x+dd; if(nx<0||nx>=W)continue;
      const j=i+W+dd,tj=type[j];
      if(fluid(tj)&&DENS[t]>DENS[tj]&&fluid(type[i+dd])){
        const p=ST[tj]===3?0.3:(s===2?0.8:1);
        if(Math.random()<p){swap(i,j);return;}
      }
    }
  }
  if(s===3){
    if(Math.random()>VISC[t])return;
    const disp=DISP[t],row=y*W;
    for(let r=0;r<2;r++){
      const dd=r?-d:d;let last=-1;
      for(let k=1;k<=disp;k++){const nx=x+dd*k; if(nx<0||nx>=W)break; const sj=ST[type[row+nx]]; if(sj===0||sj===4)last=nx; else break;}
      if(last>=0){swap(i,row+last);return;}
    }
  }
}
export const mixF=(a,b)=>(a!==b&&a!==E&&b!==E&&a!==FIRE&&b!==FIRE&&a!==SMOKE&&b!==SMOKE)?.03:1;
export function gasMove(i,x,y,t){
  const r=gasRho(t,temp[i]);
  if(y>0){const j=i-W,tj=type[j],sj=ST[tj]; if(sj===0||sj===4){const rj=gasRho(tj,temp[j]); if(r<rj&&Math.random()<Math.min(1,(rj-r)/rj*3)*mixF(t,tj)){swap(i,j);return;}}}
  if(y<H-1){const j=i+W,tj=type[j],sj=ST[tj]; if(sj===0||sj===4){const rj=gasRho(tj,temp[j]); if(r>rj&&Math.random()<Math.min(1,(r-rj)/r*3)*mixF(t,tj)){swap(i,j);return;}}}
  if(DIFF[t]>0&&Math.random()<DIFF[t]){
    const k=Math.random()*4|0,nx=x+NX[k],ny=y+NY[k];
    if(nx>=0&&ny>=0&&nx<W&&ny<H){const j=ny*W+nx,tj=type[j],sj=ST[tj]; if((sj===0||sj===4)&&tj!==t)swap(i,j);}
  }
}
