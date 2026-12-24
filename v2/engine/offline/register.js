/* TL OFFLINE: registers the library's offline copy (offline/sw.js, published as /sw.js). tools/build.js pastes this
   into every published page, old and new, with __ROOT__ replaced by the way from that page up to the site's top
   folder ('./', '../../' …). It does nothing in a file opened straight from disk, and never stops a page from working. */
(function () {
  try {
    var nav = navigator, root = '__ROOT__';
    if (!('serviceWorker' in nav) || !/^(https:|http:\/\/(localhost|127\.0\.0\.1)[:/])/.test(location.href)) return;
    nav.serviceWorker.register(root + 'sw.js', { scope: root, updateViaCache: 'none' }).then(function (reg) {
      var check = function () { reg.update().catch(function () {}); };
      addEventListener('online', check);
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(); });
    }).catch(function () {});
    if (nav.storage && nav.storage.persist) nav.storage.persist().catch(function () {});
  } catch (e) { /* offline copy unavailable here: the page works as before */ }
})();
