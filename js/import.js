'use strict';
/* ============ Import d'historique (Hevy, Strong, CSV compatibles) ============ */
var Import = {
  parseCSV: function (text) {
    text = String(text).replace(/^﻿/, '');
    var first = text.split(/\r?\n/)[0] || '', sep = (first.split(';').length > first.split(',').length) ? ';' : ',';
    var rows = [], row = [], cur = '', q = false, i, ch;
    for (i = 0; i < text.length; i++) {
      ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
      else if (ch === '"') q = true;
      else if (ch === sep) { row.push(cur); cur = ''; }
      else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (ch !== '\r') cur += ch;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (c) { return String(c).trim() !== ''; }); });
  },
  MONTHS: { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12, janv: 1, 'févr': 2, fev: 2, mars: 3, avr: 4, mai: 5, juin: 6, juil: 7, 'août': 8, aou: 8, sept: 9, oct_: 10, déc: 12 },
  date: function (s) {
    s = String(s || '').trim(); var m;
    if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})/))) return m[1] + '-' + m[2] + '-' + m[3];
    if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/))) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    if ((m = s.match(/^(\d{1,2})\s+([A-Za-zéûÉ]+)\.?\s+(\d{4})/))) { var mo = Import.MONTHS[m[2].toLowerCase().slice(0, 4)] || Import.MONTHS[m[2].toLowerCase().slice(0, 3)]; if (mo) return m[3] + '-' + ('0' + mo).slice(-2) + '-' + ('0' + m[1]).slice(-2); }
    return null;
  },
  minutes: function (s) {
    s = String(s || '').trim(); if (!s) return null; var m;
    if ((m = s.match(/(?:(\d+)\s*h)?\s*(?:(\d+)\s*m)?/i)) && (m[1] || m[2])) return (+m[1] || 0) * 60 + (+m[2] || 0);
    if (/^\d+$/.test(s)) return Math.round(+s / 60);
    return null;
  },
  guessGroup: function (n) {
    n = n.toLowerCase();
    var map = [[/romanian|leg curl|hamstring|ischio|good morning/, 'Ischio-jambiers'], [/hip thrust|glute|fessier|kickback/, 'Fessiers'], [/calf|mollet/, 'Mollets'], [/squat|leg press|presse|lunge|fente|leg extension|quadri|hack/, 'Quadriceps'], [/crunch|plank|abs|ab wheel|gainage|sit.?up|leg raise|relevé/, 'Abdominaux'], [/tricep|dip|pushdown|skull|barre au front|extension poulie/, 'Triceps'], [/curl/, 'Biceps'], [/lateral raise|shoulder|overhead|militaire|face pull|rear delt|shrug|épaule|arnold/, 'Épaules'], [/bench|chest|fly|pec|push.?up|pompe|développé couché|incliné/, 'Pectoraux'], [/row|pull|lat |deadlift|soulevé|chin|traction|tirage|back/, 'Dos']];
    for (var i = 0; i < map.length; i++) if (map[i][0].test(n)) return map[i][1];
    return '';
  },
  /* retourne {sessions:[…], error} sans toucher à db */
  parse: function (text, unit) {
    var rows = Import.parseCSV(text); if (rows.length < 2) return { error: 'Fichier vide ou illisible.' };
    var head = rows[0].map(function (h) { return String(h).trim().toLowerCase(); }), ix = function () { for (var a = 0; a < arguments.length; a++) { var k = head.indexOf(arguments[a]); if (k >= 0) return k; } return -1; };
    var cDate = ix('start_time', 'date', 'workout date'), cName = ix('title', 'workout name', 'workout'), cEx = ix('exercise_title', 'exercise name', 'exercise'), cReps = ix('reps'), cW = ix('weight_kg', 'weight (kg)', 'weight', 'weight_lbs', 'weight (lbs)'), cEnd = ix('end_time'), cDur = ix('duration'), cRpe = ix('rpe'), cType = ix('set_type');
    var lb = unit === 'lb' || /lb/.test(head[cW] || '');
    if (cDate < 0 || cEx < 0 || cReps < 0 || cW < 0) return { error: 'Colonnes non reconnues. Attendu : un export CSV Hevy ou Strong (date, exercice, répétitions, poids).' };
    var map = {}, order = [], bad = 0;
    rows.slice(1).forEach(function (r) {
      var d = Import.date(r[cDate]); if (!d) { bad++; return; }
      if (cType >= 0 && /warmup|warm/i.test(r[cType] || '')) return;
      var reps = num(r[cReps]), kg = num(r[cW]); if (!isNum(reps) || reps <= 0) return; if (!isNum(kg)) kg = 0; if (lb) kg = kg * 0.45359237;
      var name = (cName >= 0 ? r[cName] : '') || 'Séance importée', key = d + '|' + name + '|' + (cDate >= 0 ? String(r[cDate]).trim() : '');
      var s = map[key]; if (!s) { s = map[key] = { date: d, nom: name, exos: {}, exoOrder: [], duree: null, start: r[cDate], end: cEnd >= 0 ? r[cEnd] : '' }; order.push(key); if (cDur >= 0) s.duree = Import.minutes(r[cDur]); }
      var en = String(r[cEx] || '').trim(); if (!en) return;
      if (!s.exos[en]) { s.exos[en] = []; s.exoOrder.push(en); }
      var set = { reps: Math.round(reps), kg: round(kg, 3), done: true }; if (cRpe >= 0 && isNum(num(r[cRpe]))) { var rpe = num(r[cRpe]); if (rpe >= 5 && rpe <= 10) set.rir = Math.round(10 - rpe); }
      s.exos[en].push(set);
    });
    order.forEach(function (k) { var s = map[k]; if (!s.duree && s.end) { var a = String(s.start).match(/(\d{1,2}):(\d{2})/), b = String(s.end).match(/(\d{1,2}):(\d{2})/); if (a && b) { var m = (+b[1] * 60 + +b[2]) - (+a[1] * 60 + +a[2]); if (m < 0) m += 1440; s.duree = m; } } });
    return { sessions: order.map(function (k) { return map[k]; }), bad: bad };
  },
  apply: function (parsed) {
    var added = 0, skipped = 0, newEx = 0;
    parsed.sessions.forEach(function (p) {
      var sig = p.date + '|' + p.nom + '|' + p.exoOrder.map(function (n) { return n + ':' + p.exos[n].length; }).join(',');
      if (db.sessions.some(function (s) { return s.sig === sig; })) { skipped++; return; }
      var exos = p.exoOrder.map(function (n) {
        var ex = db.exercises.filter(function (e) { return e.nom.toLowerCase() === n.toLowerCase(); })[0];
        if (!ex) { ex = { id: uid(), nom: n, groupe: Import.guessGroup(n), img: '', note: '', custom: true }; db.exercises.push(ex); newEx++; }
        return { exoId: ex.id, nom: ex.nom, groupe: ex.groupe, repos: 90, note: '', sets: p.exos[n] };
      });
      db.sessions.push({ id: uid(), date: p.date, programId: '', dayId: '', nom: p.nom, debut: 0, fin: 0, duree: p.duree || 0, exos: exos, note: 'Importé', sig: sig });
      added++;
    });
    save(); return { added: added, skipped: skipped, newEx: newEx };
  },
  openModal: function () {
    openModal('<div class="dlg-b"><p class="muted">Exporte ton historique depuis Hevy (Profil, Paramètres, Exporter les données) ou Strong (Paramètres, Exporter les données), puis choisis le fichier CSV ici. Les séances déjà importées ne sont pas dupliquées.</p><div class="fld"><label>Unité des poids dans le fichier (Strong)</label><select id="imp-unit"><option value="kg">Kilogrammes</option><option value="lb">Livres</option></select></div><label class="btn primary" style="cursor:pointer;justify-content:center">' + icon('upload', 16) + '<span>Choisir le fichier CSV</span><input type="file" accept=".csv,text/csv" data-chg="imp.file" hidden></label></div>', { title: 'Importer un historique' });
  }
};
App.act['imp.open'] = function () { Import.openModal(); };
App.chg['imp.file'] = function (el) {
  var f = el.files && el.files[0]; if (!f) return; var unit = ($('#imp-unit') || {}).value || 'kg';
  var rd = new FileReader(); rd.onerror = function () { toast('Lecture impossible', 'err'); };
  rd.onload = function () {
    var p = Import.parse(rd.result, unit); if (p.error) { toast(p.error, 'err'); return; }
    if (!p.sessions.length) { toast('Aucune séance trouvée dans ce fichier', 'err'); return; }
    var n = p.sessions.length, sets = p.sessions.reduce(function (a, s) { return a + s.exoOrder.reduce(function (b, k) { return b + s.exos[k].length; }, 0); }, 0);
    closeModal();
    confirmBox(n + ' séance(s) et ' + sets + ' série(s) trouvées' + (p.bad ? ' (' + p.bad + ' ligne(s) ignorée(s))' : '') + '. Les ajouter à ton historique ?', { ok: 'Importer', danger: false, title: 'Import' }).then(function (ok) {
      if (!ok) return; var r = Import.apply(p); render();
      toast(r.added + ' séance(s) importée(s)' + (r.skipped ? ', ' + r.skipped + ' déjà présente(s)' : '') + (r.newEx ? ', ' + r.newEx + ' exercice(s) créé(s)' : ''), 'ok');
    });
  };
  rd.readAsText(f); el.value = '';
};
