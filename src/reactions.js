// Catalogue des réactions et des défis, et suivi de ce que le joueur a observé.
import { hooks } from './hooks.js';



export const RX=[
 {id:'alk',eq:'2 Na + 2 H₂O → 2 NaOH + H₂',name:"Métal alcalin dans l'eau",cond:"Li, Na ou K au contact de l'eau.",note:"Le lithium bulle tranquillement, le sodium file à la surface, le potassium s'enflamme : la réactivité augmente en descendant la colonne."},
 {id:'ele',eq:'2 H₂O₂ → 2 H₂O + O₂',name:"Dentifrice d'éléphant",cond:"Eau oxygénée au contact d'iodure de potassium KI.",note:"KI catalyse la décomposition. Le savon emprisonne l'oxygène et la mousse jaillit du bécher. La réaction est exothermique."},
 {id:'thermite',eq:'2 Al + Fe₂O₃ → Al₂O₃ + 2 Fe',name:'Thermite',cond:"Poudre d'aluminium et rouille au-delà de ~1400 °C.",note:"Il faut un allumeur très chaud comme le magnésium. Le fer sort liquide à environ 2500 °C et perce ce qui est dessous."},
 {id:'mg',eq:'2 Mg + O₂ → 2 MgO',name:'Combustion du magnésium',cond:"Magnésium au-delà de 650 °C, au contact d'air ou d'O₂.",note:"Flamme blanche très lumineuse, autrefois utilisée pour les flashs photo. Il reste une poudre blanche d'oxyde."},
 {id:'flame',eq:'test de flamme',name:'Émission atomique',cond:"Li, Na, K, Cu ou du sel dans une flamme.",note:"La chaleur excite les électrons, qui réémettent une couleur propre à chaque élément : rouge pour Li, jaune pour Na, lilas pour K, vert pour Cu. C'est le principe des feux d'artifice."},
 {id:'nacl',eq:'2 Na + Cl₂ → 2 NaCl',name:'Synthèse du sel',cond:"Sodium au contact de dichlore.",note:"Un métal et un gaz toxique donnent le sel de table, avec un flash jaune."},
 {id:'savon',eq:'triglycéride + 3 NaOH → 3 R–COONa + glycérol',name:'Saponification',cond:"Huile au contact de soude en solution, au-delà de 60 °C.",note:"La soude coupe les liaisons ester de la graisse : on obtient le savon (sel d'acide gras) et la glycérine. Il faut chauffer et remuer, car la réaction n'a lieu qu'à l'interface huile-eau."},
 {id:'naoh',eq:'NaOH(s) → Na⁺ + OH⁻',name:'Dissolution de la soude',cond:"Soude caustique au contact de l'eau.",note:"Très exothermique : la solution chauffe nettement."},
 {id:'volcan',eq:'NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂',name:'Volcan au bicarbonate',cond:"Bicarbonate de soude au contact du vinaigre.",note:"Le CO₂ dégagé fait mousser. Légèrement endothermique."},
 {id:'sulf',eq:'S + O₂ → SO₂',name:'Combustion du soufre',cond:"Soufre au-delà de 250 °C, au contact d'air.",note:"Flamme bleue caractéristique."},
 {id:'fission',eq:'²³⁵U + n → PF + 2 à 3 n + 200 MeV',name:'Fission',cond:"Neutron frappant de l'uranium 235.",note:"Les neutrons lents fissionnent bien mieux que les rapides : l'eau les ralentit (modérateur), le cadmium les absorbe. Si l'eau bout, la modération baisse et la réaction ralentit d'elle-même."},
 {id:'h2o',eq:'2 H₂ + O₂ → 2 H₂O',name:"Combustion de l'hydrogène",cond:"H₂ avec O₂ ou de l'air au-delà de ~560 °C.",note:"−286 kJ par mole d'eau formée."},
 {id:'co2',eq:'C + O₂ → CO₂',name:'Combustion du carbone',cond:"Carbone au-delà de ~700 °C, au contact d'air ou d'O₂.",note:"−394 kJ/mol. Avec de l'O₂ pur la braise dépasse 2000 °C."},
 {id:'burn',eq:'CₙHₘ + O₂ → CO₂ + H₂O',name:"Combustion du bois et de l'huile",cond:"Bois au-delà de 300 °C ou huile au-delà de 260 °C, au contact d'air.",note:"Le feu consomme l'oxygène : enfermé, il s'éteint."},
 {id:'char',eq:'bois → C + gaz',name:'Pyrolyse',cond:"Bois au-delà de 400 °C privé d'air.",note:"Principe du charbon de bois."},
 {id:'red',eq:'2 Fe₂O₃ + 3 C → 4 Fe + 3 CO₂',name:'Réduction du minerai',cond:'Rouille au contact de carbone au-delà de ~1000 °C.',note:"Principe du haut fourneau."},
 {id:'carb',eq:'Fe + C → Fe–C',name:'Carburation',cond:'Fer au contact de carbone au-delà de 900 °C.',note:"Le carbone abaisse le point de fusion jusqu'à 1147 °C."},
 {id:'ld',eq:'C (dans la fonte) + O₂ → CO₂',name:"Affinage à l'oxygène",cond:"Fer chaud carburé au contact d'O₂.",note:"De la fonte à l'acier."},
 {id:'ox',eq:'4 Fe + 3 O₂ → 2 Fe₂O₃',name:'Oxydation du fer',cond:"Fer chaud sans carbone au contact d'O₂.",note:""},
 {id:'steam',eq:'3 Fe + 4 H₂O → Fe₃O₄ + 4 H₂',name:'Fer-vapeur',cond:'Fer au-delà de 600 °C au contact de vapeur.',note:"Lavoisier, 1783."},
 {id:'rust',eq:'4 Fe + 3 O₂ + 2n H₂O → 2 Fe₂O₃·nH₂O',name:'Rouille',cond:"Fer froid au contact d'eau et d'air.",note:'Très lente.'},
 {id:'glass',eq:'SiO₂ → verre',name:'Fusion de la silice',cond:'Sable au-delà de 1713 °C.',note:""}
];
export const CH=[
 {id:'alk',label:"Faire réagir un métal alcalin avec l'eau"},
 {id:'ele',label:"Réussir le dentifrice d'éléphant"},
 {id:'flame',label:'Colorer une flamme avec un élément'},
 {id:'nacl',label:'Fabriquer du sel avec Na et Cl₂'},
 {id:'thermite',label:'Allumer une thermite'},
 {id:'critical',label:'Entretenir une réaction en chaîne (plus de 300 neutrons)'},
 {id:'fonte',label:'Obtenir de la fonte (plus de 2,1 % C)'},
 {id:'acier',label:"Affiner du métal à l'O₂ puis le solidifier en acier"},
 {id:'beam',label:'Faire tenir 1 t sur une poutre pendant 3 secondes'}
];
export const flags={};
export const RXBY=Object.fromEntries(RX.map(r=>[r.id,r])),CHBY=Object.fromEntries(CH.map(c=>[c.id,c]));
export const evt={},tintSeen=new Uint8Array(8);
export function found(id){
  evt[id]=(evt[id]||0)+1;
  if(flags[id])return; flags[id]=true;
  if(RXBY[id])hooks.toast(`Réaction observée : ${RXBY[id].eq}`);
  else if(CHBY[id])hooks.toast(`Défi réussi : ${CHBY[id].label}`);
  hooks.onFound(id);
}
