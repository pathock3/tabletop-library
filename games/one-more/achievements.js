// This game's achievements (engine/achievements.js, spec/achievements.md). Gold is the campaign; platinum and the extra one are the ways of playing this game is about (why these: NOTES.md).
(() => {
  const A = TL.achievements, orHarder = TL.rivals.orHarder('skilled'), of = (x, k) => (x.memo[x.seat] || {})[k] || 0, DOWN = 10, won = x => x.over && A.beat('skilled', x);
  A.define('one-more', A.ladder([['pebble', 'Pebble'], ['flint', 'Flint'], ['ruby', 'Ruby'], ['sapphire', 'Sapphire'], ['dragon', 'The Dragon']],
    { last: { id: 'hard' } }).concat([          // ('hard': what The Dragon's level was called when this was first given out; an id never changes)
    { id: 'bank-10', tier: 'platinum', title: 'One more… one more…', text: 'Bank 10 gems in a single turn.', when: (s, x) => of(x, 'bank') >= 10 },
    { id: 'dragon-twice', tier: 'platinum', title: 'The hoard is yours', text: 'Beat The Dragon twice in a row.', end: true, before: store => (store.json('rival:dragon') || {}).run >= 2 },
    { id: 'comeback', tier: 'extra', title: 'Out of the dark', text: `Win on ${orHarder} after being down by ${DOWN} gems or more.`, end: true, when: (s, x) => won(x) && of(x, 'down') >= DOWN },
    { id: 'no-boom', tier: 'extra', title: 'Quiet cave', text: `Win on ${orHarder} without ever drawing a bomb.`, end: true, when: (s, x) => won(x) && !x.memo.late && !of(x, 'boom') },
  ]), {
    // each player's biggest bank, how far behind they have been, and how many bombs they drew
    watch: (memo, s, was, x) => {
      const sc = OneMoreRules.scores(s), mine = sc.map((_, i) => memo[i] || (memo[i] = {}));
      sc.forEach((n, i) => { const best = Math.max(...sc.filter((_, k) => k !== i)); if (best - n > (mine[i].down || 0)) mine[i].down = best - n; });
      if (x.move === 'bank') mine[x.seat].bank = Math.max(mine[x.seat].bank || 0, s.banked);
      if (s.phase === 'boomed' && was.phase !== 'boomed') mine[x.seat].boom = (mine[x.seat].boom || 0) + 1;
    },
  });
})();
