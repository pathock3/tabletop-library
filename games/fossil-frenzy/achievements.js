// This game's achievements (engine/achievements.js, spec/achievements.md). One gold for each opponent of the Campaign (Patrick, December 31, 2026); a draw is no win: the campaign says who is beaten.
// Platinum and the extra one: why these, NOTES.md.
(() => {
  const A = TL.achievements, orHarder = TL.rivals.orHarder('skilled'), me = (s, x) => s.players[x.seat], of = (x, k) => (x.memo[x.seat] || {})[k] || 0, won = (x, level) => x.over && A.beat(level, x);
  A.define('fossil-frenzy', A.ladder([['beginner', 'Pip'], ['novice', 'Captain Barnaby Gull'], ['normal', 'Rosa'], ['challenging', 'Professor Odessa Finch'], ['master', 'the Sand Sphinx']]).concat([
    { id: 'all-dug', tier: 'platinum', title: 'No map left behind', text: `Beat an opponent on ${orHarder} with every map you found dug up.`, end: true, when: (s, x) => won(x, 'skilled') && !me(s, x).sets.length },
    { id: 'landslide', tier: 'platinum', title: 'Landslide', text: `Beat an opponent on ${orHarder} by 20 points or more.`, end: true, when: (s, x) => won(x, 'skilled') && s.players.every((p, i) => i === x.seat || me(s, x).points - p.points >= 20) },
    { id: 'crown-jewels', tier: 'platinum', title: 'Crown jewels', text: 'Dig up a gem map on each of the four boards that have them: levels 2 to 5 of the Campaign.', of: 4,
      each: (s, x) => (x.players.some(p => p.kind === 'bot') && me(s, x).banked.some(b => b.gem) ? GAME_DATA.campaign.levels[s.level].id : null) },
    { id: 'one-basket', tier: 'platinum', title: 'All eggs in one basket', text: `Beat an opponent on ${orHarder} after holding three maps at once that you had not dug up yet.`, end: true, when: (s, x) => won(x, 'skilled') && of(x, 'held') >= 3 },
    { id: 'hot-trail', tier: 'extra', title: 'Hot trail', text: 'Find a map on three of your turns in a row.', when: (s, x) => of(x, 'trail') >= 3 },
  ]), {
    // the most maps each player has held at once, and on how many of their turns in a row they have found one
    watch: (memo, s, was, x) => {
      const m = memo[x.seat] || (memo[x.seat] = {}), now = s.players[x.seat];
      m.held = Math.max(m.held || 0, now.sets.length); if (now.poppedSets > was.players[x.seat].poppedSets) { m.trail = (m.trail || 0) + 1; m.hit = true; }
      if (x.move === 'endTurn') { if (!m.hit) m.trail = 0; m.hit = false; }
    },
  });
})();
