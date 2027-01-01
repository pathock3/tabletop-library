/* Stackjack: the computer players. It started as the original game's script and is this game's own file now, so change it here. */
// ---- THE COMPUTER PLAYERS: they answer the same pending decisions a person does, from `Engine.viewFor(s, who, true)` only (their own cards, what they have peeked at, and what everyone can see) ----
const AI = (() => {
  const E = Engine, D = GAME_DATA, A = D.ai, T = E.T, DEF = E.DEF;
  const hashOf = n => { let h = (n * 2654435761) >>> 0; h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const low = id => { const v = DEF[id].val; return v.kind === 'fixed' ? v.v : v.kind === 'flex' ? Math.min(...v.opts) : v.kind === 'range' ? v.min : v.kind === 'ringer' ? 1 : 1; };
  const high = id => { const v = DEF[id].val; return v.kind === 'fixed' ? v.v : v.kind === 'flex' ? Math.max(...v.opts) : v.kind === 'range' ? v.max : v.kind === 'ringer' ? 8 : 4; };
  // another player's total counting only what is face up
  function faceUpMax(v, j) {
    const pl = v.pl[j], fake = { pl: { [j]: Object.assign({}, pl, { line: pl.line.filter(e => !e.down) }) }, mod: v.mod };
    return E.range(fake, j).max;
  }
  const selfBest = v => E.bestTotal(v, v.me);
  const selfMin = v => E.minTotal(v, v.me);
  function bustChance(v) {
    const me = v.pl[v.me], mn = selfMin(v);
    if (me.known && me.known.topIds && me.known.topIds[0] && me.known.topIds[0] !== '?') return mn + low(me.known.topIds[0]) > T ? 1 : 0;
    const ids = me.deckIds || []; if (!ids.length) return 0;
    return ids.filter(id => mn + low(id) > T).length / ids.length;
  }
  const rival = (v, ids) => ids.slice().sort((a, b) => { const fa = faceUpMax(v, a), fb = faceUpMax(v, b), ea = fa > T ? -1 : fa, eb = fb > T ? -1 : fb; return (eb - ea) || (v.pl[b].pts - v.pl[a].pts); })[0];
  function bestWith(v, u, d) {          // my best total if card u counted d more
    const m = v.mod[u] || (v.mod[u] = { fd: 0, half: 0, side: false, chosen: null }); const old = m.fd; m.fd += d; const b = selfBest(v); m.fd = old; return b === null ? -1 : b;
  }
  const level = (v, who) => E.Rivals.level(v.pl[who].level), dials = (v, who) => E.Rivals.dials(v.pl[who].level);          // (also a game saved when they were called something else)
  const optional = (v, who, u) => dials(v, who).uses === undefined || hashOf(u * 31 + v.round) < dials(v, who).uses;

  // the two lower levels: stopping here, with the totals as they stand, would land me on exactly the points that win
  function landing(v) {
    const me = v.me, mine = selfBest(v), at = v.pl[me].arrivedAt; if (v.tiebreak || mine === null) return false;
    const place = E.others(v, me).filter(j => { const b = E.bestTotal(v, j); return b !== null && (b > mine || b === mine && v.pl[j].arrivedAt < at); }).length;
    return mine >= A.landingFrom && v.pl[me].pts + D.rules.POINTS_BY_PLACE[v.part.length][place] === v.winAt;
  }

  function turn(v, pd) {
    const me = v.me, lv = level(v, me), ids = pd.opts.map(o => o.id), pl = v.pl[me];
    const useOf = id => { const o = pd.opts.find(x => x.id.startsWith('use') && v.pl[me].line.find(e => e.c.u === Number(x.id.slice(3)) && e.c.id === id)); return o ? o.id : null; };
    const best = selfBest(v);
    // 1. peeks and information before deciding
    let u;
    if ((u = useOf('shiner')) && optional(v, me, 1) && !(pl.known.topIds && pl.known.topIds[0])) return u;
    if ((u = useOf('spotter')) && optional(v, me, 2)) return u;
    if ((u = useOf('heat')) && optional(v, me, 3)) return u;
    if ((u = useOf('bribe')) && optional(v, me, 4)) return u;
    if ((u = useOf('fixer')) && optional(v, me, 5)) { const cur = best === null ? -1 : best; let gain = false; for (const e of pl.line) if (e.c.id !== 'fixer') for (const d of [1, -1]) { const b = bestWith(v, e.c.u, d); if (b > cur) gain = true; } if (gain) return u; }
    if ((u = useOf('split')) && optional(v, me, 6) && best !== null && best < T) { /* only when it helps: checked at the card choice */ if (pl.line.some(e => e.c.id !== 'split' && E.lineValuesFor(v, me, null))) { /* try */ } }
    // 2. hit or pass
    const hasDD = ids.includes('double');
    const others = E.others(v, me), topOthers = others.length ? Math.max(...others.map(j => faceUpMax(v, j))) : 0;
    const bc = bustChance(v);
    if (hasDD && lv !== 'casual' && best !== null && best <= 9 && bc < .2 && optional(v, me, 7)) return 'double';
    if (!ids.includes('hit')) return 'pass';
    if (landing(v)) return 'pass';
    const near = v.tiebreak || D.rules.POINTS_BY_PLACE[v.part.length].includes(v.winAt - pl.pts);          // (this round could win me the game: then casual thinks too)
    if (lv === 'casual' && !near) return best !== null && best <= dials(v, me).hitAtMost ? 'hit' : 'pass';
    const th = thinking(v, {}, p => Math.exp(p * (dials(v, me).pointWorth || D.ai.dials.skilled.pointWorth))), first = nextUp(v).map(id => adds(v, me, id));
    return th.hit(th.m, th.deckOf(less(th.ids, nextUp(v))), th.trick, first) > th.stay(th.m) ? 'hit' : 'pass';
  }

  function choose(v, pd) {
    const me = v.me, pl = v.pl[me], src = pd.srcId, ids = pd.opts.map(o => o.id), lv = level(v, me);
    if (pd.kind === 'ack' || pd.kind === 'results') return pd.opts[0].id;
    if (pd.kind === 'turn') return turn(v, pd);
    if (pd.kind === 'window') {
      for (const id of ['palm', 'stacker', 'bribe', 'holdout', 'fall-guy', 'getaway-car']) if (ids.includes(id)) return id;
      return 'decline';
    }
    if (pd.kind === 'pick') {
      if (lv === 'casual') return ids[Math.floor(hashOf(v.round * 13 + ids.length * 7 + (pl.pts || 0)) * ids.length)];
      const sure = o => A.draftWorth[o.id2] + (hashOf(o.u * 53 + v.round * 7 + me) - .5) * A.draftDoubt;
      return pd.opts.slice().sort((a, b) => sure(b) - sure(a))[0].id;
    }
    if (pd.kind === 'target') {
      const t = pd.opts.map(o => o.p); const sid = src;
      const helpful = false;
      return 'p' + rival(v, t);
    }
    if (pd.kind === 'card') {
      const cs = pd.opts.map(o => ({ o, id: o.id2, u: o.u })), val = c => E.lineValuesFor(v, me, null)[pl.line.findIndex(e => e.c.u === c.u)] || 0;
      if (src === 'holdout' || src === 'stacker') return cs.slice().sort((a, b) => val(b) - val(a))[0].o.id;
      if (src === 'fixer') { let bestO = cs[0].o.id, bv = -2; for (const c of cs) for (const d of [1, -1]) { const b = bestWith(v, c.u, d); if (b > bv) { bv = b; bestO = c.o.id; } } return bestO; }
      if (src === 'split') { let bestO = cs[0].o.id, bv = -2; for (const c of cs) { const m = v.mod[c.u] || (v.mod[c.u] = { fd: 0, half: 0, side: false, chosen: null }); m.half++; const b = selfBest(v); m.half--; if ((b === null ? -1 : b) > bv) { bv = b === null ? -1 : b; bestO = c.o.id; } } return bestO; }
      return cs[0].o.id;
    }
    // generic choices
    const sh = pd.showIds || [];
    if (pd.alibi) { const b = selfBest(v); if (pd.fx === 'load') return b !== null && b >= T - 2 ? 'cancel' : 'allow'; if (pd.fx === 'force') return b !== null && b >= 17 ? 'cancel' : 'allow'; return pd.fx === 'plant' || pd.fx === 'swap' ? 'cancel' : 'allow'; }
    const fits = id => { const b = selfBest(v); return b !== null && b + low(id) <= T; };
    if (src === 'second-deal' || pd.prompt.startsWith('Second Deal')) return sh[0] && selfMin(v) + low(sh[0]) > T ? 'use' : 'keep';
    if (pd.prompt.startsWith('Shiner')) return sh[0] && !fits(sh[0]) ? 'bottom' : 'keep';
    if (pd.prompt.startsWith('Nerve')) return sh[0] && fits(sh[0]) ? 'draw' : 'bottom';
    if (pd.prompt.startsWith('Bottom Deal')) { const b = pd.showIds && pd.showIds[0]; return b && fits(b) && bustChance(v) > .3 ? 'bottom' : 'top'; }
    if (pd.prompt.startsWith('Marked Card')) { const a = low(sh[0]), b = low(sh[1] || sh[0]); const bt = selfBest(v) || 0; return bt >= 14 ? (a <= b ? 'a' : 'b') : (a >= b ? 'a' : 'b'); }
    if (pd.prompt.startsWith('Card Counter')) { const bt = selfBest(v) || 0; let pick = null, pv = -1; for (const o of pd.opts) { const lo = low(o.id2); if (bt + lo <= T && lo > pv) { pv = lo; pick = o.id; } } return pick || pd.opts.slice().sort((a, b) => low(a.id2) - low(b.id2))[0].id; }
    if (pd.prompt.startsWith('Cold Deck')) { const bt = selfBest(v) || 0; let pick = null, pv = -1; for (const o of pd.opts) { const id = o.id2, lo = low(id); if (bt + lo <= T && lo > pv) { pv = lo; pick = o.id; } } return pick || pd.opts.slice().sort((a, b) => low(a.id2) - low(b.id2))[0].id; }
    if (pd.prompt.startsWith('Fixer')) { const t = sh[0]; const u = Number(pd.opts[0].id); let up = -2, dn = -2; const cu = pd.fixU; return 'up'; }
    if (pd.prompt.startsWith('Sleight')) return pd.opts[0].id;
    return pd.opts[0].id;
  }

  // the best answer for the Fixer direction needs the card that was picked
  function fixerDir(v, pd) {
    const u = pd.show && pd.show[0]; if (u === undefined) return 'up';
    const up = bestWith(v, u, 1), dn = bestWith(v, u, -1); return up >= dn ? 'up' : 'down';
  }

  // ---------- the best player ----------
  /* It weighs every choice by what it is likely to be worth. It plays the rest of the round out many times for the others (what is in their lines,
     the number cards they have not drawn yet, a few ordinary wildcards for the ones nobody can see), which gives a worth to every total it could stop
     on: the points of that place, and how good that many points are on the way to exactly 21. Then it counts through its own deck, whose cards it
     knows but not their order, for what hitting is worth. A line is a set of totals (bit n: it can count as n), so cards with two values are kept open.
     Nothing here looks past what the seat may see. */
  const FULL = (1 << (T + 1)) - 1, BUST = T + 1, TRICKS = ['holdout', 'stacker', 'fall-guy'];
  const highBit = m => 31 - Math.clz32(m), plus = (m, opts) => { let r = 0; for (const o of opts) r |= m << o; return r & FULL; };
  const dice = seed => { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, a | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  // a player's line as a set of totals, with their Load, and with some cards left out or changed
  function totals(v, p, change = {}) {
    const pl = v.pl[p], load = pl.load + (change.load || 0); if (pl.getaway !== null) return plus(1, [pl.getaway + load]);
    const line = change.line || pl.line.filter(e => !(change.without || []).includes(e.c.u)); let m = 0;
    E.walk({ pl: { [p]: { line } }, mod: v.mod }, p, vals => { let t = load; for (const x of vals) t += x; if (t <= T) m |= 1 << t; return false; }); return m;
  }
  // what a card could add if this player drew it
  function adds(v, p, id) {
    const d = DEF[id].val, line = v.pl[p].line, shaves = line.filter(e => e.c.id === 'shave-job').length, more = line.filter(e => e.c.id === 'headcount').length;
    const opts = d.kind === 'fixed' ? [d.v] : d.kind === 'flex' ? d.opts : d.kind === 'range' ? [1, 2, 3, 4, 5] : d.kind === 'ringer' ? [1, line.length ? low(line[line.length - 1].c.id) : 1] : [line.length + 1];
    return id === 'plant' ? [0] : opts.map(x => (x && shaves ? Math.max(1, x - shaves) : x) + more);
  }
  const trick = (v, p) => { const has = id => v.pl[p].line.some(e => e.c.id === id && E.usable(v, e)); return TRICKS.some(has) || (v.active === p && has('palm')) ? 1 : has('getaway-car') ? 2 : 0; };
  // how the others may end this round: for each imagined ending, each rival's total (BUST: busted) and when they got there.  hurt: what is about to happen to one of them
  function endings(v, hurt = {}) {
    const me = v.me, next = dice(v.round * 7919 + v.tick * 31 + me), list = [];
    const rivals = v.part.filter(j => j !== me).map(j => {
      const pl = v.pl[j], mine = c => c.o === j, seen = v.pl.flatMap(p => p.line.map(e => e.c)).concat(v.discard).filter(mine).map(c => c.id), h = hurt.to === j ? hurt : {};
      const deck = D.numbers.filter(c => !seen.includes(c.id)).slice(0, pl.deckCount).map(c => adds(v, j, c.id)); while (deck.length < pl.deckCount) deck.push(A.unknownWild[deck.length % A.unknownWild.length]);
      const was = pl.status === 'busted' ? 0 : totals(v, j), m0 = !was ? 0 : totals(v, j, { load: h.load || 0 });
      return { j, pl, deck, was, m0, force: h.force, trick: trick(v, j), stop: {} };
    });
    for (let k = 0; k < A.endings; k++) list.push(rivals.map(r => {
      let m = r.m0, t = r.trick, moved = r.m0 !== r.was, open = !r.pl.locked && r.pl.getaway === null, force = r.force, n = 0;
      const lost = back => { if (t === 2) m = 1 << 17; else if (t === 1) m = back; else m = 0; if (t === 2) open = false; t = 0; };
      if (!r.was) return [BUST, 0];
      if (!m) lost(1 << Math.max(1, highBit(r.was) - 4));
      while (m && r.deck.length && (force || open) && n++ < 9) {
        if (!force) { if (r.stop[m] === undefined) r.stop[m] = r.deck.filter(o => !plus(m, o)).length / r.deck.length >= A.othersStop; if (r.stop[m]) break; }
        force = false; const to = plus(m, r.deck[Math.floor(next() * r.deck.length)]); if (to) m = to; else lost(m); moved = true;
      }
      return m ? [highBit(m), moved || !r.pl.arrivedAt ? v.tick + n * 4 + next() * 4 : r.pl.arrivedAt] : [BUST, 0];
    }));
    return { rivals, list };
  }
  const good = p => Math.exp(A.pointsWorth[Math.min(p, A.pointsWorth.length - 1)]);
  // what each total (BUST too) is worth to stop on: about the chance to win the game from there. Worked out when it is asked for
  function worths(v, hurt, like = good) {
    const me = v.me, { rivals, list } = endings(v, hurt), N = v.part.length, table = D.rules.POINTS_BY_PLACE[N] || [1], now = E.bestTotal(v, me), known = [];
    // each player: how good their points are after 0, 1, 2 … points for this round, and whether that wins
    const who = j => { const pts = v.pl[j].pts, after = Array.from({ length: N + 1 }, (_, k) => (pts + k > v.winAt ? pts : pts + k)); return { j, good: after.map(p => like(p)), wins: after.map(p => p === v.winAt), rope: E.faceUp(v, j, 'tightrope'), side: E.faceUp(v, j, 'side-bet') ? D.rules.sideBetBonus : 0 }; };
    const mine = who(me), them = rivals.map(r => who(r.j)), beats = (a, b) => a.n !== b.n ? a.n > b.n : a.n === T && a.p.rope !== b.p.rope ? a.p.rope : a.at < b.at;
    const ends = list.map(end => { const all = end.map(([n, at], k) => ({ n, at, p: them[k] })); return { up: all.filter(x => x.n !== BUST).sort((a, b) => (beats(a, b) ? -1 : 1)), out: all.filter(x => x.n === BUST) }; });
    return x => {
      if (known[x] !== undefined) return known[x];
      const my = { n: x, at: x === now ? v.pl[me].arrivedAt : v.tick + 5, p: mine }; let sum = 0;
      for (const { up, out } of ends) {
        let place = x === BUST ? up.length : 0; if (x !== BUST) while (place < up.length && beats(up[place], my)) place++;
        const got = x === BUST ? (out.length ? mine.side : 0) : table[place], busts = out.length + (x === BUST);
        if (v.tiebreak) { sum += x !== BUST && !place ? 1 : x === BUST && !up.length ? 1 / N : 0; continue; }
        let whole = mine.good[got], won = mine.wins[got] ? 1 : 0;
        for (let k = 0; k < up.length; k++) { const pts = table[k + (x !== BUST && k >= place ? 1 : 0)]; whole += up[k].p.good[pts]; if (up[k].p.wins[pts]) won++; }
        for (const o of out) { const pts = busts > 1 ? o.p.side : 0; whole += o.p.good[pts]; if (o.p.wins[pts]) won++; }
        sum += won ? (mine.wins[got] ? 1 / won : 0) : mine.good[got] / whole;
      }
      return (known[x] = sum / ends.length);
    };
  }
  // everything it needs for one decision
  function thinking(v, hurt, like) {
    const me = v.me, pl = v.pl[me], at = worths(v, hurt, like), ids = pl.deckIds || [], seen = new Map();
    const deckOf = list => list.map(id => adds(v, me, id)), stay = m => (m ? at(highBit(m)) : at(BUST));
    // what it is worth to be free to hit or stop with this line; `first`: the next cards, when they are known
    function free(m, deck, t, first = [], depth = 6, used = 0, key = '') {
      if (!m) return at(BUST);
      const stop = stay(m); if (!deck.length && !first.length || !depth) return stop;
      const k = first.length ? null : key + m + ',' + t + ',' + (deck.length <= 10 ? used : depth); if (k && seen.has(k)) return seen.get(k);
      const h = hit(m, deck, t, first, depth, used, key), r = Math.max(stop, h); if (k) seen.set(k, r); return r;
    }
    const saved = (m, t) => (t === 2 ? at(17) - A.getawayCost : t === 1 ? stay(m) : at(BUST));
    function hit(m, deck, t, first = [], depth = 6, used = 0, key = '') {
      if (first.length) { const to = plus(m, first[0]); return to ? free(to, deck, t, first.slice(1), depth - 1, used, key) : saved(m, t); }
      let sum = 0, n = 0; const small = deck.length <= 10;
      for (let i = 0; i < deck.length; i++) { if (small && used >> i & 1) continue; n++; const to = plus(m, deck[i]); sum += to ? free(to, deck, t, [], depth - 1, small ? used | 1 << i : 0, key) : saved(m, t); }
      return n ? sum / n : stay(m);
    }
    return { at, stay, free, hit, deckOf, ids, deck: deckOf(ids), trick: trick(v, me), m: totals(v, me) };
  }
  const less = (ids, gone) => { const r = ids.slice(); for (const g of gone) { const k = r.indexOf(g); if (k >= 0) r.splice(k, 1); } return r; };
  const most = (list, worth) => { let b = null, bw = -Infinity; for (const x of list) { const w = worth(x); if (w > bw + 1e-9) { bw = w; b = x; } } return { it: b, w: bw }; };
  const changed = (v, u, key, by, then) => { const m = v.mod[u] || (v.mod[u] = { fd: 0, half: 0, side: false, chosen: null }); m[key] += by; const r = then(); m[key] -= by; return r; };

  // the best use of a card with a once-per-round ability: { w: its worth, u, d, to } for the questions that follow
  function plan(v, id, own, th, first) {
    const me = v.me, L = v.pl[me].line, others = E.others(v, me), can = L.filter(e => e.c.u !== own), at = (m, h) => (h || th).free(m, th.deck, th.trick, h ? [] : first, 6, 0, id);
    if (id === 'fixer') return most(can.flatMap(e => [1, -1].map(d => ({ u: e.c.u, d }))), x => changed(v, x.u, 'fd', x.d, () => at(totals(v, me))));
    if (id === 'split') return most(can.map(e => ({ u: e.c.u })), x => changed(v, x.u, 'half', 1, () => at(totals(v, me))));
    if (id === 'sleight') return most(L.flatMap(e => L.map((_, k) => ({ u: e.c.u, to: k }))), x => { const line = L.filter(e => e.c.u !== x.u); line.splice(x.to, 0, L.find(e => e.c.u === x.u)); return at(totals(v, me, { line })); });
    if (id === 'stacker') return most(L.filter(e => e.c.o === me), e => th.free(totals(v, me, { without: [e.c.u] }), th.deck, 0, [adds(v, me, e.c.id)], 6, 0, 'st'));
    if (id === 'holdout') return most(can, e => th.free(totals(v, me, { without: [e.c.u, own] }), th.deck, 0, [], 6, 0, 'h'));
    if (id === 'palm') { const last = v.pl[me].lastDrawn; return { w: th.free(totals(v, me, { without: [last] }), th.deck, 0, first, 6, 0, 'p') }; }
    const ok = others.filter(j => !E.hasMuscle(v, j));
    if (id === 'heat') return most(ok.filter(j => v.pl[j].locked), j => at(th.m, thinking(v, { to: j, load: 1 })));
    if (id === 'bribe') return most(ok, j => at(totals(v, me, { load: -1 }), thinking(v, { to: j, load: 1 })));
    return { w: -1 };
  }
  // the next cards of its own deck, as far as it has looked
  const nextUp = v => { const k = v.pl[v.me].known; return ((k && k.topIds) || []).filter(id => id && id !== '?'); };
  function hardTurn(v, pd) {
    const me = v.me, pl = v.pl[me], th = thinking(v), first = nextUp(v).map(id => adds(v, me, id)), deck = th.deckOf(less(th.ids, nextUp(v))), can = pd.opts.map(o => o.id);
    const shiner = pd.opts.find(o => o.u && o.id2 === 'shiner'); if (shiner && !first.length) return shiner.id;
    const stop = th.stay(th.m), bottom = E.faceUp(v, me, 'bottom-deal') && pl.known.bottomId ? adds(v, me, pl.known.bottomId) : null;
    let best = { id: 'pass', w: stop }; const offer = (id, w) => { if (w > best.w + 1e-9) best = { id, w }; };
    if (can.includes('hit')) { offer('hit', Math.max(th.hit(th.m, deck, th.trick, first), bottom ? th.free(plus(th.m, bottom), deck, th.trick, first, 5, 0, 'b') : 0)); }
    if (can.includes('double')) {          // two hits whatever the first brings, then 1 Load for somebody else
      const one = (m, f, then) => (f ? then(plus(m, f)) : deck.reduce((sum, o) => sum + then(plus(m, o)), 0) / Math.max(1, deck.length)), bust = m => (th.trick ? th.stay(m) : th.at(BUST));
      offer('double', one(th.m, first[0], a => (a ? one(a, first[1], b => (b ? th.free(b, deck, th.trick) + A.loadWorth : bust(a))) : bust(th.m))));
    }
    for (const o of pd.opts) if (o.u && o.id.startsWith('use')) { const p = plan(v, o.id2, o.u, th, first), saving = ['palm', 'bribe'].includes(o.id2) ? 2 : 1; if (p.w > best.w + A.useFor * saving) best = { id: o.id, w: p.w }; }
    return best.id;
  }
  function hardAnswer(v, pd) {
    const me = v.me, ids = pd.opts.map(o => o.id), is = name => (pd.prompt || '').startsWith(name), show = (pd.showIds || []).map(id => adds(v, me, id)), src = pd.srcId, first = nextUp(v).map(id => adds(v, me, id));
    if (pd.kind === 'turn') return hardTurn(v, pd);
    const th = thinking(v), m = th.m, free = (x, f, deck, key) => th.free(x, deck || th.deck, th.trick, f || [], 6, 0, key || '');
    if (pd.kind === 'window') return most(ids, id => {
      const own = (pd.opts.find(o => o.id === id) || {}).u; if (id === 'decline') return th.at(BUST); if (id === 'getaway-car') return th.at(17) - A.getawayCost;
      if (id !== 'fall-guy') return plan(v, id, own, th, first).w;
      const c = v.cause[me].u, e = v.pl[me].line.find(x => x.c.u === c), to = most(E.others(v, me), j => th.free(totals(v, me, { without: [c] }), th.deck, 0, [], 6, 0, 'f') + (E.minTotal(v, j) + low(e.c.id) > T ? .02 : 0)); return to.w;
    }).it;
    if (pd.kind === 'target') {
      const load = is('Squeeze') || is('Long Shot') ? 2 : 1, card = is('Fall Guy') ? v.pl[me].line.find(x => x.c.u === v.cause[me].u) : null, own = v.pl[me].line.find(e => e.c.u === pd.src);
      const mine = card ? totals(v, me, { without: [card.c.u] }) : is('Bribe') ? totals(v, me, { load: -1 }) : is('Plant') ? totals(v, me, { without: [own.c.u] }) : m;
      return most(pd.opts, o => { if (E.hasMuscle(v, o.p) && !card && !is('Plant') && !is('Cooler')) return thinking(v).free(mine, th.deck, th.trick, first); return thinking(v, is('Cooler') ? { to: o.p, force: true } : { to: o.p, load: card ? low(card.c.id) : load }).free(mine, th.deck, th.trick, first); }).it.id;
    }
    if (pd.kind === 'card') { const p = plan(v, src, pd.src, th, first).it; return p ? 'c' + (p.u || p.c.u) : ids[0]; }
    if (pd.alibi) { const hurt = pd.fx === 'force' ? null : totals(v, me, { load: 1 }), allow = pd.fx === 'force' ? th.hit(m, th.deck, th.trick, first) : th.free(hurt, th.deck, th.trick, first, 6, 0, 'a'); return free(m, first) > allow + A.useFor * 2 ? 'cancel' : 'allow'; }
    if (is('Second Deal')) return free(plus(m, show[0])) >= th.hit(m, th.deck, th.trick) ? 'keep' : 'use';
    if (is('Shiner')) return free(m, show) >= free(m, [], th.deckOf(less(th.ids, pd.showIds)), 's') ? 'keep' : 'bottom';
    if (is('Nerve')) return free(plus(m, show[0])) > free(m, [], th.deckOf(less(th.ids, pd.showIds)), 'n') ? 'draw' : 'bottom';
    if (is('Bottom Deal')) return free(plus(m, show[0])) > (first.length ? free(plus(m, first[0]), first.slice(1)) : th.hit(m, th.deckOf(less(th.ids, pd.showIds)), th.trick, [], 6, 0, 'd')) ? 'bottom' : 'top';
    if (is('Marked Card') && show.length === 2) return free(m, show) >= free(m, [show[1], show[0]]) ? 'a' : 'b';
    if (is('Cold Deck') || is('Card Counter')) return most(pd.opts, o => free(m, [adds(v, me, o.id2)])).it.id;
    if (is('Fixer')) { const u = pd.show[0]; return most([1, -1], d => changed(v, u, 'fd', d, () => free(totals(v, me), first, null, 'x'))).it > 0 ? 'up' : 'down'; }
    if (is('Sleight')) { const u = pd.moving, L = v.pl[me].line, e = L.find(x => x.c.u === u); return 'i' + (e ? most(L.map((_, k) => k), k => { const line = L.filter(x => x !== e); line.splice(k, 0, e); return free(totals(v, me, { line }), first, null, 'z'); }).it : 0); }
    return ids[0];
  }

  function answer(s, who) {
    const v = E.viewFor(s, who, true), pd = v.pending; if (!pd) return null;
    if (level(v, who) === 'master' && !['ack', 'results', 'pick'].includes(pd.kind)) return hardAnswer(v, pd);
    if (pd.prompt && pd.prompt.startsWith('Fixer') && pd.opts.some(o => o.id === 'up')) return fixerDir(v, pd);
    return choose(v, pd);
  }
  return { answer };
})();
