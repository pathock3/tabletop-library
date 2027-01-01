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
    ...TL.campaign.ladder(D.campaign, E.alive),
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
    ...ArenaBots.Rivals.game, bots: ArenaBots.Rivals.bots(ArenaBots.choose),
    // there is time to look at a new monster, and at the end of a battle
    botWait: s => (s.phase === 'battle' ? (s.ring.i ? 1500 : 2600) : s.phase === 'reveal' ? 900 : s.phase === 'choose' ? 2200 : s.house.step === 'pay' ? 1300 : s.house.step === 'bid' && !s.auction.high && !s.auction.passed.length ? 2400 : 1000),
    score: (s, seat) => E.count(s, seat),
    undoStops: () => true,          // (a live auction)
    // sand and iron: a gate goes up for every battle, and a monster lands as heavily as it is strong
    soundBook: ({ noise, wood, metal, at }) => ({
      gate: { level: 0.84, v: [0, .1, .2, .3, .4].flatMap((t, i) => at(t, [noise(.05, .5, { bp: 1900 + i * 90, q: 1.4 })].concat(metal(520 + i * 22, .09, .22)))).concat(at(.54, wood(210, .2, .5).concat(noise(.09, .7, { bp: 640, q: .8 })))), cents: 40, db: 1, room: 'cue' },
      land: { level: 1.18, v: [{ w: 'sine', f: [170, 70], d: .22, g: .4, a: .002 }, noise(.06, 1.1, { bp: 1000, q: .7 }), noise(.3, .3, { bp: [2300, 900], q: .7, a: .03 })], cents: 80, db: 1 },
    }),
    soundFor(before, after, mv) {
      const gate = after.battles > before.battles ? [{ name: 'gate', after: mv.move === 'play' ? 900 : 350 }] : [];
      if (mv.move === 'play') { const hurt = !!after.last && after.battles > before.battles ? after.last.plays[after.last.plays.length - 1] : after.ring && after.ring.plays[after.ring.plays.length - 1]; return [{ name: 'land', rate: 1.3 - .055 * E.power(mv.args.card) }].concat(hurt && !hurt.beat ? [{ name: 'miss', after: 260 }] : [], gate); }
      return (mv.move === 'reveal' ? ['flip'] : mv.move === 'first' ? [] : H.sounds(before, after, mv)).concat(gate);
    },
    check(s) {
      const all = s.removed.concat(s.hand.flat(), s.front.flat(), s.gone, s.ring && s.ring.top ? [s.ring.top.card] : [], s.phase === 'sale' ? s.house.queue.concat(s.house.lots) : []); if (new Set(all).size !== all.length) return 'a monster is there twice';
      for (let i = 0; i < s.seats; i++) if (s.house.hands[i].length + s.house.decks[i].length + s.house.discards[i].length !== D.bids.length) return 'a bid card is lost'; return null;
    },
  });
})();
