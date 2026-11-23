'use strict';
/* ============ Poids ============ */
var Poids = {
  chartHtml: function (range, h) {
    var daily = dailyWeights(), ma = movingAvg(daily, 7), from = range ? addDays(today(), -range) : '0000-00-00', u = wUnit();
    var pts = daily.filter(function (d) { return d.date >= from; }).map(function (d) { return { x: d.date, y: round(kgToDisp(d.kg), 2) }; });
    var mp = ma.filter(function (d) { return d.date >= from; }).map(function (d) { return { x: d.date, y: round(kgToDisp(d.kg), 2) }; });
    var g = db.profile.poidsObjectif;
    return Charts.legend([['Pesée du jour', 'var(--muted)'], ['Moyenne glissante 7 jours', 'var(--accent)']].concat(isNum(g) ? [['Objectif', '#f59e0b']] : [])) +
      Charts.line({ h: h || 240, series: [{ name: 'Pesée', color: 'var(--muted)', points: pts, width: 1.5, dots: true, r: 2.5 }, { name: 'Moyenne 7 j', color: 'var(--accent)', points: mp, width: 3, dots: false }], target: isNum(g) ? { y: round(kgToDisp(g), 2), label: 'Objectif' } : null, valFmt: function (v) { return fmtN(v, 1) + ' ' + u; }, empty: 'Enregistre ta première pesée pour voir la courbe.' });
  },
  addModal: function (date) { Poids.formModal(null, date); },
  formModal: function (id, date) {
    var w = id ? db.weights.filter(function (x) { return x.id === id; })[0] : null;
    modalForm({
      title: w ? 'Modifier la pesée' : 'Enregistrer une pesée',
      fields: [{ name: 'date', label: 'Date', type: 'date', value: w ? w.date : (date || today()), required: true, w: 'half' }, { name: 'time', label: 'Heure (facultatif)', type: 'time', value: w ? w.time : '', w: 'half' }, { name: 'kg', label: 'Poids', type: 'number', suffix: wUnit(), value: w ? dispW(w.kg, 2) : '', required: true }, { name: 'note', label: 'Commentaire (facultatif)', type: 'textarea', rows: 2, value: w ? w.note : '' }],
      onSubmit: function (v) { var r = Poids.save(id, { date: v.date, time: v.time, kg: v.kg, note: v.note }); if (typeof r === 'string') return r; }
    });
  },
  save: function (id, v) {
    var kg = dispToKg(v.kg);
    if (!isNum(kg) || kg < 20 || kg > 400) return 'Poids hors limites (entre ' + fmtN(kgToDisp(20), 0) + ' et ' + fmtN(kgToDisp(400), 0) + ' ' + wUnit() + ')';
    if (!validDate(v.date)) return 'Date invalide';
    if (v.date > today()) return 'La date ne peut pas être dans le futur';
    kg = round(kg, 3);
    if (id) { var w = db.weights.filter(function (x) { return x.id === id; })[0]; if (!w) return 'Pesée introuvable'; w.date = v.date; w.time = v.time || ''; w.kg = kg; w.note = v.note || ''; }
    else db.weights.push({ id: uid(), date: v.date, time: v.time || '', kg: kg, note: v.note || '' });
    save(); render(); toast('Pesée enregistrée', 'ok'); return true;
  },
  averages: function (kind, n) {
    var out = [], cur = today();
    for (var i = 0; i < n; i++) {
      var r = kind === 'week' ? weekRange(addDays(cur, -7 * i)) : monthRange(addMonths(cur, -i));
      out.push({ from: r.from, to: r.to, avg: weightAvgRange(r.from, r.to), n: db.weights.filter(function (w) { return w.date >= r.from && w.date <= r.to; }).length });
    }
    return out;
  },
  compareTable: function (kind, n) {
    var a = Poids.averages(kind, n), u = wUnit();
    return '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + (kind === 'week' ? 'Semaine' : 'Mois') + '</th><th class="r">Moyenne</th><th class="r">Pesées</th><th class="r">Écart vs précédent(e)</th></tr></thead><tbody>' + a.map(function (r, i) {
      var prev = a[i + 1], d = (r.avg != null && prev && prev.avg != null) ? r.avg - prev.avg : null;
      return '<tr><td>' + (kind === 'week' ? 'Sem. du ' + fmtDate(r.from, 'short') : esc(fmtDate(r.from, 'month'))) + '</td><td class="r">' + (r.avg != null ? fmtN(kgToDisp(r.avg), 2) + ' ' + u : '—') + '</td><td class="r">' + r.n + '</td><td class="r ' + (d == null ? '' : d < 0 ? 'pos' : d > 0 ? 'neg' : '') + '">' + (d != null ? signed(kgToDisp(d), 2, u) : '—') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  }
};
App.views.poids = {
  title: 'Poids',
  render: function () {
    var t = today(), daily = dailyWeights(), ma = movingAvg(daily, 7), maBy = {}; ma.forEach(function (m) { maBy[m.date] = m.kg; });
    var now = weightNow(), start = weightStart(), goal = db.profile.poidsObjectif, u = wUnit();
    var range = App.state.poidsRange == null ? 90 : App.state.poidsRange;
    var last = daily.length ? daily[daily.length - 1].date : null;
    var a7 = weightAvgRange(addDays(t, -6), t), a30 = weightAvgRange(addDays(t, -29), t);
    var diff = (now != null && start != null) ? now - start : null, gd = (now != null && isNum(goal)) ? now - goal : null;
    var form = '<form class="inline-form" data-submit="poids.add"><div class="fld"><label>Date</label><input type="date" name="date" value="' + t + '" max="' + t + '" required></div><div class="fld"><label>Heure (facultatif)</label><input type="time" name="time"></div><div class="fld"><label>Poids (' + u + ')</label><input name="kg" inputmode="decimal" placeholder="' + (now != null ? fmtN(kgToDisp(now), 1) : '75,0') + '" required autocomplete="off"></div><div class="fld wide"><label>Commentaire (facultatif)</label><input name="note" autocomplete="off" placeholder="À jeun, après sport…"></div><div class="fld"><button class="btn primary block">' + icon('check', 16) + ' Enregistrer</button></div></form>';
    var tiles = '<div class="grid g-tiles">' +
      tile('Poids actuel', now != null ? fmtN(kgToDisp(now), 1) + ' <small>' + u + '</small>' : '—', last ? 'Pesée du ' + fmtDate(last, 'short') : 'Aucune pesée enregistrée') +
      tile('Moyenne 7 jours', a7 != null ? fmtN(kgToDisp(a7), 2) + ' <small>' + u + '</small>' : '—', 'Lisse les variations du jour') +
      tile('Moyenne 30 jours', a30 != null ? fmtN(kgToDisp(a30), 2) + ' <small>' + u + '</small>' : '—', 'Tendance de fond') +
      tile('Depuis le départ', diff != null ? signed(kgToDisp(diff), 1, u) : '—', start != null ? 'Départ : ' + fmtW(start) + (diff != null && start ? ' (' + signed(diff / start * 100, 1, '%') + ')' : '') : 'Définis ton poids de départ', { cls: diff == null ? '' : (isNum(goal) ? ((goal < start ? diff < 0 : diff > 0) ? 'pos' : (diff === 0 ? '' : 'neg')) : '') }) +
      tile('Écart à l’objectif', gd != null ? signed(kgToDisp(gd), 1, u) : '—', isNum(goal) ? 'Objectif : ' + fmtW(goal) : 'Objectif non défini') + '</div>';
    var chips = [[30, '30 j'], [90, '3 mois'], [180, '6 mois'], [365, '1 an'], [0, 'Tout']].map(function (c) { return '<button type="button" class="chip ' + (range === c[0] ? 'on' : '') + '" data-act="poids.range" data-d="' + c[0] + '">' + c[1] + '</button>'; }).join('');
    var rows = daily.slice().reverse(), shown = App.state.poidsAll ? db.weights.length : 40;
    var entries = db.weights.slice().sort(function (a, b) { return (a.date + (a.time || '')) < (b.date + (b.time || '')) ? 1 : -1; }).slice(0, shown);
    var hist = entries.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Date</th><th class="r">Poids</th><th class="r">Moy. 7 j</th><th>Commentaire</th><th></th></tr></thead><tbody>' + entries.map(function (w) {
      return '<tr><td>' + fmtDate(w.date) + (w.time ? ' <small>' + esc(w.time) + '</small>' : '') + '</td><td class="r"><b>' + fmtN(kgToDisp(w.kg), 2) + '</b> ' + u + '</td><td class="r">' + (maBy[w.date] != null ? fmtN(kgToDisp(maBy[w.date]), 2) : '—') + '</td><td>' + esc(w.note || '') + '</td><td class="acts">' + ibtn('edit', 'poids.edit', w.id, { title: 'Modifier' }) + ' ' + ibtn('trash', 'poids.del', w.id, { title: 'Supprimer', cls: 'danger' }) + '</td></tr>';
    }).join('') + '</tbody></table></div>' + (db.weights.length > 40 ? '<div class="mt">' + btn(App.state.poidsAll ? 'Voir moins' : 'Voir les ' + db.weights.length + ' pesées', 'poids.all', { cls: 'sm' }) + '</div>' : '') : emptyState('Aucune pesée pour l’instant. Utilise le formulaire ci-dessus pour enregistrer la première.');
    return pageHead('Suivi du poids', btn('Pesée à une autre date', 'poids.add2', { icon: 'plus' })) +
      card('Nouvelle pesée', form) + tiles +
      card('Évolution', Poids.chartHtml(range, 260), { right: '<div class="chips">' + chips + '</div>' }) +
      '<div class="note">La moyenne glissante sur 7 jours sert de référence : le poids varie de 1 à 2 kg d’un jour à l’autre (eau, sel, digestion). Les conclusions se tirent sur la tendance, pas sur une pesée isolée.</div>' +
      '<div class="grid g-2">' + card('Comparaison par semaine', Poids.compareTable('week', 8)) + card('Comparaison par mois', Poids.compareTable('month', 6)) + '</div>' +
      '<div style="height:14px"></div>' + card('Historique', hist);
  }
};
App.sub['poids.add'] = function (f, v) {
  var kg = num(v.kg); if (!isNum(kg)) { toast('Saisis un poids valide', 'err'); return; }
  var r = Poids.save(null, { date: v.date, time: v.time, kg: kg, note: v.note }); if (typeof r === 'string') toast(r, 'err');
};
App.act['poids.add2'] = function () { Poids.addModal(); };
App.act['poids.edit'] = function (el) { Poids.formModal(el.dataset.id); };
App.act['poids.del'] = function (el) { confirmBox('Supprimer cette pesée ?').then(function (ok) { if (!ok) return; db.weights = db.weights.filter(function (w) { return w.id !== el.dataset.id; }); save(); render(); toast('Pesée supprimée'); }); };
App.act['poids.range'] = function (el) { App.state.poidsRange = Number(el.dataset.d); render(); };
App.act['poids.all'] = function () { App.state.poidsAll = !App.state.poidsAll; render(); };
