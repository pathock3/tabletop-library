// This Means WAR! between two computers (tests/fair.js): the library's five levels (engine/modules/rivals.js), and a beginner against each level (--climb).
module.exports = {
  seats: { min: 2, max: 2 }, levels: ['casual', 'capable', 'skilled', 'expert', 'master'], variants: { basic: 'the Basic cards on both sides', factions: 'two different factions' },
  note: 'the computer never builds the Spy Shack, and does not ask with the Spy Network or look with the All-Seeing Eye, so those abilities are worth nothing here.',
  play(get, { seed, random, variant, lineup }) {
    const E = get('Engine'), B = get('Bots'), pick = random.shuffle(E.offered.filter(f => !f.basic || variant === 'basic').map(f => f.id)), dials = lineup.map(l => B.Rivals.dials(l));
    const factions = variant === 'factions' ? pick.slice(0, 2) : ['basic', 'basic'], first = seed % 2, s = E.createGame({ first, factions, seed });
    let steps = 0;
    for (let no = 0; s.step !== 'over' && steps < 20000; steps++) {          // (a refused choice is chosen again, as the game's screen does)
      const p = E.actor(s); if (p == null || no > 50) return null;
      no = E.apply(s, Object.assign({ by: p }, B.nextAction(E.viewFor(s, p), () => random.next(), dials[p]))).ok ? 0 : no + 1;
    }
    return s.step === 'over' ? { winners: s.winner < 0 ? [] : [s.winner], steps, order: [first, 1 - first], has: variant === 'factions' ? factions.map(f => [f]) : undefined } : null;
  },
};
