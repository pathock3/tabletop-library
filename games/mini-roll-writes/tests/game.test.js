// Mini Roll & Writes on the engine: whole recorded games of all five, their pieces, and Pass & Play as two seats.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');
const { page, skip, later, tap, button } = require('../../../tests/pages');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'bots', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`games/mini-roll-writes/${f}.js`), { filename: `games/mini-roll-writes/${f}.js` });
const { MiniRollWritesGame: G, MiniRollWritesPieces: P } = vm.runInThisContext('({ MiniRollWritesGame, MiniRollWritesPieces })');

const plain = x => JSON.parse(JSON.stringify(x));

test('the pieces: every sheet and die, and pieces.csv matches', () => {
  assert.deepEqual(piecesProblems('mini-roll-writes', G, P), []);
});

const KINDS = ['darts', 'ship', 'lie', 'tp'];
test('the campaign: a wizard for each game; a win in a game of your own counts at their level or a harder one, a win against a person does not, and a first win in a match does', () => {
  const E = vm.runInThisContext('Engine'), g = (kind, x) => Object.assign({ kind, vs: 'cpu', level: 'master', phase: 'gameover', winner: 0 }, x), D = G.campaign.during;
  assert.deepEqual(G.campaign.levels.map(l => l.id).sort(), ['darts', 'lie', 'ship', 'survivor', 'tp']); assert.equal(G.campaign.linear, true); assert.equal(D({ g: g('ship', { level: 'expert' }) }), null); assert.deepEqual(D({ g: g('darts', { level: 'skilled' }) }), { beat: 'darts' }); assert.deepEqual(D({ g: g('tp', { level: 'easy' }) }), { beat: 'tp' });
  for (const kind of ['darts', 'ship', 'lie', 'tp']) { assert.deepEqual(D({ g: g(kind) }), { beat: kind }); for (const x of [{ vs: 'human' }, { winner: 1 }, { phase: 'play' }]) assert.equal(D({ g: g(kind, x) }), null); }
  const p = flames => ({ flames, out: false }), sv = (...f) => D({ g: g('survivor', { winner: undefined, players: f.map(p) }) }); assert.deepEqual(sv(12, 0, 0), { beat: 'survivor' }); assert.equal(sv(12, 12, 0), null); assert.equal(sv(0, 0, 0), null);
});
test('a campaign game: the wizard has a seat, a name and a level; the table makes their moves; the end is the engine’s too, with who won', () => {
  const E = vm.runInThisContext('Engine'), B = vm.runInThisContext('Bots'), D = vm.runInThisContext('GAME_DATA');
  D.campaign.forEach((L, camp) => {
    const x = TL.campaign.start(L); assert.equal(x.players.length, E.seats(L.id)); for (const n of L.who) assert.ok(D.people[n].hat, n);
    let s = TL.newGame(G, Object.assign({ seed: 7 + camp }, x)); assert.equal(s.g.kind, L.id); assert.equal(s.camp, camp); assert.equal(E.Rivals.level(s.g.level), L.level); assert.equal(G.viewFor(s, 0).camp, camp);
    for (let k = 0; k < 3000 && !G.isOver(s); k++) { const was = s, r = TL.apply(G, s, 0, { move: 'act', args: { a: s.g.phase === 'result' ? { t: 'continue' } : B.step(plain(s.g), null, true) } }); assert.ok(r.ok, r.error); s = r.state; for (const seat of [1]) { E.Rivals.react(G.viewFor(was, 0), G.viewFor(s, 0), x.players.length, { 1: L.level }, ['You'].concat(L.who), k); E.Rivals.mood(G.viewFor(s, 0), seat, x.players.length); } }
    assert.ok(G.isOver(s)); assert.deepEqual(G.result(s).winners, E.winners(s.g)); assert.equal(!!G.campaign.during(s), G.result(s).winners.join() === '0');
  });
  // a game from before they had seats, and a match that is not decided yet, go on
  const old = TL.newGame(G, { seed: 1, options: { kind: 'tp', o: { vs: 'cpu', level: 'hard' } } }); old.g.phase = 'gameover'; old.g.winner = 0; assert.equal(G.isOver(old), false);
  const m = TL.newGame(G, { seed: 1, players: TL.campaign.start(D.campaign[1]).players, options: { kind: 'darts', o: { vs: 'cpu', level: 'skilled', match: 3 } } }); m.g.phase = 'gameover'; m.g.winner = 0; assert.equal(G.isOver(m), false); m.g.phase = 'matchover'; assert.equal(G.isOver(m), true);
});
test('a friend online may take the wizard’s seat and give it back, not in the Survivor Dice Game', () => {
  const D = vm.runInThisContext('GAME_DATA'), sit = (s, person) => TL.apply(G, s, 1, { move: '_seat', args: { seat: 1, person } }); let s = TL.newGame(G, Object.assign({ seed: 3 }, TL.campaign.start(D.campaign[4])));
  s = sit(s, true).state; assert.equal(s.g.vs, 'pass'); assert.equal(G.viewFor(s, 1).g.targets[0], null); assert.ok(G.viewFor(s, 1)); s = sit(s, false).state; assert.equal(s.g.vs, 'cpu'); assert.equal(s.two, undefined);
  assert.equal(sit(TL.newGame(G, Object.assign({ seed: 3 }, TL.campaign.start(D.campaign[3]))), true).ok, false);
});
golden('mini-roll-writes', G, {
  'the Survivor Dice Game, against the computer and pass and play': { seeds: 12, play(seed, note) {
    const B = vm.runInThisContext('Bots'); let s = TL.newGame(G, { seed, options: { kind: 'survivor', o: { vs: seed % 2 ? 'cpu' : 'pass', level: ['casual', 'skilled', 'master'][seed % 3] } } }), k = 0; note(s);
    for (; k < 500 && s.g.phase !== 'gameover'; k++) { const r = TL.apply(G, s, 0, { move: 'act', args: { a: B.step(plain(s.g), 'master', true) } }); assert.ok(r.ok, r.error); s = r.state; note(s, s.g); }
    assert.equal(s.g.phase, 'gameover');
  } },
  'all four, against the computer and pass and play': { seeds: 12, play(seed, note) {
    const B = vm.runInThisContext('Bots'), kind = KINDS[seed % 4], o = { vs: seed % 3 ? 'cpu' : 'pass', level: ['casual', 'skilled', 'master'][seed % 3], rounds: 3, goal: kind === 'lie' ? 30 : 0, match: seed % 2 ? 3 : 1 };
    let s = TL.newGame(G, { seed, options: { kind, o } }), k = 0;
    note(s);
    for (; k < 3000 && s.g.phase !== 'matchover'; k++) {
      // the computer plays both sides; after a game, Next game, or the end
      if (s.g.phase === 'gameover' && (!s.g.opts.match || s.g.opts.match === 1 || kind === 'lie' || kind === 'tp')) break;
      const a = s.g.phase === 'gameover' ? { t: 'nextgame' } : s.g.phase === 'result' ? { t: 'continue' } : B.step(plain(s.g), null, true);
      assert.ok(a, 'seed ' + seed + ' step ' + k + ': the computer has a move (' + s.g.phase + ')');
      const r = TL.apply(G, s, 0, { move: 'act', args: { a } }); assert.ok(r.ok, r.error); s = r.state;
      note(s, s.g);
    }
    assert.ok(['gameover', 'matchover'].includes(s.g.phase), 'seed ' + seed + ' ' + kind + ' finished (' + s.g.phase + ' after ' + k + ')');
  } },
  'random taps on every button': { seeds: 8, play(seed, note) {
    const pick = TL.random({ rng: TL.seedFrom('mr' + seed) });
    let s = TL.newGame(G, { seed, options: { kind: KINDS[seed % 4], o: { vs: 'pass', level: 'skilled', rounds: 3, goal: 30, match: 3 } } });
    for (let k = 0; k < 400 && s.g.phase !== 'matchover'; k++) {
      const ms = G.candidates(s); if (!ms.length) break;
      const r = TL.apply(G, s, 0, ms[pick.int(0, ms.length - 1)]); if (r.ok) s = r.state;
      note(s, [r.ok, s.g]);
    }
  } },
});

