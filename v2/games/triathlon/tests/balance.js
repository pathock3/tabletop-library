// Triathlon between computer players only (v2/tests/fair.js).
module.exports = {
  seats: { min: 2, max: 4, usual: 4 }, levels: ['easy', 'normal', 'hard'],
  note: 'Triathlon\'s real cards are not in yet, so this was played with stand-in cards and says nothing about the real game.',
  play(get, { seed, seats, lineup, random }) {
    const E = get('Engine'), B = get('Bots'), standIns = !E.ready(false), g = E.newGame({ seed, standIns, humans: [], settings: { bots: seats - 1 } }), order = g.order.slice();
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
