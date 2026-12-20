// Mouvement des poudres, liquides et gaz.
import { H, W, fluid, gasRho, swap, temp, type, vy, vx } from '../grid.js';
import { DENS, DIFF, DISP, E, FIRE, FOAM, FRIC, G, GLASSL, NX, NY, SMOKE, ST, VISC, VMAX } from '../materials.js';
// Chaque cellule de poudre ou de liquide porte une vitesse verticale (vy) et horizontale (vx), en cellules par pas.
// - Chute : gravité G, vitesse limite fixée par la traînée de l'air (la mousse et les poudres légères tombent lentement).
// - Vitesse vers le haut : une cellule projetée (éclaboussure, souffle d'explosion) monte puis retombe en cloche.
// - Impact : à l'atterrissage, la vitesse de chute devient un élan horizontal ; un liquide rapide rebondit en gouttelettes.
// - Élan horizontal : les grains roulent au bas d'une pente, un liquide garde la direction de son écoulement, rebondit
//   sur les parois (vagues) et transmet son élan au liquide voisin. Il s'amortit par frottement ou par viscosité.
// - Talus : une poudre collante (FRIC ≥ 0,5) ne glisse que si la pente dépasse 2 pour 1 (environ 63°), les autres à 45°.
const open = s => s === 0 || s === 4;
let mc = 0, mx = 0, mh = 0;
// déplacement horizontal de |h| cases (partie fractionnaire tirée au hasard) ; met à jour mc, mx, mh
function slide(ci, cx, h, s) {
  mc = ci; mx = cx; mh = h;
  const ah = Math.abs(h); let m = ah | 0; if (Math.random() < ah - m) m++;
  if (m > 6) m = 6;
  const dir = h > 0 ? 1 : -1;
  let moved = false;
  for (let k = 0; k < m; k++) {
    const nx = mx + dir; if (nx < 0 || nx >= W) { mh = s === 3 ? -mh * .3 : 0; break; }
    const j = mc + dir, sj = ST[type[j]];
    if (open(sj)) { swap(mc, j); mc = j; mx = nx; moved = true; }
    else if (sj === 3 && s === 3) { const a = (vx[j] + mh) * .5; vx[j] = a; mh = a; break; }   // l'élan passe au liquide voisin
    else { mh = s === 3 ? -mh * .3 : 0; break; }                                                  // paroi : rebond (liquide) ou arrêt
  }
  return moved;
}
export function fall(i,x,y,t,s){
  if((t===GLASSL||t===FOAM)&&Math.random()>VISC[t]){vy[i]=0;vx[i]=0;return;}
  const vt=VMAX*DENS[t]/(DENS[t]+150);
  let v=vy[i]+G,h=vx[i]; if(v>vt)v=vt;
  let ci=i,cx=x,cy=y,moved=false,landed=false;
  if(v<0){
    const n=Math.max(1,Math.round(-v));
    for(let k=0;k<n;k++){ if(cy===0){v=0;break;} const j=ci-W; if(open(ST[type[j]])){swap(ci,j);ci=j;cy--;moved=true;} else {v=0;break;} }
  } else {
    const n=v<1?1:v|0;
    for(let k=0;k<n;k++){
      if(cy>=H-1){landed=true;break;}
      const j=ci+W,tj=type[j],sj=ST[tj];
      if(sj===0||sj===4){swap(ci,j);ci=j;cy++;moved=true;}
      else if(s===3&&sj===2&&DENS[t]>DENS[tj]){if(Math.random()<.15){swap(ci,j);ci=j;cy++;moved=true;} v=G;break;}
      else if(sj===3&&DENS[t]>DENS[tj]){if(Math.random()<(s===2?0.5:0.3)){swap(ci,j);ci=j;cy++;moved=true;} v=G;break;}
      else{landed=true;break;}
    }
  }
  if(landed){
    if(v>1.5){
      const k=s===3?.55:.35*(1-FRIC[t]);
      h+=(h>0?1:h<0?-1:Math.random()<.5?1:-1)*v*k;
      v=(s===3&&v>3&&Math.random()<.25)?-v*.35:0;
    } else v=0;
  }
  if(moved){
    if(h!==0&&slide(ci,cx,h,s)){ci=mc;h=mh;} else if(h!==0)h=mh;
    vy[ci]=v; vx[ci]=landed?h*(s===3?.9:.5):h*.98; return;
  }
  if(v<0){vy[i]=v;vx[i]=h;return;}
  vy[i]=0;
  const d=(h>.15||h<-.15)?(h>0?1:-1):(Math.random()<0.5?1:-1);
  const fr=FRIC[t];
  if(y<H-1){
    for(let r=0;r<2;r++){
      const dd=r?-d:d,nx=x+dd; if(nx<0||nx>=W)continue;
      const j=i+W+dd,tj=type[j];
      if(fluid(tj)&&DENS[t]>DENS[tj]&&fluid(type[i+dd])){
        if(s===2&&fr>=.5&&y<H-2&&!fluid(type[j+W]))continue;          // poudre collante : talus plus raide
        const p=ST[tj]===3?0.3:(s===2?0.8:1);
        if(Math.random()<p){swap(i,j);vx[j]=h*.8+dd*(s===3?.5:.6*(1-fr));return;}
      }
    }
  }
  if(h>=.5||h<=-.5){
    if(slide(i,x,h,s)){vx[mc]=mh*(s===3?.6+.32*VISC[t]:.5*(1-fr));return;}
    h=mh;
  }
  if(s===3){
    vx[i]=h*(.6+.32*VISC[t]);
    if(Math.random()>VISC[t])return;
    const disp=DISP[t],row=y*W;
    for(let r=0;r<2;r++){
      const dd=r?-d:d;let last=-1;
      for(let k=1;k<=disp;k++){const nx=x+dd*k; if(nx<0||nx>=W)break; const sj=ST[type[row+nx]]; if(sj===0||sj===4)last=nx; else break;}
      if(last>=0){swap(i,row+last);vx[row+last]=dd*.4;return;}
    }
  } else vx[i]=h*.5*(1-fr);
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
