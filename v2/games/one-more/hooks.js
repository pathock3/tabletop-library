/* =====================================================================
   One More… on the v2 toolkit: how Undo, online play and watching read, put back and follow this game.
   The game itself (its rules, computer players and screens) is the old version's, unchanged apart from three lines
   (see migrate.json): its own storage keys, a pause for the computer players when another device runs them, and
   handing these hooks what they need.
   ===================================================================== */
(function () {
  'use strict';
  const G = window.V2Game, ui = G.ui;
  const { encode, decode } = OneMoreGame;          // (game.js: a finished game is saved too)
  const parse = text => { const sv = JSON.parse(text); if (!sv || sv.v2 !== 1 || !sv.game) throw new Error('not a One More… game'); return sv; };
  const gameOf = text => JSON.stringify(parse(text).game);

  TL.attach({
    id: 'one-more',
    title: 'One More…',
    online: true,
    dock: { x: 'left', y: 'bottom' },
    isSave: k => k === 'tl2-one-more-save',
    inGame: () => !!ui.st && ui.screen === 'play',
    read() {
      if (!ui.st || ui.screen !== 'play') return null;
      if (!ui.st._gid) ui.st._gid = Math.random().toString(36).slice(2, 10);          // which game this is (a new game gets a new one)
      return JSON.stringify({ v2: 1, gid: ui.st._gid, seats: ui.seats, hold: ui.hold, note: ui.note || '', game: encode(ui.st) });
    },
    load(text) {
      const sv = parse(text), st = decode(sv.game);
      st._gid = sv.gid;
      G.clearTimers();
      Object.assign(ui, { st, seats: sv.seats, screen: 'play', note: sv.note || '', menu: null, help: false, settings: false, confirmNew: false,
                          hold: sv.hold && !st.over && st.phase === 'turn' ? sv.hold : null,
                          shown: Engine.scores(st), overHandled: false, showOver: false, boomPending: false,
                          fxBoom: st.phase === 'boomed' && st.lastBoom ? st.lastBoom.card : -1 });
      ui.gameNo++;
      if (st.phase === 'boomed') { ui.boomAt = G.nowMs(); G.scheduleBoomClear(); }
      G.render();
      G.startTurnFlow(ui.pace.botStart);
    },
    info(text) {
      const sv = parse(text), g = sv.game, over = !!g.final;
      return {
        game: sv.gid,
        turn: over ? -1 : g.current,
        humans: sv.seats.map((s, i) => (s.kind === 'human' ? i : -1)).filter(i => i >= 0),
        names: sv.seats.map(s => s.name),
        over,
      };
    },
    same: (a, b) => gameOf(a) === gameOf(b),
    reveals: (a, b) => OneMoreGame.reveals(parse(a).game, parse(b).game),
    passive(on) { TL.following = !!on; if (!on) G.startTurnFlow(ui.pace.botStart); },
    home: () => G.toHome(),
  });
})();
