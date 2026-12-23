/* =====================================================================
   Kingslayer on the engine (TL.defineGame). The rules, the computer houses and the Rules Lab's simulator are the old
   game's own scripts, unchanged (rules.js is its Engine, bots.js its Bots and Sim), so every game comes out exactly as it
   did; the screens are the v1 screens (look.js).
   The state is { g, ack }: g is the old game's own state, ack the last round whose summary you have read. The computer
   houses play inside each of your moves, as far as the old screen let them (until a summary waits for you, or it is you).
   ===================================================================== */
const KingslayerGame = (() => {
  const E = Engine, B = Bots, D = GAME_DATA, ME = 0;
  const needSummary = s => !!(s.g.last && s.ack < s.g.last.round && (s.g.phase === 'name' || s.g.phase === 'over' || s.g.round > s.g.last.round));
  // the old screen's drive(): the computer houses act until a summary waits for you, the game ends, or nobody else can act
  function houses(s) { for (let k = 0; k < 600; k++) { if (s.g.phase === 'over' || needSummary(s)) break; if (!B.step(s.g)) break; } }
  // what you could do now (for the tests and the random player): the old screen's buttons
  function candidates(s) {
    const g = s.g, out = [], A = a => out.push({ move: 'act', args: { a: Object.assign({ seat: ME }, a) } }), others = [...Array(g.n).keys()].filter(i => i !== ME);
    if (needSummary(s)) { out.push({ move: 'read' }); return out; }
    if (g.phase === 'negotiate') { A({ type: 'beat' }); A({ type: 'early' }); for (const to of others) A({ type: 'raven', to, msg: D.ravens[(g.round + to) % D.ravens.length].id, coins: 0 }); }
    if (g.phase === 'vote') { for (const target of others) A({ type: 'vote', target, mow: false }); A({ type: 'vote', late: true }); }
    if (g.phase === 'name') for (const target of others) A({ type: 'name', target });
    if (g.phase === 'after') { A({ type: 'lc', pass: true }); }
    for (const id of (g.houses[ME].hand || [])) A({ type: 'play', card: id });
    return out;
  }
  return TL.defineGame({
    id: 'kingslayer', version: 1,
    title: D.title, tagline: 'Argue, bribe and back a sovereign: the first house to the coins wins.', credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 1, max: 1 },
    components: KingslayerPieces.components, faces: KingslayerPieces.faces, layout: KingslayerPieces.layout,
    theme: 'wood',
    // its own screens: the v1 screens themselves (look.js, look-ui.js), the engine running everything else
    look: (typeof window !== 'undefined' ? window : globalThis).KingslayerLook, dock: { x: 'left', y: 'top', dx: 62 },
    // options: { houses, level, rules } as the new-game screen and the Rules Lab chose them
    setup: o => { const opt = o.options || {}; const s = { g: E.newGame({ houses: opt.houses, level: opt.level, humans: [ME], rules: opt.rules || {}, seed: o.seed | 0 }), ack: 0 }; houses(s); return s; },
    active: () => [ME],
    isOver: () => false,          // (v1's own end: the last summary, with Play again)
    moves: {
      act: (s, m) => { const a = Object.assign({}, m.a || {}, { seat: ME }), r = E.apply(s.g, a); if (!r.ok) return r.error; houses(s); return r; },
      read: s => { if (!s.g.last) return 'nothing to read'; s.ack = s.g.last.round; houses(s); },
    },
    candidates: s => candidates(s),
    viewFor: s => ({ g: s.g, ack: s.ack }),
    describe: m => (m.args && m.args.a && m.args.a.type) || m.move,
    reveals: (a, b) => a.g.rng !== b.g.rng,
  });
})();