test('Pass & Play is two seats: online, each wizard acts only on their own turn and sees only what is theirs', () => {
  const players = [{ kind: 'human', name: 'Player 1' }, { kind: 'human', name: 'Player 2' }];
  let s = TL.newGame(G, { seed: 9, players, options: { kind: 'lie', o: { vs: 'pass', rounds: 3 } } });
  assert.ok(s.two);
  const E = vm.runInThisContext('Engine'), p0 = E.pending(s.g).seat;
  assert.deepEqual(TL.active(G, s), [p0]);
  assert.equal(TL.apply(G, s, 1 - p0, { move: 'act', args: { a: { t: 'roll' } } }).ok, false, 'not your turn');
  let r = TL.apply(G, s, p0, { move: 'act', args: { a: { t: 'roll' } } }); assert.ok(r.ok, r.error); s = r.state;
  assert.notEqual(G.viewFor(s, p0).g.secret, null, 'the roller sees their die');
  assert.equal(G.viewFor(s, 1 - p0).g.secret, null, 'the other wizard does not');
  let b = TL.newGame(G, { seed: 9, players, options: { kind: 'ship', o: { vs: 'pass' } } });
  const q = E.pending(b.g).seat; r = TL.apply(G, b, q, { move: 'act', args: { a: { t: 'setup', seat: q, nums: [1, 2] } } }); assert.ok(r.ok, r.error); b = r.state;
  assert.deepEqual(G.viewFor(b, q).g.targets[q], [1, 2]); assert.equal(G.viewFor(b, 1 - q).g.targets[q], null, 'hidden numbers stay hidden');
  // while one hides, the other's own device says so, and has nothing to tap
  const part = (...x) => JSON.stringify(x), sees = own => { const t = new Proxy({ view: G.viewFor(b, own), v: G.table.vars(), own, before: null, rolling: false }, { get: (o, k) => (k in o ? o[k] : part) }); return part(G.table.screen(t)); };
  assert.match(sees(q), /Player 2 is hiding their numbers/); assert.doesNotMatch(sees(q), /Hide them/); assert.match(sees(1 - q), /Player 2: tap two different numbers/);
});

