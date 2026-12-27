// The tabletop's rules for where zones go and what each touch does (SPEC 3.5), and the two games built only from the
// engine: the workbench (every part of the engine on one table) and Crazy Eights (a small whole game, and the template for a
// new one), both in tests/samples and not published. The drawing itself needs a browser.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadToolkit, ROOT, read, expandEngine, engineFiles } = require('./helpers');
const TL = loadToolkit();
for (const f of ['sound', 'tabletop', 'camera', 'shell', 'app']) require('vm').runInThisContext(read(`v2/engine/${f}.js`), { filename: f });
for (const f of ['pieces', 'game']) require('vm').runInThisContext(read(`v2/tests/samples/crazy-eights/${f}.js`), { filename: `crazy-eights/${f}.js` });
require(path.join(ROOT, 'v2/tests/samples/workbench/game.js'));
const Sample = globalThis.CrazyEightsGame, Bench = globalThis.WorkbenchGame;

test('tabletop scene: your hand runs along the bottom, other seats across the top, shared zones on the table', () => {
  const s = TL.newGame(Sample, { seed: 4, seats: 3 });
  const sc = TL.tabletop.scene(Sample, TL.view(Sample, s, 1), 1, 3);
  assert.equal(sc.hand, 'hand@1');
  assert.deepEqual(sc.table, ['draw', 'discard']);
  assert.deepEqual(sc.order, [2, 0], 'the other seats, from your left');
  assert.deepEqual(sc.seats[0], ['hand@0']);
  const watch = TL.tabletop.scene(Sample, TL.view(Sample, s, -1), -1, 3);
  assert.equal(watch.hand, null, 'a watcher has no hand'); assert.deepEqual(watch.order, [1, 2, 0]);
  const b = TL.tabletop.scene(Bench, TL.view(Bench, TL.newGame(Bench, { seed: 1 }), 0), 0, 1);
  assert.ok(!b.table.includes('market-deck'), 'a zone the layout hides is not drawn');
  assert.deepEqual(b.table, ['deck', 'market', 'table', 'tray', 'bag', 'board', 'score', 'spots']);
});

test('tabletop gestures: taps, drags (each also a tap then a tap), buttons, and a chooser when moves share a gesture', () => {
  const moves = [
    { move: 'draw', ui: { tap: 'draw' } },
    { move: 'play', args: { c: 'a' }, ui: { drag: 'a#1', to: 'discard' } },
    { move: 'play', args: { c: 'e', suit: 'hearts' }, ui: { drag: 'e#1', to: 'discard', label: 'Hearts' } },
    { move: 'play', args: { c: 'e', suit: 'clubs' }, ui: { drag: 'e#1', to: 'discard', label: 'Clubs' } },
    { move: 'pawn', args: { cell: '1,0' }, ui: { drag: 'pawn#1', to: 'board', cell: '1,0' } },
    { move: 'pass', ui: { button: 'Pass' } }, { move: 'roll', ui: { button: 'Roll', zone: 'tray' } },
    { move: 'secret' },
    { move: 'putBack', ui: { select: ['a#1', 'b#1', 'c#1'], min: 1, max: 2, button: 'Put back', arg: 'cards' } },
  ];
  const g = TL.tabletop.gestures(moves);
  assert.deepEqual(Object.keys(g.tap), ['draw']);
  assert.ok(g.draggable.has('a#1') && g.draggable.has('e#1') && g.draggable.has('pawn#1'));
  assert.equal(g.drag['e#1'].discard.length, 2, 'two moves on one gesture: the table asks which');
  assert.deepEqual(TL.tabletop.targetsOf(g, 'pawn#1'), ['cell:board:1,0']);
  assert.deepEqual(g.buttons.map(b => [b.label, b.zone]), [['Pass', undefined], ['Roll', 'tray']]);
  assert.deepEqual(g.selects.map(x => x.label), ['Put back'], 'a choice of several pieces is started by its button');
  const r = TL.random({ rng: 5 });
  for (let i = 0; i < 30; i++) { const f = TL.fill(moves[moves.length - 1], r); assert.ok(f.args.cards.length >= 1 && f.args.cards.length <= 2 && f.args.cards.every(c => ['a#1', 'b#1', 'c#1'].includes(c))); }
});

