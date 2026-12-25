/* TL SHELF PROFILES: who is playing, on the /v2/ shelf (SPEC 3.5b). A button beside the Menu shows the name; it opens the
   list: tap a name to play as them, rename one, delete one, add one. Nobody is asked who they are when the shelf opens.
   tools/build.js pastes this into the /v2/ library page only, after engine/profiles.js, sync/client.js and offline/menu.js.
   The page's own catalogue (LIBRARY) gives the games' names. */
(function () {
  'use strict';
  var P = window.TL && window.TL.profiles, bar = document.querySelector('.tlm-bar'); if (!P || !bar) return;
  var GAMES = typeof LIBRARY === 'object' && LIBRARY.games ? LIBRARY.games : [], ids = GAMES.map(function (g) { return g.id; });
  var titleOf = function (id) { return (GAMES.filter(function (g) { return g.id === id; })[0] || {}).title || id; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var css = document.createElement('style');
  css.textContent = '.tlm-bar{gap:10px}'
    + '.tlp-btn{position:relative;z-index:6;display:flex;align-items:center;gap:10px;min-height:56px;max-width:min(60vw,320px);padding:0 18px 0 12px;border:1px solid #4a3524;border-radius:16px;background:#271a12;color:#f1e6d2;font:700 18px -apple-system,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}.tlp-btn span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.tlp-face{flex:none;display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:#f5a524;color:#1b130e;font:800 18px -apple-system,system-ui,sans-serif}'
    + '.tlp-row{display:flex;align-items:stretch;gap:6px;border-top:1px solid #3a281b}'
    + '.tlp-pick{flex:1;min-width:0;display:flex;align-items:center;gap:12px;min-height:68px;padding:8px;border:0;border-radius:12px;background:none;color:#f1e6d2;font:700 19px -apple-system,system-ui,sans-serif;text-align:left;cursor:pointer}'
    + '.tlp-pick>span:last-child{min-width:0;overflow-wrap:anywhere}.tlp-pick small{display:block;font-size:14px;font-weight:500;color:#a8957a}.tlp-pick[aria-current] small b{color:#f5a524}'
    + '.tlp-act{flex:none;align-self:center;width:48px;height:48px;border:0;border-radius:12px;background:#3a281b;color:#f1e6d2;font-size:19px;cursor:pointer}'
    + '.tlp-b{display:block;width:100%;min-height:54px;margin-top:10px;border:0;border-radius:14px;background:#3a281b;color:#f1e6d2;font:700 18px -apple-system,system-ui,sans-serif;cursor:pointer}.tlp-b.go{background:#f5a524;color:#1b130e}.tlp-b.danger{background:#8f2430;color:#fff}'
    + '.tlm p{margin:8px 8px;color:#d9ccb4}.tlm p.tlp-why{color:#ffb15e;font-weight:700}'
    + '.tlp-in{width:100%;box-sizing:border-box;min-height:54px;padding:0 14px;border:2px solid #4a3524;border-radius:14px;background:#160e09;color:#f1e6d2;font:700 20px -apple-system,system-ui,sans-serif}'
    + '.tlp-btn:focus-visible,.tlp-pick:focus-visible,.tlp-act:focus-visible,.tlp-b:focus-visible,.tlp-in:focus-visible{outline:3px solid #f5a524;outline-offset:2px}';
  document.head.appendChild(css);

  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'tlp-btn'; btn.setAttribute('aria-haspopup', 'dialog');
  bar.insertBefore(btn, bar.firstChild);
  var face = function (n) { return '<span class="tlp-face" aria-hidden="true">' + esc((Array.from(n)[0] || '?').toUpperCase()) + '</span>'; };
  var back = null, view = null, from = null;          // view: { is: 'list' | 'name' | 'delete', id, why }
  function chip() { var n = P.name(); btn.innerHTML = face(n) + '<span>' + esc(n) + '</span>'; btn.setAttribute('aria-label', 'Playing as ' + n + '. Change or add profiles'); }
  function listed(g) { var t = g.map(titleOf); return t.length < 4 ? t.join(', ').replace(/, ([^,]*)$/, ' and $1') : t.slice(0, 2).join(', ') + ' and ' + (t.length - 2) + ' more'; }
  function has(id) { var g = P.played(id, ids); return g.length ? 'Has played ' + listed(g) : 'Nothing played yet'; }
  var synced = function () { var s = window.TLSync && window.TLSync.status(); return !!(s && s.linked); };

  function draw() {
    var box = back.firstChild, now = P.now(), all = P.list(), v = view, top = function (t) { return '<div class="tlm-top"><h2 id="tlp-h">' + t + '</h2><button type="button" class="tlm-x" aria-label="Close">\u2715</button></div>'; };
    var why = { blank: 'Type a name first.', taken: 'There is already a profile with that name.', full: 'This device has no room left. Delete saves or a profile you don\u2019t need first.' }[v.why];
    if (v.is === 'name') {
      box.innerHTML = top(v.id ? 'Rename ' + esc(P.name(v.id)) : 'New profile') + '<form><input class="tlp-in" maxlength="' + P.LONGEST + '" value="' + esc(v.text !== undefined ? v.text : v.id ? P.name(v.id) : '') + '" placeholder="Name" aria-label="Name" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done">'
        + (why ? '<p class="tlp-why" role="alert">' + why + '</p>' : v.id ? '' : '<p>A new profile starts every game fresh, with its own saves and records.</p>') + '<button class="tlp-b go" type="submit">' + (v.id ? 'Save the name' : 'Add and play as them') + '</button></form><button class="tlp-b" data-do="list">Cancel</button>';
      var i = box.querySelector('input'); i.focus(); i.select(); return;
    }
    if (v.is === 'delete') {
      var g = P.played(v.id, ids), n = esc(P.name(v.id));
      box.innerHTML = top('Delete ' + n + '?') + '<p>' + (g.length ? 'Everything ' + n + ' has is deleted: saves, campaigns, records and settings in ' + esc(g.map(titleOf).join(', ').replace(/, ([^,]*)$/, ' and $1')) + '.' : n + ' has nothing saved yet.') + '</p>'
        + '<p>' + (synced() ? 'Your saves sync, so it goes from your other devices too.' + (g.length ? ' For a while it can still be brought back: Menu, Sync saves, Restore an earlier save.' : '') : g.length ? 'This can\u2019t be undone.' : '') + '</p>'
        + (why ? '<p class="tlp-why" role="alert">' + why + '</p>' : '') + '<button class="tlp-b go" data-do="list">Keep ' + n + '</button><button class="tlp-b danger" data-do="gone">Delete ' + n + '</button>';
      box.querySelector('[data-do=list]').focus({ preventScroll: true }); return;
    }
    box.innerHTML = top('Who is playing?') + all.map(function (p) {
      var on = p.id === now;
      return '<div class="tlp-row"><button type="button" class="tlp-pick" data-id="' + p.id + '"' + (on ? ' aria-current="true"' : '') + '>' + face(p.name) + '<span>' + esc(p.name) + '<small>' + (on ? '<b>Playing now</b> \u00b7 ' : '') + esc(has(p.id)) + '</small></span></button>'
        + '<button type="button" class="tlp-act" data-do="name" data-id="' + p.id + '" aria-label="Rename ' + esc(p.name) + '">\u270e</button>' + (all.length > 1 ? '<button type="button" class="tlp-act" data-do="delete" data-id="' + p.id + '" aria-label="Delete ' + esc(p.name) + '">\u2715</button>' : '') + '</div>';
    }).join('') + '<button type="button" class="tlp-b" data-do="add">+ Add a profile</button><p>Each profile has its own saves and records in every version 2 game. Sound and text size are shared.</p>';
  }
  function show(v) { view = v; draw(); }
  function open() {
    if (back) return; from = document.activeElement; if (window.TLShelfMenu) window.TLShelfMenu.close();
    P.refresh(); chip();
    back = document.createElement('div'); back.className = 'tlm-back'; back.innerHTML = '<div class="tlm" role="dialog" aria-modal="true" aria-labelledby="tlp-h"></div>';
    document.body.appendChild(back); show({ is: 'list' });
    back.querySelector('.tlm-x').focus({ preventScroll: true });
    back.addEventListener('click', function (e) {
      if (e.target === back) return close();
      var b = e.target.closest('button'); if (!b) return;
      if (b.className === 'tlm-x') return close();
      if (b.className === 'tlp-pick') { P.use(b.dataset.id); chip(); return close(); }
      var d = b.dataset.do;
      if (d === 'list') show({ is: 'list' }); else if (d === 'add') show({ is: 'name' }); else if (d === 'name' || d === 'delete') show({ is: d, id: b.dataset.id });
      else if (d === 'gone') { var ok = P.remove(view.id, ids); chip(); if (window.TLSync && ok) window.TLSync.sync(); show(ok ? { is: 'list' } : { is: 'delete', id: view.id, why: 'full' }); }
    });
    back.addEventListener('submit', function (e) {
      e.preventDefault(); var text = back.querySelector('input').value, r = view.id ? P.rename(view.id, text) : P.add(text);
      if (!r.ok) return show({ is: 'name', id: view.id, text: text, why: r.why });
      if (view.id) { chip(); return show({ is: 'list' }); }
      P.use(r.id); chip(); close();
    });
  }
  function close() { if (!back) return; back.remove(); back = null; if (from && from.isConnected) from.focus({ preventScroll: true }); else btn.focus({ preventScroll: true }); }
  btn.addEventListener('click', open);
  document.addEventListener('keydown', function (e) {
    if (!back) return;
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;                                     // Tab stays inside while it is open
    var all = back.querySelectorAll('button, input'), last = all[all.length - 1], now = document.activeElement;
    if (e.shiftKey && now === all[0]) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && now === last) { e.preventDefault(); all[0].focus(); }
  });
  // changed by another tab, or by another device (syncing puts them in place here), or while this page was away
  var seen = '';
  function again() { P.refresh(); var s = JSON.stringify([P.now(), P.list()]); if (s === seen) return; seen = s; chip(); if (window.TLShelfMenu && window.TLShelfMenu.redraw) window.TLShelfMenu.redraw(); if (back && view.is === 'list') draw(); }
  addEventListener('storage', again); addEventListener('pageshow', again); document.addEventListener('visibilitychange', again);
  if (window.TLSync) window.TLSync.onChange(again);
  again();
  if (window.TLShelfMenu && window.TLShelfMenu.add) window.TLShelfMenu.add({ icon: '\ud83d\udc64', name: 'Profiles', what: function () { var n = P.list().length; return esc('Playing as ' + P.name() + (n > 1 ? ' \u00b7 ' + n + ' profiles' : '')); }, run: open });
  window.TLShelfProfiles = { open: open, close: close };
})();
