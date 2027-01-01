// This game's achievements (engine/achievements.js, spec/achievements.md). Beating the game is a win on the middle level; the best level is platinum (until January 1, 2027 it was the gold one). Why the others: NOTES.md.
// The shoppers' level is a setting of the whole game, and the game ends in its own rules (isOver: false).
(() => {
  const A = TL.achievements, N = TL.rivals;
  function won(s, x, level) {
    const g = s.g; if (g.phase !== 'over' || N.rank(Engine.Rivals.level(g.cfg.botSpeed)) < N.rank(level)) return false;
    const likes = g.players.map((_, i) => Engine.totalLikes(g, i)), most = Math.max(...likes), seats = f => g.players.map((p, i) => (f(p, i) ? i : -1)).filter(i => i >= 0);
    return A.beat(level, x, { winners: seats((_, i) => likes[i] === most), hard: seats(p => !p.human) });
  }
  // what the round that was just counted brought this player, an Invite at a time: [{ name, likes, category, shape }]; nothing in a game without computers
  const brought = (s, x) => (!s.g.results || !s.g.players.some(p => !p.human) ? [] : s.g.results.players[x.seat].byInvite.map(r => Object.assign({ likes: r.likes }, SHEET.invites.find(i => i.name === r.name))));
  A.define('thrift-shop', [
    { id: 'win', tier: 'gold', title: 'Looking good', text: `Win a game against the computer on ${N.orHarder('skilled')}.`, end: true, when: (s, x) => won(s, x, 'skilled'), before: store => +store.get('medal:hard') > 0 },
    { id: 'hard', tier: 'platinum', title: 'Best dressed', text: `Win a game against the computer on ${N.name('master')}.`, end: true, when: (s, x) => won(s, x, 'master') },
    { id: 'bridesmaid', tier: 'platinum', title: 'Always the bridesmaid', text: 'Come second on an Invite where second place wins, like the Wedding, and take its top payout.',
      when: (s, x) => brought(s, x).some(r => r.shape === 'Second place wins' && r.likes >= (s.g.n === 2 ? 3 : 5)) },
    { id: 'butterfly', tier: 'platinum', title: 'Social butterfly', text: 'Score Likes on an Invite of every kind: School, Work, Family, Celebration, Holiday, Outing and Social.', of: 7, each: (s, x) => brought(s, x).filter(r => r.likes > 0).map(r => r.category.toLowerCase()) },
  ]);
})();
