// This Means WAR! between two computers (v2/tests/fair.js). The computer has one level.
module.exports = {
  seats: { min: 2, max: 2 }, levels: ['normal'], variants: { basic: 'the Basic cards on both sides', factions: 'two different factions' },
  note: 'This Means WAR! has one computer level, and it plays simply (it never uses the Spy Shack, and picks many answers at random), so a faction\'s share says how it does in simple hands.',
  play(get, { seed, random, variant }) {
    const E = get('Engine'), B = get('Bots'), pick = random.shuffle(E.offered.filter(f => !f.basic || variant === 'basic').map(f => f.id));
    const factions = variant === 'factions' ? pick.slice(0, 2) : ['basic', 'basic'], first = seed % 2, s = E.createGame({ first, factions, map: 'small', seed });
    let steps = 0;
    for (let no = 0; s.step !== 'over' && steps < 20000; steps++) {          // (a refused choice is chosen again, as the game's screen does)
      const p = E.actor(s); if (p == null || no > 50) return null;
      no = E.apply(s, Object.assign({ by: p }, B.nextAction(E.viewFor(s, p), () => random.next()))).ok ? 0 : no + 1;
    }
    return s.step === 'over' ? { winners: s.winner < 0 ? [] : [s.winner], steps, order: [first, 1 - first], has: variant === 'factions' ? factions.map(f => [f]) : undefined } : null;
  },
};
