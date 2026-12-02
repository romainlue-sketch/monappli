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
    var cam = 'BarcodeDetector' in window && navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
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
    var v = $('#bc-v'), det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }), stream = null, stop = function () { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; };
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (s) {
      stream = s; v.srcObject = s; v.play();
      var loop = function () {
        if (!document.body.contains(v)) { stop(); return; }
        det.detect(v).then(function (r) { if (r && r.length) { stop(); Tools.bcGo(r[0].rawValue); box.innerHTML = ''; } else setTimeout(loop, 300); }, function () { setTimeout(loop, 500); });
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
