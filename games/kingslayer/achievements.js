// This game's achievements (engine/achievements.js, spec/achievements.md). The Rules Lab can make winning as easy as you like (4 coins, say), so a game with changed rules does not count.
TL.achievements.define('kingslayer', [
  { id: 'hard', tier: 'gold', title: 'The crown is yours', text: 'Win a game against the computer on ' + TL.rivals.name('master') + ', with the rules as they are (nothing changed in the Rules Lab).', end: true,
    when: (s, x) => s.g.phase === 'over' && !Object.keys((x.options || {}).rules || {}).length && TL.achievements.beatHard(x, { winners: s.g.winners || [] }) },
  TL.achievements.LATER,
]);
