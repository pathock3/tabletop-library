/* Torn Treasure: the computer players. It started as the original game's script and is this game's own file now, so change it here. */
/* =====================================================================
   BOTS — a configurable opponent, from "plays at random" up to the perfect player.

   What a bot may know: the public view of the game (Engine.publicView), the public events (every flip, every match,
   every set popped) and its OWN peeks.  Never a hidden fossil value.

   Every skill is scored 0 (none) to 10 (perfect); the perfect bot scores 10 on all of them (see GAME_DATA.ai.skills):
     memory         every fact it learns fades — each turn that passes, the chance it still recalls a fact exactly is its retention
                    (a skill of 10 never forgets). Acting on a fact, it gets the spot right with probability retention^age, otherwise
                    it taps a nearby or random other spot
     selfAwareness  how well it knows its own memory is fading (low = overconfident: it goes for matches it cannot reliably make)
     valueSense     understands that high sets are worth more than low ones (0 = every set looks the same)
     leadSense      plays for the win (protect a lead / chase a deficit) rather than for raw points
     endSense       knows how close the game is to ending (when to bank); a very low score banks by rule of thumb instead
     setsSense      keeps track of which sets are still on the board
     gemSense       understands that going for the third gem gives two gems' positions away (low = it always goes for the third)
   ===================================================================== */
