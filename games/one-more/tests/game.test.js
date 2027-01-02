// One More… rebuilt on the engine: whole recorded games, the engine's own checks, and its pieces.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'back', 'pieces', 'theme', 'people', 'table', 'bots', 'game']) vm.runInThisContext(read(`games/one-more/${f}.js`), { filename: `games/one-more/${f}.js` });
const { GAME_DATA, OneMoreGame: G, OneMorePieces: P, OneMoreRules: Rules, OneMoreBots: Bots } = vm.runInThisContext('({ GAME_DATA, OneMoreGame, OneMorePieces, OneMoreRules, OneMoreBots })');

const Rivals = Bots.Rivals, LEVELS = TL.rivals.LEVELS, styled = (L, style) => Object.assign({}, GAME_DATA.dials[L], GAME_DATA.styles.find(x => x.id === style));
// the computer players' choice is recorded; then a random move is made
function playOn(s, seed, note, max = 4000) {
  const pick = TL.random({ rng: TL.seedFrom('choices' + seed) });
  for (let i = 0; i < max && !s.over; i++) {
    let move = 'next';
    if (s.phase !== 'boomed') {
      const level = LEVELS[i % 5].id, want = Rules.decide(G.viewFor(s, s.turn), Rivals.dials(level, s));
      assert.equal(TL.bots.choose(G, s, s.turn, level, pick).move, want);
      note(s, want);
      move = G.viewFor(s, s.turn).reached || TL.zones.items(s, 'dug').length && pick.next() < 0.3 ? 'bank' : 'dig';
    }
    const r = TL.apply(G, s, s.turn, { move }); assert.ok(r.ok, r.error); s = r.state; note(s);
  }
  assert.ok(s.over, 'seed ' + seed + ' finished');
  return s;
}
golden('one-more', G, {
  '2 to 6 players': { seeds: 40, play(seed, note) { const s = TL.newGame(G, { seats: 2 + (seed % 5), seed }); note(s); playOn(s, seed, note); } },
  'games saved earlier in December 2026, carried over': { seeds: 4, play(seed, note) {
    const sv = JSON.parse(read('games/one-more/tests/earlier-saves.json'))[seed - 1], { players, state } = G.importSave.convert(JSON.stringify(sv));
    assert.deepEqual(players.map(p => p.kind), sv.seats.map(x => (x.kind === 'human' ? 'human' : 'bot')));
    assert.equal(players[1].level, 'hard');
    note(state); playOn(state, seed, note);
  } },
});

test('engine fuzz: random moves, undos and out-of-turn taps, every card always in exactly one place', () => {
  const r = TL.fuzz(G, { seeds: 5, seats: [2, 3, 4, 5, 6] });
  assert.equal(r.games, 25);
});

test('a rematch seats the loser first (after a tie, whoever went second); a finished game saves and loads', () => {
  assert.deepEqual(Rules.rematchOrder({ scores: [20, 12], order: [0, 1] }), [1, 0]);
  assert.deepEqual(Rules.rematchOrder({ scores: [19, 19], order: [1, 0] }), [0, 1]);
  assert.deepEqual(Rules.rematchOrder({ scores: [9, 4, 9, 7], order: [2, 0, 3, 1] }), [1, 3, 2, 0]);
  const r = TL.playRandom(G, { seed: 9, seats: 2 });
  const next = TL.newGame(G, { seats: 2, seed: 3, previous: r.state.result });
  assert.deepEqual(next.order, Rules.rematchOrder(r.state.result));
  const camp = TL.newGame(G, { seats: 2, seed: 3, level: G.campaign.levels[0].id }); assert.equal(camp.camp, 0);          // (the Campaign: random every time; Patrick, January 2, 2027)
  for (const o of [{ level: G.campaign.levels[0].id, previous: r.state.result }, { previous: Object.assign({ camp: 0 }, r.state.result) }]) { const n = [0, 0]; for (let seed = 1; seed <= 200; seed++) n[TL.newGame(G, Object.assign({ seats: 2, seed }, o)).order[0]]++; assert.ok(Math.min(...n) > 70, n.join()); }
  assert.equal(JSON.stringify(G.decode(JSON.parse(JSON.stringify(G.encode(r.state))))), JSON.stringify(r.state));
});

