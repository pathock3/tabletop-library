/* Mini Roll & Writes: the computer players. It started as the original game's script and is this game's own file now, so change it here. */
// The computer players. They see only what a person in their seat would see (Engine.viewFor): never the other wizard's targets, never an unrevealed die.
const Bots = (() => {
  const G = GAME_DATA.games, other = x => 1 - x, pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

  // ---- Wizard Darts: the chance of hitting n is (11-n)/10 and it scores n, so 5 and 6 are worth 3 points a throw; the last throw of a game is different
  function darts(v, seat, level) {
    if (v.phase === 'throw') return { t: 'throw' };
    const evs = Array.from({ length: 10 }, (_, i) => (i + 1) * (10 - i) / 10), n5 = Math.random() < .5 ? 5 : 6;
    if (level === 'casual') return { t: 'declare', n: 1 + Math.floor(Math.random() * 10) };
    if (level === 'skilled') return { t: 'declare', n: n5 };
    const lastThrow = !v.opts.goal && v.round >= v.opts.rounds && v.idx === 1, diff = v.score[other(seat)] - v.score[seat];
    if (lastThrow || (v.opts.goal && v.idx === 1 && v.score[seat] + 10 >= v.opts.goal)) {            // chase the win: score more than the gap (a tie is worth half)
      let best = n5, bv = -1; for (let n = 1; n <= 10; n++) { const p = (11 - n) / 10, d = v.score[seat] + n - v.score[other(seat)], val = d > 0 ? p : d === 0 ? p * .5 : 0; if (val > bv + 1e-9) { bv = val; best = n; } }
      if (bv > 0) return { t: 'declare', n: best };
    }
    return { t: 'declare', n: n5 };
  }

  // ---- Target Practice: which die to keep to have the best chance of a hit. The best player weighs every roll that may come; playing perfectly wins no more than 52% against it
  function tp(v, seat, level, clumsy) {
    if (v.phase === 'roll') return { t: 'roll' };
    const cards = G.tp.cards, foe = other(seat), free = i => !v.flipped[foe][i], idxOf = sum => cards.findIndex(c => c.indexOf(sum) >= 0);
    const hits = d => { const i = idxOf(d[0] + d[1]); return i >= 0 && free(i); };
    if (hits(v.dice)) return clumsy && v.left > 0 && Math.random() < clumsy ? { t: 'reroll', keep: [] } : { t: 'take' };
    if (level === 'casual') return { t: 'reroll', keep: [] };
    if (level === 'skilled') { const some = [0, 1].filter(k => [1, 2, 3, 4, 5, 6].some(n => hits([v.dice[k], n]))); return { t: 'reroll', keep: some.length ? [pick(some)] : [] }; }          // skilled keeps a die that still leaves something to hit, without counting which leaves more
    const val = (left, d) => {          // the chance to end the turn on a hit, rolling well from here
      if (hits(d)) return 1; if (left <= 0) return 0; let best = 0;
      for (const keep of [[], [0], [1]]) { let tot = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const nd = [keep.indexOf(0) >= 0 ? d[0] : a, keep.indexOf(1) >= 0 ? d[1] : b]; tot += left - 1 > 0 ? val(left - 1, nd) : (hits(nd) ? 1 : 0); } best = Math.max(best, tot / 36); }
      return best;
    };
    let best = [], bv = -1; for (const keep of [[], [0], [1]]) {
      let tot = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const nd = [keep.indexOf(0) >= 0 ? v.dice[0] : a, keep.indexOf(1) >= 0 ? v.dice[1] : b]; tot += v.left - 1 > 0 ? val(v.left - 1, nd) : (hits(nd) ? 1 : 0); }
      if (tot > bv + 1e-9) { bv = tot; best = keep; }
    }
    return { t: 'reroll', keep: best };
  }

  // ---- Where's the Lie?
  const liePA = c => clamp((c - 3) / 9, .05, .85);         // (skilled: a guess at how likely a claim of c is to be accused)
  // The best player: one roll is a small game of its own (which number to say after each roll, how often to accuse each number), and its best mix of bluffs and accusations is worked out for the
  // score as it stands: both sides start with anything, and whatever would have done better is done more often, a hundred times over (regret matching)
  const reach = (a, b) => { const x = G.lie.goal - a, y = G.lie.goal - b; return x <= 0 ? 1 : y <= 0 ? 0 : 1 / (1 + Math.exp(-.95 * (y - x + 4) / Math.sqrt(Math.max(.1, x + y - 2)))); };          // the chance to win for who rolls next, with a points against b (fitted to the exact game; the roll itself is worth about 4 points)
  function lieMix(mine, theirs) {
    const N = G.lie.die, ROUNDS = 100, all = Array.from({ length: N }, (_, i) => i), quiet = [], caught = [], zero = () => Array(N).fill(0);          // the roller's chance to win: quiet when believed, caught when accused; [roll][claim]
    for (const r of all) { quiet.push(all.map(c => 1 - reach(theirs, mine + c + 1 + (r === c ? 0 : G.lie.bonus)))); caught.push(all.map(c => (r === c ? reach(mine + c + 1, theirs) : 1 - reach(theirs + Math.abs(r - c), mine)))); }
    const regret = all.map(zero), sum = all.map(zero), no = zero(), yes = zero(), says = all.map(() => zero().fill(1 / N)), accuse = zero(), often = zero(), u = zero();
    for (let k = 1; k <= ROUNDS; k++) {
      for (let c = 0; c < N; c++) {
        let n = 0, y = 0; for (let r = 0; r < N; r++) { n += says[r][c] * quiet[r][c]; y += says[r][c] * caught[r][c]; }
        const now = n + accuse[c] * (y - n); no[c] = Math.max(0, no[c] + now - n); yes[c] = Math.max(0, yes[c] + now - y);
        if (no[c] + yes[c] > 0) accuse[c] = yes[c] / (no[c] + yes[c]); often[c] += k * accuse[c];
      }
      for (let r = 0; r < N; r++) {
        let now = 0, t = 0; for (let c = 0; c < N; c++) { u[c] = quiet[r][c] + accuse[c] * (caught[r][c] - quiet[r][c]); now += u[c] * says[r][c]; }
        for (let c = 0; c < N; c++) t += regret[r][c] = Math.max(0, regret[r][c] + u[c] - now);
        for (let c = 0; c < N; c++) { if (t > 0) says[r][c] = regret[r][c] / t; sum[r][c] += k * says[r][c]; }
      }
    }
    const w = ROUNDS * (ROUNDS + 1) / 2; return { quiet, caught, says: sum.map(row => row.map(x => x / w)), accuse: often.map(x => x / w) };
  }
  // what it says: the mix, leaning to what this opponent lets pass (how they answered claims like it in this game)
  let mixAt = null;          // (the score worked out last: when both wizards are computers the second needs it too)
  function lieHard(v, foe) {
    const key = v.score[v.turn] + '-' + v.score[other(v.turn)], m = mixAt && mixAt.key === key ? mixAt.m : (mixAt = { key, m: lieMix(v.score[v.turn], v.score[other(v.turn)]) }).m, r = v.secret - 1, LIKE = [1, .6, .25];
    if (v.phase === 'accuse') return Math.random() < m.accuse[v.claim - 1];
    const worth = m.accuse.map((p, c) => { let n = 3, a = 3 * p; for (const h of v.hist) if (h.by === foe) { const w = LIKE[Math.abs(h.claim - c - 1)] || 0; n += w; if (h.accused) a += w; } return m.quiet[r][c] + a / n * (m.caught[r][c] - m.quiet[r][c]); });
    const top = Math.max(...worth), w = worth.map((x, c) => (m.says[r][c] + .02) * Math.exp((x - top) / .006)); let u = Math.random() * w.reduce((t, x) => t + x, 0), n = 0;
    while (n < w.length - 1 && (u -= w[n]) > 0) n++;
    return n + 1;
  }
  function lie(v, seat, level) {
    const c = G.lie, me = v.turn, foe = other(me);
    if (v.phase === 'roll') return { t: 'roll' };
    if (v.phase === 'continue' || v.phase === 'result') return { t: 'continue' };
    if (v.phase === 'brag') return { t: 'brag', yes: level !== 'casual' || Math.random() < .5 };
    if (v.phase === 'claim') {
      const secret = v.secret; if (level === 'casual') return { t: 'claim', n: Math.random() < .65 ? secret : 1 + Math.floor(Math.random() * 10) };
      if (level === 'master') return { t: 'claim', n: lieHard(v, foe) };
      let bestN = secret, bv = -1e9;
      for (let n = 1; n <= 10; n++) {
        const pa = liePA(n), lied = n !== secret, size = Math.abs(n - secret);
        const ev = (1 - pa) * (n + (lied ? c.bonus : 0)) + pa * (lied ? -size : n + 4);
        const adj = lied ? ev - .6 : ev;          // skilled is a little shy of lying
        if (adj > bv + 1e-9 || (Math.abs(adj - bv) < 1e-9 && Math.random() < .5)) { bv = adj; bestN = n; }
      }
      return { t: 'claim', n: bestN };
    }
    if (v.phase === 'accuse') {
      const n = v.claim; if (level === 'casual') return { t: 'accuse', yes: Math.random() < clamp((n - 4) / 10, .05, .6) };
      if (level === 'master') return { t: 'accuse', yes: lieHard(v, seat) };
      const pLie = clamp(.1 + n * .05, .1, .65);          // bigger claims are likelier to be lies
      const size = Math.max(1, Math.round((n - 1) * .45));
      return { t: 'accuse', yes: pLie * (n + size) > (1 - pLie) * 4 };
    }
    return null;
  }

  // ---- Wizard Battleship: keep every pair of numbers that fits what the radar and the attacks of a wizard have told them. fits: what may still be standing, [[a, b], …], or [[a], …] after a hit
  function fits(log, seat) {
    const c = G.ship, mine = log.filter(e => e.seat === seat), out = [];
    for (let a = 1; a <= c.range; a++) for (let b = a + 1; b <= c.range; b++) {
      let live = [a, b];
      if (mine.every(e => { if (e.k === 'radar') return live.some(t => Math.abs(t - e.c) <= e.w) === e.yes; const hit = live.includes(e.n); if (hit) live = live.filter(t => t !== e.n); return hit === e.hit; })) out.push(live);
    }
    return out;
  }
  // how many more turns it takes, about, to destroy what is left: k numbers standing, n ways they can still lie (measured over thousands of games)
  const RACE = 1.2, TURNS = [null, [.6, 1.03], [1.5, .96]], turnsFor = (k, n) => (k && n ? (n === 1 ? k : TURNS[k][0] + TURNS[k][1] * Math.log2(n)) : 0);
  function ship(v, seat, level) {
    const c = G.ship, range = Array.from({ length: c.range }, (_, i) => i + 1);
    if (v.phase === 'setup') { const a = pick(range), b = pick(range.filter(n => n !== a)); return { t: 'setup', seat, nums: [a, b] }; }
    const tried = v.log.filter(e => e.seat === seat && e.k === 'attack').map(e => e.n);
    if (level === 'casual' && v.phase === 'choose') return { t: 'attack', n: pick(range.filter(n => !tried.includes(n)).concat(tried.length < c.range ? [] : [1])) };
    const ways = fits(v.log, seat), all = ways.length, k = ways[0].length, near = (n, w) => ways.filter(p => p.some(t => Math.abs(t - n) <= w)).length, on = n => ways.filter(p => p.includes(n)).length;
    if (level !== 'master') {          // skilled: strikes once a number is likely enough; otherwise radar with whichever die comes first, wide while there is much to search
      if (v.phase === 'radarpick') { const wide = all > 12, says = n => { const y = near(n, wide ? c.wide : c.narrow); return y > 0 && y < all; }; return { t: 'radarpick', pick: says(v.dice[0]) || !says(v.dice[1]) ? 0 : 1, wide }; }
      const best = Math.max(...range.map(on)); return best >= .3 * all || all <= 3 ? { t: 'attack', n: pick(range.filter(n => on(n) === best)) } : { t: 'radar' };
    }
    // The best player: the move that leaves the best chance to be first, against how far the other wizard has come with these numbers here
    const them = fits(v.log, other(seat)), theirs = turnsFor(them[0].length, them.length), left = (stand, n) => (stand ? (theirs <= 1 ? 0 : 1 / (1 + Math.exp((turnsFor(stand, n) - theirs + .5) * RACE))) : 1);
    const split = (yes, gone) => (yes ? yes / all * left(k - gone, yes) : 0) + (all > yes ? (all - yes) / all * left(k, all - yes) : 0), radar = n => [c.narrow, c.wide].map(w => split(near(n, w), 0));
    if (v.phase === 'radarpick') { let best = null; v.dice.forEach((n, i) => radar(n).forEach((x, wide) => { if (!best || x > best.x) best = { x, pick: i, wide: !!wide }; })); return { t: 'radarpick', pick: best.pick, wide: best.wide }; }
    const strike = range.map(n => (on(n) ? split(on(n), 1) : -1)), top = Math.max(...strike), scan = range.map(n => Math.max(...radar(n))).sort((a, b) => b - a), wait = scan.reduce((t, x, i) => t + x * (2 * (c.range - i) - 1), 0) / c.range ** 2;          // (the better of two dice)
    return top >= wait ? { t: 'attack', n: pick(range.filter(n => strike[n - 1] === top)) } : { t: 'radar' };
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
    if (level === 'master') return f < TOP && again(f, n) > WORTH(f) ? on : stop;
    if (level === 'skilled') return WORTH(f) >= 2 || (WORTH(f) && n < 3) ? stop : on;          // an Idol, or what it has when few dice are left
    return WORTH(f) && Math.random() < .5 ? stop : on;
  }

  // the next move of a computer seat, or null when it is a person's turn (or nothing is pending)
  function step(s, level, forceSeat) {
    const p = Engine.pending(s); if (!p) return null; if (forceSeat == null && !(s.vs === 'cpu' && p.seat > 0)) return null;
    const seat = p.seat, v = Engine.viewFor(s, seat), q = Engine.Rivals.dials(level || s.level, s), x = q.sharp, n = Math.floor(x), lv = ['casual', 'skilled', 'master'][x > n && Math.random() < x - n ? n + 1 : n];          // (also a game saved when they were called something else)
    if (s.kind === 'darts') return darts(v, seat, lv);
    if (s.kind === 'tp') return tp(v, seat, lv, q.clumsy);
    if (s.kind === 'lie') return lie(v, seat, lv);
    if (s.kind === 'ship') return ship(v, seat, lv);
    if (s.kind === 'survivor') return survivor(v, seat, lv);
    return null;
  }
  return { step };
})();
