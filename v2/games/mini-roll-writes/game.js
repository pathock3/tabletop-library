/* =====================================================================
   Mini Roll & Writes on the engine (TL.defineGame). The four games' rules and the computer wizard are the old game's own
   scripts, unchanged (rules.js is its Engine, bots.js its Bots), so every game comes out exactly as it did; the screens
   are the v1 screens (look.js).
   The state is { g }: the old game's own state as it always was. Every action at this screen is one move, made by the
   screen's seat, as v1 made them: yours, the other wizard's in Pass & Play, and the computer's (its screen plays it, at
   v1's pace, after each Tap to continue). The old rules say whose turn it is and refuse anything else.
   ===================================================================== */
const MiniRollWritesGame = (() => {
  const E = Engine, D = GAME_DATA, G = D.games;
  // what could be done now (for the tests and the random player): the old screen's buttons for the wizard whose turn it is
  function candidates(s) {
    const g = s.g, c = G[g.kind], out = [], A = a => out.push({ move: 'act', args: { a } }), p = E.pending(g);
    if (g.phase === 'gameover') { A({ t: 'nextgame' }); return out; }
    if (!p) return out;
    if (g.kind === 'darts') { for (let n = 1; n <= 10; n++) A({ t: 'declare', n }); A({ t: 'throw' }); }
    if (g.kind === 'tp') { A({ t: 'roll' }); A({ t: 'take' }); A({ t: 'end' }); A({ t: 'reroll', keep: [] }); for (let i = 0; i < 3; i++) A({ t: 'reroll', keep: [i] }); }
    if (g.kind === 'lie') { A({ t: 'roll' }); A({ t: 'continue' }); for (let n = 1; n <= 10; n++) A({ t: 'claim', n }); for (const yes of [true, false]) { A({ t: 'accuse', yes }); A({ t: 'brag', yes }); } }
    if (g.kind === 'ship') {
      if (g.phase === 'setup') { const a = 1 + ((g.rng >>> 0) % c.range), b = 1 + (((g.rng >>> 0) + 3) % c.range); A({ t: 'setup', seat: p.seat, nums: [a, b === a ? 1 + (a % c.range) : b] }); }
      A({ t: 'radar' }); for (let n = 1; n <= c.range; n++) A({ t: 'attack', n });
      for (let pick = 0; pick < 6; pick++) for (const wide of [false, true]) A({ t: 'radarpick', pick, wide });
    }
    return out;
  }
  return TL.defineGame({
    id: 'mini-roll-writes', version: 1,
    title: D.title, tagline: 'Four tiny dice games for two wizards', credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 1, max: 1 },
    components: MiniRollWritesPieces.components, faces: MiniRollWritesPieces.faces, layout: MiniRollWritesPieces.layout,
    theme: 'night',
    // its own screens: the v1 screens themselves (look.js, look-ui.js), the engine running everything else
    look: (typeof window !== 'undefined' ? window : globalThis).MiniRollWritesLook, dock: { x: 'right', y: 'top' },
    help: Object.keys(G).map(k => G[k].title + ': ' + D.help[k].join(' ')).join('\n\n'),
    // options: { kind: darts | ship | lie | tp, o: { vs: cpu | pass, level, rounds, goal, match } }, as the setup screen chose
    setup: o => {
      const opt = o.options || {}, kind = G[opt.kind] ? opt.kind : 'darts', g = E.newGame(kind, Object.assign({}, opt.o || {}, { seed: o.seed | 0 }));
      delete g.opts.seed; return { g };
    },
    active: () => [0],
    isOver: () => false,          // (v1's own end panels: Next game, Play again, Other games)
    moves: { act: (s, m) => { const r = E.apply(s.g, m.a || {}); if (!r.ok) return r.error; } },
    candidates: s => candidates(s),
    viewFor: s => ({ g: s.g }),
    describe: m => (m.args && m.args.a && m.args.a.t) || m.move,
    // every roll moves the game's one random number, so a change in it means something was shown
    reveals: (a, b) => a.g.rng !== b.g.rng,
  });
})();
