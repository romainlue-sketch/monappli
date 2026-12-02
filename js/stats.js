'use strict';
/* ============ Calculs et statistiques ============ */

/* --- poids --- */
function dailyWeights() {
  var m = {};
  db.weights.forEach(function (w) { (m[w.date] = m[w.date] || []).push(w.kg); });
  return Object.keys(m).sort().map(function (d) { return { date: d, kg: avg(m[d]) }; });
}
function movingAvg(daily, win) {
  win = win || 7;
  return daily.map(function (d) {
    var from = addDays(d.date, -(win - 1));
    return { date: d.date, kg: avg(daily.filter(function (x) { return x.date >= from && x.date <= d.date; }).map(function (x) { return x.kg; })) };
  });
}
function weightNow() { var d = dailyWeights(); return d.length ? d[d.length - 1].kg : (isNum(db.profile.poidsDepart) ? db.profile.poidsDepart : null); }
function weightStart() { if (isNum(db.profile.poidsDepart)) return db.profile.poidsDepart; var d = dailyWeights(); return d.length ? d[0].kg : null; }
function weightAvgRange(from, to) { return avg(dailyWeights().filter(function (d) { return d.date >= from && d.date <= to; }).map(function (d) { return d.kg; })); }
function calcBMI(kg) { var h = db.profile.taille; return (isNum(kg) && isNum(h) && h > 0) ? kg / Math.pow(h / 100, 2) : null; }
function bmiLabel(b) { return b == null ? '' : b < 18.5 ? 'Insuffisance pondérale' : b < 25 ? 'Corpulence normale' : b < 30 ? 'Surpoids' : 'Obésité'; }
function bodyFat() {
  var p = db.profile, kg = weightNow(), h = p.taille; if (!isNum(h)) return null;
  var cou = latestMeasure('cou'), ventre = latestMeasure('ventre'), taille = latestMeasure('taille'), hanches = latestMeasure('hanches');
  var femme = p.sexe === 'femme', waist = femme ? (taille || ventre) : (ventre || taille);
  if (waist && cou && waist > cou && (!femme || (hanches && waist + hanches > cou))) {
    var v = femme ? 495 / (1.29579 - 0.35004 * Math.log10(waist + hanches - cou) + 0.22100 * Math.log10(h)) - 450 : 495 / (1.0324 - 0.19077 * Math.log10(waist - cou) + 0.15456 * Math.log10(h)) - 450;
    if (isFinite(v) && v > 2 && v < 60) return { pct: v, method: 'Formule US Navy (mensurations)' };
  }
  var b = calcBMI(kg);
  if (b && isNum(p.age)) { var w = 1.2 * b + 0.23 * p.age - 10.8 * (femme ? 0 : 1) - 5.4; if (isFinite(w) && w > 2 && w < 60) return { pct: w, method: 'Formule IMC et âge (très approximative)' }; }
  return null;
}

/* --- mensurations --- */
function allMeasureTypes() { return MEASURE_TYPES.concat(db.measureTypes.map(function (t) { return [t.id, t.nom]; })); }
function measureName(id) { var t = allMeasureTypes().filter(function (x) { return x[0] === id; })[0]; return t ? t[1] : id; }
function measureSeries(type) { return db.measures.filter(function (m) { return m.type === type; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }); }
function latestMeasure(type) { var s = measureSeries(type); return s.length ? s[s.length - 1].cm : null; }

/* --- nutrition & activité --- */
function dayNutrition(date) {
  var e = db.nutrition.filter(function (x) { return x.date === date; });
  return { kcal: sum(e.map(function (x) { return x.kcal; })), p: sum(e.map(function (x) { return x.p; })), c: sum(e.map(function (x) { return x.c; })), l: sum(e.map(function (x) { return x.l; })), f: sum(e.map(function (x) { return x.f; })), count: e.length };
}
function activityOn(date) { return db.activity.filter(function (a) { return a.date === date; })[0] || null; }
function estDistance(pas) { var h = db.profile.taille || 175; return pas * (h * 0.415) / 100000; }
function estKcalActive(pas) { var kg = weightNow() || 70; return pas * 0.0005 * kg; }
function stepStreak() {
  var goal = db.profile.pas; if (!goal) return 0;
  var d = today(), n = 0, a = activityOn(d);
  if (!a || a.pas < goal) d = addDays(d, -1);
  for (;;) { var x = activityOn(d); if (x && x.pas >= goal) { n++; d = addDays(d, -1); } else break; }
  return n;
}

