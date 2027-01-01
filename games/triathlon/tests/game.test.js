// Triathlon: each rule, played with the stand-in cards; whole recorded games; its pieces; Patrick's own cards one by one.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'cards', 'tests/standins', 'rules', 'bots', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`games/triathlon/${f}.js`), { filename: `games/triathlon/${f}.js` });
const { TriathlonGame: G, TriathlonPieces: P, Engine: E, Bots: B, GAME_DATA: D, TRIATHLON_CARDS: REAL } = vm.runInThisContext('({ TriathlonGame, TriathlonPieces, Engine, Bots, GAME_DATA, TRIATHLON_CARDS })');
const same = (a, b, m) => assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m);
// a race where every seat is a person, so nothing happens by itself
const table = (settings = {}, n = 3) => E.newGame({ seed: 5, standIns: true, humans: Array.from({ length: n }, (_, i) => i), settings: Object.assign({ bots: n - 1 }, settings) });
const give = (g, ...ids) => { const p = g.players[g.turn]; p.hand = ids.map((x, i) => x + '#t' + i); return p; };
const does = (g, a, seat = g.turn) => { const r = E.apply(g, Object.assign({ seat }, a)); assert.ok(r.ok, r.error); };

test('the pieces: everything draws, and pieces.csv matches', () => { assert.deepEqual(piecesProblems('triathlon', G, P), []); });

test('the cards are all in: 101 of Patrick\'s, the game is open, and there are enough of every tier for the longest circuit', () => {
  same(E.missing(E.setOf(false)), []); const count = t => REAL.deck.filter(c => c.tier === t).reduce((n, c) => n + c.count, 0); same([0, 1, 2, 3, 4].map(count).concat(REAL.speed.length), [24, 18, 19, 11, 8, 21]);
  const all = REAL.deck.concat(REAL.speed); assert.equal(new Set(all.map(c => c.id)).size, all.length); for (const c of all) for (const f of c.fx || []) assert.ok(E.FX[f.do], c.id + ': ' + f.do);
  for (const [bots, start, n] of [[1, 'quick', 2], [3, 'quick', 2], [2, 'classic', 2], [3, 'classic', 3]]) { const g = E.newGame({ seed: 3, humans: [], settings: { bots, start } }), zeros = g.tiers[0].concat(...g.players.map(p => p.pool.filter(c => E.card(c).tier === 0))); assert.equal(zeros.length, 24 * n, 'two of every tier 0 card, and a third set only where two are too few'); }
  for (const start of ['quick', 'classic']) for (const bots of [1, 3]) { const g = E.newGame({ seed: 3, humans: [], settings: { bots, races: 7, start } }), need = D.starts[start].cards; for (const p of g.players) assert.equal(p.pool.length, Object.values(need).reduce((a, b) => a + b)); const trainings = start === 'quick' ? 6 : 7; for (const t of [1, 2, 3, 4]) assert.ok(g.tiers[t].length + (start === 'classic' && t === 1 ? 3 * g.n : 0) >= g.n * (trainings - 1 + 3), start + ' ' + t); }
});

test('starting decks: quick is ten tier 0s and two of each other tier, straight to a sprint; classic is fifteen tier 0s and trains first', () => {
  const tiers = g => g.players.map(p => [0, 1, 2, 3, 4].map(t => p.pool.filter(c => E.card(c).tier === t).length));
  let g = table(); assert.equal(g.phase, 'race'); for (const t of tiers(g)) same(t, [10, 2, 2, 2, 2]); same(E.course(g).dist, [10, 30, 20]);
  g = table({ start: 'classic' }); assert.equal(g.phase, 'train'); for (const t of tiers(g)) same(t, [15, 0, 0, 0, 0]);
  const all = g.players.flatMap(p => p.pool.concat(p.offer)); assert.equal(new Set(all).size, all.length, 'no card is in two places');
});

