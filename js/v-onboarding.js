'use strict';
/* ============ Présentation au premier lancement + génération du plan ============ */
var ONB_CAND = {
  'Pectoraux': { salle: ['Développé couché barre', 'Développé incliné haltères', 'Pec deck', 'Écartés poulie vis-à-vis', 'Développé couché haltères'], materiel: ['Développé couché haltères', 'Développé incliné haltères', 'Pompes'], sans: ['Pompes', 'Pompes déclinées', 'Dips'] },
  'Dos': { salle: ['Tractions', 'Rowing barre', 'Tirage vertical', 'Tirage horizontal poulie', 'Rowing haltère un bras', 'Pull-over poulie'], materiel: ['Rowing haltère un bras', 'Tractions', 'Soulevé de terre roumain'], sans: ['Rowing inversé', 'Superman'] },
  'Épaules': { salle: ['Développé militaire barre', 'Élévations latérales', 'Face pull', 'Oiseau haltères', 'Développé épaules haltères'], materiel: ['Développé épaules haltères', 'Élévations latérales', 'Oiseau haltères'], sans: ['Pompes pike', 'Pompes'] },
  'Biceps': { salle: ['Curl barre EZ', 'Curl marteau', 'Curl pupitre', 'Curl poulie basse'], materiel: ['Curl haltères alterné', 'Curl marteau'], sans: [] },
  'Triceps': { salle: ['Extension poulie haute', 'Barre au front', 'Dips'], materiel: ['Extension nuque haltère', 'Dips'], sans: ['Pompes diamant', 'Dips'] },
  'Quadriceps': { salle: ['Squat barre', 'Presse à cuisses', 'Leg extension', 'Fentes marchées'], materiel: ['Squat goblet haltère', 'Squat bulgare', 'Fentes marchées'], sans: ['Squat au poids du corps', 'Squat bulgare', 'Fentes marchées'] },
  'Ischio-jambiers': { salle: ['Soulevé de terre roumain', 'Leg curl allongé', 'Leg curl assis'], materiel: ['Soulevé de terre roumain'], sans: ['Pont fessier unilatéral'] },
  'Fessiers': { salle: ['Hip thrust', 'Fentes arrière', 'Kickback poulie', 'Abduction machine'], materiel: ['Hip thrust', 'Fentes arrière', 'Pont fessier'], sans: ['Pont fessier', 'Fentes arrière'] },
  'Mollets': { salle: ['Mollets debout machine', 'Mollets assis'], materiel: ['Mollets debout au poids du corps'], sans: ['Mollets debout au poids du corps'] },
  'Abdominaux': { salle: ['Relevé de jambes suspendu', 'Crunch poulie haute', 'Gainage planche'], materiel: ['Crunch', 'Gainage planche', 'Russian twist'], sans: ['Crunch', 'Gainage planche', 'Russian twist'] }
};
var ONB_DAYS = {
  push: ['Push (pecs, épaules, triceps)', 'Haut du corps', [['Pectoraux', 2], ['Épaules', 2], ['Triceps', 2]]],
  pull: ['Pull (dos, biceps)', 'Haut du corps', [['Dos', 3], ['Biceps', 2], ['Abdominaux', 1]]],
  legs: ['Jambes', 'Bas du corps', [['Quadriceps', 2], ['Ischio-jambiers', 1], ['Fessiers', 1], ['Mollets', 1], ['Abdominaux', 1]]],
  upper: ['Haut du corps', 'Haut du corps', [['Pectoraux', 1], ['Dos', 2], ['Épaules', 1], ['Biceps', 1], ['Triceps', 1]]],
  full: ['Corps entier', 'Corps entier', [['Quadriceps', 1], ['Pectoraux', 1], ['Dos', 1], ['Épaules', 1], ['Ischio-jambiers', 1], ['Abdominaux', 1]]]
};
var ONB_SPLIT = { 2: ['full', 'full'], 3: ['full', 'full', 'full'], 4: ['upper', 'legs', 'upper', 'legs'], 5: ['push', 'pull', 'legs', 'upper', 'legs'], 6: ['push', 'pull', 'legs', 'push', 'pull', 'legs'] };
var ONB_WEEK = { 2: 'Lundi, Jeudi', 3: 'Lundi, Mercredi, Vendredi', 4: 'Lundi, Mardi, Jeudi, Vendredi', 5: 'Lundi, Mardi, Mercredi, Vendredi, Samedi', 6: 'Lundi au Samedi' };
var ONB_GROUP_OF = {};
Object.keys(ONB_CAND).forEach(function (g) { Object.keys(ONB_CAND[g]).forEach(function (l) { ONB_CAND[g][l].forEach(function (n) { ONB_GROUP_OF[n] = g; }); }); });

