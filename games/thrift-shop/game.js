/* =====================================================================
   Thrift Shop on the engine (TL.defineGame). The rules, the card sheet, the art and the bots are the original game's own
   scripts, unchanged (rules.js is its Engine, sheet.js its SHEET, art.js its Art, bots.js its Bots), so every round comes
   out exactly as it did; the table is laid out from the engine's parts (table.js, theme.js).
   The state is { g }, the original game's own state, and at: how far the thrift's clock had run at the last bot's move, so that
   another device, or a reload, goes on from there. Every action is one move, made by the seat whose it is, as the original made them: your grabs, put-backs and looks, and the bots' grabs and put-backs (the screen plays each on its own
   wait, while the thrift's clock runs on the screen). The steps where the original let the bots act at once are one move each:
   Start thrifting (the bots choose the invite they aim for), Next round (they choose the card they keep), the end of the thrift (they build), Done (they swap).
   Online, a friend can take a computer shopper's place (handOver). Everybody acts at once (atOnce): the thrift starts when all
   are ready, and the looks are shown when all are done.
   ===================================================================== */
const ThriftShopGame = (() => {
  const E = Engine, B = Bots, D = GAME_DATA, ME = 0;
  const people = g => g.players.map((p, i) => (p.human ? i : -1)).filter(i => i >= 0), seatOf = c => (c && c.seat >= 0 ? c.seat : ME);
  // the people the game waits for now (never nobody: with one person it is always them)
  function due(s) {
    const g = s.g, all = people(g), w = g.phase === 'invite' ? all.filter(i => !g.ready.includes(i)) : g.phase === 'build' || g.phase === 'keep' ? all.filter(i => !g.players[i].done) : g.phase === 'swap' ? all.filter(i => g.swapSeats.includes(i) && !g.swapped.includes(i)) : all;
    return w.length ? w : all.length ? all : [ME];
  }
  // the bots pick the invite each aims for, as the thrift starts
  const aims = g => { for (let i = 1; i < g.n; i++) if (!g.players[i].human) B.targetInvite(g, i); };
  // a computer shopper's place handed to a person online, who goes on with its cards and Likes, or back to the computer, which catches up
  function handOver(s, seat, person, name, by) {
    const g = s.g, p = g.players[seat]; if (!p || g.phase === 'over') return 'no such seat';
    if (person) { if (p.human) return 'a person plays that seat'; if (by) for (const q of g.players) if (q.human && q.name === 'You') q.name = by; p.human = true; p.computerName = p.name; p.name = String(name || p.name).slice(0, 24); return; }
    if (!p.human || p.computerName === undefined) return 'that seat was never the computer\'s';
    p.human = false; p.name = p.computerName; delete p.computerName; g.ready = g.ready.filter(i => i !== seat);
    if (g.phase === 'invite' && g.ready.length) { E.apply(g, { type: 'start', seat: g.ready[0] }); if (g.phase === 'thrift') aims(g); }
    if (g.phase === 'keep' && !p.done) { B.keep(g, seat); if (g.phase === 'thrift') aims(g); }
    if (g.phase === 'build' && !p.done) { for (const k of E.ALLSLOTS) if (p.board[k] != null) E.apply(g, { type: 'unplace', seat, slot: k }); B.build(g, seat); }
    if (g.phase === 'swap') B.swapAll(g);
  }
  // the thrift starts: the bots choose what they aim for; each one's first wait (in seconds)
  const off = g => { aims(g); return { waits: g.players.map(p => (p.human ? 0 : B.delaySecs(g.cfg, E.rnd(g)))) }; };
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
    if (g.phase === 'keep') { A({ type: 'keep', card: null }); for (const c of p.hand) A({ type: 'keep', card: c }); }
    if (g.phase === 'swap') A({ type: 'keepSwap' });
    if (g.phase === 'reveal') A({ type: 'next' });
    return out;
  }
  return TL.defineGame({
    id: 'thrift-shop', version: 1,
    title: D.title, tagline: 'Dig through the thrift shop for the outfit that wins the most Likes.', credits: 'A game by Latrelle Bright, Emily Blim & Patrick Blim-Hockberger',
    components: ThriftShopPieces.components, faces: ThriftShopPieces.faces, layout: ThriftShopPieces.layout,
    theme: 'wood',
    seats: { min: 1, max: D.limits.bots[1] + 1 }, hidden: false, atOnce: true,
    table: ThriftShopTable,
    ...Engine.Rivals.game,
    // options.settings: the main menu's own (bots, rounds, the thrift's seconds, …), as the original game took them
    setup: o => ({ g: E.newGame({ seed: o.seed | 0, settings: (o.options && o.options.settings) || {} }) }),
    active: due, handOver,
    isOver: () => false,          // (the original's own final standings, with Play again)
    // cloth and hangers
    soundBook: ({ noise, metal, glass, at }) => ({
      grab: { level: 1.53, v: [noise(.1, .55, { bp: [1300, 3400], q: .8, a: .025 }), noise(.07, .3, { bp: 620, q: .9, a: .012 })], cents: 200, db: 1.5 },
      flop: { level: 1.08, v: [noise(.09, .8, { bp: [1500, 520], q: .7, a: .006 }), { w: 'sine', f: [170, 90], d: .1, g: .4, a: .003 }, noise(.14, .2, { bp: 2500, q: .8, a: .04 })], cents: 160, db: 1.5 },
      hanger: { level: 0.33, v: metal(1850, .22, .2).concat(at(.05, metal(2050, .3, .24)), [noise(.012, .5, { hp: 2600 }), noise(.12, .25, { bp: [1100, 2200], q: .8, a: .03, at: .04 })]), cents: 110, db: 1 },
      heart: { level: 1.1, v: [{ w: 'sine', f: [620, 1240], d: .08, g: .6, a: .006 }].concat(at(.05, glass(1560, .2, .14))), cents: 70, db: 1, room: 'cue' },
      // the shop's bell: the thrift is over
      bell: { level: 0.24, v: metal(1400, 1.1, .3).concat(at(.16, metal(1400, 1.2, .26)), noise(.006, .5, { hp: 3500 })), cents: 0, db: .5, room: 'cue' },
    }),
    soundFor(before, after, mv, seat) {
      const g = before.g, h = after.g, a = mv.args && mv.args.a || {}, me = Math.max(0, seat), out = [];
      if (mv.move === 'bot') { const had = g.players[mv.args.i].hand.length, has = h.players[mv.args.i].hand.length; return has === had ? null : { name: has > had ? 'grab' : 'flop', far: true }; }
      const first = { take: 'grab', putBack: 'flop', place: 'hanger', swap: 'hanger', unplace: 'flop', keep: 'place', next: 'shuffle' }[a.type]; if (first) out.push(first); if (mv.move === 'endThrift') out.push({ name: 'bell', far: false }); if (mv.move === 'done') out.push('good');
      if (h.phase === 'thrift' && g.phase !== 'thrift') out.push({ name: 'shuffle', after: 120 });
      if (h.phase === 'reveal' && g.phase !== 'reveal' && h.results) { const n = Math.max(0, Math.min(5, h.results.players[me].likes)); for (let i = 0; i < n; i++) out.push({ name: 'heart', after: 500 + i * 130, rate: 1 + i * .06 }); }
      return out.length ? out : null;
    },
    moves: {
      act: { anytime: true, run: (s, m, c) => { const r = E.apply(s.g, Object.assign({}, m.a, { seat: seatOf(c) })); if (!r.ok) return r.error; if (m.a.type === 'next') { B.keepAll(s.g); delete s.at; } return m.a.type === 'keep' && s.g.phase === 'thrift' ? off(s.g) : r; } },
      // Start thrifting: you are ready; each bot picks the invite it aims for; then each bot's first wait (in seconds)
      begin: { anytime: true, run: (s, m, c) => { const g = s.g, err = fail(E.apply(g, { type: 'start', seat: seatOf(c) })); if (err) return err; delete s.at; if (g.phase !== 'thrift') return { waits: null }; return off(g); } },
      // one bot's turn at the shelves: a grab or a put-back (or nothing), then how long it waits next
      bot: { anytime: true, run: (s, m) => {
        const g = s.g, i = m.i | 0; if (g.phase !== 'thrift' || i <= 0 || i >= g.n || g.players[i].human) return 'not now';
        if (m.at !== undefined) s.at = m.at;
        const a = B.decide(g, i), r = a ? E.apply(g, a) : null;
        return { a: r && r.ok ? a : null, cells: r && r.cells, card: r && r.card, wait: B.delaySecs(g.cfg, E.rnd(g)) };
      } },
      // the thrift is over: the bots build their looks
      endThrift: { anytime: true, run: s => { const err = fail(E.apply(s.g, { type: 'endThrift' })); if (err) return err; delete s.at; B.buildAll(s.g); } },
      // your look is done; if the Changing Room Key comes next, the bots make their swaps
      done: { anytime: true, run: (s, m, c) => { const err = fail(E.apply(s.g, { type: 'done', seat: seatOf(c) })); if (err) return err; if (s.g.phase === 'swap') B.swapAll(s.g); } },
    },
    candidates: s => candidates(s),
    viewFor: s => (s.at === undefined ? { g: s.g } : { g: s.g, at: s.at }),
    describe: m => (m.args && m.args.a && m.args.a.type) || m.move,
    // what Undo may not take back: anything that happens at the shelves (a card you take is seen), the looks and swaps shown after you are done, and a new round's invites
    undoStops: (a, b) => a.g.phase === 'thrift' || a.g.round !== b.g.round || a.g.rng !== b.g.rng || (a.g.phase !== b.g.phase && ['swap', 'reveal'].includes(b.g.phase)),
  });
})();
