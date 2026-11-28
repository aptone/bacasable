# Labo de particules

Bac à sable de particules 2D dans le navigateur, dans l'esprit de *Sandbox Particle World*, mais avec une physique et une chimie plus réalistes : température et conduction, changements de phase avec chaleur latente, densités réelles, réactions chimiques avec leurs vraies équations, résistance des matériaux et fission nucléaire.

Les solides sont de vrais corps rigides (moteur [Rapier](https://rapier.rs)) : ils tournent, basculent, flottent, se percutent et se brisent. Le rendu passe par WebGL2. L'application fonctionne sur PC (souris, clavier) et sur mobile (tactile).

## Lancer

Ouvrir `index.html` dans un navigateur récent. C'est la version construite : un seul fichier autonome (Rapier compris, environ 3,5 Mo) qui marche aussi hors ligne ; seules les polices Google (Space Grotesk, IBM Plex Mono) sont alors remplacées par des polices système.

GitHub Pages : *Settings → Pages → Deploy from a branch → `main` / root*. Le site sert ce même `index.html`.

## Développer

```
npm install
npm run dev     # serveur de développement sur dev.html, rechargement à chaud
npm run build   # reconstruit index.html (à committer)
npm run lint    # ESLint
```

La source est `dev.html` + `src/`. Ne pas modifier `index.html` à la main : il est régénéré par `npm run build`.

Dans la console du navigateur, `__lab.perf` donne le temps moyen d'un pas de simulation et d'une image (en ms), et `__lab.rigidStats()` le nombre de corps rigides et de corps éveillés.

## État actuel (v5)

### Matières (49 types)

| Famille | Contenu |
|---|---|
| Éléments du tableau périodique (15 actifs sur 118) | H, He, Li, C, O, Na, Mg, Al, S, Cl, K, Fe, Cu, Cd, U-235 |
| Composés | eau, eau oxygénée colorée, iodure de potassium, bicarbonate, vinaigre, soude caustique, rouille Fe₂O₃, sel, CO₂, huile, savon, glycérine |
| Matériaux | sable, pierre, bois, glace, lave, verre, fer, acier, fonte (teneur en carbone suivie par cellule) |
| Gaz | air (avec sa fraction d'O₂), H₂, O₂, CO₂, He, Cl₂, SO₂, vapeur, fumée |

### Matériel et outils

- **Matériel :** bécher, grand bécher, bec Bunsen (on/off), trépied, lests de 100 kg et 1 t.
- **Outils :** main (pousser ou lancer un objet), étincelle, chauffer, refroidir, agitateur, robinet du bec, source de neutrons, gomme.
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

### Corps rigides (Rapier)

Chaque objet solide (cellules connexes de même identifiant : un trait de pinceau, un bécher, un lest…) est un corps Rapier avec position, angle, vitesse et rotation. Il reste aussi « tamponné » dans la grille, ce qui permet à la chaleur, à la chimie, à la résistance des matériaux et au rendu de continuer à travailler cellule par cellule. À chaque pas :

1. **Relecture.** La grille rend au corps les cellules modifiées (température, carbone, type). Une cellule fondue, brûlée, rompue ou gommée est retirée ; si le corps se retrouve en plusieurs morceaux, chacun devient un corps séparé qui garde la vitesse de l'original.
2. **Conversion.** Les nouveaux solides deviennent des corps. Un trait de pinceau en cours n'est converti qu'au relâchement ; s'il touche un corps de même matière, il s'y soude.
3. **Terrain.** La paillasse et les poudres qui reposent sur elle par une colonne continue forment un terrain fixe (voxels Rapier, par blocs de 16 × 16, reconstruits seulement là où ils ont changé). Une poudre posée sur un objet pèse sur lui au lieu de le bloquer.
4. **Couplage avec les fluides.** Ligne de flottaison mesurée de part et d'autre du corps ; poussée d'Archimède et traînée appliquées à chaque cellule immergée, à sa position réelle, ce qui donne le couple de redressement. La poudre au repos posée sur un corps, et le liquide au fond d'un récipient, deviennent une masse ajoutée au corps à leur position (masse, centre de gravité, inertie) : la gravité agit dessus et l'énergie est conservée. Une charge appliquée comme force extérieure pompait de l'énergie quand la poudre glissait (effet catapulte).
5. **Pas Rapier.** Gravité identique à celle des poudres, collisions entre objets avec détection continue, mise en sommeil des objets au repos.
6. **Chocs.** Un matériau fragile (verre, glace, pierre, fonte) dont la vitesse change brutalement casse du côté de l'impact, d'autant plus que le choc est violent.
7. **Retamponnage.** Un corps qui a bougé est effacé puis redessiné à sa nouvelle position et à son nouvel angle. La matière qu'il occupe (liquide, poudre, gaz) est repoussée vers la case libre la plus proche à travers le fluide : la masse est conservée et le niveau monte.

### Résistance des matériaux

- **Échelle :** 1 cellule = 10 cm, avec 10 cm de profondeur. Les charges suivent un chemin vers les appuis.
- **Flexion :** moment cumulé le long du chemin, σ = 6M/(b·t²) par section verticale.
- **Compression :** dans les appuis, avec une diffusion de la charge à 45°.
- **Résistances réelles :** pierre 15 MPa, bois 40 MPa, verre 45 MPa, acier selon sa teneur en carbone (jusqu'à environ 800 MPa), fonte 200 MPa fragile. L'acier perd la moitié de sa résistance à 600 °C.
- **Rupture :** brutale pour les matériaux fragiles, par endommagement progressif pour les ductiles.

### Rendu (WebGL2)

La simulation prépare à chaque image cinq textures de la taille de la grille : couleur des solides, émission, liquides et gaz en alpha prémultiplié, et une texture auxiliaire (occupation, chaleur, motif de matière). Le shader de composition ajoute un grain propre à chaque matière (grains de sable, veines de la pierre, fibres du bois, métal brossé, reflets du verre), un relief éclairé par le haut tiré de l'occupation lissée, un ombrage d'ambiance à l'intérieur des tas, des liquides à surface lisse avec reflet et miroitement, des gaz flous, une ondulation de l'air chaud, un halo et une lumière portée par les sources chaudes, puis un tonemapping filmique. Les vues thermique et contraintes restent sans effets.

## Limites connues (ce qui n'est « pas encore ça »)

- **Couplage corps-fluides approché.** Une seule ligne de flottaison par corps ; l'air enfermé dans un récipient n'est pas compté, donc un bécher vide coule au lieu de flotter. La rupture au choc repose sur la variation de vitesse, pas sur une onde de contrainte.
- **Formes pixelisées en rotation.** Un corps tourné est redessiné sur la grille, avec l'aliasing que cela implique ; une soudure faite pendant qu'un corps bouge peut être perdue.
- **Poudres et corps.** Une poudre au contact d'un objet est soit un appui fixe (si elle repose sur la paillasse), soit une charge ; elle ne pousse pas latéralement un objet enfoui.
- **Modèle de flexion approché.** La poutre est calculée comme deux consoles partant des appuis : la rupture apparaît près des appuis, et le moment vaut environ deux fois celui d'une poutre encastrée.
- **Pas de pression dans les fluides.** Pas de vases communicants, pas d'expansion des gaz à l'explosion.
- **Stœchiométrie et cinétique non conservées.** Ce sont des probabilités par contact, sans bilan de masse exact.
- **Échelle incohérente.** Le labo de chimie et le banc de flexion partagent la même grille, alors que 10 cm par cellule ne convient pas pour un bécher.
- **Rendu :** la mousse se comporte comme une poudre légère, la flamme du bec Bunsen reste petite et les flammes du potassium sont brèves. Pas d'ombres portées : la lumière des sources chaudes est diffuse.
- **Poids du fichier.** Rapier embarqué fait passer `index.html` à environ 3,5 Mo.

## Pistes pour la suite

1. **Décrire les matières et les réactions dans des tables de données (JSON).** Une réaction se définirait par ses réactifs, sa condition, sa probabilité, sa variation de chaleur et ses produits, à la place des `switch` codés en dur.
2. **Champ de pression** pour les liquides et les gaz : vases communicants, souffle des explosions qui projette les corps.
3. **Électricité :** conducteurs, pile, électrolyse de l'eau (production de H₂ et O₂), effet Joule.
4. **Nouvelles expériences guidées :** électrolyse, recristallisation du sel, distillation, combustion du fer, haut fourneau complet jusqu'à l'acier, levier ou catapulte avec les corps rigides.
5. **Échelle par scène** (mm pour la chimie, cm pour les structures) et un affichage d'unités cohérent.
6. **Performances :** simulation dans un Web Worker ; automate en compute shader WebGPU.
7. **Fluides et solides unifiés (MLS-MPM sur WebGPU)** pour une vraie mécanique des fluides, au prix d'une réécriture du cœur.

## Structure du code

| Fichier | Rôle |
|---|---|
| `dev.html`, `src/style.css` | page et styles |
| `src/main.js` | démarrage, dimensionnement, boucle à pas de temps fixe |
| `src/materials.js`, `src/elements.js`, `src/names.js` | tables des matières, tableau périodique, noms affichés |
| `src/reactions.js` | catalogue des réactions et défis, suivi des observations |
| `src/grid.js` | état de la grille et utilitaires de voisinage |
| `src/sim/step.js` | un pas complet |
| `src/sim/move.js`, `heat.js`, `chem.js` | mouvement des poudres, liquides et gaz ; chaleur et changements de phase ; chimie |
| `src/sim/structure.js` | résistance des matériaux |
| `src/sim/rigid.js` | corps rigides Rapier et couplage avec la grille |
| `src/sim/particles.js` | neutrons et étincelles |
| `src/render/buffers.js`, `src/render/gl.js` | textures de la grille et rendu WebGL2 (repli 2D sans WebGL2) |
| `src/scenes.js`, `src/experiments.js` | scènes, matériel, expériences guidées |
| `src/ui.js`, `src/brush.js`, `src/hooks.js`, `src/dom.js` | interface, pinceau, liens entre modules |

## Licence

À définir.
