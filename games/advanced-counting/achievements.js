// This game's achievements (engine/achievements.js, spec/achievements.md): one for every level up to 6×6. "5 by 5 should be good enough for gold", "platinum is for 6 by 6"
// (Patrick, December 31, 2026), so 5×6, on the way there, is platinum too, and 6×7 and 7×7 have none. Practice does not count, as for the records.
(() => {
  const GOLD = 'G', LEVELS = [['A', '2×2', 4], ['B', '2×3', 6], ['C', '3×3', 9], ['D', '3×4', 12], ['E', '4×4', 16], ['F', '4×5', 20], ['G', '5×5', 25], ['H', '5×6', 30], ['I', '6×6', 36]];
  const ALL = 'ABCDEFGHIJKLM';          // every level a save can name, also 7×8 and 8×8, which are gone
  const at = level => Engine.levelIndexOf(level);
  // the highest level in the saved records, read the way the game does (rules.js, Records.restore): the library asks this without the game
  const beaten = store => {
    const q = store.json('look-records') || {}, has = r => !!r && [r.mistakes, r.timeMs].every(n => Number.isFinite(n) && n >= 0);
    return [...ALL].reduce((hi, level, i) => (q.highest === level || has((q.levels || {})[level]) ? i : hi), -1);
  };
  TL.achievements.define('advanced-counting', LEVELS.map(([level, grid, n], i) => ({
    id: 'level-' + level.toLowerCase(), tier: level <= GOLD ? 'gold' : 'platinum', title: 'Count to ' + n, text: `Finish the ${grid} level or a bigger one.`,
    when: s => s.r.phase === 'done' && !s.r.practice && s.r.levelIndex >= at(level),
    before: store => beaten(store) >= i,
  })));
})();