var Onb = {
  OBJ: [['masse', 'Prendre du muscle', 'Gagner du volume, remplir le t-shirt', 'dumbbell'], ['perte', 'Perdre du gras', 'Se sécher et garder le muscle', 'trend'], ['recomp', 'Recomposition corporelle', 'Perdre du gras et prendre du muscle en même temps', 'trend'], ['force', 'Devenir plus fort', 'Monter les charges sur les gros mouvements', 'target'], ['sante', 'Rester en forme', 'Bouger régulièrement, meilleure santé', 'steps']],
  ACT: [['1.2', 'Sédentaire', 'Je marche un peu chaque jour, sans vrai sport'], ['1.375', 'Légèrement actif', '1 à 3 séances de sport par semaine'], ['1.55', 'Modérément actif', '3 à 5 séances par semaine'], ['1.725', 'Très actif', '6 à 7 séances par semaine'], ['1.9', 'Extrêmement actif', 'Travail physique et sport en plus']],
  LIEU: [['salle', 'Salle de sport', 'Machines, barres, poulies', 'dumbbell'], ['materiel', 'Maison avec matériel', 'Haltères, kettlebell, barre de traction', 'home'], ['sans', 'Maison sans matériel', 'Poids du corps uniquement', 'home']],
  MORPHO: [['maigre', 'Maigre', 'Peu de masse', 'maigre'], ['moyenne', 'Moyenne', 'Corps standard', 'moyenne'], ['enveloppee', 'Enveloppée', 'Plus de graisse', 'enveloppee'], ['musclee', 'Musclée', 'Déjà de la masse', 'musclee']],
  CIBLE: [['sec', 'Sec', 'Peu de gras, fin', 'sec'], ['dessine', 'Dessiné', 'Athlétique, bien défini', 'dessine'], ['muscle', 'Musclé', 'Volume visible', 'muscle'], ['equilibre', 'Équilibré', 'En forme, sans excès', 'equilibre'], ['massif', 'Massif', 'Très gros volume', 'massif']],
  NIV: [['debutant', 'Débutant', 'Je commence ou je reprends. Je veux être guidé pas à pas'], ['inter', 'Intermédiaire', 'Je m’entraîne depuis quelques mois, je connais les bases'], ['avance', 'Avancé', 'Plus de 2 ans, je maîtrise les mouvements']],
  state: null, lock: 0,
  start: function () { Onb.state = { i: 0, d: { sexe: 'homme', age: '', nom: db.profile.nom || '', taille: db.profile.taille || 175, poids: weightNow() || 75, cible: null, seances: 4, duree: 60, activite: '1.375', niveau: db.profile.niveau || '', limites: (db.profile.limites || []).slice(), limiteTxt: db.profile.limiteTxt || '', exclus: (db.profile.exclus || []).slice() } }; Onb.mount(); Onb.draw(); },
  mount: function () { if (!$('#onb')) { var d = document.createElement('div'); d.id = 'onb'; d.className = 'onb'; document.body.appendChild(d); document.body.style.overflow = 'hidden'; } },
  close: function () { var e = $('#onb'); if (e) e.remove(); document.body.style.overflow = ''; Onb.state = null; },
  steps: function () {
    var d = Onb.state.d;
    var cards = function (list, k, cols, fig) { return '<div class="' + (cols === 1 ? 'opt-list' : 'opt-grid') + (fig ? ' fig-grid' : '') + '">' + list.map(function (o) { return '<button type="button" class="opt-card ' + (fig ? 'fig-card ' : '') + (d[k] === o[0] ? 'on' : '') + '" data-act="onb.pick" data-k="' + k + '" data-v="' + o[0] + '">' + (fig ? '<span class="fig-box">' + '<img src="img/silhouettes/' + d.sexe + '-' + o[3] + '.webp" alt="' + o[1] + '" loading="lazy" draggable="false">' + '</span>' : (o[3] ? '<span style="color:var(--accent)">' + icon(o[3], 26) + '</span>' : '')) + '<span><b>' + o[1] + '</b>' + (o[2] ? '<br><small class="muted">' + o[2] + '</small>' : '') + '</span></button>'; }).join('') + '</div>'; };
    var slider = function (k, min, max, step, unit, orient) { return Onb.ruler(k, min, max, step, unit, orient, d[k] == null ? d.poids : d[k]); };
    var tw = d.poids, tc = d.cible == null ? d.poids : d.cible;
    return [
      { t: 'Bienvenue sur Muscu Lgrs', s: 'Réponds à quelques questions : je construis ton plan d’entraînement et tes objectifs. Tu pourras tout modifier ensuite.', h: '<div style="display:grid;place-items:center;margin:26px 0">' + logoHtml(120) + '</div><div class="opt-list"><div class="opt-card" style="cursor:default"><span><b>1 minute</b><br><small class="muted">Environ 13 questions</small></span></div><div class="opt-card" style="cursor:default"><span><b>Données privées</b><br><small class="muted">Tout reste sur ton téléphone</small></span></div></div>', ok: true, cta: 'Commencer' },
      { t: 'On fait connaissance', s: 'Ces infos servent à calculer tes besoins.', h: '<div class="fld"><label>Prénom</label><input data-inp="onb.txt" data-k="nom" value="' + esc(d.nom) + '" autocomplete="off"></div><div class="fld"><label>Sexe</label>' + cards([['homme', 'Homme', ''], ['femme', 'Femme', '']], 'sexe') + '</div><div class="fld"><label>Âge</label><input data-inp="onb.txt" data-k="age" inputmode="numeric" value="' + esc(d.age) + '" placeholder="Ex. 21"></div>', ok: isNum(num(d.age)) && num(d.age) >= 12 && num(d.age) <= 100 },
      { t: 'Quel est ton objectif principal ?', s: 'Le plan est adapté à ta réponse.', h: cards(Onb.OBJ, 'objectif'), ok: !!d.objectif },
      { t: 'Quelle taille fais-tu ?', s: 'Pour calibrer tes besoins.', h: slider('taille', 120, 220, 1, 'cm', 'h'), ok: true },
      { t: 'Quel est ton niveau d’activité ?', s: 'Hors séances de musculation.', h: '<div class="opt-list">' + Onb.ACT.map(function (o) { return '<button type="button" class="opt-card ' + (d.activite === o[0] ? 'on' : '') + '" data-act="onb.pick" data-k="activite" data-v="' + o[0] + '"><span><b>' + o[1] + '</b><br><small class="muted">' + o[2] + '</small></span></button>'; }).join('') + '</div>', ok: true },
      { t: 'Où vas-tu t’entraîner ?', s: 'Le plan utilise le matériel dont tu disposes.', h: cards(Onb.LIEU, 'lieu', 1), ok: !!d.lieu },
      { t: 'Quel est ton niveau ?', s: 'Pour adapter la difficulté et le niveau d’explications.', h: '<div class="opt-list">' + Onb.NIV.map(function (o) { return '<button type="button" class="opt-card ' + (d.niveau === o[0] ? 'on' : '') + '" data-act="onb.pick" data-k="niveau" data-v="' + o[0] + '"><span><b>' + o[1] + '</b><br><small class="muted">' + o[2] + '</small></span></button>'; }).join('') + '</div>', ok: !!d.niveau },
      { t: 'Quelle est ta morphologie actuelle ?', s: 'Une estimation suffit.', h: cards(Onb.MORPHO, 'morpho', 2, true), ok: !!d.morpho },
      { t: 'Quel est ton poids actuel ?', s: 'Il sera enregistré comme première pesée.', h: slider('poids', 30, 200, 0.5, 'kg', 'h'), ok: true },
      { t: 'Quel est ton poids cible ?', s: 'Tu pourras le changer plus tard.', h: Onb.ruler('cible', 30, 200, 0.5, 'kg', 'h', tc) + '<p class="muted" id="bd" style="text-align:center;margin-top:10px">' + Onb.delta(tw, tc) + '</p>', ok: true, touch: 'cible' },
      { t: 'Quelle morphologie souhaites-tu ?', s: 'Le physique que tu vises.', h: cards(Onb.CIBLE, 'voulu', 2, true), ok: !!d.voulu },
      { t: 'Combien de séances par semaine ?', s: 'Choisis un rythme tenable. Mieux vaut 3 séances régulières que 6 abandonnées.', h: '<div class="big-val"><span id="bv">' + d.seances + '</span> <small>séances / semaine</small></div><div class="seg" style="margin-top:12px">' + [2, 3, 4, 5, 6].map(function (n) { return '<button type="button" class="' + (d.seances === n ? 'on' : '') + '" data-act="onb.set" data-k="seances" data-v="' + n + '">' + n + '</button>'; }).join('') + '</div><div class="fld"><label>Durée d’une séance</label><div class="seg">' + [45, 60, 75, 90, 0].map(function (n) { return '<button type="button" class="' + (d.duree === n ? 'on' : '') + '" data-act="onb.set" data-k="duree" data-v="' + n + '">' + (n ? n + ' min' : 'Peu importe') + '</button>'; }).join('') + '</div><small class="muted">« Peu importe » : séances plus longues, avec plus d’exercices.</small></div>', ok: true },
      { t: 'As-tu des douleurs ou des limites ?', s: 'Blessure, opération, douleur ou problème de santé : je retire les exercices qui sollicitent la zone concernée. Plusieurs choix possibles.', h: '<div class="opt-grid">' + LIMITES.map(function (o) { return '<button type="button" class="opt-card ' + (d.limites.indexOf(o[0]) >= 0 ? 'on' : '') + '" data-act="onb.tog" data-v="' + o[0] + '"><span><b>' + o[1] + '</b><br><small class="muted">' + o[2] + '</small></span></button>'; }).join('') + '<button type="button" class="opt-card ' + (!d.limites.length && !d.limiteTxt ? 'on' : '') + '" data-act="onb.tog" data-v="aucune"><span><b>Aucune</b><br><small class="muted">Je n’ai pas de limite</small></span></button></div><div class="fld" style="margin-top:12px"><label>Autre chose à prendre en compte ? (facultatif)</label><textarea data-inp="onb.txt" data-k="limiteTxt" rows="3" autocomplete="off" placeholder="Ex. cheville fragile après un accident de moto, hernie discale, je reprends après une opération…">' + esc(d.limiteTxt || '') + '</textarea></div><p class="muted" style="font-size:12.5px">Cette appli ne remplace pas un avis médical. En cas de douleur persistante ou de problème de cœur, demande l’accord de ton médecin ou d’un kiné avant de t’entraîner.</p>', ok: true },
      { t: 'Ton plan est prêt', s: '', h: Onb.planHtml(), ok: true, cta: 'Commencer avec ce plan', last: true }
    ];
  },
  ruler: function (k, min, max, step, unit, orient, val) {
    var n = Math.round((max - min) / step), t = '', i, v, c, dec = step < 1 ? 1 : 0;
    for (i = 0; i <= n; i++) {
      v = orient === 'v' ? max - i * step : min + i * step; v = Math.round(v * 10) / 10;
      c = v % 10 === 0 ? 'l3' : v % 5 === 0 ? 'l2' : (v % 1 === 0 ? 'l1' : 'l0');
      t += '<div class="rl-t ' + c + '">' + (c === 'l3' ? '<span>' + v + '</span>' : '') + '</div>';
    }
    return '<div class="rl-wrap ' + orient + '"><div class="big-val"><input id="bv" class="big-in" inputmode="decimal" autocomplete="off" value="' + fmtN(val, dec) + '" data-inp="onb.type" data-k="' + k + '" aria-label="Valeur"> <small>' + unit + '</small></div><p class="muted" style="text-align:center;font-size:12px;margin:0 0 6px">Fais glisser la règle, ou touche le chiffre pour le taper</p><div class="rl-box ' + orient + '"><div class="ruler ' + orient + '" data-k="' + k + '" data-min="' + min + '" data-max="' + max + '" data-step="' + step + '" data-o="' + orient + '"><div class="rl-in">' + t + '</div></div><i class="rl-needle"></i></div></div>';
  },
  rulerPos: function (el, val, smooth) {
    var min = +el.dataset.min, max = +el.dataset.max, step = +el.dataset.step, o = el.dataset.o, idx = o === 'v' ? (max - val) / step : (val - min) / step;
    idx = Math.max(0, Math.min(Math.round((max - min) / step), Math.round(idx)));
    Onb.lock = Date.now() + 350;
    var opt = { behavior: smooth ? 'smooth' : 'auto' }; opt[o === 'v' ? 'top' : 'left'] = idx * 10; el.scrollTo(opt);
  },
  initRulers: function () {
    Array.prototype.forEach.call(document.querySelectorAll('#onb .ruler'), function (el) {
      var k = el.dataset.k, min = +el.dataset.min, max = +el.dataset.max, step = +el.dataset.step, o = el.dataset.o, tm = null, dec = step < 1 ? 1 : 0;
      var d = Onb.state.d; Onb.rulerPos(el, d[k] == null ? d.poids : d[k], false);
      el.addEventListener('scroll', function () {
        if (Date.now() < Onb.lock) return;
        var p = o === 'v' ? el.scrollTop : el.scrollLeft, idx = Math.round(p / 10), v = o === 'v' ? max - idx * step : min + idx * step;
        v = Math.max(min, Math.min(max, Math.round(v * 10) / 10));
        if (d[k] !== v) { d[k] = v; var bv = $('#bv'); if (bv) { if (document.activeElement === bv) bv.blur(); bv.value = fmtN(v, dec); } var bd = $('#bd'); if (bd) bd.textContent = Onb.delta(d.poids, v); }
        clearTimeout(tm); tm = setTimeout(function () { var cur = o === 'v' ? el.scrollTop : el.scrollLeft; if (Math.abs(cur - idx * 10) > 0.5) { Onb.lock = Date.now() + 350; var opt = { behavior: 'smooth' }; opt[o === 'v' ? 'top' : 'left'] = idx * 10; el.scrollTo(opt); } }, 130);
      }, { passive: true });
    });
  },
  delta: function (a, b) { var x = b - a; return Math.abs(x) < 0.05 ? 'Maintien de ton poids actuel' : (x > 0 ? 'Prise de ' : 'Perte de ') + fmtN(Math.abs(x), 1) + ' kg par rapport à aujourd’hui'; },
  draw: function () {
    var st = Onb.state, e = $('#onb'); if (!st || !e) return;
    var steps = Onb.steps(), s = steps[st.i], n = steps.length - 1;
    e.innerHTML = '<div class="onb-top">' + (st.i > 0 ? '<button type="button" class="icon-btn" data-act="onb.back" aria-label="Retour">' + icon('left', 20) + '</button>' : '<span style="width:38px"></span>') + '<div class="onb-bar"><i style="width:' + Math.round(st.i / n * 100) + '%"></i></div><span class="muted" style="font-size:12px;min-width:38px;text-align:right">' + st.i + '/' + n + '</span></div><div class="onb-body"><h1>' + s.t + '</h1><p class="sub">' + s.s + '</p>' + s.h + '</div><div class="onb-foot"><button type="button" class="btn primary" data-act="onb.next" ' + (s.ok ? '' : 'disabled style="opacity:.45"') + '>' + (s.cta || 'Suivant') + '</button>' + (s.last ? '<div style="display:flex;justify-content:flex-end;margin-top:10px"><button type="button" class="btn" data-act="onb.edit" style="width:auto;padding:9px 16px;font-size:14px">' + icon('edit', 15) + ' Modifier</button></div><button type="button" class="btn ghost" data-act="onb.own" style="margin-top:14px;border:1px solid var(--line)">Je crée mon propre programme</button>' : '') + (st.i === 0 ? '<button type="button" class="btn ghost" data-act="onb.skip" style="width:100%;justify-content:center;margin-top:8px">Passer, je configure moi-même</button>' : '') + '</div>';
    e.scrollTop = 0; Onb.initRulers();
  },
  ensureExo: function (nom, groupe) {
    var ex = db.exercises.filter(function (x) { return x.nom.toLowerCase() === nom.toLowerCase(); })[0];
    if (!ex) { ex = { id: uid(), nom: nom, groupe: groupe, img: '', note: '', custom: true }; db.exercises.push(ex); }
    return ex;
  },
  profil: function (d) {
    var h = (num(d.taille) || 175) / 100, w = num(d.poids) || 75, age = num(d.age) || 30, imc = w / (h * h), n = [];
    var P = { imc: imc, age: age, ado: age < 18, s50: age >= 50, s60: age >= 60, lourd: imc >= 30 || d.morpho === 'enveloppee', mince: imc < 18.5 || d.morpho === 'maigre', notes: n, adj: null, protKg: 2 };
    var refW = Math.min(w, 27 * h * h), obj = d.objectif;
    var pk = (obj === 'perte' || obj === 'recomp') ? 2 : 1.8; if (age >= 50) pk = Math.max(pk, 2); P.protKg = pk * refW / w;
    if (P.ado) n.push('Moins de 18 ans : séries limitées à 3, au moins 8 répétitions, pas de séries maximales. La musculation encadrée est sûre à cet âge.');
    if (P.s50) n.push((P.s60 ? '60 ans et plus' : '50 ans et plus') + ' : charges moyennes à lourdes, progression graduelle (les études montrent de meilleurs gains avec une intensité modérée à élevée), échauffement soigné, protéines à 2 g/kg car la réponse musculaire baisse avec l’âge.');
    if (P.lourd) n.push('IMC ' + imc.toFixed(1).replace('.', ',') + ' : exercices à fort impact (sauts, burpees) écartés pour ménager les articulations, protéines calculées sur un poids de référence de ' + Math.round(refW) + ' kg.');
    if (P.mince) n.push('IMC ' + imc.toFixed(1).replace('.', ',') + ' : priorité aux mouvements polyarticulaires en 4 séries, repos longs, peu d’isolation.');
    var base = Calc.ADJ[{ masse: 'masse', perte: 'perte', recomp: 'recomp' }[obj] || 'maintien'];
    if (obj === 'perte') { base = P.lourd ? -20 : (imc < 22 || d.morpho === 'musclee') ? -10 : -15; if (age >= 50) base = Math.max(base, -12); n.push('Déficit calorique de ' + Math.abs(base) + ' % (' + (P.lourd ? 'poids élevé : déficit plus marqué toléré' : base === -10 ? 'peu de gras à perdre : déficit doux pour garder le muscle' : 'standard') + ').'); }
    else if (obj === 'masse') { base = (P.mince || imc < 20) ? 15 : (P.lourd || imc >= 28) ? 5 : age >= 40 ? 8 : 10; n.push('Surplus calorique de ' + base + ' % (' + (base === 15 ? 'maigre : surplus plus fort' : base === 5 ? 'déjà du gras : surplus réduit pour limiter la prise de graisse' : base === 8 ? 'au-delà de 40 ans' : 'standard') + ').'); }
    else if (obj === 'recomp' && P.mince) { base = 0; n.push('Recomposition avec un IMC bas : calories d’entretien, sans déficit.'); }
    P.adj = base;
    n.push('Protéines : ' + (Math.round(P.protKg * w / 5) * 5) + ' g par jour. Les méta-analyses situent le plateau vers 1,6 g/kg, la marge couvre le déficit calorique et l’âge.');
    n.push('Intensité : arrête chaque série à 1 à 3 répétitions de l’échec. C’est le levier principal avec le volume.');
    n.push('Progression : quand tu atteins le haut de la fourchette de répétitions sur toutes les séries, augmente la charge de 2 à 5 %.');
    if (d.cible != null && isNum(d.cible)) {
      var ic = d.cible / (h * h);
      if (obj === 'masse' && d.cible < w - 1) n.push('Attention : ton poids cible est inférieur à ton poids actuel alors que ton objectif est de prendre du muscle.');
      if (obj === 'perte' && d.cible > w + 1) n.push('Attention : ton poids cible est supérieur à ton poids actuel alors que ton objectif est de perdre du gras.');
      if (ic < 18.5) n.push('Ton poids cible donne un IMC de ' + ic.toFixed(1).replace('.', ',') + ', en dessous de la zone de santé (18,5 à 25).');
      var wk = Math.abs(d.cible - w) / (obj === 'perte' ? Math.max(0.25, 0.007 * w) : 0.25); if (obj === 'perte' && Math.abs(d.cible - w) > 1) n.push('Rythme réaliste : environ ' + Math.round(wk) + ' semaines pour atteindre ' + d.cible + ' kg (0,5 à 0,7 % du poids par semaine).');
    }
    return P;
  },
  plan: function (d) {
    var kinds = ONB_SPLIT[d.seances] || ONB_SPLIT[3], long = !d.duree, budget = long ? 11 : d.duree <= 45 ? 5 : d.duree <= 60 ? 6 : d.duree <= 75 ? 8 : 9, loc = d.lieu || 'salle';
    var obj = d.objectif, niv = d.niveau || 'inter', act = Sante.active(d), coeur = act.indexOf('coeur') >= 0;
    if (niv === 'debutant') budget = Math.max(4, budget - 1);
    var P = Onb.profil(d);
    var days = kinds.map(function (k, di) {
      var def = ONB_DAYS[k], used = {}, exos = [], rot = k === 'full' ? di : (di >= 3 ? 1 : 0);
      def[2].forEach(function (pair) {
        var g = pair[0], raw = (ONB_CAND[g][loc] || []).concat((ONB_MORE[g] || {})[loc] || []).concat(Catalogue.pool(g, loc, niv)), picked = 0, want = pair[1] + (long && g !== 'Abdominaux' && g !== 'Mollets' ? 1 : 0);
        var L = [];
        raw.forEach(function (n) {
          var m = niv === 'debutant' && loc === 'salle' && ONB_EASY[n] ? ONB_EASY[n] : n;
          if (Sante.okLim(m, d) && L.indexOf(m) < 0 && !((P.lourd || P.s60) && /saut|jump|burpee|plyo|corde|mountain|box jump/i.test(m))) L.push(m);
        });
        if (!L.length) return;
        var occ = kinds.slice(0, di).filter(function (x) { return x === k; }).length;
        if (k !== 'full' && occ && L.length > 1) { var off = (occ * pair[1]) % L.length; L = L.slice(off).concat(L.slice(0, off)); }
        var base = [], j, nom;
        for (j = 0; j < L.length && base.length < want; j++) { nom = L[(j + (base.length === 0 ? rot : 0)) % L.length]; if (used[nom] || base.indexOf(nom) >= 0) continue; base.push(nom); }
        /* Exercice impossible : remplacé sur place par la variante suivante, jusqu'à épuisement de la réserve */
        var taken = {}; base.forEach(function (n) { if (!Sante.isExcl(n, d)) taken[n] = 1; });
        base.forEach(function (n) {
          var pick = n;
          if (Sante.isExcl(n, d)) { pick = null; for (var q = 0; q < L.length; q++) { var c = L[q]; if (!Sante.isExcl(c, d) && !taken[c] && !used[c]) { pick = c; taken[c] = 1; break; } } }
          if (pick) { used[pick] = 1; exos.push({ nom: pick, groupe: g }); }
        });
      });
      exos = exos.slice(0, budget).map(function (x, xi) {
        var compound = xi < 2, force = obj === 'force' && !coeur && niv !== 'debutant';
        var series = force ? (compound ? 5 : 3) : (compound ? 4 : 3), reps = force ? (compound ? 5 : 8) : (compound ? 8 : 10), repos = force ? (compound ? 180 : 90) : (compound ? 120 : 75);
        if (niv === 'debutant') { series = 3; reps = 12; repos = compound ? 120 : 75; }
        else if (niv === 'avance' && compound && !force && series < 5) series++;
        if (P.mince && niv !== 'debutant') { if (compound) { series = Math.max(series, 4); repos = Math.max(repos, 150); reps = Math.min(Math.max(reps, 6), 8); } else { series = Math.min(series, 3); } }
        if (P.s50) series = Math.min(series, 4);
        if (P.ado) { series = Math.min(series, 3); reps = Math.max(reps, 8); }
        if (coeur) { reps = Math.max(reps, 10); repos = Math.max(repos, 120); series = Math.min(series, 3); }
        if (/Gainage/.test(x.nom)) { reps = 30; }
        return { nom: x.nom, groupe: x.groupe, series: series, reps: reps, repos: repos };
      });
      var label = k === 'full' ? 'Corps entier ' + String.fromCharCode(65 + (di % 3)) : def[0];
      return { nom: label, groupe: def[1], exos: exos };
    });
    return Onb.volume(days, d, P);
  },
  /* Volume hebdomadaire par muscle : 10 à 20 séries proches de l'échec = zone la mieux étayée (méta-analyses de Schoenfeld) */
  volume: function (days, d, P) {
    var niv = d.niveau || 'inter', big = { 'Pectoraux': 1, 'Dos': 1, 'Quadriceps': 1, 'Épaules': 1 }, mid = { 'Biceps': 1, 'Triceps': 1, 'Ischio-jambiers': 1, 'Fessiers': 1 };
    var lo = function (g) { var b = big[g] ? 10 : mid[g] ? 8 : 6; return niv === 'debutant' ? b - 2 : niv === 'avance' ? b + 2 : b; };
    var hi = function (g) { return big[g] || mid[g] ? 20 : 14; };
    var cap = P.ado ? 3 : P.s50 ? 4 : 5, groups = {}, vol = {};
    days.forEach(function (day) { day.exos.forEach(function (x) { (groups[x.groupe] = groups[x.groupe] || []).push(x); }); });
    Object.keys(groups).forEach(function (g) {
      var L = groups[g], tot = function () { return L.reduce(function (a, x) { return a + x.series; }, 0); }, guard = 60, i = 0;
      while (tot() < lo(g) && guard--) { var x = L[i % L.length]; if (x.series < cap) x.series++; i++; if (L.every(function (y) { return y.series >= cap; })) break; }
      guard = 60; i = 0;
      while (tot() > hi(g) && guard--) { var y = L[i % L.length]; if (y.series > 2) y.series--; i++; }
      vol[g] = tot();
    });
    days.vol = vol;
    return days;
  },
  groupOf: function (nom) { var k = Sante.norm(nom), res = '', ce = Catalogue.find(nom); if (ce) return ce.groupe; Object.keys(ONB_CAND).forEach(function (g) { Object.keys(ONB_CAND[g]).forEach(function (l) { (ONB_CAND[g][l].concat((ONB_MORE[g] || {})[l] || [])).forEach(function (n) { if (Sante.norm(n) === k || (ONB_EASY[n] && Sante.norm(ONB_EASY[n]) === k)) res = g; }); }); }); return res; },
  limHtml: function (d) {
    var act = Sante.active(d), ex = d.exclus || [], h = '';
    if (act.length) h += '<div class="plan-day"><b>Adapté à tes limites</b><ul><li>Zones ménagées : ' + act.map(Sante.label).join(', ') + '. Les exercices qui les sollicitent sont retirés.</li>' + (act.indexOf('coeur') >= 0 ? '<li>Séries limitées, au moins 10 répétitions et repos longs. Pas de charge maximale. Demande l’avis de ton médecin.</li>' : '') + '</ul></div>';
    if (ex.length) h += '<div class="plan-day"><b>Exercices retirés</b><div class="row" style="flex-wrap:wrap;gap:6px;margin-top:6px">' + ex.map(function (n) { return '<button type="button" class="chip" data-act="onb.unex" data-n="' + esc(n) + '">' + esc(n) + ' ✕</button>'; }).join('') + '</div><small class="muted">Touche un exercice pour le remettre.</small></div>';
    return h + '<p class="muted" style="font-size:12.5px">Un exercice te fait mal ou t’est impossible ? Touche « Je ne peux pas » : je le remplace.</p>';
  },
  targets: function (d) {
    var objMap = { masse: 'masse', perte: 'perte', recomp: 'recomp', force: 'maintien', sante: 'maintien' };
    var P = Onb.profil(d);
    return Calc.compute({ sexe: d.sexe, age: num(d.age), taille: d.taille, poids: d.poids, seances: d.seances, niveau: d.activite, objectif: objMap[d.objectif] || 'maintien', adj: P.adj != null ? P.adj : Calc.ADJ[objMap[d.objectif] || 'maintien'], protKg: P.protKg, lipKg: 0.9 });
  },
  planHtml: function () {
    var d = Onb.state.d, plan = Onb.plan(d), r = Onb.targets(d), name = (d.nom ? esc(d.nom) + ', ' : '');
    var tot = plan.reduce(function (a, p) { return a + p.exos.length; }, 0);
    return '<p class="sub">' + name + 'voici ton programme sur ' + d.seances + ' séances par semaine, ' + (d.duree ? d.duree + ' minutes environ' : 'durée libre, séances plus complètes') + '. Jours conseillés : ' + ONB_WEEK[d.seances] + '.</p>' +
      plan.map(function (p) { return '<div class="plan-day"><b>' + esc(p.nom) + '</b> <small class="muted">· ' + p.exos.length + ' exercices</small><ul>' + p.exos.map(function (x) { return '<li>' + esc(x.nom) + ' · ' + x.series + ' × ' + x.reps + ' <button type="button" class="plan-x" data-act="onb.noex" data-n="' + esc(x.nom) + '" aria-label="Je ne peux pas faire cet exercice">Je ne peux pas</button></li>'; }).join('') + '</ul></div>'; }).join('') +
      (plan.vol ? '<div class="plan-day"><b>Séries par muscle et par semaine</b><ul><li>' + Object.keys(plan.vol).map(function (g) { return esc(g) + ' ' + plan.vol[g]; }).join(' · ') + '</li><li>Cible visée : 10 à 20 pour les grands groupes. Elle est plafonnée par ton âge, ton niveau et la durée de séance choisie.</li></ul></div>' : '') +
      Onb.limHtml(d) +
      (function () { var N = Onb.profil(d).notes; return N.length ? '<div class="plan-day"><b>Adapté à ton profil</b><ul>' + N.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' : ''; })() +
      (r ? '<div class="plan-day"><b>Tes repères nutritionnels</b><ul><li>' + Math.round(r.target) + ' kcal par jour</li><li>Protéines ' + Math.round(r.prot) + ' g · Glucides ' + Math.round(Math.max(0, r.carbs)) + ' g · Lipides ' + Math.round(r.lip) + ' g</li></ul></div>' : '') +
      '<p class="muted" style="font-size:12.5px">Estimations indicatives (formule Mifflin-St Jeor). Tu pourras tout ajuster dans l’appli.</p>';
  },
  finish: function (mode) {
    var d = Onb.state.d, p = db.profile, plan = Onb.plan(d), r = Onb.targets(d), t = today();
    p.nom = (d.nom || '').trim(); p.sexe = d.sexe; p.age = Math.round(num(d.age)); p.taille = d.taille; p.objectifPhysique = d.objectif; p.lieu = d.lieu; p.dureeSeance = d.duree; p.seancesSemaine = d.seances; p.niveau = d.niveau || 'inter'; p.limites = (d.limites || []).slice(); p.limiteTxt = (d.limiteTxt || '').trim(); p.exclus = (d.exclus || []).slice();
    p.objectif = { masse: 'masse', perte: 'perte', recomp: 'recomp', force: 'maintien', sante: 'maintien' }[d.objectif] || 'maintien';
    p.poidsDepart = d.poids; p.dateDepart = t; if (d.cible != null) p.poidsObjectif = d.cible;
    if (r) { p.kcal = Math.round(r.target); p.prot = Math.round(r.prot); p.lip = Math.round(r.lip); p.gluc = Math.round(Math.max(0, r.carbs)); p.fib = Math.round(r.fib); }
    if (!db.weights.some(function (w) { return w.date === t; })) db.weights.push({ id: uid(), date: t, time: '', kg: d.poids, note: 'Poids de départ' });
    if (mode === 'own') { p.onboarded = true; save(); Onb.close(); go('training'); render(); setTimeout(function () { Training.progModal(); }, 150); return; }
    db.programs.forEach(function (x) { if (x.statut === 'actif') x.statut = 'archive'; });
    var type = d.objectif === 'perte' ? 'seche' : d.objectif === 'masse' ? 'masse' : d.objectif === 'recomp' ? 'recomp' : 'perso';
    var prog = { id: uid(), nom: 'Mon plan · ' + d.seances + ' séances', type: type, statut: 'actif', debut: t, fin: '', seancesSem: d.seances, objectif: (Onb.OBJ.filter(function (o) { return o[0] === d.objectif; })[0] || [])[1] || '', desc: 'Généré à la première ouverture', days: [] };
    plan.forEach(function (day) {
      prog.days.push({ id: uid(), nom: day.nom, groupe: day.groupe, exos: day.exos.map(function (x) { var ex = Onb.ensureExo(x.nom, x.groupe); return { id: uid(), exoId: ex.id, nom: ex.nom, groupe: ex.groupe, series: x.series, reps: x.reps, kg: 0, repos: x.repos, note: '' }; }) });
    });
    db.programs.push(prog); p.onboarded = true; save(); Onb.close();
    if (mode === 'edit') { go('training/prog/' + prog.id); render(); toast('Modifie ton programme comme tu veux', 'ok'); } else { go('dashboard'); render(); toast('Plan créé. Bonne séance !', 'ok'); }
  }
};
App.act['onb.pick'] = function (el) { Onb.state.d[el.dataset.k] = el.dataset.v; Onb.draw(); };
App.act['onb.tog'] = function (el) {
  var d = Onb.state.d, v = el.dataset.v;
  if (v === 'aucune') { d.limites = []; d.limiteTxt = ''; } else { var i = d.limites.indexOf(v); if (i >= 0) d.limites.splice(i, 1); else d.limites.push(v); }
  Onb.draw();
};
App.act['onb.noex'] = function (el) {
  var d = Onb.state.d, box = $('#onb'), top = box ? box.scrollTop : 0, g = (Onb.groupOf(el.dataset.n) || ''), cnt = function () { return Onb.plan(d).reduce(function (a, p) { return a + p.exos.filter(function (x) { return x.groupe === g; }).length; }, 0); }, before = cnt();
  if (d.exclus.indexOf(el.dataset.n) < 0) d.exclus.push(el.dataset.n);
  var after = cnt(); Onb.draw(); if (box) box.scrollTop = top;
  if (after < before) toast('Plus de variante disponible pour ' + g.toLowerCase() + ' avec tes limites.', 'err'); else toast('Remplacé par une variante', 'ok');
};
App.act['onb.unex'] = function (el) { var d = Onb.state.d, box = $('#onb'), top = box ? box.scrollTop : 0; d.exclus = d.exclus.filter(function (x) { return x !== el.dataset.n; }); Onb.draw(); if (box) box.scrollTop = top; };
App.act['onb.set'] = function (el) { Onb.state.d[el.dataset.k] = Number(el.dataset.v); Onb.draw(); };
App.act['onb.next'] = function () {
  var st = Onb.state, steps = Onb.steps(), s = steps[st.i]; if (!s.ok) return;
  if (s.touch && Onb.state.d[s.touch] == null) Onb.state.d[s.touch] = Onb.state.d.poids;
  if (s.last) { Onb.finish('plan'); return; }
  st.i++; Onb.draw();
};
App.act['onb.back'] = function () { if (Onb.state.i > 0) { Onb.state.i--; Onb.draw(); } };
App.act['onb.skip'] = function () { db.profile.onboarded = true; save(); Onb.close(); render(); };
App.act['onb.restart'] = function () { Onb.start(); };
App.act['onb.edit'] = function () { Onb.finish('edit'); };
App.act['onb.own'] = function () { Onb.finish('own'); };
App.inp['onb.type'] = function (el) {
  var k = el.dataset.k, d = Onb.state.d, r = el.closest('.rl-wrap').querySelector('.ruler'), min = +r.dataset.min, max = +r.dataset.max, v = num(el.value);
  if (isNum(v) && v >= min && v <= max) { d[k] = Math.round(v * 10) / 10; Onb.rulerPos(r, d[k], false); var bd = $('#bd'); if (bd) bd.textContent = Onb.delta(d.poids, d[k]); }
};
App.chg['onb.type'] = function (el) {
  var k = el.dataset.k, d = Onb.state.d, r = el.closest('.rl-wrap').querySelector('.ruler'), min = +r.dataset.min, max = +r.dataset.max, step = +r.dataset.step, v = num(el.value);
  if (!isNum(v)) v = d[k] == null ? d.poids : d[k];
  v = Math.max(min, Math.min(max, Math.round(v * 10) / 10)); d[k] = v; el.value = fmtN(v, step < 1 ? 1 : 0); Onb.rulerPos(r, v, true);
  var bd = $('#bd'); if (bd) bd.textContent = Onb.delta(d.poids, v);
};
App.inp['onb.txt'] = function (el) {
  Onb.state.d[el.dataset.k] = el.value;
  var b = document.querySelector('.onb-foot [data-act="onb.next"]'), s = Onb.steps()[Onb.state.i];
  if (b) { b.disabled = !s.ok; b.style.opacity = s.ok ? '' : '.45'; }
};