test('draw three, play one: the card moves you by its number for the leg, the rest are discarded, and a finished leg drops what is left over', () => {
  const g = table(), seat = g.turn, p = give(g, 'x-steady', 'x-warm-up', 'x-jog'); assert.equal(E.drawCount(p), 3);
  does(g, { type: 'play', card: 'x-warm-up#t1' }); assert.equal(p.dist, 3); same(p.disc, ['x-steady#t0', 'x-jog#t2']); same(p.played, ['x-warm-up#t1']); assert.notEqual(g.turn, seat);
  g.turn = seat; p.dist = 9; give(g, 'x-steady'); does(g, { type: 'play', card: 'x-steady#t0' }); assert.equal(p.leg, 1); assert.equal(p.dist, 0); assert.equal(p.last.moved, 1);
});

test('the discards are shuffled back in, and a racer with no cards left is out', () => {
  const g = table(), p = g.players[g.order[1]]; p.deck = ['x-steady#a']; p.disc = ['x-jog#a', 'x-jog#b'];
  give(g, 'x-steady'); does(g, { type: 'play', card: 'x-steady#t0' }); assert.equal(p.hand.length, 3);
  const q = g.players[g.order[2]]; q.deck = []; q.disc = []; q.hand = []; does(g, { type: 'rest' }); assert.ok(q.out); assert.equal(g.turn, g.order[0]);
});

test('fatigue: every three tokens is one card fewer; resting removes two and plays nothing', () => {
  const g = table(), p = g.players[g.turn], seat = g.turn; for (const [f, n] of [[0, 3], [2, 3], [3, 2], [6, 1], [9, 0], [12, 0]]) { p.fatigue = f; assert.equal(E.drawCount(p), n); }
  p.fatigue = 3; does(g, { type: 'rest' }); assert.equal(p.fatigue, 1); assert.equal(p.played.length, 0); assert.equal(p.hand.length, 0); assert.notEqual(g.turn, seat);
});

test('speed: three tokens draw three speed cards, one is kept, and it is played instead of a deck card', () => {
  const g = table(), seat = g.turn, p = g.players[seat]; assert.equal(E.apply(g, { type: 'buy', seat }).error, 'speed');
  p.speed = 4; does(g, { type: 'buy' }); assert.equal(p.speed, 1); assert.equal(p.choice.length, 3); assert.equal(g.turn, seat, 'still your turn');
  assert.equal(E.apply(g, { type: 'rest', seat }).ok, false); does(g, { type: 'keepSpeed', i: 1 }); assert.equal(p.held.length, 1);
  p.held = ['x-sprint#z']; does(g, { type: 'speed', card: 'x-sprint#z' }); assert.equal(p.dist, 6); assert.equal(p.played.length, 0); assert.notEqual(g.turn, seat);
});

test('what cards can do: each effect in cards.js', () => {
  const at = (id, set) => { const g = table(), p = give(g, id), q = g.players[g.order[1]], r = g.players[g.order[2]]; if (set) set(p, q, r, g); does(g, Object.assign({ type: 'play', card: id + '#t0' }, E.needsTarget(g, p, id) ? { target: g.order[1] } : {})); return { g, p, q, r }; };
  assert.equal(at('x-goggles').p.speed, 1); assert.equal(at('x-downhill').p.fatigue, 1); assert.equal(at('x-second', p => { p.fatigue = 5; }).p.fatigue, 3);
  assert.equal(at('x-draft').p.dist, 3, 'level with the others: not behind'); assert.equal(at('x-draft', (p, q) => { q.dist = 1; }).p.dist, 6, 'behind: doubled');
  assert.equal(at('x-rhythm', p => { p.deck.push('x-steady#top'); }).p.dist, 6, 'the top card too');
  let x = at('x-pass', (p, q) => { q.dist = 8; }); assert.equal(x.p.dist, 8); assert.equal(x.q.dist, 3);
  x = at('x-flat', (p, q) => { q.dist = 8; }); assert.equal(x.q.played.length, 2);
  x = at('x-wind', (p, q) => { q.dist = 6; q.deck.push('x-warm-up#s'); }); assert.ok(x.q.slow); assert.ok(x.q.hand.includes('x-warm-up#s'));
  does(x.g, { type: 'play', card: 'x-warm-up#s' }); assert.equal(x.q.dist, 8, 'half of 3, rounded up');
  const g = table(), p = g.players[g.turn]; p.held = ['x-focus#a']; does(g, { type: 'speed', card: 'x-focus#a' }); assert.equal(E.drawCount(p), 4);
  const h = table(), k = h.players[h.turn]; k.playAll = true; assert.equal(E.drawCount(k), 2); give(h, 'x-steady', 'x-jog'); does(h, { type: 'play', card: 'x-jog#t1' }); assert.equal(k.dist, 4);
});