test('every legal move of the two engine-only games can be made by touch (each has a ui hint)', () => {
  for (const G of [Sample, Bench]) {
    TL.fuzz(G, { seeds: 6, seats: [G.seats.min, G.seats.max], undo: 0, anytime: 0, check: (s) => {
      for (const seat of TL.active(G, s)) for (const mv of TL.legalMoves(G, s, seat)) if (!mv.ui || !['tap', 'drag', 'button', 'select', 'turn', 'trade'].some(k => mv.ui[k] !== undefined)) return G.id + ': ' + mv.move + ' has no ui hint';
    } });
  }
});

test('sample game and workbench: whole random games with undo and out-of-turn moves; every piece draws', () => {
  const a = TL.fuzz(Sample, { seeds: 10, seats: [2, 3, 4, 5] });
  assert.equal(a.games, 40);
  TL.fuzz(Bench, { seeds: 8 });
  for (const G of [Sample, Bench]) { assert.deepEqual(TL.components.problems(G), []); assert.deepEqual(TL.components.checkFaces(G), []); }
});

test('sample game: the rules (match suit or number, 8s choose the suit, draw then play or pass, first out wins)', () => {
  let s = TL.newGame(Sample, { seed: 11, seats: 2 });
  assert.equal(TL.zones.count(s, 'hand@0'), 7); assert.ok(TL.zones.count(s, 'discard') >= 1);
  assert.notEqual(TL.deck52.rank(TL.zones.top(s, 'discard')), 8, 'the first discard is never an 8');
  const bad = TL.zones.items(s, 'hand@0').find(c => TL.deck52.rank(c) !== 8 && TL.deck52.suit(c) !== s.suit && TL.deck52.rank(c) !== TL.deck52.rank(TL.zones.top(s, 'discard')));
  if (bad) assert.match(TL.apply(Sample, s, 0, { move: 'play', args: { card: bad } }).error, /match/);
  assert.match(TL.apply(Sample, s, 0, { move: 'pass' }).error, /draw/);
  s = TL.apply(Sample, s, 0, { move: 'draw' }).state;
  assert.equal(TL.zones.count(s, 'hand@0'), 8); assert.ok(s.drew);
  assert.match(TL.apply(Sample, s, 0, { move: 'draw' }).error, /drawn/);
  const legal = TL.legalMoves(Sample, s, 0);
  assert.ok(legal.every(m => m.move !== 'play' || m.args.card === s.drew), 'after drawing, only the drawn card');
  s = TL.apply(Sample, s, 0, { move: 'pass' }).state; assert.equal(s.turn, 1);
  // an 8 names the suit
  const t = TL.newGame(Sample, { seed: 2, seats: 2 });
  TL.zones.move(t, 'hearts-8#1', 'hand@0');
  const r = TL.apply(Sample, t, 0, { move: 'play', args: { card: 'hearts-8#1', suit: 'spades' } });
  assert.ok(r.ok); assert.equal(r.state.suit, 'spades');
  // the last card wins
  const w = TL.newGame(Sample, { seed: 3, seats: 2 });
  for (const c of TL.zones.items(w, 'hand@0').slice()) TL.zones.move(w, c, 'draw');
  TL.zones.move(w, 'spades-8#1', 'hand@0');
  const end = TL.apply(Sample, w, 0, { move: 'play', args: { card: 'spades-8#1', suit: 'hearts' } }).state;
  assert.ok(end.over); assert.deepEqual(Sample.result(end), { winner: 0 });
});

test('hidden cards stay hidden: another seat\'s hand and the draw pile show only backs, to players and watchers', () => {
  const s = TL.newGame(Sample, { seed: 5, seats: 3 });
  for (const seat of [-1, 0, 1, 2]) {
    const v = TL.view(Sample, s, seat);
    for (const [n, z] of Object.entries(v.zones)) {
      const mine = n === 'hand@' + seat;
      if (n === 'discard') assert.ok(!TL.zones.isHidden(z.items[0]));
      else assert.equal(z.items.every(p => TL.zones.isHidden(p)), !mine, n + ' for seat ' + seat);
    }
  }
});

