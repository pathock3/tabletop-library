/* TL SHELF SORT: one button at the top left of the library and the panel it opens, with the order and the filters together: the kinds of games and the boxes
   ("I like the idea of having sort and filter in there in one place": Patrick, December 31, 2026). What is chosen shows on the
   shelves at once, and several filters can be on together (how they combine: offline/shelves.js). A filter that would leave no game is pale, and can still be
   tapped. While any is on, a board over the shelves names each and takes it off with a tap, so nobody wonders where the other games are. tools/build.js pastes this into the library's page only, after offline/profiles-shelf.js.
   The page: TLShelf.find = { L, shown, now() -> { tags, boxes, sort }, count() -> how many games are on the shelves, empty() -> the filters that would leave none, choose({ tags, boxes, sort }, any of them) } */
(function () {
  'use strict';
  var F = window.TLShelf && window.TLShelf.find, S = window.TL && window.TL.shelves, bar = document.querySelector('.tlm-bar'); if (!F || !S || !bar) return;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var css = document.createElement('style');
  css.textContent = '.tls-btn svg{flex:none;width:21px;height:21px}.tls-btn .short{display:none}'
    + '@media (max-width:600px){.tls-btn .long{display:none}.tls-btn .short{display:inline}.tlm-bar{gap:8px}.tlm-bar .tlm-btn{padding:0 13px;gap:8px}.tlm-bar .tlp-btn{min-width:0;padding:0 13px 0 9px;gap:8px}}'
    + '@media (min-width:600px){.tlm-back.at-left{justify-content:flex-start}}'
    + '.tls{display:block;padding:18px 18px 0}.tls h2{margin:0 0 10px 4px;font-size:24px}.tls h2+div{margin-bottom:22px}.tls-set{display:grid;gap:10px}.tls-set.two{grid-template-columns:1fr 1fr}.tls-set.three{grid-template-columns:repeat(3,1fr)}.tls-set.three .tls-pick{padding:6px 4px}'
    + '.tls-pick{min-height:56px;padding:6px 12px;border:1.5px solid #6b4029;border-radius:14px;background:#35241a;color:#f1e6d2;font:700 18px/1.2 -apple-system,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}.tls-pick[aria-pressed=true]{background:#f3e4cb;border-color:#fff6e4;color:#2a130b}.tls-pick.none{color:#8d7c66;border-color:#4a3524}'
    + '.tls-end{position:sticky;bottom:0;display:flex;gap:10px;margin:0 -18px;padding:12px 18px 18px;background:#271a12}.tls-end .tlm-b{flex:1 1 0;padding:8px}.tls-end .tlm-b.go{flex-grow:1.35}.tls-end .tlm-b[hidden]{display:none}.tls-end .tlm-b:focus-visible,.tls-pick:focus-visible{outline:3px solid #f5a524;outline-offset:2px}';
  document.head.appendChild(css);
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'tlm-btn tls-btn'; btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-label', 'Sort and filter');
  btn.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 17V3M2.5 6.5 6 3l3.5 3.5M14 3v14M10.5 13.5 14 17l3.5-3.5"/></svg><span class="long">Sort & filter</span><span class="short">Sort</span>'.replace(' & ', ' &amp; ');
  bar.insertBefore(btn, bar.querySelector('.tlp-btn'));          // (☰ alone at the left, this one and the profile at the right)
  var back = null;
  function set(kind, list, cols) { return '<div class="tls-set ' + (cols || '') + '" role="group" aria-labelledby="tls-' + kind + '">' + list.map(function (x) { return '<button type="button" class="tls-pick" data-' + kind + '="' + esc(x[0]) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>'; }
  function show() {
    var c = F.now(), none = F.empty(), n = F.count();
    back.querySelectorAll('.tls-pick').forEach(function (b) {
      var kind = b.dataset.sort ? 'sort' : b.dataset.tags ? 'tags' : 'boxes', id = b.dataset[kind];
      b.setAttribute('aria-pressed', String(kind === 'sort' ? c.sort === id : c[kind].indexOf(id) >= 0)); b.classList.toggle('none', none.indexOf(kind + ':' + id) >= 0);
    });
    back.querySelector('.clear').hidden = !(c.tags.length + c.boxes.length); back.querySelector('.go').textContent = n ? 'Show ' + n + (n === 1 ? ' game' : ' games') : 'No games match';
  }
  function open() {
    if (back) return;
    back = document.createElement('div'); back.className = 'tlm-back';
    back.innerHTML = '<div class="tlm tls" tabindex="-1" role="dialog" aria-modal="true" aria-label="Sort and filter"><h2 id="tls-sort">Sort</h2>' + set('sort', S.sortsOf(F.L)) + '<h2 id="tls-tags">Filter</h2>' + set('tags', S.tagsOf(F.L, F.shown), 'two') + '<h2 id="tls-boxes">Box</h2>' + set('boxes', S.BOXES, 'three')
      + '<div class="tls-end"><button type="button" class="tlm-b clear">Clear filters</button><button type="button" class="tlm-b go"></button></div></div>';
    document.body.appendChild(back); document.documentElement.style.overflow = 'hidden'; show(); back.firstChild.focus({ preventScroll: true });
    back.addEventListener('click', function (e) {
      if (e.target === back || e.target.closest('.go')) return close();
      var b = e.target.closest('.tls-pick'), clear = e.target.closest('.clear'); if (!b && !clear) return;
      if (clear) { F.choose(S.NO_FILTER); back.firstChild.focus({ preventScroll: true }); } else if (b.dataset.sort) F.choose({ sort: b.dataset.sort }); else F.choose(S.toggle(F.now(), b.dataset.tags ? 'tags' : 'boxes', b.dataset.tags || b.dataset.boxes));
      show();
    });
  }
  function close() { if (!back) return; back.remove(); back = null; document.documentElement.style.overflow = ''; btn.focus({ preventScroll: true }); }
  btn.addEventListener('click', open);
  document.addEventListener('keydown', function (e) {
    if (!back) return;
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;                                     // Tab stays inside while it is open
    var all = back.querySelectorAll('button:not([hidden])'), last = all[all.length - 1], now = document.activeElement;
    if (e.shiftKey && (now === all[0] || now === back.firstChild)) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && now === last) { e.preventDefault(); all[0].focus(); }
  });
  addEventListener('pageshow', function (e) { if (e.persisted) close(); });
  window.TLShelfSort = { open: open, close: close };
})();