test('Patrick\'s own cards: fatigue on one leg only, the first turn, the leader\'s speed, one more card, distance or tokens, and the lasting ones', () => {
  const at = (id, leg, set, a) => { const g = table(), p = give(g, id, 'x-steady', 'x-jog'), q = g.players[g.order[1]]; p.leg = leg; if (set) set(p, q, g); does(g, Object.assign({ type: 'play', card: id + '#t0' }, a)); return { g, p, q }; };
  same([0, 1, 2].map(l => { const { p } = at('poor-pacer', l); return [p.dist, p.fatigue]; }), [[6, 1], [1, 0], [6, 1]]);
  assert.equal(at('false-start', 0).p.dist, 8); assert.equal(at('false-start', 0, p => { p.last = { cards: [], moved: 0, notes: [], leg: 0 }; }).p.dist, 4);
  assert.equal(at('drafting', 0, (p, q) => { q.speed = 2; q.dist = 5; }).q.speed, 1); assert.equal(at('drafting', 0, (p, q) => { q.speed = 2; }).q.speed, 2, 'nobody is ahead'); assert.equal(at('drafting', 0, (p, q) => { q.dist = 5; }).q.speed, 0, 'never below none');
  let { g, p } = at('boost-bar', 0), seat = g.turn; assert.equal(g.players[seat], p, 'still your turn'); assert.equal(p.hand.length, 2); assert.equal(E.apply(g, { type: 'rest', seat }).ok, false);
  does(g, { type: 'play', card: 'x-jog#t2' }); assert.notEqual(g.turn, seat); assert.equal(p.dist, 3); same(p.last.cards, ['boost-bar#t0', 'x-jog#t2']); assert.equal(p.last.moved, 3); same(p.disc, ['x-steady#t1']);
  ({ g, p } = at('boost-bar', 0)); seat = g.turn; does(g, { type: 'endTurn' }); assert.notEqual(g.turn, seat); assert.equal(p.dist, 1); assert.equal(p.disc.length, 2); assert.equal(E.apply(g, { type: 'endTurn', seat: g.turn }).ok, false);
  same([at('feeling-good', 0), at('feeling-good', 1), at('feeling-good', 1, null, { take: 'speed' }), at('feeling-good', 2, null, { take: 'speed' }), at('feeling-good', 0, null, { take: 'speed' })].map(x => [x.p.dist, x.p.speed]), [[1, 3], [15, 0], [0, 2], [0, 3], [1, 3]]);
  { const { p } = at('greed', 0, p => { p.speed = 4; }); assert.equal(p.speed, 8); }
  ({ g, p } = at('tailwind', 1)); assert.equal(p.dist, 0); g.turn = g.players.indexOf(p); give(g, 'controlled'); assert.equal(E.worth(g, p, 'controlled#t0'), 14); does(g, { type: 'play', card: 'controlled#t0' }); assert.equal(p.dist, 14); p.leg = 0; assert.equal(E.worth(g, p, 'controlled#t0'), 2, 'the bike only');
  { const g = table(), p = give(g, 'elbow-room'), q = g.players[g.order[2]]; q.leg = 2; assert.equal(E.apply(g, { type: 'play', card: 'elbow-room#t0', seat: g.turn }).error, 'target'); does(g, { type: 'play', card: 'elbow-room#t0', target: g.order[2] }); same([p.dist, q.fatigue], [2, 1], 'anybody still racing, on any leg'); }
  assert.equal(at('enlightened', 1, p => { p.dist = 5; }).p.dist, 18, 'half of 25, rounded up'); same([0, 1, 2].map(l => { const { p } = at('new-bike', l); return [p.dist, p.speed, p.fatigue]; }), [[1, 0, 0], [15, 1, 1], [6, 1, 2]]);
  // finishing a leg: over halfway, or after enough cards on this leg (not counting this one)
  same([[5, 0], [6, 1]].map(([d, leg]) => { const { p } = at('final-push', 0, p => { p.dist = d; }); return [p.leg === leg, p.dist]; }), [[true, 5], [true, 0]]);
  for (const [id, n] of [['in-the-zone', 3], ['momentum', 2]]) { assert.equal(at(id, 1, p => { p.legCards = n - 1; }).p.leg, 1); const { p } = at(id, 1, p => { p.legCards = n; p.slow = true; }); same([p.leg, p.legCards], [2, 0]); }
  { const g = table(), p = give(g, 'x-steady'); does(g, { type: 'play', card: 'x-steady#t0' }); assert.equal(p.legCards, 1); }
  same([0, 1, 2].map(l => { const { p } = at('drink-lake-water', l); return [p.dist, p.speed]; }), [[3, 1], [1, 0], [1, 0]]);
  same([0, 1, 2].map(l => { const { p } = at('blitz', l); return p.fatigue; }), [1, 3, 4]);
  same([false, true].map(b => [1, 2].map(l => at('second-wind', l, (p, q) => { if (b) { q.leg = l; q.dist = 1; } }).p.dist)), [[1, 10], [1, 18]]); same([false, true].map(b => { const { p } = at('adrenaline', 0, (p, q) => { if (b) q.dist = 1; }); return [p.dist, p.fatigue]; }), [[2, 0], [4, 1]]);
  { const g = table(), p = give(g, 'slipstream'), q = g.players[g.order[1]], r = g.players[g.order[2]]; assert.equal(E.needsTarget(g, p, 'slipstream'), false, 'nobody has any'); q.speed = 2; r.speed = 1; does(g, { type: 'play', card: 'slipstream#t0', target: g.order[2] }); same([p.speed, q.speed, r.speed], [1, 2, 0]); }
  { const g = table(), p = give(g, 'shake-it-off'); assert.equal(E.needsTarget(g, p, 'shake-it-off'), false, 'nothing to give'); p.fatigue = 2; does(g, { type: 'play', card: 'shake-it-off#t0', target: g.order[2] }); same([p.fatigue, g.players[g.order[2]].fatigue], [1, 1]); }
  { const { g, p } = at('change-of-plans', 1, p => { p.deck = ['x-goggles#1', 'x-kick#1', 'x-gear#1']; }); same(p.hand, ['x-gear#1', 'x-kick#1']); same(p.disc, ['x-steady#t1', 'x-jog#t2']); const seat = g.turn; does(g, { type: 'play', card: 'x-gear#1' }); assert.notEqual(g.turn, seat); assert.equal(p.dist, 11); }
  // the computer can play every one of them, on every leg, and what it may choose is always allowed
  for (const c of REAL.deck) for (const leg of [0, 1, 2]) for (const level of ['casual', 'skilled', 'master']) { const h = table({ level }), k = give(h, c.id); k.leg = leg; const a = B.decide(E.viewFor(h, h.turn), h.turn, () => 0.5); does(h, a); }
});

