'use strict';
/* ============ Silhouettes anatomiques en pied (homme / femme), ombrées ============ */
/* sh : demi-épaules, ch : poitrine, ww : taille, hw : hanches, arm : épaisseur du bras, belly : ventre, def : définition musculaire, fat : douceur, ribs : côtes visibles */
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
  var F = sex === 'femme', m = FIG_M[mod] || FIG_M.moyenne, c = 60, S = 0.92, d = m.def, fat = m.fat, id = 'f' + Math.random().toString(36).slice(2, 7);
  var sh = m.sh * S * (F ? 0.8 : 1), ch = m.ch * S * (F ? 0.88 : 1), ww = m.ww * S * (F ? 0.8 : 1), hw = m.hw * S * (F ? 1.2 : 1), arm = m.arm * 0.92 * (F ? 0.76 : 1), bel = m.belly * S * (F ? 0.9 : 1);
  var f = function (n) { return Math.round(n * 10) / 10; };
  var X = function (dx) { return f(c + dx); }, XL = function (dx) { return f(c - dx); };
  /* courbe lissée par les milieux */
  var curve = function (P, first) { var s = first ? 'M' + f(P[0][0]) + ' ' + f(P[0][1]) : 'L' + f(P[0][0]) + ' ' + f(P[0][1]); for (var i = 1; i < P.length - 1; i++) s += ' Q' + f(P[i][0]) + ' ' + f(P[i][1]) + ' ' + f((P[i][0] + P[i + 1][0]) / 2) + ' ' + f((P[i][1] + P[i + 1][1]) / 2); var l = P[P.length - 1]; return s + ' L' + f(l[0]) + ' ' + f(l[1]); };
  var mir = function (P) { return P.map(function (p) { return p.length === 3 ? [2 * c - p[0], p[1], p[2]] : [2 * c - p[0], p[1]]; }); };
  var limb = function (P) { var R = P.map(function (p) { return [p[0] + p[2] / 2, p[1]]; }), Lf = P.map(function (p) { return [p[0] - p[2] / 2, p[1]]; }).reverse(); return curve(R, true) + ' ' + curve(Lf, false) + ' Z'; };
  /* géométrie */
  var ox = sh - 1.2, ell = function (x, y, rx, ry) { return 'M' + f(x - rx) + ' ' + f(y) + ' a' + f(rx) + ' ' + f(ry) + ' 0 1 0 ' + f(2 * rx) + ' 0 a' + f(rx) + ' ' + f(ry) + ' 0 1 0 ' + f(-2 * rx) + ' 0 Z'; };
  var armP = [[c + ox - 0.8, 50.8, arm * 0.6], [c + ox, 55, arm * 1.3], [c + ox + 1.2, 74, arm * 1.05 + d * 1.2], [c + ox + 2.6, 95, arm * 0.8], [c + ox + 4, 114, arm * 0.82 + d * 0.6], [c + ox + 5.2, 134, arm * 0.5], [c + ox + 5.6, 146, arm * 0.62], [c + ox + 5.7, 153, arm * 0.28]];
  var cx = c + hw * 0.5 + 0.9, lt = hw * 1.08 + fat * 2, ly = [130, 148, 166, 185, 204, 218, 228];
  var legW = [lt, hw * 1.06 + d * 1.2 + fat * 1.5, hw * 0.88, hw * 0.62, hw * 0.7 + d * 1.4 + fat * 0.9, hw * 0.48, hw * 0.36], legX = [0, 0.4, 0.8, 0.8, 0.6, 0.2, 0];
  var legP = ly.map(function (y, i) { return [cx + legX[i], y, legW[i]]; });
  var tp = d * 2.2, hipW = hw * 0.98 + fat * 1.5;
  var tr = [[6.2, 43], [11 + tp, 47 - d * 0.8], [sh - 5, 49.5], [sh - 0.5, 52.5], [sh - 0.3, 58], [ch + 1.5, 66], [ch, 76], [(ch + ww) / 2 + 0.5 + fat, 90], [ww + fat * 2.2, 104], [ww + bel * 0.9 + fat * 2.8, 114], [hipW, 128], [hw * 0.93, 140]];
  var trR = tr.map(function (p) { return [c + p[0], p[1]]; }), trL = tr.map(function (p) { return [c - p[0], p[1]]; }).reverse();
  var torso = curve(trR, true) + ' L' + f(c + hw * 0.5) + ' 142 Q' + c + ' 147 ' + f(c - hw * 0.5) + ' 142 ' + curve(trL, false) + ' Z';
  var nk = F ? 10.4 : 12;
  var shapes = [torso, limb(armP), limb(mir(armP)), limb(legP), limb(mir(legP)), limb([[c, 28, nk], [c, 38, nk + 0.5], [c, 47, nk + 3]]),
    ell(c + ox + 0.1, 58.5, arm * 0.56 + 1, arm * 0.62 + 1.6), ell(c - ox - 0.1, 58.5, arm * 0.56 + 1, arm * 0.62 + 1.6),
    ell(c + ox + 5.7, 150.5, 3 + arm * 0.1, 5.6), ell(c - ox - 5.7, 150.5, 3 + arm * 0.1, 5.6),
    ell(cx + 1.4, 231.6, hw * 0.4, 3.5), ell(2 * c - cx - 1.4, 231.6, hw * 0.4, 3.5)];
  var head = '<ellipse cx="60" cy="18" rx="11.2" ry="14.8"/>';
  var skin = 'url(#' + id + 's)', hair = F ? '#3b2a25' : '#2d221e';
  var o = '<defs><linearGradient id="' + id + 's" x1="0" x2="1"><stop offset="0" stop-color="#b3836a"/><stop offset=".2" stop-color="#dcb59b"/><stop offset=".5" stop-color="#f0d2ba"/><stop offset=".8" stop-color="#dcb59b"/><stop offset="1" stop-color="#b3836a"/></linearGradient>' +
    '<linearGradient id="' + id + 'v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset=".55" stop-color="#3a1810" stop-opacity="0"/><stop offset="1" stop-color="#3a1810" stop-opacity=".22"/></linearGradient>' +
    '<linearGradient id="' + id + 'k" x1="0" x2="1"><stop offset="0" stop-color="#15101a"/><stop offset=".5" stop-color="#2b2128"/><stop offset="1" stop-color="#15101a"/></linearGradient>' +
    '<filter id="' + id + 'a" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".6"/></filter><filter id="' + id + 'h" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.8"/></filter><filter id="' + id + 'o" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.3"/></filter>' +
    '<clipPath id="' + id + 'c">' + shapes.map(function (p) { return '<path d="' + p + '"/>'; }).join('') + head + '</clipPath></defs>';
  /* cheveux arrière (femme) */
  if (F) o += '<path d="M' + XL(12) + ' 12 Q' + XL(18) + ' 36 ' + XL(15.5) + ' 58 L' + XL(8) + ' 52 L' + X(8) + ' 52 L' + X(15.5) + ' 58 Q' + X(18) + ' 36 ' + X(12) + ' 12 Z" fill="' + hair + '"/>';
  /* corps */
  var ears = '<ellipse cx="' + XL(11.2) + '" cy="19.5" rx="1.9" ry="3.2" fill="' + skin + '"/><ellipse cx="' + X(11.2) + '" cy="19.5" rx="1.9" ry="3.2" fill="' + skin + '"/>';
  o += ears + shapes.map(function (p) { return '<path d="' + p + '" fill="' + skin + '"/>'; }).join('') + '<ellipse cx="60" cy="18" rx="11.2" ry="14.8" fill="' + skin + '"/>';
  o += '<g clip-path="url(#' + id + 'c)">';
  o += '<path d="' + torso + '" fill="url(#' + id + 'v)"/>';
  /* ombres de forme */
  var sh1 = 'fill="rgba(55,22,14,', hi = 'fill="rgba(255,240,226,';
  o += '<g filter="url(#' + id + 'o)">' +
    '<ellipse cx="60" cy="41" rx="9" ry="3.4" ' + sh1 + '.32)"/>' +
    [-1, 1].map(function (s) { return '<ellipse cx="' + f(c + s * (ch + 1.5)) + '" cy="69" rx="3.2" ry="7" ' + sh1 + '.34)"/><ellipse cx="' + f(c + s * (ww + 0.5)) + '" cy="104" rx="2.6" ry="11" ' + sh1 + (0.16 + fat * 0.1) + ')"/>'; }).join('') +
    '<ellipse cx="60" cy="152" rx="2" ry="22" ' + sh1 + '.4)"/><ellipse cx="' + f(cx) + '" cy="167" rx="' + f(legW[2] * 0.5) + '" ry="3" ' + sh1 + '.2)"/><ellipse cx="' + f(2 * c - cx) + '" cy="167" rx="' + f(legW[2] * 0.5) + '" ry="3" ' + sh1 + '.2)"/>' +
    (F ? '' : '<ellipse cx="60" cy="86" rx="' + f(ch * 0.55) + '" ry="4" ' + sh1 + (0.1 + d * 0.25) + ')"/>') + '</g>';
  /* lumières */
  var ha = 0.14 + d * 0.34;
  o += '<g filter="url(#' + id + 'h)">' +
    '<ellipse cx="60" cy="14" rx="5.5" ry="7" ' + hi + '.16)"/>' +
    [-1, 1].map(function (s) {
      var h = '<ellipse cx="' + f(c + s * (sh - 4)) + '" cy="57" rx="' + f(arm * 0.55) + '" ry="' + f(arm * 0.75 + 1) + '" ' + hi + (0.12 + d * 0.22) + ')"/>' +
        '<ellipse cx="' + f(c + s * (ox + 1.4)) + '" cy="79" rx="' + f(arm * 0.26) + '" ry="8" ' + hi + (0.1 + d * 0.24) + ')"/>' +
        '<ellipse cx="' + f(c + s * (ox + 4.4)) + '" cy="113" rx="' + f(arm * 0.2) + '" ry="9" ' + hi + (0.08 + d * 0.14) + ')"/>' +
        '<ellipse cx="' + f(c + s * (hw * 0.5 + 0.2)) + '" cy="154" rx="' + f(lt * 0.2) + '" ry="15" ' + hi + (0.1 + d * 0.22) + ')"/>' +
        '<ellipse cx="' + f(c + s * (hw * 0.5 + 1)) + '" cy="203" rx="' + f(legW[4] * 0.16) + '" ry="9" ' + hi + (0.08 + d * 0.16) + ')"/>';
      if (!F) h += '<ellipse cx="' + f(c + s * ch * 0.48) + '" cy="68" rx="' + f(ch * 0.42) + '" ry="5.5" ' + hi + ha + ')"/>';
      else h += '<ellipse cx="' + f(c + s * ch * 0.5) + '" cy="73" rx="7" ry="6.5" ' + hi + '.2)"/>';
      if (d > 0.5 && !F) for (var r = 0; r < 3; r++) h += '<ellipse cx="' + f(c + s * 3.2) + '" cy="' + (91 + r * 8.2) + '" rx="3" ry="3" ' + hi + (d * 0.22) + ')"/>';
      return h;
    }).join('') + '</g>';
  /* traits fins : creux et séparations */
  var gr = function (a, w) { return 'fill="none" stroke="rgba(66,30,20,' + f(Math.min(a * 1.3, 0.85)) + ')" stroke-width="' + (w || 0.9) + '" stroke-linecap="round"'; };
  o += '<g filter="url(#' + id + 'a)">';
  [-1, 1].forEach(function (s) {
    var xx = function (dx) { return f(c + s * dx); };
    o += '<path d="M' + xx(5) + ' 46 Q' + xx(9) + ' 46.4 ' + xx(sh - 6) + ' 50.6" ' + gr(0.22 + m.ribs * 0.25, 0.9) + '/>';          /* clavicule */
    o += '<path d="M' + xx(3.6) + ' 32 Q' + xx(3.2) + ' 40 ' + xx(2.2) + ' 46" ' + gr(0.16 + d * 0.15, 0.8) + '/>';                   /* sterno-mastoïdien */
    o += '<path d="M' + xx(ox - arm * 0.4) + ' 58 Q' + xx(ox - arm * 0.15) + ' 70 ' + xx(ox - 0.6) + ' 80" ' + gr(0.08 + d * 0.4, 0.9) + '/>'; /* deltoïde / pec */
    o += '<path d="M' + xx(ox + 0.6) + ' 66 Q' + xx(ox + 1.5) + ' 80 ' + xx(ox + 2) + ' 92" ' + gr(0.06 + d * 0.32, 0.9) + '/>';        /* biceps / triceps */
    o += '<path d="M' + xx(ox + 3.6) + ' 100 Q' + xx(ox + 4.4) + ' 116 ' + xx(ox + 5.2) + ' 130" ' + gr(0.05 + d * 0.22, 0.8) + '/>';  /* avant-bras */
    o += '<path d="M' + f(c + s * (hw * 0.5 + lt * 0.3)) + ' 142 Q' + f(c + s * (hw * 0.5 + lt * 0.34)) + ' 162 ' + f(c + s * (hw * 0.5 + lt * 0.16)) + ' 181" ' + gr(0.06 + d * 0.38, 0.9) + '/>'; /* vaste externe */
    o += '<path d="M' + f(c + s * (hw * 0.5 - lt * 0.2)) + ' 146 Q' + f(c + s * (hw * 0.5 - lt * 0.08)) + ' 166 ' + f(c + s * (hw * 0.5 + 0.4)) + ' 182" ' + gr(0.05 + d * 0.3, 0.8) + '/>'; /* droit fémoral */
    o += '<path d="M' + f(c + s * (hw * 0.5 + 0.2 - legW[3] * 0.34)) + ' 196 Q' + f(c + s * (hw * 0.5 + 0.2 - legW[3] * 0.28)) + ' 210 ' + f(c + s * (hw * 0.5 + 0.2 - legW[3] * 0.2)) + ' 224" ' + gr(0.07 + d * 0.22, 0.8) + '/>'; /* tibia */
    o += '<ellipse cx="' + f(c + s * (hw * 0.5 + 0.9)) + '" cy="185" rx="' + f(legW[3] * 0.3) + '" ry="3.6" ' + gr(0.12 + d * 0.12, 0.8) + '/>'; /* genou */
    if (!F && d > 0.25) {
      o += '<path d="M' + xx(1.5) + ' 79 Q' + xx(ch * 0.5) + ' ' + f(85 + (1 - d) * 3) + ' ' + xx(ch - 0.5) + ' 69" ' + gr(0.1 + d * 0.6, 1.1) + '/>';  /* bas des pecs */
      o += '<ellipse cx="' + xx(ch * 0.52) + '" cy="77" rx="1.2" ry="1" fill="rgba(90,40,30,.3)"/>';
    }
    if (!F && d > 0.5) {
      for (var i = 0; i < 3; i++) o += '<path d="M' + xx(ch - 1.5) + ' ' + (71 + i * 4.6) + ' L' + xx(ch - 6) + ' ' + (73.6 + i * 4.6) + '" ' + gr(0.12 + d * 0.3, 0.8) + '/>'; /* dentelés */
      o += '<path d="M' + xx(ww * 0.9) + ' 112 Q' + xx(ww * 0.5) + ' 126 ' + xx(3) + ' 136" ' + gr(0.1 + d * 0.5, 1) + '/>';  /* V iliaque */
    }
    if (F && d > 0.2) o += '<path d="M' + xx(ww * 0.8) + ' 114 Q' + xx(ww * 0.4) + ' 126 ' + xx(4) + ' 135" ' + gr(0.1 + d * 0.3, 0.9) + '/>';
  });
  if (d > 0.25 || m.ribs) {
    var ab = (F ? 0.45 : 1) * (0.16 + d * 0.55);
    o += '<path d="M60 64 L60 ' + (F ? 80 : 83) + '" ' + gr(F ? 0 : 0.1 + d * 0.4, 1) + '/><path d="M60 83 L60 130" ' + gr(ab, 1) + '/>';
    [91, 99, 107].forEach(function (y, i) { o += '<path d="M' + XL(ww * 0.55) + ' ' + y + ' Q60 ' + (y + 2.2) + ' ' + X(ww * 0.55) + ' ' + y + '" ' + gr(ab * (1 - i * 0.12), 1) + '/>'; });
    if (d > 0.7) o += '<path d="M' + XL(ww * 0.5) + ' 83 Q60 85 ' + X(ww * 0.5) + ' 83" ' + gr(ab * 0.8, 1) + '/>';
  }
  if (m.ribs) for (var r = 0; r < 5; r++) o += '<path d="M' + XL(ch - 2.5) + ' ' + (70 + r * 4.6) + ' Q' + XL(ch * 0.5) + ' ' + (72.5 + r * 4.6) + ' ' + XL(3.5) + ' ' + (70.5 + r * 4.6) + ' M' + X(ch - 2.5) + ' ' + (70 + r * 4.6) + ' Q' + X(ch * 0.5) + ' ' + (72.5 + r * 4.6) + ' ' + X(3.5) + ' ' + (70.5 + r * 4.6) + '" ' + gr(0.22, 0.9) + '/>';
  if (bel > 4) o += '<path d="M' + XL(bel * 1.1 + ww * 0.55) + ' 109 Q60 ' + f(121 + bel * 0.5) + ' ' + X(bel * 1.1 + ww * 0.55) + ' 109" ' + gr(0.3, 1.2) + '/><path d="M' + XL(ww * 0.7) + ' 98 Q60 102 ' + X(ww * 0.7) + ' 98" ' + gr(0.16, 1) + '/>';
  o += '<ellipse cx="60" cy="' + f(108 + bel * 0.35) + '" rx="1.1" ry="1.8" fill="rgba(70,30,20,.5)"/>';       /* nombril */
  if (F) {
    var br = 7.6 + (mod === 'enveloppee' ? 2 : 0) - (mod === 'maigre' ? 2.6 : 0);
    [-1, 1].forEach(function (s) { o += '<path d="M' + f(c + s * (ch * 0.5 + br)) + ' 74 Q' + f(c + s * ch * 0.5) + ' ' + f(74 + br + 1.5) + ' ' + f(c + s * (ch * 0.5 - br)) + ' 75" ' + gr(0.35, 1.3) + '/>'; });
  }
  o += '</g></g>';
  /* cheveux et visage */
  o += F
    ? '<path d="M' + XL(11) + ' 17 Q' + XL(12) + ' 3 60 3.2 Q' + X(12) + ' 3 ' + X(11) + ' 17 Q' + X(7) + ' 8.5 60 8 Q' + XL(7) + ' 8.5 ' + XL(11) + ' 17 Z" fill="' + hair + '"/><circle cx="60" cy="3.4" r="4.2" fill="' + hair + '"/>'
    : '<path d="M' + XL(10.8) + ' 15 Q' + XL(11.5) + ' 3.5 60 3.4 Q' + X(11.5) + ' 3.5 ' + X(10.8) + ' 15 Q' + X(9) + ' 9 60 8.4 Q' + XL(9) + ' 9 ' + XL(10.8) + ' 15 Z" fill="' + hair + '"/>';
  o += '<path d="M' + XL(3.2) + ' 22.4 Q60 24 ' + X(3.2) + ' 22.4" fill="none" stroke="rgba(110,50,40,.25)" stroke-width=".8" stroke-linecap="round"/>';
  /* tenue */
  var hipTop = hipW + 0.9;
  var shorts = function (s) { return '<path d="' + limb([[c + s * (cx - c), 124, lt + 1.6], [c + s * (cx - c) + s * 0.4, 146, legW[1] + 1.6], [c + s * (cx - c) + s * 0.7, 165, hw * 0.88]]) + '" fill="url(#' + id + 'k)"/>'; };
  o += shorts(1) + shorts(-1) + '<path d="M' + XL(hipTop) + ' 124 L' + X(hipTop) + ' 124 L' + X(hw * 0.9) + ' 142 Q60 150 ' + XL(hw * 0.9) + ' 142 Z" fill="url(#' + id + 'k)"/>';
  o += '<path d="M' + XL(hipTop) + ' 122.6 Q60 125.6 ' + X(hipTop) + ' 122.6 L' + X(hipTop - 0.2) + ' 127 Q60 130 ' + XL(hipTop - 0.2) + ' 127 Z" fill="var(--accent)"/>';
  if (F) {
    o += '<path d="M' + XL(ch * 0.97) + ' 71 Q' + XL(ch * 0.6) + ' 61 ' + XL(3) + ' 66 L60 69 L' + X(3) + ' 66 Q' + X(ch * 0.6) + ' 61 ' + X(ch * 0.97) + ' 71 Q' + X(ch * 0.62) + ' 85 60 80.5 Q' + XL(ch * 0.62) + ' 85 ' + XL(ch * 0.97) + ' 71 Z" fill="var(--accent)"/>' +
      '<path d="M' + XL(ch * 0.62) + ' 63 L' + XL(6.5) + ' 47.5 M' + X(ch * 0.62) + ' 63 L' + X(6.5) + ' 47.5" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" fill="none"/>';
  }
  return '<svg class="fig" viewBox="-6 0 132 240" role="img" aria-hidden="true">' + o + '</svg>';
}
