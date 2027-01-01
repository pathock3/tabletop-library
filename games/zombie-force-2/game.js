/* =====================================================================
   Zombie Force 2 on the engine (TL.defineGame). The rules are rules.js, the computer players bots.js, the screens table.js and theme.js.
   ===================================================================== */
const ZombieForceGame = (() => {
  const D = GAME_DATA, E = ZombieRules, P = ZombiePieces;
  return TL.defineGame({
    id: 'zombie-force-2', version: 1, title: D.title, tagline: D.tagline, credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: D.players[0], max: D.players[1], colours: D.colours.map(c => c[0]) },
    components: P.components, faces: P.faces, layout: P.layout, theme: 'night', reload: 'table',
    table: ZombieTable,
    help: 'Build bridges into the other bases and capture their leaders. Whoever has captured the most when only one player is left wins the match. The first to win three matches wins the game.\n\nOn your turn, draw a red or a black card, then play or discard one.\n\nPut a card in your Worksite of its colour. A straight there is a bridge: you capture the leader of that colour. Or throw a card away to remove the same card from a Worksite into your own base.\n\nAn Ace is any number, but only to complete a bridge. A Jack clears a Worksite into your base.',
    setup: o => { const s = ZombieBots.Rivals.setup(E.setup(o), o), L = ZombieBots.Rivals.rival(s); if (L) s.need = L.wins; return s; },
    ...TL.campaign.ladder(D.campaign, s => (s.phase === 'over' ? [s.places[0]] : [])),
    moves: Object.fromEntries(Object.entries(E.moves).map(([k, run]) => [k, k === 'next' ? { anytime: true, run } : run])),
    legalMoves: (s, seat) => E.legal(s, seat),
    active: s => (s.phase === 'over' ? [] : s.phase === 'scored' ? s.people.slice() : [s.turn]),
    isOver: s => s.phase === 'over',
    result: s => (s.phase === 'over' ? { winners: [s.places[0]] } : null),
    resultText: (s, names) => ({ title: names[s.places[0]] + ' won', lines: s.places.map(i => `${names[i]}: ${s.wins[i]} ${s.wins[i] === 1 ? 'match' : 'matches'}`) }),
    ...ZombieBots.Rivals.game, bots: ZombieBots.Rivals.bots(ZombieBots.choose), botWait: s => (s.phase === 'draw' ? 700 : 1300) * (s.people.every(i => s.out.includes(i)) ? .5 : 1),          // (quicker when every person is out and only watches)
    score: (s, seat) => s.wins[seat] * 10 + E.taken(s, seat),          // (only for the fairness tool)
    undoStops: TL.changed(s => [s.rng, s.turn, s.match, s.phase === 'draw']),          // (a card drawn, or your turn over)
    // planks and iron: a bridge is nailed together, locks into place, and the cage shuts on a Leader
    soundBook: ({ noise, wood, metal, at }) => ({
      plank: { level: 0.71, v: wood(310, .15, .6).concat(noise(.02, .6, { bp: 1500, q: .8 }), at(.09, wood(390, .1, .3)), at(.17, metal(1700, .05, .16)), at(.17, [noise(.012, .5, { bp: 2900, q: 1 })])), cents: 110, db: 1.5 },
      lock: { level: 0.6, v: metal(430, .5, .34).concat([noise(.05, .8, { bp: 1100, q: .8 }), { w: 'sine', f: [140, 70], d: .25, g: .5, a: .002 }], at(.1, metal(610, .3, .18))), cents: 40, db: 1, room: 'cue' },
      cage: { level: 0.46, v: [0, .06, .12, .18].flatMap((t, i) => at(t, metal(900 + i * 60, .06, .2).concat(noise(.02, .4, { bp: 2300, q: 1.3 })))).concat(at(.27, metal(360, .7, .42)), at(.27, [noise(.05, .9, { bp: 950, q: .8 }), { w: 'sine', f: [120, 55], d: .3, g: .6, a: .002 }])), cents: 40, db: 1, room: 'cue' },
      snap: { level: 1.14, v: [0, .03, .07, .12].flatMap((t, i) => at(t, [noise(.022, .9 - i * .18, { bp: 1200 + (i * 3 % 4) * 600, q: .9 })].concat(wood(480 - i * 50, .06, .35 - i * .07)))), cents: 140, db: 1.5 },
    }),
    soundFor(before, after, mv) {
      if (after.last && after.last.what === 'bridge' && after.last !== before.last && mv.move === 'build') return ['plank', { name: 'lock', after: 220 }, { name: 'cage', after: 640 }];
      return { draw: 'draw', build: 'plank', defend: 'snap', jack: ['snap', { name: 'snap', after: 130, rate: .85 }], exchange: 'draw', discard: 'flip', next: 'shuffle' }[mv.move];
    },
    banner: v => (v.phase === 'draw' ? 'Draw a card' : v.phase === 'play' ? 'Play or discard a card' : 'The match is over'),
    check(s) {
      const all = Object.values(s.zones).flatMap(z => z.items); if (all.length !== 44 + 2 * s.seats || new Set(all).size !== all.length) return 'a card is lost';
      if (s.phase === 'draw' && E.alive(s).some(i => E.items(s, 'hand@' + i).length !== 2)) return 'a hand is not two cards'; return null;
    },
  });
})();
