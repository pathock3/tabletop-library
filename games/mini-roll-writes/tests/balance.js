// Mini Roll & Writes: its four games between two computer wizards, one game each (tests/fair.js).
module.exports = {
  seats: { min: 2, max: 2 }, levels: ['casual', 'capable', 'skilled', 'expert', 'master'], variants: { darts: 'Wizard Darts', ship: 'Wizard Battleship', lie: 'Where\'s the Lie?', tp: 'Target Practice' },
  // (campaign: a wizard's id, for --climb: one game against them, as the campaign plays it)
  play(get, { seed, lineup, variant, campaign }) {
    const E = get('Engine'), B = get('Bots'), s = E.newGame(campaign || variant, { vs: 'pass', seed, match: campaign ? 1 : undefined }), first = E.pending(s).seat, camp = E.Rivals.list.findIndex(l => l.id === campaign); if (camp >= 0) s.camp = camp;
    let steps = 0;
    while (s.phase !== 'gameover' && s.phase !== 'matchover' && steps++ < 5000) { const seat = E.pending(s).seat; if (!E.apply(s, B.step(s, lineup[seat], seat)).ok) return null; }
    return s.winner === null && !campaign ? null : { winners: E.winners(s), steps, order: [first, 1 - first] };
  },
};
