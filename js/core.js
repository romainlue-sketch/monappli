'use strict';
/* ============ Muscu Lgrs — noyau ============ */
var App = { views: {}, act: {}, chg: {}, sub: {}, inp: {}, state: {}, rest: null, route: null };
var db = null;
var KEY = 'fitcoach.v1';

var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

/* ---------- nombres ---------- */
function num(v) { if (v == null) return NaN; if (typeof v === 'number') return v; var s = String(v).trim().replace(/\s/g, '').replace(',', '.'); if (s === '') return NaN; var n = Number(s); return isFinite(n) ? n : NaN; }
function isNum(v) { return typeof v === 'number' && isFinite(v); }
function round(n, d) { d = d == null ? 1 : d; var f = Math.pow(10, d); return Math.round(n * f) / f; }
function fmtN(n, d) { d = d == null ? 1 : d; if (!isNum(n)) return '—'; return round(n, d).toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: 0 }); }
function sum(a) { return a.reduce(function (x, y) { return x + (y || 0); }, 0); }
function avg(a) { a = a.filter(isNum); return a.length ? sum(a) / a.length : null; }
function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
function signed(n, d, unit) { if (!isNum(n)) return '—'; d = d == null ? 1 : d; var r = round(n, d); return (r > 0 ? '+' : '') + fmtN(r, d) + (unit ? ' ' + unit : ''); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

/* ---------- dates (toujours en heure locale, format AAAA-MM-JJ) ---------- */
function pad(n) { return String(n).padStart(2, '0'); }
function ymd(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function parseYmd(s) { var p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
function today() { return ymd(new Date()); }
function addDays(s, n) { var d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); }
function diffDays(a, b) { return Math.round((parseYmd(b) - parseYmd(a)) / 86400000); }
function addMonths(s, n) { var d = parseYmd(s); d.setDate(1); d.setMonth(d.getMonth() + n); return ymd(d); }
function validDate(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || ''); }
function fmtDate(s, mode) {
  if (!validDate(s)) return '—';
  var o = mode === 'long' ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } : mode === 'short' ? { day: 'numeric', month: 'short' } : mode === 'month' ? { month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short', year: 'numeric' };
  return parseYmd(s).toLocaleDateString('fr-FR', o);
}
function weekRange(s) { var d = parseYmd(s); var wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); var from = ymd(d); return { from: from, to: addDays(from, 6) }; }
function monthRange(s) { var d = parseYmd(s); var from = ymd(new Date(d.getFullYear(), d.getMonth(), 1)); var to = ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0)); return { from: from, to: to }; }
function fmtDur(sec) { sec = Math.max(0, Math.round(sec)); var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return h ? h + ':' + pad(m) + ':' + pad(s) : pad(m) + ':' + pad(s); }

