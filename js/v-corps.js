'use strict';
/* ============ Corps, force, effort ============ */
var LEVEL_NAMES = ['Débutant', 'Intermédiaire', 'Avancé', 'Élite'];
var LEVEL_COLORS = ['#64748b', '#3b82f6', '#a78bfa', '#f59e0b'];
/* seuils : 1RM estimé / poids de corps pour passer Intermédiaire, Avancé, Élite (homme) */
var STRENGTH_STD = [
  ['romanian deadlift', [1.0, 1.5, 2.0]], ['deadlift', [1.25, 1.75, 2.5]], ['incline bench press', [0.65, 1.05, 1.5]], ['bench press', [0.75, 1.25, 1.75]], ['overhead press', [0.5, 0.8, 1.1]], ['squat (', [1.0, 1.5, 2.0]], ['bent over row', [0.65, 1.0, 1.4]], ['leg press', [1.5, 2.5, 3.5]], ['ez bar curl', [0.35, 0.6, 0.85]],
  ['soulevé de terre roumain', [1.0, 1.5, 2.0]], ['soulevé de terre', [1.25, 1.75, 2.5]],
  ['développé couché barre', [0.75, 1.25, 1.75]], ['développé incliné barre', [0.65, 1.05, 1.5]], ['développé militaire', [0.5, 0.8, 1.1]],
  ['squat barre', [1.0, 1.5, 2.0]], ['rowing barre', [0.65, 1.0, 1.4]], ['hip thrust', [1.0, 1.75, 2.5]], ['presse à cuisses', [1.5, 2.5, 3.5]], ['curl barre ez', [0.35, 0.6, 0.85]]
];
var BODY_FRONT = [
  ['Épaules', 'circle', 'cx="64" cy="58" r="12"'], ['Épaules', 'circle', 'cx="136" cy="58" r="12"'],
  ['Pectoraux', 'ellipse', 'cx="86" cy="78" rx="15" ry="13"'], ['Pectoraux', 'ellipse', 'cx="114" cy="78" rx="15" ry="13"'],
  ['Biceps', 'ellipse', 'cx="50" cy="86" rx="8" ry="20"'], ['Biceps', 'ellipse', 'cx="150" cy="86" rx="8" ry="20"'],
  ['Avant-bras', 'ellipse', 'cx="42" cy="130" rx="7" ry="18"'], ['Avant-bras', 'ellipse', 'cx="158" cy="130" rx="7" ry="18"'],
  ['Abdominaux', 'rect', 'x="88" y="98" width="24" height="36" rx="8"'],
  ['Quadriceps', 'ellipse', 'cx="82" cy="174" rx="14" ry="32"'], ['Quadriceps', 'ellipse', 'cx="118" cy="174" rx="14" ry="32"'],
  ['Mollets', 'ellipse', 'cx="80" cy="228" rx="8" ry="16"'], ['Mollets', 'ellipse', 'cx="120" cy="228" rx="8" ry="16"']
];
var BODY_BACK = [
  ['Épaules', 'circle', 'cx="64" cy="58" r="12"'], ['Épaules', 'circle', 'cx="136" cy="58" r="12"'],
  ['Dos', 'path', 'd="M76 56 L124 56 L121 112 L79 112 Z" stroke-linejoin="round"'],
  ['Triceps', 'ellipse', 'cx="50" cy="86" rx="8" ry="20"'], ['Triceps', 'ellipse', 'cx="150" cy="86" rx="8" ry="20"'],
  ['Avant-bras', 'ellipse', 'cx="42" cy="130" rx="7" ry="18"'], ['Avant-bras', 'ellipse', 'cx="158" cy="130" rx="7" ry="18"'],
  ['Fessiers', 'ellipse', 'cx="88" cy="142" rx="15" ry="13"'], ['Fessiers', 'ellipse', 'cx="112" cy="142" rx="15" ry="13"'],
  ['Ischio-jambiers', 'ellipse', 'cx="82" cy="188" rx="14" ry="24"'], ['Ischio-jambiers', 'ellipse', 'cx="118" cy="188" rx="14" ry="24"'],
  ['Mollets', 'ellipse', 'cx="80" cy="228" rx="8" ry="16"'], ['Mollets', 'ellipse', 'cx="120" cy="228" rx="8" ry="16"']
];
var BODY_BASE = '<circle class="base" cx="100" cy="24" r="16"/><rect class="base" x="92" y="38" width="16" height="12"/><path class="base" d="M66 52 Q100 44 134 52 L128 134 Q100 142 72 134 Z"/><ellipse class="base" cx="50" cy="86" rx="10" ry="26"/><ellipse class="base" cx="150" cy="86" rx="10" ry="26"/><ellipse class="base" cx="42" cy="130" rx="8" ry="22"/><ellipse class="base" cx="158" cy="130" rx="8" ry="22"/><ellipse class="base" cx="82" cy="176" rx="17" ry="40"/><ellipse class="base" cx="118" cy="176" rx="17" ry="40"/><ellipse class="base" cx="80" cy="228" rx="10" ry="20"/><ellipse class="base" cx="120" cy="228" rx="10" ry="20"/>';

