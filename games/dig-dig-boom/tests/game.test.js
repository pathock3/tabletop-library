// Dig Dig BOOM! rebuilt on the engine: the original game's rules and computer opponents under the engine's table (whole recorded games), the opponents
// digging on their own clocks, the game's own Undo, saves from earlier in December 2026, whole games for one player and for two, and the freeze fix.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
const FILES = ['data', 'cards', 'dig', 'board', 'run', 'ai', 'pieces', 'art', 'show', 'theme', 'table', 'game'];
for (const f of FILES) vm.runInThisContext(read(`games/dig-dig-boom/${f}.js`), { filename: `games/dig-dig-boom/${f}.js` });
const L = vm.runInThisContext('({ DDB, Engine, Dig, Run, Match, Duel, Board, DigDigBoomGame, DigDigBoomPieces })');
const { DigDigBoomGame: G, DDB: D, Match, Dig } = L;
// a random player that digs on more than it banks (so Digs go deep), and lets the clock run about a third of the time
function play(seed, seats, o = {}) {
  let s = TL.newGame(G, { seed, seats, names: ['Ann', 'Bo'] });
  const rng = TL.random({ r: seed * 7919 + 1 }, 'r');
  let steps = 0, looped = false;
  for (; !G.isOver(s) && steps < (o.max || 40000); steps++) {
    const seat = rng.int(0, seats - 1), moves = TL.legalMoves(G, s, seat), mine = moves.filter(m => !(m.args && m.args.t === 'bank'));
    G.viewFor(s, seat);
    if (!moves.length || rng.next() < 0.33) { s = TL.advance(G, s, 400 + rng.int(0, 1500)); continue; }
    let m = mine.length && rng.next() < 0.95 ? rng.pick(mine) : rng.pick(moves);
    if (m.ui && m.ui.select) m = TL.fill(m, rng);
    const r = TL.apply(G, s, seat, m); assert.ok(r.ok, 'seed ' + seed + ': ' + JSON.stringify(m) + ' refused: ' + r.error);
    s = r.state;
    if (Object.values(s.m.runs).some(run => run.dig && run.dig.over && run.dig.over.looped)) looped = true;
    if (o.check) o.check(s);
    if (o.note) o.note(s);
  }
  return { s, steps, looped };
}
const noTwice = s => { const ids = [...s.m.deck, ...s.m.trash, ...Object.values(s.m.runs).flatMap(r => r.owned)].map(c => c.uid); assert.equal(new Set(ids).size, ids.length, 'no Booster card twice'); };

golden('dig-dig-boom', G, {
  'against the three computer opponents': { seeds: 2, play(seed, note) { assert.ok(G.isOver(play(seed, 1, { note }).s)); } },
  'two players': { seeds: 1, play(seed, note) { assert.ok(G.isOver(play(seed + 2, 2, { note }).s)); } },
});

test('whole games against the three computer opponents end, with a winner (seeds 16 and 66 among them, which used to stop)', () => {
  let looped = 0, steps = 0;
  for (const seed of [3, 4, 16, 66]) {
    const r = play(seed, 1, { check: noTwice });
    assert.ok(G.isOver(r.s), 'seed ' + seed + ' finished');
    assert.ok(r.s.m.result.winner, 'someone holds the Crown');
    steps += r.steps; if (r.looped) looped++;
  }
  assert.ok(steps > 400, 'many moves were played: ' + steps);
});

// The freeze, built on purpose: the final round, and a Mine that is a lone Boomerang (it slides itself back in, so no Monster ever comes).
// The original game could never end that round; here the Dig ends after 40 cards, for you and for a computer opponent alike.
test('the final round no longer freezes on a Mine that only goes round in a loop (you, and a computer opponent)', () => {
  let s = dig(toDig(5, true), { t: 'finalok' });
  const boom = L.Engine.cards().find(c => c.name === 'Boomerang');
  const loop = st => { st.mine = [Object.assign({}, boom, { uid: 9000000 + st.seed % 1000 })]; st.known = 0; };
  loop(Match.human(s.m).dig); const hard = s.m.runs.hard; loop(hard.dig);
  s = G.decode(JSON.parse(JSON.stringify(G.encode(s))));
  let n = 0;
  while (!Match.human(s.m).dig.over && n < 200) { s = dig(s, { t: 'dig' }); n++; }
  assert.ok(Match.human(s.m).dig.over && Match.human(s.m).dig.over.looped, 'your Dig ended after ' + n + ' cards');
  assert.ok(n <= 45, n);
  for (let k = 0; k < 300 && !s.m.runs.hard.dig.over; k++) s = TL.advance(G, s, 2000);
  assert.ok(s.m.runs.hard.dig.over, 'the opponent\'s Dig ended too');
  assert.ok(first(s, 'next'), 'and the round can end');
});

