// One More… on the new engine: the same rules as the old version, its own saves, and thousands of random games.
const test = require('node:test');
const assert = require('node:assert/strict');
const { read, scriptsOf, loadGame, piecesProblems } = require('../../../tests/helpers');
const { Engine, GAME_DATA, OneMoreGame: G, OneMorePieces: P, TL } = loadGame('one-more', ['data', 'engine', 'bots'], ['Engine', 'GAME_DATA', 'OneMoreGame', 'OneMorePieces', 'TL']);

const OLD = scriptsOf(read('games/one-more/index.html')), NEW = scriptsOf(read('v2/games/one-more/index.html'));

test('same rules: the data, rules, computer players and sound are the old version\'s, byte for byte (so its tests cover v2 too)', () => {
  for (const id of ['data', 'engine', 'bots', 'sound']) assert.equal(NEW[id], OLD[id], id);
  assert.deepEqual(Object.keys(NEW).sort(), Object.keys(OLD).sort(), 'the same scripts');
});

test('the screen differs from the old one only in the lines migrate.json lists', () => {
  const cfg = JSON.parse(read('v2/games/one-more/migrate.json'));
  let ui = OLD.ui; for (const e of cfg.edits) ui = ui.split(e.find).join(e.replace);
  assert.equal(NEW.ui, ui);
});

test('saves: everything v2 keeps in the browser is under tl2-one-more-, never the old game\'s keys', () => {
  assert.match(NEW.ui, /const NS = 'tl2-one-more-'/);
  assert.doesNotMatch(NEW.ui + read('v2/games/one-more/hooks.js'), /tabletop-library-one-more-/);
});

test('fuzz: 600 games of 2 to 6 players with random legal moves, every card always in exactly one place, every game finished', () => {
  const total = GAME_DATA.deck.gems + GAME_DATA.deck.booms;
  let n = 0;
  for (let seed = 1; seed <= 600; seed++) {
    const seats = 2 + (seed % 5);
    const r = TL.playRandom(G, {
      seed, seats, maxSteps: 40000,
      check: s => { const all = s.draw.concat(s.boomPile, s.table, s.gone, ...s.safe).sort((a, b) => a - b); assert.equal(all.length, total); all.forEach((c, i) => assert.equal(c, i)); },
    });
    assert.ok(r.over); assert.ok(r.result.winners.length >= 1); n += r.steps;
  }
  assert.ok(n > 10000, 'many moves were played: ' + n);
});

test('a finished game can be saved and loaded (the winning move reaches the other device)', () => {
  const r = TL.playRandom(G, { seed: 9, seats: 3 });
  const back = G.decode(JSON.parse(JSON.stringify(G.encode(r.state))));
  assert.equal(back.over, true); assert.deepEqual(back.result, r.state.result); assert.deepEqual(back.safe, r.state.safe);
  const mid = TL.newGame(G, { seed: 4, seats: 2 });
  const after = TL.apply(G, mid, 0, { move: 'draw' }).state;
  assert.equal(G.reveals(mid, after), true, 'digging shows a card, so fair-play undo stops there');
});

test('pieces (SPEC 3.8): a 44-card deck in four gem colours and booms, drawn at 63 x 88 mm, and every card number in play is one physical card', () => {
  assert.deepEqual(piecesProblems('one-more', G, P), []);
  const all = TL.components.copies(G.components).map(c => c.uid);
  assert.equal(all.length, GAME_DATA.deck.gems + GAME_DATA.deck.booms);
  const used = Array.from({ length: all.length }, (_, n) => P.uidOf(n));
  assert.deepEqual(used.slice().sort(), all.slice().sort(), 'each number 0 .. 43 is a different card, and every card is used');
  for (let n = 0; n < all.length; n++) assert.equal(/^boom#/.test(used[n]), Engine.isBoom({ data: GAME_DATA }, n), 'card ' + n + ' is a boom in the rules exactly when it is a boom card');
  for (let n = 0; n < GAME_DATA.deck.gems; n++) assert.match(used[n], new RegExp('^gem-' + ['teal', 'pink', 'gold', 'blue'][Engine.colourOf({ data: GAME_DATA }, n)] + '#'));
});
