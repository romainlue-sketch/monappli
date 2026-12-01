'use strict';
/* ============ Silhouettes réalistes (torses ombrés) homme / femme ============ */
/* sh : demi-largeur d'épaule, ch : poitrine, ww : taille, hw : hanches, arm : épaisseur du bras, belly : ventre, def : définition musculaire, fat : douceur */
var FIG_M = {
  maigre:     { sh: 27, ch: 17, ww: 13, hw: 15, arm: 6.5, belly: 0, def: 0.1, ribs: 1, fat: 0 },
  moyenne:    { sh: 31, ch: 20, ww: 17.5, hw: 19, arm: 8.5, belly: 2.5, def: 0, ribs: 0, fat: 0.35 },
  enveloppee: { sh: 33, ch: 24, ww: 26, hw: 25, arm: 11.5, belly: 9, def: 0, ribs: 0, fat: 1 },
  musclee:    { sh: 38, ch: 24, ww: 17, hw: 18.5, arm: 13, belly: 0, def: 0.8, ribs: 0, fat: 0 },
  sec:        { sh: 33, ch: 20.5, ww: 14.5, hw: 16.5, arm: 8.5, belly: 0, def: 0.6, ribs: 0, fat: 0 },
  dessine:    { sh: 36, ch: 22.5, ww: 15.5, hw: 17.5, arm: 11, belly: 0, def: 0.95, ribs: 0, fat: 0 },
  muscle:     { sh: 40, ch: 25.5, ww: 17.5, hw: 19, arm: 14.5, belly: 0, def: 0.9, ribs: 0, fat: 0 },
  equilibre:  { sh: 33.5, ch: 21.5, ww: 16.5, hw: 18, arm: 9.5, belly: 0.5, def: 0.3, ribs: 0, fat: 0.15 },
  massif:     { sh: 46, ch: 29, ww: 21.5, hw: 22, arm: 18.5, belly: 3, def: 0.65, ribs: 0, fat: 0.25 }
};
function figSvg(sex, mod) {
  var female = sex === 'femme', m = FIG_M[mod] || FIG_M.moyenne, c = 60, id = 'g' + Math.random().toString(36).slice(2, 7);
  var k = female ? 0.8 : 1, sh = m.sh * (female ? 0.76 : 1), ch = m.ch * (female ? 0.8 : 1), ww = m.ww * (female ? (mod === 'maigre' ? 0.92 : 0.86) : 1), hw = m.hw * (female ? 1.08 : 1), arm = m.arm * (female ? 0.72 : 1), bel = m.belly * (female ? 0.9 : 1), d = female ? m.def * 0.45 : m.def;
  var f = function (n) { return Math.round(n * 10) / 10; };
  var L = function (x) { return f(c - x); }, R = function (x) { return f(c + x); };
  var o = '<defs><linearGradient id="' + id + '" x1="0" x2="1"><stop offset="0" stop-color="#a97a62"/><stop offset=".22" stop-color="#dcb59b"/><stop offset=".5" stop-color="#efd0b8"/><stop offset=".78" stop-color="#dcb59b"/><stop offset="1" stop-color="#a97a62"/></linearGradient><linearGradient id="' + id + 'v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#5a2f22" stop-opacity=".28"/></linearGradient></defs>';
  var sk = 'fill="url(#' + id + ')"', stroke = function (a, w) { return 'fill="none" stroke="rgba(70,35,25,' + f(a) + ')" stroke-width="' + (w || 1.1) + '" stroke-linecap="round"'; };
  /* bras */
  [-1, 1].forEach(function (s) {
    var sx = c + s * (sh - 4), ex = c + s * (sh + 1), hx = c + s * (sh - 3);
    o += '<path d="M' + f(sx) + ' 32 L' + f(ex) + ' 76 L' + f(hx) + ' 128" fill="none" stroke="url(#' + id + ')" stroke-width="' + f(arm) + '" stroke-linecap="round" stroke-linejoin="round"/>';
    o += '<path d="M' + f(sx) + ' 32 L' + f(ex) + ' 76" fill="none" stroke="url(#' + id + ')" stroke-width="' + f(arm * 1.06) + '" stroke-linecap="round"/>';
  });
  /* cou */
  o += '<path d="M' + L(7.5) + ' 0 L' + L(7.5) + ' 14 L' + R(7.5) + ' 14 L' + R(7.5) + ' 0 Z" ' + sk + '/>';
  /* torse */
  var wy = 84, hy = 126, bw = ww + bel * 0.5;
  o += '<path d="M' + L(7.5) + ' 10 Q' + L(16) + ' 14 ' + L(sh - 5) + ' 25 L' + L(sh - 2) + ' 34 Q' + L(ch + 1) + ' 40 ' + L(ch) + ' 54 Q' + L(ww + 2) + ' 68 ' + L(bw) + ' ' + wy + ' Q' + L(bw + 0.5) + ' 104 ' + L(hw) + ' ' + hy + ' L' + L(hw) + ' 140 L' + R(hw) + ' 140 L' + R(hw) + ' ' + hy + ' Q' + R(bw + 0.5) + ' 104 ' + R(bw) + ' ' + wy + ' Q' + R(ww + 2) + ' 68 ' + R(ch) + ' 54 Q' + R(ch + 1) + ' 40 ' + R(sh - 2) + ' 34 L' + R(sh - 5) + ' 25 Q' + R(16) + ' 14 ' + R(7.5) + ' 10 Z" ' + sk + '/>';
  if (bel > 4) o += '<ellipse cx="60" cy="' + f(96 + bel * 0.2) + '" rx="' + f(bw + 1.5) + '" ry="' + f(15 + bel * 0.5) + '" ' + sk + '/><path d="M' + L(bw - 2) + ' ' + f(104 + bel * 0.4) + ' Q60 ' + f(116 + bel * 0.7) + ' ' + R(bw - 2) + ' ' + f(104 + bel * 0.4) + '" ' + stroke(0.28, 1.4) + '/>';
  /* deltoïdes */
  [-1, 1].forEach(function (s) { o += '<ellipse cx="' + f(c + s * (sh - 3.5)) + '" cy="33" rx="' + f(arm * 0.62 + 1) + '" ry="' + f(arm * 0.7 + 2) + '" ' + sk + '/>'; });
  /* ombre verticale douce */
  o += '<path d="M' + L(bw) + ' 60 L' + R(bw) + ' 60 L' + R(hw) + ' 140 L' + L(hw) + ' 140 Z" fill="url(#' + id + 'v)"/>';
  /* clavicules */
  o += '<path d="M' + L(2) + ' 20 Q' + L(11) + ' 19 ' + L(sh - 7) + ' 27 M' + R(2) + ' 20 Q' + R(11) + ' 19 ' + R(sh - 7) + ' 27" ' + stroke(0.18 + d * 0.15, 1) + '/>';
  /* poitrine */
  if (female) {
    var br = 8.5 + (mod === 'enveloppee' ? 2.5 : 0) - (mod === 'maigre' ? 3 : 0);
    o += '<ellipse cx="' + L(ch * 0.46) + '" cy="52" rx="' + f(br) + '" ry="' + f(br * 0.9) + '" fill="rgba(255,235,220,.16)"/><ellipse cx="' + R(ch * 0.46) + '" cy="52" rx="' + f(br) + '" ry="' + f(br * 0.9) + '" fill="rgba(255,235,220,.16)"/>';
    o += '<path d="M' + L(ch * 0.46 + br) + ' 57 Q' + L(ch * 0.46) + ' ' + f(52 + br) + ' ' + L(ch * 0.46 - br) + ' 57 M' + R(ch * 0.46 + br) + ' 57 Q' + R(ch * 0.46) + ' ' + f(52 + br) + ' ' + R(ch * 0.46 - br) + ' 57" ' + stroke(0.3, 1.3) + '/>';
    o += '<path d="M' + L(ch * 0.46 + br + 1) + ' 44 Q60 40 ' + R(ch * 0.46 + br + 1) + ' 44 L' + R(ch * 0.46 + br - 1) + ' 58 Q60 62 ' + L(ch * 0.46 + br - 1) + ' 58 Z" fill="var(--accent)" opacity=".95"/>';
  } else {
    var pa = 0.1 + d * 0.5;
    o += '<path d="M' + L(1.5) + ' 38 L' + L(1.5) + ' 62" ' + stroke(pa * 0.9, 1.2) + '/><path d="M' + R(1.5) + ' 38 L' + R(1.5) + ' 62" ' + stroke(pa * 0.9, 1.2) + '/>';
    o += '<path d="M' + L(ch - 1) + ' 44 Q' + L(ch * 0.55) + ' ' + f(58 + (1 - d) * 3) + ' ' + L(2) + ' ' + f(56 + (1 - d) * 3) + ' M' + R(ch - 1) + ' 44 Q' + R(ch * 0.55) + ' ' + f(58 + (1 - d) * 3) + ' ' + R(2) + ' ' + f(56 + (1 - d) * 3) + '" ' + stroke(0.14 + d * 0.5 + m.fat * 0.1, 1.5) + '/>';
    if (d > 0.45) o += '<ellipse cx="' + L(ch * 0.5) + '" cy="48" rx="' + f(ch * 0.4) + '" ry="7" fill="rgba(255,255,255,.12)"/><ellipse cx="' + R(ch * 0.5) + '" cy="48" rx="' + f(ch * 0.4) + '" ry="7" fill="rgba(255,255,255,.12)"/>';
  }
  /* abdominaux */
  if (d > 0.25 || (!female && m.ribs)) {
    var aa = female ? 0.5 : 1, ab = 0.18 + d * 0.5 * aa;
    o += '<path d="M60 58 L60 ' + f(wy + 10) + '" ' + stroke(ab, 1.1) + '/>';
    [66, 75, 84, 93].forEach(function (y, i) { if (i < 3 || d > 0.7) o += '<path d="M' + L(ww * 0.6) + ' ' + y + ' Q60 ' + f(y + 2.5) + ' ' + R(ww * 0.6) + ' ' + y + '" ' + stroke(ab * 0.9, 1.1) + '/>'; });
    if (d > 0.5 && !female) o += '<path d="M' + L(ww - 1) + ' 66 Q' + L(ww - 3.5) + ' 84 ' + L(ww - 2) + ' 100 M' + R(ww - 1) + ' 66 Q' + R(ww - 3.5) + ' 84 ' + R(ww - 2) + ' 100" ' + stroke(ab * 0.7, 1) + '/>';
    if (d > 0.5 && !female) [-1, 1].forEach(function (s) { for (var i = 0; i < 3; i++) o += '<path d="M' + f(c + s * (ch - 1)) + ' ' + (55 + i * 5) + ' l' + f(s * -4) + ' 2" ' + stroke(0.18 + d * 0.15, 0.9) + '/>'; });
  }
  if (m.ribs) for (var r = 0; r < 5; r++) o += '<path d="M' + L(ch - 2) + ' ' + (46 + r * 4.5) + ' Q' + L(ch * 0.5) + ' ' + (49 + r * 4.5) + ' ' + L(3) + ' ' + (47 + r * 4.5) + ' M' + R(ch - 2) + ' ' + (46 + r * 4.5) + ' Q' + R(ch * 0.5) + ' ' + (49 + r * 4.5) + ' ' + R(3) + ' ' + (47 + r * 4.5) + '" ' + stroke(0.2, 0.9) + '/>';
  /* épaules et biceps */
  if (d > 0.3) [-1, 1].forEach(function (s) {
    o += '<path d="M' + f(c + s * (sh - 9)) + ' 36 Q' + f(c + s * (sh - 6)) + ' 44 ' + f(c + s * (sh - 7)) + ' 50" ' + stroke(0.12 + d * 0.25, 1) + '/><path d="M' + f(c + s * (sh - 3)) + ' 46 L' + f(c + s * (sh + 0.5)) + ' 70" fill="none" stroke="rgba(255,255,255,' + f(0.1 + d * 0.14) + ')" stroke-width="' + f(arm * 0.28) + '" stroke-linecap="round"/>';
  });
  /* tenue */
  if (female) o += '<path d="M' + L(hw) + ' 126 L' + R(hw) + ' 126 L' + R(hw) + ' 140 L' + L(hw) + ' 140 Z" fill="#1c1517"/><path d="M' + L(hw) + ' 126 L' + R(hw) + ' 126" stroke="var(--accent)" stroke-width="2.5"/>';
  else o += '<path d="M' + L(hw + 0.5) + ' 124 L' + R(hw + 0.5) + ' 124 L' + R(hw + 0.5) + ' 140 L' + L(hw + 0.5) + ' 140 Z" fill="#1c1517"/><path d="M' + L(hw + 0.5) + ' 124 L' + R(hw + 0.5) + ' 124" stroke="var(--accent)" stroke-width="2.5"/>';
  return '<svg class="fig" viewBox="0 0 120 140" role="img" aria-hidden="true">' + o + '</svg>';
}
