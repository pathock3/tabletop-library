/* TL SHELF ACHIEVEMENTS: the first thing in the library's menu, and the panel it opens: the two goals over every game at the top
   (never secret: Patrick, December 31, 2026), then each game with how many of its achievements this profile has; a tap on a game
   lists them. Works in progress come after, under a heading of their own: theirs can be had, but the two goals ask for the finished games. The library and its rewards (gold let into the shelves, the night sky) are drawn by the page itself (index.html).
   tools/build.js pastes this into the library's page only, after offline/menu.js. */
(function () {
  'use strict';
  var A = window.TL && window.TL.achievements, S = window.TLShelf; if (!A || !S || !window.TLShelfMenu) return;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var css = document.createElement('style');
  css.textContent = A.css
    + '.tlg-row{display:flex;align-items:center;gap:14px;width:100%;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.tlg-row>svg{flex:none;width:46px;height:46px}.tlg-row>span:first-of-type{flex:1;min-width:0}.tlg-row>span+span{font-size:28px;color:#b9a78b}'
    + '.tlg h3{margin:18px 4px 8px;font-size:20px}.tlg .macro{display:flex;align-items:center;gap:14px;margin-top:10px;padding:14px;border-radius:16px;background:#35241a}.tlg .macro svg{flex:none;width:54px;height:54px}.tlg .macro div{flex:1;min-width:0}.tlg .macro b{display:block;font-size:19px}.tlg .macro small{display:block;color:#b9a78b;font-size:16px}.tlg .macro.gold.on{background:linear-gradient(100deg,#6b4707,#a87314)}.tlg .macro.platinum.on{background:linear-gradient(100deg,#46557a,#6f6ba6)}.tlg .macro.on small{color:#fff}.tlg .macro em{font-style:normal;font-weight:800;font-size:18px;white-space:nowrap}'
    + '.tlg details{border-top:1px solid #3a281b}.tlg summary{display:flex;align-items:center;gap:10px;min-height:56px;padding:4px;font-weight:700;font-size:18px;cursor:pointer;list-style:none;touch-action:manipulation}.tlg summary::-webkit-details-marker{display:none}.tlg summary>span:first-child{flex:1;min-width:0}'
    + '.tlg-n{display:inline-flex;align-items:center;gap:4px;font-size:16px;font-weight:700;color:#d9ccb4;font-variant-numeric:tabular-nums;white-space:nowrap}.tlg-n svg{width:26px;height:26px}.tlg details>div{padding:0 0 12px}.tlg details .tla-tier{margin-top:8px}'
    + '.tlg summary:focus-visible{outline:3px solid #f5a524;outline-offset:2px}.tlg-done{display:block;width:100%;min-height:54px;margin-top:16px;border:0;border-radius:14px;background:#f5a524;color:#1b130e;font:700 18px -apple-system,system-ui,sans-serif;cursor:pointer}';
  document.head.appendChild(css);
  var back = null, num = function (id, tier) { var c = A.count(id, tier); return '<span class="tlg-n" aria-label="' + A.NAMES[tier] + ': ' + c.got + ' of ' + c.all + '">' + A.medal(tier, A.has(id, tier)) + c.got + '/' + c.all + '</span>'; };
  function mount(el) {
    el.innerHTML = '<button type="button" class="tlg-row">' + A.medal('gold', true) + '<span><h3>Achievements</h3><small class="dim">What you have, and what is left.</small></span><span aria-hidden="true">\u203a</span></button>';
    el.firstChild.addEventListener('click', open);
  }
  function rows(games) { return games.map(function (g) { return '<details><summary><span>' + esc(g.title) + '</span>' + num(g.id, 'gold') + num(g.id, 'platinum') + '</summary><div>' + A.cards(A.list(g.id)) + '</div></details>'; }).join(''); }
  function open() {
    if (back) return; window.TLShelfMenu.close(); var later = S.games.filter(function (g) { return S.counted.indexOf(g.id) < 0 && !g.waiting && !A.none(g.id); });
    back = document.createElement('div'); back.className = 'tlm-back';
    back.innerHTML = '<div class="tlm tlg" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="tlg-h"><div class="tlm-top"><h2 id="tlg-h">Achievements</h2></div>'
      + A.library(S.counted).map(function (g) { return '<div class="macro ' + g.tier + (g.done ? ' on' : '') + '">' + A.medal(g.tier, g.done) + '<div><b>' + esc(g.title) + '</b><small>' + esc(g.text) + '</small></div><em>' + g.got + ' / ' + g.all + '</em></div>'; }).join('')
      + '<h3>Games</h3>' + rows(S.games.filter(function (g) { return S.counted.indexOf(g.id) >= 0; })) + (later.length ? '<h3>' + esc(S.unfinished) + '</h3><p>These don\u2019t count toward the two at the top yet.</p>' + rows(later) : '')
      + '<button type="button" class="tlg-done">Done</button></div>';
    document.body.appendChild(back); document.documentElement.style.overflow = 'hidden'; back.firstChild.focus({ preventScroll: true });
    back.addEventListener('click', function (e) { if (e.target === back || e.target.closest('.tlg-done')) close(); });
  }
  function close() { if (!back) return; back.remove(); back = null; document.documentElement.style.overflow = ''; var b = document.querySelector('.tlm-btn'); if (b) b.focus({ preventScroll: true }); }
  document.addEventListener('keydown', function (e) {
    if (!back) return;
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;                                     // Tab stays inside while it is open
    var all = back.querySelectorAll('summary, button'), last = all[all.length - 1], now = document.activeElement;
    if (e.shiftKey && now === all[0]) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && now === last) { e.preventDefault(); all[0].focus(); }
  });
  addEventListener('pageshow', function (e) { if (e.persisted) close(); });
  window.TLShelfGoals = { mount: mount, open: open, close: close };
})();
