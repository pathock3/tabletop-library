// This game's achievements (engine/achievements.js, spec/achievements.md). One gold for each opponent of the Campaign (Patrick, December 31, 2026). A draw is no win: the campaign says who is beaten.
TL.achievements.define('fossil-frenzy', [['beginner', 'Pip'], ['novice', 'Captain Barnaby Gull'], ['normal', 'Rosa'], ['challenging', 'Professor Odessa Finch'], ['master', 'the Sand Sphinx']].map(([level, name], i) => ({
  id: 'beat-' + level, tier: 'gold', title: 'Beat ' + name, text: `Win level ${i + 1} of the Campaign.`,
  when: (s, x) => x.over && !!x.progress && x.progress.beaten.includes(level),
  before: store => ((store.json('campaign') || {}).beaten || []).includes(level),
})).concat(TL.achievements.LATER));
