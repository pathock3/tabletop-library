// Dig Dig BOOM! on the new engine: the same rules as the old version, its own saves, its own Undo, and whole random games.
const test = require('node:test');
const assert = require('node:assert/strict');
const { read, scriptsOf, loadGame, piecesProblems } = require('../../../tests/helpers');
const L = loadGame('dig-dig-boom', ['data', 'engine', 'dig', 'board', 'run', 'ai'], ['DDB', 'Engine', 'Dig', 'Run', 'Match', 'DigDigBoomGame', 'DigDigBoomPieces', 'TL']);
const { DigDigBoomGame: G, TL, Match } = L;

const OLD = scriptsOf(read('games/dig-dig-boom/index.html')), NEW = scriptsOf(read('v2/games/dig-dig-boom/index.html'));
const RULES = ['data', 'engine', 'dig', 'board', 'run', 'ai', 'ui'];

test('same rules: every script is the old version\'s, byte for byte, apart from the lines migrate.json lists (so the old tests cover v2 too)', () => {
  const cfg = JSON.parse(read('v2/games/dig-dig-boom/migrate.json'));
  assert.deepEqual(Object.keys(NEW).sort(), Object.keys(OLD).sort(), 'the same scripts');
  for (const id of Object.keys(OLD)) {
    let want = OLD[id]; for (const e of cfg.edits.filter(e => e.script === id)) want = want.split(e.find).join(e.replace);
    assert.equal(NEW[id], want, id);
  }
  const edited = new Set(cfg.edits.map(e => e.script));
  for (const id of RULES.filter(id => id !== 'dig')) assert.ok(!edited.has(id), id + ' is unchanged');          // the one rules fix is in the Dig (see NOTES.md)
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
// The old version can stop in the final round: nobody can bank then, so a Mine that only goes round in a loop (a lone Boomerang,
// or Echo with Rewind Tape) never reaches a Monster and the round never ends. v2 ends such a Dig after 40 cards in a row with no Monster
// (NOTES.md). Seeds 16 and 66 are games where that happens.
test('fuzz: whole games of four rounds against the three computer opponents, random choices for you, random order of moves', () => {
  let steps = 0, looped = 0;
  for (const seed of [...Array.from({ length: 24 }, (_, i) => i + 1), 66]) {
    let saw = false;
    const r = TL.playRandom(G, { seed, choose: deep, maxSteps: 30000,
      check: m => { if (Object.values(m.runs).some(run => run.dig && run.dig.over && run.dig.over.looped)) saw = true; const ids = [...m.deck, ...m.trash, ...Object.values(m.runs).flatMap(r => r.owned)].map(c => c.uid); assert.equal(new Set(ids).size, ids.length, 'no Booster card twice'); } });
    assert.ok(r.over && r.result && r.result.winner, 'seed ' + seed + ' finished'); steps += r.steps;
    if (saw) looped++;
  }
  assert.ok(looped >= 2, 'the games that used to stop (seeds 16 and 66) now end: ' + looped);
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
  assert.match(read('v2/engine/table.js'), /const own = \(\) => !!\(h\.undo && \(!S\.session \|\| h\.relay\)\)/);          // (playing together, it is still the game's own: done on the host)
  assert.match(hooks, /relay: \{/);
});

test('pieces (SPEC 3.8): every card in the card list, a Starting deck for each seat, the shared Booster Deck, the Gauntlet Monsters and the d10', () => {
  const { DigDigBoomGame: G, DigDigBoomPieces: P, DDB: D, TL } = L;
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
});

test('pieces (SPEC 3.9): the Drills, markers, Leaderboard, Crown, Round tracker and gems are engine parts that follow the rules', () => {
  const { DigDigBoomGame: G, DigDigBoomPieces: P, DDB: D, TL } = L, R = D.rules, get = id => G.components.find(c => c.id === id);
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
  // each player's markers are in their own colour: the one the app gives them
  const colours = [D.table.playerColors[0], ...D.ai.opponents.map(o => o.color)];
  for (let k = 0; k < P.seats; k++) assert.match(TL.components.render(G, 'best-marker', k + 1), new RegExp('fill="' + colours[k] + '"'));
});
