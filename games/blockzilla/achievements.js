// This game's achievements (engine/achievements.js, spec/achievements.md).
TL.achievements.define('blockzilla', [
  { id: 'hard', tier: 'gold', title: 'Biggest block in town', text: 'Beat Blockzilla, in the campaign or a custom game.', end: true,
    when: (s, x) => TL.achievements.beatHard(x) },
  TL.achievements.LATER,
]);