test('Survivor Dice Game: flames add up, skulls stay, stop any time for the reward, all skulls loses it', () => {
  const E = vm.runInThisContext('Engine'), D = vm.runInThisContext('GAME_DATA').games.survivor, count = (d, f) => d.filter(v => E.face(v) === f).length;
  for (const f of ['flame', 'skull', 'blank']) assert.equal(D.faces.filter(x => x === f).length, 2, 'as many of each side');
  let busts = 0, stops = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const g = E.newGame('survivor', { vs: 'pass', seed }); assert.equal(g.players.length, 3); let flames = 0, was = null;
    while (g.turn === 0) {
      assert.ok(E.apply(g, { t: 'roll' }).ok); const d = g.dice || g.last.dice; assert.equal(d.length, 5);
      d.forEach((v, i) => { if (was && E.face(was[i]) === 'skull') assert.equal(v, was[i], 'a skull is not rolled again'); else if (E.face(v) === 'flame') flames++; });
      assert.equal(g.players[0].flames, flames); was = d;
      if (count(d, 'skull') === 5) { busts++; assert.ok(g.players[0].out); assert.equal(E.svReward(g.players[0]), -1); assert.equal(g.turn, 1); }
      else if (flames >= 6) { stops++; assert.ok(E.apply(g, { t: 'stop' }).ok); assert.equal(D.rewards[g.last.reward][0], Math.min(flames, 11)); assert.equal(g.turn, 1); }
    }
  }
  assert.ok(busts > 20 && stops > 20, busts + ' ' + stops);
  assert.deepEqual([0, 3, 4, 5, 6, 7, 8, 9, 10, 11, 14].map(f => E.svReward({ flames: f })), [-1, -1, 0, 0, 1, 2, 3, 4, 5, 6, 6]);
  const g = E.newGame('survivor', { vs: 'pass', seed: 3 }); for (let i = 0; i < 3; i++) assert.ok(E.apply(g, { t: 'stop' }).ok, 'playing is optional'); assert.equal(g.phase, 'gameover'); assert.ok(!g.last.played && !g.last.out); assert.equal(E.apply(g, { t: 'roll' }).ok, false);
  assert.ok(E.apply(g, { t: 'nextgame' }).ok); assert.equal(g.turn, 0);
});

