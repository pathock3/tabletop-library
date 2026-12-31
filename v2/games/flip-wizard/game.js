/* =====================================================================
   Flip Wizard on the engine (TL.defineGame). The rules are rules.js, the computer wizards bots.js, the screens table.js and theme.js.
   Both wizards play at the same moment (atOnce): two people at one iPad each have their own half of it (the engine's split screen).
   ===================================================================== */
const FlipWizardGame = (() => {
  const D = GAME_DATA, E = FlipRules, P = FlipWizardPieces;
  const run = f => ({ anytime: true, run: f });
  return TL.defineGame({
    id: 'flip-wizard', version: 1, title: D.title, tagline: 'Memorise your spells. Flip them fast. Outwit the other wizard.', credits: 'A game by Robert Warmka & Patrick Blim-Hockberger',
    seats: { min: 2, max: 2, colours: ['Purple', 'White'] },
    components: P.components, faces: P.faces, layout: P.layout, theme: 'night', reload: 'table', atOnce: true, undoRow: false,
    table: FlipWizardTable,
    help: 'Memorise your 25 cards before the time is up. Then flip as many of each symbol as you can, going the way the arrow points and never back. A wrong card ends that symbol.\n\nSwords are stopped by shields, fireballs by force fields. What is left over does the damage.',
    setup: o => E.setup(o),
    moves: { ready: run((s, m, c) => E.ready(s, c.seat)), time: run(s => E.time(s)), flip: run((s, m, c) => { const r = E.flip(s, m.i, c.seat); return r; }), done: run((s, m, c) => E.done(s, c.seat)) },
    legalMoves(s, seat) {
      if (s.phase === 'over') return []; if (s.phase !== 'flip') return s.ready[seat] ? [] : [{ move: 'ready', ui: { tap: 'ready' } }]; if (s.done[seat]) return [];
      const out = [{ move: 'done', ui: { tap: 'done' } }], a = s.pairs[s.k].arrow; for (let i = 0; i < E.N * E.N; i++) if (!s.up[seat][i] && E.lineOf(i, a) >= s.line[seat]) out.push({ move: 'flip', args: { i }, ui: { tap: 'c-' + i } }); return out;
    },
    // a friend online takes the computer's place (or leaves it again): what the computer was ready for, a person may not be
    handOver(s, seat, person) { s.bots[seat] = !person; if (person && s.phase !== 'flip') s.ready[seat] = false; },
    active: s => (s.phase === 'over' ? [] : [0, 1].filter(i => (s.phase === 'flip' ? !s.done[i] : !s.ready[i]))),
    viewFor: E.viewFor,
    isOver: s => s.phase === 'over',
    result: s => (s.phase === 'over' ? { winners: E.winner(s) < 0 ? [] : [E.winner(s)] } : null),
    resultText: (s, names) => ({ title: E.winner(s) < 0 ? 'Both wizards lose' : names[E.winner(s)] + ' won', lines: names.map((n, i) => `${n}: ${s.hp[i]} health`) }),
    bots: FlipBots,
    botWait: (s, seat) => (s.phase !== 'flip' ? 500 : s.done[1 - seat] ? 450 : 1100),          // (quicker once the other wizard only waits)
    score: (s, seat) => s.hp[seat],
    undoStops: () => true,          // (a card you have seen cannot be unseen)
    sounds: { ready: 'tap', flip: 'flip', done: 'tap' },
    soundFor: (before, after, mv) => (after.phase === 'battle' || after.phase === 'over' ? 'roll' : mv.move === 'flip' && after.wrong.some((w, i) => w !== null && w !== before.wrong[i]) ? 'lose' : after.phase === 'memorise' && before.phase !== 'memorise' ? 'shuffle' : undefined),
    check: s => (s.grid.some(g => new Set(g).size !== g.length) ? 'a card is there twice' : null),
  });
})();