var Corps = {
  mode: function () { return App.state.bodyMode || 'fatigue'; },
  strengthRule: function (nom) {
    var n = String(nom || '').toLowerCase();
    for (var i = 0; i < STRENGTH_STD.length; i++) if (n.indexOf(STRENGTH_STD[i][0]) === 0) return STRENGTH_STD[i][1];
    return null;
  },
  /* niveau d'un record : {ratio, idx, next (kg à atteindre) } */
  level: function (rec) {
    var t = Corps.strengthRule(rec.nom), bw = weightNow(); if (!t || !bw || !rec.best1rm) return null;
    var f = db.profile.sexe === 'femme' ? 0.65 : 1, ratio = rec.best1rm / bw, idx = 0;
    t.forEach(function (x) { if (ratio >= x * f) idx++; });
    return { ratio: ratio, idx: idx, nextKg: idx < 3 ? t[idx] * f * bw : null, prevKg: idx > 0 ? t[idx - 1] * f * bw : 0 };
  },
  groupStats: function () {
    var t = today(), from = addDays(t, -6), st = {};
    GROUPES.forEach(function (g) { st[g] = { sets: 0, last: null, level: -1, ratio: 0 }; });
    db.sessions.forEach(function (s) {
      (s.exos || []).forEach(function (e) {
        var g = st[e.groupe]; if (!g) return;
        var n = (e.sets || []).filter(function (x) { return x.done !== false; }).reduce(function (a, x) { return a + Rules.poidsSerie(x); }, 0); if (!n && !(e.sets || []).some(function (x) { return x.done !== false; })) return;
        if (s.date >= from && s.date <= t) { g.sets += n; var cf = Rules.coefs(e.nom, e.groupe); Object.keys(cf).forEach(function (m) { if (st[m]) st[m].sets += n * cf[m]; }); }
        if (!g.last || s.date > g.last) g.last = s.date;
      });
    });
    GROUPES.forEach(function (g) { st[g].sets = Math.round(st[g].sets * 10) / 10; });
    exoRecords().forEach(function (r) { var g = st[r.groupe], lv = Corps.level(r); if (g && lv && lv.idx > g.level) { g.level = lv.idx; g.ratio = lv.ratio; } });
    return st;
  },
  fill: function (g, st) {
    var s = st[g]; if (!s) return 'fill:#3a3035';
    var m = Corps.mode();
    if (m === 'series') return s.sets ? 'fill:var(--accent);fill-opacity:' + Math.min(1, 0.3 + s.sets * 0.07).toFixed(2) : 'fill:#3a3035';
    if (m === 'force') return s.level >= 0 ? 'fill:' + LEVEL_COLORS[s.level] : 'fill:#3a3035';
    if (!s.last) return 'fill:#3a3035';
    var d = diffDays(s.last, today()); return 'fill:' + (d <= 0 ? '#ef4444' : d === 1 ? '#f97316' : d === 2 ? '#eab308' : '#22c55e');
  },
  svg: function (list, title, st) {
    return '<div><svg viewBox="0 0 200 252" role="img" aria-label="' + title + '">' + BODY_BASE + list.map(function (m) { return '<' + m[1] + ' class="m" ' + m[2] + ' style="' + Corps.fill(m[0], st) + '"><title>' + m[0] + '</title></' + m[1] + '>'; }).join('') + '</svg><div class="muted" style="text-align:center;font-size:12px;margin-top:-4px">' + title + '</div></div>';
  },
  legend: function () {
    var m = Corps.mode(), it;
    if (m === 'series') it = [['Aucune série', '#3a3035'], ['Peu', 'rgba(239,45,60,.4)'], ['Beaucoup', 'var(--accent)']];
    else if (m === 'force') it = [['Débutant', LEVEL_COLORS[0]], ['Intermédiaire', LEVEL_COLORS[1]], ['Avancé', LEVEL_COLORS[2]], ['Élite', LEVEL_COLORS[3]]];
    else it = [['Aujourd’hui', '#ef4444'], ['Hier', '#f97316'], ['Il y a 2 j', '#eab308'], ['Récupéré (3 j et +)', '#22c55e'], ['Jamais travaillé', '#3a3035']];
    return '<div class="chips" style="justify-content:center;margin-top:10px">' + it.map(function (x) { return '<span class="badge"><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:' + x[1] + ';margin-right:5px"></i>' + x[0] + '</span>'; }).join('') + '</div>';
  },
  bodyHtml: function () {
    var st = Corps.groupStats(), m = Corps.mode();
    var seg = '<div class="seg">' + [['fatigue', 'Fatigue'], ['series', 'Séries 7 j'], ['force', 'Force']].map(function (x) { return '<button type="button" class="' + (m === x[0] ? 'on' : '') + '" data-act="body.mode" data-m="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    var info = m === 'fatigue' ? 'La couleur indique depuis combien de temps chaque muscle a été travaillé pour la dernière fois. C’est un repère simple, sans mesure de ta récupération réelle.' : m === 'series' ? 'Nombre de séries validées sur les 7 derniers jours.' : 'Niveau de force estimé à partir de tes meilleurs exercices principaux, rapporté à ton poids de corps.';
    var rows = GROUPES.map(function (g) {
      var s = st[g], ago = s.last ? (diffDays(s.last, today()) <= 0 ? 'aujourd’hui' : 'il y a ' + diffDays(s.last, today()) + ' j') : '—';
      return '<tr><td><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:' + groupColor(g) + ';margin-right:6px"></i>' + g + '</td><td class="r">' + s.sets + '</td><td class="r">' + ago + '</td><td class="r">' + (s.level >= 0 ? '<span class="lvl" style="color:' + LEVEL_COLORS[s.level] + '">' + LEVEL_NAMES[s.level] + '</span>' : '—') + '</td></tr>';
    }).join('');
    return card('Silhouette musculaire', seg + '<div class="body-wrap">' + Corps.svg(BODY_FRONT, 'Face', st) + Corps.svg(BODY_BACK, 'Dos', st) + '</div>' + Corps.legend() + '<div class="note">' + info + '</div>') +
      card('Par groupe musculaire', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Muscle</th><th class="r">Séries 7 j</th><th class="r">Dernière séance</th><th class="r">Niveau</th></tr></thead><tbody>' + rows + '</tbody></table></div>');
  },
  forceHtml: function () {
    var bw = weightNow();
    if (!bw) return card('Niveaux de force', emptyState('Ajoute une pesée pour calculer tes niveaux : ils comparent ta force à ton poids de corps.', '<a class="btn primary" href="#/poids">Ajouter mon poids</a>'));
    var list = exoRecords().map(function (r) { return { r: r, lv: Corps.level(r) }; }).filter(function (x) { return x.lv; }).sort(function (a, b) { return b.lv.ratio - a.lv.ratio; });
    if (!list.length) return card('Niveaux de force', emptyState('Aucun exercice de base enregistré. Les niveaux existent pour : développé couché, développé incliné barre, développé militaire, squat, soulevé de terre (et roumain), rowing barre, hip thrust, presse à cuisses, curl barre EZ. Fais une séance avec l’un d’eux.', '<a class="btn primary" href="#/training/seance">Démarrer une séance</a>'));
    var rows = list.map(function (x) {
      var lv = x.lv, pct = lv.nextKg ? Math.max(0, Math.min(100, (x.r.best1rm - lv.prevKg) / (lv.nextKg - lv.prevKg) * 100)) : 100;
      return '<div class="list-i" style="flex-wrap:wrap"><div class="grow"><b>' + esc(x.r.nom) + '</b><small>1RM estimé ' + fmtW(x.r.best1rm, 1) + ' · ' + fmtN(lv.ratio, 2) + ' × poids de corps</small></div><span class="lvl" style="color:' + LEVEL_COLORS[lv.idx] + '">' + LEVEL_NAMES[lv.idx] + '</span><div style="flex-basis:100%">' + progressBar(pct) + '<small>' + (lv.nextKg ? 'Prochain niveau (' + LEVEL_NAMES[lv.idx + 1] + ') : ' + fmtW(lv.nextKg, 0) + ' en 1RM estimé' : 'Niveau maximum atteint') + '</small></div></div>';
    }).join('');
    return card('Niveaux de force', rows + '<div class="note">Estimation : 1RM calculé avec la formule d’Epley à partir de tes meilleures séries, comparé à des barèmes courants en musculation (poids de corps actuel ' + fmtW(bw, 1) + '). Les barèmes sont indicatifs, ajustés pour les femmes avec un coefficient de 0,65.</div>');
  },
  nextDay: function () {
    var progs = db.programs.filter(function (p) { return p.statut === 'actif' && p.days.some(function (d) { return d.exos.length; }); });
    if (!progs.length) return null;
    var p = progs[0], days = p.days.filter(function (d) { return d.exos.length; }), last = null;
    db.sessions.forEach(function (s) { if (s.programId === p.id && (!last || s.date >= last.date)) last = s; });
    var idx = 0; if (last) { var i = days.map(function (d) { return d.id; }).indexOf(last.dayId); idx = i < 0 ? 0 : (i + 1) % days.length; }
    return { p: p, d: days[idx], doneToday: !!(last && last.date === today()) };
  },
  weekStrip: function () {
    var w = weekRange(today()), t = today(), names = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    return '<div class="week-strip">' + names.map(function (n, i) {
      var d = addDays(w.from, i), s = db.sessions.filter(function (x) { return x.date === d; });
      return '<div class="' + (s.length ? 'ok ' : '') + (d === t ? 'today' : '') + '">' + n + '<b>' + parseYmd(d).getDate() + '</b>' + (s.length ? '✓' : (db.restDays.indexOf(d) >= 0 ? 'repos' : '·')) + '</div>';
    }).join('') + '</div>';
  },
  nextCard: function () {
    if (db.currentSession) return card('Séance en cours', '<p>' + esc(db.currentSession.nom) + '</p>' + btn('Reprendre la séance', 'q.seance', { cls: 'primary', icon: 'play' }));
    var n = Corps.nextDay();
    if (!n) return card('Prochaine séance', emptyState('Aucun programme actif avec des exercices. Crée-le en 1 minute dans Paramètres puis « Refaire la présentation », ou à la main.', '<a class="btn primary" href="#/training">Mes programmes</a>'));
    return card('Prochaine séance', '<div class="row sb"><div><b>' + esc(n.d.nom) + '</b><br><small>' + esc(n.p.nom) + ' · ' + n.d.exos.length + ' exercices' + (n.doneToday ? ' · une séance déjà faite aujourd’hui' : '') + '</small></div>' + btn('Démarrer', 'tr.start', { cls: 'primary', icon: 'play', data: { p: n.p.id, d: n.d.id } }) + '</div>' + n.d.exos.map(function (x) { var ex = Training.exo(x.exoId); return '<div class="list-i"><span class="grow">' + esc(ex ? ex.nom : x.nom) + '</span><small>' + x.series + ' × ' + x.reps + '</small></div>'; }).join(''));
  },
  apercuHtml: function () {
    var w = weekRange(today()), ss = sessionsIn(w.from, w.to), sets = 0, vol = 0, dur = 0;
    ss.forEach(function (s) { sets += sessionSets(s); vol += sessionVolume(s); dur += s.duree || 0; });
    var tiles = '<div class="grid g-tiles">' + tile('Séances', ss.length + (db.profile.seancesSemaine ? ' <small>/ ' + db.profile.seancesSemaine + '</small>' : ''), 'Cette semaine') + tile('Séries', sets, 'Cette semaine') + tile('Volume', fmtN(kgToDisp(vol), 0) + ' <small>' + wUnit() + '</small>', 'Cette semaine') + tile('Temps', dur + ' <small>min</small>', 'Cette semaine') + '</div>';
    var rec = db.sessions.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 5);
    var recent = card('Dernières séances', rec.length ? rec.map(function (s) { return '<div class="list-i"><div class="grow"><b>' + esc(s.nom) + '</b><small>' + fmtDate(s.date, 'short') + ' · ' + (s.duree || '—') + ' min · ' + sessionSets(s) + ' séries</small></div><b>' + fmtN(kgToDisp(sessionVolume(s)), 0) + ' ' + wUnit() + '</b></div>'; }).join('') : '<p class="muted">Aucune séance enregistrée.</p>', { right: '<a class="btn sm" href="#/training/historique">Historique</a>' });
    return Corps.weekStrip() + Corps.nextCard() + tiles + recent;
  },
  effortHtml: function () {
    var t = today(), items = [], setItems = [], i;
    for (i = 7; i >= 0; i--) {
      var f = addDays(weekRange(t).from, -7 * i), ss = sessionsIn(f, addDays(f, 6)), v = 0, n = 0;
      ss.forEach(function (s) { v += sessionVolume(s); n += sessionSets(s); });
      items.push({ x: f, label: fmtDate(f, 'short'), title: 'Semaine du ' + fmtDate(f), y: Math.round(kgToDisp(v)) });
      setItems.push({ x: f, label: fmtDate(f, 'short'), title: 'Semaine du ' + fmtDate(f), y: n });
    }
    var rirs = []; db.sessions.forEach(function (s) { if (s.date >= addDays(t, -29)) (s.exos || []).forEach(function (e) { (e.sets || []).forEach(function (x) { if (x.done !== false && isNum(x.rir)) rirs.push(x.rir); }); }); });
    var st = Corps.groupStats();
    var rows = GROUPES.map(function (g) {
      var n = st[g].sets, rg = Rules.range(db.profile.niveau, g), txt = n === 0 ? 'Aucune série' : n < rg[0] ? 'Sous le repère (' + rg[0] + ' à ' + rg[1] + ')' : n <= rg[1] + RULES.margeHaut ? 'Dans le repère (' + rg[0] + ' à ' + rg[1] + ')' : 'Au-dessus du repère (' + rg[0] + ' à ' + rg[1] + ')';
      return '<div class="list-i"><span class="grow">' + g + '</span><small>' + txt + '</small><b>' + String(n).replace('.', ',') + '</b></div>';
    }).join('');
    return '<div class="grid g-2">' + card('Volume par semaine', Charts.bar({ h: 200, name: 'Volume', color: 'var(--accent)', items: items, valFmt: function (v) { return fmtN(v, 0) + ' ' + wUnit(); }, empty: 'Aucune séance enregistrée.' })) + card('Séries par semaine', Charts.bar({ h: 200, name: 'Séries', color: 'var(--blue)', items: setItems, valFmt: function (v) { return fmtN(v, 0) + ' séries'; }, empty: 'Aucune séance enregistrée.' })) + '</div><div style="height:14px"></div>' +
      card('Effort ressenti (RIR)', rirs.length ? '<div class="grid g-tiles">' + tile('RIR moyen', fmtN(avg(rirs), 1), 'Sur ' + rirs.length + ' série(s), 30 derniers jours') + tile('Séries proches de l’échec', rirs.filter(function (x) { return x <= 1; }).length, 'RIR 0 ou 1') + '</div><div class="note">RIR = répétitions qu’il te restait en réserve. Pour progresser, la plupart des séries se travaillent entre 1 et 3 RIR.</div>' : '<p class="muted">Aucun RIR saisi. Pendant une séance, renseigne la colonne RIR pour suivre ton effort.</p>') +
      card('Séries par muscle · 7 jours', rows + '<div class="note">Séries effectives : séries directes + séries indirectes pondérées (par exemple 0,5 série de triceps par série de développé). Les repères dépendent de ton niveau et du muscle ; ce sont des indications générales, pas des quotas, à ajuster selon ta récupération. Une série dégressive compte pour 1 en tout.</div>');
  },
  progression: function (e, last) {
    if (!last || !last.sets || !last.sets.length || !e.sets || !e.sets.length) return '';
    var ws0 = e.sets.filter(function (x) { return !x.w; })[0]; if (!ws0 || !ws0.reps) return '';
    var range = Rules.repRange(ws0.reps, e.repsMax), ce = typeof Catalogue !== 'undefined' ? Catalogue.find(e.nom) : null;
    var eq = ce ? ce.eq : 'H', bas = !!ce && /Quadriceps|Ischio|Fessiers|Mollets/.test(ce.groupe);
    var hist = exoHistory(exoKey(e)).slice(-3);
    var r = Rules.nextLoad({ history: hist, range: range, eq: eq, bas: bas, unit: wUnit() });
    return r ? r.texte : '';
  }
};
App.views.corps = {
  title: 'Corps et force',
  render: function (r) {
    var sub = r.sub || 'apercu';
    return pageHead('Corps et force') + tabsHtml([['apercu', 'Aperçu', '#/corps'], ['corps', 'Corps', '#/corps/corps'], ['force', 'Force', '#/corps/force'], ['effort', 'Effort', '#/corps/effort']], sub) +
      (sub === 'corps' ? Corps.bodyHtml() : sub === 'force' ? Corps.forceHtml() : sub === 'effort' ? Corps.effortHtml() : Corps.apercuHtml());
  }
};
App.act['body.mode'] = function (el) { App.state.bodyMode = el.dataset.m; render(); };

/* ---- schémas muscles ciblés par exercice ---- */
var EXO_MUS = [
  [/pompes pike|développé militaire|développé épaules|arnold/i, ['Épaules'], ['Triceps']],
  [/élévations latérales/i, ['Épaules'], []],
  [/oiseau|face pull/i, ['Épaules'], ['Dos']],
  [/shrugs/i, ['Dos'], ['Épaules']],
  [/pompes diamant|barre au front|extension poulie|extension nuque|prise serrée/i, ['Triceps'], ['Pectoraux']],
  [/dips/i, ['Triceps'], ['Pectoraux', 'Épaules']],
  [/pompes/i, ['Pectoraux'], ['Triceps', 'Épaules', 'Abdominaux']],
  [/développé|écartés|pec deck/i, ['Pectoraux'], ['Épaules', 'Triceps']],
  [/soulevé de terre roumain|good morning/i, ['Ischio-jambiers', 'Fessiers'], ['Dos']],
  [/soulevé de terre/i, ['Dos', 'Fessiers', 'Ischio-jambiers'], ['Avant-bras']],
  [/leg curl/i, ['Ischio-jambiers'], ['Mollets']],
  [/traction|tirage|rowing|pull-over|superman/i, ['Dos'], ['Biceps', 'Avant-bras']],
  [/curl poignets|curl inversé|fermier/i, ['Avant-bras'], []],
  [/curl/i, ['Biceps'], ['Avant-bras']],
  [/hip thrust|pont fessier|kickback|abduction/i, ['Fessiers'], ['Ischio-jambiers']],
  [/fentes|squat|presse à cuisses|hack/i, ['Quadriceps'], ['Fessiers', 'Ischio-jambiers']],
  [/leg extension/i, ['Quadriceps'], []],
  [/mollets/i, ['Mollets'], []],
  [/crunch|relevé de jambes|gainage|roue|russian/i, ['Abdominaux'], []]
];
var BACK_GROUPS = ['Dos', 'Triceps', 'Ischio-jambiers', 'Fessiers'];
Corps.exoMuscles = function (nom, groupe) {
  for (var i = 0; i < EXO_MUS.length; i++) if (EXO_MUS[i][0].test(nom || '')) return { p: EXO_MUS[i][1], s: EXO_MUS[i][2] };
  return { p: groupe ? [groupe] : [], s: [] };
};
Corps.exoSvg = function (nom, groupe) {
  var m = Corps.exoMuscles(nom, groupe), back = m.p.some(function (g) { return BACK_GROUPS.indexOf(g) >= 0; }) || (m.p[0] === 'Épaules' && m.s.indexOf('Dos') >= 0);
  var list = back ? BODY_BACK : BODY_FRONT;
  return '<svg viewBox="30 4 140 244" role="img" aria-label="Muscles ciblés : ' + esc(m.p.join(', ')) + '">' + BODY_BASE + list.map(function (x) {
    var st = m.p.indexOf(x[0]) >= 0 ? 'fill:var(--accent)' : m.s.indexOf(x[0]) >= 0 ? 'fill:var(--accent);fill-opacity:.4' : 'fill:#4a3e44';
    return '<' + x[1] + ' class="m" ' + x[2] + ' style="' + st + '"/>';
  }).join('') + '</svg>';
};
Training.thumb = function (ex, g) {
  var nom = ex ? ex.nom : '', gr = g || (ex && ex.groupe);
  if (ex && ex.img) return '<img class="exo-img" src="' + ex.img + '" alt="">';
  var a = typeof ExoImg !== 'undefined' ? ExoImg.html(nom, 'sm') : '';
  if (a) return '<span class="exo-hit" data-act="exo.view" data-n="' + esc(nom) + '" data-g="' + esc(gr || '') + '" role="button" aria-label="Voir l’exercice">' + a + '</span>';
  return '<div class="exo-fig">' + Corps.exoSvg(nom, gr) + '</div>';
};
App.act['exo.view'] = function (el) {
  var nom = el.dataset.n, gr = el.dataset.g, m = Corps.exoMuscles(nom, gr), t = Sante.tip(nom), st = Sante.tags(nom), mine = Sante.mine(), hit = st.filter(function (x) { return mine.indexOf(x) >= 0; });
  openModal('<div class="dlg-b exo-view">' + ExoImg.html(nom, 'lg') +
    (hit.length ? '<div class="exo-warn"><b>Attention</b> : cet exercice sollicite ' + hit.map(Sante.label).join(', ') + ', une zone que tu m’as signalée. Évite-le ou remplace-le dans ton programme.</div>' : '') +
    (t ? '<div class="exo-how"><b>Comment faire</b><p>' + esc(t.how) + '</p>' + (t.err ? '<b>Erreur à éviter</b><p>' + esc(t.err) + '</p>' : '') + '</div>' : '') +
    '<div class="exo-view-m"><div class="exo-fig lg">' + Corps.exoSvg(nom, gr) + '</div><div><b>Muscles ciblés</b><p>' + esc(m.p.join(', ')) + '</p>' + (m.s.length ? '<small class="muted">Secondaires : ' + esc(m.s.join(', ')) + '</small>' : '') + '</div></div>' +
    (st.length ? '<small class="muted">À ménager en cas de douleur : ' + st.map(Sante.label).join(', ') + '.</small>' : '') +
    '<small class="muted">Illustrations générées par IA (CC0). En cas de douleur, arrête et demande l’avis d’un coach ou d’un professionnel de santé.</small></div>', { title: nom, noFocus: true });
};
