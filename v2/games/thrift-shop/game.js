/* =====================================================================
   Thrift Shop on the engine (TL.defineGame). The rules, the card sheet, the art and the bots are the old game's own
   scripts, unchanged (rules.js is its Engine, sheet.js its SHEET, art.js its Art, bots.js its Bots), so every round comes
   out exactly as it did; the table is laid out from the engine's parts (table.js, theme.js).
   The state is { g }: the old game's own state. Every action at this screen is one move, made by the screen's seat, as
   v1 made them: your grabs, put-backs and looks, and the bots' grabs and put-backs (the screen plays each on its own
   wait, while the thrift's clock runs on the screen). The steps where v1 let the bots act at once are one move each:
   Start thrifting (the bots choose the invite they aim for), the end of the thrift (they build), Done (they swap).
   ===================================================================== */
const ThriftShopGame = (() => {
  const E = Engine, B = Bots, D = GAME_DATA, ME = 0;
  const fail = r => (r && r.ok ? null : (r && r.error) || 'not now');
  // what could be done now (for the tests and the random player)
  function candidates(s) {
    const g = s.g, p = g.players[ME], out = [], A = a => out.push({ move: 'act', args: { a: Object.assign({ seat: ME }, a) } });
    if (g.phase === 'invite') out.push({ move: 'begin' });
    if (g.phase === 'thrift') {
      g.cells.forEach((c, i) => { if (c && out.length < 8) A({ type: 'take', cell: i }); });
      if (p.hand.length) A({ type: 'putBack', cards: [p.hand[0]] });
      for (let i = 1; i < g.n; i++) out.push({ move: 'bot', args: { i } });
      out.push({ move: 'endThrift' });
    }
    if (g.phase === 'build') { for (const c of p.hand) A({ type: 'place', card: c }); out.push({ move: 'done' }); }
    if (g.phase === 'swap') A({ type: 'keepSwap' });
    if (g.phase === 'reveal') A({ type: 'next' });
    return out;
  }
  return TL.defineGame({
    id: 'thrift-shop', version: 1,
    title: D.title, tagline: 'Dig through the thrift shop for the outfit that wins the most Likes.', credits: 'By Patrick, Latrelle & Emily',
    seats: { min: 1, max: 1 },
    components: ThriftShopPieces.components, faces: ThriftShopPieces.faces, layout: ThriftShopPieces.layout,
    theme: 'wood',
    table: ThriftShopTable, dock: { x: 'left', y: 'bottom', stage: true },
    // options.settings: the main menu's own (bots, rounds, the thrift's seconds, …), as the old game took them
    setup: o => ({ g: E.newGame({ seed: o.seed | 0, settings: (o.options && o.options.settings) || {} }) }),
    active: () => [ME],
    isOver: () => false,          // (v1's own final standings, with Play again)
    moves: {
      act: (s, m) => { const r = E.apply(s.g, m.a || {}); if (!r.ok) return r.error; return r; },
      // Start thrifting: you are ready; each bot picks the invite it aims for; then each bot's first wait (in seconds)
      begin: s => { const g = s.g, err = fail(E.apply(g, { type: 'start', seat: ME })); if (err) return err; for (let i = 1; i < g.n; i++) B.targetInvite(g, i); return g.players.map((p, i) => (i === ME ? 0 : B.delaySecs(g.cfg, E.rnd(g)))); },
      // one bot's turn at the shelves: a grab or a put-back (or nothing), then how long it waits next
      bot: (s, m) => {
        const g = s.g, i = m.i | 0; if (g.phase !== 'thrift' || i <= 0 || i >= g.n) return 'not now';
        const a = B.decide(g, i), r = a ? E.apply(g, a) : null;
        return { a: r && r.ok ? a : null, cells: r && r.cells, card: r && r.card, wait: B.delaySecs(g.cfg, E.rnd(g)) };
      },
      // the thrift is over: the bots build their looks
      endThrift: s => { const err = fail(E.apply(s.g, { type: 'endThrift' })); if (err) return err; B.buildAll(s.g); },
      // your look is done; if the Changing Room Key comes next, the bots make their swaps
      done: s => { const err = fail(E.apply(s.g, { type: 'done', seat: ME })); if (err) return err; if (s.g.phase === 'swap') B.swapAll(s.g); },
    },
    candidates: s => candidates(s),
    viewFor: s => ({ g: s.g }),
    describe: m => (m.args && m.args.a && m.args.a.type) || m.move,
    // what Undo may not take back: anything that happens at the shelves (a card you take is seen), the looks and swaps shown after you are done, and a new round's invites
    undoStops: (a, b) => a.g.phase === 'thrift' || a.g.round !== b.g.round || a.g.rng !== b.g.rng || (a.g.phase !== b.g.phase && ['swap', 'reveal'].includes(b.g.phase)),
  });
})();