/* ---------- constantes ---------- */
var GROUPES = ['Pectoraux', 'Dos', 'Épaules', 'Biceps', 'Triceps', 'Avant-bras', 'Quadriceps', 'Ischio-jambiers', 'Fessiers', 'Mollets', 'Abdominaux'];
/* Groupes de la bibliothèque : les 11 muscles (génération, volume) plus les sports de combat et l'explosivité, qui restent hors du générateur */
var GROUPES_ALL = GROUPES.concat(['Combat', 'Explosivité']);
var GROUP_COLORS = ['#f97316', '#3b82f6', '#eab308', '#22c55e', '#ec4899', '#a78bfa', '#ef4444', '#14b8a6', '#f43f5e', '#06b6d4', '#84cc16', '#f2252d', '#fbbf24'];
var MEALS = [['petit-dej', 'Petit-déjeuner'], ['coll-matin', 'Collation du matin'], ['dejeuner', 'Déjeuner'], ['coll-aprem', 'Collation de l’après-midi'], ['diner', 'Dîner'], ['coll-soir', 'Collation du soir']];
var MEASURE_TYPES = [['taille', 'Tour de taille'], ['ventre', 'Tour de ventre'], ['poitrine', 'Tour de poitrine'], ['bras_g', 'Tour de bras gauche'], ['bras_d', 'Tour de bras droit'], ['avantbras', 'Tour d’avant-bras'], ['epaules', 'Tour d’épaules'], ['cuisse_g', 'Tour de cuisse gauche'], ['cuisse_d', 'Tour de cuisse droite'], ['mollet_g', 'Tour de mollet gauche'], ['mollet_d', 'Tour de mollet droit'], ['hanches', 'Tour de hanches'], ['cou', 'Tour de cou']];
var PROG_TYPES = [['masse', 'Prise de masse'], ['seche', 'Sèche'], ['recomp', 'Recomposition corporelle'], ['perso', 'Personnalisé']];
var PROG_STATUS = [['actif', 'Actif'], ['termine', 'Terminé'], ['archive', 'Archivé']];
var SEED_EXOS = {
  'Pectoraux': ['Développé couché barre', 'Développé couché haltères', 'Développé incliné haltères', 'Développé incliné barre', 'Développé décliné', 'Écartés poulie vis-à-vis', 'Pec deck', 'Pompes'],
  'Dos': ['Tractions', 'Tirage vertical', 'Tirage horizontal poulie', 'Rowing barre', 'Rowing haltère un bras', 'Soulevé de terre', 'Pull-over poulie'],
  'Épaules': ['Développé militaire barre', 'Développé épaules haltères', 'Élévations latérales', 'Oiseau haltères', 'Face pull', 'Shrugs'],
  'Biceps': ['Curl barre EZ', 'Curl haltères alterné', 'Curl marteau', 'Curl pupitre', 'Curl poulie basse'],
  'Triceps': ['Dips', 'Barre au front', 'Extension poulie haute', 'Extension nuque haltère', 'Développé couché prise serrée'],
  'Avant-bras': ['Curl poignets', 'Curl inversé', 'Marche du fermier'],
  'Quadriceps': ['Squat barre', 'Presse à cuisses', 'Leg extension', 'Fentes marchées', 'Squat bulgare', 'Hack squat'],
  'Ischio-jambiers': ['Soulevé de terre roumain', 'Leg curl allongé', 'Leg curl assis', 'Good morning'],
  'Fessiers': ['Hip thrust', 'Fentes arrière', 'Abduction machine', 'Kickback poulie'],
  'Mollets': ['Mollets debout machine', 'Mollets assis', 'Mollets à la presse'],
  'Abdominaux': ['Crunch', 'Relevé de jambes suspendu', 'Gainage planche', 'Crunch poulie haute', 'Roue abdominale', 'Russian twist']
};

/* ---------- base de données locale ---------- */
function seedExercises() {
  var out = [];
  GROUPES.forEach(function (g) { (SEED_EXOS[g] || []).forEach(function (n) { out.push({ id: uid(), nom: n, groupe: g, img: '', note: '', custom: false }); }); });
  return out;
}
function newDB() {
  return {
    v: 1, ui2: 1,
    profile: { nom: '', sexe: 'homme', age: null, taille: null, poidsDepart: null, poidsObjectif: null, dateDepart: null, seancesSemaine: 4, niveau: '', objectif: 'maintien', kcal: null, prot: null, gluc: null, lip: null, fib: null, pas: 10000, unites: { poids: 'kg', longueur: 'cm' }, accent: 'rouge', logo: 'haltere', logoImg: '', onboarded: false, objectifPhysique: '', lieu: '', dureeSeance: 60 },
    weights: [], measures: [], measureTypes: [], programs: [], exercises: seedExercises(), sessions: [], foodItems: [], nutrition: [], savedMeals: [], activity: [], goals: [], restDays: [], cardio: [], daily: {}, currentSession: null
  };
}
function migrate(d) {
  var base = newDB();
  if (!d || typeof d !== 'object') return base;
  if (!d.ui2 && d.profile) { d.profile.accent = 'rouge'; d.profile.onboarded = true; d.ui2 = 1; }
  Object.keys(base).forEach(function (k) { if (d[k] === undefined) d[k] = base[k]; });
  Object.keys(base.profile).forEach(function (k) { if (d.profile[k] === undefined) d.profile[k] = base.profile[k]; });
  if (!d.profile.unites) d.profile.unites = base.profile.unites;
  ['weights', 'measures', 'measureTypes', 'programs', 'exercises', 'sessions', 'foodItems', 'nutrition', 'savedMeals', 'activity', 'goals', 'restDays'].forEach(function (k) { if (!Array.isArray(d[k])) d[k] = []; });
  return d;
}
function loadDB() {
  var raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) { App.storageBlocked = true; }
  if (raw) {
    try { db = migrate(JSON.parse(raw)); return; }
    catch (e) { try { localStorage.setItem(KEY + '.corrompu', raw); } catch (x) { } App.loadError = true; }
  }
  db = newDB();
  if (!App.loadError) save();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); App.saveErr = false; }
  catch (e) { if (!App.saveErr) toast('Sauvegarde impossible : stockage plein ou bloqué par le navigateur', 'err'); App.saveErr = true; }
}

