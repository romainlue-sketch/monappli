'use strict';
/* ============ Entraînement ============ */
var Training = {
  prog: function (id) { return db.programs.filter(function (p) { return p.id === id; })[0]; },
  day: function (p, did) { return p ? p.days.filter(function (d) { return d.id === did; })[0] : null; },
  exo: function (id) { return db.exercises.filter(function (e) { return e.id === id; })[0]; },
  exoOptions: function () {
    return GROUPES.map(function (g) { return { group: g, items: db.exercises.filter(function (e) { return e.groupe === g; }).sort(function (a, b) { return a.nom.localeCompare(b.nom, 'fr'); }).map(function (e) { return [e.id, e.nom]; }) }; }).filter(function (o) { return o.items.length; });
  },
  thumb: function (ex, g) { if (ex && ex.img) return '<img class="exo-img" src="' + ex.img + '" alt="">'; return '<div class="exo-ph" style="--c:' + groupColor(g || (ex && ex.groupe)) + '">' + icon('dumbbell', 20) + '</div>'; },
  weekCount: function () { var w = weekRange(today()); return sessionsIn(w.from, w.to).length; },

  /* ----- programmes ----- */
  listHtml: function () {
    var order = { actif: 0, termine: 1, archive: 2 };
    var list = db.programs.slice().sort(function (a, b) { return (order[a.statut] - order[b.statut]) || (a.debut < b.debut ? 1 : -1); });
    if (!list.length) return card('', emptyState('Aucun programme. Crée ton premier programme (prise de masse, sèche, recomposition ou personnalisé), puis ajoute-y tes journées et tes exercices.', btn('Créer un programme', 'tr.newprog', { cls: 'primary', icon: 'plus' })));
    return list.map(function (p) {
      var n = db.sessions.filter(function (s) { return s.programId === p.id; }).length;
      return card('<a href="#/training/prog/' + p.id + '">' + esc(p.nom) + '</a>', '<div class="chips" style="margin-bottom:8px"><span class="badge">' + esc(lookup(PROG_TYPES, p.type)) + '</span><span class="badge ' + (p.statut === 'actif' ? 'ok' : '') + '">' + esc(lookup(PROG_STATUS, p.statut)) + '</span></div><p class="muted" style="margin-bottom:4px">' + fmtDate(p.debut) + (p.fin ? ' → ' + fmtDate(p.fin) : ' → sans date de fin') + ' · ' + p.seancesSem + ' séance(s) par semaine · ' + p.days.length + ' journée(s) · ' + n + ' séance(s) réalisée(s)</p>' + (p.objectif ? '<p style="margin-bottom:4px"><b>Objectif :</b> ' + esc(p.objectif) + '</p>' : '') + (p.desc ? '<p class="muted">' + esc(p.desc) + '</p>' : ''), { right: '<a class="btn sm" href="#/training/prog/' + p.id + '">Ouvrir</a>' + ibtn('edit', 'tr.editprog', p.id, { title: 'Modifier' }) + ibtn('trash', 'tr.delprog', p.id, { title: 'Supprimer', cls: 'danger' }) });
    }).join('');
  },
  progModal: function (id) {
    var p = id ? Training.prog(id) : null;
    modalForm({
      title: p ? 'Modifier le programme' : 'Nouveau programme',
      fields: [{ name: 'nom', label: 'Nom du programme', type: 'text', required: true, value: p ? p.nom : '' }, { name: 'type', label: 'Type', type: 'select', options: PROG_TYPES, value: p ? p.type : 'perso', w: 'half' }, { name: 'statut', label: 'Statut', type: 'select', options: PROG_STATUS, value: p ? p.statut : 'actif', w: 'half' }, { name: 'debut', label: 'Date de début', type: 'date', required: true, value: p ? p.debut : today(), w: 'half' }, { name: 'fin', label: 'Date de fin (facultatif)', type: 'date', value: p ? p.fin : '', w: 'half' }, { name: 'seancesSem', label: 'Séances par semaine', type: 'number', int: true, min: 1, max: 14, required: true, value: p ? p.seancesSem : (db.profile.seancesSemaine || 4), w: 'half' }, { name: 'objectif', label: 'Objectif', type: 'text', value: p ? p.objectif : '', w: 'half' }, { name: 'desc', label: 'Description', type: 'textarea', value: p ? p.desc : '' }],
      onSubmit: function (v) {
        if (v.fin && v.fin < v.debut) return 'La date de fin doit être après la date de début';
        var d = { nom: v.nom, type: v.type, statut: v.statut, debut: v.debut, fin: v.fin || '', seancesSem: Math.round(v.seancesSem), objectif: v.objectif, desc: v.desc };
        if (p) Object.assign(p, d); else { p = Object.assign({ id: uid(), days: [] }, d); db.programs.push(p); }
        save(); toast('Programme enregistré', 'ok'); if (!id) go('training/prog/' + p.id); else render();
      }
    });
  },
  progHtml: function (id) {
    var p = Training.prog(id);
    if (!p) return card('Programme introuvable', emptyState('Ce programme n’existe plus.', '<a class="btn" href="#/training">Retour aux programmes</a>'));
    var head = card(esc(p.nom), '<div class="chips" style="margin-bottom:8px"><span class="badge">' + esc(lookup(PROG_TYPES, p.type)) + '</span><span class="badge ' + (p.statut === 'actif' ? 'ok' : '') + '">' + esc(lookup(PROG_STATUS, p.statut)) + '</span></div><p class="muted" style="margin-bottom:4px">' + fmtDate(p.debut) + (p.fin ? ' → ' + fmtDate(p.fin) : '') + ' · ' + p.seancesSem + ' séance(s) par semaine</p>' + (p.objectif ? '<p style="margin-bottom:4px"><b>Objectif :</b> ' + esc(p.objectif) + '</p>' : '') + (p.desc ? '<p class="muted">' + esc(p.desc) + '</p>' : ''), { right: '<a class="btn sm" href="#/training">Retour</a>' + btn('Modifier', 'tr.editprog', { cls: 'sm', icon: 'edit', data: { id: p.id } }) + btn('Ajouter une journée', 'tr.newday', { cls: 'sm primary', icon: 'plus', data: { p: p.id } }) });
    var days = p.days.length ? p.days.map(function (d, di) {
      var rows = d.exos.length ? d.exos.map(function (x, xi) {
        var ex = Training.exo(x.exoId), nom = ex ? ex.nom : (x.nom || 'Exercice supprimé');
        return '<div class="list-i">' + Training.thumb(ex, x.groupe) + '<div class="grow"><b>' + (xi + 1) + '. ' + esc(nom) + '</b><small>' + x.series + ' × ' + (x.repsMax && x.repsMax > x.reps ? x.reps + '–' + x.repsMax : x.reps) + (x.kg ? ' · ' + fmtW(x.kg) : '') + (x.repos ? ' · repos ' + x.repos + ' s' : '') + (x.note ? ' · ' + esc(x.note) : '') + '</small></div>' +
          ibtn('up', 'tr.movexo', null, { title: 'Monter', data: { p: p.id, d: d.id, e: x.id, dir: -1 } }) + ibtn('down', 'tr.movexo', null, { title: 'Descendre', data: { p: p.id, d: d.id, e: x.id, dir: 1 } }) + ibtn('edit', 'tr.editexo', null, { title: 'Modifier', data: { p: p.id, d: d.id, e: x.id } }) + ibtn('trash', 'tr.delexo', null, { title: 'Retirer', cls: 'danger', data: { p: p.id, d: d.id, e: x.id } }) + '</div>';
      }).join('') : '<p class="muted">Aucun exercice dans cette journée.</p>';
      return card(esc(d.nom) + ' <span class="badge">' + esc(d.groupe || '') + '</span>', rows + '<div class="mt row">' + btn('Ajouter un exercice', 'tr.newexo', { cls: 'sm', icon: 'plus', data: { p: p.id, d: d.id } }) + '</div>', { right: ibtn('up', 'tr.moveday', null, { title: 'Monter', data: { p: p.id, d: d.id, dir: -1 } }) + ibtn('down', 'tr.moveday', null, { title: 'Descendre', data: { p: p.id, d: d.id, dir: 1 } }) + ibtn('edit', 'tr.editday', null, { title: 'Modifier', data: { p: p.id, d: d.id } }) + ibtn('trash', 'tr.delday', null, { title: 'Supprimer', cls: 'danger', data: { p: p.id, d: d.id } }) + btn('Démarrer', 'tr.start', { cls: 'sm primary', icon: 'play', data: { p: p.id, d: d.id } }) });
    }).join('') : card('', emptyState('Aucune journée d’entraînement. Ajoute par exemple « Haut du corps », « Jambes » ou « Push ».', btn('Ajouter une journée', 'tr.newday', { cls: 'primary', icon: 'plus', data: { p: p.id } })));
    return head + days;
  },
  dayModal: function (pid, did) {
    var p = Training.prog(pid), d = did ? Training.day(p, did) : null; if (!p) return;
    var groups = GROUPES.concat(['Corps entier', 'Haut du corps', 'Bas du corps', 'Autre']).map(function (g) { return [g, g]; });
    modalForm({ title: d ? 'Modifier la journée' : 'Nouvelle journée', fields: [{ name: 'nom', label: 'Nom de la séance', type: 'text', required: true, value: d ? d.nom : '', placeholder: 'Ex. Push, Jambes, Haut du corps' }, { name: 'groupe', label: 'Groupe musculaire', type: 'select', options: groups, value: d ? d.groupe : 'Pectoraux' }], onSubmit: function (v) { if (d) { d.nom = v.nom; d.groupe = v.groupe; } else p.days.push({ id: uid(), nom: v.nom, groupe: v.groupe, exos: [] }); save(); render(); } });
  },
  exoModal: function (pid, did, eid, preset) {
    var p = Training.prog(pid), d = Training.day(p, did); if (!d) return;
    var x = eid ? d.exos.filter(function (e) { return e.id === eid; })[0] : null, opts = Training.exoOptions();
    if (!opts.length) { toast('Crée d’abord un exercice dans l’onglet Exercices', 'err'); return; }
    var sel = preset || (x ? x.exoId : opts[0].items[0][0]);
    modalForm({
      title: x ? 'Modifier l’exercice' : 'Ajouter un exercice', fields: [{ name: 'exoId', label: 'Exercice', type: 'select', options: opts, value: sel }, { name: 'series', label: 'Séries', type: 'number', int: true, min: 1, max: 20, required: true, value: x ? x.series : 3, w: 'half' }, { name: 'reps', label: 'Répétitions (min)', type: 'number', int: true, min: 1, max: 200, required: true, value: x ? x.reps : 10, w: 'half' }, { name: 'repsMax', label: 'Répétitions max (facultatif)', type: 'number', int: true, min: 1, max: 200, value: x && x.repsMax ? x.repsMax : '', w: 'half', hint: 'Fourchette pour la double progression' }, { name: 'kg', label: 'Poids', type: 'number', min: 0, suffix: wUnit(), value: x && x.kg ? dispW(x.kg, 2) : '', w: 'half', hint: 'Laisse vide pour le poids du corps' }, { name: 'repos', label: 'Repos entre séries', type: 'number', int: true, min: 0, max: 900, suffix: 's', value: x ? x.repos : 90, w: 'half' }, { name: 'note', label: 'Commentaires', type: 'textarea', rows: 2, value: x ? x.note : '' }],
      extraBtn: '<button type="button" class="btn ghost" id="new-exo-btn">Nouvel exercice</button>',
      onSubmit: function (v) {
        var ex = Training.exo(v.exoId), rec = { exoId: v.exoId, nom: ex ? ex.nom : '', groupe: ex ? ex.groupe : '', series: Math.round(v.series), reps: Math.round(v.reps), repsMax: v.repsMax != null && v.repsMax > v.reps ? Math.round(v.repsMax) : 0, kg: v.kg != null ? round(dispToKg(v.kg), 3) : 0, repos: v.repos != null ? Math.round(v.repos) : 90, note: v.note || '' };
        if (x) Object.assign(x, rec); else d.exos.push(Object.assign({ id: uid() }, rec));
        save(); render(); toast('Exercice enregistré', 'ok');
      }
    });
    var b = $('#new-exo-btn'); if (b) b.onclick = function () { Training.exerciseModal(null, function (newId) { Training.exoModal(pid, did, eid, newId); }); };
  },
  move: function (arr, id, dir) { var i = -1; arr.forEach(function (x, k) { if (x.id === id) i = k; }); var j = i + dir; if (i < 0 || j < 0 || j >= arr.length) return false; var t = arr[i]; arr[i] = arr[j]; arr[j] = t; return true; },

  /* ----- séance en cours ----- */
  buildFromDay: function (p, d) {
    return { id: uid(), date: today(), programId: p.id, dayId: d.id, nom: p.nom + ' · ' + d.nom, debut: Date.now(), exos: d.exos.map(function (x) { var ex = Training.exo(x.exoId), sets = []; for (var i = 0; i < x.series; i++) sets.push({ reps: x.reps, kg: x.kg || 0, done: false }); return { exoId: x.exoId, nom: ex ? ex.nom : x.nom, groupe: ex ? ex.groupe : x.groupe, repos: x.repos == null ? 90 : x.repos, repsMax: x.repsMax || 0, note: x.note || '', sets: sets }; }) };
  },
  start: function (pid, did) {
    if (db.currentSession) { toast('Une séance est déjà en cours', 'err'); go('training/seance'); return; }
    var p = Training.prog(pid), d = Training.day(p, did); if (!d) return;
    if (!d.exos.length) { toast('Ajoute au moins un exercice à cette journée', 'err'); return; }
    db.currentSession = Training.buildFromDay(p, d); save(); unlockAudio(); go('training/seance'); toast('Séance démarrée', 'ok');
  },
  sessionHtml: function () {
    var cs = db.currentSession;
    if (!cs) {
      var acts = db.programs.filter(function (p) { return p.statut === 'actif' && p.days.length; });
      var progs = acts.length ? acts.map(function (p) { return card(esc(p.nom), p.days.map(function (d) { return '<div class="list-i"><div class="grow"><b>' + esc(d.nom) + '</b><small>' + esc(d.groupe || '') + ' · ' + d.exos.length + ' exercice(s)</small></div>' + btn('Démarrer', 'tr.start', { cls: 'sm primary', icon: 'play', data: { p: p.id, d: d.id } }) + '</div>'; }).join('')); }).join('') : card('', emptyState('Aucun programme actif avec des journées. Crée un programme pour lancer une séance en un clic, ou démarre une séance libre ci-dessous.', btn('Créer un programme', 'tr.newprog', { cls: 'primary', icon: 'plus' })));
      var free = card('Séance libre', '<form class="inline-form" data-submit="sess.free"><div class="fld wide"><label>Nom de la séance</label><input name="nom" value="Séance libre" autocomplete="off"></div><div class="fld"><button class="btn block">' + icon('play', 16) + ' Démarrer</button></div></form>');
      return progs + free;
    }
    var vol = sessionVolume(cs), done = cs.exos.reduce(function (n, e) { return n + e.sets.filter(function (s) { return s.done; }).length; }, 0), total = cs.exos.reduce(function (n, e) { return n + e.sets.length; }, 0), u = wUnit();
    var bar = '<div class="sess-bar"><div class="row sb"><div><b>' + esc(cs.nom) + '</b><br><small>' + icon('timer', 12) + ' <span id="sess-elapsed">' + fmtDur((Date.now() - cs.debut) / 1000) + '</span> · <span id="sess-meta">' + done + '/' + total + ' séries · volume ' + fmtN(kgToDisp(vol), 0) + ' ' + u + '</span></small></div><div class="row">' + btn('Terminer', 'sess.finish', { cls: 'primary sm', icon: 'flag' }) + btn('Annuler', 'sess.cancel', { cls: 'danger sm' }) + '</div></div></div>';
    var cards = cs.exos.map(function (e, ei) {
      var h = exoHistory(exoKey(e)), last = h[h.length - 1];
      var prev = last ? '<div class="prev">Dernière fois (' + fmtDate(last.date, 'short') + ') : ' + last.sets.map(function (s) { return s.reps + '×' + fmtN(kgToDisp(s.kg), 1); }).join(' · ') + ' <a href="#" data-act="sess.copylast" data-e="' + ei + '" style="color:var(--accent)">Reprendre</a></div>' + (Corps.progression(e, last) ? '<div class="prog-tip">' + icon('trend', 14) + ' ' + Corps.progression(e, last) + '</div>' : '') : '<div class="prev">Première fois sur cet exercice.</div>';
      var rows = '<div class="set-row hd"><span>Série</span><span style="text-align:center">Reps</span><span style="text-align:center">Poids (' + u + ')</span><span style="text-align:center">RIR</span><span></span><span></span></div>' + e.sets.map(function (s, si) {
        return '<div class="set-row ' + (s.done ? 'done' : '') + '"><b' + (s.w ? '' : ' data-act="sess.type" data-e="' + ei + '" data-s="' + si + '" title="Toucher : échec ou dégressive" style="cursor:pointer"') + '>' + (s.w ? 'É' : s.t === 'f' ? 'F' : s.t === 'd' ? 'D' : si + 1) + '</b><input inputmode="numeric" value="' + (s.reps == null ? '' : s.reps) + '" data-chg="sess.set" data-e="' + ei + '" data-s="' + si + '" data-k="reps" aria-label="Répétitions"><input inputmode="decimal" value="' + (s.kg ? dispW(s.kg, 2) : 0) + '" data-chg="sess.set" data-e="' + ei + '" data-s="' + si + '" data-k="kg" aria-label="Poids"><input inputmode="numeric" placeholder="–" value="' + (s.rir == null ? '' : s.rir) + '" data-chg="sess.set" data-e="' + ei + '" data-s="' + si + '" data-k="rir" aria-label="Répétitions en réserve"><button type="button" class="icon-btn ' + (s.done ? 'on' : '') + '" data-act="sess.done" data-e="' + ei + '" data-s="' + si + '" aria-label="Valider la série" style="width:42px;height:38px">' + icon('check', 18) + '</button>' + ibtn('x', 'sess.delset', null, { title: 'Supprimer la série', data: { e: ei, s: si } }) + '</div>';
      }).join('');
      rows += '<div class="ss-l" style="display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:6px;font-size:12.5px"><a href="#" data-act="sess.warm" data-e="' + ei + '" style="color:var(--accent)">Ajouter l’échauffement</a><a href="#" data-act="sess.plates" data-e="' + ei + '" style="color:var(--accent)">Calculateur de disques</a>' + (ei < cs.exos.length - 1 ? '<a href="#" data-act="sess.ss" data-e="' + ei + '" style="color:var(--accent)">' + (e.ss ? '⚡ Superset avec le suivant (retirer)' : 'Lier en superset avec le suivant') + '</a>' : '') + '</div>';
      return '<div class="exo-card"><div class="row sb" style="margin-bottom:4px"><div class="row" style="flex-wrap:nowrap">' + Training.thumb(Training.exo(e.exoId), e.groupe) + '<div><b>' + esc(e.nom) + '</b><br><small>' + esc(e.groupe || '') + ' · repos ' + (e.repos || 0) + ' s</small></div></div><div class="row" style="flex-wrap:nowrap">' + ibtn('timer', 'sess.rest', null, { title: 'Temps de repos', data: { e: ei } }) + ibtn('trash', 'sess.delexo', null, { title: 'Retirer l’exercice', cls: 'danger', data: { e: ei } }) + '</div></div>' + (e.note ? '<div class="prev">Note : ' + esc(e.note) + '</div>' : '') + prev + rows + '<div class="mt">' + btn('Ajouter une série', 'sess.addset', { cls: 'sm', icon: 'plus', data: { e: ei } }) + '</div></div>';
    }).join('');
    return bar + (cards || card('', emptyState('Aucun exercice dans cette séance. Ajoute ton premier exercice.'))) + '<div class="mt">' + btn('Ajouter un exercice à la séance', 'sess.addexo', { icon: 'plus' }) + '</div>';
  },
  updateBar: function () {
    var cs = db.currentSession, el = $('#sess-meta'); if (!cs || !el) return;
    var done = cs.exos.reduce(function (n, e) { return n + e.sets.filter(function (s) { return s.done; }).length; }, 0), total = cs.exos.reduce(function (n, e) { return n + e.sets.length; }, 0);
    el.textContent = done + '/' + total + ' séries · volume ' + fmtN(kgToDisp(sessionVolume(cs)), 0) + ' ' + wUnit();
  },
  addExoToSession: function (presetId) {
    var opts = Training.exoOptions(); if (!opts.length) { toast('Aucun exercice dans la bibliothèque', 'err'); return; }
    modalForm({
      title: 'Ajouter un exercice', fields: [{ name: 'exoId', label: 'Exercice', type: 'select', options: opts, value: presetId || opts[0].items[0][0] }, { name: 'series', label: 'Séries', type: 'number', int: true, min: 1, max: 20, required: true, value: 3, w: 'half' }, { name: 'reps', label: 'Répétitions', type: 'number', int: true, min: 1, max: 200, required: true, value: 10, w: 'half' }, { name: 'kg', label: 'Poids', type: 'number', min: 0, suffix: wUnit(), w: 'half' }, { name: 'repos', label: 'Repos', type: 'number', int: true, min: 0, max: 900, suffix: 's', value: 90, w: 'half' }],
      extraBtn: '<button type="button" class="btn ghost" id="new-exo-btn">Nouvel exercice</button>',
      onSubmit: function (v) {
        var ex = Training.exo(v.exoId), h = ex ? exoHistory(v.exoId) : [], last = h[h.length - 1], sets = [];
        for (var i = 0; i < Math.round(v.series); i++) sets.push({ reps: Math.round(v.reps), kg: v.kg != null ? round(dispToKg(v.kg), 3) : (last ? last.top : 0), done: false });
        db.currentSession.exos.push({ exoId: v.exoId, nom: ex ? ex.nom : '', groupe: ex ? ex.groupe : '', repos: v.repos == null ? 90 : Math.round(v.repos), note: '', sets: sets }); save(); render();
      }
    });
    var b = $('#new-exo-btn'); if (b) b.onclick = function () { Training.exerciseModal(null, function (nid) { Training.addExoToSession(nid); }); };
  },
  prevSession: function (s) {
    var list = db.sessions.filter(function (x) { return x.id !== s.id && (x.date < s.date || (x.date === s.date && (x.debut || 0) < (s.debut || 0))) && (s.dayId ? x.dayId === s.dayId : x.nom === s.nom); });
    list.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (b.debut || 0) - (a.debut || 0); });
    return list[0] || null;
  },
  finish: function () {
    var cs = db.currentSession; if (!cs) return;
    var exos = cs.exos.map(function (e) { return { exoId: e.exoId, nom: e.nom, groupe: e.groupe, repos: e.repos, repsMax: e.repsMax || 0, note: e.note, sets: e.sets.filter(function (s) { return s.done && !s.w; }).map(function (s) { var o = { reps: s.reps || 0, kg: s.kg || 0, done: true }; if (isNum(s.rir)) o.rir = s.rir; if (s.t) o.t = s.t; return o; }) }; }).filter(function (e) { return e.sets.length; });
    if (!exos.length) { confirmBox('Aucune série n’a été validée. Abandonner cette séance ?', { ok: 'Abandonner', title: 'Séance vide' }).then(function (ok) { if (!ok) return; db.currentSession = null; save(); stopRest(); go('training'); }); return; }
    var prs = [];
    exos.forEach(function (e) {
      var h = exoHistory(exoKey(e)); if (!h.length) return;
      var pTop = Math.max.apply(null, h.map(function (x) { return x.top; })), pE = Math.max.apply(null, h.map(function (x) { return x.e1rm; }));
      var top = Math.max.apply(null, e.sets.map(function (s) { return s.kg; })), e1 = Math.max.apply(null, e.sets.map(function (s) { return s.kg * (1 + s.reps / 30); }));
      if (top > pTop) prs.push(e.nom + ' : nouvelle charge max ' + fmtW(top) + ' (avant ' + fmtW(pTop) + ')'); else if (e1 > pE + 0.01) prs.push(e.nom + ' : nouveau 1RM estimé ' + fmtW(e1) + ' (avant ' + fmtW(pE) + ')');
    });
    var sess = { id: uid(), date: cs.date, programId: cs.programId || '', dayId: cs.dayId || '', nom: cs.nom, debut: cs.debut, fin: Date.now(), duree: Math.max(1, Math.round((Date.now() - cs.debut) / 60000)), exos: exos, note: '' };
    var prev = Training.prevSession(sess), vol = sessionVolume(sess);
    db.sessions.push(sess); db.currentSession = null; save(); stopRest();
    var pv = prev ? sessionVolume(prev) : null;
    App.state.lastSessId = sess.id;
    openModal('<div class="dlg-b"><div class="grid g-tiles">' + tile('Durée', sess.duree + ' <small>min</small>') + tile('Séries', sessionSets(sess)) + tile('Volume', fmtN(kgToDisp(vol), 0) + ' <small>' + wUnit() + '</small>', pv ? signed((vol - pv) / (pv || 1) * 100, 1, '%') + ' vs séance précédente' : 'Première séance de ce type') + '</div>' + (prs.length ? '<h3 style="margin:8px 0">Records battus</h3>' + prs.map(function (p) { return '<div class="list-i"><span class="pos">' + icon('trend', 18) + '</span><span class="grow">' + esc(p) + '</span></div>'; }).join('') : '<p class="muted">Aucun record battu cette fois. La régularité fait la progression.</p>') + '</div><div class="dlg-b"><b>Comment te sens-tu ? (facultatif)</b><div class="chips" id="fb-f" style="margin-top:6px"><small class="muted" style="width:100%">Fatigue : 1 frais, 5 épuisé</small>' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="chip" data-act="sess.fb" data-k="fatigue" data-v="' + n + '">' + n + '</button>'; }).join('') + '</div><div class="chips" id="fb-d" style="margin-top:8px"><small class="muted" style="width:100%">Douleur pendant la séance</small>' + [['Aucune', 0], ['Gênante', 3], ['Forte', 5]].map(function (o) { return '<button type="button" class="chip" data-act="sess.fb" data-k="douleur" data-v="' + o[1] + '">' + o[0] + '</button>'; }).join('') + '</div></div><div class="dlg-b row" style="justify-content:flex-end"><a class="btn primary" href="#/training/historique" data-act="modal.close">Voir l’historique</a></div>', { title: 'Séance terminée', noFocus: true });
    go('training/historique');
  },

  /* ----- historique ----- */
  historyHtml: function () {
    if (!db.sessions.length) return card('', emptyState('Aucune séance enregistrée. Termine ta première séance pour la retrouver ici.', btn('Démarrer une séance', 'go', { cls: 'primary', icon: 'play', data: { to: 'training/seance' } })));
    var u = wUnit(), open = App.state.openSess || {};
    var list = db.sessions.slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (b.debut || 0) - (a.debut || 0); });
    return list.slice(0, 60).map(function (s) {
      var vol = sessionVolume(s), prev = Training.prevSession(s), pv = prev ? sessionVolume(prev) : null, d = pv ? (vol - pv) / (pv || 1) * 100 : null, isOpen = !!open[s.id];
      var body = isOpen ? s.exos.map(function (e) {
        var ph = null; if (prev) ph = (prev.exos || []).filter(function (x) { return exoKey(x) === exoKey(e); })[0];
        return '<div style="margin:10px 0"><b>' + esc(exoName(e)) + '</b> <small>' + esc(e.groupe || '') + '</small><div class="muted">' + e.sets.map(function (x, i) { return (i + 1) + ') ' + x.reps + ' × ' + fmtN(kgToDisp(x.kg), 1) + ' ' + u + (x.t === 'f' ? ' (échec)' : x.t === 'd' ? ' (dégressive)' : ''); }).join(' · ') + '</div>' + (ph ? '<small>Séance précédente : ' + ph.sets.map(function (x) { return x.reps + '×' + fmtN(kgToDisp(x.kg), 1); }).join(' · ') + '</small>' : '') + '</div>';
      }).join('') + '<div class="mt">' + btn('Supprimer la séance', 'sess.delhist', { cls: 'danger sm', icon: 'trash', data: { id: s.id } }) + '</div>' : '';
      return card(esc(s.nom), '<div class="row sb"><span class="muted">' + fmtDate(s.date, 'long') + ' · ' + (s.duree || '—') + ' min · ' + sessionSets(s) + ' séries · volume ' + fmtN(kgToDisp(vol), 0) + ' ' + u + '</span>' + (d != null ? '<span class="badge ' + (d >= 0 ? 'ok' : 'warn') + '">' + signed(d, 1, '%') + ' vs précédente</span>' : '') + '</div>' + body, { right: btn(isOpen ? 'Masquer' : 'Détails', 'sess.toggle', { cls: 'sm', data: { id: s.id } }) });
    }).join('') + (list.length > 60 ? '<p class="muted">Les 60 séances les plus récentes sont affichées.</p>' : '');
  },

  /* ----- records ----- */
  recordsHtml: function () {
    var recs = exoRecords(), u = wUnit();
    if (!recs.length) return card('', emptyState('Les records apparaissent après ta première séance terminée.'));
    var sel = App.state.recExo && recs.filter(function (r) { return r.key === App.state.recExo; })[0] ? App.state.recExo : recs[0].key, h = exoHistory(sel), cur = recs.filter(function (r) { return r.key === sel; })[0];
    var tbl = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Exercice</th><th class="r">Meilleure charge</th><th class="r">1RM estimé</th><th class="r">Meilleur volume (série)</th><th class="r">Séances</th></tr></thead><tbody>' + recs.map(function (r) { return '<tr data-act="rec.sel" data-k="' + esc(r.key) + '" style="cursor:pointer;' + (r.key === sel ? 'background:var(--accent-soft)' : '') + '"><td><b>' + esc(r.nom) + '</b></td><td class="r">' + r.bestKgReps + ' × ' + fmtN(kgToDisp(r.bestKg), 1) + ' ' + u + '<br><small>' + fmtDate(r.bestKgDate, 'short') + '</small></td><td class="r">' + fmtN(kgToDisp(r.best1rm), 1) + ' ' + u + '</td><td class="r">' + fmtN(kgToDisp(r.bestVol), 0) + ' ' + u + '</td><td class="r">' + r.n + '</td></tr>'; }).join('') + '</tbody></table></div><div class="note">Le 1RM est estimé avec la formule d’Epley (charge × (1 + répétitions ÷ 30)). C’est une estimation, plus fiable sous 10 répétitions.</div>';
    var wk = [], cur0 = weekRange(today()).from;
    for (var i = 11; i >= 0; i--) { var f = addDays(cur0, -7 * i); wk.push({ x: f, label: fmtDate(f, 'short'), title: 'Semaine du ' + fmtDate(f), y: round(kgToDisp(sum(sessionsIn(f, addDays(f, 6)).map(sessionVolume))), 0) }); }
    return card('Records personnels', tbl) +
      '<div class="grid g-2">' + card('Progression des charges · ' + esc(cur.nom), Charts.legend([['Charge max', 'var(--accent)'], ['1RM estimé', 'var(--blue)']]) + Charts.line({ h: 220, series: [{ name: 'Charge max', color: 'var(--accent)', points: h.map(function (x) { return { x: x.date, y: round(kgToDisp(x.top), 2) }; }) }, { name: '1RM estimé', color: 'var(--blue)', dash: '5 4', dots: false, points: h.map(function (x) { return { x: x.date, y: round(kgToDisp(x.e1rm), 1) }; }) }], valFmt: function (v) { return fmtN(v, 1) + ' ' + u; } })) +
      card('Volume par séance · ' + esc(cur.nom), Charts.bar({ h: 220, name: 'Volume', color: 'var(--accent)', items: h.map(function (x) { return { x: x.date, y: round(kgToDisp(x.vol), 0) }; }), valFmt: function (v) { return fmtN(v, 0) + ' ' + u; } })) + '</div><div style="height:14px"></div>' +
      card('Volume d’entraînement par semaine', Charts.bar({ h: 220, name: 'Volume', color: 'var(--accent)', items: wk, valFmt: function (v) { return fmtN(v, 0) + ' ' + u; } }) + '<div class="note">Volume = somme de (répétitions × charge) sur toutes les séries validées.</div>');
  },

  /* ----- exercices ----- */
  exoListHtml: function () {
    var q = (App.state.exoQ || '').toLowerCase(), g = App.state.exoG || '';
    var out = GROUPES.filter(function (x) { return !g || x === g; }).map(function (gr) {
      var l = db.exercises.filter(function (e) { return e.groupe === gr && (!q || e.nom.toLowerCase().indexOf(q) >= 0); }).sort(function (a, b) { return a.nom.localeCompare(b.nom, 'fr'); });
      if (!l.length) return '';
      return card('<span style="color:' + groupColor(gr) + '">●</span> ' + esc(gr) + ' <small>(' + l.length + ')</small>', l.map(function (e) { return '<div class="list-i">' + Training.thumb(e) + '<div class="grow"><b>' + esc(e.nom) + '</b>' + (e.note ? '<small>' + esc(e.note) + '</small>' : '') + '</div>' + (e.custom ? '<span class="badge">Perso</span>' : '') + ibtn('edit', 'exo.edit', e.id, { title: 'Modifier' }) + ibtn('trash', 'exo.del', e.id, { title: 'Supprimer', cls: 'danger' }) + '</div>'; }).join(''));
    }).join('');
    return out || card('', emptyState('Aucun exercice ne correspond.'));
  },
  exercisesHtml: function () {
    var g = App.state.exoG || '';
    return '<div class="row" style="margin-bottom:12px"><div style="flex:1;min-width:180px"><input type="search" placeholder="Rechercher un exercice" data-inp="exo.q" value="' + esc(App.state.exoQ || '') + '"></div>' + btn('Rétablir les exercices par défaut', 'exo.restore', { cls: 'sm', icon: 'repeat' }) + '</div><div class="chips" style="margin-bottom:12px"><button type="button" class="chip ' + (!g ? 'on' : '') + '" data-act="exo.group" data-g="">Tous</button>' + GROUPES.map(function (x) { return '<button type="button" class="chip ' + (g === x ? 'on' : '') + '" data-act="exo.group" data-g="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div><div id="exo-list">' + Training.exoListHtml() + '</div>';
  },
  libRows: function () {
    var st = App.state, l = Catalogue.search(st.libQ, st.libG, st.libE, st.libU), n = st.libN || 40, mine = Sante.mine();
    var head = '<p class="muted" style="margin:0 0 8px">' + l.length + ' exercice(s)' + (l.length ? '' : ' : aucun ne correspond') + '</p>';
    var rows = l.slice(0, n).map(function (e) {
      var has = Catalogue.inMine(e), warn = Sante.tags(e.nom).filter(function (t) { return mine.indexOf(t) >= 0; });
      return '<div class="list-i"><div class="grow"><b>' + esc(e.nom) + '</b><small>' + esc(e.groupe) + ' · ' + esc(Catalogue.eqLabel(e.eq)) + (e.uni ? ' · unilatéral' : '') + (e.adv ? ' · avancé' : '') + (warn.length ? ' · sollicite : ' + warn.map(Sante.label).join(', ') : '') + '</small></div>' + (has ? '<span class="badge ok">Ajouté</span>' : btn('Ajouter', 'lib.add', { cls: 'sm', data: { n: e.nom, g: e.groupe } })) + '</div>';
    }).join('');
    var more = l.length > n ? '<div style="text-align:center;margin-top:10px">' + btn('Afficher plus (' + (l.length - n) + ')', 'lib.more', { cls: 'sm' }) + '</div>' : '';
    var all = l.length && l.length <= 60 && l.some(function (e) { return !Catalogue.inMine(e); }) ? '<div style="margin-top:10px">' + btn('Tout ajouter (' + l.filter(function (e) { return !Catalogue.inMine(e); }).length + ')', 'lib.addall', { cls: 'sm' }) + '</div>' : '';
    return head + card('', rows || emptyState('Aucun exercice ne correspond.')) + more + all;
  },
  libHtml: function () {
    var st = App.state, eqs = Object.keys(CAT_EQ);
    return '<p class="muted">Catalogue de ' + Catalogue.list.length + ' exercices (unilatéraux, poulie, machines, haltères, élastique, poids du corps). Ajoute à ta liste ceux que tu veux utiliser dans tes programmes. Les illustrations existent pour une partie seulement ; les autres affichent le schéma des muscles.</p>' +
      '<div class="row" style="margin-bottom:10px"><div style="flex:1;min-width:180px"><input type="search" placeholder="Ex. marteau, unilatéral, pupitre, poulie" data-inp="lib.q" value="' + esc(st.libQ || '') + '"></div></div>' +
      '<div class="chips" style="margin-bottom:8px"><button type="button" class="chip ' + (!st.libG ? 'on' : '') + '" data-act="lib.g" data-g="">Tous</button>' + GROUPES.map(function (x) { return '<button type="button" class="chip ' + (st.libG === x ? 'on' : '') + '" data-act="lib.g" data-g="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' +
      '<div class="chips" style="margin-bottom:12px"><button type="button" class="chip ' + (!st.libE ? 'on' : '') + '" data-act="lib.e" data-e="">Tout matériel</button>' + eqs.map(function (c) { return '<button type="button" class="chip ' + (st.libE === c ? 'on' : '') + '" data-act="lib.e" data-e="' + c + '">' + esc(CAT_EQ[c]) + '</button>'; }).join('') + '<button type="button" class="chip ' + (st.libU ? 'on' : '') + '" data-act="lib.u">Unilatéral</button></div>' +
      '<div id="lib-list">' + Training.libRows() + '</div>';
  },
  exerciseModal: function (id, after) {
    var e = id ? Training.exo(id) : null;
    modalForm({
      title: e ? 'Modifier l’exercice' : 'Nouvel exercice', fields: [{ name: 'nom', label: 'Nom', type: 'text', required: true, value: e ? e.nom : '' }, { name: 'groupe', label: 'Groupe musculaire ciblé', type: 'select', options: GROUPES.map(function (g) { return [g, g]; }), value: e ? e.groupe : (App.state.exoG || 'Pectoraux') }, { name: 'note', label: 'Commentaire (facultatif)', type: 'textarea', rows: 2, value: e ? e.note : '' }, { name: 'file', label: 'Image ou illustration (facultatif)', type: 'file' }].concat(e && e.img ? [{ name: 'rmimg', label: 'Retirer l’image actuelle', type: 'checkbox' }] : []),
      onSubmit: function (v) {
        if (db.exercises.some(function (x) { return x.id !== id && x.groupe === v.groupe && x.nom.toLowerCase() === v.nom.toLowerCase(); })) return 'Cet exercice existe déjà dans ce groupe';
        var apply = function (img) {
          var rec = e || { id: uid(), img: '', custom: true };
          rec.nom = v.nom; rec.groupe = v.groupe; rec.note = v.note || '';
          if (img) rec.img = img; else if (v.rmimg) rec.img = '';
          if (!e) db.exercises.push(rec);
          db.programs.forEach(function (p) { p.days.forEach(function (d) { d.exos.forEach(function (x) { if (x.exoId === rec.id) { x.nom = rec.nom; x.groupe = rec.groupe; } }); }); });
          save(); render(); toast('Exercice enregistré', 'ok'); if (after) setTimeout(function () { after(rec.id); }, 0);
        };
        if (v.file) return resizeImage(v.file, 320, 0.8).then(apply, function () { return 'Image illisible'; });
        apply(null);
      }
    });
  }
};

App.views.training = {
  title: 'Entraînement',
  render: function (r) {
    var sub = r.sub || 'programmes', key = sub === 'prog' ? 'programmes' : sub;
    var tabs = tabsHtml([['programmes', 'Programmes', '#/training'], ['seance', 'Séance', '#/training/seance', !!db.currentSession], ['historique', 'Historique', '#/training/historique'], ['records', 'Records', '#/training/records'], ['exercices', 'Exercices', '#/training/exercices'], ['bibliotheque', 'Bibliothèque', '#/training/bibliotheque']], key);
    var head = key === 'programmes' && sub !== 'prog' ? pageHead('Entraînement', btn('Nouveau programme', 'tr.newprog', { cls: 'primary', icon: 'plus' }), Training.weekCount() + (db.profile.seancesSemaine ? ' / ' + db.profile.seancesSemaine : '') + ' séance(s) cette semaine') : key === 'exercices' ? pageHead('Entraînement', btn('Nouvel exercice', 'exo.new', { cls: 'primary', icon: 'plus' })) : pageHead('Entraînement', '', Training.weekCount() + (db.profile.seancesSemaine ? ' / ' + db.profile.seancesSemaine : '') + ' séance(s) cette semaine');
    var body = sub === 'prog' ? Training.progHtml(r.rest[0]) : sub === 'seance' ? Training.sessionHtml() : sub === 'historique' ? Training.historyHtml() : sub === 'records' ? Training.recordsHtml() : sub === 'exercices' ? Training.exercisesHtml() : sub === 'bibliotheque' ? Training.libHtml() : Training.listHtml();
    if (typeof Tools !== 'undefined') Tools.wake(key === 'seance' && !!db.currentSession);
    return head + tabs + body;
  }
};

App.act['tr.newprog'] = function () { Training.progModal(); };
App.act['tr.editprog'] = function (el) { Training.progModal(el.dataset.id); };
App.act['tr.delprog'] = function (el) { var p = Training.prog(el.dataset.id); if (!p) return; confirmBox('Supprimer le programme « ' + esc(p.nom) + ' » ? Les séances déjà réalisées restent dans l’historique.').then(function (ok) { if (!ok) return; db.programs = db.programs.filter(function (x) { return x.id !== p.id; }); save(); go('training'); render(); toast('Programme supprimé'); }); };
App.act['tr.newday'] = function (el) { Training.dayModal(el.dataset.p); };
App.act['tr.editday'] = function (el) { Training.dayModal(el.dataset.p, el.dataset.d); };
App.act['tr.delday'] = function (el) { var p = Training.prog(el.dataset.p), d = Training.day(p, el.dataset.d); if (!d) return; confirmBox('Supprimer la journée « ' + esc(d.nom) + ' » et ses ' + d.exos.length + ' exercice(s) ?').then(function (ok) { if (!ok) return; p.days = p.days.filter(function (x) { return x.id !== d.id; }); save(); render(); }); };
App.act['tr.moveday'] = function (el) { var p = Training.prog(el.dataset.p); if (p && Training.move(p.days, el.dataset.d, Number(el.dataset.dir))) { save(); render(); } };
App.act['tr.newexo'] = function (el) { Training.exoModal(el.dataset.p, el.dataset.d); };
App.act['tr.editexo'] = function (el) { Training.exoModal(el.dataset.p, el.dataset.d, el.dataset.e); };
App.act['tr.delexo'] = function (el) { var d = Training.day(Training.prog(el.dataset.p), el.dataset.d); if (!d) return; d.exos = d.exos.filter(function (x) { return x.id !== el.dataset.e; }); save(); render(); };
App.act['tr.movexo'] = function (el) { var d = Training.day(Training.prog(el.dataset.p), el.dataset.d); if (d && Training.move(d.exos, el.dataset.e, Number(el.dataset.dir))) { save(); render(); } };
App.act['tr.start'] = function (el) { Training.start(el.dataset.p, el.dataset.d); };
App.sub['sess.free'] = function (f, v) {
  if (db.currentSession) { go('training/seance'); return; }
  db.currentSession = { id: uid(), date: today(), programId: '', dayId: '', nom: (v.nom || '').trim() || 'Séance libre', debut: Date.now(), exos: [] }; save(); unlockAudio(); render();
};
App.chg['sess.set'] = function (el) {
  var cs = db.currentSession; if (!cs) return;
  var s = cs.exos[+el.dataset.e].sets[+el.dataset.s], k = el.dataset.k, v = num(el.value);
  if (k === 'rir' && String(el.value).trim() === '') { delete s.rir; save(); return; }
  if (k === 'rir') { if (!isNum(v) || v < 0 || v > 10) { toast('RIR : un nombre de 0 à 10', 'err'); render(); return; } s.rir = Math.round(v); save(); return; }
  if (!isNum(v) || v < 0 || (k === 'reps' && v > 300) || (k === 'kg' && dispToKg(v) > 1000)) { toast('Valeur invalide', 'err'); render(); return; }
  if (k === 'reps') s.reps = Math.round(v); else s.kg = round(dispToKg(v), 3);
  save(); Training.updateBar();
};
App.act['sess.done'] = function (el) {
  var cs = db.currentSession; if (!cs) return; unlockAudio();
  var e = cs.exos[+el.dataset.e], s = e.sets[+el.dataset.s]; s.done = !s.done; save();
  if (s.done) { var last = e.sets.every(function (x) { return x.done; }); if (!last && e.repos && !e.ss) startRest(e.repos, e.nom); else if (e.ss && e.repos) { var nx = db.currentSession.exos[+el.dataset.e + 1]; toast('Superset : enchaîne avec « ' + (nx ? nx.nom : 'l’exercice suivant') + ' »', 'ok'); } }
  render();
};
App.act['sess.addset'] = function (el) { var e = db.currentSession.exos[+el.dataset.e], l = e.sets[e.sets.length - 1]; e.sets.push({ reps: l ? l.reps : 10, kg: l ? l.kg : 0, done: false }); save(); render(); };
App.act['sess.delset'] = function (el) { var e = db.currentSession.exos[+el.dataset.e]; e.sets.splice(+el.dataset.s, 1); save(); render(); };
App.act['sess.delexo'] = function (el) { db.currentSession.exos.splice(+el.dataset.e, 1); save(); render(); };
App.act['sess.copylast'] = function (el) {
  var e = db.currentSession.exos[+el.dataset.e], h = exoHistory(exoKey(e)), l = h[h.length - 1]; if (!l) return;
  e.sets = l.sets.map(function (s) { return { reps: s.reps, kg: s.kg, done: false }; }); save(); render();
};
App.act['sess.rest'] = function (el) {
  var e = db.currentSession.exos[+el.dataset.e];
  modalForm({ title: 'Temps de repos', fields: [{ name: 'repos', label: 'Repos entre séries pour « ' + e.nom + ' »', type: 'number', int: true, min: 0, max: 900, suffix: 's', required: true, value: e.repos }], onSubmit: function (v) { e.repos = Math.round(v.repos); save(); render(); } });
};
App.act['sess.addexo'] = function () { Training.addExoToSession(); };
App.act['sess.finish'] = function () { Training.finish(); };
App.act['sess.cancel'] = function () { confirmBox('Annuler la séance en cours ? Les séries saisies seront perdues.', { ok: 'Annuler la séance', cancel: 'Continuer' }).then(function (ok) { if (!ok) return; db.currentSession = null; save(); stopRest(); render(); toast('Séance annulée'); }); };
App.act['sess.toggle'] = function (el) { var o = App.state.openSess || (App.state.openSess = {}); o[el.dataset.id] = !o[el.dataset.id]; render(); };
App.act['sess.delhist'] = function (el) { confirmBox('Supprimer cette séance de l’historique ?').then(function (ok) { if (!ok) return; db.sessions = db.sessions.filter(function (s) { return s.id !== el.dataset.id; }); save(); render(); toast('Séance supprimée'); }); };
App.act['rec.sel'] = function (el) { App.state.recExo = el.dataset.k; render(); };
App.act['exo.new'] = function () { Training.exerciseModal(); };
App.act['exo.edit'] = function (el) { Training.exerciseModal(el.dataset.id); };
App.act['exo.del'] = function (el) { var e = Training.exo(el.dataset.id); if (!e) return; confirmBox('Supprimer l’exercice « ' + esc(e.nom) + ' » de la bibliothèque ? Les séances passées gardent son nom.').then(function (ok) { if (!ok) return; db.exercises = db.exercises.filter(function (x) { return x.id !== e.id; }); save(); render(); toast('Exercice supprimé'); }); };
App.act['exo.group'] = function (el) { App.state.exoG = el.dataset.g; render(); };
App.act['exo.restore'] = function () {
  var added = 0; GROUPES.forEach(function (g) { (SEED_EXOS[g] || []).forEach(function (n) { if (!db.exercises.some(function (e) { return e.groupe === g && e.nom === n; })) { db.exercises.push({ id: uid(), nom: n, groupe: g, img: '', note: '', custom: false }); added++; } }); });
  save(); render(); toast(added ? added + ' exercice(s) rétabli(s)' : 'Tous les exercices par défaut sont déjà présents');
};
App.inp['exo.q'] = function (el) { App.state.exoQ = el.value; var l = $('#exo-list'); if (l) l.innerHTML = Training.exoListHtml(); };

App.inp['lib.q'] = function (el) { App.state.libQ = el.value; App.state.libN = 40; var l = $('#lib-list'); if (l) l.innerHTML = Training.libRows(); };
App.act['lib.g'] = function (el) { App.state.libG = el.dataset.g; App.state.libN = 40; render(); };
App.act['lib.e'] = function (el) { App.state.libE = el.dataset.e; App.state.libN = 40; render(); };
App.act['lib.u'] = function () { App.state.libU = !App.state.libU; App.state.libN = 40; render(); };
App.act['lib.more'] = function () { App.state.libN = (App.state.libN || 40) + 60; var l = $('#lib-list'); if (l) l.innerHTML = Training.libRows(); };
App.act['lib.add'] = function (el) {
  var e = Catalogue.search(el.dataset.n, el.dataset.g).filter(function (x) { return x.nom === el.dataset.n; })[0]; if (!e || Catalogue.inMine(e)) return;
  db.exercises.push({ id: uid(), nom: e.nom, groupe: e.groupe, img: '', note: '', custom: false }); save();
  var l = $('#lib-list'); if (l) l.innerHTML = Training.libRows(); toast('« ' + e.nom + ' » ajouté', 'ok');
};
App.act['lib.addall'] = function () {
  var st = App.state, n = 0; Catalogue.search(st.libQ, st.libG, st.libE, st.libU).forEach(function (e) { if (!Catalogue.inMine(e)) { db.exercises.push({ id: uid(), nom: e.nom, groupe: e.groupe, img: '', note: '', custom: false }); n++; } });
  save(); render(); toast(n + ' exercice(s) ajouté(s)', 'ok');
};
App.act['sess.fb'] = function (el) {
  var s = db.sessions.filter(function (x) { return x.id === App.state.lastSessId; })[0]; if (!s) return;
  s[el.dataset.k] = Number(el.dataset.v); save();
  Array.prototype.forEach.call(el.parentNode.querySelectorAll('.chip'), function (c) { c.classList.toggle('on', c === el); });
};
