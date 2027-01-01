/* This Means WAR!: the computer players. They see only Engine.viewFor (their own cards, counts of everything else, and what lies
   open for both: the Fallen piles, the cards played).
   There is one best player, and the levels are that player made weaker by the dials in data.js (Patrick, January 1, 2027; engine/modules/rivals.js):
   `sensible` guards its flag, weighs each fight by how many cards are there and which cards of the other side have not fallen yet, answers a card with the
   cheapest one that beats it, and uses every faction's abilities. `careless` (sense below 1) does that for some of its moves, and the first thing that comes to
   mind for the others. `thoughtful` (ahead) deals the cards it cannot see at random, a number of times, and plays the likely moves out in its head
   (`ponder`): the one that comes out best is played. It never looks at the real ones.
   Nobody dithers: the longer a war lasts, the worse the odds they accept (`daring`), so it ends. */
const Bots = (() => {
  const E = Engine, D = GAME_DATA, CT = E.CT;
  const pick = (a, rng) => a[Math.floor((rng || Math.random)() * a.length)];
  const P = { flag0: 9, flag1: 6, flag2: 2, flagSafe: .6, near: 3, stack: .5, goalW: .15, atk: .5, atkS: 7, gflag: 6, gplus: 6, fear: 5, fearAt: .4, home: 12, keepSafe: .35, homeQ: 3, strike: 2, step: 1.2, fresh: 3 };
  const castles = v => Object.keys(v.castles), startsOf = p => E.map.starts[p];
  const best = (list, score) => { let b = null, bs = -Infinity; for (const x of list) { const n = score(x); if (n > bs) { bs = n; b = x; } } return b; };
  const sum = (list, f) => list.reduce((n, x) => n + f(x), 0);
  // what a card is worth in a war, by its strength (an Assassin more than its 1: it is what a Leader fears)
  const WORTH = [0, 1.5, 1.7, 2.1, 2.6, 3.3, 4.2, 5];
  const worth = (c, fac) => scale(WORTH, E.powerOf(c, fac));

  // what it brings to a fight (measured from thousands of fights between these computers: a Leader is worth three others)
  const FORCE = [0, 1.4, 1.1, 1.2, 1.3, 1.5, 2.3, 4];
  const scale = (list, p) => { const x = Math.max(0, Math.min(7, p)), i = Math.floor(x); return i >= 7 ? list[7] : list[i] + (list[i + 1] - list[i]) * (x - i); };
  const force = (c, fac) => scale(FORCE, E.powerOf(c, fac));

  // ---------------- what cannot be seen: every card of both decks that lies nowhere in view ----------------
  function hiddenCards(v) {
    const seen = {}, b = v.battle, see = c => { if (c) seen[c.id] = true; };
    v.hand.forEach(see); v.fallen[0].forEach(see); v.fallen[1].forEach(see); v.units.forEach(u => (u.cards || []).forEach(see));
    if (b) { b.mine.hand.forEach(see); b.mine.aside.forEach(see); see(b.played.mine); see(b.played.theirs); }
    const out = [[], []];
    [0, 1].forEach(p => {
      D.cards.forEach(c => { for (let i = 0; i < c.copies; i++) { const id = p + '-' + c.id + '-' + i; if (!seen[id]) out[p].push({ id, type: c.id, owner: p }); } });
      let left = v.dragons[p] - D.allies.filter(a => seen[p + '-dragon-' + a.id]).length;          // (dragons they drew, wherever those are)
      D.allies.forEach(a => { const id = p + '-dragon-' + a.id; if (!seen[id] && left > 0) { left--; out[p].push({ id, type: a.id, owner: p }); } });
    });
    return out;
  }
  // what the other side may hold: how much its average card is worth, and the cards themselves
  function theirs(v) { const pool = hiddenCards(v)[v.opp]; return { pool, mean: pool.length ? sum(pool, c => force(c, v.fac)) / pool.length : 1.7 }; }

  // the chance that these cards win a fight against n cards nobody has seen
  const odds = (v, cards, n, them) => 1 / (1 + Math.exp(n * them.mean - sum(cards, c => force(c, v.fac)) - .2));
  // a war that drags on is ended: from this turn on, worse and worse odds will do
  const daring = v => Math.max(0, v.turns - 24) * 0.02 + (v.deck[v.me] + v.hand.length === 0 ? 0.08 : 0);

  // ---------------- the board ----------------
  const flagCastle = v => castles(v).find(id => v.castles[id].mine && v.castles[id].flag);
  const at = (v, p, k) => v.units.filter(u => u.owner === p && u.at === k), count = list => sum(list, u => u.n);
  // where the enemy flag may be: their starting castles nobody has turned over
  const hunted = v => startsOf(v.opp).filter(id => !v.castles[id].revealed);
  // how many enemy cards could stand on this space at the end of their next turn
  const reach = new WeakMap();          // (worked out once for each view)
  function danger(v, k) {
    let x = reach.get(v); if (!x) {
      x = { n: {}, fresh: v.oppHand ? E.supplied(v, v.opp).map(id => E.castleHex[id]) : [] }; reach.set(v, x);
      for (const u of v.units) if (u.owner === v.opp && !u.shack) for (const w of [u.at].concat(E.reachable(v, u), E.tunnelTo(v, u))) x.n[w] = Math.max(x.n[w] || 0, u.n);
    }
    return Math.max(x.n[k] || 0, x.fresh.some(c => E.dist(c, k) <= D.rules.speed) ? Math.min(P.fresh, v.oppHand) : 0);
  }
  function targets(v, rng) {          // (equally good ones a little more or less, so nobody can count on which comes first)
    const flags = hunted(v), out = {}, r = rng || Math.random;
    castles(v).forEach(id => { const c = v.castles[id]; if (c.owner === v.me) return; out[E.castleHex[id]] = flags.includes(id) ? P.gflag + P.gplus / flags.length : c.owner === v.opp ? 2 : 2.5; out[E.castleHex[id]] *= .8 + r() * .4; });
    return out;
  }

  function deploy(v, rng) {
    const them = theirs(v), supply = v.supply, fc = flagCastle(v), fk = fc && E.castleHex[fc], goal = targets(v, rng);
    if (!supply.length) return null;
    
    // what is kept in the hand (one of each) comes out when the flag needs it
    const guard = fk ? [].concat(...at(v, v.me, fk).map(u => u.cards)) : [], foes = fk ? danger(v, fk) : 0, need = foes && (!guard.length || odds(v, guard, foes, them) < P.keepSafe), has = {};
    const card = best(v.hand.filter(c => { const k = !need && kept(v, c) && !has[c.type]; if (k) has[c.type] = true; return !k; }), c => worth(c, v.fac)); if (!card) return null;
    const dest = best(supply, id => {
      const k = E.castleHex[id], here = at(v, v.me, k), has = here.some(u => u.cards.some(c => c.type === card.type)), held = [].concat(...here.map(u => u.cards));
      let sc = has ? -6 : Math.min(3, held.length) * P.stack;
      const near = Math.min(...Object.keys(goal).map(g => E.dist(k, g) - goal[g] * P.goalW)); sc += P.near - near;
      const foe = danger(v, k);
      if (k === fk) sc += !held.length ? P.flag0 : foe && odds(v, held, foe, them) < P.flagSafe ? P.flag1 : held.length < 2 ? P.flag2 : -1;
      else if (foe && v.units.some(u => u.owner === v.opp && E.dist(u.at, k) <= 2)) sc += odds(v, held.concat(card), foe, them) > .5 ? 1.5 : -1;
      return sc;
    });
    return { type: 'deploy', card: card.id, castle: dest };
  }

  // every move worth a thought, with what it seems to be worth
  function moves(v, rng) {
    const them = theirs(v), goal = targets(v, rng), fc = flagCastle(v), fk = fc && E.castleHex[fc], dare = daring(v), out = [], dd = danger(v, fk || '0,0');
    const goals = Object.keys(goal).length, held = Object.keys(goal).map(g => [g, count(at(v, v.opp, g))]), foesAt = {}, matesAt = {}; for (const u of v.units) (l => (l[u.at] = l[u.at] || []).push(u))(u.owner === v.me ? matesAt : foesAt);
    for (const u of v.units) {
      if (u.owner !== v.me || u.acted || u.shack) continue;
      // the unit on the flag stays while anything could come for it (and somebody else may be there with it)
      const others = at(v, v.me, u.at).filter(x => x !== u), home = u.at === fk && !others.length, far = held.map(([g, n]) => [g, (n ? (1 - odds(v, u.cards, n, them)) * 2 : 0) - goal[g] * P.goalW]), near = k => { let m = 99; for (const [g, x] of far) m = Math.min(m, E.dist(k, g) + x); return m; }, stay = goals ? near(u.at) : 0;
      // Counter Summon and Telepathic Command reach adjacent units only: a unit that has one goes and stands beside an enemy
      const strikes = u.cards.some(c => { const ab = E.abOf(v, c); return ab === 'counter' || (ab === 'telepathy' && u.cards.length > 1); }), beside = k => v.units.some(x => x.owner === v.opp && E.dist(x.at, k) === 1);
      const ways = new Set(E.reachable(v, u).concat(E.tunnelTo(v, u), E.flyTo(v, u)));
      ways.forEach(k => {
        const n = foesAt[k] ? count(foesAt[k]) : 0, mates = matesAt[k] ? [].concat(...matesAt[k].filter(x => x !== u).map(x => x.cards)) : [], cards = mates.length ? u.cards.concat(mates.filter(c => !u.cards.some(x => x.type === c.type))) : u.cards;
        let sc = goals ? (stay - near(k)) * P.step : 0;
        if (n) { const p = odds(v, cards, n, them); if (p < P.atk - dare) return; sc = (p - P.atk + dare) * P.atkS + (goal[k] || 0) * p + n * .4; if (k === fk) sc += 9; }
        else if (goal[k]) sc += 2 + goal[k];
        else if (E.hexCastle[k] && k !== fk) sc -= .2;
        if (!n && mates.length) sc += (cards.length - u.cards.length) * .5 - (mates.length + u.cards.length - cards.length) * 1.6;          // together is stronger; two of the same send one away
        if (!n) { const foe = danger(v, k); if (foe) { const p = odds(v, cards, foe, them); if (p < P.fearAt) sc -= (P.fearAt - p) * P.fear * (goal[k] >= 6 ? .4 : 1) * Math.max(0, 1 - dare * 3); } }
        if (!n && strikes && !beside(u.at) && beside(k)) sc += P.strike;
        if (home) sc -= goal[k] >= 12 ? 0 : dd ? P.home - dare * 20 : P.homeQ - dare * 6;
        out.push({ sc, a: { type: 'move', unit: u.id, to: k } });
      });
    }
    return out.sort((x, y) => y.sc - x.sc);
  }
  function movement(v, rng) { const m = moves(v, rng)[0]; return m && m.sc > .15 ? m.a : { type: 'endMove' }; }

  // ---------------- abilities, on the board and from the hand ----------------
  // a card that does more in the hand than on the board, turn after turn, stays there
  function kept(v, c) {
    const ab = E.abOf(v, c); if (v.turns > 60) return false;
    return ab === 'dragons' ? v.dragons[v.me] < D.allies.length : ab === 'glimpse' ? v.deck[v.opp] > 1 : ab === 'resurrect' ? v.deck[v.me] > 0 || v.fallen[v.me].length > 0 : ab === 'rally' ? v.deck[v.me] > 0 : ab === 'darklord' ? v.deck[v.me] < 5 && v.fallen[v.me].length > 1 : ab === 'chaos' ? true : ab === 'precious' ? v.fallen[v.me].some(x => x.type === 'assassin') : false;
  }
  const COPY = { counter: 9, capture: 3, glimpse: 8, telepathy: 7, dragons: 8, resurrect: 6, darklord: 5, rally: 4, stun: 3, precious: 3, whisper: 2, allegiances: 5, outwit: 4, outsmart: 4, horde: 4, troll: 4, foresight: 2 };          // how much Ditto wants each ability
  const copyOf = (v, role) => COPY[((E.FAC[v.fac[v.opp]] || {}).play || {})[role]] || 0;
  function pushTo(v, from, x) { const [q, r] = E.parse(from), [a, b] = E.parse(x.at); return E.hk(a + a - q, b + b - r); }
  // pushing a unit off a castle it defends, or away from the flag
  function pushes(v, from, x) { const id = E.hexCastle[x.at], to = pushTo(v, from, x), fk = E.castleHex[flagCastle(v)]; return E.hexCastle[to] && v.castles[E.hexCastle[to]].owner === v.me ? -1 : id && v.castles[id].owner === v.opp ? 3 : fk && E.dist(to, fk) > E.dist(x.at, fk) && E.dist(x.at, fk) <= 2 ? 2 : 0; }
  function power(v) {
    for (const x of v.powers || []) {
      const ab = x.ability, go = { type: 'power', ability: ab, card: x.card }, u = x.unit && v.units.find(y => y.id === x.unit);
      if (['rally', 'precious', 'dragons', 'counter', 'telepathy', 'stun', 'chaos'].includes(ab)) return go;
      if (ab === 'resurrect' && v.fallen[v.me].some(c => worth(c, v.fac) > 2)) return go;
      if (ab === 'darklord' && (v.fallen[v.me].length > 2 || v.deck[v.me] < 3)) return go;
      if (ab === 'glimpse' && v.deck[v.opp] > 1) return go;
      if (ab === 'transform' && D.cards.some(c => copyOf(v, c.id) > 2)) return go;
      if (ab === 'blast' && v.units.some(y => y.owner === v.opp && E.dist(y.at, u.at) === 1 && E.map.hexSet[pushTo(v, u.at, y)] && pushes(v, u.at, y) > 0)) return go;
    }          // (the Spy Shack would cost its own unit; the All-Seeing Eye and the Spy Network only tell what it would not remember)
    return null;
  }
  const unitThreat = (v, id) => { const u = v.units.find(x => x.id === id), fk = E.castleHex[flagCastle(v)]; return u ? u.n + (fk ? 3 - E.dist(u.at, fk) : 0) + (E.hexCastle[u.at] ? 1.5 : 0) + Math.min(0, 3 - Math.min(9, ...v.units.filter(y => y.owner === v.me).map(y => E.dist(y.at, u.at)))) : 0; };
  function answer(v, rng) {
    const q = v.prompt, say = c => ({ type: 'answer', choice: c }), many = q.max > 1, faces = q.options.filter(o => o.card), strong = o => worth(o.card, v.fac), step = q.ab + '.' + q.step, b = v.battle;
    if (q.kind === 'look') return say('ok');
    if (q.kind === 'hex') {
      if (step === 'guardian.escape') return say(best(q.hexes, k => { const own = at(v, v.me, k); return -danger(v, k) + (own.length ? 2 : 0) + (E.hexCastle[k] ? 1 : 0); }));
      const fk = E.castleHex[flagCastle(v)] || q.hexes[0]; return say(best(q.hexes, k => E.dist(k, fk) - (E.hexCastle[k] ? 2 : 0) - at(v, v.opp, k).length * 3));
    }
    if (step === 'darklord.pick') return say(q.options.map(o => o.id));
    if (step === 'glimpse.deck') return say((q.options.find(o => o.id === v.opp) || q.options[0]).id);
    if (step === 'glimpse.keep') return say(best(faces, o => (o.card.owner === v.opp ? -1 : 1) * strong(o)).id);
    if (step === 'transform.role') return say(best(q.options, o => copyOf(v, o.id)).id);
    if (step === 'blast.unit') { const c = v.units.filter(u => u.owner === v.me && u.cards.some(x => E.abOf(v, x) === 'blast')); return say(best(q.options, o => { const x = v.units.find(u => u.id === o.unit); return Math.max(...c.filter(u => E.dist(u.at, x.at) === 1).map(u => pushes(v, u.at, x)), -2); }).id); }
    if (step === 'rq.psychic') return say('no');          // (the second to play sees the first card: that is worth more)
    if (step === 'rq.protector') return say(worth(b.played.mine, v.fac) > worth({ type: 'warrior', owner: v.me }, v.fac) ? 'yes' : 'no');
    if (step === 'rq.memory') return say('fallen');          // (a deck is never shuffled again: a card gone is gone)
    if (step === 'rq.fury') { const h = theirs(v).pool; return say(b.oppReady && chance(h, b.oppReady, c => c.type === 'assassin') < .3 ? 'yes' : 'no'); }
    if (step === 'chaos.swap1' || step === 'chaos.swap2') return say(pick(q.options, rng).id);
    if (q.options.some(o => o.id === 'yes')) return say('yes');
    if (faces.length) { const mine = faces[0].card.owner === v.me, list = faces.slice().sort((x, y) => strong(y) - strong(x)); return say(many ? list.slice(0, q.max).map(o => o.id) : mine || step !== 'x' ? list[0].id : list[0].id); }
    if (q.options.some(o => o.unit)) return say(best(q.options, o => unitThreat(v, o.unit)).id);
    return say(pick(q.options, rng).id);
  }

  // ---------------- a battle ----------------
  // the chance that n cards out of these hold one like this
  const chance = (pool, n, like) => { const k = pool.filter(like).length; let p = 1; for (let i = 0; i < n && pool.length > i; i++) p *= Math.max(0, (pool.length - k - i) / (pool.length - i)); return 1 - p; };
  // how strong a card of mine is if it is played now, with this power or none
  function might(v, c, pow) {
    const b = v.battle, ab = E.abOf(v, c), last = b.lastType[v.me]; let n = E.powerOf(c, v.fac) + (b.mod[c.id] || 0);
    if (pow === 'hyper') n += 2; else if (ab === 'hyper' && b.hyperDebt[v.me]) n -= 2; if (pow === 'mega') n += 4;
    if (ab === 'friendly2' && last === 'ranger') n += 1; if (ab === 'friendly3' && last === 'warrior') n += 1.5; return n;
  }
  const survives = (v, c, p) => { const ab = E.abOf(v, c), b = v.battle; return (ab === 'troll' && !b.used[p].troll) || (ab === 'gandalf' && !c.flip) || (ab === 'frodo' && !v.frodo[p]); };
  // what it is worth to put this card against that one
  function against(v, c, pow, foe) {
    const out = E.duel(c, foe, v.fac, might(v, c, pow), E.powerOf(foe, v.fac) + (v.battle.mod[foe.id] || 0)), w = worth(c, v.fac), f = worth(foe, v.fac) * (survives(v, foe, v.opp) ? .25 : 1), mine = survives(v, c, v.me) ? .3 : 1;
    const spent = w * .12 + (pow ? .3 : 0); return (out === 'a' ? f : out === 'both' ? f - w * mine : -w * mine) - spent + (out === 'a' && E.abOf(v, c) === 'capture' && !v.battle.used[v.me].capture ? f * .6 : 0);
  }
  const usable = v => { const h = v.battle.mine.hand, free = h.filter(c => !c.stun); return free.length ? free : h; };
  // each card with each power it can be played with
  const plays = v => usable(v).flatMap(c => [undefined].concat((v.battle.flags || []).filter(f => f.card === c.id).map(f => f.ability)).map(pow => ({ c, pow })));
  function lead(v) {
    const b = v.battle, pool = theirs(v).pool, known = b.known || [], n = Math.max(0, b.oppReady - known.length), idol = b.idol.ok && !b.idol.spent, types = {}; pool.concat(known).forEach(c => { types[c.type] = c; });
    const list = plays(v).flatMap(({ c, pow }) => (idol ? [false, true] : [false]).map(safe => {
      const m = might(v, c, pow), w = worth(c, v.fac), beaten = [], equal = [];
      for (const t in types) { const o = E.duel(c, types[t], v.fac, m, E.powerOf(types[t], v.fac)); if (o === 'b') beaten.push(t); else if (o === 'both') equal.push(t); }
      const has = l => (known.some(x => l.includes(x.type)) ? 1 : chance(pool, n, x => l.includes(x.type))), lose = has(beaten), tie = (1 - lose) * has(equal), win = 1 - lose - tie, spared = safe || pow === 'rest' ? 0 : survives(v, c, v.me) ? .3 : 1;
      return { c, pow, safe, sc: win * 1.6 - lose * w * spared + tie * (w - w * spared) * .5 - (pow ? .15 : 0) - (safe ? .5 : 0) };
    }));
    return best(list, x => x.sc);
  }
  const RETREAT = 1;
  function fight(v, rng) {
    const b = v.battle, foe = b.played.theirs;
    if (b.stage === 'guess') { const pool = theirs(v).pool, n = {}; pool.forEach(c => { if (CT[c.type].ally) return; n[c.type] = (n[c.type] || 0) + 1; }); const most = Math.max(0, ...Object.values(n)), l = E.ROLES.filter(r => (n[r] || 0) === most); return { type: 'guess', role: pick(l, rng) }; }
    if (b.stage === 'swap') {
      if (b.swapKind === 'arya') { const ar = b.mine.hand.find(c => E.abOf(v, c) === 'arya'); return { type: 'swap', card: ar && (!foe || E.duel(b.played.mine, foe, v.fac, might(v, b.played.mine), E.powerOf(foe, v.fac) + (b.mod[foe.id] || 0)) !== 'a') ? ar.id : null }; }
      if (!foe) return { type: 'swap', card: null }; const c = best(b.mine.hand, x => against(v, x, null, foe)); return { type: 'swap', card: c && against(v, c, null, foe) > against(v, b.played.mine, null, foe) ? c.id : null };
    }
    if (b.stage === 'second' && foe) {
      const p = best(plays(v), x => against(v, x.c, x.pow, foe));
      if (RETREAT && b.retreat && b.retreat.length && against(v, p.c, p.pow, foe) < 0) return { type: 'retreat', to: best(b.retreat, k => -danger(v, k) + (E.hexCastle[k] ? 1 : 0)) };          // save its last card rather than lose it
      return { type: 'play', card: p.c.id, power: p.pow };
    }
    const l = lead(v); return { type: 'play', card: l.c.id, power: l.pow, idol: b.idol.ok ? (l.safe ? 'idol' : 'noidol') : undefined };
  }
  function starts(v) {
    const b = v.battle, n = b.mine.hand.length, home = E.hexCastle[b.hex] === flagCastle(v);
    for (const x of b.abil) {
      const go = { type: 'ability', ability: x.ability, card: x.card, unit: x.units ? x.units[0] : undefined }, u = x.units && x.units.map(id => v.units.find(y => y.id === id));
      if (x.ability === 'network') continue;
      if (x.ability === 'whisper' && b.oppReady < 2) continue;
      if (x.ability === 'guardian' && (n === 1 ? home : n < b.oppReady + 1 && home)) continue;
      if (x.ability === 'blindsided') { const s = u.find(y => y.n > 1 || y.at !== E.castleHex[flagCastle(v)]); if (!s) continue; go.unit = s.id; }
      return go;
    }
    return { type: 'ready' };
  }
  const loses = (v, n) => v.hand.slice().sort((a, b) => worth(a, v.fac) + (kept(v, a) ? 3 : 0) - worth(b, v.fac) - (kept(v, b) ? 3 : 0)).slice(0, n).map(c => c.id);

  // ---------------- one sensible move ----------------
  function sensible(v, rng) {
    if (v.prompt && !v.prompt.waiting) return answer(v, rng);
    if (v.step === 'flag') return { type: 'flag', castle: pick(startsOf(v.me), rng) };
    if (v.step === 'discard') return { type: 'discard', cards: loses(v, v.hand.length - D.rules.handMax) };
    if (v.step === 'play') return power(v) || deploy(v, rng) || movement(v, rng);
    if (v.battle.stage === 'result') return { type: 'continue' };
    if (v.battle.stage === 'start') return starts(v);
    return fight(v, rng);
  }

  // ---------------- sometimes the sensible move, else the first that comes to mind ----------------
  function careless(v, rng, sense) {
    const r = rng || Math.random, b = v.battle, a = sensible(v, r);
    if (v.prompt || r() < sense) return a;
    if (a.type === 'power') return deploy(v, r) || movement(v, r);          // (an ability forgotten)
    if (a.type === 'deploy') return { type: 'deploy', card: pick(v.hand, r).id, castle: pick(v.supply, r) };
    if (a.type === 'move') return r() < .25 - daring(v) ? { type: 'endMove' } : (pick(moves(v, r).filter(m => m.sc > -1).slice(0, 6), r) || { a }).a;
    if (a.type === 'play') return { type: 'play', card: pick(usable(v), r).id, idol: b.idol.ok ? 'noidol' : undefined };
    if (a.type === 'guess') return { type: 'guess', role: pick(E.ROLES, r) };
    return a;
  }

  // ---------------- the same moves, played out in its head first ----------------
  const shuffled = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const own = c => Object.assign({}, c);
  // a whole game that could be the real one: what is seen stands where it is, what is not is dealt at random
  function imagine(v, r) {
    const me = v.me, o = v.opp, b = v.battle, hid = hiddenCards(v), mine = shuffled(hid[me], r), deckMine = mine.splice(0, v.deck[me]), pool = shuffled(hid[o].concat(mine), r);
    const deal = (n, held) => { const out = [], has = {}; (held || []).forEach(c => { has[c.type] = true; }); for (let i = 0; i < n && pool.length; i++) { let k = pool.findIndex(c => !has[c.type]); if (k < 0) k = 0; const c = pool.splice(k, 1)[0]; has[c.type] = true; out.push(own(c)); } return out; };
    const s = { v: 2, map: v.map, fac: v.fac, rng: Math.floor(r() * 4294967296) | 0, first: v.first, cur: v.cur, step: v.step, flagQueue: [], castles: {}, decks: [[], []], fallen: v.fallen.map(l => l.map(own)), hands: [[], []], units: [], uid: 1000, reveals: [], revealN: 0, outcomes: [], undo: [], prompt: null, usedAt: {}, frodo: v.frodo.slice(), dragons: v.dragons.map(n => D.allies.slice(0, n).map(a => a.id)), winner: null, battle: null, pending: [], notice: '', turns: v.turns };
    const flags = shuffled(hunted(v).slice(), r);
    castles(v).forEach(id => { const c = v.castles[id]; s.castles[id] = { owner: c.owner, flagOf: c.mine && c.flag ? me : id === flags[0] ? o : null, revealed: c.revealed }; });
    if (b) {
      const known = (b.known || []).map(own), seen = known.concat(b.played.theirs ? [b.played.theirs] : []), side = [null, null], played = [null, null]; known.forEach(c => { const i = pool.findIndex(x => x.id === c.id); if (i >= 0) pool.splice(i, 1); });
      side[me] = { hand: b.mine.hand.map(own), aside: b.mine.aside.map(own) }; const hand = known.concat(deal(b.oppReady - known.length, seen)); side[o] = { hand, aside: deal(b.oppAside, seen.concat(hand)) };
      played[me] = b.played.mine ? own(b.played.mine) : null; played[o] = b.played.theirs ? own(b.played.theirs) : b.played.theirsHidden ? deal(1, hand)[0] || null : null;
      const idol = [null, null], spent = [false, false]; idol[me] = b.idol.mine; idol[o] = b.idol.theirs ? (r() < .5 ? 'idol' : 'noidol') : null; spent[me] = b.idol.spent; spent[o] = idol[o] === 'idol';
      s.battle = { hex: b.hex, att: b.att, def: b.def, stage: b.stage, first: b.first, played, result: null, rounds: b.rounds, side, mod: own(b.mod), hyperDebt: b.hyperDebt.slice(), lastType: b.lastType.slice(), known: [[], []], rq: [], swapQ: [], keep: [null, null], restPlayed: [false, false], fx: [[], []], back: [false, false], outwit: null, guessFrom: null, swapKind: null, swapOut: [], sizes: [1, 1], ready: b.ready.slice(), used: b.used.map(own), notes: [], idolPlayed: idol, idolSpent: spent, saved: [false, false], dies: [false, false], blind: false, swapBy: null, seq: 0 };
    }
    s.units = v.units.map(u => ({ id: u.id, owner: u.owner, at: u.at, acted: u.acted, shack: u.shack || undefined, cards: u.cards ? u.cards.map(own) : deal(u.n) })).filter(u => u.cards.length);
    if (b) s.pending = [...new Set(s.units.filter(u => u.owner === v.cur && s.units.some(x => x.at === u.at && x.owner !== v.cur)).map(u => u.at))];
    s.hands[me] = v.hand.map(own); s.decks[me] = deckMine.map(own); s.hands[o] = pool.splice(0, v.oppHand).map(own); s.decks[o] = pool.map(own);
    return s;
  }
  // what a side sees of an imagined game (as Engine.viewFor, without the copying)
  function glance(s, p) {
    const o = 1 - p, b = s.battle, cs = {}; for (const id in s.castles) { const c = s.castles[id]; cs[id] = { owner: c.owner, mine: c.flagOf === p, flag: c.revealed ? c.flagOf != null : c.flagOf === p, revealed: c.revealed }; }
    const v = { me: p, opp: o, dragons: s.dragons.map(l => l.length), frodo: s.frodo, prompt: s.prompt, fac: s.fac, step: s.step, cur: s.cur, first: s.first, turns: s.turns, map: s.map, hand: s.hands[p], oppHand: s.hands[o].length, deck: [s.decks[0].length, s.decks[1].length], fallen: s.fallen, castles: cs, units: s.units.map(u => ({ id: u.id, owner: u.owner, at: u.at, acted: u.acted, shack: u.shack, n: u.cards.length, cards: u.owner === p ? u.cards : null })), battle: null };
    if (s.step === 'play') { v.supply = E.supplied(s, p); v.powers = E.powersFor(s, p); }
    if (b) {
      const lead = b.first === p, down = b.blind || b.stage === 'guess', th = b.played[o];
      v.battle = { hex: b.hex, att: b.att, stage: b.stage, first: b.first, played: { mine: b.played[p], theirs: down && b.stage !== 'swap' ? null : th }, mod: b.mod, lastType: b.lastType, used: b.used, hyperDebt: b.hyperDebt, known: b.side[o].hand.filter(c => b.known[p].includes(c.id)), idol: { ok: E.idolOK(s, p), spent: b.idolSpent[p] }, retreat: E.retreatSpots(s, p), swapKind: b.swapKind, flags: b.stage === 'first' || b.stage === 'second' ? E.playFlags(s, p) : [], abil: b.stage === 'start' ? E.startAbilities(s, p) : [], mine: b.side[p], oppReady: b.side[o].hand.length, oppAside: b.side[o].aside.length, lead };
    }
    return v;
  }
  // how a side stands: its cards, its castles, the castles that may still hide each flag
  function standing(s, p) {
    if (s.step === 'over') return s.winner === p ? 1 : s.winner < 0 ? .3 : 0;
    let n = 0; const o = 1 - p, all = q => [].concat(...s.units.filter(u => u.owner === q).map(u => u.cards));
    for (const [q, sign] of [[p, 1], [o, -1]]) { n += sign * (sum(all(q), c => force(c, s.fac)) * .32 + sum(s.hands[q], c => force(c, s.fac)) * .3 + sum(s.decks[q], c => force(c, s.fac)) * .22); for (const id in s.castles) if (s.castles[id].owner === q) n += sign * .25; n -= sign * startsOf(q).filter(id => s.castles[id].revealed).length * .35; }
    return 1 / (1 + Math.exp(-n * .8)) * .9 + .05;
  }
  function playOut(s, a, p, r, turns) {
    const end = s.turns + turns; if (!E.think(s, a).ok) return -1;
    for (let k = 0; k < 400 && s.step !== 'over' && s.turns < end; k++) { const q = E.actor(s); if (q == null || !E.think(s, sensible(glance(s, q), r)).ok) break; }
    return standing(s, p);
  }
  // the best of these moves: each is played out on the same imagined games, and the worse half is dropped as it goes
  function ponder(v, list, rng, H) {
    const r = rng || Math.random; let field = list.map(a => ({ a, n: 0, sc: 0 }));
    for (let round = 0; round < H.rounds && field.length > 1; round++) {
      for (let i = 0; i < H.deals; i++) { const s = JSON.stringify(imagine(v, r)), seed = Math.floor(r() * 4294967296); for (const x of field) { let z = seed; x.sc += playOut(JSON.parse(s), x.a, v.me, () => { z = (z + 0x6D2B79F5) >>> 0; let t = Math.imul(z ^ (z >>> 15), z | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, H.turns); x.n++; } }
      field.sort((x, y) => y.sc / y.n - x.sc / x.n); field = field.slice(0, Math.ceil(field.length / 2));
    }
    return field[0].a;
  }
  function thoughtful(v, rng, d) {
    const first = sensible(v, rng), list = [first], add = a => { if (a && !list.some(x => JSON.stringify(x) === JSON.stringify(a))) list.push(a); };
    if (v.prompt || v.step === 'flag' || v.step === 'discard' || first.type === 'power' || (v.battle && (v.battle.stage !== 'first' && v.battle.stage !== 'second' || v.battle.blind))) return first;
    if (v.step === 'play') {
      const ms = moves(v, rng).filter(m => m.sc > -4).slice(0, first.type === 'deploy' ? 2 : 6);
      if (first.type === 'deploy') { v.supply.forEach(id => add({ type: 'deploy', card: first.card, castle: id })); const c = v.hand.filter(c => c.id !== first.card).slice(0, 2); c.forEach(x => add({ type: 'deploy', card: x.id, castle: first.castle })); }
      ms.forEach(m => add(m.a)); add({ type: 'endMove' });
    } else { plays(v).forEach(x => add({ type: 'play', card: x.c.id, power: x.pow, idol: v.battle.idol.ok ? 'noidol' : undefined })); (v.battle.retreat || []).slice(0, 1).forEach(k => add({ type: 'retreat', to: k })); }
    return list.length > 1 ? ponder(v, list, rng, d) : first;
  }

  // ---------------- who plays: the library's five levels (engine/modules/rivals.js) and the campaign ----------------
  const sideOf = (s, seat) => (s.mode === 'ai' && s.human !== undefined ? (seat ? 1 - s.human : s.human) : seat);
  const Rivals = TL.rivals.make({
    dials: D.dials, beginner: D.beginner,
    // no characters: the other side is its faction ("the factions are the characters")
    as: (v, seat) => { const f = v.g && Engine.FAC[v.g.fac[sideOf(v, seat)]]; return f && { name: f.name, what: f.universe }; },
    skills: [{ name: 'Focus', of: d => d.sense }, { name: 'Planning', of: d => (d.ahead ? .5 + d.ahead * .5 : d.sense * .4) }],
  });
  // the campaign's levels, from data.js and the factions that are offered: { id, name, level, map, you, they (left out: drawn), needs or any: what opens it }
  const campaign = (() => {
    const C = D.campaign, F = Engine.offered.filter(f => !f.basic).map(f => f.id), against = id => (D.sets.map(x => x.sides).find(x => x.includes(id)) || []).find(x => x !== id && F.includes(x)), last = C.steps[C.steps.length - 1];
    return [{ id: 'basics', name: 'The basics', level: C.basics.level, map: C.basics.map, you: C.basics.faction, they: C.basics.faction }].concat(
      F.flatMap(f => C.steps.map((level, i) => ({ id: f + '-' + level, name: Engine.FAC[f].name, level, you: f, they: against(f), needs: [i ? f + '-' + C.steps[i - 1] : 'basics'] }))),
      { id: 'finale', name: 'The last battle', level: C.finale.level, any: F.map(f => f + '-' + last) });
  })();
  // one move, played by these dials (the best player that never looks ahead, without any)
  function nextAction(v, rng, d = {}) {
    if (d.sense < 1) return careless(v, rng, d.sense);
    return d.ahead && (d.ahead >= 1 || (rng || Math.random)() < d.ahead) ? thoughtful(v, rng, d) : sensible(v, rng);
  }
  return { P, Rivals, campaign, sideOf, nextAction };
})();
