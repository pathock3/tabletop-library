// This game's achievements (engine/achievements.js, spec/achievements.md). Gold is the campaign: each wizard is a game of its own, so none counts for another. Platinum is the best player beaten in each of the
// five games, and a special way to win three of them (why these: NOTES.md). A single game is enough everywhere, also inside a match. ('hard-…': what the top level was called once; an id never changes)
(() => {
  const A = TL.achievements, N = TL.rivals, over = g => g.vs === 'cpu' && (g.phase === 'gameover' || g.phase === 'matchover'), on = (g, level) => N.rank(Engine.Rivals.level(g.level)) >= N.rank(level);
  const won = (g, kind, level) => g.kind === kind && over(g) && on(g, level) && g.winner === 0;
  const best = (kind, title, name) => ({ id: 'hard-' + kind, tier: 'platinum', title, text: `Win a game of ${name} against the computer on ${N.name('master')}.`, end: true, when: s => won(s.g, kind, 'master') });
  A.define('mini-roll-writes', A.ladder([['tp', 'Tumble'], ['darts', 'Zing'], ['lie', 'Madame Maybe'], ['survivor', 'the ember twins'], ['ship', 'Professor Ping']], { own: true }).concat([
    best('darts', 'Sharpest dart', 'Wizard Darts'), best('ship', 'Radar master', 'Wizard Battleship'), best('lie', 'Poker face', 'Where’s the Lie?'), best('tp', 'Bullseye', 'Target Practice'),
    // (the Survivor Dice Game names no winner: you beat the others with a better advantage than each of them)
    { id: 'hard-survivor', tier: 'platinum', title: 'Outlast them', text: `Earn a better advantage than both computers on ${N.name('master')} in the Survivor Dice Game.`, end: true,
      when: s => s.g.kind === 'survivor' && over(s.g) && on(s.g, 'master') && s.g.players.slice(1).every(p => Engine.svReward(p) < Engine.svReward(s.g.players[0])) },
    { id: 'truth', tier: 'platinum', title: 'Nothing but the truth', text: `Win a game of Where’s the Lie? against the computer on ${N.name('master')} without telling a single lie.`, end: true,
      when: s => won(s.g, 'lie', 'master') && s.g.hist.every(h => h.by === 0 || !h.lied) },          // (by: whoever could call it a lie, so the other wizard's claims)
    { id: 'high-darts', tier: 'platinum', title: 'Head in the clouds', text: `Win a game of Wizard Darts against the computer on ${N.orHarder('skilled')}, aiming at 9 or 10 with every throw.`, end: true,
      when: (s, x) => won(s.g, 'darts', 'skilled') && !x.memo.late && x.memo.low >= 9 },
    { id: 'quiet-radar', tier: 'platinum', title: 'One ping only', text: `Win a game of Wizard Battleship against the computer on ${N.orHarder('skilled')} with no more than 3 radar rolls.`, end: true,
      when: s => won(s.g, 'ship', 'skilled') && s.g.log.filter(l => l.k === 'radar' && l.seat === 0).length <= 3 },
    { id: 'eleven-flames', tier: 'extra', title: 'Until Final 5', text: 'Earn the longest idol in the Survivor Dice Game: stop with 11 flames or more.', when: s => s.g.kind === 'survivor' && s.g.vs === 'cpu' && (s.g.turn > 0 || s.g.phase === 'gameover') && !s.g.players[0].out && s.g.players[0].flames >= 11 },
  ]), {
    // Wizard Darts: the lowest number you have aimed at in this game of the match
    watch: (memo, s, was) => {
      if (s.g.kind !== 'darts') return; if (s.g.gameNo !== was.g.gameNo) { delete memo.late; delete memo.low; }
      const l = s.g.last; if (was.g.phase === 'throw' && was.g.turn === 0 && l) memo.low = Math.min(memo.low || 10, l.n);
    },
  });
})();
