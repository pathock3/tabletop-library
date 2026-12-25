/* TL SHELF MENU: the one menu of both libraries (Patrick, 2026-12-25): switching between version 1 and version 2 of the
   library, playing offline, syncing saves, and version 2's extras (the connection check, the workbench, the sample game).
   tools/build.js pastes this into the two library pages only, before offline/register.js, with __FIRST__ replaced by true
   on the original library (version 1) and false on /v2/. The original page's own file is not changed: this adds the
   button, and takes away the footer link that the switch replaces.
   register.js tells it what is saved for offline (TLShelfMenu.offline). */
(function () {
  'use strict';
  var first = __FIRST__, up = first ? './' : '../', v2 = first ? 'v2/' : './', nav = navigator;
  var css = document.createElement('style');
  css.textContent = '.tlm-bar{display:flex;justify-content:flex-end;max-width:1120px;margin:0 auto}@media (min-width:1000px){.tlm-bar{margin-bottom:-56px}}'
    + '.tlm-btn{position:relative;z-index:6;display:flex;align-items:center;gap:10px;min-height:56px;padding:0 20px;border:1px solid #4a3524;border-radius:16px;background:#271a12;color:#f1e6d2;font:700 18px -apple-system,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}'
    + '.tlm-btn b{font-size:24px;line-height:1}'
    + '.tlm-back{position:fixed;inset:0;z-index:40;display:flex;justify-content:center;align-items:flex-start;padding:max(22px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:rgba(8,5,3,.6)}'
    + '@media (min-width:600px){.tlm-back{justify-content:flex-end}}'
    + '.tlm{width:min(440px,100%);max-height:100%;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:14px;border:1px solid #4a3524;border-radius:20px;background:#271a12;color:#f1e6d2;box-shadow:0 24px 60px rgba(0,0,0,.6);font:17px/1.35 -apple-system,system-ui,sans-serif;text-align:left}'
    + '.tlm-top{display:flex;align-items:center;justify-content:space-between;padding:0 0 6px 8px}.tlm-top h2{margin:0;font-size:24px}'
    + '.tlm-x{width:48px;height:48px;border:0;border-radius:14px;background:#3a281b;color:#f1e6d2;font:700 20px -apple-system,system-ui,sans-serif;cursor:pointer}'
    + '.tlm-sw{display:flex;gap:6px;padding:6px;margin:4px 0 12px;border-radius:16px;background:#160e09}'
    + '.tlm-sw>*{flex:1;display:flex;flex-direction:column;justify-content:center;min-height:64px;padding:6px 8px;border-radius:12px;text-align:center;text-decoration:none;color:#f1e6d2;font-weight:700}'
    + '.tlm-sw small{display:block;font-size:14px;font-weight:500;color:#a8957a}.tlm-sw [aria-current]{background:#f5a524;color:#1b130e}.tlm-sw [aria-current] small{color:#4a2f0a}'
    + '.tlm-row{display:flex;align-items:center;gap:14px;min-height:64px;padding:8px 10px;border-top:1px solid #3a281b;color:#f1e6d2;text-decoration:none;font-weight:700}'
    + '.tlm-row i{flex:none;width:34px;text-align:center;font-size:26px;font-style:normal}.tlm-row small{display:block;font-size:15px;font-weight:500;color:#a8957a}'
    + '.tlm-row.off{opacity:.45;pointer-events:none}.tlm-btn:focus-visible,.tlm a:focus-visible,.tlm-x:focus-visible{outline:3px solid #f5a524;outline-offset:2px}';
  document.head.appendChild(css);

  var bar = document.createElement('div'); bar.className = 'tlm-bar';
  bar.innerHTML = '<button type="button" class="tlm-btn" aria-haspopup="dialog"><b aria-hidden="true">\u2630</b>Menu</button>';
  document.body.insertBefore(bar, document.body.firstChild);
  var btn = bar.firstChild, back = null, st = null;

  // the original page draws its footer itself, and again when the window changes size
  function tidy() { var a = first && document.querySelector('footer a[href="v2/index.html"]'); if (a) { if (a.nextSibling && a.nextSibling.nodeName === 'BR') a.nextSibling.remove(); a.remove(); } }
  var app = document.getElementById('app');
  if (app && window.MutationObserver) new MutationObserver(tidy).observe(app, { childList: true });
  tidy();

  function offlineText() {
    if (!('serviceWorker' in nav)) return 'Save games on this device for a flight';
    if (!st) return 'Saving games on this device\u2026';
    var chosen = st.games.filter(function (g) { return g.chosen; }), saved = chosen.filter(function (g) { return g.saved; });
    return !chosen.length ? 'No games saved on this device yet'
      : saved.length < chosen.length ? saved.length + ' of ' + chosen.length + ' chosen games saved so far'
      : (chosen.length === st.games.length ? 'Every' : chosen.length) + (first ? ' version 2' : '') + (chosen.length === 1 || chosen.length === st.games.length ? ' game' : ' games') + (chosen.length === 1 || chosen.length === st.games.length ? ' is' : ' are') + ' saved on this device';
  }
  function syncText() {
    var s = window.TLSync && window.TLSync.status();
    return !s || !s.linked ? 'Keep your games the same on every device' : s.waiting ? s.waiting + ' change' + (s.waiting === 1 ? '' : 's') + ' waiting to sync' : 'On for this device';
  }
  function draw() {
    var from = '?from=' + (first ? 'v1' : 'v2'), off = nav.onLine === false;
    var half = function (here, href, name, what) { return here ? '<span aria-current="page">' + name + '<small>' + what + '</small></span>' : '<a href="' + href + '">' + name + '<small>' + what + '</small></a>'; };
    var row = function (href, icon, name, what, greyed) { return '<a class="tlm-row' + (greyed ? ' off" aria-disabled="true" tabindex="-1' : '') + '" href="' + href + '"><i aria-hidden="true">' + icon + '</i><span>' + name + '<small>' + what + '</small></span></a>'; };
    var missing = function (key) { var g = st && st.games.filter(function (x) { return x.key === key; })[0]; return off && !(g && g.saved); };
    back.firstChild.innerHTML = '<div class="tlm-top"><h2 id="tlm-h">Menu</h2><button type="button" class="tlm-x" aria-label="Close">\u2715</button></div>'
      + '<div class="tlm-sw" role="group" aria-label="Which library">' + half(first, up + 'index.html', 'Version 1', 'Original games') + half(!first, v2 + 'index.html', 'Version 2', 'New engine') + '</div>'
      + row(up + 'offline/index.html' + from, '\u2708\ufe0f', 'Play offline', offlineText())
      + row(up + 'offline/index.html' + from + '#sync', '\ud83d\udd04', 'Sync saves', syncText())
      + (first ? '' : row('check/index.html', '\ud83d\udce1', 'Check the connection', off ? 'Needs the internet' : 'See if online play works here', off)
        + row('template/index.html', '\ud83c\udccf', 'Crazy Eights', missing('v2/template/') ? 'Not saved for offline' : 'A sample game built from the engine', missing('v2/template/'))
        + row('demo/index.html', '\ud83e\uddf0', 'Engine workbench', missing('v2/demo/') ? 'Not saved for offline' : 'Try every part of the engine', missing('v2/demo/')));
  }
  function open() {
    if (back) return;
    back = document.createElement('div'); back.className = 'tlm-back';
    back.innerHTML = '<div class="tlm" role="dialog" aria-modal="true" aria-labelledby="tlm-h"></div>';
    draw();
    back.addEventListener('click', function (e) { if (e.target === back || (e.target.closest && e.target.closest('.tlm-x'))) close(); });
    document.body.appendChild(back); back.querySelector('.tlm-x').focus({ preventScroll: true });
  }
  function close() { if (!back) return; back.remove(); back = null; btn.focus({ preventScroll: true }); }
  btn.addEventListener('click', open);
  document.addEventListener('keydown', function (e) {
    if (!back) return;
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;                                     // Tab stays inside the menu while it is open
    var all = back.querySelectorAll('button, a:not(.off)'), last = all[all.length - 1], now = document.activeElement;
    if (e.shiftKey && now === all[0]) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && now === last) { e.preventDefault(); all[0].focus(); }
  });
  var again = function () { if (back) { var i = [].indexOf.call(back.querySelectorAll('button, a'), document.activeElement); draw(); if (i >= 0) back.querySelectorAll('button, a')[i].focus({ preventScroll: true }); } };
  addEventListener('online', again); addEventListener('offline', again);
  addEventListener('pageshow', function (e) { if (e.persisted) close(); });          // back on the shelf: the menu is closed again
  window.TLShelfMenu = { offline: function (s) { if (JSON.stringify(s) !== JSON.stringify(st)) { st = s; again(); } }, open: open, close: close };
})();
