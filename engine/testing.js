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
     o.time ([200, 1500]) milliseconds between moves in a real-time game, o.maxMs: stop after this long, with the games played so far.
     o.play({ seed, seats, lineup, random }) plays one game for a game that runs its own computer players (a game's
     tests/balance.js, SPEC 3.10) and returns { winners: [seats], steps, order: [seats in turn order], has: [what each seat held] }, or null for one that never ended.
     Returns { games, finished, draws, bySeat: [win %], byLevel: { level: win % }, margin (points chance alone explains),
     length: { mean, min, max }, moves: { name: count }, stuck: [seeds that never finished], broke: [{ seed, lineup, error }], pieces: [{ id, win, play }],
     findings: [what stands out], text } with text a short report. bySeat counts from whoever starts, so it is turn order.
     A wins share or a level is only called uneven when chance alone would almost never explain it (3 standard errors).
     pieces: for each kind of piece, how often a seat holding it at the end won (win %) against how often it was held
     at all (play), so a card that wins too often stands out.
   TL.balanceSweep(Game, { option: 'coins', values: [2, 3, 5], ...balance options }) runs the same test once for each
     value of a setup choice (game.options) and returns { rows: [{ value, bySeat, length }], text }.
   TL.climb(Game, { games, maxMs, seed }) sends a beginner up the campaign of a game on the five levels (modules/rivals.js) and returns { rows: [{ name, label, win: % }], text }:
     the steps should go down evenly, with no cliff between two rivals. A game with levels and no campaign: a table full of computers of each level ({ seats }: how many sit there, 4 unless it says so). play: as for TL.balance.
     as: 'good' sends a good player instead (Rivals.dials('good'): level 4, or half-way between the last two of three levels): how hard the top level is for somebody who plays well.
   TL.ladder(Game, { levels: weakest first, seats, games (4000), maxMs (60000 for each step), seed, sure (4), names, play }) asks whether every level beats the one below it in a game of one's own: the two share the table,
     in turn, one seat further each game, until chance would hardly ever explain who wins more (sure: so many standard errors). Returns { ok, rows: [{ level, below, share: % of the wins that went to the higher one, games,
     is: 'better', 'worse' or 'unsure' }], text }; ok is false when a level is not surely better.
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
  // one game between the engine's own computer players
  function playOne(g, o, { seed, seats, lineup, random }) {
    const maxSteps = o.maxSteps || 20000, time = o.time || [200, 1500], wait = () => time[0] + Math.floor(random.next() * (time[1] - time[0])), moves = {};
    let s = TL.newGame(g, Object.assign({ seats, seed, players: lineup.map(level => ({ kind: 'bot', level })) }, o.options ? { options: o.options } : {}, o.level ? { level: o.level } : {})), step = 0;
    const start = TL.active(g, s), first = start.length === 1 ? start[0] : 0, ahead = [];
    // who is ahead, every few moves (game.score): the report says how often whoever leads early goes on to win
    const lead = () => { if (!g.score || seats < 2) return; const x = lineup.map((_, i) => g.score(s, i)), hi = Math.max(...x); ahead.push(x.filter(y => y > hi - 1e-9).length === 1 ? x.indexOf(hi) : -1); };
    while (!g.isOver(s) && step < maxSteps) {
      const act = TL.active(g, s);
      if (!act.length) { if (g.realtime) { s = TL.advance(g, s, wait()); step++; continue; } break; }
      const seat = act[Math.floor(random.next() * act.length)], mv = TL.bots.choose(g, s, seat, lineup[seat], random);
      if (!mv) { if (g.realtime) { s = TL.advance(g, s, time[0]); step++; continue; } break; }
      const r = TL.apply(g, s, seat, mv);
      if (!r.ok) break;
      s = r.state; step++; moves[mv.move] = (moves[mv.move] || 0) + 1; if (step % 4 === 0) lead();
      if (g.realtime && random.next() < 0.3) s = TL.advance(g, s, wait());
    }
    if (!g.isOver(s)) return null;
    // which kinds of piece each seat held at the end
    const has = s.zones ? lineup.map((_, i) => [...new Set([].concat(...Object.values(s.zones).filter(z => z.owner === i).map(z => z.items)).map(p => String(p).split('#')[0]))]) : undefined;
    return { winners: winnersOf(g.result(s)), steps: step, order: lineup.map((_, k) => (first + k) % seats), has, moves, ahead };
  }
  function balance(g, o = {}) {
    const games = o.games || 200, seats = o.seats || Math.max(g.seats.min, Math.min(2, g.seats.max)), levels = o.levels || ['medium'], rotate = o.rotate !== false;
    const wins = Array(seats).fill(0), lvWins = {}, lvGames = {}, moves = {}, lengths = [], stuck = [], broke = [], held = {}, heldWin = {}, early = { quarter: [0, 0], half: [0, 0] }, t0 = Date.now();
    let finished = 0, draws = 0, played = 0;
    for (let k = 0; k < games; k++) {
      if (o.maxMs && k >= 20 && Date.now() - t0 > o.maxMs) break;
      const seed = (o.seed || 1) + k, random = TL.random({ rng: TL.seedFrom ? TL.seedFrom(seed) : seed });
      const lineup = [...Array(seats).keys()].map(i => levels[(i + (rotate ? k : 0)) % levels.length]);
      let r; played++;
      try { r = o.play ? o.play({ seed, seats, lineup, random }) : playOne(g, o, { seed, seats, lineup, random }); } catch (e) { broke.push({ seed, lineup, error: e.message }); continue; }
      if (!r) { stuck.push(seed); continue; }
      finished++; lengths.push(r.steps); for (const [m, n] of Object.entries(r.moves || {})) moves[m] = (moves[m] || 0) + n;
      const w = r.winners, order = r.order || lineup.map((_, i) => i);
      for (const l of lineup) lvGames[l] = (lvGames[l] || 0) + 1;
      (r.has || []).forEach((kinds, i) => { for (const x of new Set(kinds)) { held[x] = (held[x] || 0) + 1; if (w.includes(i) && w.length < seats) heldWin[x] = (heldWin[x] || 0) + 1 / w.length; } });
      if (!w.length || w.length === seats) { draws++; continue; }
      for (const [k, f] of [['quarter', .25], ['half', .5]]) { const a = r.ahead && r.ahead.length >= 4 ? r.ahead[Math.floor(r.ahead.length * f)] : -1; if (a >= 0) { early[k][1]++; if (w.includes(a)) early[k][0]++; } }
      for (const i of w) { wins[order.indexOf(i)] += 1 / w.length; lvWins[lineup[i]] = (lvWins[lineup[i]] || 0) + 1 / w.length; }
    }
    const pct = (a, b) => (b ? Math.round((1000 * a) / b) / 10 : 0), se = (p, n) => 100 * Math.sqrt(Math.max(p * (1 - p), 0.01) / Math.max(n, 1));
    const won = finished - draws, even = won / Math.max(finished, 1) / seats;
    const bySeat = wins.map(x => pct(x, finished));
    // a level's share: its wins over the seats it held
    const byLevel = {}; for (const l of new Set(levels)) byLevel[l] = pct(lvWins[l] || 0, lvGames[l] || 0);
    const pieces = Object.keys(held).filter(k => held[k] >= Math.max(5, finished * 0.05)).map(k => ({ id: k, win: pct(heldWin[k] || 0, held[k]), play: held[k] })).sort((a, b) => b.win - a.win);
    const mean = lengths.length ? Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length) : 0, r1 = x => Math.round(x * 10) / 10;
    const fair = r1(100 * even), margin = r1(1.96 * se(even, finished)), findings = [], names = o.levelNames || {}, named = l => names[l] || l;
    // turn order: 3 standard errors, and at least 4 points, from an even share
    const off = bySeat.map((x, i) => ({ i, d: r1(x - 100 * even) })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d))[0];
    const mixed = new Set(levels).size > 1, uneven = !mixed && finished && Math.abs(off.d) > Math.max(4, 3 * se(even, finished));
    if (uneven) findings.push(`turn order matters: player ${off.i + 1} wins ${bySeat[off.i]}%, and an even share is ${fair}%`);
    // levels, weakest first as the list names them: a stronger one should win more
    const lv = [...new Set(levels)];
    if (mixed) for (let i = 1; i < lv.length; i++) { const [a, b] = [lv[i - 1], lv[i]], d = byLevel[b] - byLevel[a], chance = 3 * Math.hypot(se(even, lvGames[a]), se(even, lvGames[b]));
      if (Math.abs(d) <= chance) findings.push(chance > 10 ? `too few games to tell ${named(b)} from ${named(a)}` : `${named(b)} is about as strong as ${named(a)} (${byLevel[b]}% and ${byLevel[a]}%)`); else if (d < 0) findings.push(`${named(b)} wins less than ${named(a)} (${byLevel[b]}% and ${byLevel[a]}%)`); }
    if (finished && draws / finished > 0.1) findings.push(`${pct(draws, finished)}% of games end with no winner`);
    if (broke.length) findings.push(`${broke.length} of ${played} games broke with an error, so the game has a bug (seed ${broke[0].seed}, ${broke[0].lineup.join(',')}: ${broke[0].error})`);
    if (stuck.length) findings.push(`${stuck.length} of ${played} games never ended (seeds ${stuck.slice(0, 5).join(', ')})`);
    const text = !finished ? `${o.title || g.title || g.id}: none of ${played} games finished, so nothing can be said about it.${findings.length ? '\nStands out: ' + findings.join('; ') + '.' : ''}` : [
      `${o.title || g.title || g.id}: ${finished} of ${played} games finished (${seats} seats, ${lv.map(named).join(' vs ')}).`,
      mixed ? `Wins by level, per seat played: ${lv.map(l => named(l) + ' ' + byLevel[l] + '%').join(', ')}. An even share would be ${fair}%.` : `Wins by turn order: ${bySeat.map((x, i) => 'player ' + (i + 1) + ' ' + x + '%').join(', ')}${draws ? `; no winner ${pct(draws, finished)}%` : ''}. An even share would be ${fair}%, and chance alone moves these by up to ${margin} points.`,
      mixed ? '' : uneven ? 'Turn order looks like it matters.' : margin > 7 ? 'Too few games to say whether turn order matters.' : 'Turn order looks fair.',
      pieces.length >= 3 && pieces[0].win - pieces[pieces.length - 1].win > 8 ? `Held by the winner most often: ${pieces.slice(0, 3).map(p => p.id + ' ' + p.win + '%').join(', ')}; least often: ${pieces.slice(-3).reverse().map(p => p.id + ' ' + p.win + '%').join(', ')}.` : '',
      early.half[1] >= 20 ? `Whoever was ahead a quarter of the way in won ${pct(...early.quarter)}% of the time, and half way ${pct(...early.half)}%.` : '',
      `Game length: ${mean} moves on average (${lengths.length ? Math.min(...lengths) : 0} to ${Math.max(...lengths, 0)}).`,
      findings.length ? 'Stands out: ' + findings.join('; ') + '.' : '',
    ].filter(Boolean).join('\n');
    return { pieces, early: { quarter: pct(...early.quarter), half: pct(...early.half) }, games: played, finished, draws, bySeat, byLevel, margin, findings, length: { mean, min: lengths.length ? Math.min(...lengths) : 0, max: lengths.length ? Math.max(...lengths) : 0 }, moves, stuck, broke, text };
  }
  function balanceSweep(g, o = {}) {
    const rows = (o.values || []).map(v => { const r = balance(g, Object.assign({}, o, { options: Object.assign({}, o.options || {}, { [o.option]: v }) })); return { value: v, bySeat: r.bySeat, draws: r.draws, finished: r.finished, length: r.length, result: r }; });
    const text = [`${g.title || g.id}: ${o.option} tried at ${rows.map(r => r.value).join(', ')}.`].concat(rows.map(r => `${o.option} ${r.value}: wins by seat ${r.bySeat.map((x, i) => (i + 1) + ': ' + x + '%').join(', ')}; ${r.length.mean} moves on average.`)).join('\n');
    return { rows, text };
  }
  // a beginner (Rivals.beginner) against each rival of the campaign, in turn
  function climb(g, o = {}) {
    const R = g.rivals, rows = []; if (!R || !R.beginner) throw new Error(`${g.title || g.id} has no beginner to send up a campaign: TL.rivals.make({ beginner, campaign })`);
    const as = o.as || 'beginner', n = Math.max(2, g.seats.min, Math.min(g.seats.max, o.seats || 4)), list = R.list.length ? R.list : R.levels.map(l => ({ name: l.name, level: l.id, who: Array(n - 1).fill('') }));          // (no campaign: a table full of computers of each level)
    for (const L of list) {
      const lineup = [as].concat((L.who || [L.name]).map(() => L.level)), t0 = Date.now(); let won = 0, of = 0;
      for (let k = 0; k < (o.games || 400) && !(o.maxMs && k >= 20 && Date.now() - t0 > o.maxMs / list.length); k++) {
        const seed = (o.seed || 1) + k, x = { seed, seats: lineup.length, lineup, campaign: L.id, random: TL.random({ rng: TL.seedFrom(seed) }) }, r = o.play ? o.play(x) : playOne(g, { level: L.id, maxSteps: o.maxSteps, time: o.time }, x); if (!r) continue;
        of++; if (r.winners.length === 1 && r.winners[0] === 0) won++;
      }
      rows.push({ id: L.id, name: L.name, label: R.list.length ? R.label(L.level, { camp: R.list.indexOf(L) }) : n + ' at the table', games: of, win: of ? Math.round(1000 * won / of) / 10 : 0 });
    }
    return { rows, text: [`${g.title || g.id}: how often a ${as === 'good' ? 'good player' : as} ${R.list.length ? 'beats each rival' : 'wins against each level'}`].concat(rows.map((r, i) => `  ${i + 1}. ${r.name} (${r.label}): ${r.win}% of ${r.games}${i ? `, ${Math.round(10 * (rows[i - 1].win - r.win)) / 10} less than the one before` : ''}`)).join('\n') };
  }
  // every level against the one below it, and no further than it takes to be sure
  function ladder(g, o = {}) {
    const levels = o.levels || [], seats = o.seats || Math.max(2, g.seats.min), name = l => (o.names || {})[l] || l, rows = [], sure = o.sure || 4, most = o.games || 4000;
    for (let i = 1; i < levels.length; i++) {
      const pair = [levels[i - 1], levels[i]], t0 = Date.now(); let n = 0, won = 0, z = 0;          // (won: the wins of the higher one; each game counts once)
      for (let k = 0; k < most && !(k >= 40 && (Math.abs(z) >= sure || Date.now() - t0 > (o.maxMs || 60000))); k++) {
        const seed = (o.seed || 1) + k, lineup = Array.from({ length: seats }, (_, j) => pair[(j + k) % 2]), x = { seed, seats, lineup, random: TL.random({ rng: TL.seedFrom(seed) }) };
        const r = o.play ? o.play(x) : playOne(g, { time: o.time, options: o.options }, x); if (!r || !r.winners.length || r.winners.length === seats) continue;
        // (with an odd number of seats one of the two has a seat more, which changes hands every game)
        n++; won += r.winners.filter(w => lineup[w] === pair[1]).length / r.winners.length; z = (won / n - .5) / (.5 / Math.sqrt(n));
      }
      rows.push({ level: pair[1], below: pair[0], share: n ? Math.round(1000 * won / n) / 10 : 0, games: n, is: z >= sure ? 'better' : z <= -sure ? 'worse' : 'unsure' });
    }
    const WORDS = { better: 'beats', worse: 'LOSES TO', unsure: 'is NOT SURELY better than' };
    return { ok: rows.every(r => r.is === 'better'), rows, text: `${o.title || g.title || g.id}: ` + rows.map(r => `${name(r.level)} ${WORDS[r.is]} ${name(r.below)} (${r.share}% of ${r.games})`).join('; ') };
  }
  TL.balance = balance; TL.ladder = ladder; TL.balanceSweep = balanceSweep; TL.climb = climb;
  TL.fuzz = fuzz;
  TL.testing = { fuzz, viewLeak, balance, balanceSweep, climb, ladder, winnersOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.testing;
})(typeof window !== 'undefined' ? window : globalThis);
