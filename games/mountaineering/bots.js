/* =====================================================================
   Mountaineering: the computer players. They know the weather tables and the die that lies there, nothing else (nor does anybody).
   All five levels are one player, the best there is here (`feel` 0): it works out where each choice leaves it. `feel` (data.js) is how often it goes by feel instead: glad to stop in a camp, and
   often climbing on when it is tired. Nap, the first rival, stops in a camp more often still (`naps`), and turns back
   sooner (`shy`).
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
  const byFeel = (v, seat, moves, random, naps = .6, shy = .08) => find(moves, moves.length > 1 && random.next() < (E.map(v)[E.at(v, seat)].camp ? naps : v.fatigue ? .3 : shy) ? 'retreat' : 'climb');
  function choose(v, d, moves, random, ctx, seat) {
    if (d.feel && random.next() < d.feel) return byFeel(v, seat, moves, random, d.naps, d.shy);
    const pos = E.at(v, seat); return find(moves, moves.length > 1 && chances(v)(pos, v.fatigue, v.die) <= E.back(v, pos) ? 'retreat' : 'climb');
  }
  const fresh = (a, b) => { const L = b.last; return L && L.what === 'climb' && (!a.last || a.last.n !== L.n) ? L : null; };
  const Rivals = TL.rivals.make({ campaign: D.campaign, dials: D.dials, beginner: D.beginner, people: D.people,
    // what they react to: a new checkpoint, a fall; and how it goes for them: how far up they are
    moment: (a, b, seat) => { const L = fresh(a, b); return !L || L.seat !== seat ? null : L.fell !== undefined ? (L.fell < L.from ? 'lose' : null) : E.back(b, L.to, true) > E.back(b, L.from, true) && L.to < E.top(b) ? 'score' : null; },
    standing: (v, seat) => { const n = Array.from({ length: v.seats }, (_, i) => E.at(v, i) / E.top(v)); return n[seat] - Math.max(...n.filter((_, i) => i !== seat)); },
    skills: [{ name: 'Judgment', of: d => 1 - d.feel }] });
  return { Rivals, choose };
})();
