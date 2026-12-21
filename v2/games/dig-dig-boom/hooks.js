/* =====================================================================
   Dig Dig BOOM! on the v2 toolkit: how Undo, watching and game links read, put back and follow this game.
   The game itself (rules, cards, computer opponents, screens, the two-player game on one iPad) is the old version's,
   unchanged apart from the edits in migrate.json: its own storage keys, a way to put a saved game back on the table,
   the opponents' clocks stopping on a watcher's screen, and every step of a Dig kept for Playtest mode.
   Undo is the game's own: your opponents dig at the same time as you, so taking back your step must not take back theirs.
     Fair play: the game's one step back in a Dig (the die is put back as it was, so a roll comes out the same again).
     Playtest: as many steps back as you like within the Dig.
   A game against the computer opponents, so it is not offered for two devices; someone can watch it, and sees what you see.
   People can play it together online (the toolkit's Play together): the opponents dig on the host's clock, so a guest's
   taps are relayed (TL.relay): each one is done on the guest's screen straight away and also on the host's game as it stands,
   and the host's game, sent back, has the last word. Taps that only change one screen (a zoom, a menu, How to play, tips,
   the Leaderboard's playback) stay on that screen.
   The two-player game on one iPad (Duel) keeps its own screens and Undo; the toolkit stays out of its way.
   ===================================================================== */
(function () {
  'use strict';
  const KEY = 'tl2-dig-dig-boom-solo.save.v1';
  const V = window.V2Game, P = () => window.DigDigBoomPlay;
  const OFF_TABLE = ['menu', 'more', 'setup', 'mode', 'duelnames'];
  const duel = () => !!(window.DigDigBoomDuel && window.DigDigBoomDuel.active);
  const playing = () => document.body.dataset.mode === 'play' && !duel() && !V.S.viewBest && !!V.S.run && !OFF_TABLE.includes(V.S.panel);
  // the taps that change the game (the rest only change the screen they are made on)
  const RELAY = ['openpack', 'openpackgo', 'pick', 'keepgo', 'continuereveal', 'kitpick', 'startround', 'ff', 'prep', 'boardgo', 'card', 'triggerall', 'usedefeat', 'usemod', 'usecons',
    'action', 'picktoggle', 'pickcancel', 'pickgo', 'dugchoose', 'gritplus', 'gritminus', 'gritspend', 'grit', 'undo', 'dig', 'roll', 'reroll', 'face', 'bank', 'hold', 'heart', 'peekok'];
  // what a game that came from the host's device leaves alone on a guest's screen (what this person is looking at)
  const SCREEN = ['gmenu', 'help', 'zoom', 'gloss', 'tip', 'tipQ', 'lbTip', 'lbFull', 'lbHelp', 'showLog', 'showOwned', 'pick', 'confirmFace', 'confirmSkip', 'boardAnim', 'tally', 'ffNote'];
  const parse = text => { const d = JSON.parse(text); if (!d || d.v !== 2 || !d.match) throw new Error('not a Dig Dig BOOM! game'); return d; };

  TL.attach({
    id: 'dig-dig-boom',
    title: 'Dig Dig BOOM!',
    online: false,
    relay: {
      wants: x => !!x && RELAY.includes(x.a),
      run: x => P().act(x.a, x.d || {}),
    },
    dock: () => (V.S.panel === 'dig' ? { x: 'right', y: 'bottom' } : { x: 'left', y: 'top' }),          // (the free corner: at the table, bottom right; on the Prep and Leaderboard screens, top left)
    historyMax: 60,          // (a whole table of four is a big save; Undo is the game's own, so only watching uses these)
    isSave: k => k === KEY,
    inGame: playing,
    read() { if (!playing()) return null; try { return localStorage.getItem(KEY); } catch (e) { return null; } },
    load(text, how) {
      parse(text);
      V.stop();
      if (how && how.remote && !how.first && TL.table && TL.table.state.session) {          // playing together: the host's game, with this screen as it was
        const keep = {}; SCREEN.forEach(k => { keep[k] = V.S[k]; });
        const panel = OFF_TABLE.includes(V.S.panel) ? V.S.panel : null;
        localStorage.setItem(KEY, text);
        V.put();
        Object.assign(V.S, keep); if (panel) V.S.panel = panel;
        if (P()) P().render();
        return;
      }
      Object.assign(V.S, { gmenu: false, help: false, zoom: null, gloss: null, tip: null, tipQ: [], lbTip: null, lbFull: false, lbHelp: false, showLog: false, showOwned: false, pick: null, confirmFace: false, confirmSkip: null, confirmNew: null, boardAnim: null, tally: null, ffNote: null, ff: false });
      localStorage.setItem(KEY, text);
      V.put();          // (reads the save back the way a reload does, and draws the table)
    },
    info(text) {
      const d = parse(text), m = d.match, over = !!m.result;
      return { game: 'ddb:' + m.rounds + ':' + Object.keys(m.runs).join(','), turn: over ? -1 : 0, humans: [0], names: ['You'], over };
    },
    undo: {
      fairText: 'Take back your last step in a Dig. Your opponents keep digging.',
      playtestText: 'Go back step after step through the Dig you are in. Your opponents keep digging.',
      can: () => playing() && V.undoReady(),
      run: () => P().act('undo'),
      why(mode) {
        if (!playing() || V.S.panel !== 'dig') return 'Undo works while you dig.';
        const kept = (V.S.undos || []).some(u => V.S.st && u.tok === V.S.st.tok);
        return !kept ? 'Nothing to undo yet.' : mode === 'playtest' ? 'Nothing more to undo in this Dig.' : 'Fair play takes back one step at a time. (Playtest mode can go further back.)';
      },
    },
    passive(on) { TL.following = !!on; if (on) V.stop(); else if (P()) P().render(); },
    home() { V.S.panel = 'menu'; V.S.gmenu = false; if (P()) P().render(); },
  });
})();
