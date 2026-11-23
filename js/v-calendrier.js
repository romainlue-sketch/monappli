'use strict';
/* ============ Calendrier ============ */
var Cal = {
  state: function () { if (!App.state.cal) App.state.cal = { month: monthRange(today()).from, sel: today() }; return App.state.cal; },
  index: function () {
    var ix = { seance: {}, repos: {}, pesee: {}, mesure: {}, alim: {}, pas: {} };
    db.sessions.forEach(function (s) { ix.seance[s.date] = (ix.seance[s.date] || 0) + 1; });
    db.restDays.forEach(function (d) { ix.repos[d] = 1; });
    db.weights.forEach(function (w) { ix.pesee[w.date] = 1; });
    db.measures.forEach(function (m) { ix.mesure[m.date] = 1; });
    db.nutrition.forEach(function (n) { ix.alim[n.date] = 1; });
    db.activity.forEach(function (a) { ix.pas[a.date] = 1; });
    return ix;
  },
  dayPanel: function (d) {
    var g = dayGoals(d), dn = dayNutrition(d), a = activityOn(d), isRest = db.restDays.indexOf(d) >= 0, sess = db.sessions.filter(function (s) { return s.date === d; }), ws = db.weights.filter(function (w) { return w.date === d; }), ms = db.measures.filter(function (m) { return m.date === d; });
    var line = function (ic, label, body) { return '<div class="list-i"><span class="muted">' + icon(ic, 18) + '</span><div class="grow"><b>' + label + '</b><small>' + body + '</small></div></div>'; };
    var goals = [];
    if (db.profile.pas) goals.push((g.pas ? '✓' : '✗') + ' Pas');
    if (db.profile.kcal) goals.push((g.kcal ? '✓' : '✗') + ' Calories');
    if (db.profile.prot) goals.push((g.prot ? '✓' : '✗') + ' Protéines');
    var html = line('dumbbell', 'Entraînement', sess.length ? sess.map(function (s) { return esc(s.nom) + ' · ' + (s.duree || '—') + ' min · ' + fmtN(kgToDisp(sessionVolume(s)), 0) + ' ' + wUnit(); }).join('<br>') : (isRest ? 'Jour de repos' : 'Aucune séance')) +
      line('scale', 'Pesée', ws.length ? ws.map(function (w) { return fmtW(w.kg, 2); }).join(', ') : 'Aucune pesée') +
      line('ruler', 'Mensurations', ms.length ? ms.map(function (m) { return esc(measureName(m.type)) + ' ' + fmtL(m.cm); }).join(' · ') : 'Aucune mesure') +
      line('utensils', 'Alimentation', dn.count ? fmtN(dn.kcal, 0) + ' kcal · P ' + fmtN(dn.p, 0) + ' · G ' + fmtN(dn.c, 0) + ' · L ' + fmtN(dn.l, 0) : 'Journal vide') +
      line('steps', 'Pas', a ? fmtN(a.pas, 0) + ' pas' : 'Aucun pas enregistré') +
      (goals.length ? line('target', 'Objectifs du jour', goals.join(' · ')) : '');
    var acts = '<div class="row mt">' + btn('Pesée', 'cal.weigh', { cls: 'sm', icon: 'plus', data: { d: d } }) + btn('Mensurations', 'cal.meas', { cls: 'sm', icon: 'plus', data: { d: d } }) + btn('Pas', 'cal.steps', { cls: 'sm', icon: 'plus', data: { d: d } }) + btn('Journal alimentaire', 'cal.food', { cls: 'sm', icon: 'utensils', data: { d: d } }) + btn(isRest ? 'Retirer « repos »' : 'Jour de repos', 'cal.rest', { cls: 'sm', icon: 'pause', data: { d: d } }) + '</div>';
    return card(esc(fmtDate(d, 'long')), html + acts);
  }
};
App.views.calendrier = {
  title: 'Calendrier',
  render: function () {
    var st = Cal.state(), r = monthRange(st.month), first = parseYmd(r.from), off = (first.getDay() + 6) % 7, n = diffDays(r.from, r.to) + 1, ix = Cal.index(), t = today(), cells = '';
    for (var i = 0; i < off; i++) cells += '<div></div>';
    for (var d = 0; d < n; d++) {
      var ds = addDays(r.from, d), g = (ds <= t) ? dayGoals(ds) : {}, dots = (ix.seance[ds] ? '<i class="d-seance"></i>' : '') + (ix.repos[ds] && !ix.seance[ds] ? '<i class="d-repos"></i>' : '') + (ix.pesee[ds] ? '<i class="d-pesee"></i>' : '') + (ix.mesure[ds] ? '<i class="d-mesure"></i>' : '') + (ix.alim[ds] ? '<i class="d-alim"></i>' : '') + (ix.pas[ds] ? '<i class="d-pas"></i>' : '') + ((g.pas || g.kcal) && (g.pas !== false || g.kcal !== false) && ((g.pas ? 1 : 0) + (g.kcal ? 1 : 0) + (g.prot ? 1 : 0) >= 2) ? '<i class="d-ok"></i>' : '');
      cells += '<div class="cal-d ' + (ds === t ? 'today' : '') + (ds === st.sel ? ' sel' : '') + '" data-act="cal.sel" data-d="' + ds + '"><b>' + (d + 1) + '</b><div class="dots">' + dots + '</div></div>';
    }
    var legend = Charts.legend([['Séance', 'var(--accent)'], ['Repos', '#64748b'], ['Pesée', 'var(--blue)'], ['Mensurations', 'var(--purple)'], ['Alimentation', 'var(--orange)'], ['Pas', 'var(--cyan)'], ['2 objectifs du jour atteints ou plus', '#fff']]).replace(/height:3px/g, '');
    var monthSess = sessionsIn(r.from, r.to).length;
    return pageHead('Calendrier', '', monthSess + ' séance(s) en ' + fmtDate(r.from, 'month')) + card('<div class="row">' + ibtn('left', 'cal.nav', null, { title: 'Mois précédent', data: { m: addMonths(st.month, -1) } }) + '<span style="min-width:150px;text-align:center;text-transform:capitalize">' + esc(fmtDate(st.month, 'month')) + '</span>' + ibtn('right', 'cal.nav', null, { title: 'Mois suivant', data: { m: addMonths(st.month, 1) } }) + '</div>', '<div class="cal-h">' + ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(function (x) { return '<div>' + x + '</div>'; }).join('') + '</div><div class="cal">' + cells + '</div><div class="mt">' + legend + '</div>', { right: btn('Aujourd’hui', 'cal.today', { cls: 'sm' }) }) + Cal.dayPanel(st.sel);
  }
};
App.act['cal.nav'] = function (el) { Cal.state().month = el.dataset.m; render(); };
App.act['cal.today'] = function () { var s = Cal.state(); s.month = monthRange(today()).from; s.sel = today(); render(); };
App.act['cal.sel'] = function (el) { Cal.state().sel = el.dataset.d; render(); };
App.act['cal.weigh'] = function (el) { Poids.addModal(el.dataset.d > today() ? today() : el.dataset.d); };
App.act['cal.meas'] = function (el) { Mesures.addModal(el.dataset.d > today() ? today() : el.dataset.d); };
App.act['cal.steps'] = function (el) { Activite.addModal(el.dataset.d > today() ? today() : el.dataset.d); };
App.act['cal.food'] = function (el) { App.state.nutDate = el.dataset.d; go('nutrition'); };
App.act['cal.rest'] = function (el) { var d = el.dataset.d, i = db.restDays.indexOf(d); if (i >= 0) db.restDays.splice(i, 1); else db.restDays.push(d); save(); render(); };
