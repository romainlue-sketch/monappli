'use strict';
/* ============ Démarrage ============ */
(function () {
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false }); });
  document.addEventListener('touchmove', function (e) { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  loadDB();
  if (App.loadError) setTimeout(function () { toast('Les données enregistrées étaient illisibles : une copie de secours a été conservée dans le navigateur.', 'err'); }, 600);
  if (App.storageBlocked) setTimeout(function () { toast('Le stockage local est bloqué : les données ne seront pas conservées.', 'err'); }, 600);
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { }
  if (!location.hash) location.hash = '#/dashboard';
  App.renderDay = today();
  render();
  if (!db.profile.onboarded) Onb.start();
  setInterval(tick, 500);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible') return;
    var ae = document.activeElement;
    if (App.renderDay !== today() && !$('#modal-root').innerHTML && !(ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName))) { App.renderDay = today(); render(); }
  });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
  }
})();
