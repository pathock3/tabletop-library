// Triathlon between computer players only (tests/fair.js).
module.exports = {
  seats: { min: 2, max: 4, usual: 4 }, levels: ['casual', 'skilled', 'master'],
  play(get, { seed, seats, lineup, random }) {
    const E = get('Engine'), B = get('Bots'), g = E.newGame({ seed, humans: [], settings: { bots: seats - 1 } }), order = g.order.slice();
    let steps = 0;
    while (!g.winners) {
      if (g.phase === 'results') { g.players[0].ready = false; if (!E.apply(g, { type: 'next', seat: 0 }).ok) return null; continue; }          // (it waits for a person to read the results)
      const seat = E.active(g)[0]; if (seat === undefined || steps++ > 20000) return null;
      g.cfg.level = lineup[seat];
      if (!E.apply(g, Object.assign({ seat }, B.decide(E.viewFor(g, seat), seat, () => random.next()))).ok) return null;
    }
    return { winners: g.winners.slice(), steps, order };
  },
};
