// Mountaineering: each rule, whole recorded games; its computer players and pieces.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'mountains', 'rules', 'bots', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`games/mountaineering/${f}.js`), { filename: `games/mountaineering/${f}.js` });
const { G, P, E, D } = vm.runInThisContext('({ G: MountaineeringGame, P: MountaineeringPieces, E: Climb, D: GAME_DATA })');
const start = (seats = 2, seed = 3) => TL.newGame(G, { seats, seed, options: { mountain: 'kilimanjaro' } }), copy = x => JSON.parse(JSON.stringify(x));
// a climb with a die that shows what the test wants
const climb = (s, value, die) => { const t = copy(s); if (die) t.die = die; E.climb(t, { die: () => value, pick: a => a[0] }); return t; };
const at = (s, pos) => { TL.track.set(s, 'climb', s.turn, pos); return s; };

test('the pieces: all drawn, and pieces.csv matches', () => { assert.deepEqual(piecesProblems('mountaineering', G, P), []); });
test('Kilimanjaro is a line from Machame Gate to Uhuru Peak through three zones; Everest is coming soon and cannot be started', () => {
  const m = E.mountain('kilimanjaro').spaces; assert.deepEqual([m[0].camp, m[m.length - 1].camp], ['Machame Gate', 'Uhuru Peak']); assert.ok(m[0].star); assert.deepEqual([...new Set(m.map(p => p.zone))], ['rainforest', 'desert', 'arctic']);
  assert.deepEqual(m.map((p, i) => (p.camp ? i : -1)).filter(i => i >= 0), [0, 5, 10, 15, 20, 25, 30]); assert.deepEqual(m.map((p, i) => (p.star ? i : -1)).filter(i => i >= 0), [0, 10, 25]);
  assert.equal(start(2).mountain, 'kilimanjaro'); assert.equal(TL.newGame(G, { seats: 2, seed: 1, options: { mountain: 'everest' } }).mountain, 'kilimanjaro');
});
test('the weather is his sheet\'s: spaces and fatigue for every roll, in every zone', () => {
  const want = { rainforest: ['3s 2s 2s 1s 1s 1sf', '2s 2s 1s 1s 1sf 1sf', '2s 1s 1s 1sf 1sf f'], desert: ['3s 2s 2s 1s 1s 1sf', '2s 2s 1s 1sf 1sf f', '2s 1s 1sf 1sf f f'], arctic: ['2s 2s 1s 1s 1sf 1sf', '2s 1s 1s 1sf 1sf f', '1s 1s 1sf 1sf f f'] };
  for (const [z, rows] of Object.entries(want)) D.dice.forEach(([die], k) => assert.equal(D.zones[z].weather[die].rolls.slice().reverse().map(([n, f]) => (n ? n + 's' : '') + (f ? 'f' : '')).join(' '), rows[k], z + ' ' + die));
});
test('rule: a turn starts at the start, rested, with a die pulled out; you climb before you may go back', () => {
  const s = start(); assert.equal(s.fatigue, 0); assert.ok(D.dice.some(d => d[0] === s.die)); assert.deepEqual([0, 1].map(i => E.at(s, i)), [0, 0]);
  assert.deepEqual(TL.legalMoves(G, s, s.turn).map(m => m.move), ['climb']); assert.equal(TL.apply(G, s, s.turn, { move: 'retreat' }).ok, false); assert.equal(TL.apply(G, s, 1 - s.turn, { move: 'climb' }).ok, false);
  const seen = new Set(); for (let seed = 1; seed < 40; seed++) seen.add(start(2, seed).die); assert.equal(seen.size, 3, 'any of the three dice');
});
test('rule: the weather where you stand says how far you go; then climb on or go back to the last camp', () => {
  const s = climb(start(), 6, 'green'), who = s.turn; assert.equal(E.at(s, who), 3); assert.equal(s.fatigue, 0); assert.deepEqual(TL.legalMoves(G, s, who).map(m => m.move), ['climb', 'retreat']);
  const back = TL.apply(G, s, who, { move: 'retreat' }).state; assert.equal(E.at(back, who), 0); assert.equal(back.turn, 1 - who); assert.equal(back.steps, 0);
  const on = climb(s, 4, 'green'); assert.equal(E.at(on, who), 5); assert.equal(E.at(TL.apply(G, climb(on, 6, 'green'), who, { move: 'retreat' }).state, who), 5);
  const camp = climb(at(copy(s), 4), 3, 'green'); assert.equal(E.at(TL.apply(G, camp, who, { move: 'retreat' }).state, who), 5, 'in a camp you stay there');
});
test('rule: tired twice in a turn, back to the last checkpoint, after moving: that move may still reach one', () => {
  const s = at(start(), 6), who = s.turn, once = climb(s, 1, 'green'); assert.equal(E.at(once, who), 7); assert.equal(once.fatigue, 1); assert.equal(once.turn, who);
  const twice = climb(once, 1, 'green'); assert.equal(E.at(twice, who), 0, 'the start: no star yet'); assert.equal(twice.turn, 1 - who); assert.equal(twice.fatigue, 0, 'the next one is rested');
  const lucky = climb(at(copy(once), 9), 1, 'green'); assert.equal(E.at(lucky, who), 10, 'it reached the star first');
  assert.equal(E.at(climb(at(copy(once), 17), 1, 'red'), who), 10, 'no way up, and back past a plain camp');
});
test('rule: the first to reach the peak wins at once, also with a roll that goes past it', () => {
  const s = at(start(), 28), who = s.turn, w = climb(s, 6, 'green'); assert.equal(w.winner, who); assert.equal(E.at(w, who), 30); assert.ok(G.isOver(w)); assert.deepEqual(G.result(w), { winners: [who] }); assert.deepEqual(TL.active(G, w), []);
});
test('the campaign: the first climbs end at a camp, the others at the peak; a level is beaten by being there first', () => {
  const D = vm.runInThisContext('GAME_DATA'); D.campaign.forEach((L, camp) => {
    let s = TL.newGame(G, { seats: L.who.length + 1, seed: 3, level: L.id, players: [{ kind: 'human' }].concat(L.who.map(() => ({ kind: 'bot', level: L.level }))) }); assert.equal(s.camp, camp); assert.equal(E.goal(s), L.to || ''); assert.equal(E.map(s)[E.top(s)].camp, L.to || 'Uhuru Peak'); for (const n of L.who) assert.ok(D.people[n], n);
    const random = TL.random({ rng: 7 + camp }); for (let k = 0; k < 3000 && !G.isOver(s); k++) s = TL.apply(G, s, s.turn, TL.bots.choose(G, s, s.turn, L.level, random)).state;
    assert.equal(E.at(s, s.winner), E.top(s)); assert.match(G.resultText(s, ['A', 'B', 'C', 'D']).title, L.to ? new RegExp(L.to) : /the summit/);
  });
});
test('whole random games, alone and with eight', () => { TL.fuzz(G, { seeds: 4, seats: [1, 2, 8], maxSteps: 60000 }); });
golden('mountaineering', G, { 'random games': { seeds: 8, play(seed, note) {
  const random = TL.random({ rng: TL.seedFrom('climb' + seed) }); let s = start(1 + seed % 4, seed), k = 0; note(s);
  for (; k < 3000 && !G.isOver(s); k++) { const r = TL.apply(G, s, s.turn, TL.bots.choose(G, s, s.turn, ['casual', 'skilled', 'master'][seed % 3], random)); assert.ok(r.ok, r.error); s = r.state; note(s); }
  assert.ok(G.isOver(s));
} } });