/* ---------- unités (stockage toujours en kg et cm) ---------- */
function wUnit() { return db.profile.unites.poids; }
function lUnit() { return db.profile.unites.longueur; }
function kgToDisp(kg) { return wUnit() === 'lb' ? kg * 2.2046226 : kg; }
function dispToKg(v) { return wUnit() === 'lb' ? v / 2.2046226 : v; }
function cmToDisp(cm) { return lUnit() === 'in' ? cm / 2.54 : cm; }
function dispToCm(v) { return lUnit() === 'in' ? v * 2.54 : v; }
function fmtW(kg, d) { return isNum(kg) ? fmtN(kgToDisp(kg), d == null ? 1 : d) + ' ' + wUnit() : '—'; }
function fmtL(cm, d) { return isNum(cm) ? fmtN(cmToDisp(cm), d == null ? 1 : d) + ' ' + lUnit() : '—'; }
function dispW(kg, d) { return isNum(kg) ? round(kgToDisp(kg), d == null ? 1 : d) : ''; }
function dispL(cm, d) { return isNum(cm) ? round(cmToDisp(cm), d == null ? 1 : d) : ''; }

/* ---------- icônes ---------- */
var ICONS = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>', scale: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10a4 4 0 0 1 8 0"/><path d="M12 10l2-2"/>',
  ruler: '<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>', dumbbell: '<path d="M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12"/>',
  utensils: '<path d="M6 3v7a2 2 0 0 0 2 2v9M10 3v7M6 7h4"/><path d="M17 3c-2 2-3 5-3 8h3v10"/>', calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M12 12h2M8 16h2M12 16h2"/>',
  steps: '<path d="M8 4c2 0 3 2 3 4s-1 3-3 3-3-1-3-3 1-4 3-4z"/><path d="M16 12c2 0 3 2 3 4s-1 4-3 4-3-2-3-4 1-4 3-4z"/>', target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-8M2 20h20"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', check: '<path d="M5 12l5 5 9-10"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', play: '<path d="M7 4l13 8-13 8z"/>', timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', camera: '<path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13" r="4"/>',
  download: '<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>', upload: '<path d="M12 16V5M7 9l5-5 5 5M4 20h16"/>', flame: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
  up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/>',
  heart: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/>', file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>', pause: '<path d="M8 5v14M16 5v14"/>', flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1"/>', repeat: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5"/>'
};
function icon(n, s) { s = s || 18; return '<svg class="ic" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || '') + '</svg>'; }

/* ---------- composants HTML ---------- */
function pageHead(title, right, sub) { return '<div class="ph"><div><h1>' + esc(title) + '</h1>' + (sub ? '<p class="muted mb0">' + sub + '</p>' : '') + '</div><div class="ph-r">' + (right || '') + '</div></div>'; }
function card(title, body, o) { o = o || {}; return '<section class="card ' + (o.cls || '') + '">' + (title || o.right ? '<div class="card-h"><h3>' + (title || '') + '</h3><div class="card-r">' + (o.right || '') + '</div></div>' : '') + body + '</section>'; }
function tile(label, value, sub, o) { o = o || {}; return '<div class="tile ' + (o.cls || '') + '"><div class="t-l">' + label + '</div><div class="t-v">' + value + '</div>' + (sub ? '<div class="t-s">' + sub + '</div>' : '') + (o.extra || '') + '</div>'; }
function progressBar(pct, o) { o = o || {}; return '<div class="pb ' + (o.cls || '') + '"><i style="width:' + clamp(pct || 0, 0, 100) + '%"></i></div>'; }
function emptyState(msg, btn) { return '<div class="empty"><p>' + msg + '</p>' + (btn || '') + '</div>'; }
function tabsHtml(items, active) { return '<div class="tabs">' + items.map(function (i) { return '<a class="tab ' + (i[0] === active ? 'on' : '') + '" href="' + i[2] + '">' + i[1] + (i[3] ? '<span class="dot"></span>' : '') + '</a>'; }).join('') + '</div>'; }
function btn(label, act, o) { o = o || {}; var d = ''; Object.keys(o.data || {}).forEach(function (k) { d += ' data-' + k + '="' + esc(o.data[k]) + '"'; }); return '<button type="button" class="btn ' + (o.cls || '') + '" data-act="' + act + '"' + d + '>' + (o.icon ? icon(o.icon, o.iconSize || 16) : '') + (label ? '<span>' + label + '</span>' : '') + '</button>'; }
function ibtn(ic, act, id, o) { o = o || {}; var d = ''; Object.keys(o.data || {}).forEach(function (k) { d += ' data-' + k + '="' + esc(o.data[k]) + '"'; }); return '<button type="button" class="icon-btn ' + (o.cls || '') + '" title="' + esc(o.title || '') + '" aria-label="' + esc(o.title || ic) + '" data-act="' + act + '"' + (id != null ? ' data-id="' + esc(id) + '"' : '') + d + '>' + icon(ic, 16) + '</button>'; }
function opt(list, sel) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(sel) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
function lookup(list, key) { var r = list.filter(function (x) { return x[0] === key; })[0]; return r ? r[1] : key; }
function groupColor(g) { var i = GROUPES_ALL.indexOf(g); return GROUP_COLORS[i < 0 ? 0 : i]; }

/* ---------- fenêtres modales ---------- */
function openModal(html, o) {
  o = o || {};
  $('#modal-root').innerHTML = '<div class="ov" data-act="modal.bg"><div class="dlg ' + (o.wide ? 'wide' : '') + '" role="dialog" aria-modal="true"><div class="dlg-h"><h3>' + esc(o.title || '') + '</h3><button type="button" class="icon-btn" data-act="modal.close" aria-label="Fermer">' + icon('x', 16) + '</button></div>' + html + '</div></div>';
  App.modalOnClose = o.onClose || null;
  var f = $('#modal-root input:not([type=hidden]):not([type=checkbox]),#modal-root select');
  if (f && !o.noFocus && window.innerWidth > 700) f.focus();
}
function closeModal() { $('#modal-root').innerHTML = ''; var cb = App.modalOnClose; App.modalOnClose = null; if (cb) cb(); }
function fieldHtml(f) {
  var id = 'f_' + f.name, v = f.value == null ? '' : f.value, input;
  if (f.type === 'select') {
    input = '<select id="' + id + '" name="' + f.name + '">' + (f.options || []).map(function (o) {
      if (o.group) return '<optgroup label="' + esc(o.group) + '">' + o.items.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (String(x[0]) === String(v) ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</optgroup>';
      return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
    }).join('') + '</select>';
  } else if (f.type === 'textarea') input = '<textarea id="' + id + '" name="' + f.name + '" rows="' + (f.rows || 3) + '" placeholder="' + esc(f.placeholder || '') + '">' + esc(v) + '</textarea>';
  else if (f.type === 'checkbox') return '<label class="chk"><input type="checkbox" name="' + f.name + '"' + (f.value ? ' checked' : '') + '><span>' + esc(f.label) + '</span></label>';
  else if (f.type === 'file') input = '<input id="' + id + '" type="file" name="' + f.name + '" accept="' + (f.accept || 'image/*') + '">';
  else {
    var t = f.type === 'number' ? 'text' : (f.type || 'text');
    var im = f.type === 'number' ? ' inputmode="' + (f.int ? 'numeric' : 'decimal') + '"' : '';
    input = '<input id="' + id + '" name="' + f.name + '" type="' + t + '"' + im + ' value="' + esc(v) + '" placeholder="' + esc(f.placeholder || '') + '"' + (f.readonly ? ' readonly' : '') + ' autocomplete="off">';
  }
  return '<div class="fld ' + (f.w === 'half' ? 'half' : '') + '"><label for="' + id + '">' + esc(f.label) + (f.required ? ' *' : '') + '</label>' + (f.suffix ? '<div class="inp-suf">' + input + '<span>' + esc(f.suffix) + '</span></div>' : input) + (f.hint ? '<small>' + esc(f.hint) + '</small>' : '') + '</div>';
}
function readFields(form, fields) {
  var vals = {};
  for (var i = 0; i < fields.length; i++) {
    var f = fields[i], el = form.elements[f.name]; if (!el) continue; var v;
    if (f.type === 'checkbox') v = el.checked;
    else if (f.type === 'file') v = (el.files && el.files[0]) || null;
    else if (f.type === 'number') {
      var raw = String(el.value).trim();
      if (raw === '') v = null;
      else {
        v = num(raw);
        if (!isNum(v)) return { err: '« ' + f.label + ' » doit être un nombre' };
        if (f.min != null && v < f.min) return { err: '« ' + f.label + ' » doit être supérieur ou égal à ' + f.min };
        if (f.max != null && v > f.max) return { err: '« ' + f.label + ' » doit être inférieur ou égal à ' + f.max };
      }
      if (f.required && v == null) return { err: '« ' + f.label + ' » est obligatoire' };
    } else {
      v = String(el.value).trim();
      if (f.required && !v) return { err: '« ' + f.label + ' » est obligatoire' };
      if (f.type === 'date' && v && !validDate(v)) return { err: '« ' + f.label + ' » : date invalide' };
    }
    vals[f.name] = v;
  }
  return { vals: vals };
}
function showErr(form, msg) { var e = form.querySelector('.ferr'); if (!e) { e = document.createElement('div'); e.className = 'ferr'; form.insertBefore(e, form.firstChild); } e.textContent = msg; e.scrollIntoView({ block: 'nearest' }); }
function modalForm(o) {
  var fields = o.fields || [];
  openModal('<form class="mform" novalidate>' + (o.intro ? '<div class="fld"><small>' + o.intro + '</small></div>' : '') + fields.map(fieldHtml).join('') + '<div class="dlg-f">' + (o.extraBtn || '') + '<button type="button" class="btn ghost" data-act="modal.close">Annuler</button><button class="btn ' + (o.danger ? 'danger' : 'primary') + '">' + esc(o.submit || 'Enregistrer') + '</button></div></form>', { title: o.title, wide: o.wide });
  var form = $('#modal-root form');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var r = readFields(form, fields);
    if (r.err) { showErr(form, r.err); return; }
    var res; try { res = o.onSubmit(r.vals, form); } catch (x) { console.error(x); showErr(form, 'Erreur : ' + x.message); return; }
    Promise.resolve(res).then(function (out) { if (typeof out === 'string') showErr(form, out); else if (out !== false) closeModal(); }, function (x) { console.error(x); showErr(form, 'Erreur : ' + (x && x.message || x)); });
  });
  return form;
}
function confirmBox(msg, o) {
  o = o || {};
  return new Promise(function (resolve) {
    openModal('<div class="dlg-b"><p>' + msg + '</p></div><div class="dlg-b row" style="justify-content:flex-end"><button type="button" class="btn ghost" data-act="modal.close">' + esc(o.cancel || 'Annuler') + '</button><button type="button" class="btn ' + (o.danger === false ? 'primary' : 'danger') + '" id="cb-ok">' + esc(o.ok || 'Supprimer') + '</button></div>', { title: o.title || 'Confirmation', noFocus: true, onClose: function () { resolve(false); } });
    $('#cb-ok').onclick = function () { App.modalOnClose = null; $('#modal-root').innerHTML = ''; resolve(true); };
  });
}
function toast(msg, type) {
  var t = document.createElement('div'); t.className = 'toast ' + (type || ''); t.textContent = msg; $('#toasts').appendChild(t);
  setTimeout(function () { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(function () { t.remove(); }, 300); }, type === 'err' ? 4500 : 2200);
}

