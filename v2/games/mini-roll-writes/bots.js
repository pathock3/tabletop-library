/* Mini Roll & Writes: the computer players. It started as version 1's script; this copy is version 2's own now, so change it here. */
// The computer players. They see only what a person in their seat would see (Engine.viewFor): never the other wizard's targets, never an unrevealed die.
const Bots = (() => {
  const G = GAME_DATA.games, other = x => 1 - x, pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

  // ---- Wizard Darts: the chance of hitting n is (11-n)/10 and it scores n, so 5 and 6 are worth 3 points a throw; the last throw of a game is different
  function darts(v, seat, level) {
    if (v.phase === 'throw') return { t: 'throw' };
    const evs = Array.from({ length: 10 }, (_, i) => (i + 1) * (10 - i) / 10), n5 = Math.random() < .5 ? 5 : 6;
    if (level === 'easy') return { t: 'declare', n: 1 + Math.floor(Math.random() * 10) };
    if (level === 'normal') return { t: 'declare', n: n5 };
    const lastThrow = !v.opts.goal && v.round >= v.opts.rounds && v.idx === 1, diff = v.score[other(seat)] - v.score[seat];
    if (lastThrow || (v.opts.goal && v.idx === 1 && v.score[seat] + 10 >= v.opts.goal)) {            // chase the win: score more than the gap (a tie is worth half)
      let best = n5, bv = -1; for (let n = 1; n <= 10; n++) { const p = (11 - n) / 10, d = v.score[seat] + n - v.score[other(seat)], val = d > 0 ? p : d === 0 ? p * .5 : 0; if (val > bv + 1e-9) { bv = val; best = n; } }
      if (bv > 0) return { t: 'declare', n: best };
    }
    return { t: 'declare', n: n5 };
  }

  // ---- Target Practice: which die to keep to have the best chance of a hit
  function tp(v, seat, level) {
    if (v.phase === 'roll') return { t: 'roll' };
    const cards = G.tp.cards, foe = other(seat), free = i => !v.flipped[foe][i], idxOf = sum => cards.findIndex(c => c.indexOf(sum) >= 0);
    const hits = d => { const i = idxOf(d[0] + d[1]); return i >= 0 && free(i); };
    if (hits(v.dice)) return { t: 'take' };
    if (level === 'easy') return { t: 'reroll', keep: [] };
    const val = (left, d) => {          // the chance to end the turn on a hit, rolling well from here
      if (hits(d)) return 1; if (left <= 0) return 0; let best = 0;
      for (const keep of [[], [0], [1]]) { let tot = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const nd = [keep.indexOf(0) >= 0 ? d[0] : a, keep.indexOf(1) >= 0 ? d[1] : b]; tot += left - 1 > 0 ? val(left - 1, nd) : (hits(nd) ? 1 : 0); } best = Math.max(best, tot / 36); }
      return best;
    };
    let best = [], bv = -1; for (const keep of [[], [0], [1]]) {
      let tot = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const nd = [keep.indexOf(0) >= 0 ? v.dice[0] : a, keep.indexOf(1) >= 0 ? v.dice[1] : b]; tot += level === 'hard' && v.left - 1 > 0 ? val(v.left - 1, nd) : (hits(nd) ? 1 : 0); }
      if (tot > bv + 1e-9) { bv = tot; best = keep; }
    }
    return { t: 'reroll', keep: best };
  }

  // ---- Where's the Lie?
  const liePA = (c, hist, level) => {         // how likely this player is to accuse a claim of c
    if (level !== 'hard' || hist.length < 4) return clamp((c - 3) / 9, .05, .85);
    const mine = hist.filter(h => h.claim >= c - 1 && h.claim <= c + 1); if (mine.length < 3) return clamp((c - 3) / 9, .05, .85);
    return clamp((mine.filter(h => h.accused).length + 1) / (mine.length + 2), .03, .95);
  };
  function lie(v, seat, level) {
    const c = G.lie, me = v.turn, foe = other(me);
    if (v.phase === 'roll') return { t: 'roll' };
    if (v.phase === 'continue' || v.phase === 'result') return { t: 'continue' };
    if (v.phase === 'brag') return { t: 'brag', yes: level !== 'easy' || Math.random() < .5 };
    if (v.phase === 'claim') {
      const secret = v.secret; if (level === 'easy') return { t: 'claim', n: Math.random() < .65 ? secret : 1 + Math.floor(Math.random() * 10) };
      const histAbout = v.hist.filter(h => h.by === foe); let bestN = secret, bv = -1e9;
      for (let n = 1; n <= 10; n++) {
        const pa = liePA(n, histAbout, level), lied = n !== secret, size = Math.abs(n - secret);
        const ev = (1 - pa) * (n + (lied ? c.bonus : 0)) + pa * (lied ? -size : n + 4);
        const adj = level === 'normal' && lied ? ev - .6 : ev;          // Normal is a little shy of lying
        if (adj > bv + 1e-9 || (Math.abs(adj - bv) < 1e-9 && Math.random() < .5)) { bv = adj; bestN = n; }
      }
      return { t: 'claim', n: bestN };
    }
    if (v.phase === 'accuse') {
      const n = v.claim; if (level === 'easy') return { t: 'accuse', yes: Math.random() < clamp((n - 4) / 10, .05, .6) };
      const hist = v.hist.filter(h => h.by === seat || true), liars = v.hist.filter(h => h.lied).length, rate = v.hist.length >= 4 ? (liars + 1) / (v.hist.length + 2) : .3;
      const pLie = level === 'hard' ? clamp(rate * (.5 + n / 10), .05, .9) : clamp(.1 + n * .05, .1, .65);          // bigger claims are likelier to be lies
      const size = Math.max(1, Math.round((n - 1) * .45));
      return { t: 'accuse', yes: pLie * (n + size) > (1 - pLie) * 4 };
    }
    return null;
  }

  // ---- Wizard Battleship: keep every pair of numbers that fits what the radar and the attacks have told us
  function consistent(v, pair) {
    const dead = [false, false], live = () => pair.filter((t, i) => !dead[i]);
    for (const e of v.log) {
      if (e.seat !== v._seat) continue;
      if (e.k === 'radar') { if (live().some(t => Math.abs(t - e.c) <= e.w) !== e.yes) return false; }
      else { const i = pair.findIndex((t, k) => t === e.n && !dead[k]); if ((i >= 0) !== e.hit) return false; if (i >= 0) dead[i] = true; }
    }
    return true;
  }
  function ship(v, seat, level) {
    const c = G.ship; v._seat = seat;
    if (v.phase === 'setup') { const a = 1 + Math.floor(Math.random() * c.range); let b; do { b = 1 + Math.floor(Math.random() * c.range); } while (b === a); return { t: 'setup', seat, nums: [a, b] }; }
    // everything the opponent might be hiding
    let cands = []; for (let a = 1; a <= c.range; a++) for (let b = a + 1; b <= c.range; b++) if (consistent(v, [a, b])) cands.push([a, b]);
    if (!cands.length) for (let a = 1; a <= c.range; a++) for (let b = a + 1; b <= c.range; b++) cands.push([a, b]);
    const deadNow = pair => { const d = [false, false]; for (const e of v.log) if (e.seat === seat && e.k === 'attack' && e.hit) { const i = pair.findIndex((t, k) => t === e.n && !d[k]); if (i >= 0) d[i] = true; } return d; };
    const marg = Array(c.range + 1).fill(0); cands.forEach(p => { const d = deadNow(p); p.forEach((t, i) => { if (!d[i]) marg[t]++; }); });
    const liveCount = cands.reduce((a, p) => a + deadNow(p).filter(x => !x).length, 0) || 1;
    const bestN = () => { let n = 1, m = -1; for (let i = 1; i <= c.range; i++) if (marg[i] > m || (marg[i] === m && Math.random() < .3)) { m = marg[i]; n = i; } return { n, p: m / cands.length }; };
    if (v.phase === 'choose') {
      if (level === 'easy') { const tried = v.log.filter(e => e.seat === seat && e.k === 'attack').map(e => e.n); const free = Array.from({ length: c.range }, (_, i) => i + 1).filter(n => tried.indexOf(n) < 0); return { t: 'attack', n: pick(free.length ? free : [1]) }; }
      const b = bestN(), thr = level === 'hard' ? .4 : .3;
      if (b.p >= thr || cands.length <= 3) return { t: 'attack', n: b.n };
      return { t: 'radar' };
    }
    if (v.phase === 'radarpick') {         // choose the die and the width whose answer is the least certain (closest to a coin flip)
      let best = { pick: 0, wide: false }, bv = 9;
      for (let pk = 0; pk < 2; pk++) for (const wide of [false, true]) { const w = wide ? c.wide : c.narrow, ctr = v.dice[pk]; const yes = cands.filter(p => { const d = deadNow(p); return p.some((t, i) => !d[i] && Math.abs(t - ctr) <= w); }).length / cands.length, dev = Math.abs(yes - .5); if (level === 'normal' ? dev + (wide ? 0 : .05) < bv : dev < bv) { bv = dev; best = { pick: pk, wide }; } }
      return { t: 'radarpick', pick: best.pick, wide: best.wide };
    }
    return null;
  }

  // ---- Survivor Dice Game: is one more roll worth it? A step up the rewards counts 1, losing the vote is as bad as one step
  const WORTH = f => G.survivor.rewards.filter(r => f >= r[0]).length, LOSS = -1, memo = {}, many = (n, k) => { let x = 1; for (let i = 0; i < k; i++) x = x * (n - i) / (i + 1); return x; };
  const TOP = G.survivor.rewards[G.survivor.rewards.length - 1][0], chance = f => G.survivor.faces.filter(x => x === f).length / G.survivor.faces.length;
  function best(f, n) { if (f >= TOP) return WORTH(f); const k = f + ' ' + n; if (memo[k] === undefined) memo[k] = Math.max(WORTH(f), again(f, n)); return memo[k]; }          // (what stands to be won with f flames and n dice that are no skull)
  function again(f, n) {          // the same, when all n are rolled once more (a roll without a flame or a skull changes nothing, so it is left out)
    const [F, S, B] = ['flame', 'skull', 'blank'].map(chance); let sum = 0;
    for (let a = 0; a <= n; a++) for (let b = 0; a + b <= n; b++) { if (!a && !b) continue; sum += many(n, a) * many(n - a, b) * F ** a * S ** b * B ** (n - a - b) * (b === n ? LOSS : best(f + a, n - b)); }
    return sum / (1 - B ** n);
  }
  function survivor(v, seat, level) {
    const f = v.players[seat].flames, n = Engine.svLive(v).length, on = { t: 'roll' }, stop = { t: 'stop' };
    if (level === 'hard') return f < TOP && again(f, n) > WORTH(f) ? on : stop;
    if (level === 'normal') return WORTH(f) >= 2 || (WORTH(f) && n < 3) ? stop : on;          // an Idol, or what it has when few dice are left
    return WORTH(f) && Math.random() < .5 ? stop : on;
  }

  // the next move of a computer seat, or null when it is a person's turn (or nothing is pending)
  function step(s, level, forceSeat) {
    const p = Engine.pending(s); if (!p) return null; if (forceSeat == null && !(s.vs === 'cpu' && p.seat > 0)) return null;
    const seat = p.seat, v = Engine.viewFor(s, seat), lv = level || s.level;
    if (s.kind === 'darts') return darts(v, seat, lv);
    if (s.kind === 'tp') return tp(v, seat, lv);
    if (s.kind === 'lie') return lie(v, seat, lv);
    if (s.kind === 'ship') return ship(v, seat, lv);
    if (s.kind === 'survivor') return survivor(v, seat, lv);
    return null;
  }
  return { step };
})();