test('Patrick\'s own cards, the last of them: last and second place, an extra turn, double and triple, what can\'t be played now, and Backstab', () => {
  const at = (id, leg, set, a) => { const g = table(), p = give(g, id, 'x-steady', 'x-jog'), [q, r] = [1, 2].map(k => g.players[g.order[k]]), speed = !!E.card(id).speed; p.leg = leg; if (speed) { p.hand.shift(); p.held = [id + '#1']; } if (set) set(p, q, r, g); const act = Object.assign({ type: speed ? 'speed' : 'play', card: id + (speed ? '#1' : '#t0'), seat: g.turn }, a), res = E.apply(g, act); return { g, p, q, r, res, seat: act.seat }; };
  const go = (q, n) => { q.dist = n; };
  same([at('losers-luck', 0), at('losers-luck', 0, (p, q, r) => { go(q, 1); go(r, 1); }), at('losers-luck', 0, (p, q, r) => { go(q, 3); go(p, 1); })].map(x => x.p.dist), [2, 8, 3], 'four times only when nobody is further back');
  same([at('so-close', 0), at('so-close', 0, (p, q) => go(q, 1)), at('so-close', 0, (p, q, r) => { go(q, 1); go(r, 2); })].map(x => x.p.dist), [4, 8, 4], 'exactly one ahead');
  let x = at('try-jesus', 0); assert.equal(x.g.turn, x.seat, 'again'); assert.equal(x.p.hand.length, 3); does(x.g, { type: 'rest' }); assert.notEqual(x.g.turn, x.seat, 'once');
  x = at('supersize', 0); assert.equal(x.g.turn, x.seat); assert.equal(E.worth(x.g, x.p, 'x-steady'), 4); does(x.g, { type: 'play', card: 'x-steady#t1' }); assert.equal(x.p.dist, 4); assert.equal(x.p.nextDouble, false);
  x = at('supersize', 0); does(x.g, { type: 'endTurn' }); assert.equal(x.p.nextDouble, false, 'this turn only');
  x = at('deep-focus', 0); assert.notEqual(x.g.turn, x.seat); assert.equal(x.p.nextDouble, true, 'kept for the next turn'); x.g.turn = x.seat; give(x.g, 'x-steady'); does(x.g, { type: 'play', card: 'x-steady#t0' }); assert.equal(x.p.dist, 4); assert.equal(x.p.nextDouble, false);
  x = at('triple-greed', 0, p => { p.hand.push('conserve#1'); }); does(x.g, { type: 'play', card: 'conserve#1' }); assert.equal(x.p.speed, 6); assert.equal(x.p.triple, false);
  x = at('fork-in-the-road', 0); assert.equal(x.p.hand.length, 4, 'the two others and two more'); assert.equal(x.g.turn, x.seat);
  x = at('photo-finish', 2); assert.equal(x.res.error, 'not now'); assert.equal(at('photo-finish', 2, (p, q) => { q.leg = 2; go(q, 1); }).p.dist, 10);
  assert.equal(at('mystery-snack', 2, p => { p.deck.push('photo-finish#9'); }).p.dist, 4, 'turned up while leading, Photo Finish does nothing');
  same([at('black-magic', 0), at('black-magic', 1)].map(x => [x.p.leg, x.p.dist]), [[1, 0], [1, 0]]); assert.equal(at('one-with-the-universe', 1, p => go(p, 5)).p.dist, 20); assert.equal(at('rejuvenated', 0, p => { p.fatigue = 7; }).p.fatigue, 0);
  x = at('splashback', 0); same([x.p, x.q, x.r].map(p => p.fatigue), [0, 1, 1]);
  const rich = (p, q, r) => { q.speed = 5; r.speed = 1; p.fatigue = 2; }; x = at('pickpocket', 0, rich); same([x.p.speed, x.p.fatigue], [0, 1], 'not while leading'); x = at('pickpocket', 0, (p, q, r) => { rich(p, q, r); go(q, 1); }); same([x.p.speed, x.q.speed, x.r.speed], [3, 3, 0]);
  same([at('nutrition', 1), at('nutrition', 1, null, { take: 'speed' })].map(x => [x.p.dist, x.p.speed]), [[12, 0], [0, 2]]);
  // Backstab: in last place, one of the cards the leader played on their current leg; they go back by it, and it moves you by its number for your own leg
  const ahead = (p, q, r, g) => { go(r, 1); const seat = g.turn, hand = p.hand.slice(); g.turn = g.players.indexOf(q); q.leg = 1; give(g, 'x-gear'); does(g, { type: 'play', card: 'x-gear#t0' }); g.turn = seat; p.hand = hand; };
  assert.equal(at('backstab', 0).res.error, 'not now'); assert.equal(at('backstab', 0, ahead).res.error, 'loot');
  x = at('backstab', 0, ahead, { loot: 'x-gear#t0' }); assert.ok(x.res.ok, x.res.error); same([x.q.leg, x.q.dist, x.q.legPlayed, x.q.played], [1, 0, [], []]); same([x.p.dist, x.p.played, x.p.legPlayed.length], [2, ['x-gear#t0'], 1]);
  // the computer can play every speed card, and nobody is stuck with a card that can't be played
  for (const c of REAL.speed) for (const leg of [0, 1, 2]) for (const level of ['casual', 'skilled', 'master']) { const h = table({ level }), k = give(h); k.leg = leg; k.held = [c.id + '#1']; does(h, B.decide(E.viewFor(h, h.turn), h.turn, () => 0.5)); }
  { const g = table(), [a, b, c] = g.order.map(i => g.players[i]); for (const p of [a, b, c]) { p.deck = []; p.disc = []; } b.dist = 5; b.deck = ['photo-finish#1']; give(g, 'x-steady'); does(g, { type: 'play', card: 'x-steady#t0' }); assert.equal(g.phase, 'results', 'the leader holds only Photo Finish: nobody can move'); }
});

