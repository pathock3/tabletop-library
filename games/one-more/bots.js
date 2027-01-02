/* =====================================================================
   One More…: the computer players. They read only the public view (viewFor): how many gems and booms are left in the pile and in the
   game, the gems at risk and everybody's saved gems. Never the order of the pile. Their numbers are in data.js (`dials`, `styles`).
     All five levels are one player. In the race for two it plays the best there is: it knows the exact chance of winning from every position
     (`chances`, worked out once, in about a tenth of a second, the first time a computer has something to decide) and takes the better of
     saving and digging. At a table of three or more, where that cannot be worked out, it weighs the gems at risk against the next card, boldly.
     At the start of a turn it is in one of three moods, as often as its level and style say, and stays in it all turn: right (the best move), careful (it also
     banks when timid odds say so) or bold (it digs on past the best moment to stop, with a chance to bank after every gem that grows with the gems it would lose). Every mood banks when that wins the game.
     The mood comes from v.luck, two numbers that game.js fixes for the turn, and that chance from v.nerve, one for each gem of it, so a move asked for twice, after Undo or a reload, is the same.
   ===================================================================== */
const OneMoreBots = (() => {
  const D = GAME_DATA, R = D.rules, GEMS = D.deck.gems, BOOMS = D.deck.booms, GOAL = R.race ? R.race.target : 0;
  const solvable = !!R.race && R.race.players === 2 && R.minBooms === 1 && R.boomsRemovedPerRefresh === 1;          // (the sums below are for these rules: a boom leaves at each refresh, the last one stays)

  // ---------------- the race for two, worked out from its end ----------------
  // V: the chance to win for the player about to start a turn, a tie counting half: a mine and b theirs saved, T booms in the game,
  // o of them drawn, G gems in the pile. The other gems nobody has saved lie with the drawn booms, and come back at a refresh.
  let V = null;
  const at = (a, b, T, o, G) => ((((a * GOAL + b) * (BOOMS + 1) + T) * BOOMS + o) * (GEMS + 1) + G);
  const less = T => Math.max(R.minBooms, T - 1);
  const start = (a, b, T, o, G) => { const free = GEMS - a - b; return G === 0 && free > 0 ? V[at(a, b, less(T), 0, free)] : V[at(a, b, T, o, G)]; };          // (only booms left: refreshed as the turn passes)
  const tt = new Int32Array(64), oo = new Int32Array(64), gg = new Int32Array(64);
  // d gems at risk: what saving now and what digging on are worth. loop: V of the other player when the only boom goes off (that position comes round again).
  function weigh(a, b, d, T, o, G, loop, out) {
    const free = GEMS - a - b; let n = 0, t = T, q = o, g = G;
    for (let k = d; ; k++) {          // the rest of this turn, if no boom comes: the pile after each gem
      tt[n] = t; oo[n] = q; gg[n] = g; n++;
      if (a + k >= GOAL || g === 0) break;
      g--; if (g === 0 && free - k - 1 > 0) { g = free - k - 1; t = less(t); q = 0; }
    }
    let best = 0, bank = 0, dig = 0;
    for (let i = n - 1; i >= 0; i--) {
      const k = d + i, T1 = tt[i], o1 = oo[i], G1 = gg[i];
      if (a + k >= GOAL) { best = bank = 1; dig = 0; continue; }
      bank = k === 0 ? -1 : a + b + k === GEMS ? .5 : 1 - start(b, a + k, T1, o1, G1);
      const lost = 1 - (o1 + 1 < T1 ? start(b, a, T1, o1 + 1, G1) : T1 === 1 ? loop : V[at(b, a, less(T1), 0, free)]), B = T1 - o1;
      dig = G1 > 0 ? (G1 * best + B * lost) / (G1 + B) : lost;
      best = Math.max(bank, dig);
    }
    if (out) { out.bank = bank; out.dig = dig; }
    return best;
  }
  function solve() {
    V = new Float32Array(GOAL * GOAL * (BOOMS + 1) * BOOMS * (GEMS + 1));
    for (let sum = Math.min(GEMS - 1, 2 * GOAL - 2); sum >= 0; sum--) {          // saved gems only ever grow, and booms only ever leave: later positions first
      const free = GEMS - sum, lo = Math.max(0, sum - GOAL + 1), hi = Math.min(GOAL - 1, sum);
      for (let a = lo; a <= sum - a; a++) {          // one boom left and the pile whole again: two positions that lead to each other
        const b = sum - a; let x = .5, y = .5;
        for (let i = 0; i < 200; i++) { const x1 = weigh(a, b, 0, 1, 0, free, y), y1 = weigh(b, a, 0, 1, 0, free, x1), step = Math.abs(x1 - x) + Math.abs(y1 - y); x = x1; y = y1; if (step < 1e-7) break; }
        V[at(a, b, 1, 0, free)] = x; V[at(b, a, 1, 0, free)] = y;
      }
      for (let T = 1; T <= BOOMS; T++) for (let o = T - 1; o >= 0; o--) for (let a = lo; a <= hi; a++) {
        const b = sum - a, loop = T === 1 ? V[at(b, a, 1, 0, free)] : 0;
        for (let G = T === 1 ? free - 1 : free; G > 0; G--) V[at(a, b, T, o, G)] = weigh(a, b, 0, T, o, G, loop);
      }
    }
  }
  // what saving and digging are worth in this position: { bank, dig }, chances to win
  function chances(v) {
    if (!V) solve();
    const c = v.counts, a = v.scores[v.me], b = v.scores[1 - v.me], out = {};
    weigh(a, b, c.atRisk, c.boomTotal, c.boomsOut, c.gemsInDraw, V[at(b, a, 1, 0, GEMS - a - b)], out);
    return out;
  }

  // ---------------- the choice: 'dig' or 'bank' ----------------
  // L: how well it plays (data.js, dials and styles): { right, bold }, or { odds: how daring } for somebody who only goes by the odds
  function decide(v, L) {
    const c = v.counts, g = c.atRisk;
    if (g <= 0) return 'dig';
    if (c.gemsInDraw <= 0) return 'bank';
    const mine = v.scores[v.me], bestOther = Math.max(0, ...v.scores.filter((x, i) => i !== v.me));
    if (v.race && mine + g >= v.target) return 'bank';
    if (c.saved + g >= GEMS && mine + g > bestOther) return 'bank';
    if (L.odds) return odds(c, L.odds) ? 'dig' : 'bank';
    const M = moodOf(L, v.luck), best = digs(v);
    return (M === 'careful' ? best && odds(c, D.risk.careful) : M === 'bold' ? best || (v.nerve === undefined ? .5 : v.nerve) >= D.push * g : best) ? 'dig' : 'bank';
  }
  // this turn's mood: 'right', 'careful' or 'bold'
  const moodOf = (L, luck) => (!luck || luck[0] < L.right ? 'right' : luck[1] < L.bold ? 'bold' : 'careful');
  // do the odds say dig, for somebody this daring?
  function odds(c, risk) { const g = c.atRisk / risk; return c.gemsInDraw / c.drawCount > g / (g + 1); }
  // the best move: is it to dig?
  function digs(v) {
    if (v.race && solvable) { const w = chances(v); return w.dig > w.bank; }
    return odds(v.counts, D.risk.table);
  }
  // what the rivals go by when they talk and look happy or worried: the gems everybody has saved, and a boom on the table. Never the mood of a turn, which nobody sees
  const Rivals = TL.rivals.make({ dials: D.dials, styles: D.styles, campaign: D.campaign, old: D.oldLevels, beginner: D.beginner,
    forfeit: true,          // (Patrick, January 2, 2027: "If you restart, that should end your streak. As in, it should count as a loss.")
    points: (v, seat) => v.scores[seat], goal: D.rules.race.target, big: D.talk,
    // "the actual high score is how few points the opponent had when you won the game" (Patrick, January 1, 2027)
    best: { as: 'least', lower: true, wins: true, name: 'best win', say: GOAL + ' to #', of: (v, seat) => (v.race ? Math.max(...v.scores.filter((_, i) => i !== seat)) : null),
      // "Like I just lost 20 to 18, so it can say the best I've done is me getting 18" (Patrick, the same day): until the first win
      until: { as: 'most', name: 'best try', say: '# of ' + GOAL, of: (v, seat) => (v.race ? v.scores[seat] : null), last: (r, seat) => ((r.scores || []).length === 2 ? r.scores[seat] : null) } },
    moment: (a, b, seat) => (b.phase === 'boomed' && a.phase !== 'boomed' && b.lastBoom && b.lastBoom.seat === seat && b.lastBoom.lost >= D.talk ? 'lose' : undefined),
    // the bars: how many of its turns it plays right, and whether its other turns are too careful or too bold
    skills: [{ name: 'Judgment', of: d => d.right }, { name: 'Nerve', of: d => .5 + (1 - d.right) * ((d.bold === undefined ? .5 : d.bold) - .5) }] });
  return { decide, chances, moodOf, Rivals };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = OneMoreBots;
