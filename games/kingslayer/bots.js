/* Kingslayer: the computer players. It started as the original game's script and is this game's own file now, so change it here. */
// Computer houses. They read only Engine.viewFor (public table + their own vault/cards/ravens + past votes), never a rival's coins or hand.
const Bots = (() => {
  const D = GAME_DATA, A = D.ai;
  const rawRnd = s => { const x = Math.sin((s.rng = (s.rng + 1) | 0) * 12.9898 + s.round * 78.233) * 43758.5453; return x - Math.floor(x); };
  const intentOf = id => (D.ravens.find(r => r.id === id) || {}).intent;
  const ravenFor = intent => D.ravens.filter(r => r.intent === intent);
  const pickOne = (s, a) => a[Math.floor(rawRnd(s) * a.length)];

  // How far j's pledges to me have been kept (0..1), from the votes everyone saw.
  function trust(v, me, j, lv) {
    let kept = 0, made = 0;
    for (const h of v.history) {
      if (h.kind !== 'sovereign') continue;
      if (v.msgs.some(m => m.round === h.round && m.from === j && m.to === me && intentOf(m.msg) === 'pledge')) { made++; if (h.votes[j] == me) kept++; }
    }
    const t = made ? (kept + 0.5) / (made + 1) : 0.6;
    return 1 - lv.trust + lv.trust * t;
  }

  // What the crown is worth to a house this round: the payout to the sovereign, the treasury to anyone else.
  const prize = (v, i) => (i === v.sov ? Engine.payoutAmount(v, v.tracker) : v.treasury);

  // Guess how many votes each house will get this round.
  function estimate(s, v, me, lv) {
    const est = Array(v.n).fill(0), paid = Array(v.n).fill(0), asked = [], last = v.history.filter(h => h.kind === 'sovereign').slice(-1)[0];
    if (last && lv.memory) for (const k of Object.keys(last.votes)) est[last.votes[k]] += lv.memory * 0.6;
    for (const m of v.msgs) {
      if (m.round !== v.round || m.to !== me) continue;
      const intent = intentOf(m.msg), t = trust(v, me, m.from, lv);
      if ((intent === 'askVote' || intent === 'boast') && !asked.includes(m.from)) { asked.push(m.from); est[m.from] += 0.7 * t; } // (asking again and again adds nothing)
      if (intent === 'revolt') est[v.sov] -= 0.4 * t;
      if (m.coins) paid[m.from] += m.coins * 0.9;
    }
    est[v.sov] = Math.min(est[v.sov], 0) - 0.3; // voting for the incumbent earns the voter nothing (their coins still count)
    for (let i = 0; i < v.n; i++) est[i] += paid[i] + (rawRnd(s) - 0.5) * 2 * lv.noise;
    if (v.flags['late' + me]) for (const k of Object.keys(v.votes)) est[v.votes[k]] += 1; // (the Grand Maester: the banners already up)
    return est;
  }
  const best = (arr, me, sign) => { let b = -1; for (let i = 0; i < arr.length; i++) if (i !== me && (b < 0 || sign * arr[i] > sign * arr[b])) b = i; return b; };

  const heard = (v, me) => v.msgs.filter(m => m.round === v.round && m.to === me).length;

  function chooseVote(s, v, me, lv, persona) {
    const est = estimate(s, v, me, lv);
    if (v.dur.kind === 'sovereign') {
      const pledged = v.msgs.filter(m => m.round === v.round && m.from === me && intentOf(m.msg) === 'pledge').map(m => m.to);
      const mem = s.houses[me].mem, plan = mem.plan === v.sov || (mem.heard === heard(v, me) && !v.flags['late' + me]) ? mem.plan : null; // (a raven or a coin since the plan was made: think again; loyalty to the sovereign holds)
      if (plan != null && plan !== me && !(rawRnd(s) < A.lieChance[persona] && pledged.includes(plan))) return plan;
      if (me === v.sov) return persona === 'loyal' || persona === 'wild' ? best(est, me, -1) : best(est, me, 1);
      return best(est, me, 1);
    }
    // Assassins: hurt whoever is not my friend
    const score = Array(v.n).fill(0), kind = Array(v.n).fill(0);
    for (const m of v.msgs) {
      if (m.round !== v.round) continue;
      if (m.from !== me && m.to === me) { kind[m.from] = Math.max(kind[m.from], (intentOf(m.msg) === 'pledge' ? 1.2 : 0.4) * trust(v, me, m.from, lv)); if (m.coins) score[m.from] -= 1 + m.coins; } // (kind words count once, however often they are said)
      if (m.from === me && m.to !== me) score[m.to] -= 1.5;
    }
    for (let i = 0; i < v.n; i++) score[i] += est[i] * 0.4 - kind[i] + (i === v.sov ? 0.8 : 0) + (v.rules.openVaults && v.houses[i].coins != null ? v.houses[i].coins * 0.3 : 0) + (rawRnd(s) - 0.5) * lv.noise;
    return best(score, me, 1);
  }

  function seatAct(s, me) {
    const lv = Engine.Rivals.dials(s.level), h = s.houses[me], v = Engine.viewFor(s, me), persona = h.persona;
    if (s.phase === 'negotiate') {
      const key = s.round + ':' + s.beat;
      if (h.mem.key !== key) { h.mem.key = key; h.mem.sent = 0; h.mem.heard = heard(v, me); const est = estimate(s, v, me, lv); h.mem.plan = v.dur.kind === 'sovereign' ? (me !== v.sov && rawRnd(s) < A.incumbentLoyalty[persona] ? v.sov : best(est, me, me === v.sov ? -1 : 1)) : null; }
      if (v.dur.kind === 'sovereign' && s.beat === 1) {
        const arm = h.hand.find(id => Engine.card(id).hook === 'armed'); if (arm) return { type: 'play', seat: me, card: arm };
      }
      if (s.beat === 1 && Engine.holds(s, me, 'royalExecutioner') && rawRnd(s) < A.executionChance) {
        const t = s.houses.map((x, i) => [i, x.hand.length]).filter(([i, c]) => i !== me && c > 0).sort((a, b) => b[1] - a[1])[0]; if (t) return { type: 'execute', seat: me, target: t[0] };
      }
      if (Engine.holds(s, me, 'masterOfWhispers')) {
        if (!h.open && rawRnd(s) < A.whisperChance) return { type: 'reveal', seat: me };
        if (h.open && !s.flags['tg' + me] && rawRnd(s) < A.lateTongueChance) return { type: 'tongue', seat: me, target: pickOne(s, s.houses.map((_, i) => i).filter(i => i !== me)) };
      }
      if (Engine.holds(s, me, 'highSparrow') && !s.sparrowUsed.includes(me) && s.beat === s.maxBeat && rawRnd(s) < A.sparrowChance) {
        const o = s.houses.map((_, i) => i).filter(i => i !== me), a = pickOne(s, o), b = pickOne(s, o.filter(i => i !== a)); return { type: 'sparrow', seat: me, a, b };
      }
      if (h.mem.sent < lv.ravens && !s.tongues.includes(me)) {
        h.mem.sent++;
        const others = s.houses.map((_, i) => i).filter(i => i !== me), told = v.msgs.filter(m => m.round === s.round && m.from === me).map(m => m.to);
        // (the best player writes to every house once before it writes to one again)
        const fresh = a => { const b = lv.spread ? a.filter(i => !told.includes(i)) : a; return b.length ? b : a; };
        if (v.dur.kind === 'sovereign') {
          const plan = h.mem.plan, k = h.mem.sent;
          if (k === 1 && plan != null && rawRnd(s) < 0.9) return { type: 'raven', seat: me, to: plan, msg: pickOne(s, ravenFor('pledge')).id, coins: 0 };
          if (k === 2 && me !== v.sov && persona !== 'greedy') return { type: 'raven', seat: me, to: pickOne(s, others), msg: pickOne(s, ravenFor('revolt')).id, coins: 0 };
          const t = pickOne(s, fresh(others.filter(i => i !== plan))), maxB = prize(v, me) >= lv.bribeFor ? Math.min(A.bribeMax[persona], h.coins - 1) : 0;
          const coins = maxB > 0 && rawRnd(s) < lv.bribeChance ? 1 + Math.floor(rawRnd(s) * maxB) : 0;
          return { type: 'raven', seat: me, to: t, msg: pickOne(s, ravenFor(coins || rawRnd(s) > 0.3 ? 'askVote' : 'boast')).id, coins };
        }
        return { type: 'raven', seat: me, to: pickOne(s, fresh(others)), msg: pickOne(s, ravenFor(rawRnd(s) < 0.6 ? 'pledge' : 'haggle')).id, coins: 0 };
      }
      return { type: 'beat', seat: me };
    }
    if (s.phase === 'vote') {
      if (Engine.holds(s, me, 'grandMaester') && !s.flags['late' + me] && !(me in s.votes) && Engine.pending(s).length > 1 && rawRnd(s) < 0.75) return { type: 'vote', seat: me, late: true };
      const t = chooseVote(s, v, me, lv, persona);
      const mow = Engine.holds(s, me, 'masterOfWar') && v.dur.kind === 'sovereign' && rawRnd(s) < 0.7;
      return { type: 'vote', seat: me, target: t, mow };
    }
    if (s.phase === 'after') {
      const tally = Array(s.n).fill(0); for (const k of Object.keys(s.votes)) tally[s.votes[k]]++;
      if (s.dur.kind === 'sovereign') {
        const top = Math.max(...tally);
        if (tally[me] < top) {
          const from = Object.keys(s.votes).map(Number).find(k => k !== me && s.votes[k] !== me && tally[s.votes[k]] === top);
          if (from != null && tally[me] + 1 >= top) return { type: 'lc', seat: me, voter: from, target: me };
        }
      } else if (tally[me] > 0) {
        const from = Object.keys(s.votes).map(Number).find(k => k !== me && s.votes[k] === me);
        const other = s.houses.map((_, i) => i).find(i => i !== me && i !== from);
        if (from != null && other != null) return { type: 'lc', seat: me, voter: from, target: other };
      }
      return { type: 'lc', seat: me, pass: true };
    }
    if (s.phase === 'name') {
      const sup = ((s.last && s.last.supporters) || []).filter(i => i !== me);
      const pool = sup.length && persona !== 'schemer' ? sup : s.houses.map((_, i) => i).filter(i => i !== me);
      return { type: 'name', seat: me, target: pickOne(s, pool) };
    }
    return null;
  }

  // Next bot action (one at a time); null when only humans (or nobody) are left to act.
  function next(s) {
    for (const seat of Engine.pending(s)) if (!s.houses[seat].human) { const a = seatAct(s, seat); if (a) return a; }
    return null;
  }
  function step(s) {
    const a = next(s); if (!a) return false;
    const r = Engine.apply(s, a);
    if (!r.ok) { // never stall: fall back to the safest legal action
      const f = s.phase === 'negotiate' ? { type: 'beat', seat: a.seat } : s.phase === 'vote' ? { type: 'vote', seat: a.seat, target: (a.seat + 1) % s.n } : s.phase === 'after' ? { type: 'lc', seat: a.seat, pass: true } : { type: 'name', seat: a.seat, target: (a.seat + 1) % s.n };
      Engine.apply(s, f);
    }
    return true;
  }
  return { next, step, seatAct };
})();

