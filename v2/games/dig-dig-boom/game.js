/* =====================================================================
   Dig Dig BOOM! in the toolkit's shape: a whole game against the computer opponents, as the old engine plays it.
   Used by the tests (whole games with random legal moves). The page itself keeps the old screens; hooks.js joins them to the toolkit.
   State: the old engine's Match (you plus the computer seats, one Leaderboard, one Booster Deck). encode/decode are its own save and load.
   One seat (you). The computer seats dig on their own clocks in the app; here "wait" lets one of them take its next step,
   so a random player also tries every order in which you and they can move.
   ===================================================================== */
(function (root) {
  'use strict';
  const all = () => Engine.cards();
  const me = m => Match.human(m);
  const digging = m => Match.botIds(m).filter(id => { const r = m.runs[id]; return r.phase === 'dig' && r.dig && !r.dig.over; });
  const dice = m => JSON.stringify([m.rng.state(), ...Object.values(m.runs).map(r => [r.rng.state(), r.dig ? r.dig.rng.state() : null])]);
  const ok = (v, why) => (v === false ? why : undefined);          // an old-engine call that says no is a refused move

  // after each of your moves, what the game screen does after each tap
  function after(m) {
    const r = me(m);
    Run.checkOver(r);
    if (r.phase === 'dig' && r.dig && !r.dig.over) Run.refresh(r);
    Match.finalCheck(m);
  }
  // your choices of cards: up to three different ways to pick k of n (the first k, the last k, every other one)
  function picks(n, k) {
    if (k <= 0 || n <= 0) return [[]];
    k = Math.min(k, n);
    const idx = i => Array.from({ length: k }, (_, j) => i(j));
    const out = [idx(j => j), idx(j => n - 1 - j), idx(j => (j * 2) % n)].map(a => [...new Set(a)].sort((x, y) => x - y)).filter(a => a.length === k);
    return [...new Map(out.map(a => [a.join(','), a])).values()];
  }

  const DigDigBoomGame = TL.defineGame({
    id: 'dig-dig-boom',
    seats: { min: 1, max: 1 },
    setup: o => Match.start(all(), { seed: o.seed, rounds: o.rounds || DDB.run.rounds, bots: DDB.ai.opponents }),
    encode: m => Match.save(m),
    decode: x => Match.load(all(), x),
    active: m => (m.result ? [] : [0]),
    isOver: m => !!m.result,
    result: m => m.result,
    reveals: (a, b) => dice(a) !== dice(b),          // a roll, a shuffle or a card dug moves one of the random sources
    // the physical pieces and the table, ready for Tabletop Simulator (pieces.js; SPEC 3.8). Play never reads them.
    components: DigDigBoomPieces.components, faces: DigDigBoomPieces.faces, layout: DigDigBoomPieces.layout,
    moves: {
      // Prep, in its steps: the Escape Bonus roll, your Booster Pack, the cards you keep, the extra card, your Starter Kit (and the round begins)
      prep(m, a) {
        const r = me(m), pr = r.prep; if (!pr) return 'not in Prep';
        if (a.t === 'escape') return pr.step === 'escape' ? (Match.rollEscape(m), undefined) : 'no Escape roll now';
        if (a.t === 'open') return ok(pr.step === 'pack' && Match.openPack(m), 'no pack to open');
        if (a.t === 'keep') {
          if (pr.step !== 'keep') return 'nothing to keep now';
          for (const i of a.pick || []) if (!pr.offer[i] || !Run.toggleKeep(r, pr.offer[i].uid)) return 'cannot keep card ' + i;
          return ok(Run.confirmKeep(r), 'keep refused');
        }
        if (a.t === 'reveal') return ok(Run.continueReveal(r), 'nothing to reveal');
        if (a.t === 'kit') {
          if (pr.step !== 'kit') return 'no Starter Kit now';
          const can = r.owned.filter(c => !c.cantStart);
          pr.kitPick = [];
          for (const i of a.pick || []) if (!can[i] || !Run.toggleKit(r, can[i].uid)) return 'cannot put card ' + i + ' in the kit';
          if (!Match.beginRound(m)) return 'the round did not begin';
          after(m); return undefined;
        }
        return 'unknown Prep step';
      },
      // one tap at the table in your Dig
      dig(m, a) {
        const r = me(m), st = r.dig; if (r.phase !== 'dig' || !st || st.over) return 'not digging';
        const f = st.fight;
        let v;
        switch (a.t) {
          case 'dig': v = Dig.dig(st); break;
          case 'roll': v = Dig.roll(st); break;
          case 'grit+': v = !!f && f.phase === 'before' && Dig.gritLeft(st, f) > f.plan && Dig.planGrit(st, f.plan + 1); break;
          case 'reroll': v = Dig.reroll(st); break;
          case 'grit': v = Dig.spendGrit(st, 1); break;
          case 'trigger': { const e = Dig.eligible(st)[a.i]; v = !!e && Dig.trigger(st, e); break; }
          case 'face': v = Dig.face(st); break;
          case 'bank': v = Run.bank(r); break;
          case 'hold': v = Dig.hold(st); break;
          case 'choose': v = st.pending && st.pending.kind === 'clone' ? Dig.chooseClone(st, st.line[a.i]) : Dig.chooseDug(st, a.v); break;
          default: return 'unknown action';
        }
        if (v === false) return a.t + ' refused';
        after(m); return undefined;
      },
      // a computer opponent takes its next step (in the app, on its own clock)
      wait(m, a) { if (!digging(m).includes(a.id)) return 'that opponent is not digging'; Match.aiStep(m, a.id); after(m); return undefined; },
      // your Dig is over: the round ends for everyone (the opponents finish theirs at once), then the next Prep or the end
      next(m) { const r = me(m); if (!(r.phase === 'dig' && r.dig && r.dig.over) && r.phase !== 'board') return 'your Dig is not over'; return ok(Match.finishRound(m), 'the round could not end'); },
    },
    legalMoves(m) {
      if (m.result) return [];
      const r = me(m), out = [];
      const mv = (move, args) => out.push({ move, args });
      if (r.phase === 'prep' && r.prep) {
        const pr = r.prep;
        if (pr.step === 'escape') mv('prep', { t: 'escape' });
        else if (pr.step === 'pack') mv('prep', { t: 'open' });
        else if (pr.step === 'keep') for (const p of picks(pr.offer.length, Run.keepCount(r))) mv('prep', { t: 'keep', pick: p });
        else if (pr.step === 'reveal') mv('prep', { t: 'reveal' });
        else if (pr.step === 'kit') for (const p of picks(r.owned.filter(c => !c.cantStart).length, pr.kitMax)) mv('prep', { t: 'kit', pick: p });
        return out;
      }
      const st = r.dig;
      if (!st || st.over) { mv('next', {}); return out; }
      const c = Dig.can(st), f = st.fight;
      if (c.choose) {
        if (st.pending.kind === 'clone') st.line.forEach((e, i) => mv('dig', { t: 'choose', i }));
        else { mv('dig', { t: 'choose', v: 'resolve' }); for (const o of st.pending.options || []) mv('dig', { t: 'choose', v: String(o.card.uid) }); }
      } else {
        if (c.dig) mv('dig', { t: 'dig' });
        if (c.bank) mv('dig', { t: 'bank' });
        if (c.roll) mv('dig', { t: 'roll' });
        if (c.gritBefore && f.plan < Dig.gritLeft(st, f)) mv('dig', { t: 'grit+' });
        if (c.reroll) mv('dig', { t: 'reroll' });
        if (c.gritAfter) mv('dig', { t: 'grit' });
        if (c.face) mv('dig', { t: 'face' });
        if (f && f.phase === 'after') Dig.eligible(st).forEach((e, i) => mv('dig', { t: 'trigger', i }));
        if (st.board && st.board.allOut && !f) mv('dig', { t: 'hold' });          // the final round's leader, with nobody else left: stand and win
      }
      for (const id of digging(m)) mv('wait', { id });
      return out;
    },
  });
  root.DigDigBoomGame = DigDigBoomGame;
})(typeof window !== 'undefined' ? window : globalThis);