const Bots = (() => {
  const AI = () => GAME_DATA.ai;

  // ---------- small math ----------
  const erf = x => {
    const s = x < 0 ? -1 : 1; x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x));
  };
  const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));                       // normal CDF
  const softplus = x => (x > 20 ? x : Math.log1p(Math.exp(x)));
  const keyOf = (value, gem) => (gem ? 'g' : 'n') + value;

  const DEFAULTS = { style: 'smart', memory: 10, selfAwareness: 10, valueSense: 10, leadSense: 10, endSense: 10, setsSense: 10, gemSense: 10, wander: 0 };
  function profileOf(spec) {
    if (typeof spec === 'string') { if (!AI().profiles[spec]) throw new Error('unknown bot profile ' + spec); return { ...DEFAULTS, ...AI().profiles[spec] }; }
    const base = spec && spec.profile ? AI().profiles[spec.profile] : null;
    return { ...DEFAULTS, ...(base || {}), ...(spec || {}) };
  }

  function create(opts) {
    const P = profileOf(opts.profile !== undefined ? opts.profile : opts.spec);
    const T = { ...AI().tuning, ...(P.tuning || {}) };
    const bot = { seat: opts.seat, profile: P, rng: opts.rng || Math.random, facts: new Map(), gone: {}, turnIx: 0, slips: 0, lost: new Set() };
    const rnd = () => bot.rng();
    const pick = arr => arr[Math.floor(rnd() * arr.length)];

    // ---------- the fossil kinds and scoring (they arrive with the public view, so a bot works with any data block) ----------
    let KINDS = [], TOTAL = 0, MEAN_VALUE = 0, SIZES = { pair: 2, gem: 3 }, seenKinds = null;
    function learnRules(v) {
      if (seenKinds === v.kinds) return;
      seenKinds = v.kinds;
      SIZES = { pair: v.setPair, gem: v.setGem };
      KINDS = v.kinds.map(t => ({ key: keyOf(t.value, t.gem), value: t.value, gem: !!t.gem, count: t.count, size: t.gem ? v.setGem : v.setPair }));
      TOTAL = KINDS.reduce((n, k) => n + k.count, 0);
      const setsTotal = KINDS.reduce((n, k) => n + k.count / k.size, 0);
      MEAN_VALUE = KINDS.reduce((n, k) => n + k.value * k.count / k.size, 0) / setsTotal;
      const sc = v.rules.scoring;
    }
    // abilities are scored 0-10 in the profile; the engine works with 0-1
    const sk = name => P[name] / 10;
    const retention = () => T.retentionAtZero + (1 - T.retentionAtZero) * sk('memory');          // memory skill -> chance a memory survives a turn
    const overconfidence = () => 1 - sk('selfAwareness');
    // a bot with almost no feel for the end of the game banks by rule of thumb (its habits come from GAME_DATA.ai.tuning.endHabits)
    const habit = () => T.endHabits.find(h => P.endSense <= h.upTo) || null;
    const ve = value => (1 - sk('valueSense')) * MEAN_VALUE + sk('valueSense') * value;                                     // the value this bot sees in a set

    // ---------- what it learns ----------
    bot.onEvent = ev => {
      switch (ev.type) {
        case 'turn': bot.turnIx++; bot.lost.forEach(t => bot.facts.delete(t)); bot.lost.clear(); break;
        case 'reveal': bot.facts.set(ev.tid, { value: ev.value, gem: ev.gem, pub: true, t: bot.turnIx }); break;          // a public flip: everyone saw it
        case 'peek': {
          if (ev.actor !== bot.seat) break;                                                                                // other players' peeks are private
          const old = bot.facts.get(ev.tid);
          bot.facts.set(ev.tid, { value: ev.value, gem: ev.gem, pub: !!(old && old.pub), t: bot.turnIx });
          break;
        }
        case 'match': {
          for (const t of ev.tids) bot.facts.delete(t);
          const k = keyOf(ev.value, ev.gem); bot.gone[k] = (bot.gone[k] || 0) + ev.tids.length;
          break;
        }
        default: break;
      }
    };

    // does it recall a fact exactly right now?  (memory^age)
    const fadedAge = age => (age <= T.freshTurns ? age * T.freshFade : T.freshTurns * T.freshFade + (age - T.freshTurns));          // (a fresh memory fades slowly at first, then at the normal speed)
    const trueRecall = f => (retention() >= 1 ? 1 : Math.max(T.recallFloor, Math.pow(retention(), fadedAge(bot.turnIx - f.t))));      // (a small floor, so a forgetful bot can never be stuck for good)
    const recalls = f => retention() >= 1 || rnd() < trueRecall(f);
    // how reliable the bot THINKS a memory is: the truth, or — if it is overconfident — closer to certain
    const believedRecall = f => { const p = trueRecall(f); return p + overconfidence() * (1 - p); };

    // ---------- the picture of the game from where it sits ----------
    function look(v) {
      learnRules(v);
      const L = v.tokensLeft, n = v.n, me = v.players[v.me];
      const known = [];
      for (const [tid, f] of bot.facts) {
        if (v.tokens[tid].matched) { bot.facts.delete(tid); continue; }
        known.push({ tid, key: keyOf(f.value, f.gem), value: f.value, gem: f.gem, pub: f.pub, t: f.t, pr: believedRecall(f) });
      }
      const byKey = {};
      for (const k of known) (byKey[k.key] = byKey[k.key] || []).push(k);
      // what is still on the board, by kind (if it tracks the sets; else a proportional guess)
      const R = {};
      for (const k of KINDS) R[k.key] = sk('setsSense') >= 0.5 ? Math.max(0, k.count - (bot.gone[k.key] || 0)) : k.count * L / TOTAL;
      const unknownN = Math.max(0, L - known.length);
      const c = {};
      let cs = 0;
      for (const k of KINDS) { c[k.key] = Math.max(0, R[k.key] - (byKey[k.key] ? byKey[k.key].length : 0)); cs += c[k.key]; }
      if (cs > 0) for (const k in c) c[k] *= unknownN / cs;
      const sets = [];                                       // the sets still to be made, by value
      for (const k of KINDS) { const m = sk('setsSense') >= 0.5 ? Math.floor(R[k.key] / k.size + 1e-9) : Math.round(R[k.key] / k.size); for (let i = 0; i < m; i++) sets.push(k.value); }
      // sure sets: kinds I know enough tiles of to complete right now
      const sure = [];                                       // {key, value, gem, tiles:[known], pub}
      for (const k of KINDS) {
        const have = byKey[k.key] || [];
        for (let i = 0; i + k.size <= have.length; i += k.size) {
          const tiles = have.slice().sort((a, b) => (b.pub ? 1 : 0) - (a.pub ? 1 : 0)).slice(i, i + k.size);   // use up public knowledge first
          sure.push({ key: k.key, value: k.value, gem: k.gem, tiles, pub: tiles.every(t => t.pub), pr: tiles.reduce((a, t) => a * t.pr, 1) });
        }
      }
      const singles = [];                                    // private knowledge that is not yet a sure set
      for (const k of KINDS) {
        const have = (byKey[k.key] || []);
        const left = have.length % k.size;
        if (!left) continue;
        const rest = have.slice().sort((a, b) => (b.pub ? 1 : 0) - (a.pub ? 1 : 0)).slice(have.length - left);
        for (const t of rest) if (!t.pub) singles.push({ x: k.value, c: c[k.key], key: k.key });
      }
      // how long is left (my turns, this one included)
      const Sn = sets.length;
      const Eall = Math.max(Sn * T.minTurnsPerSet, T.turnsPerSet * Sn - T.knownRelief * sure.length);
      const Eme = Eall / n;
      // it only notices the end approaching once it is within `endSense` x horizonTurns of it; before that it assumes there is plenty of time
      const E = Eme <= sk('endSense') * T.horizonTurns ? Eme : Math.max(Eme, T.blindTurns);
      return { v, L, n, me, known, byKey, c, unknownN, sets, sure, singles, E, C: Math.max(0, E - 1),
               publicKnown: known.filter(k => k.pub), privateKnown: known.filter(k => !k.pub) };
    }

    // ---------- equity: how good is a position for me, in points ----------
    function worthOf(items, C) {                            // items: [{v, need}] — work to do (turns needed each); the time left limits how much gets done
      const arr = items.slice().sort((a, b) => ve(b.v) / b.need - ve(a.v) / a.need);
      let cum = 0, w = 0;
      for (const it of arr) { w += ve(it.v) * Phi((C - cum - it.need + 0.5) / T.sE); cum += it.need; }
      return { worth: w, need: cum };
    }
    function eqMine(s, U) {                                  // s: {pts, held:[v], priv:[v], singles:[{x,c}], C}
      const items = s.held.map(v => ({ v, need: 1 })).concat(s.priv.map(v => ({ v, need: 2 })));
      const { worth, need } = worthOf(items, s.C);
      const free = Math.max(0, s.C - need);
      const g = Phi((s.C - need - 2) / T.sE);
      let pot = 0;
      for (const sg of s.singles) pot += g * Math.min(T.maxHit, T.hitRate * free * sg.c / Math.max(1, U)) * ve(sg.x);
      return s.pts + worth + T.spareValue * softplus(s.C - need) + pot;
    }
    // how uncertain the final margin still is: mostly the sets still to be won
    const sigmaOf = sets => Math.sqrt(T.sigmaBase + sets.reduce((a, v) => a + ve(v) * ve(v), 0));

    // ---------- choosing what to do with the turn ----------
    function oppBest(X) {
      let best = null;
      for (const p of X.v.players) {
        if (p.idx === X.v.me) continue;
        const e = p.points + worthOf(p.sets.map(s => ({ v: s.value, need: 1 })), X.C).worth + T.spareValue * softplus(X.C - p.sets.length);
        if (!best || e > best.e) best = { e, pts: p.points };
      }
      return best || { e: 0, pts: 0 };
    }
    const denial = (X, value) => Phi((ve(value) - T.spareValue) / T.denialSpread) * T.replyShare * ve(value);   // what they take if I leave a public set

    function baseState(X) {
      return { pts: X.me.points, held: X.me.sets.map(s => s.value), priv: X.sure.filter(s => !s.pub).map(s => s.value), singles: X.singles.slice(), C: X.C };
    }
    function utility(X, st, setsAfter, pubLeft, oppE, sigRef) {
      let D = eqMine(st, X.unknownN) - oppE;
      if (pubLeft.length) D -= denial(X, Math.max(...pubLeft));
      if (sk('leadSense') <= 0) return D;
      const wp = Phi(D / sigmaOf(setsAfter));
      // ahead: finishing the game sooner protects the lead; behind: keeping fossils on the board buys time to catch up
      const removed = X.sets.length - setsAfter.length;
      const hurry = T.endBias * sk('endSense') * Math.tanh(D / T.endScale) * removed;
      return (1 - sk('leadSense')) * D + sk('leadSense') * (sigRef * T.wpScale * (wp - 0.5) + hurry);
    }
    const without = (arr, val) => { const a = arr.slice(), i = a.indexOf(val); if (i >= 0) a.splice(i, 1); return a; };

    // The turn's candidates: bank, take a sure set, explore (peek something new), gamble on a gem set.
    function plans(X) {
      const out = [];
      const oppE = oppBest(X).e, sigRef = sigmaOf(X.sets);
      const pubPairs = X.sure.filter(s => s.pub).map(s => s.value);
      const base = baseState(X);
      const U = (st, setsAfter, pubLeft) => utility(X, st, setsAfter, pubLeft, oppE, sigRef);
      // The default moves — bank what you hold, take a set you can make — are worth a nudge early in the game, fading as the game goes on
      // (later the score and the time left matter more); a low set earns less of it.
      const phase = Math.pow(X.L / TOTAL, T.defaultDecay);
      const nudge = value => T.defaultBias * phase * Math.min(1, ve(value) / T.defaultRef);
      // bank
      if (X.v.status && X.v.status.canBank && X.me.sets.length) {
        let bi = 0; X.me.sets.forEach((s, i) => { if (s.value > X.me.sets[bi].value) bi = i; });
        const val = X.me.sets[bi].value;
        out.push({ kind: 'bank', set: bi, u: U({ ...base, pts: base.pts + val, held: without(base.held, val) }, X.sets, pubPairs) + nudge(val) });
      }
      // take a sure set (it only works if it recalls where the fossils are)
      const matchPlans = [];
      for (const s of X.sure) {
        const st = { ...base, held: base.held.concat([s.value]), priv: s.pub ? base.priv : without(base.priv, s.value) };
        const plan = { kind: 'match', sure: s, u: U(st, without(X.sets, s.value), s.pub ? without(pubPairs, s.value) : pubPairs) + nudge(s.value) };
        matchPlans.push(plan); out.push(plan);
      }
      // explore: peek a tile I know nothing about, then flip another I know nothing about (two new fossils learned at once)
      if (X.unknownN > 0) {
        let eu = 0;
        const Un = X.unknownN;
        const knownN = k => (X.byKey[k.key] || []).length;
        for (const k of KINDS) {
          const ck = X.c[k.key]; if (ck <= 0) continue;
          const pi = ck / Un;
          if (knownN(k) >= k.size - 1) {                                                    // my peek completes a set with what I already know: flip the partner
            const singlesAfter = base.singles.slice(), si = singlesAfter.findIndex(z => z.key === k.key);
            if (si >= 0) singlesAfter.splice(si, 1);
            const hit = U({ ...base, held: base.held.concat([k.value]), singles: singlesAfter }, without(X.sets, k.value), pubPairs);
            // ...if it recalls where the partner is (otherwise it taps the wrong spot and just learns what it peeked)
            const partner = (X.byKey[k.key] || []).slice().sort((a, b) => b.pr - a.pr).slice(0, k.size - 1).reduce((a, t) => a * t.pr, 1);
            const miss = partner < 1 ? U({ ...base, singles: base.singles.concat([{ x: k.value, c: Math.max(0, ck - 1), key: k.key }]) }, X.sets, pubPairs) : 0;
            eu += pi * (partner * hit + (1 - partner) * miss);
            continue;
          }
          // otherwise I learn it privately, and flip some other unknown fossil publicly
          const learned = base.singles.concat([{ x: k.value, c: Math.max(0, ck - 1), key: k.key }]);
          if (Un < 2) { eu += pi * U({ ...base, singles: learned }, X.sets, pubPairs); continue; }
          for (const k2 of KINDS) {
            const c2 = X.c[k2.key] - (k2.key === k.key ? 1 : 0);
            if (c2 <= 0) continue;
            const pj = c2 / (Un - 1);
            let st = { ...base, singles: learned }, setsAfter = X.sets, pubLeft = pubPairs;
            if (k2.key === k.key && k.size === 2) {                                         // the flip matches my peek
              st = { ...base, held: base.held.concat([k.value]) }; setsAfter = without(X.sets, k.value);
            } else if (knownN(k2) >= k2.size - 1 && k2.key !== k.key) {                      // the flip completes a set I knew about: it becomes public, and the next player can take it
              pubLeft = pubPairs.concat([k2.value]);
            }
            eu += pi * pj * (U(st, setsAfter, pubLeft));
          }
        }
        out.push({ kind: 'explore', u: eu });
      }
      // a set it believes it can make is only as good as its recall of it: otherwise the turn is mostly wasted (about what exploring would give)
      const idle = U(base, X.sets, pubPairs), ex = out.find(p => p.kind === 'explore');
      const failU = ex ? idle + T.slipShare * (ex.u - idle) : idle;            // a slip taps a random spot: some of the value of exploring, not all
      for (const p of matchPlans) if (p.sure.pr < 1) p.u = p.sure.pr * p.u + (1 - p.sure.pr) * failU;
      // gem gamble: two gems known, the third is out there
      for (const k of KINDS) {
        if (!k.gem) continue;
        const have = X.byKey[k.key] || [];
        if (have.length === k.size - 1 && X.c[k.key] > 0 && X.unknownN > 0) {
          const p = X.c[k.key] / X.unknownN;
          const hit = U({ ...base, held: base.held.concat([k.value]) }, without(X.sets, k.value), pubPairs);
          const miss = U(base, X.sets, pubPairs) - T.gemLeak;
          // a bot with no feel for what going for the third gem gives away simply always goes for it
          out.push({ kind: 'gamble', tiles: have, u: p * hit + (1 - p) * miss + (sk('gemSense') < 0.5 ? T.gemEager : 0) });
        }
      }
      return out;
    }

    const unmatchedIds = v => v.tokens.filter(t => !t.matched).map(t => t.id);
    const unknownIds = (X, except = []) => X.v.tokens.filter(t => !t.matched && !bot.facts.has(t.id) && !except.includes(t.id)).map(t => t.id);
    // tap where I believe a fossil is — unless my memory slips, then another spot. A person who has lost track of a fossil taps
    // somewhere they do NOT already know holds something else, and (a slip is often a near miss: the fossil next to the one it meant).
    // Having tapped wrong, it knows it has lost that fossil: the belief is dropped, so it does not try the same thing again next turn.
    function aim(X, fact, except = []) {
      if (recalls(fact)) return fact.tid;
      bot.slips++;
      let others = X.v.tokens.filter(t => !t.matched && t.id !== fact.tid && !except.includes(t.id)).map(t => t.id);
      if (!others.length) return fact.tid;
      const notKnownElse = others.filter(id => { const f = bot.facts.get(id); return !f || f.value === fact.value; });   // not a spot it knows holds a different fossil
      if (notKnownElse.length) others = notKnownElse;
      bot.lost.add(fact.tid);                                  // (dropped when the turn ends, so deciding stays free of side effects)
      const here = X.v.cells[X.v.tokens[fact.tid].cell];
      const near = others.filter(id => { const c = X.v.cells[X.v.tokens[id].cell], dq = c.q - here.q, dr = c.r - here.r; return Math.max(Math.abs(dq), Math.abs(dr), Math.abs(dq + dr)) === 1; });
      return near.length && rnd() < T.nearMiss ? pick(near) : pick(others);
    }

    function chooseAction(v) {
      const X = look(v);
      const me = X.me;
      const hb = habit();
      if (v.status.canBank && me.sets.length && hb && ((hb.bankAt > 0 && me.sets.length >= hb.bankAt) || (hb.endgameTiles > 0 && v.tokensLeft <= hb.endgameTiles))) { let bi = 0; me.sets.forEach((s, i) => { if (s.value > me.sets[bi].value) bi = i; }); return { type: 'bank', set: bi }; }
      const ps = plans(X);
      let best = null;
      for (const p of ps) if (!best || p.u > best.u + 1e-9 || (Math.abs(p.u - best.u) <= 1e-9 && rnd() < 0.5)) best = p;
      if (best) {
        if (best.kind === 'bank') return { type: 'bank', set: best.set };
        if (best.kind === 'match') { const first = best.sure.tiles[0]; return { type: 'peek', tid: aim(X, first) }; }
        if (best.kind === 'gamble') return { type: 'peek', tid: aim(X, best.tiles[0]) };
        const unk = unknownIds(X);
        if (unk.length) return { type: 'peek', tid: pick(unk) };
      }
      const any = unmatchedIds(v);                            // nothing better: look at something
      return any.length ? { type: 'peek', tid: pick(any) } : { type: 'endTurn' };
    }

    function chooseFlip(v) {
      const X = look(v), T0 = v.peeked;
      const k = keyOf(T0.value, T0.gem);
      const twins = (X.byKey[k] || []).filter(t => t.tid !== T0.tid);
      if (twins.length) {
        const wantTwins = T0.gem ? SIZES.gem - 1 : SIZES.pair - 1;
        // is it worth taking?  (a low set may be worth leaving, depending on the game)
        if (twins.length >= wantTwins && takeIt(X, T0)) return { type: 'flipOther', tid: aim(X, twins[0], [T0.tid]) };
        if (T0.gem && twins.length >= 1 && (sk('gemSense') < 0.5 || gambleIt(X, T0, twins))) return { type: 'flipOther', tid: aim(X, twins[0], [T0.tid]) };
      }
      // no set to take: flip something I have not seen (a second new fossil learned, and a chance it matches my peek)
      const unk = unknownIds(X, [T0.tid]);
      const pool = unk.length ? unk : unmatchedIds(v).filter(t => t !== T0.tid);
      return { type: 'flipOther', tid: pick(pool) };
    }

    // Is taking this sure set better than leaving it?
    function takeIt(X, T0) {
      if (X.unknownN === 0) return true;                       // nothing left to explore: the game can only go on by taking sets
      const oppE = oppBest(X).e, sigRef = sigmaOf(X.sets), base = baseState(X);
      const take = utility(X, { ...base, held: base.held.concat([T0.value]) }, without(X.sets, T0.value), [], oppE, sigRef);
      const leave = utility(X, { ...base, priv: base.priv.concat([T0.value]) }, X.sets, [], oppE, sigRef);
      return take >= leave - 1e-9;
    }
    function gambleIt(X, T0, twins) {
      const kind = KINDS.find(z => z.key === keyOf(T0.value, T0.gem));
      const c = X.c[kind.key];
      if (!(c > 0) || X.unknownN <= 0) return false;
      const p = c / X.unknownN;
      const oppE = oppBest(X).e, sigRef = sigmaOf(X.sets), base = baseState(X);
      const hit = utility(X, { ...base, held: base.held.concat([T0.value]) }, without(X.sets, T0.value), [], oppE, sigRef);
      const miss = utility(X, base, X.sets, [], oppE, sigRef) - T.gemLeak;
      const skip = utility(X, base, X.sets, [], oppE, sigRef);
      return p * hit + (1 - p) * miss > skip;
    }

    const revealedOf = (v, tid) => v.revealed.find(r => r.tid === tid);
    function afterFlip(v) {
      const T0 = v.peeked, F = revealedOf(v, v.F);
      if (!T0.gem && !F.gem && T0.value === F.value) return { type: 'flipOwn' };
      if (T0.gem && F.gem) {
        const X = look(v);
        const third = (X.byKey[keyOf(T0.value, true)] || []).filter(t => t.tid !== T0.tid && t.tid !== v.F);
        if (third.length) return { type: 'flipOwn' };
        if (sk('gemSense') < 0.5) return { type: 'flipOwn' };                           // found two gems: it goes for the third, whatever that gives away
        if (gambleIt(X, T0, third)) return { type: 'flipOwn' };
        if (v.tokensLeft <= SIZES.gem) return { type: 'flipOwn' };
      }
      return { type: 'endTurn' };
    }

    function chooseThird(v) {
      const X = look(v), T0 = v.peeked;
      const seen = new Set(v.revealed.map(r => r.tid)); seen.add(T0.tid);
      const third = (X.byKey[keyOf(T0.value, true)] || []).filter(t => !seen.has(t.tid));
      if (third.length) return { type: 'flipSecond', tid: aim(X, third[0], [...seen]) };
      const pool = v.tokens.filter(t => !t.matched && !seen.has(t.id) && !bot.facts.has(t.id)).map(t => t.id);
      const any = pool.length ? pool : v.tokens.filter(t => !t.matched && !seen.has(t.id)).map(t => t.id);
      return any.length ? { type: 'flipSecond', tid: pick(any) } : { type: 'endTurn' };
    }

    // ---------- the tutorial opponent: plays at random ----------
    function randomDecide(v) {
      const un = unmatchedIds(v);
      switch (v.phase) {
        case 'action': {
          const me = v.players[v.me];
          if (v.status.canBank && me.sets.length && rnd() < 0.35) return { type: 'bank', set: Math.floor(rnd() * me.sets.length) };
          return { type: 'peek', tid: pick(un) };
        }
        case 'peeked': return { type: 'flipOther', tid: pick(un.filter(t => t !== v.peeked.tid)) };
        case 'flipped': {
          const T0 = v.peeked, F = revealedOf(v, v.F);
          if (!T0.gem && !F.gem && T0.value === F.value) return { type: 'flipOwn' };
          if (T0.gem && F.gem && rnd() < 0.5) return { type: 'flipOwn' };
          return { type: 'endTurn' };
        }
        case 'gemThird': {
          const seen = new Set(v.revealed.map(r => r.tid)); seen.add(v.peeked.tid);
          const pool = un.filter(t => !seen.has(t));
          return pool.length ? { type: 'flipSecond', tid: pick(pool) } : { type: 'endTurn' };
        }
        default: return { type: 'endTurn' };
      }
    }

    // For tests and the design notes: what the bot is weighing at an action-phase view, best first.
    bot.weigh = v => { const X = look(v); return { E: X.E, sets: X.sets, sure: X.sure.length, known: X.known.length, unknown: X.unknownN, plans: plans(X).map(p => ({ kind: p.kind, u: +p.u.toFixed(3), value: p.sure ? p.sure.value : p.set !== undefined ? X.me.sets[p.set].value : undefined })).sort((a, b) => b.u - a.u) }; };

    bot.save = () => ({ v: 3, seat: bot.seat, profile: P, facts: [...bot.facts], gone: bot.gone, lost: [...bot.lost], turnIx: bot.turnIx, rngState: bot.rng.getState ? bot.rng.getState() : null });

    bot.decide = v => {
      if (P.style === 'random') return randomDecide(v);
      if (P.wander && (v.phase === 'action' ? !v.players[v.me].sets.length : v.phase === 'peeked') && rnd() < P.wander) return randomDecide(v);          // its mind wanders: it taps any tile, whatever it remembers (it never forgets to dig)
      switch (v.phase) {
        case 'action': return chooseAction(v);
        case 'peeked': return chooseFlip(v);
        case 'flipped': return afterFlip(v);
        case 'gemThird': return chooseThird(v);
        case 'resolved': return { type: 'endTurn' };
        default: return null;
      }
    };
    return bot;
  }

  // One bot per seat spec (a profile name, a profile object, or null for a human seat); subscribes them to the game.
  function attach(state, specs, seed) {
    const rng0 = Engine.mulberry32((seed || 1) * 7919 + 13);
    return specs.map((sp, seat) => {
      if (!sp) return null;
      const b = create({ seat, profile: sp, rng: Engine.mulberry32(Math.floor(rng0() * 4294967296)) });
      state.observers.push(b);
      return b;
    });
  }

  // Rebuild the bots from their saved form and subscribe them to a restored game (null = human seat).
  function restore(state, saved) {
    return saved.map(sv => {
      if (!sv) return null;
      if (sv.v !== 3) throw new Error('unknown bot save format');
      const b = create({ seat: sv.seat, profile: sv.profile, rng: Engine.mulberry32(1) });
      b.facts = new Map(sv.facts); b.gone = sv.gone || {}; b.lost = new Set(sv.lost || []); b.turnIx = sv.turnIx | 0;
      if (sv.rngState !== null) b.rng.setState(sv.rngState);
      state.observers.push(b);
      return b;
    });
  }

  function step(state, bot) {
    const a = bot.decide(Engine.publicView(state, bot.seat));
    if (a) Engine.apply(state, a);
    return a;
  }

  // Play a bot-only game to the end; false if the safety cap was hit.
  function playGame(state, bots, maxActions = 200000) {
    for (let n = 0; !state.over; n++) {
      if (n > maxActions) return false;
      step(state, bots[state.current]);
    }
    return true;
  }

  return { create, attach, restore, step, playGame, profileOf };
})();
