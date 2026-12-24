/* =====================================================================
   OMG Babies!: its own screens on the engine (engine/look.js). These are the v1 screens themselves (look-ui.js: v1's ui
   script with the short list of changes in look-ui.patches.json that connect it to the engine), in v1's stylesheet
   (look.css.js, byte for byte): the main menu with the bouncing babies and its settings, the home with its babies,
   Poop and Energy, the morning tiles, the afternoon dice and Goals, the night table, the recap of the computer parents'
   turns, the final scores, How to play and the menu.
   The engine runs the rest: the rules (the old game's own, in game.js), Undo, saving, online play, watching and its menu
   (Menu → Undo, online play and more).
   ===================================================================== */
(function (root) {
  'use strict';
  const NS = 'tl2-omg-babies-look-';
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable: fine */ } };
  // once: the settings already chosen in the old game come along (its key is only read)
  function carryOld() { if (lsGet(NS + 'carried')) return; const v = lsGet('omgbabies-settings'); if (v !== null && lsGet(NS + 'settings') === null) lsSet(NS + 'settings', v); lsSet(NS + 'carried', '1'); }

  // v1 painted its pastel nursery on the page itself (body::before); here it goes on the look's own places
  const paperCSS = () => { const m = /body::before\s*\{[^}]*?background:\s*([^;]*);/.exec(typeof OmgBabiesLookCSS === "string" ? OmgBabiesLookCSS : ""); return m ? `.tl-look[data-game="omg-babies"],.tl-look-front.ob-front{background:${m[1]};}` : ''; };

  // the engine's seats: you, then the computer parents with the old game's names (a friend online can take one over)
  function playersFor(settings) {
    const c = Engine.cleanSettings(settings || {}), D = GAME_DATA, level = { easy: 'easy', normal: 'medium', hard: 'hard' }[c.level] || 'medium';
    return [{ kind: 'human', name: 'You' }].concat(Array.from({ length: c.bots }, (_, k) => ({ kind: 'bot', level, name: D.names[k % D.names.length] })));
  }
  const seen = {};          // the recaps already shown at this screen (a recap is shown when it comes round to your turn)
  let api = null, table = null, tableUI = null, front = null, frontCtx = null, resolveFront = null, ending = null, sending = 0, last = '', recap = [];
  const play = mv => { if (!api) return { ok: false, error: 'not now' }; sending++; try { return api.play(mv); } finally { sending--; } };
  const host = el => ({
    ns: NS,
    app: () => el,
    act: a => play({ move: 'act', args: { a } }),
    recap: () => recap.slice(),
    // Continue on the main menu: the game the engine kept, unless it is over
    canContinue: () => { if (!resolveFront || !frontCtx || !frontCtx.savedGame) return false; const x = frontCtx.savedGame(); return !!(x && !x.over); },
    resume() { if (resolveFront) { const r = resolveFront; resolveFront = null; r({ action: 'continue' }); } },
    // Start the day! from the main menu, Play again at the end, New game from the menu: always with the menu's settings
    start(settings) {
      const options = { settings: JSON.parse(JSON.stringify(settings || {})) };
      if (resolveFront) { const r = resolveFront; resolveFront = null; r({ action: 'new', players: playersFor(options.settings), options }); return; }
      if (ending) { const e = ending; ending = null; e({ action: 'new', options }); return; }
      if (api) api.again();
    },
    home() { if (ending) { const e = ending; ending = null; e('home'); return; } if (api) api.home(); },
    engineMenu() { if (api) api.menu(); },
  });

  const look = {
    css: (typeof OmgBabiesLookCSS === "string" ? OmgBabiesLookCSS : "") + '\n' + paperCSS(),
    tips: false, sounds: false, endSounds: false,
    mount(R, a) {
      api = a; carryOld();
      R.innerHTML = '<div id="app"></div>'; table = R.firstChild;
      tableUI = OmgBabiesV1UI(host(table));
    },
    render(frame, a) {
      api = a;
      const s = frame.view && frame.view.g; if (!s) return;
      const text = JSON.stringify(s), fresh = text !== last && !sending;          // a move from elsewhere (Undo, online play, a reload): the screen's own picks start afresh
      last = text; recap = (frame.view.recap || []).slice();
      const me = frame.viewer >= 0 ? frame.viewer : (frame.mine && frame.mine.length ? frame.mine[0] : 0), g = JSON.parse(text);
      tableUI.setGame(g, fresh || tableUI.ui.screen !== 'game', me);
      // someone else's move made it your turn (a friend online, a reload): what happened since your last turn, once
      const key = me + ':' + g.round + ':' + g.turn;
      if (fresh && g.phase === 'morning' && g.turn === me && recap.length && !seen[key] && frame.seats > 1 && g.players.some((p, i) => p.human && i !== me)) { seen[key] = 1; tableUI.showRecap(recap); }
      tableUI.render();
    },
    // the v1 main menu: the babies, the number of players, the computer parents' level and the rounds, Start the day!
    start(F, ctx) {
      F.classList.add('ob-front'); carryOld(); frontCtx = ctx;
      return new Promise(resolve => {
        resolveFront = c => { resolveFront = null; resolve(c); };
        F.innerHTML = '<div id="app"></div>'; front = OmgBabiesV1UI(host(F.firstChild)); last = '';
        front.front();
      });
    },
    // the end: v1's own final scores in the panel, with Play again and Menu
    end(R, text, ctx) { return new Promise(resolve => { ending = resolve; if (tableUI) tableUI.render(); }); },
  };
  root.OmgBabiesLook = look;
})(typeof window !== 'undefined' ? window : globalThis);