// A Mine that beats everything: +9 to every roll, so the Pet defeats every Monster.
const unbeatable = (st, n) => Object.assign(st, { mine: [], known: 0, ongoing: Array.from({ length: 9 }, (_, k) => Object.assign({}, CARDS.find(c => c.name === 'Tune-Up'), { uid: 9200000 + n * 100 + k })) });
const MOST = D.rules.mostMonsters;
test('a Dig ends at 30 Monsters with its number kept, those of the Mine included, in the last round and in any other', () => {
  assert.equal(MOST, 30);
  for (const final of [true, false]) {
    let s = toDig(5, final); if (final) s = dig(s, { t: 'finalok' }); const st = () => Match.human(s.m).dig;
    unbeatable(st(), 0); st().survived = st().monstersDug = 9; s = G.decode(JSON.parse(JSON.stringify(G.encode(s))));
    for (let n = 0; n < 200 && !st().over; n++) { const f = st().fight; s = dig(s, f && f.phase === 'before' ? { t: 'roll' } : f && !f.defeat ? { t: 'all' } : { t: 'dig' }); }
    assert.deepEqual([st().survived, st().beyond, st().over.kind, st().over.capped], [MOST, MOST - 9, 'bank', true]); assert.equal(L.Board.marker(s.m.board, Match.human(s.m).me, 'best').n, MOST);
    assert.ok(G.decode(JSON.parse(JSON.stringify(G.encode(s)))).m.runs.me.dig.over.capped, 'kept in a save'); s = dig(s, { t: 'next' }); assert.equal(G.isOver(s), final);
  }
});
test('it ends there too when the last Monster only hurt you, or when you bank instead of digging on', () => {
  const { st } = facing([], { survived: MOST - 1, dmg: 1, dice: [1] }); Dig.roll(st); Dig.face(st); assert.ok(st.over && st.over.capped && st.heart === 9);
  let s = toDig(5, false); const d = () => Match.human(s.m).dig; unbeatable(d(), 0); d().survived = MOST - 1; s = dig(dig(dig(s, { t: 'dig' }), { t: 'roll' }), { t: 'all' }); s = dig(s, { t: 'bank' }); assert.ok(d().over.capped);
});
test('two computer players whom nothing can beat stop at 30, and you see the result', () => {
  let s = dig(toDig(5, true), { t: 'finalok' });
  ['medium', 'hard'].forEach((id, i) => unbeatable(s.m.runs[id].dig, i + 1));
  const me = Match.human(s.m); me.dig.over = { kind: 'boom', why: 'a test', seq: 1 }; L.Run.checkOver(me);
  s = dig(s, { t: 'next' });
  assert.ok(G.isOver(s)); assert.ok(['medium', 'hard'].includes(s.m.result.winner)); assert.ok(['medium', 'hard'].every(id => s.m.runs[id].dig.survived <= MOST) && s.m.runs[s.m.result.winner].dig.survived <= MOST);
});

test('whole two-player games end (both dig at once; one Leaderboard, one Booster Deck)', () => {
  for (const seed of [4, 5]) {
    const r = play(seed, 2, { check: noTwice });
    assert.ok(G.isOver(r.s), 'seed ' + seed);
    assert.equal(r.s.mode, 'duel');
    assert.deepEqual(r.s.m.board.players.map(p => p.name), ['Ann', 'Bo']);
  }
});

// to the first Dig: open the pack, keep the first card, start the round
function toDig(seed, final) {
  let s = TL.newGame(G, { seed, seats: 1 });
  if (final) for (const r of Object.values(s.m.runs)) { r.round = r.rounds; r.prep.kitMax = D.rules.kitSizes[r.rounds - 1]; }          // (as the last round's Prep would be)
  const go = args => { const r = TL.apply(G, s, 0, { move: 'prep', args }); assert.ok(r.ok, JSON.stringify(args) + ' ' + r.error); s = r.state; };
  go({ t: 'open' });
  go({ t: 'pick', uid: Match.human(s.m).prep.offer[0].uid });
  go({ t: 'keep' });
  go({ t: 'start' });
  return s;
}
const dig = (s, args, seat = 0) => { const r = TL.apply(G, s, seat, { move: 'dig', args }); assert.ok(r.ok, JSON.stringify(args) + ': ' + r.error); return r.state; };
const first = (s, ...ts) => { const ms = TL.legalMoves(G, s, 0); for (const t of ts) { const m = ms.find(x => x.args.t === t); if (m) return m; } return null; };

test('the opponents dig on their own clocks, at a person\'s pace, whether or not you tap; Fast forward once your Dig is over', () => {
  let s = toDig(11);
  const dug = () => Match.bots(s.m).map(r => r.dig.digs);
  assert.deepEqual(dug(), [0, 0, 0], 'nobody has dug at the start');
  s = TL.advance(G, s, Math.round(D.ai.pace.startMs * 0.5) - 10);
  assert.deepEqual(dug(), [0, 0, 0], 'they wait before their first card (the best, and the quickest, for half the start)');
  s = TL.advance(G, s, 20);
  assert.ok(dug()[Match.botIds(s.m).indexOf('hard')] > 0, 'the best has dug');
  s = TL.advance(G, s, 60000);
  assert.ok(dug().every(n => n > 0), 'everyone digs as time passes');
  // you go out: bank at once, then Fast forward
  while (!Match.human(s.m).dig.over) s = TL.apply(G, s, 0, first(s, 'bank', 'face', 'roll', 'dig')).state;
  const ff = first(s, 'ff');
  if (ff) { s = TL.apply(G, s, 0, ff).state; assert.ok(Object.values(s.timers).every(t => t.at - s.now <= D.ai.fastMs), 'every clock is quick now'); }
  s = TL.apply(G, s, 0, first(s, 'next')).state;
  assert.equal(Match.human(s.m).phase, 'prep', 'on to Prep: the opponents finished their Digs at once');
  assert.ok(Match.bots(s.m).every(r => r.phase === 'prep'));
  assert.equal(Object.keys(s.timers).length, 0, 'no clock runs in Prep');
  assert.ok(s.summary && s.summary.rows.length === 4, 'a look at where everyone stands');
  assert.deepEqual(s.summary.rows.filter(r => r.name).map(r => r.name).sort(), D.ai.opponents.map(o => o.name).sort());
});

