# Labo de particules

Bac à sable de particules 2D dans le navigateur, dans l'esprit de *Sandbox Particle World*, mais avec une physique et une chimie plus réalistes : température et conduction, changements de phase avec chaleur latente, densités réelles, réactions chimiques avec leurs vraies équations, résistance des matériaux et fission nucléaire.

L'application tient en un seul fichier HTML, sans dépendance ni build. Elle fonctionne sur PC (souris, clavier) et sur mobile (tactile).

## Lancer

Ouvrir `index.html` dans un navigateur récent. Hors ligne, seules les polices Google (Space Grotesk, IBM Plex Mono) sont remplacées par des polices système.

Pour publier avec GitHub Pages : *Settings → Pages → Deploy from a branch → `main` / root*.

## État actuel (v4)

### Matières (49 types)

| Famille | Contenu |
|---|---|
| Éléments du tableau périodique (15 actifs sur 118) | H, He, Li, C, O, Na, Mg, Al, S, Cl, K, Fe, Cu, Cd, U-235 |
| Composés | eau, eau oxygénée colorée, iodure de potassium, bicarbonate, vinaigre, soude caustique, rouille Fe₂O₃, sel, CO₂, huile, savon, glycérine |
| Matériaux | sable, pierre, bois, glace, lave, verre, fer, acier, fonte (teneur en carbone suivie par cellule) |
| Gaz | air (avec sa fraction d'O₂), H₂, O₂, CO₂, He, Cl₂, SO₂, vapeur, fumée |

### Matériel et outils

- **Matériel :** bécher, grand bécher, bec Bunsen (on/off), trépied, lests de 100 kg et 1 t.
- **Outils :** étincelle, chauffer, refroidir, agitateur, robinet du bec, source de neutrons, gomme.
- **Vues :** normale, thermique, contraintes mécaniques.
- **Vitesse :** pas de temps fixe (30 pas/s à ×1, indépendant de la fréquence de l'écran), ×¼ à ×2 ; pas-à-pas avec le bouton « Pas ▸ » ou la touche N ; touches − et + pour la vitesse.

### Réactions (22)

- **Combustions :** H₂, carbone, bois, huile, soufre (flamme bleue), magnésium (flamme blanche).
- **Métaux alcalins dans l'eau :** Li, Na et K, de réactivité croissante ; K s'enflamme.
- **Sel :** 2 Na + Cl₂ → 2 NaCl.
- **Thermite :** 2 Al + Fe₂O₃ → Al₂O₃ + 2 Fe, allumée au magnésium.
- **Dentifrice d'éléphant :** H₂O₂ décomposée avec KI comme catalyseur.
- **Saponification :** huile + NaOH → savon + glycérine.
- **Volcan :** bicarbonate + vinaigre.
- **Sidérurgie :** réduction du minerai, carburation (fer, acier puis fonte), affinage à l'O₂, oxydation, procédé fer-vapeur, rouille.
- **Pyrolyse du bois** en charbon de bois.
- **Fusion de la silice** en verre.
- **Tests de flamme :** Li rouge, Na jaune, K lilas, Cu vert.
- **Fission de l'U-235** par neutrons, modérée par l'eau ou le carbone, absorbée par le cadmium.

### Scènes et expériences guidées

- **Scènes libres :** Paillasse, Thermite, Réacteur, Banc de flexion, Haut fourneau, Hydrogène.
- **Expériences guidées pas à pas**, avec validation automatique de chaque étape puis l'équation et l'explication : savon, dentifrice d'éléphant, tests de flamme, thermite, réaction en chaîne.
- **Carnet :** défis, réactions observées, notes sur le modèle.

## Modèle physique

### Grille

Automate cellulaire. Une cellule représente un petit volume de matière, pas un atome. Chaque cellule porte :
- son type ;
- sa température ;
- une vitesse verticale ;
- une quantité `q`, dont le sens dépend du type : fraction d'O₂ de l'air, %C des métaux ferreux, combustible de l'uranium, masse d'un lest ;
- une chaleur latente accumulée ;
- un endommagement ;
- un champ `aux`, dont le sens dépend du type : teinte de flamme, couleur de mousse, matériau d'origine des gravats ;
- un identifiant d'objet rigide.

### Mouvement

- **Poudres et liquides :** chute accélérée, glissement diagonal, étalement des liquides selon leur viscosité, stratification par densité réelle, percolation d'un liquide dense à travers une poudre.
- **Gaz :** poussée d'Archimède calculée avec la loi des gaz parfaits ρ(T) = ρ₀·293/(T+273), ce qui donne la convection de l'air chaud. Les gaz diffusent, et deux gaz déjà mélangés ne se séparent presque pas.

### Thermique

- **Conduction :** schéma explicite entre voisins, avec une conductivité et une capacité relatives par matériau.
- **Changements de phase :** à des seuils réels, avec chaleur latente exprimée en °C équivalents. Par exemple, l'eau a 80 pour la fusion et 540 pour la vaporisation.
- **Carbone dans le fer :** il diffuse vite dans le liquide et lentement dans le solide. Le point de fusion vaut Tf = 1538 − 391·min(C/4,3 ; 1).

### Chimie

Les réactions se déclenchent par contact entre voisins, au-delà d'un seuil de température, avec une probabilité donnée et un effet thermique. Les stœchiométries sont simplifiées.

### Neutrons

Ce sont des particules suivies une à une, dans des tableaux séparés de la grille.
- Probabilité de fission : environ 0,03 pour un neutron rapide, 0,26 pour un neutron lent.
- Effet Doppler : la fission diminue quand la température monte.
- Effet de vide : l'eau qui bout ralentit moins les neutrons.
- Chaque fission dégage de la chaleur et 2 ou 3 neutrons. L'uranium fond en corium au-delà de 1132 °C.
- La lueur bleue dans l'eau imite l'effet Tcherenkov.

### Objets rigides

- **Définition :** les cellules solides qui se touchent et portent le même identifiant d'objet. Un trait de pinceau ou un tampon (bécher, trépied…) forme un objet. Un trait de la même matière qui touche un objet existant s'y soude.
- **Appui :** un objet ne tient que s'il repose par-dessous sur le sol, une poudre ou un autre objet lui-même soutenu. Il n'y a ni collage latéral ni ancrage aux bords de l'écran.
- **Mouvement :** sans appui, l'objet tombe d'un bloc avec accélération, ou flotte s'il est moins dense que le liquide. Si son centre de gravité sort de sa zone d'appui, il glisse vers ce côté.

### Résistance des matériaux

- **Échelle :** 1 cellule = 10 cm, avec 10 cm de profondeur. Les charges suivent un chemin vers les appuis.
- **Flexion :** moment cumulé le long du chemin, σ = 6M/(b·t²) par section verticale.
- **Compression :** dans les appuis, avec une diffusion de la charge à 45°.
- **Résistances réelles :** pierre 15 MPa, bois 40 MPa, verre 45 MPa, acier selon sa teneur en carbone (jusqu'à environ 800 MPa), fonte 200 MPa fragile. L'acier perd la moitié de sa résistance à 600 °C.
- **Rupture :** brutale pour les matériaux fragiles, par endommagement progressif pour les ductiles.

## Limites connues (ce qui n'est « pas encore ça »)

- **Pas de rotation des solides.** Le basculement est approché par un glissement latéral : il faudrait un vrai corps rigide (angle, moment d'inertie, couple) ou un moteur physique dédié.
- **La stabilité ne voit pas les charges portées.** Elle utilise le centre de gravité de l'objet seul, sans ce qu'il porte.
- **Pas de quantité de mouvement.** Pas de chocs ni de rebonds entre objets, et un impact ne casse rien.
- **Modèle de flexion approché.** La poutre est calculée comme deux consoles partant des appuis : la rupture apparaît près des appuis, et le moment vaut environ deux fois celui d'une poutre encastrée.
- **Pas de pression dans les fluides.** Pas de vases communicants, pas d'expansion des gaz à l'explosion.
- **Stœchiométrie et cinétique non conservées.** Ce sont des probabilités par contact, sans bilan de masse exact.
- **Échelle incohérente.** Le labo de chimie et le banc de flexion partagent la même grille, alors que 10 cm par cellule ne convient pas pour un bécher.
- **Rendu :** la mousse se comporte comme une poudre légère, la flamme du bec Bunsen reste petite et les flammes du potassium sont brèves.
- **Code monolithique.** Environ 1250 lignes de JavaScript dans un seul fichier.

## Pistes pour la suite

1. **Découper le code en modules :** `materials`, `sim/move`, `sim/heat`, `sim/chem`, `sim/rigid`, `sim/neutrons`, `render`, `ui`, `experiments`. Ajouter un bundler léger comme Vite.
2. **Décrire les matières et les réactions dans des tables de données (JSON).** Une réaction se définirait par ses réactifs, sa condition, sa probabilité, sa variation de chaleur et ses produits, à la place des `switch` codés en dur.
3. **Corps rigides avec rotation.** Soit intégrer un moteur 2D (planck.js ou matter.js) pour les solides en gardant l'automate pour les poudres, les liquides et les gaz ; soit écrire un corps rigide maison sur grille (rotation par rééchantillonnage).
4. **Champ de pression** pour les liquides et les gaz : vases communicants, souffle des explosions.
5. **Électricité :** conducteurs, pile, électrolyse de l'eau (production de H₂ et O₂), effet Joule.
6. **Nouvelles expériences guidées :** électrolyse, recristallisation du sel, distillation, combustion du fer, haut fourneau complet jusqu'à l'acier.
7. **Échelle par scène** (mm pour la chimie, cm pour les structures) et un affichage d'unités cohérent.
8. **Performances :** passage en WebGL ou WebGPU pour le rendu, Web Worker pour la simulation.

## Structure du fichier actuel

`index.html` contient, dans l'ordre :

1. **CSS :** jetons de couleur, barre d'outils, feuilles (tableau périodique, carnet, expériences), carte de guide.
2. **HTML :** canevas, lecture sous le curseur, barre d'outils, feuilles.
3. **JS, dans une IIFE :**
   - tables des matières (`ST`, `DENS`, `KC`, `CAP`, `NAME`, `COL`…) ;
   - éléments du tableau périodique ;
   - réactions et défis ;
   - grille et particules ;
   - mouvement (`fall`, `gasMove`) ;
   - chaleur (`conduct`, `trans`) ;
   - chimie (`react`) ;
   - structures (`structure`) ;
   - rendu (calque matière, calque émissif et bloom par sous-échantillonnage) ;
   - scènes et matériel ;
   - interface ;
   - expériences guidées (`EXPS`) ;
   - pinceau.

## Licence

À définir.