// Simulate: bots play many whole games on a rule set and report numbers (the playtest lab uses this).
const Sim = (() => {
  function summarize(rec) {
    const n = rec.length, fin = rec.filter(r => r.done), q = (a, p) => { const x = a.slice().sort((p1, p2) => p1 - p2); return x.length ? x[Math.min(x.length - 1, Math.floor(p * x.length))] : 0; };
    const rounds = fin.map(r => r.rounds), sumR = rounds.reduce((a, b) => a + b, 0), coupR = fin.reduce((a, r) => a + r.coups, 0), repR = fin.reduce((a, r) => a + r.repeats, 0), assR = fin.reduce((a, r) => a + r.assassins, 0);
    const win = fin.reduce((a, r) => a + r.winners, 0) || 1;
    return {
      games: n, finished: fin.length,
      avgRounds: fin.length ? sumR / fin.length : 0, p10: q(rounds, 0.1), median: q(rounds, 0.5), p90: q(rounds, 0.9),
      coupShare: coupR + repR ? coupR / (coupR + repR) : 0, assassinShare: sumR ? assR / sumR : 0,
      startSovWin: fin.length ? fin.filter(r => r.startSovWon).length / fin.length : 0,
      winnerWasSov: fin.length ? fin.filter(r => r.sovWon).length / fin.length : 0,
      winByStaying: fin.length ? fin.filter(r => r.stayWin).length / fin.length : 0,
      avgWinnerCoins: fin.length ? fin.reduce((a, r) => a + r.winCoins, 0) / win : 0,
      avgOthersCoins: fin.length ? fin.reduce((a, r) => a + r.others, 0) / fin.length : 0,
      ties: fin.length ? fin.filter(r => r.winners > 1).length / fin.length : 0,
    };
  }
  function one(rules, o, seed) {
    const s = Engine.newGame({ humans: [], houses: o.houses, level: o.level, rules, seed });
    Engine.playOut(s, o.level);
    const w = s.winners || [], oth = s.houses.filter((h, i) => !w.includes(i));
    return { done: s.phase === 'over', rounds: s.round, coups: s.stats.coups, repeats: s.stats.repeats, assassins: s.stats.assassins, winners: w.length,
      startSovWon: w.includes(s.startSov), sovWon: w.includes(s.sov), stayWin: s.last && s.last.outcome === 'repeat' && w.includes(s.sov),
      winCoins: w.reduce((a, i) => a + s.houses[i].coins, 0), others: oth.length ? oth.reduce((a, h) => a + h.coins, 0) / oth.length : 0 };
  }
  // Runs `games` games, `chunk` at a time, calling back so the page can breathe. Returns a cancel function.
  function run(rules, o, progress, done) {
    const rec = [], base = (o.seed || 1) * 1000; let g = 0, stop = false;
    (function tick() {
      if (stop) return;
      for (let k = 0; k < 8 && g < o.games; k++, g++) rec.push(one(rules, o, base + g));
      if (progress) progress(g / o.games);
      if (g < o.games) setTimeout(tick, 0); else done(summarize(rec));
    })();
    return () => { stop = true; };
  }
  function runSync(rules, o) { const rec = []; for (let g = 0; g < o.games; g++) rec.push(one(rules, o, (o.seed || 1) * 1000 + g)); return summarize(rec); }
  return { run, runSync };
})();