test('circuits: an Olympic, then a Sprint, then an Ironman is added, again and again; run from short to long', () => {
  const size = ['sprint', 'olympic', 'ironman']; for (let n = 1; n <= 7; n++) { const want = Array.from({ length: n }, (_, k) => ['olympic', 'sprint', 'ironman'][k % 3]).sort((a, b) => size.indexOf(a) - size.indexOf(b)); same(E.newGame({ seed: 1, settings: { races: n } }).courses.map(c => c.key), want); }
});

test('whole circuits with Patrick\'s own cards: random taps and the computer players always get to the end', () => {
  for (let seed = 0; seed < 12; seed++) {
    const pick = TL.random({ rng: TL.seedFrom('real' + seed) }); let s = TL.newGame(G, { seed, options: { settings: { bots: 1 + (seed % 3), races: 1 + (seed % 4), level: ['casual', 'skilled', 'master'][seed % 3], circuit: seed % 2 ? 'set' : 'random', start: seed % 4 < 2 ? 'quick' : 'classic' } } });
    for (let k = 0; k < 4000 && !G.isOver(s); k++) { const ms = TL.legalMoves(G, s, 0); assert.ok(ms.length, 'something to do'); const r = TL.apply(G, s, 0, ms[pick.int(0, ms.length - 1)]); assert.ok(r.ok, r.error); s = r.state; } assert.ok(G.isOver(s), 'seed ' + seed);
  }
});

