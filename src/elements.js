// Éléments du tableau périodique disponibles dans le jeu.

import { AL, CARB, CD, CL2, CU, FE, H2, HE, LI, MG, NA, O2, POT, SUL, URA } from './materials.js';
export const SYMS='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
export const CATC={alc:'#ff8a6a',alt:'#ffc46a',tr:'#9fb6ff',pt:'#9ad8c8',nm:'#a6e36e',hal:'#e6e36a',nob:'#d0a6ff',act:'#ff9ad0'};
export const CATN={alc:'Métaux alcalins',alt:'Alcalino-terreux',tr:'Métaux de transition',pt:'Métaux pauvres',nm:'Non-métaux',hal:'Halogènes',nob:'Gaz nobles',act:'Actinides'};
export const ELEM={
 1:{n:'Hydrogène',t:H2,q:0,c:'nm',m:'1,008',i:"Gaz le plus léger. Brûle avec l'oxygène en donnant de l'eau."},
 2:{n:'Hélium',t:HE,q:0,c:'nob',m:'4,003',i:"Gaz inerte, sept fois plus léger que l'air. Ne réagit avec rien."},
 3:{n:'Lithium',t:LI,q:1,c:'alc',m:'6,94',i:"Métal le plus léger (0,53 g/cm³), il flotte sur l'eau et réagit doucement. Flamme rouge carmin."},
 6:{n:'Carbone',t:CARB,q:1,c:'nm',m:'12,011',i:"Charbon. Brûle au-delà de 700 °C, réduit les oxydes métalliques et ralentit les neutrons."},
 8:{n:'Oxygène',t:O2,q:2,c:'nm',m:'15,999',i:"Comburant : il entretient et accélère les combustions."},
 11:{n:'Sodium',t:NA,q:1,c:'alc',m:'22,99',i:"Métal mou qui flotte et file à la surface de l'eau en dégageant de l'hydrogène. Flamme jaune."},
 12:{n:'Magnésium',t:MG,q:1,c:'alt',m:'24,305',i:"Brûle au-delà de 650 °C avec une lumière blanche aveuglante. Sert d'allumeur pour la thermite."},
 13:{n:'Aluminium',t:AL,q:1,c:'pt',m:'26,98',i:"En poudre mélangé à de la rouille, il forme la thermite qui atteint 2500 °C."},
 16:{n:'Soufre',t:SUL,q:1,c:'nm',m:'32,06',i:"Brûle avec une flamme bleue en donnant du dioxyde de soufre."},
 17:{n:'Chlore',t:CL2,q:0,c:'hal',m:'35,45',i:"Gaz vert pâle, toxique, plus dense que l'air. Avec le sodium il donne du sel dans un flash jaune."},
 19:{n:'Potassium',t:POT,q:1,c:'alc',m:'39,10',i:"Plus réactif que le sodium : il s'enflamme spontanément sur l'eau. Flamme lilas."},
 26:{n:'Fer',t:FE,q:0,c:'tr',m:'55,845',i:"Fond à 1538 °C. Avec du carbone, il donne l'acier puis la fonte."},
 29:{n:'Cuivre',t:CU,q:0,c:'tr',m:'63,55',i:"Excellent conducteur thermique. Chauffé dans une flamme, il la colore en vert."},
 48:{n:'Cadmium',t:CD,q:0,c:'tr',m:'112,41',i:"Absorbe très fortement les neutrons lents : on en fait des barres de contrôle."},
 92:{n:'Uranium 235',t:URA,q:30,c:'act',m:'235,04',i:"Fissile : un neutron lent le casse en deux en libérant ~200 MeV et 2 ou 3 neutrons. L'eau ralentit les neutrons et favorise la fission."}
};
export function ptPos(z){ // [ligne, colonne] ; lanthanides et actinides en lignes 9 et 10
  if(z===1)return[1,1]; if(z===2)return[1,18];
  if(z<=10)return[2,z<=4?z-2:z+8]; if(z<=18)return[3,z<=12?z-10:z];
  if(z<=36)return[4,z-18]; if(z<=54)return[5,z-36];
  if(z<=56)return[6,z-54]; if(z<=70)return[9,z-54]; if(z<=86)return[6,z-68];
  if(z<=88)return[7,z-86]; if(z<=102)return[10,z-86]; return[7,z-100];
}
