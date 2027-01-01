// This game's achievements (engine/achievements.js, spec/achievements.md). Gold is the campaign; platinum and the extra one are special ways to win (why these: NOTES.md).
(() => {
  const A = TL.achievements, orHarder = TL.rivals.orHarder('skilled'), BIG = ['basic-square', 'basic-hex', 'advanced-square', 'advanced-hex'];
  const won = x => x.over && A.beat('skilled', x), board = s => s.cfg.size + '-' + s.cfg.board, big = s => s.cfg.size !== 'mini';
  const mine = (s, x) => s.places.find(p => p.seat === x.seat).sizes, best = (s, x) => Math.max(...s.places.filter(p => p.seat !== x.seat).map(p => p.sizes[0] || 0));
  A.define('blockzilla', A.ladder([['mini-square', 'Nibbles'], ['basic-square', 'Chomper'], ['basic-hex', 'Stompy'], ['advanced-square', 'Rumbles'], ['advanced-hex', 'Blockzilla']],
    { last: { id: 'hard', title: 'Biggest block in town', text: 'Beat Blockzilla, in the campaign or a custom game.', when: (s, x) => x.over && A.beatHard(x) } }).concat([
    { id: 'boards', tier: 'platinum', title: 'All over town', text: `Win on ${orHarder} on each of the four bigger boards: Square and Hex, Basic and Advanced.`, end: true, of: 4,
      each: (s, x) => (won(x) && big(s) ? board(s) : null),
      had: store => ((store.json('campaign') || {}).beaten || []).filter(l => BIG.indexOf(l) > 0) },          // (from Stompy's board on, the campaign's monsters are strong enough)
    { id: 'one-block', tier: 'platinum', title: 'One big happy block', text: `Win on ${orHarder} with all your pieces in one block, on a Basic or Advanced board.`, end: true, when: (s, x) => won(x) && big(s) && mine(s, x).length === 1 },
    { id: 'twice', tier: 'platinum', title: 'Twice the town', text: `Win on ${orHarder} with a block at least twice as big as any of theirs, on a Basic or Advanced board.`, end: true, when: (s, x) => won(x) && big(s) && mine(s, x)[0] >= 2 * best(s, x) },
    { id: 'crowd', tier: 'platinum', title: 'Crowded town', text: `Win against three monsters at once, all on ${orHarder}.`, end: true,
      when: (s, x) => won(x) && x.players.length === 4 && x.players.every((p, i) => i === x.seat || (p.kind === 'bot' && TL.rivals.rank(p.level) >= TL.rivals.rank('skilled'))) },
    { id: 'photo-finish', tier: 'extra', title: 'Photo finish', text: 'Win when the biggest blocks are the same size and the next ones decide.', end: true,
      when: (s, x) => x.over && (x.winners || []).length === 1 && x.won && mine(s, x)[0] === best(s, x) },
  ]));
})();
