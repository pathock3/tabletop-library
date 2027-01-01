// This game's achievements (engine/achievements.js, spec/achievements.md). One for each step of the way to Champion: the eight gym leaders, the Elite Four, the last opponent. Gold in a game
// that was never below Normal, platinum for the same on Hard (Patrick, January 1, 2027). What counts is the lowest level the game has been on: s.g.low (game.js, `ai`).
(() => {
  const AT = { easy: 0, normal: 1, medium: 1, master: 2, hard: 2 }, rank = k => (AT[k] === undefined ? -1 : AT[k]), lowest = g => Math.min(rank(g.ai), rank(g.low || g.ai));
  // look-levels (table.js, record): the best such level each trainer was beaten at. Wins from before it was kept say no level: they count for gold as they always did, and for platinum when the Hall of Fame says Hard
  const kept = (store, node, need) => {
    const l = (store.json('look-levels') || {})[node]; if (l !== undefined) return rank(l) >= need;
    if (need < 2) return Object.values(store.json('look-scores') || {}).some(r => r && r[node] != null);
    return (node === 'game' || node === 'E4') && [].concat(store.json('look-hof') || []).some(r => !!r && !r.low && rank(r.ai) >= need);
  };
  const STEPS = [['B1', 'Brock'], ['B2', 'Misty'], ['B3', 'Lt. Surge'], ['B4', 'Erika'], ['B5', 'Koga'], ['B6', 'Sabrina'], ['B7', 'Blaine'], ['B8', 'Giovanni']].map(([node, name]) => [node.toLowerCase(), 'Beat ' + name, `Win ${name}'s gym badge`, node])
    .concat([['e4', 'Beat the Elite Four', 'Beat both of the Elite Four who stand in your way', 'E4'], ['champion', 'Champion', 'Beat the secret last opponent', 'game']]);
  const goals = (tier, need, idOf, more, how) => STEPS.map(([id, title, text, node]) => Object.assign({ id: idOf(id), tier, title: title + more, text: `${text} in a game ${how}.`,
    when: s => !!s.g && lowest(s.g) >= need && (node === 'game' ? s.g.phase === 'won' : !!(s.g.done && s.g.done[node])), before: store => kept(store, node, need) }, node === 'game' ? { end: true } : {}));
  TL.achievements.define('pokemon-roll', goals('gold', 1, id => (id === 'champion' ? id : 'beat-' + id), '', 'that was never below Normal').concat(goals('platinum', 2, id => 'hard-' + id, ' on Hard', 'played on Hard all the way')));
})();