test('the final round waits until you have read the note; the opponents start only then', () => {
  let f = toDig(5, true);
  assert.equal(Object.keys(f.timers).length, 0, 'no clock yet');
  assert.deepEqual(TL.legalMoves(G, f, 0).map(m => m.args.t), ['finalok'], 'only Ready');
  assert.equal(f.x.notes[0].title, 'The final round');
  f = TL.advance(G, f, 30000);
  assert.ok(Match.bots(f.m).every(r => r.dig.digs === 0), 'they wait for you');
  f = dig(f, { t: 'finalok' });
  assert.equal(Object.keys(f.timers).length, 3, 'now their clocks run');
  assert.ok(first(f, 'dig'));
  assert.ok(!first(f, 'bank'), 'nobody banks in the final round');
});

test('Undo takes back your last step in the Dig (the die comes out the same again), while the opponents keep their steps', () => {
  let s = toDig(21);
  s = TL.advance(G, s, 20000);
  const theirs = () => Match.bots(s.m).map(r => r.dig.digs + ':' + r.dig.log.length).join(',');
  assert.equal(G.undo.move(s, 0), null, 'nothing to undo yet');
  for (let k = 0; k < 60 && !Match.human(s.m).dig.fight; k++) s = dig(s, { t: 'dig' });
  const st0 = Match.human(s.m).dig; assert.ok(st0.fight, 'a Monster');
  const before = JSON.stringify(Dig.save(st0)), them = theirs();
  s = dig(s, { t: 'roll' });
  const die = Match.human(s.m).dig.fight.die;
  s = TL.advance(G, s, 15000);
  const them2 = theirs(); assert.notEqual(them2, them, 'they dug on meanwhile');
  const u = G.undo.move(s, 0); assert.ok(u);
  s = TL.apply(G, s, 0, u).state;
  const noBoard = x => { const y = JSON.parse(x); delete y.board; return y; };          // (its copy of the Leaderboard's numbers follows the others: they banked meanwhile)
  assert.deepEqual(noBoard(JSON.stringify(Dig.save(Match.human(s.m).dig))), noBoard(before), 'your Dig is as it was before the roll');
  assert.equal(theirs(), them2, 'the opponents keep what they did');
  assert.equal(G.undo.move(s, 0), null, 'one step at a time');
  s = dig(s, { t: 'roll' });
  assert.equal(Match.human(s.m).dig.fight.die, die, 'the die comes out the same again');
});

test('a game saves and loads back the same (the opponents, the Leaderboard, the clocks and every random source)', () => {
  for (const seats of [1, 2]) {
    const r = play(9, seats, { max: 400 });
    const e = JSON.parse(JSON.stringify(G.encode(r.s)));
    assert.deepEqual(JSON.parse(JSON.stringify(G.encode(G.decode(e)))), e);
  }
});

test('every move offered is one the game takes, and moves that are not yours or not now are refused, not a crash', () => {
  let s = toDig(3);
  for (let i = 0; i < 150 && !G.isOver(s); i++) {
    const moves = TL.legalMoves(G, s, 0);
    for (const mv of moves) assert.ok(TL.apply(G, s, 0, mv.ui && mv.ui.select ? TL.fill(mv, TL.random({ r: i }, 'r')) : mv).ok, JSON.stringify(mv));
    const pick = first(s, 'dig', 'roll', 'trig', 'face', 'next', 'open', 'pick', 'keep', 'reveal', 'start') || moves[0];
    s = pick ? TL.apply(G, s, 0, pick.ui && pick.ui.select ? TL.fill(pick, TL.random({ r: i }, 'r')) : pick).state : TL.advance(G, s, 1000);
  }
  assert.equal(TL.apply(G, s, 1, { move: 'dig', args: { t: 'dig' } }).ok, false, 'there is no second seat');
  assert.equal(TL.apply(G, s, 0, { move: 'dig', args: { t: 'nonsense' } }).ok, false);
});

test('a game saved earlier in December 2026 carries over into the engine, and goes on with the opponents\' clocks', () => {
  const m = Match.start(L.Engine.cards(), { seed: 44, bots: D.ai.opponents });
  Match.openPack(m); const me = Match.human(m); L.Run.toggleKeep(me, me.prep.offer[0].uid); L.Run.confirmKeep(me); Match.beginRound(m);
  for (let k = 0; k < 3; k++) Match.aiStep(m, 'skilled');
  const text = JSON.stringify({ v: 2, panel: 'dig', match: Match.save(m), run: null, st: null, opp: true });
  assert.equal(G.importSave.key, 'solo.save.v1', 'the store adds tl2-dig-dig-boom- to it');
  const got = G.importSave.convert(text);
  let s = G.decode(JSON.parse(JSON.stringify(G.encode(got.state))));
  assert.equal(JSON.stringify(Match.save(s.m)), JSON.stringify(Match.save(Match.load(L.Engine.cards(), JSON.parse(text).match))), 'the same game');
  assert.equal(Object.keys(s.timers).length, 3, 'the opponents dig on');
  s = TL.advance(G, s, 60000);
  assert.ok(Match.bots(s.m).every(r => r.dig.digs > 0 || r.dig.over));
  assert.ok(first(s, 'dig'));
  assert.throws(() => G.importSave.convert('{"v":1}'));
});

