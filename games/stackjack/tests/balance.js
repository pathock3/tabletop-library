// Stackjack between computer players only (tests/fair.js).
module.exports = {
  seats: { min: 2, max: 6, usual: 4 }, levels: ['casual', 'skilled', 'master'],
  play(get, { seed, seats, lineup }) {
    const E = get('Engine'), A = get('AI'), s = E.newGame({ seed, seats: lineup.map((level, i) => ({ name: 'P' + (i + 1), kind: 'ai', level })) }), first = s.first;
    s.pl.forEach((p, i) => { p.level = lineup[i]; });          // (a beginner or a good player too, who are no levels of the game's)
    let steps = 0;
    for (; s.phase !== 'over' && steps < 20000; steps++) {
      const pd = s.pending, p = pd ? null : (E.openPlayers(s) || [])[0]; if (!pd && p === undefined) return null;
      const r = pd ? E.answer(s, pd.kind === 'results' ? 'continue' : A.answer(s, pd.who)) : E.act(s, p, A.answer(s, p));
      if (!r.ok) return null;
    }
    return s.phase === 'over' ? { winners: [s.winner], steps, order: lineup.map((_, k) => (first + k) % seats) } : null;
  },
};
