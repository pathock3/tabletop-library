// This game's achievements (engine/achievements.js, spec/achievements.md).
TL.achievements.define('one-more', [
  { id: 'hard', tier: 'gold', title: 'Nerves of steel', text: 'Win a game against the computer on Hard.', end: true,
    when: (s, x) => TL.achievements.beatHard(x) },
  TL.achievements.LATER,
]);
