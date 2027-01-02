/* TL SHELF MENU: the library's one menu, a panel over the shelf in one column (Patrick, 2026-12-27): achievements (offline/achievements-shelf.js), rivals (offline/rivals-shelf.js), offline mode and syncing
   saves (offline/sync-panel.js). Profiles have a button of their own beside it (offline/profiles-shelf.js), so they are not in it.
   tools/build.js pastes this into the library's page only, before offline/register.js.
   register.js tells it what is saved for offline (TLShelfMenu.offline). */
(function () {
  'use strict';
  var nav = navigator, $ = function (s) { return back && back.querySelector(s); };
  var font = '-apple-system,system-ui,sans-serif';
  var css = document.createElement('style');
  css.textContent = '.tlm-bar{display:flex;justify-content:flex-end;align-items:center;max-width:1152px;margin:0 auto}'
    + '.tlm-btn{position:relative;z-index:6;display:flex;align-items:center;gap:10px;border:1.5px solid #6b4029;background:#2a130b;color:#f3e4cb;box-shadow:0 3px 7px rgba(0,0,0,.28);font:700 18px ' + font + ';text-decoration:none;cursor:pointer;touch-action:manipulation}'
    // a panel over the shelf: the menu, and the profiles
    + '.tlm-back{position:fixed;inset:0;z-index:40;display:flex;justify-content:center;align-items:flex-start;padding:max(22px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:rgba(8,5,3,.6)}'
    + '@media (min-width:600px){.tlm-back{justify-content:flex-end}}'
    + '.tlm{width:min(440px,100%);max-height:100%;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:14px;border:1px solid #4a3524;border-radius:20px;background:#271a12;color:#f1e6d2;box-shadow:0 24px 60px rgba(0,0,0,.6);font:17px/1.35 ' + font + ';text-align:left}'
    + '.tlm{outline:0}.tlm-top{padding:0 0 6px 8px}.tlm-top h2{margin:0;font-size:24px}'
    // the menu's panel: one section under the other
    + '.tlm-menu{display:grid;gap:14px;align-content:start;grid-template-columns:minmax(0,1fr);width:min(480px,100%);box-sizing:border-box;padding:18px}.tlm-menu .tlm-top{order:-2;padding:0 0 0 4px}.tlm-menu .tlm-top h2{font-size:28px}'
    + '.tlm-card{min-width:0;box-sizing:border-box;padding:18px;border:1px solid #4a3524;border-radius:18px;background:#35241a}.tlm-card h3{margin:0;font-size:22px;line-height:1.25}.tlm-menu .tlm-card p{margin:4px 0 0;overflow-wrap:anywhere}.tlm-card .dim{color:#b9a78b}.tlm-card .ok{color:#8ed47c}.tlm-card .warn{color:#ffb15e}'
    + '.tlm-line{display:flex;align-items:center;gap:16px}.tlm-line>span{flex:1;min-width:0}.tlm-line small{display:block;margin-top:2px;font-size:17px;color:#b9a78b;overflow-wrap:anywhere}label.tlm-line{cursor:pointer}'
    + '.tlm-sw{appearance:none;-webkit-appearance:none;flex:none;position:relative;width:68px;height:40px;margin:0;border-radius:20px;background:#5a4634;cursor:pointer;transition:background .15s}.tlm-sw::after{content:"";position:absolute;top:4px;left:4px;width:32px;height:32px;border-radius:50%;background:#f1e6d2;transition:transform .15s}.tlm-sw:checked{background:#f5a524}.tlm-sw:checked::after{transform:translateX(28px)}.tlm-sw:disabled{opacity:.45;cursor:default}'
    + '.tlm-prog{height:8px;margin-top:14px;border-radius:4px;background:#160e09;overflow:hidden}.tlm-prog i{display:block;height:100%;background:#f5a524}'
    + '.tlm-do{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}.tlm-b{flex:1 1 100%;border:0;background:#503826;color:#f1e6d2;font:700 18px/1.2 ' + font + ';cursor:pointer;touch-action:manipulation}.tlm-b.go{background:#f5a524;color:#1b130e}.tlm-b.small{flex:none}.tlm-b.quiet{flex-basis:100%;background:none;color:#f5a524}'
    + '@media (prefers-reduced-motion:reduce){.tlm-sw,.tlm-sw::after{transition:none}}'
    + '.tlm-btn:focus-visible,.tlm a:focus-visible,.tlm-menu :focus-visible{outline:3px solid #f5a524;outline-offset:2px}';
  css.textContent += TL.button.size + TL.button.css('.tlm-btn,.tlp-btn,.tlg-done,.tls-off,.tlm-b.small') + TL.button.css('.tlm-b:not(.small),.tlp-b,.tlr-done', 'std', { wide: true }) + TL.button.css('.tls-pick', 'std', { opt: true }) + TL.button.css('.tlp-act', 'std', { sign: true });          // (every button of the library's panels in the engine's sizes: button.js)
  css.textContent += TL.menuButton.size + TL.menuButton.css('.tlm-open') + '.tlm-open{position:relative;z-index:6;margin-right:auto;--menu-fill:#2a130b;--menu-ink:#f3e4cb;--menu-line:#8a5a3c}.tlm-open:focus-visible{outline:3px solid #f5a524;outline-offset:2px}';          // (the same button as in every game: menubutton.js)
  document.head.appendChild(css);
  var bar = document.createElement('div'); bar.className = 'tlm-bar';

  bar.innerHTML = '<button type="button" class="tlm-open" aria-haspopup="dialog" aria-label="Menu">' + TL.menuButton.inside + '</button>';
  document.body.insertBefore(bar, document.body.firstChild);
  var btn = bar.firstChild, back = null;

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
    c.querySelector('.tlm-state').textContent = offlineText();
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
  function open() {
    if (back) return;
    back = document.createElement('div'); back.className = 'tlm-back at-left';
    back.innerHTML = '<div class="tlm tlm-menu" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="tlm-h"><div class="tlm-top"><h2 id="tlm-h">Menu</h2></div>'
      + '<section class="tlm-card" id="goals" aria-label="Achievements"></section>'
      + '<section class="tlm-card" id="rivals" aria-label="Rivals"></section>'
      + '<section class="tlm-card" id="offline"><label class="tlm-line"><span><h3>Offline mode</h3><small>Play without the internet.</small><small class="tlm-state" role="status"></small></span><input type="checkbox" role="switch" class="tlm-sw" aria-label="Offline mode"></label><div class="tlm-prog" hidden><i></i></div><p class="dim" hidden></p></section>'
      + '<section class="tlm-card" id="sync" aria-label="Sync saves"></section></div>';
    document.body.appendChild(back); document.documentElement.style.overflow = 'hidden';
    drawOffline(); look(); poll = setInterval(function () { if (!st || !whole(st)) look(); }, 3000);
    if (window.TLShelfGoals) window.TLShelfGoals.mount($('#goals')); else $('#goals').remove();
    if (window.TLShelfRivals) window.TLShelfRivals.mount($('#rivals')); else $('#rivals').remove();
    if (window.TLSyncPanel) window.TLSyncPanel.mount($('#sync')); else $('#sync').remove();
    $('#offline input').addEventListener('change', function (e) { if (st && !busy) choose(e.target.checked); });
    // a tap on the shelf beside it closes it; there is no X (Patrick, 2026-12-27) (not while a sync link waits for an answer: it would be lost)
    back.addEventListener('click', function (e) { if (e.target === back && !$('.tlm-card.asks')) close(); });
    back.firstChild.focus({ preventScroll: true });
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
  window.TLShelfMenu = { turn: function () { return turn; }, offline: function (s, n) { if (!busy && (n === undefined || n === turn)) { st = s; drawOffline(); } }, open: open, close: close };
  // the old Play offline and Sync saves page (/offline/) sends its visitors here
  if (/^#(menu|sync)$/.test(location.hash)) { history.replaceState(null, '', location.pathname + location.search); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', open); else open(); }          // (the cards' own scripts come after this one)
})();
