/* =====================================================================
   TL SHELVES: which games stand on which shelf of the library, and in what order. The button and the panel to choose with: offline/sort-shelf.js. The page
   (index.html) draws the bookcase; this decides what goes on it. Everything about a game is in the page's LIBRARY block:
     shelves  [[id, heading], …]   from top to bottom; it runs over as many wooden shelves as its games need, and shows only when it has some. '': no heading
     order    [game ids]           Patrick's own order. With one, 'order' can be chosen and is what everybody starts with; a game not in it comes after, A to Z
     tags     [[id, word], …]      the kinds of games to filter by, in the panel's order (one is there once a game has it)
     sorts    [[id, words], …]     'order', 'az', 'newest' (by `added`), 'fresh' (what this profile has not played first)
     games    each with shelf: its shelf's id, tags: at most three, added: 'YYYY-MM-DD', the day it came to the library
   An order goes for every shelf by itself, so works in progress stay at the bottom however they are sorted.

   Several filters can be on at once (Patrick, January 1, 2027: "So you can see which games are dice and a campaign, or you can see which games are
   gold and have cards"). A game has to have every tag that is on, and one of the boxes that are on, since it has only one box: regular, gold or platinum.

     TL.shelves.arrange(L, games, { tags, boxes, sort, played, tier })   -> [{ id, title, games }], the shelves that have any. tags, boxes: lists of ids; played: a Set of ids;
                                   tier: game id -> '' | 'gold' | 'platinum', the box this profile has of it
     TL.shelves.BOXES              [[id, word], …]: 'regular' (neither gold nor Midnight yet), 'gold', 'platinum' (Midnight on the screen)
     TL.shelves.choice(L, games)   -> { tags, boxes, sort } as chosen: the sort is kept for each profile, the filters until the library is closed (so coming
                                   back from a game shows the same boxes). What no longer exists counts as not chosen
     TL.shelves.choose({ tags, boxes, sort })          any of them; the others stay
     TL.shelves.toggle(choice, 'tags' or 'boxes', id)  -> what to choose to put that filter on, or to take it off
     TL.shelves.NO_FILTER          what to choose to take them all off
     TL.shelves.empty(L, games, c) -> 'tags:dice', 'boxes:gold', …: the filters that are not on and no game would be left with. c: as for arrange
     TL.shelves.on(L, choice)      while a filter is on: the board over the first heading, as HTML, with a button for each that takes it off (.tls-off, data-tags or data-boxes) and, for two or more, one that takes off all (data-all)
     TL.shelves.nobody(L, choice)  the empty shelf for when no game is left, as HTML: it says so, with a button that shows every game again (data-all)
     TL.shelves.css
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const az = (a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base', ignorePunctuation: true });
  const sortsOf = L => L.sorts.filter(([id]) => id !== 'order' || (L.order || []).length);
  const tagsOf = (L, games) => L.tags.filter(([id]) => games.some(g => (g.tags || []).includes(id)));

  function arrange(L, games, { tags = [], boxes = [], sort, played, tier } = {}) {
    const place = g => { const i = (L.order || []).indexOf(g.id); return i < 0 ? 1e6 : i; }, seen = g => (played && played.has(g.id) ? 1 : 0);
    const by = { order: (a, b) => place(a) - place(b), newest: (a, b) => (a.added < b.added ? 1 : a.added > b.added ? -1 : 0), fresh: (a, b) => seen(a) - seen(b) }[sort] || (() => 0);
    const on = games.filter(g => tags.every(t => (g.tags || []).includes(t)) && (!boxes.length || boxes.includes((tier && tier(g.id)) || 'regular'))).sort((a, b) => by(a, b) || az(a, b));
    return L.shelves.map(([id, title]) => ({ id, title, games: on.filter(g => g.shelf === id) })).filter(s => s.games.length);
  }

  const BOXES = [['regular', 'Regular'], ['gold', 'Gold'], ['platinum', 'Midnight']], NO_FILTER = { tags: [], boxes: [] };
  const toggle = (c, kind, id) => ({ [kind]: c[kind].includes(id) ? c[kind].filter(x => x !== id) : c[kind].concat(id) });
  const empty = (L, games, c) => [['tags', tagsOf(L, games)], ['boxes', BOXES]].flatMap(([kind, list]) => list.map(x => x[0]).filter(id => !c[kind].includes(id)
    && !arrange(L, games, Object.assign({}, c, { [kind]: kind === 'tags' ? c.tags.concat(id) : [id] })).length).map(id => kind + ':' + id));

  const KEPT = 'tl-shelf-filter', mine = () => TL.store('library');
  let held = '';
  const kept = () => { let t = held; try { t = root.sessionStorage.getItem(KEPT) || ''; } catch (e) { /* as held */ } try { return JSON.parse(t) || {}; } catch (e) { return {}; } };
  function choice(L, games) {
    const some = (list, ids) => list.map(x => x[0]).filter(id => Array.isArray(ids) && ids.includes(id)), sorts = sortsOf(L), sort = mine().get('sort'), f = kept();
    return { tags: some(tagsOf(L, games), f.tags), boxes: some(BOXES, f.boxes), sort: sorts.some(x => x[0] === sort) ? sort : sorts[0][0] };
  }
  function choose(c) {
    if ('sort' in c) mine().set('sort', c.sort);
    if ('tags' in c || 'boxes' in c) { const f = kept(); held = JSON.stringify({ tags: c.tags || f.tags || [], boxes: c.boxes || f.boxes || [] }); try { root.sessionStorage.setItem(KEPT, held); } catch (e) { /* no storage: it holds until the page closes */ } }
  }

  const css = `.tls-on { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; padding: 10px 10px 12px; } .tls-on span { display: flex; align-items: center; gap: 10px; } .tls-on i { color: #f3e4cb; font: italic 17px Georgia, serif; }
.tls-off { display: flex; align-items: center; gap: 14px; min-height: 48px; padding: 0 18px 0 22px; border: 1.5px solid #fff6e4; border-radius: 14px; background: #f3e4cb; color: #2a130b; font: 700 19px -apple-system, system-ui, sans-serif; cursor: pointer; touch-action: manipulation; } .tls-off svg { width: 16px; height: 16px; }
.tls-off:focus-visible { outline: 3px solid #f5a524; outline-offset: 2px; }
.tls-off.all { padding: 0 18px; border-color: #c08a63; background: #2a130b; color: #f3e4cb; }
@media (max-width: 600px) { .tls-on { gap: 8px; } .tls-off { gap: 10px; padding: 0 12px 0 14px; font-size: 17px; } .tls-off.all { padding: 0 14px; } .tls-off svg { width: 14px; height: 14px; } }
.shelf.tls-none { flex-direction: column; align-items: center; gap: 20px; padding: 0 20px calc(60px * var(--k)); } .tls-none p { position: relative; z-index: 1; margin: 0; text-align: center; font: 700 26px/1.25 Georgia, serif; color: #f3e4cb; } .tls-none .tls-off { position: relative; z-index: 1; min-height: 54px; padding: 0 24px; }`;
  const X = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M2.5 2.5l11 11M13.5 2.5l-11 11"/></svg>';
  function on(L, c) {
    const off = (kind, id, word) => `<button type="button" class="tls-off" data-${kind}="${esc(id)}" aria-label="${esc(word)}: take this filter off">${esc(word)}${X}</button>`, words = list => id => list.find(x => x[0] === id)[1];
    const all = c.tags.map(id => off('tags', id, words(L.tags)(id))).concat(c.boxes.length ? c.boxes.map((id, i) => (i ? '<span><i>or</i>' : '') + off('boxes', id, words(BOXES)(id) + ' box') + (i ? '</span>' : '')).join('') : []);
    return all.length ? `<div class="tls-on board" role="group" aria-label="Filters">${all.join('')}${c.tags.length + c.boxes.length > 1 ? '<button type="button" class="tls-off all" data-all>Clear all</button>' : ''}</div>` : '';
  }
  function nobody(L, c) {
    const only = !c.tags.length && c.boxes.length === 1 && c.boxes[0];          // (one kind of box alone: say how that is)
    return `<div class="shelf tls-none"><p role="status">${only === 'regular' ? 'No regular boxes left.' : only ? `No ${only} boxes yet.` : 'No games match these filters.'}</p><button type="button" class="tls-off" data-all>Show every game</button></div>`;
  }
  TL.shelves = { arrange, choice, choose, toggle, empty, on, nobody, css, tagsOf, sortsOf, BOXES, NO_FILTER };
})(typeof window !== 'undefined' ? window : globalThis);
