'use strict';
/* ============ Variantes d'exercices : images, conseils, réserve par groupe ============ */
EXO_IMG_MAP.unshift(
  [/^pompes\ inclinees$/, 'incline-push-up'],
  [/^pompes\ sur\ les\ genoux$/, 'knee-push-up'],
  [/^pompes\ larges$/, 'wide-push-up'],
  [/^pompes\ archer$/, 'archer-push-up'],
  [/^developpe\ couche\ machine$/, 'chest-press-machine'],
  [/^developpe\ couche\ smith$/, 'smith-machine-bench-press'],
  [/^tirage\ vertical\ prise\ serree$/, 'close-grip-lat-pulldown'],
  [/^tirage\ vertical\ prise\ inversee$/, 'reverse-grip-lat-pulldown'],
  [/^rowing\ machine\ assis$/, 'machine-row'],
  [/^rowing\ t\-bar$/, 't-bar-row'],
  [/^rowing\ buste\ appuye\ halteres$/, 'chest-supported-dumbbell-row'],
  [/^tirage\ poulie\ un\ bras$/, 'single-arm-cable-row'],
  [/^tractions\ prise\ large$/, 'wide-grip-pull-up'],
  [/^tractions\ supination$/, 'chin-up'],
  [/^tractions\ prise\ neutre$/, 'neutral-grip-pull-up'],
  [/^pull\-over\ haltere$/, 'dumbbell-pullover'],
  [/^rowing\ inverse\ pieds\ sureleves$/, 'feet-elevated-inverted-row'],
  [/^rowing\ sac\ a\ dos$/, 'backpack-row'],
  [/^elevations\ en\ y\ au\ sol$/, 'prone-y-raise'],
  [/^developpe\ arnold$/, 'arnold-press'],
  [/^developpe\ epaules\ machine$/, 'shoulder-press-machine'],
  [/^elevations\ laterales\ poulie$/, 'cable-lateral-raise'],
  [/^elevations\ frontales$/, 'front-raises'],
  [/^oiseau\ machine$/, 'reverse-pec-deck'],
  [/^tirage\ menton\ halteres$/, 'dumbbell-upright-row'],
  [/^developpe\ epaules\ kettlebell$/, 'kettlebell-press'],
  [/^elevations\ en\ t\ au\ sol$/, 'prone-t-raise'],
  [/^curl\ incline\ halteres$/, 'incline-dumbbell-curl'],
  [/^curl\ concentre$/, 'concentration-curl'],
  [/^curl\ araignee$/, 'spider-curl'],
  [/^curl\ poulie\ un\ bras$/, 'single-arm-cable-curl'],
  [/^curl\ barre\ droite$/, 'barbell-curl'],
  [/^curl\ zottman$/, 'zottman-curl'],
  [/^curl\ assis\ halteres$/, 'seated-dumbbell-curl'],
  [/^curl\ marteau\ croise$/, 'cross-body-hammer-curl'],
  [/^curl\ sac\ a\ dos$/, 'backpack-biceps-curl'],
  [/^extension\ nuque\ poulie$/, 'cable-overhead-triceps-extension'],
  [/^kickback\ poulie\ triceps$/, 'cable-triceps-kickback'],
  [/^extension\ triceps\ machine$/, 'machine-triceps-extension'],
  [/^barre\ au\ front\ halteres$/, 'dumbbell-skull-crusher'],
  [/^kickback\ haltere$/, 'dumbbell-kickback'],
  [/^developpe\ serre\ halteres$/, 'dumbbell-squeeze-press'],
  [/^dips\ sur\ banc$/, 'bench-dip'],
  [/^squat\ smith$/, 'smith-machine-squat'],
  [/^presse\ a\ cuisses\ unilaterale$/, 'single-leg-leg-press'],
  [/^squat\ avant$/, 'front-squat'],
  [/^montees\ sur\ banc$/, 'step-ups'],
  [/^montees\ sur\ banc\ halteres$/, 'dumbbell-step-up'],
  [/^fentes\ laterales$/, 'lateral-lunge'],
  [/^squat\ saute$/, 'jump-squat'],
  [/^squat\ isometrique\ au\ mur$/, 'wall-sit'],
  [/^squat\ sumo$/, 'sumo-squat'],
  [/^leg\ curl\ debout$/, 'standing-leg-curl-machine'],
  [/^souleve\ roumain\ halteres$/, 'dumbbell-romanian-deadlift'],
  [/^souleve\ roumain\ une\ jambe$/, 'single-leg-romanian-deadlift'],
  [/^marche\ de\ pont$/, 'glute-bridge-march'],
  [/^leg\ curl\ glisse$/, 'sliding-hamstring-curl'],
  [/^good\ morning\ poids\ du\ corps$/, 'bodyweight-good-mornings'],
  [/^extension\ lombaire$/, 'back-extensions'],
  [/^hip\ thrust\ machine$/, 'hip-thrust-machine'],
  [/^kickback\ machine$/, 'machine-glute-kickback'],
  [/^pull\-through\ poulie$/, 'cable-pull-through'],
  [/^hip\ thrust\ haltere$/, 'dumbbell-hip-thrust'],
  [/^donkey\ kicks$/, 'donkey-kicks'],
  [/^fire\ hydrants$/, 'fire-hydrants'],
  [/^coquillages$/, 'clamshells'],
  [/^hip\ thrust\ au\ poids\ du\ corps$/, 'bodyweight-hip-thrust'],
  [/^fentes\ courtoisie$/, 'curtsy-lunge'],
  [/^mollets\ smith$/, 'smith-machine-calf-raise'],
  [/^mollets\ haltere$/, 'dumbbell-calf-raise'],
  [/^mollets\ une\ jambe$/, 'single-leg-calf-raise'],
  [/^crunch\ machine$/, 'machine-abdominal-crunch'],
  [/^releve\ de\ genoux\ suspendu$/, 'hanging-knee-raise'],
  [/^crunch\ decline$/, 'decline-crunch'],
  [/^pallof\ press$/, 'pallof-press'],
  [/^crunch\ inverse$/, 'reverse-crunch'],
  [/^dead\ bug$/, 'dead-bug'],
  [/^crunch\ velo$/, 'bicycle-crunch'],
  [/^planche\ laterale$/, 'side-plank'],
  [/^mountain\ climbers$/, 'mountain-climbers'],
  [/^releve\ de\ jambes\ au\ sol$/, 'leg-raises'],
  [/^bird\ dog$/, 'bird-dog'],
  [/^gainage\ sur\ les\ genoux$/, 'knee-plank']
);
Object.assign(EXO_IMG_FR, {"incline-push-up": "a", "knee-push-up": "a", "wide-push-up": "a", "archer-push-up": "a", "chest-press-machine": "a", "smith-machine-bench-press": "a", "close-grip-lat-pulldown": "a", "reverse-grip-lat-pulldown": "a", "machine-row": "a", "t-bar-row": "a", "chest-supported-dumbbell-row": "a", "single-arm-cable-row": "a", "wide-grip-pull-up": "a", "chin-up": "a", "neutral-grip-pull-up": "a", "dumbbell-pullover": "a", "feet-elevated-inverted-row": "a", "backpack-row": "a", "prone-y-raise": "a", "arnold-press": "a", "shoulder-press-machine": "a", "cable-lateral-raise": "a", "front-raises": "a", "reverse-pec-deck": "a", "dumbbell-upright-row": "a", "kettlebell-press": "a", "prone-t-raise": "a", "incline-dumbbell-curl": "a", "concentration-curl": "a", "spider-curl": "a", "single-arm-cable-curl": "a", "barbell-curl": "a", "zottman-curl": "a", "seated-dumbbell-curl": "a", "cross-body-hammer-curl": "a", "backpack-biceps-curl": "a", "cable-overhead-triceps-extension": "a", "cable-triceps-kickback": "a", "machine-triceps-extension": "a", "dumbbell-skull-crusher": "a", "dumbbell-kickback": "a", "dumbbell-squeeze-press": "a", "bench-dip": "a", "smith-machine-squat": "a", "single-leg-leg-press": "a", "front-squat": "a", "step-ups": "a", "dumbbell-step-up": "a", "lateral-lunge": "a", "jump-squat": "a", "wall-sit": "h", "sumo-squat": "a", "standing-leg-curl-machine": "a", "dumbbell-romanian-deadlift": "a", "single-leg-romanian-deadlift": "a", "glute-bridge-march": "a", "sliding-hamstring-curl": "a", "bodyweight-good-mornings": "a", "back-extensions": "a", "hip-thrust-machine": "a", "machine-glute-kickback": "a", "cable-pull-through": "a", "dumbbell-hip-thrust": "a", "donkey-kicks": "a", "fire-hydrants": "a", "clamshells": "a", "bodyweight-hip-thrust": "a", "curtsy-lunge": "a", "smith-machine-calf-raise": "a", "dumbbell-calf-raise": "a", "single-leg-calf-raise": "a", "machine-abdominal-crunch": "a", "hanging-knee-raise": "a", "decline-crunch": "a", "pallof-press": "a", "reverse-crunch": "a", "dead-bug": "a", "bicycle-crunch": "a", "side-plank": "h", "mountain-climbers": "a", "leg-raises": "a", "bird-dog": "a", "knee-plank": "h"});
Object.assign(Sante.tips, {"incline-push-up": "Mains sur un banc ou une chaise, corps gainé en ligne. Descends la poitrine vers le support, puis pousse.|Hanches qui s’affaissent.", "knee-push-up": "Genoux au sol, corps aligné des genoux à la tête. Descends la poitrine près du sol, puis pousse.|Fesses en arrière ou dos creusé.", "wide-push-up": "Mains plus larges que les épaules, corps gainé. Descends en contrôle, puis pousse.|Coudes complètement écartés à 90°.", "archer-push-up": "Mains très larges. Descends d’un côté en gardant l’autre bras tendu, puis pousse et change de côté.|Tourner le buste.", "chest-press-machine": "Assis, dos calé, poignées à hauteur de poitrine. Pousse devant toi sans verrouiller les coudes, reviens lentement.|Épaules qui montent vers les oreilles.", "smith-machine-bench-press": "Allongé sous la barre guidée, omoplates serrées. Descends vers le bas des pecs, puis pousse.|Pieds trop loin ou fessiers décollés.", "close-grip-lat-pulldown": "Assis, cuisses calées, prise étroite. Tire la poignée vers le haut de la poitrine, coudes vers le bas, remonte lentement.|Se pencher en arrière.", "reverse-grip-lat-pulldown": "Paumes vers toi, mains à largeur d’épaules. Tire vers le haut de la poitrine en serrant le dos, remonte lentement.|Tirer avec les bras seuls.", "machine-row": "Poitrine contre le support, dos droit. Tire les poignées vers toi en serrant les omoplates, reviens lentement.|Épaules qui montent.", "t-bar-row": "Buste penché, dos plat, poignée entre les jambes. Tire vers le bas de la poitrine, redescends en contrôle.|Arrondir le dos.", "chest-supported-dumbbell-row": "Allongé face au banc incliné. Tire les haltères vers les hanches en serrant les omoplates, redescends lentement.|Soulever la poitrine du banc.", "single-arm-cable-row": "Assis ou debout, une main sur la poignée. Tire vers la hanche, coude près du corps, reviens lentement.|Tourner le buste.", "wide-grip-pull-up": "Mains bien plus larges que les épaules. Tire jusqu’au menton au-dessus de la barre, redescends en contrôle.|Balancer le corps.", "chin-up": "Paumes vers toi, mains largeur d’épaules. Tire jusqu’au menton au-dessus de la barre, redescends bras tendus.|Balancer le corps.", "neutral-grip-pull-up": "Prise neutre, paumes face à face. Tire jusqu’au menton au-dessus de la barre, redescends en contrôle.|Balancer le corps.", "dumbbell-pullover": "Allongé en travers du banc, un haltère à deux mains. Descends-le derrière la tête bras presque tendus, puis ramène-le au-dessus de la poitrine.|Descendre trop bas avec le dos cambré.", "feet-elevated-inverted-row": "Sous une barre ou une table solide, pieds surélevés, corps gainé. Tire la poitrine vers la barre, redescends.|Hanches qui s’affaissent.", "backpack-row": "Penché dos plat, sac chargé entre les mains. Tire vers le ventre en serrant les omoplates, redescends lentement.|Arrondir le dos.", "prone-y-raise": "Allongé sur le ventre, bras en Y. Lève les bras en serrant le haut du dos, marque 1 seconde, redescends.|Lever la tête et cambrer.", "arnold-press": "Assis, haltères devant toi, paumes vers toi. Monte en tournant les paumes vers l’avant, puis redescends.|Cambrer le dos.", "shoulder-press-machine": "Assis, dos calé, poignées à hauteur d’épaules. Pousse vers le haut sans verrouiller les coudes, redescends lentement.|Cambrer le dos.", "cable-lateral-raise": "De côté à la poulie basse. Monte le bras sur le côté jusqu’à l’épaule, redescends lentement.|Balancer le buste.", "front-raises": "Haltères devant les cuisses. Monte-les devant toi jusqu’à hauteur d’épaules, redescends lentement.|Balancer le buste.", "reverse-pec-deck": "Assis face au dossier, poignées devant toi. Écarte les bras en arrière en serrant les omoplates, reviens lentement.|Haussements d’épaules.", "dumbbell-upright-row": "Haltères devant les cuisses. Monte-les le long du corps jusqu’à la poitrine, coudes hauts, redescends.|Monter plus haut que les épaules.", "kettlebell-press": "Kettlebell au niveau de l’épaule, poignet droit. Pousse au-dessus de la tête, redescends lentement.|Cambrer le dos.", "prone-t-raise": "Allongé sur le ventre, bras en croix. Lève les bras en serrant les omoplates, marque 1 seconde, redescends.|Lever la tête.", "incline-dumbbell-curl": "Assis sur un banc incliné, bras le long du corps. Monte les haltères, serre, redescends en étirant le biceps.|Avancer les épaules.", "concentration-curl": "Assis, coude contre l’intérieur de la cuisse. Monte l’haltère, serre, redescends lentement.|Balancer le buste.", "spider-curl": "Poitrine sur un banc incliné, bras pendants. Monte les haltères en serrant les biceps, redescends.|Utiliser l’élan.", "single-arm-cable-curl": "Face à la poulie basse, une main. Monte la poignée en gardant le coude fixe, redescends lentement.|Coude qui avance.", "barbell-curl": "Barre en supination, coudes fixes. Monte, serre, redescends en 2 secondes.|Balancer le buste.", "zottman-curl": "Monte paumes vers le haut, tourne les poignets en haut, redescends paumes vers le bas lentement.|Charge trop lourde.", "seated-dumbbell-curl": "Assis, dos droit. Monte les haltères en alternant, coudes fixes, redescends lentement.|Se pencher.", "cross-body-hammer-curl": "Monte l’haltère en diagonale vers l’épaude opposée, paume face à toi, redescends lentement.|Balancer le buste.", "backpack-biceps-curl": "Sac chargé tenu par les poignées. Monte vers les épaules, coudes fixes, redescends lentement.|Balancer le buste.", "cable-overhead-triceps-extension": "Dos à la poulie, corde derrière la tête, coudes vers l’avant. Tends les bras vers l’avant, reviens lentement.|Coudes qui s’écartent.", "cable-triceps-kickback": "Penché, coude fixe le long du corps. Tends le bras vers l’arrière, serre, reviens lentement.|Bouger le coude.", "machine-triceps-extension": "Assis, coudes calés. Tends les bras sans verrouiller, reviens lentement.|Épaules qui montent.", "dumbbell-skull-crusher": "Allongé, haltères au-dessus de la poitrine. Plie les coudes vers le front, puis tends les bras.|Coudes qui s’écartent.", "dumbbell-kickback": "Penché, coude fixe. Tends le bras vers l’arrière en serrant le triceps, reviens lentement.|Bouger le coude.", "dumbbell-squeeze-press": "Allongé, haltères collés l’un à l’autre. Pousse en les serrant, redescends lentement.|Laisser les haltères s’écarter.", "bench-dip": "Mains sur un banc derrière toi, jambes tendues ou fléchies. Descends les coudes à 90°, puis pousse.|Descendre trop bas, épaules sous tension.", "smith-machine-squat": "Barre guidée sur le haut des épaules, pieds un peu en avant. Descends jusqu’aux cuisses parallèles, puis remonte.|Dos arrondi.", "single-leg-leg-press": "Une jambe sur la plateforme. Descends en contrôle jusqu’à environ 90°, puis pousse sans verrouiller le genou.|Genou qui rentre.", "front-squat": "Barre sur l’avant des épaules, coudes hauts. Descends droit, talons au sol, puis remonte.|Coudes qui tombent.", "step-ups": "Pose un pied sur un banc, pousse dessus pour monter, redescends en contrôle.|Pousser avec la jambe qui reste au sol.", "dumbbell-step-up": "Haltères en mains, pose un pied sur un banc, monte en poussant dans le talon, redescends en contrôle.|Se pencher en avant.", "lateral-lunge": "Grand pas sur le côté, fléchis cette jambe en gardant l’autre tendue, puis reviens.|Talon qui décolle.", "jump-squat": "Descends en squat puis saute vers le haut, reçois-toi souplement, genoux fléchis.|Réception raide, genoux qui rentrent.", "wall-sit": "Dos au mur, cuisses parallèles au sol, genoux à 90°. Tiens la position en respirant.|Genoux trop avancés.", "sumo-squat": "Pieds très écartés, pointes vers l’extérieur. Descends droit, genoux dans l’axe, puis remonte.|Genoux qui rentrent.", "standing-leg-curl-machine": "Debout, une jambe à la fois. Fléchis la jambe vers le fessier, serre, reviens lentement.|Cambrer le dos.", "dumbbell-romanian-deadlift": "Jambes presque tendues, dos plat. Pousse les hanches en arrière en descendant les haltères le long des cuisses.|Arrondir le dos.", "single-leg-romanian-deadlift": "Sur une jambe, penche le buste en poussant l’autre jambe en arrière, dos plat, puis reviens.|Hanches qui tournent.", "glute-bridge-march": "En pont fessier, lève un genou puis l’autre sans faire basculer le bassin.|Bassin qui s’affaisse.", "sliding-hamstring-curl": "Allongé, talons sur des serviettes glissantes. Monte en pont puis ramène les talons vers toi.|Bassin qui retombe.", "bodyweight-good-mornings": "Mains derrière la tête. Penche le buste en poussant les hanches en arrière, dos plat, puis reviens.|Arrondir le dos.", "back-extensions": "Sur le banc, hanches calées. Descends le buste dos plat, remonte jusqu’à l’alignement.|Monter trop haut en cambrant.", "hip-thrust-machine": "Dos calé, ceinture sur les hanches. Pousse les hanches vers le haut en serrant les fessiers, redescends.|Cambrer le bas du dos.", "machine-glute-kickback": "Appui sur la machine. Pousse le pied vers l’arrière en serrant le fessier, reviens lentement.|Cambrer le dos.", "cable-pull-through": "Dos à la poulie basse, corde entre les jambes. Pousse les hanches vers l’avant en serrant les fessiers.|Arrondir le dos.", "dumbbell-hip-thrust": "Haut du dos sur un banc, haltère sur les hanches. Monte les hanches en serrant les fessiers, redescends.|Cambrer le bas du dos.", "donkey-kicks": "À quatre pattes, pousse un pied vers le plafond en serrant le fessier, reviens sans cambrer.|Creuser le bas du dos.", "fire-hydrants": "À quatre pattes, lève le genou sur le côté sans bouger le bassin, reviens.|Bassin qui tourne.", "clamshells": "Allongé sur le côté, genoux fléchis. Ouvre le genou du dessus sans bouger le bassin, ferme.|Bassin qui bascule.", "bodyweight-hip-thrust": "Haut du dos sur un canapé ou un banc. Monte les hanches en serrant les fessiers, redescends.|Cambrer le bas du dos.", "curtsy-lunge": "Croise une jambe derrière l’autre en descendant, genou avant dans l’axe, puis reviens.|Genou qui rentre.", "smith-machine-calf-raise": "Pointes de pieds sur une cale sous la barre guidée. Monte sur les orteils, redescends bien bas.|Rebondir.", "dumbbell-calf-raise": "Un haltère en main, pointes sur une marche. Monte sur les orteils, marque 1 seconde, redescends.|Rebondir.", "single-leg-calf-raise": "Sur une jambe, monte sur la pointe, marque 1 seconde, redescends lentement.|Rebondir.", "machine-abdominal-crunch": "Assis, poignées au niveau de la poitrine. Enroule le buste vers l’avant en contractant les abdos.|Tirer avec les bras.", "hanging-knee-raise": "Suspendu à la barre, monte les genoux vers la poitrine en enroulant le bassin, redescends sans balancer.|Se balancer.", "decline-crunch": "Sur un banc décliné, pieds calés. Enroule le buste en montant, redescends lentement.|Tirer sur la nuque.", "pallof-press": "De profil à la poulie, mains devant la poitrine. Tends les bras devant toi sans tourner le buste, reviens.|Se laisser tourner par la poulie.", "reverse-crunch": "Allongé, genoux vers la poitrine. Décolle le bassin du sol en enroulant, redescends lentement.|Se servir de l’élan.", "dead-bug": "Allongé, bras et jambes en l’air. Descends bras et jambe opposés en gardant le bas du dos plaqué au sol.|Creuser le bas du dos.", "bicycle-crunch": "Allongé, coude vers le genou opposé en alternant, jambe opposée tendue.|Tirer sur la nuque.", "side-plank": "Sur l’avant-bras, corps en ligne de la tête aux pieds, hanches hautes. Tiens en respirant, puis change de côté.|Hanches qui s’affaissent.", "mountain-climbers": "En appui sur les mains, ramène les genoux vers la poitrine en alternant, dos plat.|Fesses en l’air.", "leg-raises": "Allongé, jambes tendues. Monte-les à la verticale, redescends sans toucher le sol.|Creuser le bas du dos.", "bird-dog": "À quatre pattes, tends le bras droit et la jambe gauche, dos plat, puis change de côté.|Bassin qui tourne.", "knee-plank": "Appui sur les avant-bras et les genoux, corps aligné. Tiens en respirant.|Fesses en l’air ou dos creusé."});
EXO_STRESS.unshift(
  [/montees? sur banc|step.?up/, ['genou', 'hanche']], [/squat sauter?|squat saute/, ['genou', 'cheville', 'hanche']], [/mountain/, ['poignet', 'epaule']], [/bird dog/, ['poignet', 'genou']],
  [/donkey/, ['poignet', 'genou']], [/fire hydrant|coquillage|abduction/, ['hanche']], [/tirage menton/, ['epaule']], [/arnold/, ['epaule']], [/elevations? frontale/, ['epaule']],
  [/curl barre droite/, ['poignet', 'coude']], [/pull.?over/, ['epaule']], [/rowing t.?bar|rowing sac|extension lombaire/, ['dos']], [/releve de genoux suspendu/, ['epaule', 'poignet']]
);
/* Variantes proposées après « Je ne peux pas », par groupe et par lieu */
var ONB_MORE = {
 "Pectoraux": {
  "sans": [
   "Pompes inclinées",
   "Pompes sur les genoux",
   "Pompes larges",
   "Pompes archer"
  ],
  "materiel": [
   "Pompes inclinées",
   "Pompes sur les genoux",
   "Pompes larges",
   "Pompes archer"
  ],
  "salle": [
   "Développé couché machine",
   "Développé couché Smith"
  ]
 },
 "Dos": {
  "salle": [
   "Tirage vertical prise serrée",
   "Tirage vertical prise inversée",
   "Rowing machine assis",
   "Rowing T-bar",
   "Rowing buste appuyé haltères",
   "Tirage poulie un bras",
   "Tractions prise large",
   "Tractions supination",
   "Tractions prise neutre",
   "Pull-over haltère"
  ],
  "materiel": [
   "Rowing buste appuyé haltères",
   "Tractions prise large",
   "Tractions supination",
   "Tractions prise neutre",
   "Pull-over haltère",
   "Rowing inversé pieds surélevés",
   "Rowing sac à dos",
   "Élévations en Y au sol"
  ],
  "sans": [
   "Rowing inversé pieds surélevés",
   "Rowing sac à dos",
   "Élévations en Y au sol"
  ]
 },
 "Épaules": {
  "salle": [
   "Développé Arnold",
   "Développé épaules machine",
   "Élévations latérales poulie",
   "Élévations frontales",
   "Oiseau machine",
   "Tirage menton haltères"
  ],
  "materiel": [
   "Développé Arnold",
   "Élévations frontales",
   "Tirage menton haltères",
   "Développé épaules kettlebell",
   "Élévations en T au sol"
  ],
  "sans": [
   "Élévations en T au sol"
  ]
 },
 "Biceps": {
  "salle": [
   "Curl incliné haltères",
   "Curl concentré",
   "Curl araignée",
   "Curl poulie un bras",
   "Curl barre droite",
   "Curl Zottman",
   "Curl assis haltères",
   "Curl marteau croisé"
  ],
  "materiel": [
   "Curl incliné haltères",
   "Curl concentré",
   "Curl araignée",
   "Curl Zottman",
   "Curl assis haltères",
   "Curl marteau croisé",
   "Curl sac à dos"
  ],
  "sans": [
   "Curl sac à dos"
  ]
 },
 "Triceps": {
  "salle": [
   "Extension nuque poulie",
   "Kickback poulie triceps",
   "Extension triceps machine",
   "Barre au front haltères",
   "Kickback haltère",
   "Développé serré haltères"
  ],
  "materiel": [
   "Barre au front haltères",
   "Kickback haltère",
   "Développé serré haltères",
   "Dips sur banc"
  ],
  "sans": [
   "Dips sur banc"
  ]
 },
 "Quadriceps": {
  "salle": [
   "Squat Smith",
   "Presse à cuisses unilatérale",
   "Squat avant",
   "Montées sur banc",
   "Montées sur banc haltères"
  ],
  "sans": [
   "Montées sur banc",
   "Fentes latérales",
   "Squat sauté",
   "Squat isométrique au mur",
   "Squat sumo"
  ],
  "materiel": [
   "Montées sur banc haltères",
   "Fentes latérales",
   "Squat isométrique au mur",
   "Squat sumo"
  ]
 },
 "Ischio-jambiers": {
  "salle": [
   "Leg curl debout",
   "Soulevé roumain haltères",
   "Extension lombaire"
  ],
  "materiel": [
   "Soulevé roumain haltères",
   "Soulevé roumain une jambe",
   "Marche de pont",
   "Leg curl glissé",
   "Good morning poids du corps"
  ],
  "sans": [
   "Soulevé roumain une jambe",
   "Marche de pont",
   "Leg curl glissé",
   "Good morning poids du corps"
  ]
 },
 "Fessiers": {
  "salle": [
   "Hip thrust machine",
   "Kickback machine",
   "Pull-through poulie",
   "Hip thrust haltère"
  ],
  "materiel": [
   "Hip thrust haltère",
   "Donkey kicks",
   "Fire hydrants",
   "Coquillages",
   "Fentes courtoisie"
  ],
  "sans": [
   "Donkey kicks",
   "Fire hydrants",
   "Coquillages",
   "Hip thrust au poids du corps",
   "Fentes courtoisie"
  ]
 },
 "Mollets": {
  "salle": [
   "Mollets Smith",
   "Mollets haltère",
   "Mollets une jambe"
  ],
  "materiel": [
   "Mollets haltère",
   "Mollets une jambe"
  ],
  "sans": [
   "Mollets une jambe"
  ]
 },
 "Abdominaux": {
  "salle": [
   "Crunch machine",
   "Relevé de genoux suspendu",
   "Crunch décliné",
   "Pallof press"
  ],
  "materiel": [
   "Relevé de genoux suspendu",
   "Crunch inversé",
   "Dead bug",
   "Crunch vélo",
   "Planche latérale",
   "Mountain climbers",
   "Relevé de jambes au sol",
   "Bird dog",
   "Gainage sur les genoux"
  ],
  "sans": [
   "Crunch inversé",
   "Dead bug",
   "Crunch vélo",
   "Planche latérale",
   "Mountain climbers",
   "Relevé de jambes au sol",
   "Bird dog",
   "Gainage sur les genoux"
  ]
 }
};
