# Muscu Lgrs : bilan détaillé des modifications (2 décembre 2026)

Versions comparées : avant = commit 3d46e47, après = commit fedc2e4 (en ligne). 204 tests automatiques, 0 échec.

## 0. Corrections de mes annonces précédentes

- J'avais annoncé que les calories cibles baissaient. C'est faux pour A, B et C : elles montent (voir §1). Elles peuvent baisser pour un profil qui choisit « sédentaire » avec peu de séances. Je n'ai pas mesuré ce cas.
- Le libellé d'un test disait « 4 séries comptées sur 5 » pour une série en échec et deux dégressives. Le calcul donne 3 sur 5 (normales 1, échec 1, dégressives 0). Libellé corrigé.

## 1. Programmes A, B, C avant et après

Volumes : « directes » = séries sur le muscle ciblé ; « effectives » = directes + indirectes pondérées (même calcul appliqué aux deux versions, pour comparer à armes égales). Repos en secondes. Les minutes sont estimées par le modèle de durée de `rules.js` (pas mesurées en salle).

### Profil A : homme 25 ans, 178 cm, 72 kg, intermédiaire, prise de muscle, salle, 4 × 60 min

Calories : 2 449 → 2 713 kcal (protéines 130 g → 130 g, glucides 337 → 403 g, lipides 65 g). Durées estimées : 58/52/58/52 → 58/50/53/46 min.

Avant : Haut du corps (développé couché barre 5×8/120 ; tractions 4×8/120 ; rowing barre 3×10/75 ; développé militaire 5×10/75 ; curl EZ 4×10/75 ; extension poulie haute 4×10/75) ; Jambes (squat barre 4×8/120 ; presse 4×8/120 ; roumain 4×10/75 ; hip thrust 4×10/75 ; mollets machine 3×10/75 ; relevé de jambes suspendu 3×10/75) ; Haut du corps 2 (incliné haltères 5×8/120 ; tirage vertical 4×8/120 ; tirage horizontal 3×10/75 ; élévations latérales 5×10/75 ; curl marteau 4×10/75 ; barre au front 4×10/75) ; Jambes 2 (fentes 4×8/120 ; squat Smith 4×8/120 ; leg curl assis 4×10/75 ; kickback poulie 4×10/75 ; mollets Smith 3×10/75 ; gainage 3×30/75).

Après : Haut A (développé couché barre 4×6-8/150 ; tractions pronation 3×6-8/150 ; militaire debout 3×8-12/105 ; rowing penché 3×8-12/105 ; élévations latérales 2×10-15/75 ; curl EZ 2×10-15/75 ; extension poulie corde 2×10-15/75 ; écartés poulie 2×10-15/75) ; Bas A (squat barre 3×6-8/150 ; roumain barre 3×8-12/105 ; fentes haltères 3×8-12/105 ; leg curl allongé 2×10-15/75 ; mollets debout 2×10-15/75 ; crunch poulie 2×10-15/75 ; kickback 2×10-15/75 ; leg extension unilatéral 2×10-15/75) ; Haut B (incliné haltères 4×6-8/150 ; tirage horizontal serré 3×6-8/150 ; développé épaules assis 3×8-12/105 ; tirage vertical large 3×8-12/105 ; oiseau machine 2×10-15/75 ; curl marteau 2×10-15/75 ; dips machine 2×10-15/75) ; Bas B (roumain haltères 3×6-8/150 ; presse 3×8-12/105 ; hip thrust barre 2×8-12/105 ; leg extension 2×10-15/75 ; mollets assis 2×10-15/75 ; gainage 2×30-45/45 ; abduction 2×10-15/75 ; leg curl assis 2×10-15/75).

