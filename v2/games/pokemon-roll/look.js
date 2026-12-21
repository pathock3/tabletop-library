/* =====================================================================
   Pokémon Roll!: its own screens on the engine (engine/look.js). These are the v1 screens themselves (look-ui.js: v1's
   ui script with the short list of changes in look-ui.patches.json that connect it to the engine), in v1's stylesheet
   (look.css.js, byte for byte): the main menu with the map dealt out under the title, Professor Oak and the starters,
   the five saved games, the map with its scenes, the battle table with the trainers, the cards, the dice and the
   round played back card by card, the catch with the Poké Ball, the results, the Champion screen, the Pokédex, the Hall
   of Fame, How to Play and Settings.
   The engine runs the rest: the rules (the old game's own, in game.js), the other side, Undo, saving (the five slots),
   online play and its menu (Menu → Undo, online play and more).
   ===================================================================== */
(function (root) {
  'use strict';
  const STORE = 'tl2-pokemon-roll-', NS = STORE + 'look-';
  const clone = x => JSON.parse(JSON.stringify(x));
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable: fine */ } };

  // once: the Pokédex, the Hall of Fame, the records and the settings already made come along (copied from the earlier /v2/ page, else
  // from the old game; those keys are only read)
  function carryOld() {
    if (lsGet(NS + 'carried')) return;
    for (const k of ['dex', 'hof', 'scores', 'trainers-seen', 'dexfound2', 'dexcards', 'dexshiny', 'dexcaught', 'tips', 'set']) { const v = lsGet(STORE + k) !== null ? lsGet(STORE + k) : lsGet('pokemon-roll-' + k); if (v !== null && lsGet(NS + k) === null) lsSet(NS + k, v); }
    lsSet(NS + 'carried', '1');
  }

  // v1 painted its wooden table on the page itself; here it goes on the look's own place
  const woodCSS = () => { const m = /(^|\})\s*html\{([^}]*background-image[^}]*)\}/.exec(root.PokemonRollLookCSS || ''); return m ? `.tl-look[data-game="pokemon-roll"],.tl-look-front.pr-front{${m[2]}}` : ''; };

  let V = null, api = null, tableApp = null, frontApp = null, curApp = null, frontCtx = null, resolveFront = null, ending = null, sending = 0, lastG = '';
  const play = mv => { if (!api) return { ok: false, error: 'not now' }; sending++; try { return api.play(mv); } finally { sending--; } };
  const slotText = k => { try { return frontCtx && frontCtx.slots ? frontCtx.slots.get(k) : null; } catch (e) { return null; } };
  // a slot's game as the v1 list shows it: the old game's own state, with its slot (0 to 4) and when it was last played
  function slotGame(k) {
    const t = slotText(k); if (!t) return null;
    try { const x = JSON.parse(t), g = x && x.state && x.state.g; if (!g || g.v !== GAME_DATA.version || g.phase === 'start') return null; const at = +(lsGet(NS + 'at:' + k) || 0); return Object.assign({}, g, { slot: k - 1, at: at || null }); } catch (e) { return null; }
  }
  const nSlots = () => (frontCtx && frontCtx.slots ? frontCtx.slots.n : 5);
  const H = {
    ns: NS, store: STORE,
    app: () => curApp,
    // taps on the engine's own buttons and sheets are not the game's
    owns: t => !!t && !(t.closest && t.closest('.sh, .tl-dock, .tl-block, .tl-scrim, .tl-toast, .tl-look-choose')),
    act: a => play({ move: 'act', args: { a } }),
    their: () => play({ move: 'their' }).ok,
    move: (name, args) => play({ move: name, args: args || {} }),
    saves() { const out = []; for (let k = 1; k <= nSlots(); k++) { const g = slotGame(k); if (g) out.push(g); } return out; },
    freeSlot() { for (let k = 1; k <= nSlots(); k++) if (!slotGame(k)) return k - 1; return -1; },
    del(i) { if (frontCtx && frontCtx.slots) frontCtx.slots.del(i + 1); },
    load(i) { if (!resolveFront) return; if (frontCtx.slots) frontCtx.slots.use(i + 1); resolveFront({ action: 'continue' }); },
    start(o) {
      if (!resolveFront) return;
      const k = H.freeSlot(); if (k < 0) return;
      if (frontCtx.slots) frontCtx.slots.use(k + 1);
      resolveFront({ action: 'new', players: [{ kind: 'human', name: 'You' }], options: { ai: o.ai, starter: o.starter }, seed: o.seed || undefined });
    },
    home() { if (ending) { const e = ending; ending = null; e('home'); return; } if (api) api.home(); },
    keepgoing() { const r = play({ move: 'keepgoing' }); if (ending && r.ok) { const e = ending; ending = null; e('stay'); } },
    engineMenu() { if (api) api.menu(); },
    recKey: g => (g.seed | 0) + ':' + g.turn + ':' + (g.res && g.res.node),
  };
  const ui = () => { if (!V) { carryOld(); V = root.PokemonRollV1UI(H); } return V; };
  const slotNow = () => (frontCtx && frontCtx.slots ? frontCtx.slots.current() : 1);

  const look = {
    css: (root.PokemonRollLookCSS || '') + '\n' + woodCSS(),
    tips: false, autoMoves: false, sounds: false, endSounds: false,
    mount(R, a) {
      api = a;
      R.innerHTML = '<div id="app"></div>'; tableApp = R.firstChild;
    },
    render(frame, a) {
      api = a;
      const g = frame.view && frame.view.g; if (!g) return;
      const text = JSON.stringify(g), changed = text !== lastG, fresh = changed && !sending;          // a move from elsewhere (Undo, a saved game, online play): the screen's own choices start afresh
      lastG = text;
      if (frontApp) { frontApp.innerHTML = ''; frontApp = null; }
      curApp = tableApp; const v = ui(); v.setApp(tableApp);
      v.setGame(clone(g), { fresh: fresh || v.screen !== 'play' });
      lsSet(NS + 'at:' + slotNow(), String(Date.now()));
      v.render();
      if (fresh) setTimeout(() => { if (curApp === tableApp) v.drive(); }, 0);          // (the other side carries on if it was its turn)
    },
    // the v1 main menu: Continue (or the saved games), New Game with Professor Oak and the starters, More (How to Play, the Hall of Fame, the Pokédex, Settings)
    start(F, ctx) {
      frontCtx = ctx; F.classList.add('pr-front');
      if (tableApp) tableApp.innerHTML = '';          // (the table is out of sight: nothing of it is left for the menu to find)
      return new Promise(resolve => {
        resolveFront = c => { resolveFront = null; resolve(c); };
        F.innerHTML = '<div id="app"></div>'; frontApp = F.firstChild; curApp = frontApp; lastG = '';
        const v = ui(); v.setApp(frontApp); v.setGame(null); v.screen = 'menu'; v.resetSel(); v.render();
      });
    },
    // becoming Champion: v1's Champion screen (Keep playing, or the main menu)
    end(R, text, ctx) {
      return new Promise(resolve => { ending = resolve; if (V) V.render(); });
    },
  };
  root.PokemonRollLook = look;
})(typeof window !== 'undefined' ? window : globalThis);