test('the table: your Mine to tap, the die, your cards in play, your Drill, the Leaderboard with everyone on it', () => {
  let s = toDig(8);
  let v = G.viewFor(s, 0);
  for (const z of ['board', 'round', 'mine', 'roll', 'line@0', 'gear@0', 'cons@0', 'heart@0', 'reroll@0', 'grit@0']) assert.ok(v.zones[z], z);
  assert.equal(v.tracks.heart.at[0], D.rules.start.heart);
  assert.deepEqual(v.tracks.board.legend.map(l => l.name.replace(' ♛', '')), ['You', ...D.ai.opponents.map(o => o.name)]);
  assert.ok(TL.legalMoves(G, s, 0).some(m => m.ui.tap === 'mine'), 'tap your Mine to dig');
  for (let k = 0; k < 60 && !Match.human(s.m).dig.fight; k++) s = dig(s, { t: 'dig' });
  v = G.viewFor(s, 0);
  assert.equal(v.zones.fight.items.length, 1, 'the Monster you face');
  assert.ok(TL.legalMoves(G, s, 0).some(m => m.ui.tap === 'die#1'), 'tap the die to roll');
  s = dig(s, { t: 'roll' });
  v = G.viewFor(s, 0);
  const f = Match.human(s.m).dig.fight;
  if (f) assert.equal(v.dice['die#1'].value, f.die || f.lastDie);
  s = TL.advance(G, s, 40000);
  v = G.viewFor(s, 0);
  assert.ok(Object.keys(v.tracks.board.at).some(k => /:ring$/.test(k)), 'where everyone is in this Dig: rings');
  assert.equal(v.tracks.board.notes[v.tracks.board.def.start], '♛', 'the Crown tracker');
});

test('pieces (SPEC 3.8): every card in the card list, a Starting deck for each seat, the shared Booster Deck, the Gauntlet Monsters and the d10', () => {
  const P = L.DigDigBoomPieces;
  assert.deepEqual(piecesProblems('dig-dig-boom', G, P), []);
  assert.equal(P.seats, 1 + D.ai.opponents.length);
  for (const c of D.cards) {
    const p = G.components.find(x => x.id === c.id.toLowerCase());
    assert.ok(p, c.id + ' is in the box');
    assert.equal(p.count, c.deck === D.rules.startingDeck ? c.count * P.seats : c.count, c.id + ': count');
    assert.equal(p.text, c.text, c.id + ': text');
    if (c.deck === D.rules.startingDeck) {
      const mines = Array.from({ length: P.seats }, (_, k) => P.startingCopies(c.id, k)).flat();
      assert.deepEqual(mines.sort(), TL.components.copies([p]).map(x => x.uid).sort(), c.id + ': each copy belongs to exactly one seat\'s Mine');
    }
  }
  assert.deepEqual(G.components.find(c => c.kind === 'die').sides, D.rules.die);
  assert.deepEqual(TL.components.sizeOf(G.components[0]), [63.5, 88.9], '2.5 x 3.5 inches');
  assert.match(G.faces.card(G.components.find(c => c.id === 'gauntlet-11'), 14), />14</, 'a Gauntlet Monster past 11 shows its own damage');
});

test('pieces (SPEC 3.9): the Drills, markers, Leaderboard, Crown, Round tracker and gems are engine parts that follow the rules', () => {
  const P = L.DigDigBoomPieces, R = D.rules, get = id => G.components.find(c => c.id === id);
  for (const id of ['drill', 'track-marker', 'damage', 'leaderboard', 'best-marker', 'live-marker', 'crown', 'crown-tracker', 'rounds', 'round-marker', 'gem']) assert.ok(get(id) && get(id).part, id + ' is an engine part');
  const drill = get('drill');
  assert.equal(drill.count, P.seats);
  assert.deepEqual(drill.tracks.map(t => [t.id, t.from, t.to, t.start]), ['heart', 'reroll', 'grit'].map(k => [k, 0, R.caps[k], R.start[k]]));
  assert.equal(get('track-marker').count, 3 * P.seats);
  assert.equal(get('damage').count, (R.beyond.firstDamage + 3) * P.seats, 'as many as the biggest damage, for each player');
  assert.deepEqual(get('leaderboard').tracks[0], { id: 'monsters', name: 'Monsters', from: 0, to: D.run.boardNumbers + 1, start: D.run.crownStart });
  assert.equal(get('rounds').tracks[0].to, D.run.rounds);
  assert.deepEqual(get('rounds').tracks[0].labels, R.kitSizes.slice(0, D.run.rounds).map(n => 'Kit ' + n));
  assert.equal(get('gem').count, Math.max(...R.kitSizes.slice(0, D.run.rounds)) * D.run.startGems * P.seats);
  const colours = [D.table.playerColors[0], ...D.ai.opponents.map(o => o.color)];
  for (let k = 0; k < P.seats; k++) assert.match(TL.components.render(G, 'best-marker', k + 1), new RegExp('fill="' + colours[k] + '"'));
});

