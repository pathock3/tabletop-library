// GLADIATORS (but monsters): its rules, whole random and recorded games, its computer players and its pieces.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'bots', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`games/gladiators/${f}.js`), { filename: `games/gladiators/${f}.js` });
const { G, P, E, D } = vm.runInThisContext('({ G: GladiatorsGame, P: ArenaPieces, E: ArenaRules, D: GAME_DATA })');
const start = (seats, seed = 3) => TL.newGame(G, { seats, seed });
const does = (s, seat, move, args = {}) => { const r = TL.apply(G, s, seat, { move, args }); assert.ok(r.ok, move + ': ' + r.error); assert.equal(G.check(r.state), null); return r.state; };
// the last lot of the sale is up, and these are the monsters everybody bought: nobody wants the last one
function arena(hands, seed) { let s = start(hands.length, seed); s.hand = hands; s.house.lots = []; s.house.queue = s.house.queue.slice(0, 1); s.house.queue = [E.deck(s.seats).find(c => !hands.flat().includes(c) && !s.removed.includes(c))]; s.removed = []; while (s.phase === 'sale') s = does(s, TL.active(G, s)[0], 'pass'); return s; }

test('the pieces: all drawn, pieces.csv matches: 40 monsters, bid cards for six', () => { assert.deepEqual(piecesProblems('gladiators', G, P), []); const n = re => P.components.filter(c => re.test(c.deck || '')).reduce((a, c) => a + c.count, 0); assert.equal(n(/^monsters$/), 40); assert.equal(n(/^bids-/), 60); });
test('rule: the monsters by the number of players, some of them taken out', () => { for (const [n, pile, out] of [[2, 18, 6], [3, 21, 7], [4, 24, 8], [5, 27, 9], [6, 30, 10]]) { const s = start(n); assert.equal(s.house.queue.length + s.house.lots.length, pile); assert.equal(s.removed.length, out); } });
test('rule: higher wins, an element doubles against the one it beats, a tie stays, a 1 defeats the highest', () => {
  const b = (x, y, w) => assert.equal(E.beats(x, y, 8), w, x + ' ' + y);
  b('water-5', 'water-4', true); b('water-4', 'gears-4', false); b('water-3', 'magma-5', true); b('magma-5', 'water-3', false); b('magma-3', 'gears-5', true); b('gears-3', 'electricity-5', true); b('electricity-3', 'water-5', true); b('water-3', 'magma-6', false);
  b('gears-1', 'water-8', true); b('magma-1', 'water-8', true); b('water-8', 'gears-1', false); b('gears-1', 'water-7', false);
});
test('rule: most monsters first; the winner of a battle keeps the monster in front and goes first; an empty hand picks up; the last one with monsters wins', () => {
  let s = arena([['water-2', 'gears-6'], ['magma-3', 'water-5', 'water-1'], []]); assert.equal(s.phase, 'battle'); assert.deepEqual(s.ring.order, [1, 0]); assert.deepEqual(s.outs, [2]);
  s = does(s, 1, 'play', { card: 'magma-3' }); assert.ok(!TL.apply(G, s, 1, { move: 'play', args: { card: 'water-5' } }).ok); s = does(s, 0, 'play', { card: 'water-2' });
  assert.deepEqual([s.front[0], s.gone, s.ring.order], [['water-2'], ['magma-3'], [0, 1]]); s = does(s, 0, 'play', { card: 'gears-6' }); s = does(s, 1, 'play', { card: 'water-1' });
  assert.deepEqual([s.hand[0].slice().sort(), s.front[0], s.hand[1]], [['gears-6', 'water-2'], [], ['water-5']]); s = does(s, 0, 'play', { card: 'gears-6' }); s = does(s, 1, 'play', { card: 'water-5' }); assert.equal(s.phase, 'over'); assert.deepEqual(G.result(s).winners, [0]);
});
test('rule: a tie for the most is fought out with a hidden monster each; the winner chooses who goes first, and the cards go back', () => {
  let s = arena([['water-2'], ['water-2', 'water-5'].slice(1), ['gears-3', 'magma-2']].map((h, i) => (i === 0 ? ['gears-2', 'water-4'] : i === 1 ? h : h))); assert.equal(s.phase, 'reveal'); assert.deepEqual(TL.active(G, s), [0, 2]);
  s = does(s, 0, 'reveal', { card: 'gears-2' }); assert.equal(G.viewFor(s, 2).reveal.picks[0], '?'); assert.equal(G.viewFor(s, 0).reveal.picks[0], 'gears-2'); s = does(s, 2, 'reveal', { card: 'gears-3' }); assert.deepEqual([s.phase, s.chooser], ['choose', 2]); assert.equal(s.hand[2].length, 2);
  s = does(s, 2, 'first', { who: 1 }); assert.deepEqual(s.ring.order, [1, 2, 0]);
  let t = arena([['water-2'], ['gears-2']]); for (let k = 0; k < 3; k++) { t = does(t, 0, 'reveal', { card: 'water-2' }); t = does(t, 1, 'reveal', { card: 'gears-2' }); } assert.equal(t.phase, 'choose', 'after three ties lots are drawn');
});
test('nobody bought a monster: no winner, and the game still ends', () => { const s = arena([[], []]); assert.equal(s.phase, 'over'); assert.deepEqual(G.result(s).winners, []); assert.ok(G.resultText(s, ['A', 'B']).title); });
test('whole random games at every table size, with out-of-turn taps', () => TL.fuzz(G, { seeds: 1, seats: [2, 3, 4, 5, 6], undo: false }));
test('the campaign: one rival, more of them in the middle, a duel at the end; only an outright win counts', () => {
  assert.deepEqual(D.campaign.map(L => L.who.length), [1, 2, 4, 2, 1]);
  D.campaign.forEach((L, i) => { let s = TL.newGame(G, { seed: 5, seats: L.who.length + 1, ...TL.campaign.start(L) }); assert.equal(s.camp, i); assert.equal(s.seats, L.who.length + 1); const random = TL.random({ rng: 2 }); for (let k = 0; k < 60; k++) { const j = TL.active(G, s)[0]; s = does(s, j, ...(({ move, args }) => [move, args])(TL.bots.choose(G, s, j, L.level, random))); } });
  const s = TL.newGame(G, { seed: 5, seats: 2, ...TL.campaign.start(D.campaign[0]) }); s.phase = 'over'; s.hand = s.hand.map((h, i) => (i ? [] : ['water-1'])); s.front = s.hand.map(() => []); assert.deepEqual(G.campaignResult(s), { beat: D.campaign[0].id }); s.hand.reverse(); assert.deepEqual(G.campaignResult(s), {});
});
golden('gladiators', G, { 'the computer in every seat, every level': { seeds: 5, play(seed, note) {
  const n = 2 + seed % 5, lv = i => ['capable', 'expert', 'master'][(seed + i) % 3], random = TL.random({ rng: seed }); let s = TL.newGame(G, { seats: n, seed }); note(s);
  for (let k = 0; k < 6000 && !G.isOver(s); k++) { const i = TL.active(G, s)[0], r = TL.apply(G, s, i, TL.bots.choose(G, s, i, lv(i), random)); assert.ok(r.ok, r.error); s = r.state; note(s); }
} } });
