/* TL SHELF RIVALS: everybody there is to play against, in the library's menu and on a page of its own (Patrick, January 1, 2027: "Everything about characters that you face
   and their profiles and stats"). Grouped by game: whoever this profile has met or may play with their picture, their line, level and style, and its record against them; a tap
   on one shows the bars of how they play. Who is still locked is a dark shape without a name.
   ALL is written by tools/build.js (tools/rivals.js: it asks every game), so a game comes onto it by itself. What is kept: rival:<id> (modules/rivals.js) and the campaign's progress.
   tools/build.js pastes this into the library's page only, after offline/menu.js. */
(function () {
  'use strict';
  var ALL = '__RIVALS__', S = window.TLShelf, TL = window.TL; if (typeof ALL === 'string' || !ALL.length || !S || !TL || !TL.store || !window.TLShelfMenu) return;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var css = document.createElement('style');
  css.textContent = '.tlr-row{display:flex;align-items:center;gap:14px;width:100%;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.tlr-row>svg{flex:none;width:46px;height:46px}.tlr-row>span:first-of-type{flex:1;min-width:0}.tlr-row>span+span{font-size:28px;color:#b9a78b}'
    + '.tlr h3{display:flex;align-items:baseline;gap:10px;margin:22px 4px 8px;font-size:20px}.tlr h3 span{flex:1}.tlr h3 small{font-size:16px;font-weight:600;color:#b9a78b}'
    + '.tlr-one{margin-top:10px;border-radius:16px;background:#35241a;overflow:hidden}.tlr-one>summary,.tlr-one.shut{display:flex;align-items:center;gap:14px;padding:12px 14px;list-style:none}.tlr-one>summary{cursor:pointer;touch-action:manipulation}.tlr-one>summary::-webkit-details-marker{display:none}'
    + '.tlr-pic{flex:none;display:grid;place-items:center;width:64px;height:64px;border-radius:50%;background:#160e09;font-size:38px;line-height:1}.tlr-pic svg{display:block;width:74%;height:74%}.shut .tlr-pic>*{filter:brightness(0);opacity:.75}.shut .tlr-pic{background:#5a4634}'
    + '.tlr-who{flex:1;min-width:0}.tlr-who b{display:block;font-size:20px;line-height:1.2}.tlr-who small{display:block;margin-top:2px;font-size:16px;line-height:1.3;color:#d9ccb4}.tlr-who .tag{color:#f5c56a;font-weight:700}.shut .tlr-who b{color:#b9a78b}'
    + '.tlr-got{flex:none;max-width:34%;text-align:right;font-size:16px;font-weight:700;line-height:1.3;color:#d9ccb4}.tlr-more{padding:2px 16px 16px}.tlr-bar{display:grid;grid-template-columns:96px 1fr;align-items:center;gap:12px;min-height:28px;font-size:16px;font-weight:700}.tlr-bar i{display:block;height:12px;border-radius:9px;background:#160e09;overflow:hidden}.tlr-bar i i{min-width:7px;background:linear-gradient(90deg,#e88a12,#ffbf3d)}'
    + '.tlr-stats{display:flex;flex-wrap:wrap;gap:6px 22px;margin-top:10px;padding-top:12px;border-top:1px solid #4a3524}.tlr-stats span{font-size:15px;color:#b9a78b}.tlr-stats b{display:block;font-size:22px;line-height:1.1;color:#f1e6d2}'
    + '@media (max-width:480px){.tlr-one>summary{flex-wrap:wrap;gap:0 14px}.tlr-got{width:100%;max-width:none;box-sizing:border-box;padding-left:78px;text-align:left}}'
    + '.tlr summary:focus-visible{outline:3px solid #f5a524;outline-offset:-3px}.tlr-done{display:block;width:100%;min-height:54px;margin-top:16px;border:0;border-radius:14px;background:#f5a524;color:#1b130e;font:700 18px -apple-system,system-ui,sans-serif;cursor:pointer}';
  document.head.appendChild(css);
  var ICON = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="#f5a524" stroke="#160e09" stroke-width="5"/><path d="M25 42h20a10 10 0 0 1-20 0zM55 42h20a10 10 0 0 1-20 0z" fill="#160e09"/><path d="M34 68q16 8 30-8M58 29l20-5" fill="none" stroke="#160e09" stroke-width="6" stroke-linecap="round"/></svg>';
  var back = null;
  function mount(el) {
    el.innerHTML = '<button type="button" class="tlr-row">' + ICON + '<span><h3>Rivals</h3><small class="dim">Who you play against, and how you are doing.</small></span><span aria-hidden="true">\u203a</span></button>';
    el.firstChild.addEventListener('click', open);
  }
  // what this profile has of a game's rivals: { rival, rec: its record or null, beaten, open }
  function kept(g) {
    var store = TL.store(g.id), camp = store.json('campaign') || {}, done = camp.beaten || [], free = camp.unlocks || [];
    return g.rivals.map(function (r) { var rec = store.json('rival:' + r.id), beaten = done.indexOf(r.id) >= 0; return { r: r, rec: rec, streak: TL.rivals.streak(store, r.id), beaten: beaten, open: !!rec || beaten || !r.after || done.indexOf(r.after) >= 0 || free.indexOf(r.id) >= 0 }; });
  }
  function one(k) {
    var r = k.r, x = k.rec, none = function (v) { return v === undefined || v === null; }, b = r.best && r.best.until && x && none(x[r.best.as]) ? r.best.until : r.best, as = b ? b.as : 'best', n = x ? (x.won | 0) + (x.lost | 0) + (x.tied | 0) : 0, pic = '<span class="tlr-pic" aria-hidden="true"' + (k.open && r.colour ? ' style="background:' + esc(r.colour) + '"' : '') + '>' + (r.svg || '<span>' + esc(r.face || (k.open ? r.name.replace(/^The /, '').charAt(0) : '?')) + '</span>') + '</span>';
    if (!k.open) return '<div class="tlr-one shut">' + pic + '<span class="tlr-who"><b>Not met yet</b><small class="tag">' + esc(r.tag.split(' \u00b7 ')[0]) + '</small></span></div>';
    var got = n ? 'Won ' + (x.won | 0) + ' of ' + n : k.beaten ? 'Beaten' : 'Not played yet', stat = function (v, w) { return '<span><b>' + esc(v) + '</b>' + w + '</span>'; };
    return '<details class="tlr-one"><summary>' + pic + '<span class="tlr-who"><b>' + esc(r.name) + '</b>' + (r.what ? '<small>' + esc(r.what) + '</small>' : '') + '<small class="tag">' + esc(r.tag) + '</small></span><span class="tlr-got">' + got + '</span></summary><div class="tlr-more">'
      + r.bars.map(function (b) { return '<div class="tlr-bar" role="img" aria-label="' + esc(b[0]) + ': ' + Math.round(b[1] / 10) + ' of 10"><span>' + esc(b[0]) + '</span><i><i style="width:' + b[1] + '%"></i></i></div>'; }).join('')
      + (n ? '<div class="tlr-stats">' + stat(x.won | 0, 'won') + stat(x.lost | 0, 'lost') + (x.tied ? stat(x.tied, 'tied') : '') + stat(k.streak.run, 'current streak') + stat(k.streak.top, 'best streak') + (none(x[as]) ? '' : stat((b ? b.say : '#').replace('#', x[as]), b ? b.name : 'your best')) + '</div>' : '') + '</div></details>';
  }
  function open() {
    if (back) return; window.TLShelfMenu.close();
    var here = S.games.map(function (g) { var q = ALL.filter(function (x) { return x.id === g.id; })[0]; return q && { title: g.title, list: kept(q) }; }).filter(Boolean);
    back = document.createElement('div'); back.className = 'tlm-back';
    back.innerHTML = '<div class="tlm tlr" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="tlr-h"><div class="tlm-top"><h2 id="tlr-h">Rivals</h2></div>'
      + here.map(function (g) { var b = g.list.filter(function (k) { return k.beaten || (k.rec && k.rec.won); }).length; return '<h3><span>' + esc(g.title) + '</span><small>' + b + ' of ' + g.list.length + ' beaten</small></h3>' + g.list.map(one).join(''); }).join('')
      + '<button type="button" class="tlr-done">Done</button></div>';
    document.body.appendChild(back); document.documentElement.style.overflow = 'hidden'; back.firstChild.focus({ preventScroll: true });
    back.addEventListener('click', function (e) { if (e.target === back || e.target.closest('.tlr-done')) close(); });
  }
  function close() { if (!back) return; back.remove(); back = null; document.documentElement.style.overflow = ''; var b = document.querySelector('.tlm-open'); if (b) b.focus({ preventScroll: true }); }
  document.addEventListener('keydown', function (e) {
    if (!back) return;
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;                                     // Tab stays inside while it is open
    var all = back.querySelectorAll('summary, button'), last = all[all.length - 1], now = document.activeElement;
    if (e.shiftKey && now === all[0]) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && now === last) { e.preventDefault(); all[0].focus(); }
  });
  addEventListener('pageshow', function (e) { if (e.persisted) close(); });
  window.TLShelfRivals = { mount: mount, open: open, close: close };
})();
