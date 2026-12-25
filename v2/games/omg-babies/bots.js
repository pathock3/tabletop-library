/* OMG Babies!: the computer players. It started as version 1's script; this copy is version 2's own now, so change it here. */
// Computer parents: they play a whole turn with the same actions as a person.
const Bots = (() => {
  const D = GAME_DATA, E = Engine, R = D.rules;
  const lv = s => D.ai.levels[s.cfg.level] || D.ai.levels.normal;
  // the kind (Learn / Move / Social) a hand of dice is closest to a big set of
  const topKind = (dice) => { const c = E.countsOf(dice); return ['L', 'M', 'S'].sort((a, b) => c[b] - c[a])[0]; };
  function morning(s, seat) {
    const p = s.players[seat], L = lv(s);
    while (E.home(p).length < L.babies && p.energy > L.reserve && s.babyDeck.length) E.apply(s, { type: 'newBaby', seat });
    // too much poop and several babies: put the extras in daycare for a round
    if (p.poop >= 8 && E.home(p).length > 1 && p.energy > L.reserve) { const idx = p.babies.map((b, i) => b.up ? i : -1).filter(i => i >= 0).slice(1); E.apply(s, { type: 'daycare', seat, babies: idx }); }
    else if (E.home(p).length === 0 && p.babies.length && p.energy > 0) E.apply(s, { type: 'daycare', seat, babies: p.babies.map((b, i) => i) });
  }
  function afternoon(s, seat) {
    const p = s.players[seat], L = lv(s);
    for (let k = 0; k < L.rerolls && p.energy > L.reserve; k++) {
      const kind = topKind(p.dice), keep = new Set(['P', kind]); if (p.poop > 2) keep.add('D'); if (p.energy <= 2) keep.add('R');
      const idx = p.dice.map((d, i) => keep.has(D.faces[d.f - 1].id) || d.fixed ? -1 : i).filter(i => i >= 0); if (idx.length < 2) break; E.apply(s, { type: 'reroll', seat, dice: idx });
    }
    for (let b = 0; b < L.buys; b++) {
      let best = null; s.goalRow.forEach((gi, slot) => { if (gi == null) return; const g = D.goals[gi], ok = E.payment(p.dice, E.goalCost(g)); if (!ok) return; const v = g.type === 'Skill' ? 1.5 : g.joy; if (!best || v > best.v) best = { v, slot }; });
      if (!best || best.v < 1) break; E.apply(s, { type: 'buy', seat, slot: best.slot });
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
