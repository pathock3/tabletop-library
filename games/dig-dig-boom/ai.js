/* Dig Dig BOOM!: the computer players. It started as the original game's script and is this game's own file now, so change it here. */
/* =====================================================================
   THE AI — it thinks ahead. It plays only from what a player can see: its own Dig (the cards in its Mine, but their ORDER only as far as it has seen it)
   and the Leaderboard. It never looks at the opponent's Dig.
   · Every decision is tried on copies of the Dig (Dig.clone) with the unseen part of the Mine shuffled, then played out to the end with a quick, sensible
     policy; the option with the best average value wins. Options: dig or bank (or "play on until N Monsters"), reroll or not, which Power cards to trigger and in
     which order, where to put a Cloning Machine.
   · A finished Dig is worth a chance of winning: DDB.ai.phi (measured in self-play with tools/gather.js) says how likely you are to win from "my best, their best,
     rounds left, who holds the better spot"; in the last round it is simply "did I get ahead".
   · Prep: a deck is as good as the Digs it makes (same value); the AI keeps the cards, and builds the Starter Kit, that make the coming Dig worth most to it
     — aimed at the opponent's best, so it is trying to get AHEAD of it.
   · Single-Use cards, and Ongoing cards that work when you say so: `useBest` in dig.js, for all three levels (`cardTries` copies per choice; Casual and Prep take one). The numbers it judges by are DDB.ai.cards.
   AI.basic is the old, simple AI (kept for comparison and for playing worse on purpose later).
   ===================================================================== */
