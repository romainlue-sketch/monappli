'use strict';
/* ============ Graphiques SVG interactifs (sans dépendance) ============ */
var Charts = (function () {
  var reg = {}, seq = 0, ro = null;

  function reset() { reg = {}; seq = 0; if (ro) { ro.disconnect(); ro = null; } }
  function niceStep(range, n) {
    var raw = range / n; if (!(raw > 0)) return 1;
    var p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
  }
  function decs(step) { return step % 1 === 0 ? 0 : (Math.round(step * 10) / 10 === step ? 1 : 2); }
  function pal(L) { return L ? { grid: '#e5e7eb', txt: '#6b7280', bg: '#ffffff' } : { grid: '#252d37', txt: '#8895a3', bg: '#0b0d10' }; }

  function line(o) { o.kind = 'line'; var id = ++seq; reg[id] = o; return '<div class="chart" data-cid="' + id + '" style="min-height:' + (o.h || 220) + 'px"></div>'; }
  function bar(o) { o.kind = 'bar'; var id = ++seq; reg[id] = o; return '<div class="chart" data-cid="' + id + '" style="min-height:' + (o.h || 200) + 'px"></div>'; }

  function svgLine(o, W) {
    var H = o.h || 220, C = pal(o.light), P = { l: 48, r: 14, t: 12, b: 26 };
    var series = (o.series || []).filter(function (s) { return s.points && s.points.length; });
    if (!series.length) return null;
    var all = []; series.forEach(function (s) { s.points.forEach(function (p) { if (isNum(p.y)) all.push(p); }); });
    if (!all.length) return null;
    var xs = all.map(function (p) { return p.x; }).sort(), x0 = xs[0], x1 = xs[xs.length - 1], span = diffDays(x0, x1);
    var ys = all.map(function (p) { return p.y; }); if (o.target && isNum(o.target.y)) ys.push(o.target.y);
    var lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys);
    if (o.yMin != null) lo = o.yMin; if (o.yMax != null) hi = o.yMax;
    if (lo === hi) { lo -= 1; hi += 1; }
    var pd = (hi - lo) * 0.1; if (o.yMin == null) lo -= pd; if (o.yMax == null) hi += pd;
    if (o.zero && lo > 0) lo = 0;
    var step = niceStep(hi - lo, 4); lo = Math.floor(lo / step + 1e-9) * step; hi = Math.ceil(hi / step - 1e-9) * step;
    var yf = o.yFmt || function (v) { return fmtN(v, decs(step)); };
    var ticks = []; for (var v = lo; v <= hi + step / 2; v += step) ticks.push(round(v, 4));
    var maxLab = Math.max.apply(null, ticks.map(function (t) { return String(yf(t)).length; }));
    P.l = Math.max(34, maxLab * 7 + 14);
    var iw = W - P.l - P.r, ih = H - P.t - P.b;
    function X(x) { return P.l + (span === 0 ? iw / 2 : diffDays(x0, x) / span * iw); }
    function Y(y) { return P.t + (1 - (y - lo) / (hi - lo)) * ih; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">';
    ticks.forEach(function (t) { var y = Y(t).toFixed(1); s += '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + y + '" y2="' + y + '" stroke="' + C.grid + '" stroke-width="1"/><text x="' + (P.l - 8) + '" y="' + y + '" fill="' + C.txt + '" font-size="11" text-anchor="end" dominant-baseline="central">' + esc(yf(t)) + '</text>'; });
    var nt = Math.min(5, span + 1);
    for (var i = 0; i < nt; i++) {
      var off = nt === 1 ? 0 : Math.round(i * span / (nt - 1)), d = addDays(x0, off), lab = span > 300 ? parseYmd(d).toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }) : fmtDate(d, 'short');
      var anchor = nt === 1 ? 'middle' : i === 0 ? 'start' : i === nt - 1 ? 'end' : 'middle';
      s += '<text x="' + (span === 0 ? P.l + iw / 2 : X(d).toFixed(1)) + '" y="' + (H - 6) + '" fill="' + C.txt + '" font-size="11" text-anchor="' + anchor + '">' + esc(lab) + '</text>';
    }
    if (o.target && isNum(o.target.y)) {
      var ty = Y(o.target.y).toFixed(1);
      s += '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + ty + '" y2="' + ty + '" style="stroke:' + (o.target.color || '#f59e0b') + '" stroke-width="1.5" stroke-dasharray="5 4"/>' + (o.target.label ? '<text x="' + (W - P.r - 2) + '" y="' + (Number(ty) - 5) + '" text-anchor="end" font-size="11" style="fill:' + (o.target.color || '#f59e0b') + '">' + esc(o.target.label) + '</text>' : '');
    }
    var byDate = {};
    series.forEach(function (sr) {
      var pts = sr.points.filter(function (p) { return isNum(p.y); }).slice().sort(function (a, b) { return a.x < b.x ? -1 : 1; });
      if (!pts.length) return;
      var col = sr.color || 'var(--accent)', path = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p.x).toFixed(1) + ',' + Y(p.y).toFixed(1); }).join('');
      if (sr.area && pts.length > 1) s += '<path d="' + path + 'L' + X(pts[pts.length - 1].x).toFixed(1) + ',' + (P.t + ih) + 'L' + X(pts[0].x).toFixed(1) + ',' + (P.t + ih) + 'Z" style="fill:' + col + '" opacity=".12"/>';
      if (pts.length > 1 && sr.line !== false) s += '<path d="' + path + '" fill="none" style="stroke:' + col + '" stroke-width="' + (sr.width || 2.5) + '" stroke-linejoin="round" stroke-linecap="round"' + (sr.dash ? ' stroke-dasharray="' + sr.dash + '"' : '') + '/>';
      if (sr.dots === true || (sr.dots !== false && pts.length <= 40) || pts.length === 1) pts.forEach(function (p) { s += '<circle cx="' + X(p.x).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '" r="' + (sr.r || 3) + '" style="fill:' + col + '"/>'; });
      pts.forEach(function (p) { (byDate[p.x] = byDate[p.x] || []).push({ name: sr.name || '', color: col, y: p.y, py: Y(p.y), fmt: sr.fmt || o.valFmt }); });
    });
    s += '<line class="guide" y1="' + P.t + '" y2="' + (P.t + ih) + '" stroke="' + C.txt + '" stroke-width="1" stroke-dasharray="3 3" style="opacity:0"/><g class="hov"></g></svg>';
    var cols = Object.keys(byDate).sort().map(function (d) { return { px: X(d), title: fmtDate(d), items: byDate[d] }; });
    return { svg: s, cols: cols };
  }

  function svgBar(o, W) {
    var items = (o.items || []).filter(function (i) { return isNum(i.y); });
    if (!items.length) return null;
    var H = o.h || 200, C = pal(o.light), P = { l: 46, r: 10, t: 12, b: 26 };
    var hi = Math.max.apply(null, items.map(function (i) { return i.y; }));
    if (o.target && isNum(o.target.y)) hi = Math.max(hi, o.target.y);
    if (o.yMax != null) hi = o.yMax;
    if (hi <= 0) hi = 1; hi *= 1.06;
    var step = niceStep(hi, 4); hi = Math.ceil(hi / step - 1e-9) * step;
    var yf = o.yFmt || function (v) { return fmtN(v, decs(step)); };
    var ticks = []; for (var v = 0; v <= hi + step / 2; v += step) ticks.push(round(v, 4));
    P.l = Math.max(34, Math.max.apply(null, ticks.map(function (t) { return String(yf(t)).length; })) * 7 + 14);
    var iw = W - P.l - P.r, ih = H - P.t - P.b, n = items.length, bw = iw / n, w = Math.min(34, bw * 0.68);
    function Y(y) { return P.t + (1 - y / hi) * ih; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">';
    ticks.forEach(function (t) { var y = Y(t).toFixed(1); s += '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + y + '" y2="' + y + '" stroke="' + C.grid + '"/><text x="' + (P.l - 8) + '" y="' + y + '" fill="' + C.txt + '" font-size="11" text-anchor="end" dominant-baseline="central">' + esc(yf(t)) + '</text>'; });
    var every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(iw / 56))));
    var cols = [];
    items.forEach(function (it, i) {
      var cx = P.l + bw * (i + 0.5), h = it.y / hi * ih, col = it.color || ((o.target && isNum(o.target.y) && it.y >= o.target.y) ? (o.okColor || o.color) : o.color) || 'var(--accent)';
      var op = (o.target && isNum(o.target.y) && it.y < o.target.y && !it.color) ? ' opacity=".55"' : '';
      s += '<rect x="' + (cx - w / 2).toFixed(1) + '" y="' + (P.t + ih - h).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(0, h).toFixed(1) + '" rx="3" style="fill:' + col + '"' + op + '/>';
      var lab = it.label != null ? it.label : (validDate(it.x) ? fmtDate(it.x, 'short') : String(it.x));
      if (i % every === 0 || i === n - 1 && n < 8) s += '<text x="' + cx.toFixed(1) + '" y="' + (H - 6) + '" fill="' + C.txt + '" font-size="11" text-anchor="middle">' + esc(lab) + '</text>';
      cols.push({ px: cx, title: it.title || (validDate(it.x) ? fmtDate(it.x) : lab), items: [{ name: o.name || '', color: col, y: it.y, py: P.t + ih - h, fmt: o.valFmt }] });
    });
    if (o.target && isNum(o.target.y)) {
      var ty = Y(o.target.y).toFixed(1);
      s += '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + ty + '" y2="' + ty + '" style="stroke:' + (o.target.color || '#f59e0b') + '" stroke-width="1.5" stroke-dasharray="5 4"/>' + (o.target.label ? '<text x="' + (W - P.r - 2) + '" y="' + (Number(ty) - 5) + '" text-anchor="end" font-size="11" style="fill:' + (o.target.color || '#f59e0b') + '">' + esc(o.target.label) + '</text>' : '');
    }
    s += '<line class="guide" y1="' + P.t + '" y2="' + (P.t + ih) + '" stroke="' + C.txt + '" stroke-dasharray="3 3" style="opacity:0"/><g class="hov"></g></svg>';
    return { svg: s, cols: cols };
  }

  function attach(el, r, W, o) {
    var svg = el.querySelector('svg'), tip = el.querySelector('.tip'), hov = svg.querySelector('.hov'), guide = svg.querySelector('.guide');
    function show(ev) {
      var rect = svg.getBoundingClientRect(), px = (ev.clientX - rect.left) * (W / rect.width), best = null, bd = 1e9;
      r.cols.forEach(function (c) { var d = Math.abs(c.px - px); if (d < bd) { bd = d; best = c; } });
      if (!best) return;
      guide.setAttribute('x1', best.px); guide.setAttribute('x2', best.px); guide.style.opacity = 1;
      hov.innerHTML = best.items.map(function (i) { return '<circle cx="' + best.px + '" cy="' + i.py + '" r="5" style="fill:' + i.color + '" stroke="#0b0d10" stroke-width="2"/>'; }).join('');
      tip.innerHTML = '<b>' + esc(best.title) + '</b>' + best.items.map(function (i) { var f = i.fmt || o.valFmt || function (v) { return fmtN(v, 1); }; return '<div>' + (i.name ? '<i style="background:' + i.color + '"></i>' + esc(i.name) + ' : ' : '') + esc(f(i.y)) + '</div>'; }).join('');
      tip.hidden = false;
      var tw = tip.offsetWidth, th = tip.offsetHeight, minPy = Math.min.apply(null, best.items.map(function (i) { return i.py; }));
      tip.style.left = clamp(best.px - tw / 2, 0, Math.max(0, W - tw)) + 'px';
      tip.style.top = Math.max(0, minPy - th - 12) + 'px';
    }
    function hide() { guide.style.opacity = 0; hov.innerHTML = ''; tip.hidden = true; }
    svg.addEventListener('pointermove', show);
    svg.addEventListener('pointerdown', show);
    svg.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hide(); });
  }

  function draw(el) {
    var o = reg[el.dataset.cid]; if (!o) return;
    var W = Math.floor(el.clientWidth); if (W < 60) return;
    var r = o.kind === 'bar' ? svgBar(o, W) : svgLine(o, W);
    el._w = W;
    if (!r) { el.innerHTML = '<div class="chart-empty">' + esc(o.empty || 'Pas encore de données à afficher.') + '</div>'; return; }
    el.innerHTML = r.svg + '<div class="tip" hidden></div>';
    attach(el, r, W, o);
  }
  function bind(root) {
    $$('.chart[data-cid]', root).forEach(function (el) {
      draw(el);
      if (window.ResizeObserver) {
        if (!ro) ro = new ResizeObserver(function (es) { es.forEach(function (e) { if (Math.abs(e.target.clientWidth - (e.target._w || 0)) > 2) draw(e.target); }); });
        ro.observe(el);
      }
    });
  }
  function staticSvg(o, W) {
    var q = Object.assign({}, o, { light: true }), r = o.kind === 'bar' ? svgBar(q, W) : svgLine(q, W);
    return r ? r.svg.replace(/<line class="guide"[^>]*\/><g class="hov"><\/g>/, '') : '<p style="color:#6b7280">Pas de données sur cette période.</p>';
  }
  function ring(pct, o) {
    o = o || {}; var s = o.size || 88, r = s / 2 - 8, c = 2 * Math.PI * r, p = clamp(pct || 0, 0, 100);
    return '<svg class="ring" width="' + s + '" height="' + s + '" viewBox="0 0 ' + s + ' ' + s + '"><circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="8"/><circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" fill="none" style="stroke:' + (o.color || 'var(--accent)') + '" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + (c * p / 100) + ' ' + c + '" transform="rotate(-90 ' + s / 2 + ' ' + s / 2 + ')"/><text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" class="ring-t">' + (o.text != null ? o.text : Math.round(p) + ' %') + '</text></svg>';
  }
  function legend(list) { return '<div class="legend">' + list.map(function (l) { return '<span><i style="background:' + l[1] + '"></i>' + esc(l[0]) + '</span>'; }).join('') + '</div>'; }
  return { reset: reset, line: line, bar: bar, bind: bind, staticSvg: staticSvg, ring: ring, legend: legend };
})();