test('a race ends when all but one have finished; last place gets 1, then 2, times the multiplier; the leader wears the cap', () => {
  const g = table({ races: 2 }); g.courses[0].mult = 3;
  for (const i of g.order.slice()) { if (g.phase !== 'race') break; const p = g.players[i]; p.leg = 2; p.dist = 19; g.turn = i; give(g, 'x-steady'); does(g, { type: 'play', card: 'x-steady#t0' }, i); }
  assert.equal(g.phase, 'results'); same(g.order.map(i => g.players[i].points), [9, 6, 3]); assert.equal(E.cap(g), g.order[0]);
  const first = g.order.slice(); for (const i of [0, 1, 2]) does(g, { type: 'next' }, i);
  assert.equal(g.phase, 'train'); same(g.order, first.reverse(), 'last goes first');
});

test('nobody can move: whoever got furthest places higher, and a tie goes to whoever got there first', () => {
  const g = table(), [a, b, c] = g.order.map(i => g.players[i]);
  for (const p of [a, b, c]) { p.deck = []; p.disc = []; } b.leg = 1; b.dist = 4; b.at = 1; c.leg = 1; c.dist = 4; c.at = 2; give(g, 'x-steady'); does(g, { type: 'play', card: 'x-steady#t0' });
  assert.equal(g.phase, 'results'); same([a, b, c].map(p => p.place), [3, 1, 2]);
});

test('training: one of three from tiers 1 to 4, everyone at once; stashed cards stay out of the race deck', () => {
  const g = table({ start: 'classic' }), p = g.players[1];
  for (const t of [1, 2, 3, 4]) { assert.ok(p.offer.length === 3 && p.offer.every(c => E.card(c).tier === t)); does(g, { type: 'keep', i: 0 }, 1); }
  assert.equal(p.pool.length, 19); const c = p.pool[0]; does(g, { type: 'stash', card: c }, 1); does(g, { type: 'ready' }, 1); assert.equal(g.phase, 'train');
  for (const i of [0, 2]) { for (let k = 0; k < 4; k++) does(g, { type: 'keep', i: 1 }, i); does(g, { type: 'ready' }, i); }
  assert.equal(g.phase, 'race'); assert.equal(E.cardsLeft(p), 18); assert.ok(!p.deck.concat(p.hand).includes(c)); assert.ok(p.pool.includes(c), 'still yours for the next race');
});