const L0 = () => L, Run0 = () => L.Run;
// Its table (table.js); taps are engine moves.
test('its table, and the moves it makes', () => {
  const L = G.table;
  assert.ok(!G.look && L && L.screen && L.front && L.cue && L.drag && L.camera, 'a layout of the engine\'s table with its main menu, its replays, cards to drag and its camera');
  assert.equal(G.undoRow, false, 'Undo and the menu are in the game\'s own Pause menu');
  // Grit set in one tap (round to none after the most), cards dragged onto a place
  let s = toDig(21);
  const v = G.viewFor(s, 0);
  assert.equal(v.old.mode, 'match'); assert.ok(v.old.m.runs.me && v.old.x.undo, 'the game as the table reads it');
  assert.deepEqual(Match.load(L0().Engine.cards(), v.old.m).runs.me.dig.digs, Match.human(s.m).dig.digs, 'and it loads back');
  for (let i = 0; i < 60 && !(Match.human(s.m).dig.fight && Match.human(s.m).dig.fight.phase === 'before' && Match.human(s.m).dig.grit); i++) {
    const m = first(s, 'face', 'roll', 'dig'); if (!m) break; s = TL.apply(G, s, 0, m).state; if (Match.human(s.m).dig.over) break;
  }
  const st = Match.human(s.m).dig;
  if (st.fight && st.fight.phase === 'before' && st.grit) {
    s = dig(s, { t: 'gset', n: 1 }); assert.equal(Match.human(s.m).dig.fight.plan, 1);
    assert.ok(!TL.apply(G, s, 0, { move: 'dig', args: { t: 'gset', n: 99 } }).ok, 'no more than you have');
    s = dig(s, { t: 'gset', n: 0 }); assert.equal(Match.human(s.m).dig.fight.plan, 0);
  }
  let p = TL.newGame(G, { seed: 8, seats: 1 });
  const go = args => { const r = TL.apply(G, p, 0, { move: 'prep', args }); assert.ok(r.ok, JSON.stringify(args) + ' ' + r.error); p = r.state; };
  go({ t: 'open' });
  const off = Match.human(p.m).prep.offer.map(c => c.uid);
  go({ t: 'movekeep', uid: off[0], i: 0 });
  assert.deepEqual(Match.human(p.m).prep.picked, [off[0]], 'dropped on the Keep place');
  if (Run0().keepCount(Match.human(p.m)) === 1 && off.length > 1) { go({ t: 'movekeep', uid: off[1], i: 0 }); assert.deepEqual(Match.human(p.m).prep.picked, [off[1]], 'the card there goes back'); }
});


test('the two-player final round: each player digs once they have read the note (as the original)', () => {
  let s = TL.newGame(G, { seed: 9, seats: 2, names: ['Ann', 'Bo'] });
  for (const r of Object.values(s.m.runs)) { r.round = r.rounds; r.prep.kitMax = D.rules.kitSizes[r.rounds - 1]; }
  for (const seat of [0, 1]) {
    const run = () => s.m.runs[['p1', 'p2'][seat]];
    const go = args => { const r = TL.apply(G, s, seat, { move: 'prep', args }); assert.ok(r.ok, JSON.stringify(args) + ' ' + r.error); s = r.state; };
    go({ t: 'open' });
    go({ t: 'pick', uid: run().prep.offer[0].uid }); go({ t: 'keep' });
    if (run().prep.step === 'reveal') go({ t: 'reveal' });
    go({ t: 'start' });
  }
  assert.equal(s.m.stage, 'dig');
  assert.deepEqual(TL.legalMoves(G, s, 0).map(m => m.args.t), ['finalok']);
  s = dig(s, { t: 'finalok' }, 0);
  assert.ok(TL.legalMoves(G, s, 0).some(m => m.args.t === 'dig'), 'Ann digs');
  assert.deepEqual(TL.legalMoves(G, s, 1).map(m => m.args.t), ['finalok'], 'Bo has not read it yet');
  s = dig(s, { t: 'dig' }, 0);
});

// ---------------- what cards say is what they do (Claude's overnight review, December 31, 2026) ----------------
const CARDS = L.Engine.cards(), named = n => CARDS.find(c => c.name === n);
let cardN = 9100000;
function mineOf(names, o = {}) {          // a Dig whose Mine is these cards, dug so far that `o.digs` of them are out
  const make = n => Object.assign({}, named(n), { uid: cardN++ }), st = Dig.start(CARDS, [], { seed: 1, dice: o.dice, start: o.start });
  st.mine = names.map(make); st.known = 0; st.discard = (o.discard || []).map(make);
  for (let i = 0; i < (o.digs || 0); i++) Dig.dig(st);
  return st;
}
const lineOf = (st, n) => st.line.find(e => e.card.name === n), use = (st, n) => Dig.trigger(st, lineOf(st, n));

test('a card that had nothing to do says why, until the next card is dug; a card that did something says nothing', () => {
  const why = (names, o) => { const st = mineOf(names, Object.assign({ digs: 1 }, o)); return [(st.idle || {})[st.last.uid], st]; };
  let [w, st] = why(['Dynamo', 'Geode']); assert.match(w, /Starter Kit/); assert.equal(st.grit, 0);
  assert.equal(Dig.load(CARDS, JSON.parse(JSON.stringify(Dig.save(st)))).idle[st.last.uid], w, 'kept in a save');
  Dig.dig(st); assert.equal(st.idle, undefined, 'gone at the next card');
  assert.match(why(['Med Kit', 'Geode'])[0], /Health is already full/); assert.equal(why(['Med Kit', 'Geode'], { start: { heart: 9 } })[0], undefined);
  assert.match(why(['Lunchbox'], { start: { heart: 10, grit: 6, reroll: 5 } })[0], /Already full/);
  for (const n of ['Echo', 'Rewind Tape', 'Wishing Well']) { assert.match(why([n, 'Geode', 'Geode'])[0], /No Immediate card/, n); assert.equal(why([n, 'Geode', 'Geode'], { discard: ['Iron Vein'] })[0], undefined, n + ' with a card to use'); }
  assert.equal(why(['Wrecking Ball', 'Geode'])[0], undefined);
  st = mineOf(['Gloop', 'Wrecking Ball'], { digs: 1, dice: [9] }); Dig.roll(st); Dig.triggerAll(st); Dig.face(st); Dig.dig(st); assert.match(st.idle[st.last.uid], /first Monster/);
  const kit = Dig.start(CARDS, [named('Dynamo')], { seed: 1 }); Dig.dig(kit); assert.equal(kit.grit, 2); assert.equal(kit.idle, undefined, 'Dynamo from the Starter Kit works');
});

