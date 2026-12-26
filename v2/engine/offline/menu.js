/* TL SHELF MENU: the library's one menu, a full screen with everything in it (Patrick, 2026-12-26): who is playing (added by
   offline/profiles-shelf.js), offline mode, syncing saves (offline/sync-panel.js) and the way to the old engine's library.
   tools/build.js pastes this into the two library pages only, before offline/register.js, with __FIRST__ replaced by true
   on the old library (version 1) and false on /v2/. The old library has no menu, only a button back to the new one; its own
   file is not changed: this adds the button and takes away the footer link it replaces.
   register.js tells it what is saved for offline (TLShelfMenu.offline). */
(function () {
  'use strict';
  var first = __FIRST__, nav = navigator, $ = function (s) { return back && back.querySelector(s); };
  var font = '-apple-system,system-ui,sans-serif';
  var css = document.createElement('style');
  css.textContent = '.tlm-bar{display:flex;justify-content:flex-end;max-width:1120px;margin:0 auto}'
    + '.tlm-btn{position:relative;z-index:6;display:flex;align-items:center;gap:10px;min-height:56px;padding:0 20px;border:1px solid #4a3524;border-radius:16px;background:#271a12;color:#f1e6d2;font:700 18px ' + font + ';text-decoration:none;cursor:pointer;touch-action:manipulation}'
    + '.tlm-btn b{font-size:24px;line-height:1}'
    // a pop-up (the profiles) and what it shares with the menu
    + '.tlm-back{position:fixed;inset:0;z-index:40;display:flex;justify-content:center;align-items:flex-start;padding:max(22px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:rgba(8,5,3,.6)}'
    + '@media (min-width:600px){.tlm-back{justify-content:flex-end}}'
    + '.tlm{width:min(440px,100%);max-height:100%;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:14px;border:1px solid #4a3524;border-radius:20px;background:#271a12;color:#f1e6d2;box-shadow:0 24px 60px rgba(0,0,0,.6);font:17px/1.35 ' + font + ';text-align:left}'
    + '.tlm-top{display:flex;align-items:center;justify-content:space-between;padding:0 0 6px 8px}.tlm-top h2{margin:0;font-size:24px}'
    + '.tlm-x{width:48px;height:48px;border:0;border-radius:14px;background:#3a281b;color:#f1e6d2;font:700 20px ' + font + ';cursor:pointer}'
    // the menu: the whole screen, its cards in one column or two
    + '.tlm-full{position:fixed;inset:0;z-index:40;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:max(22px,env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) max(24px,env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left));background:radial-gradient(ellipse at 50% -10%,#3a2616,#1b130e 65%) #1b130e;color:#f1e6d2;font:18px/1.4 ' + font + ';text-align:left}'
    + '.tlm-in{max-width:1000px;margin:0 auto}.tlm-full .tlm-top{padding:0;margin:0 0 20px}.tlm-full .tlm-top h2{font-size:38px}.tlm-full .tlm-x{width:56px;height:56px;font-size:24px}'
    + '.tlm-cards{display:grid;gap:16px}@media (min-width:760px){.tlm-cards{grid-template-columns:1fr 1fr;align-items:start}}.tlm-col{display:grid;gap:16px;min-width:0}'
    + '.tlm-card{min-width:0;box-sizing:border-box;padding:20px;border:1px solid #4a3524;border-radius:20px;background:#271a12}.tlm-card h3{margin:0;font-size:23px;line-height:1.25}.tlm-card p{margin:6px 0 0;overflow-wrap:anywhere}.tlm-card .dim{color:#b9a78b}.tlm-card .ok{color:#8ed47c}.tlm-card .warn{color:#ffb15e}'
    + '.tlm-line{display:flex;align-items:center;gap:16px}.tlm-line>span{flex:1;min-width:0}.tlm-line small{display:block;margin-top:2px;font-size:17px;color:#b9a78b;overflow-wrap:anywhere}label.tlm-line{cursor:pointer}'
    + '.tlm-sw{appearance:none;-webkit-appearance:none;flex:none;position:relative;width:68px;height:40px;margin:0;border-radius:20px;background:#5a4634;cursor:pointer;transition:background .15s}.tlm-sw::after{content:"";position:absolute;top:4px;left:4px;width:32px;height:32px;border-radius:50%;background:#f1e6d2;transition:transform .15s}.tlm-sw:checked{background:#f5a524}.tlm-sw:checked::after{transform:translateX(28px)}.tlm-sw:disabled{opacity:.45;cursor:default}'
    + '.tlm-prog{height:8px;margin-top:14px;border-radius:4px;background:#160e09;overflow:hidden}.tlm-prog i{display:block;height:100%;background:#f5a524}'
    + '.tlm-do{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}.tlm-b{flex:1 1 230px;min-height:54px;padding:8px 16px;border:0;border-radius:14px;background:#3a281b;color:#f1e6d2;font:700 18px/1.2 ' + font + ';cursor:pointer;touch-action:manipulation}.tlm-b.go{background:#f5a524;color:#1b130e}.tlm-b.small{flex:none}.tlm-b.quiet{flex-basis:100%;background:none;color:#f5a524}'
    + '.tlm-old{display:flex;align-items:center;justify-content:center;width:max-content;max-width:100%;min-height:52px;margin:18px auto 0;padding:0 18px;color:#b9a78b;font-weight:600;text-decoration:underline;text-underline-offset:4px}'
    + '@media (prefers-reduced-motion:reduce){.tlm-sw,.tlm-sw::after{transition:none}}'
    + '.tlm-btn:focus-visible,.tlm a:focus-visible,.tlm-x:focus-visible,.tlm-full :focus-visible{outline:3px solid #f5a524;outline-offset:2px}';
  document.head.appendChild(css);
  var bar = document.createElement('div'); bar.className = 'tlm-bar';

  if (first) {
    bar.innerHTML = '<a class="tlm-btn" href="v2/index.html">Switch to the new engine</a>';
    document.body.insertBefore(bar, document.body.firstChild);
    // the old page draws its footer itself, and again when the window changes size
    var tidy = function () { var a = document.querySelector('footer a[href="v2/index.html"]'); if (a) { if (a.nextSibling && a.nextSibling.nodeName === 'BR') a.nextSibling.remove(); a.remove(); } };
    var app = document.getElementById('app');
    if (app && window.MutationObserver) new MutationObserver(tidy).observe(app, { childList: true });
    tidy(); return;
  }

  try { sessionStorage.removeItem('tl-old'); } catch (e) { /* none */ }          // back from the old library: the main address opens this one again (tools/build.js, FRONT)
  bar.innerHTML = '<button type="button" class="tlm-btn" aria-haspopup="dialog"><b aria-hidden="true">\u2630</b>Menu</button>';
  document.body.insertBefore(bar, document.body.firstChild);
  var btn = bar.firstChild, back = null, more = [];          // more: cards added by other scripts ({ name, what(), button, run })

  // ---- offline mode ----
  var st = null, busy = false, want = true, prog = null, poll = 0, turn = 0;          // want: what the switch was just set to, while that is being done; turn: how often it was used, so an answer asked for before that is not believed
  var can = 'serviceWorker' in nav;
  function ask(msg, onProgress) {
    return nav.serviceWorker.ready.then(function (reg) { return new Promise(function (ok) {
      var ch = new MessageChannel();
      ch.port1.onmessage = function (e) { if (e.data && e.data.t === 'tl-offline-progress') { if (onProgress) onProgress(e.data); } else ok(e.data); };
      reg.active.postMessage(msg, [ch.port2]);
    }); });
  }
  var mb = function (b) { return b < 104858 ? '0.1 MB' : (b / 1048576).toFixed(1) + ' MB'; };
  var saved = function (s) { return s.games.filter(function (g) { return g.saved; }); };
  var whole = function (s) { return s.on === false || saved(s).length === s.games.length; };
  function offlineText() {
    if (!can) return 'Not available in this browser';
    if (busy) return want ? 'Saving\u2026' : 'Turning off\u2026';
    if (!st) return 'Checking\u2026';
    if (st.on === false) return 'Off';
    var have = saved(st), size = have.reduce(function (n, g) { return n + (g.bytes || 0); }, have.length ? st.shared || 0 : 0);
    return 'On \u00b7 ' + (whole(st) ? mb(size) : have.length + ' of ' + st.games.length + ' games saved');
  }
  function drawOffline() {
    var c = $('#offline'); if (!c) return;
    var on = busy ? want : !!st && st.on !== false, off = nav.onLine === false, sw = c.querySelector('input');
    c.querySelector('small').textContent = offlineText();
    sw.checked = on; sw.disabled = !can || !st || busy || off;          // (without the internet it stays as it is: turned off by accident on a flight, the games could not come back)
    var p = c.querySelector('.tlm-prog'); p.hidden = !(busy && want && prog && prog.total); if (!p.hidden) p.firstChild.style.width = Math.round(100 * prog.done / prog.total) + '%';
    var why = c.querySelector('p'); why.hidden = !(off && st); why.textContent = 'You\u2019re offline. This can be changed once you\u2019re back online.';
  }
  function choose(on) {
    want = on; turn++; busy = true; prog = null; drawOffline();
    var done = function (s) { busy = false; prog = null; if (s) st = s; drawOffline(); };
    return ask({ t: 'tl-offline-choose', choice: { all: on } }, function (p) { prog = p; drawOffline(); }).then(done, function () { done(); });
  }
  function look() { var n = turn; if (can && !busy) ask({ t: 'tl-offline-status' }).then(function (s) { if (!busy && n === turn) { st = s; drawOffline(); } }).catch(function () {}); }

  // ---- the menu ----
  function drawMore() {
    var c = $('.tlm-more'); if (!c) return;
    c.innerHTML = more.map(function (r, i) { return '<section class="tlm-card tlm-line"><span><h3>' + r.name + '</h3><small>' + r.what() + '</small></span><button type="button" class="tlm-b small" data-more="' + i + '" aria-label="' + r.button + ', ' + r.name + '">' + r.button + '</button></section>'; }).join('');
  }
  function open() {
    if (back) return;
    back = document.createElement('div'); back.className = 'tlm-full'; back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true'); back.setAttribute('aria-labelledby', 'tlm-h');
    back.innerHTML = '<div class="tlm-in"><div class="tlm-top"><h2 id="tlm-h">Menu</h2><button type="button" class="tlm-x" aria-label="Close">\u2715</button></div>'
      + '<div class="tlm-cards"><div class="tlm-col"><div class="tlm-more tlm-col"></div>'
      + '<section class="tlm-card" id="offline"><label class="tlm-line"><span><h3>Offline mode</h3><small role="status"></small></span><input type="checkbox" role="switch" class="tlm-sw" aria-label="Offline mode"></label><div class="tlm-prog" hidden><i></i></div><p class="dim" hidden></p></section></div>'
      + '<section class="tlm-card" id="sync" aria-label="Sync saves"></section></div>'
      + '<a class="tlm-old" href="../index.html?old">Switch to the old engine</a></div>';
    document.body.appendChild(back); document.documentElement.style.overflow = 'hidden';
    drawMore(); drawOffline(); look(); poll = setInterval(function () { if (!st || !whole(st)) look(); }, 3000);
    if (window.TLSyncPanel) window.TLSyncPanel.mount($('#sync')); else $('#sync').remove();
    $('#offline input').addEventListener('change', function (e) { if (st && !busy) choose(e.target.checked); });
    back.addEventListener('click', function (e) { var m = e.target.closest('[data-more]'); if (m) { close(); more[+m.dataset.more].run(); } else if (e.target.closest('.tlm-x')) close(); });
    $('.tlm-x').focus({ preventScroll: true });
  }
  function close() { if (!back) return; clearInterval(poll); if (window.TLSyncPanel) window.TLSyncPanel.unmount(); back.remove(); back = null; document.documentElement.style.overflow = ''; btn.focus({ preventScroll: true }); }
  btn.addEventListener('click', open);
  document.addEventListener('keydown', function (e) {
    if (!back) return;
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;                                     // Tab stays inside the menu while it is open
    var all = [].filter.call(back.querySelectorAll('button, a, input, textarea'), function (x) { return !x.disabled; }), last = all[all.length - 1], now = document.activeElement;
    if (e.shiftKey && now === all[0]) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && now === last) { e.preventDefault(); all[0].focus(); }
  });
  addEventListener('online', function () { drawOffline(); if (back) look(); }); addEventListener('offline', drawOffline);
  addEventListener('pageshow', function (e) { if (e.persisted) close(); });          // back on the shelf: the menu is closed again
  window.TLShelfMenu = { turn: function () { return turn; }, offline: function (s, n) { if (!busy && (n === undefined || n === turn)) { st = s; drawOffline(); } }, open: open, close: close, redraw: drawMore, add: function (r) { more.push(r); drawMore(); } };
  // the old Play offline and Sync saves page (/offline/) sends its visitors here
  if (/^#(menu|sync)$/.test(location.hash)) { history.replaceState(null, '', location.pathname + location.search); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', open); else open(); }          // (the cards' own scripts come after this one)
})();
