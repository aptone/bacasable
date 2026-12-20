// Tables des matières : état, densité réelle, conductivité, capacité, couleurs, noms.
export const E=0,STONE=1,SAND=2,WATER=3,ICE=4,STEAM=5,OIL=6,LAVA=7,FIRE=8,WOOD=9,FE=10,SMOKE=11,H2=12,O2=13,CO2=14,CARB=15,ORE=16,FEL=17,GLASSL=18,GLASS=19,DEBRIS=20,LEST=21,NA=22,POT=23,LI=24,MG=25,AL=26,CU=27,SUL=28,URA=29,CD=30,HE=31,CL2=32,NACL=33,H2O2=34,KI=35,FOAM=36,BIC=37,VIN=38,OXI=39,SO2=40,BENCH=41,BURN=42,FP=43,COR=44;
export const NAOH=45,SODA=46,SOAP=47,GLYC=48;
// capacité des tables : les matières des éléments, composés et alliages sont ajoutées par addMat()
export const NT=1024;
export let NMAT=49;
const grow=(C,a)=>{const r=new C(NT);r.set(a);return r;};
// état : 0 air, 1 solide structurel, 2 poudre/granulés, 3 liquide, 4 gaz, 5 lest rigide
export const ST=grow(Uint8Array,[0,1,2,3,1,4,3,3,4,1,1,4,4,4,4,2,2,3,3,1,2,1, 2,2,2,2,2,1,2,1,1,4,4,2,3,2,2,2,3,2,4,1,1,1,3, 2,3,2,3]);
export const DENS=grow(Float32Array,[1.2,2700,1600,1000,917,0.75,850,2700,1.2,600,7870,1.2,0.084,1.33,1.84,1400,5200,7000,2400,2500,1600,11340,
 970,860,534,1740,2700,8960,2070,19100,8650,0.166,2.95,2165,1110,3120,60,2200,1010,3000,2.6,2400,7800,11000,17000,2130,1100,950,1260]);
export const KC=grow(Float32Array,[.02,.09,.04,.12,.18,.03,.05,.06,.10,.03,.20,.02,.08,.02,.02,.05,.06,.18,.05,.08,.04,.15,
 .12,.10,.08,.15,.15,.22,.02,.15,.12,.10,.02,.05,.12,.05,.01,.04,.12,.03,.02,.02,.10,.10,.12,.05,.12,.03,.10]);
export const CAP=grow(Float32Array,[1,2,2,4,2,1.2,2,3,1,2,1.5,1,1,1,1,1.5,2,1.5,2,2,2,1.5,
 1.2,1.2,1.2,1,1,1,1,.8,1,1,1,1.2,3.5,1,1,1.5,4,1.5,1,3,1.5,1,1,1.5,3.8,2,2.4]);
export const DISP=new Uint8Array(NT); DISP[WATER]=5;DISP[OIL]=3;DISP[LAVA]=1;DISP[FEL]=2;DISP[GLASSL]=1;DISP[H2O2]=4;DISP[VIN]=5;DISP[COR]=1;DISP[SODA]=5;DISP[GLYC]=2;
export const VISC=new Float32Array(NT).fill(1); VISC[OIL]=.85;VISC[LAVA]=.25;VISC[FEL]=.8;VISC[GLASSL]=.06;VISC[COR]=.3;VISC[FOAM]=.25;VISC[GLYC]=.35;
// frottement des poudres (0 : billes qui roulent, 1 : poudre collante) : il fixe l'angle du talus et l'élan des grains qui roulent
export const FRIC=new Float32Array(NT).fill(.3); FRIC[DEBRIS]=.6;FRIC[CARB]=.5;FRIC[BIC]=.6;FRIC[OXI]=.55;FRIC[ORE]=.45;FRIC[FOAM]=.8;FRIC[SUL]=.4;FRIC[SAND]=.3;FRIC[NACL]=.25;FRIC[KI]=.3;
export const DIFF=new Float32Array(NT); DIFF[H2]=.5;DIFF[O2]=.25;DIFF[CO2]=.2;DIFF[STEAM]=.25;DIFF[SMOKE]=.25;DIFF[FIRE]=.3;DIFF[HE]=.5;DIFF[CL2]=.2;DIFF[SO2]=.2;
export const NAME=['Air','Pierre','Sable','Eau','Glace','Vapeur','Huile','Lave','Flamme','Bois','Fer','Fumée','Dihydrogène','Dioxygène','Dioxyde de carbone','Carbone','Rouille','Métal en fusion','Verre fondu','Verre','Gravats','Lest',
 'Sodium','Potassium','Lithium','Magnésium','Aluminium','Cuivre','Soufre','Uranium','Cadmium','Hélium','Dichlore','Sel','Eau oxygénée','Iodure de potassium','Mousse','Bicarbonate de soude','Vinaigre','Oxyde','Dioxyde de soufre','Paillasse','Bec Bunsen','Produits de fission','Corium','Soude caustique','Soude en solution','Savon','Glycérine'];
