'use strict';
/* ============ Bibliothèque d'exercices ============
   Format d'une ligne : Nom | matériel | drapeaux | image
   matériel : P poids du corps, H haltères, B barre, C poulie, M machine, S Smith (barre guidée), K kettlebell, E élastique, T barre de traction / anneaux / TRX, Z accessoire
   drapeaux : u unilatéral (un bras ou une jambe à la fois), a avancé (réservé aux niveaux intermédiaire et avancé)
   image : identifiant du dossier img/exo, seulement quand l'illustration montre exactement ce mouvement */
var CAT_RAW = {
  'Pectoraux': [
    'Développé couché barre|B||bench-press', 'Développé couché haltères|H||dumbbell-chest-press', 'Développé couché haltères prise neutre|H', 'Développé couché haltères un bras|H|u',
    'Développé incliné barre|B||incline-bench-press', 'Développé incliné haltères|H||incline-dumbbell-press', 'Développé incliné haltères prise neutre|H', 'Développé incliné haltères un bras|H|u',
    'Développé décliné barre|B||decline-bench-press', 'Développé décliné haltères|H', 'Développé couché Smith|S||smith-machine-bench-press', 'Développé incliné Smith|S', 'Développé décliné Smith|S',
    'Développé couché prise serrée (pecs et triceps)|B||close-grip-bench-press', 'Développé couché pause|B|a', 'Développé couché machine convergente|M||chest-press-machine', 'Développé incliné machine|M', 'Développé décliné machine|M',
    'Développé couché machine un bras|M|u', 'Presse pectorale assis|M||chest-press-machine', 'Presse poulie vis-à-vis debout|C', 'Presse poulie un bras debout|C|u', 'Presse poulie inclinée|C',
    'Écartés haltères banc plat|H||dumbbell-fly', 'Écartés haltères inclinés|H||incline-dumbbell-fly', 'Écartés haltères déclinés|H', 'Écartés poulie vis-à-vis haut vers bas|C||cable-crossover',
    'Écartés poulie bas vers haut|C', 'Écartés poulie à hauteur d’épaules|C', 'Écartés poulie un bras|C|u', 'Écartés couché poulie basse|C', 'Pec deck|M||pec-deck', 'Pec deck unilatéral|M|u',
    'Écartés au sol haltères|H', 'Développé au sol haltères|H', 'Développé au sol un bras haltère|H|u', 'Développé au sol kettlebell|K', 'Squeeze press haltères|H||dumbbell-squeeze-press', 'Svend press (disque)|Z',
    'Pompes|P||push-up', 'Pompes inclinées (mains surélevées)|P||incline-push-up', 'Pompes déclinées (pieds surélevés)|P||decline-push-up', 'Pompes sur les genoux|P||knee-push-up', 'Pompes larges|P||wide-push-up',
    'Pompes archer|P|ua|archer-push-up', 'Pompes avec rotation|P', 'Pompes sur poignées (amplitude)|Z', 'Pompes lestées|P|a', 'Pompes à une main|P|ua', 'Pompes claquées|P|a', 'Pompes anneaux|T|a', 'Pompes élastique|E',
    'Pompes spiderman|P', 'Pompes hindoues|P|a', 'Pompes tempo lent (4 secondes)|P', 'Dips pectoraux (buste penché)|P||dips', 'Dips machine pectoraux|M', 'Dips lestés pectoraux|P|a', 'Développé couché élastique|E',
    'Pull-over haltère|H||dumbbell-pullover', 'Pull-over machine|M', 'Écartés élastique|E'
  ],
  'Dos': [
    'Tractions pronation|T||pull-up', 'Tractions supination (chin-up)|T||chin-up', 'Tractions prise neutre|T||neutral-grip-pull-up', 'Tractions prise large|T||wide-grip-pull-up', 'Tractions prise serrée|T',
    'Tractions lestées|T|a', 'Tractions assistées à l’élastique|E', 'Tractions machine assistée|M', 'Tractions australiennes (rowing inversé)|T||inverted-row', 'Tractions australiennes pieds surélevés|T||feet-elevated-inverted-row',
    'Tractions commando|T|a', 'Tractions excentriques (descente lente)|T', 'Tractions un bras assistées|T|ua', 'Tractions archer|T|a', 'Tirage vertical prise large|C||lat-pulldown', 'Tirage vertical prise serrée|C||close-grip-lat-pulldown',
    'Tirage vertical prise neutre|C', 'Tirage vertical supination|C||reverse-grip-lat-pulldown', 'Tirage vertical un bras poulie|C|u', 'Tirage vertical unilatéral machine|M|u', 'Tirage vertical machine convergente|M',
    'Tirage bras tendus poulie haute|C||straight-arm-pulldown', 'Pull-over poulie|C||straight-arm-pulldown', 'Tirage horizontal poulie prise serrée|C||seated-cable-row', 'Tirage horizontal poulie prise large|C',
    'Tirage horizontal poulie prise neutre|C', 'Tirage horizontal un bras poulie|C|u|single-arm-cable-row', 'Tirage horizontal unilatéral machine|M|u', 'Rowing machine assis|M||machine-row', 'Rowing machine prise neutre|M',
    'Rowing haltère un bras banc|H|u|dumbbell-row', 'Rowing haltère un bras penché|H|u', 'Rowing haltères penché deux bras|H', 'Rowing haltère appui poitrine sur banc incliné|H||chest-supported-dumbbell-row',
    'Rowing haltère un bras appui poitrine|H|u', 'Rowing barre penché|B||bent-over-row', 'Rowing barre supination|B', 'Rowing Yates|B|a', 'Rowing Pendlay|B|a', 'Rowing T-bar|B||t-bar-row', 'Rowing T-bar appui poitrine|M',
    'Rowing Smith|S', 'Rowing Meadows (landmine un bras)|B|u', 'Rowing kettlebell un bras|K|u', 'Rowing kettlebell deux bras|K', 'Rowing élastique|E', 'Rowing élastique un bras|E|u', 'Rowing TRX|T', 'Rowing renégat|H|ua',
    'Rowing sac à dos|Z||backpack-row', 'Soulevé de terre|B||deadlift', 'Soulevé de terre sumo|B||sumo-deadlift', 'Soulevé de terre barre hexagonale|B', 'Soulevé de terre haltères|H', 'Rack pull|B', 'Soulevé de terre déficit|B|a',
    'Extensions lombaires banc|M||back-extensions', 'Extensions lombaires lestées|M', 'Superman|P||superman', 'Superman alterné|P|u', 'Nage au sol (swimmer)|P', 'Shrugs barre|B', 'Shrugs haltères|H||shrugs', 'Shrugs Smith|S',
    'Shrugs machine|M', 'Shrugs un bras haltère|H|u', 'Shrugs poulie basse|C', 'Pull-over haltère dos|H||dumbbell-pullover', 'Tirage poulie basse un bras|C|u', 'Face pull dos|C||face-pulls'
  ],
  'Épaules': [
    'Développé militaire barre debout|B||overhead-press', 'Développé militaire barre assis|B', 'Développé épaules haltères assis|H||dumbbell-shoulder-press', 'Développé épaules haltères debout|H', 'Développé épaules haltères un bras|H|u',
    'Développé Arnold|H||arnold-press', 'Développé épaules machine|M||shoulder-press-machine', 'Développé épaules machine un bras|M|u', 'Développé épaules Smith|S', 'Développé kettlebell un bras|K|u|kettlebell-press',
    'Développé kettlebell bottom-up|K|ua', 'Push press barre|B|a', 'Développé landmine un bras|B|u', 'Développé épaules poulie un bras|C|u', 'Développé épaules élastique|E', 'Pompes pike|P||pike-push-up', 'Pompes pike pieds surélevés|P|a',
    'Élévations latérales haltères|H||lateral-raises', 'Élévations latérales haltères assis|H', 'Élévations latérales un bras appuyé|H|u', 'Élévations latérales poulie basse un bras|C|u|cable-lateral-raise', 'Élévations latérales poulie deux bras|C',
    'Élévations latérales machine|M', 'Élévations latérales élastique|E', 'Élévations latérales penché|H', 'Élévations frontales haltères|H||front-raises', 'Élévations frontales poulie|C', 'Élévations frontales disque|Z',
    'Élévations frontales un bras alterné|H|u', 'Élévations en Y banc incliné|H', 'Élévations en Y au sol|P||prone-y-raise', 'Élévations en T au sol|P||prone-t-raise', 'Oiseau haltères penché|H||rear-delt-fly', 'Oiseau haltères banc incliné|H',
    'Oiseau poulie vis-à-vis|C', 'Oiseau un bras poulie|C|u', 'Oiseau machine (reverse pec deck)|M||reverse-pec-deck', 'Oiseau élastique|E', 'Face pull poulie corde|C||face-pulls', 'Face pull élastique|E', 'Tirage menton barre|B',
    'Tirage menton haltères|H||dumbbell-upright-row', 'Tirage menton poulie|C', 'Rotation externe poulie un bras|C|u', 'Rotation externe haltère couché sur le côté|H|u', 'Rotation externe élastique|E|u', 'Cuban press|H',
    'Lu raises|H', 'Marche en position de pompe haute|P', 'Développé couché prise serrée épaules|B'
  ],
  'Biceps': [
    'Curl barre droite|B||barbell-curl', 'Curl barre EZ|B||ez-bar-curl', 'Curl barre EZ prise serrée|B', 'Curl barre EZ prise large|B', 'Curl haltères debout simultané|H||biceps-curl', 'Curl haltères alterné|H|u|alternating-dumbbell-curl',
    'Curl haltères assis|H||seated-dumbbell-curl', 'Curl incliné haltères|H||incline-dumbbell-curl', 'Curl incliné haltères un bras|H|u', 'Curl marteau|H||hammer-curls', 'Curl marteau alterné|H|u', 'Curl marteau unilatéral (un bras)|H|u',
    'Curl marteau croisé devant le torse|H|u|cross-body-hammer-curl', 'Curl marteau incliné|H', 'Curl marteau corde poulie basse|C', 'Curl marteau corde un bras|C|u', 'Curl pupitre barre EZ (Larry Scott)|B||preacher-curl', 'Curl pupitre haltère un bras|H|u',
    'Curl pupitre machine|M', 'Curl pupitre machine unilatéral|M|u', 'Curl pupitre poulie|C', 'Curl concentration|H|u|concentration-curl', 'Curl araignée (spider curl)|H||spider-curl', 'Curl araignée barre EZ|B', 'Curl poulie basse barre|C||cable-curl',
    'Curl poulie basse un bras|C|u|single-arm-cable-curl', 'Curl poulie haute double biceps|C', 'Curl poulie haute un bras|C|u', 'Curl Bayesian poulie un bras|C|u', 'Curl Bayesian haltère couché|H|u', 'Curl poulie dos à la poulie (bras en arrière)|C|u',
    'Curl Zottman|H||zottman-curl', 'Curl 21 (sept-sept-sept)|B', 'Curl drag (barre le long du corps)|B', 'Curl machine assis|M', 'Curl TRX|T', 'Curl élastique|E', 'Curl élastique un bras|E|u', 'Curl kettlebell|K', 'Curl kettlebell un bras|K|u',
    'Curl sac à dos|Z||backpack-biceps-curl', 'Curl serviette en isométrie|P', 'Curl incliné poulie|C', 'Curl prise inversée barre EZ biceps|B', 'Curl barre debout dos au mur|B', 'Curl marteau pupitre|H|u', 'Curl pupitre prise marteau|H|u',
    'Curl Waiter|H', 'Curl strict contre un mur|H'
  ],
  'Triceps': [
    'Dips triceps (buste droit)|P||dips', 'Dips entre bancs (bench dips)|P||bench-dip', 'Dips machine|M', 'Dips lestés|P|a', 'Dips anneaux|T|a', 'Barre au front barre EZ|B||skull-crushers', 'Barre au front haltères|H||dumbbell-skull-crusher',
    'Barre au front haltère un bras|H|u', 'Barre au front poulie basse|C', 'Barre au front inclinée|B', 'Extension poulie haute corde|C', 'Extension poulie haute barre droite|C||tricep-pushdowns', 'Extension poulie haute barre V|C',
    'Extension poulie un bras prise pronation|C|u', 'Extension poulie un bras prise supination|C|u', 'Extension nuque haltère deux mains|H||overhead-triceps-extension', 'Extension nuque haltère un bras|H|u', 'Extension nuque poulie corde|C||cable-overhead-triceps-extension',
    'Extension nuque poulie un bras|C|u', 'Extension nuque barre EZ|B', 'Kickback haltère|H|u|dumbbell-kickback', 'Kickback triceps poulie|C|u|cable-triceps-kickback', 'Développé couché prise serrée triceps|B||close-grip-bench-press',
    'Développé prise serrée haltères|H', 'Développé prise serrée Smith|S', 'Pompes diamant|P||diamond-push-up', 'Pompes prise serrée|P', 'Extension triceps machine|M||machine-triceps-extension', 'JM press|B|a', 'Tate press|H', 'Extension triceps élastique|E',
    'Extension triceps TRX|T', 'Extension triceps au sol haltères|H', 'Pompes triceps sur banc|P', 'Extension poulie haute à genoux|C', 'Extension triceps couché poulie|C', 'Squeeze press triceps|H', 'Dips assis machine|M', 'Extension nuque assis machine|M'
  ],
  'Avant-bras': [
    'Curl poignets barre|B||wrist-curl', 'Curl poignets haltères|H', 'Curl poignets un bras haltère|H|u', 'Extension poignets (dos de la main)|H', 'Extension poignets barre|B', 'Curl inversé barre EZ|B||reverse-curl',
    'Curl inversé barre droite|B', 'Curl inversé poulie|C', 'Curl inversé haltères|H', 'Marche du fermier|H||farmers-walk', 'Marche valise un bras (suitcase carry)|H|u', 'Marche du fermier kettlebell|K', 'Suspension à la barre (dead hang)|T',
    'Suspension un bras|T|ua', 'Rotation du poignet pronation supination|H|u', 'Pincement de disque (plate pinch)|Z', 'Enroulement de barre (wrist roller)|Z', 'Pince à main (gripper)|Z', 'Curl marteau avant-bras lent|H', 'Soulevé de terre prise mixte lourde|B',
    'Relevés de poignets sur banc|H', 'Rotation de barre épaisse|Z'
  ],
  'Quadriceps': [
    'Squat barre|B||squat', 'Squat barre pause|B|a', 'Squat avant|B||front-squat', 'Squat Smith|S||smith-machine-squat', 'Squat gobelet haltère|H||goblet-squat', 'Squat gobelet kettlebell|K', 'Squat haltères sur les épaules|H',
    'Squat Zercher|B|a', 'Hack squat machine|M||hack-squat', 'Presse à cuisses|M||leg-press', 'Presse à cuisses unilatérale|M|u|single-leg-leg-press', 'Presse à cuisses pieds bas|M', 'Presse horizontale|M', 'Squat à la ceinture (belt squat)|M',
    'Leg extension|M||leg-extension', 'Leg extension unilatéral|M|u', 'Leg extension tempo lent|M', 'Squat bulgare haltères|H|u|bulgarian-split-squat', 'Squat bulgare poids du corps|P|u', 'Squat bulgare Smith|S|u', 'Squat bulgare kettlebell|K|u',
    'Fentes marchées haltères|H|u|dumbbell-lunge', 'Fentes statiques haltères|H|u', 'Fentes avant barre|B|u', 'Fentes avant Smith|S|u', 'Fentes arrière haltères|H|u|reverse-lunge', 'Fentes sautées|P|ua', 'Fentes latérales|H|u|lateral-lunge',
    'Fentes croisées (curtsy)|P|u|curtsy-lunge', 'Fentes marchées poids du corps|P|u', 'Step-up banc haltères|H|u|dumbbell-step-up', 'Step-up poids du corps|P|u|step-ups', 'Step-up latéral|P|u', 'Squat pistol assisté|P|ua', 'Squat pistol sur banc|P|ua',
    'Squat sauté|P||jump-squat', 'Squat poids du corps|P||bodyweight-squat', 'Squat avec pause en bas|P', 'Squat tempo lent|P', 'Squat isométrique contre un mur (wall sit)|P||wall-sit', 'Sissy squat|P|a', 'Squat landmine|B', 'Squat poitrine kettlebell|K',
    'Squat élastique|E', 'Squat tempo avec haltère|H', 'Squat sumo haltère quadriceps|H||sumo-squat', 'Thruster haltères|H|a', 'Marche en squat|P', 'Squat en fente statique poids du corps|P|u', 'Leg press un pied haut|M|u',
    'Fentes en marchant avec barre|B|u', 'Squat box (assis sur un banc)|B', 'Squat gobelet pause|H', 'Descente de chaise lente|P', 'Saut sur box|P|a', 'Fentes marchées kettlebell|K|u', 'Squat unijambiste sur banc|P|ua'
  ],
  'Ischio-jambiers': [
    'Soulevé de terre roumain barre|B||romanian-deadlift', 'Soulevé de terre roumain haltères|H||dumbbell-romanian-deadlift', 'Soulevé de terre roumain un bras|H|u', 'Soulevé de terre roumain une jambe|H|u|single-leg-romanian-deadlift',
    'Soulevé de terre jambes tendues|B', 'Soulevé de terre unilatéral kettlebell|K|u', 'Soulevé de terre en appui décalé (B-stance)|H|u', 'Good morning barre|B||good-morning', 'Good morning poids du corps|P||bodyweight-good-mornings',
    'Leg curl allongé|M||leg-curl', 'Leg curl allongé unilatéral|M|u', 'Leg curl assis|M||seated-leg-curl', 'Leg curl assis unilatéral|M|u', 'Leg curl debout unilatéral|M|u|standing-leg-curl-machine', 'Leg curl poulie cheville|C|u',
    'Leg curl haltère entre les pieds|H', 'Nordic curl|P|a', 'Nordic curl assisté élastique|E', 'Glute-ham raise|M|a', 'Curl ischio sur sliders|P||sliding-hamstring-curl', 'Curl ischio sur swiss ball|Z', 'Curl ischio pont sur swiss ball|Z',
    'Kettlebell swing|K', 'Kettlebell swing un bras|K|u', 'Pull-through poulie|C||cable-pull-through', 'Pont ischio talons surélevés|P', 'Pont ischio une jambe talon surélevé|P|u', 'Soulevé de terre sumo ischios|B||sumo-deadlift',
    'Extension de hanche banc à 45°|M||back-extensions', 'Extension de hanche une jambe banc à 45°|M|u', 'Good morning assis|B|a', 'Rack pull jambes tendues|B', 'Soulevé de terre roumain Smith|S', 'Curl jambes sur TRX|T'
  ],
  'Fessiers': [
    'Hip thrust barre|B||hip-thrusts', 'Hip thrust haltère|H||dumbbell-hip-thrust', 'Hip thrust machine|M||hip-thrust-machine', 'Hip thrust Smith|S', 'Hip thrust une jambe haltère|H|u', 'Hip thrust poids du corps|P||bodyweight-hip-thrust',
    'Hip thrust une jambe poids du corps|P|u', 'Hip thrust élastique|E', 'Pont fessier|P||glute-bridge', 'Pont fessier une jambe|P|u|single-leg-glute-bridge', 'Pont fessier marché|P||glute-bridge-march', 'Pont fessier élastique aux genoux|E',
    'Pont fessier lesté|H', 'Pont fessier pieds surélevés|P', 'Kickback poulie fessier|C|u|cable-kickback', 'Kickback machine fessier|M|u|machine-glute-kickback', 'Donkey kick|P|u|donkey-kicks', 'Donkey kick élastique|E|u', 'Donkey kick cheville lestée|P|u',
    'Fire hydrant|P|u|fire-hydrants', 'Fire hydrant élastique|E|u', 'Clamshell|P|u|clamshells', 'Clamshell élastique|E|u', 'Abduction machine|M||hip-abduction-machine', 'Abduction poulie debout|C|u', 'Abduction couché sur le côté|P|u',
    'Abduction debout élastique|E|u', 'Marche latérale élastique|E', 'Monster walk élastique|E', 'Squat sumo haltère|H||sumo-squat', 'Squat sumo barre|B', 'Squat sumo kettlebell|K', 'Squat sumo poids du corps|P', 'Fentes arrière fessiers (buste penché)|H|u',
    'Fentes bulgares fessiers (buste penché)|H|u', 'Step-up haut fessiers|H|u', 'Frog pump|P', 'Squat profond poids du corps|P', 'Fentes arrière poids du corps|P|u', 'Pont fessier avec haltère sur le bassin|H', 'Extension de hanche à quatre pattes poulie|C|u',
    'Rotation de hanche couché élastique|E|u', 'Passage de barrière (hip circle)|P', 'Squat Smith pieds avancés|S', 'Presse à cuisses pieds hauts écartés|M', 'Pont fessier une jambe sur banc|P|u', 'Hip thrust pause lente|B'
  ],
  'Mollets': [
    'Mollets debout machine|M||standing-calf-raise-machine', 'Mollets debout machine unilatéral|M|u', 'Mollets debout Smith|S||smith-machine-calf-raise', 'Mollets debout haltère un bras|H|u|dumbbell-calf-raise', 'Mollets debout poids du corps|P||calf-raises',
    'Mollets une jambe sur marche|P|u|single-leg-calf-raise', 'Mollets assis machine|M||seated-calf-raise', 'Mollets assis haltères|H', 'Mollets assis barre|B', 'Mollets à la presse|M||leg-press-calf-raise', 'Mollets à la presse unilatéral|M|u',
    'Mollets âne (donkey calf raise)|M', 'Mollets élastique|E', 'Marche sur la pointe des pieds|P', 'Corde à sauter|Z', 'Relevés de pointes de pieds (tibial antérieur)|P', 'Mollets debout barre|B', 'Mollets sauts sur place|P',
    'Mollets une jambe haltère|H|u', 'Mollets excentriques une jambe|P|u'
  ],
  'Abdominaux': [
    'Crunch|P||crunches', 'Crunch jambes surélevées|P', 'Crunch décliné|P||decline-crunch', 'Crunch inversé|P||reverse-crunch', 'Crunch poulie haute à genoux|C||cable-crunch', 'Crunch poulie unilatéral (obliques)|C|u', 'Crunch machine|M||machine-abdominal-crunch',
    'Crunch lesté|H', 'Crunch vélo|P||bicycle-crunch', 'Relevé de jambes allongé|P||leg-raises', 'Relevé de jambes suspendu|T||hanging-leg-raise', 'Relevé de genoux suspendu|T||hanging-knee-raise', 'Relevé de genoux chaise romaine|M',
    'Toes to bar|T|a', 'Gainage planche|P||plank', 'Gainage planche sur les genoux|P||knee-plank', 'Gainage planche latérale|P|u|side-plank', 'Planche latérale avec relevé de hanche|P|u', 'Planche dynamique (haut-bas)|P', 'Planche avec toucher d’épaule|P',
    'Planche avec élévation de jambe|P', 'Planche sur ballon (stir the pot)|Z|a', 'Roue abdominale|Z||ab-wheel-rollout', 'Roue abdominale à genoux|Z', 'Russian twist|P||russian-twists', 'Russian twist lesté|H', 'Mountain climbers|P||mountain-climbers',
    'Dead bug|P||dead-bug', 'Dead bug avec haltère|H', 'Bird dog|P|u|bird-dog', 'Pallof press poulie|C|u|pallof-press', 'Pallof press élastique|E|u', 'Woodchopper poulie haut vers bas|C|u', 'Woodchopper poulie bas vers haut|C|u',
    'Coupe de bois haltère|H', 'Hollow body hold|P', 'Relevés de buste V-ups|P', 'Jackknife|P', 'Flexion latérale haltère (obliques)|H|u', 'Flexion latérale poulie|C|u', 'Gainage fallout TRX|T|a', 'Dragon flag|P|a', 'Sit-up|P',
    'Sit-up lesté|H', 'Relevés de jambes au sol avec ballon|Z', 'Torsion du buste à la poulie|C|u', 'Gainage ours (bear plank)|P', 'Montée de genoux en planche|P', 'Crunch oblique|P|u', 'Toucher de talons|P|u', 'Relevé de bassin|P',
    'Rotation du tronc kettlebell|K', 'Gainage dos au mur|P', 'Planche inversée|P', 'Planche sur les coudes avec rotation|P|u'
  ],
  'Combat': [
    'Shadowboxing 3 minutes|P', 'Jab direct (shadow)|P|u', 'Jab et cross (shadow)|P', 'Jab, cross, crochet (shadow)|P', 'Crochet du bras avant (shadow)|P|u', 'Crochet du bras arrière (shadow)|P|u', 'Uppercut (shadow)|P|u',
    'Enchaînement 1-2-3-2 (shadow)|P', 'Esquives et pas chassés (shadow)|P', 'Esquive et contre-attaque (shadow)|P', 'Parades et blocages (shadow)|P', 'Jab sur sac lourd|Z', 'Jab et cross sur sac lourd|Z', 'Crochets sur sac lourd|Z',
    'Uppercuts sur sac lourd|Z', 'Enchaînement 1-2-3-2 sur sac lourd|Z', 'Round de sac lourd 3 minutes|Z', 'Frappes explosives sur sac lourd (10 secondes)|Z', 'Poire de vitesse|Z', 'Balle de vitesse (double end)|Z|a',
    'Ground and pound sur sac au sol|Z', 'Low kick sur sac|Z|u', 'Middle kick sur sac|Z|u', 'High kick sur sac|Z|ua', 'Teep (coup de pied frontal) sur sac|Z|u', 'Genoux sur sac (clinch)|Z|u', 'Coudes sur sac|Z|u',
    'Combinaison poings et low kick sur sac|Z', 'Pattes d’ours : jab et cross (partenaire)|Z', 'Pattes d’ours : combinaisons de 4 coups|Z', 'Boucliers de frappe : middle kick (partenaire)|Z|u',
    'Boucliers de frappe : low kick (partenaire)|Z|u', 'Teep (coup de pied frontal)|P|u', 'Low kick|P|u', 'Middle kick (coup de pied circulaire)|P|u', 'High kick|P|ua', 'Coup de pied latéral (side kick)|P|u',
    'Coup de pied en crochet (hook kick)|P|ua', 'Coup de pied retourné (spinning back kick)|P|ua', 'Coup de pied sauté frontal|P|ua', 'Chambre de jambe (genou haut et maintien)|P|u', 'Kick lent contrôlé 3 secondes (équilibre)|P|u',
    'Genou direct (muay-thaï)|P|u', 'Genou circulaire (muay-thaï)|P|u', 'Genou sauté|P|ua', 'Coude horizontal (shadow)|P|u', 'Coude montant (shadow)|P|u', 'Coude descendant (shadow)|P|u', 'Combinaison jab, cross, low kick|P',
    'Combinaison jab, cross, crochet, middle kick|P', 'Combinaison poings, sprawl et remontée (MMA)|P', 'Clinch : travail de nuque et genoux (partenaire)|Z', 'Sprawl|P', 'Pénétration double jambe (shadow)|P',
    'Pas de lutte (position et déplacements)|P', 'Fuite de hanche (shrimp)|P|u', 'Fuite de hanche en déplacement|P', 'Pont de hanches de lutte (bridge)|P', 'Pont de lutte sur les épaules|P|a', 'Montée en pont (upa)|P',
    'Relevé technique (technical stand-up)|P|u', 'Roulade avant|P', 'Roulade arrière|P', 'Chute arrière (breakfall)|P', 'Chute latérale (breakfall)|P|u', 'Marche de l’ours (bear crawl)|P', 'Marche du crabe|P',
    'Déplacement de lézard (lizard crawl)|P', 'Roulade de granby|P|u', 'Tractions à la serviette (grip kimono)|T|a', 'Corde à grimper avec les jambes|Z|a', 'Corde à grimper sans les jambes|Z|a',
    'Mannequin de grappling : soulevé et projection|Z|a', 'Renforcement de la nuque en isométrie (mains)|P', 'Renforcement de la nuque à l’élastique|E', 'Jab à l’élastique|E|u', 'Cross à l’élastique|E|u', 'Crochet à l’élastique|E|u',
    'Uppercut à l’élastique|E|u', 'Cross à la poulie|C|u', 'Crochet à la poulie|C|u', 'Kick à la poulie|C|u', 'Genou à la poulie|C|u'
  ],
  'Explosivité': [
    'Lancer de disque (athlétisme)|Z|ua', 'Lancer de disque : rotation d’imitation à la poulie|C|u', 'Lancer de disque : rotation d’imitation à l’élastique|E|u', 'Lancer de disque : rotation avec ballon médicinal|Z|u',
    'Lancer de poids (athlétisme)|Z|ua', 'Lancer de poids : poussée avec ballon médicinal|Z|u', 'Lancer de javelot : imitation à l’élastique|E|u', 'Lancer de ballon médicinal contre le mur (poitrine)|Z',
    'Lancer de ballon médicinal au-dessus de la tête|Z', 'Lancer de ballon médicinal à une main|Z|u', 'Lancer de ballon médicinal vers l’arrière par-dessus la tête|Z', 'Lancer de ballon médicinal en rotation au mur|Z|u',
    'Lancer de ballon médicinal depuis le squat vers le haut|Z', 'Slam ball|Z', 'Slam ball en rotation|Z|u', 'Lancer de sac de sable par-dessus l’épaule|Z|a', 'Lancer de kettlebell vers l’avant (extérieur)|K|a',
    'Retournement de pneu|Z|a', 'Frappe de masse sur pneu|Z', 'Frappe de masse latérale sur pneu|Z|u', 'Épaulé de puissance barre (power clean)|B|a', 'Arraché de puissance barre (power snatch)|B|a', 'Épaulé-jeté barre|B|a',
    'Épaulé haltère un bras|H|ua', 'Arraché haltère un bras|H|ua', 'Épaulé kettlebell un bras|K|u', 'Arraché kettlebell un bras|K|ua', 'Push press haltères|H', 'Squat sauté avec haltères|H|a', 'Sauts en longueur sans élan|P',
    'Sauts latéraux (skater jumps)|P|u', 'Foulées bondissantes (bounds)|P', 'Sauts de haies|Z|a', 'Sauts en contrebas (drop jump)|P|a', 'Sauts groupés (tuck jumps)|P|a', 'Battle ropes : vagues alternées|Z',
    'Battle ropes : vagues simultanées|Z', 'Battle ropes : slams|Z', 'Traîneau poussé (sled push)|Z', 'Traîneau tiré à reculons|Z', 'Corde à sauter : rounds de 3 minutes|Z', 'Corde à sauter : double passage (double unders)|Z|a',
    'Sprints de 20 mètres|P', 'Navettes (shuttle run)|P', 'Échelle de rythme (agility ladder)|Z', 'Burpee boxeur (avec coups)|P', 'Port de sac de sable sur l’épaule|Z', 'Soulevé de sac de sable|Z',
    'Tirage de corde (rope pull) mains sur mains|Z'
  ]
};
var CAT_EQ = { P: 'Poids du corps', H: 'Haltères', B: 'Barre', C: 'Poulie', M: 'Machine', S: 'Smith', K: 'Kettlebell', E: 'Élastique', T: 'Barre de traction ou anneaux', Z: 'Accessoire' };
var CAT_LOC = { P: ['sans', 'materiel', 'salle'], H: ['materiel', 'salle'], K: ['materiel', 'salle'], E: ['materiel', 'salle'], T: ['materiel', 'salle'], Z: ['materiel', 'salle'], B: ['salle'], C: ['salle'], M: ['salle'], S: ['salle'] };

