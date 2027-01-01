// Flip Wizard: its rules, whole random and recorded games, its computer wizards and its pieces.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');
const { skip, later, page, tap, button } = require('../../../tests/pages');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'bots', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`games/flip-wizard/${f}.js`), { filename: `games/flip-wizard/${f}.js` });
const { G, P, E, D } = vm.runInThisContext('({ G: FlipWizardGame, P: FlipWizardPieces, E: FlipRules, D: GAME_DATA })');
const people = [{ kind: 'human', name: 'A' }, { kind: 'human', name: 'B' }];
const does = (s, seat, move, args = {}) => { const r = TL.apply(G, s, seat, { move, args }); assert.ok(r.ok, move + ': ' + r.error); return r.state; };
const no = (s, seat, move, args, why) => { const r = TL.apply(G, s, seat, { move, args }); assert.ok(!r.ok); assert.match(r.error, why); };
const start = (options = {}) => TL.newGame(G, { seats: 2, seed: 4, players: people, options });
const dealt = o => does(does(start(o), 0, 'ready'), 1, 'ready');
// a grid made for a test: rows of letters (s w f p), and the pairs in this order
const L = { w: 'sword', W: 'sword2', b: 'fireball', B: 'fireball2', s: 'shield', S: 'shield2', f: 'force', F: 'force2' };
function lay(rows0, rows1, pairs, o) { const s = does(does(dealt(o), 0, 'ready'), 1, 'ready'), n = {}; s.grid = [rows0, rows1].map(r => [...r.join('')].map(c => L[c] + '#' + (n[c] = (n[c] || 0) + 1))); if (o && o.arrows) s.pairs = pairs.map(([symbol, arrow]) => ({ symbol, arrow })); return s; }
const plain = ['wwwww', 'bbbbb', 'sssss', 'fffff', 'wbsfw'], way = [['sword', 'right'], ['fireball', 'down'], ['shield', 'left'], ['force', 'up']];
const pass = s => { for (const i of [0, 1]) if (s.phase === 'flip' && !s.done[i]) s = does(s, i, 'done'); return s; };