/* --- entraînement --- */
function sessionsIn(from, to) { return db.sessions.filter(function (s) { return s.date >= from && s.date <= to; }); }
function sessionVolume(s) { return sum((s.exos || []).map(function (e) { return sum((e.sets || []).filter(function (x) { return x.done !== false && !x.w; }).map(function (x) { return (x.reps || 0) * (x.kg || 0); })); })); }
function sessionSets(s) { return sum((s.exos || []).map(function (e) { return (e.sets || []).filter(function (x) { return x.done !== false && !x.w; }).length; })); }
function exoKey(e) { return e.exoId && db.exercises.some(function (x) { return x.id === e.exoId; }) ? e.exoId : 'n:' + String(e.nom || '').toLowerCase(); }
function exoHistory(key) {
  var out = [];
  db.sessions.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : (a.debut || 0) - (b.debut || 0); }).forEach(function (s) {
    (s.exos || []).forEach(function (e) {
      if (exoKey(e) !== key) return;
      var sets = (e.sets || []).filter(function (x) { return x.done !== false; });
      if (!sets.length) return;
      out.push({ date: s.date, sid: s.id, sets: sets, top: Math.max.apply(null, sets.map(function (x) { return x.kg || 0; })), vol: sum(sets.map(function (x) { return (x.reps || 0) * (x.kg || 0); })), e1rm: Math.max.apply(null, sets.map(function (x) { return (x.kg || 0) * (1 + (x.reps || 0) / 30); })) });
    });
  });
  return out;
}
function exoRecords() {
  var map = {};
  db.sessions.forEach(function (s) {
    (s.exos || []).forEach(function (e) {
      var k = exoKey(e), r = map[k] || (map[k] = { key: k, nom: e.nom, groupe: e.groupe, bestKg: 0, bestKgReps: 0, bestKgDate: '', best1rm: 0, best1rmDate: '', bestVol: 0, bestVolDate: '', n: 0 });
      var any = false;
      (e.sets || []).filter(function (x) { return x.done !== false; }).forEach(function (x) {
        any = true; var kg = x.kg || 0, reps = x.reps || 0, e1 = kg * (1 + reps / 30), v = kg * reps;
        if (kg > r.bestKg || (kg === r.bestKg && reps > r.bestKgReps)) { r.bestKg = kg; r.bestKgReps = reps; r.bestKgDate = s.date; }
        if (e1 > r.best1rm) { r.best1rm = e1; r.best1rmDate = s.date; }
        if (v > r.bestVol) { r.bestVol = v; r.bestVolDate = s.date; }
      });
      if (any) r.n++;
    });
  });
  return Object.keys(map).map(function (k) { return map[k]; }).filter(function (r) { return r.n > 0; }).sort(function (a, b) { return a.nom.localeCompare(b.nom, 'fr'); });
}
function exoName(e) { var x = db.exercises.filter(function (y) { return y.id === e.exoId; })[0]; return x ? x.nom : (e.nom || 'Exercice supprimé'); }

