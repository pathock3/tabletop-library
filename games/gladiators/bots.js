/* =====================================================================
   GLADIATORS: the computer players. Bidding: every monster is a life, a strong one a better one (TL.house.think does the bidding). In battle everything is known, since
   the monsters were bought in the open: the weaker ones go by simple sense; the better ones play the game on in their head, the best forty times for every monster it could play.
   All five levels are one player; its dials, and the rivals', are in data.js.
   ===================================================================== */
const ArenaBots = (() => {
  const E = ArenaRules, D = GAME_DATA, copy = x => JSON.parse(JSON.stringify(x));
  const Rivals = TL.rivals.make({ campaign: D.campaign, dials: D.dials, old: D.oldLevels, beginner: D.beginner, people: D.people,
    // what they react to: who won the battle just fought, and how many monsters everybody has left; they were all bought in the open
    points: (v, seat) => E.count(v, seat), moment: (a, b, seat) => (b.battles && b.last && JSON.stringify(a.last) !== JSON.stringify(b.last) && b.last.plays.length > 1 && b.last.seat === seat ? 'score' : null),
    standing: (v, seat) => { const n = Array.from({ length: v.seats }, (_, i) => E.count(v, i)); return (n[seat] - Math.max(...n.filter((_, i) => i !== seat))) / (Math.max(...n) + 3); },
    // the bars: how well it judges a monster's worth, how freely it spends, and how seldom it just sends any monster out
    skills: [{ name: 'Bidding', of: d => d.sharp }, { name: 'Nerve', of: d => d.bold / 1.25 }, { name: 'Fighting', of: d => (1 - d.slips) * (d.rollouts ? 1 : .85) }] });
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
  function choose(v, ai, moves, r, ctx, seat) {
    if (v.phase === 'sale') { const m = v.house.queue[0], few = E.count(v, seat) < 2 ? .12 : 0; return TL.house.think(v, seat, moves, { want: m ? .3 + .5 * value(v, m) + few : 0, random: r, sharp: ai.sharp, bold: ai.bold }); }
    if (v.phase === 'reveal') { const by = v.hand[seat].slice().sort((a, b) => value(v, b) - value(v, a)); return { move: 'reveal', args: { card: by[r.int(0, Math.min(2, by.length - 1))] } }; }
    // it likes the player on its left to begin, and to play last itself
    if (v.phase === 'choose') { const A = E.alive(v), k = A.indexOf(seat); return { move: 'first', args: { who: ai.eager ? seat : A[(k + 1) % A.length] } }; }
    return ai.rollouts && moves.length > 1 ? ahead(v, seat, moves, r, ai.rollouts) : { move: 'play', args: { card: sense(v, seat, r, ai.slips) } };
  }
  return { Rivals, choose };
})();
