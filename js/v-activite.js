'use strict';
/* ============ Activité quotidienne (pas) ============ */
/* Les données sont saisies à la main. Le champ "source" prépare une future connexion
   (Apple Santé, Google Fit, Health Connect) sans en simuler aucune aujourd'hui. */
App.integrations = []; // aucune intégration connectée

var Activite = {
  save: function (v) {
    if (!validDate(v.date)) return 'Date invalide';
    if (v.date > today()) return 'La date ne peut pas être dans le futur';
    if (!isNum(v.pas) || v.pas < 0 || v.pas > 150000) return 'Nombre de pas invalide (entre 0 et 150 000)';
    if (v.km != null && (v.km < 0 || v.km > 300)) return 'Distance invalide';
    if (v.kcal != null && (v.kcal < 0 || v.kcal > 10000)) return 'Calories actives invalides';
    if (v.min != null && (v.min < 0 || v.min > 1440)) return 'Temps d’activité invalide (0 à 1440 minutes)';
    var pas = Math.round(v.pas), rec = { date: v.date, pas: pas, km: v.km != null ? round(v.km, 2) : round(estDistance(pas), 2), estKm: v.km == null, kcal: v.kcal != null ? Math.round(v.kcal) : Math.round(estKcalActive(pas)), estKcal: v.kcal == null, min: v.min != null ? Math.round(v.min) : null, source: 'manuel' };
    var ex = activityOn(v.date); if (ex) Object.assign(ex, rec); else db.activity.push(Object.assign({ id: uid() }, rec));
    save(); render(); toast('Activité enregistrée', 'ok'); return true;
  },
  addModal: function (date) { Activite.formModal(null, date); },
  formModal: function (id, date) {
    var a = id ? db.activity.filter(function (x) { return x.id === id; })[0] : null, d = a ? a.date : (date || today()), ex = activityOn(d);
    modalForm({
      title: a ? 'Modifier l’activité' : 'Enregistrer mes pas', fields: [{ name: 'date', label: 'Date', type: 'date', required: true, value: d }, { name: 'pas', label: 'Nombre de pas', type: 'number', int: true, min: 0, max: 150000, required: true, value: a ? a.pas : (ex ? ex.pas : '') }, { name: 'km', label: 'Distance (facultatif)', type: 'number', suffix: 'km', min: 0, value: a && !a.estKm ? a.km : '', w: 'half', hint: 'Estimée à partir des pas si vide' }, { name: 'kcal', label: 'Calories actives (facultatif)', type: 'number', suffix: 'kcal', min: 0, value: a && !a.estKcal ? a.kcal : '', w: 'half', hint: 'Estimées si vide' }, { name: 'min', label: 'Temps d’activité (facultatif)', type: 'number', int: true, suffix: 'min', min: 0, value: a && a.min != null ? a.min : '' }],
      onSubmit: function (v) { var r = Activite.save(v); if (typeof r === 'string') return r; }
    });
  },
  weekItems: function (n) {
    var out = [], cur = weekRange(today()).from;
    for (var i = n - 1; i >= 0; i--) { var f = addDays(cur, -7 * i), t = addDays(f, 6), a = db.activity.filter(function (x) { return x.date >= f && x.date <= t; }); if (a.length) out.push({ x: f, label: fmtDate(f, 'short'), title: 'Semaine du ' + fmtDate(f), y: Math.round(avg(a.map(function (x) { return x.pas; }))) }); }
    return out;
  },
  monthItems: function (n) {
    var out = [], cur = today();
    for (var i = n - 1; i >= 0; i--) { var r = monthRange(addMonths(cur, -i)), a = db.activity.filter(function (x) { return x.date >= r.from && x.date <= r.to; }); if (a.length) out.push({ x: r.from, label: parseYmd(r.from).toLocaleDateString('fr-FR', { month: 'short' }), title: fmtDate(r.from, 'month'), y: Math.round(avg(a.map(function (x) { return x.pas; }))) }); }
    return out;
  }
};
App.views.activite = {
  title: 'Activité',
  render: function () {
    var p = db.profile, t = today(), goal = p.pas, a = activityOn(t), pf = function (v) { return fmtN(v, 0) + ' pas'; };
    var last7 = db.activity.filter(function (x) { return x.date > addDays(t, -7) && x.date <= t; }), m = monthRange(t);
    var daysOk = goal ? db.activity.filter(function (x) { return x.pas >= goal; }).length : 0, monthOk = goal ? db.activity.filter(function (x) { return x.date >= m.from && x.date <= m.to && x.pas >= goal; }).length : 0;
    var form = '<form class="inline-form" data-submit="act.add"><div class="fld"><label>Date</label><input type="date" name="date" value="' + t + '" max="' + t + '" required></div><div class="fld"><label>Pas</label><input name="pas" inputmode="numeric" placeholder="8000" required autocomplete="off"></div><div class="fld"><label>Distance (km)</label><input name="km" inputmode="decimal" placeholder="auto" autocomplete="off"></div><div class="fld"><label>Calories actives</label><input name="kcal" inputmode="numeric" placeholder="auto" autocomplete="off"></div><div class="fld"><label>Minutes d’activité</label><input name="min" inputmode="numeric" placeholder="facultatif" autocomplete="off"></div><div class="fld"><button class="btn primary block">' + icon('check', 16) + ' Enregistrer</button></div></form>';
    var tiles = '<div class="grid g-tiles">' +
      tile('Pas aujourd’hui', fmtN(a ? a.pas : 0, 0), goal ? 'Objectif ' + fmtN(goal, 0) : 'Objectif non défini', { extra: goal ? progressBar(a ? a.pas / goal * 100 : 0) : '' }) +
      tile('Moyenne 7 jours', last7.length ? fmtN(avg(last7.map(function (x) { return x.pas; })), 0) : '—', last7.length + ' jour(s) renseigné(s)') +
      tile('Objectif atteint', goal ? daysOk + ' <small>jour(s)</small>' : '—', goal ? monthOk + ' ce mois-ci' : 'Définis un objectif') +
      tile('Série en cours', goal ? stepStreak() + ' <small>jour(s)</small>' : '—', 'Jours consécutifs à l’objectif') + '</div>';
    var chips = [6000, 8000, 10000, 12000].map(function (n) { return '<button type="button" class="chip ' + (goal === n ? 'on' : '') + '" data-act="act.goal" data-v="' + n + '">' + fmtN(n, 0) + '</button>'; }).join('') + '<button type="button" class="chip" data-act="act.goalc">Autre…</button>';
    var days = []; for (var i = 29; i >= 0; i--) { var d = addDays(t, -i), x = activityOn(d); if (x) days.push({ x: d, y: x.pas }); }
    var tg = goal ? { y: goal, label: 'Objectif' } : null;
    var wk = Activite.weekItems(12), mo = Activite.monthItems(12);
    var hist = db.activity.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Date</th><th class="r">Pas</th><th class="r">Distance</th><th class="r">Cal. actives</th><th class="r">Minutes</th><th></th></tr></thead><tbody>' + db.activity.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, App.state.actAll ? 9999 : 31).map(function (x) {
      return '<tr><td>' + fmtDate(x.date) + '</td><td class="r"><b>' + fmtN(x.pas, 0) + '</b>' + (goal && x.pas >= goal ? ' <span class="pos">' + icon('check', 13) + '</span>' : '') + '</td><td class="r">' + (x.estKm ? '≈ ' : '') + fmtN(x.km, 1) + ' km</td><td class="r">' + (x.estKcal ? '≈ ' : '') + fmtN(x.kcal, 0) + '</td><td class="r">' + (x.min != null ? x.min : '—') + '</td><td class="acts">' + ibtn('edit', 'act.edit', x.id, { title: 'Modifier' }) + ' ' + ibtn('trash', 'act.del', x.id, { title: 'Supprimer', cls: 'danger' }) + '</td></tr>';
    }).join('') + '</tbody></table></div>' + (db.activity.length > 31 ? '<div class="mt">' + btn(App.state.actAll ? 'Voir moins' : 'Voir tout l’historique', 'act.all', { cls: 'sm' }) + '</div>' : '') + '<small>≈ : valeur estimée (distance d’après ta taille, calories d’après ton poids et les pas).</small>' : emptyState('Aucune donnée d’activité. Saisis tes pas du jour ci-dessus.');
    return pageHead('Activité quotidienne', (typeof HC !== 'undefined' && HC.native() ? btn('Synchroniser mes pas', 'act.sync', { cls: 'sm primary' }) + ' ' : '') + btn('Importer depuis Santé', 'act.import', { cls: 'sm' }), 'Saisie manuelle des pas et de l’activité') +
      '<div class="note" style="margin-top:0">' + (typeof HC !== 'undefined' && HC.native() ? 'Les pas viennent de Health Connect : touche « Synchroniser mes pas ». Tu peux aussi les saisir à la main.' : 'Saisie manuelle, ou import depuis Santé. La synchronisation automatique existe seulement dans l’application Android.') + '</div>' +
      '<div class="grid g-2">' + Plus.activityCards() + '</div><div style="height:14px"></div>' +
      card('Enregistrer une journée', form) + tiles + card('Objectif quotidien de pas', '<div class="chips">' + chips + '</div>') +
      '<div class="grid g-2">' + card('Journalier · 30 derniers jours', Charts.bar({ h: 210, name: 'Pas', items: days, color: 'var(--blue)', okColor: 'var(--accent)', target: tg, valFmt: pf, empty: 'Saisis tes pas pour voir le graphique.' })) + card('Hebdomadaire · moyenne par jour', Charts.bar({ h: 210, name: 'Moyenne', items: wk, color: 'var(--blue)', okColor: 'var(--accent)', target: tg, valFmt: pf, empty: 'Pas encore de données.' })) + '</div><div style="height:14px"></div>' +
      card('Mensuel · moyenne par jour', Charts.bar({ h: 210, name: 'Moyenne', items: mo, color: 'var(--blue)', okColor: 'var(--accent)', target: tg, valFmt: pf, empty: 'Pas encore de données.' })) + card('Historique', hist);
  }
};
App.sub['act.add'] = function (f, v) {
  var o = function (s) { var n = num(s); return isNum(n) ? n : null; };
  var pas = num(v.pas); if (!isNum(pas)) { toast('Saisis un nombre de pas valide', 'err'); return; }
  var r = Activite.save({ date: v.date, pas: pas, km: o(v.km), kcal: o(v.kcal), min: o(v.min) }); if (typeof r === 'string') toast(r, 'err');
};
App.act['act.edit'] = function (el) { Activite.formModal(el.dataset.id); };
App.act['act.del'] = function (el) { confirmBox('Supprimer cette journée d’activité ?').then(function (ok) { if (!ok) return; db.activity = db.activity.filter(function (x) { return x.id !== el.dataset.id; }); save(); render(); }); };
App.act['act.goal'] = function (el) { db.profile.pas = Number(el.dataset.v); save(); render(); toast('Objectif : ' + fmtN(db.profile.pas, 0) + ' pas par jour', 'ok'); };
App.act['act.goalc'] = function () { modalForm({ title: 'Objectif quotidien de pas', fields: [{ name: 'pas', label: 'Pas par jour', type: 'number', int: true, min: 500, max: 60000, required: true, value: db.profile.pas }], onSubmit: function (v) { db.profile.pas = Math.round(v.pas); save(); render(); } }); };
App.act['act.all'] = function () { App.state.actAll = !App.state.actAll; render(); };
