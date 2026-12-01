'use strict';
/* ============ Illustrations de silhouettes (homme / femme, morphologies) ============ */
var FIG_BASE = { homme: { sw: 22, ww: 15, hw: 14, arm: 7, thigh: 13 }, femme: { sw: 16.5, ww: 11.5, hw: 16.5, arm: 5.5, thigh: 13.5 } };
var FIG_MODS = {
  neutre: { sw: 1, ww: 1, hw: 1, arm: 1, thigh: 1, belly: 0, def: 0 },
  maigre: { sw: 0.86, ww: 0.78, hw: 0.82, arm: 0.7, thigh: 0.72, belly: 0, def: 0 },
  moyenne: { sw: 1, ww: 1.05, hw: 1, arm: 1, thigh: 1, belly: 0.8, def: 0 },
  enveloppee: { sw: 1.02, ww: 1.4, hw: 1.22, arm: 1.2, thigh: 1.22, belly: 6, def: 0 },
  musclee: { sw: 1.18, ww: 0.98, hw: 1, arm: 1.45, thigh: 1.2, belly: 0, def: 0.6 },
  sec: { sw: 1.05, ww: 0.84, hw: 0.92, arm: 0.95, thigh: 0.95, belly: 0, def: 0.45 },
  dessine: { sw: 1.14, ww: 0.9, hw: 0.97, arm: 1.2, thigh: 1.1, belly: 0, def: 0.95 },
  muscle: { sw: 1.26, ww: 1.0, hw: 1.02, arm: 1.55, thigh: 1.28, belly: 0, def: 0.75 },
  equilibre: { sw: 1.06, ww: 0.98, hw: 1, arm: 1.05, thigh: 1.05, belly: 0, def: 0.2 },
  massif: { sw: 1.42, ww: 1.28, hw: 1.1, arm: 1.9, thigh: 1.45, belly: 1.5, def: 0.55 }
};
function figSvg(sex, mod) {
  sex = sex === 'femme' ? 'femme' : 'homme';
  var b = FIG_BASE[sex], m = FIG_MODS[mod] || FIG_MODS.neutre;
  var sw = b.sw * m.sw, ww = b.ww * m.ww, hw = b.hw * m.hw, arm = b.arm * m.arm, th = b.thigh * m.thigh, bel = m.belly, def = m.def;
  var skin = '#e7cdbc', shade = 'rgba(60,30,30,' + (0.18 + def * 0.35).toFixed(2) + ')', acc = 'var(--accent)', hair = '#5a3626';
  var f = function (n) { return Math.round(n * 10) / 10; }, L = 50 - sw, R = 50 + sw, o = '';
  if (sex === 'femme') o += '<path d="M38 12 Q36 34 40 46 L44 30 Z M62 12 Q64 34 60 46 L56 30 Z" fill="' + hair + '"/><ellipse cx="50" cy="12" rx="11.5" ry="11.5" fill="' + hair + '"/>';
  o += '<rect x="44" y="21" width="12" height="11" rx="4" fill="' + skin + '"/><circle cx="50" cy="14" r="9.5" fill="' + skin + '"/>';
  if (sex === 'homme') o += '<path d="M40.5 12 Q42 3.5 50 3.5 Q58 3.5 59.5 12 Q55 7.5 50 8 Q45 7.5 40.5 12 Z" fill="' + hair + '"/>'; else o += '<path d="M40.5 13 Q42 4.5 50 4.5 Q58 4.5 59.5 13 Q50 8 40.5 13 Z" fill="' + hair + '"/>';
  /* jambes */
  [-1, 1].forEach(function (s) {
    var x = 50 + s * (hw * 0.52 + 1.5);
    o += '<path d="M' + f(x) + ' 80 L' + f(x + s * 0.6) + ' 112" stroke="' + skin + '" stroke-width="' + f(th * 1.2) + '" stroke-linecap="round" fill="none"/><path d="M' + f(x + s * 0.6) + ' 110 L' + f(x + s * 0.8) + ' 144" stroke="' + skin + '" stroke-width="' + f(th * 0.82) + '" stroke-linecap="round" fill="none"/>';
  });
  /* bras */
  [-1, 1].forEach(function (s) {
    var x = 50 + s * sw;
    o += '<path d="M' + f(x - s * 2) + ' 37 L' + f(x + s * 5) + ' 84" stroke="' + skin + '" stroke-width="' + f(arm) + '" stroke-linecap="round" fill="none"/>';
  });
  /* torse */
  o += '<path d="M' + f(L) + ' 33 Q50 27.5 ' + f(R) + ' 33 L' + f(50 + ww + 2) + ' 64 Q' + f(50 + ww + 1) + ' 71 ' + f(50 + hw) + ' 82 L' + f(50 - hw) + ' 82 Q' + f(50 - ww - 1) + ' 71 ' + f(50 - ww - 2) + ' 64 Z" fill="' + skin + '"/>';
  if (bel > 1) o += '<ellipse cx="50" cy="' + f(66 + bel * 0.4) + '" rx="' + f(ww + bel * 0.5) + '" ry="' + f(8 + bel * 0.9) + '" fill="' + skin + '"/>';
  /* définition musculaire */
  if (def > 0 && sex === 'homme') {
    o += '<g stroke="' + shade + '" stroke-width="1" fill="none" stroke-linecap="round"><path d="M50 38 L50 74"/><path d="M' + f(50 - sw * 0.75) + ' 46 Q' + f(50 - sw * 0.35) + ' 53 50 49"/><path d="M' + f(50 + sw * 0.75) + ' 46 Q' + f(50 + sw * 0.35) + ' 53 50 49"/>';
    [58, 64, 70].forEach(function (y) { o += '<path d="M' + f(50 - ww * 0.45) + ' ' + y + ' L' + f(50 + ww * 0.45) + ' ' + y + '"/>'; });
    o += '<path d="M' + f(L + 2) + ' 40 Q' + f(L - 1) + ' 50 ' + f(L + 1) + ' 58"/><path d="M' + f(R - 2) + ' 40 Q' + f(R + 1) + ' 50 ' + f(R - 1) + ' 58"/></g>';
  } else if (def > 0.4) o += '<g stroke="' + shade + '" stroke-width="0.9" fill="none" stroke-linecap="round"><path d="M50 56 L50 72"/><path d="M' + f(50 - ww * 0.4) + ' 62 L' + f(50 + ww * 0.4) + ' 62"/></g>';
  /* tenues */
  if (sex === 'femme') {
    o += '<path d="M' + f(50 - sw * 0.62) + ' 36 Q50 33 ' + f(50 + sw * 0.62) + ' 36 L' + f(50 + sw * 0.52) + ' 48 Q50 52 ' + f(50 - sw * 0.52) + ' 48 Z" fill="' + acc + '"/>';
    o += '<path d="M' + f(50 - hw - 0.5) + ' 74 L' + f(50 + hw + 0.5) + ' 74 L' + f(50 + hw + 3) + ' 96 L51 94 L49 94 L' + f(50 - hw - 3) + ' 96 Z" fill="' + acc + '"/>';
  } else {
    o += '<path d="M' + f(50 - hw - 0.5) + ' 75 L' + f(50 + hw + 0.5) + ' 75 L' + f(50 + hw + 3.5) + ' 99 L51 96 L49 96 L' + f(50 - hw - 3.5) + ' 99 Z" fill="' + acc + '"/>';
  }
  return '<svg class="fig" viewBox="0 0 100 150" role="img" aria-hidden="true">' + o + '</svg>';
}
