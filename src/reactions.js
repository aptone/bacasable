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
 {id:'glass',eq:'SiO₂ → verre',name:'Fusion de la silice',cond:'Sable au-delà de 1713 °C.',note:""},
 {id:'halog',eq:'2 M + n X₂ → 2 MXₙ',name:'Halogénation des métaux',cond:"Métal au contact de difluor (même à froid), de dichlore, de brome ou d'iode (à chaud, sauf pour les alcalins).",note:"Le fluor, le plus électronégatif, réagit avec presque tout. La réactivité baisse en descendant la colonne : F > Cl > Br > I."},
 {id:'hcl',eq:'H₂ + Cl₂ → 2 HCl',name:'Hydrogène et halogène',cond:"H₂ avec Cl₂ au-delà de 250 °C (une étincelle suffit), avec F₂ même à froid.",note:"Réaction en chaîne, explosive."},
 {id:'deplace',eq:'Cl₂ + 2 KI → 2 KCl + I₂',name:"Déplacement d'un halogène",cond:"Dichlore au contact d'iodure de potassium.",note:"Le chlore, plus oxydant, chasse l'iode de son sel."},
 {id:'xef2',eq:'Xe + F₂ → XeF₂',name:'Un gaz noble qui réagit',cond:'Xénon et difluor au-delà de 300 °C.',note:"Neil Bartlett, 1962 : les gaz « inertes » ne le sont pas tout à fait."},
 {id:'hf',eq:'SiO₂ + 4 HF → SiF₄ + 2 H₂O',name:'Gravure du verre',cond:"Fluorure d'hydrogène ou difluor au contact de verre ou de sable.",note:"Seul acide qui attaque le verre : on le stocke dans du plastique."},
 {id:'acidm',eq:'Zn + 2 HCl → ZnCl₂ + H₂',name:"Attaque d'un métal par un acide",cond:"Métal plus réducteur que l'hydrogène dans l'acide chlorhydrique, l'acide sulfurique ou le vinaigre.",note:"Le cuivre, l'argent, l'or et le platine résistent : ils sont moins réducteurs que l'hydrogène."},
 {id:'nitric',eq:'Cu + 4 HNO₃ → Cu(NO₃)₂ + 2 NO₂ + 2 H₂O',name:"L'acide nitrique attaque le cuivre",cond:"Cuivre, argent ou mercure dans l'acide nitrique.",note:"C'est l'ion nitrate qui oxyde le métal : il se dégage du NO₂ brun et la solution bleuit."},
 {id:'regale',eq:'Au + HNO₃ + 4 HCl → HAuCl₄ + NO + 2 H₂O',name:"L'eau régale dissout l'or",cond:"Or ou platine dans l'eau régale.",note:"L'acide nitrique oxyde l'or, et les ions chlorure piègent les ions Au³⁺ au fur et à mesure."},
 {id:'neut',eq:'H⁺ + OH⁻ → H₂O',name:'Neutralisation',cond:"Acide au contact d'une base (soude, chaux, ammoniaque).",note:"Exothermique. Acide chlorhydrique et soude donnent de l'eau salée : faites-la bouillir, il reste du sel."},
 {id:'carbonate',eq:'CaCO₃ + 2 H⁺ → Ca²⁺ + H₂O + CO₂',name:'Effervescence des carbonates',cond:'Acide sur du calcaire, du bicarbonate ou du carbonate de sodium.',note:"Le test des géologues : une goutte d'acide, et le calcaire mousse."},
 {id:'dilution',eq:'H₂SO₄ + H₂O → chaleur',name:"Dilution de l'acide sulfurique",cond:"Acide sulfurique au contact de l'eau.",note:"On verse l'acide dans l'eau, jamais l'eau dans l'acide : sinon elle bout au contact et projette de l'acide."},
 {id:'sucre',eq:'C₁₂H₂₂O₁₁ → 12 C + 11 H₂O',name:'Le serpent de carbone',cond:"Sucre au contact d'acide sulfurique.",note:"L'acide arrache l'eau du sucre ; la vapeur fait gonfler le carbone en colonne."},
 {id:'caramel',eq:'saccharose → caramel → C',name:'Caramélisation',cond:'Sucre au-delà de 186 °C, puis 350 °C.',note:""},
 {id:'cristal',eq:'solution → sel + vapeur',name:'Cristallisation',cond:'Solution saline portée à ébullition.',note:"L'eau s'en va, le sel reste. Le sulfate de cuivre cristallise en bleu."},
 {id:'caco3',eq:'CaCO₃ → CaO + CO₂',name:'Calcination du calcaire',cond:'Calcaire au-delà de 825 °C.',note:"Principe des fours à chaux et des cimenteries. Endothermique."},
 {id:'chaux',eq:'CaO + H₂O → Ca(OH)₂',name:'Extinction de la chaux',cond:"Chaux vive au contact de l'eau.",note:"Si exothermique que l'eau peut bouillir."},
 {id:'carbonatation',eq:'Ca(OH)₂ + CO₂ → CaCO₃ + H₂O',name:'Prise de la chaux',cond:'Chaux éteinte au contact de CO₂.',note:"L'eau de chaux se trouble : c'est le test du CO₂."},
 {id:'hgo',eq:'2 HgO → 2 Hg + O₂',name:"Décomposition de l'oxyde de mercure",cond:'Oxyde de mercure au-delà de 500 °C.',note:"Priestley isole ainsi en 1774 l'« air déphlogistiqué », que Lavoisier nommera oxygène."},
 {id:'lavoisier',eq:'2 Hg + O₂ → 2 HgO',name:"L'expérience de Lavoisier",cond:"Mercure entre 300 et 450 °C au contact d'air.",note:"Lavoisier chauffe du mercure douze jours dans un volume d'air fermé : un cinquième de l'air disparaît. C'est l'oxygène."},
 {id:'cuso4',eq:'CuSO₄·5H₂O ⇌ CuSO₄ + 5 H₂O',name:"Le sulfate de cuivre perd et reprend son eau",cond:"Sulfate bleu chauffé au-delà de 150 °C, ou sulfate blanc mouillé.",note:"Ce sont les molécules d'eau liées aux ions cuivre qui donnent la couleur bleue."},
 {id:'poudre',eq:'2 KNO₃ + S + 3 C → K₂S + N₂ + 3 CO₂',name:'Poudre noire',cond:"Salpêtre chaud au contact de charbon ou de soufre, ou poudre noire au-delà de 280 °C.",note:"Le salpêtre fournit l'oxygène : la combustion n'a pas besoin d'air et va très vite."},
 {id:'kmno4',eq:'KMnO₄ + glycérine → MnO₂ + CO₂ + H₂O',name:'Permanganate et glycérine',cond:'Permanganate de potassium posé sur de la glycérine.',note:"Rien pendant quelques secondes, puis la réaction s'emballe et s'enflamme."},
 {id:'nh4cl',eq:'NH₃ + HCl → NH₄Cl',name:"Fumée de chlorure d'ammonium",cond:"Ammoniac et chlorure d'hydrogène qui se rencontrent.",note:"Deux gaz invisibles donnent un solide : une fumée blanche. Chauffé, il redonne les deux gaz."},
 {id:'dissol',eq:'HCl(g) → H⁺ + Cl⁻',name:'Dissolution des gaz très solubles',cond:"Chlorure d'hydrogène ou ammoniac au contact de l'eau.",note:"Un litre d'eau dissout 700 litres d'ammoniac : c'est l'expérience du jet d'eau."},
 {id:'haber',eq:'N₂ + 3 H₂ ⇌ 2 NH₃',name:"Synthèse de l'ammoniac",cond:'Diazote et dihydrogène au contact de fer, entre 380 et 650 °C.',note:"Procédé Haber-Bosch (1913) : il nourrit la moitié de l'humanité via les engrais. En vrai il faut aussi 200 bar."},
 {id:'fuel',eq:'CH₄ + 2 O₂ → CO₂ + 2 H₂O',name:"Combustion des gaz et de l'éthanol",cond:"Méthane, monoxyde de carbone, sulfure d'hydrogène ou éthanol chauffés à l'air.",note:"Flamme bleue d'une combustion complète."},
 {id:'oxyd',eq:'4 M + n O₂ → 2 M₂Oₙ',name:'Combustion et oxydation des métaux',cond:"Métal chauffé à l'air ou dans l'oxygène.",note:"Calcium en rouge orangé, strontium en écarlate, baryum en vert, bore en vert vif : les couleurs des feux d'artifice. Le cérium projette des étincelles."},
 {id:'phos',eq:'P₄ + 5 O₂ → P₄O₁₀',name:"Le phosphore blanc s'enflamme seul",cond:"Phosphore blanc laissé à l'air.",note:"Son oxydation lente le réchauffe jusqu'à 34 °C, où il s'enflamme. Sous l'eau il ne risque rien."},
 {id:'alt',eq:'Ca + 2 H₂O → Ca(OH)₂ + H₂',name:"Alcalino-terreux dans l'eau",cond:"Calcium, strontium ou baryum au contact de l'eau.",note:"Moins vif que les alcalins, et de plus en plus vif en descendant la colonne."},
 {id:'sulfure',eq:'Fe + S → FeS',name:'Formation des sulfures',cond:"Métal chaud au contact de soufre (mercure et argent : même à froid).",note:""},
 {id:'zns',eq:'Zn + S → ZnS',name:'Zinc et soufre',cond:'Poudres de zinc et de soufre au-delà de 400 °C.',note:"Très exothermique et brutal : flash blanc vert."},
 {id:'hgs',eq:'Hg + S → HgS',name:'Le soufre fixe le mercure',cond:'Mercure au contact de soufre, même à froid.',note:"On répand du soufre sur le mercure renversé : il forme du cinabre, bien moins volatil."},
 {id:'red2',eq:'2 CuO + C → 2 Cu + CO₂',name:'Réduction des oxydes par le carbone',cond:"Oxyde de cuivre, d'étain, de plomb, de zinc… chaud au contact de carbone.",note:"La métallurgie depuis l'âge du bronze. Le zinc sort en vapeur : il faut le condenser."},
 {id:'alliage',eq:'Cu + Sn → bronze',name:'Alliages',cond:"Deux métaux fondus ensemble : cuivre et étain, cuivre et zinc, étain et plomb, or et argent, or et cuivre, fer et chrome ou nickel, gallium et indium.",note:"Les atomes d'un métal se glissent dans le réseau de l'autre : l'alliage est souvent plus dur, et fond parfois plus bas que ses composants (soudure)."},
 {id:'amalgame',eq:'Hg + Au → amalgame',name:'Amalgame',cond:"Mercure au contact d'or, d'argent, d'étain, de zinc, de cuivre ou de sodium.",note:"Le mercure dissout ces métaux même à froid."},
 {id:'dorure',eq:'amalgame → Au + Hg(g)',name:'Dorure au mercure',cond:'Amalgame chauffé au-delà de 357 °C.',note:"Le mercure s'évapore et laisse l'or : technique des bronzes dorés, qui empoisonnait les doreurs."},
 {id:'pd',eq:'Pd + x H₂ → PdH₂ₓ',name:"Le palladium boit l'hydrogène",cond:'Palladium froid au contact de dihydrogène ; il le relâche au-delà de 200 °C.',note:"L'hydrogène se loge entre les atomes du métal."},
 {id:'pt',eq:'2 H₂ + O₂ → 2 H₂O (Pt)',name:'Catalyse par le platine',cond:"Dihydrogène au contact de platine, à l'air.",note:"Briquet de Döbereiner (1823) : l'hydrogène s'enflamme seul sur la mousse de platine."},
 {id:'mgco2',eq:'2 Mg + CO₂ → 2 MgO + C',name:'Le magnésium brûle dans le CO₂',cond:'Magnésium enflammé dans du dioxyde de carbone.',note:"Un extincteur à CO₂ ne l'éteint pas : il lui fournit de l'oxygène."},
 {id:'radio',eq:'noyau instable → noyau fils + rayonnement',name:'Radioactivité',cond:'Polonium, radium, actinium, plutonium… ou éléments éphémères.',note:"La désintégration chauffe la matière : le polonium devient brûlant, le radium luit. Les superlourds disparaissent en une fraction de seconde."},
 {id:'beton',eq:'ciment + eau → béton',name:'Prise du béton',cond:"Ciment au contact de l'eau.",note:"Les silicates de calcium s'hydratent en cristaux enchevêtrés."},
 {id:'platre',eq:'CaSO₄·½H₂O + 1,5 H₂O → CaSO₄·2H₂O',name:'Prise du plâtre',cond:"Plâtre au contact de l'eau.",note:""}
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
 {id:'beam',label:'Faire tenir 1 t sur une poutre pendant 3 secondes'},
 {id:'alliage',label:'Fabriquer un alliage'},
 {id:'regale',label:"Dissoudre de l'or"},
 {id:'xef2',label:'Faire réagir un gaz noble'},
 {id:'haber',label:"Synthétiser de l'ammoniac"},
 {id:'hgo',label:"Isoler l'oxygène comme Priestley"}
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
