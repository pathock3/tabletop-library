/* =====================================================================
   Memorize Pi: its screens on the engine (engine/look.js). The grid is the engine's front screen; a row and the Gauntlet are its
   table. What is kept for good (rows cleared, best run) is look-progress: it goes into each new game and is written back whenever
   a move changes it.
   ===================================================================== */
(function (root) {
  'use strict';
  const NS = TL.store('memorize-pi').prefix + 'look-', KEY = NS + 'progress';
  const progress = {
    get() { let x = null; try { x = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* none, or no storage */ } return Engine.cleanProgress(x); },
    keep(p) { const t = JSON.stringify(p); try { if (localStorage.getItem(KEY) !== t) localStorage.setItem(KEY, t); } catch (e) { /* no storage */ } },
    wipe() { try { localStorage.removeItem(KEY); } catch (e) { /* no storage */ } },
  };
  let api = null, table = null, resolveFront = null;
  const reducedQ = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const host = {
    progress,
    // from the grid: a row, or the Gauntlet
    open(options) { if (resolveFront) resolveFront({ action: 'new', players: [{ kind: 'human', name: 'You' }], options: Object.assign({ progress: progress.get() }, options) }); },
    play(move, i) { return api ? api.play({ move, args: i === undefined ? {} : { i } }) : { ok: false }; },
    home() { if (table) table.leave(); if (api) api.home(); },
    settings: () => TL.settings.open(),
    still: () => !!(reducedQ && reducedQ.matches) || TL.settings.values.speed < 0.1,
  };
  root.MemorizePiLook = {
    css: typeof MemorizePiLookCSS === 'string' ? MemorizePiLookCSS : '',
    tips: false, sounds: false, endSounds: false, frontMove: false,
    settings: ['speed', 'text', 'lang'],
    resets: [{ id: 'game', label: 'The row or run on the table' }, { id: 'progress', label: 'Progress', note: 'Rows cleared and the best Gauntlet', keys: ['look-progress'], with: ['game'] }],
    mount(R, a) { api = a; R.innerHTML = '<div class="pi"></div>'; table = MemorizePiUI(host, R.firstChild); },
    render(frame, a) { api = a; const s = frame.view && frame.view.s; if (!s) return; progress.keep(s.progress); table.show(JSON.parse(JSON.stringify(s))); },
    start(F) {
      if (table) table.leave();
      return new Promise(resolve => {
        resolveFront = c => { resolveFront = null; resolve(c); };
        F.innerHTML = '<div class="pi"></div>'; MemorizePiUI(host, F.firstChild).grid();
      });
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
