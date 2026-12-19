// Pinceau : dépôt de matière, outils, tampons de matériel, lecture sous le curseur.
import { cv } from './dom.js';
import { H, N, W, aux, nextObj, obj, q, setT, swap, temp, type } from './grid.js';
import { AMB, BENCH, BURN, COR, DEBRIS, DENS, E, FE, FEL, FORM, LEST, NX, NY, OXI, ST, URA, fr } from './materials.js';
import { matName } from './names.js';
import { beaker, burner, freeCell, rect, tripod } from './scenes.js';
import { fisRate, nNeut, neutron, spark } from './sim/particles.js';
import { pokeAt, setPending } from './sim/rigid.js';
import { R } from './sim/structure.js';
import { PLACE_T, brush, toast, tool } from './ui.js';
let foamColor=1;
export function paint(cx,cy){
  const r=brush,r2=r*r+r*.5;
  if(tool.k==='spark'&&Math.random()<.5)spark(cx,cy,1);
  for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
    if(dx*dx+dy*dy>r2)continue;
    const x=cx+dx,y=cy+dy; if(x<0||y<0||x>=W||y>=H)continue;
    const i=y*W+x;
    if(tool.k==='spark'){if(dx*dx+dy*dy<=2)temp[i]=Math.max(temp[i],1200);}
    else if(tool.k==='heat')temp[i]=Math.min(temp[i]+60,3000);
    else if(tool.k==='cool')temp[i]=Math.max(temp[i]-60,-200);
    else if(tool.k==='erase')setT(i,E,AMB,.21,0);
    else if(tool.k==='stir'){const dx2=((Math.random()*2-1)*r)|0,dy2=((Math.random()*2-1)*r)|0,x2=cx+dx2,y2=cy+dy2;
      if(x2>=0&&y2>=0&&x2<W&&y2<H){const j=y2*W+x2,s1=ST[type[i]],s2=ST[type[j]]; if((s1===2||s1===3)&&(s2===2||s2===3))swap(i,j);}}
    else if(tool.t!==undefined){
      const cur=type[i]; if(cur!==E&&!(ST[cur]===4&&ST[tool.t]!==4))continue;
      const s=ST[tool.t]; if(s!==1&&Math.random()>.55)continue;
      setT(i,tool.t,PLACE_T[tool.t]??AMB,tool.q??0,tool.foam?foamColor:(tool.a??0));
      if(s===1){obj[i]=strokeObj; // soudure avec la même matière déjà en place
        for(let k=0;k<4;k++){const nx=x+NX[k];if(nx<0||nx>=W)continue;const j=i+NX[k]+NY[k]*W;if(j<0||j>=N)continue;
          if(type[j]===tool.t&&obj[j]!==strokeObj){const old=obj[j];for(let m=0;m<N;m++)if(obj[m]===old&&ST[type[m]]===1)obj[m]=strokeObj;}}}
    }
  }
}
export function placeLest(cx,cy){
  for(let y=cy-2;y<=cy+1;y++)for(let x=cx-2;x<=cx+1;x++){if(x<0||y<0||x>=W||y>=H||!freeCell(y*W+x)){toast('Pas assez de place pour le lest.');return;}}
  rect(cx-2,cy-2,cx+1,cy+1,LEST,AMB,tool.q/16);
}
export function placeStamp(cx,cy){
  if(tool.s==='beaker')beaker(cx,cy,14,16);
  else if(tool.s==='bigbeaker')beaker(cx,cy,30,26);
  else if(tool.s==='burner')burner(cx,cy);
  else if(tool.s==='tripod')tripod(cx,cy);
}
export let down=false,px=-1,py=-1,lx=-1,ly=-1,strokeObj=0,hx=0,hy=0;
export function toggleValve(cx,cy){let hit=false,on=false;for(let y=Math.max(0,cy-12);y<=Math.min(H-1,cy+12);y++)for(let x=Math.max(0,cx-8);x<=Math.min(W-1,cx+8);x++){const i=y*W+x;if(type[i]===BURN&&aux[i]){aux[i]=aux[i]===1?2:1;on=aux[i]===1;hit=true;}}toast(hit?(on?'Bec Bunsen allumé':'Bec Bunsen éteint'):'Touchez un bec Bunsen pour l\'allumer ou l\'éteindre.',2000);}
export function gridPos(e){const r=cv.getBoundingClientRect();px=Math.floor((e.clientX-r.left)/r.width*W);py=Math.floor((e.clientY-r.top)/r.height*H);}
cv.addEventListener('pointerdown',e=>{
  gridPos(e);
  if(tool.t===LEST){placeLest(px,py);return;}
  if(tool.k==='stamp'){placeStamp(px,py);return;}
  if(tool.k==='valve'){toggleValve(px,py);return;}
  strokeObj=nextObj(); setPending(tool.t!==undefined&&ST[tool.t]===1?strokeObj:0);
  hx=px;hy=py;
  if(tool.foam)foamColor=foamColor%4+1;
  down=true;cv.setPointerCapture(e.pointerId);lx=px;ly=py;
});
cv.addEventListener('pointermove',gridPos);
export const up=()=>{down=false;setPending(0);};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('contextmenu',e=>e.preventDefault());
export function applyBrush(){
  if(!down)return;
  if(tool.k==='neutron'){for(let s=0;s<3;s++)neutron(px,py);return;}
  if(tool.k==='hand'){pokeAt(px+.5,py+.5,brush,(px-hx)*12,(py-hy)*12);hx=px;hy=py;return;}
  const dx=px-lx,dy=py-ly,n=Math.max(Math.abs(dx),Math.abs(dy),1);
  for(let s=1;s<=n;s++)paint(Math.round(lx+dx*s/n),Math.round(ly+dy*s/n));
  lx=px;ly=py;
}

// lecture
export const readEl=document.getElementById('read'),nucEl=document.getElementById('nuc');
export function updateRead(){
  nucEl.hidden=nNeut===0&&fisRate===0;
  if(!nucEl.hidden)nucEl.textContent=`Neutrons ${nNeut} · fissions ${fisRate}/s`;
  if(px<0||py<0||px>=W||py>=H)return;
  const i=py*W+px,t=type[i];
  let f=FORM[t]; if(t===FE||t===FEL)f=q[i]<.02?'Fe':'Fe–C'; if(t===OXI)f=aux[i]===1?'Al₂O₃':'MgO';
  let s=matName(i)+(f?` <span>${f}</span>`:'')+` <span>·</span> ${Math.round(temp[i])} °C`;
  if(t===E)s+=` <span>· O₂ ${Math.round(q[i]*100)} %</span>`;
  if(t===FE||t===FEL||(t===DEBRIS&&aux[i]===FE))s+=` <span>· C ${fr(q[i],2)} %</span>`;
  if(t===URA||t===COR)s+=` <span>· combustible ${Math.round(q[i]/30*100)} %</span>`;
  if(t===LEST)s+=` <span>· bloc ${Math.round(q[i]*16)} kg</span>`;
  if(ST[t]===1&&t!==BENCH&&t!==BURN)s+=` <span>· contrainte</span> ${Math.round(R[i]*100)} %`;
  else if(t!==LEST&&DENS[t]>=10&&ST[t]!==1)s+=` <span>· ρ ${fr(DENS[t]/1000,2)} g/cm³</span>`;
  readEl.innerHTML=s;
}
