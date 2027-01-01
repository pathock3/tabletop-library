/* =====================================================================
   Mountaineering: the computer players. They know the weather tables and the die that lies there, nothing else (nor does anybody).
   All three levels are one player, the best there is here (`feel` 0): it works out where each choice leaves it. `feel` (data.js) is how often it goes by feel instead: glad to stop in a camp, and
   often climbing on when it is tired.
   ===================================================================== */
const ClimbBots = (() => {
  const D = GAME_DATA, E = Climb, find = (moves, name) => moves.find(m => m.move === name) || moves[0];
  // where the turn ends up on average, from here, with the die that was pulled out (the peak is worth more than its last space)
  function chances(s) {
    const top = E.top(s), memo = {}, WIN = top + 6, sum = list => list.reduce((a, b) => a + b, 0);
    const next = (pos, tired) => { const k = pos + ' ' + tired; if (memo[k] === undefined) memo[k] = sum(D.dice.map(([die]) => Math.max(E.back(s, pos), on(pos, tired, die)))) / D.dice.length; return memo[k]; };
    const on = (pos, tired, die) => sum(E.weather(s, pos, die).rolls.map(([n, f]) => (pos + n >= top ? WIN : tired + f >= D.fatigueLimit ? E.back(s, pos + n, true) : next(pos + n, tired + f)))) / 6;
    return on;
  }
  const byFeel = (v, seat, moves, random) => find(moves, moves.length > 1 && random.next() < (E.map(v)[E.at(v, seat)].camp ? .6 : v.fatigue ? .3 : .08) ? 'retreat' : 'climb');
  function choose(v, d, moves, random, ctx, seat) {
    if (d.feel && random.next() < d.feel) return byFeel(v, seat, moves, random);
    const pos = E.at(v, seat); return find(moves, moves.length > 1 && chances(v)(pos, v.fatigue, v.die) <= E.back(v, pos) ? 'retreat' : 'climb');
  }
  return { Rivals: TL.rivals.make({ levels: 3, dials: D.dials, beginner: D.beginner }), choose };
})();
