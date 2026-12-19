// Éléments du tableau périodique : les 118 sont disponibles, avec leurs données (chem/data.js).
import { EDATA } from './chem/data.js';
import { EL } from './chem/registry.js';
import { ST } from './materials.js';
import { SYMS } from './elements-syms.js';
export { SYMS };
export const CATC={alc:'#ff8a6a',alt:'#ffc46a',tr:'#9fb6ff',pt:'#9ad8c8',mtd:'#7fe0e0',nm:'#a6e36e',hal:'#e6e36a',nob:'#d0a6ff',lan:'#f0c8a0',act:'#ff9ad0',sh:'#b4b8c0'};
export const CATN={alc:'Métaux alcalins',alt:'Alcalino-terreux',tr:'Métaux de transition',pt:'Métaux pauvres',mtd:'Métalloïdes',nm:'Non-métaux',hal:'Halogènes',nob:'Gaz nobles',lan:'Lanthanides',act:'Actinides',sh:'Superlourds (estimés)'};
export const ELEM={};
for(let z=1;z<=118;z++){const d=EDATA[z],t=EL[z];
  ELEM[z]={n:d.n,t,q:(z===92||z===94)?30:ST[t]===2?1:0,c:d.c,m:d.m,i:d.info,d};}
// éléments proposés d'emblée dans la barre ; les autres s'y ajoutent quand on les choisit dans le tableau
export const FAV=[1,3,6,8,11,12,13,16,17,19,26,29,48,92];
export function ptPos(z){ // [ligne, colonne] ; lanthanides et actinides en lignes 9 et 10
  if(z===1)return[1,1]; if(z===2)return[1,18];
  if(z<=10)return[2,z<=4?z-2:z+8]; if(z<=18)return[3,z<=12?z-10:z];
  if(z<=36)return[4,z-18]; if(z<=54)return[5,z-36];
  if(z<=56)return[6,z-54]; if(z<=70)return[9,z-54]; if(z<=86)return[6,z-68];
  if(z<=88)return[7,z-86]; if(z<=102)return[10,z-86]; return[7,z-100];
}
const f=v=>v===null?'—':String(v).replace('.',',');
export const STATE=['gaz','solide','solide','liquide','gaz','solide'];
export function elemLine(z){
  const d=EDATA[z],t=EL[z],st=ST[t];
  const st20=st===4?'gaz':st===3?'liquide':'solide';
  const rho=st===4?`${f(d.rho)} g/L`:`${f(d.rho)} g/cm³`;
  return `${st20} à 20 °C · fusion ${f(d.tf)} °C · ébullition ${f(d.tb)} °C · ${rho}${d.en?` · électronégativité ${f(d.en)}`:''}`;
}
