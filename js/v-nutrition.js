'use strict';
/* ============ Nutrition ============ */
var Nutrition = {
  date: function () { return App.state.nutDate || today(); },
  scale: function (b, g) { var f = g / 100; return { kcal: round(b[0] * f, 1), p: round(b[1] * f, 1), c: round(b[2] * f, 1), l: round(b[3] * f, 1), f: round(b[4] * f, 1) }; },
  foodBase: function (f) { return [f.k, f.p, f.c, f.l, f.f || 0]; },
  macroLine: function (x) { return 'P ' + fmtN(x.p, 0) + ' · G ' + fmtN(x.c, 0) + ' · L ' + fmtN(x.l, 0); },
  addEntry: function (meal, date, food, g) {
    var b = Nutrition.foodBase(food), s = Nutrition.scale(b, g);
    db.nutrition.push({ id: uid(), date: date, repas: meal, nom: food.nom, g: g, kcal: s.kcal, p: s.p, c: s.c, l: s.l, f: s.f, b: b });
  },

  /* ----- journal ----- */
  journalHtml: function () {
    var d = Nutrition.date(), p = db.profile, dn = dayNutrition(d), t = today();
    var nav = '<div class="row sb" style="margin-bottom:14px"><div class="row">' + ibtn('left', 'nut.prev', null, { title: 'Jour précédent' }) + '<input type="date" value="' + d + '" max="' + addDays(t, 30) + '" data-chg="nut.date" style="width:auto">' + ibtn('right', 'nut.next', null, { title: 'Jour suivant' }) + (d !== t ? btn('Aujourd’hui', 'nut.today', { cls: 'sm' }) : '') + '</div>' + btn('Calendrier', 'nut.cal', { cls: 'sm', icon: 'calendar' }) + '</div>';
    var rows = [['Calories', dn.kcal, p.kcal, 'kcal', 'var(--accent)'], ['Protéines', dn.p, p.prot, 'g'], ['Glucides', dn.c, p.gluc, 'g'], ['Lipides', dn.l, p.lip, 'g'], ['Fibres', dn.f, p.fib, 'g']].map(function (r) {
      var pct = isNum(r[2]) && r[2] > 0 ? r[1] / r[2] * 100 : null;
      return '<div style="margin-bottom:12px"><div class="row sb"><b>' + r[0] + '</b><span>' + fmtN(r[1], r[3] === 'kcal' ? 0 : 1) + (pct != null ? ' / ' + fmtN(r[2], 0) : '') + ' ' + r[3] + (pct != null ? ' <small>(' + Math.round(pct) + ' %)</small>' : '') + '</span></div>' + (pct != null ? progressBar(pct, { cls: (r[0] === 'Calories' && pct > 110) ? 'bad' : (r[0] === 'Calories' && pct > 100) ? 'warn' : '' }) : '<small>Objectif non défini</small>') + '</div>';
    }).join('');
    var totals = card('Totaux du jour', rows + (!p.kcal ? '<div class="note">Définis tes objectifs avec le <a href="#/calc" style="color:var(--accent)">calculateur</a> ou dans les <a href="#/reglages" style="color:var(--accent)">paramètres</a> pour voir la progression.</div>' : ''));
    var meals = MEALS.map(function (m) {
      var e = db.nutrition.filter(function (x) { return x.date === d && x.repas === m[0]; }), k = sum(e.map(function (x) { return x.kcal; }));
      var list = e.length ? e.map(function (x) { return '<div class="list-i"><div class="grow"><b>' + esc(x.nom) + '</b><small>' + fmtN(x.g, 0) + ' g · ' + Nutrition.macroLine(x) + '</small></div><b>' + fmtN(x.kcal, 0) + '</b><small>kcal</small>' + ibtn('edit', 'nut.edit', x.id, { title: 'Modifier' }) + ibtn('trash', 'nut.del', x.id, { title: 'Supprimer', cls: 'danger' }) + '</div>'; }).join('') : '<p class="muted" style="margin:0 0 8px">Rien d’enregistré.</p>';
      return card(esc(m[1]) + (e.length ? ' <small>· ' + fmtN(k, 0) + ' kcal</small>' : ''), list + '<div class="row mt">' + btn('Aliment', 'nut.add', { cls: 'sm primary', icon: 'plus', data: { m: m[0] } }) + btn('Repas enregistré', 'nut.savedadd', { cls: 'sm', icon: 'heart', data: { m: m[0] } }) + btn('Copier un autre jour', 'nut.copy', { cls: 'sm', icon: 'copy', data: { m: m[0] } }) + (e.length ? btn('Enregistrer ce repas', 'nut.savemeal', { cls: 'sm', icon: 'download', data: { m: m[0] } }) : '') + '</div>');
    }).join('');
    return nav + totals + meals;
  },
  foodsHtml: function () {
    var q = (App.state.foodQ || '').toLowerCase(), list = db.foodItems.filter(function (f) { return !q || f.nom.toLowerCase().indexOf(q) >= 0; }).sort(function (a, b) { return (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || a.nom.localeCompare(b.nom, 'fr'); });
    return '<div class="fld"><input type="search" placeholder="Rechercher dans mes aliments" value="' + esc(App.state.foodQ || '') + '" data-inp="food.q"></div><div id="food-list">' + Nutrition.foodListHtml(list) + '</div>';
  },
  foodListHtml: function (list) {
    if (!list.length) return card('', emptyState(db.foodItems.length ? 'Aucun aliment ne correspond.' : 'Aucun aliment enregistré. Crée tes aliments (valeurs pour 100 g, lues sur l’emballage) ou enregistre-les depuis la saisie du journal.', btn('Nouvel aliment', 'food.new', { cls: 'primary', icon: 'plus' })));
    return card('Mes aliments <small>(valeurs pour 100 g)</small>', list.map(function (f) { return '<div class="list-i"><div class="grow"><b>' + esc(f.nom) + '</b><small>' + fmtN(f.k, 0) + ' kcal · P ' + fmtN(f.p, 1) + ' · G ' + fmtN(f.c, 1) + ' · L ' + fmtN(f.l, 1) + (f.f ? ' · fibres ' + fmtN(f.f, 1) : '') + '</small></div>' + ibtn('heart', 'food.fav', f.id, { title: 'Favori', cls: f.fav ? 'on' : '' }) + ibtn('edit', 'food.edit', f.id, { title: 'Modifier' }) + ibtn('trash', 'food.del', f.id, { title: 'Supprimer', cls: 'danger' }) + '</div>'; }).join(''));
  },
  mealsHtml: function () {
    if (!db.savedMeals.length) return card('', emptyState('Aucun repas enregistré. Dans le journal, utilise « Enregistrer ce repas » pour réutiliser facilement tes repas favoris.'));
    return db.savedMeals.map(function (m) {
      var k = sum(m.items.map(function (i) { return i.kcal; })), p = sum(m.items.map(function (i) { return i.p; })), c = sum(m.items.map(function (i) { return i.c; })), l = sum(m.items.map(function (i) { return i.l; }));
      return card(esc(m.nom), '<p class="muted">' + fmtN(k, 0) + ' kcal · P ' + fmtN(p, 0) + ' · G ' + fmtN(c, 0) + ' · L ' + fmtN(l, 0) + '</p>' + m.items.map(function (i) { return '<div class="list-i"><span class="grow">' + esc(i.nom) + ' <small>' + fmtN(i.g, 0) + ' g</small></span><small>' + fmtN(i.kcal, 0) + ' kcal</small></div>'; }).join(''), { right: btn('Ajouter au journal', 'meal.use', { cls: 'sm primary', data: { id: m.id } }) + ibtn('trash', 'meal.del', m.id, { title: 'Supprimer', cls: 'danger' }) });
    }).join('');
  },

  /* ----- ajout d'aliment ----- */
  addFood: function (meal) { App.state.addCtx = { meal: meal, date: Nutrition.date(), q: '' }; Nutrition.pickModal(); },
  pickModal: function () {
    var cx = App.state.addCtx;
    openModal('<div class="dlg-b"><div class="fld"><input type="search" id="nut-q" placeholder="Nom de l’aliment" data-inp="nut.search" value="' + esc(cx.q || '') + '" autocomplete="off"></div><div class="row" style="margin-bottom:10px">' + btn('Chercher en ligne', 'nut.online', { icon: 'search', cls: 'sm primary' }) + btn('Code-barres', 'nut.barcode', { icon: 'search', cls: 'sm' }) + btn('Saisie manuelle', 'nut.manual', { icon: 'edit', cls: 'sm' }) + btn('Repas enregistré', 'nut.savedpick', { icon: 'heart', cls: 'sm' }) + '</div><div id="nut-online"></div><h3 style="margin:8px 0 4px;font-size:.9rem" class="muted">Mes aliments</h3><div id="nut-results">' + Nutrition.pickList() + '</div></div>', { title: lookup(MEALS, cx.meal) });
  },
  pickList: function () {
    var q = ((App.state.addCtx || {}).q || '').toLowerCase();
    var list = db.foodItems.filter(function (f) { return !q || f.nom.toLowerCase().indexOf(q) >= 0; }).sort(function (a, b) { return (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || a.nom.localeCompare(b.nom, 'fr'); }).slice(0, 30);
    if (!list.length) return '<p class="muted">' + (db.foodItems.length ? 'Aucun aliment ne correspond.' : 'Aucun aliment enregistré pour l’instant : cherche en ligne ou fais une saisie manuelle.') + '</p>';
    return list.map(function (f) { return '<div class="list-i" data-act="nut.pick" data-id="' + f.id + '" style="cursor:pointer"><div class="grow"><b>' + (f.fav ? '♥ ' : '') + esc(f.nom) + '</b><small>' + fmtN(f.k, 0) + ' kcal / 100 g · ' + 'P ' + fmtN(f.p, 0) + ' G ' + fmtN(f.c, 0) + ' L ' + fmtN(f.l, 0) + '</small></div>' + icon('right', 16) + '</div>'; }).join('');
  },
  searchOnline: function (q) {
    var url = 'https://world.openfoodfacts.org/cgi/search.pl?search_terms=' + encodeURIComponent(q) + '&search_simple=1&action=process&json=1&page_size=15&lc=fr&fields=product_name,brands,nutriments';
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 12000);
    return fetch(url, { signal: ctl.signal }).then(function (r) { clearTimeout(t); if (!r.ok) throw new Error('Service indisponible (' + r.status + ')'); return r.json(); }).then(function (j) {
      return (j.products || []).map(function (p) {
        var n = p.nutriments || {}, k = Number(n['energy-kcal_100g']), pr = Number(n['proteins_100g']), c = Number(n['carbohydrates_100g']), l = Number(n['fat_100g']), f = Number(n['fiber_100g']);
        return { nom: (p.product_name || '').trim() + (p.brands ? ' (' + String(p.brands).split(',')[0].trim() + ')' : ''), k: k, p: pr, c: c, l: l, f: isFinite(f) ? f : 0, ok: p.product_name && [k, pr, c, l].every(isFinite) };
      }).filter(function (x) { return x.ok; });
    });
  },
  qtyModal: function (food) {
    var cx = App.state.addCtx; cx.food = food;
    openModal('<form id="qty-form" class="mform" novalidate><div class="fld"><b>' + esc(food.nom) + '</b><br><small>Pour 100 g : ' + fmtN(food.k, 0) + ' kcal · P ' + fmtN(food.p, 1) + ' · G ' + fmtN(food.c, 1) + ' · L ' + fmtN(food.l, 1) + '</small></div><div class="fld"><label for="qty-g">Quantité</label><div class="inp-suf"><input id="qty-g" name="g" inputmode="decimal" value="' + (food.portion || 100) + '" data-inp="nut.qty" autocomplete="off"><span>g</span></div></div><div class="fld" id="qty-prev"></div>' + (food.id ? '' : '<label class="chk"><input type="checkbox" name="save" checked><span>Enregistrer dans Mes aliments</span></label>') + '<div class="dlg-f"><button type="button" class="btn ghost" data-act="nut.back">Retour</button><button class="btn primary">Ajouter</button></div></form>', { title: lookup(MEALS, cx.meal) });
    Nutrition.qtyPreview();
    $('#qty-form').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target, g = num(f.elements.g.value);
      if (!isNum(g) || g <= 0 || g > 5000) { showErr(f, 'Quantité invalide (entre 1 et 5000 g)'); return; }
      var food = cx.food;
      if (!food.id && f.elements.save && f.elements.save.checked) { var nf = { id: uid(), nom: food.nom, k: food.k, p: food.p, c: food.c, l: food.l, f: food.f || 0, fav: false, portion: g }; db.foodItems.push(nf); food = nf; }
      else if (food.id) { var ex = db.foodItems.filter(function (x) { return x.id === food.id; })[0]; if (ex) ex.portion = g; }
      Nutrition.addEntry(cx.meal, cx.date, food, g); save(); closeModal(); render(); toast('Aliment ajouté', 'ok');
    });
  },
  qtyPreview: function () {
    var cx = App.state.addCtx, g = num(($('#qty-g') || {}).value), el = $('#qty-prev'); if (!el || !cx.food) return;
    if (!isNum(g) || g <= 0) { el.innerHTML = '<small>Saisis une quantité en grammes.</small>'; return; }
    var s = Nutrition.scale(Nutrition.foodBase(cx.food), g);
    el.innerHTML = '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' + [['kcal', s.kcal], ['Prot.', s.p], ['Gluc.', s.c], ['Lip.', s.l]].map(function (x) { return '<div class="tile" style="padding:8px 10px"><div class="t-l">' + x[0] + '</div><div class="t-v" style="font-size:1.1rem">' + fmtN(x[1], x[0] === 'kcal' ? 0 : 1) + '</div></div>'; }).join('') + '</div>';
  },
  manualModal: function () {
    var cx = App.state.addCtx;
    modalForm({
      title: 'Saisie manuelle · ' + lookup(MEALS, cx.meal), intro: 'Renseigne les valeurs pour la quantité que tu manges (celles de l’emballage ramenées à ta portion).',
      fields: [{ name: 'nom', label: 'Aliment', type: 'text', required: true }, { name: 'g', label: 'Quantité', type: 'number', suffix: 'g', required: true, min: 1, max: 5000, value: 100 }, { name: 'kcal', label: 'Calories', type: 'number', suffix: 'kcal', required: true, min: 0, max: 5000, w: 'half' }, { name: 'p', label: 'Protéines', type: 'number', suffix: 'g', required: true, min: 0, max: 500, w: 'half' }, { name: 'c', label: 'Glucides', type: 'number', suffix: 'g', required: true, min: 0, max: 800, w: 'half' }, { name: 'l', label: 'Lipides', type: 'number', suffix: 'g', required: true, min: 0, max: 500, w: 'half' }, { name: 'f', label: 'Fibres (facultatif)', type: 'number', suffix: 'g', min: 0, max: 200, w: 'half' }, { name: 'save', label: 'Enregistrer dans Mes aliments', type: 'checkbox', value: true }],
      onSubmit: function (v) {
        var k = 100 / v.g, b = [round(v.kcal * k, 2), round(v.p * k, 2), round(v.c * k, 2), round(v.l * k, 2), round((v.f || 0) * k, 2)];
        db.nutrition.push({ id: uid(), date: cx.date, repas: cx.meal, nom: v.nom, g: v.g, kcal: v.kcal, p: v.p, c: v.c, l: v.l, f: v.f || 0, b: b });
        if (v.save && !db.foodItems.some(function (x) { return x.nom.toLowerCase() === v.nom.toLowerCase(); })) db.foodItems.push({ id: uid(), nom: v.nom, k: b[0], p: b[1], c: b[2], l: b[3], f: b[4], fav: false, portion: v.g });
        save(); render(); toast('Aliment ajouté', 'ok');
      }
    });
  },
  editModal: function (id) {
    var x = db.nutrition.filter(function (e) { return e.id === id; })[0]; if (!x) return;
    modalForm({
      title: 'Modifier : ' + x.nom, fields: [{ name: 'nom', label: 'Aliment', type: 'text', required: true, value: x.nom }, { name: 'g', label: 'Quantité', type: 'number', suffix: 'g', required: true, min: 1, max: 5000, value: x.g }, { name: 'kcal', label: 'Calories', type: 'number', suffix: 'kcal', required: true, min: 0, w: 'half', value: x.kcal }, { name: 'p', label: 'Protéines', type: 'number', suffix: 'g', required: true, min: 0, w: 'half', value: x.p }, { name: 'c', label: 'Glucides', type: 'number', suffix: 'g', required: true, min: 0, w: 'half', value: x.c }, { name: 'l', label: 'Lipides', type: 'number', suffix: 'g', required: true, min: 0, w: 'half', value: x.l }, { name: 'f', label: 'Fibres', type: 'number', suffix: 'g', min: 0, w: 'half', value: x.f || 0 }],
      intro: 'Si tu changes seulement la quantité, les valeurs nutritionnelles sont recalculées automatiquement.',
      onSubmit: function (v) {
        var same = v.kcal === x.kcal && v.p === x.p && v.c === x.c && v.l === x.l && (v.f || 0) === (x.f || 0);
        if (v.g !== x.g && same && x.b) { var s = Nutrition.scale(x.b, v.g); x.kcal = s.kcal; x.p = s.p; x.c = s.c; x.l = s.l; x.f = s.f; }
        else { x.kcal = v.kcal; x.p = v.p; x.c = v.c; x.l = v.l; x.f = v.f || 0; var k = 100 / v.g; x.b = [round(v.kcal * k, 2), round(v.p * k, 2), round(v.c * k, 2), round(v.l * k, 2), round((v.f || 0) * k, 2)]; }
        x.nom = v.nom; x.g = v.g; save(); render(); toast('Modifié', 'ok');
      }
    });
  },
  foodModal: function (id) {
    var f = id ? db.foodItems.filter(function (x) { return x.id === id; })[0] : null;
    modalForm({
      title: f ? 'Modifier l’aliment' : 'Nouvel aliment', intro: 'Valeurs pour 100 g, telles qu’indiquées sur l’emballage.', fields: [{ name: 'nom', label: 'Nom', type: 'text', required: true, value: f ? f.nom : '' }, { name: 'k', label: 'Calories', type: 'number', suffix: 'kcal', required: true, min: 0, max: 1000, w: 'half', value: f ? f.k : '' }, { name: 'p', label: 'Protéines', type: 'number', suffix: 'g', required: true, min: 0, max: 100, w: 'half', value: f ? f.p : '' }, { name: 'c', label: 'Glucides', type: 'number', suffix: 'g', required: true, min: 0, max: 100, w: 'half', value: f ? f.c : '' }, { name: 'l', label: 'Lipides', type: 'number', suffix: 'g', required: true, min: 0, max: 100, w: 'half', value: f ? f.l : '' }, { name: 'f', label: 'Fibres (facultatif)', type: 'number', suffix: 'g', min: 0, max: 100, value: f ? f.f : '' }],
      onSubmit: function (v) { var d = { nom: v.nom, k: v.k, p: v.p, c: v.c, l: v.l, f: v.f || 0 }; if (f) Object.assign(f, d); else db.foodItems.push(Object.assign({ id: uid(), fav: false, portion: 100 }, d)); save(); render(); toast('Aliment enregistré', 'ok'); }
    });
  },
  calModal: function (month) {
    var m = month || monthRange(Nutrition.date()).from, r = monthRange(m), first = parseYmd(r.from), off = (first.getDay() + 6) % 7, n = diffDays(r.from, r.to) + 1, cells = '';
    for (var i = 0; i < off; i++) cells += '<div></div>';
    for (var d = 0; d < n; d++) { var ds = addDays(r.from, d), dn = dayNutrition(ds); cells += '<div class="cal-d ' + (ds === today() ? 'today' : '') + (ds === Nutrition.date() ? ' sel' : '') + '" data-act="nut.pickday" data-d="' + ds + '"><b>' + (d + 1) + '</b>' + (dn.count ? '<small style="color:var(--orange)">' + fmtN(dn.kcal, 0) + '</small>' : '<span></span>') + '</div>'; }
    openModal('<div class="dlg-b"><div class="row sb" style="margin-bottom:10px">' + ibtn('left', 'nut.calnav', null, { data: { m: addMonths(m, -1) } }) + '<b>' + esc(fmtDate(m, 'month')) + '</b>' + ibtn('right', 'nut.calnav', null, { data: { m: addMonths(m, 1) } }) + '</div><div class="cal-h">' + ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(function (x) { return '<div>' + x + '</div>'; }).join('') + '</div><div class="cal">' + cells + '</div><div class="note">Les chiffres indiquent les calories enregistrées ce jour-là.</div></div>', { title: 'Calendrier alimentaire', noFocus: true });
  }
};
App.views.nutrition = {
  title: 'Nutrition',
  render: function (r) {
    var sub = r.sub || 'journal';
    var right = sub === 'aliments' ? btn('Nouvel aliment', 'food.new', { cls: 'primary', icon: 'plus' }) : '';
    return pageHead('Nutrition', right, sub === 'journal' ? fmtDate(Nutrition.date(), 'long') : '') + tabsHtml([['journal', 'Journal', '#/nutrition'], ['aliments', 'Mes aliments', '#/nutrition/aliments'], ['repas', 'Repas enregistrés', '#/nutrition/repas'], ['diete', 'Diète', '#/nutrition/diete']], sub === 'aliments' ? 'aliments' : sub === 'repas' ? 'repas' : sub === 'diete' ? 'diete' : 'journal') + (sub === 'diete' ? Diet.html() : sub === 'aliments' ? Nutrition.foodsHtml() : sub === 'repas' ? Nutrition.mealsHtml() : Nutrition.journalHtml());
  }
};
App.act['nut.prev'] = function () { App.state.nutDate = addDays(Nutrition.date(), -1); render(); };
App.act['nut.next'] = function () { App.state.nutDate = addDays(Nutrition.date(), 1); render(); };
App.act['nut.today'] = function () { App.state.nutDate = today(); render(); };
App.chg['nut.date'] = function (el) { if (validDate(el.value)) { App.state.nutDate = el.value; render(); } };
App.act['nut.cal'] = function () { Nutrition.calModal(); };
App.act['nut.calnav'] = function (el) { Nutrition.calModal(el.dataset.m); };
App.act['nut.pickday'] = function (el) { App.state.nutDate = el.dataset.d; closeModal(); go('nutrition'); render(); };
App.act['nut.add'] = function (el) { Nutrition.addFood(el.dataset.m); };
App.inp['nut.search'] = function (el) { App.state.addCtx.q = el.value; var r = $('#nut-results'); if (r) r.innerHTML = Nutrition.pickList(); };
App.inp['nut.qty'] = function () { Nutrition.qtyPreview(); };
App.act['nut.back'] = function () { Nutrition.pickModal(); };
App.act['nut.pick'] = function (el) { var f = db.foodItems.filter(function (x) { return x.id === el.dataset.id; })[0]; if (f) Nutrition.qtyModal(f); };
App.act['nut.manual'] = function () { Nutrition.manualModal(); };
App.act['nut.online'] = function () {
  var q = ($('#nut-q') || {}).value || ''; q = q.trim(); var box = $('#nut-online');
  if (q.length < 2) { toast('Saisis au moins 2 lettres', 'err'); return; }
  box.innerHTML = '<p class="muted">Recherche en cours…</p>';
  Nutrition.searchOnline(q).then(function (list) {
    App.state.addCtx.online = list;
    box.innerHTML = list.length ? '<h3 style="margin:8px 0 4px;font-size:.9rem" class="muted">Résultats Open Food Facts (pour 100 g)</h3>' + list.map(function (f, i) { return '<div class="list-i" data-act="nut.pickon" data-i="' + i + '" style="cursor:pointer"><div class="grow"><b>' + esc(f.nom) + '</b><small>' + fmtN(f.k, 0) + ' kcal · P ' + fmtN(f.p, 1) + ' G ' + fmtN(f.c, 1) + ' L ' + fmtN(f.l, 1) + '</small></div>' + icon('right', 16) + '</div>'; }).join('') + '<small>Données communautaires, à vérifier sur l’emballage.</small>' : '<p class="muted">Aucun résultat complet pour « ' + esc(q) + ' ». Essaie un autre mot ou la saisie manuelle.</p>';
  }).catch(function (e) { box.innerHTML = '<p class="neg">Recherche en ligne impossible (' + esc(e.name === 'AbortError' ? 'délai dépassé' : e.message) + '). Vérifie ta connexion ou utilise la saisie manuelle.</p>'; });
};
App.act['nut.pickon'] = function (el) { var f = (App.state.addCtx.online || [])[+el.dataset.i]; if (f) Nutrition.qtyModal({ nom: f.nom, k: f.k, p: f.p, c: f.c, l: f.l, f: f.f }); };
App.act['nut.edit'] = function (el) { Nutrition.editModal(el.dataset.id); };
App.act['nut.del'] = function (el) { db.nutrition = db.nutrition.filter(function (x) { return x.id !== el.dataset.id; }); save(); render(); };
App.act['nut.copy'] = function (el) {
  var meal = el.dataset.m, date = Nutrition.date();
  modalForm({
    title: 'Copier depuis un autre jour', fields: [{ name: 'date', label: 'Jour à copier', type: 'date', required: true, value: addDays(date, -1) }, { name: 'src', label: 'Repas à copier', type: 'select', options: [['all', 'Tous les repas du jour (chacun dans son repas)']].concat(MEALS), value: meal }],
    onSubmit: function (v) {
      if (v.date === date && v.src === 'all') return 'Choisis un autre jour';
      var src = db.nutrition.filter(function (x) { return x.date === v.date && (v.src === 'all' || x.repas === v.src); });
      if (!src.length) return 'Aucun aliment enregistré à cette date pour ce choix';
      src.forEach(function (x) { var c = Object.assign({}, x, { id: uid(), date: date }); if (v.src !== 'all') c.repas = meal; db.nutrition.push(c); });
      save(); render(); toast(src.length + ' aliment(s) copié(s)', 'ok');
    }
  });
};
App.act['nut.savemeal'] = function (el) {
  var meal = el.dataset.m, items = db.nutrition.filter(function (x) { return x.date === Nutrition.date() && x.repas === meal; }); if (!items.length) return;
  modalForm({ title: 'Enregistrer ce repas', fields: [{ name: 'nom', label: 'Nom du repas', type: 'text', required: true, placeholder: 'Ex. Petit-déj protéiné' }], onSubmit: function (v) { db.savedMeals.push({ id: uid(), nom: v.nom, items: items.map(function (x) { return { nom: x.nom, g: x.g, kcal: x.kcal, p: x.p, c: x.c, l: x.l, f: x.f || 0, b: x.b }; }) }); save(); toast('Repas enregistré', 'ok'); } });
};
App.act['nut.savedadd'] = function (el) { App.state.addCtx = { meal: el.dataset.m, date: Nutrition.date(), q: '' }; App.act['nut.savedpick'](); };
App.act['nut.savedpick'] = function () {
  var cx = App.state.addCtx;
  openModal('<div class="dlg-b">' + (db.savedMeals.length ? db.savedMeals.map(function (m) { var k = sum(m.items.map(function (i) { return i.kcal; })); return '<div class="list-i" data-act="nut.usemeal" data-id="' + m.id + '" style="cursor:pointer"><div class="grow"><b>' + esc(m.nom) + '</b><small>' + m.items.length + ' aliment(s) · ' + fmtN(k, 0) + ' kcal</small></div>' + icon('plus', 16) + '</div>'; }).join('') : '<p class="muted">Aucun repas enregistré. Dans le journal, utilise « Enregistrer ce repas » sur un repas déjà rempli.</p>') + '</div><div class="dlg-b"><button type="button" class="btn ghost" data-act="nut.back">Retour</button></div>', { title: 'Repas enregistrés · ' + lookup(MEALS, cx.meal), noFocus: true });
};
App.act['nut.usemeal'] = function (el) {
  var cx = App.state.addCtx, m = db.savedMeals.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!m) return;
  m.items.forEach(function (i) { db.nutrition.push({ id: uid(), date: cx.date, repas: cx.meal, nom: i.nom, g: i.g, kcal: i.kcal, p: i.p, c: i.c, l: i.l, f: i.f || 0, b: i.b || [i.kcal * 100 / i.g, i.p * 100 / i.g, i.c * 100 / i.g, i.l * 100 / i.g, (i.f || 0) * 100 / i.g] }); });
  save(); closeModal(); render(); toast('Repas ajouté', 'ok');
};
App.act['meal.use'] = function (el) {
  var m = db.savedMeals.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!m) return;
  modalForm({
    title: 'Ajouter « ' + m.nom + ' »', fields: [{ name: 'date', label: 'Jour', type: 'date', required: true, value: Nutrition.date(), w: 'half' }, { name: 'meal', label: 'Repas', type: 'select', options: MEALS, value: 'dejeuner', w: 'half' }],
    onSubmit: function (v) { m.items.forEach(function (i) { db.nutrition.push({ id: uid(), date: v.date, repas: v.meal, nom: i.nom, g: i.g, kcal: i.kcal, p: i.p, c: i.c, l: i.l, f: i.f || 0, b: i.b }); }); save(); App.state.nutDate = v.date; go('nutrition'); render(); toast('Repas ajouté au journal', 'ok'); }
  });
};
App.act['meal.del'] = function (el) { confirmBox('Supprimer ce repas enregistré ?').then(function (ok) { if (!ok) return; db.savedMeals = db.savedMeals.filter(function (m) { return m.id !== el.dataset.id; }); save(); render(); }); };
App.act['food.new'] = function () { Nutrition.foodModal(); };
App.act['food.edit'] = function (el) { Nutrition.foodModal(el.dataset.id); };
App.act['food.del'] = function (el) { confirmBox('Supprimer cet aliment de ta liste ? Le journal déjà rempli n’est pas modifié.').then(function (ok) { if (!ok) return; db.foodItems = db.foodItems.filter(function (f) { return f.id !== el.dataset.id; }); save(); render(); }); };
App.act['food.fav'] = function (el) { var f = db.foodItems.filter(function (x) { return x.id === el.dataset.id; })[0]; if (f) { f.fav = !f.fav; save(); render(); } };
App.inp['food.q'] = function (el) { App.state.foodQ = el.value; var q = el.value.toLowerCase(), l = $('#food-list'); if (l) l.innerHTML = Nutrition.foodListHtml(db.foodItems.filter(function (f) { return !q || f.nom.toLowerCase().indexOf(q) >= 0; }).sort(function (a, b) { return (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || a.nom.localeCompare(b.nom, 'fr'); })); };
