/* Treasures of Time: the computer collectors. What a treasure would add to their collection says how much they bid (rules.js, want; the bidding itself is TL.house.think). */
const TreasureBots = (() => {
  const E = TreasureRules, level = id => (v, seat, moves, random) => {
    if (v.phase === 'recess') return moves[0]; if (v.house.step === 'hold') return { move: 'assign', args: { era: E.bestEra(v, seat) } };
    const L = GAME_DATA.campaign[v.camp], ai = L ? L.ai : { sharp: GAME_DATA.sharp[id], bold: (v.seats === 2 ? GAME_DATA.boldTwo : GAME_DATA.bold)[id] };
    return TL.house.think(v, seat, moves, { want: E.want(v, seat, v.house.queue[0]), random, sharp: ai.sharp, bold: ai.bold });
  };
  return { easy: level('easy'), medium: level('medium'), hard: level('hard') };
})();
