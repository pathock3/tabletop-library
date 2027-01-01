// This game's achievements (engine/achievements.js, spec/achievements.md).
TL.achievements.define('gladiators', [
  { id: 'hard', tier: 'gold', title: 'Last one standing', text: 'Beat The Emperor, in the campaign or a custom game.', end: true,
    when: (s, x) => TL.achievements.beatHard(x) },
  TL.achievements.LATER,
]);
