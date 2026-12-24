// Torn Treasure rebuilt on the engine: the same game as the old version, move for move, with the same opponents.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, scriptsOf, loadToolkit, piecesProblems } = require('../../../tests/helpers');

const TL = loadToolkit();
for (const f of ['data', 'characters', 'bots', 'pieces', 'look.css', 'look', 'game']) vm.runInThisContext(read(`v2/games/fossil-frenzy/${f}.js`), { filename: `v2/games/fossil-frenzy/${f}.js` });
const { GAME_DATA: D, FossilFrenzyGame: G, FossilFrenzyPieces: P } = vm.runInThisContext('({ GAME_DATA, FossilFrenzyGame, FossilFrenzyPieces })');

// the old game's rules, opponents and campaign, in a sandbox of their own
const OLD = scriptsOf(read('games/fossil-frenzy/index.html'));
const box = vm.createContext({ console });
for (const id of ['data', 'engine', 'bots', 'campaign']) vm.runInContext(OLD[id], box, { filename: 'games/fossil-frenzy#' + id });
const { Engine, Bots, Campaign } = vm.runInContext('({ Engine, Bots, Campaign })', box);
const LV = D.campaign.levels, LEVEL = { easy: 0, medium: 2, hard: 4 };
const plain = x => JSON.parse(JSON.stringify(x));          // (the old game's objects belong to its sandbox)

function same(old, s, label) {
  const Z = TL.zones;
  assert.deepEqual(s.tiles.map(t => [t.value, t.gem]), plain(old.tokens.map(t => [t.value, t.gem])), label + ': the tiles');
  old.tokens.forEach((t, i) => assert.equal(Z.where(s, s.tiles[i].uid) !== 'dig-site', t.matched, label + ': tile ' + i + ' matched'));
  assert.deepEqual(plain(s.players.map(p => [p.points, p.sets, p.banked, p.poppedSets])), plain(old.players.map(p => [p.points, p.sets, p.banked, p.poppedSets])), label + ': the players');
  assert.equal(s.over, old.over, label + ': over');
  if (old.over) { assert.deepEqual(s.result.winners, plain(old.result.winners)); return; }
  assert.equal(s.turn, old.current, label + ': whose turn'); assert.equal(s.phase, old.phase, label + ': phase');
  assert.deepEqual(plain([s.t.T, s.t.F, s.t.F2, s.t.revealed, s.t.peeked]), plain([old.turn.T, old.turn.F, old.turn.F2, old.turn.revealed, old.turn.peeked]), label + ': this turn');
  assert.equal(s.turnCount, old.turnNo);
  for (const tid of s.t.revealed) if (Z.where(s, s.tiles[tid].uid) === 'dig-site') assert.equal(Z.faceOf(s, s.tiles[tid].uid), 'up', label + ': a flipped tile shows');
}
const levelLevel = i => (i === 0 ? 'easy' : i === LV.length - 1 ? 'hard' : 'medium');

