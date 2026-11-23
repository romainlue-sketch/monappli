'use strict';
/* ============ Objectifs ============ */
var Goals = {
  STATUS: [['actif', 'Actif'], ['suspendu', 'Suspendu'], ['termine', 'Terminé']],
  sources: function () {
    return [['manuel', 'Saisie manuelle'], ['poids', 'Poids (automatique)'], ['pas7', 'Moyenne de pas sur 7 jours (automatique)'], ['seances', 'Séances cette semaine (automatique)'], ['kcal7', 'Jours dans la cible calorique sur 7 jours (automatique)'],
      { group: 'Mensuration (automatique)', items: allMeasureTypes().map(function (t) { return ['mesure:' + t[0], t[1]]; }) },
      { group: 'Record d’un exercice, charge max (automatique)', items: db.exercises.slice().sort(function (a, b) { return a.nom.localeCompare(b.nom, 'fr'); }).map(function (e) { return ['exo:' + e.id, e.nom]; }) }];
  },
  defaultUnit: function (s) { return s === 'poids' ? wUnit() : s === 'pas7' ? 'pas' : s === 'seances' ? 'séances' : s === 'kcal7' ? 'jours' : s.indexOf('mesure:') === 0 ? lUnit() : s.indexOf('exo:') === 0 ? wUnit() : ''; },
  modal: function (id) {
    var g = id ? db.goals.filter(function (x) { return x.id === id; })[0] : null;
    modalForm({
      title: g ? 'Modifier l’objectif' : 'Nouvel objectif', intro: 'Avec une source automatique, la valeur actuelle se met à jour toute seule à partir de tes données.',
      fields: [{ name: 'titre', label: 'Titre', type: 'text', required: true, value: g ? g.titre : '', placeholder: 'Ex. Passer à 75 kg' }, { name: 'desc', label: 'Description', type: 'textarea', rows: 2, value: g ? g.desc : '' }, { name: 'source', label: 'Source de la valeur actuelle', type: 'select', options: Goals.sources(), value: g ? g.source : 'manuel' }, { name: 'unite', label: 'Unité', type: 'text', value: g ? g.unite : '', w: 'half', hint: 'Vide : unité de la source' }, { name: 'statut', label: 'Statut', type: 'select', options: Goals.STATUS, value: g ? g.statut : 'actif', w: 'half' }, { name: 'init', label: 'Valeur initiale', type: 'number', value: g ? g.init : '', w: 'half', hint: 'Vide : valeur actuelle' }, { name: 'cible', label: 'Valeur cible', type: 'number', required: true, value: g ? g.cible : '', w: 'half' }, { name: 'actuel', label: 'Valeur actuelle (saisie manuelle)', type: 'number', value: g ? g.actuel : '' }, { name: 'debut', label: 'Date de début', type: 'date', value: g ? g.debut : today(), required: true, w: 'half' }, { name: 'limite', label: 'Date limite', type: 'date', value: g ? g.limite : '', w: 'half' }],
      onSubmit: function (v) {
        if (v.limite && v.limite < v.debut) return 'La date limite doit être après la date de début';
        var tmp = { source: v.source }, cur = v.source === 'manuel' ? v.actuel : goalCurrent(tmp), init = v.init;
        if (init == null) init = cur != null ? round(cur, 2) : (g ? g.init : null);
        if (init == null) return 'Indique la valeur initiale (aucune valeur actuelle disponible pour la déduire)';
        if (v.source === 'manuel' && cur == null) cur = init;
        var d = { titre: v.titre, desc: v.desc || '', source: v.source, unite: v.unite || Goals.defaultUnit(v.source), statut: v.statut, init: init, cible: v.cible, actuel: cur != null ? round(cur, 2) : init, debut: v.debut, limite: v.limite || '' };
        if (g) { var changed = g.actuel !== d.actuel; Object.assign(g, d); if (changed) { g.historique = g.historique || []; g.historique.push({ date: today(), val: d.actuel }); } }
        else { d.id = uid(); d.historique = [{ date: today(), val: d.actuel }]; db.goals.push(d); }
        save(); syncGoals(); render(); toast('Objectif enregistré', 'ok');
      }
    });
  },
  card: function (g) {
    var pct = goalPct(g), open = (App.state.goalOpen || {})[g.id], left = g.limite ? diffDays(today(), g.limite) : null;
    var badge = g.statut === 'termine' ? '<span class="badge ok">Terminé</span>' : g.statut === 'suspendu' ? '<span class="badge warn">Suspendu</span>' : (pct >= 100 ? '<span class="badge ok">Atteint</span>' : '<span class="badge">Actif</span>');
    var due = g.limite ? '<span class="badge ' + (left < 0 && g.statut === 'actif' && pct < 100 ? 'bad' : '') + '">' + (left < 0 ? 'Échéance dépassée (' + fmtDate(g.limite, 'short') + ')' : left === 0 ? 'Échéance aujourd’hui' : 'J-' + left + ' · ' + fmtDate(g.limite, 'short')) + '</span>' : '';
    var hist = '';
    if (open) {
      var h = (g.historique || []).slice();
      hist = '<div class="mt">' + Charts.line({ h: 170, series: [{ name: g.titre, color: 'var(--accent)', points: h.map(function (x) { return { x: x.date, y: x.val }; }), area: true }], target: { y: g.cible, label: 'Cible' }, valFmt: function (v) { return fmtN(v, 1) + ' ' + (g.unite || ''); }, empty: 'Pas encore d’historique.' }) + '</div><div class="tbl-wrap mt"><table class="tbl"><thead><tr><th>Date</th><th class="r">Valeur</th></tr></thead><tbody>' + h.slice().reverse().slice(0, 12).map(function (x) { return '<tr><td>' + fmtDate(x.date) + '</td><td class="r">' + fmtN(x.val, 1) + ' ' + esc(g.unite || '') + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }
    var auto = g.source && g.source !== 'manuel';
    return card(esc(g.titre), '<div class="chips" style="margin-bottom:10px">' + badge + due + (auto ? '<span class="badge">Automatique</span>' : '') + '</div>' + (g.desc ? '<p class="muted">' + esc(g.desc) + '</p>' : '') +
      '<div class="row sb" style="margin-bottom:6px"><span>' + fmtN(g.init, 1) + ' → <b>' + fmtN(g.actuel, 1) + '</b> → ' + fmtN(g.cible, 1) + ' ' + esc(g.unite || '') + '</span><b>' + Math.round(pct) + ' %</b></div>' + progressBar(pct, { cls: pct >= 100 ? '' : (left != null && left < 0 && g.statut === 'actif' ? 'bad' : '') }) + hist +
      '<div class="row mt">' + (auto ? '' : btn('Mettre à jour', 'goal.upd', { cls: 'sm primary', icon: 'plus', data: { id: g.id } })) + btn(open ? 'Masquer l’historique' : 'Historique', 'goal.hist', { cls: 'sm', data: { id: g.id } }) + btn('Modifier', 'goal.edit', { cls: 'sm', icon: 'edit', data: { id: g.id } }) + (g.statut === 'actif' ? btn('Suspendre', 'goal.status', { cls: 'sm', icon: 'pause', data: { id: g.id, s: 'suspendu' } }) + btn('Terminer', 'goal.status', { cls: 'sm', icon: 'flag', data: { id: g.id, s: 'termine' } }) : btn('Réactiver', 'goal.status', { cls: 'sm', icon: 'play', data: { id: g.id, s: 'actif' } })) + btn('', 'goal.del', { cls: 'sm danger', icon: 'trash', data: { id: g.id } }) + '</div>');
  }
};
App.views.objectifs = {
  title: 'Objectifs',
  render: function () {
    syncGoals();
    var order = { actif: 0, suspendu: 1, termine: 2 }, list = db.goals.slice().sort(function (a, b) { return order[a.statut] - order[b.statut]; }), gp = goalsGlobalProgress();
    var head = pageHead('Objectifs et transformation', btn('Nouvel objectif', 'goal.new', { cls: 'primary', icon: 'plus' }), gp != null ? 'Progression globale : ' + Math.round(gp) + ' %' : '');
    if (!list.length) return head + card('', emptyState('Aucun objectif pour l’instant. Exemples : passer de 80 à 75 kg, atteindre 80 cm de tour de taille, 10 000 pas par jour, 100 kg au développé couché, 4 séances par semaine.', btn('Créer mon premier objectif', 'goal.new', { cls: 'primary', icon: 'plus' })));
    return head + list.map(Goals.card).join('');
  }
};
App.act['goal.new'] = function () { Goals.modal(); };
App.act['goal.edit'] = function (el) { Goals.modal(el.dataset.id); };
App.act['goal.hist'] = function (el) { var o = App.state.goalOpen || (App.state.goalOpen = {}); o[el.dataset.id] = !o[el.dataset.id]; render(); };
App.act['goal.status'] = function (el) { var g = db.goals.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!g) return; g.statut = el.dataset.s; save(); render(); toast('Objectif mis à jour', 'ok'); };
App.act['goal.del'] = function (el) { confirmBox('Supprimer cet objectif et son historique ?').then(function (ok) { if (!ok) return; db.goals = db.goals.filter(function (g) { return g.id !== el.dataset.id; }); save(); render(); toast('Objectif supprimé'); }); };
App.act['goal.upd'] = function (el) {
  var g = db.goals.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!g) return;
  modalForm({ title: 'Mettre à jour', fields: [{ name: 'val', label: 'Valeur actuelle (' + (g.unite || 'unité') + ')', type: 'number', required: true, value: g.actuel }], onSubmit: function (v) { g.actuel = round(v.val, 2); g.historique = g.historique || []; var l = g.historique[g.historique.length - 1]; if (l && l.date === today()) l.val = g.actuel; else g.historique.push({ date: today(), val: g.actuel }); save(); render(); toast('Valeur mise à jour', 'ok'); } });
};
