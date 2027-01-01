// This game's achievements (engine/achievements.js, spec/achievements.md). One gold for each opponent of the Campaign (Patrick, December 31, 2026). A draw is no win: the campaign says who is beaten.
TL.achievements.define('fossil-frenzy', [['beginner', 'Pip'], ['novice', 'Captain Barnaby Gull'], ['normal', 'Rosa'], ['challenging', 'Professor Odessa Finch'], ['master', 'the Sand Sphinx']].map(([level, name], i, all) => ({
  id: 'beat-' + level, tier: 'gold', title: 'Beat ' + name, text: `Win level ${i + 1} of the Campaign.`,
  when: (s, x) => x.over && !!x.progress && all.slice(i).some(([l]) => x.progress.beaten.includes(l)),
  before: store => all.slice(i).some(([l]) => ((store.json('campaign') || {}).beaten || []).includes(l)),          // (a harder one counts for every easier one)
})).concat(TL.achievements.LATER));
