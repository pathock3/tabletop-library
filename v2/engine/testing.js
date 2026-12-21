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
   TL.balance(Game, o) plays computer against computer to see whether a game is fair (SPEC 3.10):
     o.games (200), o.seats (Game.seats.min, at least 2), o.levels (['medium']) the levels round the table, o.seed (1),
     o.rotate (true) shifts the levels one seat each game so a level's results are not a seat's, o.maxSteps (20000),
     o.time ([200, 1500]) milliseconds between moves in a real-time game.
     Returns { games, finished, draws, bySeat: [win %], byLevel: { level: win % }, length: { mean, min, max },
     moves: { name: count }, stuck: [seeds that never finished], pieces: [{ id, win, play }], text } with text a short report.
     pieces: for each kind of piece, how often a seat holding it at the end won (win %) against how often it was held
     at all (play), so a card that wins too often stands out.
   TL.balanceSweep(Game, { option: 'coins', values: [2, 3, 5], ...balance options }) runs the same test once for each
     value of a setup choice (game.options) and returns { rows: [{ value, bySeat, length }], text }.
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

  function winnersOf(r) {
    if (!r) return [];
    if (r.winner !== undefined && r.winner !== null && r.winner >= 0) return [r.winner];
    if (Array.isArray(r.winners)) return r.winners.slice();
    if (r.scores && typeof r.scores === 'object') { const e = Object.entries(r.scores), hi = Math.max(...e.map(x => x[1])); return e.filter(x => x[1] === hi).map(x => Number(x[0])); }
    return [];
  }
  function balance(g, o = {}) {
    const games = o.games || 200, seats = o.seats || Math.max(g.seats.min, Math.min(2, g.seats.max)), levels = o.levels || ['medium'];
    const maxSteps = o.maxSteps || 20000, time = o.time || [200, 1500], rotate = o.rotate !== false;
    const wins = Array(seats).fill(0), lvWins = {}, lvGames = {}, moves = {}, lengths = [], stuck = [], held = {}, heldWin = {};
    let finished = 0, draws = 0;
    for (let k = 0; k < games; k++) {
      const seed = (o.seed || 1) + k, random = TL.random({ rng: TL.seedFrom ? TL.seedFrom(seed) : seed });
      const lineup = [...Array(seats).keys()].map(i => levels[(i + (rotate ? k : 0)) % levels.length]);
      let s = TL.newGame(g, Object.assign({ seats, seed }, o.options ? { options: o.options } : {}));
      let step = 0;
      while (!g.isOver(s) && step < maxSteps) {
        const act = TL.active(g, s);
        if (!act.length) { if (g.realtime) { s = TL.advance(g, s, time[0] + Math.floor(random.next() * (time[1] - time[0]))); step++; continue; } break; }
        const seat = act[Math.floor(random.next() * act.length)];
        const mv = TL.bots.choose(g, s, seat, lineup[seat], random);
        if (!mv) { if (g.realtime) { s = TL.advance(g, s, time[0]); step++; continue; } break; }
        const r = TL.apply(g, s, seat, mv);
        if (!r.ok) break;
        s = r.state; step++; moves[mv.move] = (moves[mv.move] || 0) + 1;
        if (g.realtime && random.next() < 0.3) s = TL.advance(g, s, time[0] + Math.floor(random.next() * (time[1] - time[0])));
      }
      if (!g.isOver(s)) { stuck.push(seed); continue; }
      finished++; lengths.push(step);
      const w = winnersOf(g.result(s));
      for (const l of lineup) lvGames[l] = (lvGames[l] || 0) + 1;
      // which kinds of piece each seat held at the end, and whether that seat won
      if (s.zones) for (let i = 0; i < seats; i++) { const kinds = new Set(); for (const z of Object.values(s.zones)) if (z.owner === i) for (const p of z.items) kinds.add(String(p).split('#')[0]); for (const k of kinds) { held[k] = (held[k] || 0) + 1; if (w.includes(i) && w.length < seats) heldWin[k] = (heldWin[k] || 0) + 1; } }
      if (!w.length || w.length === seats) { draws++; continue; }
      for (const i of w) { wins[i] += 1 / w.length; lvWins[lineup[i]] = (lvWins[lineup[i]] || 0) + 1 / w.length; }
    }
    const pct = (a, b) => (b ? Math.round((1000 * a) / b) / 10 : 0);
    const bySeat = wins.map(x => pct(x, finished));
    // a level's share: its wins over the seats it held
    const byLevel = {};
    for (const l of new Set(levels)) { const seatsHeld = lvGames[l] || 0; byLevel[l] = pct(lvWins[l] || 0, seatsHeld); }
    const pieces = Object.keys(held).filter(k => held[k] >= Math.max(5, finished * 0.05)).map(k => ({ id: k, win: pct(heldWin[k] || 0, held[k]), play: held[k] })).sort((a, b) => b.win - a.win);
    const mean = lengths.length ? Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length) : 0;
    const fair = 100 / seats, worst = Math.max(...bySeat.map(x => Math.abs(x - fair)));
    const text = [
      `${g.title || g.id}: ${finished} of ${games} games finished (${seats} seats, ${[...new Set(levels)].join(' vs ')})${stuck.length ? `; ${stuck.length} never ended (seeds ${stuck.slice(0, 5).join(', ')})` : ''}.`,
      `Wins by seat: ${bySeat.map((x, i) => 'seat ' + (i + 1) + ' ' + x + '%').join(', ')}${draws ? `; ties ${pct(draws, finished)}%` : ''}. An even game would be about ${Math.round(fair * 10) / 10}% each.`,
      worst > Math.max(8, fair * 0.35) ? `Seat order looks like it matters: the furthest seat is ${Math.round(worst * 10) / 10} points from even.` : 'Seat order looks fair.',
      new Set(levels).size > 1 ? `Wins by level, per seat played: ${Object.entries(byLevel).map(([l, x]) => l + ' ' + x + '%').join(', ')}.` : '',
      pieces.length >= 4 && pieces[0].win > 0 && pieces[0].win !== pieces[pieces.length - 1].win ? `Held at the end by the winner most often: ${pieces.slice(0, 3).map(p => p.id + ' ' + p.win + '%').join(', ')}; least often: ${pieces.slice(-3).reverse().map(p => p.id + ' ' + p.win + '%').join(', ')}.` : '',
      `Game length: ${mean} moves on average (${Math.min(...lengths, Infinity) === Infinity ? 0 : Math.min(...lengths)} to ${Math.max(...lengths, 0)}).`,
    ].filter(Boolean).join('\n');
    return { pieces, games, finished, draws, bySeat, byLevel, length: { mean, min: lengths.length ? Math.min(...lengths) : 0, max: lengths.length ? Math.max(...lengths) : 0 }, moves, stuck, text };
  }
  function balanceSweep(g, o = {}) {
    const rows = (o.values || []).map(v => { const r = balance(g, Object.assign({}, o, { options: Object.assign({}, o.options || {}, { [o.option]: v }) })); return { value: v, bySeat: r.bySeat, draws: r.draws, finished: r.finished, length: r.length, result: r }; });
    const text = [`${g.title || g.id}: ${o.option} tried at ${rows.map(r => r.value).join(', ')}.`].concat(rows.map(r => `${o.option} ${r.value}: wins by seat ${r.bySeat.map((x, i) => (i + 1) + ': ' + x + '%').join(', ')}; ${r.length.mean} moves on average.`)).join('\n');
    return { rows, text };
  }
  TL.balance = balance; TL.balanceSweep = balanceSweep;
  TL.fuzz = fuzz;
  TL.testing = { fuzz, viewLeak, balance, balanceSweep, winnersOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.testing;
})(typeof window !== 'undefined' ? window : globalThis);
