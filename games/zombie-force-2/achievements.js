// This game's achievements (engine/achievements.js, spec/achievements.md).
TL.achievements.define('zombie-force-2', [
  { id: 'hard', tier: 'gold', title: 'Leader of the invasion', text: 'Win a game against the computer on Hard.', end: true,
    when: (s, x) => TL.achievements.beatHard(x) },
  TL.achievements.LATER,
]);
