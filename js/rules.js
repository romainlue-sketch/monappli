'use strict';
/* ============ Règles centralisées : volume, prescriptions, progression, récupération, nutrition ============
   Tout paramètre modifiable est ici. Les valeurs sont des REPÈRES issus de la littérature et de la pratique,
   pas des vérités médicales. Chaque bloc dit d'où vient la valeur et son niveau de confiance.
   Les calculs purs (sans accès à db) sont testés dans tests/run.py. */
var RULES = {
  /* ---- Volume hebdomadaire : séries EFFECTIVES (directes + indirectes pondérées) par muscle et par semaine ----
     Source : revue de Schoenfeld et al. (zone étayée 10 à 20 séries proches de l'échec pour progresser) ;
     débutants : moins de séries suffisent (moins de volume toléré au départ, gains rapides). Confiance : moyenne. */
  taille: { 'Pectoraux': 'grand', 'Dos': 'grand', 'Quadriceps': 'grand', 'Épaules': 'grand', 'Biceps': 'moyen', 'Triceps': 'moyen', 'Ischio-jambiers': 'moyen', 'Fessiers': 'moyen', 'Mollets': 'petit', 'Abdominaux': 'petit' },
  volume: {
    debutant: { grand: [6, 10], moyen: [4, 8], petit: [0, 6] },
    inter: { grand: [10, 16], moyen: [6, 12], petit: [4, 10] },
    avance: { grand: [12, 20], moyen: [8, 16], petit: [6, 12] }
  },
  /* ---- Séries indirectes : part d'une série directe comptée pour un muscle sollicité en renfort ----
     Convention d'entraînement courante (non établie par une étude précise) : à faire valider par un coach. */
  indirect: {
    hpush: { 'Triceps': 0.5, 'Épaules': 0.3 }, ipush: { 'Triceps': 0.5, 'Épaules': 0.5 }, vpush: { 'Triceps': 0.5 },
    dip: { 'Pectoraux': 0.5, 'Triceps': 0.5, 'Épaules': 0.3 }, tri_press: { 'Pectoraux': 0.3, 'Épaules': 0.3 },
    vpull: { 'Biceps': 0.5 }, hpull: { 'Biceps': 0.5 }, deadlift: { 'Fessiers': 0.5, 'Ischio-jambiers': 0.5 },
    squat: { 'Fessiers': 0.3 }, lunge: { 'Fessiers': 0.3 }, hinge: { 'Fessiers': 0.5 }, hipthrust: { 'Ischio-jambiers': 0.25 }
  },
  /* Séries spéciales (cas des séries notées dans l'appli) : échec = 1, dégressive = 1 pour toute la série dégressive (les paliers suivants comptent 0) */
  /* Marge sur le haut de la fourchette : les séries indirectes sont fractionnaires */
  margeHaut: 0.5,
  seriesPoids: { normal: 1, echec: 1, degressive: 0 },
  /* ---- Rôle d'un exercice dans la séance : séries de départ et plafond ---- */
  roles: {
    principal: { depart: { debutant: 3, inter: 3, avance: 4 }, max: { debutant: 4, inter: 4, avance: 5 } },
    secondaire: { depart: { debutant: 2, inter: 3, avance: 3 }, max: { debutant: 3, inter: 3, avance: 4 } },
    accessoire: { depart: { debutant: 2, inter: 2, avance: 3 }, max: { debutant: 3, inter: 3, avance: 3 } }
  },
  /* ---- Répétitions et repos par objectif, niveau et rôle : [min, max], repos en secondes ----
     Confiance : moyenne à haute. La fourchette 6 à 30 répétitions donne des gains de masse équivalents si la série
     est proche de l'échec ; les charges lourdes (3 à 6) servent la force maximale sur mouvements adaptés. */
  reps: {
    hyper: { principal: [[6, 8], 150], secondaire: [[8, 12], 105], accessoire: [[10, 15], 75] },
    hyperDeb: { principal: [[8, 12], 120], secondaire: [[10, 15], 90], accessoire: [[12, 15], 60] },
    forceLourd: { inter: [[4, 6], 180], avance: [[3, 5], 180], age50: [[5, 8], 180] },
    forcePrincipalLeger: [[6, 10], 120],
    /* Composés aux haltères chargeables (développés, rowing, roumain) : 5 à 8 répétitions, repos 150 s (charge réaliste avec des haltères) */
    forceHalteres: [[5, 8], 150],
    forceSecondaire: [[6, 10], 120], forceAccessoire: [[8, 12], 90],
    forceDeb: { principal: [[5, 8], 150], secondaire: [[8, 12], 90], accessoire: [[10, 15], 75] },
    sante: { principal: [[8, 12], 90], secondaire: [[10, 15], 75], accessoire: [[12, 15], 60] },
    gainage: [[20, 45], 45]
  },
  /* Séries maximales par rôle selon l'objectif santé et les cas de prudence */
  plafonds: { sante: 3, mineur: 3, coeur: 3 },
  prudence: { mineurRepsMin: 8, coeurRepsMin: 10, coeurRepos: 120 },
  /* ---- Modèle de durée d'une séance (minutes) ---- */
  temps: { parRep: 3, transition: 30, echauffement: 5, echauffementPrincipal: 1.5, tolerance: 1.1, minimum: 0.7, sansLimite: 85,
    /* Préférence de séance : part de la durée demandée à remplir avec des exercices complémentaires, et position visée dans la fourchette de volume de chaque muscle (0 = bas, 1 = haut). La durée demandée reste un maximum. */
    remplissage: { court: 0, equilibre: 0.85, long: 0.95 }, visee: { court: 0, equilibre: 0, long: 0.7 } },
  /* ---- Progression de charge ---- */
  progression: {
    /* pas de charge minimal par matériel (kg) et en livres (lb) */
    pasKg: { B: 2.5, H: 2, K: 4, M: 5, C: 2.5, S: 2.5, E: 0, P: 2.5, T: 2.5, Z: 2.5 },
    pasLb: { B: 5, H: 5, K: 10, M: 10, C: 5, S: 5, E: 0, P: 5, T: 5, Z: 5 },
    pct: { bas: 0.05, haut: 0.025 },        /* haut du corps : +2,5 % ; bas du corps : +5 % */
    baisse: 0.075,                          /* réduction après 2 séances ratées : 5 à 10 % */
    echecsAvantBaisse: 2
  },
  /* ---- Récupération et décharge (suggestions, jamais de changement automatique) ---- */
  recup: { baisse1rm: 0.05, rirMoyenMax: 0.5, rirMinSeries: 10, sommeilMin: 6, sommeilNuits: 4, fatigueMin: 4, douleurMin: 4, semaines: 6, signauxRequis: 2 },
  /* ---- Nutrition ---- */
  nutrition: {
    /* Coefficient d'activité hors séances (travail, marche) + ajout par séance hebdomadaire de 60 min ;
       l'ancien coefficient unique mélangeait les deux. Confiance : moyenne (±10 à 15 % d'écart individuel,
       d'où le calcul adaptatif une fois les données disponibles). */
    palBase: [['1.2', 'Sédentaire', 'Travail assis, peu de marche'], ['1.3', 'Peu actif', 'Debout ou en marche par moments'], ['1.4', 'Actif', 'Souvent debout ou en déplacement'], ['1.55', 'Très actif', 'Travail physique soutenu'], ['1.7', 'Extrêmement actif', 'Travail physique lourd toute la journée']],
    palParSeance: 0.03, seancesMax: 6, dureeNominale: 75, palAlerte: 1.8,
    proteines: { perte: 2.0, recomp: 2.0, masse: 1.8, force: 1.8, sante: 1.6, maintien: 1.6, plus60: 0.2, plafond: 2.2 },
    refIMC: 27, refSeuilIMC: 30,
    lipidesKg: 0.9, lipidesPartMin: 0.2, lipidesPartMax: 0.35,
    ajust: { perte: -15, perteFort: -20, perteDoux: -10, masse: 10, masseMince: 15, masseFort: 5, recomp: -5, recompMince: 0, maintien: 0 },
    rythme: { perte: [0.005, 0.007], masse: [0.25, 0.5] },    /* perte en part du poids par semaine ; prise en kg par semaine */
    kcalParKg: 7700,
    adaptatif: { fenetre: 28, jourMini: 14, repasMini: 14, pesees: 6, caloriesMini: 800, erreurSaisie: 0.10, erreurDensite: 0.20, margeMini: 200, ecartFormule: 0.20 }
  }
};

