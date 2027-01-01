// Torn Treasure rebuilt on the engine: whole recorded games with every opponent on every board, the campaign, its pieces and its screen.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'characters', 'bots', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`games/fossil-frenzy/${f}.js`), { filename: `games/fossil-frenzy/${f}.js` });
const { GAME_DATA: D, FossilFrenzyGame: G, FossilFrenzyPieces: P } = vm.runInThisContext('({ GAME_DATA, FossilFrenzyGame, FossilFrenzyPieces })');

const LV = D.campaign.levels;
const levelLevel = i => LV[i].level;
const LEVELS = ['casual', 'skilled', 'master'];

golden('fossil-frenzy', G, {
  'every opponent on every board': { seeds: 12, play(seed, note) {
    const n = 2 + (seed % 3), levels = [...Array(n).keys()].map(i => LEVELS[(seed + i) % 3]);
    let s = TL.newGame(G, { seats: n, seed, level: seed % LV.length, players: levels.map(level => ({ kind: 'bot', level })) });
    note(s);
    for (let k = 0; k < 5000 && !s.over; k++) {
      const seat = s.turn, r = TL.apply(G, s, seat, G.bots[levels[seat]](G.viewFor(s, seat), seat, TL.legalMoves(G, s, seat))); assert.ok(r.ok, r.error); s = r.state;
      note(s);
    }
    assert.ok(s.over, 'seed ' + seed + ' finished');
  } },
  'random taps (peek, flip, a third gem, dig, end turn)': { seeds: 15, play(seed, note) {
    const pick = TL.random({ rng: TL.seedFrom('taps' + seed) });
    let s = TL.newGame(G, { seats: 2 + (seed % 3), seed, level: (seed * 3) % LV.length });
    for (let k = 0; k < 4000 && !s.over; k++) {
      const moves = TL.legalMoves(G, s, s.turn), r = TL.apply(G, s, s.turn, moves[Math.floor(pick.next() * moves.length)]); assert.ok(r.ok, r.error); s = r.state;
      note(s);
    }
    assert.ok(s.over, 'seed ' + seed + ' finished');
  } },
  'games saved earlier in December 2026, carried over (board, maps, the opponent\'s memory)': { seeds: 4, play(seed, note) {
    const sv = JSON.parse(read('games/fossil-frenzy/tests/earlier-saves.json'))[seed - 1], { players, state } = G.importSave.convert(JSON.stringify(sv));
    assert.deepEqual(players.map(p => p.kind), ['human', 'bot']); assert.equal(players[1].level, levelLevel(sv.levelIdx));
    let s = state; note(s);
    for (let k = 0; k < 3000 && !s.over; k++) { const r = TL.apply(G, s, s.turn, s.turn === 1 ? G.bots[players[1].level](G.viewFor(s, 1), 1, []) : TL.legalMoves(G, s, 0)[0]); assert.ok(r.ok, r.error); s = r.state; note(s); }
    assert.ok(s.over);
  } },
  'a campaign level\'s own opponent': { seeds: 2, play(seed, note) {
    let s = TL.newGame(G, { seats: 2, seed, level: 'novice', players: [{ kind: 'human' }, { kind: 'bot', level: 'casual' }] });
    for (let k = 0; k < 3000 && !s.over; k++) { const r = TL.apply(G, s, s.turn, s.turn === 1 ? G.bots.casual(G.viewFor(s, 1), 1, []) : TL.legalMoves(G, s, 0)[0]); assert.ok(r.ok, r.error); s = r.state; note(s); }
    assert.ok(s.over);
  } },
});

test('engine fuzz: random taps, undos and out-of-turn taps on every board; a peek is seen only by the player who made it', () => {
  for (let lv = 0; lv < LV.length; lv++) {
    const Gl = Object.assign({}, G, { setup: o => G.setup(Object.assign({}, o, { level: lv })) });
    assert.equal(TL.fuzz(Gl, { seeds: 1, seats: [2, 3, 4] }).games, 3);
  }
  let s = TL.newGame(G, { seats: 3, seed: 4 });
  s = TL.apply(G, s, s.turn, { move: 'peek', args: { tid: 5 } }).state;
  const uid = s.tiles[5].uid, me = s.turn;
  for (let seat = -1; seat < 3; seat++) {
    const v = G.viewFor(s, seat);
    assert.equal(JSON.stringify(v).includes(uid), seat === me, 'seat ' + seat + ' sees the peeked tile only if it peeked');
    assert.equal(v.tiles, undefined, 'the layout never leaves the state');
    assert.deepEqual(Object.keys(v.minds || {}), seat >= 0 ? [String(seat)] : [], 'a seat sees only its own memory');
  }
});

