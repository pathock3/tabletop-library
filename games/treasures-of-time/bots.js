/* Treasures of Time: the computer collectors. What a treasure would add to their collection says how much they bid (rules.js, want; the bidding itself is TL.house.think). All five levels are one player;
   its dials, and the rivals', are in data.js. */
const TreasureBots = (() => {
  const E = TreasureRules, D = GAME_DATA, Rivals = TL.rivals.make({ campaign: D.campaign, dials: D.dials, old: D.oldLevels, beginner: D.beginner, people: D.people,
    // what they react to: a treasure that adds a good part of the highest one's worth to a collection; the collections lie open
    points: (v, seat) => E.score(v, seat).total, moment: (a, b, seat) => (E.score(b, seat).total - E.score(a, seat).total >= D.talk * E.top(b) ? 'score' : null),
    standing: (v, seat) => { const n = Array.from({ length: v.seats }, (_, i) => E.score(v, i).total); return 1.5 * (n[seat] - Math.max(...n.filter((_, i) => i !== seat))) / (Math.max(...n) + E.top(v)); },
    // the bars: how well it judges what a treasure is worth to it, and how freely it spends
    skills: [{ name: 'Expertise', of: d => d.sharp }, { name: 'Nerve', of: d => d.bold / 1.2 }] });
  function choose(v, ai, moves, random, ctx, seat) {
    if (v.phase === 'recess') return moves[0]; if (v.house.step === 'hold') return { move: 'assign', args: { era: E.bestEra(v, seat) } };
    return TL.house.think(v, seat, moves, { want: E.want(v, seat, v.house.queue[0]), random, sharp: ai.sharp, bold: (v.seats === 2 && ai.boldTwo) || ai.bold });
  }
  return { Rivals, choose };
})();
