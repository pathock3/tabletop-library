// This game's achievements (engine/achievements.js, spec/achievements.md).
TL.achievements.define('treasures-of-time', [
  { id: 'hard', tier: 'gold', title: 'The finest collection', text: 'Beat The Curator, in the campaign or a custom game.', end: true,
    when: (s, x) => TL.achievements.beatHard(x) },
  TL.achievements.LATER,
]);
