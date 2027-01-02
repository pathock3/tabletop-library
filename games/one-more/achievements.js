// This game's achievements (engine/achievements.js, spec/achievements.md). Gold is the campaign; platinum and the extra one are the ways of playing this game is about (why these: NOTES.md).
(() => {
  const A = TL.achievements, orHarder = TL.rivals.orHarder('skilled'), of = (x, k) => (x.memo[x.seat] || {})[k] || 0, LAST = 3, won = x => x.over && A.beat('skilled', x);
  A.define('one-more', A.ladder([['pebble', 'Pebble'], ['flint', 'Flint'], ['ruby', 'Ruby'], ['sapphire', 'Sapphire'], ['dragon', 'The Dragon']],
    { last: { id: 'hard' } }).concat([          // ('hard': what The Dragon's level was called when this was first given out; an id never changes)
    { id: 'bank-10', tier: 'platinum', title: 'One more… one more…', text: 'Bank 10 gems in a single turn.', when: (s, x) => of(x, 'bank') >= 10 },
    { id: 'dragon-twice', tier: 'platinum', title: 'The hoard is yours', text: 'Beat The Dragon twice in a row.', end: true, before: store => (store.json('rival:dragon') || {}).run >= 2 },
    { id: 'comeback', tier: 'extra', title: 'Out of the dark', text: `Win on ${orHarder} after your rival was ahead and only ${LAST} gems from winning.`, end: true, when: (s, x) => won(x) && of(x, 'brink') > 0 },
    { id: 'no-boom', tier: 'extra', title: 'Quiet cave', text: `Win on ${orHarder} without a single BOOM of your own.`, end: true, when: (s, x) => won(x) && !x.memo.late && !of(x, 'boom') },
  ]), {
    // each player's biggest bank, whether somebody ahead of them was that close to winning, and whether they went BOOM
    watch: (memo, s, was, x) => {
      const sc = OneMoreRules.scores(s), mine = sc.map((_, i) => memo[i] || (memo[i] = {}));
      sc.forEach((n, i) => { const best = Math.max(...sc.filter((_, k) => k !== i)); if (best > n && best >= GAME_DATA.rules.race.target - LAST) mine[i].brink = 1; });
      if (x.move === 'bank') mine[x.seat].bank = Math.max(mine[x.seat].bank || 0, s.banked);
      if (s.phase === 'boomed' && was.phase !== 'boomed') mine[x.seat].boom = (mine[x.seat].boom || 0) + 1;
    },
  });
})();
