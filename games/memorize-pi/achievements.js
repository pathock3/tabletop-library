// This game's achievements (engine/achievements.js, spec/achievements.md).
(() => {
  const all = p => Engine.cleared(Engine.cleanProgress(p)) === Engine.ROWS;
  TL.achievements.define('memorize-pi', [
    { id: 'all-rows', tier: 'gold', title: 'All 100 digits', text: 'Clear all ten rows.', when: s => s.s.phase === 'cleared' && all(s.s.progress), before: store => all(store.json('look-progress')) },
    TL.achievements.LATER,
  ]);
})();