| Muscle | Directes avant | Effectives avant | Directes après | Effectives après | Repère intermédiaire |
|---|---|---|---|---|---|
| Pectoraux | 10 | 10 | 10 | 11 | 10 à 16 |
| Dos | 14 | 14 | 12 | 12 | 10 à 16 |
| Épaules | 10 | 14 | 10 | 13,8 | 10 à 16 |
| Quadriceps | 16 | 16 | 13 | 13 | 10 à 16 |
| Biceps | 8 | 15 | 4 | 10 | 6 à 12 |
| Triceps | 8 | 15,5 | 4 | 11 | 6 à 12 |
| Ischio-jambiers | 8 | 9 | 10 | 10,5 | 6 à 12 |
| Fessiers | 8 | 14,8 | 6 | 11,7 | 6 à 12 |
| Mollets | 6 | 6 | 4 | 4 | 4 à 10 |
| Abdominaux | 6 | 6 | 4 | 4 | 4 à 10 |

Lecture : avant, biceps et triceps dépassaient le repère une fois les séries indirectes comptées (15 et 15,5 contre 12). Après, tout est dans les repères. Le volume total baisse (moins de séries d'isolation), les exercices principaux passent en 6-8 répétitions avec 150 s de repos.

### Profil B : femme 34 ans, 165 cm, 68 kg, débutante, perte de gras, salle, 3 × 60 min

Calories : 1 525 → 1 648 kcal (protéines 136 g, glucides 108 → 138 g, lipides 61 g). Durées estimées : 40/40/40 → 45/45/40 min (soit 67 à 75 % des 60 min demandées).

Avant : 3 séances « Corps entier » de 5 exercices, toutes en 3×12 (presse, développé couché haltères, tirage vertical, développé épaules, leg curl ; variantes aux séances B et C), repos 120 s sur les 2 premiers et 75 s sur les autres.

Après : A (presse 3×8-12/120 ; développé couché haltères 3×8-12/120 ; tirage vertical 2×8-12/120 ; roumain haltères 2×10-15/90 ; développé épaules assis 2×10-15/90 ; tirage horizontal 2×10-15/90 ; crunch poulie 2×12-15/60) ; B (presse 3×8-12/120 ; incliné haltères 3×8-12/120 ; tirage horizontal 2×8-12/120 ; hip thrust machine 2×10-15/90 ; élévations latérales 2×10-15/90 ; tirage vertical 2×10-15/90 ; crunch 2×12-15/60) ; C (presse 3×8-12/120 ; développé couché haltères 3×8-12/120 ; tirage vertical 2×8-12/120 ; roumain haltères 2×10-15/90 ; développé épaules assis 2×10-15/90 ; crunch 2×12-15/60).

| Muscle | Directes avant | Effectives avant | Directes après | Effectives après | Repère débutant |
|---|---|---|---|---|---|
| Quadriceps | 9 | 9 | 9 | 9 | 6 à 10 |
| Pectoraux | 9 | 9 | 9 | 9 | 6 à 10 |
| Dos | 9 | 9 | 10 | 10 | 6 à 10 |
| Épaules | 9 | 11,4 | 6 | 9,3 | 6 à 10 |
| Ischio-jambiers | 9 | 9 | 4 | 4,5 | 4 à 8 |
| Fessiers | 0 | 1,8 | 2 | 6,7 | 4 à 8 |
| Biceps / Triceps | 0 / 0 | 4,5 / 4,5 | 0 / 0 | 5 / 6,5 | 4 à 8 |
| Abdominaux | 0 | 0 | 6 | 6 | 0 à 6 |

Lecture : la perte de gras garde le même entraînement qu'une prise de muscle (pas de volume ajouté). Les séances ne remplissent pas les 60 minutes : un volume débutant sans gonfler les séries tient en 40 à 45 minutes. C'est voulu, et c'est le point de la §6.

### Profil C : homme 58 ans, 175 cm, 90 kg, intermédiaire, force, maison (haltères et barre de traction), 3 × 60 min

Calories : 2 221 → 2 401 kcal (protéines 165 → 162 g, glucides 208 → 256 g, lipides 81 g). Durées estimées : 61/57/57 → 58/57/55 min.

Avant : 4×5 repos 180 s sur le squat gobelet, le développé couché haltères, le squat bulgare, le développé incliné, les fentes marchées et les pompes ; le reste en 3-4×8/90.

Après : A (squat gobelet haltère 3×6-10/120 ; développé au sol haltères 3×6-10/120 ; tractions 4×5-8/180 ; roumain haltères 3×6-10/120 ; développé épaules debout 3×6-10/120 ; rowing un bras 2×6-10/120 ; gainage 2×30-45/45) ; B (squat gobelet kettlebell 4×6-10/120 ; incliné haltères 4×6-10/120 ; rowing penché 3×6-10/120 ; hip thrust haltère 3×6-10/120 ; élévations latérales 3×6-10/120 ; tractions prise neutre 2×6-10/120 ; dead bug 2×30-45/45) ; C (squat gobelet 3×6-10/120 ; pompes 3×6-10/120 ; tractions 3×5-8/180 ; roumain un bras 3×6-10/120 ; développé épaules assis 3×6-10/120 ; rowing un bras 2×6-10/120 ; gainage 2×30-45/45).

| Muscle | Directes avant | Effectives avant | Directes après | Effectives après | Repère intermédiaire |
|---|---|---|---|---|---|
| Quadriceps | 12 | 12 | 10 | 10 | 10 à 16 |
| Pectoraux | 12 | 12 | 10 | 10 | 10 à 16 |
| Dos | 10 | 10 | 16 | 16 | 10 à 16 |
| Épaules | 10 | 14,4 | 9 | 12,8 | 10 à 16 |
| Ischio-jambiers | 9 | 10,5 | 6 | 6,8 | 6 à 12 |
| Fessiers | 0 | 9,6 | 3 | 9 | 6 à 12 |
| Biceps / Triceps | 0 / 0 | 3,5 / 8 | 0 / 0 | 8 / 8 | 6 à 12 |
| Mollets | 0 | 0 | 0 | 0 | 4 à 10 |

Points faibles à connaître sur C :
- Mollets à 0 (aucun exercice de mollets sans machine dans la sélection « maison »), sous le repère.
- Le lieu « matériel » regroupe haltères, kettlebell, barre de traction, banc, etc. Le plan contient un squat gobelet kettlebell, un incliné, un hip thrust et un rowing sur banc. Si tu n'as ni kettlebell ni banc, ces exercices sont à remplacer avec « Je ne peux pas ». Les options de matériel ne sont pas détaillées exercice par exercice.
- Les 5-8 répétitions en tractions avec 180 s de repos sont la partie « force » : les charges lourdes restent sur des mouvements où la technique est simple.

## 2. Résultats des 204 tests

Résultat final : 204 réussis, 0 échec. Premier lancement : 4 échecs (voir plus bas), corrigés.

| Catégorie | Tests |
|---|---|
| Syntaxe JavaScript, chargement sans erreur | 2 |
| Catalogue (exercices du générateur présents, motifs de mouvement, genou) | 3 |
| Volume direct et indirect | 4 |
| 18 profils (séances, durée, matériel, limites, doublons, plafonds, volume, répétitions, macros) | 8 à 9 par profil, 151 au total |
| Perte = même plan que masse ; force ≠ masse | 2 |
| Nutrition (Mifflin, activité, poids de référence, protéines, ajustements) | 6 |
| Dépense adaptative | 4 |
| Progression de charge | 11 |
| Récupération et décharge | 6 |
| Parcours séance, export/import, écrans, calculateur | 8 |
| Affichage de la durée | 1 |
| Service worker et hors ligne | 5 |
| Plans de référence (instantané) | 1 |

Nutrition (valeurs vérifiées) :
- Mifflin-St Jeor homme 80 kg, 180 cm, 30 ans : 1 780 kcal.
- Coefficients d'activité : 1,2 sans séance ; 1,2 + 4 × 0,035 = 1,34 avec 4 séances ; 1,4 + 3 × 0,035 × 1,5 = 1,5575 (séances de 90 min) ; plafond à 6 séances.
- Poids de référence = poids réel, sauf IMC ≥ 30 sans morphologie musclée (plafonné à IMC 27).
- Protéines : 1,8 g/kg (masse), 2,0 (perte), +0,2 à 60 ans et plus, rien de plus à 52 ans. Profil IMC élevé (110 kg) : 156 g, calculé sur le poids de référence.
- Ajustements : perte −15 %, −20 % si IMC élevé et morphologie enveloppée, −10 % si musclé ; masse +10 %, +15 % si maigre.
- Macros : protéines × 4 + glucides × 4 + lipides × 9 = cible à ±12 kcal, cible ≥ métabolisme de base, pour A, B, C et le profil IMC élevé.

Dépense adaptative :
- −0,5 kg par semaine avec 2 000 kcal par jour donne 2 550 kcal (±30).
- Une pesée aberrante de +2 kg décale l'estimation de 40 kcal au plus.
- Moins de 14 jours de repas, ou moins de 6 pesées : aucune estimation.
- Une plage basse/haute est toujours donnée.

Progression de charge :
- Développé barre 60 kg, 3×8, RIR 2 : 62,5 kg.
- Squat 100 kg : 105 kg (+5 %, bas du corps).
- Haltères 20 kg : 22 kg ; machine 50 kg : 55 kg.
- En livres : pas de 5 lb.
- Répétitions ratées : charge conservée. RIR absent : demande de confirmation. RIR 0 en haut de fourchette : charge conservée.
- Haut de fourchette 7 sur 6-8 : même charge, viser 8.
- Deux séances sous le bas de la fourchette : −7,5 % (92,5 kg sur 100).
- Poids du corps en haut de fourchette : lest ou variante plus dure.

Limitations physiques :
- Un exercice portant une zone déclarée en limite n'apparaît dans aucun des 18 profils (tests dans chaque profil).
- Presse, hack squat, squat gobelet, fentes et leg extension sont bien marqués « genou » (cette lacune existait avant).
- Épaule + genou : 4 séances de 59/41/54/37 min. Quadriceps à 0 (aucun exercice compatible), signalé « sous le repère ».
- Cœur signalé : 3 séries au plus, 10 répétitions au minimum, repos de 120 s au minimum. Moins de 18 ans : 3 séries au plus, 8 répétitions au minimum.

Les 4 échecs du premier lancement : séance de 6 × 90 min à 50 % seulement de la durée (critère assoupli, voir §6), triceps à 9,5 sans matériel (corrigé dans le générateur), un critère de test trop strict sur le squat gobelet (4 séries autorisées), et un arrondi à 1,5575 dans le test d'activité. Le test hors ligne a aussi échoué une fois à cause de l'adresse 127.0.0.1 (le service worker exige localhost ou https).

Limite de ces tests : ils vérifient que le code applique mes règles de façon cohérente. Ils ne vérifient pas que les règles sont les meilleures possibles.

## 3. Règles de `js/rules.js`

Avant, les valeurs étaient dispersées dans `v-onboarding.js`, `v-calc.js`, `v-corps.js` et `plus.js`. Valeurs avant que j'ai pu retrouver : ajustements perte −15 / maintien 0 / recomp −5 / masse +10, protéines par défaut 2 g/kg, lipides 0,9 g/kg, coefficient d'activité par paliers 1,2 / 1,375 / 1,55 / 1,725 selon les séances, volume « 10 à 20 séries » par muscle, dépense adaptative par moyenne de pente simple.

| Bloc | Valeurs actuelles |
|---|---|
| Volume hebdo (séries effectives) | débutant : grands muscles 6-10, moyens 4-8, petits 0-6 ; intermédiaire : 10-16, 6-12, 4-10 ; avancé : 12-20, 8-16, 6-12. Marge au-dessus du haut : +0,5 |
| Taille des muscles | grands : pectoraux, dos, quadriceps, épaules ; moyens : biceps, triceps, ischio-jambiers, fessiers ; petits : mollets, abdominaux |
| Indirect (part d'une série directe) | poussée horizontale : triceps 0,5, épaules 0,3 ; poussée inclinée : triceps 0,5, épaules 0,5 ; poussée verticale : triceps 0,5 ; dips : pectoraux 0,5, triceps 0,5, épaules 0,3 ; tirages vertical et horizontal : biceps 0,5 ; soulevé de terre : fessiers 0,5, ischios 0,5 ; squat et fentes : fessiers 0,3 ; charnière : fessiers 0,5 ; hip thrust : ischios 0,25 |
| Séries notées | normale 1, échec 1, dégressive 0 |
| Rôles (séries de départ / plafond) | principal : débutant 3/4, inter 3/4, avancé 4/5 ; secondaire : 2/3, 3/3, 3/4 ; accessoire : 2/3, 2/3, 3/3 |
| Répétitions et repos | hypertrophie : principal 6-8/150 s, secondaire 8-12/105 s, accessoire 10-15/75 s ; débutant : 8-12/120, 10-15/90, 12-15/60 ; force lourde : inter 4-6, avancé 3-5, 50 ans et plus 5-8, repos 180 s ; force sur mouvement non adapté 6-10/120 ; santé 8-12/90, 10-15/75, 12-15/60 ; gainage 20-45 s/45 s |
| Plafonds | santé 3 séries, mineur 3, cœur 3 ; mineur 8 répétitions minimum ; cœur 10 répétitions minimum, repos 120 s |
| Durée d'une séance | 3 s par répétition, 30 s de transition, échauffement 5 min + 1,5 min par exercice principal ; tolérance +10 % ; remplissage visé jusqu'à 85 % |
| Progression | pas de barre 2,5 kg, haltères 2 kg, kettlebell 4 kg, machine 5 kg ; +2,5 % haut du corps, +5 % bas du corps ; baisse 7,5 % après 2 échecs |
| Décharge (suggestion si 2 signaux ou plus) | e1RM −5 %, RIR moyen ≤ 0,5 sur 10 séries ou plus, sommeil moyen < 6 h sur 4 nuits ou plus, fatigue ≥ 4/5, douleur ≥ 4/5, 6 semaines consécutives |
| Activité | base 1,2 / 1,3 / 1,4 / 1,55 / 1,7 + 0,035 par séance hebdomadaire (× durée/60, max 6 séances) |
| Protéines | perte 2,0, recomp 2,0, masse 1,8, force 1,8, santé 1,6, maintien 1,6 g/kg ; +0,2 à 60 ans et plus ; plafond 2,2 ; calculées sur le poids de référence si IMC ≥ 30 |
| Lipides | 0,9 g/kg, borné entre 20 et 35 % des calories |
| Ajustement calorique | perte −15 (−20 IMC élevé et enveloppé, −10 musclé), masse +10 (+15 maigre, +5 fort), recomp −5 (0 maigre) |
| TDEE adaptatif | fenêtre 28 jours, 14 jours de repas au minimum, 6 pesées au minimum, 800 kcal minimum par jour compté, 7 700 kcal par kg |

Niveaux de confiance (de mon côté) : repères de volume moyenne ; répétitions et repos moyenne à haute ; coefficients indirects faible à moyenne (conventions, pas des mesures) ; coefficient d'activité moyenne (±10 à 15 % d'écart individuel). Ce qui ferait changer ces valeurs : l'avis d'un coach pour les coefficients indirects, ton poids réel sur 3 à 4 semaines pour les calories.

## 4. Exemple complet de calories adaptatives

Données fictives sur 28 jours : 13 pesées (jours 0, 2, 4, 7, 9, 11, 14, 16, 18, 21, 23, 25, 28), dont une pesée haute à +1,1 kg au jour 11 (repas salé, eau) ; 28 jours de repas notés.

- Poids : 80,4 / 80,1 / 80,3 / 79,8 / 79,7 / 80,9 / 79,4 / 79,3 / 79,2 / 78,9 / 78,8 / 78,9 / 78,4 kg.
- Apports notés : 2 100 à 2 450 kcal par jour, moyenne 2 268 kcal.
- Pente (méthode de Theil-Sen, médiane des pentes entre toutes les paires de pesées) : −0,0667 kg par jour, soit −0,47 kg par semaine. La pesée aberrante n'influence presque pas cette médiane. Les moindres carrés ordinaires donnent −0,489 kg par semaine et 2 805 kcal, soit 24 kcal d'écart ici.
- Dépense estimée = apport moyen − pente × 7 700 = 2 268 + 0,0667 × 7 700 = 2 268 + 513 = 2 781 kcal par jour.
- Plage affichée : 2 709 à 2 853 kcal (1,96 écart-type de la pente × 7 700). Fiabilité « bonne » (au moins 21 jours de repas et 12 pesées). Cette plage est plus étroite que la réalité, car elle ne tient pas compte des erreurs de saisie des repas.
- Cible finale pour une perte de gras (−15 %) : 2 781 × 0,85 = 2 364, arrondie à 2 360 kcal. Pour une prise de muscle (+10 %) : 3 059, arrondie à 3 060 kcal.
- L'appli propose cette cible et ne l'applique qu'après ton accord.

## 5. Données existantes, export et import

Test réel, fait avec l'ancienne version (commit 3d46e47) puis la nouvelle :
1. Dans l'ancienne version : profil, 7 pesées, un programme généré, 1 séance terminée, écrite dans le stockage local.
2. Même stockage chargé dans la nouvelle version : 1 séance, 1 programme, 7 pesées, mêmes exercices et mêmes charges (exemple : Squat barre, 50 kg), aucune erreur JavaScript sur 7 écrans parcourus.
3. Export de l'ancienne version importé par la fonction de migration de la nouvelle : 1 séance, 1 programme, 7 pesées.
4. Dans la nouvelle version : export, remise à zéro, import, base identique à l'octet près.

Les programmes existants ne sont jamais modifiés automatiquement (testé). Les anciennes séances n'ont pas de fatigue ni de douleur : les signaux de décharge se limitent alors aux autres critères.

Non testé : un gros historique (plusieurs mois), l'import des photos (IndexedDB) d'un autre appareil.

## 6. Durée demandée : maximum ou cible ?

Comportement : maximum, avec tolérance de +10 %, et remplissage visé à environ 85 % quand le volume des muscles le permet. Si le volume suffit en 55 minutes, la séance dure 55 minutes. Le générateur n'ajoute pas de séries pour atteindre 90 minutes.

Conséquence mesurée : avancé en 6 séances de 90 minutes = 45 à 62 minutes ; débutante en 3 × 60 = 40 à 45 minutes ; avancé en 5 × 75 = 55 à 71 minutes.

Affichage (modifié dans la version en ligne) : l'écran du plan indique « durée maximale demandée : 90 min » et, pour chaque séance, « ≈ 55 min ». C'est une estimation par modèle (3 s par répétition, transitions, repos), à confirmer avec ton propre chronomètre.

Non fait : l'affichage des minutes estimées dans l'écran « Entraînement » après création du programme (tu as demandé de ne rien ajouter ; je te le signale).

## 7. Tests restant à faire

Téléphone réel (navigateur ou appli installée) :
- Installation de l'appli depuis GitHub Pages, mise à jour après publication (ancienne version en cache).
- Mode avion après une première visite : ouverture, séance complète, ajout d'une pesée.
- Saisie des séries avec clavier numérique, curseurs et règles du questionnaire au doigt.
- Fatigue et douleur en fin de séance, bandeau de décharge sur plusieurs semaines réelles.
- Lisibilité de l'écran du plan (durées, tableau des volumes) sur petit écran.
- Export puis import avec ton vrai historique.

APK (Capacitor) :
- Compilation par GitHub Actions avec ces fichiers, installation, ouverture hors ligne.
- Comportement du service worker dans la WebView (il est actif seulement en https ou localhost ; l'APK charge sous un schéma différent, donc le préchargement peut ne pas s'appliquer).
- Export et import via le sélecteur de fichiers Android.

Health Connect :
- Toute la chaîne (lecture du poids, des pas, du sommeil) : aucun test de ma part, y compris sur l'ancienne version. Le calcul adaptatif utilise les pesées et les repas saisis dans l'appli ; vérifier qu'un poids synchronisé n'est pas compté deux fois.

Je n'ai aucune validation par un professionnel de santé ou un coach. Les estimations de calories et de volume sont des repères.

## 8. Corrections du 2 décembre au soir (5 points de vérification)

Version en ligne : commit suivant 413f065. 241 tests, 0 échec.

1. **Plage adaptative** : elle additionne le bruit des pesées, une erreur de saisie des repas de 10 % et une erreur de 20 % sur le « 7 700 kcal par kg ». Minimum ±200 kcal. Exemple du §4 : ±260 kcal au lieu de ±72. L'écran affiche « environ 2 800 kcal (± 260) », parle de « cohérence des données » (pas de fiabilité) et signale un écart de plus de 20 % avec la formule théorique.
2. **Activité** : coefficient par séance 0,035 → 0,03 (une séance de 60 min dépense 240 à 320 kcal au-dessus du repos, soit 0,025 à 0,032). L'activité de base choisie à l'onboarding est enregistrée dans le profil, le calculateur automatique l'utilise, les niveaux manuels du calculateur sont étiquetés « total, séances comprises », et une alerte apparaît au-dessus de 1,8. Effet : calories cibles 1 à 3 % plus basses (A : 2 713 → 2 675 ; C : 2 401 → 2 375).
3. **Matériel** : à la maison, l'écran « Où vas-tu t'entraîner ? » propose des cases : haltères (avec charge maximale), kettlebell, banc plat, banc inclinable, barre de traction, élastiques, accessoires. 21 exercices sont marqués « exige un banc » (15 banc plat, 6 inclinable). Par défaut, haltères + barre de traction. Le profil C ne reçoit plus ni kettlebell, ni banc, ni hip thrust. Test : 8 combinaisons de matériel × 3 objectifs, aucun exercice impossible.
4. **Préférence de séance** : « Plus court / Équilibré / Plus complet » sur l'écran de durée. Profil A (4 × 60) : 70, 77 et 88 séries par semaine, séances de 42-61, 48-61 et 49-63 minutes, aucun muscle au-dessus du repère. La durée demandée reste un maximum.
5. **Force** : les composés aux haltères chargeables (développé au sol, développé couché, rowing penché, roumain, développé épaules, squat haltères sur les épaules) passent en 5-8 répétitions avec 150 s de repos. Profil C : 13 séries sur 54 à 8 répétitions ou moins (24 %), contre 7 sur 54 (13 %) avant. Une limite : sans banc ni barre, il reste peu d'exercices vraiment lourds. La charge maximale des haltères pèse plus que le programme ; avec 10 kg ou moins, l'écran de résultat le dit.

Points non traités : charge maximale des haltères utilisée seulement pour un avertissement, pas pour choisir les exercices ; « barre et disques » absent des cases (nécessiterait un rack) ; les profils existants à la maison reçoivent le matériel par défaut (haltères + barre de traction) jusqu'à refaire le questionnaire.
