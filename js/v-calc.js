'use strict';
/* ============ Calculateur calorique ============ */
var Calc = {
  OBJ: [['perte', 'Perte de graisse'], ['maintien', 'Maintien'], ['recomp', 'Recomposition corporelle'], ['masse', 'Prise de masse']],
  ADJ: { perte: RULES.nutrition.ajust.perte, maintien: 0, recomp: RULES.nutrition.ajust.recomp, masse: RULES.nutrition.ajust.masse },
  LEVELS: [['', 'Automatique (ton activité de base + tes séances)'], ['1.2', 'Sédentaire (peu ou pas d’exercice)'], ['1.375', 'Total, séances comprises : légèrement actif (1 à 3 séances)'], ['1.55', 'Total, séances comprises : modérément actif (3 à 5 séances)'], ['1.725', 'Total, séances comprises : très actif (6 à 7 séances)'], ['1.9', 'Total, séances comprises : extrêmement actif (travail physique et sport)']],
  autoPal: function (s) { var p = db.profile || {}; return Rules.pal(p.activite || 1.2, s, p.dureeSeance || 60); },
  read: function () {
    var f = $('#calc-form'); if (!f) return null; var e = f.elements;
    var w = num(e.poids.value), h = num(e.taille.value), a = num(e.age.value), s = num(e.seances.value);
    return { sexe: e.sexe.value, age: a, taille: isNum(h) ? dispToCm(h) : NaN, poids: isNum(w) ? dispToKg(w) : NaN, seances: isNum(s) ? s : 0, niveau: e.niveau.value, objectif: e.objectif.value, adj: num(e.adj.value), protKg: num(e.protKg.value), lipKg: num(e.lipKg.value) };
  },
  compute: function (v) {
    if (!v || !isNum(v.poids) || !isNum(v.taille) || !isNum(v.age) || v.poids < 20 || v.poids > 400 || v.taille < 100 || v.taille > 250 || v.age < 12 || v.age > 110) return null;
    var bmr = 10 * v.poids + 6.25 * v.taille - 5 * v.age + (v.sexe === 'femme' ? -161 : 5);
    var pal = v.niveau ? Number(v.niveau) : Calc.autoPal(v.seances), tdee = bmr * pal, adj = isNum(v.adj) ? v.adj : Calc.ADJ[v.objectif] || 0, target = tdee * (1 + adj / 100);
    var prot = (isNum(v.protKg) ? v.protKg : 2) * v.poids, lip = (isNum(v.lipKg) ? v.lipKg : 0.9) * v.poids, carbs = (target - prot * 4 - lip * 9) / 4;
    return { bmr: bmr, pal: pal, tdee: tdee, adj: adj, target: target, prot: prot, lip: lip, carbs: carbs, fib: target / 1000 * 14 };
  },
  resultHtml: function (v) {
    var r = Calc.compute(v); App.state.calcRes = r ? { r: r, v: v } : null;
    if (!r) return '<div class="empty">Renseigne l’âge, la taille et le poids pour calculer.</div>';
    var warn = [];
    if (r.target < r.bmr) warn.push('La cible est inférieure à ton métabolisme basal : déficit important, à éviter sans avis d’un professionnel de santé.');
    if (r.carbs < 0) warn.push('Protéines et lipides dépassent la cible calorique : réduis leurs valeurs par kilo ou augmente la cible.');
    if (r.pal > RULES.nutrition.palAlerte) warn.push('Coefficient d’activité de ' + fmtN(r.pal, 2).replace('.', ',') + ' : très élevé. Vérifie que ton niveau d’activité de base ne compte pas déjà tes séances de sport, sinon la dépense est surestimée.');
    var kc = function (g, k) { return Math.round(g * k / r.target * 100); };
    return '<div class="grid g-tiles">' + tile('Métabolisme basal', fmtN(r.bmr, 0) + ' <small>kcal</small>', 'Formule de Mifflin-St Jeor') + tile('Dépense quotidienne', fmtN(r.tdee, 0) + ' <small>kcal</small>', 'Coefficient d’activité ×' + fmtN(r.pal, 3)) + tile('Calories de maintien', fmtN(r.tdee, 0) + ' <small>kcal</small>', 'Poids stable, estimation') + tile('Objectif conseillé', fmtN(r.target, 0) + ' <small>kcal</small>', signed(r.adj, 0, '%') + ' par rapport au maintien', { cls: 'pos' }) + '</div>' +
      card('Répartition conseillée', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Nutriment</th><th class="r">Grammes</th><th class="r">kcal</th><th class="r">% des calories</th></tr></thead><tbody><tr><td>Protéines</td><td class="r"><b>' + fmtN(r.prot, 0) + '</b> g</td><td class="r">' + fmtN(r.prot * 4, 0) + '</td><td class="r">' + kc(r.prot, 4) + ' %</td></tr><tr><td>Glucides</td><td class="r"><b>' + fmtN(Math.max(0, r.carbs), 0) + '</b> g</td><td class="r">' + fmtN(Math.max(0, r.carbs) * 4, 0) + '</td><td class="r">' + kc(Math.max(0, r.carbs), 4) + ' %</td></tr><tr><td>Lipides</td><td class="r"><b>' + fmtN(r.lip, 0) + '</b> g</td><td class="r">' + fmtN(r.lip * 9, 0) + '</td><td class="r">' + kc(r.lip, 9) + ' %</td></tr><tr><td>Fibres (repère)</td><td class="r"><b>' + fmtN(r.fib, 0) + '</b> g</td><td class="r">—</td><td class="r">—</td></tr></tbody></table></div>' + warn.map(function (w) { return '<div class="ferr" style="margin-top:10px">' + esc(w) + '</div>'; }).join('') + '<div class="row mt">' + btn('Appliquer à mes objectifs', 'calc.apply', { cls: 'primary', icon: 'check' }) + '</div>');
  }
};
App.views.calc = {
  title: 'Calculateur',
  render: function () {
    var p = db.profile, w = weightNow(), s = p.seancesSemaine == null ? 3 : p.seancesSemaine, obj = p.objectif || 'maintien';
    var form = '<form id="calc-form" onsubmit="return false"><div class="inline-form" style="grid-template-columns:repeat(2,1fr)">' +
      '<div class="fld"><label>Sexe</label><select name="sexe" data-inp="calc.upd"><option value="homme"' + (p.sexe === 'homme' ? ' selected' : '') + '>Homme</option><option value="femme"' + (p.sexe === 'femme' ? ' selected' : '') + '>Femme</option></select></div>' +
      '<div class="fld"><label>Âge</label><input name="age" inputmode="numeric" value="' + (p.age || '') + '" data-inp="calc.upd" placeholder="ans"></div>' +
      '<div class="fld"><label>Taille (' + lUnit() + ')</label><input name="taille" inputmode="decimal" value="' + (isNum(p.taille) ? dispL(p.taille, 1) : '') + '" data-inp="calc.upd"></div>' +
      '<div class="fld"><label>Poids actuel (' + wUnit() + ')</label><input name="poids" inputmode="decimal" value="' + (w != null ? dispW(w, 1) : '') + '" data-inp="calc.upd"></div>' +
      '<div class="fld"><label>Séances de sport par semaine</label><select name="seances" data-inp="calc.upd">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { return '<option value="' + n + '"' + (n === s ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div>' +
      '<div class="fld"><label>Niveau d’activité</label><select name="niveau" data-inp="calc.upd">' + opt(Calc.LEVELS, '') + '</select></div>' +
      '<div class="fld"><label>Objectif physique</label><select name="objectif" data-inp="calc.upd" data-chg="calc.obj">' + opt(Calc.OBJ, obj) + '</select></div>' +
      '<div class="fld"><label>Ajustement calorique (%)</label><input name="adj" inputmode="decimal" value="' + (Calc.ADJ[obj] != null ? Calc.ADJ[obj] : 0) + '" data-inp="calc.upd"></div>' +
      '<div class="fld"><label>Protéines (g par kg)</label><input name="protKg" inputmode="decimal" value="' + Calc.protDefault(obj) + '" data-inp="calc.upd"></div>' +
      '<div class="fld"><label>Lipides (g par kg)</label><input name="lipKg" inputmode="decimal" value="' + RULES.nutrition.lipidesKg + '" data-inp="calc.upd"></div></div></form>';
    return pageHead('Calculateur calorique', '', 'Estime tes besoins énergétiques et tes macros') + card('Mes informations', form + '<div class="note">Tous les champs sont modifiables, y compris le coefficient d’activité et l’ajustement calorique. Les valeurs par défaut sont des repères courants : −15 % pour perdre de la graisse, −5 % pour recomposer, +10 % pour prendre de la masse. Estimation à ±10 à 15 % près : l’appli affine ta dépense réelle quand tu as assez de pesées et de repas saisis.</div>') +
      '<div id="calc-res">' + Calc.resultHtml(Calc.readFromProfile(w, s, obj)) + '</div>' +
      '<div class="note">Ces résultats sont des estimations indicatives. Ils ne constituent pas une prescription médicale ni diététique. En cas de pathologie, de grossesse ou de doute, demande l’avis d’un médecin ou d’un diététicien.</div>';
  },
  mount: function () { var v = Calc.read(); var el = $('#calc-res'); if (el && v) el.innerHTML = Calc.resultHtml(v); }
};
Calc.protDefault = function (obj) { var p = db.profile, w = weightNow(), h = p.taille; if (!isNum(w) || !isNum(h)) return 1.8; return Math.round(Rules.proteinesKg({ objectif: obj === 'maintien' ? 'maintien' : obj, age: p.age || 30, poids: w, taille: h, morpho: 'moyenne' }) * 20) / 20; };
Calc.readFromProfile = function (w, s, obj) { var p = db.profile; return { sexe: p.sexe, age: p.age, taille: p.taille, poids: w, seances: s, niveau: '', objectif: obj, adj: Calc.ADJ[obj], protKg: Calc.protDefault(obj), lipKg: RULES.nutrition.lipidesKg }; };
App.inp['calc.upd'] = function () { var v = Calc.read(), el = $('#calc-res'); if (el) el.innerHTML = Calc.resultHtml(v); };
App.chg['calc.obj'] = function (el) { var f = $('#calc-form'); f.elements.adj.value = Calc.ADJ[el.value] != null ? Calc.ADJ[el.value] : 0; f.elements.protKg.value = Calc.protDefault(el.value); App.inp['calc.upd'](); };
App.act['calc.apply'] = function () {
  var c = App.state.calcRes; if (!c) return;
  var p = db.profile; p.kcal = Math.round(c.r.target); p.prot = Math.round(c.r.prot); p.lip = Math.round(c.r.lip); p.gluc = Math.round(Math.max(0, c.r.carbs)); p.fib = Math.round(c.r.fib);
  p.sexe = c.v.sexe; p.age = Math.round(c.v.age); p.taille = round(c.v.taille, 1); p.objectif = c.v.objectif; p.seancesSemaine = c.v.seances || p.seancesSemaine;
  save(); toast('Objectifs nutritionnels mis à jour (' + p.kcal + ' kcal)', 'ok');
};
