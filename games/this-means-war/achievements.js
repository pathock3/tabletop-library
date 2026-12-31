// This game's achievements (engine/achievements.js, spec/achievements.md). The computer is not a seat of the engine here: its level is in the state. A war nobody wins has winner -1.
TL.achievements.define('this-means-war', [
  { id: 'hard', tier: 'gold', title: 'War hero', text: 'Win a war against the computer on Hard.', end: true,
    when: (s, x) => s.mode === 'ai' && s.level === 'hard' && s.g.step === 'over' && s.g.winner === s.human },
  TL.achievements.LATER,
]);
