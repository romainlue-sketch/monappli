'use strict';
/* ============ Bilans, historique, rapports, exports ============ */
var Bilans = {
  PRESETS: [['7', '7 derniers jours'], ['30', '30 derniers jours'], ['90', '3 derniers mois'], ['180', '6 derniers mois'], ['365', '1 an'], ['custom', 'Période personnalisée']],
  rep: function () { if (!App.state.rep) App.state.rep = { preset: '30', from: addDays(today(), -29), to: today(), cmp: 'prev', cFrom: addDays(today(), -59), cTo: addDays(today(), -30) }; return App.state.rep; },
  rangeA: function () {
    var r = Bilans.rep(), t = today();
    if (r.preset === 'custom') { if (validDate(r.from) && validDate(r.to) && r.from <= r.to) return { from: r.from, to: r.to }; return { from: addDays(t, -29), to: t }; }
    var n = Number(r.preset) || 30; return { from: addDays(t, -(n - 1)), to: t };
  },
  rangeB: function (a) {
    var r = Bilans.rep();
    if (r.cmp === 'none') return null;
    if (r.cmp === 'custom') { if (validDate(r.cFrom) && validDate(r.cTo) && r.cFrom <= r.cTo) return { from: r.cFrom, to: r.cTo }; return null; }
    var n = diffDays(a.from, a.to) + 1; return { from: addDays(a.from, -n), to: addDays(a.from, -1) };
  },
  statTiles: function (st, pv) {
    var u = wUnit(), p = db.profile;
    var dl = function (cur, prev, d, unit, inv) { if (!pv || cur == null || prev == null) return ''; var x = cur - prev, cls = Math.abs(x) < 1e-9 ? '' : ((x > 0) !== !!inv ? 'pos' : 'neg'); return '<span class="' + cls + '">' + signed(x, d, unit) + '</span> vs précédente · '; };
    return '<div class="grid g-tiles">' +
      tile('Poids moyen', st.poidsMoy != null ? fmtN(kgToDisp(st.poidsMoy), 2) + ' <small>' + u + '</small>' : '—', dl(st.poidsMoy != null ? kgToDisp(st.poidsMoy) : null, pv && pv.poidsMoy != null ? kgToDisp(pv.poidsMoy) : null, 2, u, true) + st.nbPesees + ' pesée(s)') +
      tile('Évolution du poids', st.evolution != null ? signed(kgToDisp(st.evolution), 2, u) : '—', st.poidsDebut != null ? fmtN(kgToDisp(st.poidsDebut), 1) + ' → ' + fmtN(kgToDisp(st.poidsFin), 1) : 'Au moins 2 pesées nécessaires') +
      tile('Séances', st.seances + (p.seancesSemaine ? ' <small>/ ' + Math.round(p.seancesSemaine * st.days / 7) + '</small>' : ''), dl(st.seances, pv ? pv.seances : null, 0, '') + 'Volume ' + fmtN(kgToDisp(st.volume), 0) + ' ' + u) +
      tile('Pas moyens', st.pasMoy != null ? fmtN(st.pasMoy, 0) : '—', dl(st.pasMoy, pv ? pv.pasMoy : null, 0, '') + st.pasJours + ' jour(s) renseigné(s)') +
      tile('Calories moyennes', st.kcalMoy != null ? fmtN(st.kcalMoy, 0) + ' <small>kcal</small>' : '—', (p.kcal ? 'Cible ' + fmtN(p.kcal, 0) + ' · ' : '') + st.joursNutri + ' jour(s) renseigné(s)') +
      tile('Protéines moyennes', st.protMoy != null ? fmtN(st.protMoy, 0) + ' <small>g</small>' : '—', p.prot ? 'Objectif ' + fmtN(p.prot, 0) + ' g' : 'Objectif non défini') +
      tile('Glucides / Lipides', st.glucMoy != null ? fmtN(st.glucMoy, 0) + ' / ' + fmtN(st.lipMoy, 0) + ' <small>g</small>' : '—', 'Moyennes par jour') +
      tile('Objectifs de pas atteints', p.pas ? st.joursObjPas + ' <small>jour(s)</small>' : '—', p.pas ? 'Objectif ' + fmtN(p.pas, 0) : 'Objectif non défini') + '</div>';
  },
  adviceHtml: function (st) {
    var a = periodAdvice(st);
    return '<div class="grid g-2">' + card('Objectifs atteints', a.ok.length ? a.ok.map(function (x) { return '<div class="list-i"><span class="check on">' + icon('check', 13) + '</span><span class="grow">' + esc(x) + '</span></div>'; }).join('') : '<p class="muted">Aucun objectif atteint sur cette période.</p>') + card('Points à améliorer', a.ko.length ? a.ko.map(function (x) { return '<div class="list-i"><span class="check" style="border-color:var(--orange)"></span><span class="grow">' + esc(x) + '</span></div>'; }).join('') : '<p class="muted">Rien à signaler : tous les repères sont respectés.</p>') + '</div>';
  },
  weekHtml: function () {
    var w = App.state.bilanWeek || weekRange(today()).from, to = addDays(w, 6), st = periodStats(w, to), pv = periodStats(addDays(w, -7), addDays(w, -1)), cur = weekRange(today()).from;
    return '<div class="row sb" style="margin-bottom:14px"><div class="row">' + ibtn('left', 'bil.wnav', null, { data: { d: -7 } }) + '<b>Semaine du ' + fmtDate(w, 'short') + ' au ' + fmtDate(to) + '</b>' + ibtn('right', 'bil.wnav', null, { data: { d: 7 } }) + '</div>' + (w !== cur ? btn('Cette semaine', 'bil.wnav', { cls: 'sm', data: { d: 0 } }) : '') + '</div>' + Bilans.statTiles(st, pv) + Bilans.adviceHtml(st);
  },
  monthHtml: function () {
    var m = App.state.bilanMonth || monthRange(today()).from, r = monthRange(m), pr = monthRange(addMonths(m, -1)), st = periodStats(r.from, r.to), pv = periodStats(pr.from, pr.to), cur = monthRange(today()).from;
    return '<div class="row sb" style="margin-bottom:14px"><div class="row">' + ibtn('left', 'bil.mnav', null, { data: { d: -1 } }) + '<b style="text-transform:capitalize">' + esc(fmtDate(m, 'month')) + '</b>' + ibtn('right', 'bil.mnav', null, { data: { d: 1 } }) + '</div>' + (m !== cur ? btn('Ce mois-ci', 'bil.mnav', { cls: 'sm', data: { d: 0 } }) : '') + '</div>' + Bilans.statTiles(st, pv) + Bilans.adviceHtml(st);
  },
  compareTable: function (a, b, sa, sb) {
    var u = wUnit(), rows = [
      ['Poids moyen', function (s) { return s.poidsMoy != null ? kgToDisp(s.poidsMoy) : null; }, 2, u, true],
      ['Évolution du poids', function (s) { return s.evolution != null ? kgToDisp(s.evolution) : null; }, 2, u, true],
      ['Pesées', function (s) { return s.nbPesees; }, 0, ''], ['Séances', function (s) { return s.seances; }, 0, ''], ['Volume d’entraînement', function (s) { return kgToDisp(s.volume); }, 0, u],
      ['Pas moyens par jour', function (s) { return s.pasMoy; }, 0, ''], ['Jours objectif de pas', function (s) { return s.joursObjPas; }, 0, ''],
      ['Calories moyennes', function (s) { return s.kcalMoy; }, 0, 'kcal'], ['Protéines moyennes', function (s) { return s.protMoy; }, 0, 'g'], ['Glucides moyens', function (s) { return s.glucMoy; }, 0, 'g'], ['Lipides moyens', function (s) { return s.lipMoy; }, 0, 'g'], ['Jours dans la cible calorique', function (s) { return s.joursKcalOk; }, 0, '']];
    return '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Indicateur</th><th class="r">' + fmtDate(a.from, 'short') + ' → ' + fmtDate(a.to, 'short') + '</th>' + (b ? '<th class="r">' + fmtDate(b.from, 'short') + ' → ' + fmtDate(b.to, 'short') + '</th><th class="r">Évolution</th>' : '') + '</tr></thead><tbody>' + rows.map(function (r) {
      var x = r[1](sa), y = sb ? r[1](sb) : null, d = (x != null && y != null) ? x - y : null;
      return '<tr><td>' + r[0] + '</td><td class="r">' + (x != null ? fmtN(x, r[2]) + ' ' + r[3] : '—') + '</td>' + (b ? '<td class="r">' + (y != null ? fmtN(y, r[2]) + ' ' + r[3] : '—') + '</td><td class="r ' + (d == null || d === 0 ? '' : d > 0 ? 'pos' : 'neg') + '">' + (d != null ? signed(d, r[2], r[3]) : '—') + '</td>' : '') + '</tr>';
    }).join('') + '</tbody></table></div>';
  },
  chartData: function (a) {
    var u = wUnit(), daily = dailyWeights(), ma = movingAvg(daily, 7), t = today();
    var wpts = daily.filter(function (d) { return d.date >= a.from && d.date <= a.to; }).map(function (d) { return { x: d.date, y: round(kgToDisp(d.kg), 2) }; });
    var mpts = ma.filter(function (d) { return d.date >= a.from && d.date <= a.to; }).map(function (d) { return { x: d.date, y: round(kgToDisp(d.kg), 2) }; });
    var kc = [], st = [], n = diffDays(a.from, a.to) + 1;
    for (var i = 0; i < n && i < 400; i++) { var d = addDays(a.from, i), dn = dayNutrition(d), ac = activityOn(d); if (dn.count) kc.push({ x: d, y: Math.round(dn.kcal) }); if (ac) st.push({ x: d, y: ac.pas }); }
    var p = db.profile;
    return {
      weight: { h: 220, series: [{ name: 'Pesée', color: '#9ca3af', points: wpts, width: 1.5, dots: true, r: 2.5 }, { name: 'Moyenne 7 j', color: '#16a34a', points: mpts, width: 3, dots: false }], valFmt: function (v) { return fmtN(v, 1) + ' ' + u; }, empty: 'Aucune pesée sur la période.' },
      kcal: { h: 200, name: 'Calories', color: '#f59e0b', items: kc, target: p.kcal ? { y: p.kcal, label: 'Cible', color: '#16a34a' } : null, valFmt: function (v) { return fmtN(v, 0) + ' kcal'; }, empty: 'Aucun repas enregistré sur la période.' },
      steps: { h: 200, name: 'Pas', color: '#3b82f6', okColor: '#16a34a', items: st, target: p.pas ? { y: p.pas, label: 'Objectif' } : null, valFmt: function (v) { return fmtN(v, 0) + ' pas'; }, empty: 'Aucun pas enregistré sur la période.' }
    };
  },
  reportsHtml: function () {
    var r = Bilans.rep(), a = Bilans.rangeA(), b = Bilans.rangeB(a), sa = periodStats(a.from, a.to), sb = b ? periodStats(b.from, b.to) : null, cd = Bilans.chartData(a);
    var chips = Bilans.PRESETS.map(function (x) { return '<button type="button" class="chip ' + (r.preset === x[0] ? 'on' : '') + '" data-act="rep.preset" data-p="' + x[0] + '">' + x[1] + '</button>'; }).join('');
    var custom = r.preset === 'custom' ? '<div class="row mt"><div class="fld mb0"><label>Du</label><input type="date" value="' + r.from + '" data-chg="rep.date" data-k="from"></div><div class="fld mb0"><label>Au</label><input type="date" value="' + r.to + '" max="' + today() + '" data-chg="rep.date" data-k="to"></div></div>' : '';
    var cmpSel = '<div class="row mt"><div class="fld mb0"><label>Comparer avec</label><select data-chg="rep.cmp"><option value="prev"' + (r.cmp === 'prev' ? ' selected' : '') + '>Période précédente de même durée</option><option value="custom"' + (r.cmp === 'custom' ? ' selected' : '') + '>Autre période</option><option value="none"' + (r.cmp === 'none' ? ' selected' : '') + '>Aucune comparaison</option></select></div>' + (r.cmp === 'custom' ? '<div class="fld mb0"><label>Du</label><input type="date" value="' + r.cFrom + '" data-chg="rep.date" data-k="cFrom"></div><div class="fld mb0"><label>Au</label><input type="date" value="' + r.cTo + '" data-chg="rep.date" data-k="cTo"></div>' : '') + '</div>';
    var dsOpts = [['poids', 'Poids'], ['mensurations', 'Mensurations'], ['nutrition', 'Nutrition (journal)'], ['activite', 'Activité (pas)'], ['seances', 'Séances (séries)'], ['objectifs', 'Objectifs']];
    var exp = card('Exporter', '<div class="row"><div class="fld mb0" style="flex:1;min-width:180px"><label>Données CSV</label><select id="csv-ds">' + opt(dsOpts, 'poids') + '</select></div>' + btn('Exporter en CSV', 'rep.csv', { icon: 'download' }) + btn('Sauvegarde JSON', 'rep.json', { icon: 'download' }) + btn('Rapport PDF', 'rep.pdf', { icon: 'file', cls: 'primary' }) + '</div><div class="note">Le CSV contient toutes les données du jeu choisi (séparateur point-virgule, décimales avec virgule, ouvrable dans Excel). Le PDF reprend la période sélectionnée : la fenêtre d’impression s’ouvre, choisis « Enregistrer au format PDF ».</div>');
    return card('Période', '<div class="chips">' + chips + '</div>' + custom + cmpSel) + card('Résultats · ' + fmtDate(a.from) + ' → ' + fmtDate(a.to), Bilans.compareTable(a, b, sa, sb)) +
      '<div class="grid g-2">' + card('Évolution du poids', Charts.legend([['Pesée', 'var(--muted)'], ['Moyenne 7 jours', 'var(--accent)']]) + Charts.line(Object.assign({}, cd.weight, { series: cd.weight.series.map(function (s, i) { return Object.assign({}, s, { color: i ? 'var(--accent)' : 'var(--muted)' }); }) }))) + card('Calories par jour', Charts.bar(Object.assign({}, cd.kcal, { color: 'var(--orange)', target: cd.kcal.target ? { y: cd.kcal.target.y, label: 'Cible' } : null }))) + '</div><div style="height:14px"></div>' +
      card('Pas par jour', Charts.bar(Object.assign({}, cd.steps, { color: 'var(--blue)', okColor: 'var(--accent)' }))) + exp;
  },
  csvData: function (ds) {
    if (ds === 'poids') return { name: 'poids', cols: [['date', 'date'], ['time', 'heure'], ['kg', 'poids_kg'], ['note', 'commentaire']], rows: db.weights.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (w) { return { date: w.date, time: w.time || '', kg: round(w.kg, 2), note: w.note || '' }; }) };
    if (ds === 'mensurations') return { name: 'mensurations', cols: [['date', 'date'], ['mesure', 'mesure'], ['cm', 'valeur_cm'], ['note', 'commentaire']], rows: db.measures.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (m) { return { date: m.date, mesure: measureName(m.type), cm: m.cm, note: m.note || '' }; }) };
    if (ds === 'nutrition') return { name: 'nutrition', cols: [['date', 'date'], ['repas', 'repas'], ['nom', 'aliment'], ['g', 'quantite_g'], ['kcal', 'kcal'], ['p', 'proteines_g'], ['c', 'glucides_g'], ['l', 'lipides_g'], ['f', 'fibres_g']], rows: db.nutrition.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (n) { return { date: n.date, repas: lookup(MEALS, n.repas), nom: n.nom, g: n.g, kcal: n.kcal, p: n.p, c: n.c, l: n.l, f: n.f || 0 }; }) };
    if (ds === 'activite') return { name: 'activite', cols: [['date', 'date'], ['pas', 'pas'], ['km', 'distance_km'], ['kcal', 'calories_actives'], ['min', 'minutes_activite'], ['est', 'valeurs_estimees']], rows: db.activity.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (a) { return { date: a.date, pas: a.pas, km: a.km, kcal: a.kcal, min: a.min == null ? '' : a.min, est: (a.estKm || a.estKcal) ? 'oui' : 'non' }; }) };
    if (ds === 'seances') { var rows = []; db.sessions.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (s) { s.exos.forEach(function (e) { e.sets.forEach(function (x, i) { rows.push({ date: s.date, seance: s.nom, exo: exoName(e), groupe: e.groupe || '', serie: i + 1, reps: x.reps, kg: x.kg, vol: round(x.reps * x.kg, 1) }); }); }); }); return { name: 'seances', cols: [['date', 'date'], ['seance', 'seance'], ['exo', 'exercice'], ['groupe', 'groupe_musculaire'], ['serie', 'serie'], ['reps', 'repetitions'], ['kg', 'poids_kg'], ['vol', 'volume']], rows: rows }; }
    return { name: 'objectifs', cols: [['titre', 'titre'], ['init', 'valeur_initiale'], ['cible', 'valeur_cible'], ['actuel', 'valeur_actuelle'], ['unite', 'unite'], ['debut', 'debut'], ['limite', 'date_limite'], ['statut', 'statut'], ['pct', 'progression_pct']], rows: db.goals.map(function (g) { return { titre: g.titre, init: g.init, cible: g.cible, actuel: g.actuel, unite: g.unite || '', debut: g.debut, limite: g.limite || '', statut: g.statut, pct: Math.round(goalPct(g)) }; }) };
  },
  printReport: function () {
    var a = Bilans.rangeA(), b = Bilans.rangeB(a), sa = periodStats(a.from, a.to), sb = b ? periodStats(b.from, b.to) : null, cd = Bilans.chartData(a), p = db.profile, u = wUnit(), W = 700;
    var advice = periodAdvice(sa), kpi = function (l, v) { return '<div class="kpi">' + l + '<b>' + v + '</b></div>'; };
    var sess = sessionsIn(a.from, a.to).sort(function (x, y) { return x.date < y.date ? -1 : 1; });
    var goals = db.goals.filter(function (g) { return g.statut !== 'suspendu'; });
    var html = '<h1>Rapport Fitness Tracker Pro</h1><p>' + (p.nom ? esc(p.nom) + ' · ' : '') + 'Période du ' + fmtDate(a.from) + ' au ' + fmtDate(a.to) + ' · généré le ' + fmtDate(today()) + '</p>' +
      '<div class="kpis">' + kpi('Poids moyen', sa.poidsMoy != null ? fmtN(kgToDisp(sa.poidsMoy), 2) + ' ' + u : '—') + kpi('Évolution du poids', sa.evolution != null ? signed(kgToDisp(sa.evolution), 2, u) : '—') + kpi('Séances', sa.seances) + kpi('Pas moyens', sa.pasMoy != null ? fmtN(sa.pasMoy, 0) : '—') + kpi('Calories moyennes', sa.kcalMoy != null ? fmtN(sa.kcalMoy, 0) + ' kcal' : '—') + kpi('Protéines moyennes', sa.protMoy != null ? fmtN(sa.protMoy, 0) + ' g' : '—') + kpi('IMC indicatif', calcBMI(weightNow()) != null ? fmtN(calcBMI(weightNow()), 1) : '—') + kpi('Progression des objectifs', goalsGlobalProgress() != null ? Math.round(goalsGlobalProgress()) + ' %' : '—') + '</div>' +
      '<h2>Évolution du poids</h2>' + Charts.staticSvg(Object.assign({ kind: 'line' }, cd.weight), W) + '<h2>Calories par jour</h2>' + Charts.staticSvg(Object.assign({ kind: 'bar' }, cd.kcal), W) + '<h2>Pas par jour</h2>' + Charts.staticSvg(Object.assign({ kind: 'bar' }, cd.steps), W) +
      '<h2>Statistiques' + (b ? ' et comparaison' : '') + '</h2>' + Bilans.compareTable(a, b, sa, sb) +
      '<h2>Objectifs atteints</h2><ul>' + (advice.ok.length ? advice.ok.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') : '<li>Aucun</li>') + '</ul><h2>Points à améliorer</h2><ul>' + (advice.ko.length ? advice.ko.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') : '<li>Rien à signaler</li>') + '</ul>' +
      (goals.length ? '<h2>Objectifs</h2><table><thead><tr><th>Objectif</th><th>Départ</th><th>Actuel</th><th>Cible</th><th>Progression</th></tr></thead><tbody>' + goals.map(function (g) { return '<tr><td>' + esc(g.titre) + '</td><td>' + fmtN(g.init, 1) + '</td><td>' + fmtN(g.actuel, 1) + '</td><td>' + fmtN(g.cible, 1) + ' ' + esc(g.unite || '') + '</td><td>' + Math.round(goalPct(g)) + ' %</td></tr>'; }).join('') + '</tbody></table>' : '') +
      (sess.length ? '<h2>Séances de la période</h2><table><thead><tr><th>Date</th><th>Séance</th><th>Durée</th><th>Séries</th><th>Volume</th></tr></thead><tbody>' + sess.map(function (s) { return '<tr><td>' + fmtDate(s.date) + '</td><td>' + esc(s.nom) + '</td><td>' + (s.duree || '—') + ' min</td><td>' + sessionSets(s) + '</td><td>' + fmtN(kgToDisp(sessionVolume(s)), 0) + ' ' + u + '</td></tr>'; }).join('') + '</tbody></table>' : '') +
      '<p style="color:#6b7280;margin-top:18px;font-size:11px">Document généré localement à partir des données saisies. Les estimations (IMC, masse grasse, besoins caloriques) sont indicatives et ne remplacent pas un avis médical.</p>';
    var root = $('#print-root'); root.innerHTML = html;
    var clear = function () { root.innerHTML = ''; window.removeEventListener('afterprint', clear); };
    window.addEventListener('afterprint', clear);
    setTimeout(function () { window.print(); }, 150);
  }
};
App.views.bilans = {
  title: 'Bilans et rapports',
  render: function (r) {
    var sub = r.sub || 'semaine';
    return pageHead('Bilans et rapports') + tabsHtml([['semaine', 'Hebdomadaire', '#/bilans'], ['mois', 'Mensuel', '#/bilans/mois'], ['rapports', 'Historique et rapports', '#/bilans/rapports']], sub) + (sub === 'mois' ? Bilans.monthHtml() : sub === 'rapports' ? Bilans.reportsHtml() : Bilans.weekHtml());
  }
};
App.act['bil.wnav'] = function (el) { var d = Number(el.dataset.d); App.state.bilanWeek = d === 0 ? weekRange(today()).from : addDays(App.state.bilanWeek || weekRange(today()).from, d); render(); };
App.act['bil.mnav'] = function (el) { var d = Number(el.dataset.d); App.state.bilanMonth = d === 0 ? monthRange(today()).from : addMonths(App.state.bilanMonth || monthRange(today()).from, d); render(); };
App.act['rep.preset'] = function (el) { var r = Bilans.rep(); r.preset = el.dataset.p; if (r.preset === 'custom') { var a = Bilans.rangeA(); r.from = a.from; r.to = a.to; } render(); };
App.chg['rep.date'] = function (el) { Bilans.rep()[el.dataset.k] = el.value; render(); };
App.chg['rep.cmp'] = function (el) { Bilans.rep().cmp = el.value; render(); };
App.act['rep.csv'] = function () { var ds = Bilans.csvData($('#csv-ds').value); if (!ds.rows.length) { toast('Aucune donnée à exporter pour ce jeu', 'err'); return; } download('fitness-' + ds.name + '-' + today() + '.csv', 'text/csv;charset=utf-8', toCSV(ds.cols, ds.rows)); toast('Export CSV prêt', 'ok'); };
App.act['rep.json'] = function () { Settings.exportJSON(false); };
App.act['rep.pdf'] = function () { Bilans.printReport(); };
