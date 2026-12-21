// Pokémon Roll! on the new engine: the same rules as the old version, its own saves, and whole random campaigns.
const test = require('node:test');
const assert = require('node:assert/strict');
const { read, scriptsOf, loadGame, piecesProblems } = require('../../../tests/helpers');
const L = loadGame('pokemon-roll', ['data', 'engine', 'bots'], ['Engine', 'GAME_DATA', 'Bots', 'PokemonRollGame', 'PokemonRollPieces', 'TL']);
const { PokemonRollGame: G, TL } = L;

const OLD = scriptsOf(read('games/pokemon-roll/index.html')), NEW = scriptsOf(read('v2/games/pokemon-roll/index.html'));

test('same rules: the data, rules and computer opponent are the old version\'s, byte for byte (so its tests cover v2 too)', () => {
  for (const id of ['data', 'engine', 'bots']) assert.equal(NEW[id], OLD[id], id);
  assert.deepEqual(Object.keys(NEW).sort(), Object.keys(OLD).sort(), 'the same scripts');
});

test('the screen differs from the old one only in the lines migrate.json lists', () => {
  const cfg = JSON.parse(read('v2/games/pokemon-roll/migrate.json'));
  let ui = OLD.ui; for (const e of cfg.edits) ui = ui.split(e.find).join(e.replace);
  assert.equal(NEW.ui, ui);
});

