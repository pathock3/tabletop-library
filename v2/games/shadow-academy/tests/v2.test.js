// Shadow Academy: each rule of the duel on a table made for it, the choices on the main menu, the computer players, whole recorded games, and the pieces.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'bots', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`v2/games/shadow-academy/${f}.js`), { filename: `v2/games/shadow-academy/${f}.js` });
const { ShadowAcademyGame: G, ShadowAcademyPieces: P, ShadowRules: E, GAME_DATA: D } = vm.runInThisContext('({ ShadowAcademyGame, ShadowAcademyPieces, ShadowRules, GAME_DATA })');
const R = D.rules, Z = TL.zones, M = TL.marks, U = TL.duel, at = Z.at, id = p => p.split('#')[0];
const names = (s, zone) => Z.items(s, zone).map(id), of = (s, seat, move) => TL.legalMoves(G, s, seat).filter(m => m.move === move);
const does = (s, move, args = {}, seat = s.turn) => { const r = TL.apply(G, s, seat, { move, args }); assert.ok(r.ok, move + ': ' + r.error); assert.equal(G.check(r.state), null); return r.state; };
const refuses = (s, move, args, why, seat = s.turn) => { const r = TL.apply(G, s, seat, { move, args }); assert.ok(!r.ok); assert.match(r.error, why); };
const start = (options = {}) => { let s = TL.newGame(G, { seats: 2, seed: 7, options: Object.assign({ wilds: ['beach', 'rainforest'] }, options) }); while (s.phase === 'shields') s = does(s, 'shield', of(s, s.turn, 'shield')[0].args); return s; };
// a table made for a test: whose fighters stand where, and how much magic there is
const bring = (s, piece, zone) => { const p = Object.values(s.zones).flatMap(z => z.items).find(q => id(q) === piece && !/^(active|bench)@/.test(Z.where(s, q))); assert.ok(p, 'no ' + piece + ' left'); Z.move(s, p, zone, { face: 'up' }); return p; };
// a card on show in a player's wild, in place of another one
const wants = (s, piece, seat) => { const p = bring(s, piece, at('belt', seat)); while (Z.count(s, at('belt', seat)) > R.belt) Z.move(s, Z.items(s, at('belt', seat)).find(q => q !== p), 'box'); return p; };
function duel({ me = 'swordfish', foe = 'killer-zebra', bench = [], magic = 9, options, shields } = {}) {
  let s = start(options); s = JSON.parse(JSON.stringify(s)); const a = s.turn, b = 1 - a, clear = (n, i) => { for (const p of Z.items(s, at(n, i)).slice()) { M.clear(s, p); Z.move(s, p, 'box'); } };
  s.gone = [3, 3]; s.magic = magic; for (const i of [a, b]) { clear('active', i); clear('bench', i); }
  const my = me && bring(s, me, at('active', a)), his = foe && bring(s, foe, at('active', b)), waits = bench.map(x => bring(s, x, at('bench', a)));
  if (shields !== undefined) while (Z.count(s, at('shields', b)) > shields) Z.move(s, Z.top(s, at('shields', b)), 'box');
  return { s, a, b, my, his, waits };
}

test('the pieces: everything draws, and pieces.csv matches', () => { assert.deepEqual(piecesProblems('shadow-academy', G, P), []); });

test('the cards: a wild is 30 cards, three of each; every number is there; each element is weak to one other, in a ring', () => {
  for (const w of Object.keys(D.wilds)) {
    const list = E.inWild(w); assert.equal(list.reduce((a, c) => a + c.copies, 0), 30); assert.ok(list.every(c => c.copies === 3)); assert.ok(E.cheapOf(w));
    assert.deepEqual([...E.reserveOf(w)].map(c => c.level), [1, 2, 2, 3, 4, 5]);
  }
  for (const c of D.creatures) { assert.ok(c.health > 0 && c.damage > 0 && c.bigDamage > c.damage && c.bigCost > 0 && c.icon && c.move && c.big, c.id); assert.equal(c.damage % 10 + c.bigDamage % 10 + c.health % 10, 0); }
  assert.equal(['gaia', 'heat', 'water', 'ground'].map(e => D.elements[e].weak).join(), 'heat,water,ground,gaia');
});