test('the board size follows the number of players until someone chooses; every board is a level\'s', () => {
  const op = G.options[0];
  for (const n of [2, 3, 4]) assert.equal(LV[op.default(n)].id, D.passBoards.find(b => b.id === D.passBoardByPlayers[n]).level);
  for (const [value] of op.choices) { const s = TL.newGame(G, { seats: 2, seed: 1, options: { board: value } }); assert.equal(s.cells.length, LV[value].tokens.reduce((k, t) => k + t.count, 0)); }
});

test('pieces (SPEC 3.8): hexagonal map tiles for every level, sand on the back', () => {
  assert.deepEqual(piecesProblems('fossil-frenzy', G, P), []);
  for (let lv = 0; lv < LV.length; lv++) { const s = TL.newGame(G, { seats: 2, seed: 3, level: lv }); for (const t of s.tiles) assert.ok(TL.components.parseUid(t.uid).copy <= G.components.find(c => c.id === TL.components.parseUid(t.uid).id).count, t.uid + ' is in the box'); }
});

test('the campaign (engine campaign screens): a level picks its board and its opponent; beating it outright is recorded; old progress is read as it is', () => {
  assert.equal(G.campaign.levels.length, LV.length);
  assert.ok(G.campaign.when([{ kind: 'human' }, { kind: 'bot' }])); assert.ok(!G.campaign.when([{ kind: 'human' }, { kind: 'human' }]));
  assert.ok(G.options[0].when([{ kind: 'human' }, { kind: 'human' }, { kind: 'bot' }]));
  const s = TL.newGame(G, { seats: 2, seed: 8, level: 'novice', players: [{ kind: 'human' }, { kind: 'bot', level: 'casual' }] });
  assert.equal(s.campaign, 1); assert.equal(s.cells.length, LV[1].tokens.reduce((k, t) => k + t.count, 0));
  // the computer plays the level's own opponent, whatever its seat's level says (the recorded games hold what it does)
  let st = s;
  while (!st.over) { const seat = st.turn; if (seat === 1) assert.deepEqual(G.bots.casual(G.viewFor(st, 1), 1, []), G.bots.hard(G.viewFor(st, 1), 1, [])); st = TL.apply(G, st, seat, seat === 1 ? G.bots.casual(G.viewFor(st, 1), 1, []) : TL.legalMoves(G, st, 0)[0]).state; }
  const r = G.campaignResult(st), won = st.result.winners.length === 1 && st.result.winners[0] === 0;
  assert.equal(r.beat, won ? 'novice' : undefined);
  const mem = { d: { campaign: JSON.stringify({ beaten: ['beginner'] }) }, get(k) { return this.d[k] || null; }, set(k, v) { this.d[k] = v; } };
  const C = TL.campaign.open(mem);
  assert.deepEqual(C.status(G.campaign).map(l => l.state), ['beaten', 'open', 'locked', 'locked', 'locked'], 'the old campaign key and shape are the engine\'s');
});

test('its table: the computer at its own pace, its finished turn held for a tap', () => {
  const L = G.table;
  assert.ok(!G.look && L && L.screen && L.front && L.cover && L.pauseBefore, 'a layout of the engine\'s table with its main menu, turn card and held turns');
  assert.equal(L.tips, false); assert.equal(L.autoMoves, false);
  // the pace: a computer peeks at once, flips after D.pace.peek, its own tile after D.pace.flip, and its End turn comes at once (to be held)
  const players = [{ kind: 'bot', level: 'skilled' }, { kind: 'bot', level: 'skilled' }];
  let s = TL.newGame(G, { seed: 9, seats: 2, players }), seen = new Set();
  for (let n = 0; n < 400 && !G.isOver(s); n++) {
    const seat = s.turn, w = G.botWait(s, seat, 'skilled'), mv = TL.bots.choose(G, s, seat, 'skilled', TL.random({ rng: n + 1 }));
    if (mv.move === 'endTurn') assert.equal(w, 0);
    else if (s.phase === 'action') assert.equal(w, mv.move === 'bank' ? 700 : 0);
    else if (s.phase === 'peeked') assert.equal(w, D.pace.peek);
    else assert.equal(w, D.pace.flip);
    seen.add(mv.move);
    s = TL.apply(G, s, seat, mv).state;
  }
  assert.ok(seen.has('peek') && seen.has('endTurn'));
  // what the table shows everyone: where a peek was made (not what is under it), each computer's slips, the torn section of a gem in view
  s = TL.newGame(G, { seed: 3, seats: 2, players });
  const tid = 0; s = TL.apply(G, s, s.turn, { move: 'peek', args: { tid } }).state;
  const other = 1 - s.turn, v = G.viewFor(s, other);
  assert.equal(v.peekAt, tid); assert.equal(v.old.peeked, null); assert.equal(v.slips.length, 2);
  assert.ok(Object.keys(G.viewFor(s, s.turn).gemPiece).every(k => +k === tid));
});

