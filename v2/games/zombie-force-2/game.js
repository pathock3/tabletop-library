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
    setup: o => E.setup(o),
    moves: Object.fromEntries(Object.entries(E.moves).map(([k, run]) => [k, k === 'next' ? { anytime: true, run } : run])),
    legalMoves: (s, seat) => E.legal(s, seat),
    active: s => (s.phase === 'over' ? [] : s.phase === 'scored' ? s.people.slice() : [s.turn]),
    isOver: s => s.phase === 'over',
    result: s => (s.phase === 'over' ? { winners: [s.places[0]] } : null),
    resultText: (s, names) => ({ title: names[s.places[0]] + ' won', lines: s.places.map(i => `${names[i]}: ${s.wins[i]} ${s.wins[i] === 1 ? 'match' : 'matches'}`) }),
    bots: ZombieBots, botWait: s => (s.phase === 'draw' ? 700 : 1300) * (s.people.every(i => s.out.includes(i)) ? .5 : 1),          // (quicker when every person is out and only watches)
    score: (s, seat) => s.wins[seat] * 10 + E.taken(s, seat),          // (only for the fairness tool)
    undoStops: TL.changed(s => [s.rng, s.turn, s.match, s.phase === 'draw']),          // (a card drawn, or your turn over)
    sounds: { draw: 'draw', build: 'place', defend: 'flip', jack: 'flip', exchange: 'draw', discard: 'flip', next: 'shuffle' },
    banner: v => (v.phase === 'draw' ? 'Draw a card' : v.phase === 'play' ? 'Play or discard a card' : 'The match is over'),
    check(s) {
      const all = Object.values(s.zones).flatMap(z => z.items); if (all.length !== 44 + 2 * s.seats || new Set(all).size !== all.length) return 'a card is lost';
      if (s.phase === 'draw' && E.alive(s).some(i => E.items(s, 'hand@' + i).length !== 2)) return 'a hand is not two cards'; return null;
    },
  });
})();
