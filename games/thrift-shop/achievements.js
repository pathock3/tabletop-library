// This game's achievements (engine/achievements.js, spec/achievements.md). The shoppers' level is a setting of the whole game (fast is Hard), and the game ends in its own rules (isOver: false).
TL.achievements.define('thrift-shop', [
  { id: 'hard', tier: 'gold', title: 'Best dressed', text: 'Win a game against the computer on Hard.', end: true,
    when(s, x) {
      const g = s.g; if (g.phase !== 'over' || g.cfg.botSpeed !== 'fast') return false;
      const likes = g.players.map((_, i) => Engine.totalLikes(g, i)), most = Math.max(...likes), seats = f => g.players.map((p, i) => (f(p, i) ? i : -1)).filter(i => i >= 0);
      return TL.achievements.beatHard(x, { winners: seats((_, i) => likes[i] === most), hard: seats(p => !p.human) });
    } },
  TL.achievements.LATER,
]);
