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

## État actuel (v6.2)

### Matières (environ 380 types)

| Famille | Contenu |
|---|---|
| Éléments du tableau périodique (les 118) | chacun avec ses vraies données (masse, fusion, ébullition, masse volumique, électronégativité, nombres d'oxydation) et ses phases accessibles entre −200 et 3000 °C : azote et oxygène liquides, mercure et brome liquides, vapeurs d'iode et de brome, gallium qui fond à 30 °C… Les éléments au-delà du fermium, éphémères, se désintègrent aussitôt posés. |
| Composés | une soixantaine de composés répertoriés (acides chlorhydrique, sulfurique, nitrique, eau régale, ammoniac, méthane, éthanol, sucre, calcaire, chaux, sulfate de cuivre, salpêtre, permanganate, oxydes, sulfures, XeF₂, UF₆…), plus les sels, oxydes et solutions que le jeu construit à la demande à partir des charges des ions |
| Matériaux | sable, pierre, bois, glace, lave, verre, fer, acier, fonte (teneur en carbone suivie par cellule), ciment et béton, plâtre, poudre noire |
| Alliages | bronze, laiton, soudure étain-plomb, électrum, or rose, acier inoxydable, galinstan (liquide à 20 °C), amalgames |
| Gaz | air (avec sa fraction d'O₂), H₂, O₂, CO₂, He, Cl₂, SO₂, vapeur, fumée |

### Matériel et outils

- **Matériel :** bécher, grand bécher, bec Bunsen (on/off), trépied, lests de 100 kg et 1 t.
- **Outils :** main (pousser ou lancer un objet), étincelle, chauffer, refroidir, agitateur, robinet du bec, source de neutrons, gomme.
- **Vues :** normale, thermique, contraintes mécaniques.
- **Vitesse :** pas de temps fixe (30 pas/s à ×1, indépendant de la fréquence de l'écran), ×¼ à ×2 ; pas-à-pas avec le bouton « Pas ▸ » ou la touche N ; touches − et + pour la vitesse.

### Atelier de synthèse

Bouton « Synthèse » : on met des atomes dans un creuset en touchant le tableau périodique, et le jeu dit ce qu'ils donnent. Un composé du catalogue est reconnu quel que soit l'ordre des atomes ; un métal et un anion (simple ou polyatomique : sulfate, nitrate, carbonate, hydroxyde…) donnent un sel si les charges s'équilibrent, sinon le jeu explique pourquoi et propose la formule équilibrée ; deux métaux donnent un alliage s'il est connu ; fer et carbone donnent de l'acier ou de la fonte selon le pourcentage. La fiche affiche l'état à 20 °C, les températures de fusion et d'ébullition, la masse volumique, la masse molaire, le type de liaison d'après la différence d'électronégativité, et comment obtenir le produit par une réaction dans le bac. Les propriétés des sels construits à la demande sont estimées et signalées comme telles. « Prendre en main » ajoute le produit à la catégorie Créations. Le catalogue garde trace de ce qui a été obtenu dans le bac.

### Réactions (64)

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
- **Fission de l'U-235 et du Pu-239** par neutrons, modérée par l'eau ou le carbone, absorbée par le cadmium, le bore, le gadolinium, le samarium, l'europium ou le hafnium. Le californium émet des neutrons.
- **Halogènes :** fluor, chlore, brome et iode sur les métaux, avec une réactivité décroissante dans la colonne ; H₂ + Cl₂ ; Cl₂ qui chasse l'iode de KI ; le fluor qui ronge le verre et oxyde le xénon (XeF₂).
- **Acides :** attaque des métaux selon leur pouvoir réducteur (H₂ ou NO₂ brun), l'eau régale qui dissout l'or, neutralisation, effervescence des carbonates, dilution de l'acide sulfurique, serpent de carbone.
- **Solutions :** une solution saline portée à ébullition laisse cristalliser son sel (le sulfate de cuivre en bleu).
- **Métaux :** combustions colorées (Ca, Sr, Ba, B, Zn…), étincelles du cérium, phosphore blanc qui s'enflamme seul à l'air, alcalino-terreux dans l'eau, Rb et Cs encore plus violents que K, sulfures (Zn + S, Hg + S à froid), réduction des oxydes par le carbone, palladium qui absorbe l'hydrogène, platine catalyseur, magnésium qui brûle dans le CO₂.
- **Alliages et amalgames** par contact de métaux dont l'un est fondu ; dorure au mercure.
- **Chimie minérale :** calcaire → chaux vive → chaux éteinte → calcaire, oxyde de mercure de Lavoisier et Priestley, sulfate de cuivre qui perd et reprend son eau, prise du béton et du plâtre.
- **Gaz :** NH₃ + HCl en fumée blanche, dissolution de l'ammoniac et du chlorure d'hydrogène dans l'eau, synthèse Haber-Bosch sur le fer, combustion du méthane, du CO, de H₂S et de l'éthanol en flamme bleue, poudre noire, permanganate et glycérine.
- **Radioactivité :** le polonium s'échauffe jusqu'à 650 °C, le radium et l'actinium luisent, les éléments éphémères se désintègrent.
- **Décharge dans les gaz rares :** hélium, néon, argon, krypton et xénon luisent de leur couleur sous l'étincelle.

### Scènes et expériences guidées

- **Scènes libres :** Paillasse, Thermite, Réacteur, Banc de flexion, Haut fourneau, Hydrogène.
- **Expériences guidées pas à pas**, avec validation automatique de chaque étape puis l'équation et l'explication : savon, dentifrice d'éléphant, tests de flamme, thermite, réaction en chaîne, l'acier qui flotte sur le mercure, phosphore blanc, fumée de chlorure d'ammonium, bronze, zinc et soufre, acide nitrique et cuivre, or dans l'eau régale, enseignes au néon, cycle de la chaux, serpent de carbone, azote liquide.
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
- **Vitesse en deux dimensions :** chaque cellule de poudre ou de liquide porte une vitesse verticale et une vitesse horizontale. La vitesse limite de chute dépend de la masse volumique (traînée de l'air) : la mousse et les poudres légères tombent lentement. À l'atterrissage, la vitesse de chute devient un élan horizontal ; un liquide qui tombe vite rebondit en gouttelettes. Un liquide garde la direction de son écoulement, rebondit sur les parois (vagues) et transmet son élan au liquide voisin ; l'élan s'amortit selon la viscosité.
- **Talus des poudres :** chaque poudre a un coefficient de frottement. Les grains roulent au bas des pentes et emportent de l'élan : le sable forme un tas d'environ 35 à 40°. Les poudres collantes ou anguleuses (bicarbonate, gravats, charbon, oxydes, mousse) ne glissent que si la pente dépasse 2 pour 1, d'où des tas d'environ 57 à 60°.
- **Projections :** une explosion lance les poudres et les liquides voisins en gerbe, plus vite près du foyer ; un objet qui tombe vite dans un liquide le projette en éclaboussures.
- **Gaz :** poussée d'Archimède calculée avec la loi des gaz parfaits ρ(T) = ρ₀·293/(T+273), ce qui donne la convection de l'air chaud. Les gaz diffusent, et deux gaz déjà mélangés ne se séparent presque pas.

### Thermique

- **Conduction :** schéma explicite entre voisins, avec une conductivité et une capacité relatives par matériau.
- **Changements de phase :** à des seuils réels, avec chaleur latente exprimée en °C équivalents. Par exemple, l'eau a 80 pour la fusion et 540 pour la vaporisation.
- **Carbone dans le fer :** il diffuse vite dans le liquide et lentement dans le solide. Le point de fusion vaut Tf = 1538 − 391·min(C/4,3 ; 1).

### Pression

- **Liquides (vases communicants).** Chaque masse de liquide connexe fait passer, à chaque pas, du liquide de sa surface libre au repos la plus haute vers sa case libre la plus basse, tant que l'écart dépasse une case. Les niveaux d'un tube en U s'égalisent ; une bulle (liquide au-dessus) n'est pas une case libre. La masse est conservée.
- **Gaz (surpression et souffle).** Les réactions qui dégagent brutalement du gaz chaud (hydrogène, potassium, sodium et chlore, thermite, magnésium) déclarent le volume de gaz produit. Il s'ajoute à la poche de gaz qui entoure le foyer, bornée par les solides et les liquides : la surpression vaut volume ajouté / volume de la poche, s'égalise dans toute la poche et pousse chaque paroi mobile selon sa normale (1 atm sur une face de 10 × 10 cm). Elle décroît par pertes et retombe dès que la poche s'ouvre. Autour du foyer, un coup de souffle local repousse aussi la matière meuble et les objets proches.

### Chimie

Les réactions se déclenchent par contact entre voisins, au-delà d'un seuil de température, avec une probabilité donnée et un effet thermique. Les stœchiométries sont simplifiées.

Les réactions d'origine sont codées une à une dans `chem.js`. Les nouvelles passent par `genchem.js`, qui raisonne par familles plutôt que matière par matière : un halogène cherche un métal voisin, un acide un métal, une base ou un carbonate, un métal son comburant ; le produit est calculé à partir des nombres d'oxydation (`saltOf(Z, anion)`), puis créé à la première demande s'il n'existe pas encore. Les phases des éléments et des composés sont reliées par `link()` et passent par la même fonction de changement de phase avec chaleur latente que l'eau.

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
4. **Couplage avec les fluides.** Ligne de flottaison mesurée de part et d'autre du corps ; poussée d'Archimède et traînée appliquées à chaque cellule immergée, à sa position réelle, ce qui donne le couple de redressement. La poudre au repos posée sur un corps, et le liquide au fond d'un récipient, deviennent une masse ajoutée au corps à leur position (masse, centre de gravité, inertie) : la gravité agit dessus et l'énergie est conservée. Une charge appliquée comme force extérieure pompait de l'énergie quand la poudre glissait (effet catapulte). L'air contenu dans la cavité d'un objet (cases vides bordées par lui à gauche, à droite et en dessous) déplace lui aussi du liquide tant qu'il n'est pas noyé : un bécher vide flotte, et la matière déplacée par un objet ne va jamais dans sa propre cavité.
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

La simulation prépare à chaque image cinq textures de la taille de la grille : couleur des solides, émission, liquides et gaz en alpha prémultiplié, et une texture auxiliaire (occupation, chaleur, motif de matière). Le shader de composition ajoute un grain propre à chaque matière (grains de sable, veines de la pierre, fibres du bois, métal brossé, reflets du verre), un relief éclairé par le haut tiré de l'occupation lissée, un ombrage d'ambiance à l'intérieur des tas, des liquides à surface lisse avec reflet et miroitement, des gaz flous, une ondulation de l'air chaud, un halo et une lumière portée par les sources chaudes, puis un tonemapping filmique. Les vues thermique et contraintes restent sans effets. Depuis la v6.2, la grille est plus fine (environ 26 000 cellules au lieu de 14 000 pour la même surface d'écran) et les effets qui adoucissaient l'image (bord des liquides, halo, ondulation de l'air chaud) sont plus discrets, pour une image plus nette.

## Limites connues (ce qui n'est « pas encore ça »)

- **Couplage corps-fluides approché.** Une seule ligne de flottaison par corps. La rupture au choc repose sur la variation de vitesse, pas sur une onde de contrainte.
- **Formes pixelisées en rotation.** Un corps tourné est redessiné sur la grille, avec l'aliasing que cela implique ; une soudure faite pendant qu'un corps bouge peut être perdue.
- **Poudres et corps.** Une poudre au contact d'un objet est soit un appui fixe (si elle repose sur la paillasse), soit une charge ; elle ne pousse pas latéralement un objet enfoui.
- **Modèle de flexion approché.** La poutre est calculée comme deux consoles partant des appuis : la rupture apparaît près des appuis, et le moment vaut environ deux fois celui d'une poutre encastrée.
- **Pression simplifiée.** L'air n'est pas compressible : une branche fermée se remplit comme une branche ouverte. La surpression des gaz ne pousse que les objets, pas les liquides ni les poudres qui bordent la poche.
- **Stœchiométrie et cinétique non conservées.** Ce sont des probabilités par contact, sans bilan de masse exact.
- **Chimie par familles.** Les produits générés prennent le nombre d'oxydation le plus courant du métal ; les sels construits à la demande ont des propriétés estimées (couleur, fusion, densité). Les sels dissous ne sont pas suivis ion par ion : une solution garde le nom du premier sel formé. Les molécules covalentes hors catalogue ne peuvent pas être posées.
- **Décharge électrique figurée.** Les gaz rares luisent parce que l'étincelle les chauffe ; il n'y a pas encore de courant électrique.
- **Échelle incohérente.** Le labo de chimie et le banc de flexion partagent la même grille, alors que 10 cm par cellule ne convient pas pour un bécher.
- **Rendu :** la mousse se comporte comme une poudre légère, la flamme du bec Bunsen reste petite et les flammes du potassium sont brèves. Pas d'ombres portées : la lumière des sources chaudes est diffuse.
- **Poids du fichier.** Rapier embarqué fait passer `index.html` à environ 3,5 Mo.

## Pistes pour la suite

1. **Basculer les réactions d'origine (`chem.js`) dans la chimie par familles** et décrire le catalogue en JSON.
2. **Électricité :** conducteurs, pile, électrolyse de l'eau (production de H₂ et O₂), effet Joule.
3. **Nouvelles expériences guidées :** électrolyse, recristallisation du sel, distillation, combustion du fer, haut fourneau complet jusqu'à l'acier, levier ou catapulte avec les corps rigides.
4. **Échelle par scène** (mm pour la chimie, cm pour les structures) et un affichage d'unités cohérent.
5. **Performances :** simulation dans un Web Worker ; automate en compute shader WebGPU.
6. **Fluides et solides unifiés (MLS-MPM sur WebGPU)** pour une vraie mécanique des fluides, au prix d'une réécriture du cœur.

## Structure du code

| Fichier | Rôle |
|---|---|
| `dev.html`, `src/style.css` | page et styles |
| `src/main.js` | démarrage, dimensionnement, boucle à pas de temps fixe |
| `src/materials.js`, `src/elements.js`, `src/names.js` | tables des matières (et `addMat` pour en ajouter), tableau périodique, noms affichés |
| `src/chem/data.js` | données des 118 éléments |
| `src/chem/formula.js` | lecture des formules, nomenclature des composés ioniques |
| `src/chem/registry.js` | création des matières des éléments, composés et alliages ; produits construits à la demande |
| `src/synth.js` | atelier de synthèse et catalogue |
| `src/reactions.js` | catalogue des réactions et défis, suivi des observations |
| `src/grid.js` | état de la grille et utilitaires de voisinage |
| `src/sim/step.js` | un pas complet |
| `src/sim/move.js`, `heat.js`, `chem.js`, `genchem.js` | mouvement des poudres, liquides et gaz ; chaleur et changements de phase ; chimie d'origine ; chimie par familles |
| `src/sim/structure.js` | résistance des matériaux |
| `src/sim/rigid.js` | corps rigides Rapier et couplage avec la grille |
| `src/sim/pressure.js`, `src/sim/blast.js` | vases communicants ; surpression des gaz et souffle des explosions |
| `src/sim/particles.js` | neutrons et étincelles |
| `src/render/buffers.js`, `src/render/gl.js` | textures de la grille et rendu WebGL2 (repli 2D sans WebGL2) |
| `src/scenes.js`, `src/experiments.js` | scènes, matériel, expériences guidées |
| `src/ui.js`, `src/brush.js`, `src/hooks.js`, `src/dom.js` | interface, pinceau, liens entre modules |

## Licence

À définir.