test('before the game each hides five shields from their whole wild, or from eight cards; nobody sees the other\u2019s', () => {
  let s = TL.newGame(G, { seats: 2, seed: 3 }); const a = s.turn; assert.equal(Z.count(s, at('offer', a)), 30); assert.equal(of(s, a, 'shield').length, 10, 'one of each kind to tap');
  const strong = of(s, a, 'shield').find(m => E.card(m.args.card).level === 5).args.card; s = does(s, 'shield', { card: strong });
  assert.ok(!JSON.stringify(Z.view(s, 1 - a, G).zones[at('shields', a)]).includes(strong)); assert.ok(JSON.stringify(Z.view(s, a, G).zones[at('shields', a)]).includes(strong));
  for (let k = 1; k < R.shields; k++) s = does(s, 'shield', of(s, a, 'shield')[0].args); assert.equal(s.turn, 1 - a); assert.equal(Z.count(s, at('wild', a)), 25);
  s = start(); assert.equal(s.turn, s.first); for (const i of [0, 1]) { assert.equal(Z.count(s, at('shields', i)), 5); assert.equal(Z.count(s, at('belt', i)), 5); assert.equal(id(U.active(s, i)), E.cheapOf(s.wilds[i]).id); }
  assert.equal(Z.count(TL.newGame(G, { seats: 2, seed: 3, options: { hide: 'some' } }), at('offer', 0)), 8);
});

test('magic: the magic cards you draw are this turn\u2019s magic, and what is left is lost when the turn ends', () => {
  let s = start(); const a = s.turn; assert.equal(s.magic, 5); assert.equal(Z.count(s, at('play', a)), 5);
  s = does(s, 'end'); assert.equal(s.turn, 1 - a); assert.equal(s.magic, 5); assert.equal(Z.count(s, at('hand', a)), 5); assert.equal(Z.count(s, at('discard', a)), 5);
});

test('magic is put on a card over several turns; paid in full a creature comes to your side and a spell goes to your deck', () => {
  let { s, a } = duel({ magic: 4 }); const p = wants(s, 'ancient-turtle', a);
  s = does(s, 'put', { card: p, n: 4 }); assert.equal(M.count(s, p, 'magic'), 4); assert.equal(s.magic, 0); refuses(s, 'put', { card: p, n: 1 }, /not have that much/);
  s.magic = 9; refuses(s, 'put', { card: p, n: 4 }, /does not need/); s = does(s, 'put', { card: p, n: 3 }); assert.ok(U.bench(s, a).includes(p)); assert.equal(M.count(s, p, 'magic'), 0); assert.equal(s.magic, 6);
  const q = wants(s, 'scatter', a); s = does(s, 'put', { card: q, n: 3 }); assert.equal(Z.where(s, q), at('discard', a));
});
test('the wild is a conveyor belt: one in, one out each turn; the one that left can still be paid for until the next covers it, then its magic is lost', () => {
  let s = start(); const a = s.turn, out = Z.top(s, at('belt', a)), next = Z.items(s, at('belt', a))[3], round = x => does(does(x, 'end'), 'end');
  s = does(s, 'put', { card: out, n: 1 }); s = round(s); assert.equal(E.last(s, a), out); assert.equal(M.count(s, out, 'magic'), 1, 'its magic is still on it'); assert.equal(Z.count(s, at('belt', a)), 5); assert.equal(Z.top(s, at('belt', a)), next);
  assert.ok(of(s, a, 'put').some(m => m.args.card === out), 'and it is still for sale');
  s = round(s); assert.equal(E.last(s, a), next); assert.equal(M.count(s, out, 'magic'), 0); refuses(s, 'put', { card: out, n: 1 }, /not in your wild/);
});

test('buying magic: 2 Magic for 3 and 3 Magic for 6, to your discard pile', () => {
  let { s, a } = duel({ magic: 9 }); s = does(s, 'buy', { pile: 'magic-3' }); s = does(s, 'buy', { pile: 'magic-2' }); assert.equal(s.magic, 0); assert.deepEqual(names(s, at('discard', a)).slice(-2), ['magic-3', 'magic-2']); refuses(s, 'buy', { pile: 'magic-2' }, /that much magic/);
});

test('an attack: once a turn, free or stronger for magic; damage stays; the weak element takes double; whoever starts waits a turn', () => {
  let { s, his } = duel(); s = does(s, 'fight', { big: false }); assert.equal(U.health(s, G, his).left, 50 - 30); refuses(s, 'fight', { big: true }, /cannot attack now/);
  const c = E.CARD.swordfish; ({ s, his } = duel({ foe: 'burrowing-elephant', magic: c.bigCost })); s = does(s, 'fight', { big: true }); assert.equal(s.magic, 0); assert.equal(U.health(s, G, his).left, 120 - c.bigDamage);
  ({ s, his } = duel({ foe: 'electric-woodpecker' })); s = does(s, 'fight', { big: false }); assert.equal(U.health(s, G, his).left, 80 - 2 * c.damage, 'heat is weak to water');
  s = start(); refuses(s, 'fight', { big: false }, /first turn/); s = does(s, 'end'); assert.ok(of(s, s.turn, 'fight').length);
});

