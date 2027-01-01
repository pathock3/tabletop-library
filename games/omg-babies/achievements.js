// This game's achievements (engine/achievements.js, spec/achievements.md). Beating the game is a win on the middle level; the best level is platinum (until January 1, 2027 it was the gold one, so its id says nothing). Why the others: NOTES.md.
(() => {
  const A = TL.achievements, N = TL.rivals, me = (s, x) => s.g.players[x.seat];
  A.define('omg-babies', [
    { id: 'win', tier: 'gold', title: 'Home in one piece', text: `Win a game against the computer on ${N.orHarder('skilled')}.`, end: true, when: (s, x) => x.over && A.beat('skilled', x), before: store => +store.get('medal:hard') > 0 },
    { id: 'hard', tier: 'platinum', title: 'Parent of the year', text: `Win a game against the computer on ${N.name('master')}.`, end: true, when: (s, x) => x.over && A.beatHard(x) },
    { id: 'joy-30', tier: 'platinum', title: 'Bundle of joy', text: 'Reach 30 Joy.', when: (s, x) => me(s, x).peak >= 30 },
    { id: 'two-babies', tier: 'platinum', title: 'Two is plenty', text: `Win on ${N.orHarder('skilled')} with no more than two babies.`, end: true, when: (s, x) => x.over && me(s, x).babies.length <= 2 && A.beat('skilled', x) },
  ]);
})();
