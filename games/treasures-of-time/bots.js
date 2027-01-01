/* Treasures of Time: the computer collectors. What a treasure would add to their collection says how much they bid (rules.js, want; the bidding itself is TL.house.think). All five levels are one player;
   its dials, and the rivals', are in data.js. */
const TreasureBots = (() => {
  const E = TreasureRules, D = GAME_DATA, Rivals = TL.rivals.make({ campaign: D.campaign, dials: D.dials, old: D.oldLevels, beginner: D.beginner, people: Object.fromEntries(Object.entries(D.people).map(([n, p]) => [n, p.what])) });
  function choose(v, ai, moves, random, ctx, seat) {
    if (v.phase === 'recess') return moves[0]; if (v.house.step === 'hold') return { move: 'assign', args: { era: E.bestEra(v, seat) } };
    return TL.house.think(v, seat, moves, { want: E.want(v, seat, v.house.queue[0]), random, sharp: ai.sharp, bold: (v.seats === 2 && ai.boldTwo) || ai.bold });
  }
  return { Rivals, choose };
})();
