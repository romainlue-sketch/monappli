'use strict';
/* ============ Tableau de bord ============ */
App.views.dashboard = {
  title: 'Tableau de bord',
  render: function () {
    syncGoals();
    var p = db.profile, t = today(), u = wUnit(), now = weightNow(), start = weightStart(), goal = p.poidsObjectif;
    var daily = dailyWeights(), lastW = daily.length ? daily[daily.length - 1].date : null;
    var bmi = calcBMI(now), bf = bodyFat(), dn = dayNutrition(t), act = activityOn(t), wk = weekRange(t), nS = sessionsIn(wk.from, wk.to).length, gp = goalsGlobalProgress();
    var tv = function (v, unit) { return v + (unit ? ' <small>' + unit + '</small>' : ''); };
    var diff = (now != null && start != null) ? now - start : null;
    var toward = (diff != null && isNum(goal)) ? (goal < start ? diff < 0 : diff > 0) : null;
    var bar = function (cur, target, cls) { return isNum(target) && target > 0 ? progressBar(cur / target * 100, { cls: cls || '' }) : ''; };

    var banner = (!isNum(p.taille) || !isNum(goal) || !p.kcal) ? '<div class="banner"><div><b>Complète ton profil pour des chiffres justes</b><br><small>Il manque : ' + [!isNum(p.taille) ? 'la taille' : '', !isNum(goal) ? 'l’objectif de poids' : '', !p.kcal ? 'l’objectif calorique' : ''].filter(Boolean).join(', ') + '.</small></div><div class="row">' + btn('Mon profil', 'set.profileModal', { cls: 'primary sm' }) + '<a class="btn sm" href="#/calc">Calculer mes besoins</a></div></div>' : '';
    var quick = '<div class="row quick" style="margin-bottom:14px">' + btn('Ajouter mon poids', 'q.poids', { cls: 'primary', icon: 'scale' }) + btn('Enregistrer mes pas', 'q.pas', { icon: 'steps' }) + btn('Ajouter un repas', 'q.repas', { icon: 'utensils' }) + btn(db.currentSession ? 'Reprendre la séance' : 'Démarrer une séance', 'q.seance', { icon: 'play' }) + btn('Ajouter des mensurations', 'q.mes', { icon: 'ruler' }) + '</div>';

    var tiles = '<div class="grid g-tiles">' +
      tile('Poids actuel', now != null ? tv(fmtN(kgToDisp(now), 1), u) : '—', lastW ? 'Pesée du ' + fmtDate(lastW, 'short') : (now != null ? 'Poids de départ' : 'Aucune pesée')) +
      tile('Poids de départ', start != null ? tv(fmtN(kgToDisp(start), 1), u) : '—', p.dateDepart ? 'Depuis le ' + fmtDate(p.dateDepart, 'short') : 'Date non définie') +
      tile('Objectif de poids', isNum(goal) ? tv(fmtN(kgToDisp(goal), 1), u) : '—', isNum(goal) && now != null ? 'Reste ' + fmtN(Math.abs(kgToDisp(now - goal)), 1) + ' ' + u : 'Non défini') +
      tile('Évolution depuis le début', diff != null ? signed(kgToDisp(diff), 1, u) : '—', diff != null && start ? signed(diff / start * 100, 1, '%') : 'Pesées insuffisantes', { cls: toward == null ? '' : (diff === 0 ? '' : toward ? 'pos' : 'neg') }) +
      tile('IMC indicatif', bmi != null ? fmtN(bmi, 1) : '—', bmi != null ? bmiLabel(bmi) : 'Renseigne ta taille') +
      tile('Masse grasse estimée', bf ? fmtN(bf.pct, 1) + ' <small>%</small>' : '—', bf ? bf.method : 'Ajoute cou et ventre, ou âge et taille') +
      tile('Pas aujourd’hui', fmtN(act ? act.pas : 0, 0), p.pas ? 'Objectif ' + fmtN(p.pas, 0) : 'Objectif non défini', { extra: bar(act ? act.pas : 0, p.pas) }) +
      tile('Calories aujourd’hui', tv(fmtN(dn.kcal, 0), 'kcal'), p.kcal ? 'Objectif ' + fmtN(p.kcal, 0) : 'Objectif non défini', { extra: bar(dn.kcal, p.kcal, dn.kcal > p.kcal * 1.1 ? 'bad' : '') }) +
      tile('Protéines', tv(fmtN(dn.p, 0), 'g'), p.prot ? 'Objectif ' + p.prot + ' g' : 'Objectif non défini', { extra: bar(dn.p, p.prot) }) +
      tile('Glucides', tv(fmtN(dn.c, 0), 'g'), p.gluc ? 'Objectif ' + p.gluc + ' g' : 'Objectif non défini', { extra: bar(dn.c, p.gluc, 'blue') }) +
      tile('Lipides', tv(fmtN(dn.l, 0), 'g'), p.lip ? 'Objectif ' + p.lip + ' g' : 'Objectif non défini', { extra: bar(dn.l, p.lip, 'warn') }) +
      tile('Séances cette semaine', nS + (p.seancesSemaine ? ' <small>/ ' + p.seancesSemaine + '</small>' : ''), 'Du ' + fmtDate(wk.from, 'short') + ' au ' + fmtDate(wk.to, 'short'), { extra: bar(nS, p.seancesSemaine) }) +
      tile('Progression globale', gp != null ? Math.round(gp) + ' <small>%</small>' : '—', db.goals.length ? db.goals.filter(function (g) { return g.statut === 'actif'; }).length + ' objectif(s) actif(s)' : 'Aucun objectif', { extra: gp != null ? progressBar(gp) : '' }) + '</div>';

    var g = dayGoals(t), items = [
      { l: 'Pesée du jour', ok: g.pesee, d: g.pesee ? 'Enregistrée' : 'À faire' },
      { l: 'Objectif de pas', ok: !!g.pas, skip: !p.pas, d: p.pas ? fmtN(act ? act.pas : 0, 0) + ' / ' + fmtN(p.pas, 0) : 'Objectif non défini' },
      { l: 'Calories dans la cible (±10 %)', ok: !!g.kcal, skip: !p.kcal, d: p.kcal ? fmtN(dn.kcal, 0) + ' / ' + fmtN(p.kcal, 0) + ' kcal' : 'Objectif non défini' },
      { l: 'Protéines', ok: !!g.prot, skip: !p.prot, d: p.prot ? fmtN(dn.p, 0) + ' / ' + p.prot + ' g' : 'Objectif non défini' },
      { l: 'Séance du jour', ok: g.seance, d: g.seance ? 'Réalisée' : (db.restDays.indexOf(t) >= 0 ? 'Jour de repos' : 'Pas encore') }];
    var okN = items.filter(function (i) { return i.ok; }).length, left = items.filter(function (i) { return !i.ok && !i.skip && !(i.l === 'Séance du jour' && db.restDays.indexOf(t) >= 0); }).length;
    var summary = card('Résumé de la journée', items.map(function (i) { return '<div class="list-i"><span class="check ' + (i.ok ? 'on' : '') + '">' + (i.ok ? icon('check', 13) : '') + '</span><span class="grow"><b>' + i.l + '</b></span><small>' + esc(i.d) + '</small></div>'; }).join('') + '<div class="note">' + okN + ' atteint(s), ' + left + ' restant(s). Les protéines comptent comme atteintes à 100 % de l’objectif.</div>', { right: '<span class="badge">' + fmtDate(t, 'long') + '</span>' });

    var ds = App.state.dash || (App.state.dash = {});
    var mTypes = allMeasureTypes().filter(function (x) { return measureSeries(x[0]).length; });
    var mSel = ds.mtype && mTypes.some(function (x) { return x[0] === ds.mtype; }) ? ds.mtype : (mTypes[0] ? mTypes[0][0] : null);
    var recs = exoRecords(), eSel = ds.exo && recs.some(function (r) { return r.key === ds.exo; }) ? ds.exo : (recs[0] ? recs[0].key : null);
    var cWeight = card('Évolution du poids', Poids.chartHtml(90, 230), { right: '<a class="btn sm" href="#/poids">Détails</a>' });
    var kc = []; for (var i = 13; i >= 0; i--) { var d = addDays(t, -i), n = dayNutrition(d); if (n.count) kc.push({ x: d, y: Math.round(n.kcal) }); }
    var cCal = card('Évolution des calories · 14 jours', Charts.bar({ h: 210, name: 'Calories', color: 'var(--orange)', items: kc, target: p.kcal ? { y: p.kcal, label: 'Objectif' } : null, valFmt: function (v) { return fmtN(v, 0) + ' kcal'; }, empty: 'Enregistre tes repas pour voir l’évolution.' }), { right: '<a class="btn sm" href="#/nutrition">Journal</a>' });
    var cMes = card('Évolution des mensurations', (mTypes.length ? '<div class="fld"><select data-chg="dash.mtype">' + opt(mTypes, mSel) + '</select></div>' : '') + Charts.line({ h: 190, series: mSel ? [{ name: measureName(mSel), color: 'var(--purple)', points: measureSeries(mSel).map(function (m) { return { x: m.date, y: round(cmToDisp(m.cm), 2) }; }), area: true }] : [], valFmt: function (v) { return fmtN(v, 1) + ' ' + lUnit(); }, empty: 'Ajoute tes mensurations pour suivre leur évolution.' }), { right: '<a class="btn sm" href="#/mesures">Détails</a>' });
    var h = eSel ? exoHistory(eSel) : [];
    var cPerf = card('Progression des performances', (recs.length ? '<div class="fld"><select data-chg="dash.exo">' + recs.map(function (r) { return '<option value="' + esc(r.key) + '"' + (r.key === eSel ? ' selected' : '') + '>' + esc(r.nom) + '</option>'; }).join('') + '</select></div>' : '') + Charts.line({ h: 190, series: [{ name: 'Charge max', color: 'var(--accent)', points: h.map(function (x) { return { x: x.date, y: round(kgToDisp(x.top), 2) }; }), area: true }], valFmt: function (v) { return fmtN(v, 1) + ' ' + u; }, empty: 'Termine une séance pour voir ta progression.' }), { right: '<a class="btn sm" href="#/training/records">Records</a>' });
    var st = []; for (var j = 13; j >= 0; j--) { var d2 = addDays(t, -j), a2 = activityOn(d2); if (a2) st.push({ x: d2, y: a2.pas }); }
    var cAct = card('Activité quotidienne · 14 jours', Charts.bar({ h: 210, name: 'Pas', color: 'var(--blue)', okColor: 'var(--accent)', items: st, target: p.pas ? { y: p.pas, label: 'Objectif' } : null, valFmt: function (v) { return fmtN(v, 0) + ' pas'; }, empty: 'Saisis tes pas pour voir l’activité.' }), { right: '<a class="btn sm" href="#/activite">Détails</a>' });
    var wkItems = []; for (var k = 7; k >= 0; k--) { var f = addDays(wk.from, -7 * k), sc = weeklyScore(f); if (sc != null) wkItems.push({ x: f, label: fmtDate(f, 'short'), title: 'Semaine du ' + fmtDate(f), y: sc }); }
    var cWeek = card('Respect des objectifs hebdomadaires', Charts.bar({ h: 210, name: 'Score', color: 'var(--accent)', yMax: 100, items: wkItems, valFmt: function (v) { return fmtN(v, 0) + ' %'; }, empty: 'Définis tes objectifs (séances, pas, calories) pour mesurer ton respect.' }) + '<div class="note">Score = moyenne de trois repères : séances réalisées sur les séances visées, jours à l’objectif de pas, jours dans la cible calorique.</div>', { right: '<a class="btn sm" href="#/bilans">Bilans</a>' });
    return pageHead('Bonjour' + (p.nom ? ' ' + esc(p.nom) : ''), '', fmtDate(t, 'long')) + banner + Plus.reminders() + quick + Corps.weekStrip() + Corps.nextCard() + '<div style="height:14px"></div>' + tiles + '<div class="grid g-2">' + summary + cWeek + '</div><div style="height:14px"></div>' + cWeight + '<div class="grid g-2">' + cCal + cAct + cMes + cPerf + '</div>';
  }
};
App.act['q.poids'] = function () { Poids.addModal(); };
App.act['q.pas'] = function () { Activite.addModal(); };
App.act['q.repas'] = function () {
  var h = new Date().getHours(), meal = h < 10 ? 'petit-dej' : h < 11 ? 'coll-matin' : h < 15 ? 'dejeuner' : h < 18 ? 'coll-aprem' : h < 21 ? 'diner' : 'coll-soir';
  App.state.nutDate = today(); Nutrition.addFood(meal);
};
App.act['q.seance'] = function () { go('training/seance'); };
App.act['q.mes'] = function () { Mesures.addModal(); };
App.chg['dash.mtype'] = function (el) { App.state.dash.mtype = el.value; render(); };
App.chg['dash.exo'] = function (el) { App.state.dash.exo = el.value; render(); };
