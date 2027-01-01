// This game's achievements (engine/achievements.js, spec/achievements.md). Why the platinum ones: NOTES.md.
(() => {
  const all = p => Engine.cleared(Engine.cleanProgress(p)) === Engine.ROWS;
  // the digits of the best Gauntlet run, once it is over (until then the last card can still be one you missed)
  const run = (id, title, text, n) => ({ id, tier: 'platinum', title, text, when: s => s.s.mode === 'gauntlet' && s.s.phase === 'over' && s.s.progress.best >= n, before: store => (store.json('look-progress') || {}).best >= n });
  TL.achievements.define('memorize-pi', [
    { id: 'all-rows', tier: 'gold', title: 'All 100 digits', text: 'Clear all ten rows.', when: s => s.s.phase === 'cleared' && all(s.s.progress), before: store => { const { rows } = store.json('look-progress') || {}; return Array.isArray(rows) && rows.slice(0, 10).filter(Boolean).length === 10; } },
    run('run-50', 'Halfway round', 'Get 50 digits right in a single Gauntlet run.', 50),
    run('run-100', 'Full circle', 'Get all 100 digits right in a single Gauntlet run.', 100),
  ]);
})();
