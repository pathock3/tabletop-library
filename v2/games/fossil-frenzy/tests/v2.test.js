// Torn Treasure on the new engine: the same rules as the old version, its own saves, and thousands of random games.
const test = require('node:test');
const assert = require('node:assert/strict');
const { read, scriptsOf, loadGame, piecesProblems } = require('../../../tests/helpers');
const { Engine, GAME_DATA, Bots, FossilFrenzyGame: G, FossilFrenzyPieces: P, TL } = loadGame('fossil-frenzy', ['data', 'engine', 'bots', 'campaign'], ['Engine', 'GAME_DATA', 'Bots', 'FossilFrenzyGame', 'FossilFrenzyPieces', 'TL']);

const OLD = scriptsOf(read('games/fossil-frenzy/index.html')), NEW = scriptsOf(read('v2/games/fossil-frenzy/index.html'));
const LEVELS = GAME_DATA.campaign.levels;

test('same rules: the data, rules, computer players, campaign and sound are the old version\'s, byte for byte (so its tests cover v2 too)', () => {
  for (const id of ['data', 'engine', 'bots', 'sound', 'campaign']) assert.equal(NEW[id], OLD[id], id);
  assert.deepEqual(Object.keys(NEW).sort(), Object.keys(OLD).sort(), 'the same scripts');
});

test('the screen differs from the old one only in the lines migrate.json lists', () => {
  const cfg = JSON.parse(read('v2/games/fossil-frenzy/migrate.json'));
  let ui = OLD.ui; for (const e of cfg.edits) ui = ui.split(e.find).join(e.replace);
  assert.equal(NEW.ui, ui);
});

test('saves: everything v2 keeps in the browser is under tl2-fossil-frenzy-, and it never clears the old game\'s keys', () => {
  assert.match(NEW.ui, /const NS = 'tl2-fossil-frenzy-'/);
  assert.doesNotMatch(NEW.ui + read('v2/games/fossil-frenzy/hooks.js'), /tabletop-library-fossil-frenzy-/);
  assert.doesNotMatch(NEW.ui, /LEGACY_KEYS\.forEach/);
});

function check(s) {
  const matched = s.tokens.filter(t => t.matched);
  assert.equal(matched.length, s.matchedCount);
  s.tokens.forEach(t => assert.equal(s.tokenAt[t.cell], t.matched ? -1 : t.id));
  for (const p of s.players) assert.equal(p.points, p.banked.reduce((a, b) => a + b.base, 0));
  const inSets = s.players.flatMap(p => p.sets.map(x => x.size)).reduce((a, b) => a + b, 0) + s.players.flatMap(p => p.banked).length;
  assert.ok(inSets <= s.matchedCount);
}

test('fuzz: 300 games on every level\'s board, 2 to 4 players, random legal moves; tiles always add up, every game finishes', () => {
  let n = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const level = seed % LEVELS.length, seats = Math.min(GAME_DATA.players.max, Math.max(GAME_DATA.players.min, 2 + (seed % 3)));
    const r = TL.playRandom(G, { seed, seats, level, maxSteps: 60000, check });
    assert.ok(r.over); assert.ok(r.result.winners.length >= 1); n += r.steps;
  }
  assert.ok(n > 10000, 'many moves were played: ' + n);
});

test('the computer players of every campaign level play through the v2 save and load without trouble', () => {
  LEVELS.forEach((lv, i) => {
    const s = G.setup({ seats: 2, seed: 100 + i, level: i });
    const bots = Bots.attach(s, [lv.ai, lv.ai], 100 + i);
    let st = s, b = bots;
    for (let k = 0; k < 100000 && !st.over; k++) {
      const a = b[st.current].decide(Engine.publicView(st, st.current));
      Engine.apply(st, a);
      if (k % 7 === 0 && !st.over) {          // every few moves: save and load, as another device would
        const saved = b.map(x => x.save()), text = JSON.stringify(G.encode(st));
        st = G.decode(JSON.parse(text)); b = Bots.restore(st, saved);
      }
    }
    assert.ok(st.over, lv.name + ' finished');
  });
});

test('a finished game can be saved and loaded; a peek and a flip count as showing something hidden', () => {
  const r = TL.playRandom(G, { seed: 9, seats: 2, level: 0 });
  const back = G.decode(JSON.parse(JSON.stringify(G.encode(r.state))));
  assert.equal(back.over, true); assert.deepEqual(back.result, r.state.result);
  const mid = TL.newGame(G, { seed: 4, seats: 2, level: 1 });
  const tid = mid.tokens[0].id;
  const peeked = TL.apply(G, mid, mid.current, { move: 'peek', args: { tid } }).state;
  assert.equal(G.reveals(mid, peeked), true, 'a peek: fair-play undo stops there');
  const other = TL.legalMoves(G, peeked, peeked.current)[0];
  const flipped = TL.apply(G, peeked, peeked.current, other).state;
  assert.equal(G.reveals(peeked, flipped), true, 'a flip too');
  assert.equal(TL.apply(G, mid, mid.current, { move: 'flipOwn' }).ok, false, 'a move the old engine refuses is refused, not a crash');
});

test('pieces (SPEC 3.8): one box of hex map tiles holds every level, each level sets out its own, and every fossil in play is one physical tile', () => {
  assert.deepEqual(piecesProblems('fossil-frenzy', G, P), []);
  const box = new Set(TL.components.copies(G.components).map(c => c.uid));
  const levels = GAME_DATA.campaign.levels;
  for (let level = 0; level < levels.length; level++) {
    const s = G.setup({ seats: 2, seed: 7, level });
    const used = s.tokens.map(t => P.uidOf(s, t.id));
    assert.equal(new Set(used).size, used.length, levels[level].id + ': every fossil is a different tile');
    for (const u of used) assert.ok(box.has(u), levels[level].id + ': ' + u + ' is in the box');
    const set = P.setupFor(level).filter(x => x.zone === 'dig-site');
    assert.equal(set.reduce((n, x) => n + x.count, 0), s.cells.length, levels[level].id + ': one tile on every space');
    const places = s.cells.map(c => P.placeOf(c).join());
    assert.equal(new Set(places).size, places.length, levels[level].id + ': no two spaces in the same place');
  }
  assert.ok(G.components.find(c => c.kind === 'die' && c.sides === GAME_DATA.die.sides), 'the die that decides who goes first');
});
