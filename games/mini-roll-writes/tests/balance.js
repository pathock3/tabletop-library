// Mini Roll & Writes: its four games between two computer wizards, one game each (tests/fair.js).
module.exports = {
  seats: { min: 2, max: 2 }, levels: ['casual', 'skilled', 'master'], variants: { darts: 'Wizard Darts', ship: 'Wizard Battleship', lie: 'Where\'s the Lie?', tp: 'Target Practice' },
  play(get, { seed, lineup, variant }) {
    const E = get('Engine'), B = get('Bots'), s = E.newGame(variant, { vs: 'pass', seed }), first = E.pending(s).seat;
    let steps = 0;
    while (s.phase !== 'gameover' && s.phase !== 'matchover' && steps++ < 5000) { const seat = E.pending(s).seat; if (!E.apply(s, B.step(s, lineup[seat], seat)).ok) return null; }
    return s.winner === null ? null : { winners: [s.winner], steps, order: [first, 1 - first] };
  },
};
