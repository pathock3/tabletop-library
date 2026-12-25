/* =====================================================================
   Stackjack: its own screens on the engine (engine/look.js). These are the v1 screens themselves (look-ui.js: v1's ui
   script with the short list of changes in look-ui.patches.json that connect it to the engine), in v1's stylesheet
   (look.css.js, byte for byte): the main menu with its fan of cards and chips, the table with your line and the other
   players', the cards and decks, the leaderboard, the round results, the draft, the end, How to Play, the tips, the log,
   Settings and the menu.
   The engine runs the rest: the rules (the old game's own, in game.js), Undo, saving (Continue), online play, watching
   and the menu's engine rows (TL.menu). The computer players are played by this screen, each on its turn
   (by the host's screen, online); a card drawn flies in from its deck (TL.motion).
   ===================================================================== */
(function (root) {
  'use strict';
  const NS = TL.store('stackjack').prefix + 'look-', OLD = 'tabletop-library-stackjack-';
  // once: the tips already seen in the old game come along (its keys are only read)
  const carryOld = () => TL.saves.carry('stackjack', 'look-carried', [['look-tips', OLD + 'tips']]);
  const drives = () => { const S = root.TL && TL.table && TL.table.state && TL.table.state.session; return !S || S.role === 'host'; };

  let api = null, tableUI = null, frontEl = null, frontUI = null, frontCtx = null, resolveFront = null, sending = 0, last = '', starting = false;
  const play = mv => { if (!api) return { ok: false, error: 'not now' }; sending++; try { return api.play(mv); } finally { sending--; } };
  // is there a game to carry on with (on the table: the one being played; on the front screen: the engine's saved game, unless it is over)
  function saved() {
    if (!resolveFront) return !!(tableUI && tableUI.ui.s && tableUI.ui.s.phase !== 'over');
    if (!frontCtx || !frontCtx.saved) return false;
    try { const x = JSON.parse(frontCtx.store.get('game')); return !!(x && x.state && x.state.g && x.state.g.phase !== 'over'); } catch (e) { return false; }
  }
  const host = el => ({
    ns: NS, drives, saved,
    app: () => el,
    act: (p, id) => play({ move: 'act', args: { p, id } }),
    answer: id => play({ move: 'answer', args: { id } }),
    start(o, seed) {
      if (resolveFront) { const r = resolveFront; resolveFront = null; starting = true; r({ action: 'new', players: [{ kind: 'human', name: 'You' }], options: o, seed: seed >>> 0 }); return 'front'; }
      starting = true; if (api) api.again(); return 'again';
    },
    resume() { if (resolveFront) { const r = resolveFront; resolveFront = null; r({ action: 'continue' }); } },
    home() { if (resolveFront) return 'front'; if (tableUI) tableUI.stop(); if (api) api.home(); return 'table'; },
    engineMenu(item) { if (api) api.menu(item); },
    settings: after => TL.settings.open(after),
  });

  const look = {
    // v1's stylesheet, plus the player whose turn it is (turns go around the table since Dec 24): their panel lit in their own colour
    css: (typeof StackjackLookCSS === 'string' ? StackjackLookCSS : '') + '\n.pnl.turn { background: rgba(255,255,255,.07); box-shadow: 0 0 0 2px var(--pc, #888), 0 0 22px 4px color-mix(in srgb, var(--pc, #888) 55%, transparent); }\n.pnl.turn .phead b::after { content: " · turn"; font-weight: 600; opacity: .8; }',
    tips: false, sounds: false, endSounds: false,
    settings: [{ use: 'again', note: 'As if it were your first game', run: () => { try { localStorage.removeItem(NS + 'tips'); } catch (e) { /* fine */ } } }, 'speed', 'text', 'lang'],
    resets: [{ id: 'game', keys: ['look-save'] }, { id: 'tips', keys: ['look-tips'] }],
    mount(R, a) {
      api = a; carryOld();
      R.innerHTML = '<div id="app"></div>';
      tableUI = StackjackV1UI(host(R.firstChild));
    },
    render(frame, a) {
      api = a;
      const g = frame.view && frame.view.g; if (!g) return;
      const text = JSON.stringify(g); if (text === last) return;
      const fresh = !sending; last = text;
      tableUI.setGame(StackjackGame.decode({ g: JSON.parse(text) }).g, fresh);          // (each card one object again, as the old rules keep them)
      if (fresh) { if (starting) { starting = false; tableUI.started(); } tableUI.render(); }          // (the screen draws its own moves itself)
    },
    // the v1 main menu: Continue, New Game, How to Play, Settings
    start(F, ctx) {
      carryOld(); frontCtx = ctx; if (tableUI) tableUI.stop();
      return new Promise(resolve => {
        resolveFront = c => { resolveFront = null; resolve(c); };
        if (!frontEl) { frontEl = F.ownerDocument.createElement('div'); frontEl.id = 'app'; frontUI = StackjackV1UI(host(frontEl)); }
        F.appendChild(frontEl); last = '';
        frontUI.front();
      });
    },
  };
  root.StackjackLook = look;
})(typeof window !== 'undefined' ? window : globalThis);
