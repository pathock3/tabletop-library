/* =====================================================================
   TL SHELVES: which games stand on which shelf of the library, and in what order. The button and the panel to choose with: offline/sort-shelf.js. The page
   (index.html) draws the bookcase; this decides what goes on it. Everything about a game is in the page's LIBRARY block:
     shelves  [[id, heading], …]   from top to bottom; it runs over as many wooden shelves as its games need, and shows only when it has some. '': no heading
     order    [game ids]           Patrick's own order. With one, 'order' can be chosen and is what everybody starts with; a game not in it comes after, A to Z
     tags     [[id, word], …]      the kinds of games one can be shown alone, in the panel's order (one is there once a game has it)
     sorts    [[id, words], …]     'order', 'az', 'newest' (by `added`), 'fresh' (what this profile has not played first)
     games    each with shelf: its shelf's id, tags: at most three, added: 'YYYY-MM-DD', the day it came to the library
   An order goes for every shelf by itself, so works in progress stay at the bottom however they are sorted.

     TL.shelves.arrange(L, games, { tag, sort, played })   -> [{ id, title, games }], the shelves that have any. played: a Set of ids
     TL.shelves.choice(L, games)   -> { tag, sort } as chosen: the sort is kept for each profile, the tag until the library is closed (so coming
                                   back from a game shows the same boxes). What no longer exists counts as not chosen
     TL.shelves.choose({ tag } or { sort })
     TL.shelves.on(L, choice)      while a tag is on: the board over the first heading that says which, as HTML; a tap on it (.tls-off) shows every game again
     TL.shelves.css
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const az = (a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base', ignorePunctuation: true });
  const sortsOf = L => L.sorts.filter(([id]) => id !== 'order' || (L.order || []).length);
  const tagsOf = (L, games) => L.tags.filter(([id]) => games.some(g => (g.tags || []).includes(id)));

  function arrange(L, games, { tag, sort, played } = {}) {
    const place = g => { const i = (L.order || []).indexOf(g.id); return i < 0 ? 1e6 : i; }, seen = g => (played && played.has(g.id) ? 1 : 0);
    const by = { order: (a, b) => place(a) - place(b), newest: (a, b) => (a.added < b.added ? 1 : a.added > b.added ? -1 : 0), fresh: (a, b) => seen(a) - seen(b) }[sort] || (() => 0);
    const on = games.filter(g => !tag || (g.tags || []).includes(tag)).sort((a, b) => by(a, b) || az(a, b));
    return L.shelves.map(([id, title]) => ({ id, title, games: on.filter(g => g.shelf === id) })).filter(s => s.games.length);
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

  const css = `.tls-on { display: flex; justify-content: center; padding: 10px 10px 12px; }
.tls-off { display: flex; align-items: center; gap: 14px; min-height: 48px; padding: 0 18px 0 22px; border: 1.5px solid #fff6e4; border-radius: 14px; background: #f3e4cb; color: #2a130b; font: 700 19px -apple-system, system-ui, sans-serif; cursor: pointer; touch-action: manipulation; } .tls-off svg { width: 16px; height: 16px; }
.tls-off:focus-visible { outline: 3px solid #f5a524; outline-offset: 2px; }`;
  const on = (L, c) => { const t = L.tags.find(x => x[0] === c.tag); return t ? `<div class="tls-on board"><button type="button" class="tls-off" aria-label="${esc(t[1])}: show every game again">${esc(t[1])}<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M2.5 2.5l11 11M13.5 2.5l-11 11"/></svg></button></div>` : ''; };
  TL.shelves = { arrange, choice, choose, on, css, tagsOf, sortsOf };
})(typeof window !== 'undefined' ? window : globalThis);
