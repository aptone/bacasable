// Réactions chimiques par contact entre voisins.
import { H, W, aux, findAir, findN, heatTo, hotN, lat, q, setT, swap, temp, type } from '../grid.js';
import { blast } from './blast.js';
import { AL, BIC, BURN, CARB, CL2, CO2, COR, CU, DEBRIS, E, FE, FEL, FIRE, FOAM, FP, GLASS, GLASSL, GLYC, H2, H2O2, ICE, KI, LAVA, LI, MG, NA, NACL, NAOH, NX, NY, O2, OIL, ORE, OXI, POT, SAND, SMOKE, SO2, SOAP, SODA, ST, STEAM, STONE, SUL, TINT_OF, URA, VIN, WATER, WOOD, feTm } from '../materials.js';
import { flags, found, tintSeen } from '../reactions.js';
import { findOx, pushUp, trans, useOx } from './heat.js';
import { neutron, spark } from './particles.js';
import { genchem, sulfide, catalN } from './genchem.js';
import { ELPH, saltOf } from '../chem/registry.js';
import { ZOF } from '../materials.js';
import { GEN } from '../materials.js';
export function steelCheck(i){const c=q[i]; if(c>2.1)found('fonte'); else if(c>=0.02&&flags.ld)found('acier');}
export function ferrous(i,x,y,t){
  const Tm=feTm(q[i]);
  if(t===FE){if(trans(i,0,0,-1,Tm,250,FEL))return;} else{if(trans(i,Tm,250,FE,0,0,-1)){steelCheck(i);return;}}
  const T=temp[i];
  if(T>900&&q[i]<4.5){const j=findN(x,y,CARB); if(j>=0){const dm=t===FEL?.04:.004;q[i]+=dm*16;q[j]-=dm; if(q[j]<=0)setT(j,E,temp[j],0,0); found('carb'); if(q[i]>2.1)found('fonte');}}
  if(T>800){const j=findN(x,y,O2); if(j>=0){
    if(q[i]>.02){q[i]=Math.max(0,q[i]-1);setT(j,CO2,temp[j],0,0);temp[i]+=60;found('ld');}
    else if(Math.random()<.3){setT(i,ORE,T+150,0,0);setT(j,E,temp[j],0,0);found('ox');return;}
  }}
  if(T>600&&Math.random()<.05){const j=findN(x,y,STEAM); if(j>=0){setT(i,ORE,T,0,0);setT(j,H2,temp[j],0,0);found('steam');return;}}
  if(t===FE&&T<100&&Math.random()<1e-4){if(findN(x,y,WATER)>=0&&findAir(x,y,.1)>=0){setT(i,ORE,T,0,0);found('rust');return;}}
  if(t===FEL&&q[i]>0){const j=findAir(x,y,.1); if(j>=0){q[i]=Math.max(0,q[i]-.005);q[j]-=.005;}}
}
export function carbon(i,x,y){
  const T=temp[i]; if(T<=700)return;
  let j=findN(x,y,O2);
  if(j>=0){setT(j,CO2,Math.max(temp[j],T),0,0);q[i]-=.25; if(T<2600)temp[i]=Math.min(T+120,2600); found('co2');}
  else{
    j=findAir(x,y,.05); if(j<0)return;
    q[j]-=.05; if(q[j]<.02)setT(j,CO2,temp[j],0,0);
    q[i]-=.03; if(T<1600)temp[i]=Math.min(T+25,1600); found('co2');
    if(Math.random()<.2&&y>0&&type[i-W]===E)setT(i-W,FIRE,Math.max(temp[i-W],1000),0,0);
  }
  if(q[i]<=0)setT(i,E,temp[i],.05,0);
}
export function wood(i,x,y){
  const T=temp[i]; if(T<=300)return;
  const j=findAir(x,y,.1);
  if(j>=0){
    if(T<1000)temp[i]=Math.min(T+5,1000); q[j]-=.01; found('burn');
    if(Math.random()<.15){const k=findN(x,y,E); if(k>=0)setT(k,FIRE,Math.max(temp[k],900),0,0);}
    if(Math.random()<.004){if(Math.random()<.3)setT(i,CARB,T,1,0); else setT(i,FIRE,Math.max(T,900),0,0);}
  } else if(T>400&&Math.random()<.01){setT(i,CARB,T,1,0);found('char');}
}
export function debris(i,x,y){
  const s=aux[i],T=temp[i];
  if(s===FE){if(T>feTm(q[i])){type[i]=FEL;aux[i]=0;lat[i]=0;}}
  else if(s===STONE){if(T>1150){type[i]=LAVA;aux[i]=0;}}
  else if(s===ICE){if(T>0){type[i]=WATER;aux[i]=0;}}
  else if(s===GLASS){if(T>1650){type[i]=GLASSL;aux[i]=0;}}
  else if(s===WOOD&&T>300){const j=findAir(x,y,.1); if(j>=0&&Math.random()<.05){setT(i,FIRE,Math.max(T,900),0,0);q[j]-=.02;}}
}
export const ALK={[LI]:{p:.03,h:20,ign:0,tint:1,sp:0},[NA]:{p:.08,h:80,ign:.04,tint:2,sp:.03},[POT]:{p:.2,h:220,ign:.65,tint:3,sp:.25}};
// rubidium, césium, francium : encore plus violents (toutes leurs phases)
for(const [z,a] of [[37,{p:.35,h:300,ign:.9,tint:8,sp:.35,bl:.6}],[55,{p:.5,h:400,ign:1,tint:9,sp:.5,bl:1.2}],[87,{p:.5,h:400,ign:1,tint:8,sp:.5,bl:1.2}]]){for(const t of [ELPH[z].s,ELPH[z].l])if(t)ALK[t]=a;}
export function alkali(i,x,y,t){
  const a=ALK[t];
  let j=findN(x,y,CL2);
  if(j>=0&&Math.random()<.15){setT(i,t===NA?NACL:saltOf(ZOF[t],'Cl'),temp[i]+400,0,0);setT(j,FIRE,1400,0,2);spark(x,y,2);blast(x,y,.5);found('nacl');return;}
  j=findN(x,y,WATER); if(j<0)j=findN(x,y,VIN); if(j<0)j=findN(x,y,H2O2);
  if(j<0||Math.random()>a.p)return;
  q[i]-=.025;temp[i]=Math.min(temp[i]+a.h,1100);
  const e=findN(x,y,E);
  if(e>=0){if(Math.random()<a.ign||temp[i]>560){setT(e,FIRE,1150,0,a.tint);blast(x,y,a.bl??a.h*.004);} else setT(e,H2,Math.max(temp[i],60),0,0);}
  else if(Math.random()<.3)setT(j,H2,Math.max(temp[i],60),0,0);
  if(a.sp&&Math.random()<a.sp)spark(x,y-1,3);
  const d=Math.random()<.5?1:-1,nx=x+d;
  if(nx>=0&&nx<W){const k=i+d,s=ST[type[k]]; if(s===0||s===4)swap(i,k);}
  found('alk');
  if(q[i]<=0)setT(i,E,temp[i],.21,0);
}
export function react(){
  let uCount=0,uPick=-1;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=y*W+x,t=type[i]; if(t===E)continue;
    const T=temp[i];
    switch(t){
      case WATER: trans(i,0,80,ICE,100,540,STEAM); break;
      case ICE: trans(i,0,0,-1,0,80,WATER); break;
      case STEAM: trans(i,100,540,WATER,0,0,-1); break;
      case STONE: trans(i,0,0,-1,1150,300,LAVA); break;
      case LAVA: trans(i,1150,300,STONE,0,0,-1); break;
      case SAND: if(trans(i,0,0,-1,1713,150,GLASSL))found('glass'); break;
      case GLASSL: trans(i,1400,0,GLASS,0,0,-1); break;
      case GLASS: trans(i,0,0,-1,1650,0,GLASSL); break;
      case FE: case FEL: ferrous(i,x,y,t); break;
      case ORE:
        if(T>1400||hotN(x,y,1800)){const j=findN(x,y,AL); if(j>=0){setT(j,OXI,2700,0,1);setT(i,FEL,2700,0,0); if(Math.random()<.5)spark(x,y,3); heatTo(x,y,1650); found('thermite');break;}}
        if(T>1000){const j=findN(x,y,CARB); if(j>=0){setT(i,T>=1538?FEL:FE,T-80,0,0);q[j]-=.3; if(q[j]<=0)setT(j,CO2,temp[j],0,0); found('red');}}
        break;
      case CARB: carbon(i,x,y); break;
      case H2:
        if(T>560){
          let j=findN(x,y,O2);
          if(j>=0){setT(i,STEAM,2200,0,0);blast(x,y,3);q[j]-=1;temp[j]=Math.max(temp[j],1800); if(q[j]<=0)setT(j,E,temp[j],0,0); found('h2o'); if(Math.random()<.3&&y>0&&type[i-W]===E)setT(i-W,FIRE,1600,0,0);}
          else{j=findAir(x,y,.1); if(j>=0){setT(i,FIRE,1500,0,0);blast(x,y,2);q[j]-=.1;found('h2o');}}
        } break;
      case WOOD: wood(i,x,y); break;
      case NAOH:{const j=findN(x,y,WATER); if(j>=0){setT(i,SODA,T+35,0,0);setT(j,SODA,temp[j]+35,0,0);found('naoh');}} break;
      case SODA: if(Math.random()<.02){const j=findN(x,y,WATER); if(j>=0)setT(j,SODA,temp[j],0,0);} trans(i,0,0,-1,105,540,STEAM); break;
      case OIL: if(T>60&&Math.random()<.06){const j=findN(x,y,SODA); if(j>=0){setT(i,SOAP,T+2,0,0);setT(j,GLYC,temp[j],0,0);found('savon');break;}}
        if(T>260){const j=findAir(x,y,.1); if(j>=0&&Math.random()<.08){setT(i,FIRE,Math.max(T,950),0,0);q[j]-=.05;found('burn');}} break;
      case FIRE:{
        const a=aux[i];
        if(a===0||a===7){for(let k=0;k<4;k++){const nx=x+NX[k],ny=y+NY[k]; if(nx<0||ny<0||nx>=W||ny>=H)continue; const tt=type[ny*W+nx],tn=TINT_OF[tt]; if(tn&&(tt!==CU||temp[ny*W+nx]>400)){aux[i]=tn;tintSeen[tn]=1;found('flame');break;}}}
        let T2=T-(a===7?9+Math.random()*6:a===6?14+Math.random()*8:3+Math.random()*7);
        if(findN(x,y,CO2)>=0)T2-=40; temp[i]=T2;
        if(T2<320){const r=Math.random(); if(r<.35)setT(i,SMOKE,T2,0,0); else if(r<.45)setT(i,CO2,T2,0,0); else setT(i,E,T2,.12,0);}
      } break;
      case SMOKE: if(Math.random()<.006)setT(i,E,T,.18,0); break;
      case DEBRIS: debris(i,x,y); break;
      case NA: case POT: case LI: alkali(i,x,y,t); break;
      case MG:
        if(T>650&&Math.random()<.35){const j=findOx(x,y); if(j>=0){useOx(j,.05);q[i]-=.12;temp[i]=Math.max(T,2600);
          const e=findN(x,y,E); if(e>=0)setT(e,FIRE,2600,0,6); if(Math.random()<.2)spark(x,y,1); blast(x,y,.15); heatTo(x,y,1700); found('mg');
          if(q[i]<=0)setT(i,OXI,2600,0,0);}
          else{const k=findN(x,y,CO2); if(k>=0){setT(k,CARB,2000,1,0);q[i]-=.12;temp[i]=Math.max(T,2400);const e=findN(x,y,E); if(e>=0)setT(e,FIRE,2400,0,6); found('mgco2'); if(q[i]<=0)setT(i,OXI,2400,0,0);}}}
        break;
      case AL:
        if(T>1400||hotN(x,y,1800)){const j=findN(x,y,ORE); if(j>=0){setT(i,OXI,2700,0,1);setT(j,FEL,2700,0,0); if(Math.random()<.5)spark(x,y,3); heatTo(x,y,1650);
          const e=findN(x,y,E); if(e>=0)setT(e,FIRE,2400,0,0); blast(x,y,.3); found('thermite');}}
        break;
      case SUL:
        if(sulfide(i,x,y))break;
        if(T>250&&Math.random()<.05){const j=findAir(x,y,.1); if(j>=0){q[j]-=.1;setT(i,SO2,T+150,0,0);setT(j,FIRE,900,0,5);found('sulf');}}
        break;
      case H2O2:{
        let p=findN(x,y,KI)>=0||catalN(x,y)?.5:(findN(x,y,FOAM)>=0?.25:0); if(T>70)p+=.02;
        if(Math.random()<p+2e-5){const c=aux[i];setT(i,FOAM,T+6,0,c);
          for(let s=0;s<2;s++){if(!pushUp(i,FOAM,T+6,c)){const e=findN(x,y,E); if(e>=0)setT(e,FOAM,T+6,0,c);}}
          found('ele');}
      } break;
      case BIC:{
        const j=findN(x,y,VIN);
        if(j>=0&&Math.random()<.3){q[i]-=.2;temp[i]-=2;setT(j,WATER,temp[j]-2,0,0);
          if(!pushUp(j,FOAM,T,5)){const e=findN(x,y,E); if(e>=0)setT(e,FOAM,T,0,5);}
          const e=findN(x,y,E); if(e>=0&&Math.random()<.5)setT(e,CO2,T,0,0);
          if(q[i]<=0)setT(i,WATER,T,0,0); found('volcan');}
      } break;
      case FOAM: if(Math.random()<(aux[i]===5?.008:.0006))setT(i,E,T,.21,0); break;
      case URA: uCount++; if(Math.random()*uCount<1)uPick=i; trans(i,0,0,-1,1132,100,COR); break;
      case COR: uCount++; if(Math.random()*uCount<1)uPick=i; trans(i,1132,100,URA,0,0,-1); break;
      case FP: if(T<1500)temp[i]+=.3; break;
      case BURN: if(aux[i]===1&&y>0){const j=i-W;
          if(type[j]===E||type[j]===FIRE){if(Math.random()<.85)setT(j,FIRE,1500,0,7);}
          else{temp[j]=Math.min(temp[j]+40,1300); for(const k of [j-1,j+1,j-W]){if(k>=0&&(type[k]===E||type[k]===FIRE)&&Math.random()<.5)setT(k,FIRE,1500,0,7);}}
        } break;
      default: if(ALK[t])alkali(i,x,y,t); if(GEN[t]&&type[i]===t)genchem(i,x,y,t);
    }
  }
  if(uPick>=0&&Math.random()<uCount*4e-5)neutron(uPick%W,(uPick/W)|0);
}
