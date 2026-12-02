'use strict';
/* ============ Présentation au premier lancement + génération du plan ============ */
var ONB_WEEK = { 2: 'Lundi, Jeudi', 3: 'Lundi, Mercredi, Vendredi', 4: 'Lundi, Mardi, Jeudi, Vendredi', 5: 'Lundi, Mardi, Mercredi, Vendredi, Samedi', 6: 'Lundi au Samedi' };
var Onb = {
  OBJ: [['masse', 'Prendre du muscle', 'Gagner du volume, remplir le t-shirt', 'dumbbell'], ['perte', 'Perdre du gras', 'Se sécher et garder le muscle', 'trend'], ['recomp', 'Recomposition corporelle', 'Perdre du gras et prendre du muscle en même temps', 'trend'], ['force', 'Devenir plus fort', 'Monter les charges sur les gros mouvements', 'target'], ['sante', 'Rester en forme', 'Bouger régulièrement, meilleure santé', 'steps']],
  ACT: RULES.nutrition.palBase,
  LIEU: [['salle', 'Salle de sport', 'Machines, barres, poulies', 'dumbbell'], ['materiel', 'Maison avec matériel', 'Haltères, kettlebell, barre de traction', 'home'], ['sans', 'Maison sans matériel', 'Poids du corps uniquement', 'home']],
  MORPHO: [['maigre', 'Maigre', 'Peu de masse', 'maigre'], ['moyenne', 'Moyenne', 'Corps standard', 'moyenne'], ['enveloppee', 'Enveloppée', 'Plus de graisse', 'enveloppee'], ['musclee', 'Musclée', 'Déjà de la masse', 'musclee']],
  CIBLE: [['sec', 'Sec', 'Peu de gras, fin', 'sec'], ['dessine', 'Dessiné', 'Athlétique, bien défini', 'dessine'], ['muscle', 'Musclé', 'Volume visible', 'muscle'], ['equilibre', 'Équilibré', 'En forme, sans excès', 'equilibre'], ['massif', 'Massif', 'Très gros volume', 'massif']],
  NIV: [['debutant', 'Débutant', 'Je commence ou je reprends. Je veux être guidé pas à pas'], ['inter', 'Intermédiaire', 'Je m’entraîne depuis quelques mois, je connais les bases'], ['avance', 'Avancé', 'Plus de 2 ans, je maîtrise les mouvements']],
  state: null, lock: 0,
  start: function () { Onb.state = { i: 0, d: { sexe: 'homme', age: '', nom: db.profile.nom || '', taille: db.profile.taille || 175, poids: weightNow() || 75, cible: null, seances: 4, duree: 60, activite: db.profile.activite || '1.3', materiel: (db.profile.materiel || CAT_MAT_DEF).slice(), halMax: db.profile.halMax || null, dureePref: db.profile.dureePref || 'equilibre', niveau: db.profile.niveau || '', limites: (db.profile.limites || []).slice(), limiteTxt: db.profile.limiteTxt || '', exclus: (db.profile.exclus || []).slice() } }; Onb.mount(); Onb.draw(); },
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
      { t: 'Quelle est ton activité au quotidien ?', s: 'Travail et déplacements, sans compter tes séances : elles sont ajoutées à part.', h: '<div class="opt-list">' + Onb.ACT.map(function (o) { return '<button type="button" class="opt-card ' + (d.activite === o[0] ? 'on' : '') + '" data-act="onb.pick" data-k="activite" data-v="' + o[0] + '"><span><b>' + o[1] + '</b><br><small class="muted">' + o[2] + '</small></span></button>'; }).join('') + '</div>', ok: true },
      { t: 'Où vas-tu t’entraîner ?', s: 'Le plan utilise le matériel dont tu disposes.', h: cards(Onb.LIEU, 'lieu', 1) + (d.lieu === 'materiel' ? Onb.matHtml(d) : ''), ok: !!d.lieu },
      { t: 'Quel est ton niveau ?', s: 'Pour adapter la difficulté et le niveau d’explications.', h: '<div class="opt-list">' + Onb.NIV.map(function (o) { return '<button type="button" class="opt-card ' + (d.niveau === o[0] ? 'on' : '') + '" data-act="onb.pick" data-k="niveau" data-v="' + o[0] + '"><span><b>' + o[1] + '</b><br><small class="muted">' + o[2] + '</small></span></button>'; }).join('') + '</div>', ok: !!d.niveau },
      { t: 'Quelle est ta morphologie actuelle ?', s: 'Une estimation suffit.', h: cards(Onb.MORPHO, 'morpho', 2, true), ok: !!d.morpho },
      { t: 'Quel est ton poids actuel ?', s: 'Il sera enregistré comme première pesée.', h: slider('poids', 30, 200, 0.5, 'kg', 'h'), ok: true },
      { t: 'Quel est ton poids cible ?', s: 'Tu pourras le changer plus tard.', h: Onb.ruler('cible', 30, 200, 0.5, 'kg', 'h', tc) + '<p class="muted" id="bd" style="text-align:center;margin-top:10px">' + Onb.delta(tw, tc) + '</p>', ok: true, touch: 'cible' },
      { t: 'Quelle morphologie souhaites-tu ?', s: 'Le physique que tu vises.', h: cards(Onb.CIBLE, 'voulu', 2, true), ok: !!d.voulu },
      { t: 'Combien de séances par semaine ?', s: 'Choisis un rythme tenable. Mieux vaut 3 séances régulières que 6 abandonnées.', h: '<div class="big-val"><span id="bv">' + d.seances + '</span> <small>séances / semaine</small></div><div class="seg" style="margin-top:12px">' + [2, 3, 4, 5, 6].map(function (n) { return '<button type="button" class="' + (d.seances === n ? 'on' : '') + '" data-act="onb.set" data-k="seances" data-v="' + n + '">' + n + '</button>'; }).join('') + '</div><div class="fld"><label>Durée d’une séance</label><div class="seg">' + [45, 60, 75, 90, 0].map(function (n) { return '<button type="button" class="' + (d.duree === n ? 'on' : '') + '" data-act="onb.set" data-k="duree" data-v="' + n + '">' + (n ? n + ' min' : 'Peu importe') + '</button>'; }).join('') + '</div><small class="muted">« Peu importe » : séances plus longues, avec plus d’exercices.</small></div><div class="fld"><label>Préférence de séance</label><div class="seg">' + [['court', 'Plus court'], ['equilibre', 'Équilibré'], ['long', 'Plus complet']].map(function (o) { return '<button type="button" class="' + (d.dureePref === o[0] ? 'on' : '') + '" data-act="onb.pick" data-k="dureePref" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div><small class="muted">La durée choisie reste un maximum. Les séries restent dans les repères par muscle : « Plus court » s’arrête au bas du repère, « Plus complet » ajoute des séries seulement si un muscle est sous le haut du repère.</small></div>', ok: true },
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
    var h = (num(d.taille) || 175) / 100, w = num(d.poids) || 75, age = num(d.age) || 30, imc = w / (h * h), n = [], N = RULES.nutrition, obj = d.objectif;
    var P = { imc: imc, age: age, ado: age < 18, s50: age >= 50, s60: age >= 60, notes: n, adj: null, protKg: 1.8 };
    var f1 = function (x) { return x.toFixed(1).replace('.', ','); };
    var o = { poids: w, taille: h * 100, morpho: d.morpho, objectif: obj, age: age };
    if (P.ado) n.push('Moins de 18 ans : séries limitées à 3, au moins 8 répétitions, pas de séries à l’échec. La musculation encadrée est sûre à cet âge.');
    if (P.s50) n.push('À partir de 50 ans : aucune limite automatique de charge ni de séries. Les études sur les adultes plus âgés montrent de meilleurs gains avec une intensité modérée à élevée. Progression graduelle, échauffement soigné' + (obj === 'force' ? ', et pas de séries à 3 ou 4 répétitions (fourchette de 5 à 8 sur les mouvements lourds).' : '.'));
    n.push('IMC ' + f1(imc) + ' : repère grossier qui ne distingue pas muscle et graisse. Il sert seulement à régler le déficit ou le surplus calorique, avec la morphologie que tu as indiquée.');
    var adj = Rules.ajustement(o), def = { perte: N.ajust.perte, masse: N.ajust.masse, recomp: N.ajust.recomp }[obj];
    P.adj = adj;
    if (obj === 'perte') n.push('Déficit calorique de ' + Math.abs(adj) + ' % (' + (adj === N.ajust.perteFort ? 'IMC élevé avec morphologie enveloppée : déficit plus marqué' : adj === N.ajust.perteDoux ? 'peu de gras à perdre ou morphologie musclée : déficit doux pour garder le muscle' : 'standard') + ').');
    else if (obj === 'masse') n.push('Surplus calorique de ' + adj + ' % (' + (adj === N.ajust.masseMince ? 'IMC bas avec morphologie maigre : surplus plus fort' : adj === N.ajust.masseFort ? 'IMC élevé ou morphologie enveloppée : surplus réduit pour limiter le gras' : 'standard') + ').');
    else if (obj === 'recomp') n.push(adj === 0 ? 'Recomposition avec un IMC bas : calories d’entretien, sans déficit.' : 'Recomposition : léger déficit de ' + Math.abs(adj) + ' %.');
    P.protKg = Rules.proteinesKg(o);
    var ref = Rules.poidsRef(w, h * 100, d.morpho);
    n.push('Protéines : ' + (Math.round(P.protKg * w / 5) * 5) + ' g par jour (' + (Math.round(P.protKg * 10) / 10).toString().replace('.', ',') + ' g par kg). Les méta-analyses situent le plateau vers 1,6 g/kg' + (ref < w ? ' ; calculé sur un poids de référence de ' + Math.round(ref) + ' kg (IMC élevé, morphologie non musclée)' : '') + (age >= 60 ? ' ; +0,2 g/kg à partir de 60 ans car la réponse musculaire baisse avec l’âge' : '') + '. En cas de maladie rénale, demande l’avis de ton médecin.');
    n.push('Intensité : arrête chaque série à 1 à 3 répétitions de l’échec. C’est le levier principal avec le volume.');
    n.push('Progression : double progression. Garde la charge jusqu’à atteindre le haut de la fourchette de répétitions sur toutes les séries avec au moins 1 répétition en réserve, puis monte au pas de charge suivant. Jamais d’augmentation si des répétitions sont ratées.');
    if (d.lieu === 'materiel' && (d.materiel || []).indexOf('halteres') >= 0 && d.halMax && d.halMax <= 10 && (d.objectif === 'force' || d.objectif === 'masse')) n.push('Haltères limités à ' + d.halMax + ' kg : la charge plafonnera vite. Pour continuer à progresser, augmente les répétitions, ralentis la descente ou passe aux exercices à un bras ou une jambe ; une paire plus lourde sera nécessaire à terme.');
    if (Sante.active(d).indexOf('coeur') >= 0) n.push('Cœur ou tension signalés : séries limitées à 3, au moins 10 répétitions, repos de 2 minutes ou plus. C’est une prudence générale, pas une validation médicale : demande l’accord de ton médecin avant de t’entraîner.');
    if (d.cible != null && isNum(d.cible)) {
      var ic = d.cible / (h * h), dl = Math.abs(d.cible - w);
      if (obj === 'masse' && d.cible < w - 1) n.push('Attention : ton poids cible est inférieur à ton poids actuel alors que ton objectif est de prendre du muscle.');
      if (obj === 'perte' && d.cible > w + 1) n.push('Attention : ton poids cible est supérieur à ton poids actuel alors que ton objectif est de perdre du gras.');
      if (ic < 18.5) n.push('Ton poids cible donne un IMC de ' + f1(ic) + ', en dessous de la zone habituelle (18,5 à 25).');
      if (obj === 'perte' && dl > 1) n.push('Rythme réaliste : entre ' + Math.round(dl / (N.rythme.perte[1] * w)) + ' et ' + Math.round(dl / (N.rythme.perte[0] * w)) + ' semaines pour atteindre ' + d.cible + ' kg (0,5 à 0,7 % du poids par semaine).');
      if (obj === 'masse' && d.cible > w + 1) n.push('Rythme réaliste : entre ' + Math.round((d.cible - w) / N.rythme.masse[1]) + ' et ' + Math.round((d.cible - w) / N.rythme.masse[0]) + ' semaines pour atteindre ' + d.cible + ' kg (0,25 à 0,5 kg par semaine).');
    }
    n.push('Ces adaptations sont des repères généraux calculés par l’appli. Ils ne remplacent ni un avis médical ni un coach.');
    return P;
  },
  plan: function (d) { return Gen.build(d); },
  groupOf: function (nom) { var ce = Catalogue.find(nom); return ce ? ce.groupe : ''; },
  limHtml: function (d) {
    var act = Sante.active(d), ex = d.exclus || [], h = '';
    if (act.length) h += '<div class="plan-day"><b>Adapté à tes limites</b><ul><li>Zones ménagées : ' + act.map(Sante.label).join(', ') + '. J’évite les exercices qui sollicitent ces zones d’après ce que tu déclares. Cette sélection automatique n’est pas une validation médicale : fais-la valider par un kiné ou un médecin.</li>' + (act.indexOf('coeur') >= 0 ? '<li>Séries limitées, au moins 10 répétitions et repos longs. Pas de charge maximale. Prudence générale, pas une validation médicale : demande l’avis de ton médecin.</li>' : '') + '</ul></div>';
    if (ex.length) h += '<div class="plan-day"><b>Exercices retirés</b><div class="row" style="flex-wrap:wrap;gap:6px;margin-top:6px">' + ex.map(function (n) { return '<button type="button" class="chip" data-act="onb.unex" data-n="' + esc(n) + '">' + esc(n) + ' ✕</button>'; }).join('') + '</div><small class="muted">Touche un exercice pour le remettre.</small></div>';
    return h + '<p class="muted" style="font-size:12.5px">Un exercice te fait mal ou t’est impossible ? Touche « Je ne peux pas » : je le remplace.</p>';
  },
  targets: function (d) {
    var objMap = { masse: 'masse', perte: 'perte', recomp: 'recomp', force: 'maintien', sante: 'maintien' }, P = Onb.profil(d), N = RULES.nutrition;
    var v = { sexe: d.sexe, age: num(d.age), taille: d.taille, poids: d.poids, seances: d.seances, niveau: String(Rules.pal(d.activite, d.seances, d.duree)), objectif: objMap[d.objectif] || 'maintien', adj: P.adj != null ? P.adj : Calc.ADJ[objMap[d.objectif] || 'maintien'], protKg: P.protKg, lipKg: N.lipidesKg };
    var r = Calc.compute(v); if (!r) return r;
    if (r.target < r.bmr) { v.adj = (r.bmr / r.tdee - 1) * 100; r = Calc.compute(v); r.plancher = true; }
    v.lipKg = Rules.lipides(d.poids, r.target) / d.poids; var r2 = Calc.compute(v); r2.plancher = r.plancher; return r2;
  },
  /* Matériel disponible à la maison : cases à cocher + charge maximale des haltères */
  matHtml: function (d) {
    var own = d.materiel || [];
    return '<div class="fld"><label>Ton matériel</label><small class="muted">Coche seulement ce que tu possèdes : le plan n’utilisera rien d’autre.</small><div class="opt-grid">' + CAT_MAT.map(function (m) { return '<button type="button" class="opt-card ' + (own.indexOf(m[0]) >= 0 ? 'on' : '') + '" data-act="onb.mat" data-v="' + m[0] + '"><span><b>' + m[1] + '</b>' + (m[2] ? '<br><small class="muted">' + m[2] + '</small>' : '') + '</span></button>'; }).join('') + '</div>' +
      (own.indexOf('halteres') >= 0 ? '<label style="margin-top:12px;display:block">Charge maximale d’un haltère</label><div class="seg">' + [[10, '10 kg ou moins'], [20, 'Jusqu’à 20 kg'], [30, 'Jusqu’à 30 kg'], [40, 'Plus de 30 kg']].map(function (o) { return '<button type="button" class="' + (d.halMax === o[0] ? 'on' : '') + '" data-act="onb.set" data-k="halMax" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>' : '') + '</div>';
  },
  planHtml: function () {
    var d = Onb.state.d, plan = Onb.plan(d), r = Onb.targets(d), name = (d.nom ? esc(d.nom) + ', ' : '');
    var tot = plan.reduce(function (a, p) { return a + p.exos.length; }, 0);
    return '<p class="sub">' + name + 'voici ton programme sur ' + d.seances + ' séances par semaine, ' + (d.duree ? 'durée maximale demandée : ' + d.duree + ' min (la durée estimée de chaque séance est indiquée ci-dessous, elle peut être plus courte)' : 'durée libre, séances plus complètes') + '. Jours conseillés : ' + ONB_WEEK[d.seances] + '.</p>' +
      plan.map(function (p) { return '<div class="plan-day"><b>' + esc(p.nom) + '</b> <small class="muted">· ' + p.exos.length + ' exercices · ≈ ' + Math.round(p.minutes || Rules.dayMinutes(p.exos)) + ' min</small><ul>' + p.exos.map(function (x) { return '<li>' + esc(x.nom) + ' · ' + x.series + ' × ' + (x.repsMax && x.repsMax > x.reps ? x.reps + '–' + x.repsMax : x.reps) + (/gainage|planche|dead bug|bird dog/i.test(x.nom) ? ' s' : '') + ' <button type="button" class="plan-x" data-act="onb.noex" data-n="' + esc(x.nom) + '" aria-label="Je ne peux pas faire cet exercice">Je ne peux pas</button></li>'; }).join('') + '</ul></div>'; }).join('') +
      (plan.volInfo ? '<div class="plan-day"><b>Séries effectives par muscle et par semaine</b><ul>' + Object.keys(plan.volInfo).filter(function (g) { return plan.volInfo[g].eff > 0 || plan.volInfo[g].min > 0; }).map(function (g) { var v = plan.volInfo[g]; return '<li>' + esc(g) + ' : ' + String(Math.round(v.eff * 10) / 10).replace('.', ',') + ' <small class="muted">(repère ' + v.min + ' à ' + v.max + (v.etat === 'bas' ? ', sous le repère' : v.etat === 'haut' ? ', au-dessus' : '') + ')</small></li>'; }).join('') + '</ul><small class="muted">Séries effectives = séries directes + séries indirectes pondérées (ex. une série de développé couché compte 0,5 pour les triceps). Ce sont des repères, pas des quotas : je n’ajoute pas de séries pour combler un manque si la durée ou le matériel ne le permettent pas.</small>' + (plan.sousRepere && plan.sousRepere.length ? '<br><small class="muted">Sous le repère : ' + plan.sousRepere.map(esc).join(', ') + '. C’est acceptable au début ou avec une séance courte.</small>' : '') + '</div>' : '') +
      Onb.limHtml(d) +
      (function () { var N = Onb.profil(d).notes; return N.length ? '<div class="plan-day"><b>Adapté à ton profil</b><ul>' + N.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' : ''; })() +
      (r ? '<div class="plan-day"><b>Tes repères nutritionnels</b><ul><li>' + Math.round(r.target) + ' kcal par jour</li><li>Protéines ' + Math.round(r.prot) + ' g · Glucides ' + Math.round(Math.max(0, r.carbs)) + ' g · Lipides ' + Math.round(r.lip) + ' g</li>' + (r.pal > RULES.nutrition.palAlerte ? '<li>Coefficient d’activité de ' + String(Math.round(r.pal * 100) / 100).replace('.', ',') + ' : très élevé. Si ton activité de base compte déjà tes séances, reviens en arrière et choisis un niveau plus bas, sinon la dépense est surestimée.</li>' : '') + '</ul></div>' : '') +
      '<p class="muted" style="font-size:12.5px">Estimations indicatives (formule Mifflin-St Jeor, marge d’erreur de 10 à 15 %). L’appli affine ta dépense réelle quand tu auras assez de pesées et de repas saisis. Tu pourras tout ajuster.</p>';
  },
  finish: function (mode) {
    var d = Onb.state.d, p = db.profile, plan = Onb.plan(d), r = Onb.targets(d), t = today();
    p.nom = (d.nom || '').trim(); p.sexe = d.sexe; p.age = Math.round(num(d.age)); p.taille = d.taille; p.objectifPhysique = d.objectif; p.activite = d.activite; p.lieu = d.lieu; p.materiel = (d.materiel || []).slice(); p.halMax = d.halMax || null; p.dureePref = d.dureePref || 'equilibre'; p.dureeSeance = d.duree; p.seancesSemaine = d.seances; p.niveau = d.niveau || 'inter'; p.limites = (d.limites || []).slice(); p.limiteTxt = (d.limiteTxt || '').trim(); p.exclus = (d.exclus || []).slice();
    p.objectif = { masse: 'masse', perte: 'perte', recomp: 'recomp', force: 'maintien', sante: 'maintien' }[d.objectif] || 'maintien';
    p.poidsDepart = d.poids; p.dateDepart = t; if (d.cible != null) p.poidsObjectif = d.cible;
    if (r) { p.kcal = Math.round(r.target); p.prot = Math.round(r.prot); p.lip = Math.round(r.lip); p.gluc = Math.round(Math.max(0, r.carbs)); p.fib = Math.round(r.fib); }
    if (!db.weights.some(function (w) { return w.date === t; })) db.weights.push({ id: uid(), date: t, time: '', kg: d.poids, note: 'Poids de départ' });
    if (mode === 'own') { p.onboarded = true; save(); Onb.close(); go('training'); render(); setTimeout(function () { Training.progModal(); }, 150); return; }
    db.programs.forEach(function (x) { if (x.statut === 'actif') x.statut = 'archive'; });
    var type = d.objectif === 'perte' ? 'seche' : d.objectif === 'masse' ? 'masse' : d.objectif === 'recomp' ? 'recomp' : 'perso';
    var prog = { id: uid(), nom: 'Mon plan · ' + d.seances + ' séances', type: type, statut: 'actif', debut: t, fin: '', seancesSem: d.seances, objectif: (Onb.OBJ.filter(function (o) { return o[0] === d.objectif; })[0] || [])[1] || '', desc: 'Généré à la première ouverture', days: [] };
    plan.forEach(function (day) {
      prog.days.push({ id: uid(), nom: day.nom, groupe: day.groupe, exos: day.exos.map(function (x) { var ex = Onb.ensureExo(x.nom, x.groupe); return { id: uid(), exoId: ex.id, nom: ex.nom, groupe: ex.groupe, series: x.series, reps: x.reps, repsMax: x.repsMax || 0, kg: 0, repos: x.repos, note: '' }; }) });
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
App.act['onb.mat'] = function (el) { var d = Onb.state.d, k = el.dataset.v, a = d.materiel = d.materiel || [], i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.push(k); Onb.draw(); };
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