test('app: Undo stops at a move that showed something hidden (a card drawn), not at an ordinary move', () => {
  const s = TL.newGame(Sample, { seed: 6, seats: 2 });
  const drew = TL.apply(Sample, s, 0, { move: 'draw' }).state;
  assert.equal(TL.app.revealed(s, drew, 2), true);
  const b0 = TL.newGame(Bench, { seed: 1 }), card = TL.cards.draw(b0, 'deck', 'hand@0', 1)[0];
  const b1 = TL.apply(Bench, b0, 0, { move: 'play', args: { card } }).state;
  assert.equal(TL.app.revealed(b0, b1, 1), false, 'playing a card you already saw shows nothing new to you');
  const b2 = TL.apply(Bench, b1, 0, { move: 'roll' }).state;
  assert.equal(TL.app.revealed(b1, b2, 1), true, 'a roll stands');
});

test('the template page loads the whole engine, then its game, from where a new game will sit (v2/games/<id>/)', () => {
  const html = expandEngine(read('v2/tests/samples/crazy-eights/index.html')), srcs = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  for (const f of ['core', 'store', 'net', 'table', 'components', 'parts', 'modules/zones', 'modules/deck52', 'bots', 'sound', 'tabletop', 'shell', 'app']) assert.ok(srcs.includes('../../engine/' + f + '.js'), 'loads ' + f);
  assert.ok(srcs.indexOf('game.js') > srcs.indexOf('../../engine/app.js'));
  for (const s of srcs.filter(s => !['pieces.js', 'game.js'].includes(s))) assert.ok(fs.existsSync(path.join(ROOT, 'v2/games/any', s)), s + ' exists');
  assert.match(html, /TL\.run\(/);
  for (const [, icon] of html.matchAll(/<link rel="[\w-]*icon"[^>]* href="([^"]+)"/g)) assert.ok(fs.existsSync(path.join(ROOT, 'v2/games/any', icon)), icon + ' exists');
});

test('replays: a game\'s record (seed, options and steps) plays the same game again, step by step, time included', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const r = TL.playRandom(Sample, { seed, seats: 3 });
    const rec = { seed, seats: 3, steps: r.log.map(x => ({ seat: x.seat, move: TL.recordMove(x.mv) })) };
    assert.deepEqual(TL.replay(Sample, rec), r.state, 'the whole game again');
    assert.deepEqual(TL.replay(Sample, rec, 0), TL.newGame(Sample, { seed, seats: 3 }), 'step 0 is the deal');
  }
  assert.deepEqual(TL.recordMove({ move: 'play', args: { card: 'a#1' }, ui: { drag: 'a#1' } }), { move: 'play', args: { card: 'a#1' } }, 'a record keeps no screen hints');
  const bad = { seed: 1, seats: 2, steps: [{ seat: 1, move: { move: 'draw' } }] };
  assert.throws(() => TL.replay(Sample, bad), /step 1/);
});

test('balance tester: computer against computer reports seats, levels and length, and the harder level wins more', () => {
  const r = TL.balance(Sample, { games: 30, seats: 2, levels: ['easy', 'hard'] });
  assert.equal(r.finished, 30); assert.match(r.text, /Wins by level, per seat played: easy/);
  assert.equal(Math.round(r.bySeat.reduce((a, b) => a + b, 0) + (r.draws / r.finished) * 100), 100);
  assert.ok(r.byLevel.hard > r.byLevel.easy, JSON.stringify(r.byLevel));
  assert.match(TL.balance(Sample, { games: 6, seats: 2 }).text, /Wins by turn order: player 1 .*Too few games to say/s);
  // a made-up game: the reports call what is lopsided lopsided, counting from whoever starts, and nothing else
  const made = f => TL.balance({ id: 'made', seats: { min: 2, max: 2 } }, Object.assign({ games: 400, play: f }, f.levels ? { levels: f.levels } : {}));
  const turn = made(({ seed, random }) => ({ winners: [(seed + (random.next() < 0.7 ? 0 : 1)) % 2], steps: 1, order: [seed % 2, 1 - (seed % 2)] }));
  assert.ok(turn.bySeat[0] > 60 && /turn order matters: player 1/.test(turn.findings.join()), turn.text);
  const even = made(({ random }) => ({ winners: [random.next() < 0.5 ? 0 : 1], steps: 1 })); assert.deepEqual(even.findings, [], even.text);
  const upside = made(Object.assign(({ lineup, random }) => ({ winners: [random.next() < 0.8 ? lineup.indexOf('easy') : lineup.indexOf('hard')], steps: 1 }), { levels: ['easy', 'hard'] }));
  assert.match(upside.findings.join(), /hard wins less than easy/);
  assert.match(made(({ seed }) => { if (seed === 7) throw new Error('oops'); return { winners: [seed % 2], steps: 1 }; }).findings.join(), /1 of 400 games broke with an error.*seed 7.*oops/);
  assert.match(made(({ seed }) => (seed % 4 ? { winners: [seed % 2], steps: 1 } : null)).findings.join(), /100 of 400 games never ended/);
});

