// This game's achievements (engine/achievements.js, spec/achievements.md). New game always seats you with one computer of each level; Pass & Play has the best one at the table with two people. The game ends in its own rules (isOver: false).
TL.achievements.define('stackjack', [
  { id: 'hard', tier: 'gold', title: 'Beat the table', text: 'Win a game with ' + TL.rivals.name('master') + ' at the table.', end: true,
    when: (s, x) => s.g.phase === 'over' && TL.achievements.beatHard(x, { winners: [s.g.winner] }) },
  TL.achievements.LATER,
]);