// a position for the computer players: a mine and b theirs saved, d at risk, T booms in the game, o of them drawn, G gems in the pile
const place = (a, b, d, T, o, G) => ({ me: 0, scores: [a, b], race: true, target: 20, counts: { atRisk: d, gemsInDraw: G, boomsInDraw: T - o, drawCount: G + T - o, boomsOut: o, boomTotal: T, saved: a + b } });
// how many gems a level banks at, from 0 saved against b, in the mood that luck gives it ([0 to 1: right if under its share, 0 to 1: bold if under its share])
const RIGHT = [0, 0], CAREFUL = [.999, .999], BOLD = [.999, 0], stop = (L, luck, b = 0, T = 6, o = 0, G = 39, nerve = .999) => { let d = 1; while (d < G && Bots.decide(Object.assign(place(0, b, d, T, o, G - d), { luck, nerve }), L) === 'dig') d++; return d; };
const BEST = styled('master', 'balanced');
test('computer players: The Dragon plays the best there is in the race for two', () => {
  // by hand: 19 each, and the last gem and one boom in the pile. Whoever is to dig finds the gem and wins, or the boom, and the other digs in the same place: x = 1/2 + 1/2 · (1 - x), so x = 2/3
  assert.ok(Math.abs(Bots.chances(place(19, 19, 0, 1, 0, 1)).dig - 2 / 3) < 1e-6); assert.ok(Math.abs(Bots.chances(place(18, 19, 1, 1, 0, 1)).bank - 1 / 3) < 1e-6, 'banking makes it 19 each, with the other one to dig');
  assert.equal(Bots.chances(place(19, 18, 1, 1, 0, 1)).bank, 1);
  for (const luck of [RIGHT, CAREFUL, BOLD]) { assert.equal(stop(BEST, luck), 6, 'always right'); assert.ok(stop(BEST, luck, 16, 3, 0, 22) > 10, 'far behind, it risks everything'); }
});

