// This game's achievements (engine/achievements.js, spec/achievements.md). One for each of the five games. A single game is enough, also inside a match.
(() => {
  const over = g => g.vs === 'cpu' && Engine.Rivals.level(g.level) === 'master' && (g.phase === 'gameover' || g.phase === 'matchover');
  const beat = (kind, title, name) => ({ id: 'hard-' + kind, tier: 'gold', title, text: `Win a game of ${name} against the computer on ${TL.rivals.name('master')}.`, end: true, when: s => s.g.kind === kind && over(s.g) && s.g.winner === 0 });
  TL.achievements.define('mini-roll-writes', [
    beat('darts', 'Sharpest dart', 'Wizard Darts'), beat('ship', 'Radar master', 'Wizard Battleship'), beat('lie', 'Poker face', 'Where’s the Lie?'), beat('tp', 'Bullseye', 'Target Practice'),
    // (the Survivor Dice Game names no winner: you beat the others with a better advantage than each of them)
    { id: 'hard-survivor', tier: 'gold', title: 'Outlast them', text: `Earn a better advantage than both computers on ${TL.rivals.name('master')} in the Survivor Dice Game.`, end: true,
      when: s => s.g.kind === 'survivor' && over(s.g) && s.g.players.slice(1).every(p => Engine.svReward(p) < Engine.svReward(s.g.players[0])) },
    TL.achievements.LATER,
  ]);
})();