/* Exercices qui exigent un banc. b : banc plat (un banc inclinable convient aussi) ; i : banc inclinable. Vérifié par tests/run.py */
var CAT_BANC = {
  b: ['Développé couché haltères', 'Développé couché haltères un bras', 'Écartés haltères banc plat', 'Rowing haltère un bras banc', 'Step-up banc haltères', 'Squat pistol sur banc', 'Squat unijambiste sur banc', 'Hip thrust haltère', 'Hip thrust une jambe haltère', 'Hip thrust poids du corps', 'Hip thrust une jambe poids du corps', 'Pont fessier une jambe sur banc', 'Curl Bayesian haltère couché', 'Crunch décliné', 'Step-up haut fessiers'],
  i: ['Développé incliné haltères', 'Développé incliné haltères un bras', 'Écartés haltères inclinés', 'Curl incliné haltères', 'Curl incliné haltères un bras', 'Rowing haltère appui poitrine sur banc incliné']
};
/* Matériel déclarable à la maison : clé, libellé, aide, lettre du catalogue */
var CAT_MAT = [['halteres', 'Haltères', 'Fixes ou réglables', 'H'], ['kettlebell', 'Kettlebell', '', 'K'], ['banc', 'Banc plat', 'Ou tout banc', ''], ['banc_incl', 'Banc inclinable', 'Dossier réglable', ''], ['traction', 'Barre de traction', 'Ou anneaux, TRX', 'T'], ['elastiques', 'Élastiques', 'Bandes de résistance', 'E'], ['accessoires', 'Accessoires', 'Roue abdominale, swiss ball…', 'Z']];
var CAT_MAT_DEF = ['halteres', 'traction'];