test('Survivor Dice Game: three seats, each acts only on their own turn; the computer earns more the harder it is', () => {
  const E = vm.runInThisContext('Engine'), B = vm.runInThisContext('Bots'), players = [1, 2, 3].map(n => ({ kind: 'human', name: 'Player ' + n })), roll = { move: 'act', args: { a: { t: 'roll' } } };
  const s = TL.newGame(G, { seed: 5, players, options: { kind: 'survivor', o: { vs: 'pass' } } }); assert.ok(s.two); assert.deepEqual(TL.active(G, s), [0]);
  assert.equal(TL.apply(G, s, 2, roll).ok, false); assert.ok(TL.apply(G, s, 0, roll).ok);
  const mean = level => { let sum = 0; for (let seed = 1; seed <= 3000; seed++) { const g = E.newGame('survivor', { vs: 'pass', seed }); while (g.phase !== 'gameover') E.apply(g, B.step(g, level, true)); g.players.forEach(p => { sum += p.out ? -1 : E.svReward(p) + 1; }); } return sum / 9000; };
  const [easy, normal, hard] = ['casual', 'skilled', 'master'].map(mean); assert.ok(hard > normal && normal > easy, [easy, normal, hard].join(' '));
});

test('Survivor Dice Game against the computer: roll, stop, both computers play, and everyone sees what they earned', { skip }, async () => {
  const p = await page('mini-roll-writes', {}), g = () => JSON.parse(p.w.localStorage.getItem('tl2-mini-roll-writes-game')).state.g;
  try {
    tap(p, button(p, /Survivor Dice Game/)); tap(p, button(p, /^Play!/)); await later(60); tap(p, button(p, /^OK$/)); assert.equal(p.d.querySelectorAll('.svdice .t-die').length, 5); assert.equal(p.d.querySelectorAll('.rung').length, 7);
    tap(p, button(p, /Don.t play/)); assert.match(p.d.querySelector('.result').textContent, /You don.t play/); assert.equal(g().turn, 1);
    for (let i = 0; i < 400 && !p.d.querySelector('.torch'); i++) { const r = p.d.querySelector('.result'); if (r) tap(p, r); await later(100); }
    assert.equal(g().phase, 'gameover'); assert.equal(p.d.querySelectorAll('.side2').length, 3); assert.ok(button(p, /^Play again/)); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('Target Practice: a turn cannot be given up while there is a re-roll', () => {
  const E = vm.runInThisContext('Engine'), g = E.newGame('tp', { vs: 'pass', seed: 4 }); assert.ok(E.apply(g, { t: 'roll' }).ok); assert.equal(E.apply(g, { t: 'end' }).ok, false); assert.equal(g.phase, 'decide');
});

test('Wizard Battleship, Pass & Play at one screen: both hide their numbers, one after the other; a cover between turns; and somebody wins', { skip }, async () => {
  const p = await page('mini-roll-writes', {}), g = () => JSON.parse(p.w.localStorage.getItem('tl2-mini-roll-writes-game')).state.g, cell = n => p.d.querySelector(`[data-key=cell-${n}]`) || [...p.d.querySelectorAll('.cell')][n - 1];
  try {
    tap(p, button(p, /Wizard Battleship/)); tap(p, button(p, /^(People|A person)$/)); tap(p, button(p, /Pass and Play/)); tap(p, button(p, /^More options/)); tap(p, button(p, /^One game/)); tap(p, button(p, /^Play!/)); await later(60); tap(p, button(p, /^OK$/));
    for (const who of [1, 2]) { assert.match(p.d.querySelector('.handoff').textContent, new RegExp('Pass to Player ' + who)); tap(p, button(p, /I'm ready/)); tap(p, cell(4)); tap(p, cell(9)); tap(p, button(p, /^Hide them/)); }
    assert.equal(g().phase, 'choose'); const first = g().turn;
    // Patrick, December 27, 2026: the next wizard's numbers wait behind "Pass to …" until they are ready
    let holds = 1; const cover = () => p.d.querySelector('.handoff'), numbers = () => p.d.querySelector('.mymini');
    for (const n of [4, 1, 9]) {
      const turn = g().turn; if (turn !== holds) { assert.match(cover().textContent, new RegExp('Pass to Player ' + (turn + 1))); assert.equal(numbers(), null, 'no numbers on the cover'); tap(p, button(p, /I'm ready/)); holds = turn; }
      assert.equal(cover(), null, 'no cover for the wizard who has the device'); assert.ok(numbers());
      tap(p, button(p, /Attack$/)); tap(p, cell(n)); assert.equal(cover(), null, 'the result is read first'); tap(p, p.d.querySelector('.result'));
    }
    assert.equal(g().winner, first); assert.match(p.d.querySelector('.party .champion').textContent, new RegExp('Player' + (first + 1) + 'wins')); assert.ok(p.d.querySelector('.t-bits.fire') && button(p, /^Play again/)); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('what the screen says is good English for You and for the wizards; while the computer hides its numbers nobody is asked to', () => {
  const E = vm.runInThisContext('Engine'), B = vm.runInThisContext('Bots'), part = (...x) => JSON.stringify(x), said = new Set();
  for (const kind of [...KINDS, 'survivor']) for (let seed = 1; seed <= 2; seed++) {
    let s = TL.newGame(G, { seed, options: { kind, o: { vs: 'cpu', level: 'skilled', match: 3 } } });
    for (let k = 0; k < 120; k++) {
      const v = Object.assign(G.table.vars(), { viewer: 0 }), t = new Proxy({ view: G.viewFor(s, 0), v, own: -1, before: null, rolling: false, mine: [0], drives: true }, { get: (o, x) => (x in o ? o[x] : x === 'levels' ? () => [] : part) }), see = () => { const text = part(G.table.screen(t)); said.add(text); return text; };
      const text = see(); if (kind === 'ship' && s.g.phase === 'setup' && s.g.targets[0]) { assert.match(text, /Professor Ping is hiding/); assert.doesNotMatch(text, /Hide them/); }
      const was = s, a = s.g.phase === 'gameover' ? { t: 'nextgame' } : B.step(s.g, null, true); if (!a) break;
      s = TL.apply(G, s, 0, { move: 'act', args: { a } }).state; t.view = G.viewFor(s, 0); G.table.landed(t, { args: { a } }, was); see();
    }
  }
  const all = [...said].join('\n').replace(/\\"/g, ''); assert.match(all, /You aim for/); assert.match(all, /Zing aims for/); assert.match(all, /You have the advantage|Zing has the advantage/);
  assert.doesNotMatch(all, /\bYou (aims|scores|says|has|is|does|wins|stops|loses)\b|\b(Zing|Ping|Maybe|Tumble|Cinder|Soot) (aim|score|say|have|are|win|stop|lose)\b/);
});

test('Wizard Battleship: numbers your own radar found nothing at get a stroke, and what it found stays in the list', () => {
  const E = vm.runInThisContext('Engine'), g = E.newGame('ship', { vs: 'cpu', seed: 1, match: 1 }), part = Object.assign((...x) => JSON.stringify(x), {}); Object.assign(g, { targets: [[1, 2], [3, 18]], phase: 'choose', turn: 0 });
  const radar = (seat, c, w, yes) => ({ k: 'radar', seat, dice: [c, c], pick: 0, c, w, yes }); g.log = [radar(0, 4, 1, true), radar(1, 10, 3, false), radar(0, 12, 3, false)].concat(Array.from({ length: 9 }, () => radar(1, 14, 1, false)));
  const cells = [], t = new Proxy({ view: { g }, v: G.table.vars(), own: -1, before: null, rolling: false }, { get: (o, k) => (k in o ? o[k] : k === 'button' ? (text, x) => { cells.push([text, x.look]); return text; } : part) }), text = part(G.table.screen(t));
  assert.deepEqual(cells.filter(c => /\bclear\b/.test(c[1])).map(c => +c[0]), [9, 10, 11, 12, 13, 14, 15]); assert.match(text, /You 📡 around \*\*4\*\*/); assert.equal(text.match(/📡 around/g).length, 8);
});

// (Math.random is seeded, so that these come out the same every time)
const duel = (kind, a, b, games) => { const E = vm.runInThisContext('Engine'), B = vm.runInThisContext('Bots'), chance = Math.random, dice = TL.random({ rng: TL.seedFrom(kind + a + b) }); let wins = 0; Math.random = () => dice.next(); try { for (let i = 0; i < games; i++) { const s = E.newGame(kind, { vs: 'pass', seed: i * 7919 + 13, match: 1 }); while (s.winner === null) { const p = E.pending(s).seat, r = E.apply(s, B.step(s, p === i % 2 ? a : b, true)); assert.ok(r.ok, r.error); } if (s.winner === i % 2) wins++; } } finally { Math.random = chance; } return 100 * wins / games; };
test('Wizard Battleship: Hard beats Normal, and Normal beats Easy', () => { const a = duel('ship', 'master', 'skilled', 200), b = duel('ship', 'skilled', 'casual', 200); assert.ok(a > 58 && b > 58, a + ' ' + b); });
test('Target Practice: Hard and Normal beat Easy', () => { const a = duel('tp', 'master', 'casual', 600), b = duel('tp', 'skilled', 'casual', 600); assert.ok(a > 55 && b > 52, a + ' ' + b); });
test('Where’s the Lie?: Hard beats Normal, and Normal beats Easy', () => { const a = duel('lie', 'master', 'skilled', 200), b = duel('lie', 'skilled', 'casual', 200); assert.ok(a > 55 && b > 60, a + ' ' + b); });

// Patrick, December 31, 2026: "giving the second player 4 points sounds good."
test('Where’s the Lie?: whoever goes second starts on 4 points, in the next game of the same match too', () => {
  const E = vm.runInThisContext('Engine'), firsts = new Set();
  for (let seed = 1; seed <= 20; seed++) {
    const g = E.newGame('lie', { vs: 'pass', seed }); firsts.add(g.turn); assert.equal(g.score[g.turn], 0); assert.equal(g.score[1 - g.turn], 4);
    g.phase = 'gameover'; g.winner = seed % 2; E.apply(g, { t: 'nextgame' }); assert.equal(g.turn, 1 - seed % 2, 'the loser goes first'); assert.equal(g.score[g.turn], 0); assert.equal(g.score[1 - g.turn], 4);
  }
  assert.equal(firsts.size, 2);
});