/* ---------- photos : IndexedDB (restent sur l'appareil) ---------- */
var Photos = {
  _db: null,
  open: function () {
    var self = this;
    if (self._db) return Promise.resolve(self._db);
    return new Promise(function (res, rej) {
      if (!window.indexedDB) return rej(new Error('IndexedDB indisponible'));
      var r = indexedDB.open('fitcoach-photos', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('photos', { keyPath: 'id' }); };
      r.onsuccess = function () { self._db = r.result; res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  },
  tx: function (mode, fn) {
    return this.open().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction('photos', mode), req = fn(t.objectStore('photos'));
        t.oncomplete = function () { res(req && req.result); };
        t.onerror = t.onabort = function () { rej(t.error); };
      });
    });
  },
  add: function (rec) { return this.tx('readwrite', function (s) { return s.put(rec); }); },
  all: function () { return this.tx('readonly', function (s) { return s.getAll(); }); },
  del: function (id) { return this.tx('readwrite', function (s) { return s.delete(id); }); },
  clear: function () { return this.tx('readwrite', function (s) { return s.clear(); }); }
};
function resizeImage(file, maxPx, q) {
  return new Promise(function (resolve, reject) {
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var r = Math.min(1, maxPx / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); resolve(c.toDataURL('image/jpeg', q || 0.82));
    };
    img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('Image illisible')); };
    img.src = url;
  });
}