const AI = (() => {
  const A = DDB.ai, RN = DDB.run, RU = DDB.rules;
  const eff = (b, crown) => (b > crown ? b : 0);                          // a best at or under the Crown's starting number is nothing
  const ladderValue = G => { const tv = p => p.keep; let t = 0; for (let e = 1; e <= RU.die; e++) t += tv(Run.ladderFor(G + e)); return t / RU.die; };
  const boomValue = RN.ladder.find(p => p.name === RN.boomPack).keep;

  function make(over = {}) {
    const P = { ...A.think, ...over };
    const PHI = over.phi || A.phi;
    // P(win) by (rounds left after this one, my best, their best, who holds the better spot when level)
    function phi(left, a, b, t) {
      const L = Math.min(left, P.phiLeft), X = Math.min(a, P.phiBest), Y = Math.min(b, P.phiBest), cell = PHI[L + '|' + X + '|' + Y + '|' + (X === Y && X ? t : 0)];
      const guess = 0.5 + Math.max(-0.4, Math.min(0.4, (X - Y) * 0.2 * Math.pow(0.85, L - 1))) + (X === Y && X ? 0.1 * t : 0);           // where there is no data
      return ((cell ? cell[0] : 0) + guess * P.phiPrior) / ((cell ? cell[1] : 0) + P.phiPrior);
    }
    // What the table looks like to the AI: the Leaderboard, and the coming/current round.
    function context(run, extra = {}) {
      const st = run.dig, b = run.board, me = run.me, mark = (id, k) => { const m = Board.marker(b, id, k); return m ? m.n : 0; };
      const others = b.players.filter(p => p.id !== me), bo = Math.max(0, ...others.map(p => mark(p.id, 'best')));
      const mr = Board.marker(b, me, 'best'), orank = Math.min(99, ...others.map(p => { const m = Board.marker(b, p.id, 'best'); return m && m.n === bo ? m.rank : 99; }));
      return { final: !!(st.board && st.board.final), left: run.rounds - run.round, bm: mark(me, 'best'), bo, crown: b.crownStart, leadN: st.board ? st.board.leadN : 99, tBase: mr && mr.n === bo && bo ? (mr.rank < orank ? 1 : -1) : 0, ...extra };
    }
    // The value of a Dig that has ended (or been cut off: that counts as BOOM).
    function valueOf(st, ctx) {
      const o = st.over, boom = !o || o.kind === 'boom';
      if (ctx.final) return !(o && o.kind === 'boom') && st.survived >= ctx.leadN ? 1 : 0;           // the last round: did I get ahead, and stay alive?
      const best = boom ? ctx.bm : Math.max(ctx.bm, st.survived), a = eff(best, ctx.crown), b = eff(ctx.bo, ctx.crown);
      return phi(ctx.left, a, b, a && a === b ? (best > ctx.bm ? -1 : ctx.tBase) : 0) + P.lambda * (boom ? boomValue : ladderValue(st.geodeGems + st.monsterGems));
    }
    // ---- the quick policy used inside playouts ----
    const chooseFor = st => { if (st.pending.kind === 'clone') Dig.chooseClone(st, st.line.find(e => !e.pet) || st.line[0]); else Dig.chooseDug(st, 'resolve'); };
    function baseAct(st, ctx, T, cards) {          // cards: it also uses Single-Use cards (to judge a deck in Prep)
      if (st.over) return false;
      const c = Dig.can(st), f = st.fight;
      if (c.choose) { chooseFor(st); return true; }
      if (f) { if (cards) Dig.cardBattle(st); else Dig.autoBattle(st); return true; }
      if (cards) Dig.useIdle(st);
      if (ctx.final) { if (st.survived >= ctx.leadN) return false; Dig.dig(st); return true; }
      if (c.bank && st.survived >= T) { Dig.bank(st); return true; }
      if (!c.dig) return false;
      Dig.dig(st); return true;
    }
    function playout(st, ctx, T) {
      for (let i = 0; i < 500 && !st.over; i++) { if (st.digs > P.digCap) { st.over = { kind: 'boom' }; break; } if (!baseAct(st, ctx, T)) break; }
      return valueOf(st, ctx);
    }
    // A copy of the Dig with the unseen part of the Mine shuffled. (It is put in a fixed order first, so what the AI decides cannot depend on an order it has not seen.)
    function sample(st, seed) {
      const c = Dig.clone(st, seed), known = Math.min(c.known, c.mine.length), rest = c.mine.slice(known).sort((x, y) => x.uid - y.uid);
      c.mine = c.mine.slice(0, known).concat(Dig.shuffle(c, rest)); return c;
    }
    function evaluate(st, ctx, apply, n, T) {
      let sum = 0;
      for (let j = 0; j < n; j++) { const c = sample(st, 1000 + j * 7919); apply(c); sum += playout(c, ctx, T); }
      return sum / n;
    }
    // ---- battle policies: how much Grit goes into the first roll, how readily it takes Extra Rolls ----
    const POLICIES = [{ grit: 'smart' }, { grit: 'none' }, { grit: 'all' }], RISKS = POLICIES.flatMap(p => [p, { ...p, risk: true }, { ...p, risk: false }]);          // (RISKS: with a card in play that may be lost for a bonus, using it and saving it are tried too)
    function argmax(opts, score) { let best = null, bv = -Infinity; for (const o of opts) { const v = score(o); if (v > bv + 1e-9) { bv = v; best = o; } } return best; }

    // One action of the AI's Dig. Returns false when there is nothing to do. opts.quick: fewer playouts (Fast forward).
    function act(run, opts = {}) {
      const st = run.dig; if (!st || st.over) return false;
      Run.refresh(run);
      const q = opts.quick, rolls = q ? P.quickRolls : P.rolls, idleRolls = q ? P.quickIdleRolls : P.idleRolls;
      const ctx = context(run), c = Dig.can(st), f = st.fight;
      if ((P.basicFight && f) || (P.basicIdle && !f && !c.choose)) return Basic.act(run);          // (for experiments: use the old rules of thumb for part of the Dig)
      if (c.choose) {
        if (st.pending.kind === 'clone') { const k = argmax(Dig.cloneTargets(st).map((t, i) => i), i => evaluate(st, ctx, x => Dig.chooseClone(x, Dig.cloneTargets(x)[i]), rolls, 99)); Dig.chooseClone(st, Dig.cloneTargets(st)[k]); }
        else Dig.chooseDugBest(st, P.cardTries);
        return true;
      }
      if (f) {
        // before the roll: try each battle policy on copies of the Dig and play the best; once the roll is made, carry on with the plain policy
        let pick = POLICIES[0];
        const risky = f.phase === 'before' && Dig.actions(st).some(a => a.ab.op === 'risk');
        if (f.phase === 'before' && f.rolls === 0 && !f.again && (st.grit > 0 || st.reroll > 0 || risky)) {
          const T = ctx.final ? 99 : P.fightBankAt; let bv = -Infinity;
          for (const o of risky ? RISKS : POLICIES) { const v = evaluate(st, ctx, k => Dig.autoBattle(k, o), rolls, T) + (o === POLICIES[0] ? P.fightMargin : 0); if (v > bv) { bv = v; pick = o; } }
        }
        Dig.cardBattle(st, pick, q ? Math.ceil(P.cardTries / 2) : P.cardTries); return true;
      }
      if (Dig.useIdle(st)) Run.refresh(run);          // a Single-Use card between two battles
      if (ctx.final) { if (st.board.lead) return false; Dig.dig(st); return true; }          // the final round: the leader waits, everyone else has to keep digging
      if (c.bank && st.digs >= A.giveUpDigs) { Run.bank(run); return true; }          // a loop of cards (Echo and Rewind Tape) that never reaches a Monster
      if (!c.dig) return false;
      if (!c.bank) { Dig.dig(st); return true; }
      // dig on, or bank: the best of "bank now" and "play on until N Monsters have been survived"
      const pick = argmax(idleArms(st, ctx, idleRolls), a => a.value);
      if (pick.bank) Run.bank(run); else Dig.dig(st);
      return true;
    }
    // What each choice at "dig on or bank?" is worth (also for looking at what the AI is thinking: tools/).
    function idleArms(st, ctx, idleRolls) {
      return [{ bank: true, value: valueOf(Object.assign(Dig.clone(st, 1), { over: { kind: 'bank' } }), ctx) }].concat(P.bankAt.concat(99).filter(t => t > st.survived).map(t => ({ T: t, value: evaluate(st, ctx, () => {}, idleRolls, t) })));
    }

    // ---- Prep ----
    // What is a deck worth? The value (as above) of the coming Dig, played with a plain policy: bank at the number that puts me ahead (never, in the last round).
    function prepContext(run) {
      const final = run.round === run.rounds, fake = { dig: { board: { final, leadN: final ? Board.leadN(run.board, run.me) : 99 } }, board: run.board, me: run.me, rounds: run.rounds, round: run.round };
      const ctx = context(fake); ctx.T = Math.max(ctx.crown, ctx.bo) + 1; return ctx;
    }
    function* evalDeck(run, ctx, kit, rest, n, seed0, kitMax) {
      let sum = 0; const empty = kitMax - kit.length;
      for (let j = 0; j < n; j++) {
        yield;                                          // (a breath for the screen after every Dig: with the cards to think about, each takes a while)
        const st = Dig.start(run.all, kit, { seed: seed0 + j * 104729, extra: rest, gems: empty * RN.startGems, board: { crown: ctx.crown, final: ctx.final, leadN: ctx.leadN } });
        for (let i = 0; i < 500 && !st.over; i++) { if (st.digs > P.digCap) { st.over = { kind: 'boom' }; break; } if (!baseAct(st, ctx, ctx.T, true)) break; }
        sum += valueOf(st, ctx);
      }
      return sum / n;
    }
    const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).map(r => [x].concat(r)));
    const combos = (a, k) => k === 0 ? [[]] : a.length < k ? [] : combos(a.slice(1), k - 1).map(r => [a[0]].concat(r)).concat(combos(a.slice(1), k));
    // The best Starter Kit from the cards you own: add the card that helps most, again and again, then try every order.
    // (These are generators: after each deck they have judged they hand control back, so the game screen can keep moving while the AI thinks. `prep` just runs one to the end.)
    function* chooseKit(run, owned, kitMax, n, seed0) {
      const ctx = prepContext(run), val = kit => evalDeck(run, ctx, kit, owned.filter(c => !kit.includes(c)), n, seed0, kitMax);
      let kit = [], best = yield* val(kit);
      for (let step = 0; step < kitMax; step++) {
        let pick = null, pv = best + P.kitMargin;
        for (const c of owned) { if (kit.includes(c) || c.cantStart) continue; const v = yield* val(kit.concat(c)); if (v > pv) { pv = v; pick = c; } }
        if (!pick) break; kit = kit.concat(pick); best = pv;
      }
      if (kit.length > 1 && kit.length <= 3) { let bo = kit, bv = best; for (const o of perms(kit)) { const v = yield* val(o); if (v > bv + 1e-9) { bv = v; bo = o; } } kit = bo; best = bv; }
      return { kit, value: best };
    }
    // A quick look at a set of kept cards: the best of a few ways of putting them into your current best Kit.
    function* screen(run, ctx, owned, set, kit0, kitMax, n, seed0) {
      const all = owned.concat(set), tries = [kit0];
      for (const c of set) { if (c.cantStart) continue; if (kit0.length < kitMax) tries.push(kit0.concat(c)); else for (let j = 0; j < kit0.length; j++) tries.push(kit0.map((x, i) => (i === j ? c : x))); }
      let best = -Infinity;
      for (const kit of tries) best = Math.max(best, yield* evalDeck(run, ctx, kit, all.filter(c => !kit.includes(c)), n, seed0, kitMax));
      return best;
    }
    function* prepSteps(run) {
      const pr = run.prep; if (!pr || pr.aiDone) return;                       // (once it has chosen, asking again changes nothing)
      if (pr.step === 'pack') Run.openPack(run);
      const n = P.prepSims, seed0 = P.prepSeed;
      if (run.prep.step === 'keep') {
        const k = Run.keepCount(run), sets = combos(run.prep.offer, k);
        let bestSet = sets[0];
        if (sets.length > 1) {
          const kitMax = run.prep.kitMax, ctx = prepContext(run), kit0 = (yield* chooseKit(run, run.owned, kitMax, n, seed0)).kit, scored = [];
          for (const set of sets) scored.push({ set, v: yield* screen(run, ctx, run.owned, set, kit0, kitMax, P.screenSims, seed0) });
          scored.sort((x, y) => y.v - x.v);
          let bv = -Infinity;
          for (const f of scored.slice(0, P.finalists)) { const v = (yield* chooseKit(run, run.owned.concat(f.set), kitMax, n, seed0)).value; if (v > bv + 1e-9) { bv = v; bestSet = f.set; } }
        }
        for (const c of bestSet) Run.toggleKeep(run, c.uid);
        Run.confirmKeep(run);
      }
      if (run.prep.step === 'reveal') Run.continueReveal(run);
      if (run.prep.step === 'kit') {
        const { kit } = yield* chooseKit(run, run.owned, run.prep.kitMax, n * 2, seed0);
        run.prep.kitPick = []; for (const c of kit) Run.toggleKit(run, c.uid);
        run.prep.aiDone = true;
      }
    }
    function prep(run) { const g = prepSteps(run); while (!g.next().done); }
    return { act, prep, prepSteps, P, phi, valueOf, context, idleArms, baseAct };
  }
  // The library's levels (DDB.ai.levels): the lowest plays by the old rules of thumb, the others are the thinking AI on a small budget (quick to compute); "best" is the strongest we can build (for testing, not for play).
  const Rivals = TL.rivals.make({ levels: 3, dials: A.levels });
  const level = name => { const d = name === 'best' ? A.best : Rivals.dials(name); return d.plain ? Basic : make(d); };
  return { ...level(A.level), make, level, Rivals, basic: Basic, levelName: A.level };
})();
