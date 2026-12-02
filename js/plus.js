'use strict';
/* ============ Rappels, sauvegarde, cardio, eau, sommeil, décharge, calories adaptatives ============ */
var Plus = {
  /* ----- Sauvegarde : rappel d'export ----- */
  records: function () { return db.weights.length + db.sessions.length + db.nutrition.length + db.measures.length; },
  backupBanner: function () {
    var p = db.profile, t = today(); if (Plus.records() < 5) return '';
    var last = p.lastExport || '', days = last ? Math.round((parseYmd(t) - parseYmd(last)) / 86400000) : 999;
    if (days < 14 || (p.bkSnooze && p.bkSnooze > t)) return '';
    return '<div class="banner"><div><b>Pense à sauvegarder tes données</b><br><small>' + (last ? 'Dernière sauvegarde il y a ' + days + ' jours.' : 'Tu n’as encore jamais exporté de sauvegarde.') + ' Tout est stocké sur cet appareil : un cache vidé ou un changement de téléphone efface tout.</small></div><div class="row">' + btn('Sauvegarder', 'set.export', { cls: 'primary sm' }) + btn('Plus tard', 'plus.bksnooze', { cls: 'sm' }) + '</div></div>';
  },
  /* ----- Rappels du tableau de bord ----- */
  weighBanner: function () {
    var d = dailyWeights(), t = today(); if (!d.length) return '';
    var last = d[d.length - 1].date, n = Math.round((parseYmd(t) - parseYmd(last)) / 86400000);
    if (n < 4 || (db.profile.wSnooze && db.profile.wSnooze > t)) return '';
    return '<div class="banner"><div><b>Dernière pesée il y a ' + n + ' jours</b><br><small>Une pesée régulière rend la courbe et le calcul de tes besoins plus fiables.</small></div><div class="row">' + btn('Ajouter mon poids', 'q.poids', { cls: 'primary sm' }) + btn('Plus tard', 'plus.wsnooze', { cls: 'sm' }) + '</div></div>';
  },
  /* Semaine de décharge : 6 semaines de suite avec au moins 2 séances */
  deloadBanner: function () {
    var p = db.profile, t = today(); if (p.decSnooze && p.decSnooze > t) return '';
    var w = weekRange(t).from, i;
    for (i = 1; i <= 6; i++) { var f = addDays(w, -7 * i); if (sessionsIn(f, addDays(f, 6)).length < 2) return ''; }
    return '<div class="banner"><div><b>6 semaines d’entraînement d’affilée</b><br><small>Une semaine de décharge peut aider à récupérer : mêmes exercices, charges réduites de 10 à 20 % et une ou deux séries en moins. Rien d’obligatoire : si tu te sens en forme, continue.</small></div><div class="row">' + btn('Compris', 'plus.decsnooze', { cls: 'sm' }) + '</div></div>';
  },
  reminders: function () { return Plus.backupBanner() + Plus.weighBanner() + Plus.deloadBanner(); },

  /* ----- Eau, sommeil, cardio ----- */
  daily: function (d) { var o = db.daily || (db.daily = {}); return o[d] || (o[d] = {}); },
  eauGoal: function () { return db.profile.eauMl || Math.round((weightNow() || 70) * 35 / 100) * 100; },
  METS: { 'Marche': 3.5, 'Course': 9, 'Vélo': 7, 'Natation': 7, 'Rameur': 7, 'Elliptique': 5, 'Corde à sauter': 11, 'HIIT': 8 },
  kcalCardio: function (type, min) { return Math.round((Plus.METS[type] || 6) * (weightNow() || 70) * min / 60); },
  activityCards: function () {
    var t = today(), d = (db.daily && db.daily[t]) || {}, goal = Plus.eauGoal(), eau = d.eau || 0, h = '';
    var slp = [];
    for (var i = 0; i < 7; i++) { var x = db.daily && db.daily[addDays(t, -i)]; if (x && x.sommeil) slp.push(x.sommeil); }
    h += card('Eau',
      '<div class="row sb"><b style="font-size:1.4rem">' + fmtN(eau / 1000, 2) + ' L</b><span class="muted">objectif ' + fmtN(goal / 1000, 1) + ' L</span></div>' + progressBar(Math.min(100, eau / goal * 100), { cls: 'blue' }) +
      '<div class="row" style="margin-top:10px">' + btn('+ 250 ml', 'plus.eau', { cls: 'sm', data: { v: 250 } }) + btn('+ 500 ml', 'plus.eau', { cls: 'sm', data: { v: 500 } }) + btn('− 250 ml', 'plus.eau', { cls: 'sm', data: { v: -250 } }) + '</div><div class="note">Objectif indicatif : environ 35 ml par kg de poids. Il varie avec la chaleur et l’effort.</div>');
    h += card('Sommeil',
      '<div class="row sb"><span>Nuit dernière</span><b>' + (d.sommeil ? fmtN(d.sommeil, 1) + ' h' : '—') + '</b></div><div class="chips" style="margin-top:8px">' + [5, 6, 6.5, 7, 7.5, 8, 9].map(function (v) { return '<button type="button" class="chip ' + (d.sommeil === v ? 'on' : '') + '" data-act="plus.sommeil" data-v="' + v + '">' + String(v).replace('.', ',') + ' h</button>'; }).join('') + '</div>' +
      (slp.length ? '<div class="note">Moyenne sur ' + slp.length + ' nuit(s) : ' + fmtN(avg(slp), 1) + ' h. Beaucoup de pratiquants visent 7 à 9 h.</div>' : ''));
    var cs = (db.cardio || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }), wk = weekRange(t), mins = sum(cs.filter(function (c) { return c.date >= wk.from && c.date <= wk.to; }).map(function (c) { return c.min; }));
    h += card('Cardio', '<div class="row sb"><span class="muted">Cette semaine</span><b>' + mins + ' min</b></div><div class="mt">' + btn('Ajouter une séance de cardio', 'plus.cardio', { icon: 'plus', cls: 'sm primary' }) + '</div>' +
      (cs.length ? cs.slice(0, 8).map(function (c) { return '<div class="list-i"><div class="grow"><b>' + esc(c.type) + '</b><small>' + fmtDate(c.date, 'short') + ' · ' + c.min + ' min' + (c.km ? ' · ' + fmtN(c.km, 1) + ' km' : '') + ' · ≈ ' + c.kcal + ' kcal</small></div>' + ibtn('trash', 'plus.cardiodel', c.id, { title: 'Supprimer', cls: 'danger' }) + '</div>'; }).join('') : '<p class="muted">Aucune séance enregistrée.</p>') + '<div class="note">Calories estimées avec une valeur moyenne par activité et ton poids : ordre de grandeur seulement.</div>');
    return h;
  },

  /* ----- Calories adaptatives ----- */
  adaptive: function () {
    var t = today(), from = addDays(t, -28), w = dailyWeights().filter(function (x) { return x.date >= from; }), days = {};
    db.nutrition.forEach(function (n) { if (n.date >= from && n.date <= t) days[n.date] = (days[n.date] || 0) + n.kcal; });
    var logged = Object.keys(days).filter(function (d) { return days[d] >= 800 && d < t; });
    if (w.length < 4 || logged.length < 14 || parseYmd(w[w.length - 1].date) - parseYmd(w[0].date) < 14 * 86400000) return { ok: false, w: w.length, n: logged.length };
    var x0 = parseYmd(w[0].date), xs = w.map(function (p) { return (parseYmd(p.date) - x0) / 86400000; }), ys = w.map(function (p) { return p.kg; });
    var mx = avg(xs), my = avg(ys), num_ = 0, den = 0; xs.forEach(function (x, i) { num_ += (x - mx) * (ys[i] - my); den += (x - mx) * (x - mx); });
    var slope = den ? num_ / den : 0, intake = avg(logged.map(function (d) { return days[d]; }));
    return { ok: true, tdee: Math.round(intake - slope * 7700), intake: Math.round(intake), slope: slope * 7, n: logged.length };
  },
  adaptiveCard: function () {
    var a = Plus.adaptive(), p = db.profile, adj = (typeof Calc !== 'undefined' && Calc.ADJ[p.objectif]) || 0;
    if (!a.ok) return card('Calories adaptées à ton corps', '<p class="muted">Il faut au moins 4 pesées sur 2 semaines et 14 jours de repas saisis (sur les 4 dernières semaines). Tu en as ' + a.w + ' pesée(s) et ' + a.n + ' jour(s) de repas. Avec ces données, l’appli estimera ta dépense réelle.</p>');
    var target = Math.round(a.tdee * (1 + adj / 100) / 10) * 10;
    return card('Calories adaptées à ton corps', '<div class="list-i"><div class="grow"><b>Dépense estimée : ' + a.tdee + ' kcal/jour</b><small>Moyenne mangée ' + a.intake + ' kcal sur ' + a.n + ' jours, poids ' + (a.slope >= 0 ? '+' : '') + fmtN(kgToDisp(a.slope), 2) + ' ' + wUnit() + ' par semaine</small></div></div>' +
      '<div class="note">Cible suggérée pour ton objectif (' + (adj >= 0 ? '+' : '') + adj + ' %) : <b>' + target + ' kcal</b>' + (p.kcal ? ' (actuellement ' + p.kcal + ')' : '') + '. Estimation basée sur 7 700 kcal par kg de poids, précise seulement si tu saisis tout ce que tu manges.</div>' +
      '<div class="mt">' + btn('Appliquer cette cible', 'plus.adapt', { cls: 'sm', data: { v: target } }) + '</div>');
  },

  /* ----- Rappels (notifications locales, application Android) ----- */
  remindDefaults: function () { var r = db.profile.rappels || (db.profile.rappels = { on: false, pesee: '08:00', seance: '18:00', eau: '15:00', backup: true }); return r; },
  LN: function () { try { return window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() ? (Capacitor.Plugins.LocalNotifications || Capacitor.registerPlugin('LocalNotifications')) : null; } catch (e) { return null; } },
  schedule: function () {
    var LN = Plus.LN(), r = Plus.remindDefaults(); if (!LN) return Promise.resolve(false);
    var hm = function (s) { var p = String(s || '').split(':'); return { hour: +p[0] || 0, minute: +p[1] || 0 }; };
    var list = [];
    if (r.on) {
      if (r.pesee) list.push({ id: 101, title: 'Pesée', body: 'Pèse-toi au réveil pour garder la courbe fiable.', schedule: { on: hm(r.pesee), allowWhileIdle: true } });
      if (r.seance) list.push({ id: 102, title: 'Séance', body: 'C’est l’heure de ta séance.', schedule: { on: hm(r.seance), allowWhileIdle: true } });
      if (r.eau) list.push({ id: 103, title: 'Hydratation', body: 'Pense à boire un verre d’eau.', schedule: { on: hm(r.eau), allowWhileIdle: true } });
      if (r.backup) { var b = hm('10:00'); b.weekday = 1; list.push({ id: 104, title: 'Sauvegarde', body: 'Exporte une sauvegarde de tes données (Réglages).', schedule: { on: b, allowWhileIdle: true } }); }
    }
    return Promise.resolve(LN.cancel({ notifications: [101, 102, 103, 104].map(function (i) { return { id: i }; }) })).catch(function () { }).then(function () {
      if (!list.length) return true;
      return Promise.resolve(LN.requestPermissions()).then(function (p) { if (p && p.display && p.display !== 'granted') throw new Error('notifications refusées'); return LN.schedule({ notifications: list }); }).then(function () { return true; });
    });
  },
  remindCard: function () {
    var r = Plus.remindDefaults(), native = !!Plus.LN();
    if (!native) return card('Rappels', '<p class="muted mb0">Les rappels (pesée, séance, eau, sauvegarde) sont disponibles dans l’application Android. Dans le navigateur, l’appli te les affiche en bandeau sur le tableau de bord à l’ouverture.</p>');
    var row = function (k, lab) { return '<div class="list-i"><span class="grow">' + lab + '</span><input type="time" value="' + esc(r[k] || '') + '" data-chg="plus.rtime" data-k="' + k + '" style="width:auto"></div>'; };
    return card('Rappels', '<div class="chips" style="margin-bottom:8px"><button type="button" class="chip ' + (r.on ? 'on' : '') + '" data-act="plus.rtoggle">' + (r.on ? 'Rappels activés' : 'Activer les rappels') + '</button><button type="button" class="chip ' + (r.backup ? 'on' : '') + '" data-act="plus.rbackup">Sauvegarde chaque dimanche</button></div>' + row('pesee', 'Pesée') + row('seance', 'Séance') + row('eau', 'Eau') + '<p class="muted" style="font-size:12.5px;margin-bottom:0">Efface l’heure pour couper un rappel. Les notifications Android demandent ton autorisation.</p>');
  }
};
App.act['plus.bksnooze'] = function () { db.profile.bkSnooze = addDays(today(), 7); save(); render(); };
App.act['plus.wsnooze'] = function () { db.profile.wSnooze = addDays(today(), 3); save(); render(); };
App.act['plus.decsnooze'] = function () { db.profile.decSnooze = addDays(today(), 21); save(); render(); };
App.act['plus.eau'] = function (el) { var d = Plus.daily(today()); d.eau = Math.max(0, (d.eau || 0) + Number(el.dataset.v)); save(); render(); };
App.act['plus.sommeil'] = function (el) { var d = Plus.daily(today()), v = Number(el.dataset.v); d.sommeil = d.sommeil === v ? 0 : v; save(); render(); };
App.act['plus.cardio'] = function () {
  modalForm({
    title: 'Séance de cardio', fields: [{ name: 'date', label: 'Jour', type: 'date', required: true, value: today(), w: 'half' }, { name: 'type', label: 'Activité', type: 'select', options: Object.keys(Plus.METS).map(function (k) { return [k, k]; }), value: 'Course', w: 'half' }, { name: 'duree', label: 'Durée', type: 'number', int: true, min: 1, max: 600, suffix: 'min', required: true, w: 'half' }, { name: 'km', label: 'Distance (facultatif)', type: 'number', min: 0, max: 500, suffix: 'km', w: 'half' }],
    onSubmit: function (v) {
      if (v.date > today()) return 'La date ne peut pas être dans le futur';
      (db.cardio = db.cardio || []).push({ id: uid(), date: v.date, type: v.type, min: Math.round(v.duree), km: v.km != null ? round(v.km, 2) : 0, kcal: Plus.kcalCardio(v.type, v.duree) });
      save(); render(); toast('Cardio enregistré', 'ok');
    }
  });
};
App.act['plus.cardiodel'] = function (el) { db.cardio = (db.cardio || []).filter(function (c) { return c.id !== el.dataset.id; }); save(); render(); };
App.act['plus.adapt'] = function (el) {
  var p = db.profile, kcal = Number(el.dataset.v), lip = p.lip || Math.round(kcal * 0.28 / 9);
  p.kcal = kcal; if (p.prot) { p.lip = lip; p.gluc = Math.max(0, Math.round((kcal - p.prot * 4 - lip * 9) / 4)); }
  save(); render(); toast('Cible mise à jour : ' + kcal + ' kcal', 'ok');
};
App.act['plus.rtoggle'] = function () { var r = Plus.remindDefaults(); r.on = !r.on; save(); Plus.schedule().then(function () { toast(r.on ? 'Rappels activés' : 'Rappels coupés', 'ok'); }, function (e) { r.on = false; save(); toast('Rappels impossibles : ' + e.message, 'err'); }).then(render); };
App.act['plus.rbackup'] = function () { var r = Plus.remindDefaults(); r.backup = !r.backup; save(); Plus.schedule().then(render, render); };
App.chg['plus.rtime'] = function (el) { var r = Plus.remindDefaults(); r[el.dataset.k] = el.value; save(); Plus.schedule().then(function () { toast('Rappel enregistré', 'ok'); }, function (e) { toast('Rappels impossibles : ' + e.message, 'err'); }); };
App.act['sess.type'] = function (el) { var s = db.currentSession.exos[+el.dataset.e].sets[+el.dataset.s]; s.t = !s.t ? 'f' : s.t === 'f' ? 'd' : ''; if (!s.t) delete s.t; save(); render(); };