export const FORM=['N₂ + O₂','basalte','SiO₂','H₂O','H₂O','H₂O','CₙH₂ₙ₊₂','basalte','','cellulose','Fe','','H₂','O₂','CO₂','C','Fe₂O₃','Fe–C','SiO₂','SiO₂','','',
 'Na','K','Li','Mg','Al','Cu','S','²³⁵U','Cd','He','Cl₂','NaCl','H₂O₂','KI','O₂ + savon','NaHCO₃','CH₃COOH','','SO₂','','','','UO₂ fondu','NaOH','NaOH aq','R–COONa','C₃H₈O₃'];
export const COL=[[14,16,20],[108,110,116],[214,183,120],[48,120,220],[180,220,240],[200,210,222],[160,116,40],[225,88,22],[255,140,30],[124,80,44],[176,182,192],[72,72,78],[200,220,255],[120,170,255],[150,165,140],[44,42,42],[150,66,40],[255,150,40],[255,170,60],[190,225,240],[120,120,120],[60,60,66],
 [206,206,198],[188,194,206],[214,212,222],[202,206,212],[186,192,202],[204,114,66],[236,212,58],[78,98,70],[152,158,170],[255,220,200],[180,225,90],[238,238,238],[200,226,242],[244,242,230],[250,250,250],[242,242,238],[220,196,132],[236,236,230],[222,222,150],[38,42,50],[124,132,146],[98,92,76],[255,120,40],[246,246,246],[176,206,236],[242,228,188],[214,224,204]];
export const CR=new Float32Array(NT),CG=new Float32Array(NT),CB=new Float32Array(NT);
COL.forEach((c,i)=>{CR[i]=c[0];CG[i]=c[1];CB[i]=c[2]});
export const GAS_A=new Float32Array(NT); GAS_A[STEAM]=.42;GAS_A[SMOKE]=.7;GAS_A[H2]=.12;GAS_A[O2]=.16;GAS_A[CO2]=.18;GAS_A[HE]=.1;GAS_A[CL2]=.38;GAS_A[SO2]=.24;
export const LALPHA=new Uint8Array(NT).fill(255); LALPHA[WATER]=190;LALPHA[H2O2]=185;LALPHA[VIN]=200;LALPHA[OIL]=225;LALPHA[SODA]=190;LALPHA[GLYC]=170;
export const FE_COL=[[176,182,192],[138,150,168],[98,100,108]];
export const FOAM_COL=[[250,250,250],[255,120,176],[96,186,255],[124,232,126],[255,214,90],[226,206,166]];
// teinte de flamme : 0 normale, 1 Li, 2 Na, 3 K, 4 Cu, 5 S, 6 Mg, 7 bec Bunsen
// 8 Rb, 9 Cs, 10 Ca, 11 Sr, 12 Ba, 13 B, 14 Zn, 15 flamme bleue (éthanol, CO, H₂S), 16 P, 17 Tl, 18 In, 19 Se/As
export const FTINT=[[255,150,40],[255,40,90],[255,205,40],[196,120,255],[60,255,140],[80,120,255],[255,255,255],[90,150,255],
 [255,60,170],[130,110,255],[255,110,40],[255,20,40],[170,255,90],[60,255,60],[90,220,255],[70,110,255],[255,240,180],[90,255,120],[90,80,255],[110,150,255]];
