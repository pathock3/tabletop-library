/* TL SHELF ACHIEVEMENTS: the first thing in the library's menu, and the panel it opens, nearly as big as the screen: the two goals over every game at the top
   (never secret: Patrick, December 31, 2026), then each game with how many of its achievements this profile has. A tap on a game opens that game's own, over the whole screen (the page every
   game shows: TL.achievements.page; Patrick, January 1, 2027: "it should be closer to full screen, and tapping on a game should open that game's achievements full screen, not in the middle of a
   list of all games"); the way back finds the list where it was. Works in progress come after, under a heading of their own: theirs can be had, but the two goals ask for the finished games. The library and its rewards (gold let into the shelves, the night sky) are drawn by the page itself (index.html).
   And one note at the bottom, however many there are, for what the page found that this profile had already done (Patrick, December 31,
   2026: "So I don't have to open up every game to see which achievements I have"). A tap on it opens the first of those games at what was found, with each of them marked, and marks the other games in the list; it goes by itself.
   A second note when new content took the gold or Midnight of a box, once: "you should be notified that new content has been added to the game
   and that you no longer have gold or whatever" (the same day). One for all of them, naming every box, not one for each game, and not in a game. With Sync saves on it
   waits for the first answer, so what another device has earned or told already is known.
   tools/build.js pastes this into the library's page only, after offline/menu.js. */
