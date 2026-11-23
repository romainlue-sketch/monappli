'use strict';
/* ============ Mensurations & photos ============ */
var PHOTO_TYPES = [['face', 'Face'], ['profil', 'Profil'], ['dos', 'Dos']];
var Mesures = {
  addModal: function (date) {
    var fields = [{ name: 'date', label: 'Date', type: 'date', value: date || today(), required: true }];
    allMeasureTypes().forEach(function (t) { var l = latestMeasure(t[0]); fields.push({ name: 'm_' + t[0], label: t[1], type: 'number', suffix: lUnit(), w: 'half', placeholder: l != null ? 'Dernière : ' + fmtN(cmToDisp(l), 1) : '' }); });
    fields.push({ name: 'note', label: 'Commentaire (facultatif)', type: 'textarea', rows: 2 });
    modalForm({
      title: 'Nouvelle prise de mesures', intro: 'Renseigne uniquement les mesures prises aujourd’hui, les autres peuvent rester vides.', fields: fields,
      onSubmit: function (v) {
        if (v.date > today()) return 'La date ne peut pas être dans le futur';
        var added = 0, bad = null;
        allMeasureTypes().forEach(function (t) { var x = v['m_' + t[0]]; if (x == null) return; var cm = dispToCm(x); if (cm < 5 || cm > 300) { bad = '« ' + t[1] + ' » semble hors limites'; return; } });
        if (bad) return bad;
        allMeasureTypes().forEach(function (t) { var x = v['m_' + t[0]]; if (x == null) return; db.measures.push({ id: uid(), date: v.date, type: t[0], cm: round(dispToCm(x), 2), note: v.note || '' }); added++; });
        if (!added) return 'Renseigne au moins une mesure';
        save(); render(); toast(added + ' mesure(s) enregistrée(s)', 'ok');
      }
    });
  },
  editModal: function (id) {
    var m = db.measures.filter(function (x) { return x.id === id; })[0]; if (!m) return;
    modalForm({
      title: 'Modifier : ' + measureName(m.type), fields: [{ name: 'date', label: 'Date', type: 'date', value: m.date, required: true, w: 'half' }, { name: 'val', label: 'Valeur', type: 'number', suffix: lUnit(), value: dispL(m.cm, 2), required: true, w: 'half' }, { name: 'note', label: 'Commentaire', type: 'textarea', rows: 2, value: m.note }],
      onSubmit: function (v) { var cm = dispToCm(v.val); if (cm < 5 || cm > 300) return 'Valeur hors limites'; if (v.date > today()) return 'La date ne peut pas être dans le futur'; m.date = v.date; m.cm = round(cm, 2); m.note = v.note || ''; save(); render(); toast('Mesure modifiée', 'ok'); }
    });
  },
  customModal: function () {
    modalForm({ title: 'Mensuration personnalisée', fields: [{ name: 'nom', label: 'Nom (ex. Tour de poignet)', type: 'text', required: true }], onSubmit: function (v) { if (allMeasureTypes().some(function (t) { return t[1].toLowerCase() === v.nom.toLowerCase(); })) return 'Cette mesure existe déjà'; db.measureTypes.push({ id: 'c_' + uid(), nom: v.nom }); save(); render(); toast('Mesure ajoutée', 'ok'); } });
  },
  datesList: function () { var d = {}; db.measures.forEach(function (m) { d[m.date] = 1; }); return Object.keys(d).sort().reverse(); },
  mesuresHtml: function () {
    var u = lUnit(), types = allMeasureTypes().filter(function (t) { return measureSeries(t[0]).length; });
    if (!db.measures.length) return card('', emptyState('Aucune mensuration enregistrée. Prends tes mesures (mètre ruban, au même endroit à chaque fois) et ajoute-les ici.', btn('Ajouter mes premières mesures', 'mes.add', { cls: 'primary', icon: 'plus' }))) + Mesures.customCard();
    var tiles = '<div class="grid g-tiles">' + types.map(function (t) {
      var s = measureSeries(t[0]), l = s[s.length - 1], p = s[s.length - 2], d = p ? l.cm - p.cm : null;
      return tile(esc(t[1]), fmtN(cmToDisp(l.cm), 1) + ' <small>' + u + '</small>', (d != null ? '<span class="' + (d === 0 ? '' : d > 0 ? 'pos' : 'neg') + '">' + signed(cmToDisp(d), 1, u) + '</span> · ' : '') + fmtDate(l.date, 'short'));
    }).join('') + '</div>';
    var charts = '<div class="grid g-2">' + types.map(function (t) {
      var pts = measureSeries(t[0]).map(function (m) { return { x: m.date, y: round(cmToDisp(m.cm), 2) }; });
      return card(esc(t[1]), Charts.line({ h: 170, series: [{ name: t[1], color: 'var(--accent)', points: pts, area: true }], valFmt: function (v) { return fmtN(v, 1) + ' ' + u; } }));
    }).join('') + '</div>';
    var dates = Mesures.datesList(), A = App.state.cmpA && dates.indexOf(App.state.cmpA) >= 0 ? App.state.cmpA : dates[0], B = App.state.cmpB && dates.indexOf(App.state.cmpB) >= 0 ? App.state.cmpB : (dates[1] || dates[0]);
    var dopt = function (sel) { return dates.map(function (d) { return '<option value="' + d + '"' + (d === sel ? ' selected' : '') + '>' + fmtDate(d) + '</option>'; }).join(''); };
    var val = function (type, date) { var m = db.measures.filter(function (x) { return x.type === type && x.date === date; })[0]; return m ? m.cm : null; };
    var rows = allMeasureTypes().map(function (t) { var a = val(t[0], A), b = val(t[0], B); if (a == null && b == null) return ''; var d = (a != null && b != null) ? a - b : null; return '<tr><td>' + esc(t[1]) + '</td><td class="r">' + (b != null ? fmtN(cmToDisp(b), 1) : '—') + '</td><td class="r">' + (a != null ? fmtN(cmToDisp(a), 1) : '—') + '</td><td class="r ' + (d == null || d === 0 ? '' : d > 0 ? 'pos' : 'neg') + '">' + (d != null ? signed(cmToDisp(d), 1, u) : '—') + '</td></tr>'; }).join('');
    var cmp = card('Comparer deux dates', '<div class="row"><div class="fld mb0" style="flex:1"><label>Date de départ</label><select data-chg="mes.cmp" data-k="B">' + dopt(B) + '</select></div><div class="fld mb0" style="flex:1"><label>Date de comparaison</label><select data-chg="mes.cmp" data-k="A">' + dopt(A) + '</select></div></div><div class="tbl-wrap mt"><table class="tbl"><thead><tr><th>Mesure</th><th class="r">' + fmtDate(B, 'short') + '</th><th class="r">' + fmtDate(A, 'short') + '</th><th class="r">Évolution</th></tr></thead><tbody>' + rows + '</tbody></table></div>');
    var ft = App.state.mesFilter || '';
    var list = db.measures.filter(function (m) { return !ft || m.type === ft; }).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    var hist = card('Historique', '<div class="fld"><select data-chg="mes.filter"><option value="">Toutes les mesures</option>' + opt(allMeasureTypes(), ft) + '</select></div>' + (list.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Date</th><th>Mesure</th><th class="r">Valeur</th><th class="r">Évolution</th><th>Commentaire</th><th></th></tr></thead><tbody>' + list.slice(0, 80).map(function (m) {
      var s = measureSeries(m.type), i = s.indexOf(m), prev = i > 0 ? s[i - 1] : null, d = prev ? m.cm - prev.cm : null;
      return '<tr><td>' + fmtDate(m.date) + '</td><td>' + esc(measureName(m.type)) + '</td><td class="r"><b>' + fmtN(cmToDisp(m.cm), 1) + '</b> ' + u + '</td><td class="r ' + (d == null || d === 0 ? '' : d > 0 ? 'pos' : 'neg') + '">' + (d != null ? signed(cmToDisp(d), 1, u) : '—') + '</td><td>' + esc(m.note || '') + '</td><td class="acts">' + ibtn('edit', 'mes.edit', m.id, { title: 'Modifier' }) + ' ' + ibtn('trash', 'mes.del', m.id, { title: 'Supprimer', cls: 'danger' }) + '</td></tr>';
    }).join('') + '</tbody></table></div>' : emptyState('Aucune mesure pour ce filtre.')));
    return tiles + charts + '<div style="height:14px"></div>' + cmp + hist + Mesures.customCard();
  },
  customCard: function () {
    return card('Mesures personnalisées', (db.measureTypes.length ? '<div class="chips mb0">' + db.measureTypes.map(function (t) { return '<span class="chip">' + esc(t.nom) + ' <span data-act="mes.deltype" data-id="' + t.id + '" style="cursor:pointer;display:inline-flex" title="Supprimer">' + icon('x', 13) + '</span></span>'; }).join('') + '</div>' : '<p class="muted">Aucune mesure personnalisée.</p>'), { right: btn('Ajouter', 'mes.custom', { cls: 'sm', icon: 'plus' }) });
  },
  photosHtml: function () {
    var form = '<form class="inline-form" data-submit="photo.add"><div class="fld"><label>Date</label><input type="date" name="date" value="' + today() + '" max="' + today() + '" required></div><div class="fld"><label>Vue</label><select name="type">' + opt(PHOTO_TYPES, 'face') + '</select></div><div class="fld wide"><label>Photo</label><input type="file" name="file" accept="image/*" required></div><div class="fld"><button class="btn primary block">' + icon('camera', 16) + ' Ajouter</button></div></form>';
    return card('Ajouter une photo de progression', form + '<div class="note">Les photos restent privées : elles sont enregistrées uniquement dans la mémoire de cet appareil (jamais envoyées sur un serveur). Pour garder la même pose, utilise le même éclairage, la même distance et la même heure.</div>') + '<div id="photo-gallery"><p class="muted">Chargement des photos…</p></div>';
  },
  loadPhotos: function () {
    Photos.all().then(function (list) { App.state.photos = list; var g = $('#photo-gallery'); if (g) g.innerHTML = Mesures.galleryHtml(list); }).catch(function (e) { var g = $('#photo-gallery'); if (g) g.innerHTML = card('Photos indisponibles', '<p>Le stockage des photos est bloqué sur ce navigateur (' + esc(e.message || e) + ').</p>'); });
  },
  galleryHtml: function (list) {
    if (!list.length) return card('', emptyState('Aucune photo pour l’instant. Ajoute une photo de face, de profil et de dos pour suivre ta transformation.'));
    var dates = {}; list.forEach(function (p) { (dates[p.date] = dates[p.date] || []).push(p); });
    var ds = Object.keys(dates).sort().reverse();
    var A = App.state.phA && dates[App.state.phA] ? App.state.phA : ds[0], B = App.state.phB && dates[App.state.phB] ? App.state.phB : ds[ds.length - 1];
    var dopt = function (sel) { return ds.map(function (d) { return '<option value="' + d + '"' + (d === sel ? ' selected' : '') + '>' + fmtDate(d) + '</option>'; }).join(''); };
    var img = function (p, big) { return '<img src="' + p.data + '" alt="' + esc(lookup(PHOTO_TYPES, p.type)) + '" data-act="photo.view" data-id="' + p.id + '" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:10px;cursor:pointer;display:block;background:var(--card2)">'; };
    var col = function (d) { return PHOTO_TYPES.map(function (t) { var p = (dates[d] || []).filter(function (x) { return x.type === t[0]; })[0]; return '<div style="margin-bottom:10px"><small>' + t[1] + '</small>' + (p ? img(p) : '<div style="aspect-ratio:3/4;border:1px dashed var(--line);border-radius:10px;display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:13px">Pas de photo</div>') + '</div>'; }).join(''); };
    var cmp = ds.length > 1 ? card('Comparer deux dates', '<div class="row"><div class="fld mb0" style="flex:1"><label>Avant</label><select data-chg="photo.cmp" data-k="B">' + dopt(B) + '</select></div><div class="fld mb0" style="flex:1"><label>Après</label><select data-chg="photo.cmp" data-k="A">' + dopt(A) + '</select></div></div><div class="grid g-2 mt"><div>' + col(B) + '</div><div>' + col(A) + '</div></div>') : '';
    var tl = ds.map(function (d) { return card(fmtDate(d, 'long'), '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' + dates[d].sort(function (a, b) { return a.type < b.type ? -1 : 1; }).map(function (p) { return '<div><small>' + lookup(PHOTO_TYPES, p.type) + '</small>' + img(p) + '</div>'; }).join('') + '</div>'); }).join('');
    return cmp + tl;
  }
};
App.views.mesures = {
  title: 'Mensurations',
  render: function (r) {
    var ph = r.sub === 'photos';
    return pageHead('Mensurations et photos', ph ? '' : btn('Nouvelle prise de mesures', 'mes.add', { cls: 'primary', icon: 'plus' })) +
      tabsHtml([['m', 'Mensurations', '#/mesures'], ['p', 'Photos', '#/mesures/photos']], ph ? 'p' : 'm') + (ph ? Mesures.photosHtml() : Mesures.mesuresHtml());
  },
  mount: function (root, r) { if (r.sub === 'photos') Mesures.loadPhotos(); }
};
App.act['mes.add'] = function () { Mesures.addModal(); };
App.act['mes.edit'] = function (el) { Mesures.editModal(el.dataset.id); };
App.act['mes.del'] = function (el) { confirmBox('Supprimer cette mesure ?').then(function (ok) { if (!ok) return; db.measures = db.measures.filter(function (m) { return m.id !== el.dataset.id; }); save(); render(); toast('Mesure supprimée'); }); };
App.act['mes.custom'] = function () { Mesures.customModal(); };
App.act['mes.deltype'] = function (el) { var t = db.measureTypes.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!t) return; var n = db.measures.filter(function (m) { return m.type === t.id; }).length; confirmBox('Supprimer « ' + esc(t.nom) + ' »' + (n ? ' et ses ' + n + ' mesure(s) enregistrée(s)' : '') + ' ?').then(function (ok) { if (!ok) return; db.measureTypes = db.measureTypes.filter(function (x) { return x.id !== t.id; }); db.measures = db.measures.filter(function (m) { return m.type !== t.id; }); save(); render(); }); };
App.chg['mes.cmp'] = function (el) { App.state['cmp' + el.dataset.k] = el.value; render(); };
App.chg['mes.filter'] = function (el) { App.state.mesFilter = el.value; render(); };
App.chg['photo.cmp'] = function (el) { App.state['ph' + el.dataset.k] = el.value; var g = $('#photo-gallery'); if (g) g.innerHTML = Mesures.galleryHtml(App.state.photos || []); };
App.sub['photo.add'] = function (f, v) {
  var file = f.elements.file.files[0];
  if (!file) { toast('Choisis une photo', 'err'); return; }
  if (!validDate(v.date) || v.date > today()) { toast('Date invalide', 'err'); return; }
  resizeImage(file, 1200, 0.8).then(function (data) { return Photos.add({ id: uid(), date: v.date, type: v.type, data: data }); }).then(function () { toast('Photo ajoutée', 'ok'); render(); }).catch(function (e) { toast('Photo impossible : ' + (e && e.message || e), 'err'); });
};
App.act['photo.view'] = function (el) {
  var p = (App.state.photos || []).filter(function (x) { return x.id === el.dataset.id; })[0]; if (!p) return;
  openModal('<div class="dlg-b"><img src="' + p.data + '" alt="" style="width:100%;border-radius:12px;display:block"></div><div class="dlg-b row sb"><span>' + esc(lookup(PHOTO_TYPES, p.type)) + ' · ' + fmtDate(p.date) + '</span><button type="button" class="btn danger sm" data-act="photo.del" data-id="' + p.id + '">' + icon('trash', 15) + ' Supprimer</button></div>', { title: 'Photo de progression', noFocus: true });
};
App.act['photo.del'] = function (el) {
  var id = el.dataset.id;
  confirmBox('Supprimer définitivement cette photo ?').then(function (ok) { if (!ok) return; Photos.del(id).then(function () { toast('Photo supprimée'); render(); }); });
};
