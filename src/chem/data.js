// Données des 118 éléments.
// Champs : Z | nom | masse atomique | famille | fusion (°C) | ébullition (°C) | masse volumique (g/cm³, g/L pour les gaz)
//          | couleur | électronégativité de Pauling | nombres d'oxydation usuels (le premier sert par défaut)
//          | radioactivité (0 stable, 1 faible, 2 forte, 3 éphémère) | forme dans le bac (b bloc, p poudre) | description
// Pour les éléments au-delà du fermium, les propriétés sont des estimations : seuls quelques atomes ont été produits.
const RAW = `
1|Hydrogène|1,008|nm|-259|-253|0,084|#c8dcff|2,20|1|0||Gaz le plus léger. Brûle avec l'oxygène en donnant de l'eau.
2|Hélium|4,003|nob|-272|-269|0,166|#ffdcc8|0|0|0||Gaz inerte, sept fois plus léger que l'air. Ne réagit avec rien. Sous décharge électrique il luit en rose orangé.
3|Lithium|6,94|alc|180|1342|0,534|#d6d4de|0,98|1|0|p|Métal le plus léger (0,53 g/cm³), il flotte sur l'eau et réagit doucement. Flamme rouge carmin.
4|Béryllium|9,012|alt|1287|2469|1,85|#b8bfc4|1,57|2|0|p|Métal léger et rigide, transparent aux rayons X. Ses poussières sont très toxiques. Ne réagit pas avec l'eau.
5|Bore|10,81|mtd|2076|3927|2,34|#4a3a32|2,04|3|0|p|Métalloïde brun noir, très dur. Brûle avec une flamme verte vive. Absorbe fortement les neutrons (bore 10).
6|Carbone|12,011|nm|3550|4827|2,27|#2c2a2a|2,55|4|0|p|Charbon. Brûle au-delà de 700 °C, réduit les oxydes métalliques et ralentit les neutrons.
7|Azote|14,007|nm|-210|-196|1,165|#b0c4e8|3,04|3|0||78 % de l'air. Très peu réactif. Refroidi sous −196 °C il devient l'azote liquide. Sous décharge électrique il luit en violet rosé.
8|Oxygène|15,999|nm|-218|-183|1,33|#78aaff|3,44|2|0||Comburant : il entretient et accélère les combustions. Liquide, il est bleu pâle (−183 °C).
9|Fluor|18,998|hal|-220|-188|1,58|#e8e89a|3,98|1|0||Le plus réactif de tous les éléments : il attaque presque tout, y compris le verre et l'eau, et fait brûler les métaux à froid. Il oxyde même le xénon.
10|Néon|20,18|nob|-249|-246|0,839|#ffb0a0|0|0|0||Gaz inerte des enseignes lumineuses : sous décharge électrique il luit en rouge orangé. Touchez-le avec l'outil Étincelle.
11|Sodium|22,99|alc|98|883|0,971|#cecec6|0,93|1|0|p|Métal mou qui flotte et file à la surface de l'eau en dégageant de l'hydrogène. Flamme jaune.
12|Magnésium|24,305|alt|650|1090|1,738|#cacED4|1,31|2|0|p|Brûle au-delà de 650 °C avec une lumière blanche aveuglante, même dans le CO₂. Sert d'allumeur pour la thermite.
13|Aluminium|26,98|pt|660|2519|2,70|#bac0ca|1,61|3|0|p|En poudre mélangé à de la rouille, il forme la thermite qui atteint 2500 °C.
14|Silicium|28,085|mtd|1414|3265|2,33|#6a7484|1,90|4|0|p|Métalloïde gris bleuté, base des puces électroniques et des panneaux solaires. Avec l'oxygène il forme la silice (sable).
15|Phosphore|30,974|nm|44|280|1,82|#f2ecc8|2,19|5,3|0|p|Phosphore blanc : s'enflamme seul à l'air vers 34 °C en fumant blanc. On le conserve sous l'eau. Luit dans le noir en s'oxydant.
16|Soufre|32,06|nm|115|445|2,07|#ecd43a|2,58|2,4,6|0|p|Brûle avec une flamme bleue en donnant du dioxyde de soufre. Se combine à chaud avec la plupart des métaux.
17|Chlore|35,45|hal|-101|-34|2,95|#b4e15a|3,16|1|0||Gaz vert pâle, toxique, plus dense que l'air. Avec le sodium il donne du sel dans un flash jaune.
18|Argon|39,95|nob|-189|-186|1,66|#d8c8ff|0|0|0||Gaz inerte, 1 % de l'air. Protège les soudures de l'oxydation. Sous décharge il luit en violet lavande.
19|Potassium|39,10|alc|63|759|0,862|#bcc2ce|0,82|1|0|p|Plus réactif que le sodium : il s'enflamme spontanément sur l'eau. Flamme lilas.
20|Calcium|40,078|alt|842|1484|1,55|#e6e2d8|1,00|2|0|p|Métal des os et du calcaire. Réagit avec l'eau en dégageant de l'hydrogène et en donnant de la chaux éteinte. Flamme rouge orangé.
21|Scandium|44,956|tr|1541|2836|2,99|#d6d6d0|1,36|3|0|b|Métal léger, ajouté à l'aluminium des cadres de vélo et d'avion.
22|Titane|47,867|tr|1668|3287|4,506|#9ea4ac|1,54|4|0|b|Aussi résistant que l'acier pour 45 % de masse en moins, et inoxydable. Brûle dans l'oxygène pur en gerbes blanches.
23|Vanadium|50,94|tr|1910|3407|6,0|#a8aeb8|1,63|5,4|0|b|Durcit les aciers à outils. Ses composés prennent quatre couleurs selon son degré d'oxydation.
24|Chrome|51,996|tr|1907|2671|7,19|#c8ccd4|1,66|3,6|0|b|Métal brillant et dur. Avec plus de 10,5 % de chrome, l'acier devient inoxydable.
25|Manganèse|54,938|tr|1246|2061|7,21|#a8a29a|1,55|2,4,7|0|b|Indispensable à l'acier. Son oxyde MnO₂ catalyse la décomposition de l'eau oxygénée.
26|Fer|55,845|tr|1538|2862|7,87|#b0b6c0|1,83|3,2|0|b|Fond à 1538 °C. Avec du carbone, il donne l'acier puis la fonte.
27|Cobalt|58,933|tr|1495|2927|8,90|#8a96a8|1,88|2,3|0|b|Métal magnétique. Ses composés colorent le verre en bleu profond.
28|Nickel|58,693|tr|1455|2913|8,908|#b8b4a6|1,91|2|0|b|Métal magnétique, inoxydable, présent dans l'inox et les pièces de monnaie. Ses sels sont verts.
29|Cuivre|63,55|tr|1085|2562|8,96|#cc7242|1,90|2,1|0|b|Excellent conducteur thermique. Chauffé dans une flamme, il la colore en vert. Attaqué par l'acide nitrique.
30|Zinc|65,38|tr|420|907|7,14|#b4bcc4|1,65|2|0|p|En poudre, il réagit violemment avec le soufre. Protège l'acier de la rouille (galvanisation). Attaqué par les acides.
31|Gallium|69,723|pt|29,8|2400|5,91|#c8ccd4|1,81|3|0|b|Fond à 29,8 °C : il fond dans la main. Mêlé à l'indium et l'étain, il reste liquide à température ambiante.
32|Germanium|72,63|mtd|938|2833|5,323|#8c9298|2,01|4|0|p|Métalloïde des premiers transistors (1947) et des fibres optiques.
33|Arsenic|74,92|mtd|615|615|5,727|#6e7076|2,18|3,5|0|p|Métalloïde gris, très toxique. Se sublime à 615 °C sans fondre et brûle en sentant l'ail.
34|Sélénium|78,97|nm|221|685|4,81|#5a5458|2,55|2,4|0|p|Sa conductivité augmente à la lumière : il a servi aux photocopieurs. Brûle avec une flamme bleue.
35|Brome|79,904|hal|-7,2|58,8|3,10|#8a2a12|2,96|1|0||Seul non-métal liquide à 20 °C, rouge brun, qui émet des vapeurs suffocantes. Réagit vivement avec les métaux alcalins.
36|Krypton|83,80|nob|-157|-153|3,48|#e8f0ff|3,00|0|0||Gaz rare. Sous décharge il luit en blanc bleuté. Il a défini le mètre de 1960 à 1983.
37|Rubidium|85,468|alc|39,3|688|1,532|#c8c4c0|0,82|1|0|p|S'enflamme à l'air et explose dans l'eau. Flamme rouge violacé. Sert aux horloges atomiques.
38|Strontium|87,62|alt|777|1377|2,64|#e0d8c0|0,95|2|0|p|Colore les flammes en rouge écarlate : c'est le rouge des feux d'artifice. Réagit avec l'eau.
39|Yttrium|88,906|tr|1526|2930|4,472|#c4c8cc|1,22|3|0|b|Entre dans les supraconducteurs YBCO et les luminophores rouges des écrans.
40|Zirconium|91,224|tr|1855|4409|6,52|#b6bac0|1,33|4|0|b|Transparent aux neutrons : il gaine le combustible des réacteurs. Brûle en gerbes blanches.
41|Niobium|92,906|tr|2477|4744|8,57|#9aa0b4|1,6|5|0|b|Ses alliages supraconducteurs forment les aimants des IRM et du LHC.
42|Molybdène|95,95|tr|2623|4639|10,28|#a4a8ae|2,16|6,4|0|b|Garde sa résistance à haute température : aciers rapides, résistances de four.
43|Technétium|(98)|tr|2157|4265|11,5|#a8acb4|1,9|7,4|1|b|Premier élément artificiel (1937). Tous ses isotopes sont radioactifs ; le ⁹⁹ᵐTc sert à l'imagerie médicale.
44|Ruthénium|101,07|tr|2334|4150|12,45|#b0b4b8|2,2|4|0|b|Métal du groupe du platine, très dur, utilisé dans les contacts électriques et les catalyseurs.
45|Rhodium|102,91|tr|1964|3695|12,41|#c4c8cc|2,28|3|0|b|Métal le plus cher, réfléchissant et inaltérable. Catalyse la dépollution des pots catalytiques.
46|Palladium|106,42|tr|1555|2963|12,023|#c8c4bc|2,20|2|0|b|Absorbe jusqu'à 900 fois son volume d'hydrogène, et le relâche quand on le chauffe.
47|Argent|107,87|tr|962|2162|10,49|#dcdee2|1,93|1|0|b|Meilleur conducteur de l'électricité et de la chaleur. Noircit au contact du soufre. Attaqué par l'acide nitrique.
48|Cadmium|112,41|tr|321|767|8,65|#989eaa|1,69|2|0|b|Absorbe très fortement les neutrons lents : on en fait des barres de contrôle. Son sulfure CdS est jaune vif.
49|Indium|114,82|pt|157|2072|7,31|#b8b8c8|1,78|3|0|b|Métal si mou qu'on le raye à l'ongle. Son oxyde dopé à l'étain rend les écrans tactiles conducteurs et transparents.
50|Étain|118,71|pt|232|2602|7,287|#c4c8cc|1,96|2,4|0|b|Fond à 232 °C. Avec le cuivre il donne le bronze, avec le plomb la soudure.
51|Antimoine|121,76|mtd|631|1587|6,697|#9ca0a8|2,05|3,5|0|p|Métalloïde cassant qui durcit le plomb des batteries. Son sulfure servait de khôl.
52|Tellure|127,60|mtd|450|988|6,24|#8c8e94|2,1|2,4|0|p|Métalloïde rare des panneaux solaires CdTe. Ses composés donnent une haleine d'ail.
53|Iode|126,90|hal|114|184|4,93|#3a2a4a|2,66|1|0|p|Cristaux noir violet qui se subliment en vapeur violette dès qu'on les chauffe. Antiseptique.
54|Xénon|131,29|nob|-112|-108|5,46|#c8d0ff|2,6|2|0||Gaz rare des phares au xénon : sous décharge il luit en bleu. Premier gaz noble combiné (1962) : avec le fluor à chaud il donne XeF₂.
55|Césium|132,91|alc|28,5|671|1,93|#e0c070|0,79|1|0|p|Métal doré qui fond à 28,5 °C. Le plus électropositif : il explose au contact de l'eau. Définit la seconde.
56|Baryum|137,33|alt|727|1845|3,51|#c8ccc0|0,89|2|0|p|Colore les flammes en vert pomme. Réagit avec l'eau. Son sulfate opacifie les radios de l'estomac.
57|Lanthane|138,91|lan|920|3464|6,162|#c4c6c4|1,10|3|0|b|Premier des lanthanides. Entre dans les verres d'objectif et les batteries NiMH.
58|Cérium|140,12|lan|795|3443|6,77|#c0c2bc|1,12|3,4|0|b|Pyrophorique : frotté ou chauffé il projette des étincelles. C'est la pierre des briquets (ferrocérium).
59|Praséodyme|140,91|lan|935|3520|6,77|#bcc4bc|1,13|3|0|b|Colore les verres en vert jaune. Lunettes des souffleurs de verre.
60|Néodyme|144,24|lan|1024|3074|7,01|#c0c0c8|1,14|3|0|b|Les aimants néodyme-fer-bore sont les plus puissants : moteurs, éoliennes, disques durs.
61|Prométhium|(145)|lan|1042|3000|7,26|#c4c8c0|1,13|3|1|b|Seul lanthanide radioactif. Peintures lumineuses et piles atomiques.
62|Samarium|150,36|lan|1072|1794|7,52|#c4c4bc|1,17|3|0|b|Aimants samarium-cobalt résistants à la chaleur. Absorbe bien les neutrons.
63|Europium|151,96|lan|822|1529|5,24|#c8c4c8|1,2|3,2|0|b|S'oxyde vite à l'air. Donne le rouge des écrans et la fluorescence anti-contrefaçon des billets d'euro.
64|Gadolinium|157,25|lan|1312|3273|7,90|#bcc0c4|1,2|3|0|b|Le plus grand absorbeur de neutrons thermiques. Produit de contraste des IRM.
65|Terbium|158,93|lan|1356|3230|8,23|#c0c4c0|1,2|3|0|b|Luminophore vert des écrans et lampes fluorescentes.
66|Dysprosium|162,50|lan|1407|2567|8,55|#c4c4c0|1,22|3|0|b|Garde aux aimants néodyme leur force à chaud.
67|Holmium|164,93|lan|1461|2720|8,80|#c4c8c4|1,23|3|0|b|Moment magnétique record. Lasers chirurgicaux.
68|Erbium|167,26|lan|1529|2868|9,07|#c8c4c4|1,24|3|0|b|Les fibres optiques dopées à l'erbium amplifient les signaux d'Internet.
69|Thulium|168,93|lan|1545|1950|9,32|#c4c8c8|1,25|3|0|b|Le plus rare des lanthanides stables. Sources de rayons X portables.
70|Ytterbium|173,05|lan|824|1196|6,90|#c8c8c4|1,1|3,2|0|b|Horloges optiques parmi les plus précises au monde.
71|Lutécium|174,97|lan|1652|3402|9,84|#c4c4c8|1,27|3|0|b|Dernier des lanthanides. Cristaux des scanners TEP.
72|Hafnium|178,49|tr|2233|4603|13,31|#a8acb0|1,3|4|0|b|Absorbe les neutrons : barres de contrôle des réacteurs de sous-marins.
73|Tantale|180,95|tr|3017|5458|16,69|#8e94a6|1,5|5|0|b|Inattaquable par les acides, biocompatible. Condensateurs des téléphones.
74|Tungstène|183,84|tr|3422|5555|19,25|#9ca0a4|2,36|6|0|b|Plus haut point de fusion de tous les métaux (3422 °C) : filaments d'ampoule. Dans le bac il ne fond jamais.
75|Rhénium|186,21|tr|3186|5596|21,02|#a4a8ae|1,9|7,4|0|b|Un des éléments les plus rares. Superalliages des aubes de turbine.
76|Osmium|190,23|tr|3033|5012|22,59|#8ca0b8|2,2|4|0|b|Élément le plus dense : 22,6 g/cm³, deux fois le plomb. Reflet bleuté.
77|Iridium|192,22|tr|2446|4428|22,56|#d0d4d8|2,20|4,3|0|b|Le métal le plus résistant à la corrosion. Une couche riche en iridium marque la chute de l'astéroïde des dinosaures.
78|Platine|195,08|tr|1768|3825|21,45|#dcdcd8|2,28|2,4|0|b|Inaltérable, il ne se dissout que dans l'eau régale. Catalyseur : l'hydrogène s'y enflamme à froid au contact de l'air.
79|Or|196,97|tr|1064|2856|19,30|#e8b830|2,54|3,1|0|b|Ne s'oxyde jamais. Seule l'eau régale (acides nitrique et chlorhydrique) le dissout. Le mercure le dissout en amalgame.
80|Mercure|200,59|tr|-38,8|357|13,534|#c8ccd4|2,00|2,1|0||Seul métal liquide à 20 °C, si dense que l'acier y flotte. Ses vapeurs sont toxiques. Chauffé à l'air il donne l'oxyde rouge de Lavoisier.
81|Thallium|204,38|pt|304|1473|11,85|#a4a8ac|1,62|1,3|0|b|Très toxique, autrefois mort-aux-rats. Colore la flamme en vert.
82|Plomb|207,2|pt|327|1749|11,34|#6e7480|2,33|2,4|0|b|Mou, dense et fond à 327 °C. Arrête les rayons X et gamma. Avec l'étain il donne la soudure.
83|Bismuth|208,98|pt|271|1564|9,78|#d4b8c8|2,02|3|0|b|Métal rosé dont les cristaux en escalier se couvrent d'irisations. Il se dilate en se solidifiant, comme l'eau.
84|Polonium|(209)|pt|254|962|9,2|#b0a8a0|2,0|4,2|2|b|Découvert par Marie et Pierre Curie. Si radioactif qu'un gramme s'échauffe à plus de 500 °C tout seul.
85|Astate|(210)|hal|302|337|6,4|#3a3438|2,2|1|3|p|L'élément naturel le plus rare : moins d'un gramme dans toute l'écorce terrestre. Demi-vie de 8 heures.
86|Radon|(222)|nob|-71|-62|9,73|#e0ffd0|2,2|0|2|p|Gaz rare radioactif, le plus dense des gaz. S'accumule dans les caves des régions granitiques.
87|Francium|(223)|alc|27|677|1,87|#c0b0a0|0,7|1|3|p|Demi-vie de 22 minutes : on n'en a jamais vu un morceau visible. Dans le bac il se désintègre vite.
88|Radium|(226)|alt|700|1737|5,5|#e8ece0|0,9|2|2|p|Découvert par les Curie. Luit d'une lueur bleu vert et reste plus chaud que son entourage.
89|Actinium|(227)|act|1050|3200|10,07|#c8ccd4|1,1|3|2|b|Si radioactif qu'il luit en bleu dans le noir.
90|Thorium|232,04|act|1750|4788|11,72|#9ca0a4|1,3|4|1|b|Faiblement radioactif, trois fois plus abondant que l'uranium. Combustible possible de futurs réacteurs.
91|Protactinium|231,04|act|1572|4000|15,37|#a4a8ac|1,5|5|1|b|Rare et radioactif, il apparaît dans la désintégration de l'uranium 235.
92|Uranium 235|235,04|act|1132|4131|19,1|#4e6246|1,38|6,4|1|b|Fissile : un neutron lent le casse en deux en libérant ~200 MeV et 2 ou 3 neutrons. L'eau ralentit les neutrons et favorise la fission.
93|Neptunium|(237)|act|644|3902|20,45|#a8acb0|1,36|5|1|b|Premier élément transuranien, découvert en 1940.
94|Plutonium 239|(239)|act|640|3228|19,84|#8c9094|1,28|4|2|b|Fissile comme l'uranium 235, et plus facilement : sa masse critique est trois fois plus faible. Il est tiède au toucher.
95|Américium|(243)|act|1176|2607|12,0|#c8ccd0|1,3|3|2|b|Ionise l'air des détecteurs de fumée.
96|Curium|(247)|act|1340|3110|13,51|#b8bcc0|1,3|3|2|b|Nommé en l'honneur des Curie. Source d'énergie des rovers martiens (spectromètres).
97|Berkélium|(247)|act|986|2627|14,78|#b4b8bc|1,3|3|2|b|Produit au compte-gouttes à Berkeley. Sert de cible pour fabriquer des éléments plus lourds.
98|Californium|(251)|act|900|1470|15,1|#b0b4b8|1,3|3|2|b|Le californium 252 émet spontanément des neutrons : source pour démarrer les réacteurs.
99|Einsteinium|(252)|act|860|996|8,84|#b8bcc0|1,3|3|3|p|Découvert dans les retombées de la première bombe H (1952). Demi-vie de 472 jours, mais il se détruit par sa propre radioactivité.
100|Fermium|(257)|act|1527|—|9,7|#b0b4b8|1,3|3|3|p|Élément synthétique. Jamais isolé en quantité visible.
101|Mendélévium|(258)|act|827|—|10,3|#b0b4b8|1,3|3|3|p|Nommé en l'honneur de Mendeleïev, l'inventeur du tableau périodique.
102|Nobélium|(259)|act|827|—|9,9|#b0b4b8|1,3|2|3|p|Nommé en l'honneur d'Alfred Nobel. Quelques atomes seulement.
103|Lawrencium|(266)|act|1627|—|15,6|#b0b4b8|1,3|3|3|p|Dernier des actinides.
104|Rutherfordium|(267)|sh|2100|—|23|#a8acb0|0|4|3|p|Élément synthétique : seuls quelques atomes ont été produits. Propriétés estimées.
105|Dubnium|(268)|sh|—|—|29|#a8acb0|0|5|3|p|Nommé d'après Doubna, en Russie. Quelques atomes, propriétés estimées.
106|Seaborgium|(269)|sh|—|—|35|#a8acb0|0|6|3|p|Nommé en l'honneur de Glenn Seaborg. Quelques atomes, propriétés estimées.
107|Bohrium|(270)|sh|—|—|37|#a8acb0|0|7|3|p|Nommé en l'honneur de Niels Bohr. Quelques atomes, propriétés estimées.
108|Hassium|(277)|sh|—|—|41|#a8acb0|0|8|3|p|Serait l'élément le plus dense de tous (estimé à 41 g/cm³). Quelques atomes.
109|Meitnérium|(278)|sh|—|—|37|#a8acb0|0|3|3|p|Nommé en l'honneur de Lise Meitner, qui expliqua la fission. Quelques atomes.
110|Darmstadtium|(281)|sh|—|—|34|#a8acb0|0|2|3|p|Nommé d'après Darmstadt. Quelques atomes, propriétés estimées.
111|Roentgenium|(282)|sh|—|—|28|#a8acb0|0|3|3|p|Nommé en l'honneur de Röntgen. Quelques atomes, propriétés estimées.
112|Copernicium|(285)|sh|—|—|14|#a8acb0|0|2|3|p|Serait un métal volatil, peut-être liquide ou gazeux. Quelques atomes.
113|Nihonium|(286)|sh|—|—|16|#a8acb0|0|1|3|p|Premier élément découvert au Japon (2004). Quelques atomes.
114|Flérovium|(289)|sh|—|—|11|#a8acb0|0|2|3|p|Pourrait être presque aussi inerte qu'un gaz noble. Quelques atomes.
115|Moscovium|(290)|sh|—|—|13|#a8acb0|0|1|3|p|Nommé d'après la région de Moscou. Quelques atomes.
116|Livermorium|(293)|sh|—|—|12|#a8acb0|0|2|3|p|Nommé d'après le laboratoire de Livermore. Quelques atomes.
117|Tennesse|(294)|sh|—|—|7|#a8acb0|0|1|3|p|Nommé d'après le Tennessee. Quelques atomes.
118|Oganesson|(294)|sh|—|—|5|#a8acb0|0|0|3|p|Dernier élément connu (2002) : cinq atomes observés en tout. Rangé avec les gaz nobles, il serait solide.
`;
const num = s => s === '—' ? null : parseFloat(s.replace(',', '.'));
export const EDATA = {};
for (const line of RAW.trim().split('\n')) {
  const [z, n, m, c, tf, tb, rho, col, en, val, rad, form, info] = line.split('|');
  EDATA[+z] = {
    z: +z, n, m, c, tf: num(tf), tb: num(tb), rho: num(rho),
    col: [1, 3, 5].map(k => parseInt(col.slice(k, k + 2), 16)),
    en: num(en), val: val.split(',').map(Number), rad: +rad, form, info,
  };
}
// masse molaire numérique (pour les gaz et les proportions)
export const molar = z => parseFloat(EDATA[z].m.replace(/[()]/g, '').replace(',', '.'));