// Patrick, January 1, 2027: "If you have 20 gems, you instantly win the game. It should not give you the option to bank or keep going."
test('the race is won the moment saved gems and the gems dug this turn reach the target: nothing to choose, for a person or a computer, and every gem counts', () => {
  const W = GAME_DATA.rules.race.target, items = (s, z) => TL.zones.items(s, z); let ends = 0, big = 0;
  for (let seed = 1; seed <= 60; seed++) for (const options of [{ evenStart: true }, {}]) {          // (somebody who never banks until there is no other way)
    let s = TL.newGame(G, { seats: 2, seed, options });
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 5000); const v = G.viewFor(s, s.turn), sum = v.scores[s.turn] + v.counts.atRisk, mv = TL.legalMoves(G, s, s.turn);
      assert.equal(v.reached, s.phase === 'turn' && sum >= W); assert.ok(sum <= W, 'never past it');
      if (!v.reached) { s = TL.apply(G, s, s.turn, { move: s.phase === 'boomed' ? 'next' : v.counts.atRisk > (seed % 4 ? 3 : 40) || !v.counts.gemsInDraw ? 'bank' : 'dig' }).state; continue; }
      assert.deepEqual(mv.map(m => m.move), ['bank']); assert.equal(mv[0].ui.auto, GAME_DATA.pace.reachMs, 'it goes by itself'); assert.ok(!mv[0].ui.button); assert.ok(!TL.apply(G, s, s.turn, { move: 'dig' }).ok);
      for (const l of LEVELS) assert.equal(TL.bots.choose(G, s, s.turn, l.id).move, 'bank'); assert.equal(G.botWait(s, s.turn, 'master'), GAME_DATA.pace.reachMs);
      const who = s.turn, n = items(s, 'dug').length, kept = G.decode(JSON.parse(JSON.stringify(G.encode(s)))); assert.ok(G.viewFor(kept, who).reached, 'a game saved just then');
      s = TL.apply(G, s, who, mv[0]).state; ends++; if (n >= 10) big++;
      assert.ok(s.over); assert.equal(s.banked, n); assert.equal(s.result.winner, who); assert.equal(s.result.reason, 'target'); assert.equal(s.result.scores[who], W); assert.equal(G.viewFor(s, who).reached, false);
    }
  }
  assert.ok(ends > 100 && big > 0, ends + ' ' + big);
  // a game saved before this, with more than enough on the table, is won as soon as it is opened
  let s = TL.newGame(G, { seats: 2, seed: 3 }); for (const c of items(s, 'draw').filter(x => !/^boom/.test(x)).slice(0, W + 2)) TL.zones.move(s, c, 'dug');
  assert.deepEqual(TL.legalMoves(G, s, s.turn).map(m => m.move), ['bank']); s = TL.apply(G, s, s.turn, { move: 'bank' }).state; assert.equal(s.result.scores[s.result.winner], W + 2);
  // three or more: no race, so nothing ends before every gem is saved
  for (let seed = 1; seed <= 5; seed++) for (let s = TL.newGame(G, { seats: 3, seed }); !s.over;) { const v = G.viewFor(s, s.turn); assert.equal(v.reached, false); s = TL.apply(G, s, s.turn, { move: s.phase === 'boomed' ? 'next' : v.counts.atRisk > 5 || !v.counts.gemsInDraw ? 'bank' : 'dig' }).state; if (s.over) assert.equal(s.result.reason, 'all-saved'); }
});

// Patrick, January 2, 2027: "I tied, it called it a shared win, but counted it as a loss. … How about we add one more gem so there are no ties"
test('with 39 gems two players can never tie, with the 1-gem start or without; more players can, and that is a tie and not a win', () => {
  const D = GAME_DATA, W = D.rules.race.target, seen = { left: 0, last: 0, tie: 0 }; assert.equal(D.deck.gems, 39); assert.ok(2 * (W - 1) < D.deck.gems, 'when neither has made it, a gem is still out');
  // (people who bank so timidly that it always goes to the last gems)
  for (let seed = 1; seed <= 300; seed++) for (const options of [{}, { headStart: true }]) {
    let s = TL.newGame(G, { seats: 2, seed, options }); while (!s.over) { const v = G.viewFor(s, s.turn), far = v.scores[s.turn] > v.scores[1 - s.turn]; s = TL.apply(G, s, s.turn, { move: s.phase === 'boomed' ? 'next' : v.reached || !v.counts.gemsInDraw || v.counts.atRisk >= (far ? 1 : 3) ? 'bank' : 'dig' }).state; }
    const r = s.result; assert.equal(r.tie, false); assert.equal(r.reason, 'target'); assert.equal(r.scores[r.winner], W); assert.ok(r.scores[1 - r.winner] < W); seen[W + r.scores[1 - r.winner] === 39 ? 'last' : 'left']++;
  }
  for (let seed = 1; seed <= 60; seed++) { let s = TL.newGame(G, { seats: 3, seed }); while (!s.over) { const v = G.viewFor(s, s.turn); s = TL.apply(G, s, s.turn, { move: s.phase === 'boomed' ? 'next' : v.counts.atRisk > 1 || !v.counts.gemsInDraw ? 'bank' : 'dig' }).state; }
    const r = s.result, says = G.resultText(s, ['You', 'Ann', 'Bo']); assert.equal(r.reason, 'all-saved'); assert.equal(r.scores.reduce((a, b) => a + b), 39); if (!r.tie) continue;
    seen.tie++; assert.equal(says.title, 'A tie!'); assert.equal(r.winner, undefined); assert.match(says.lines[0], / and .* have \d+ gems each\.$/); assert.ok(!/win|👑/i.test(says.title + says.lines.join())); }
  assert.ok(seen.left > 50 && seen.last > 20 && seen.tie > 3, JSON.stringify(seen));
});
test('a game begun with 38 gems goes on with its own cards to its end', () => {
  for (let seed = 1; seed <= 20; seed++) {
    let s = TL.newGame(G, { seats: 2, seed }); delete s.gems; const extra = P.uidOf(38); for (const z of Object.values(s.zones)) z.items = z.items.filter(c => c !== extra);          // (as it was saved then)
    s = G.decode(JSON.parse(JSON.stringify(G.encode(s)))); assert.equal(G.check(s), null); assert.equal(G.viewFor(s, 0).gemTotal, 38);
    for (let i = 0; !s.over; i++) { assert.ok(i < 5000); const l = LEVELS[i % 5].id; s = TL.apply(G, s, s.turn, TL.bots.choose(G, s, s.turn, l)).state; assert.equal(G.check(s), null); }
  }
});

