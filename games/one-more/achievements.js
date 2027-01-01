// This game's achievements (engine/achievements.js, spec/achievements.md).
TL.achievements.define('one-more', [          // ('hard' is The Dragon's id in data.js)
  { id: 'hard', tier: 'gold', title: 'Nerves of steel', text: 'Beat The Dragon, in the campaign or a custom game.', end: true,
    when: (s, x) => TL.achievements.beatHard(x) },
  TL.achievements.LATER,
]);
