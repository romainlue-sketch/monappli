'use strict';
/* ============ Outils de séance et de nutrition issus du comparatif avec Hevy, Strong, JEFIT, Fitbod, MyFitnessPal ============ */
/* ----- Calculateur de disques ----- */
var PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
var Tools = {
  plates: function (target, bar) {
    var side = (target - bar) / 2, out = [];
    if (side < 0) return { out: [], rest: 0, bad: true };
    PLATES.forEach(function (p) { var n = Math.floor(side / p + 1e-9); if (n > 0) { out.push([p, n]); side -= n * p; } });
    return { out: out, rest: Math.round(side * 100) / 100 };
  },
  plateModal: function (ei) {
    var e = db.currentSession.exos[ei], s = e.sets.filter(function (x) { return !x.w; })[0], kg = s && s.kg ? s.kg : 60, bar = 20;
    openModal('<div class="dlg-b"><p class="muted" style="margin-top:0">Charge totale sur la barre, barre comprise. Disques de 25 à 1,25 kg (calcul en kg).</p><div class="row"><div class="fld"><label>Charge totale (kg)</label><input id="pl-t" inputmode="decimal" value="' + round(kg, 2) + '" data-inp="tool.plate"></div><div class="fld"><label>Barre (kg)</label><input id="pl-b" inputmode="decimal" value="' + bar + '" data-inp="tool.plate"></div></div><div id="pl-out"></div></div>', { title: 'Disques · ' + e.nom, noFocus: true });
    Tools.plateOut();
  },
  plateOut: function () {
    var t = num(($('#pl-t') || {}).value), b = num(($('#pl-b') || {}).value), el = $('#pl-out'); if (!el) return;
    if (!isNum(t) || !isNum(b) || t <= 0 || b < 0) { el.innerHTML = '<p class="muted">Saisis une charge valide.</p>'; return; }
    var r = Tools.plates(t, b);
    el.innerHTML = r.bad ? '<p class="neg">La charge est inférieure au poids de la barre.</p>' : '<div class="list-i"><div class="grow"><b>De chaque côté</b><small>' + (r.out.length ? r.out.map(function (x) { return x[1] + ' × ' + String(x[0]).replace('.', ',') + ' kg'; }).join(' + ') : 'Barre seule') + '</small></div></div>' + (r.rest > 0.01 ? '<div class="note">Il reste ' + String(r.rest).replace('.', ',') + ' kg par côté impossibles à charger avec ces disques. Charge réelle : ' + String(Math.round((t - 2 * r.rest) * 100) / 100).replace('.', ',') + ' kg.</div>' : '');
  },
  /* ----- Échauffement ----- */
  warm: function (ei) {
    var e = db.currentSession.exos[ei], work = e.sets.filter(function (x) { return !x.w; })[0];
    if (!work || !work.kg) { toast('Renseigne d’abord le poids de la première série de travail', 'err'); return; }
    if (e.sets.some(function (x) { return x.w; })) { toast('L’échauffement est déjà ajouté', 'err'); return; }
    var W = work.kg, steps = W < 30 ? [[0.6, 8]] : [[0.4, 10], [0.6, 5], [0.8, 3]];
    var ws = steps.map(function (s) { var kg = Math.round(W * s[0] / 2.5) * 2.5; return { reps: s[1], kg: kg, done: false, w: true }; });
    e.sets = ws.concat(e.sets); save(); render(); toast('Échauffement ajouté : ces séries ne comptent ni dans le volume ni dans les records', 'ok');
  },
  /* ----- Écran allumé pendant la séance ----- */
  wakeLock: null,
  wake: function (on) {
    try {
      if (!on) { if (Tools.wakeLock) { Tools.wakeLock.release(); Tools.wakeLock = null; } return; }
      if (!navigator.wakeLock || Tools.wakeLock) return;
      navigator.wakeLock.request('screen').then(function (l) { Tools.wakeLock = l; l.addEventListener('release', function () { Tools.wakeLock = null; }); }, function () { });
    } catch (e) { }
  },
  /* ----- Code-barres (Open Food Facts) ----- */
  lookupEAN: function (code) {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 12000);
    return fetch('https://world.openfoodfacts.org/api/v2/product/' + encodeURIComponent(code) + '.json?fields=product_name,brands,nutriments', { signal: ctl.signal }).then(function (r) { clearTimeout(t); if (!r.ok && r.status !== 404) throw new Error('Service indisponible (' + r.status + ')'); return r.json(); }).then(function (j) {
      var p = j && j.product; if (!p || !p.product_name) return null;
      var n = p.nutriments || {}, k = Number(n['energy-kcal_100g']), pr = Number(n['proteins_100g']), c = Number(n['carbohydrates_100g']), l = Number(n['fat_100g']), f = Number(n['fiber_100g']);
      if (![k, pr, c, l].every(isFinite)) return { incomplet: true };
      return { nom: p.product_name.trim() + (p.brands ? ' (' + String(p.brands).split(',')[0].trim() + ')' : ''), k: k, p: pr, c: c, l: l, f: isFinite(f) ? f : 0 };
    });
  },
  barcodeModal: function () {
    var cam = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    openModal('<div class="dlg-b"><div class="fld"><label>Code-barres (chiffres sous les barres)</label><input id="bc-in" inputmode="numeric" placeholder="Ex. 3017620422003" autocomplete="off"></div><div class="row">' + btn('Chercher', 'nut.bcgo', { cls: 'primary sm', icon: 'search' }) + (cam ? btn('Scanner avec la caméra', 'nut.bccam', { cls: 'sm', icon: 'camera' }) : '') + '</div>' + (cam ? '' : '<p class="muted" style="font-size:12.5px">Le scan par caméra n’est pas disponible sur ce navigateur. Saisis le numéro à la main.</p>') + '<div id="bc-vid"></div><div id="bc-out" style="margin-top:8px"></div><p class="muted" style="font-size:12.5px">Base Open Food Facts, alimentée par des contributeurs : vérifie les valeurs. Produit absent ou incomplet : utilise la saisie manuelle.</p></div>', { title: 'Code-barres', noFocus: true });
  },
  bcGo: function (code) {
    var out = $('#bc-out'); code = String(code || '').replace(/\D/g, '');
    if (code.length < 8) { out.innerHTML = '<p class="neg">Un code-barres compte 8 à 13 chiffres.</p>'; return; }
    out.innerHTML = '<p class="muted">Recherche en cours…</p>';
    Tools.lookupEAN(code).then(function (f) {
      if (!f) { out.innerHTML = '<p class="neg">Produit introuvable dans Open Food Facts.</p>'; return; }
      if (f.incomplet) { out.innerHTML = '<p class="neg">Produit trouvé, mais ses valeurs nutritionnelles sont incomplètes. Utilise la saisie manuelle.</p>'; return; }
      Nutrition.qtyModal(f);
    }).catch(function (e) { out.innerHTML = '<p class="neg">Recherche impossible (' + esc(e.name === 'AbortError' ? 'délai dépassé' : e.message) + ').</p>'; });
  },
  scan: function () {
    var box = $('#bc-vid'); if (!box) return;
    box.innerHTML = '<video id="bc-v" playsinline muted style="width:100%;border-radius:12px;margin-top:8px;background:#000"></video>';
    var v = $('#bc-v'), det = ('BarcodeDetector' in window) ? new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }) : null, stream = null, hits = {}, cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
    var stop = function () { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; };
    var done = function (code) { stop(); Tools.bcGo(code); box.innerHTML = ''; };
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } }).then(function (s) {
      stream = s; v.srcObject = s; v.setAttribute('playsinline', ''); v.muted = true; v.play();
      box.insertAdjacentHTML('beforeend', '<p class="muted" style="font-size:12.5px">Cadre le code-barres à l’horizontale, à 15–20 cm, bien éclairé.</p>');
      var loop = function () {
        if (!document.body.contains(v)) { stop(); return; }
        if (!v.videoWidth) { setTimeout(loop, 200); return; }
        if (det) { det.detect(v).then(function (r) { if (r && r.length) done(r[0].rawValue); else setTimeout(loop, 300); }, function () { setTimeout(loop, 500); }); return; }
        var w = Math.min(960, v.videoWidth), h = Math.round(v.videoHeight * w / v.videoWidth);
        cv.width = w; cv.height = h; cx.drawImage(v, 0, 0, w, h);
        var d = cx.getImageData(0, 0, w, h).data, g = new Uint8Array(w * h);
        for (var i = 0, j = 0; i < d.length; i += 4, j++) g[j] = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
        var found = Barcode.decode(g, w, h), ok = null;
        found.forEach(function (c) { hits[c] = (hits[c] || 0) + 1; if (hits[c] >= 3 && !ok) ok = c; });
        if (ok) done(ok); else setTimeout(loop, 120);
      };
      loop();
    }, function () { box.innerHTML = '<p class="neg">Accès à la caméra refusé. Saisis le numéro à la main.</p>'; });
  }
};
App.inp['tool.plate'] = function () { Tools.plateOut(); };
App.act['sess.plates'] = function (el) { Tools.plateModal(+el.dataset.e); };
App.act['sess.warm'] = function (el) { Tools.warm(+el.dataset.e); };
App.act['sess.ss'] = function (el) { var e = db.currentSession.exos[+el.dataset.e]; e.ss = !e.ss; save(); render(); };
App.act['nut.barcode'] = function () { Tools.barcodeModal(); };
App.act['nut.bcgo'] = function () { Tools.bcGo(($('#bc-in') || {}).value); };
App.act['nut.bccam'] = function () { Tools.scan(); };
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && db && db.currentSession && /training\/seance/.test(location.hash)) Tools.wake(true); });