/* --- objectifs de la journée --- */
function dayGoals(date) {
  var p = db.profile, n = dayNutrition(date), a = activityOn(date), r = { pesee: db.weights.some(function (w) { return w.date === date; }), seance: db.sessions.some(function (s) { return s.date === date; }) };
  r.pas = (p.pas && a) ? a.pas >= p.pas : (p.pas ? false : null);
  r.kcal = (p.kcal && n.count) ? (n.kcal >= p.kcal * 0.9 && n.kcal <= p.kcal * 1.1) : (p.kcal ? false : null);
  r.prot = (p.prot && n.count) ? n.p >= p.prot : (p.prot ? false : null);
  return r;
}
function weeklyScore(from) {
  var p = db.profile, t = today(), to = addDays(from, 6); if (from > t) return null;
  var elapsed = Math.min(7, diffDays(from, t) + 1), comps = [];
  if (p.seancesSemaine) comps.push(Math.min(1, sessionsIn(from, to).length / p.seancesSemaine));
  var okS = 0, okK = 0;
  for (var i = 0; i < elapsed; i++) { var d = addDays(from, i), g = dayGoals(d); if (g.pas) okS++; if (g.kcal) okK++; }
  if (p.pas) comps.push(okS / elapsed);
  if (p.kcal) comps.push(okK / elapsed);
  return comps.length ? Math.round(avg(comps) * 100) : null;
}

/* --- statistiques d'une période --- */
function periodStats(from, to) {
  var p = db.profile, days = diffDays(from, to) + 1, wd = dailyWeights().filter(function (d) { return d.date >= from && d.date <= to; });
  var sess = sessionsIn(from, to), act = db.activity.filter(function (a) { return a.date >= from && a.date <= to; });
  var nutDays = {}; db.nutrition.filter(function (x) { return x.date >= from && x.date <= to; }).forEach(function (x) { nutDays[x.date] = 1; });
  var nd = Object.keys(nutDays).map(dayNutrition);
  var okKcal = 0, okProt = 0; Object.keys(nutDays).forEach(function (d) { var g = dayGoals(d); if (g.kcal) okKcal++; if (g.prot) okProt++; });
  return {
    from: from, to: to, days: days,
    poidsMoy: avg(wd.map(function (d) { return d.kg; })), poidsDebut: wd.length ? wd[0].kg : null, poidsFin: wd.length ? wd[wd.length - 1].kg : null, nbPesees: db.weights.filter(function (w) { return w.date >= from && w.date <= to; }).length,
    evolution: wd.length > 1 ? wd[wd.length - 1].kg - wd[0].kg : null,
    seances: sess.length, volume: sum(sess.map(sessionVolume)),
    pasMoy: avg(act.map(function (a) { return a.pas; })), pasJours: act.length, joursObjPas: p.pas ? act.filter(function (a) { return a.pas >= p.pas; }).length : null,
    kcalMoy: avg(nd.map(function (n) { return n.kcal; })), protMoy: avg(nd.map(function (n) { return n.p; })), glucMoy: avg(nd.map(function (n) { return n.c; })), lipMoy: avg(nd.map(function (n) { return n.l; })), joursNutri: nd.length, joursKcalOk: okKcal, joursProtOk: okProt
  };
}
function periodAdvice(st) {
  var p = db.profile, ok = [], ko = [], d = st.days;
  if (p.seancesSemaine) { var tg = Math.round(p.seancesSemaine * d / 7); if (st.seances >= tg) ok.push('Séances : ' + st.seances + ' réalisées (objectif ' + tg + ').'); else ko.push('Séances : ' + st.seances + ' réalisées pour ' + tg + ' prévues.'); }
  if (p.pas) {
    if (st.pasMoy != null) { if (st.pasMoy >= p.pas) ok.push('Pas : moyenne de ' + fmtN(st.pasMoy, 0) + ' par jour (objectif ' + fmtN(p.pas, 0) + ').'); else ko.push('Pas : moyenne de ' + fmtN(st.pasMoy, 0) + ' pour un objectif de ' + fmtN(p.pas, 0) + '.'); }
    if (st.pasJours < d * 0.6) ko.push('Pas renseignés seulement ' + st.pasJours + ' jour(s) sur ' + d + '.');
  }
  if (p.kcal) {
    if (st.kcalMoy != null) { var r = st.kcalMoy / p.kcal; if (r >= 0.9 && r <= 1.1) ok.push('Calories : moyenne de ' + fmtN(st.kcalMoy, 0) + ' kcal, dans la cible.'); else ko.push('Calories : moyenne de ' + fmtN(st.kcalMoy, 0) + ' kcal, ' + (r > 1.1 ? 'au-dessus' : 'en dessous') + ' de la cible (' + fmtN(p.kcal, 0) + ').'); }
    if (st.joursNutri < d * 0.6) ko.push('Journal alimentaire rempli seulement ' + st.joursNutri + ' jour(s) sur ' + d + '.');
  }
  if (p.prot && st.protMoy != null) { if (st.protMoy >= p.prot * 0.95) ok.push('Protéines : moyenne de ' + fmtN(st.protMoy, 0) + ' g par jour.'); else ko.push('Protéines : moyenne de ' + fmtN(st.protMoy, 0) + ' g pour un objectif de ' + fmtN(p.prot, 0) + ' g.'); }
  var minW = Math.max(2, Math.round(d / 7 * 3));
  if (st.nbPesees >= minW) ok.push('Pesées régulières : ' + st.nbPesees + ' sur la période.'); else ko.push('Seulement ' + st.nbPesees + ' pesée(s) : viser au moins ' + minW + ' pour une moyenne fiable.');
  if (isNum(p.poidsObjectif) && st.evolution != null && isNum(st.poidsDebut)) { var toward = Math.abs(st.poidsFin - p.poidsObjectif) < Math.abs(st.poidsDebut - p.poidsObjectif); if (toward) ok.push('Poids : évolution de ' + signed(kgToDisp(st.evolution), 1, wUnit()) + ', en direction de l’objectif.'); else if (Math.abs(st.evolution) > 0.05) ko.push('Poids : évolution de ' + signed(kgToDisp(st.evolution), 1, wUnit()) + ', à l’opposé de l’objectif.'); }
  return { ok: ok, ko: ko };
}

