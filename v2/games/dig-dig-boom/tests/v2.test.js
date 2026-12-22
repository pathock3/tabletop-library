// Dig Dig BOOM! rebuilt on the engine: the old game's rules and computer opponents under the engine's table, the opponents
// digging on their own clocks, the game's own Undo, earlier v2 saves, whole games for one player and for two, and the freeze fix.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, scriptsOf, loadToolkit, piecesProblems } = require('../../../tests/helpers');

const TL = loadToolkit();
const FILES = ['data', 'cards', 'dig', 'board', 'run', 'ai', 'pieces', 'look.css', 'look', 'game'];          // (look-ui.js, the v1 screens, needs a page: the smoke tests run it)
for (const f of FILES) vm.runInThisContext(read(`v2/games/dig-dig-boom/${f}.js`), { filename: `v2/games/dig-dig-boom/${f}.js` });
const L = vm.runInThisContext('({ DDB, Engine, Dig, Run, Match, Duel, Board, DigDigBoomGame, DigDigBoomPieces })');
const { DigDigBoomGame: G, DDB: D, Match, Dig } = L;
const OLD = scriptsOf(read('games/dig-dig-boom/index.html'));
const body = f => read(`v2/games/dig-dig-boom/${f}.js`).replace(/^\/\*[^\n]*?\*\//, '');

// The one rules fix (NOTES.md): in the last round nobody can bank, so a Mine that only goes round in a loop (a lone Boomerang, or Echo
// with Rewind Tape) never reaches a Monster and the round can never end. After 40 cards in a row with no Monster the Dig ends.
const FIX_AT = '  function dig(st) {\n    if (!can(st).dig) return false;\n';

test('the rules are the old game\'s scripts, byte for byte (apart from the one fix in the Dig)', () => {
  for (const [f, id] of [['data', 'data'], ['cards', 'engine'], ['board', 'board'], ['run', 'run'], ['ai', 'ai']]) assert.equal(body(f), OLD[id], f);
  const dig = body('dig'), i = dig.indexOf(FIX_AT) + FIX_AT.length, j = dig.indexOf('    st.digs++;', i);
  assert.equal(OLD.dig.split(FIX_AT).length, 2, 'the place of the fix is in the old script once');
  assert.equal(dig.slice(0, i) + dig.slice(j), OLD.dig, 'the fix is the only change');
  assert.match(dig.slice(i, j), /st\.digs - fl\.loopAt >= 40/);
});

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
  }
  return { s, steps, looped };
}
const noTwice = s => { const ids = [...s.m.deck, ...s.m.trash, ...Object.values(s.m.runs).flatMap(r => r.owned)].map(c => c.uid); assert.equal(new Set(ids).size, ids.length, 'no Booster card twice'); };

test('whole games against the three computer opponents end, with a winner (seeds 16 and 66 among them, which used to stop)', () => {
  let looped = 0, steps = 0;
  for (const seed of [...Array.from({ length: 12 }, (_, i) => i + 1), 16, 66]) {
    const r = play(seed, 1, { check: noTwice });
    assert.ok(G.isOver(r.s), 'seed ' + seed + ' finished');
    assert.ok(r.s.m.result.winner, 'someone holds the Crown');
    steps += r.steps; if (r.looped) looped++;
  }
  assert.ok(steps > 1500, 'many moves were played: ' + steps);
});

// The freeze, built on purpose: the final round, and a Mine that is a lone Boomerang (it slides itself back in, so no Monster ever comes).
// The old game could never end that round; here the Dig ends after 40 cards, for you and for a computer opponent alike.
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