test('Magpie doing an Immediate card in the middle of a battle: the battle and its used cards go on, and "next" means next', () => {
  let st = mineOf(['Magpie', 'Ember Imp', 'Geode', 'Gloop', 'Gloop', 'Spore Cap'], { digs: 2, dice: [8], discard: ['Sneak Attack'] });
  Dig.roll(st); assert.ok(use(st, 'Magpie'));
  assert.equal(st.fight.monster.name, 'Ember Imp', 'still the same battle'); assert.ok(lineOf(st, 'Magpie').tapped, 'Magpie stays down');
  assert.equal(use(st, 'Magpie'), false, 'so it is used once in a battle'); assert.equal(st.mine.length, 2, 'two cards were dug');
  st = mineOf(['Magpie', 'Ember Imp', 'Gloop'], { digs: 2, dice: [8, 5], discard: ['Wrench Rat'], start: { reroll: 1 } });
  Dig.roll(st); use(st, 'Magpie'); Dig.rerollNow(st);
  assert.equal(st.fight.result, 7, 'Wrench Rat: +2 to the next roll, an Extra Roll too'); assert.equal(st.flags.nextRoll, undefined);
  st = mineOf(['Magpie', 'Ember Imp', 'Gloop'], { digs: 2, dice: [8], discard: ['Pet Treat'] });
  Dig.roll(st); use(st, 'Magpie'); assert.equal(lineOf(st, 'Pet').at, 9, 'Pet Treat is for the next Monster, not this one');
  Dig.face(st); Dig.dig(st); assert.equal(lineOf(st, 'Pet').at, 7);
  st = mineOf(['Magpie', 'Ember Imp'], { digs: 2, dice: [8], discard: ['Med Kit', 'Scrap Heap'], start: { heart: 1 } });
  Dig.roll(st); use(st, 'Magpie'); assert.equal(st.heart, 3, 'Scrap Heap: two Immediate cards in the discard pile');
});

test('Sneak Attack digs both cards, a Cloning Machine among them; cards you have looked at stay face up', () => {
  let st = mineOf(['Sneak Attack', 'Cloning Machine', 'Gloop', 'Geode'], { digs: 1 });
  assert.equal(st.pending.kind, 'clone'); assert.equal(st.defeated, 1); assert.equal(st.mine.length, 1);
  st = mineOf(['Pocket Scanner', 'Old Map', 'Gloop', 'Geode', 'Geode'], { digs: 2 }); assert.equal(st.known, 1, 'the Geode seen under the Monster');
  st = mineOf(['Fuzzy Radar', 'Stink Bomb', 'Geode', 'Geode', 'Geode', 'Geode', 'Geode'], { digs: 1 }); const seen = st.known; while (st.mine[0].name !== 'Stink Bomb') Dig.dig(st);
  const left = st.known - 1; Dig.dig(st); assert.equal(seen, 5); assert.equal(st.known, Math.max(left, 3));
});

test('Recycler counts a discarded Comeback Kit; untapping your Power cards leaves the Rooster down', () => {
  let st = mineOf(['Recycler', 'Comeback Kit', 'Geode'], { digs: 2, start: { heart: 5 } });
  Dig.useConsumable(st, st.cons[0]); assert.deepEqual([st.heart, st.grit], [7, 1]);
  st = mineOf(['Wake-Up Rooster', 'Snack Raccoon', 'Refresh Elixir', 'Ember Imp'], { digs: 4, dice: [8], start: { heart: 1 } });
  Dig.roll(st); use(st, 'Snack Raccoon'); Dig.useAction(st, st.ongoing[0], { pick: [lineOf(st, 'Snack Raccoon').card.uid] });
  use(st, 'Snack Raccoon'); assert.equal(Dig.actions(st).length, 0); Dig.useConsumable(st, st.cons[0]);
  use(st, 'Snack Raccoon'); assert.equal(Dig.actions(st).length, 0, 'it is an Ongoing card');
});

test('the Grit cards as rebalanced (January 1, 2027): Generator cannot take Duct Tape back, and what the new words say happens', () => {
  let st = mineOf(['Generator', 'Duct Tape', 'Healing Potion', 'Geode'], { digs: 3 }); const take = n => st.cons.find(c => c.name === n), gone = n => st.discard.find(c => c.name === n);
  Dig.useConsumable(st, take('Healing Potion')); Dig.useConsumable(st, take('Generator')); const grit = st.grit; assert.equal(grit, 2);
  Dig.useConsumable(st, take('Duct Tape'), { pick: gone('Generator').uid }); assert.ok(take('Generator') && gone('Duct Tape'));
  const ab = Dig.compile(take('Generator')).cons.abilities[0]; assert.deepEqual(Dig.fetchable(st, ab).map(c => c.name), ['Healing Potion']);
  Dig.useConsumable(st, take('Generator'), { pick: gone('Healing Potion').uid }); assert.ok(take('Healing Potion')); assert.equal(st.grit, grit);
  st = mineOf(['Prickly Porcupine', 'Geode'], { digs: 1 }); assert.deepEqual([st.heart, st.grit], [9, 2]);
  st = mineOf(['Conga Crab', 'Gritty Gecko', 'Ember Imp'], { digs: 3, dice: [10] }); Dig.roll(st); use(st, 'Gritty Gecko'); use(st, 'Conga Crab'); Dig.triggerAll(st); assert.ok(st.grit >= 4, 'Grit ' + st.grit);
});