/* ---------- téléchargement ---------- */
function download(name, mime, text) {
  var b = new Blob([text], { type: mime }), a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function csvCell(v) { if (v == null) return ''; if (typeof v === 'number') return String(v).replace('.', ','); var s = String(v); return /[;"\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
function toCSV(cols, rows) { return '﻿' + [cols.map(function (c) { return csvCell(c[1]); }).join(';')].concat(rows.map(function (r) { return cols.map(function (c) { return csvCell(r[c[0]]); }).join(';'); })).join('\r\n'); }

/* ---------- minuteur de repos ---------- */
var _audio = null;
function unlockAudio() { try { if (!_audio) { var C = window.AudioContext || window.webkitAudioContext; if (C) _audio = new C(); } if (_audio && _audio.state === 'suspended') _audio.resume(); } catch (e) { } }
function beep() {
  try { unlockAudio(); if (!_audio) return; var o = _audio.createOscillator(), g = _audio.createGain(); o.connect(g); g.connect(_audio.destination); o.frequency.value = 880; g.gain.setValueAtTime(0.25, _audio.currentTime); g.gain.exponentialRampToValueAtTime(0.001, _audio.currentTime + 0.6); o.start(); o.stop(_audio.currentTime + 0.6); } catch (e) { }
  try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) { }
}
function startRest(sec, label) { if (!sec || sec <= 0) return; App.rest = { end: Date.now() + sec * 1000, total: sec, label: label || '', done: false }; drawRest(); }
function stopRest() { App.rest = null; $('#rest').innerHTML = ''; }
function drawRest() {
  var r = App.rest, el = $('#rest'); if (!r) { el.innerHTML = ''; return; }
  var left = Math.max(0, Math.ceil((r.end - Date.now()) / 1000));
  el.innerHTML = '<div class="rest-box ' + (r.done ? 'done' : '') + '">' + icon('timer', 22) + '<div class="big" id="rest-t">' + (r.done ? 'Go !' : fmtDur(left)) + '</div><div class="sp"><small>' + (r.done ? 'Repos terminé' : 'Repos') + '</small><div style="font-size:13px">' + esc(r.label) + '</div></div>' + (r.done ? '' : '<button class="btn sm" data-act="rest.add" data-s="-15">−15 s</button><button class="btn sm" data-act="rest.add" data-s="15">+15 s</button>') + '<button class="btn sm primary" data-act="rest.stop">' + (r.done ? 'OK' : 'Passer') + '</button></div>';
}
function tick() {
  var r = App.rest;
  if (r) {
    var left = Math.ceil((r.end - Date.now()) / 1000);
    if (!r.done && left <= 0) { r.done = true; beep(); drawRest(); setTimeout(function () { if (App.rest === r) stopRest(); }, 6000); }
    else if (!r.done) { var t = $('#rest-t'); if (t) t.textContent = fmtDur(left); }
  }
  var cs = db && db.currentSession, el = $('#sess-elapsed');
  if (cs && el) el.textContent = fmtDur((Date.now() - cs.debut) / 1000);
}
App.act['rest.add'] = function (el) { if (App.rest && !App.rest.done) { App.rest.end += Number(el.dataset.s) * 1000; drawRest(); } };
App.act['rest.stop'] = function () { stopRest(); };

/* ---------- navigation ---------- */
var NAV = [['dashboard', 'Tableau de bord', 'home'], ['poids', 'Poids', 'scale'], ['mesures', 'Mensurations', 'ruler'], ['training', 'Entraînement', 'dumbbell'], ['corps', 'Corps et force', 'trend'], ['nutrition', 'Nutrition', 'utensils'], ['calc', 'Calculateur', 'calc'], ['activite', 'Activité', 'steps'], ['objectifs', 'Objectifs', 'target'], ['calendrier', 'Calendrier', 'calendar'], ['bilans', 'Bilans et rapports', 'chart'], ['reglages', 'Paramètres', 'sliders']];
var TAB_MAIN = ['dashboard', 'training', 'nutrition', 'poids'];
function go(path) { if (location.hash === '#/' + path) render(); else location.hash = '#/' + path; }
function parseHash() {
  var h = (location.hash || '#/dashboard').replace(/^#\/?/, '').split('?')[0];
  var p = h.split('/');
  return { name: p[0] || 'dashboard', sub: p[1] || '', rest: p.slice(2) };
}
var APP_NAME = 'Muscu Lgrs';
var LOGOS = [
  ['haltere', 'Haltère', '<rect x="9" y="21" width="30" height="6" rx="2"/><rect x="5" y="14" width="6" height="20" rx="2"/><rect x="37" y="14" width="6" height="20" rx="2"/><rect x="12" y="17" width="5" height="14" rx="1.5"/><rect x="31" y="17" width="5" height="14" rx="1.5"/>'],
  ['eclair', 'Éclair', '<path d="M27 6L12 27h10l-3 15 17-23H26z"/>'],
  ['kettlebell', 'Kettlebell', '<path d="M17 18a7 7 0 0 1 14 0" fill="none" stroke="#04120a" stroke-width="4" stroke-linecap="round"/><path d="M24 17c-9 0-14 6-14 13 0 5 3 8 8 8h12c5 0 8-3 8-8 0-7-5-13-14-13z"/>'],
  ['montagne', 'Sommet', '<path d="M4 38L19 12l9 15 5-8 11 19z"/>'],
  ['medaille', 'Médaille', '<path d="M14 5h8l2 10-6 3zM34 5h-8l-2 10 6 3z"/><circle cx="24" cy="30" r="12"/>'],
  ['monogramme', 'Monogramme ML', '<text x="24" y="32" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="22">ML</text>']
];
function logoHtml(size, force) {
  size = size || 32; var p = db ? db.profile : { logo: 'haltere', logoImg: '' }, k = force || p.logo || 'haltere';
  if (k === 'custom' && p.logoImg && !force) return '<img class="logo" src="' + p.logoImg + '" width="' + size + '" height="' + size + '" alt="Logo" style="border-radius:' + Math.round(size * 0.24) + 'px;object-fit:cover">';
  var l = LOGOS.filter(function (x) { return x[0] === k; })[0] || LOGOS[0];
  return '<svg class="logo" width="' + size + '" height="' + size + '" viewBox="0 0 48 48" aria-label="Logo"><rect width="48" height="48" rx="11" fill="var(--accent)"/><g fill="var(--on-accent,#04120a)">' + l[2] + '</g></svg>';
}
function updateIcons() {
  var p = db.profile, key = p.logo + '|' + (p.logoImg ? p.logoImg.length : 0) + '|' + p.accent;
  if (App.iconKey === key) return; App.iconKey = key;
  var src, l = LOGOS.filter(function (x) { return x[0] === p.logo; })[0] || LOGOS[0];
  if (p.logo === 'custom' && p.logoImg) src = p.logoImg;
  else src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 48 48"><rect width="48" height="48" fill="' + (p.accent === 'bleu' ? '#3b82f6' : p.accent === 'rouge' ? '#ef2d3c' : '#22c55e') + '"/><g fill="' + (p.accent === 'rouge' ? '#fff' : '#04120a') + '" transform="translate(6 6) scale(.75)">' + l[2] + '</g></svg>');
  var img = new Image();
  img.onload = function () {
    var cv = document.createElement('canvas'); cv.width = cv.height = 180; var x = cv.getContext('2d');
    x.fillStyle = '#0b0d10'; x.fillRect(0, 0, 180, 180);
    var r = Math.max(180 / img.width, 180 / img.height); x.drawImage(img, (180 - img.width * r) / 2, (180 - img.height * r) / 2, img.width * r, img.height * r);
    var url = cv.toDataURL('image/png');
    ['apple-touch-icon', 'icon'].forEach(function (rel) { var a = document.querySelector('link[rel="' + rel + '"]'); if (a) a.href = url; });
  };
  img.src = src;
}
/* Nom de l'appli sur deux couleurs : première partie en blanc, le reste en rouge d'accent */
function brandHtml() { var w = APP_NAME.split(' '); return esc(w[0]) + (w.length > 1 ? ' <i>' + esc(w.slice(1).join(' ')) + '</i>' : ''); }
var BNAV = [['dashboard', 'Accueil', 'home'], ['training', 'Séances', 'dumbbell'], ['corps', 'Progression', 'trend'], ['nutrition', 'Nutrition', 'utensils']];
function drawNav(name) {
  var cur = NAV.filter(function (n) { return n[0] === name; })[0];
  $('#topbar').innerHTML = '<button type="button" class="burger" data-act="menu.toggle" aria-label="Ouvrir le menu" aria-expanded="' + (document.body.classList.contains('menu-open') ? 'true' : 'false') + '">' + icon('menu', 26) + '</button><a class="tb-brand" href="#/dashboard">' + logoHtml(30) + '<b>' + brandHtml() + '</b></a>' + (db.currentSession ? '' : '<span class="tb-title">' + (cur ? cur[1] : '') + '</span>') + (db.currentSession ? '<a class="tb-live" href="#/training/seance">● Séance en cours</a>' : '');
  $('#bnav').innerHTML = BNAV.map(function (n) { return '<a href="#/' + n[0] + '" class="' + (n[0] === name ? 'on' : '') + '"' + (n[0] === name ? ' aria-current="page"' : '') + '>' + icon(n[2], 22) + '<span>' + n[1] + '</span>' + (n[0] === 'training' && db.currentSession ? '<i class="dot"></i>' : '') + '</a>'; }).join('') + '<button type="button" data-act="menu.toggle" aria-label="Ouvrir le menu">' + icon('menu', 22) + '<span>Menu</span></button>';
  $('#side').innerHTML = '<div class="brand">' + logoHtml(40) + '<span class="tb-brand"><b>' + brandHtml() + '</b></span><button type="button" class="icon-btn" data-act="menu.close" aria-label="Fermer le menu" style="margin-left:auto">' + icon('x', 20) + '</button></div><nav>' + NAV.map(function (n) { return '<a class="nav-i ' + (n[0] === name ? 'on' : '') + '" href="#/' + n[0] + '" data-act="menu.close">' + icon(n[2], 20) + '<span>' + n[1] + '</span>' + (n[0] === 'training' && db.currentSession ? '<i style="margin-left:auto;width:8px;height:8px;border-radius:50%;background:var(--red)"></i>' : '') + '</a>'; }).join('') + '</nav><div class="side-foot">Données stockées uniquement sur cet appareil.</div>';
}
function setMenu(open) { document.body.classList.toggle('menu-open', !!open); var b = document.querySelector('.burger'); if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false'); }
App.act['menu.toggle'] = function () { setMenu(!document.body.classList.contains('menu-open')); };
App.act['menu.close'] = function (el, ev) { setMenu(false); };
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
function render() {
  if (!db) return;
  var r = parseHash(), v = App.views[r.name] || App.views.dashboard; if (!App.views[r.name]) r.name = 'dashboard';
  var key = r.name + '/' + r.sub, keep = App.lastKey === key ? window.scrollY : 0; App.lastKey = key; App.route = r;
  document.documentElement.setAttribute('data-accent', (db.profile.accent === 'bleu' || db.profile.accent === 'rouge') ? db.profile.accent : 'vert');
  var root = $('#view');
  Charts.reset();
  try { root.innerHTML = v.render(r); } catch (e) { console.error(e); root.innerHTML = card('Erreur d’affichage', '<p>Cette page n’a pas pu s’afficher : ' + esc(e.message) + '</p><p class="muted">Tes données ne sont pas touchées.</p>' + btn('Retour à l’accueil', 'go', { data: { to: 'dashboard' } })); }
  document.title = (v.title || APP_NAME) + ' · ' + APP_NAME;
  drawNav(r.name); try { updateIcons(); } catch (e) { }
  try { Charts.bind(root); if (v.mount) v.mount(root, r); } catch (e) { console.error(e); }
  window.scrollTo(0, keep);
}
App.act['go'] = function (el) { go(el.dataset.to); closeModalIfOpen(); };
function closeModalIfOpen() { if ($('#modal-root').innerHTML) closeModal(); }
App.act['modal.close'] = function () { closeModal(); };
App.act['modal.bg'] = function (el, ev) { if (ev.target === el) closeModal(); };

/* ---------- événements globaux (délégation) ---------- */
function formValues(f) { var o = {}; Array.prototype.forEach.call(f.elements, function (e) { if (!e.name) return; o[e.name] = e.type === 'checkbox' ? e.checked : e.value; }); return o; }
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-act]'); if (!el) return;
  var fn = App.act[el.dataset.act]; if (!fn) return;
  if (el.tagName === 'A' && el.dataset.act !== 'modal.close' && el.dataset.act !== 'menu.close') e.preventDefault();
  try { fn(el, e); } catch (x) { console.error(x); toast('Erreur : ' + x.message, 'err'); }
});
document.addEventListener('change', function (e) { var el = e.target.closest('[data-chg]'); if (!el) return; var fn = App.chg[el.dataset.chg]; if (fn) { try { fn(el, e); } catch (x) { console.error(x); toast('Erreur : ' + x.message, 'err'); } } });
document.addEventListener('input', function (e) { var el = e.target.closest('[data-inp]'); if (!el) return; var fn = App.inp[el.dataset.inp]; if (fn) { try { fn(el, e); } catch (x) { console.error(x); } } });
document.addEventListener('submit', function (e) {
  var f = e.target.closest('form[data-submit]'); if (!f) return; e.preventDefault();
  var fn = App.sub[f.dataset.submit]; if (!fn) return;
  try { fn(f, formValues(f)); } catch (x) { console.error(x); toast('Erreur : ' + x.message, 'err'); }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('#modal-root').innerHTML) closeModal(); });
window.addEventListener('hashchange', render);