test('a defeat breaks a shield, and its card goes to its owner\u2019s hand, free to play; with none left, the next one wins', () => {
  let { s, a, b, his } = duel({ me: 'crystal-whale', foe: 'acorn-cutie' }); const shield = Z.top(s, at('shields', b)); s = does(s, 'fight', { big: false });
  assert.equal(Z.where(s, his), 'lost'); assert.equal(Z.count(s, at('shields', b)), 4); assert.equal(Z.where(s, shield), at('hand', b)); assert.ok(!s.over);
  if (E.card(shield).kind === 'creature') { s = does(s, 'end'); const m = of(s, b, 'play').find(x => x.args.card === shield); s = does(s, 'play', m.args); assert.equal(U.active(s, b), shield, 'straight to the fight: nobody was there'); assert.ok(of(s, b, 'fight').length, 'and it may attack at once'); }
  ({ s, a } = duel({ me: 'crystal-whale', foe: 'acorn-cutie', shields: 0 })); s = does(s, 'fight', { big: false }); assert.ok(s.over); assert.equal(s.winner, a);
});

test('the other choice: a shield breaks only when nobody is on guard', () => {
  const options = { breaks: 'empty' }; let { s, b } = duel({ me: 'crystal-whale', foe: 'acorn-cutie', options }); s = does(s, 'fight', { big: false }); assert.equal(Z.count(s, at('shields', b)), 5);
  ({ s, b } = duel({ foe: null, options })); s = does(s, 'fight', { big: false }); assert.equal(Z.count(s, at('shields', b)), 4);
});

test('the bench: three wait; one switch a turn, and the one switched in rests; who steps into an empty place may attack at once', () => {
  let { s, a, my, waits } = duel({ bench: ['stingray', 'thick-walrus', 'shell-bro'] }); refuses(s, 'buy', { pile: 'cheap' }, /bench is full/);
  s = does(s, 'swap', { card: waits[0] }); assert.equal(U.active(s, a), waits[0]); assert.ok(U.bench(s, a).includes(my)); assert.equal(of(s, a, 'fight').length, 0); refuses(s, 'swap', { card: my }, /switched/);
  ({ s, a, waits } = duel({ me: null, bench: ['stingray', 'thick-walrus'] })); s.phase = 'send'; assert.equal(TL.legalMoves(G, s, a).length, 2); s = does(s, 'send', { card: waits[1] }); assert.equal(U.active(s, a), waits[1]); assert.ok(of(s, a, 'fight').length);
});

test('with room for nobody, the last magic of a creature has to wait', () => {
  let { s, a } = duel({ bench: ['stingray', 'thick-walrus', 'shell-bro'], magic: 9 }); const p = wants(s, 'plated-okapi', a);
  assert.equal(E.most(s, a, p), E.card(p).cost - 1); refuses(s, 'put', { card: p, n: 5 }, /bench is full/);
});

test('Scatter takes all magic off a card in the rival\u2019s wild; Lure brings one of yours back to the front, magic and all', () => {
  let { s, a, b } = duel(); const t = Z.items(s, at('belt', b))[2]; M.put(s, t, 'magic', 2); const x = bring(s, 'scatter', at('hand', a)); s = does(s, 'play', { card: x, target: t }); assert.equal(M.count(s, t, 'magic'), 0); assert.equal(Z.where(s, x), at('play', a));
  ({ s, a } = duel()); const back = Z.top(s, at('belt', a)), y = bring(s, 'lure', at('hand', a)); M.put(s, back, 'magic', 1); s = does(s, 'play', { card: y, target: back }); assert.equal(Z.items(s, at('belt', a))[0], back); assert.equal(M.count(s, back, 'magic'), 1);
  // the one that has just left: it comes back, and the end of the row leaves in its place
  ({ s, a } = duel()); s = does(does(s, 'end'), 'end'); const gone = E.last(s, a), end = Z.top(s, at('belt', a)), z = bring(s, 'lure', at('hand', a)), full = Z.count(s, at('belt', a)); s = does(s, 'play', { card: z, target: gone });
  assert.equal(Z.items(s, at('belt', a))[0], gone); assert.equal(Z.count(s, at('belt', a)), full); assert.equal(E.last(s, a), end);
});

