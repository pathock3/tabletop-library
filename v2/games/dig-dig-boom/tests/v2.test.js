// Dig Dig BOOM! on the new engine: the same rules as the old version, its own saves, its own Undo, and whole random games.
const test = require('node:test');
const assert = require('node:assert/strict');
const { read, scriptsOf, loadGame } = require('../../../tests/helpers');
const L = loadGame('dig-dig-boom', ['data', 'engine', 'dig', 'board', 'run', 'ai'], ['DDB', 'Engine', 'Dig', 'Run', 'Match', 'DigDigBoomGame', 'TL']);
const { DigDigBoomGame: G, TL, Match } = L;

const OLD = scriptsOf(read('games/dig-dig-boom/index.html')), NEW = scriptsOf(read('v2/games/dig-dig-boom/index.html'));
const RULES = ['data', 'engine', 'dig', 'board', 'run', 'ai', 'ui'];

test('same rules: the cards, rules, computer opponents and card screens are the old version\'s, byte for byte (so its tests cover v2 too)', () => {
  for (const id of RULES) assert.equal(NEW[id], OLD[id], id);
  assert.deepEqual(Object.keys(NEW).sort(), Object.keys(OLD).sort(), 'the same scripts');
});

test('the game screen differs from the old one only in the lines migrate.json lists', () => {
  const cfg = JSON.parse(read('v2/games/dig-dig-boom/migrate.json'));
  let solo = OLD.solo; for (const e of cfg.edits) solo = solo.split(e.find).join(e.replace);
  assert.equal(NEW.solo, solo);
});

test('saves: everything v2 keeps in the browser (games, bests, tips, names) is under tl2-dig-dig-boom', () => {
  const keys = NEW.solo.match(/'[a-z0-9.-]*ddb\.[a-z0-9.-]*'|'tl2-dig-dig-boom[a-z0-9.-]*'/g);
  assert.equal(keys.length, 9);
  keys.forEach(k => assert.match(k, /^'tl2-dig-dig-boom-/));
  assert.match(read('v2/games/dig-dig-boom/hooks.js'), /'tl2-dig-dig-boom-solo\.save\.v1'/);
});

// A random player that digs on more often than it banks (so Digs go deep), and lets the opponents move about a third of the time.
const deep = (s, seat, moves, rng) => {
  const mine = moves.filter(m => m.move !== 'wait' && m.args.t !== 'bank'), wait = moves.filter(m => m.move === 'wait'), r = rng.next();
  if (wait.length && r < 0.3) return rng.pick(wait);
  return mine.length && r < 0.95 ? rng.pick(mine) : rng.pick(moves);
};
// The old version can stop in the final round: when one opponent overtakes another that was waiting in the lead, the one that was
// leading still thinks it leads (only the opponent that moved has its view of the Leaderboard brought up to date), so both wait,
// and the end of the round stops with "the AI could not finish its Dig". Noted in NOTES.md; v2 keeps the old rules as they are.
const KNOWN = /the AI could not finish its Dig/;

test('fuzz: whole games of four rounds against the three computer opponents, random choices for you, random order of moves', () => {
  let steps = 0, done = 0, known = 0;
  for (let seed = 1; seed <= 24; seed++) {
    try {
      const r = TL.playRandom(G, { seed, choose: deep, maxSteps: 30000,
        check: m => { const ids = [...m.deck, ...m.trash, ...Object.values(m.runs).flatMap(r => r.owned)].map(c => c.uid); assert.equal(new Set(ids).size, ids.length, 'no Booster card twice'); } });
      assert.ok(r.over && r.result && r.result.winner); steps += r.steps; done++;
    } catch (e) { if (KNOWN.test(e.message)) known++; else throw e; }
  }
  assert.ok(done >= 20, done + ' of 24 games finished (' + known + ' stopped on the known final-round issue)');
  assert.ok(steps > 2500, 'many moves were played: ' + steps);
});

test('a game saves and loads back the same (the computer seats, the Leaderboard and every random source)', () => {
  let s = TL.newGame(G, { seed: 9 });
  for (let i = 0; i < 60 && !G.isOver(s); i++) s = TL.apply(G, s, 0, TL.legalMoves(G, s, 0)[0]).state;
  const e = JSON.parse(JSON.stringify(G.encode(s)));
  assert.deepEqual(JSON.parse(JSON.stringify(G.encode(G.decode(e)))), e);
});

test('every move a random player is offered is one the game takes (and a move out of turn is refused, not a crash)', () => {
  let s = TL.newGame(G, { seed: 3 });
  for (let i = 0; i < 120 && !G.isOver(s); i++) {
    for (const mv of TL.legalMoves(G, s, 0)) assert.ok(TL.apply(G, s, 0, mv).ok, JSON.stringify(mv));
    s = TL.apply(G, s, 0, TL.legalMoves(G, s, 0)[0]).state;
  }
  assert.equal(TL.apply(G, s, 0, { move: 'prep', args: { t: 'open' } }).ok, false);
  assert.equal(TL.apply(G, s, 0, { move: 'wait', args: { id: 'nobody' } }).ok, false);
});

test('the toolkit leaves Undo to the game (its opponents dig at the same time), and the game keeps each step for Playtest mode', () => {
  const hooks = read('v2/games/dig-dig-boom/hooks.js');
  assert.match(hooks, /undo: \{/);
  assert.match(NEW.solo, /S\.undos\.push\(u\)/);
  assert.match(NEW.solo, /TL\.table\.state\.mode === 'playtest'/);
  assert.match(read('v2/engine/table.js'), /const own = \(\) => !!\(h\.undo && !S\.session\)/);
});
