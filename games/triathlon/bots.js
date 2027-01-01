/* Triathlon: the computer players. They choose from Engine.viewFor (never anybody's hidden cards) and play with the same actions as a person. */
const Bots = (() => {
  const D = GAME_DATA, E = Engine, R = D.rules;
  const level = g => D.ai.levels[g.cfg.level] || D.ai.levels.normal;
  const sum = (c, k) => (c.fx || []).filter(f => f.do === k).reduce((t, f) => t + (f.n || 1), 0);
  // how good a card is to own: its distance as a share of each leg's base, and what it does
  const own = c => c.dist.reduce((t, d, k) => t + d / R.base[k], 0) * 3 + sum(c, 'speed') * D.ai.speedToken - sum(c, 'fatigue') * D.ai.fatigueToken + (sum(c, 'half') + sum(c, 'finish')) * D.ai.half + (c.fx || []).filter(f => !['speed', 'fatigue'].includes(f.do)).length * D.ai.attack / 2;
  // how good it is to play now, in shares of a sprint-size step
  function now(v, p, uid, saves, take) {
    const c = E.card(uid), left = E.course(v).dist[p.leg] - p.dist, d = take ? 0 : E.worth(v, p, uid), step = R.base[p.leg] / 5, use = Math.min(d, left) / step, waste = Math.max(0, d - left) / step;
    let x = use - waste * 0.3 * saves + (d >= left ? 1 : 0);
    x += saves * (sum(c, 'speed') * D.ai.speedToken - sum(c, 'fatigue') * D.ai.fatigueToken + Math.min(p.fatigue, sum(c, 'rest')) * D.ai.fatigueToken);
    if (take) x += E.instead(v, p, uid) * D.ai.speedToken;
    for (const f of c.fx || []) if (['trim', 'slowLeader', 'top', 'again', 'sap', 'tire', 'steal', 'redraw', 'swap'].includes(f.do) && (f.if !== 'behind' || E.behind(v, p))) x += D.ai.attack * saves;
    return x;
  }
  const best = (list, score) => list.reduce((b, x) => { const s = score(x); return !b || s > b.s ? { x, s } : b; }, null);
  // the next action of a computer player, from its own view
  function decide(v, seat, rand) {
    const p = v.players[seat], L = level(v), fuzz = () => (rand() - 0.5) * 2 * L.noise;
    if (v.phase === 'course') { const by = [0, 1, 2].sort((a, b) => E.raceCard(v, v.offer.cards[a]).mult - E.raceCard(v, v.offer.cards[b]).mult); return { type: 'course', order: rand() < 0.5 ? by : [by[1], by[0], by[2]] }; }
    if (v.phase === 'train') {
      if (p.offer) return { type: 'keep', i: best(p.offer.map((_, i) => i), i => own(E.card(p.offer[i])) + fuzz()).x };
      return { type: 'ready' };
    }
    if (p.choice) return { type: 'keepSpeed', i: best(p.choice.map((_, i) => i), i => own(E.card(p.choice[i])) + fuzz()).x };
    if (E.canBuy(v, p)) return { type: 'buy' };
    const options = p.hand.map(c => ({ type: 'play', card: c })).concat(p.more ? [] : p.held.map(c => ({ type: 'speed', card: c })));
    for (const o of options.slice()) if (E.instead(v, p, o.card)) options.push(Object.assign({ take: 'speed' }, o));
    if (!options.length || (!p.more && p.fatigue >= R.fatiguePer * 2 && L.saves)) return { type: p.more ? 'endTurn' : 'rest' };
    const a = best(options, o => now(v, p, o.card, L.saves, o.take) + fuzz()).x, t = E.targets(v, p, a.card);
    if (t.length) a.target = t.slice().sort((x, y) => v.players[y].leg - v.players[x].leg || v.players[y].dist - v.players[x].dist)[0];
    return a;
  }
  // computer players act until it is a person's move
  function run(g) {
    const rand = () => TL.random(g).next();
    for (let k = 0; k < 20000; k++) {
      const seat = E.active(g).find(i => !g.players[i].human); if (seat === undefined) return g;
      const a = Object.assign({ seat }, decide(E.viewFor(g, seat), seat, rand)), r = E.apply(g, a);
      if (!r.ok) throw new Error('Triathlon: a computer player tried ' + JSON.stringify(a) + ': ' + r.error);
      if (g.players.every(p => !p.human) && g.phase === 'over') return g;
    }
    throw new Error('Triathlon: the computer players never finished');
  }
  return { decide, run, own };
})();
