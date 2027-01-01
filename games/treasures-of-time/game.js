/* =====================================================================
   Treasures of Time on the engine (TL.defineGame). The rules are rules.js, the computer collectors bots.js, the screens table.js and theme.js.
   Everybody bids at the same moment (atOnce): people at one iPad each have their own part of it (the engine's split screen).
   ===================================================================== */
const TreasuresGame = (() => {
  const D = GAME_DATA, E = TreasureRules, H = E.H, P = TreasuresPieces, copy = x => JSON.parse(JSON.stringify(x));
  const doing = s => (s.phase === 'over' ? [] : s.phase === 'recess' ? s.ready.map((r, i) => (r ? -1 : i)).filter(i => i >= 0) : s.house.step === 'hold' ? [s.wild.seat] : H.waiting(s));
  return TL.defineGame({
    id: 'treasures-of-time', version: 1, title: D.title, tagline: 'Outbid your rivals for the treasures of four eras.', credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: D.players[0], max: D.players[1] },
    components: P.components, faces: P.faces, layout: P.layout, theme: 'wood', reload: 'table', atOnce: true, undoRow: false,
    table: TreasuresTable,
    help: 'Bid on the treasure that is up. Anyone can bid at any time, until everybody else has passed.\n\nPay with one or two of your bid cards. Your two best treasures of each era count, and your lowest era is dropped.',
    setup: o => E.setup(o),
    ...TL.campaign.ladder(D.campaign, s => E.places(s).filter(x => x.place === 1).map(x => x.who)),
    moves: Object.assign({}, H.moves, { assign: { anytime: true, run: (s, m, c) => E.assign(s, m.era, c.seat) }, ready: { anytime: true, run: (s, m, c) => E.ready(s, c.seat) } }),
    legalMoves: (s, seat) => (s.phase === 'over' ? [] : s.phase === 'recess' ? (s.ready[seat] ? [] : [{ move: 'ready', ui: { tap: 'ready' } }]) : s.house.step === 'hold' ? (s.wild.seat === seat ? E.ERAS.map(era => ({ move: 'assign', args: { era }, ui: { tap: 'era-' + era } })) : []) : H.legal(s, seat)),
    active: doing,
    viewFor(s, seat) { const v = H.view(copy(s), seat); v.later = v.later.map(() => 0); return v; },
    isOver: s => s.phase === 'over',
    result: s => (s.phase === 'over' ? { winners: E.places(s).filter(x => x.place === 1).map(x => x.who) } : null),
    resultText: (s, names) => ({ title: E.places(s).filter(x => x.place === 1).map(x => names[x.who]).join(' and ') + ' won', lines: E.places(s).map(x => `${names[x.who]}: ${E.score(s, x.who).total}`) }),
    ...TreasureBots.Rivals.game, bots: TreasureBots.Rivals.bots(TreasureBots.choose),
    // a new lot can be looked at before anybody bids on it
    botWait: s => (s.phase !== 'sale' ? 500 : s.house.step === 'pay' ? 1300 : s.house.step === 'bid' && !s.auction.high && !s.auction.passed.length ? 2400 : 1000),
    score: (s, seat) => E.score(s, seat).total,
    undoStops: () => true,          // (a live auction)
    soundFor: (before, after, mv) => ({ assign: 'place', ready: 'shuffle' }[mv.move] || H.sounds(before, after, mv)),
    check(s) { const n = s.won.flat().length + s.later.length + s.house.lots.length + s.house.queue.length - (s.house.step === 'hold' ? 1 : 0); if (n > E.deck(s.seats).length) return 'too many treasures'; for (let i = 0; i < s.seats; i++) if (s.house.hands[i].length + s.house.decks[i].length + s.house.discards[i].length !== D.bids.length) return 'a bid card is lost'; return null; },
  });
})();