export const FTINT_N=['','lithium','sodium','potassium','cuivre','soufre','magnésium','bec Bunsen','rubidium','césium','calcium','strontium','baryum','bore','zinc','bleue','phosphore','thallium','indium','sélénium'];
export const TINT_OF=new Uint8Array(NT); TINT_OF[LI]=1;TINT_OF[NA]=2;TINT_OF[NACL]=2;TINT_OF[POT]=3;TINT_OF[CU]=4;TINT_OF[SUL]=5;
export const AMB=20,G=0.35,VMAX=6,A=0.1,AV=0.001,GR=9.81;
export const NX=[1,-1,0,0],NY=[0,0,1,-1];
export const feTm=c=>1538-391*Math.min(c/4.3,1);
export const feCls=c=>c<0.02?0:c<=2.1?1:2;
export function feStr(c){if(c<0.02)return 250;if(c<=0.8)return 250+690*c;if(c<=2.1)return 802-(c-0.8)*250;return 200;}
export const fr=(v,d=0)=>v.toFixed(d).replace('.',',');

// ---- tables étendues (éléments, composés, alliages ajoutés par addMat) ----
export const ZOF=new Uint8Array(NT);ZOF[H2]=1;ZOF[HE]=2;ZOF[LI]=3;ZOF[CARB]=6;ZOF[O2]=8;ZOF[NA]=11;ZOF[MG]=12;ZOF[AL]=13;ZOF[SUL]=16;ZOF[CL2]=17;ZOF[POT]=19;ZOF[FE]=26;ZOF[FEL]=26;ZOF[CU]=29;ZOF[CD]=48;ZOF[URA]=92;ZOF[COR]=92;
export const GEN=new Uint8Array(NT);           // 1 : passe par la chimie générique
export const PH_LO=new Uint16Array(NT),PH_HI=new Uint16Array(NT),PH_LOT=new Float32Array(NT),PH_HIT=new Float32Array(NT),PH_L=new Float32Array(NT).fill(120),PH_V=new Float32Array(NT).fill(400);
export const STRT=new Float32Array(NT),CSTRT=new Float32Array(NT),BRIT=new Uint8Array(NT);
export const PATD=new Uint8Array(NT);
export const GLOW=[];                          // couleur de décharge des gaz (néon, argon…)
export const RAD=new Uint8Array(NT),FISS=new Uint8Array(NT),ABSN=new Float32Array(NT);
export const METAL=new Uint8Array(NT);[LI,NA,MG,AL,POT,FE,FEL,CU,CD,URA].forEach(t=>METAL[t]=1);
export const INFO=[];                          // fiche courte des matières ajoutées
// addMat : enregistre une matière et renvoie son numéro
export function addMat(d){
  const t=NMAT++;
  ST[t]=d.st;DENS[t]=d.dens;KC[t]=d.kc??(d.metal?.15:.04);CAP[t]=d.cap??(d.st===4?1:d.metal?1.2:1.8);
  NAME[t]=d.name;FORM[t]=d.form??'';COL[t]=d.col;CR[t]=d.col[0];CG[t]=d.col[1];CB[t]=d.col[2];
  if(d.st===3){DISP[t]=d.disp??3;VISC[t]=d.visc??1;LALPHA[t]=d.la??255;}
  if(d.st===2)FRIC[t]=d.fric??.3;
  if(d.st===4){DIFF[t]=d.diff??.25;GAS_A[t]=d.ga??.12;}
  if(d.z)ZOF[t]=d.z; if(d.metal)METAL[t]=1;
  STRT[t]=(d.str??60)*1e6;CSTRT[t]=(d.cstr??(d.str??60)*1.5)*1e6;BRIT[t]=d.brit?1:0;
  PATD[t]=d.pat??(d.st===2?1:d.st===3?(d.metal?6:0):d.metal?4:2);
  if(d.tint)TINT_OF[t]=d.tint; if(d.glow)GLOW[t]=d.glow;
  if(d.rad)RAD[t]=d.rad; if(d.fiss)FISS[t]=1; if(d.absn)ABSN[t]=d.absn;
  INFO[t]=d.info||'';GEN[t]=1;
  return t;
}
// relie deux matières par un changement de phase (fusion, ébullition ou sublimation) à la température Tc
export function link(lo,hi,Tc,L){PH_HI[lo]=hi;PH_HIT[lo]=Tc;PH_LO[hi]=lo;PH_LOT[hi]=Tc;if(L!==undefined){PH_V[lo]=L;PH_L[hi]=L;}GEN[lo]=1;GEN[hi]=1;}
const SUBD='₀₁₂₃₄₅₆₇₈₉';
export const sub=f=>f.replace(/\d/g,c=>SUBD[c]);
