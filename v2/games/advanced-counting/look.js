/* =====================================================================
   Advanced Counting: its own screens on the engine (engine/look.js). These are the v1 screens themselves (look-ui.js:
   v1's ui script with the short list of changes in look-ui.patches.json that connect it to the engine), in v1's
   stylesheet (look.css.js, byte for byte) and with v1's own sounds (sound.js): the main menu with its fan of cards, the
   profiles, Start and Continue, the High Scores (and practice from them), How to play, Settings, the table with its
   cards, Turn them down, the results with their records, and the game menu.
   The engine runs the rest: the rules (the old game's own, in game.js), Undo, saving, online play, watching and its menu
   (TL.menu's rows are in this game's own menu). The profiles and their records stay on the device, as in v1.
   ===================================================================== */
(function (root) {
  'use strict';
  const NS = 'tl2-advanced-counting-look-', OLD = 'tabletop-library-advanced-counting-';
  // once: the profiles (with their records) from the old game come along (its key is only read)
  const carryOld = () => TL.saves.carry('advanced-counting', 'look-carried', [['look-profiles', OLD + 'profiles']]);
  const CSS = typeof AdvancedCountingLookCSS === 'string' ? AdvancedCountingLookCSS : '';
  // v1 painted its green baize on the page itself (body::before); here it goes on the look's own places
  const baize = () => { const m = /body::before\s*\{[^}]*?background:\s*([^;]*);/.exec(CSS); return m ? `.tl-look[data-game="advanced-counting"],.tl-look-front.ac-front{background:${m[1]};}` : ''; };
  const key = r => (r ? r.seed + ':' + r.levelIndex + ':' + (r.practice ? 'p' : 'c') : '');

  let frontCtx = null, api = null, tableUI = null, frontEl = null, frontUI = null, resolveFront = null, sending = 0, last = '', lastKey = '', frontScreen = 'menu';
  const play = mv => { if (!api) return { ok: false, error: 'not now' }; sending++; try { return api.play(mv); } finally { sending--; } };
  const host = el => ({
    ns: NS, key,
    app: () => el,
    // a deal: from the main menu a new game (the level, practice or not, the seed and when the clock starts); at the table a move
    deal(levelIndex, practice, seed, now) {
      if (resolveFront) { const r = resolveFront; resolveFront = null; r({ action: 'new', players: [{ kind: 'human', name: 'You' }], options: { levelIndex, practice: !!practice, now }, seed }); return 'front'; }
      return play({ move: 'deal', args: { levelIndex, practice: !!practice, seed, now } }).ok ? 'table' : 'no';
    },
    tap: (pos, now) => { const r = play({ move: 'tap', args: { pos, now } }); return r.ok ? r.out : null; },
    flip: now => play({ move: 'flip', args: { now } }).ok,
    pause: now => { play({ move: 'pause', args: { now } }); },
    resume(now) {
      if (now === undefined) { if (resolveFront) { const r = resolveFront; resolveFront = null; r({ action: 'continue' }); } return; }          // Resume on the main menu
      play({ move: 'resume', args: { now } });
    },
    // Resume on the main menu: the saved round, if it is not finished ("Resume · Level C", "Resume · Practice C")
    resumeLabel() {
      if (!resolveFront || !frontCtx || !frontCtx.savedGame) return '';
      const x = frontCtx.savedGame(), r = x && x.state && x.state.r;
      if (!r || r.phase === 'done' || !Engine.levels[r.levelIndex]) return '';
      return 'Resume · ' + (r.practice ? 'Practice ' : 'Level ') + Engine.levels[r.levelIndex].id;
    },
    // leaving the table stops its clock (picked up again on Resume)
    home(screen) { frontScreen = screen || 'menu'; const r = tableUI && tableUI.ui.round; if (r && r.phase !== 'done' && !r.paused) play({ move: 'pause', args: { now: tableUI.ui.now() } }); if (api) api.home(); },
    engineMenu(item) { if (api) api.menu(item); },
    settings: after => TL.settings.open(after),
    sound: () => TL.settings.values.sound,
  });

  const look = {
    css: CSS + '\n' + baize(),
    tips: false, sounds: false, sound: true, endSounds: false,
    settings: ['sound', 'speed', 'text', 'lang'],
    settingChanged(id) { if (id === 'sound') for (const u of [tableUI, frontUI]) if (u) u.soundIs(TL.settings.values.sound); },
    resets: [
      { id: 'game', label: 'Round in progress' },
      { id: 'scores', label: 'High scores', note: 'Every profile\u2019s records, and the level Continue goes to', keys: [],
        edit: { 'look-profiles': text => { const st = Engine.Profiles.restore(text); for (const p of st.profiles) { p.highest = null; p.levels = {}; } return Engine.Profiles.serialize(st); } } },
      { id: 'profiles', label: 'Profiles', note: 'Everyone\u2019s name; it starts with Player 1 again', keys: ['look-profiles'], with: ['scores'] },
    ],
    mount(R, a) {
      api = a; carryOld();
      R.innerHTML = '<div id="app"></div>';
      tableUI = AdvancedCountingV1UI(host(R.firstChild));
    },
    render(frame, a) {
      api = a;
      const r = frame.view && frame.view.r; if (!r) return;
      const text = JSON.stringify(r), fresh = text !== last && !sending;          // a move from elsewhere (a new game, Undo, online play)
      last = text;
      const newDeal = key(r) !== lastKey; lastKey = key(r);
      tableUI.setRound(JSON.parse(text), fresh);
      if (!sending) { tableUI.render(); if (fresh && newDeal) tableUI.dealt(); }          // (the screen draws its own moves itself, with their animations)
      // a round picked up again (Resume, or the page opened again): its clock goes on from where it stopped
      if (fresh && r.paused && r.phase !== 'done' && !tableUI.ui.rules && !(typeof document !== 'undefined' && document.hidden)) setTimeout(() => { const q = tableUI.ui.round; if (q && q.paused && !tableUI.ui.rules) play({ move: 'resume', args: { now: tableUI.ui.now() } }); }, 0);
    },
    // the v1 main menu (or the High Scores, after a practice round): Start, Continue, practice from the scores
    start(F, ctx) {
      F.classList.add('ac-front'); carryOld(); frontCtx = ctx || null;
      return new Promise(resolve => {
        resolveFront = c => { resolveFront = null; resolve(c); };
        if (!frontEl) { frontEl = F.ownerDocument.createElement('div'); frontEl.id = 'app'; frontUI = AdvancedCountingV1UI(host(frontEl)); }
        F.appendChild(frontEl); last = ''; lastKey = '';
        frontUI.front(frontScreen); frontScreen = 'menu';
      });
    },
  };
  root.AdvancedCountingLook = look;
})(typeof window !== 'undefined' ? window : globalThis);
