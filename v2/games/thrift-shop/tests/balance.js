// Thrift Shop between computer shoppers only (v2/tests/fair.js). Their levels (Easy, Medium, Hard in Settings) differ in how
// fast they grab, on the thrift's own clock, and in how well they read the Invites.
module.exports = {
  seats: { min: 2, max: 8, usual: 4 }, levels: ['slow', 'normal', 'fast'], same: 'normal',
  note: 'slow is Easy, normal is Medium, fast is Hard. Everybody shops at once, so the order is just their places at the table.',
  play(get, { seed, seats, lineup }) {
    const E = get('Engine'), B = get('Bots'), s = E.newGame({ seed, humans: [], settings: { bots: seats - 1 } }), ids = lineup.map((_, i) => i), wait = i => B.delaySecs({ botSpeed: lineup[i] }, E.rnd(s));
    s.players.forEach((p, i) => { p.level = lineup[i]; });
    let steps = 0;
    while (s.phase !== 'over' && steps < 20000) {
      if (s.phase === 'invite') { for (const i of ids) E.apply(s, { type: 'start', seat: i }); if (s.phase === 'invite') s.phase = 'thrift'; for (const i of ids) B.targetInvite(s, i); }
      else if (s.phase === 'thrift') {
        const at = ids.map(wait);
        for (;;) { const i = ids.reduce((a, b) => (at[b] < at[a] ? b : a)); if (at[i] >= s.cfg.thriftSecs) break; const a = B.decide(s, i); if (a) E.apply(s, a); steps++; at[i] += wait(i); }
        E.apply(s, { type: 'endThrift' });
      }
      else if (s.phase === 'build') B.buildAll(s);
      else if (s.phase === 'swap') B.swapAll(s);
      else if (s.phase === 'keep') { for (const i of ids) if (s.phase === 'keep') B.keep(s, i); for (const i of ids) B.targetInvite(s, i); }
      else E.apply(s, { type: 'next', seat: 0 });
      steps++;
    }
    if (s.phase !== 'over') return null;
    const likes = s.players.map(p => p.likes.reduce((a, b) => a + b, 0)), top = Math.max(...likes);
    return { winners: ids.filter(i => likes[i] === top), steps };
  },
};