test('engine/all.js lists every engine file, so one tag gives a game the whole engine', () => {
  const listed = engineFiles(), dir = path.join(ROOT, 'v2/engine');
  const files = [...fs.readdirSync(dir).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)), ...fs.readdirSync(path.join(dir, 'modules')).filter(f => f.endsWith('.js')).map(f => 'modules/' + f.slice(0, -3))];
  for (const f of files) if (f !== 'all' && f !== 'testing') assert.ok(listed.includes(f), f + '.js is not in engine/all.js');
  for (const f of listed) assert.ok(files.includes(f), f + ' in all.js has no file');
  assert.ok(listed.indexOf('core') === 0 && listed.indexOf('app') === listed.length - 1);
});

test('balance sweep: the same test once for each value of a setup choice', () => {
  const r = TL.balanceSweep(Sample, { option: 'unused', values: [1, 2], games: 6, seats: 2 });
  assert.equal(r.rows.length, 2); assert.ok(r.rows.every(x => x.finished === 6)); assert.match(r.text, /unused 1: wins by seat/);
  assert.ok(Array.isArray(TL.balance(Sample, { games: 6, seats: 2 }).pieces));
});

// One table, a camera (SPEC 3.5): the move between two places comes from where they are on the table and how they nest
test('table camera: places side by side pan (one screen at most), a place inside another dives and surfaces, a game can name the move', () => {
  const C = TL.camera, P = { dig: { x: 0, y: 0 }, prep: { x: 1, y: 0 }, board: { x: 0, y: -1 }, far: { x: 3, y: 2 }, map: { x: 0, y: 5 }, battle: { in: 'map' }, room: { in: 'battle' } };
  assert.deepEqual(C.decide(P, 'dig', 'prep'), { how: 'pan', dx: 1, dy: 0 }, 'the Booster Deck is to the right');
  assert.deepEqual(C.decide(P, 'prep', 'board'), { how: 'pan', dx: -1, dy: -1 });
  assert.deepEqual(C.decide(P, 'dig', 'far'), { how: 'pan', dx: 1, dy: 1 }, 'never more than a screen, so the direction tells you where you are');
  assert.equal(C.decide(P, 'map', 'battle').how, 'dive');
  assert.equal(C.decide(P, 'battle', 'map').how, 'surface');
  assert.equal(C.decide(P, 'map', 'room').how, 'dive', 'two levels down');
  assert.equal(C.decide(P, 'room', 'dig').how, 'surface');
  assert.equal(C.decide(P, 'dig', 'nowhere').how, 'fade');
  const row = { pack: { x: 0, name: 'Packs' }, kit: { x: 1, name: 'Kit' }, mine: { x: 2, name: 'Mine' } };
  assert.deepEqual(C.decide(row, 'mine', 'pack'), { how: 'sweep', dx: -2, dy: 0 }, 'things in a row: the camera passes what lies between'); assert.deepEqual(C.decide(row, 'pack', 'kit'), { how: 'pan', dx: 1, dy: 0 });
  for (const m of ['pan', 'sweep', 'rise', 'land', 'dive', 'surface', 'zoom', 'wipe', 'thump', 'wipe-thump', 'fade', 'cut']) assert.ok(C.MOVES.includes(m));
  assert.ok(engineFiles().includes('camera'), 'part of the engine');
});