test('always for sale: five of the weakest, or a reserve of six whose creatures come back to it when they are defeated', () => {
  let { s, a } = duel({ magic: 4 }); s = does(does(s, 'buy', { pile: 'cheap' }), 'buy', { pile: 'cheap' }); assert.equal(U.bench(s, a).length, 2); refuses(s, 'buy', { pile: 'cheap' }, /that much magic/);
  s = start({ stock: 'reserve' }); a = s.turn; assert.equal(Z.count(s, at('cheap', a)), 5, 'and the sixth is fighting'); s.magic = 9;
  const three = Z.items(s, at('cheap', a)).find(p => E.card(p).level === 3); s = does(s, 'buy', { pile: 'cheap', card: three }); assert.ok(U.bench(s, a).includes(three));
  const first = U.active(s, a); s = does(s, 'end'); M.put(s, first, 'damage', 25); s = does(s, 'fight', { big: false }); assert.equal(Z.where(s, first), at('cheap', a));
});

test('removing cards: with that choice, one card you played a turn leaves your deck for good', () => {
  let s = start(); refuses(s, 'trim', { card: Z.items(s, at('play', s.turn))[0] }, /one card a turn/);
  s = start({ trim: 'yes' }); const a = s.turn, p = Z.items(s, at('play', a))[0]; s = does(s, 'trim', { card: p }); assert.equal(Z.where(s, p), 'lost'); assert.equal(s.magic, 5, 'its magic still counts'); assert.equal(of(s, a, 'trim').length, 0);
});

test('stamina instead of magic: a strong attack tires the creature, and some comes back each turn', () => {
  let { s, a, my } = duel({ options: { pay: 'stamina' }, foe: 'burrowing-elephant', magic: 0 }); M.set(s, my, 'stamina', R.stamina.most); const cost = E.bigCost(s, E.card(my));
  s = does(s, 'fight', { big: true }); assert.equal(M.count(s, my, 'stamina'), R.stamina.most - cost); s = does(does(s, 'end'), 'end'); assert.equal(s.turn, a); assert.equal(M.count(s, my, 'stamina'), Math.min(R.stamina.most, R.stamina.most - cost + R.stamina.back));
});

test('Undo stops at a new turn and at a broken shield, not at magic you put on a card', () => {
  const s = start(), stops = (x, y) => G.undoStops(x, y); const put = does(s, 'put', of(s, s.turn, 'put')[0].args); assert.ok(!stops(s, put)); assert.ok(stops(s, does(s, 'end')));
  const d = duel({ me: 'crystal-whale', foe: 'acorn-cutie' }).s; assert.ok(stops(d, does(d, 'fight', { big: false })));
});

test('the computer: hard beats easy, and every mix of choices plays to its end', () => {
  const mixes = [{}, { stock: 'reserve', trim: 'yes' }, { hide: 'some', pay: 'stamina' }]; let hard = 0;
  for (let k = 0; k < 6; k++) { const strong = k % 2, random = TL.random({ rng: 50 + k }); let s = TL.newGame(G, { seats: 2, seed: 90 + k, options: mixes[k % 3] }), n = 0; while (!G.isOver(s) && n++ < 1500) { const i = TL.active(G, s)[0]; s = does(s, ...(m => [m.move, m.args, i])(TL.bots.choose(G, s, i, i === strong ? 'hard' : 'easy', random))); } assert.ok(G.isOver(s)); if (s.winner === strong) hard++; }
  assert.ok(hard >= 5, hard + ' of 6');
});

golden('shadow-academy', G, { 'the computer on both sides, every mix of choices': { seeds: 5, play(seed, note) {
  const options = Object.fromEntries(Object.entries(D.choices).map(([k, c], i) => [k, k === 'breaks' ? 'defeat' : c.list[(seed >> i) % 2][0]])), random = TL.random({ rng: TL.seedFrom('sa' + seed) }); let s = TL.newGame(G, { seats: 2, seed, options }); note(s);
  for (let n = 0; n < 1500 && !G.isOver(s); n++) { const i = TL.active(G, s)[0], r = TL.apply(G, s, i, TL.bots.choose(G, s, i, ['easy', 'medium', 'hard'][(seed + i) % 3], random)); assert.ok(r.ok, r.error); s = r.state; note(s); }
} } });