var Catalogue = {
  list: [], byName: {},
  init: function () {
    Catalogue.list = []; Catalogue.byName = {};
    Object.keys(CAT_RAW).forEach(function (g) {
      CAT_RAW[g].forEach(function (line) {
        var p = line.split('|'), e = { nom: p[0], groupe: g, eq: p[1], uni: (p[2] || '').indexOf('u') >= 0, adv: (p[2] || '').indexOf('a') >= 0, img: p[3] || '' };
        if (Catalogue.byName[e.nom.toLowerCase() + '|' + g]) return;
        e.banc = CAT_BANC.i.indexOf(e.nom) >= 0 ? 'i' : CAT_BANC.b.indexOf(e.nom) >= 0 ? 'b' : '';
        Catalogue.byName[e.nom.toLowerCase() + '|' + g] = e; Catalogue.byName[e.nom.toLowerCase()] = Catalogue.byName[e.nom.toLowerCase()] || e; Catalogue.list.push(e);
      });
    });
  },
  /* L'exercice est-il réalisable avec le matériel déclaré ? Salle : tout. Maison : lettres du matériel cochées, plus le banc si l'exercice en exige un. Sans matériel : poids du corps, sans banc. */
  okMat: function (e, d) {
    var lieu = d.lieu || 'salle'; if (lieu === 'salle') return true;
    var own = lieu === 'sans' ? [] : (d.materiel || CAT_MAT_DEF);
    if (e.eq !== 'P') { var ok = false; CAT_MAT.forEach(function (m) { if (m[3] === e.eq && own.indexOf(m[0]) >= 0) ok = true; }); if (!ok) return false; }
    if (e.banc === 'i') return own.indexOf('banc_incl') >= 0;
    if (e.banc === 'b') return own.indexOf('banc') >= 0 || own.indexOf('banc_incl') >= 0;
    return true;
  },
  find: function (nom) { return Catalogue.byName[String(nom || '').toLowerCase()] || null; },
  /* Exercices d'un groupe réalisables à cet endroit, au niveau demandé */
  pool: function (g, loc, niv) {
    return Catalogue.list.filter(function (e) { return e.groupe === g && CAT_LOC[e.eq].indexOf(loc) >= 0 && (niv !== 'debutant' || !e.adv); }).map(function (e) { return e.nom; });
  },
  search: function (q, g, eq, uni) {
    var k = Sante.norm(q || '');
    return Catalogue.list.filter(function (e) { return (!g || e.groupe === g) && (!eq || e.eq === eq) && (!uni || e.uni) && (!k || Sante.norm(e.nom).indexOf(k) >= 0); });
  },
  inMine: function (e) { return db.exercises.some(function (x) { return x.nom.toLowerCase() === e.nom.toLowerCase() && x.groupe === e.groupe; }); },
  /* Conseils généraux selon la famille du mouvement (techniques valables pour tous les exercices de la famille) */
  FAM: [
    [/curl bayesian|poulie dos a la poulie/, 'Poulie basse, dos tourné à la poulie, bras en arrière du corps. Plie le coude pour monter la main sans bouger le bras : le biceps reste étiré en bas du mouvement.|Avancer le coude. Le bras doit rester derrière le corps.'],
    [/curl pupitre|curl incline|curl araignee|spider/, 'Bras calé (pupitre, banc ou appui). Monte la charge sans décoller le coude, descends lentement jusqu’à presque tendre le bras.|Balancer pour monter. Tendre le bras d’un coup en bas.'],
    [/curl marteau|marteau/, 'Paumes face à face, coudes près du corps. Monte l’haltère sans tourner le poignet, descends lentement.|Balancer le buste, coudes qui avancent.'],
    [/curl concentration/, 'Assis, coude contre l’intérieur de la cuisse. Monte l’haltère en contractant fort, descends lentement.|Aider avec l’épaule.'],
    [/curl inverse/, 'Prise pronation (paumes vers le bas), coudes fixes. Monte la barre en gardant les poignets neutres, descends lentement.|Casser les poignets, charge trop lourde.'],
    [/curl poignet|extension poignet/, 'Avant-bras calés sur un banc ou les cuisses, poignets dans le vide. Monte et descends uniquement avec les poignets, sans à-coups.|Charge trop lourde, mouvement trop rapide.'],
    [/curl/, 'Coudes fixes le long du corps. Monte la charge en contractant le biceps, descends en 2 à 3 secondes.|Balancer le buste pour monter la charge.'],
    [/kickback/, 'Buste penché ou à quatre pattes, bras (ou jambe) collé au corps. Tends en contractant, marque 1 seconde, reviens lentement.|Balancer, cambrer le dos.'],
    [/extension poulie|extension triceps|extension nuque|barre au front|jm press|tate press/, 'Coudes fixes, seul l’avant-bras bouge. Tends complètement, contracte, puis reviens lentement jusqu’à sentir l’étirement.|Écarter les coudes, aider avec les épaules.'],
    [/dips/, 'Bras tendus, épaules basses. Descends jusqu’à environ 90° au coude, puis pousse. Buste droit pour cibler les triceps, penché pour les pectoraux.|Descendre trop bas si l’épaule tire. Arrête si douleur.'],
    [/pompe|push.?up/, 'Corps gainé en ligne droite, mains sous les épaules. Descends poitrine vers le sol, coudes à 45°, puis pousse.|Bassin qui s’affaisse, coudes grands ouverts.'],
    [/developpe.*(couche|incline|decline)|presse pectorale|squeeze press|svend/, 'Omoplates serrées et basses, pieds ancrés au sol. Descends sous contrôle vers le bas des pectoraux, puis pousse sans verrouiller brutalement les coudes.|Rebondir sur la poitrine, décoller les fessiers du banc.'],
    [/ecartes|pec deck|crossover|presse poulie/, 'Bras légèrement fléchis et fixes. Ouvre jusqu’à sentir l’étirement des pectoraux, puis ramène en serrant.|Plier et tendre les coudes comme pour un développé.'],
    [/pull.?over/, 'Bras presque tendus, allongé ou face à la poulie. Descends la charge derrière la tête (ou vers les cuisses à la poulie) puis reviens en contractant.|Trop de flexion des coudes, dos cambré.'],
    [/tirage vertical|traction|tirage bras tendus/, 'Épaules basses, poitrine sortie. Tire les coudes vers les côtés du buste jusqu’au menton, reviens bras tendus en contrôle.|Se balancer, tirer avec les bras seulement.'],
    [/tirage horizontal|rowing|tirage poulie basse/, 'Dos plat, omoplates serrées en fin de mouvement. Tire vers le bas du ventre (ou la hanche), coude près du corps, reviens lentement.|Arrondir le dos, tirer avec le haut du corps qui se balance.'],
    [/souleve de terre|rack pull/, 'Barre contre les jambes, dos plat, abdos serrés. Pousse le sol avec les jambes puis redresse les hanches, descends en reculant le bassin.|Dos arrondi, barre loin du corps. Commence léger.'],
    [/good morning|extension de hanche|extension lombaire|hyperextension/, 'Dos plat, hanches qui reculent. Penche le buste jusqu’à sentir les ischios, remonte en serrant les fessiers.|Arrondir le dos, aller trop bas.'],
    [/shrug/, 'Bras le long du corps. Monte les épaules droit vers les oreilles, marque 1 seconde, descends.|Faire des rotations d’épaules.'],
    [/developpe.*(epaule|militaire|arnold|kettlebell|landmine)|push press/, 'Gainé, fessiers serrés. Pousse la charge au-dessus de la tête en rentrant légèrement le menton, redescends au niveau des clavicules.|Cambrer le bas du dos, pousser vers l’avant.'],
    [/elevation.*lateral|elevations lateral/, 'Légère flexion des coudes. Monte les bras sur les côtés jusqu’à hauteur d’épaules, descends en 2 secondes.|Monter trop haut, lancer avec le buste.'],
    [/elevation.*frontale/, 'Bras tendus devant toi, monte jusqu’à hauteur d’épaules, descends lentement.|Balancer le buste.'],
    [/oiseau|reverse pec|elevation.*(en y|en t)/, 'Buste penché, dos plat. Ouvre les bras sur les côtés en serrant les omoplates, reviens lentement.|Hausser les épaules, charge trop lourde.'],
    [/face pull|rotation externe/, 'Coudes hauts (face pull) ou collés au corps (rotation). Tire ou tourne en serrant les omoplates, contrôle le retour.|Charge trop lourde, buste qui recule.'],
    [/tirage menton/, 'Prise légèrement plus large que les épaules. Monte la charge le long du corps jusqu’à la poitrine, coudes plus hauts que les mains.|Monter au-dessus de la poitrine si l’épaule tire.'],
    [/fente|lunge|step.?up|squat bulgare|pistol|curtsy/, 'Buste droit, genou avant dans l’axe du pied. Descends sous contrôle, puis pousse dans le talon avant. Un côté après l’autre.|Genou qui rentre, pas trop petit ou trop grand.'],
    [/squat|presse|hack|ceinture|sissy|wall sit/, 'Pieds largeur d’épaules, genoux dans l’axe des pieds, dos droit. Descends au moins jusqu’aux cuisses parallèles, pousse dans tout le pied.|Talons qui décollent, genoux qui rentrent, dos arrondi.'],
    [/leg extension/, 'Dos calé, genoux alignés avec l’axe de la machine. Tends les jambes, contracte 1 seconde, redescends en 2 à 3 secondes.|Balancer la charge, décoller les fesses.'],
    [/leg curl|curl ischio|nordic|glute.?ham|sliders/, 'Hanches stables, talons vers les fessiers. Contracte les ischios, reviens lentement.|Décoller le bassin, aller trop vite.'],
    [/hip thrust|pont/, 'Haut du dos calé, pieds à plat. Monte les hanches jusqu’à aligner le corps, serre les fessiers 1 seconde, descends.|Cambrer le bas du dos, pousser sur les orteils.'],
    [/swing/, 'Charnière de hanche : la kettlebell part vers l’arrière entre les jambes, puis les hanches se projettent vers l’avant. Les bras guident seulement.|Faire un squat, tirer avec les bras.'],
    [/pull.?through/, 'Dos à la poulie, charnière de hanche. Pousse les hanches vers l’avant en serrant les fessiers.|Utiliser les bras, arrondir le dos.'],
    [/donkey|fire hydrant|clamshell|abduction|monster walk|marche laterale|rotation de hanche/, 'Bassin stable, mouvement venant de la hanche. Contrôle la montée et la descente, serre le fessier.|Balancer le bassin, mouvement trop rapide.'],
    [/mollet|calf|pointe/, 'Monte sur les orteils le plus haut possible, marque 1 seconde, redescends en étirant bien le mollet.|Rebondir, amplitude trop courte.'],
    [/gainage|planche|plank|hollow|bear/, 'Corps aligné de la tête aux talons, abdos et fessiers serrés. Respire normalement.|Bassin qui s’affaisse ou monte trop haut.'],
    [/roue|dragon|fallout/, 'Dos plat, abdos contractés. Roule vers l’avant jusqu’à ce que le dos commence à se creuser, puis reviens en serrant.|Creuser le bas du dos, aller trop loin.'],
    [/releve de jambes|releve de genoux|toes to bar|jackknife|v-up/, 'Évite de balancer. Monte jambes ou genoux en enroulant le bassin vers le haut, descends lentement.|Se balancer, dos qui se creuse.'],
    [/crunch|sit.?up|releve de buste|releve de bassin/, 'Bas du dos plaqué au sol. Enroule les épaules vers le bassin en soufflant, redescends sans relâcher.|Tirer sur la nuque.'],
    [/russian|woodchopper|coupe de bois|pallof|torsion|rotation du tronc|flexion laterale/, 'Dos droit, mouvement venant du tronc. Tourne ou résiste à la rotation sans bouger les hanches.|Tourner trop vite, charge trop lourde.'],
    [/dead bug|bird dog|mountain|nage au sol|superman/, 'Dos neutre, mouvements lents et contrôlés, un côté après l’autre.|Cambrer le dos, aller trop vite.'],
    [/marche du fermier|marche valise|suspension|dead hang|pince|gripper|wrist roller|enroulement/, 'Épaules basses, buste droit. Serre fort et tiens le temps prévu ; la durée compte plus que la charge au début.|Hausser les épaules, lâcher trop tôt.'],
    [/corde a sauter|saut|sauts/, 'Rebonds courts sur l’avant-pied, genoux souples, poignets qui tournent la corde.|Retomber sur les talons, sauter trop haut.']
  ],
  tipFor: function (nom) {
    var k = Sante.norm(nom), e = Catalogue.find(nom), out = null;
    for (var i = 0; i < Catalogue.FAM.length; i++) if (Catalogue.FAM[i][0].test(k)) { var p = Catalogue.FAM[i][1].split('|'); out = { how: p[0], err: p[1] || '' }; break; }
    if (!out) return null;
    if (e && e.uni) out.how += ' Exercice unilatéral : fais toutes les séries d’un côté puis de l’autre, en commençant par le côté le plus faible, et vise le même nombre de répétitions des deux côtés.';
    if (e && e.eq === 'S') out.how += ' À la Smith, place les pieds un peu en avant de la barre.';
    if (e && e.eq === 'E') out.how += ' Avec l’élastique, la tension augmente en fin de mouvement : contrôle le retour.';
    return out;
  },
  eqLabel: function (c) { return CAT_EQ[c] || c; }
};
Catalogue.init();
/* Articulations sollicitées par les variantes ajoutées (les règles les plus précises passent en premier) */
[[/pistol|sissy|nordic|saut|jump|box\b/, ['genou', 'cheville']], [/swing|rack pull|yates|pendlay|meadows|landmine|hexagonale|deficit/, ['dos']],
 [/pompes.*(une main|archer|claquees|hindoue|spiderman|anneaux)/, ['poignet', 'epaule']], [/roue abdominale|dragon flag|toes to bar|fallout/, ['dos', 'epaule']],
 [/curl.*(pupitre|araignee|spider|zottman|21)/, ['coude']], [/suspension|dead hang|tractions un bras|tractions commando|tractions archer/, ['epaule', 'coude']]
].reverse().forEach(function (r) { EXO_STRESS.unshift(r); });

