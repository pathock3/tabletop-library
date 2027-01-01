/* Pokémon Roll!: the computer players. It started as the original game's script and is this game's own file now, so change it here. */
/* Pokémon Roll! computer players: they see only the public view (the other side's dice and plans are hidden). The three levels are levers in GAME_DATA.ai: Easy is pure chance (also in how it uses its cards' abilities), Normal is Master without the reroll, Master searches everything and rerolls by expected value. */
const Bots = (() => {
  'use strict';
  const E = Engine, C = E.CARDS;
  const other = x => 1 - x;
  const pick = (s, a) => a[E.ri(s, a.length)];
  // the library's three levels (engine/modules/rivals.js). Saved games and records keep the names they always had: KEY says which is which
  const KEY = { casual: 'easy', skilled: 'normal', master: 'master' };
  const Rivals = TL.rivals.make({ levels: 3, dials: { casual: E.D.ai.easy, skilled: E.D.ai.normal, master: E.D.ai.master } });
  const key3 = level => KEY[Rivals.level(level)], lv = level => E.D.ai[key3(level)];
  const chance = (s, p) => p >= 1 || (p > 0 && E.ri(s, 1000) < p * 1000);

  // how well card `a` fares against card `t` before a die is even thrown
  const matchScore = (a, t) => {
    const A = C[a.id], T = C[t.id];
    return (T.weak.toLowerCase() === A.type.toLowerCase() ? 3 : 0) - (A.weak.toLowerCase() === T.type.toLowerCase() ? 3 : 0) + (a.hp - t.hp) * 0.4 + (A.level - T.level) * 0.3;
  };
  // what a card could do from a column: the damage it can reach (every attack move, by how many enemy cards are in range) and what the cards facing it and its neighbours could do back
  const offsOf = sp => (sp.all ? [sp.opts.flat()] : sp.opts).map(o => o.slice());
  function reach(b, u, col, side) {
    let tot = 0;
    C[u.id].moves.forEach(m => { const mv = m && E.parseMove(m); if (!mv) return; mv.clauses.forEach(cl => cl.forEach(f => { if (f.k !== 'a') return; let best = 0; offsOf(f.spec).forEach(o => { let n = 0; o.forEach(off => { const c = b.cols[col + off]; if (c && c[other(side)] != null && !E.U(b, c[other(side)]).ko) n++; }); best = Math.max(best, n); }); tot += best * f.n * 0.35; })); });
    return tot / 6 * 3;
  }
  // ---- how a trainer sends out their team (Patrick, December 31, 2026). The signature always waits until it is the only one left.
  // Easy: the weakest first, anywhere. Hard: whichever card in whichever spot looks best. Normal: Hard's choice of a card against one of yours that stands alone; otherwise the weakest, anywhere.
  // (Bill and the Dojo have their own order: only the spot is chosen.)
  function sendOut(s, level) {
    const b = s.battle, L = lv(level), hand = E.handOf(b, 1), slots = E.slotsFor(b, 1); if (!hand.length || !slots.length) return null;
    const next = hand[0], wait = b.isBill || !b.rsv ? [] : b.rsv[1], put = (c, sl) => ({ t: 'place', side: 1, uid: next.hid != null ? next.hid : next.uid, ...(c.from != null ? { from: c.from } : {}), ...sl });
    const alone = slots.filter(sl => sl.join != null && b.cols[sl.join][0] != null), spots = L.sends === 'best' ? slots : L.sends === 'answer' ? alone : [];
    if (!spots.length) return put(next, slots[E.ri({ rng: s.rng + b.units.length * 977 }, slots.length)]);          // (anywhere, on luck of its own: the game's own would stop Undo)
    const all = b.isBill ? [next] : [next].concat(wait.length ? hand.slice(1).map(c => ({ hid: c.hid, id: c.id, sh: c.sh })) : hand.slice(1, -1), wait.slice(0, -1).map((c, from) => ({ id: c.id, sh: c.sh, from }))), seen = new Set(), tries = [];
    for (const c of all) for (const sl of spots) { const k = [c.id, c.sh, sl.join, sl.at].join(); if (seen.has(k)) continue; seen.add(k); const a = put(c, sl); if (c.from == null && c.hid != null) a.uid = c.hid; else if (c.from == null && c.uid != null) a.uid = c.uid; tries.push({ a, v: glance(b, c, sl) }); }
    if (tries.length < 2) return tries[0].a;
    const luck = { rng: s.rng + b.units.length * 977 }, even = v => Math.round(v * 1e6) / 1e6; for (let i = tries.length - 1; i > 0; i--) { const j = E.ri(luck, i + 1); [tries[i], tries[j]] = [tries[j], tries[i]]; } tries.forEach(t => { t.v = even(t.v); });          // (of spots that are worth the same, any: in order, it was always the left one. Patrick, January 1, 2027)
    // the most promising ones are played out in its head: a round or two with what lies on the table, a few times over, the same luck for each
    const best = tries.sort((p, q) => q.v - p.v).slice(0, 6); for (const t of best) t.v = even(t.v * .15 + foresee(s, t.a)); return best.sort((p, q) => q.v - p.v)[0].a;
  }
  // a first look at a card in a spot: against the card across from it, its level, its reach
  function glance(b, c, sl0) {
    const u = { id: c.id, hp: C[c.id].hp + (c.sh ? 1 : 0) }, at = sl0.at, sl = at != null ? at : sl0.join; if (at != null) b.cols.splice(at, 0, [null, null]);
    const foe = b.cols[sl][0], v = C[u.id].level * .5 + (foe != null ? matchScore(u, E.U(b, foe)) + 2 : 0) + reach(b, u, sl, 1); if (at != null) b.cols.splice(at, 1); return v;
  }
  const NIGHTS = b => (b.units.length > 5 ? 3 : 5);          // (how often each is played out)
  function foresee(s, a) {
    let sum = 0; const plain = JSON.stringify(Object.assign({}, s, { decks: s.decks, log: undefined }));
    const times = NIGHTS(s.battle); for (let n = 0; n < times; n++) {
      const c = JSON.parse(plain); if (!E.apply(c, a).ok) return -99; const b = c.battle; c.rng = (n + 1) * 7919 + s.turn * 31 + b.round; if (b.stage === 'place') { b.hand = [[], []]; if (b.rsv) b.rsv = [[], []]; b.pl = null; b.refill = false; E._t.startRound(c); }
      const was = new Map(b.units.map(u => [u.uid, Math.max(0, u.hp)])), upTo = b.round + 2; let k = 0;
      while (c.battle === b && c.phase === 'battle' && b.round < upTo && b.stage !== 'place' && k++ < 80) { const m = !b.gmReady && step(c, 'normal'), r = m ? E.apply(c, m) : null; if (r && r.ok) continue; const h = heroStep(c, 'normal'); if (!h || !applyHero(c, h).ok) break; }
      for (const u of b.units) if (was.has(u.uid)) { const lost = Math.max(-3, was.get(u.uid) - Math.max(0, u.hp)); sum += (u.side === 0 ? 1 : -1) * (lost + (u.ko && was.get(u.uid) > 0 ? 1 + C[u.id].level * .5 : 0)); }
    }
    return sum / times;
  }
  function placement(s, side, level) {
    const b = s.battle; let units = E.handOf(b, side); if (!units.length) return null;
    if (side === 1 && (b.kind === 'boss' || b.isBill)) return sendOut(s, level);
    const key = u => u.hid != null ? u.hid : u.uid;
    let slots = E.slotsFor(b, side);
    if (b.mode === 'wild' && side === 1) { const f = slots.filter(sl => sl.join != null && b.cols[sl.join][0] != null); if (f.length) slots = f; }          // the place answers your card across from it
    if (!slots.length) return null; if (slots.length > 1 && chance(s, .5)) slots = slots.slice().reverse();          // of two spots that are worth the same, now one and now the other: they do not always build to the same side
    const L = lv(level);
    if (side === 0 && b.cap0 != null && units.length > b.cap0) units = units.slice().sort((x, y) => C[y.id].level - C[x.id].level).slice(0, b.cap0);          // the test player, with everyone you caught to pick from, chooses among the strongest
    if (chance(s, L.placeRandom)) return { t: 'place', side, uid: key(pick(s, units)), ...pick(s, slots) };          // Easy always, Normal now and then: any card into any open column
    const smart = L.placeSmart || 1; let best = null, bv = -1e9;
    units.forEach(u => slots.forEach(sl0 => {
      let v = (C[u.id].level * 0.5 + u.hp * 0.1); const sl = sl0.at != null ? { join: sl0.at } : sl0; if (sl0.at != null) b.cols.splice(sl0.at, 0, [null, null]);          // (a new column is judged as if it stood there)
      {
        const foe = b.cols[sl.join][other(side)]; v += foe != null ? matchScore(u, E.U(b, foe)) + 2 : 1;
        if (smart >= 2) {          // Hard: the range of its own moves from there, and of theirs against its neighbours and itself
          v += reach(b, u, sl.join, side);
          [-1, 0, 1].forEach(o => { const c = b.cols[sl.join + o]; const ally = c && c[side] != null ? E.U(b, c[side]) : null; if (!ally) return; });
          b.cols.forEach((c, ci) => { if (c[other(side)] == null) return; const f = E.U(b, c[other(side)]); if (f.ko) return; v -= Math.max(0, reach(b, f, ci, other(side)) * (Math.abs(ci - sl.join) <= 1 ? 0.5 : 0)) * 0.3 + (Math.abs(ci - sl.join) <= 1 && C[u.id].weak.toLowerCase() === C[f.id].type.toLowerCase() ? 0.8 : 0); });
          if (foe == null) v -= 1.2;          // a card with nobody across from it is wasted for now
        }
      }
      if (sl0.at != null) b.cols.splice(sl0.at, 1);
      if (v > bv) { bv = v; best = { t: 'place', side, uid: key(u), ...sl0 }; }
    }));
    return best;
  }

  // ---- abilities that change a side's own dice, used by every level (Patrick, December 29, 2026): Normal and Hard where they help most, Easy by chance (`whim`)
  // Golduck, Exeggcute and Exeggutor add 1 to the die they were given, so that is part of giving the dice out (`assignment`)
  const incOf = (b, u) => { const t = E.tags(u).find(g => g.t === 'incDie'); return t && b.round - u.lastTweak >= t.every ? t : null; };
  // the others: every change of one die that is allowed now, and what it would then show. cost: what it must bring, so that a power that has to rest, or works once a battle, is not spent on next to nothing
  function dieChanges(b, side) {
    const out = [], fx = (b.fixed && b.fixed[side]) || {};
    E.living(b, side).forEach(u => E.tags(u).forEach(g => {
      if (g.t === 'turnDie' ? g.once && u.onceTurn : !(g.t === 'addDie' || g.t === 'setDie') || b.round - u.lastTweak < g.every) return;
      const seen = new Set(); b.dice[side].forEach((v, i) => { if (fx[i] || seen.has(v)) return; const to = g.t === 'turnDie' ? (v === +g.from ? +g.to : v) : g.t === 'addDie' ? Math.min(6, v + +g.n) : +g.v; if (to === v) return; seen.add(v); out.push({ a: { t: 'tweak', side, uid: u.uid, die: i }, die: i, to, cost: g.t === 'turnDie' ? (g.once ? 1 : 0.01) : 0.3 }); });
    }));
    return out;
  }
  // the change that makes its dice worth the most, or null; score: what they are worth then
  function bestChange(s, side, level, base) {
    const b = s.battle, d = b.dice[side]; let best = null;
    dieChanges(b, side).forEach(c => { const was = d[c.die]; d[c.die] = c.to; const v = assignment(s, side, level).score || 0; d[c.die] = was; if (v > base + c.cost && (!best || v - c.cost > best.score - best.cost)) best = { a: c.a, score: v, cost: c.cost }; });
    return best;
  }
  // Easy: each ability that asks for a choice is used every other time or so, on anything it may be used on
  function whim(s, side) {
    const b = s.battle, all = b.whim = b.whim && b.whim.r === b.round ? b.whim : { r: b.round, did: {} };
    const once = k => { k = side + ':' + k; if (all.did[k]) return false; all.did[k] = 1; return E.ri(s, 2) === 0; }, us = E.living(b, side), foes = E.living(b, other(side));
    if (!E.blocksMove(b, side)) for (const u of us) {
      const tg = E.tags(u), z = us.filter(x => x !== u);
      if (!u.skip && z.length && !Object.keys(b.asg[side]).length && (tg.some(g => g.t === 'swapOnce') ? !u.onceUsed : tg.some(g => g.t === 'swapSelf' || g.t === 'mover') && u.swapR !== b.round) && once('move' + u.uid)) return { t: 'gswap', uid: u.uid, with: pick(s, z).uid };
      if (!u.skip && foes.length > 1 && tg.some(g => g.t === 'swapper') && u.swapR !== b.round && once('swap' + u.uid)) { const p = pick(s, foes); return { t: 'swap', side, uid: u.uid, a: p.uid, b: pick(s, foes.filter(x => x !== p)).uid }; }
    }
    const lk = (b.locked && b.locked[side]) || {}, fx = (b.fixed && b.fixed[side]) || {}, free = b.dice[side].map((v, i) => i).filter(i => !lk[i] && !fx[i]);
    if (side === 1 && b.rr[1] > 0 && free.length && once('rr' + b.rr[1])) { const some = free.filter(() => E.ri(s, 2)); return { t: 'reroll', side, dice: some.length ? some : [pick(s, free)] }; }          // (only what its cards give it: Easy has no reroll of its own)
    const fr = freeReroll(s, side); if (fr) return fr;
    for (const u of us) { const l = dieChanges(b, side).filter(c => c.a.uid === u.uid); if (l.length && once('die' + u.uid)) return pick(s, l).a; }
    return null;
  }

  // dice -> cards. `side` is whose dice; the view hides the other side's dice, which is all this needs.
  function assignment(s, side, level) {
    const b = s.battle, fx = (b.fixed && b.fixed[side]) || {}, held = new Set(Object.keys(b.asg[side]).filter(k => b.asg[side][k].dice.some(i => fx[i])).map(Number));       // a frozen die stays where it is
    const units = E.living(b, side).filter(u => !u.skip && !held.has(u.uid)), n = b.dice[side].length;
    if (!units.length || !n) return [];
    const plus = (u, di) => { const t = lv(level).random < 1 && incOf(b, u); return t ? E.preview(b, u, b.dice[side][di] % 6 + 1, undefined, di).value - (t.every > 1 ? 0.3 : 0.01) : -1e9; };          // the same die with its own 1 added
    const memo = new Map(), vals = (u, di) => { const key = u.uid * 64 + di; let v = memo.get(key); if (v === undefined) { v = E.preview(b, u, b.dice[side][di], undefined, di).value; const up = plus(u, di); if (up > v) v = up; memo.set(key, v); } return v; };
    const dieIdx = Array.from({ length: n }, (_, i) => i).filter(i => !fx[i]);
    let perm = dieIdx.slice(); if (lv(level).random >= 1) for (let i = perm.length - 1; i > 0; i--) { const j = E.ri(s, i + 1); [perm[i], perm[j]] = [perm[j], perm[i]]; }   // perm[k] = the die that card k gets
    const total = p => units.reduce((t, u, k) => t + (p[k] != null ? vals(u, p[k]) : 0), 0);
    const L = lv(level);
    if (L.random < 1) {
      // start greedy: biggest gain first, then swap pairs until nothing improves
      const free = new Set(dieIdx), p = [];
      units.map((u, k) => ({ u, k })).forEach(() => {});
      const bestOf = units.map(u => Math.max(...dieIdx.map(d => vals(u, d)))), order = units.map((u, k) => k).sort((x, y) => bestOf[y] - bestOf[x]);
      order.forEach(k => { let bd = -1, bv = -1e9; if (chance(s, L.random)) { bd = pick(s, Array.from(free)); } else free.forEach(d => { const v = vals(units[k], d); if (v > bv) { bv = v; bd = d; } }); if (bd >= 0) { p[k] = bd; free.delete(bd); } });
      perm = p;
      if (L.search) {
        let improved = true, guard = 0;
        while (improved && guard++ < 6) {
          improved = false;
          for (let i = 0; i < units.length; i++) for (let j = i + 1; j < units.length; j++) {
            if (perm[i] == null || perm[j] == null) continue;
            const now = vals(units[i], perm[i]) + vals(units[j], perm[j]), sw = vals(units[i], perm[j]) + vals(units[j], perm[i]);
            if (sw > now + 1e-9) { [perm[i], perm[j]] = [perm[j], perm[i]]; improved = true; }
          }
        }
      }
    }
    let out = units.map((u, k) => perm[k] != null ? { uid: u.uid, dice: [perm[k]] } : null).filter(Boolean);
    let score = total(perm);
    if (L.specials) {                      // a special move can beat two or three ordinary ones
      units.forEach((u, k) => {
        const sp = E.parseSpecial(C[u.id].special); if (!sp) return;
        const ds = dieIdx.filter(d => b.dice[side][d] === sp.face); if (ds.length < sp.count) return;
        const use = ds.slice(0, sp.count), val = E.preview(b, u, sp.face, use.map(d => b.dice[side][d])).value;
        const rest = units.filter(x => x !== u), freeD = dieIdx.filter(d => use.indexOf(d) < 0);
        const q = []; const fr = new Set(freeD);
        rest.forEach(x => { let bd = -1, bv = -1e9; fr.forEach(d => { const v = vals(x, d); if (v > bv) { bv = v; bd = d; } }); if (bd >= 0) { q.push({ uid: x.uid, dice: [bd] }); fr.delete(bd); } });
        const alt = val + q.reduce((t, a) => t + vals(E.U(b, a.uid), a.dice[0]), 0);
        if (alt > score + 0.5) { score = alt; out = [{ uid: u.uid, dice: use }].concat(q); }
      });
    }
    out.forEach(x => { const u = E.U(b, x.uid); if (x.dice.length === 1 && incOf(b, u) && (lv(level).random >= 1 ? E.ri(s, 2) === 0 : plus(u, x.dice[0]) > E.preview(b, u, b.dice[side][x.dice[0]], undefined, x.dice[0]).value)) x.inc = true; });          // inc: it adds 1 to its die
    out.score = score;
    return out;
  }
  // which dice to throw again, all together and once: Master tries throwing away its weakest 1..n dice and compares the average plan with the one it has;
  // Normal and Easy never reroll. (A small fixed random stream is used so thinking about it never disturbs the game's own dice.)
  // a card that says "you may always reroll 1s": any such die is thrown again for free, every time it comes up (every level)
  function freeReroll(s, side) {
    const b = s.battle; if (!b.rrFace[side].length) return null;          // a card that gives a free reroll is always used: every level throws its 1s again
    const used = E.assignedDice(b, side), i = b.dice[side].findIndex((v, k) => b.rrFace[side].indexOf(v) >= 0 && !used.has(k));
    return i >= 0 ? { t: 'reroll', side, die: i } : null;
  }
  function rerollPlan(s, side, level) {
    const b = s.battle, L = lv(level); if (L.rerolls === 'never' || b.rr[side] <= 0) return null;
    const dice = b.dice[side], units = E.living(b, side).filter(u => !u.skip); if (!dice.length || !units.length) return null;
    const change = dieChanges(b, side).length > 0, outlook = () => { const v = assignment(s, side, level).score || 0, c = change ? bestChange(s, side, level, v) : null; return c ? c.score : v; };          // (what an ability could still make of them counts)
    const cur = assignment(s, side, level), base = change ? outlook() : cur.score || 0, worth = new Array(dice.length).fill(0);
    cur.forEach(x => x.dice.forEach(d => { worth[d] += E.preview(b, E.U(b, x.uid), dice[d], x.dice.map(i => dice[i]), x.dice.length === 1 ? d : undefined).value / x.dice.length; }));
    const lk = (b.locked && b.locked[side]) || {}, order = dice.map((_, i) => i).filter(i => !lk[i]).sort((p, q) => worth[p] - worth[q]); if (!order.length) return null;
    let seed = (b.round * 7919 + side * 104729 + dice.reduce((t, v) => t * 7 + v, 3)) >>> 0; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    let best = null, bestGain = L.rerollMargin;
    for (let k = 1; k <= Math.min(order.length, 4); k++) {
      const R = order.slice(0, k), keep = R.map(i => dice[i]); let sum = 0; const N = 10;
      for (let t = 0; t < N; t++) { R.forEach(i => { dice[i] = 1 + Math.floor(rnd() * 6); }); sum += outlook(); }
      R.forEach((i, j) => { dice[i] = keep[j]; });
      const gain = sum / N - base; if (gain > bestGain) { bestGain = gain; best = R.slice().sort((p, q) => p - q); }
    }
    return best ? { t: 'reroll', side, dice: best } : null;
  }
  // cards that can change columns: try each way and keep the one that makes the dice worth the most
  function movements(s, side, level) {
    const b = s.battle, L = lv(level); if (!L.lookahead || E.blocksMove(b, side)) return null;
    const score = () => assignment(s, side, level).score || 0, base = score(); let best = null, bv = base + 0.4;
    const snap = () => JSON.stringify(b.cols), put = j => { b.cols = JSON.parse(j); };
    const orig = snap();
    E.living(b, side).forEach(u => {
      const tg = E.tags(u), can = (tg.some(g => g.t === 'swapOnce') && !u.onceUsed) || (tg.some(g => g.t === 'swapSelf' || g.t === 'mover') && u.swapR !== b.round);          // Gyarados once, Kadabra and Celebi each round: swap with an ally between rounds
      if (can && !u.skip && !Object.keys(b.asg[side]).length) E.living(b, side).forEach(z => {
        if (z === u) return; const ci = E.colIdx(b, u.uid), cj = E.colIdx(b, z.uid); b.cols[ci][side] = z.uid; b.cols[cj][side] = u.uid;
        const v = score(); put(orig); if (v > bv) { bv = v; best = { t: 'gswap', uid: u.uid, with: z.uid }; }
      });
      if (E.tags(u).some(g => g.t === 'swapper') && u.swapR !== b.round && !u.skip) {
        const foes = E.living(b, other(side));
        for (let i = 0; i < foes.length; i++) for (let j = i + 1; j < foes.length; j++) {
          const ci = E.colIdx(b, foes[i].uid), cj = E.colIdx(b, foes[j].uid), sd = other(side);
          b.cols[ci][sd] = foes[j].uid; b.cols[cj][sd] = foes[i].uid; const v = score(); put(orig);
          if (v > bv) { bv = v; best = { t: 'swap', side, uid: u.uid, a: foes[i].uid, b: foes[j].uid }; }
        }
      }
    });
    put(orig); return best;
  }
  // one die for one card: Master throws it again when the face it shows is worth less than an average face would be (Normal and Easy never reroll)
  function colReroll(s, side, level) {
    const b = s.battle, L = lv(level); if (L.rerolls === 'never' || !b.rolled || !b.dice[side].length) return null;
    if (b.frozenNow && b.frozenNow[side]) return null;                       // a frozen die stays as it is
    const v = b.dice[side][0], free = b.rrFace[side].indexOf(v) >= 0 && !b.rrUsed[side][0];
    if (!free && b.rr[side] <= 0 && b.bonus[side] <= 0) return null;
    const uid = b.cols[b.cur][side]; if (uid == null) return null; const u = E.U(b, uid);
    const val = f => E.preview(b, u, f, [f]).value, cur = val(v); let avg = 0; for (let f = 1; f <= 6; f++) avg += val(f) / 6;
    return cur < avg - 0.01 ? { t: 'reroll', side } : null;
  }
  // the next thing the computer's side does, or null if it is the player's move
  // the matchup phase: slide a matchless card next to a foe it fares well against (Easy: any slide; Hard may stay put rather than take a bad matchup)
  function matching(s, side, level) {
    const b = s.battle, mv = E.matchMoves(b, side); if (!mv.length) return { t: 'matchpass', side };
    const lv = (E.D.ai || {})[level] || {}, sc = m => matchScore(E.U(b, m.uid), E.U(b, b.cols[m.to][other(side)]));
    if (lv.placeRandom >= 1) return Object.assign({ t: 'matchslide', side }, pick(s, mv));
    const best = mv.slice().sort((a, c) => sc(c) - sc(a))[0];
    if (lv.placeSmart >= 2 && sc(best) < -3) return { t: 'matchpass', side };
    return Object.assign({ t: 'matchslide', side }, best);
  }
  // everything its cards let it do before it gives its dice out, one at a time: places, rerolls, then its dice
  function powers(s, side, level) {
    if (lv(level).random >= 1) return whim(s, side);
    const p = movements(s, side, level) || freeReroll(s, side) || rerollPlan(s, side, level); if (p) return p;
    const c = dieChanges(s.battle, side).length ? bestChange(s, side, level, assignment(s, side, level).score || 0) : null; return c && c.a;
  }
  function step(s, level) {
    const b = s.battle; if (!b) return null; level = level || s.ai || 'normal';
    if (b.copyAsk && b.copyAsk.length) return null;          // wait for your Ditto to choose
    if (b.stage === 'place' && b.pl && b.pl.side === 1) return placement(s, 1, level);
    if (b.stage === 'match' && b.mt && b.mt.side === 1) return matching(s, 1, level);
    if (b.colMode && b.stage === 'assign') {
      if (!b.rolled) { const m = b.round === 1 || !Object.keys(b.acted).length ? movements(s, 1, level) : null; return m || null; }      // its dice wait for your roll
      if (!b.gmReady) { const rr = colReroll(s, 1, level); if (rr && (b.gmRe = (b.gmRe || 0) + 1) <= 3) return rr; b.gmRe = 0; return { t: 'gm', asg: [] }; }
      return null;
    }
    if (b.stage === 'assign' && !b.gmReady) {
      const p = powers(s, 1, level); if (p) return p;
      return { t: 'gm', asg: assignment(s, 1, level) };
    }
    return null;
  }

  // ---- the player's side, for the tests and the "play it for me" runs: the same thinking, from the hero's seat
  const bestRoll = (b, ids) => ids.map(id => E.U(b, id)).sort((p, q) => E.preview(b, q, q.lastDie, [q.lastDie]).value - E.preview(b, p, p.lastDie, [p.lastDie]).value)[0].uid;
  // what the player may still switch on once the dice are out: Victreebel's +3, Porygon's element (the one the enemy across is weak to)
  function unused(b) {
    const mv = u => { const a = b.asg[0][u.uid], m = a && E.chosenMove(b, u, a.dice.map(i => b.dice[0][i])); return !!m && !m.sp && !!m.mv && m.mv.clauses.some(c => c.some(e => e.k === 'a')); }, us = E.living(b, 0).filter(u => !u.skip);
    for (const u of us) {
      if (E.tags(u).some(t => t.t === 'onceA') && !E.onceOn(b, u) && !u.onceUsed && mv(u)) return { t: 'once', uid: u.uid };
      if (!E.canRetype(b, u) || (u.retype && u.retype.r === b.round)) continue;
      for (const z of us) { const c = b.cols[E.colIdx(b, z.uid)], w = z !== u && mv(z) && c[1] != null ? C[E.U(b, c[1]).id].weak : ''; if (w && Object.keys(E.D.elements).some(k => k.toLowerCase() === w.toLowerCase())) return { t: 'retype', uid: u.uid, tgt: z.uid, el: w.toLowerCase() }; }
    }
    return null;
  }
  function heroStep(s, level) {
    level = level || 'master';
    const b = s.battle;
    if (b && b.stage === 'match' && b.mt && b.mt.side === 0) return matching(s, 0, level);
    if (b && b.copyAsk && b.copyAsk.length) { const u = E.U(b, b.copyAsk[0]), t = E.dittoPick(b, u); if (t) return { t: 'copy', uid: u.uid, tgt: t.uid }; }          // Ditto: copy the strongest card in play
    if (b && b.stage === 'resolved' && b.fzAsk && b.fzAsk.length) { const u = E.U(b, b.fzAsk[0]); return { t: 'freeze', uid: u.uid, keep: E.fzKeep(b, u, level) }; }          // freeze: lock a poor roll, let a good one go
    if (s.phase === 'map') {
      const open = E.D.nodes.filter(n => E.unlocked(s, n) && !(n.kind === 'boss' && s.done[n.id]));
      const ready = open.filter(n => n.kind === 'boss' && s.coll.length >= E.gmCount(s, n, 0));
      if (ready.length && s.turn % 3 !== 2) return { t: 'go', node: ready[0].id };
      const locs = open.filter(n => n.kind === 'loc' && E.deckSize(s, n.loc) > 0);
      if (!locs.length) return { t: 'go', node: (ready[0] || open[0]).id };
      const nd = locs[E.ri(s, locs.length)];
      return { t: 'go', node: nd.id };
    }
    if (s.phase === 'result') {
      if (s.res && s.res.evolve) return { t: 'evolve', yes: true };
      if (s.res && s.res.pick) { let bi = 0; s.res.pick.forEach((i, k) => { if (C[i.id].level * 2 + C[i.id].hp > C[s.res.pick[bi].id].level * 2 + C[s.res.pick[bi].id].hp) bi = k; }); return { t: 'take', i: bi }; }
      return { t: 'done' };
    }
    if (s.phase === 'won') return { t: 'done' };
    if (!b) return null;
    if (b.stage === 'place') {
      if (b.pl.side === 0) { if (b.pl.optional && b.pl.confirm && b.mode !== 'wild') return { t: 'ready' }; if (b.mode === 'wild' && b.pl.optional) { if (!E.canExpand(s)) return { t: 'ready' }; return b.pl.canDraw ? { t: 'drawwild' } : placement(s, 0, level); } return placement(s, 0, level); }
      return null;
    }
    if (b.colMode && b.stage === 'assign') {
      if (!b.rolled) { if (!b.hero && !Object.keys(b.acted).length) { const m = movements(s, 0, level); if (m) return m; } return { t: 'roll' }; }
      const rr = colReroll(s, 0, level); if (rr && (b.heroRe = (b.heroRe || 0) + 1) <= 3) return rr; b.heroRe = 0;
      return b.gmReady ? { t: 'go2' } : null;
    }
    if (b.stage === 'assign') {
      if (!b.hero) { const p = Object.keys(b.asg[0]).length && E.readyToGo(b, 0) ? null : powers(s, 0, level); if (p) return p; }
      const need = !E.readyToGo(b, 0) || (Object.keys(b.asg[0]).length === 0 && b.dice[0].length > 0);
      if (need) {
        const list = assignment(s, 0, level);
        return { t: '_heroAssign', list };
      }
      return unused(b) || { t: 'go2' };
    }
    if (b.stage === 'resolving') return b.ask ? (b.ask.kind === 'yn' ? { t: 'decide', yes: true } : b.ask.kind === 'may' && E.autoChoice(b) == null ? { t: 'decide', yes: false } : b.ask.kind === 'alloc' ? { t: 'alloc', auto: true } : (() => { const ch = E.autoChoice(b); return Array.isArray(ch) ? { t: 'choose', tgts: ch } : { t: 'choose', tgt: ch }; })()) : null;
    if (b.stage === 'resolved') { const k = E.hauntAsk(b); const ice = E.iceAsk(b); return k ? { t: 'haunt', uid: k.opts[0] } : ice ? { t: 'ice', uid: bestRoll(b, ice.opts) } : { t: 'next' }; }
    return null;
  }
  // apply a bot-decided action to the state (a convenience for tests and the player's "auto" button)
  function applyHero(s, a) {
    if (a.t === '_heroAssign') {
      let r = { ok: true }; const b = s.battle, fx = (b.fixed && b.fixed[0]) || {}, held = new Set(Object.keys(b.asg[0]).filter(k => b.asg[0][k].dice.some(i => fx[i])).map(Number));      // a frozen die stays on its card
      Object.keys(b.asg[0]).forEach(k => { if (!held.has(+k)) E.apply(s, { t: 'unassign', side: 0, uid: +k }); });
      a.list.forEach(x => { if (held.has(x.uid)) return; x.dice.forEach(d => { if (fx[d]) return; r = E.apply(s, { t: 'assign', side: 0, uid: x.uid, die: d }); }); if (x.inc && r.ok) E.apply(s, { t: 'tweak', side: 0, uid: x.uid }); }); return r; }
    return E.apply(s, a);
  }
  return { Rivals, key: key3, step, heroStep, applyHero, assignment, placement, matchScore };
})();

