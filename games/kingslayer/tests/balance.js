// Kingslayer between computer houses only (tests/fair.js). Everybody acts at once, so the order counts from the first sovereign.
module.exports = {
  seats: { min: 4, max: 10, usual: 6 }, levels: ['casual', 'skilled', 'master'],
  note: 'in Kingslayer player 1 is the house that starts as sovereign, and the others follow round the table.',
  play(get, { seed, seats, lineup }) {
    const E = get('Engine'), B = get('Bots'), most = get('GAME_DATA').sim.maxRounds, s = E.newGame({ humans: [], houses: seats, level: lineup[0], rules: {}, seed });
    let steps = 0;
    while (s.phase !== 'over' && s.round <= most && steps < 100000) {
      // (Bots.step, with each house at its own level)
      const seat = E.pending(s)[0]; if (seat === undefined) return null;
      s.level = lineup[seat]; if (!B.step(s)) return null; steps++;
    }
    return s.phase === 'over' ? { winners: s.winners.slice(), steps, order: lineup.map((_, k) => (s.startSov + k) % seats) } : null;
  },
};