test('the computer players use every Single-Use card, and the Ongoing cards that work when you say so (Patrick, January 1, 2027: "Teach them")', () => {
  const pool = DDB.cards.filter(c => c.deck === 'Booster'), all = L.Engine.cards(), act = ['Workbench', 'Battery Beetle', 'Encore Parrot', 'Wake-Up Rooster', 'Scrap Dealer', 'Last Stand', 'Trash Compactor'];
  const unused = pool.filter(c => c.type === 'Consumable' || act.includes(c.name)).filter(c => {
    for (let seed = 1; seed <= 80; seed++) {
      const extra = [0, 1, 2, 3, 4].map(k => all.filter(x => x.deck === 'Booster' && x.name !== c.name)[(seed * 37 + k * 29) % 140]), st = Dig.start(all, [all.find(x => x.name === c.name)], { seed, extra, board: { final: true, leadN: 99 } });
      for (let n = 0; n < 200 && !st.over; n++) { if (st.fight) Dig.cardBattle(st, {}, 2); else if (st.pending) { if (st.pending.kind === 'clone') Dig.chooseClone(st, Dig.cloneTargets(st)[0]); else Dig.chooseDugBest(st, 2); } else { Dig.useIdle(st); if (!Dig.dig(st)) break; } }
      if (c.type === 'Consumable' ? st.discard.concat(st.mine).some(x => x.name === c.name) : st.log.some(l => l.kind === 'effect' && l.text.startsWith(c.name))) return false;
    }
    return true;
  });
  assert.deepEqual(unused.map(c => c.name), []);
  const st = mineOf(['Poison Dart', 'Ember Imp', 'Geode'], { digs: 2, start: { heart: 3 } }), before = [st.cons.length, st.heart, JSON.stringify(st.fight && st.fight.markers)]; Dig.standing(st); assert.deepEqual([st.cons.length, st.heart, JSON.stringify(st.fight && st.fight.markers)], before, 'thinking about it changes nothing');
});

test('a card is one type: Power cards need a number, and are no Ongoing cards for the cards that count or find those (Patrick, December 31, 2026)', () => {
  const D = DDB.cards; for (const c of D) { if (c.type === 'Power') assert.ok(c.number >= 1 && c.number <= 10, c.name); if (c.type === 'Ongoing') assert.equal(c.number, null, c.name); assert.ok(!/result|numbered|power number/.test(c.text), c.name + ' says power'); }
  let st = mineOf(['Nurse Newt', 'Tool Shed', 'Geode'], { digs: 2 }); assert.equal(st.grit, 1, 'the Pet and Nurse Newt do not count');
  st = mineOf(['Nurse Newt', 'Tune-Up', 'Tool Shed', 'Geode'], { digs: 3 }); assert.equal(st.grit, 3); assert.equal(Dig.dynamic(st, D.find(c => c.name === 'Tool Shed')), '+3 {grit}', 'large, it says what it is worth now, both parts');
  st = mineOf(['Crystal Ball', 'Nurse Newt', 'Tune-Up', 'Geode', 'Geode', 'Geode'], { digs: 1 }); assert.deepEqual(st.ongoing.map(c => c.name), ['Tune-Up']); assert.equal(st.line.length, 1, 'only the Pet'); assert.equal(st.mine[0].name, 'Nurse Newt');
  st = mineOf(['Nurse Newt', 'Scrap Dealer', 'Geode'], { digs: 2 }); const pet = st.line[0].card.uid; assert.ok(!Dig.useAction(st, st.ongoing[0], { pick: [pet] }), 'the Pet cannot be scrapped'); assert.equal(st.line.length, 2);
});

test('Time Turner and Good Fortune: you choose which cards come back', () => {
  for (const [name, args, check] of [
    ['Time Turner', d => ({ pick: d[0].uid }), st => assert.equal(st.mine[0].name, 'Med Kit')],
    ['Good Fortune', d => ({ pick: [d[0].uid] }), st => { assert.ok(st.mine.some(c => c.name === 'Med Kit')); assert.equal(st.discard.filter(c => c.type === 'Immediate').length, 2); }]]) {
    let s = toDig(5); const me = Match.human(s.m);
    me.dig = Object.assign(mineOf([name, 'Geode'], { digs: 1, discard: ['Med Kit', 'Rockslide', 'Lunchbox'] }), { board: me.dig.board });
    s = G.decode(JSON.parse(JSON.stringify(G.encode(s))));
    const st = Match.human(s.m).dig, moves = TL.legalMoves(G, s, 0).filter(m => m.args && m.args.t === 'cons');
    assert.equal(moves.length, name === 'Time Turner' ? 3 : 1);
    s = dig(s, Object.assign({ t: 'cons', uid: st.cons[0].uid, op: moves[0].args.op }, args(st.discard))); check(Match.human(s.m).dig);
  }
});