test('the pieces: all drawn, pieces.csv matches, 42 cards in each deck', () => { assert.deepEqual(piecesProblems('flip-wizard', G, P), []); assert.equal(E.deck.length, 42); assert.equal(D.health, 42); assert.equal(P.components.filter(c => c.deck === 'black').reduce((a, c) => a + c.count, 0), 42); });
test('rule: when both are ready, 25 of the 42 are dealt to each; the time, or both being ready, turns them down', () => {
  let s = start(); s = does(s, 1, 'ready'); assert.equal(s.phase, 'ready'); no(s, 1, 'ready', {}, /waiting/); s = does(s, 0, 'ready'); assert.equal(s.phase, 'memorise'); assert.deepEqual(s.grid.map(g => g.length), [25, 25]);
  assert.equal(does(s, 0, 'time').phase, 'flip'); no(s, 0, 'flip', { i: 0 }, /not now/); s = does(does(s, 0, 'ready'), 1, 'ready'); assert.equal(s.phase, 'flip'); no(s, 0, 'time', {}, /not now/);
});
test('rule: the first card says what to match; another symbol counts and is the next to match; a symbol that is over ends your round', () => {
  const q = dealt(); assert.deepEqual(q.pairs, []); assert.equal(q.cfg.arrows, false);
  let s = does(lay(plain, plain), 0, 'flip', { i: 4 }); assert.deepEqual(s.type, ['sword', null]); s = does(s, 0, 'flip', { i: 0 }); s = does(s, 0, 'flip', { i: 6 });          // swords, then a fireball
  assert.deepEqual(s.type, ['fireball', null]); assert.deepEqual(s.shut, [['sword'], []]); assert.deepEqual(Object.keys(s.up[0]), ['0', '4', '6']); assert.ok(!s.done[0]); assert.equal(G.legalMoves(s, 0).length, 1 + 22);
  s = does(s, 0, 'flip', { i: 1 }); assert.ok(s.done[0]); assert.equal(s.wrong[0], 1); assert.ok(!s.up[0][1]); no(s, 0, 'flip', { i: 7 }, /done/); assert.equal(s.phase, 'flip', 'the other one goes on');
  for (const i of [10, 15, 0, 5]) s = does(s, 1, 'flip', { i }); assert.deepEqual(s.shut[1], ['shield', 'force', 'sword']); s = does(s, 1, 'done'); assert.equal(s.phase, 'battle'); assert.deepEqual(s.report.had.map(h => h.sword), [2, 1]);
});
test('a round begun when the symbols still came in order is finished that way, and the next one is not', () => {
  let s = lay(plain, plain); s.pairs = way.map(([symbol]) => ({ symbol })); delete s.type; delete s.shut; s = does(s, 0, 'flip', { i: 5 }); assert.ok(s.done[0]); assert.ok(TL.bots.choose(G, s, 1, 'casual', TL.random({ rng: 1 })));
  s = does(s, 1, 'done'); assert.equal(s.k, 1); for (let k = 0; k < 3; k++) s = pass(s); s = does(does(s, 0, 'ready'), 1, 'ready'); assert.deepEqual(s.pairs, []); assert.deepEqual(s.type, [null, null]);
});
test('variant arrows: four pairs a round, each symbol and each arrow once, not shown until the cards are down', () => { const s = dealt({ arrows: true }); assert.deepEqual(G.viewFor(s, 0).pairs, []); assert.equal(G.viewFor(does(s, 0, 'time'), 0).pairs.length, 4); assert.equal(new Set(s.pairs.map(p => p.symbol)).size, 4); assert.equal(new Set(s.pairs.map(p => p.arrow)).size, 4); });
test('variant arrows: along the arrow and never back; a wrong card stops you, and turns down again', () => {
  let s = lay(plain, plain, way, { arrows: true }); s = does(s, 0, 'flip', { i: 1 }); no(s, 0, 'flip', { i: 0 }, /back/); assert.ok(s.up[0][1]); no(s, 0, 'flip', { i: 1 }, /up/);
  s = does(s, 0, 'flip', { i: 6 }); assert.equal(s.wrong[0], 6); assert.ok(s.done[0]); assert.ok(!s.up[0][6]); no(s, 0, 'flip', { i: 2 }, /done/);
  s = does(s, 1, 'done'); assert.equal(s.k, 1); s = does(s, 0, 'flip', { i: 5 }); assert.equal(s.wrong[0], null); assert.deepEqual(Object.keys(s.up[0]), ['1', '5']);
  assert.deepEqual(['right', 'left', 'down', 'up'].map(a => E.lineOf(7, a)), [2, 2, 1, 3]);
});
test('rule: the battle: swords against shields, fireballs against force fields, shields left over hurt, force fields left over heal 2 each, doubles count as two', () => {
  let s = lay(['Wwwww', 'bbbbb', 'sssss', 'fffff', 'wbsfw'], plain, way, { arrows: true });
  for (const i of [0, 1, 2]) s = does(s, 0, 'flip', { i }); s = does(s, 1, 'flip', { i: 0 }); s = pass(s);          // swords 4 : 1
  s = does(s, 0, 'flip', { i: 5 }); s = pass(s);          // fireballs 1 : 0
  s = does(s, 0, 'flip', { i: 14 }); s = does(s, 0, 'flip', { i: 13 }); s = does(s, 0, 'flip', { i: 12 }); s = does(s, 1, 'flip', { i: 14 }); s = pass(s);          // shields 3 : 1
  s = does(s, 0, 'flip', { i: 15 }); s = does(s, 1, 'flip', { i: 15 }); s = does(s, 1, 'flip', { i: 16 }); s = does(s, 1, 'flip', { i: 17 }); s = pass(s);          // force 1 : 3
  // A's 4 swords against 1 shield: B −3; A's 1 fireball against 3 force fields: B +4; B's 1 sword against 3 shields: B −2; B's 0 fireballs against 1 force field: A +2
  assert.equal(s.phase, 'battle'); assert.deepEqual(s.report.change, [2, -1]); assert.deepEqual(s.hp, [44, 41]);
  s = does(does(s, 0, 'ready'), 1, 'ready'); assert.equal(s.phase, 'memorise'); assert.equal(s.round, 2);
});
test('rule: at no health you lose, both at once is lost by both; and the handicap grows with each win in a row', () => {
  const end = (hp, handicap) => { let s = lay(plain, plain, way, { arrows: true }); s.cfg.handicap = handicap || [0, 0]; s.hp = hp; for (const i of [0, 1, 2]) s = does(does(s, 0, 'flip', { i }), 1, 'flip', { i }); for (let k = 0; k < 4; k++) s = pass(s); return s; };
  let s = end([9, 3], [1, 0]); assert.equal(s.phase, 'over'); assert.deepEqual(G.result(s).winners, [0]); assert.deepEqual(E.nextHandicap(s), [2, 0]); assert.deepEqual(start({ handicap: [2, 0] }).hp, [40, 42]);
  s = end([2, 3]); assert.deepEqual(G.result(s).winners, []); assert.deepEqual(E.nextHandicap(s), [0, 0]); s = end([3, 9], [4, 0]); assert.deepEqual(E.nextHandicap(s), [0, 1]);
});
test('nobody can see a card that lies face down, and a computer remembers only a part', () => {
  let s = lay(plain, plain, way); s = does(s, 0, 'flip', { i: 0 }); for (const seat of [0, 1]) { const v = G.viewFor(s, seat); assert.equal(v.grid.flat().filter(Boolean).length, 1); assert.deepEqual(v.mind, [[], []]); }
  s = TL.newGame(G, { seats: 2, seed: 2, players: [{ kind: 'human' }, { kind: 'bot', level: 'casual' }] }); s = does(does(s, 0, 'ready'), 1, 'ready'); assert.equal(G.viewFor(s, 0).grid[1].filter(Boolean).length, 0);
  const n = l => { let k = 0; for (let i = 0; i < 40; i++) { const q = does(does(TL.newGame(G, { seats: 2, seed: i, players: people }), 0, 'ready'), 1, 'ready'); k += Object.keys(E.belief(q, 1, G.rivals.dials(l))).length; } return k / 1000; }; const five = ['casual', 'skilled', 'expert', 'master'].map(n); five.forEach((x, i) => assert.ok(x < .95 && (!i || x > five[i - 1]), five.join()));
});
test('a friend who takes the computer\'s place still says when they are ready', () => {
  let s = TL.newGame(G, { seats: 2, seed: 2, players: [{ kind: 'human' }, { kind: 'bot', level: 'casual' }] }); s = does(s, 1, 'ready'); s = does(s, 1, '_seat', { seat: 1, person: true, name: 'Emily' }); assert.deepEqual(s.ready, [false, false]); assert.deepEqual(s.bots, [false, false]); s = does(s, 1, '_seat', { seat: 1, person: false }); assert.ok(s.bots[1]);
});
test('whole random games, with out-of-turn taps', () => TL.fuzz(G, { seeds: 4, seats: [2], undo: false }));
test('variant arrows: whole random games', () => TL.fuzz(G, { seeds: 3, seats: [2], undo: false, options: { arrows: true } }));
test('a game begun before the arrows were a variant goes on with them', () => { let s = start(); delete s.cfg.arrows; s = does(does(s, 0, 'ready'), 1, 'ready'); assert.ok(s.pairs.every(p => p.arrow)); });
test('a tap meant for the cards that were just there does nothing: no card is turned and no symbol skipped in the first moment', { skip }, async () => {
  const p = await page('flip-wizard'), g = () => JSON.parse(p.w.localStorage.getItem('tl2-flip-wizard-game')).state, card = i => p.d.querySelectorAll('.near .t-card')[i];
  try {
    tap(p, button(p, /^Custom game/)); tap(p, button(p, /^Play$/)); await later(60); tap(p, button(p, /^Deal/)); for (let i = 0; i < 40 && g().phase !== 'memorise'; i++) await later(50);
    tap(p, button(p, /^I am ready$/)); tap(p, button(p, /^Tap again/)); for (let i = 0; i < 40 && g().phase !== 'flip'; i++) await later(50);
    const seen = () => Object.keys(g().up[0]).length + (g().wrong[0] !== null); card(12).dispatchEvent(new p.w.MouseEvent('pointerdown', { bubbles: true })); tap(p, card(12)); const stop = button(p, /^I am done$/); tap(p, stop); assert.equal(seen(), 0); assert.equal(g().done[0], false);
    await later(1100); if (button(p, /^I am done$/)) tap(p, button(p, /^I am done$/)); tap(p, button(p, /^Tap again to stop$/)); assert.ok(g().done[0] || g().phase === 'battle'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('the computer flips faster once the other wizard only waits', () => { assert.ok(G.botWait({ phase: 'flip', done: [true, false] }, 1) < G.botWait({ phase: 'flip', done: [false, false] }, 1)); });
test('the campaign: a small grid first, and the same grid with a better memory after that', () => {
  const camp = i => TL.newGame(G, { seed: 5, ...TL.campaign.start(D.campaign[i]) });
  D.campaign.forEach((L, i) => { let s = camp(i); assert.equal(s.camp, i); assert.deepEqual(s.hp, [L.health, L.health]); s = does(does(s, 0, 'ready'), 1, 'ready'); assert.deepEqual(s.grid.map(g => g.length), [L.grid ** 2, L.grid ** 2]); if (i) assert.ok(L.ai.knows * L.grid ** 2 > D.campaign[i - 1].ai.knows * D.campaign[i - 1].grid ** 2 && L.grid >= D.campaign[i - 1].grid, 'more cards'); });
  let s = does(does(camp(0), 0, 'ready'), 1, 'ready'); s = does(s, 0, 'time'); no(s, 0, 'flip', { i: 9 }, /not now/); assert.deepEqual(['right', 'left', 'down', 'up'].map(a => E.lineOf(5, a, 3)), [2, 0, 1, 1]);
  s.phase = 'over'; s.hp = [4, 0]; assert.deepEqual(G.campaignResult(s), { beat: 'apprentice' }); s.hp = [0, 0]; assert.deepEqual(G.campaignResult(s), {}); assert.deepEqual(G.campaignResult(Object.assign(start(), { phase: 'over', hp: [4, 0] })), {});
});
golden('flip-wizard', G, { 'two computer wizards, every level': { seeds: 4, play(seed, note) {
  const players = [{ kind: 'bot', level: ['casual', 'skilled', 'master'][seed % 3] }, { kind: 'bot', level: 'expert' }], random = TL.random({ rng: seed }); let s = TL.newGame(G, { seats: 2, seed, players, options: { handicap: [seed, 0], arrows: seed === 2 } }); note(s);
  for (let n = 0; n < 4000 && !G.isOver(s); n++) { const A = TL.active(G, s), i = A[n % A.length], r = TL.apply(G, s, i, TL.bots.choose(G, s, i, players[i].level, random)); assert.ok(r.ok, r.error); s = r.state; note(s); }
} } });
