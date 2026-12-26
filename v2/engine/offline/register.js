/* TL OFFLINE: registers the library's offline copy (offline/sw.js, published as /sw.js). tools/build.js pastes this
   into every published page, old and new, with __ROOT__ replaced by the way from that page up to the site's top
   folder ('./', '../../' …) and __LIBRARY__ by true on the two library pages. It does nothing in a file opened
   straight from disk, and never stops a page from working.
   On a library page it also asks what is saved for offline, for the shelf's menu (offline/menu.js), and while the
   device is offline it greys out each game that is not saved (the original games never are: they need the internet)
   and says so above the shelf. */
(function () {
  try {
    var nav = navigator, root = '__ROOT__', library = __LIBRARY__;
    if (!('serviceWorker' in nav) || !/^(https:|http:\/\/(localhost|127\.0\.0\.1)[:/])/.test(location.href)) return;
    nav.serviceWorker.register(root + 'sw.js', { scope: root, updateViaCache: 'none' }).then(function (reg) {
      var check = function () { reg.update().catch(function () {}); };
      addEventListener('online', check);
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(); });
      if (library) shelf(reg);
    }).catch(function () {});
    if (nav.storage && nav.storage.persist) nav.storage.persist().catch(function () {});
  } catch (e) { /* offline copy unavailable here: the page works as before */ }

  function shelf(reg) {
    var top = new URL(root, location.href), st = null, first = root === './';          // first: the original library
    var css = document.createElement('style');
    css.textContent = '.tl-offline{margin:12px auto 0;max-width:34em;text-align:center;font:600 15px/1.4 -apple-system,system-ui,sans-serif;color:#b9a98a}'
      + '.tl-unsaved{filter:grayscale(1);opacity:.4}.tl-unsaved-tag{position:absolute;z-index:5;left:50%;bottom:12px;transform:translateX(-50%);white-space:nowrap;padding:4px 10px;border-radius:10px;background:#1b130e;color:#f4ecd6;font:700 13px -apple-system,system-ui,sans-serif;pointer-events:none}';
    document.head.appendChild(css);
    var line = document.createElement('p'); line.className = 'tl-offline';
    line.hidden = true; line.setAttribute('role', 'status');
    document.body.insertBefore(line, document.getElementById('app'));
    var keyOf = function (href) {
      var u = new URL(href, location.href); if (u.origin !== top.origin || u.pathname.indexOf(top.pathname) !== 0) return null;
      var p = decodeURI(u.pathname.slice(top.pathname.length)); return p.replace(/index\.html$/, '');
    };
    function paint() {
      var off = nav.onLine === false, games = st ? st.games : [], byKey = {};
      games.forEach(function (g) { byKey[g.key] = g; });
      line.hidden = !off;
      line.textContent = first ? 'You\u2019re offline. These games need the internet. The new engine plays without it.' : 'You\u2019re offline. ' + (st && !games.some(function (g) { return g.saved; }) ? 'No games are saved on this device.' : 'The games saved on this device still open.');
      var boxes = document.querySelectorAll('a.box');
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i], key = keyOf(b.getAttribute('href')) || '', g = byKey[key], old = key.indexOf('games/') === 0, dim = !!(off && (old || (st && g && !g.saved))), tag = b.querySelector('.tl-unsaved-tag');
        b.classList.toggle('tl-unsaved', dim);
        if (dim && !tag) { tag = document.createElement('span'); tag.className = 'tl-unsaved-tag'; tag.textContent = old ? 'Needs the internet' : 'Not saved for offline'; b.appendChild(tag); }
        if (!dim && tag) tag.remove();
      }
    }
    function ask() {
      nav.serviceWorker.ready.then(function (r) {
        var ch = new MessageChannel(), turn = window.TLShelfMenu && window.TLShelfMenu.turn ? window.TLShelfMenu.turn() : 0;
        ch.port1.onmessage = function (e) { if (e.data && e.data.t === 'tl-offline-status') { st = e.data; if (window.TLShelfMenu && window.TLShelfMenu.offline) window.TLShelfMenu.offline(st, turn); paint(); } };
        r.active.postMessage({ t: 'tl-offline-status' }, [ch.port2]);
      }).catch(function () {});
    }
    var app = document.getElementById('app');
    if (app && window.MutationObserver) new MutationObserver(function () { if (!app.querySelector('a.box.tl-unsaved') && nav.onLine === false) paint(); }).observe(app, { childList: true });
    addEventListener('online', function () { paint(); ask(); }); addEventListener('offline', paint);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') ask(); });
    nav.serviceWorker.addEventListener('controllerchange', ask);
    var tries = 0, poll = setInterval(function () { ask(); if (++tries > 40 || (st && st.coreSaved && st.games.every(function (g) { return g.saved === (st.on !== false); }))) clearInterval(poll); }, 3000);
    paint(); ask();
  }
})();
