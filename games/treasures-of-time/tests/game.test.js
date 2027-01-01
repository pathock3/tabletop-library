// Treasures of Time: its rules, whole random and recorded games, its computer players and its pieces.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'bots', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`games/treasures-of-time/${f}.js`), { filename: `games/treasures-of-time/${f}.js` });
const { G, P, E, D } = vm.runInThisContext('({ G: TreasuresGame, P: TreasuresPieces, E: TreasureRules, D: GAME_DATA })');
const start = (seats, seed = 3) => TL.newGame(G, { seats, seed });
const does = (s, seat, move, args = {}) => { const r = TL.apply(G, s, seat, { move, args }); assert.ok(r.ok, move + ': ' + r.error); assert.equal(G.check(r.state), null); return r.state; };
const nobody = s => { while (s.phase === 'sale' && s.house.step === 'bid') s = does(s, TL.active(G, s)[0], 'pass'); while (s.phase === 'sale' && s.house.step === 'trim') { const i = TL.active(G, s)[0]; s = does(s, i, 'discard', { card: s.house.hands[i][0] }); } return s; };

test('the pieces: all drawn, pieces.csv matches: 49 treasures in all, 60 bid cards', () => { assert.deepEqual(piecesProblems('treasures-of-time', G, P), []); const n = re => P.components.filter(c => re.test(c.deck || '')).reduce((a, c) => a + c.count, 0); assert.equal(n(/^treasures$/), 49); assert.equal(n(/^bids-/), 60); });
test('rule: the treasures by the number of players, and half of them in each round; two players have one round with all', () => {
  for (const [n, total, first] of [[2, 17, 17], [3, 25, 13], [4, 33, 17], [5, 41, 21], [6, 49, 25]]) { const s = start(n); assert.equal(E.deck(n).length, total); assert.equal(s.house.queue.length + s.house.lots.length, first); assert.equal(s.later.length, total - first); assert.equal(s.house.queue.length, 2); }
});
test('rule: round two sells the rest, with fresh bid decks, and what was bought is kept', () => {
  let s = start(3); s = does(s, 0, 'bid', { amount: 1 }); s = does(s, 1, 'pass'); s = does(s, 2, 'pass'); const lot = s.house.queue[0]; s = does(s, 0, 'pay', { cards: [s.house.hands[0][0]] }); if (s.house.step === 'hold') s = does(s, 0, 'assign', { era: 'greece' }); assert.deepEqual(s.won[0], [lot]);
  while (s.phase === 'sale') s = nobody(s); assert.equal(s.phase, 'recess'); for (const i of [0, 1, 2]) s = does(s, i, 'ready'); assert.equal(s.round, 2); assert.deepEqual(s.won[0], [lot]); assert.deepEqual(s.house.hands.map(h => h.length), [3, 3, 3]); assert.deepEqual(s.house.discards, [[], [], []]);
  while (s.phase === 'sale') s = nobody(s); assert.equal(s.phase, 'over');
});
test('rule: the two best of each era count, the lowest era is dropped (not with two players), the wild card is worth the highest', () => {
  const s = start(4); s.won = [['egypt-8', 'egypt-3', 'egypt-2', 'greece-5', 'viking-4', 'modern-1', 'wild'], ['egypt-1'], [], []]; s.wild = { seat: 0, era: 'greece' };
  const x = E.score(s, 0); assert.equal(x.eras.egypt.score, 11); assert.equal(x.eras.greece.score, 13); assert.ok(x.eras.modern.dropped); assert.equal(x.total, 11 + 13 + 4); assert.equal(E.score(s, 1).total, 1);
  const two = start(2); two.won = [['egypt-4', 'greece-1', 'viking-1', 'modern-2'], []]; assert.equal(E.score(two, 0).total, 8);
});
test('rule: a tie goes to whoever has more of the highest treasures, then of the next', () => {
  const s = start(3); s.won = [['egypt-6', 'egypt-2'], ['greece-4', 'greece-4'], ['viking-5', 'viking-3']]; assert.deepEqual(E.places(s).map(p => p.who), [0, 2, 1]);
});
test('rule: whoever buys the wild card chooses its era before the next auction', () => {
  let seed = 1; while (start(3, seed).house.queue[0] !== 'wild') seed++; let s = start(3, seed); s = does(s, 2, 'bid', { amount: 1 }); s = does(s, 0, 'pass'); s = does(s, 1, 'pass'); s = does(s, 2, 'pay', { cards: [s.house.hands[2][0]] }); assert.deepEqual(TL.active(G, s), [2]);
  assert.ok(!TL.apply(G, s, 0, { move: 'assign', args: { era: 'egypt' } }).ok); s = does(s, 2, 'assign', { era: 'egypt' }); assert.equal(E.score(s, 2).total, 6); assert.notEqual(s.house.step, 'hold');
});
test('nobody sees the cards of the others, nor what is still to come', () => { const s = start(3), v = G.viewFor(s, 1); assert.ok(v.house.hands[0].every(c => !c) && v.house.hands[1].every(c => c) && v.later.every(c => !c) && v.house.lots.every(c => !c) && v.house.decks.flat().every(c => !c)); });
test('whole random games at every table size, with out-of-turn taps', () => TL.fuzz(G, { seeds: 1, seats: [2, 3, 4, 5, 6], undo: false }));
test('the campaign: one rival, more of them in the middle, a duel at the end; only an outright win counts', () => {
  assert.deepEqual(D.campaign.map(L => L.who.length), [1, 2, 3, 2, 1]);
  D.campaign.forEach((L, i) => { let s = TL.newGame(G, { seed: 5, seats: L.who.length + 1, ...TL.campaign.start(L) }); assert.equal(s.camp, i); assert.equal(s.seats, L.who.length + 1); const random = TL.random({ rng: 2 }); for (let k = 0; k < 60; k++) { const j = TL.active(G, s)[0]; s = does(s, j, ...(({ move, args }) => [move, args])(TL.bots.choose(G, s, j, L.level, random))); } });
  const s = TL.newGame(G, { seed: 5, seats: 2, ...TL.campaign.start(D.campaign[0]) }); s.phase = 'over'; s.won = [['egypt-4'], ['egypt-1']]; assert.deepEqual(G.campaignResult(s), { beat: D.campaign[0].id }); s.won.reverse(); assert.deepEqual(G.campaignResult(s), {}); s.won = [['egypt-4'], ['greece-4']]; assert.deepEqual(G.campaignResult(s), {}, 'a shared win beats nobody');
});
golden('treasures-of-time', G, { 'the computer in every seat, every level': { seeds: 5, play(seed, note) {
  const n = 2 + seed % 5, lv = i => ['capable', 'expert', 'master'][(seed + i) % 3], random = TL.random({ rng: seed }); let s = TL.newGame(G, { seats: n, seed }); note(s);
  for (let k = 0; k < 6000 && !G.isOver(s); k++) { const i = TL.active(G, s)[0], r = TL.apply(G, s, i, TL.bots.choose(G, s, i, lv(i), random)); assert.ok(r.ok, r.error); s = r.state; note(s); }
} } });
