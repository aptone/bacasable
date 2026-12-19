// Particules suivies une à une : neutrons (rapides et lents) et étincelles.
import { H, W, cher, flash, frame, q, setT, temp, type } from '../grid.js';
import { ABSN, CARB, CD, COR, E, FISS, FP, H2O2, ST, URA, VIN, WATER } from '../materials.js';
import { found } from '../reactions.js';
export const PM=3000,pxA=new Float32Array(PM),pyA=new Float32Array(PM),pvx=new Float32Array(PM),pvy=new Float32Array(PM),plife=new Float32Array(PM),pk=new Uint8Array(PM);
export let pn=0,nNeut=0,fissions=0,fisRate=0,fisWin=0;
export function clearParticles(){pn=0;}
export function addP(x,y,vx,vy0,life,k){if(pn>=PM)return;pxA[pn]=x;pyA[pn]=y;pvx[pn]=vx;pvy[pn]=vy0;plife[pn]=life;pk[pn]=k;pn++;}
export function spark(x,y,n){for(let s=0;s<n;s++)addP(x+.5,y+.5,(Math.random()-.5)*3,-.5-Math.random()*2.5,20+Math.random()*35,1);}
export function neutron(x,y){const a=Math.random()*6.283;addP(x+.5,y+.5,Math.cos(a)*2.5,Math.sin(a)*2.5,220,0);}
export function fission(i,cx,cy){
  q[i]-=1;temp[i]=Math.min(temp[i]+250,5000);flash[i]=Math.min(flash[i]+1.2,2);
  const n=2+(Math.random()<.45?1:0); for(let s=0;s<n;s++)neutron(cx,cy);
  fissions++;found('fission');
  if(q[i]<=0)setT(i,FP,temp[i],0,0);
}
export function killP(n){pn--;pxA[n]=pxA[pn];pyA[n]=pyA[pn];pvx[n]=pvx[pn];pvy[n]=pvy[pn];plife[n]=plife[pn];pk[n]=pk[pn];}
export function updateParticles(){
  nNeut=0;
  for(let n=0;n<pn;){
    let dead=false,x=pxA[n],y=pyA[n];
    const k=pk[n];
    if(k===1){ // étincelle balistique
      pvy[n]+=.12;x+=pvx[n];y+=pvy[n];
      const cx=x|0,cy=y|0;
      if(cx<0||cy<0||cx>=W||cy>=H)dead=true;
      else{const i=cy*W+cx,s=ST[type[i]]; if(s!==0&&s!==4){temp[i]=Math.min(temp[i]+60,3000); if(Math.random()<.6)dead=true; else{pvy[n]*=-.35;pvx[n]*=.6;x=pxA[n];y=pyA[n];}}}
      if(--plife[n]<=0)dead=true;
    } else { // neutron : 0 rapide, 2 lent
      nNeut++;
      const fast=k===0,sp=Math.abs(pvx[n])+Math.abs(pvy[n]),steps=Math.max(1,Math.ceil(sp));
      let last=-1;
      for(let s=0;s<steps;s++){
        x+=pvx[n]/steps;y+=pvy[n]/steps;
        const cx=x|0,cy=y|0;
        if(cx<0||cy<0||cx>=W||cy>=H){dead=true;break;}
        const i=cy*W+cx; if(i===last)continue; last=i;
        const t=type[i];
        if(t===URA||t===COR||FISS[t]){const dop=1/(1+Math.max(0,temp[i]-20)/700); if(Math.random()<(fast?.03:.26)*dop*(FISS[t]?1.4:1)){fission(i,cx,cy);dead=true;break;} if(Math.random()<.004){dead=true;break;}}
        else if(t===CD){if(Math.random()<(fast?.12:.6)){dead=true;break;}}
        else if(ABSN[t]){if(Math.random()<(fast?ABSN[t]*.2:ABSN[t])){dead=true;break;}}
        else if(t===WATER||t===H2O2||t===VIN){
          if(fast){cher[i]=Math.min(cher[i]+.18,.7); if(Math.random()<.12){pk[n]=2;const a=Math.random()*6.283;pvx[n]=Math.cos(a)*.8;pvy[n]=Math.sin(a)*.8;break;}}
          else if(Math.random()<.05){const a=Math.random()*6.283;pvx[n]=Math.cos(a)*.8;pvy[n]=Math.sin(a)*.8;break;}
          if(Math.random()<.004){dead=true;break;}
        }
        else if(t===CARB){if(fast&&Math.random()<.06){pk[n]=2;const a=Math.random()*6.283;pvx[n]=Math.cos(a)*.8;pvy[n]=Math.sin(a)*.8;break;}}
        else{const s2=ST[t]; if(s2!==0&&s2!==4){if(Math.random()<.02){dead=true;break;} if(Math.random()<.03){const a=Math.random()*6.283,v=fast?2.5:.8;pvx[n]=Math.cos(a)*v;pvy[n]=Math.sin(a)*v;break;}}}
      }
      plife[n]-=(type[(y|0)*W+(x|0)]===E)?4:1; if(plife[n]<=0)dead=true;
    }
    if(dead)killP(n); else{pxA[n]=x;pyA[n]=y;n++;}
  }
  if(nNeut>300)found('critical');
  // taux de fission par seconde simulée (30 pas)
  fisWin+=fissions;fissions=0; if(frame%30===0){fisRate=fisWin;fisWin=0;}
}
