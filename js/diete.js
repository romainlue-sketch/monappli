'use strict';
/* ============ Diète : préférences, aliments, génération de plan, liste de courses ============
   Valeurs pour 100 g (poids cuit ou prêt à consommer), arrondies, de l'ordre des tables CIQUAL.
   Ce sont des ordres de grandeur : les marques et les cuissons font varier les chiffres.
   Format : nom|rôle|kcal|prot|gluc|lip|fibres|allergènes|moments|poids d'une unité (g)|nom de l'unité
   rôle : P protéine, D laitier ou équivalent végétal, C féculent, L légume, R fruit, F matière grasse
   allergènes : V viande, P porc, F poisson, C crustacés, O œuf, L lait, G gluten, N fruits à coque, A arachide, S soja
   moments : b petit-déjeuner, m repas (déjeuner, dîner), s collation */
var DIET_RAW = [
  'Blanc de poulet cuit|P|165|31|0|3.6|0|V|m', 'Cuisse de poulet sans peau cuite|P|190|27|0|9|0|V|m', 'Escalope de dinde cuite|P|150|30|0|3|0|V|m', 'Bœuf haché 5 % cuit|P|170|27|0|6|0|V|m',
  'Steak de bœuf cuit|P|190|29|0|8|0|V|m', 'Filet de porc cuit|P|165|28|0|5|0|VP|m', 'Escalope de veau cuite|P|160|30|0|4|0|V|m', 'Jambon blanc|P|110|20|1|3|0|VP|bm', 'Jambon de dinde|P|105|20|1|2|0|V|bm',
  'Saumon cuit|P|210|24|0|12|0|F|m', 'Thon au naturel|P|110|25|0|1|0|F|m', 'Cabillaud cuit|P|100|22|0|1|0|F|m', 'Merlu cuit|P|95|21|0|1|0|F|m', 'Sardines au naturel|P|190|23|0|11|0|F|m',
  'Maquereau cuit|P|240|24|0|16|0|F|m', 'Crevettes cuites|P|100|21|0|1.5|0|C|m', 'Œufs entiers|P|145|12.5|1|10|0|O|bm|55|œuf', 'Blancs d’œufs|P|50|11|0.7|0.2|0|O|bm|33|blanc',
  'Tofu ferme|P|140|15|2|8|1|S|bm', 'Tempeh|P|190|19|9|11|0|S|m', 'Seitan|P|140|25|5|2|0|GS|m', 'Protéines de soja texturées (sèches)|P|330|50|20|3|13|S|m',
  'Lentilles cuites|P|115|9|17|0.5|8||m', 'Pois chiches cuits|P|140|8|20|2.5|7||m', 'Haricots rouges cuits|P|120|8|18|0.6|7||m', 'Haricots blancs cuits|P|110|7|16|0.5|6||m',
  'Fromage blanc 0 %|D|47|8|4|0.2|0|L|bs', 'Fromage blanc 20 %|D|75|7.5|4|3.2|0|L|bs', 'Skyr nature|D|63|11|4|0.2|0|L|bs', 'Yaourt grec nature|D|115|5|4|9|0|L|bs', 'Yaourt nature|D|55|4.5|6|1.5|0|L|bs|125|pot',
  'Cottage cheese|D|95|11|3|4|0|L|bsm', 'Lait demi-écrémé|D|46|3.3|4.8|1.6|0|L|bs', 'Yaourt au soja nature|D|50|4|2.5|2.3|0.5|S|bs|125|pot', 'Boisson au soja nature|D|40|3.3|2|1.8|0.5|S|bs',
  'Whey (poudre)|D|390|80|6|6|0|L|bs|30|dose', 'Protéine de pois (poudre)|D|380|75|7|7|2||bs|30|dose',
  'Riz blanc cuit|C|130|2.7|28|0.3|0.4||m', 'Riz complet cuit|C|125|2.8|26|1|1.8||m', 'Pâtes cuites|C|150|5.5|30|0.9|1.8|G|m', 'Pâtes complètes cuites|C|150|6|29|1.2|3.5|G|m',
  'Pommes de terre vapeur|C|85|2|18|0.1|1.8||m', 'Patate douce cuite|C|90|1.6|20|0.1|3||m', 'Quinoa cuit|C|120|4.4|21|1.9|2.8||m', 'Semoule cuite|C|135|4.5|27|0.5|1.5|G|m', 'Boulgour cuit|C|120|4|24|0.4|4|G|m',
  'Pain complet|C|250|9|45|3|6|G|bms|30|tranche', 'Pain blanc|C|270|8.5|55|1|3|G|bm|30|tranche', 'Flocons d’avoine|C|370|13|60|7|10|G|b', 'Galettes de riz|C|385|8|80|3|2||s|9|galette',
  'Maïs doux|C|85|3|16|1.2|3||m', 'Polenta cuite|C|70|1.6|15|0.4|1||m', 'Wrap de blé|C|300|8|50|7|3|G|m|60|wrap', 'Muesli sans sucres ajoutés|C|370|10|62|7|8|GN|b',
  'Brocoli cuit|L|35|3|3|0.4|3||m', 'Haricots verts cuits|L|30|2|4|0.2|3||m', 'Courgettes cuites|L|20|1.2|2.5|0.3|1.2||m', 'Épinards cuits|L|25|3|1|0.5|2||m', 'Carottes cuites|L|30|0.7|6|0.2|3||m',
  'Tomates|L|18|0.9|3|0.2|1.2||m', 'Salade verte|L|15|1.2|1.5|0.2|1.5||m', 'Poivrons|L|30|1|5|0.3|2||m', 'Champignons cuits|L|25|2.5|1|0.4|2||m', 'Chou-fleur cuit|L|25|2|3|0.3|2||m',
  'Aubergine cuite|L|30|1|5|0.3|3||m', 'Concombre|L|12|0.6|2|0.1|0.7||m', 'Poêlée de légumes|L|40|2|5|1.5|3||m', 'Courge butternut cuite|L|30|0.8|6|0.1|2||m',
  'Banane|R|90|1.2|20|0.3|2||bs|120|banane', 'Pomme|R|52|0.3|12|0.2|2||bs|150|pomme', 'Orange|R|47|1|9|0.2|2||bs|150|orange', 'Fruits rouges|R|45|1|8|0.3|4||bs', 'Kiwi|R|55|1.1|11|0.5|3||bs|75|kiwi',
  'Raisin|R|70|0.7|16|0.2|1||s', 'Poire|R|55|0.4|12|0.1|3||bs|160|poire', 'Ananas|R|50|0.5|11|0.1|1.4||bs', 'Mangue|R|60|0.8|14|0.4|1.6||bs', 'Clémentine|R|47|1|10|0.2|1.7||s|70|clémentine',
  'Fraises|R|33|0.7|6|0.3|2||bs', 'Compote sans sucres ajoutés|R|45|0.4|10|0.1|1.5||bs', 'Dattes|R|280|2.5|65|0.4|7||s|8|datte',
  'Huile d’olive|F|900|0|0|100|0||m', 'Beurre|F|740|0.5|0.5|82|0|L|b', 'Purée d’amande|F|620|21|7|55|10|N|bs', 'Amandes|F|610|21|7|53|10|N|s', 'Noix|F|690|15|7|65|6|N|s', 'Noix de cajou|F|590|18|30|46|3|N|s',
  'Beurre de cacahuète|F|610|25|13|50|6|A|bs', 'Cacahuètes|F|590|26|8|49|8|A|s', 'Avocat|F|160|2|2|15|7||bm', 'Graines de chia|F|490|16|8|31|34||b', 'Graines de courge|F|560|30|5|46|6||bs',
  'Emmental râpé|F|380|28|0|30|0|L|m', 'Chocolat noir 70 %|F|560|8|35|42|11||s|10|carré', 'Houmous|F|230|7|14|17|5||ms'
];
var FOODS = DIET_RAW.map(function (l) {
  var p = l.split('|');
  return { nom: p[0], role: p[1], k: +p[2], p: +p[3], c: +p[4], l: +p[5], f: +p[6], al: p[7] || '', at: p[8] || 'm', u: p[9] ? +p[9] : 0, un: p[10] || '' };
});
var FOOD_BY = {}; FOODS.forEach(function (f) { FOOD_BY[f.nom] = f; });
var DIET_TYPES = [['omni', 'Je mange de tout', ''], ['sansporc', 'Sans porc', 'P'], ['pesco', 'Pesco-végétarien (poisson, sans viande)', 'VP'], ['vege', 'Végétarien (œufs et laitages)', 'VPFC'], ['vegan', 'Végétalien (aucun produit animal)', 'VPFCOL']];
var DIET_ALL = [['G', 'Gluten'], ['L', 'Lait et laitages'], ['O', 'Œufs'], ['N', 'Fruits à coque'], ['A', 'Arachide'], ['S', 'Soja'], ['F', 'Poisson'], ['C', 'Crustacés']];
var DIET_ROLES = [['P', 'Protéines'], ['D', 'Laitages et équivalents'], ['C', 'Féculents'], ['L', 'Légumes'], ['R', 'Fruits'], ['F', 'Matières grasses, oléagineux']];

