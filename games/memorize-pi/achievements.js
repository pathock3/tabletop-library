// This game's achievements (engine/achievements.js, spec/achievements.md).
(() => {
  const all = p => Engine.cleared(Engine.cleanProgress(p)) === Engine.ROWS;
  TL.achievements.define('memorize-pi', [
    { id: 'all-rows', tier: 'gold', title: 'All 100 digits', text: 'Clear all ten rows.', when: s => s.s.phase === 'cleared' && all(s.s.progress), before: store => { const { rows } = store.json('look-progress') || {}; return Array.isArray(rows) && rows.slice(0, 10).filter(Boolean).length === 10; } },
    TL.achievements.LATER,
  ]);
})();
