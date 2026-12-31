// This game's achievements (engine/achievements.js, spec/achievements.md). One gold for each step of the way to Champion: the eight gym leaders, the Elite Four, the last opponent.
(() => {
  // (scores: the fewest turns for each trainer and for the whole game, kept for every size of game there has been)
  const beat = (node, title, text, record = node) => ({ id: 'beat-' + node.toLowerCase(), tier: 'gold', title, text, when: s => !!(s.g && s.g.done && s.g.done[node]), before: store => Object.values(store.json('look-scores') || {}).some(r => r && r[record] != null) });
  TL.achievements.define('pokemon-roll', [['B1', 'Brock'], ['B2', 'Misty'], ['B3', 'Lt. Surge'], ['B4', 'Erika'], ['B5', 'Koga'], ['B6', 'Sabrina'], ['B7', 'Blaine'], ['B8', 'Giovanni']].map(([node, name]) => beat(node, 'Beat ' + name, `Win ${name}'s gym badge.`)).concat(
    beat('E4', 'Beat the Elite Four', 'Beat both of the Elite Four who stand in your way.'),
    Object.assign(beat('F', 'Champion', 'Beat the secret last opponent.', 'game'), { id: 'champion', end: true, when: s => !!s.g && s.g.phase === 'won' }),
    TL.achievements.LATER));
})();