test('the five levels: one player in three moods, and none of them passes up a bank that wins', () => {
  const C = GAME_DATA.campaign; assert.deepEqual(C.map(c => c.level), LEVELS.map(l => l.id)); assert.deepEqual(G.levels, LEVELS);
  assert.deepEqual(C.map(c => GAME_DATA.dials[c.level].right), [.1, .5, .7, .85, 1], 'the middle three raised at his word, January 1, 2027'); assert.deepEqual(GAME_DATA.styles.map(x => x.bold), [.2, .5, .8]);
  assert.deepEqual(C.map(c => c.style), ['cautious', 'cautious', 'aggressive', 'balanced', undefined]);
  for (const c of C) for (const x of GAME_DATA.styles) {
    const L = styled(c.level, x.id), says = GAME_DATA.texts.judgments.join(' ');
    assert.ok(says.includes(`${c.name} (${TL.rivals.name(c.level)})`) && (L.right === 1 || says.includes(L.right * 100 + '%')), 'the fine print says what ' + c.name + ' is');
    for (const luck of [RIGHT, CAREFUL, BOLD]) {
      assert.equal(Bots.decide(Object.assign(place(17, 5, 3, 6, 0, 13), { luck }), L), 'bank', 'banking wins'); assert.equal(Bots.decide(Object.assign(place(3, 5, 0, 6, 0, 30), { luck }), L), 'dig', 'nothing to bank');
      assert.equal(Bots.decide(Object.assign(place(3, 5, 2, 1, 0, 0), { luck }), L), 'bank', 'only booms left');
    }
    if (L.right < 1) { assert.equal(stop(L, RIGHT), 6, 'right'); assert.ok(stop(L, CAREFUL) <= 2, 'careful'); assert.ok(stop(L, BOLD) > 9, 'bold, and steady all the way'); for (const [nerve, at] of [[.34, 7], [.44, 9], [.1, 6]]) assert.equal(stop(L, BOLD, 0, 6, 0, 39, nerve), at, 'a chance to bank after every gem past the best moment, more with more at risk'); }
  }
});

