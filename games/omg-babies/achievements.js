// This game's achievements (engine/achievements.js, spec/achievements.md).
TL.achievements.define('omg-babies', [
  { id: 'hard', tier: 'gold', title: 'Parent of the year', text: 'Win a game against the computer on ' + TL.rivals.name('master') + '.', end: true,
    when: (s, x) => TL.achievements.beatHard(x) },
  TL.achievements.LATER,
]);
