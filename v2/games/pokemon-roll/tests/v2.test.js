// Pokémon Roll! rebuilt on the engine: the same game as the old version, move for move, on the engine's table.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, scriptsOf, loadToolkit, piecesProblems } = require('../../../tests/helpers');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'bots', 'pieces', 'look.css', 'look-ui', 'look', 'game']) vm.runInThisContext(read(`v2/games/pokemon-roll/${f}.js`), { filename: `v2/games/pokemon-roll/${f}.js` });
const L = vm.runInThisContext('({ GAME_DATA, Engine, Bots, PokemonRollGame, PokemonRollPieces })');
const { PokemonRollGame: G, GAME_DATA: D } = L;

// the old game's rules and computer player, in a sandbox of their own
const OLD = scriptsOf(read('games/pokemon-roll/index.html'));
const box = vm.createContext({ console });
for (const id of ['data', 'engine', 'bots']) vm.runInContext(OLD[id], box, { filename: 'games/pokemon-roll#' + id });
const { Engine: OE, Bots: OB } = vm.runInContext('({ Engine, Bots })', box);
const plain = x => JSON.parse(JSON.stringify(x));
// the old screen marked a gym leader's signature card as introduced (battle.sigShown); its headless rules never do
const rules = g => { const x = plain(g); if (x.battle) delete x.battle.sigShown; return x; };
const LV = ['easy', 'normal', 'master'];