/* Conseils des familles de mouvements de combat et d'explosivité (placés avant les règles générales) */
[[/lancer de disque|lancer de poids|lancer de javelot/, 'Pieds ancrés : la puissance part des jambes, passe par les hanches et le tronc, le bras lâche en dernier. Commence léger, dans un espace dégagé, avec un échauffement des épaules.|Lancer avec le seul bras, perdre l’équilibre, lâcher sans contrôle.'],
 [/lancer de ballon|slam ball|lancer de kettlebell|lancer de sac/, 'Mouvement de saut : jambes, puis hanches, puis bras. Lance ou frappe à fond, rattrape ou reprends en contrôle. Ballon de 3 à 6 kg et mur solide.|Ballon trop lourd qui ralentit le geste, dos cambré.'],
 [/retournement de pneu|frappe de masse/, 'Dos plat, charge proche du corps. Pousse avec les jambes puis les hanches, termine en extension. Pour la frappe : rotation du tronc, pas des bras seuls.|Dos arrondi, frapper avec les bras uniquement.'],
 [/^epaule (de puissance|haltere|kettlebell)|^epaule-jete|^arrache/, 'Charge proche du corps, extension explosive des jambes et des hanches, puis réception coudes hauts. Apprends la technique avec une charge légère et un coach.|Tirer avec les bras trop tôt, dos arrondi, charge trop lourde.'],
 [/squat saute avec haltere|sauts en contrebas|sauts groupes|sauts de haies|sauts lateraux|foulees bondissantes|sauts en longueur/, 'Réception souple sur l’avant-pied puis tout le pied, genoux dans l’axe, rebond rapide. Peu de répétitions, qualité maximale, repos complet.|Retomber jambes tendues, genoux qui rentrent, enchaîner fatigué.'],
 [/battle rope/, 'Jambes fléchies, dos droit, mouvement venant des hanches et des épaules. Séries de 20 à 40 secondes.|Dos arrondi, bras seuls qui travaillent.'],
 [/traineau/, 'Buste incliné, bras tendus, pas courts et puissants. Charge modérée au début.|Dos arrondi, pas trop longs.'],
 [/sprint|navette|echelle de rythme/, 'Échauffement progressif d’abord. Pieds actifs, bras qui accompagnent, regard devant. Repos complet entre les efforts.|Sprinter à froid, enchaîner fatigué.'],
 [/burpee/, 'Poitrine au sol, saut explosif, rythme régulier. Garde le dos gainé.|Bassin qui s’affaisse, réception brutale.'],
 [/tirage de corde|corde a grimper/, 'Prise ferme, épaules basses, jambes qui aident quand c’est permis. Descends en contrôle, sans glisser.|Se laisser glisser, lâcher d’un coup, s’arrêter à la douleur du coude.'],
 [/^(?!.*donkey).*(\bkick\b|coup de pied|teep|chambre de jambe)/, 'Pivote sur le pied d’appui, monte le genou (chambre), frappe avec la hanche, ramène la jambe vite, mains hautes. Un côté puis l’autre.|Pied d’appui qui ne pivote pas (genou qui tire), perdre l’équilibre, jambe tendue sans contrôle.'],
 [/genou (direct|circulaire|saute)|genoux sur sac|genou a la poulie/, 'Hanches vers l’avant, genou qui monte, buste droit, mains qui guident. Reviens en garde.|Se pencher en avant, frapper avec la jambe seule.'],
 [/coude (horizontal|montant|descendant)|coudes sur sac/, 'Rotation des hanches et du tronc, coude serré, garde haute avec l’autre main. Travaille d’abord à vide, lentement.|Armer le bras, laisser le menton se lever.'],
 [/\bjab\b|\bcross\b|\bcrochets?\b|uppercut|1-2-3-2/, 'Garde haute, menton rentré. Le coup part du pied arrière, les hanches pivotent, l’épaule suit, le poing arrive en dernier puis revient vite en garde. Reste détendu entre deux coups.|Armer le bras en arrière, laisser tomber la garde, frapper sans bouger les pieds.'],
 [/shadowboxing|\brounds? de|esquive|parade|combinaison|pattes d|poire|balle de vitesse|ground and pound|frappes explosives|clinch/, 'Rounds de 3 minutes avec 1 minute de repos. Reste mobile, garde haute, respire en frappant. Les pieds et les hanches travaillent avec les poings.|Se crisper, bloquer la respiration, frapper sans déplacement.'],
 [/sprawl/, 'Jette les hanches vers le sol en lançant les jambes en arrière, poitrine lourde sur l’adversaire (ou le sol), puis relève-toi vite en garde.|Rester sur les talons, laisser les hanches hautes.'],
 [/penetration|pas de lutte/, 'Baisse le niveau en fléchissant les jambes (pas le dos), tête relevée, genou avant près du sol, puis pousse en avant.|Se pencher du buste, regarder le sol.'],
 [/sac de sable|mannequin|port de sac|souleve de sac/, 'Charge près du corps, dos plat, jambes qui poussent. Monte ou projette en étendant les hanches, repose sans lâcher le dos.|Arrondir le dos, tirer avec les bras.'],
 [/renforcement de la nuque/, 'Charges très légères. Pousse la tête contre la main sans bouger, tiens 5 à 10 secondes, dans chaque direction. Arrête au moindre pincement.|Pousser trop fort, forcer en extension, faire des cercles de nuque.'],
 [/fuite de hanche|shrimp|releve technique|pont de lutte|pont de hanches de lutte|montee en pont|roulade|^chute|marche de l.ours|marche du crabe|lezard|granby/, 'Lent d’abord, sur un tapis ou une surface souple, regard vers l’avant. Accélère seulement quand la technique est propre.|Aller vite avant de maîtriser, bloquer la respiration, tomber sur le coude ou la tête.']
].reverse().forEach(function (r) { Catalogue.FAM.unshift(r); });
[[/^(?!.*donkey).*(\bkick\b|coup de pied|teep|chambre de jambe|genou (direct|circulaire|saute)|genoux sur sac|genou a la poulie)/, ['hanche', 'genou']],
 [/lancer de disque|lancer de poids|lancer de javelot|lancer de ballon|slam ball|frappe de masse/, ['epaule', 'dos']],
 [/^epaule (de puissance|haltere|kettlebell)|^epaule-jete|^arrache/, ['dos', 'epaule', 'poignet']],
 [/pont de lutte|renforcement de la nuque/, ['nuque']],
 [/retournement de pneu|souleve de sac|mannequin|lancer de sac|lancer de kettlebell|port de sac/, ['dos']],
 [/^chute|roulade|granby|^sprawl/, ['epaule', 'poignet']],
 [/\bjab\b|\bcross\b|\bcrochets?\b|uppercut|coude (horizontal|montant|descendant)|coudes sur sac/, ['epaule', 'coude']]
].reverse().forEach(function (r) { EXO_STRESS.unshift(r); });
