/* =====================================================================
   GLADIATORS (but monsters) on the engine (TL.defineGame). The rules are rules.js, the computer players bots.js, the screens table.js and theme.js.
   Everybody bids at the same moment (atOnce): people at one iPad each have their own part of it (the engine's split screen).
   ===================================================================== */
const GladiatorsGame = (() => {
  const D = GAME_DATA, E = ArenaRules, H = E.H, P = ArenaPieces, copy = x => JSON.parse(JSON.stringify(x)), run = f => ({ anytime: true, run: f });
  return TL.defineGame({
    id: 'gladiators', version: 1, title: D.title, tagline: 'Buy monsters. Send them into the arena. Be the last one standing.', credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: D.players[0], max: D.players[1] },
    components: P.components, faces: P.faces, layout: P.layout, theme: 'wood', reload: 'table', atOnce: true, undoRow: false,
    table: GladiatorsTable,
    help: 'First buy monsters at the auction: anyone can bid at any time.\n\nThen battle: everybody plays one monster in turn, and only the strongest survives. The last player with monsters wins.',
    setup: o => E.setup(o),
    moves: Object.assign({}, H.moves, { reveal: run((s, m, c) => E.reveal(s, c.seat, m.card)), first: run((s, m, c) => E.first(s, c.seat, m.who)), play: run((s, m, c) => E.play(s, c.seat, m.card)) }),
    legalMoves(s, seat) {
      if (s.phase === 'sale') return H.legal(s, seat); if (!E.active(s).includes(seat)) return [];
      return s.phase === 'choose' ? E.alive(s).map(who => ({ move: 'first', args: { who }, ui: { tap: 'first-' + who } })) : s.hand[seat].map(card => ({ move: s.phase === 'reveal' ? 'reveal' : 'play', args: { card }, ui: { tap: 'mine-' + card } }));
    },
    active: E.active,
    viewFor(s, seat) { const v = H.view(copy(s), seat); if (v.reveal) for (const i of Object.keys(v.reveal.picks)) if (Number(i) !== seat) v.reveal.picks[i] = '?'; return v; },
    isOver: s => s.phase === 'over',
    result: s => (s.phase === 'over' ? { winners: E.alive(s) } : null),
    resultText: (s, names) => { const W = E.alive(s); return { title: W.length ? names[W[0]] + ' won' : 'Nobody bought a monster', lines: W.length ? [`${E.count(s, W[0])} monsters left after ${s.battles} battles`] : [] }; },
    bots: ArenaBots,
    // there is time to look at a new monster, and at the end of a battle
    botWait: s => (s.phase === 'battle' ? (s.ring.i ? 1500 : 2600) : s.phase === 'reveal' ? 900 : s.phase === 'choose' ? 2200 : s.house.step === 'pay' ? 1300 : s.house.step === 'bid' && !s.auction.high && !s.auction.passed.length ? 2400 : 1000),
    score: (s, seat) => E.count(s, seat),
    undoStops: () => true,          // (a live auction)
    sounds: { bid: 'coin', pass: 'tap', pay: 'place', refuse: 'lose', discard: 'flip', reveal: 'flip', first: 'tap', play: 'place' },
    check(s) {
      const all = s.removed.concat(s.hand.flat(), s.front.flat(), s.gone, s.ring && s.ring.top ? [s.ring.top.card] : [], s.phase === 'sale' ? s.house.queue.concat(s.house.lots) : []); if (new Set(all).size !== all.length) return 'a monster is there twice';
      for (let i = 0; i < s.seats; i++) if (s.house.hands[i].length + s.house.decks[i].length + s.house.discards[i].length !== D.bids.length) return 'a bid card is lost'; return null;
    },
  });
})();
