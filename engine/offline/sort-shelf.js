/* TL SHELF SORT: one button at the top left of the library and the panel it opens, with the order and the kinds of games together
   ("I like the idea of having sort and filter in there in one place": Patrick, December 31, 2026). What is chosen shows on the
   shelves at once. While a kind is on, a board over the shelves says so and takes it off with a tap (offline/shelves.js), so
   nobody wonders where the other games are. tools/build.js pastes this into the library's page only, after offline/profiles-shelf.js.
   The page: TLShelf.find = { L, shown, now() -> { tag, sort }, count() -> how many games are on the shelves, choose({ tag } or { sort }) } */
(function () {
  'use strict';
  var F = window.TLShelf && window.TLShelf.find, S = window.TL && window.TL.shelves, bar = document.querySelector('.tlm-bar'); if (!F || !S || !bar) return;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var css = document.createElement('style');
  css.textContent = '.tls-btn{margin-right:auto}.tls-btn svg{flex:none;width:21px;height:21px}.tls-btn .short{display:none}'
    + '@media (max-width:600px){.tls-btn .long{display:none}.tls-btn .short{display:inline}.tlm-bar{gap:8px}.tlm-bar .tlm-btn{padding:0 13px;gap:8px}.tlm-bar .tlp-btn{min-width:0;padding:0 13px 0 9px;gap:8px}}'
    + '@media (min-width:600px){.tlm-back.at-left{justify-content:flex-start}}'
    + '.tls{display:block;padding:18px}.tls h2{margin:0 0 10px 4px;font-size:24px}.tls h2+div{margin-bottom:22px}.tls-set{display:grid;gap:10px}.tls-set.two{grid-template-columns:1fr 1fr}'
    + '.tls-pick{min-height:56px;padding:6px 12px;border:1.5px solid #6b4029;border-radius:14px;background:#35241a;color:#f1e6d2;font:700 18px/1.2 -apple-system,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}.tls-pick[aria-pressed=true]{background:#f3e4cb;border-color:#fff6e4;color:#2a130b}'
    + '.tls .tlm-b.go{width:100%}.tls-pick:focus-visible{outline:3px solid #f5a524;outline-offset:2px}';
  document.head.appendChild(css);
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'tlm-btn tls-btn'; btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-label', 'Sort and filter');
  btn.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 17V3M2.5 6.5 6 3l3.5 3.5M14 3v14M10.5 13.5 14 17l3.5-3.5"/></svg><span class="long">Sort & filter</span><span class="short">Sort</span>'.replace(' & ', ' &amp; ');
  bar.insertBefore(btn, bar.firstChild);
  var back = null;
  function set(kind, list, on, two) { return '<div class="tls-set' + (two ? ' two' : '') + '" role="group" aria-labelledby="tls-' + kind + '">' + list.map(function (x) { return '<button type="button" class="tls-pick" data-' + kind + '="' + esc(x[0]) + '" aria-pressed="' + (on === x[0]) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>'; }
  function words() { var n = F.count(); return 'Show ' + n + (n === 1 ? ' game' : ' games'); }
  function open() {
    if (back) return; var c = F.now();
    back = document.createElement('div'); back.className = 'tlm-back at-left';
    back.innerHTML = '<div class="tlm tls" tabindex="-1" role="dialog" aria-modal="true" aria-label="Sort and filter"><h2 id="tls-sort">Sort</h2>' + set('sort', S.sortsOf(F.L), c.sort) + '<h2 id="tls-tag">Filter</h2>' + set('tag', S.tagsOf(F.L, F.shown), c.tag, true) + '<button type="button" class="tlm-b go">' + words() + '</button></div>';
    document.body.appendChild(back); document.documentElement.style.overflow = 'hidden'; back.firstChild.focus({ preventScroll: true });
    back.addEventListener('click', function (e) {
      if (e.target === back || e.target.closest('.go')) return close();
      var b = e.target.closest('.tls-pick'); if (!b) return;
      if (b.dataset.sort) F.choose({ sort: b.dataset.sort }); else F.choose({ tag: b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.tag });          // (the one that is on, tapped again: every game)
      var now = F.now(); back.querySelectorAll('.tls-pick').forEach(function (x) { x.setAttribute('aria-pressed', String((x.dataset.sort || x.dataset.tag) === (x.dataset.sort ? now.sort : now.tag))); });
      back.querySelector('.go').textContent = words();
    });
  }
  function close() { if (!back) return; back.remove(); back = null; document.documentElement.style.overflow = ''; btn.focus({ preventScroll: true }); }
  btn.addEventListener('click', open);
  document.addEventListener('keydown', function (e) {
    if (!back) return;
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;                                     // Tab stays inside while it is open
    var all = back.querySelectorAll('button'), last = all[all.length - 1], now = document.activeElement;
    if (e.shiftKey && (now === all[0] || now === back.firstChild)) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && now === last) { e.preventDefault(); all[0].focus(); }
  });
  addEventListener('pageshow', function (e) { if (e.persisted) close(); });
  window.TLShelfSort = { open: open, close: close };
})();