test('whole two-player games end (both dig at once; one Leaderboard, one Booster Deck)', () => {
  for (const seed of [3, 4, 5, 6]) {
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
  assert.deepEqual(dug(), [0, 0, 0], 'they wait before their first card (Hard, the quickest, for half the start)');
  s = TL.advance(G, s, 20);
  assert.ok(dug()[Match.botIds(s.m).indexOf('hard')] > 0, 'Hard has dug');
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
  assert.deepEqual(s.summary.rows.filter(r => r.name).map(r => r.name).sort(), ['Easy AI', 'Hard AI', 'Medium AI']);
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
  assert.equal(G.undo.move(s, 0, 'fair'), null, 'nothing to undo yet');
  for (let k = 0; k < 60 && !Match.human(s.m).dig.fight; k++) s = dig(s, { t: 'dig' });
  const st0 = Match.human(s.m).dig; assert.ok(st0.fight, 'a Monster');
  const before = JSON.stringify(Dig.save(st0)), them = theirs();
  s = dig(s, { t: 'roll' });
  const die = Match.human(s.m).dig.fight.die;
  s = TL.advance(G, s, 15000);
  const them2 = theirs(); assert.notEqual(them2, them, 'they dug on meanwhile');
  const u = G.undo.move(s, 0, 'fair'); assert.ok(u);
  s = TL.apply(G, s, 0, u).state;
  const noBoard = x => { const y = JSON.parse(x); delete y.board; return y; };          // (its copy of the Leaderboard's numbers follows the others: they banked meanwhile)
  assert.deepEqual(noBoard(JSON.stringify(Dig.save(Match.human(s.m).dig))), noBoard(before), 'your Dig is as it was before the roll');
  assert.equal(theirs(), them2, 'the opponents keep what they did');
  assert.equal(G.undo.move(s, 0, 'fair'), null, 'Fair play: one step at a time');
  s = dig(s, { t: 'roll' });
  assert.equal(Match.human(s.m).dig.fight.die, die, 'the die comes out the same again');
  const m2 = first(s, 'trig', 'all', 'face'); s = TL.apply(G, s, 0, m2).state;
  assert.ok(G.undo.move(s, 0, 'playtest'));
  s = TL.apply(G, s, 0, G.undo.move(s, 0, 'playtest')).state;
  assert.ok(G.undo.move(s, 0, 'playtest'), 'Playtest: and again');
  assert.equal(G.undo.move(s, 0, 'fair'), null);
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

test('a game the earlier v2 page saved carries over into the engine, and goes on with the opponents\' clocks', () => {
  const m = Match.start(L.Engine.cards(), { seed: 44, bots: D.ai.opponents });
  Match.openPack(m); const me = Match.human(m); L.Run.toggleKeep(me, me.prep.offer[0].uid); L.Run.confirmKeep(me); Match.beginRound(m);
  for (let k = 0; k < 3; k++) Match.aiStep(m, 'medium');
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
  assert.deepEqual(v.tracks.board.legend.map(l => l.name.replace(' ♛', '')), ['You', 'Easy AI', 'Medium AI', 'Hard AI']);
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

// Its own screens (look.js): the v1 screens themselves on the engine. look.css.js is v1's stylesheet byte for byte, and look-ui.js is
// v1's icon drawings, ui and solo scripts with the tested changes in look-ui.patches.json (each says why); taps are engine moves.
test("its own screens: v1's stylesheet and screens, every change listed and explained; the moves v1's screen makes", () => {
  const B = require('../look-ui.build.js'), b = B.build();
  assert.equal(read('v2/games/dig-dig-boom/look.css.js'), b.css, 'look.css.js is made by look-ui.build.js');
  assert.equal(b.raw.css, /<style>\n([\s\S]*?)<\/style>/.exec(read('games/dig-dig-boom/index.html'))[1], 'v1\'s stylesheet, byte for byte');
  assert.equal(vm.runInThisContext('DigDigBoomLookCSS'), b.raw.css);
  assert.equal(read('v2/games/dig-dig-boom/look-ui.js'), b.ui, 'look-ui.js is v1\'s scripts with look-ui.patches.json applied (run look-ui.build.js)');
  for (const p of require('../look-ui.patches.json')) assert.ok(p.why && p.find && (p.script === 'ui' || p.script === 'solo'), 'every change says why');
  assert.ok(!/localStorage\.setItem\('ddb\./.test(b.ui), 'v1\'s storage keys are never written');
  const L = G.look;
  assert.ok(L && L.mount && L.render && L.start && L.end && L.paused, 'a look with its front screen, its end and the clock that stands still with it');
  assert.equal(L.split, false, 'two people at one iPad share one screen: v1\'s two seats and the middle');
  assert.ok(L.tips === false && L.sounds === false && L.endSounds === false, 'v1 had its own tips and no sounds');
  assert.equal(G.dock, false, 'Undo and the menu are in the game\'s own Pause menu');
  assert.ok(L.css.startsWith(b.raw.css));
  // the moves v1's screen makes that the engine's table did not: Grit set in one tap (round to none after the most), cards dragged onto a place
  let s = toDig(21);
  const v = G.viewFor(s, 0);
  assert.equal(v.old.mode, 'match'); assert.ok(v.old.m.runs.me && v.old.x.undo, 'the game as v1\'s screen reads it');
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
const L0 = () => L;
const Run0 = () => L.Run;

test('the two-player final round: each player digs once they have read the note (as v1)', () => {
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