(function () {
  'use strict';
  var A = window.TL && window.TL.achievements, S = window.TLShelf; if (!A || !S || !window.TLShelfMenu) return;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var css = document.createElement('style');
  css.textContent = A.css
    + '.tlg-row{display:flex;align-items:center;gap:14px;width:100%;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.tlg-row>svg{flex:none;width:46px;height:46px}.tlg-row>span:first-of-type{flex:1;min-width:0}.tlg-row>span+span{font-size:28px;color:#b9a78b}'
    + '.tlg-back{justify-content:center;align-items:stretch;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}.tlm.tlg{box-sizing:border-box;width:min(1280px,100%);padding:0 18px 18px}'
    + '.tlg .tlm-top{position:sticky;z-index:1;top:0;display:flex;align-items:center;gap:14px;margin:0 -18px;padding:12px 18px;background:#271a12;border-bottom:1px solid #3a281b}.tlg .tlm-top h2{flex:1;font-size:26px}'
    + '.tlg h3{margin:22px 4px 10px;font-size:20px}.tlg .two,.tlg-games{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(min(340px,100%),1fr))}.tlg .two{margin-top:14px;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))}'
    + '.tlg .macro{display:flex;align-items:center;gap:14px;padding:14px;border-radius:16px;background:#35241a}.tlg .macro svg{flex:none;width:54px;height:54px}.tlg .macro div{flex:1;min-width:0}.tlg .macro b{display:block;font-size:19px}.tlg .macro small{display:block;color:#b9a78b;font-size:16px}.tlg .macro.gold.on{background:linear-gradient(100deg,#d9a032,#f6d47a);box-shadow:inset 0 0 0 2px #17161d,0 0 0 2px #f0bd45;color:#17161d}.tlg .macro.platinum.on{background:linear-gradient(100deg,#08080b,#25232d);box-shadow:inset 0 0 0 2px #d9ab3c;color:#ffeebd}.tlg .macro.on small{color:inherit}.tlg .macro em{font-style:normal;font-weight:800;font-size:18px;white-space:nowrap}'
    + '.tlg-game{display:flex;align-items:center;gap:10px;box-sizing:border-box;width:100%;min-height:60px;padding:8px 14px;border:0;border-radius:14px;background:#35241a;color:inherit;font:700 18px/1.25 -apple-system,system-ui,sans-serif;text-align:left;cursor:pointer;touch-action:manipulation}.tlg-game>span:first-child{flex:1;min-width:0}.tlg-game>i{font-style:normal;font-size:24px;color:#b9a78b}.tlg-game.new{outline:3px solid #f3cf6b;outline-offset:-3px}'
    + '.tlg-page{position:fixed;inset:0;z-index:41;--tla-bg:#271a12}'
    + '.tlg-n{display:inline-flex;align-items:center;gap:4px;font-size:16px;font-weight:700;color:#d9ccb4;font-variant-numeric:tabular-nums;white-space:nowrap}.tlg-n svg{width:26px;height:26px}'
    + '.tlg-notes{position:fixed;z-index:35;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:10px;width:max-content;max-width:min(560px,calc(100% - 24px));pointer-events:none}.tlg-new{pointer-events:auto;display:flex;align-items:center;gap:14px;box-sizing:border-box;width:max-content;max-width:100%;padding:12px 20px 12px 12px;border:2px solid #17161d;border-radius:20px;background:linear-gradient(100deg,#d9a032,#f6d47a);color:#17161d;box-shadow:0 0 0 2px #f0bd45,0 10px 30px rgba(0,0,0,.6);font:600 17px/1.3 -apple-system,system-ui,sans-serif;text-align:left;cursor:pointer;touch-action:manipulation;animation:tlg-in .5s .4s cubic-bezier(.2,1.3,.4,1) both}.tlg-new:is(.platinum,.extra,.gone){box-shadow:0 10px 30px rgba(0,0,0,.6)}.tlg-new.platinum{background:linear-gradient(100deg,#08080b,#25232d);border-color:#f3c64f;color:#ffeebd}.tlg-new.extra{background:linear-gradient(100deg,#0f4a33,#1f7a55);border-color:#9be8be;color:#fff}.tlg-new.gone{background:#2b1f17;border-color:#a08c6c;color:#f4ecd6}.tlg-new svg{flex:none;width:54px;height:54px}.tlg-new b{display:block;font-size:20px;font-weight:800}.tlg-new:focus-visible{outline:3px solid #fff;outline-offset:2px}'
    + '@keyframes tlg-in{from{transform:translateY(160%);opacity:0}}@media (prefers-reduced-motion:reduce){.tlg-new{animation:none}}'
    + '.tlg-game:focus-visible,.tlg-done:focus-visible{outline:3px solid #f5a524;outline-offset:2px}.tlg-done{min-height:48px;padding:0 22px;border:0;border-radius:14px;background:#f5a524;color:#1b130e;font:700 18px -apple-system,system-ui,sans-serif;cursor:pointer}';
  document.head.appendChild(css);
  var back = null, page = null, fresh = {}, num = function (id, tier) { var c = A.count(id, tier); return '<span class="tlg-n" aria-label="' + A.NAMES[tier] + ': ' + c.got + ' of ' + c.all + '">' + A.medal(tier, A.has(id, tier)) + c.got + '/' + c.all + '</span>'; };
  function mount(el) {
    el.innerHTML = '<button type="button" class="tlg-row">' + A.medal('gold', true) + '<span><h3>Achievements</h3><small class="dim">What you have, and what is left.</small></span><span aria-hidden="true">\u203a</span></button>';
    el.firstChild.addEventListener('click', function () { open(); });
  }
  function rows(games) { return '<div class="tlg-games">' + games.map(function (g) { return '<button type="button" class="tlg-game' + (fresh[g.id] ? ' new' : '') + '" data-game="' + esc(g.id) + '"><span>' + esc(g.title) + '</span>' + num(g.id, 'gold') + num(g.id, 'platinum') + (A.count(g.id, 'extra').all ? num(g.id, 'extra') : '') + '<i aria-hidden="true">\u203a</i></button>'; }).join('') + '</div>'; }
  // at: [{ game, goal: its id }, …]: straight to the first of these games, at these goals; the list under it marks the games
  function open(at) {
    if (back) return; window.TLShelfMenu.close(); var later = S.games.filter(function (g) { return S.counted.indexOf(g.id) < 0 && !g.waiting && !A.none(g.id); });
    fresh = {}; (at || []).forEach(function (x) { (fresh[x.game] = fresh[x.game] || []).push(x.goal); });
    back = document.createElement('div'); back.className = 'tlm-back tlg-back';
    back.innerHTML = '<div class="tlm tlg" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="tlg-h"><div class="tlm-top"><h2 id="tlg-h">Achievements</h2><button type="button" class="tlg-done">Done</button></div><div class="two">'
      + A.library(S.counted).map(function (g) { return '<div class="macro ' + g.tier + (g.done ? ' on' : '') + '">' + A.medal(g.tier, g.done) + '<div><b>' + esc(g.title) + '</b><small>' + esc(g.text) + '</small></div><em>' + g.got + ' / ' + g.all + '</em></div>'; }).join('')
      + '</div><h3>Games</h3>' + rows(S.games.filter(function (g) { return S.counted.indexOf(g.id) >= 0; })) + (later.length ? '<h3>' + esc(S.unfinished) + '</h3><p>These don\u2019t count toward the two at the top yet.</p>' + rows(later) : '') + '</div>';
    document.body.appendChild(back); document.documentElement.style.overflow = 'hidden'; back.firstChild.focus({ preventScroll: true });
    back.addEventListener('click', function (e) { var g = e.target.closest('.tlg-game'); if (g) game(g.dataset.game); else if (e.target === back || e.target.closest('.tlg-done')) close(); });
    if (at && at.length) { var row = rowOf(at[0].game); if (row) { back.firstChild.scrollTop = Math.max(0, row.offsetTop - back.firstChild.clientHeight / 2); game(at[0].game); } }
  }
  function rowOf(id) { return back && back.querySelector('.tlg-game[data-game="' + id + '"]'); }
  // one game's own, over everything
  function game(id) {
    if (page) return; page = document.createElement('div'); page.className = 'tlg-page'; page.innerHTML = A.page(id, { title: titleOf(id), back: 'All games', done: 'Done' }); document.body.appendChild(page);
    A.mark(page.firstChild, fresh[id]); page.firstChild.focus({ preventScroll: true });
    page.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b) leave(id); if (b && b.dataset.a === 'done') close(); });
    page.dataset.game = id;
  }
  function leave(id) { if (!page) return; page.remove(); page = null; var row = rowOf(id); if (row) row.focus({ preventScroll: true }); }
  function close() { if (!back) return; if (page) { page.remove(); page = null; } back.remove(); back = null; document.documentElement.style.overflow = ''; var b = document.querySelector('.tlm-open'); if (b) b.focus({ preventScroll: true }); }
  document.addEventListener('keydown', function (e) {
    if (!back) return;
    if (e.key === 'Escape') return page ? leave(page.dataset.game) : close();
    if (e.key !== 'Tab') return;                                     // Tab stays inside while it is open
    var all = (page || back).querySelectorAll('button'), last = all[all.length - 1], now = document.activeElement;
    if (e.shiftKey && (now === all[0] || !(page || back).contains(now))) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && (now === last || !(page || back).contains(now))) { e.preventDefault(); all[0].focus(); }
  });
  addEventListener('pageshow', function (e) { if (e.persisted) close(); });
  // ---- the notes: what was found already done, and a colour that new content took ----
  var notes = null, whose = '', STAY = 10000, LONG = 20000;
  var titleOf = function (id) { return (S.games.filter(function (g) { return g.id === id; })[0] || {}).title || id; };
  function words(list) {
    var games = [], boxes = {}, n = list.length; list.forEach(function (r) { if (games.indexOf(r.game) < 0) games.push(r.game); if (r.tier) boxes[r.game] = r.tier; });
    var names = games.map(titleOf), turned = Object.keys(boxes);
    var all = names.length > 4 ? names.slice(0, 3).concat(names.length - 3 + ' more games') : names;
    var box = !turned.length ? '' : turned.length === 1 ? ' The ' + titleOf(turned[0]) + ' box is ' + A.WORDS[boxes[turned[0]]] + ' now.' : ' ' + turned.length + ' boxes are ' + ['gold', 'platinum'].filter(function (t) { return turned.some(function (id) { return boxes[id] === t; }); }).map(function (t) { return A.WORDS[t]; }).join(' or ') + ' now.';
    return { title: n === 1 ? list[0].goal.title : n + ' new achievements', text: 'You had already earned ' + (n === 1 ? 'this' : 'these') + ' in ' + A.stop(A.and(all)) + box };
  }
  function drop() { if (notes) notes.remove(); notes = null; }
  function put(cls, icon, w, ms, at) {
    if (!notes) { notes = document.createElement('div'); notes.className = 'tlg-notes'; document.body.appendChild(notes); }
    var n = document.createElement('button'), old = notes.querySelector('.' + cls.split(' ')[1]); if (old) old.remove();
    n.type = 'button'; n.className = cls; n.innerHTML = icon + '<span role="status"><b>' + esc(w.title) + '</b>' + esc(w.text) + '</span>';
    n.addEventListener('click', function () { n.remove(); open(at); }); notes.appendChild(n); setTimeout(function () { n.remove(); }, ms);
  }
  function tell() {
    if (whose !== window.TL.profiles.now()) { drop(); whose = window.TL.profiles.now(); }          // (another profile: the notes were the last one's)
    if (A.settled()) { var less = S.games.map(function (g) { return A.lost(g.id); }).filter(function (l) { return l && A.told(l); }); if (less.length) put('tlg-new gone', A.medal(less[0].was, false), A.lostWords(less, titleOf), LONG, [].concat.apply([], less.map(function (l) { return l.left.map(function (g) { return { game: l.game, goal: g.id }; }); }))); }
    if (!S.found.length) return;
    var list = S.found.splice(0), tier = ['platinum', 'extra'].filter(function (t) { return list.every(function (r) { return r.goal.tier === t; }); })[0] || 'gold';
    put('tlg-new got ' + tier, A.medal(tier, true), words(list), STAY, list.map(function (r) { return { game: r.game, goal: r.goal.id }; }));
  }
  addEventListener('tl-found', tell); addEventListener('tl-profile', tell); tell();
  if (window.TLSync) window.TLSync.onChange(function () { S.again(); });          // (what the other devices have is known now: what is still new here is said once, on this one)
  window.TLShelfGoals = { mount: mount, open: open, close: close };
})();
