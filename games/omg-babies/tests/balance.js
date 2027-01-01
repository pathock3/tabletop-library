// OMG Babies! between computer parents only (tests/fair.js).
module.exports = {
  seats: { min: 2, max: 8, usual: 4 }, levels: ['casual', 'skilled', 'master'],
  play(get, { seed, seats, lineup }) {
    const E = get('Engine'), B = get('Bots'), g = E.newGame({ seed, humans: [], settings: { bots: seats - 1 } });
    let steps = 0;
    for (; g.phase !== 'over' && steps < 5000; steps++) { g.cfg.level = lineup[g.turn]; B.turn(g, g.turn); E.apply(g, { type: 'next', seat: g.turn }); }
    return g.phase === 'over' ? { winners: g.winners.slice(), steps } : null;
  },
};