/* --- objectifs --- */
function goalCurrent(g) {
  var s = g.source || 'manuel', t = today();
  if (s === 'poids') { var w = weightNow(); return w == null ? null : kgToDisp(w); }
  if (s === 'pas7') { var a = db.activity.filter(function (x) { return x.date > addDays(t, -7) && x.date <= t; }); return a.length ? avg(a.map(function (x) { return x.pas; })) : null; }
  if (s === 'seances') { var wk = weekRange(t); return sessionsIn(wk.from, wk.to).length; }
  if (s === 'kcal7') { var c = 0; for (var i = 0; i < 7; i++) if (dayGoals(addDays(t, -i)).kcal) c++; return c; }
  if (s.indexOf('mesure:') === 0) { var m = latestMeasure(s.slice(7)); return m == null ? null : cmToDisp(m); }
  if (s.indexOf('exo:') === 0) { var h = exoHistory(s.slice(4)); if (!h.length) return null; return kgToDisp(Math.max.apply(null, h.map(function (x) { return x.top; }))); }
  return null;
}
function goalPct(g) {
  var a = g.init, b = g.cible, c = g.actuel;
  if (!isNum(a) || !isNum(b) || !isNum(c)) return 0;
  if (a === b) return c === b ? 100 : 0;
  return clamp((c - a) / (b - a) * 100, 0, 100);
}
function syncGoals() {
  var ch = false, t = today();
  db.goals.forEach(function (g) {
    if (g.statut !== 'actif' || !g.source || g.source === 'manuel') return;
    var v = goalCurrent(g); if (v == null || !isFinite(v)) return;
    var r = round(v, 2); if (g.actuel !== r) { g.actuel = r; ch = true; }
    var h = g.historique || (g.historique = []), last = h[h.length - 1];
    if (!last || last.date !== t) { h.push({ date: t, val: r }); ch = true; } else if (last.val !== r) { last.val = r; ch = true; }
  });
  if (ch) save();
}
function goalsGlobalProgress() {
  var gs = db.goals.filter(function (g) { return g.statut === 'actif' || g.statut === 'termine'; });
  return gs.length ? avg(gs.map(goalPct)) : null;
}
