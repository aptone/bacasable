// Noms affichés des matières.
import { aux, q, type } from './grid.js';
import { DEBRIS, FE, FEL, FIRE, NAME, OXI, feCls } from './materials.js';
export function feName(c,liq){const n=['Fer','Acier','Fonte'][feCls(c)];return liq?n+' liquide':n;}
export function matName(i){
  const t=type[i];
  if(t===FE)return feName(q[i],false);
  if(t===FEL)return feName(q[i],true);
  if(t===OXI)return aux[i]===1?"Oxyde d'aluminium":'Oxyde de magnésium';
  if(t===FIRE&&aux[i])return['Flamme','Flamme (lithium)','Flamme (sodium)','Flamme (potassium)','Flamme (cuivre)','Flamme (soufre)','Flamme (magnésium)','Flamme du bec Bunsen'][aux[i]];
  if(t===DEBRIS){const s=aux[i];return 'Gravats de '+(s===FE?feName(q[i]).toLowerCase():NAME[s].toLowerCase());}
  return NAME[t];
}
