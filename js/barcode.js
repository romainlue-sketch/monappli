/* Lecteur de codes-barres EAN-13 / EAN-8 / UPC-A sans dépendance (pour les navigateurs sans BarcodeDetector, dont Safari iPhone).
   Principe : on lit des lignes de pixels, on les binarise, on mesure la largeur des barres puis on compare chaque chiffre aux motifs EAN. */
var Barcode = (function () {
  var L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  var PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
  function runsOf(s) { var r = [], c = s[0], n = 0; for (var i = 0; i < s.length; i++) { if (s[i] === c) n++; else { r.push(n); c = s[i]; n = 1; } } r.push(n); return r; }
  var PL = L.map(runsOf), PG = PL.map(function (r) { return r.slice().reverse(); });

  function digit(w, tables) {
    var s = w[0] + w[1] + w[2] + w[3]; if (s <= 0) return null;
    var best = -1, bestErr = 1e9, kind = '';
    for (var t = 0; t < tables.length; t++) {
      for (var d = 0; d < 10; d++) {
        var p = tables[t][1][d], e = 0;
        for (var k = 0; k < 4; k++) { var x = w[k] * 7 / s - p[k]; e += x * x; }
        if (e < bestErr) { bestErr = e; best = d; kind = tables[t][0]; }
      }
    }
    return bestErr < 2.2 ? { d: best, k: kind } : null;
  }
  function check(code) {
    var n = code.length, sum = 0;
    for (var i = 0; i < n - 1; i++) { var v = +code[n - 2 - i]; sum += (i % 2 === 0) ? v * 3 : v; }
    return (10 - sum % 10) % 10 === +code[n - 1];
  }
  /* runs : largeurs alternées ; first : true si la 1re est une barre sombre ; i : début d'une barre */
  function tryAt(runs, i, nDigits) {
    var half = nDigits / 2, total = nDigits === 12 ? 59 : 43;
    if (i + total > runs.length) return null;
    var sum = 0, k; for (k = 0; k < total; k++) sum += runs[i + k];
    var u = sum / (nDigits === 12 ? 95 : 67);
    for (k = 0; k < 3; k++) if (Math.abs(runs[i + k] - u) > u * 0.75) return null;
    var c0 = i + 3 + 4 * half;
    for (k = 0; k < 5; k++) if (Math.abs(runs[c0 + k] - u) > u * 0.75) return null;
    var e0 = c0 + 5 + 4 * half;
    for (k = 0; k < 3; k++) if (Math.abs(runs[e0 + k] - u) > u * 0.75) return null;
    var digs = [], par = '', j, g;
    var lt = (nDigits === 12) ? [['L', PL], ['G', PG]] : [['L', PL]];
    for (j = 0; j < half; j++) { g = digit(runs.slice(i + 3 + 4 * j, i + 7 + 4 * j), lt); if (!g) return null; digs.push(g.d); par += g.k; }
    for (j = 0; j < half; j++) { g = digit(runs.slice(c0 + 5 + 4 * j, c0 + 9 + 4 * j), [['R', PL]]); if (!g) return null; digs.push(g.d); }
    var code;
    if (nDigits === 12) { var f = PAR.indexOf(par); if (f < 0) return null; code = String(f) + digs.join(''); }
    else code = digs.join('');
    return check(code) ? code : null;
  }
  function scanRuns(runs, firstDark) {
    for (var i = 0; i < runs.length; i++) {
      var dark = (i % 2 === 0) === firstDark; if (!dark) continue;
      if (i > 0 && runs[i - 1] < runs[i] * 3) { /* zone calme courte : on tolère mais on garde */ }
      var c = tryAt(runs, i, 12) || tryAt(runs, i, 8);
      if (c) return c;
    }
    return null;
  }
  function binarize(line) {
    var n = line.length, pre = new Float64Array(n + 1), i;
    for (i = 0; i < n; i++) pre[i + 1] = pre[i] + line[i];
    var win = Math.max(25, (n / 6) | 0), out = new Uint8Array(n), half = win >> 1;
    for (i = 0; i < n; i++) {
      var a = Math.max(0, i - half), b = Math.min(n, i + half + 1), m = (pre[b] - pre[a]) / (b - a);
      out[i] = line[i] < m - 6 ? 1 : 0;
    }
    return out;
  }
  function lineCode(line) {
    var bits = binarize(line), runs = [], c = bits[0], n = 0, i;
    for (i = 0; i < bits.length; i++) { if (bits[i] === c) n++; else { runs.push(n); c = bits[i]; n = 1; } }
    runs.push(n);
    var firstDark = bits[0] === 1, lastDark = c === 1;
    var r = scanRuns(runs, firstDark);
    if (r) return r;
    var rev = runs.slice().reverse();
    return scanRuns(rev, lastDark);
  }
  /* gray : Uint8Array w*h. Renvoie la liste des codes valides lus sur les lignes et colonnes examinées. */
  function decode(gray, w, h) {
    var found = [], y, x, line, c, nr = 28, nc = 14;
    line = new Float64Array(w);
    for (var r = 0; r < nr; r++) {
      y = Math.floor(h * (0.2 + 0.6 * r / (nr - 1)));
      for (x = 0; x < w; x++) line[x] = gray[y * w + x];
      c = lineCode(line); if (c) found.push(c);
    }
    line = new Float64Array(h);
    for (var q = 0; q < nc; q++) {
      x = Math.floor(w * (0.2 + 0.6 * q / (nc - 1)));
      for (y = 0; y < h; y++) line[y] = gray[y * w + x];
      c = lineCode(line); if (c) found.push(c);
    }
    return found;
  }
  /* UPC-A est un EAN-13 qui commence par 0 : on le renvoie sous la forme à 13 chiffres */
  return { decode: decode, check: check };
})();
if (typeof module !== 'undefined') module.exports = Barcode;
