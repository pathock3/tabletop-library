/* =====================================================================
   TL SHELVES: which games stand on which shelf of the library, in what order, and the row of buttons that says so. The page
   (index.html) draws the bookcase; this decides what goes on it. Everything about a game is in the page's LIBRARY block:
     shelves  [[id, heading], …]   from top to bottom; a heading runs over as many wooden shelves as its games need, and shows only when it has some.
              [id, heading, first]: `first` is its heading while it is the top one (there are no More Games without others above them)
     picks    [game ids]           these stand on the shelf called 'picks', whatever their own `shelf` says
     order    [game ids]           Patrick's own order. With one, 'order' can be chosen and is what everybody starts with; a game not in it comes after, A to Z
     tags     [[id, word], …]      the kinds of games, as the buttons show them (one is there once a game has it)
     sorts    [[id, words], …]     'order', 'az', 'newest' (by `added`), 'fresh' (what this profile has not played first)
     games    each with shelf: its shelf's id, tags: at most three, added: 'YYYY-MM-DD', the day it came to the library
   An order goes for every shelf by itself, so works in progress stay at the bottom however they are sorted.

     TL.shelves.arrange(L, games, { tag, sort, played })   -> [{ id, title, games }], the shelves that have any. played: a Set of ids
     TL.shelves.choice(L, games)   -> { tag, sort } as chosen: the sort is kept for each profile, the tag until the library is closed (so coming
                                   back from a game shows the same boxes). What no longer exists counts as not chosen
     TL.shelves.choose({ tag } or { sort })
     TL.shelves.bar(L, games, choice)     the row, as HTML: the sort, then a button for each tag      .show(el, choice)  the same row after another choice
     TL.shelves.listen(el, fn)     fn({ tag } or { sort }) when one is tapped
     TL.shelves.css                on a wide screen the sort stands at the top left, across from the Menu; on a phone it is the first in the row, which slides
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const az = (a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base', ignorePunctuation: true });
  const shelfOf = (L, g) => ((L.picks || []).includes(g.id) ? 'picks' : g.shelf);
  const sortsOf = L => L.sorts.filter(([id]) => id !== 'order' || (L.order || []).length);
  const tagsOf = (L, games) => L.tags.filter(([id]) => games.some(g => (g.tags || []).includes(id)));

  function arrange(L, games, { tag, sort, played } = {}) {
    const place = g => { const i = (L.order || []).indexOf(g.id); return i < 0 ? 1e6 : i; }, seen = g => (played && played.has(g.id) ? 1 : 0);
    const by = { order: (a, b) => place(a) - place(b), newest: (a, b) => (a.added < b.added ? 1 : a.added > b.added ? -1 : 0), fresh: (a, b) => seen(a) - seen(b) }[sort] || (() => 0);
    const on = games.filter(g => !tag || (g.tags || []).includes(tag)).sort((a, b) => by(a, b) || az(a, b));
    return L.shelves.map(([id, title, first]) => ({ id, title, first, games: on.filter(g => shelfOf(L, g) === id) })).filter(s => s.games.length).map(({ id, title, first, games: list }, i) => ({ id, title: (!i && first) || title, games: list }));
  }

  const TAG = 'tl-shelf-tag', mine = () => TL.store('library');
  let held = '';
  const kept = () => { try { return root.sessionStorage.getItem(TAG) || ''; } catch (e) { return held; } };
  function choice(L, games) {
    const has = (list, id) => list.some(x => x[0] === id), sorts = sortsOf(L), sort = mine().get('sort'), tag = kept();
    return { tag: has(tagsOf(L, games), tag) ? tag : '', sort: has(sorts, sort) ? sort : sorts[0][0] };
  }
  function choose(c) {
    if ('sort' in c) mine().set('sort', c.sort);
    if ('tag' in c) { held = c.tag; try { root.sessionStorage.setItem(TAG, c.tag); } catch (e) { /* no storage: it holds until the page closes */ } }
  }

  const css = `.tls-bar { display: flex; align-items: center; gap: 8px; overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; } .tls-bar::-webkit-scrollbar { display: none; }
.tls-tags { flex: 1 0 auto; display: flex; justify-content: center; gap: 6px; }
.tls-tag, .tls-sort select { font: 700 16px -apple-system, system-ui, sans-serif; color: #f3e4cb; border: 1.5px solid #6b4029; background: #2a130b; cursor: pointer; touch-action: manipulation; }
.tls-tag { flex: 0 1 auto; min-height: 44px; padding: 0 12px; border-radius: 12px; white-space: nowrap; } .tls-tag[aria-pressed=true] { background: #f3e4cb; border-color: #fff6e4; color: #2a130b; }
.tls-sort { flex: none; position: relative; display: block; } .tls-sort svg { position: absolute; left: 12px; top: 50%; width: 20px; height: 20px; margin-top: -10px; pointer-events: none; }
.tls-sort select { -webkit-appearance: none; appearance: none; field-sizing: content; display: block; margin: 0; min-height: 44px; padding: 0 14px 0 38px; border-radius: 12px; } .tls-sort option { background: #2a130b; color: #f3e4cb; }
.tls-tag:focus-visible, .tls-sort select:focus-visible { outline: 3px solid #f5a524; outline-offset: 2px; }
@media (min-width: 600px) { .tls-sort { position: absolute; z-index: 6; left: 0; top: -64px; } .tls-sort svg { left: 18px; } .tls-sort select { min-height: 56px; padding: 0 20px 0 48px; border-radius: 16px; font-size: 18px; box-shadow: 0 3px 7px rgba(0,0,0,.28); } }
@media (min-width: 1000px) { .tls-tags { gap: 10px; } .tls-tag { padding: 0 22px; font-size: 18px; } }`;
  const arrows = '<svg viewBox="0 0 20 20" fill="none" stroke="#f3e4cb" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 17V3M2.5 6.5 6 3l3.5 3.5M14 3v14M10.5 13.5 14 17l3.5-3.5"/></svg>';
  const button = c => ([id, word]) => `<button type="button" class="tls-tag" data-tag="${esc(id)}" aria-pressed="${c.tag === id}">${esc(word)}</button>`;
  const bar = (L, games, c) => `<label class="tls-sort">${arrows}<select aria-label="Sort the games">${sortsOf(L).map(([id, words]) => `<option value="${esc(id)}"${c.sort === id ? ' selected' : ''}>${esc(words)}</option>`).join('')}</select></label>`
    + `<div class="tls-tags" role="group" aria-label="Show">${[['', 'All']].concat(tagsOf(L, games)).map(button(c)).join('')}</div>`;
  function show(el, c) { for (const b of el.querySelectorAll('.tls-tag')) b.setAttribute('aria-pressed', String(b.dataset.tag === c.tag)); el.querySelector('select').value = c.sort; }
  function listen(el, fn) {
    el.addEventListener('click', e => { const b = e.target.closest('.tls-tag'); if (b) fn({ tag: b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.tag }); });          // (the one that is on, tapped again: every game)
    el.addEventListener('change', e => { if (e.target.closest('.tls-sort')) fn({ sort: e.target.value }); });
  }
  TL.shelves = { arrange, choice, choose, bar, show, listen, css, shelfOf, tagsOf, sortsOf };
})(typeof window !== 'undefined' ? window : globalThis);
