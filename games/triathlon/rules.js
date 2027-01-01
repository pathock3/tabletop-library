/* =====================================================================
   Triathlon: the rules (no screen, no clock). Engine.newGame, Engine.apply(g, action), Engine.viewFor(g, seat).
   Phases: course (the last racer lays out a randomized race) → train (everyone at once: keep one of three, tier by tier, then
   choose the race deck) → race (turns) → results → … → over.
   A card in play is 'id#copy'. Actions are all-or-nothing through TL.apply; here they answer { ok, error }.
   ===================================================================== */
const Engine = (() => {
  const D = GAME_DATA, R = D.rules, LEGS = D.legs.length, Rivals = TL.rivals.make({ levels: 3, dials: D.ai.dials, beginner: D.ai.beginner });

  // ---------------- the cards ----------------
  const REAL = typeof TRIATHLON_CARDS === 'undefined' ? null : TRIATHLON_CARDS, STAND = typeof TRIATHLON_STANDINS === 'undefined' ? null : TRIATHLON_STANDINS;
  const setOf = standIns => (standIns ? STAND : REAL);
  const byId = {};
  for (const set of [REAL, STAND]) if (set) { for (const c of set.deck) byId[c.id] = c; for (const c of set.speed) byId[c.id] = Object.assign({ speed: true }, c); }
  const card = uid => byId[String(uid).split('#')[0]];
  // what is still missing from a set of cards, in words (an empty list: the game can be played)
  function missing(set) {
    const out = []; if (!set) return ['the cards'];
    if (![0].concat(R.trainTiers).every(t => set.deck.some(c => c.tier === t))) out.push('deck cards');
    if (!set.speed.length) out.push('speed cards');
    if (!Object.keys(set.circuits).length) out.push('circuit cards');
    if (set.randomRaces.length < LEGS) out.push('random race cards');
    if (Object.values(set.circuits).some(l => l.some(k => !D.races[k].dist && !set.distances[k]))) out.push('race distances');
    return out;
  }
  const ready = standIns => !missing(setOf(standIns)).length;

  // ---------------- setting up ----------------
  const clamp = (v, [lo, hi], d) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, Math.round(+v))) : d);
  function cleanSettings(x) {
    const d = D.defaults, o = Object.assign({}, d, x || {});
    return { bots: clamp(o.bots, D.limits.bots, d.bots), level: Rivals.level(o.level), races: clamp(o.races, D.limits.races, d.races),
      circuit: o.circuit === 'random' ? 'random' : 'set', start: D.starts[o.start] ? o.start : d.start, teach: o.teach !== false };
  }
  const rnd = g => TL.random(g);
  function race(set, key) { const r = D.races[key]; return { key, name: r.name, mult: r.mult, dist: (set.distances[key] || r.dist).slice() }; }
  function newGame(o) {
    const cfg = cleanSettings(o.settings), standIns = !!o.standIns, set = setOf(standIns); cfg.standIns = standIns;
    if (missing(set).length) throw new Error('Triathlon is missing its cards: ' + missing(set).join(', '));
    const g = { v: 1, cfg, rng: (o.seed >>> 0) | 0, n: cfg.bots + 1, tiers: {}, tierOut: {}, speedDeck: [], speedOut: [], players: [], race: 0, courses: [], order: [], turn: 0, phase: 'race', offer: null, clock: 0, shown: 0, winners: null };
    const humans = o.humans || [0], copies = (c, sets) => Array.from({ length: c.count * sets }, (_, k) => c.id + '#' + (k + 1));
    // as many whole sets of a tier as the circuit can need: what is dealt, what is kept in every training, and the cards everybody looks at in the last one
    const starts = D.starts[cfg.start], trainings = cfg.races - (starts.trainFirst ? 0 : 1), decks = {};
    for (const c of set.deck) if (!c.players || g.n >= c.players) (decks[c.tier] = decks[c.tier] || []).push(c);
    for (const t of Object.keys(decks)) { const need = g.n * ((starts.cards[t] || 0) + (R.trainTiers.includes(+t) && trainings ? trainings - 1 + R.trainOffer : 0)), one = decks[t].reduce((n, c) => n + c.count, 0), sets = Math.max(R.copies[t] || 1, Math.ceil(need / one)); g.tiers[t] = [].concat(...decks[t].map(c => copies(c, sets))); }
    for (const t of Object.keys(g.tiers)) { rnd(g).shuffle(g.tiers[t]); g.tierOut[t] = []; }
    g.speedDeck = rnd(g).shuffle([].concat(...set.speed.map(c => copies(c, 1))));
    for (let i = 0; i < g.n; i++) g.players.push(Object.assign({ name: humans.includes(i) ? 'You' : D.names[(i - 1 + D.names.length) % D.names.length], human: humans.includes(i), pool: [], stash: [], points: 0, place: 0, wins: 0, ready: false, offer: null, tier: null }, fresh()));
    for (const [t, n] of Object.entries(D.starts[cfg.start].cards)) for (let k = 0; k < n; k++) for (const p of g.players) { const c = fromTier(g, t); if (c) p.pool.push(c); }
    g.courses = cfg.circuit === 'random' ? [race(set, 'sprint')] : set.circuits[cfg.races].map(k => race(set, k));
    g.order = rnd(g).shuffle(g.players.map((_, i) => i));
    if (D.starts[cfg.start].trainFirst) startTraining(g); else startRace(g);
    return g;
  }
  const fresh = () => ({ deck: [], hand: [], disc: [], played: [], held: [], choice: null, leg: 0, dist: 0, done: 0, out: false, at: 0, speed: 0, fatigue: 0, extra: 0, playAll: false, slow: false, last: null, more: null, legDouble: [], legCards: 0, legPlayed: [], nextDouble: false, triple: false, extraTurn: false });
  const course = g => g.courses[g.race];
  const isLast = g => g.race >= g.cfg.races - 1;

  function fromTier(g, t) {
    if (!g.tiers[t]) return null;
    if (!g.tiers[t].length) { g.tiers[t] = rnd(g).shuffle(g.tierOut[t]); g.tierOut[t] = []; }
    return g.tiers[t].pop() || null;
  }

  // ---------------- training ----------------
  function startTraining(g) {
    g.phase = 'train';
    for (const p of g.players) { Object.assign(p, fresh()); p.ready = false; p.tier = 0; offerNext(g, p); }
  }
  function offerNext(g, p) {
    p.offer = null;
    while (p.tier < R.trainTiers.length && !p.offer) {
      const t = R.trainTiers[p.tier], three = []; for (let k = 0; k < R.trainOffer; k++) { const c = fromTier(g, t); if (c) three.push(c); }
      if (three.length) { p.offer = three; g.shown++; } else p.tier++;
    }
    if (!p.offer) p.tier = null;          // all tiers done: now the race deck
  }
  function keep(g, p, i) {
    if (!p.offer) return 'nothing to keep'; const c = p.offer[i]; if (!c) return 'no such card';
    const t = R.trainTiers[p.tier]; p.pool.push(c); p.offer.forEach((x, k) => { if (k !== i) g.tierOut[t].push(x); });
    p.tier++; offerNext(g, p);
  }
  function stash(p, uid) {
    if (p.offer || p.ready) return 'not now'; if (!p.pool.includes(uid)) return 'not your card';
    const k = p.stash.indexOf(uid); if (k >= 0) p.stash.splice(k, 1); else { if (p.stash.length + 1 >= p.pool.length) return 'a race deck needs a card'; p.stash.push(uid); }
  }
  function readyUp(g, p) { if (p.offer) return 'training first'; if (p.ready) return 'already ready'; p.ready = true; if (g.players.every(q => q.ready)) startRace(g); }

  // ---------------- the race ----------------
  function startRace(g) {
    g.phase = 'race'; g.clock = 0;
    g.speedDeck = rnd(g).shuffle(g.speedDeck.concat(g.speedOut)); g.speedOut = [];
    for (const p of g.players) { Object.assign(p, fresh()); p.ready = false; p.offer = null; p.tier = null; p.deck = rnd(g).shuffle(p.pool.filter(c => !p.stash.includes(c))); }
    g.turn = g.order[0]; beginTurn(g);
  }
  // furthest along: leg, then distance; a tie goes to whoever got there first
  const ahead = (a, b) => (b.leg - a.leg) || (b.dist - a.dist) || (a.at - b.at);
  const racing = g => g.players.filter(p => !p.done);
  const leader = g => racing(g).slice().sort(ahead)[0] || null;
  // not the leader: somebody is further along (or has finished)
  const behind = (g, p) => g.players.some(q => q !== p && (q.done || q.leg > p.leg || (q.leg === p.leg && q.dist > p.dist)));
  const drawCount = p => { const n = Math.max(0, R.draw + p.extra - (p.playAll ? 1 : 0) - Math.floor(p.fatigue / R.fatiguePer)); return p.playAll ? Math.min(R.playAllMax, n) : n; };
  const cardsLeft = p => p.deck.length + p.disc.length + p.hand.length;
  const speedLeft = g => (g.speedLeft !== undefined ? g.speedLeft : g.speedDeck.length + g.speedOut.length);
  const canBuy = (g, p) => p.speed >= R.speedCost && speedLeft(g) > 0;
  const canMove = (g, p) => !p.done && ([p.deck, p.disc, p.hand, p.held].some(l => l.some(c => usable(g, p, c))) || canBuy(g, p));
  function drawOne(g, p) {
    if (!p.deck.length && p.disc.length) { p.deck = rnd(g).shuffle(p.disc); p.disc = []; }
    return p.deck.pop() || null;
  }
  function beginTurn(g) {
    const p = g.players[g.turn]; p.hand = [];
    for (let k = drawCount(p); k > 0; k--) { const c = drawOne(g, p); if (c) p.hand.push(c); }
    g.shown++;
  }
  function nextTurn(g, same) {
    for (const p of g.players) p.out = !p.done && !canMove(g, p);
    const left = racing(g);
    if (left.length <= 1 && g.n > 1 || left.every(p => p.out)) return endRace(g);
    if (same && !g.players[g.turn].done && !g.players[g.turn].out) return beginTurn(g);          // (an extra turn)
    let k = g.order.indexOf(g.turn);
    do k = (k + 1) % g.order.length; while (g.players[g.order[k]].done || g.players[g.order[k]].out);
    g.turn = g.order[k]; beginTurn(g);
  }

  // the racers a card could be aimed at: to change places, those on your leg; to steal speed, those who have some; to give fatigue, any who still race
  const has = (uid, k) => (card(uid).fx || []).some(f => f.do === k);
  const targets = (g, p, uid) => g.players.map((q, i) => i).filter(i => { const q = g.players[i]; return q !== p && !q.done && (uid && has(uid, 'steal') ? q.speed > 0 : uid && (has(uid, 'tire') || has(uid, 'pass')) || q.leg === p.leg); });
  const needsTarget = (g, p, uid) => (card(uid).fx || []).some(f => (['swap', 'tire', 'steal'].includes(f.do) || f.do === 'pass' && p.fatigue > 0) && holds(g, p, f)) && targets(g, p, uid).length > 0;
  // how many racers are strictly further along (or have finished); last: somebody is, and nobody is further back
  const further = (q, p) => q.done || q.leg > p.leg || (q.leg === p.leg && q.dist > p.dist), aheadOf = (g, p) => g.players.filter(q => q !== p && further(q, p)).length;
  const last = (g, p) => behind(g, p) && !g.players.some(q => q !== p && further(p, q));
  // the deck cards Backstab could take: what the leader has played on the leg they are on
  const loot = (g, p) => { const q = leader(g); return q && q !== p ? (q.legPlayed || []).map(e => e.c) : []; };
  // some cards can only be played at certain times
  const usable = (g, p, uid) => (card(uid).fx || []).every(f => (f.do !== 'only' || holds(g, p, f)) && (f.do !== 'rob' || loot(g, p).length > 0));
  const onLeg = (p, k) => !!D.legs[p.leg] && D.legs[p.leg].id === k;
  const holds = (g, p, f) => (!f.on || onLeg(p, f.on)) && (!f.if || (f.if === 'behind' ? behind(g, p) : f.if === 'last' ? last(g, p) : f.if === 'second' ? aheadOf(g, p) === 1 : f.if === 'first' ? !p.last : f.if === 'overHalf' ? p.dist * 2 > course(g).dist[p.leg] : f.if === 'played' ? (p.legCards || 0) >= f.min : onLeg(p, f.if)));
  // "15, or 2 speed tokens": the tokens this card offers in place of its distance on this leg (0: no such choice)
  const instead = (g, p, uid) => (card(uid).fx || []).filter(f => f.do === 'instead' && holds(g, p, f)).reduce((n, f) => n + f.n, 0);
  const gain = (p, n, x) => { const k = n * (p.triple ? 3 : 1); p.speed += k; if (k) x.notes.push('+' + k + ' speed'); };
  const doubled = p => (p.nextDouble ? 2 : 1) * (D.legs[p.leg] && (p.legDouble || []).includes(D.legs[p.leg].id) ? 2 : 1);
  const halfLeft = (g, p) => Math.ceil((course(g).dist[p.leg] - p.dist) / 2);
  const halfLeg = (g, p) => Math.ceil(course(g).dist[p.leg] / 2);
  // each thing a card does (cards.js lists them); x: { plus, times, notes, target, depth }
  const FX = {
    speed: (g, p, f, x) => gain(p, f.n, x),
    fatigue: (g, p, f, x) => { p.fatigue += f.n; x.notes.push('+' + f.n + ' fatigue'); },
    rest: (g, p, f, x) => { const n = Math.min(p.fatigue, f.n); p.fatigue -= n; if (n) x.notes.push('−' + n + ' fatigue'); },
    plus: (g, p, f, x) => { x.plus += f.n; },
    times: (g, p, f, x) => { x.times *= f.n; x.notes.push(f.n === 2 ? 'doubled' : '×' + f.n); },
    double: (g, p, f, x) => { x.times *= 2; x.notes.push('doubled'); },
    top: (g, p, f, x) => { x.after.push(() => { if (x.depth || p.done) return; const c = drawOne(g, p); if (c) { p.played.push(c); g.shown++; x.notes.push('and ' + card(c).name); x.more += resolve(g, p, c, { depth: 1, target: x.target, notes: x.notes }); } }); },
    swap: (g, p, f, x) => { x.after.push(() => { const q = g.players[x.target]; if (!q || q === p || q.done || p.done || q.leg !== p.leg) return; [p.dist, q.dist] = [q.dist, p.dist]; p.at = ++g.clock; q.at = ++g.clock; x.notes.push('switched with ' + q.name); }); },
    trim: (g, p, f, x) => { const q = leader(g); if (!q || q === p) return; let n = 0; while (n < f.n) { const c = drawOne(g, q); if (!c) break; q.played.push(c); n++; } if (n) x.notes.push(q.name + ' lost ' + n + (n === 1 ? ' card' : ' cards')); },
    slowLeader: (g, p, f, x) => { const q = leader(g); if (q && q !== p) { q.slow = true; x.notes.push(q.name + ' slowed'); } },
    slowAll: (g, p, f, x) => { x.after.push(() => { for (const q of racing(g)) q.slow = true; x.notes.push('everyone slowed'); }); },
    sap: (g, p, f, x) => { const q = leader(g); if (!q || q === p) return; const n = Math.min(q.speed, f.n); q.speed -= n; if (n) x.notes.push(q.name + ' lost ' + n + ' speed'); },
    tire: (g, p, f, x) => { const q = g.players[x.target]; if (!q || q === p || q.done) return; q.fatigue += f.n; x.notes.push(q.name + ' +' + f.n + ' fatigue'); },
    steal: (g, p, f, x) => { const q = g.players[x.target]; if (!q || q === p || q.done) return; const n = Math.min(q.speed, f.n); q.speed -= n; gain(p, n, { notes: [] }); if (n) x.notes.push('stole ' + n + ' speed from ' + q.name); },
    stealAll: (g, p, f, x) => { let n = 0; for (const q of racing(g)) if (q !== p) { const k = Math.min(q.speed, f.n); q.speed -= k; n += k; } gain(p, n, { notes: [] }); if (n) x.notes.push('stole ' + n + ' speed'); },
    tireAll: (g, p, f, x) => { for (const q of racing(g)) if (q !== p) q.fatigue += f.n; x.notes.push('everyone else +' + f.n + ' fatigue'); },
    pass: (g, p, f, x) => { const q = g.players[x.target]; if (!q || q === p || q.done) return; const n = Math.min(p.fatigue, f.n); p.fatigue -= n; q.fatigue += n; if (n) x.notes.push('gave ' + q.name + ' ' + n + ' fatigue'); },
    finish: (g, p, f, x) => { x.finish = true; },
    only: () => {},          // (usable() looks for it)
    nextDouble: (g, p, f) => { p.nextDouble = f.turn ? 'turn' : true; },
    tripleSpeed: (g, p) => { p.triple = true; },
    extraTurn: (g, p, f, x) => { p.extraTurn = true; x.notes.push('an extra turn'); },
    rob: (g, p, f, x) => {
      const q = leader(g), i = q && q !== p ? (q.legPlayed || []).findIndex(e => e.c === x.loot) : -1; if (i < 0) return;
      const [e] = q.legPlayed.splice(i, 1); q.dist = Math.max(0, q.dist - e.d); q.legCards = Math.max(0, q.legCards - 1); q.played.splice(q.played.indexOf(e.c), 1);
      p.played.push(e.c); x.stolen = e.c; x.plus += card(e.c).dist[p.leg]; x.notes.push('stole ' + card(e.c).name + ' from ' + q.name);
    },
    halfLeg: (g, p, f, x) => { x.plus += halfLeg(g, p); },
    redraw: () => {},          // (play() looks for it)
    half: (g, p, f, x) => { x.plus += halfLeft(g, p); },
    doubleSpeed: (g, p, f, x) => gain(p, p.speed, x),
    doubleLeg: (g, p, f, x) => { x.after.push(() => { p.legDouble = (p.legDouble || []).filter(l => l !== f.leg).concat(f.leg); x.notes.push(f.leg + ' cards count double'); }); },
    again: () => {},          // (play() looks for it)
    instead: () => {},          // (resolve() looks for it)
    extraDraw: (g, p, f, x) => { p.extra += f.n; x.notes.push((f.n > 0 ? '+' : '−') + Math.abs(f.n) + ' card a turn'); },
    playAll: (g, p, f, x) => { p.playAll = true; x.notes.push('plays every card'); },
  };
  // the distance a card would move you now (for the screen and the computer players): never more than the leg has left
  function worth(g, p, uid) {
    const c = card(uid); let d = c.dist[p.leg] || 0, times = doubled(p);
    for (const f of c.fx || []) if (holds(g, p, f)) { if (f.do === 'plus') d += f.n; if (f.do === 'half') d += halfLeft(g, p); if (f.do === 'halfLeg') d += halfLeg(g, p); if (f.do === 'double') times *= 2; if (f.do === 'times') times *= f.n; }
    if ((c.fx || []).some(f => f.do === 'finish' && holds(g, p, f))) return course(g).dist[p.leg] - p.dist;
    d *= times; return p.slow ? Math.ceil(d / 2) : d;
  }
  function resolve(g, p, uid, o) {
    const c = card(uid), x = { plus: 0, times: doubled(p), more: 0, notes: o.notes, target: o.target, depth: o.depth || 0, loot: o.loot, after: [] }; p.nextDouble = false;
    const fx = (c.fx || []).filter(f => holds(g, p, f));          // "if behind" is asked before the card moves you
    for (const f of fx) FX[f.do](g, p, f, x);
    const tokens = o.take === 'speed' ? instead(g, p, uid) : 0; if (tokens) { gain(p, tokens, x); x.times = 0; }
    if (!usable(g, p, uid) && !x.stolen) x.times = 0;          // (turned up by another card at the wrong time: it does nothing)
    const leg = p.leg; let d = ((c.dist[p.leg] || 0) + x.plus) * x.times; if (p.slow) d = Math.ceil(d / 2); if (x.finish) d = course(g).dist[p.leg] - p.dist;
    p.legCards = (p.legCards || 0) + 1;
    const moved = advance(g, p, d, x.notes), kept = x.stolen || (c.speed ? null : uid); if (kept && p.leg === leg) p.legPlayed = (p.legPlayed || []).concat({ c: kept, d: moved });
    for (const f of x.after) f();
    return moved + x.more;
  }
  function advance(g, p, d, notes) {
    const len = course(g).dist[p.leg], moved = Math.min(d, len - p.dist); if (d <= 0) return 0;
    p.dist += moved; p.at = ++g.clock;
    if (p.dist >= len) {          // the leg is done; distance left over is not carried into the next one
      notes.push('finished the ' + D.legs[p.leg].name.toLowerCase()); p.slow = false; p.leg++; p.dist = 0; p.legCards = 0; p.legPlayed = [];
      if (p.leg >= LEGS) p.done = 1 + g.players.filter(q => q.done).length;
    }
    return moved;
  }
  function finishTurn(g, p, last) {
    const same = p.extraTurn; p.extraTurn = false; p.triple = false; if (p.nextDouble === 'turn') p.nextDouble = false;
    if (p.more) { last = { cards: p.more.cards.concat(last.cards), moved: p.more.moved + last.moved, notes: p.more.notes.concat(last.notes), leg: p.more.leg }; p.more = null; }
    p.disc.push(...p.hand); p.hand = []; p.last = Object.assign({ clock: ++g.clock }, last); nextTurn(g, same);
  }
  function play(g, p, a) {
    const i = p.hand.indexOf(a.card); if (i < 0) return 'not in your hand'; if (p.choice) return 'keep a speed card first'; if (!usable(g, p, a.card)) return 'not now';
    if (needsTarget(g, p, a.card) && !targets(g, p, a.card).includes(a.target)) return 'target';
    const list = p.playAll && !p.more ? [a.card].concat(p.hand.filter(c => c !== a.card)) : [a.card], notes = [], from = p.leg; let moved = 0;
    for (const c of list) { p.hand.splice(p.hand.indexOf(c), 1); p.played.push(c); if (!p.done) moved += resolve(g, p, c, { target: a.target !== undefined ? a.target : targets(g, p, c)[0], take: a.take, notes }); }
    // "discard your other cards, draw 2 and play 1 more"
    const draw = p.done ? null : list.map(c => (card(c).fx || []).find(f => f.do === 'redraw')).find(Boolean);
    if (draw) { if (!draw.keep) { p.disc.push(...p.hand); p.hand = []; } for (let k = 0; k < draw.n; k++) { const c = drawOne(g, p); if (c) p.hand.push(c); } g.shown++; }
    if (!goesOn(g, p, list, moved, notes, from)) finishTurn(g, p, { cards: list, moved, notes, leg: from });
  }
  // "play one more card for free": the same turn goes on with the cards in hand
  function goesOn(g, p, list, moved, notes, from) {
    if (!p.done && p.hand.length && list.some(c => (card(c).fx || []).some(f => f.do === 'again' || f.do === 'redraw'))) { const m = p.more || { cards: [], moved: 0, notes: [], leg: from }; p.more = { cards: m.cards.concat(list), moved: m.moved + moved, notes: m.notes.concat(notes), leg: m.leg }; return true; }
    return false;
  }
  function playSpeed(g, p, a) {
    const i = p.held.indexOf(a.card); if (i < 0) return 'not your speed card'; if (!usable(g, p, a.card)) return 'not now'; if (has(a.card, 'rob') && !loot(g, p).includes(a.loot)) return 'loot'; if (p.more) return 'play a card from your hand, or end your turn'; if (p.choice) return 'keep a speed card first';
    if (needsTarget(g, p, a.card) && !targets(g, p, a.card).includes(a.target)) return 'target';
    p.held.splice(i, 1); g.speedOut.push(a.card); const notes = [], from = p.leg, moved = resolve(g, p, a.card, { target: a.target, take: a.take, loot: a.loot, notes });
    if (!goesOn(g, p, [a.card], moved, notes, from)) finishTurn(g, p, { cards: [a.card], moved, notes, leg: from });
  }
  function endTurn(g, p) { if (!p.more) return 'play a card first'; if (p.choice) return 'keep a speed card first'; finishTurn(g, p, { cards: [], moved: 0, notes: [], leg: p.leg }); }
  function rest(g, p) {
    if (p.more) return 'end your turn instead'; if (p.choice) return 'keep a speed card first'; const n = Math.min(p.fatigue, R.restRemoves); p.fatigue -= n;
    finishTurn(g, p, { cards: [], moved: 0, notes: ['rested' + (n ? ', −' + n + ' fatigue' : '')], leg: p.leg, rest: true });
  }
  function buySpeed(g, p) {
    if (p.choice) return 'keep a speed card first'; if (p.speed < R.speedCost) return 'speed';
    const three = []; for (let k = 0; k < R.speedOffer; k++) { if (!g.speedDeck.length) { g.speedDeck = rnd(g).shuffle(g.speedOut); g.speedOut = []; } const c = g.speedDeck.pop(); if (c) three.push(c); }
    if (!three.length) return 'no speed cards left'; p.speed -= R.speedCost; p.choice = three; g.shown++;
  }
  function keepSpeed(g, p, i) { if (!p.choice || !p.choice[i]) return 'no such card'; p.held.push(p.choice[i]); p.choice.forEach((c, k) => { if (k !== i) g.speedOut.push(c); }); p.choice = null; }

  // ---------------- scoring ----------------
  function endRace(g) {
    const rank = g.players.map((_, i) => i).sort((a, b) => { const p = g.players[a], q = g.players[b]; return p.done && q.done ? p.done - q.done : p.done ? -1 : q.done ? 1 : ahead(p, q); });
    rank.forEach((i, k) => { const p = g.players[i]; p.place = k + 1; p.won = (g.n - 1 - k + R.lastPlacePoints) * course(g).mult; p.points += p.won; if (!k) p.wins++; });
    g.phase = 'results'; for (const p of g.players) { p.ready = !p.human; g.speedOut.push(...p.held, ...(p.choice || [])); p.held = []; p.choice = null; }
    if (isLast(g)) { g.winners = [standings(g)[0]]; }
  }
  // most points; a tie goes to whoever placed better in the latest race
  const standings = g => g.players.map((_, i) => i).sort((a, b) => g.players[b].points - g.players[a].points || g.players[a].place - g.players[b].place);
  const cap = g => (g.players.some(p => p.points) ? standings(g)[0] : -1);          // who wears the Leader's Cap
  function nextRace(g) {
    if (isLast(g)) { g.phase = 'over'; return; }
    g.order = standings(g).reverse(); g.race++;          // last goes first; of two tied, whoever did worse in the latest race
    if (g.cfg.circuit === 'random') {
      const loser = g.players.findIndex(p => p.place === g.n), pile = rnd(g).shuffle(setOf(g.cfg.standIns).randomRaces.map((_, i) => i));
      g.phase = 'course'; g.turn = loser; g.offer = { cards: pile.slice(0, LEGS), pile: pile.slice(LEGS), swapped: false }; g.shown++;
    } else startTraining(g);
  }
  const raceCard = (g, i) => setOf(g.cfg.standIns).randomRaces[i];
  const canSwap = g => { const o = g.offer; if (!o || o.swapped || !(o.pile.length === undefined ? o.pile : o.pile.length)) return false; const k = raceCard(g, o.cards[0]).kind; return k !== 'mid' && o.cards.every(i => raceCard(g, i).kind === k); };
  function layCourse(g, order) {
    if (!Array.isArray(order) || order.slice().sort().join() !== '0,1,2') return 'one card for each leg';
    const c = order.map(i => raceCard(g, g.offer.cards[i])), m = c.map(x => x.mult), sum = c.reduce((a, x) => a + D.races[D.randomLegs[x.kind]].mult, 0);
    g.courses[g.race] = { key: 'random', name: 'Race ' + (g.race + 1), mult: Math.round(sum / LEGS), dist: m.map((x, k) => x * R.base[k]) };
    g.offer = null; startTraining(g);
  }

  // ---------------- actions ----------------
  function active(g) {
    if (g.phase === 'over') return [];
    if (g.phase === 'race' || g.phase === 'course') return [g.turn];
    return g.players.map((p, i) => (p.ready ? -1 : i)).filter(i => i >= 0);
  }
  function apply(g, a) {
    const p = g.players[a.seat], need = { keep: 'train', stash: 'train', ready: 'train', play: 'race', speed: 'race', buy: 'race', keepSpeed: 'race', rest: 'race', endTurn: 'race', course: 'course', swapCourse: 'course', next: 'results' }[a.type];
    if (!p || !need) return { ok: false, error: 'no such action' }; if (g.phase !== need) return { ok: false, error: 'phase' }; if (!active(g).includes(a.seat)) return { ok: false, error: 'turn' };
    const e = { keep: () => keep(g, p, a.i), stash: () => stash(p, a.card), ready: () => readyUp(g, p), play: () => play(g, p, a), speed: () => playSpeed(g, p, a), buy: () => buySpeed(g, p), keepSpeed: () => keepSpeed(g, p, a.i), rest: () => rest(g, p), endTurn: () => endTurn(g, p),
      course: () => layCourse(g, a.order),
      swapCourse: () => { if (!canSwap(g)) return 'not now'; if (!(a.i in g.offer.cards)) return 'no such card'; g.offer.cards[a.i] = g.offer.pile.shift(); g.offer.swapped = true; g.shown++; },
      next: () => { p.ready = true; if (g.players.every(q => q.ready)) nextRace(g); } }[a.type]();
    return e ? { ok: false, error: e } : { ok: true };
  }
  // what one seat may see: nobody's deck order, and only their own hand, training and speed cards
  function viewFor(g, seat) {
    const v = JSON.parse(JSON.stringify(g)); v.speedLeft = speedLeft(g); delete v.rng; delete v.speedOut; delete v.tiers; delete v.tierOut; delete v.speedDeck; if (v.offer) v.offer.pile = v.offer.pile.length;
    v.players.forEach((p, i) => {
      p.left = p.deck.length + p.disc.length + p.hand.length; p.size = p.pool.length - p.stash.length; p.heldN = p.held.length;
      if (i === seat) { p.deck.sort(); p.pool.sort((a, b) => card(b).tier - card(a).tier || (a < b ? -1 : 1)); return; }
      for (const k of ['deck', 'hand', 'disc', 'pool', 'stash', 'held']) p[k] = []; p.offer = null; p.choice = null;
    });
    return v;
  }
  return { Rivals, usable, loot, last, newGame, apply, active, viewFor, cleanSettings, card, missing, ready, setOf, course, isLast, standings, cap, leader, behind, worth, instead, drawCount, cardsLeft, targets, needsTarget, canSwap, canBuy, raceCard, FX };
})();
