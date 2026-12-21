/* =====================================================================
   TL TESTING: the test harness every game's tests use.  No DOM.
   TL.fuzz(Game, o) plays complete games with random legal moves and throws on the first problem, naming the seed:
     o.seeds (200) or o.seedList, o.seats ([min seats]) a list of seat counts to try, o.maxSteps (20000)
     o.undo (0.05)     the chance, each step, of going back a few moves and playing on from there (Undo must not break play)
     o.anytime (0.1)   the chance of trying a random out-of-turn move from a seat that is not active (it must be refused
                       cleanly or work; never throw)
     o.time            for real-time games: [min, max] milliseconds to let pass between moves (TL.advance)
     o.check(s, mv)    the game's own invariants: return a string (or throw) when the state is wrong
     o.views (true)    no seat's view may name a piece hidden from it (zones), and every view must be plain JSON
     o.zones (true)    no piece may be in two zones, or lost: the pieces on the table never change (unless o.pieces says)
   Returns { games, steps, undos, ends: { result text: count } }.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});

  function viewLeak(g, s, seat) {
    if (!s || !s.zones || !TL.zones) return null;
    const v = g.viewFor(s, seat), text = JSON.stringify(v);
    for (const z of Object.values(s.zones)) for (const p of z.items) if (!TL.zones.visible(s, p, seat) && p.length > 2) {
      const vz = v && v.zones;
      if (vz && Object.values(vz).some(x => x.items.includes(p))) return 'seat ' + seat + ' can see hidden ' + p;
    }
    try { JSON.parse(text); } catch (e) { return 'a view is not plain JSON'; }
    return null;
  }

  function fuzz(g, o = {}) {
    const seatsList = o.seats || [g.seats.min];
    const seeds = o.seedList || [...Array(o.seeds === undefined ? 200 : o.seeds).keys()].map(i => i + 1);
    const stats = { games: 0, steps: 0, undos: 0, ends: {} };
    for (const seats of seatsList) for (const seed of seeds) {
      const rng = TL.random({ rng: TL.seedFrom('fuzz' + seed + ':' + seats) });
      const where = ' (seed ' + seed + ', ' + seats + ' seats';
      let s = TL.newGame(g, Object.assign({}, o.opts || {}, { seed, seats }));
      const history = [s], pieces = s && s.zones ? TL.zones.all(s).length : null;
      const maxSteps = o.maxSteps || 20000;
      let step = 0;
      const fail = m => { throw new Error(g.id + ': ' + m + where + ', step ' + step + ')'); };
      const audit = (st, mv) => {
        if (o.check) { let r; try { r = o.check(st, mv); } catch (e) { fail(e.message); } if (typeof r === 'string') fail(r); }
        if (o.zones !== false && st && st.zones) {
          const p = TL.zones.problems(st); if (p.length) fail(p[0]);
          if (pieces !== null && !o.pieces && TL.zones.all(st).length !== pieces) fail('a piece was lost or added (' + TL.zones.all(st).length + ' pieces, was ' + pieces + ')');
        }
        if (o.views !== false) for (let k = -1; k < seats; k++) { const why = viewLeak(g, st, k); if (why) fail(why); }
      };
      audit(s, null);
      for (; step < maxSteps; step++) {
        if (g.isOver(s)) break;
        if (o.undo !== 0 && history.length > 3 && rng.next() < (o.undo === undefined ? 0.05 : o.undo)) {
          const back = 1 + Math.floor(rng.next() * Math.min(3, history.length - 1));
          history.splice(history.length - back, back); s = history[history.length - 1]; stats.undos++; continue;
        }
        if (o.time) { const [lo, hi] = o.time; s = TL.advance(g, s, lo + Math.floor(rng.next() * (hi - lo + 1))); audit(s, { move: '(time)' }); if (g.isOver(s)) break; }
        const act = TL.active(g, s);
        if (o.anytime !== 0 && rng.next() < (o.anytime === undefined ? 0.1 : o.anytime)) {
          const others = [...Array(seats).keys()].filter(k => !act.includes(k));
          if (others.length) {
            const seat = rng.pick(others), names = Object.keys(g.moves);
            const tryMv = TL.fill(rng.pick(TL.legalMoves(g, s, act[0] === undefined ? 0 : act[0]).concat(names.map(n => ({ move: n, args: {} })))) || { move: names[0] }, rng);
            let r; try { r = TL.apply(g, s, seat, tryMv); } catch (e) { fail('an out-of-turn move threw: ' + JSON.stringify(tryMv) + ' → ' + e.message); }
            if (r.ok) { audit(r.state, tryMv); s = r.state; history.push(s); continue; }
          }
        }
        if (!act.length) { if (o.time && g.timers) continue; fail('nobody may act, but the game is not over'); }
        const seat = rng.pick(act), moves = TL.legalMoves(g, s, seat);
        if (!moves.length) { if (o.time && g.timers) continue; fail('seat ' + seat + ' may act but has no legal move'); }
        const mv = TL.fill(o.choose ? o.choose(s, seat, moves, rng) : rng.pick(moves), rng);
        const r = TL.apply(g, s, seat, mv);
        if (!r.ok) fail('a legal move was refused: ' + JSON.stringify(mv) + ' → ' + r.error);
        audit(r.state, mv);
        s = r.state; history.push(s); stats.steps++;
        if (history.length > 50) history.shift();
      }
      if (!g.isOver(s)) fail('the game did not end within ' + maxSteps + ' moves');
      stats.games++;
      const k = JSON.stringify(g.result(s)); stats.ends[k] = (stats.ends[k] || 0) + 1;
    }
    return stats;
  }

  TL.fuzz = fuzz;
  TL.testing = { fuzz, viewLeak };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.testing;
})(typeof window !== 'undefined' ? window : globalThis);