// ---------------- what stops endless Digs: the four cards Patrick changed on January 1, 2027 ----------------
// a Dig with these cards in play, facing a Gauntlet Monster (8 damage, or `dmg`), not yet rolled
function facing(ongoing, o = {}) {
  const make = n => Object.assign({}, named(n), { uid: cardN++ }), st = Dig.start(CARDS, [], { seed: 1, dice: o.dice }); st.ongoing.push(...ongoing.map(make)); st.survived = o.survived || 0; st.discard.push(...(o.discard || []).map(make));
  st.mine = [{ id: 'BONUS', name: 'Gauntlet Monster', type: 'Monster', number: null, deck: '', count: 1, text: '', bonus: true, uid: cardN++, damageNow: o.dmg || 8 }]; Dig.dig(st);
  return { st, make, risk: n => Dig.useAction(st, st.ongoing.find(c => c.name === n)), may: () => Dig.actions(st).map(a => a.card.name) };
}
test('Depth Gauge stops at +3 and Flywheel at +2', () => {
  for (const [survived, plus] of [[2, 0], [3, 1], [9, 3], [30, 3]]) { const { st } = facing(['Depth Gauge'], { survived, dice: [1] }); Dig.roll(st); assert.equal(st.fight.result, 1 + plus, survived + ' Monsters'); assert.equal(Dig.dynamic(st, named('Depth Gauge')), `+${plus} to your rolls`); }
  for (const [n, plus] of [[0, 0], [1, 1], [2, 2], [5, 2]]) { const { st } = facing(['Flywheel'], { discard: Array(n).fill('Iron Vein'), dice: [1] }); Dig.roll(st); assert.equal(st.fight.result, 1 + plus, n + ' cards'); }
});
test('Giant Slayer and Monster Scope: before a roll you may take the bonus, and a die of their own says whether they stay', () => {
  for (const [name, plus, from] of [['Giant Slayer', 3, 6], ['Monster Scope', 2, 5]]) {
    assert.deepEqual(facing([name], { dmg: from - 1 }).may(), [], name + ' waits for a Monster with ' + from + ' damage'); assert.deepEqual(facing([name], { dmg: from }).may(), [name]);
    const idle = facing([name], { dice: [4] }); Dig.roll(idle.st); assert.equal(idle.st.fight.result, 4, 'nothing unless you use it'); assert.deepEqual(idle.may(), [], 'and not after the roll');
    for (const [die, stays] of [[1, false], [5, false], [6, true], [10, true]]) {
      const q = facing([name], { dice: [die, 4, 7] }); q.st.reroll = 1; assert.ok(q.risk(name));
      assert.equal(q.st.ongoing.length, stays ? 1 : 0, name + ' on a ' + die); assert.equal(q.st.discard.some(c => c.name === name), !stays); assert.deepEqual(q.may(), [], 'once for each roll');
      const back = Dig.load(CARDS, JSON.parse(JSON.stringify(Dig.save(q.st)))); assert.deepEqual([back.fight.risk, back.fight.risked, back.fight.pre], [q.st.fight.risk, q.st.fight.risked, q.st.fight.pre], 'a save keeps it');
      Dig.roll(q.st); assert.equal(q.st.fight.result, 4 + plus); Dig.reroll(q.st); assert.deepEqual(q.may(), stays ? [name] : [], 'an Extra Roll is a new roll'); Dig.roll(q.st); assert.equal(q.st.fight.result, 7, 'without the bonus');
    }
  }
  const both = facing(['Giant Slayer', 'Monster Scope'], { dice: [6, 6, 1] }); both.risk('Giant Slayer'); both.risk('Monster Scope'); Dig.roll(both.st); assert.equal(both.st.fight.result, 6);
});
test('the risk of Giant Slayer at the table: the move, Undo with the same die, and the next Monster', () => {
  let s = dig(toDig(5, true), { t: 'finalok' }); const st = () => Match.human(s.m).dig, c = Object.assign({}, named('Giant Slayer'), { uid: 9400001 });
  Object.assign(st(), { mine: [], known: 0, ongoing: [c] }); s = dig(G.decode(JSON.parse(JSON.stringify(G.encode(s)))), { t: 'dig' });
  assert.ok(TL.legalMoves(G, s, 0).some(m => m.args.t === 'act' && m.args.uid === c.uid));
  const act = () => { s = dig(s, { t: 'act', uid: c.uid, pick: [] }); return JSON.stringify([st().fight.risk, st().ongoing.length]); }, one = act();
  s = TL.apply(G, s, 0, { move: 'undo', args: { seat: 0 } }).state; assert.equal(st().ongoing.length, 1); assert.equal(st().fight.risk, undefined); assert.equal(st().fight.pre.plus, undefined); assert.equal(act(), one, 'the same die again');
});
test('the computer players use the risky cards against what could put them out, and not for nothing', () => {
  const play = (o, p) => { const q = facing(['Giant Slayer'], o); if (o.heart) q.st.heart = o.heart; if (o.also) q.st.ongoing.push(...Array.from({ length: 9 }, () => q.make('Tune-Up'))); Dig.autoBattle(q.st, p); return q.st.discard.some(c => c.name === 'Giant Slayer'); };          // (its die is a 1, so it is gone when it was used)
  assert.ok(play({ dice: [1, 9] })); assert.ok(play({ dmg: 6, heart: 7, dice: [1, 9] }));
  assert.ok(!play({ dmg: 6, dice: [9, 9] }), 'a Monster that cannot hurt much'); assert.ok(!play({ dice: [1, 9], also: true }), 'a roll that cannot fail'); assert.ok(!play({ dice: [9, 9] }, { risk: false }));
});
test('Undo after a card used before the roll takes its bonus back too (Giant Juice, Big Swing)', () => {
  for (const [n, k] of [['Giant Juice', 'plus'], ['Big Swing', 'double']]) {
    let s = dig(toDig(5, true), { t: 'finalok' }); const st = () => Match.human(s.m).dig, c = Object.assign({}, named(n), { uid: 9400002 });
    Object.assign(st(), { mine: [], known: 0, cons: [c] }); s = dig(G.decode(JSON.parse(JSON.stringify(G.encode(s)))), { t: 'dig' }); s = dig(s, { t: 'cons', uid: c.uid }); assert.ok(st().fight.pre[k]);
    s = TL.apply(G, s, 0, { move: 'undo', args: { seat: 0 } }).state; assert.equal(st().cons.length, 1); assert.equal(st().fight.pre[k], undefined, n);
  }
});
