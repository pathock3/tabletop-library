// This game's achievements (engine/achievements.js, spec/achievements.md). Playing the AI is always against one computer of each level at once, and they are no seats of the
// engine: the game's own result says whether you hold the Crown. The best game kept on the device knows whether it was won.
TL.achievements.define('dig-dig-boom', [
  { id: 'crown', tier: 'gold', title: 'The Crown is yours', text: 'Win a game against the AI opponents.', end: true,
    when: s => s.mode === 'match' && !!s.m.result && !!s.m.result.human, before: store => !!(store.json('look-ddb.bestgame.v1') || {}).won },
  TL.achievements.LATER,
]);