var Diet = {
  prefs: function () {
    var d = db.diet; if (!d) d = db.diet = {};
    if (!d.type) d.type = 'omni'; if (!d.allerg) d.allerg = []; if (!d.fav) d.fav = {}; if (!d.repas) d.repas = 4; if (d.whey === undefined) d.whey = false;
    return d;
  },
  banned: function () { var d = Diet.prefs(), t = DIET_TYPES.filter(function (x) { return x[0] === d.type; })[0]; return (t ? t[2] : '') + d.allerg.join(''); },
  allowed: function (f) {
    var d = Diet.prefs(), b = Diet.banned(), i;
    for (i = 0; i < f.al.length; i++) if (b.indexOf(f.al[i]) >= 0) return false;
    if (d.fav[f.nom] === -1) return false;
    if (!d.whey && /poudre/.test(f.nom)) return false;
    return true;
  },
  /* Cibles du jour : profil si renseigné, sinon rien */
  targets: function () {
    var p = db.profile || {}; if (!p.kcal || !p.prot) return null;
    var lip = p.lip || Math.round(p.kcal * 0.28 / 9), gl = p.gluc || Math.max(0, Math.round((p.kcal - p.prot * 4 - lip * 9) / 4));
    return { kcal: p.kcal, p: p.prot, c: gl, l: lip };
  },
  rng: function (seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  slotsFor: function (n) {
    var all = { 3: ['petit-dej', 'dejeuner', 'diner'], 4: ['petit-dej', 'dejeuner', 'coll-aprem', 'diner'], 5: ['petit-dej', 'coll-matin', 'dejeuner', 'coll-aprem', 'diner'], 6: ['petit-dej', 'coll-matin', 'dejeuner', 'coll-aprem', 'diner', 'coll-soir'] };
    return all[n] || all[4];
  },
  moment: function (slot) { return slot === 'petit-dej' ? 'b' : (slot === 'dejeuner' || slot === 'diner') ? 'm' : 's'; },
  roles: function (slot) { var m = Diet.moment(slot); return m === 'b' ? ['D', 'C', 'R', 'F'] : m === 'm' ? ['P', 'C', 'L', 'D', 'F'] : (slot === 'coll-aprem' ? ['D', 'R', 'F'] : ['D', 'R']); },
  baseG: function (f, m) {
    if (f.role === 'F') return /huile|beurre$/i.test(f.nom) ? 10 : (f.nom === 'Avocat' ? 70 : (f.nom === 'Houmous' ? 40 : 25));
    var b = { P: 140, D: 150, C: 150, L: 150, R: 130 }[f.role] || 100;
    if (f.u && f.role === 'P') b = f.u * 2; if (/poudre/.test(f.nom)) b = 30; if (/sèches/.test(f.nom)) b = 40; if (f.nom === 'Dattes') b = 40; if (f.nom === 'Galettes de riz') b = 27; if (f.nom === 'Flocons d’avoine' || f.nom === 'Muesli sans sucres ajoutés') b = 60; if (/^Pain/.test(f.nom)) b = 60; if (f.nom === 'Wrap de blé') b = 60;
    if (f.nom === 'Raisin') b = 100; if (f.role === 'C' && f.nom === 'Galettes de riz') b = 27;
    return b * (m === 'b' ? 0.85 : m === 's' ? 0.75 : 1);
  },
  maxG: function (f) {
    if (f.role === 'F') return /huile/i.test(f.nom) ? 25 : f.nom === 'Avocat' ? 120 : /Chocolat/.test(f.nom) ? 20 : 40;
    if (f.nom === 'Œufs entiers') return 275; if (f.un === 'pot') return 250; if (/poudre/.test(f.nom)) return 60; if (/sèches/.test(f.nom)) return 70; if (f.nom === 'Dattes') return 60;
    if (/^Pain|Wrap/.test(f.nom)) return 120; if (f.nom === 'Galettes de riz') return 45; if (/avoine|Muesli/.test(f.nom)) return 100;
    return { P: /Lentilles|Pois|Haricots/.test(f.nom) ? 320 : 300, D: 300, C: 400, L: 300, R: 250 }[f.role] || 250;
  },
  weights: { b: 1, m: 1.15, s: 0.7 },
  pick: function (role, slot, used, rnd, prevNames) {
    var m = Diet.moment(slot), d = Diet.prefs();
    var pool = FOODS.filter(function (f) { return f.role === role && f.at.indexOf(m) >= 0 && Diet.allowed(f) && !used[f.nom]; });
    if (role === 'D' && m === 'm') pool = pool.filter(function (f) { return !/poudre|^Lait|Boisson/.test(f.nom); });
    if (!pool.length) return null;
    var w = pool.map(function (f) { return (d.fav[f.nom] === 1 ? 4 : 1) * (prevNames.indexOf(f.nom) >= 0 ? 0.3 : 1); }), tot = w.reduce(function (a, b) { return a + b; }, 0), r = rnd() * tot, i;
    for (i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) return pool[i]; }
    return pool[pool.length - 1];
  },
  /* Calcule les quantités d'une journée dont les aliments sont choisis (par approximations successives) */
  solve: function (day, T) {
    var items = []; day.meals.forEach(function (m) { m.items.forEach(function (it) { var f = FOOD_BY[it.n]; it._f = f; it._base = Diet.baseG(f, Diet.moment(m.slot)) * (Diet.weights[Diet.moment(m.slot)] || 1) * (f.role === 'F' ? 1 : 1); it.g = it._base; items.push(it); }); });
    var grp = function (it) { var r = it._f.role; return r === 'P' || r === 'D' ? 'p' : r === 'C' || r === 'R' ? 'c' : r === 'F' ? 'f' : 'x'; };
    var tot = function () { var t = { kcal: 0, p: 0, c: 0, l: 0, f: 0 }; items.forEach(function (it) { var k = it.g / 100; t.kcal += it._f.k * k; t.p += it._f.p * k; t.c += it._f.c * k; t.l += it._f.l * k; t.f += it._f.f * k; }); return t; };
    var key = { p: 'p', c: 'c', f: 'l' }, tgt = { p: T.p, c: T.c, f: T.l }, iter, g, t, s, fct;
    for (iter = 0; iter < 60; iter++) {
      ['p', 'c', 'f'].forEach(function (gr) {
        t = tot(); s = 0; items.forEach(function (it) { if (grp(it) === gr) s += it._f[key[gr]] * it.g / 100; });
        if (s < 1) return; fct = 1 + 0.5 * (tgt[gr] - t[key[gr]]) / s; fct = Math.max(0.7, Math.min(1.4, fct));
        items.forEach(function (it) { if (grp(it) === gr) it.g = Math.max(it._base * (gr === 'f' ? 0.2 : 0.4), Math.min(it._base * (gr === 'f' ? 4 : 3), Diet.maxG(it._f), it.g * fct)); });
      });
    }
    items.forEach(function (it) {
      var f = it._f, g = it.g;
      if (f.u && f.un === 'œuf') g = Math.max(1, Math.round(g / f.u)) * f.u; else if (f.u && f.role !== 'F' && f.un !== 'dose' && f.un !== 'datte' && f.un !== 'carré') g = Math.max(1, Math.round(g / f.u)) * f.u; else if (f.role === 'F') g = Math.max(3, Math.round(g)); else g = Math.max(5, Math.round(g / 5) * 5);
      it.g = g; delete it._f; delete it._base;
    });
  },
  makeDay: function (di, seed) {
    var d = Diet.prefs(), rnd = Diet.rng(seed * 131 + di * 7919 + 17), used = {}, prev = (Diet.prevNames || []), day = { meals: [] };
    Diet.slotsFor(d.repas).forEach(function (slot) {
      var m = { slot: slot, items: [] };
      Diet.roles(slot).forEach(function (role) {
        var f = role === 'F' && Diet.moment(slot) === 'm' ? FOOD_BY['Huile d’olive'] : Diet.pick(role, slot, used, rnd, prev);
        if (f && Diet.allowed(f)) { m.items.push({ n: f.nom, g: 0 }); if (role !== 'F') used[f.nom] = 1; }
      });
      if (m.items.length) day.meals.push(m);
    });
    return day;
  },
  /* Plusieurs tirages par jour, on garde celui qui colle le mieux aux objectifs */
  bestDay: function (di, seed, T) {
    var best = null, bs = 1e9, a, day, t, sc;
    for (a = 0; a < 10; a++) {
      day = Diet.makeDay(di, seed * 37 + a * 101); Diet.solve(day, T); t = Diet.macros(Diet.dayItems(day));
      sc = 2 * Math.abs(t.p - T.p) / T.p + Math.abs(t.kcal - T.kcal) / T.kcal + Math.abs(t.l - T.l) / T.l + 0.5 * Math.abs(t.c - T.c) / Math.max(T.c, 1);
      if (sc < bs) { bs = sc; best = day; }
    }
    return best;
  },
  generate: function () {
    var T = Diet.targets(), d = Diet.prefs(), seed = (d.seed || 0) + 1, days = [], i;
    if (!T) return false;
    d.seed = seed; Diet.prevNames = [];
    for (i = 0; i < 7; i++) { var day = Diet.bestDay(i, seed, T); days.push(day); Diet.prevNames = []; day.meals.forEach(function (m) { m.items.forEach(function (it) { Diet.prevNames.push(it.n); }); }); }
    d.plan = days; d.planT = T; d.day = 0; save(); return true;
  },
  macros: function (items) {
    var t = { kcal: 0, p: 0, c: 0, l: 0, f: 0 }; items.forEach(function (it) { var f = FOOD_BY[it.n]; if (!f) return; var k = it.g / 100; t.kcal += f.k * k; t.p += f.p * k; t.c += f.c * k; t.l += f.l * k; t.f += f.f * k; }); return t;
  },
  qty: function (it) { var f = FOOD_BY[it.n]; if (f && f.u && f.un && f.un !== 'dose') { var n = Math.round(it.g / f.u); return n + ' ' + f.un + (n > 1 && !/s$/.test(f.un) ? 's' : '') + ' (' + Math.round(it.g) + ' g)'; } if (f && f.un === 'dose') return Math.round(it.g) + ' g (1 dose)'; return Math.round(it.g) + ' g'; },
  dayItems: function (day) { var a = []; day.meals.forEach(function (m) { m.items.forEach(function (it) { a.push(it); }); }); return a; },
  grocery: function () {
    var d = Diet.prefs(), s = {}; (d.plan || []).forEach(function (day) { Diet.dayItems(day).forEach(function (it) { s[it.n] = (s[it.n] || 0) + it.g; }); });
    return DIET_ROLES.map(function (r) { return [r[1], Object.keys(s).filter(function (n) { return FOOD_BY[n].role === r[0]; }).sort(function (a, b) { return a.localeCompare(b, 'fr'); }).map(function (n) { return [n, s[n]]; })]; }).filter(function (x) { return x[1].length; });
  },

  /* ----- affichage ----- */
  html: function () {
    var d = Diet.prefs(), T = Diet.targets(), h = '';
    if (!T) return card('Diète', emptyState('Renseigne d’abord tes besoins (calories et protéines) dans le calculateur ou dans l’assistant de démarrage : la diète est calculée à partir de ces objectifs.') + '<div style="text-align:center;margin-top:10px"><a class="btn primary" href="#/calc">Ouvrir le calculateur</a></div>');
    h += Plus.adaptiveCard() + '<div style="height:12px"></div>';
    h += card('Mes préférences',
      '<b style="display:block;margin:0 0 6px;font-size:.85rem">Régime</b><div class="chips" style="margin-bottom:12px">' + DIET_TYPES.map(function (t) { return '<button type="button" class="chip ' + (d.type === t[0] ? 'on' : '') + '" data-act="diet.type" data-v="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>' +
      '<b style="display:block;margin:0 0 6px;font-size:.85rem">Allergies, intolérances ou aliments exclus par principe</b><div class="chips" style="margin-bottom:12px">' + DIET_ALL.map(function (a) { return '<button type="button" class="chip ' + (d.allerg.indexOf(a[0]) >= 0 ? 'on' : '') + '" data-act="diet.all" data-v="' + a[0] + '">' + esc(a[1]) + '</button>'; }).join('') + '</div>' +
      '<b style="display:block;margin:0 0 6px;font-size:.85rem">Repas par jour</b><div class="chips" style="margin-bottom:12px">' + [3, 4, 5, 6].map(function (n) { return '<button type="button" class="chip ' + (d.repas === n ? 'on' : '') + '" data-act="diet.n" data-v="' + n + '">' + n + '</button>'; }).join('') + '</div>' +
      '<div class="chips" style="margin-bottom:12px"><button type="button" class="chip ' + (d.whey ? 'on' : '') + '" data-act="diet.whey">Autoriser les poudres de protéines</button></div>' +
      '<div class="row">' + btn('Aliments aimés et évités (' + Diet.favCount() + ')', 'diet.favs', { cls: 'sm' }) + '</div>' +
      '<div class="note">Objectifs utilisés : ' + T.kcal + ' kcal · ' + T.p + ' g de protéines · ' + T.c + ' g de glucides · ' + T.l + ' g de lipides.</div>');
    h += '<div style="height:12px"></div>' + btn(d.plan ? 'Générer une nouvelle semaine' : 'Générer ma diète sur 7 jours', 'diet.gen', { cls: 'primary' });
    if (d.plan && d.plan.length) h += '<div style="height:12px"></div>' + Diet.planHtml();
    h += '<p class="muted" style="font-size:12.5px;margin-top:14px">Valeurs nutritionnelles approximatives (poids cuit ou prêt à consommer, ordre de grandeur des tables CIQUAL). Les marques et les cuissons les font varier. Cette diète donne un cadre pratique, elle ne remplace pas l’avis d’un médecin ou d’un diététicien, surtout en cas d’allergie sévère : lis toujours les étiquettes.</p>';
    return h;
  },
  favCount: function () { var f = Diet.prefs().fav, n = 0; Object.keys(f).forEach(function (k) { if (f[k]) n++; }); return n; },
  planHtml: function () {
    var d = Diet.prefs(), day = d.plan[d.day] || d.plan[0], T = d.planT || Diet.targets(), tot = Diet.macros(Diet.dayItems(day));
    var names = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    var tabs = '<div class="chips" style="margin-bottom:10px">' + d.plan.map(function (x, i) { return '<button type="button" class="chip ' + (d.day === i ? 'on' : '') + '" data-act="diet.day" data-v="' + i + '">' + names[i] + '</button>'; }).join('') + '</div>';
    var gap = function (v, t) { var e = Math.round(v - t); return (e > 0 ? '+' : '') + e; };
    var sum = '<div class="list-i"><div class="grow"><b>Total du jour : ' + Math.round(tot.kcal) + ' kcal</b><small>P ' + Math.round(tot.p) + ' g · G ' + Math.round(tot.c) + ' g · L ' + Math.round(tot.l) + ' g</small></div></div><div class="note" style="margin-top:0">Écart avec ton objectif : ' + gap(tot.kcal, T.kcal) + ' kcal · P ' + gap(tot.p, T.p) + ' · G ' + gap(tot.c, T.c) + ' · L ' + gap(tot.l, T.l) + '. Les portions sont arrondies, un petit écart est normal.</div>';
    var meals = day.meals.map(function (m, mi) {
      var mt = Diet.macros(m.items), lab = MEALS.filter(function (x) { return x[0] === m.slot; })[0];
      return card(esc(lab ? lab[1] : m.slot) + ' <small>· ' + Math.round(mt.kcal) + ' kcal</small>', m.items.map(function (it, ii) {
        var f = FOOD_BY[it.n], x = Diet.macros([it]);
        return '<div class="list-i"><div class="grow"><b>' + esc(it.n) + '</b><small>' + esc(Diet.qty(it)) + ' · ' + Math.round(x.kcal) + ' kcal · P ' + Math.round(x.p) + ' · G ' + Math.round(x.c) + ' · L ' + Math.round(x.l) + '</small></div>' + ibtn('repeat', 'diet.swap', '', { title: 'Changer cet aliment', data: { m: mi, i: ii } }) + '</div>';
      }).join('') + '<div style="margin-top:8px">' + btn('Ajouter ce repas au journal', 'diet.addmeal', { cls: 'sm', data: { m: mi } }) + '</div>');
    }).join('');
    return tabs + card('', sum) + meals + '<div class="row" style="margin-top:12px">' + btn('Ajouter la journée au journal', 'diet.addday', { cls: 'sm' }) + btn('Liste de courses (7 jours)', 'diet.shop', { cls: 'sm' }) + '</div>';
  }
};

App.act['diet.type'] = function (el) { Diet.prefs().type = el.dataset.v; save(); render(); };
App.act['diet.all'] = function (el) { var a = Diet.prefs().allerg, i = a.indexOf(el.dataset.v); if (i >= 0) a.splice(i, 1); else a.push(el.dataset.v); save(); render(); };
App.act['diet.n'] = function (el) { Diet.prefs().repas = +el.dataset.v; save(); render(); };
App.act['diet.whey'] = function () { var d = Diet.prefs(); d.whey = !d.whey; save(); render(); };
App.act['diet.day'] = function (el) { Diet.prefs().day = +el.dataset.v; save(); render(); };
App.act['diet.gen'] = function () { if (!Diet.generate()) { toast('Objectifs manquants', 'err'); return; } render(); toast('Diète générée', 'ok'); };
App.act['diet.swap'] = function (el) {
  var d = Diet.prefs(), day = d.plan[d.day], m = day.meals[+el.dataset.m], it = m.items[+el.dataset.i], cur = FOOD_BY[it.n], mom = Diet.moment(m.slot), used = {};
  Diet.dayItems(day).forEach(function (x) { used[x.n] = 1; });
  var pool = FOODS.filter(function (f) { return f.role === cur.role && f.at.indexOf(mom) >= 0 && Diet.allowed(f) && !used[f.nom]; });
  if (!pool.length) { toast('Aucune alternative avec tes préférences', 'err'); return; }
  var pick = pool[Math.floor(Math.random() * pool.length)]; it.n = pick.nom; Diet.solve(day, d.planT || Diet.targets()); save(); render();
};
App.act['diet.addmeal'] = function (el) {
  var d = Diet.prefs(), m = d.plan[d.day].meals[+el.dataset.m], date = Nutrition.date();
  m.items.forEach(function (it) { var f = FOOD_BY[it.n]; Nutrition.addEntry(m.slot, date, { nom: f.nom, k: f.k, p: f.p, c: f.c, l: f.l, f: f.f }, it.g); });
  save(); toast('Repas ajouté au journal du ' + fmtDate(date, 'long'), 'ok');
};
App.act['diet.addday'] = function () {
  var d = Diet.prefs(), date = Nutrition.date();
  d.plan[d.day].meals.forEach(function (m) { m.items.forEach(function (it) { var f = FOOD_BY[it.n]; Nutrition.addEntry(m.slot, date, { nom: f.nom, k: f.k, p: f.p, c: f.c, l: f.l, f: f.f }, it.g); }); });
  save(); toast('Journée ajoutée au journal du ' + fmtDate(date, 'long'), 'ok');
};
App.act['diet.shop'] = function () {
  var g = Diet.grocery();
  openModal('<div class="dlg-b">' + g.map(function (x) { return '<h3 style="margin:10px 0 4px;font-size:.92rem">' + esc(x[0]) + '</h3>' + x[1].map(function (r) { var f = FOOD_BY[r[0]], q = r[1] >= 1000 ? fmtN(r[1] / 1000, 2) + ' kg' : Math.round(r[1]) + ' g'; if (f.u && f.un && f.un !== 'dose') { var n = Math.round(r[1] / f.u); q = n + ' ' + f.un + (n > 1 && !/s$/.test(f.un) ? 's' : '') + ' (' + q + ')'; } return '<div class="list-i"><div class="grow">' + esc(r[0]) + '</div><b>' + q + '</b></div>'; }).join(''); }).join('') + '<p class="muted" style="font-size:12.5px">Quantités en poids cuit ou prêt à consommer pour les féculents, légumineuses et viandes. À l’achat, compte environ 2,5 fois moins en cru pour le riz, les pâtes et les légumineuses, et un tiers de plus pour les viandes et poissons.</p></div>', { title: 'Liste de courses' });
};
App.act['diet.favs'] = function () { Diet.favModal(); };
Diet.favModal = function () {
  var q = Sante.norm(App.state.dietQ || ''), f = Diet.prefs().fav;
  var body = DIET_ROLES.map(function (r) {
    var l = FOODS.filter(function (x) { return x.role === r[0] && (!q || Sante.norm(x.nom).indexOf(q) >= 0); });
    return l.length ? '<h3 style="margin:10px 0 4px;font-size:.9rem" class="muted">' + esc(r[1]) + '</h3><div class="chips">' + l.map(function (x) { var s = f[x.nom]; return '<button type="button" class="chip ' + (s === 1 ? 'on' : '') + '" data-act="diet.fav" data-n="' + esc(x.nom) + '"' + (s === -1 ? ' style="text-decoration:line-through;opacity:.6"' : '') + '>' + (s === 1 ? '♥ ' : s === -1 ? '✕ ' : '') + esc(x.nom) + '</button>'; }).join('') + '</div>' : '';
  }).join('');
  var el = $('#diet-favs');
  if (el) { el.innerHTML = body; return; }
  openModal('<div class="dlg-b"><p class="muted" style="margin-top:0">Touche un aliment : 1 fois pour l’aimer (♥, il revient plus souvent), 2 fois pour l’éviter (il n’apparaît jamais), 3 fois pour revenir à neutre.</p><input type="search" placeholder="Rechercher un aliment" data-inp="diet.q"><div id="diet-favs">' + body + '</div></div>', { title: 'Aliments aimés et évités', noFocus: true });
};
App.inp['diet.q'] = function (el) { App.state.dietQ = el.value; Diet.favModal(); };
App.act['diet.fav'] = function (el) { var f = Diet.prefs().fav, n = el.dataset.n, s = f[n]; if (!s) f[n] = 1; else if (s === 1) f[n] = -1; else delete f[n]; save(); Diet.favModal(); };