test('a mood is given once a turn, as often as its level and style say, and stays: through the turn, after Undo, in a save opened later. Nobody else sees it', () => {
  const kinds = { pebble: styled('casual', 'cautious'), ruby: styled('skilled', 'aggressive') }, seen = { pebble: [0, 0, 0], ruby: [0, 0, 0] }; let all = 0;
  for (let seed = 1; seed <= 80; seed++) { let was = null; for (let s = TL.newGame(G, { seats: 2 + seed % 2, seed }); !s.over;) {
    const v = G.viewFor(s, s.turn), l = LEVELS[seed % 5].id, mv = TL.bots.choose(G, s, s.turn, l).move;
    for (let k = 0; k < s.order.length; k++) if (k !== s.turn) assert.equal(G.viewFor(s, k).luck, undefined); assert.equal(G.viewFor(s, -1).luck, undefined); assert.equal(v.moods, undefined);
    if (was && was.turn === s.turnCount) assert.deepEqual(v.luck, was.luck); else { all++; for (const id in seen) seen[id][['right', 'careful', 'bold'].indexOf(Bots.moodOf(kinds[id], v.luck))]++; } was = { turn: s.turnCount, luck: v.luck };
    const kept = G.decode(JSON.parse(JSON.stringify(G.encode(s)))); assert.deepEqual(G.viewFor(kept, kept.turn).luck, v.luck); assert.equal(TL.bots.choose(G, kept, kept.turn, l).move, mv);
    if (s.phase !== 'boomed' && v.counts.atRisk) assert.equal(G.botWait(s, s.turn, l) === (v.reached ? GAME_DATA.pace.reachMs : GAME_DATA.pace.botSave), mv === 'bank', 'the pace knows the move');
    s = TL.apply(G, s, s.turn, { move: mv }).state;
  } }
  const near = (got, want) => got.forEach((n, i) => assert.ok(Math.abs(n / all - want[i]) < .05, got + ' of ' + all));
  near(seen.pebble, [.1, .72, .18]); near(seen.ruby, [.7, .06, .24]);
});

test('the levels really differ: each loses to The Dragon more than the one above it', () => {
  const wins = lo => { let w = 0, l = 0; for (let seed = 1; seed <= 400; seed++) { let s = TL.newGame(G, { seats: 2, seed }); const L = seed % 2 ? ['master', lo] : [lo, 'master']; while (!s.over) s = TL.apply(G, s, s.turn, TL.bots.choose(G, s, s.turn, L[s.turn])).state; const x = s.result.winner; if (x !== undefined) L[x] === 'master' ? w++ : l++; } return w / (w + l); };
  const [pebble, ruby] = ['casual', 'skilled'].map(wins); assert.ok(pebble > .6, 'Pebble ' + pebble); assert.ok(ruby > .5 && ruby < pebble, 'Ruby ' + ruby);
});

test('games saved before the five levels had their names: each old one plays on as the one about as strong, a rival as itself', () => {
  const lv = (id, camp) => Rivals.level(id, camp === undefined ? {} : { camp });
  assert.deepEqual(['easy', 'medium', 'hard', 'pebble', 'flint', 'ruby', 'sapphire', undefined].map(l => lv(l)), ['skilled', 'expert', 'master', 'casual', 'capable', 'skilled', 'expert', 'skilled']);
  assert.deepEqual([['easy', 0], ['easy', 1], ['medium', 2], ['medium', 3], ['hard', 4]].map(x => lv(...x)), GAME_DATA.campaign.map(c => c.level));
  assert.equal(Rivals.label('easy', {}), TL.rivals.name('skilled') + ' · Aggressive', 'no style in the save: that of the rival at its level');
  const s = TL.newGame(G, { seats: 2, seed: 4 }); delete s.moods; delete s.style; assert.equal(G.viewFor(s, s.turn).luck.length, 2, 'a save from before there were moods'); for (const l of ['easy', 'medium', 'hard', 'flint']) assert.equal(TL.bots.choose(G, s, s.turn, l).move, 'dig');
});

test('a boom passes by itself after a moment, and a tap in the first moments after it is ignored', () => {
  let s = TL.newGame(G, { seats: 2, seed: 2 });
  while (s.phase !== 'boomed') s = TL.apply(G, s, s.turn, { move: 'dig' }).state;
  const mv = TL.legalMoves(G, s, s.turn);
  assert.equal(mv.length, 1); assert.equal(mv[0].ui.auto, GAME_DATA.pace.boomAutoMs); assert.equal(mv[0].ui.guard, GAME_DATA.pace.boomGuardMs);
});

