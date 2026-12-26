/* =====================================================================
   Kingslayer on the engine (TL.defineGame). The rules, the computer houses and the Rules Lab's simulator are the old
   game's own scripts, unchanged (rules.js is its Engine, bots.js its Bots and Sim), so every game comes out exactly as it
   did; the table is the engine's, laid out in table.js.
   The state is { g, ack, acks }: g is the old game's own state, ack the last round whose summary seat 0 has read (acks:
   the other people's, online). The computer houses play inside each move, as far as the old screen let them (until a
   summary waits for someone, or it is a person's turn). Online, a friend can take over a computer house (handOver) and
   give it back; every move is made by its own seat.
   ===================================================================== */
const KingslayerGame = (() => {
  const E = Engine, B = Bots, D = GAME_DATA, ME = 0;
  const ackOf = (s, i) => (i > 0 ? (s.acks && s.acks[i]) || 0 : s.ack);
  const people = s => s.g.houses.map((h, i) => (h.human ? i : -1)).filter(i => i >= 0);
  const needSummary = (s, i = ME) => !!(s.g.last && ackOf(s, i) < s.g.last.round && (s.g.phase === 'name' || s.g.phase === 'over' || s.g.round > s.g.last.round));
  const anyNeed = s => people(s).some(i => needSummary(s, i));
  // the old screen's drive(): the computer houses act until a summary waits for someone, the game ends, or nobody else can act
  function houses(s) { for (let k = 0; k < 600; k++) { if (s.g.phase === 'over' || anyNeed(s)) break; if (!B.step(s.g)) break; } }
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
    seats: { min: 1, max: D.houseRange.max },          // (you and the computer houses; online, a friend can take one over)
    components: KingslayerPieces.components, faces: KingslayerPieces.faces, layout: KingslayerPieces.layout,
    theme: 'wood',
    // the engine's table, in this game's own layout
    table: KingslayerTable, dock: { x: 'left', y: 'top', dx: 62 },
    // options: { houses, level, rules } as the new-game screen and the Rules Lab chose them
    setup: o => {
      const opt = o.options || {}, ps = o.players || [{ kind: 'human' }], hs = ps.map((p, i) => (p.kind === 'human' ? i : -1)).filter(i => i >= 0);
      const s = { g: E.newGame({ houses: opt.houses, level: opt.level, humans: hs.length ? hs : [ME], rules: opt.rules || {}, seed: o.seed | 0 }), ack: 0, acks: {} }; houses(s); return s;
    },
    seatNames: s => s.g.houses.map(h => h.name),
    // who the game waits on: the people with something to do (a summary to read, a beat, a banner, a name to give)
    active: s => { const p = people(s), w = p.filter(i => needSummary(s, i) || E.pending(s.g).includes(i)); return w.length ? w : [p[0] === undefined ? ME : p[0]]; },
    handOver(s, seat, person) {
      const h = s.g.houses[seat]; if (!h) return 'no such house';
      if (person) { if (h.human) return 'a person plays that house'; h.human = true; s.g.humans = people(s); if (!s.acks) s.acks = {}; s.acks[seat] = s.g.last ? s.g.last.round : 0; return; }
      if (!h.human || seat === ME) return 'that house is not a person\'s'; h.human = false; s.g.humans = people(s); if (s.acks) delete s.acks[seat]; houses(s);
    },
    isOver: () => false,          // (v1's own end: the last summary, with Play again)
    moves: {
      // (every house may act whenever the old rules let it: a raven, a card; the rules themselves refuse the rest)
      act: { anytime: true, run: (s, m, c) => { const seat = c && c.seat >= 0 ? c.seat : ME; if (!s.g.houses[seat] || !s.g.houses[seat].human) return 'not your house'; const a = Object.assign({}, m.a || {}, { seat }), r = E.apply(s.g, a); if (!r.ok) return r.error; houses(s); return r; } },
      read: { anytime: true, run: (s, m, c) => { const seat = c && c.seat >= 0 ? c.seat : ME; if (!s.g.last) return 'nothing to read'; if (seat > 0) { if (!s.acks) s.acks = {}; s.acks[seat] = s.g.last.round; } else s.ack = s.g.last.round; houses(s); } },
    },
    candidates: s => candidates(s),
    viewFor: (s, seat) => ({ g: s.g, ack: ackOf(s, seat > 0 ? seat : ME) }),
    describe: m => (m.args && m.args.a && m.args.a.type) || m.move,
    // what Undo may not take back: whatever told you something: the houses' answers and votes, cards that came to you, a card drawn or shuffled
    undoStops: TL.changed(s => { const g = s.g, ps = people(s); return [g.rng, g.round, g.beat, g.phase, g.deck.length, (g.msgs || []).filter(m => !ps.includes(m.from)).length, ps.map(i => (g.houses[i].hand || []).length), (g.sparrowUsed || []).length, (g.whispered || []).length]; }),
  });
})();
