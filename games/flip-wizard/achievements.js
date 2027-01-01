// This game's achievements (engine/achievements.js, spec/achievements.md).
TL.achievements.define('flip-wizard', [
  { id: 'hard', tier: 'gold', title: 'The better memory', text: 'Beat The Archmage, in the campaign or a custom game.', end: true,
    when: (s, x) => TL.achievements.beatHard(x) },
  TL.achievements.LATER,
]);
