/* =====================================================================
   GLADIATORS: the computer players. Bidding: every monster is a life, a strong one a better one (TL.house.think does the bidding). In battle everything is known, since
   the monsters were bought in the open: Easy goes by simple sense; Medium plays the game on in its head once for every monster it could play, Hard forty times.
   ===================================================================== */
const ArenaBots = (() => {
  const E = ArenaRules, D = GAME_DATA, copy = x => JSON.parse(JSON.stringify(x));
  const value = (s, c) => { const p = E.power(c), N = E.top(s); return p === 1 ? .62 : p / N; };
  // simple sense: win with the cheapest monster that does it, if that is likely to last; else give away the least
  function sense(s, seat, r, slip) {
    const H = s.hand[seat], N = E.top(s); if (H.length === 1) return H[0]; if (r.next() < slip) return H[r.int(0, H.length - 1)]; const by = H.slice().sort((a, b) => value(s, a) - value(s, b)), t = s.ring.top, left = s.ring.order.length - s.ring.i - 1;
    if (!t) return r.next() < .6 ? by[by.length - 1] : by[by.length >> 1];
    const win = by.filter(c => E.beats(c, t.card, N)); if (!win.length) return by[0]; if (left && E.power(win[0]) * 2 < N && r.next() < .5) return left > 1 ? by[0] : win[win.length - 1]; return win[0];
  }
  function ahead(v, seat, moves, r, n) {
    const base = copy({ seats: v.seats, phase: v.phase, hand: v.hand, front: v.front, gone: [], ring: v.ring, battles: 0, last: null, outs: [] }); let best = null, top = -1;
    for (const m of moves) { let w = 0; for (let k = 0; k < n; k++) { const s = copy(base); E.play(s, seat, m.args.card); while (s.phase === 'battle') { const i = s.ring.order[s.ring.i]; E.play(s, i, sense(s, i, r, .15)); } if (E.count(s, seat)) w++; } const x = w + value(v, m.args.card) * -.01; if (x > top) { top = x; best = m; } }
    return best;
  }
  const level = id => (v, seat, moves, r) => {
    const L = D.campaign[v.camp], ai = L ? L.ai : { sharp: D.sharp[id], bold: D.bold[id], rollouts: D.rollouts[id], slips: D.slips[id] };
    if (v.phase === 'sale') { const m = v.house.queue[0], few = E.count(v, seat) < 2 ? .12 : 0; return TL.house.think(v, seat, moves, { want: m ? .3 + .5 * value(v, m) + few : 0, random: r, sharp: ai.sharp, bold: ai.bold }); }
    if (v.phase === 'reveal') { const by = v.hand[seat].slice().sort((a, b) => value(v, b) - value(v, a)); return { move: 'reveal', args: { card: by[r.int(0, Math.min(2, by.length - 1))] } }; }
    // it likes the player on its left to begin, and to play last itself
    if (v.phase === 'choose') { const A = E.alive(v), k = A.indexOf(seat); return { move: 'first', args: { who: id === 'easy' ? seat : A[(k + 1) % A.length] } }; }
    return ai.rollouts && moves.length > 1 ? ahead(v, seat, moves, r, ai.rollouts) : { move: 'play', args: { card: sense(v, seat, r, ai.slips) } };
  };
  return { easy: level('easy'), medium: level('medium'), hard: level('hard') };
})();