test('a randomized circuit: a sprint, then whoever came last lays out three race cards; three alike may replace one', () => {
  const g = table({ circuit: 'random', races: 3 }); same(E.course(g).dist, [10, 30, 20]); g.players.forEach((p, i) => { p.leg = i; p.deck = []; p.disc = []; }); g.players.forEach(p => { p.hand = []; }); does(g, { type: 'rest' });
  assert.equal(g.phase, 'results'); for (const i of [0, 1, 2]) does(g, { type: 'next' }, i);
  assert.equal(g.phase, 'course'); assert.equal(g.turn, 0); assert.equal(G.banner({ g: E.viewFor(g, 0) }), 'Lay out the race'); g.offer.cards = [6, 7, 8]; g.offer.pile = [0, 1, 2, 3, 4, 5]; assert.ok(E.canSwap(g)); assert.ok(E.canSwap(E.viewFor(g, 0)));
  does(g, { type: 'swapCourse', i: 2 }); assert.equal(E.canSwap(g), false); does(g, { type: 'course', order: [2, 0, 1] });
  same(E.course(g).dist, [10, 60, 40]); assert.equal(E.course(g).mult, 4, 'a Sprint and two Ironmans: 1, 6 and 6, on average');
  for (const k of [0, 3, 6]) { const h = table({ circuit: 'random', races: 2 }), key = ['sprint', 'olympic', 'ironman'][k / 3]; h.race = 1; h.phase = 'course'; h.turn = 0; h.offer = { cards: [k, k + 1, k + 2], pile: [], swapped: true }; does(h, { type: 'course', order: [0, 1, 2] }, 0); const r = h.courses[1]; same([r.dist, r.mult], [REAL.distances[key] || D.races[key].dist, D.races[key].mult], 'three alike are that race'); } assert.equal(g.phase, 'train');
});

test('nobody sees another racer\'s cards, or the order of any deck', () => {
  const g = table({ start: 'classic' }), v = E.viewFor(g, 0), o = v.players[1];
  for (const k of ['deck', 'hand', 'disc', 'pool', 'stash', 'held']) same(o[k], []); assert.equal(o.offer, null); for (const k of ['rng', 'tiers', 'speedDeck']) assert.equal(v[k], undefined);
});

golden('triathlon', G, { 'random taps': { seeds: 10, play(seed, note) {
  const settings = { bots: 1 + (seed % 3), races: 1 + (seed % 4), level: ['casual', 'skilled', 'master'][seed % 3], circuit: seed % 2 ? 'set' : 'random', start: seed % 4 < 2 ? 'quick' : 'classic' }, pick = TL.random({ rng: TL.seedFrom('tri' + seed) });
  let s = TL.newGame(G, { seed, options: { settings, standIns: true } }), k = 0; note(s);
  for (; k < 4000 && !G.isOver(s); k++) { const ms = TL.legalMoves(G, s, 0); assert.ok(ms.length, 'seed ' + seed + ' step ' + k + ': something to do'); const r = TL.apply(G, s, 0, ms[pick.int(0, ms.length - 1)]); assert.ok(r.ok, r.error); s = r.state; note(s, s.g); }
  assert.ok(G.isOver(s), 'seed ' + seed + ' finished'); note(s, G.result(s));
} } });

test('online: a friend takes a computer player\'s place, plays their own turns, and gives it back', () => {
  const players = [{ kind: 'human', name: 'You' }, { kind: 'bot' }, { kind: 'bot' }]; let s = TL.newGame(G, { seed: 4, players, options: { standIns: true, settings: { bots: 2 } } });
  let r = TL.apply(G, s, 1, { move: '_seat', args: { seat: 1, person: true, name: 'Ana' } }); assert.ok(r.ok, r.error); s = r.state;
  for (let k = 0; k < 3; k++) { const i = G.active(s)[0]; assert.ok([0, 1].includes(i)); r = TL.apply(G, s, i, { move: 'act', args: { a: { type: 'rest' } } }); assert.ok(r.ok, r.error); s = r.state; }
  r = TL.apply(G, s, 1, { move: '_seat', args: { seat: 1, person: false } }); assert.ok(r.ok, r.error); same(G.active(r.state), [0]);
});
