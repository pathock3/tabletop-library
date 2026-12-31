// This game's achievements (engine/achievements.js, spec/achievements.md).
TL.achievements.define('mountaineering', [
  { id: 'hard', tier: 'gold', title: 'First to the peak', text: 'Reach the peak before a Hard climber.', end: true, when: (s, x) => TL.achievements.beatHard(x) },
  TL.achievements.LATER,
]);