test('data.js, rules.js and bots.js are the old game\'s scripts, byte for byte', () => {
  for (const [f, id] of [['data', 'data'], ['rules', 'engine'], ['bots', 'bots']]) assert.equal(read(`v2/games/pokemon-roll/${f}.js`).replace(/^\/\*[^\n]*\*\//, ''), OLD[id], f);
});

// the old page's way of playing: your step, then the other side until it waits for you
function oldStep(o, a) {
  const r = OB.applyHero(o, a); assert.ok(r.ok, r.error);
  for (let k = 0, g; (g = OB.step(o, o.ai)); k++) { assert.ok(k < 5000); if (!OE.apply(o, g).ok) break; }
}
function theirs(s) { for (let k = 0; k < 200; k++) { const r = TL.apply(G, s, 0, { move: 'their' }); if (!r.ok) return s; s = r.state; } throw new Error('their turn did not end'); }

test('the same game: whole campaigns played by the computer in your seat come out move for move as in the old version', () => {
  for (let seed = 1; seed <= 4; seed++) {
    const ai = LV[seed % 3], level = LV[(seed + 1) % 3];
    const o = OE.newGame({ seed, ai, size: 'short' }), starter = D.starters[seed % D.starters.length].key;
    let s = TL.newGame(G, { seed, options: { ai } }), k = 0;
    oldStep(o, { t: 'start', starter }); s = TL.apply(G, s, 0, { move: 'act', args: { a: { t: 'start', starter } } }).state;
    assert.deepEqual(plain(s.g), plain(o), 'seed ' + seed + ' setup');
    for (; k < 20000 && o.phase !== 'won'; k++) {
      const a = OB.heroStep(o, level); assert.ok(a, 'seed ' + seed + ' step ' + k + ': the old game has something to do');
      oldStep(o, a);
      const r = TL.apply(G, s, 0, { move: 'auto', args: { level } }); assert.ok(r.ok, r.error);
      s = theirs(r.state);
      assert.deepEqual(rules(s.g), rules(o), 'seed ' + seed + ' step ' + k);
    }
    if (s.g.res) s = TL.apply(G, s, 0, { move: 'act', args: { a: { t: 'done' } } }).state;          // (the last result is read, as the v1 screen shows it, then the game is over)
    assert.ok(o.phase === 'won' && G.isOver(s), 'seed ' + seed + ' finished after ' + k + ' steps');
    const more = TL.apply(G, s, 0, { move: 'keepgoing' });
    assert.ok(more.ok && !G.isOver(more.state) && more.state.g.phase === 'map', 'Keep playing goes back to the map');
  }
});

// every legal move with a gesture: a tap, drag or button names something that is on the table right now
function onTable(v, ui) {
  const pieces = new Set([].concat(...Object.values(v.zones).map(z => z.items), ...Object.values(v.attached || {})));
  const zones = new Set(Object.keys(v.zones)), lanes = (v.zones.field || {}).lanes || [];
  const target = t => zones.has(t) || pieces.has(t) || (/^place:/.test(t) && v.places && v.places[t.slice(6)]) || (/^slot:field:(\d+):[01]$/.test(t) && +t.split(':')[2] < lanes.length) || (/^gap:field:(\d+)$/.test(t) && +t.split(':')[2] <= lanes.length);
  if (ui.button !== undefined) return true;
  if (ui.tap !== undefined) return !!target(ui.tap);
  if (ui.drag !== undefined) return pieces.has(ui.drag) && !!target(ui.to);
  return true;
}

test('the same rules for people: random taps, drags and buttons are all taken, each names something on the table, and the game goes on', () => {
  let n = 0; const kinds = {};
  for (let seed = 1; seed <= 6; seed++) {
    const pick = TL.random({ rng: TL.seedFrom('taps' + seed) });
    let s = TL.newGame(G, { seed, options: { ai: LV[seed % 3] } });
    for (let k = 0; k < 900 && !G.isOver(s); k++) {
      const ms = TL.legalMoves(G, s, 0), v = G.viewFor(s, 0), ui = ms.filter(m => m.ui);
      assert.ok(ms.length, 'seed ' + seed + ' step ' + k + ': something to do');
      for (const m of ui) assert.ok(onTable(v, m.ui), 'seed ' + seed + ' step ' + k + ': ' + JSON.stringify(m.ui) + ' is on the table');
      assert.equal(typeof G.banner(v), 'string');
      // mostly what a person might tap (fleeing now and then), sometimes the computer's choice so the campaign moves on
      const people = ui.filter(m => !(m.args.a && m.args.a.t === 'forfeit') || pick.next() < 0.05);
      const mv = people.length && pick.next() < 0.7 ? people[pick.int(0, people.length - 1)] : ms.find(m => m.move === 'auto') || ms[0];
      const r = TL.apply(G, s, 0, mv); assert.ok(r.ok, 'seed ' + seed + ' step ' + k + ': ' + JSON.stringify(mv.args) + ' ' + r.error);
      s = r.state; n++; const t = mv.move === 'act' ? mv.args.a.t : mv.move; kinds[t] = (kinds[t] || 0) + 1;
      assert.equal(new Set(s.g.coll.map(c => c.uid)).size, s.g.coll.length, 'no card twice');
      assert.ok(s.g.coll.length >= 1);
    }
  }
  for (const t of ['start', 'go', 'place', 'their', 'rollseen', 'assign', '_go', 'beat', 'skip', 'next', 'take', 'pickup', 'rearrange', 'reroll', 'done']) assert.ok(kinds[t] > 0, t + ' was played: ' + JSON.stringify(kinds));
  assert.ok(n > 3000);
});

test('a round is played back on the table: health counts down card by card, and Skip shows the end', () => {
  let s = TL.newGame(G, { seed: 11 }), seen = 0;
  for (let k = 0; k < 3000 && seen < 5; k++) {
    const ms = TL.legalMoves(G, s, 0), beat = ms.find(m => m.move === 'beat');
    if (beat && s.pb.n === 0) {
      const b = s.g.battle, v0 = G.viewFor(s, 0);
      for (const u of b.units.filter(x => !x.gone && !x.recalled && b.before[x.uid] !== undefined && !(v0.statuses[`x`]))) {
        const p = Object.keys(v0.statuses).find(q => q.endsWith('#' + (100000 + u.uid * 2 + (u.sh ? 1 : 0))) && q.startsWith(L.PokemonRollPieces.pieceId(u.id)));
        if (p && v0.statuses[p][0].name.startsWith('♥')) assert.equal(v0.statuses[p][0].name, '♥ ' + Math.max(0, b.before[u.uid]) + '/' + u.max, 'before the play-back: health as the round began');
      }
      assert.ok(ms.some(m => m.move === 'skip'));
      const r = TL.apply(G, s, 0, ms.find(m => m.move === 'skip')); assert.ok(r.ok); s = r.state;
      const v1 = G.viewFor(s, 0);
      for (const u of s.g.battle.units.filter(x => !x.gone && !x.recalled && !x.ko)) { const p = Object.keys(v1.statuses).find(q => q.endsWith('#' + (100000 + u.uid * 2 + (u.sh ? 1 : 0)))); if (p) assert.equal(v1.statuses[p][0].name, '♥ ' + Math.max(0, u.hp) + '/' + u.max, 'after Skip: health now'); }
      seen++; continue;
    }
    const mv = ms.find(m => m.move === 'auto' && m.args.level === 'master') || ms.find(m => m.move === 'their') || ms[0];
    s = TL.apply(G, s, 0, mv).state;
  }
  assert.equal(seen, 5);
});

test('the other side puts its cards down one at a time (a move the table makes itself), and its dice stay hidden until the round is shown', () => {
  let s = TL.newGame(G, { seed: 3 }), theirMoves = 0, hidden = 0;
  for (let k = 0; k < 1500 && !G.isOver(s); k++) {
    const ms = TL.legalMoves(G, s, 0), th = ms.find(m => m.move === 'their');
    if (th) { assert.equal(ms.length, 1, 'nothing else to do while they place'); assert.ok(th.ui.auto > 0); theirMoves++; }
    const b = s.g.battle;
    if (b && b.stage === 'assign') { const v = G.viewFor(s, 0); assert.ok(!Object.keys(v.dice).some(p => +p.split('#')[1] > 10), 'their dice are not shown while you give out yours'); hidden++; }
    s = TL.apply(G, s, 0, ms.find(m => m.move === 'auto') || ms[0]).state;
  }
  assert.ok(theirMoves > 10 && hidden > 10);
});

test('a lone card with one place to go goes down by itself, unless you just took it back', () => {
  let s = TL.newGame(G, { seed: 21 }), auto = 0, held = 0;
  for (let k = 0; k < 3000 && auto < 3; k++) {
    const ms = TL.legalMoves(G, s, 0), a = ms.find(m => m.ui && m.ui.auto && m.args.a && m.args.a.t === 'place');
    if (a) { auto++; const r = TL.apply(G, s, 0, a); assert.ok(r.ok); const up = TL.legalMoves(G, r.state, 0).find(m => m.args.a && m.args.a.t === 'pickup');
      if (up) { const r2 = TL.apply(G, r.state, 0, up); assert.ok(r2.ok); assert.ok(!TL.legalMoves(G, r2.state, 0).some(m => m.ui && m.ui.auto && m.args.a && m.args.a.t === 'place'), 'taken back: it stays in your hand'); held++; } }
    s = TL.apply(G, s, 0, ms.find(m => m.move === 'auto') || ms.find(m => m.move === 'their') || ms[0]).state;
  }
  assert.ok(auto >= 3 && held >= 1, auto + ' ' + held);
});

test('fair Undo: a roll, a draw or a shuffle counts as something shown, and plenty of moves show nothing', () => {
  let s = TL.newGame(G, { seed: 42 }); const saw = { shown: 0, quiet: 0 };
  for (let i = 0; i < 600 && !G.isOver(s); i++) {
    const ms = TL.legalMoves(G, s, 0), mv = ms.find(m => m.move === 'auto') || ms[0], r = TL.apply(G, s, 0, mv);
    assert.ok(r.ok, r.error);
    if (G.reveals(s, r.state)) saw.shown++; else saw.quiet++;
    s = r.state;
  }
  assert.ok(saw.shown > 10 && saw.quiet > 10, JSON.stringify(saw));
});

test('earlier v2 saves (the old game\'s own state, in up to five slots) come over as they are', () => {
  const o = OE.newGame({ seed: 77, starter: D.starters[2].key, ai: 'master' });
  for (let k = 0; k < 40; k++) { const a = OB.heroStep(o, 'normal'); if (!a) break; oldStep(o, a); }
  o.slot = 2; o.at = 12345;
  const x = G.importSave.convert(JSON.stringify(o));
  assert.deepEqual(x.players, [{ kind: 'human', name: 'You' }]);
  const want = plain(o); delete want.slot; delete want.at;
  assert.deepEqual(plain(x.state.g), plain(OE.repair(want)));
  assert.deepEqual(G.importSave.key, ['save', 'save-2', 'save-3', 'save-4', 'save-5']);
  assert.equal(G.importSave.slots, true); assert.equal(G.slots, 5);
  const s = G.decode(JSON.parse(JSON.stringify(G.encode(x.state))));
  assert.ok(TL.legalMoves(G, s, 0).length > 0, 'it plays on');
  assert.throws(() => G.importSave.convert(JSON.stringify({ v: 1, phase: 'map' })), 'a save from another version is left alone');
});

test('a move the old rules refuse is a refusal, not a crash', () => {
  const s = TL.newGame(G, { seed: 9 });
  assert.equal(TL.apply(G, s, 0, { move: 'act', args: { a: { t: 'start', starter: 'nobody' } } }).ok, false);
  const s2 = TL.apply(G, s, 0, { move: 'act', args: { a: { t: 'start', starter: D.starters[0].key } } }).state;
  assert.equal(TL.apply(G, s2, 0, { move: 'act', args: { a: { t: 'go', node: 'no-such-place' } } }).ok, false);
  assert.equal(TL.apply(G, s2, 0, { move: 'their' }).ok, false);
  assert.equal(TL.apply(G, s2, 0, { move: 'beat' }).ok, false);
});
test('pieces (SPEC 3.8): every card on the card sheet is one physical card in its location\'s deck, with the map and ten dice', () => {
  const { PokemonRollGame: G, PokemonRollPieces: P, GAME_DATA: D } = L;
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
  const { PokemonRollGame: G, GAME_DATA: D } = L, get = id => G.components.find(c => c.id === id), side = D.rules.locationMax;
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

test('its own screens are the v1 screens: v1 stylesheet byte for byte, v1 ui script with only the listed changes, and the engine moves they use', () => {
  const html = read('games/pokemon-roll/index.html'), css = (html.match(/<style[^>]*>([\s\S]*?)<\/style>/g) || []).map(x => x.replace(/^<style[^>]*>|<\/style>$/g, '')).join('\n');
  assert.equal(vm.runInThisContext('PokemonRollLookCSS'), css);
  assert.equal(read('v2/games/pokemon-roll/look-ui.js'), require('../look-ui.build.js').build(), 'look-ui.js is the v1 ui script with look-ui.patches.json applied (run look-ui.build.js)');
  for (const p of require('../look-ui.patches.json')) assert.ok(p.why && p.find, 'every change says why');
  const L = G.look;
  assert.ok(L && L.mount && L.render && L.start && L.end, 'a look with its front screen and Champion screen');
  assert.equal(L.autoMoves, false); assert.equal(L.tips, false); assert.equal(L.sounds, false);
  // the v1 screen's own changes to a game are engine moves: the other trainers' level, a note read, Keep playing
  let s = TL.newGame(G, { seed: 7, options: { ai: 'normal', starter: 'bulbasaur' } });
  assert.equal(s.g.phase, 'map', 'a starter chosen on the v1 menu starts the game on the map');
  assert.equal(TL.view(G, s, 0).g.seed, s.g.seed, 'the view carries the game for the v1 screen');
  s = TL.apply(G, s, 0, { move: 'ai', args: { level: 'master' } }).state; assert.equal(s.g.ai, 'master');
  s.g.notes.push('rivals'); s = TL.apply(G, s, 0, { move: 'clearnote' }).state; assert.equal(s.g.notes.length, 0);
  assert.equal(TL.apply(G, s, 0, { move: 'keepgoing' }).ok, false, 'Keep playing only once Champion');
});