test('data.js and bots.js are the old game\'s scripts, byte for byte', () => {
  assert.equal(read('v2/games/fossil-frenzy/data.js').replace(/^\/\*[^\n]*\*\//, ''), OLD.data);
  assert.equal(read('v2/games/fossil-frenzy/bots.js').replace(/^\/\*[^\n]*\*\//, ''), OLD.bots);
});

test('the same opponents: 80 games between computers, on every board, play out move for move as the old version', () => {
  for (let seed = 1; seed <= 80; seed++) {
    const lv = seed % LV.length, n = 2 + (seed % 3), levels = [...Array(n).keys()].map(i => ['easy', 'medium', 'hard'][(seed + i) % 3]);
    const old = Engine.createGame({ players: n, seed, data: Campaign.gameData(LV[lv]) });
    const bots = Bots.attach(old, levels.map(l => LV[LEVEL[l]].ai), seed);
    let s = TL.newGame(G, { seats: n, seed, level: lv, players: levels.map(level => ({ kind: 'bot', level })) });
    same(old, s, 'seed ' + seed + ' setup');
    for (let k = 0; k < 5000 && !old.over; k++) {
      const a = Bots.step(old, bots[old.current]);
      const seat = s.turn, mv = G.bots[levels[seat]](G.viewFor(s, seat), seat, TL.legalMoves(G, s, seat));
      assert.equal(mv.move, a.type, 'seed ' + seed + ' step ' + k + ': the same choice');
      if (a.tid !== undefined) assert.equal(mv.args.tid, a.tid); if (a.set !== undefined) assert.equal(mv.args.set, a.set);
      const r = TL.apply(G, s, seat, mv); assert.ok(r.ok, r.error); s = r.state;
      same(old, s, 'seed ' + seed + ' step ' + k);
    }
    assert.ok(old.over && s.over, 'seed ' + seed + ' finished');
  }
});

test('the same rules for people: 150 games of random taps (peek, flip, a third gem, dig, end turn) match the old version', () => {
  for (let seed = 1; seed <= 150; seed++) {
    const lv = (seed * 3) % LV.length, n = 2 + (seed % 3), pick = TL.random({ rng: TL.seedFrom('taps' + seed) });
    const old = Engine.createGame({ players: n, seed, data: Campaign.gameData(LV[lv]) });
    let s = TL.newGame(G, { seats: n, seed, level: lv });
    for (let k = 0; k < 4000 && !old.over; k++) {
      const moves = TL.legalMoves(G, s, s.turn), mv = moves[Math.floor(pick.next() * moves.length)];
      if (mv.move === 'peek') Engine.peek(old, mv.args.tid);
      else if (mv.move === 'flip') { Engine.flipOther(old, mv.args.tid); const T = old.tokens[old.turn.T], F = old.tokens[old.turn.F]; if (!T.gem && !F.gem && T.value === F.value) Engine.flipOwn(old); }
      else if (mv.move === 'third') { Engine.flipOwn(old); if (Engine.canFlipSecond(old)) Engine.flipSecond(old, mv.args.tid); }
      else if (mv.move === 'flipSecond') Engine.flipSecond(old, mv.args.tid);
      else if (mv.move === 'bank') Engine.bank(old, mv.args.set);
      else if (mv.move === 'endTurn') Engine.endTurn(old);
      const r = TL.apply(G, s, s.turn, mv); assert.ok(r.ok, r.error); s = r.state;
      same(old, s, 'seed ' + seed + ' tap ' + k);
    }
    assert.ok(old.over, 'seed ' + seed + ' finished');
  }
});

test('engine fuzz: random taps, undos and out-of-turn taps on every board; a peek is seen only by the player who made it', () => {
  for (let lv = 0; lv < LV.length; lv++) {
    const Gl = Object.assign({}, G, { setup: o => G.setup(Object.assign({}, o, { level: lv })) });
    assert.equal(TL.fuzz(Gl, { seeds: 6, seats: [2, 3, 4] }).games, 18);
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

test('a game kept by the earlier v2 page carries over (board, maps, opponent\'s memory) and plays on as it would have', () => {
  let n = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const lv = seed % LV.length, old = Engine.createGame({ players: 2, seed, data: Campaign.gameData(LV[lv]) });
    const bots = Bots.attach(old, [null, LV[lv].ai], seed);
    for (let k = 0; k < 6 + seed && !old.over; k++) {
      if (old.current === 1) Bots.step(old, bots[1]);
      else if (old.phase === 'action') Engine.peek(old, old.tokens.find(t => !t.matched).id);
      else if (old.phase === 'peeked') Engine.flipOther(old, old.tokens.filter(t => !t.matched && t.id !== old.turn.T).pop().id);
      else Engine.endTurn(old);
    }
    if (old.over) continue;
    const sv = { schema: 3, mode: 'campaign', levelIdx: lv, boardLevel: lv, names: ['You', LV[lv].name], game: Engine.serialize(old), bots: bots.map(b => (b ? b.save() : null)) };
    const { players, state } = G.importSave.convert(JSON.stringify(sv));
    assert.deepEqual(players.map(p => p.kind), ['human', 'bot']); assert.equal(players[1].level, levelLevel(lv));
    let s = state; same(old, s, 'carried over');
    for (let k = 0; k < 3000 && !old.over; k++) {
      if (old.current === 1) {
        const a = Bots.step(old, bots[1]), mv = G.bots[levelLevel(lv)](G.viewFor(s, 1), 1, []);
        assert.equal(mv.move, a.type);
        s = TL.apply(G, s, 1, mv).state;
      } else {
        const mv = TL.legalMoves(G, s, 0)[0];
        if (mv.move === 'peek') Engine.peek(old, mv.args.tid); else if (mv.move === 'flip') { Engine.flipOther(old, mv.args.tid); const T = old.tokens[old.turn.T], F = old.tokens[old.turn.F]; if (!T.gem && !F.gem && T.value === F.value) Engine.flipOwn(old); }
        else if (mv.move === 'third') { Engine.flipOwn(old); if (Engine.canFlipSecond(old)) Engine.flipSecond(old, mv.args.tid); } else if (mv.move === 'bank') Engine.bank(old, mv.args.set); else Engine.endTurn(old);
        s = TL.apply(G, s, 0, mv).state;
      }
      same(old, s, 'after carrying over, step ' + k);
    }
    n++;
  }
  assert.ok(n > 20);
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
  const s = TL.newGame(G, { seats: 2, seed: 8, level: 'novice', players: [{ kind: 'human' }, { kind: 'bot', level: 'easy' }] });
  assert.equal(s.campaign, 1); assert.equal(s.cells.length, LV[1].tokens.reduce((k, t) => k + t.count, 0));
  // the computer plays the level's own opponent, whatever its seat's level says
  const old = Engine.createGame({ players: 2, seed: 8, data: Campaign.gameData(LV[1]) }), bots = Bots.attach(old, [null, LV[1].ai], 8);
  let st = s;
  while (!old.over) {
    if (old.current === 1) { const a = Bots.step(old, bots[1]), mv = G.bots.easy(G.viewFor(st, 1), 1, []); assert.equal(mv.move, a.type); st = TL.apply(G, st, 1, mv).state; }
    else { const mv = TL.legalMoves(G, st, 0)[0]; if (mv.move === 'peek') Engine.peek(old, mv.args.tid); else if (mv.move === 'flip') { Engine.flipOther(old, mv.args.tid); const T = old.tokens[old.turn.T], F = old.tokens[old.turn.F]; if (!T.gem && !F.gem && T.value === F.value) Engine.flipOwn(old); } else if (mv.move === 'bank') Engine.bank(old, mv.args.set); else if (mv.move === 'third') { Engine.flipOwn(old); if (Engine.canFlipSecond(old)) Engine.flipSecond(old, mv.args.tid); } else Engine.endTurn(old); st = TL.apply(G, st, 0, mv).state; }
  }
  const r = G.campaignResult(st), won = st.result.winners.length === 1 && st.result.winners[0] === 0;
  assert.equal(r.beat, won ? 'novice' : undefined);
  const mem = { d: { campaign: JSON.stringify({ beaten: ['beginner'] }) }, get(k) { return this.d[k] || null; }, set(k, v) { this.d[k] = v; } };
  const C = TL.campaign.open(mem, { key: TL.campaign.key(null) });
  assert.deepEqual(C.status(G.campaign).map(l => l.state), ['beaten', 'open', 'locked', 'locked', 'locked'], 'the old campaign key and shape are the engine\'s');
});

test('its own screen is the v1 table: the v1 stylesheet byte for byte, the computer at the v1 pace, its finished turn held for a tap', () => {
  const html = read('games/fossil-frenzy/index.html'), css = (html.match(/<style[^>]*>([\s\S]*?)<\/style>/g) || []).map(x => x.replace(/^<style[^>]*>|<\/style>$/g, '')).join('\n');
  assert.equal(vm.runInThisContext('TornTreasureLookCSS'), css);
  const L = G.look;
  assert.ok(L && L.mount && L.render && L.start && L.end && L.cover && L.pauseBefore, 'a look with its front screen, turn card, end screen and held turns');
  assert.equal(L.tips, false); assert.equal(L.autoMoves, false); assert.equal(L.endSounds, false);
  // the v1 pace: a computer peeks at once, flips after D.pace.peek, its own tile after D.pace.flip, and its End turn comes at once (to be held)
  const players = [{ kind: 'bot', level: 'medium' }, { kind: 'bot', level: 'medium' }];
  let s = TL.newGame(G, { seed: 9, seats: 2, players }), seen = new Set();
  for (let n = 0; n < 400 && !G.isOver(s); n++) {
    const seat = s.turn, w = G.botWait(s, seat, 'medium'), mv = TL.bots.choose(G, s, seat, 'medium', TL.random({ rng: n + 1 }));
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
  for (const l of LVs) assert.ok(CH[l.id].mine && CH[l.id].yours, l.id + ' has its two reactions');
  assert.deepEqual(G.campaign.levels.map(l => l.name), LVs.map(l => CH[l.id].name), 'the campaign screens name the characters');
  const s = { campaign: 1, players: [{ points: 18 }, { points: 23 }], result: { winners: [1] } };
  assert.deepEqual(G.campaignResult(s).tops, { 'level:novice': { entry: { diff: -5, me: 18, them: 23 }, o: { keep: 3, by: ['diff', 'me'] } } }, 'a loss goes on the list too, with its score');
  assert.equal(G.campaignResult(Object.assign({}, s, { players: [{ points: 30 }, { points: 12 }], result: { winners: [0] } })).tops['level:novice'].entry.diff, 18);
});
