/* Service worker : précharge l'essentiel à l'installation (fonctionne hors ligne dès la première visite),
   puis réseau d'abord avec repli sur le cache. Changer VERSION à chaque publication. */
var VERSION = 'fitpro-v2-20261203';
var CORE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'css/style.css?v=20261203',
  'js/core.js?v=20261203',
  'js/rules.js?v=20261203',
  'js/charts.js?v=20261203',
  'js/stats.js?v=20261203',
  'js/v-poids.js?v=20261203',
  'js/v-mesures.js?v=20261203',
  'js/v-training.js?v=20261203',
  'js/v-nutrition.js?v=20261203',
  'js/diete.js?v=20261203',
  'js/extras.js?v=20261203',
  'js/plus.js?v=20261203',
  'js/v-calc.js?v=20261203',
  'js/v-activite.js?v=20261203',
  'js/v-objectifs.js?v=20261203',
  'js/exo-img.js?v=20261203',
  'js/v-corps.js?v=20261203',
  'js/import.js?v=20261203',
  'js/sante.js?v=20261203',
  'js/exo-more.js?v=20261203',
  'js/figures.js?v=20261203',
  'js/catalogue.js?v=20261203',
  'js/generator.js?v=20261203',
  'js/v-onboarding.js?v=20261203',
  'js/v-calendrier.js?v=20261203',
  'js/v-bilans.js?v=20261203',
  'js/v-reglages.js?v=20261203',
  'js/v-dashboard.js?v=20261203',
  'js/boot.js?v=20261203',
  'img/silhouettes/femme-dessine.webp',
  'img/silhouettes/femme-enveloppee.webp',
  'img/silhouettes/femme-equilibre.webp',
  'img/silhouettes/femme-maigre.webp',
  'img/silhouettes/femme-massif.webp',
  'img/silhouettes/femme-moyenne.webp',
  'img/silhouettes/femme-muscle.webp',
  'img/silhouettes/femme-musclee.webp',
  'img/silhouettes/femme-sec.webp',
  'img/silhouettes/homme-dessine.webp',
  'img/silhouettes/homme-enveloppee.webp',
  'img/silhouettes/homme-equilibre.webp',
  'img/silhouettes/homme-maigre.webp',
  'img/silhouettes/homme-massif.webp',
  'img/silhouettes/homme-moyenne.webp',
  'img/silhouettes/homme-muscle.webp',
  'img/silhouettes/homme-musclee.webp',
  'img/silhouettes/homme-sec.webp'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () { }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== VERSION; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok) { var cp = res.clone(); caches.open(VERSION).then(function (c) { c.put(r, cp); }); }
    return res;
  }).catch(function () {
    return caches.match(r, { ignoreSearch: false }).then(function (m) { return m || caches.match(r, { ignoreSearch: true }); }).then(function (m) { return m || caches.match('index.html'); });
  }));
});