test('saves: everything v2 keeps in the browser (games, Pokédex, records, settings) is under tl2-pokemon-roll', () => {
  const keys = NEW.ui.match(/'[a-z0-9-]*pokemon-roll[a-z0-9-]*'/g);
  assert.equal(keys.length, 12);
  keys.forEach(k => assert.match(k, /^'tl2-pokemon-roll/));
  assert.doesNotMatch(read('v2/games/pokemon-roll/hooks.js'), /'pokemon-roll-/);
});

test('fuzz: whole campaigns, short and long, every computer level, random places on the map and random computer-level choices in battle', () => {
  let steps = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const r = TL.playRandom(G, { seed, size: seed % 3 ? 'short' : 'long', ai: ['easy', 'normal', 'master'][seed % 3], maxSteps: 200000,
      check: s => { assert.ok(s.coll.length >= 1, 'the player always has a card'); assert.equal(new Set(s.coll.map(c => c.uid)).size, s.coll.length, 'no card twice'); } });
    assert.ok(r.over && r.result.winners[0] === 0); steps += r.steps;
  }
  assert.ok(steps > 3000, 'many moves were played: ' + steps);
});

test('fair Undo: a roll, a draw or a shuffle counts as something shown, and plenty of moves show nothing', () => {
  let s = TL.newGame(G, { seed: 42 });
  s = TL.apply(G, s, 0, { move: 'act', args: { a: { t: 'start', starter: GAME_DATA_starter() } } }).state;
  let saw = { shown: 0, quiet: 0 };
  for (let i = 0; i < 400 && !G.isOver(s); i++) {
    const mv = TL.legalMoves(G, s, 0)[0], r = TL.apply(G, s, 0, mv);
    assert.ok(r.ok, JSON.stringify(mv) + ' ' + r.error);
    if (G.reveals(s, r.state)) saw.shown++; else saw.quiet++;
    s = r.state;
  }
  assert.ok(saw.shown > 10 && saw.quiet > 10, JSON.stringify(saw));
  const a = G.copy(s), b = G.copy(s); L.Engine.rnd(b);
  assert.equal(G.reveals(a, b), true);
  assert.equal(G.reveals(a, G.copy(a)), false);
});
function GAME_DATA_starter() { return L.GAME_DATA.starters[0].key; }

test('a save leaves out when it was saved and which of the five slots it is in, and loads back the same game', () => {
  const s = TL.newGame(G, { seed: 7, starter: L.GAME_DATA.starters[1].key }); s.at = 123; s.slot = 3;
  const e = G.encode(s);
  assert.equal('at' in e, false); assert.equal('slot' in e, false);
  assert.deepEqual(G.decode(JSON.parse(JSON.stringify(e))), JSON.parse(JSON.stringify(e)));
});

test('a move the engine refuses is a refusal, not a crash', () => {
  const s = TL.newGame(G, { seed: 9 });
  const r = TL.apply(G, s, 0, { move: 'act', args: { a: { t: 'start', starter: 'nobody' } } });
  assert.equal(r.ok, false);
  const r2 = TL.apply(G, TL.apply(G, s, 0, { move: 'act', args: { a: { t: 'start', starter: GAME_DATA_starter() } } }).state, 0, { move: 'act', args: { a: { t: 'go', node: 'no-such-place' } } });
  assert.equal(r2.ok, false);
});

test('pieces (SPEC 3.8): every card on the card sheet is one physical card in its location\'s deck, with the map and ten dice', () => {
  const { PokemonRollGame: G, PokemonRollPieces: P, GAME_DATA: D, TL } = L;
  assert.deepEqual(piecesProblems('pokemon-roll', G, P), []);
  const ids = D.cardsPsv.trim().split('\n').map(l => l.split('|')[1].trim());
  const cards = G.components.filter(c => c.kind === 'card' && !c.part);          // the card sheet's cards (the trainer cards are engine parts)
  assert.equal(cards.length, ids.length, 'one card per line of the sheet');
  const box = new Set(TL.components.copies(G.components).map(c => c.uid));
  for (const id of ids) assert.ok(box.has(P.uidOf(id)), id + ' is a card in the box');
  assert.equal(new Set(ids.map(P.uidOf)).size, ids.length, 'no two sheet ids are the same card');
  for (const c of cards) {
    const f = D.cardsPsv.trim().split('\n').map(l => l.split('|')).find(r => r[1].trim() === c.card);
    assert.equal(c.hp, +f[6], c.id + ': health'); assert.equal(c.level, +f[4], c.id + ': level');
    assert.deepEqual(c.moves, f.slice(9, 15).map(x => x.trim()), c.id + ': the six moves, Roll of 6 first');
  }
  const die = G.components.find(c => c.kind === 'die');
  assert.equal(die.sides, 6); assert.equal(die.count, 2 * D.rules.maxDice);
});

test('pieces (SPEC 3.9): shiny stars, health counters, statuses, badges, trainer cards and a back per deck are engine parts', () => {
  const { PokemonRollGame: G, GAME_DATA: D, TL } = L, get = id => G.components.find(c => c.id === id), side = D.rules.locationMax;
  const cards = G.components.filter(c => c.kind === 'card' && !c.part);
  assert.equal(get('shiny').count, Math.ceil(cards.length * D.rules.shinyChance / 10) * 10);
  assert.deepEqual(get('health').counter, { min: 0, max: Math.max(...cards.map(c => c.hp)) + D.rules.shinyHp, start: Math.max(...cards.map(c => c.hp)) + D.rules.shinyHp });
  assert.equal(get('health').count, 2 * side);
  for (const s of ['poison', 'stun', 'freeze', 'charge']) assert.equal(get(s).count, 2 * side, s);
  const gyms = D.nodes.filter(n => n.gym), bosses = D.nodes.filter(n => n.kind === 'boss');
  assert.equal(G.components.filter(c => c.id.startsWith('badge-')).length, gyms.length);
  const trainers = G.components.filter(c => c.deck === 'trainers');
  assert.equal(trainers.length, bosses.length);
  assert.ok(trainers.every(c => c.image && c.image.startsWith('data:image/png')), 'every trainer card has the game\'s art');
  // a back for each deck: every location deck, the starters and the trainers
  const decks = new Set(G.components.filter(c => c.kind === 'card').map(c => c.deck));
  for (const d of decks) assert.ok(G.components.filter(c => c.deck === d).every(c => c.back === 'back-' + d), d + ' has its own back');
  assert.equal(decks.size, D.locations.length + 2);
  assert.equal(G.components.filter(c => c.kind === 'die').length, 1, 'no coloured dice: no gym leader has a die colour');
  assert.ok(!D.nodes.some(n => n.die && n.die.length));
});
