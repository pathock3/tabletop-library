/* =====================================================================
   Torn Treasure on the v2 toolkit: how Undo, online play and watching read, put back and follow this game.
   The game itself (its rules, computer players and screens) is the old version's, unchanged apart from four lines
   (see migrate.json): its own storage keys, leaving the old version's keys alone, keeping a peek private to the
   device of the player who made it, and handing these hooks what they need.
   ===================================================================== */
(function () {
  'use strict';
  const G = window.V2Game, ui = G.ui;
  const { encode, decode } = FossilFrenzyGame;          // (game.js: a finished game is saved too)
  const SLOTS = ['tl2-fossil-frenzy-save-campaign', 'tl2-fossil-frenzy-save-pass'];
  const parse = text => { const sv = JSON.parse(text); if (!sv || sv.v2 !== 1 || !sv.game) throw new Error('not a Torn Treasure game'); return sv; };
  const core = sv => JSON.stringify([sv.game, !!sv.botWaiting, sv.bots]);
  // a match or dig film that is playing stops (it belongs to the screen that is being replaced)
  function stopFilm() {
    const fx = ui.fx; if (!fx) return;
    (fx.anims || []).forEach(a => { try { a.cancel(); } catch (e) { /* done */ } });
    (fx.timers || []).forEach(clearTimeout);
    if (fx.raf) cancelAnimationFrame(fx.raf);
    const layer = document.getElementById('fx'); if (layer) layer.innerHTML = '';
    ui.fx = null;
  }

  TL.attach({
    id: 'fossil-frenzy',
    title: 'Torn Treasure',
    online: true,
    privateTurns: true,
    dock: { x: 'left', y: 'bottom' },
    isSave: k => SLOTS.includes(k),
    inGame: () => !!ui.st && ui.screen === 'play',
    read() {
      if (!ui.st || ui.screen !== 'play') return null;
      if (!ui.st._gid) ui.st._gid = Math.random().toString(36).slice(2, 10);          // which game this is (a new game gets a new one)
      ui.st._level = ui.boardLevel;
      return JSON.stringify({ v2: 1, gid: ui.st._gid, mode: ui.mode, levelIdx: ui.levelIdx, boardLevel: ui.boardLevel, names: ui.names,
                              turnCard: !!ui.turnCard, botWaiting: !!ui.botWaiting, recall: ui.recall,
                              game: encode(ui.st), bots: ui.bots.map(b => (b ? b.save() : null)) });
    },
    load(text) {
      const sv = parse(text), st = decode(sv.game);
      st._gid = sv.gid;
      G.clearAnim(); stopFilm();
      const campaign = sv.mode === 'campaign';
      Object.assign(ui, {
        st, bots: Bots.restore(st, sv.bots), names: sv.names, mode: sv.mode, levelIdx: sv.levelIdx | 0, boardLevel: sv.boardLevel | 0,
        screen: 'play', overSeen: false, turnCard: !!sv.turnCard && !st.over, botWaiting: !!sv.botWaiting && !st.over,
        tip: null, menu: null, help: false, fossils: false, settings: null, what: null, say: '',
        recall: Array.isArray(sv.recall) ? sv.recall : [],
        // a finished game that arrives here was counted (and a campaign level recorded) on the device where it ended
        countedOver: !!st.over, endSounded: false,
        outcome: st.over && campaign ? { won: Campaign.humanWon(st.result, 0), newlyUnlocked: null, completed: false } : null,
        prevUp: new Set(), popTurn: st.turn.matched ? st.turnNo : -1, steps: null, stage: 0, base: null, lastEvent: '', filmedTurn: -1,
      });
      G.render();
    },
    info(text) {
      const sv = parse(text), g = sv.game, over = !!g.final;
      const humans = sv.bots.map((b, i) => (b ? -1 : i)).filter(i => i >= 0);
      return {
        game: sv.gid,
        // while a computer player's turn waits for a tap, the tap is the person's
        turn: over ? -1 : sv.botWaiting ? (humans[0] === undefined ? -1 : humans[0]) : g.current,
        humans,
        names: sv.names,
        over,
      };
    },
    same: (a, b) => core(parse(a)) === core(parse(b)),
    reveals: (a, b) => FossilFrenzyGame.reveals(parse(a).game, parse(b).game),
    passive(on) { TL.following = !!on; },          // the computer players move only when the person taps, so nothing else to pause
    hidePrivate: () => G.render(),
    home() { G.clearAnim(); stopFilm(); ui.screen = 'home'; G.render(); },
  });
})();
