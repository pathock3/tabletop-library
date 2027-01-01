// Blockzilla: its rules, whole random and recorded games, its computer players and its pieces.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'bots', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`games/blockzilla/${f}.js`), { filename: `games/blockzilla/${f}.js` });
const { G, P, E, D } = vm.runInThisContext('({ G: BlockzillaGame, P: BlockzillaPieces, E: BlockRules, D: GAME_DATA })');
const start = (seats, options = {}, seed = 3) => TL.newGame(G, { seats, seed, options });
const put = (s, cell, seat = s.turn) => { const r = TL.apply(G, s, seat, { move: 'place', args: { cell } }); assert.ok(r.ok, r.error); return r.state; };
const fill = s => { while (s.phase === 'play') s = put(s, E.open(s)[0]); return s; };

test('the pieces: all drawn, pieces.csv matches, and enough chips of each colour for every board', () => {
  assert.deepEqual(piecesProblems('blockzilla', G, P), []);
  for (const board of Object.keys(D.boards)) for (const [size] of D.sizes) for (const n of [2, 3, 4]) assert.ok(E.pieces({ board, size }, n) <= D.chips);
});
test('rule: the boards of his sheet, with the pieces each player has and the blanks', () => {
  const want = { square: { 2: [[8, 0], [18, 0], [32, 0]], 3: [[12, 0], [21, 1], [33, 1]], 4: [[9, 0], [16, 0], [25, 0]] }, hex: { 2: [[9, 0], [18, 0], [30, 0]], 3: [[12, 0], [20, 0], [30, 0]], 4: [[15, 0], [22, 2], [31, 2]] } };
  for (const [board, by] of Object.entries(want)) for (const [n, list] of Object.entries(by)) list.forEach(([each, blank], i) => { const c = { board, size: D.sizes[i][0] }; assert.equal(E.pieces(c, +n), each, board + n + c.size); assert.equal(E.grid(c, +n).cells().length - each * n, blank); });
});
test('rule: how many pieces a turn, fewer in the first round', () => {
  const order = (n, board) => { let s = start(n, { board }), out = []; for (let k = 0; k < n * 2; k++) { out.push(s.more); const who = s.turn; while (s.turn === who) s = put(s, E.open(s)[0]); } return out; };
  assert.deepEqual(order(2, 'square'), [1, 2, 2, 2]); assert.deepEqual(order(2, 'hex'), [2, 4, 4, 4]);
  assert.deepEqual(order(3, 'square'), [1, 2, 3, 3, 3, 3]); assert.deepEqual(order(4, 'hex'), [1, 2, 3, 4, 4, 4, 4, 4]);
});
test('rule: any empty space, touching or not; never a taken one, nor the middle of a hex board, nor another\'s turn', () => {
  let s = start(2, { board: 'hex' }); s = put(s, '3,0'); s = put(s, '-3,0');
  const no = (cell, seat, why) => { const r = TL.apply(G, s, seat, { move: 'place', args: { cell } }); assert.ok(!r.ok); assert.match(r.error, why); };
  no('3,0', s.turn, /taken/); no('0,0', s.turn, /board/); no('1,1', 1 - s.turn, /turn/);
});
test('rule: without enough pieces left you place what you have, and the game ends when all are placed', () => {
  const s = fill(start(4, { size: 'mini' })); assert.equal(s.phase, 'over'); assert.deepEqual(s.left, [0, 0, 0, 0]); assert.equal(E.open(s).length, 0);
  assert.equal(E.open(fill(start(4, { board: 'hex' }))).length, 2);
});
test('rule: the largest area without corners wins, and a tie goes to the next largest', () => {
  const s = start(2, { size: 'mini' }), rows = (...r) => { s.on = {}; r.forEach((l, y) => [...l].forEach((c, x) => { if (c !== '.') s.on[x + ',' + y] = Number(c); })); return s; };
  rows('01..', '10..', '....', '....'); assert.deepEqual(E.sizes(s, 0), [1, 1]);
  assert.deepEqual(E.places(rows('0000', '1111', '0011', '0110')), [{ seat: 1, sizes: [8], place: 1 }, { seat: 0, sizes: [4, 3, 1], place: 2 }]);
  assert.equal(E.decided(E.places(rows('0000', '1111', '0011', '0110'))), 0); assert.equal(E.decided([{ sizes: [4, 3, 1], place: 1 }, { sizes: [4, 2, 2], place: 2 }]), 1); assert.equal(E.decided([{ sizes: [4], place: 1 }, { sizes: [4], place: 1 }]), 0);
  assert.ok(E.compare([4, 3, 1], [4, 2, 2]) < 0); assert.equal(E.compare([4, 2], [4, 2]), 0);
});
test('a match: whoever goes first changes each game, a full tie counts for nobody, and enough wins end it', () => {
  let s = start(2, { size: 'mini', wins: 2 }), guard = 0;
  while (s.phase !== 'over' && guard++ < 30) {
    s = fill(s); if (s.phase === 'over') break;
    const first = s.first, r = TL.apply(G, s, 1, { move: 'next', args: {} }); assert.ok(r.ok, r.error); s = r.state; assert.equal(s.first, 1 - first); assert.equal(E.open(s).length, 16);
  }
  if (s.phase === 'over') assert.equal(Math.max(...s.won), 2);
  s = start(2, { size: 'mini', wins: 2 }); s.on = {}; '0011001100110011'.split('').forEach((c, i) => { s.on[(i % 4) + ',' + Math.floor(i / 4)] = Number(c); }); s.phase = 'play'; s.left = [0, 0];
  assert.deepEqual(E.places(s).map(x => x.place), [1, 1]);
});
test('the colours: never the same one twice, whatever is saved', () => { for (const l of [[], [1, 1, 1, 1], [5, 0, 5, 9], null, [3, 2, 1, 0]]) assert.equal(new Set(E.colours(l)).size, 4); assert.deepEqual(E.colours([3, 2, 1, 0]), [3, 2, 1, 0]); });
test('whole random games at every table size and board, with Undo and out-of-turn taps', () => {
  for (const board of ['square', 'hex']) TL.fuzz(G, { seeds: 2, seats: [2, 3, 4], options: { board, size: 'mini' } });
});
test('the computer players: the middle one beats random play', () => {
  let won = 0; const random = TL.random({ rng: 5 });
  for (let k = 0; k < 6; k++) { let s = start(2, {}, k + 1); while (s.phase === 'play') { const L = TL.legalMoves(G, s, s.turn), m = s.turn === 0 ? TL.bots.choose(G, s, 0, 'skilled', random) : L[random.int(0, L.length - 1)]; s = TL.apply(G, s, s.turn, m).state; } won += E.winners(s).includes(0) ? 1 : 0; }
  assert.ok(won >= 5, `${won} of 6`);
});
test('the campaign: five opponents on boards of his, each beaten only by winning outright; the first is no match for somebody who looks one piece ahead', () => {
  const camp = (i, colours) => TL.newGame(G, { seed: 4, level: D.campaign[i].id, players: [{ kind: 'human' }, { kind: 'bot', level: D.campaign[i].level }], options: { colours } });
  D.campaign.forEach((L, i) => { const s = camp(i); assert.equal(s.camp, i); assert.deepEqual([s.cfg.board, s.cfg.size, s.cfg.wins], [L.board, L.size, 1]); for (let c = 0; c < D.colours.length; c++) { const [a, b] = camp(i, [c]).cfg.colours; assert.equal(a, c); assert.notEqual(b, c); } });
  assert.equal(start(2).camp, undefined, 'a custom game is no campaign game');
  const end = rows => { const s = camp(0); rows.forEach((l, y) => [...l].forEach((c, x) => { s.on[x + ',' + y] = Number(c); })); s.phase = 'over'; s.places = E.places(s); return G.campaignResult(s); };
  assert.deepEqual(end(['0000', '0000', '1111', '1111']), {}); assert.deepEqual(end(['1000', '0000', '1110', '1111']), { beat: 'mini-square' }); assert.deepEqual(end(['0111', '1111', '0001', '0000']), {});
  let won = 0; for (let g = 0; g < 30; g++) { let s = TL.newGame(G, { seed: g + 1, level: 'mini-square', players: [{ kind: 'human' }, { kind: 'bot', level: 'casual' }] }); const random = TL.random({ rng: g + 9 });
    while (s.phase === 'play') { const m = s.turn === 1 ? TL.bots.choose(G, s, 1, 'casual', random) : TL.bots.choose(G, Object.assign({}, s, { camp: undefined }), 0, 'expert', random); s = TL.apply(G, s, s.turn, m).state; } if (E.winners(s).join() === '0') won++; }
  assert.ok(won >= 24, won + ' of 30');
});
test('the rivals of a custom game: each level is its monster, the same one twice is two monsters, and no two look alike; old levels go on; a win that is plain to see is taken by everybody', () => {
  const R = G.rivals, bot = (level, name) => ({ kind: 'bot', level, name }), faces = players => TL.newGame(G, { seats: players.length, seed: 2, players, options: {} }).cfg.faces;
  assert.deepEqual(R.levels.map(l => R.start(l.id).players[1].name), D.campaign.map(l => l.name)); assert.deepEqual(['easy', 'medium', 'hard'].map(l => R.level(l)), ['skilled', 'expert', 'master']);
  assert.deepEqual(faces([{ kind: 'human', name: 'You' }, bot('master', 'Blockzilla'), bot('casual', 'Nibbles')]), [0, 5, 4]); assert.deepEqual(faces([bot('capable', 'Chomper'), { kind: 'human', name: 'You' }, { kind: 'human', name: 'Ann' }]), [1, 0, 2]);
  assert.equal(R.who('master', {}, 'Nibbles').what, 'New in town', 'the card is about the one with that name'); assert.equal(R.who('master', {}, 'Nibbles').level, TL.rivals.name('master'));
  // two spaces left, and one of them joins its two blocks: 1 to move
  const s = start(2, { size: 'mini' }); '0011001100.1010.'.split('').forEach((c, i) => { if (c !== '.') s.on[(i % 4) + ',' + (i >> 2)] = Number(c); }); s.left = [1, 1]; s.turn = 1; s.more = 1;
  const random = TL.random({ rng: 4 }); for (const l of R.levels) for (let k = 0; k < 10; k++) assert.equal(TL.bots.choose(G, s, 1, l.id, random).args.cell, '2,2', l.id);
});
golden('blockzilla', G, { 'the computer in every seat, every board and size': { seeds: 6, play(seed, note) {
  const random = TL.random({ rng: TL.seedFrom('bz' + seed) }); let s = start(2 + seed % 3, { board: seed % 2 ? 'hex' : 'square', size: ['mini', 'basic'][seed >> 1 & 1], wins: 1 + (seed === 5) }, seed); note(s);
  for (let n = 0; n < 900 && !G.isOver(s); n++) { const i = TL.active(G, s)[0], r = TL.apply(G, s, i, TL.bots.choose(G, s, i, ['casual', 'skilled'][(seed + i) % 2], random)); assert.ok(r.ok, r.error); s = r.state; note(s); }
} } });