/* ----- Import des pas depuis Santé (iPhone), Samsung Health ou tout fichier « date;pas » ----- */
var StepsImport = {
  parse: function (txt) {
    var out = [], bad = 0;
    String(txt || '').split(/\r?\n/).forEach(function (ln) {
      ln = ln.trim(); if (!ln) return;
      var m = ln.match(/^(\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{4})\s*[;,\t ]\s*([\d\s.,]+)$/), d, n;
      if (!m) { if (/^\d[\d\s.,]*$/.test(ln)) { d = today(); n = ln; } else { bad++; return; } }
      else { d = m[1]; n = m[2]; if (/\//.test(d)) { var q = d.split('/'); d = q[2] + '-' + ('0' + q[1]).slice(-2) + '-' + ('0' + q[0]).slice(-2); } }
      n = Math.round(Number(String(n).replace(/\s/g, '').replace(',', '.')));
      if (!validDate(d) || d > today() || !isFinite(n) || n < 0 || n > 150000) { bad++; return; }
      out.push([d, n]);
    });
    return { rows: out, bad: bad };
  },
  apply: function (rows) {
    var n = 0, kept = 0;
    rows.forEach(function (r) {
      var ex = activityOn(r[0]), pas = r[1];
      if (ex && ex.source === 'manuel' && ex.pas > pas) { kept++; return; }
      var rec = { date: r[0], pas: pas, km: round(estDistance(pas), 2), estKm: true, kcal: Math.round(estKcalActive(pas)), estKcal: true, min: ex ? ex.min : null, source: 'sante' };
      if (ex) Object.assign(ex, rec); else db.activity.push(Object.assign({ id: uid() }, rec)); n++;
    });
    save(); return { n: n, kept: kept };
  }
};
App.act['act.import'] = function () {
  openModal('<div class="dlg-b"><p class="muted" style="margin-top:0">Une ligne par jour : <b>2026-12-02;8234</b> (ou 02/12/2026;8234). Un nombre seul = les pas d’aujourd’hui. Importe un fichier .csv ou .txt, ou colle le texte.</p><div class="fld"><label>Fichier (facultatif)</label><input type="file" id="st-file" accept=".csv,.txt,text/csv,text/plain"></div><div class="fld"><label>Pas à importer</label><textarea id="st-txt" rows="6" placeholder="2026-12-01;9120&#10;2026-12-02;8234" style="width:100%"></textarea></div><div class="row">' + btn('Importer', 'act.importgo', { cls: 'primary sm' }) + btn('Raccourci iPhone', 'act.shortcut', { cls: 'sm' }) + '</div><p class="muted" style="font-size:12.5px">Si un jour contient déjà une saisie manuelle plus élevée, elle est conservée. Distance et calories sont estimées à partir des pas.</p></div>', { title: 'Importer mes pas', noFocus: true });
  var f = $('#st-file'); if (f) f.onchange = function () { var fl = f.files[0]; if (!fl) return; if (fl.size > 2e6) { toast('Fichier trop gros (2 Mo maximum)', 'err'); return; } var r = new FileReader(); r.onload = function () { $('#st-txt').value = String(r.result).slice(0, 200000); }; r.readAsText(fl); };
};
App.act['act.importgo'] = function () {
  var r = StepsImport.parse(($('#st-txt') || {}).value);
  if (!r.rows.length) { toast(r.bad ? 'Aucune ligne valide (format : 2026-12-02;8234)' : 'Rien à importer', 'err'); return; }
  var a = StepsImport.apply(r.rows); closeModal(); render();
  toast(a.n + ' jour(s) importé(s)' + (a.kept ? ', ' + a.kept + ' saisie(s) manuelle(s) conservée(s)' : '') + (r.bad ? ', ' + r.bad + ' ligne(s) ignorée(s)' : ''), 'ok');
};
App.act['act.shortcut'] = function () {
  openModal('<div class="dlg-b"><p style="margin-top:0">Une appli web ne peut pas lire Santé (iPhone) ni Samsung Health directement : Apple et Samsung ne l’autorisent que pour les applis installées depuis leur store. Voici la voie semi-automatique.</p><h3 style="font-size:.95rem;margin:10px 0 4px">iPhone (appli Raccourcis)</h3><ol style="padding-left:18px;margin:0"><li>Nouveau raccourci, action « Rechercher des échantillons Santé » : type Pas, période Aujourd’hui.</li><li>Action « Calculer les statistiques » : Somme.</li><li>Action « Copier dans le presse-papiers ».</li><li>Ajoute-le à l’écran d’accueil ou crée une automatisation à 22 h.</li><li>Dans l’appli : Importer depuis Santé, colle le nombre, Importer.</li></ol><h3 style="font-size:.95rem;margin:10px 0 4px">Samsung</h3><p style="margin:0">Samsung Health affiche tes pas par jour : note-les et colle-les au format date;pas, ou exporte tes données depuis Samsung Health (Paramètres) et mets les jours dans un fichier .csv au même format. Je n’ai pas pu vérifier le format exact de l’export Samsung, donc je ne l’importe pas directement.</p><p class="muted" style="font-size:12.5px;margin-bottom:0">Une vraie synchronisation automatique demande une application native (Apple HealthKit, Android Health Connect), ce qui est un autre projet.</p></div>', { title: 'Raccourci iPhone et Samsung' });
};

/* ----- Application Android (Capacitor) : synchronisation des pas via Health Connect ----- */
var HC = {
  native: function () { try { return !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()); } catch (e) { return false; } },
  plugin: function () { try { return (Capacitor.Plugins && Capacitor.Plugins.Health) || Capacitor.registerPlugin('Health'); } catch (e) { return null; } },
  ymd: function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); },
  sync: function (silent) {
    var H = HC.plugin(); if (!H) { if (!silent) toast('Plugin Santé introuvable dans cette application', 'err'); return Promise.resolve(); }
    var start = new Date(); start.setDate(start.getDate() - 13); start.setHours(0, 0, 0, 0);
    return Promise.resolve(H.requestAuthorization({ read: ['steps'] })).then(function () {
      return H.queryAggregated({ dataType: 'steps', startDate: start.toISOString(), endDate: new Date().toISOString(), bucket: 'day', aggregation: 'sum' });
    }).then(function (r) {
      var rows = (r && (r.samples || r.aggregatedData) || []).map(function (x) { return [HC.ymd(new Date(x.startDate)), Math.round(Number(x.value))]; }).filter(function (x) { return isFinite(x[1]) && x[1] > 0 && x[0] <= today(); });
      if (!rows.length) { if (!silent) toast('Aucun pas trouvé dans Health Connect. Vérifie que Samsung Health y partage tes pas.', 'err'); return; }
      var a = StepsImport.apply(rows); db.profile.hcOk = true; db.profile.hcLast = Date.now(); save(); render();
      if (!silent) toast(a.n + ' jour(s) synchronisé(s) depuis Health Connect', 'ok');
    }).catch(function (e) { if (!silent) toast('Synchronisation impossible : ' + (e && e.message ? e.message : 'accès refusé'), 'err'); });
  }
};
App.act['act.sync'] = function () { HC.sync(false); };
if (HC.native()) {
  var hcAuto = function () { if (db && db.profile && db.profile.hcOk && Date.now() - (db.profile.hcLast || 0) > 30 * 60000) HC.sync(true); };
  setTimeout(hcAuto, 2500);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') hcAuto(); });
}