test('pieces (SPEC 3.8): a 45-card deck in four gem colours and booms, drawn at 63 x 88 mm', () => {
  assert.deepEqual(piecesProblems('one-more', G, P), []);
  assert.equal(TL.components.copies(G.components).length, GAME_DATA.deck.gems + GAME_DATA.deck.booms);
});

test('a main menu of its own, and the computer at its own pace', () => {
  assert.ok(G.table && G.table.front && G.table.screen && !G.look, 'laid out on the engine\'s table');
  let s = TL.newGame(G, { seed: 5, seats: 2 });
  assert.equal(G.botWait(s, s.turn, 'skilled'), GAME_DATA.pace.botStart, 'a beat before its first card');
  s = TL.apply(G, s, s.turn, { move: 'dig' }).state;
  const w = G.botWait(s, s.turn, 'skilled');
  assert.ok(s.phase === 'boomed' ? w === GAME_DATA.pace.boomAutoMs : w >= GAME_DATA.pace.botDraw, 'then its draws and its bank, at its own pace');
});

test('the 1-gem start: only the second of two; it makes the race nearly even', () => {
  for (let seed = 1; seed <= 20; seed++) for (const seats of [2, 3]) {
    const off = TL.newGame(G, { seats, seed, options: { evenStart: true } }), on = TL.newGame(G, { seats, seed }), n = s => s.order.map(x => TL.zones.items(s, 'saved@' + x).length);
    assert.deepEqual(n(off), Array(seats).fill(0)); assert.deepEqual(n(on), seats === 2 ? [0, 1] : [0, 0, 0]); assert.deepEqual(on.order, off.order); assert.equal(G.check(on), null);
  }
  const first = options => { const s = TL.newGame(G, { seats: 2, seed: 1, options }); return Math.round(100 * Bots.chances(G.viewFor(s, s.turn)).dig); };
  assert.equal(first({ evenStart: true }), 54, 'with the best play on both sides'); assert.equal(first({}), 51);
});

// Patrick, January 2, 2027: "if it's like a no-brainer for them to flip it, it should go pretty quickly. If the chances of them banking are starting to go up, then they can slow down"
test('a computer digs like a person: quick at first, slower near the moment it stops, a pause and a word before its last card, and never on and on', () => {
  const P = GAME_DATA.pace; let longest = 0, words = 0, quick = 0;
  for (let seed = 1; seed <= 60; seed++) for (const l of ['casual', 'skilled', 'master']) for (let s = TL.newGame(G, { seats: 2, seed }); !s.over;) {
    const mv = TL.bots.choose(G, s, s.turn, l), w = G.botWait(s, s.turn, l), says = G.botSays(s, s.turn, l), g = s.zones.dug.items.length, next = TL.apply(G, s, s.turn, mv).state;
    if (mv.move === 'dig' && g) {
      assert.ok(w >= P.botDraw && w <= P.botNear[0]); if (w === P.botDraw) quick++; longest = Math.max(longest, g);
      if (says) { words++; assert.equal(w, P.botNear[0]); if (!next.over && next.phase === 'turn' && next.turn === s.turn && next.news !== 'refresh') assert.equal(TL.bots.choose(G, next, next.turn, l).move, 'bank', 'one more, and it is a gem: it banks'); }
    } else assert.equal(says, '');
    s = next;
  }
  assert.ok(words > 50 && quick > 200, words + ' ' + quick); for (const c of GAME_DATA.campaign) assert.ok(c.says.think.every(x => /one more/i.test(x)));
});
test('five gem people, each with a face for every mood, and nothing that leans on the page', () => {
  const all = new Set(); for (const c of GAME_DATA.campaign) for (const m of ['', 'happy', 'smug', 'worried']) { const x = OneMorePeople.draw(c.id, m); assert.ok(x.length > 1000 && !/NaN|undefined|url\(|href/.test(x), c.id + ' ' + m); all.add(x); } assert.equal(all.size, 20);
});
