/* =====================================================================
   This Means WAR!: its own screens on the engine (engine/look.js). These are the v1 screens themselves (look-ui.js: v1's
   ui script with the short list of changes in look-ui.patches.json that connect it to the engine), in v1's stylesheet
   (look.css.js, byte for byte): the main menu with the two shields and the sword, choosing a board and a side, the hex
   board with its castles, units and tunnels, your hand, the battles with their cards, flags and idols, the reveals, the
   pass-the-iPad covers, the faction and unit sheets, How to Play and the menu.
   The engine runs the rest: the rules (the old game's own, in game.js), Undo, saving (Continue), online play, watching
   and the menu's engine rows (TL.menu). The computer is played by this screen at v1's pace (online, by the host's).
   ===================================================================== */
(function (root) {
  'use strict';
  const NS = TL.store('this-means-war').prefix + 'look-';
  const drives = () => { const S = root.TL && TL.table && TL.table.state && TL.table.state.session; return !S || S.role === 'host'; };

  let own = -1;          // (online, each side on its own device: this screen's side; -1 at one shared screen)
  let api = null, tableUI = null, frontEl = null, frontUI = null, frontCtx = null, resolveFront = null, sending = 0, last = '', starting = false, frontScreen = 'home', fromTable = false;
  const play = (mv, seat) => { if (!api) return { ok: false, error: 'not now' }; sending++; try { return api.play(mv, seat); } finally { sending--; } };
  function saved() {
    if (!resolveFront) return !!(tableUI && tableUI.ui.s && tableUI.ui.s.step !== 'over');
    if (!frontCtx || !frontCtx.saved) return false;
    try { const x = JSON.parse(frontCtx.store.get('game')); return !!(x && x.state && x.state.g && x.state.g.step !== 'over'); } catch (e) { return false; }
  }
  const host = el => ({
    ns: NS, drives, saved,
    app: () => el,
    own: () => own,
    // an action by a named side (Psychic, used by the side that is not acting) is played for that side's seat
    act: a => play({ move: 'act', args: { a } }, a && a.by != null && tableUI && tableUI.ui.mode === 'pass' ? a.by : undefined),
    // pass and play is two seats, one for each side, so it can be played online too, each side on its own device
    start(o) { if (resolveFront) { const r = resolveFront; resolveFront = null; starting = true; r({ action: 'new', players: o && o.mode === 'pass' ? GAME_DATA.sides.map(x => ({ kind: 'human', name: x.name })) : [{ kind: 'human', name: 'You' }], options: o }); } },
    resume() { if (resolveFront) { const r = resolveFront; resolveFront = null; r({ action: 'continue' }); } },
    backToGame() { if (!resolveFront || !fromTable || !saved()) return false; const r = resolveFront; resolveFront = null; r({ action: 'continue' }); return true; },
    home(screen) { if (resolveFront) return 'front'; frontScreen = screen || 'home'; if (tableUI) tableUI.stop(); if (api) api.home(); return 'table'; },
    engineMenu(item) { if (api) api.menu(item); },
    settings: after => TL.settings.open(after),
  });

  const look = {
    css: typeof ThisMeansWarLookCSS === 'string' ? ThisMeansWarLookCSS : '',
    tips: false, sounds: false, endSounds: false,
    settings: ['speed', 'text', 'lang'],
    resets: [{ id: 'game', keys: ['look-save'] }],
    mount(R, a) {
      api = a;
      R.innerHTML = '<div id="app"></div>';
      tableUI = ThisMeansWarV1UI(host(R.firstChild));
    },
    render(frame, a) {
      api = a; own = frame.own >= 0 ? frame.own : -1;
      const v = frame.view; if (!v || !v.g) return;
      const text = JSON.stringify(v); if (text === last) return;
      const fresh = !sending; last = text;
      tableUI.setGame(JSON.parse(text), fresh);
      if (fresh) { if (starting) { starting = false; tableUI.started(); } tableUI.render(); }          // (the screen draws its own moves itself)
    },
    // the v1 main menu (Continue, against the computer, pass and play), or choosing sides for a New Game
    start(F, ctx) {
      frontCtx = ctx; if (tableUI) tableUI.stop();
      return new Promise(resolve => {
        resolveFront = c => { resolveFront = null; resolve(c); };
        if (!frontEl) { frontEl = F.ownerDocument.createElement('div'); frontEl.id = 'app'; frontUI = ThisMeansWarV1UI(host(frontEl)); }
        F.appendChild(frontEl); last = '';
        fromTable = /^pick:/.test(frontScreen); frontUI.front(frontScreen); frontScreen = 'home';
      });
    },
  };
  root.ThisMeansWarLook = look;
})(typeof window !== 'undefined' ? window : globalThis);
