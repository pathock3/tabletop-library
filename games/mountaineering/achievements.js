// This game's achievements (engine/achievements.js, spec/achievements.md). Gold is the campaign; why these platinum ones and the extra one: NOTES.md. The first two levels of the campaign end at a camp, so "the whole mountain" leaves them out.
(() => {
  const A = TL.achievements, orHarder = TL.rivals.orHarder('skilled'), of = (x, k) => (x.memo[x.seat] || {})[k], won = (s, x) => x.over && !Climb.goal(s) && A.beat('skilled', x);
  const campAt = (s, name) => Climb.map(s).findIndex(p => p.camp === name);
  A.define('mountaineering', A.ladder([['nap', 'Nap'], ['clem', 'Clem'], ['yuki', 'Yuki'], ['rope', 'the rope team'], ['yeti', 'The Yeti']],
    { last: { id: 'hard', title: 'First to the peak', text: `Reach the peak before a climber on ${TL.rivals.name('master')}.`, when: (s, x) => x.over && A.beatHard(x) } }).concat([
    { id: 'speed', tier: 'platinum', title: 'Speed record', text: `Climb the whole mountain in 8 turns or fewer and win on ${orHarder}.`, end: true, when: (s, x) => won(s, x) && s.turns[x.seat] <= 8 },
    { id: 'one-breath', tier: 'platinum', title: 'In one breath', text: 'Climb from Shira Camp, or from below it, to Barafu Camp in a single turn.', when: (s, x) => !!of(x, 'breath') },
    { id: 'sure-footed', tier: 'extra', title: 'Sure-footed', text: `Win on ${orHarder} on the whole mountain without falling once.`, end: true, when: (s, x) => won(s, x) && !x.memo.late && !of(x, 'fell') },
  ]), {
    // where each climber's turn began, whether one turn took them from Shira Camp to Barafu Camp, and their falls
    watch: (memo, s, was, x) => {
      const L = s.last, m = memo[x.seat] || (memo[x.seat] = {}); if (!L || L.what !== 'climb' || L === was.last) return;
      if (!was.steps) m.from = L.from; if (L.fell !== undefined) m.fell = true;
      if (m.from !== undefined && m.from <= campAt(s, 'Shira Camp') && L.to >= campAt(s, 'Barafu Camp') && campAt(s, 'Barafu Camp') > 0) m.breath = true;
    },
  });
})();
