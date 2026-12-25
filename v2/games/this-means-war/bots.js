/* This Means WAR!: the computer players. It started as version 1's script; this copy is version 2's own now, so change it here. */
// ---- THE COMPUTER PLAYER: sees only Engine.viewFor (its own cards, counts of everything else) ----
const Bots = (() => {
  const E = Engine, CT = E.CT;
  const pick = (a, rng) => a[Math.floor((rng || Math.random)() * a.length)];
  const castles = v => Object.keys(v.castles);
  const mineCastles = v => castles(v).filter(id => v.castles[id].owner === v.me);
  const flagCastle = v => castles(v).find(id => v.castles[id].mine && v.castles[id].flag);

  function targetFor(v, at) {
    let best = null, bd = 99;
    castles(v).forEach(id => {
      const c = v.castles[id]; if (c.owner === v.me) return;
      const d = E.dist(at, E.castleHex[id]) - (c.owner === v.opp ? 0.5 : 0);
      if (d < bd) { bd = d; best = E.castleHex[id]; }
    });
    return best;
  }

  function deploy(v) {
    const card = v.hand.slice().sort((a, b) => E.powerOf(b, v.fac) - E.powerOf(a, v.fac))[0];
    const fc = flagCastle(v);
    const score = id => {
      const k = E.castleHex[id], here = v.units.filter(u => u.owner === v.me && u.at === k);
      const has = here.some(u => u.cards && u.cards.some(c => c.type === card.type));
      let sc = has ? -10 : 0;
      if (id === fc) { const n = here.reduce((t, u) => t + u.n, 0); sc += n < 3 ? 6 - n : -2; }
      else { const t = targetFor(v, k); sc += t ? 4 - E.dist(k, t) : 0; }
      return sc;
    };
    const dest = (v.supply || mineCastles(v)).slice().sort((a, b) => score(b) - score(a))[0];
    return { type: 'deploy', card: card.id, castle: dest };
  }

  function movement(v) {
    const fc = flagCastle(v), fk = fc && E.castleHex[fc];
    const home = v.units.filter(u => u.owner === v.me && u.at === fk).sort((a, b) => b.n - a.n)[0];
    for (const u of v.units.filter(x => x.owner === v.me && !x.acted && x !== home)) {
      const target = targetFor(v, u.at); if (!target) continue;
      let best = null, bd = E.dist(u.at, target);
      E.reachable(v, u).forEach(k => {
        const foe = v.units.filter(x => x.owner !== v.me && x.at === k).reduce((t, x) => t + x.n, 0);
        if (foe && foe > u.n + 1) return;
        const d = E.dist(k, target) - (foe ? 0.25 : 0);
        if (d < bd) { bd = d; best = k; }
      });
      if (best) return { type: 'move', unit: u.id, to: best };
    }
    return { type: 'endMove' };
  }

  // does card c beat card d (a card put forward by the other side)?
  

  // answering a question the game asks: a sensible random choice
  function answerFor(pr, rng) {
    const r = rng || Math.random;
    if (pr.kind === 'look') return { type: 'answer', choice: 'ok' };
    if (pr.kind === 'hex') return { type: 'answer', choice: pick(pr.hexes, rng) };
    const yes = pr.options.find(o => o.id === 'yes'); if (yes) return { type: 'answer', choice: r() < .75 ? 'yes' : pr.options[pr.options.length - 1].id };
    const n = pr.max > 1 ? Math.max(pr.min, 1 + Math.floor(r() * pr.max)) : 1, ids = pr.options.map(o => o.id), out = [];
    while (out.length < n && ids.length) out.push(ids.splice(Math.floor(r() * ids.length), 1)[0]);
    return { type: 'answer', choice: pr.max > 1 ? out : out[0] };
  }
  const NOBOT = ['shack', 'shacklook'];          // powers the computer does not use (they would wreck its own units)
  function nextAction(v, rng) {
    if (v.prompt && !v.prompt.waiting) return answerFor(v.prompt, rng);
    if (v.step === 'flag') return { type: 'flag', castle: pick(mineCastles(v), rng) };
    if (v.step === 'discard') { const out = v.hand.slice().sort((a, b) => E.powerOf(a, v.fac) - E.powerOf(b, v.fac)).slice(0, v.hand.length - 7).map(c => c.id); return { type: 'discard', cards: out }; }
    if (v.step === 'play') { const ps = (v.powers || []).filter(x => NOBOT.indexOf(x.ability) < 0); if (ps.length && (rng || Math.random)() < .5) { const x = pick(ps, rng); return { type: 'power', ability: x.ability, card: x.card }; } return v.hand.length ? deploy(v) : movement(v); }
    const b = v.battle, hand = b.mine.hand.slice().sort((x, y) => E.powerOf(x, v.fac) - E.powerOf(y, v.fac));
    if (b.stage === 'result') return { type: 'continue' };
    if (b.stage === 'start') { const ab = b.abil[0]; return ab ? { type: 'ability', ability: ab.ability, card: ab.card, unit: ab.units ? ab.units[0] : undefined } : { type: 'ready' }; }
    if (b.stage === 'guess') return { type: 'guess', role: pick(E.ROLES, rng) };
    if (b.stage === 'swap') { const ar = b.swapKind === 'arya' ? hand.find(c => E.abOf(v, c) === 'arya') : null; return { type: 'swap', card: ar ? ar.id : null }; }
    const idol = b.idol.ok ? (!b.idol.spent && (rng || Math.random)() < .5 ? 'idol' : 'noidol') : undefined;
    if (b.retreat && b.retreat.length && b.stage === 'second' && b.played.theirs && E.duel(hand[0], b.played.theirs, v.fac) !== 'a') return { type: 'retreat', to: b.retreat[0] };          // save its last card rather than lose it
    if (b.stage === 'second' && b.played.theirs) {
      const win = hand.filter(c => E.duel(c, b.played.theirs, v.fac) === 'a');
      const okc = c => !c.stun || hand.every(x => x.stun), pc = win.find(okc) || hand.find(okc) || hand[0], fl2 = (b.flags || []).find(x => x.card === pc.id); return { type: 'play', card: pc.id, power: fl2 ? fl2.ability : undefined };
    }
    const free = hand.filter(c => !c.stun), chosen = pick(free.length ? free : hand, rng), fl = (b.flags || []).find(x => x.card === chosen.id);
    return { type: 'play', card: chosen.id, idol, power: fl && (rng || Math.random)() < .6 ? fl.ability : undefined };
  }
  return { nextAction };
})();
