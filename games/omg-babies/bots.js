/* OMG Babies!: the computer players. It started as the original game's script and is this game's own file now, so change it here. */
// Computer parents: they play a whole turn with the same actions as a person, and see only what lies on the table.
const Bots = (() => {
  const D = GAME_DATA, E = Engine, R = D.rules, id = d => D.faces[d.f - 1].id;
  const lv = s => E.Rivals.dials(s.cfg.level);
  // the kind (Learn / Move / Social) a hand of dice is closest to a big set of
  const topKind = (dice) => { const c = E.countsOf(dice); return ['L', 'M', 'S'].sort((a, b) => c[b] - c[a])[0]; };
  function morning(s, seat) {
    const p = s.players[seat], L = lv(s), want = L.tries && E.lastDay(s) ? R.maxDice - R.baseDice : L.babies;          // (on the last day nothing is lost with a full house)
    while (E.home(p).length < want && p.energy > L.reserve && s.babyDeck.length) E.apply(s, { type: 'newBaby', seat });
    // too much poop and several babies: put the extras in daycare for a round (whoever weighs things up keeps their dice)
    if (!L.tries && p.poop >= 8 && E.home(p).length > 1 && p.energy > L.reserve) { const idx = p.babies.map((b, i) => b.up ? i : -1).filter(i => i >= 0).slice(1); E.apply(s, { type: 'daycare', seat, babies: idx }); }
    else if (E.home(p).length === 0 && p.babies.length && p.energy > 0) E.apply(s, { type: 'daycare', seat, babies: p.babies.map((b, i) => i) });
  }

  // ---------- weighing things up ----------
  // what finishing the afternoon with these dice is worth, in Joy: on the last day only the Joy itself
  function worth(s, p, dice) { const last = E.lastDay(s), u = E.bestUse(p, dice, last); return last ? u.joy : u.joy + u.poop * Math.min(1, .5 * (s.cfg.rounds - s.round)) + u.energy * .8; }
  // the Goal that adds the most to that (a Skill: about 1 Joy for every day still to come), or null when none adds anything
  function bestGoal(s, p, dice, now = worth(s, p, dice)) {
    let best = null;
    s.goalRow.forEach((gi, slot) => {
      const g = gi == null ? null : D.goals[gi], pay = g && E.payment(dice, E.goalCost(g)); if (!pay) return;
      const v = (g.type === 'Skill' ? s.cfg.rounds - s.round : g.joy) + worth(s, p, dice.filter((d, i) => !pay.includes(i))) - now;
      if (v > .01 && (!best || v > best.v)) best = { v, slot };
    });
    return best;
  }
  const withGoal = (s, p, dice) => { const now = worth(s, p, dice), g = bestGoal(s, p, dice, now); return now + (g ? g.v : 0); };
  const KEEP = ['L', 'M', 'S', 'LM', 'LS', 'MS'].flatMap(k => ['', 'R', 'D', 'DR'].map(x => 'P' + k + x));
  // the dice to reroll for the best afternoon on average, or null to keep them all
  function bestReroll(s, p, tries) {
    const pick = TL.random({ rng: TL.seedFrom([s.round, s.turn, p.joy, p.energy, p.dice.map(d => d.f).join('')].join('/')) }), last = E.lastDay(s), seen = new Set(); let best = null;
    for (const keep of KEEP) {
      if (last && /[DR]/.test(keep)) continue;
      const idx = p.dice.map((d, i) => (d.fixed || keep.includes(id(d)) ? -1 : i)).filter(i => i >= 0), key = idx.join(); if (!idx.length || seen.has(key)) continue; seen.add(key);
      let v = 0; for (let n = 0; n < tries; n++) v += withGoal(s, p, p.dice.map((d, i) => (idx.includes(i) ? { f: pick.int(1, 6) } : d))) / tries;
      if (!best || v > best.v) best = { v, idx };
    }
    return best && best.v > withGoal(s, p, p.dice) + (last ? .1 : 1) ? best.idx : null;          // (the Energy it costs is worth about 1 Joy, except on the last day)
  }

  // does a parent who weighs only now and then do it this afternoon? (from what lies on the table, never from the game's own dice)
  const thinks = (s, p) => TL.random({ rng: TL.seedFrom(['weighs', s.round, s.turn, p.joy, p.energy, p.poop].join('/')) }).next();
  function afternoon(s, seat) {
    const p = s.players[seat], L = lv(s);
    for (let k = 0; k < L.rerolls && p.energy > L.reserve; k++) {
      let idx;
      if (L.tries) { idx = bestReroll(s, p, L.tries); if (!idx) break; } else {
        const kind = topKind(p.dice), keep = new Set(['P', kind]); if (p.poop > 2) keep.add('D'); if (p.energy <= 2) keep.add('R');
        idx = p.dice.map((d, i) => keep.has(id(d)) || d.fixed ? -1 : i).filter(i => i >= 0); if (idx.length < 2) break;
      }
      E.apply(s, { type: 'reroll', seat, dice: idx });
    }
    for (let b = 0; b < L.buys; b++) {
      let best = null;
      if (L.weighs >= 1 || (L.weighs && thinks(s, p) < L.weighs)) best = bestGoal(s, p, p.dice);
      else s.goalRow.forEach((gi, slot) => { if (gi == null) return; const g = D.goals[gi], ok = E.payment(p.dice, E.goalCost(g)); if (!ok) return; const v = g.type === 'Skill' ? 1.5 : g.joy; if (!best || v > best.v) best = { v, slot }; });
      if (!best) break; E.apply(s, { type: 'buy', seat, slot: best.slot });
    }
    E.apply(s, { type: 'finish', seat });
  }
  // One whole turn for a bot; returns the summary of it.
  function turn(s, seat) {
    morning(s, seat); E.apply(s, { type: 'toAfternoon', seat }); afternoon(s, seat); const sum = s.summary; return sum;
  }
  function playGame(s) {
    for (let g = 0; g < 5000 && s.phase !== 'over'; g++) { turn(s, s.turn); E.apply(s, { type: 'next', seat: s.turn }); }
    return s;
  }
  return { turn, playGame, morning, afternoon };
})();
