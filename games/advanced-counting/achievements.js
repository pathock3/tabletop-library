// This game's achievements (engine/achievements.js, spec/achievements.md). "Give an achievement for every level" and "6x5 for gold" (Patrick, December 31, 2026): gold up to
// GOLD, platinum after it (Claude's reading: change GOLD to move the line). Practice does not count, as for the records.
(() => {
  const GOLD = 'H', LEVELS = [['A', '2×2', 4], ['B', '2×3', 6], ['C', '3×3', 9], ['D', '3×4', 12], ['E', '4×4', 16], ['F', '4×5', 20], ['G', '5×5', 25], ['H', '5×6', 30], ['I', '6×6', 36], ['J', '6×7', 42], ['K', '7×7', 49], ['L', '7×8', 56], ['M', '8×8', 64]];
  const at = level => Engine.levelIndexOf(level);
  // the highest level in the saved records, read the way the game does (rules.js, Records.restore): the library asks this without the game
  const beaten = store => {
    const q = store.json('look-records') || {}, has = r => !!r && [r.mistakes, r.timeMs].every(n => Number.isFinite(n) && n >= 0);
    return LEVELS.reduce((hi, [level], i) => (q.highest === level || has((q.levels || {})[level]) ? i : hi), -1);
  };
  TL.achievements.define('advanced-counting', LEVELS.map(([level, grid, n], i) => ({
    id: 'level-' + level.toLowerCase(), tier: level <= GOLD ? 'gold' : 'platinum', title: 'Count to ' + n, text: `Finish level ${level}, the ${grid} grid.`,
    when: s => s.r.phase === 'done' && !s.r.practice && s.r.levelIndex >= at(level),
    before: store => beaten(store) >= i,
  })));
})();