test('the characters and your top three (Patrick, Dec 24): each level is an opponent with a name and two lines, and every campaign game goes on that level\'s top three', () => {
  const CH = vm.runInThisContext('TornTreasureCharacters'), LVs = GAME_DATA.campaign.levels;
  assert.deepEqual(LVs.map(l => CH[l.id].name), ['Pip', 'Captain Barnaby Gull', 'Rosa', 'Professor Odessa Finch', 'the Sand Sphinx']);
  for (const l of LVs) assert.ok(['score', 'yours', 'win', 'beaten', 'open'].every(k => CH[l.id].says[k]), l.id + ' has its lines');
  assert.deepEqual(G.campaign.levels.map(l => l.name), LVs.map(l => CH[l.id].name), 'the campaign screens name the characters');
  const s = { campaign: 1, players: [{ points: 18 }, { points: 23 }], result: { winners: [1] } };
  assert.deepEqual(G.campaignResult(s).tops, { 'level:novice': { entry: { diff: -5, me: 18, them: 23 }, o: { keep: 3, by: ['diff', 'me'] } } }, 'a loss goes on the list too, with its score');
  assert.equal(G.campaignResult(Object.assign({}, s, { players: [{ points: 30 }, { points: 12 }], result: { winners: [0] } })).tops['level:novice'].entry.diff, 18);
});

test('its sounds: a computer that finds a map gives one flip and one chime, with its second tile (as in the original)', () => {
  let s = TL.newGame(G, { seats: 2, seed: 3, level: 0, players: [{ kind: 'bot', level: 'casual' }, { kind: 'bot', level: 'casual' }] });
  const x = s.tiles.findIndex(t => !t.gem), pair = s.tiles.findIndex((t, i) => i !== x && !t.gem && t.value === s.tiles[x].value), other = s.tiles.findIndex(t => !t.gem && t.value !== s.tiles[x].value);
  const heard = second => { let a = s; return [['peek', { tid: x }], ['flipOther', { tid: second }], ['flipOwn', {}]].map(([move, args]) => { const r = TL.apply(G, a, a.turn, { move, args }); assert.ok(r.ok, r.error); const out = [].concat(G.soundFor(a, r.state, { move, args }, a.turn) || []).map(q => q.name || q); a = r.state; return out.join('+'); }); };
  assert.deepEqual(heard(pair), ['peek', 'flip+match', '']); assert.deepEqual(heard(other), ['peek', 'flip+miss', '']);
});

test('the line above the board tells an opponent\'s turn as it was: its map is its own, and its dig is told even after yours', () => {
  const line = (s, v, o) => G.table.line(Object.assign({ view: G.viewFor(s, 0), viewer: 0, names: ['You', 'Rosa'], bots: { 1: 'skilled' }, v: Object.assign({ waiting: true, note: 'You dug up treasure: +5', recall: [] }, v) }, o));
  let s = TL.newGame(G, { seats: 2, seed: 3, level: 'normal', players: [{ kind: 'human' }, { kind: 'bot', level: 'skilled' }] }); s.turn = 1;
  const play = (from, ...moves) => moves.reduce((a, [move, args]) => { const r = TL.apply(G, a, a.turn, { move, args }); assert.ok(r.ok, r.error); return r.state; }, from);
  const x = s.tiles.findIndex(t => !t.gem), value = s.tiles[x].value, pair = s.tiles.findIndex((t, i) => i !== x && !t.gem && t.value === value), other = s.tiles.findIndex(t => !t.gem && t.value !== value);
  assert.match(line(play(s, ['peek', { tid: x }], ['flipOther', { tid: other }]))[1], /^Rosa peeked at the dashed ring/);
  const found = play(s, ['peek', { tid: x }], ['flipOther', { tid: pair }], ['flipOwn', {}]);
  assert.deepEqual(line(found), ['', `Rosa found a map (${value}). Tap a tile to start your turn.`]);
  assert.equal(line(found, { waiting: false }, { filming: { name: 'match' } })[1], `Rosa found a map (${value})!`);
  const dug = play(found, ['endTurn', {}], ['peek', { tid: other }], ['flipOther', { tid: s.tiles.findIndex((t, i) => ![x, pair, other].includes(i) && t.value !== s.tiles[other].value) }], ['endTurn', {}], ['bank', { set: 0 }]);
  assert.equal(line(dug)[0], `Rosa dug up treasure: +${value}`, 'its dig, not the one before it');
});

test('the five opponents: each remembers more than the one before and, from the third on, judges better; only the first one\'s mind wanders', () => {
  for (let i = 1; i < LV.length; i++) for (const k of Object.keys(LV[i].ai)) assert.ok(k === 'memory' || i > 1 ? LV[i].ai[k] > LV[i - 1].ai[k] : LV[i].ai[k] >= LV[i - 1].ai[k], `${LV[i].id}: ${k}`);
  assert.deepEqual(LV.map(l => !!l.ai.wander), [true, false, false, false, false]);
});
