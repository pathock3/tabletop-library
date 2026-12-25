/* =====================================================================
   Mini Roll & Writes: its own screens on the engine (engine/look.js). These are the v1 screens themselves (look-ui.js:
   v1's ui script with the short list of changes in look-ui.patches.json that connect it to the engine), in v1's
   stylesheet (look.css.js, byte for byte) and with v1's own sounds (sound.js): the main menu with the wizard's hat and
   the four games, each game's setup (the computer at three levels or Pass & Play, how long, the match, Teach me as I
   play), the four boards, the Tap to continue results, the pass-the-iPad screens, the tips and the menu.
   The engine runs the rest: the rules (the old game's own, in game.js), Undo, saving, online play, watching and its menu
   (TL.menu's rows are in this game's own menu). The computer is played by this screen, as in v1 (by the host's, online).
   ===================================================================== */
(function (root) {
  'use strict';
  const NS = TL.store('mini-roll-writes').prefix + 'look-', OLD = 'tabletop-library-mini-roll-writes-';
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable: fine */ } };
  // once: the computer's level, Teach me and the tips already seen in the old game come along (its keys are only read)
  const carryOld = () => TL.saves.carry('mini-roll-writes', 'look-carried', ['level', 'teach', 'tips'].map(k => ['look-' + k, OLD + k]));
  const CSS = typeof MiniRollWritesLookCSS === 'string' ? MiniRollWritesLookCSS : '';
  // v1 painted its night sky on the page itself (body::before); here it goes on the look's own places
  const sky = () => { const m = /body::before\s*\{[^}]*?background:\s*([^;]*);/.exec(CSS); return m ? `.tl-look[data-game="mini-roll-writes"],.tl-look-front.mr-front{background:${m[1]};}` : ''; };
  // only the screen that holds the game plays the computer: on this device, or the host's when playing online
  const drives = () => { const S = root.TL && TL.table && TL.table.state && TL.table.state.session; return !S || S.role === 'host'; };

  let own = -1;          // (online, each wizard on their own device: this screen's wizard; -1 at one shared screen)
  let api = null, tableUI = null, frontEl = null, frontUI = null, resolveFront = null, frontCtx = null, sending = 0, last = '', starting = false;
  const play = mv => { if (!api) return { ok: false, error: 'not now' }; sending++; try { return api.play(mv); } finally { sending--; } };
  const host = el => ({
    ns: NS, drives, own: () => own,
    app: () => el,
    act: a => play({ move: 'act', args: { a } }),
    // Continue on the main menu: the game the engine kept, unless it is over
    saved: () => { const x = resolveFront && frontCtx && frontCtx.savedGame ? frontCtx.savedGame() : null; return x && !x.over ? x : null; },
    resume() { if (resolveFront) { const r = resolveFront; resolveFront = null; r({ action: 'continue' }); } },
    // Play!: a new game of that kind with those choices; at the table, New game and Play again start one with the same choices
    start(kind, o) {
      // Pass & Play is a seat for each wizard, so it can be played online too, each on their own device
      if (resolveFront) { const r = resolveFront; resolveFront = null; starting = true; r({ action: 'new', players: o && o.vs === 'pass' ? [{ kind: 'human', name: 'Player 1' }, { kind: 'human', name: 'Player 2' }] : [{ kind: 'human', name: 'You' }], options: { kind, o } }); return 'front'; }
      starting = true; if (api) api.again(); return 'again';
    },
    home() { if (resolveFront) return 'front'; if (tableUI) tableUI.stop(); if (api) api.home(); return 'table'; },
    engineMenu(item) { if (api) api.menu(item); },
    settings: after => TL.settings.open(after),
    sound: () => TL.settings.values.sound,
  });

  const prefs = () => { for (const u of [tableUI, frontUI]) if (u) u.loadPrefs(); };          // (Settings changed them: each screen reads them again)

  const look = {
    css: CSS + '\n' + sky(),
    tips: false, sounds: false, sound: true, endSounds: false,
    settings: ['sound',
      { use: 'tips', get: () => lsGet(NS + 'teach') !== 'false', set: v => { lsSet(NS + 'teach', JSON.stringify(v)); prefs(); } },
      { use: 'again', run: () => { lsSet(NS + 'tips', '{}'); lsSet(NS + 'teach', 'true'); prefs(); } }, 'speed', 'text', 'lang'],
    settingChanged(id) { if (id === 'sound') prefs(); },
    resets: [{ id: 'game' }, { id: 'tips', keys: ['look-tips'] }, { id: 'choices', note: 'The computer\u2019s level, and Teach me as I play', keys: ['look-level', 'look-teach'] }],
    mount(R, a) {
      api = a; carryOld();
      R.innerHTML = '<div id="app"></div>';
      tableUI = MiniRollWritesV1UI(host(R.firstChild));
    },
    render(frame, a) {
      api = a; own = frame.own >= 0 ? frame.own : -1;
      const g = frame.view && frame.view.g; if (!g) return;
      const text = JSON.stringify(g); if (text === last) return;          // (nothing new: the screen and the computer's next move stay as they are)
      const fresh = !sending; last = text;
      tableUI.setGame(JSON.parse(text), fresh);
      if (fresh) { if (starting) { starting = false; tableUI.started(); } tableUI.render(); tableUI.drive(); }          // (the screen draws its own moves itself, with their dice and results)
    },
    // the v1 main menu: the four games, then each one's setup
    start(F, ctx) {
      frontCtx = ctx;
      F.classList.add('mr-front'); carryOld(); if (tableUI) tableUI.stop();
      return new Promise(resolve => {
        resolveFront = c => { resolveFront = null; resolve(c); };
        if (!frontEl) { frontEl = F.ownerDocument.createElement('div'); frontEl.id = 'app'; frontUI = MiniRollWritesV1UI(host(frontEl)); }
        F.appendChild(frontEl); last = '';
        frontUI.front();
      });
    },
  };
  root.MiniRollWritesLook = look;
})(typeof window !== 'undefined' ? window : globalThis);