/* ============ Motifs de mouvement ============ */
var RULES_PAT = {
  hpush: { g: 'Pectoraux', nom: 'Poussée horizontale', zones: [] }, ipush: { g: 'Pectoraux', nom: 'Poussée inclinée', zones: [] }, pecfly: { g: 'Pectoraux', nom: 'Écartés', zones: [] },
  dip: { g: '', nom: 'Dips', zones: ['epaule', 'coude', 'poignet'] },
  vpull: { g: 'Dos', nom: 'Tirage vertical', zones: [] }, hpull: { g: 'Dos', nom: 'Tirage horizontal', zones: [] }, deadlift: { g: 'Dos', nom: 'Soulevé de terre', zones: ['dos'] }, backext: { g: 'Dos', nom: 'Extension du dos', zones: ['dos'] }, shrug: { g: 'Dos', nom: 'Haussements', zones: ['nuque'] },
  vpush: { g: 'Épaules', nom: 'Poussée verticale', zones: [] }, lat: { g: 'Épaules', nom: 'Élévations', zones: [] }, rear: { g: 'Épaules', nom: 'Arrière d’épaule', zones: [] },
  curl: { g: 'Biceps', nom: 'Curl', zones: ['coude'] }, curl_n: { g: 'Biceps', nom: 'Curl neutre', zones: ['coude'] },
  tri_ext: { g: 'Triceps', nom: 'Extension triceps', zones: ['coude'] }, tri_press: { g: 'Triceps', nom: 'Pompes et développés triceps', zones: ['coude'] },
  squat: { g: 'Quadriceps', nom: 'Squat et presse', zones: ['genou', 'hanche', 'cheville'] }, lunge: { g: 'Quadriceps', nom: 'Unilatéral jambes', zones: ['genou', 'hanche', 'cheville'] }, quadext: { g: 'Quadriceps', nom: 'Extension jambes', zones: ['genou'] },
  hinge: { g: 'Ischio-jambiers', nom: 'Charnière de hanche', zones: ['dos'] }, legcurl: { g: 'Ischio-jambiers', nom: 'Flexion jambes', zones: [] },
  hipthrust: { g: 'Fessiers', nom: 'Poussée de hanche', zones: [] }, glute: { g: 'Fessiers', nom: 'Fessiers (isolation)', zones: [] },
  calf: { g: 'Mollets', nom: 'Mollets', zones: ['cheville'] }, core: { g: 'Abdominaux', nom: 'Abdominaux', zones: [] },
  forearm: { g: 'Avant-bras', nom: 'Avant-bras', zones: ['poignet'] }, impact: { g: '', nom: 'Impact', zones: ['genou', 'cheville', 'hanche', 'dos'] }
};
var Rules = {
  PAT: RULES_PAT,
  /* ---------- Classification ---------- */
  pattern: function (nom, groupe) {
    var k = Rules.norm(nom), g = groupe || Rules.groupOf(nom), p = null;
    var has = function (re) { return re.test(k); };
    if (has(/dips/)) return 'dip';
    if (has(/corde a sauter|saut|sautee|claquee|burpee|mountain/) && g !== 'Abdominaux') return 'impact';
    if (g === 'Pectoraux') p = has(/pull-?over|ecartes|pec deck|svend|squeeze/) ? 'pecfly' : has(/incline|declinee|pieds sureleves/) && has(/developpe|pompes/) ? 'ipush' : 'hpush';
    else if (g === 'Dos') p = has(/australienn|rowing|tirage horizontal|tirage poulie basse|face pull/) ? 'hpull' : has(/traction|tirage vertical|tirage bras tendus|pull-?over|suspension/) ? 'vpull' : has(/souleve|rack pull/) ? 'deadlift' : has(/lombaire|superman|nage/) ? 'backext' : has(/shrug/) ? 'shrug' : 'hpull';
    else if (g === 'Épaules') p = has(/oiseau|face pull|elevations en (y|t)|rotation externe|lu raises|cuban|marche en position/) ? 'rear' : has(/developpe|pike|push press|arnold/) ? 'vpush' : 'lat';
    else if (g === 'Biceps') p = has(/marteau|neutre/) ? 'curl_n' : 'curl';
    else if (g === 'Triceps') p = has(/pompes|developpe|squeeze/) ? 'tri_press' : 'tri_ext';
    else if (g === 'Quadriceps') p = has(/leg extension|sissy/) ? 'quadext' : has(/bulgare|fente|step-up|pistol|marche en squat|descente|unijambiste/) ? 'lunge' : 'squat';
    else if (g === 'Ischio-jambiers') p = has(/leg curl|nordic|curl ischio|glute-ham|curl jambes|pont ischio|extension de hanche/) ? 'legcurl' : 'hinge';
    else if (g === 'Fessiers') p = has(/hip thrust|pont fessier|frog|passage/) ? 'hipthrust' : has(/fente|step-up/) ? 'lunge' : has(/squat|presse/) ? 'squat' : 'glute';
    else if (g === 'Mollets') p = 'calf';
    else if (g === 'Abdominaux') p = 'core';
    else if (g === 'Avant-bras') p = 'forearm';
    return p || 'core';
  },
  norm: function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); },
  groupOf: function (nom) { var e = typeof Catalogue !== 'undefined' ? Catalogue.find(nom) : null; return e ? e.groupe : ''; },
  /* Zones sollicitées (articulations) ajoutées aux expressions de js/sante.js */
  zones: function (nom) { var e = typeof Catalogue !== 'undefined' ? Catalogue.find(nom) : null; if (!e) return []; var p = RULES_PAT[Rules.pattern(nom, e.groupe)]; return p ? p.zones : []; },
  /* Coefficients indirects d'un exercice (le groupe de l'exercice lui-même est exclu) */
  coefs: function (nom, groupe) {
    var g = groupe || Rules.groupOf(nom), p = Rules.pattern(nom, g), c = RULES.indirect[p] || {}, out = {};
    Object.keys(c).forEach(function (m) { if (m !== g) out[m] = c[m]; });
    return out;
  },
  /* ---------- Volume ---------- */
  niveau: function (n) { return n === 'debutant' || n === 'avance' ? n : 'inter'; },
  range: function (niv, muscle) { var t = RULES.taille[muscle] || 'petit'; return RULES.volume[Rules.niveau(niv)][t]; },
  /* Poids d'une série notée : t = '' normal, 'f' échec, 'd' dégressive (les paliers de dégressive comptent 0) */
  poidsSerie: function (s) { return s && s.t === 'd' ? RULES.seriesPoids.degressive : s && s.t === 'f' ? RULES.seriesPoids.echec : RULES.seriesPoids.normal; },
  /* exos : [{nom, groupe, series}] (series = nombre de séries, ou sets = [{t}]) → séries effectives par muscle */
  weeklyVolume: function (exos) {
    var vol = {}, add = function (m, v) { vol[m] = (vol[m] || 0) + v; };
    exos.forEach(function (x) {
      var n = x.sets ? x.sets.reduce(function (a, s) { return a + Rules.poidsSerie(s); }, 0) : x.series; if (!n) return;
      add(x.groupe, n);
      var c = Rules.coefs(x.nom, x.groupe); Object.keys(c).forEach(function (m) { add(m, n * c[m]); });
    });
    Object.keys(vol).forEach(function (m) { vol[m] = Math.round(vol[m] * 10) / 10; });
    return vol;
  },
  /* ---------- Durée (minutes) ---------- */
  isGainage: function (nom) { return /gainage|planche|plank|wall sit|hollow|bird dog|dead bug|suspension/.test(Rules.norm(nom)); },
  exoMinutes: function (x, premier) {
    var T = RULES.temps, travail = Rules.isGainage(x.nom) ? (x.reps || 30) : (((x.reps || 10) + (x.repsMax || x.reps || 10)) / 2) * T.parRep;
    var m = x.series * (travail + (x.repos || 90)) / 60 + T.transition / 60;
    return m + (x.role === 'principal' && premier ? T.echauffementPrincipal : 0);
  },
  dayMinutes: function (exos) {
    var seen = {}, m = RULES.temps.echauffement;
    exos.forEach(function (x) { var first = !seen[x.groupe]; seen[x.groupe] = 1; m += Rules.exoMinutes(x, first); });
    return Math.round(m * 10) / 10;
  },
  /* ---------- Progression de charge (double progression) ---------- */
  /* Fourchette de répétitions : explicite si le programme la donne, sinon dérivée d'un seul nombre */
  repRange: function (reps, repsMax) {
    reps = Math.round(reps || 0); if (!reps) return null;
    if (repsMax && repsMax > reps) return [reps, Math.round(repsMax)];
    return [reps, reps + Math.max(2, Math.round(reps * 0.25))];
  },
  pasCharge: function (eq, unit) {
    var t = unit === 'lb' ? RULES.progression.pasLb : RULES.progression.pasKg, v = t[eq]; if (v == null) v = unit === 'lb' ? 5 : 2.5; return v;
  },
  arrondi: function (v, pas) { return pas ? Math.round(v / pas) * pas : v; },
  /* history : séances (récentes en dernier) {sets:[{reps,kg,rir}]} ; renvoie {action, kg, reps, texte} ou null
     eq : lettre du matériel ; bas : exercice du bas du corps ; unit : 'kg' ou 'lb' (charge toujours en kg interne) */
  nextLoad: function (o) {
    var h = (o.history || []).filter(function (s) { return s.sets && s.sets.length; }); if (!h.length) return null;
    var range = o.range; if (!range) return null;
    var last = h[h.length - 1], sets = last.sets, lb = o.unit === 'lb', toU = function (kg) { return lb ? kg * 2.2046226 : kg; }, fromU = function (v) { return lb ? v / 2.2046226 : v; };
    var top = Math.max.apply(null, sets.map(function (s) { return s.kg || 0; }));
    var work = sets.filter(function (s) { return (s.kg || 0) >= top * 0.9; }), min = range[0], max = range[1];
    var allTop = work.length && work.every(function (s) { return s.reps >= max; });
    var allMin = work.length && work.every(function (s) { return s.reps >= min; });
    var rirs = work.filter(function (s) { return typeof s.rir === 'number' && isFinite(s.rir); }), rirKnown = rirs.length === work.length;
    var pas = Rules.pasCharge(o.eq, o.unit), P = RULES.progression;
    var fmt = function (kg) { return Math.round(toU(kg) * 10) / 10; };
    if (!allMin) {
      /* Répétitions ratées : jamais d'augmentation ; deux séances de suite sous le bas de la fourchette = baisse */
      var prev = h[h.length - 2], prevLow = prev && prev.sets.some(function (s) { return (s.kg || 0) >= top * 0.9 && s.reps < min; });
      var topPrev = prev ? Math.max.apply(null, prev.sets.map(function (s) { return s.kg || 0; })) : 0;
      if (prevLow && topPrev >= top * 0.9 && P.echecsAvantBaisse <= 2 && top > 0) {
        var base = Math.max(0, top * (1 - P.baisse)), kg = pas ? fromU(Rules.arrondi(toU(base), pas)) : base;
        return { action: 'baisse', kg: kg, reps: min, texte: 'Deux séances de suite sous ' + min + ' reps : redescends à ' + fmt(kg) + ' ' + (lb ? 'lb' : 'kg') + ' et reconstruis jusqu’à ' + max + ' reps.' };
      }
      return { action: 'garde', kg: top, reps: min, texte: 'Garde ' + fmt(top) + ' ' + (lb ? 'lb' : 'kg') + ' jusqu’à réussir ' + min + ' reps sur chaque série (une série sous ' + min + ' reps la dernière fois).' };
    }
    if (!allTop) {
      var tgt = Math.min(max, Math.min.apply(null, work.map(function (s) { return s.reps; })) + 1);
      return { action: 'reps', kg: top, reps: tgt, texte: 'Garde ' + fmt(top) + ' ' + (lb ? 'lb' : 'kg') + ' et vise ' + tgt + ' reps sur chaque série (fourchette ' + min + ' à ' + max + ').' };
    }
    /* Haut de la fourchette atteint sur toutes les séries */
    if (rirKnown && rirs.some(function (s) { return s.rir <= 0; })) return { action: 'garde', kg: top, reps: max, texte: 'Haut de la fourchette atteint mais en allant à l’échec : garde ' + fmt(top) + ' ' + (lb ? 'lb' : 'kg') + ' avec 1 rep en réserve avant d’augmenter.' };
    if (!rirKnown) return { action: 'confirme', kg: top, reps: max, texte: 'Haut de la fourchette atteint (' + max + ' reps). Note ton RIR : s’il te restait au moins 1 rep, passe à la charge supérieure.' };
    if (!top || !pas) return { action: 'reps', kg: top, reps: max, texte: top ? 'Haut de la fourchette atteint : passe à une variante plus difficile ou ajoute des reps.' : 'Haut de la fourchette atteint : ajoute une charge (lest) de ' + fmt(pas || 2.5) + ' ' + (lb ? 'lb' : 'kg') + ' ou passe à une variante plus difficile.' };
    var pct = o.bas ? P.pct.bas : P.pct.haut, inc = Math.max(pas, Rules.arrondi(toU(top) * pct, pas)), next = fromU(toU(top) + inc);
    return { action: 'monte', kg: next, reps: min, texte: 'Haut de la fourchette atteint avec de la marge : essaie ' + fmt(next) + ' ' + (lb ? 'lb' : 'kg') + ' et reprends à ' + min + ' reps.' };
  },
  /* ---------- Récupération ---------- */
  /* s : {e1rmBaisse (part, ex 0.07), rirMoyen, rirSeries, sommeilMoyen, sommeilNuits, fatigue (moy. 1-5), douleur (max 1-5), semaines} */
  recovery: function (s) {
    var R = RULES.recup, rouges = [];
    if (isFinite(s.e1rmBaisse) && s.e1rmBaisse >= R.baisse1rm) rouges.push('performance en baisse (≈ ' + Math.round(s.e1rmBaisse * 100) + ' % de force estimée en moins)');
    if (isFinite(s.rirMoyen) && s.rirSeries >= R.rirMinSeries && s.rirMoyen <= R.rirMoyenMax) rouges.push('séries presque toujours à l’échec');
    if (isFinite(s.sommeilMoyen) && s.sommeilNuits >= R.sommeilNuits && s.sommeilMoyen < R.sommeilMin) rouges.push('sommeil court (' + String(Math.round(s.sommeilMoyen * 10) / 10).replace('.', ',') + ' h en moyenne)');
    if (isFinite(s.fatigue) && s.fatigue >= R.fatigueMin) rouges.push('fatigue ressentie élevée');
    if (s.semaines >= R.semaines) rouges.push(s.semaines + ' semaines d’entraînement d’affilée');
    return { rouges: rouges, suggerer: rouges.length >= R.signauxRequis, douleur: isFinite(s.douleur) && s.douleur >= R.douleurMin };
  },
  /* ---------- Nutrition ---------- */
  pal: function (base, seances, duree) {
    var N = RULES.nutrition, d = duree ? duree : N.dureeNominale, s = Math.max(0, Math.min(N.seancesMax, seances || 0));
    return Math.round((Number(base) + N.palParSeance * s * d / 60) * 1000) / 1000;
  },
  imc: function (w, hcm) { var h = hcm / 100; return w / (h * h); },
  /* Poids de référence pour les protéines : réel, sauf IMC élevé sans morphologie musclée */
  poidsRef: function (w, hcm, morpho) { var N = RULES.nutrition, imc = Rules.imc(w, hcm); return imc >= N.refSeuilIMC && morpho !== 'musclee' ? Math.min(w, N.refIMC * Math.pow(hcm / 100, 2)) : w; },
  proteinesKg: function (o) {
    var N = RULES.nutrition, base = N.proteines[o.objectif] != null ? N.proteines[o.objectif] : N.proteines.maintien;
    if (o.age >= 60) base += N.proteines.plus60;
    var ref = Rules.poidsRef(o.poids, o.taille, o.morpho), kg = base * ref / o.poids;
    return Math.min(kg, N.proteines.plafond);
  },
  ajustement: function (o) {
    var A = RULES.nutrition.ajust, imc = Rules.imc(o.poids, o.taille), m = o.morpho, obj = o.objectif;
    if (obj === 'perte') return imc >= 30 && m === 'enveloppee' ? A.perteFort : (imc < 22 || m === 'musclee') ? A.perteDoux : A.perte;
    if (obj === 'masse') return imc < 20 && m === 'maigre' ? A.masseMince : ((imc >= 28 && m !== 'musclee') || m === 'enveloppee') ? A.masseFort : A.masse;
    if (obj === 'recomp') return imc < 20 ? A.recompMince : A.recomp;
    return A.maintien;
  },
  /* Répartition lipides : 0,9 g/kg mais entre 20 et 35 % des calories */
  lipides: function (poids, kcal) { var N = RULES.nutrition, g = N.lipidesKg * poids; return Math.max(N.lipidesPartMin * kcal / 9, Math.min(N.lipidesPartMax * kcal / 9, g)); },
  /* Pente robuste (Theil-Sen) en kg par jour ; pts : [{x: jours, kg}] */
  pente: function (pts) {
    var sl = [], i, j; for (i = 0; i < pts.length; i++) for (j = i + 1; j < pts.length; j++) if (pts[j].x > pts[i].x) sl.push((pts[j].kg - pts[i].kg) / (pts[j].x - pts[i].x));
    if (!sl.length) return null; sl.sort(function (a, b) { return a - b; });
    var med = function (a) { var n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; };
    var slope = med(sl);
    var inter = med(pts.map(function (p) { return p.kg - slope * p.x; }).sort(function (a, b) { return a - b; }));
    var res = pts.map(function (p) { return Math.abs(p.kg - (inter + slope * p.x)); }).sort(function (a, b) { return a - b; }), sigma = 1.4826 * med(res);
    var mx = pts.reduce(function (a, p) { return a + p.x; }, 0) / pts.length, sxx = pts.reduce(function (a, p) { return a + (p.x - mx) * (p.x - mx); }, 0);
    return { slope: slope, se: sxx ? Math.max(sigma, 0.15) / Math.sqrt(sxx) : null };
  },
  /* Dépense journalière estimée = apport moyen − pente (kg/jour) × 7700 ; plage à partir de l'incertitude de la pente */
  adaptiveTdee: function (pts, intakes) {
    var A = RULES.nutrition.adaptatif, K = RULES.nutrition.kcalParKg;
    var span = pts.length ? pts[pts.length - 1].x - pts[0].x : 0;
    if (pts.length < A.pesees || span < A.jourMini || intakes.length < A.repasMini) return { ok: false, pesees: pts.length, repas: intakes.length, jours: Math.round(span) };
    var p = Rules.pente(pts); if (!p) return { ok: false, pesees: pts.length, repas: intakes.length, jours: Math.round(span) };
    var intake = intakes.reduce(function (a, b) { return a + b; }, 0) / intakes.length, tdee = intake - p.slope * K;
    /* Incertitude : bruit des pesées + erreur de saisie des repas (10 % de l'apport) + densité énergétique du poids perdu ou pris (20 % du déficit estimé) ; jamais moins de 200 kcal */
    var stat = 1.96 * (p.se || 0) * K, e1 = A.erreurSaisie * intake, e2 = A.erreurDensite * Math.abs(p.slope * K), marge = Math.max(A.margeMini, Math.sqrt(stat * stat + e1 * e1 + e2 * e2));
    var q = intakes.length >= 21 && pts.length >= 12 && stat < 150 ? 'bonne' : (intakes.length >= 18 && pts.length >= 8 && stat < 250) ? 'moyenne' : 'faible';
    return { ok: true, tdee: Math.round(tdee), marge: Math.round(marge), margeStat: Math.round(stat), bas: Math.round(tdee - marge), haut: Math.round(tdee + marge), apport: Math.round(intake), pente: p.slope, penteSemaine: p.slope * 7, qualite: q, pesees: pts.length, repas: intakes.length };
  }
};
