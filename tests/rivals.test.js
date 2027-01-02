// The five levels and the rivals (engine/modules/rivals.js, engine/scene-rivals.js; spec/rivals.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), vm = require('vm');
const { ROOT, read, loadToolkit } = require('./helpers');
const { GAMES, world, skip, later, page, tap, button } = require('./pages');
const TL = loadToolkit(), R = TL.rivals, plain = x => JSON.parse(JSON.stringify(x));
const ON = GAMES.filter(id => /TL\.rivals\.make\(/.test(fs.readdirSync(path.join(ROOT, 'games', id)).filter(f => /\.js$/.test(f)).map(f => read(`games/${id}/${f}`)).join('\n')));          // (the games on the five levels; the others join as they move)

const LIST = [{ id: 'a', name: 'Ann', what: 'New here', level: 'casual', style: 'shy', ai: { far: 1 } }, { id: 'b', name: 'The Bear', level: 'skilled', board: 'big', ai: { far: 4 } }, { id: 'c', name: 'Cat and Dog', who: ['Cat', 'Dog'], level: 'master', style: 'wild' }];
const made = o => R.make(Object.assign({ levels: 3, campaign: LIST, styles: [{ id: 'shy', name: 'Shy', lean: 0 }, { id: 'wild', name: 'Wild', lean: 1 }], dials: { master: { far: 9 } } }, o));

test('rivals: five levels or three, with one list of names', () => {
  assert.deepEqual(R.LEVELS.map(l => l.id), ['casual', 'capable', 'skilled', 'expert', 'master']); assert.deepEqual(R.LEVELS.map(l => l.name), ['Casual', 'Capable', 'Skilled', 'Expert', 'Master'], 'Patrick, January 1, 2027');
  assert.deepEqual(made().levels.map(l => l.id), ['casual', 'skilled', 'master']); assert.equal(made().game.defaultLevel, 'skilled'); assert.equal(R.name('expert'), R.LEVELS[3].name); assert.throws(() => R.name('hard'), /no level/);
  assert.equal(R.and(['a', 'b', 'c']), 'a, b and c');
  assert.throws(() => made({ levels: 4 }), /five levels, or three/); assert.throws(() => made({ levels: 5 }), /nothing says how capable plays/); assert.throws(() => made({ campaign: [{ name: 'X', level: 'easy' }] }), /no level "easy"/); assert.throws(() => made({ campaign: [{ name: 'X', level: 'casual', style: 'odd' }] }), /style nobody knows/);
});

test('rivals: what a level plays by: its own dials or its rival\u2019s, then the style\u2019s, then the rival\u2019s own; old levels go on', () => {
  const Q = made(); assert.deepEqual(Q.dials('master', {}), { far: 9, level: 'master' }, 'the top level makes no mistakes, so it has no style'); assert.equal(Q.dials('casual', { style: 'wild' }).lean, 1); assert.equal(Q.dials('casual', { style: 'wild' }).far, 1, 'from the rival at that level');
  assert.equal(Q.dials('whatever', { camp: 1 }).far, 4, 'a campaign game plays as its rival, whatever the save called it'); assert.equal(Q.rival({ camp: 1 }).board, 'big'); assert.equal(Q.rival({}), undefined);
  assert.deepEqual(['easy', 'medium', 'hard', 'expert', 'odd', undefined].map(l => Q.level(l, {})), ['casual', 'skilled', 'master', 'expert', 'skilled', 'skilled']); assert.equal(made({ old: { easy: 'skilled' } }).level('easy', {}), 'skilled');
  const B = Q.bots((v, d) => d.far), said = (l, v) => B[l](v || {}); assert.deepEqual(['casual', 'easy', 'master', 'hard'].map(l => said(l)), [1, 1, 9, 9]); assert.equal(said('easy', { camp: 1 }), 4);
  assert.equal(made({ beginner: { far: 0 } }).bots((v, d) => d.far).beginner({}), 0);
  const none = made({ styles: [], campaign: LIST.map(l => Object.assign({}, l, { style: undefined })) }); assert.equal(none.label('casual', {}), R.name('casual')); assert.deepEqual(none.start('skilled').options, {});
});

test('rivals: the style of a custom game is the one chosen, or drawn once from the seed; a campaign game has its rival\u2019s', () => {
  const Q = made(), at = o => Q.setup({}, Object.assign({ seed: 5 }, o));
  assert.deepEqual(at({ options: { style: 'wild' } }), { style: 'wild' }); assert.deepEqual(at({ level: 'b', options: { style: 'wild' } }), { camp: 1 }); const drawn = {}; for (let seed = 0; seed < 400; seed++) { const s = Q.setup({}, { seed, options: { style: 'random' } }).style; drawn[s] = (drawn[s] || 0) + 1; assert.equal(Q.setup({}, { seed }).style, s); }
  assert.ok(drawn.shy > 150 && drawn.wild > 150, JSON.stringify(drawn));
  assert.deepEqual(Q.who('casual', { style: 'wild' }), { id: 'a', face: undefined, colour: undefined, name: 'Ann', what: 'New here', level: R.name('casual'), style: 'Wild', label: R.name('casual') + ' · Wild', index: 0 }); assert.equal(Q.who('master', { camp: 2 }, 'Dog').name, 'Dog');
  assert.deepEqual(Q.start('master', 'shy').players.map(p => p.name), ['You', 'Cat', 'Dog']); assert.equal(Q.start('casual').options.style, 'random');
});

test('rivals: the engine knows the five levels: its own computer players, the top one counts for a gold, a beginner goes up the campaign', () => {
  assert.equal(TL.achievements.beatHard({ seat: 0, winners: [0], players: [{ kind: 'human' }, { kind: 'bot', level: 'master' }] }), true); assert.equal(TL.achievements.beatHard({ seat: 0, winners: [0], players: [{ kind: 'human' }, { kind: 'bot', level: 'expert' }] }), false);
  const G = TL.defineGame({ id: 'plain', setup: () => ({ n: 0, turn: 0 }), moves: { one: s => { s.n += 1; }, two: s => { s.n += 2; } }, legalMoves: () => [{ move: 'one' }, { move: 'two' }], score: s => s.n }); for (const l of ['expert', 'master']) assert.equal(TL.bots.choose(G, TL.newGame(G), 0, l).move, 'two', l);
  vm.runInThisContext(read('engine/testing.js')); const g = require('./fair').plan('one-more'), r = g.TL.climb(g.G, { games: 60 }); assert.equal(r.rows.length, 5); assert.ok(r.rows[0].win > r.rows[4].win, r.text);
});

test('rivals: what they say: about their own score first, then yours; a line there is none of is not said; nothing goes by more than the view', () => {
  const says = [{ score: ['Ha!', 'Mine!'], lose: 'Ow!', yours: 'Nice.' }, { win: 'I win' }, {}], Q = made({ campaign: LIST.map((l, i) => Object.assign({}, l, { says: says[i] })), points: (v, i) => v.p[i], big: 2, moment: (a, b, i) => (b.bust === i ? 'lose' : undefined) }), v = (...p) => ({ camp: 0, p }), bots = { 1: 'casual' };
  assert.deepEqual(Q.react(v(0, 0), v(0, 3), 2, bots), { seat: 1, key: 'score' }); assert.deepEqual(Q.react(v(0, 0), v(3, 0), 2, bots), { seat: 1, key: 'yours' }); assert.equal(Q.react(v(0, 0), v(0, 1), 2, bots), null, 'too small'); assert.deepEqual(Q.react(v(0, 5), v(0, 1), 2, bots), { seat: 1, key: 'lose' });
  assert.deepEqual(Q.react(v(0, 5), Object.assign(v(0, 5), { bust: 1 }), 2, bots), { seat: 1, key: 'lose' }); assert.equal(Q.react({ camp: 1, p: [0, 0] }, { camp: 1, p: [0, 9] }, 2, { 1: 'skilled' }), null, 'nothing to say'); assert.equal(made().react(v(0, 0), v(0, 9), 2, bots), null, 'a game that gives no score');
  assert.deepEqual([0, 1, 2].map(n => Q.line('casual', { camp: 0 }, 'score', n)), ['Ha!', 'Mine!', 'Ha!']); assert.equal(Q.line('casual', { camp: 0 }, 'win'), ''); assert.equal(Q.line('skilled', {}, 'win'), 'I win', 'in a custom game, the rival of that level'); assert.equal(Q.line('casual', {}, 'win', 0, 'The Bear'), 'I win', 'or the one of that name, whatever level they play at');
});

test('rivals: their mood goes by how far ahead they are, and the bars by the numbers they really play by', () => {
  const Q = made({ points: (v, i) => v.p[i], goal: 20, skills: [{ name: 'Sight', of: d => d.far / 9 }, { name: 'Nerve', of: d => d.lean * 2 }] }), m = (a, b, W) => Q.mood({ p: [a, b] }, 1, 2, W);
  assert.deepEqual([m(0, 0), m(0, 2), m(0, 4), m(0, 9), m(9, 0), m(0, 9, [0]), m(9, 0, [1]), m(1, 1, [0, 1])], ['', '', 'happy', 'smug', 'worried', 'worried', 'smug', 'happy']); assert.equal(made({ points: (v, i) => v.p[i], lower: true, goal: 20 }).mood({ p: [9, 0] }, 1, 2), 'smug'); assert.equal(made({ standing: () => -.5 }).mood({}, 1, 2), 'worried'); assert.equal(made().mood({}, 1, 2), '');
  assert.deepEqual(Q.skills('casual', { style: 'wild' }), [{ name: 'Sight', value: 1 / 9 }, { name: 'Nerve', value: 1 }]); assert.deepEqual(made({ bars: false, skills: [{ name: 'X', of: () => 1 }] }).skills('casual', {}), []); assert.deepEqual(made().skills('casual', {}), []);
});

test('rivals: your record against each: wins, losses, ties, how many in a row and your best; a game counts once, and Undo after its end takes it back', () => {
  const m = {}, store = { json: k => (k in m ? JSON.parse(m[k]) : null), setJSON: (k, v) => { m[k] = JSON.stringify(v); } }, Q = made({ points: (v, i) => v.p[i] }), bots = { 1: 'casual' }, end = (game, winners, me) => Q.keep(store, { camp: 0 }, { game, bots, seat: 0, winners, view: { p: [me, 0] } }), at = id => plain(Q.record(store, id || 'a'));
  assert.equal(Q.record(store, 'a'), null); Q.meet(store, { camp: 0 }, bots); assert.deepEqual(at(), { won: 0, lost: 0, tied: 0, run: 0, top: 0 }); assert.deepEqual(Object.keys(m), ['rival:a']);
  end('g1', [0], 7); end('g1', [0], 7); end('g2', [0], 4); assert.deepEqual(at(), { won: 2, lost: 0, tied: 0, run: 2, top: 2, best: 7 }); end('g3', [1], 2); assert.deepEqual(at(), { won: 2, lost: 1, tied: 0, run: 0, top: 2, best: 7 }); end('g3', [0], 9); assert.deepEqual(at(), { won: 3, lost: 0, tied: 0, run: 3, top: 3, best: 9 }, 'the last move taken back, and won after all'); end('g4', [0, 1], 1); assert.deepEqual([at().tied, at().run], [1, 0]); end('g5', [], 99); assert.equal(at().best, 9, 'nobody won: nothing is kept');
  const Low = made({ points: (v, i) => v.p[i], lower: true }); for (const k of Object.keys(m)) delete m[k]; for (const [g, n] of [['a', 30], ['b', 20], ['c', 25]]) Low.keep(store, {}, { game: g, bots: { 1: 'skilled', 2: 'skilled', 3: 'master' }, seat: 0, winners: g === 'c' ? [3] : [0], view: { p: [n] } });
  assert.deepEqual(plain(Low.record(store, 'b')), { won: 2, lost: 0, tied: 0, run: 2, top: 2, best: 20 }, 'two of them at one table are one rival; a game somebody else won is no loss to them'); assert.deepEqual(plain(Low.record(store, 'c')), { won: 2, lost: 1, tied: 0, run: 0, top: 2, best: 20 });
});

test('rivals: until the first win, the best of the games not won (best.until), a game lost before it was kept included', () => {
  const m = {}, store = { json: k => (k in m ? JSON.parse(m[k]) : null), setJSON: (k, v) => { m[k] = JSON.stringify(v); } }, name = made({}).list[0].name;
  const Q = made({ points: (v, i) => v.p[i], best: { as: 'least', lower: true, wins: true, name: 'best win', say: '20 to #', of: (v, seat) => v.p[1 - seat], until: { as: 'most', name: 'best try', say: '# of 20 gems', of: (v, seat) => v.p[seat], last: (r, seat) => r.scores[seat] } } });
  const end = (game, W, p) => Q.keep(store, { camp: 0 }, { game, bots: { 1: 'casual' }, seat: 0, winners: W, view: { p } }), at = () => plain(Q.high(store, 'a')), said = () => { const h = Q.high(store, 'a'); return Q.kind(h).name + ': ' + Q.kind(h).say(h.best); };
  m.last = JSON.stringify({ who: 'human:You|bot:' + name, previous: { winner: 1, winners: [1], scores: [18, 20] } });
  Q.recall(store); assert.equal(at(), null, 'never met, or reset'); m['rival:a'] = '{"won":0,"lost":1,"tied":0,"run":0,"game":"x","was":{"won":0,"lost":0,"tied":0,"run":0}}';
  Q.recall(store); assert.equal(said(), 'best try: 18 of 20 gems'); assert.deepEqual(at(), { best: 18, before: null, fresh: false, until: true });
  end(1, [1], [12, 20]); assert.equal(at().best, 18); end(2, [1], [19, 20]); assert.deepEqual(at(), { best: 19, before: 18, fresh: true, until: true }); assert.equal(Q.record(store, 'a').best, 19);
  end(2, [0], [20, 19]); assert.equal(said(), 'best win: 20 to 19', 'Undo, and won after all'); assert.deepEqual(at(), { best: 19, before: null, fresh: false }); assert.equal(JSON.parse(m['rival:a']).most, 18, 'that game was no loss');
  end(3, [1], [19, 20]); assert.equal(said(), 'best win: 20 to 19', 'a win stays ahead of any loss'); m.last = JSON.stringify({ who: 'human:You|bot:' + name, previous: { winner: 0, winners: [0], scores: [20, 3] } }); Q.recall(store); assert.equal(JSON.parse(m['rival:a']).most, 19);
  Q.keep(store, { camp: 1 }, { game: 4, bots: { 1: 'capable' }, seat: 0, winners: [1], view: { p: [7, 20] } }); assert.equal(Q.high(store, 'b').best, 7, 'each rival has their own'); assert.equal(at().best, 19);
});

test('rivals: a best score of another kind (best): the fewest your rival had when you won, and only then', () => {
  const m = {}, store = { json: k => (k in m ? JSON.parse(m[k]) : null), setJSON: (k, v) => { m[k] = JSON.stringify(v); } }, Q = made({ points: (v, i) => v.p[i], best: { as: 'least', lower: true, wins: true, name: 'best win', say: '20 to #', of: (v, seat) => (v.race ? v.p[1 - seat] : null) } });
  const end = (game, W, p, race = true) => Q.keep(store, { camp: 0 }, { game, bots: { 1: 'casual' }, seat: 0, winners: W, view: { p, race } }), at = () => plain(Q.high(store, 'a')); m['rival:a'] = '{"won":3,"lost":1,"tied":0,"run":2,"best":24}'; assert.equal(at(), null, 'the old kind is not read as the new one');
  end(1, [1], [4, 20]); assert.equal(at(), null, 'lost'); end(2, [0], [20, 9]); assert.deepEqual(at(), { best: 9, before: null, fresh: false }); end(3, [0, 1], [19, 1]); end(4, [1], [3, 20]); end(5, [0], [20, 12]); assert.equal(at().best, 9); end(6, [0], [20, 0]); assert.deepEqual(at(), { best: 0, before: 9, fresh: true }, 'nothing is the best there is');
  end(7, [0], [9, 2], false); assert.equal(at().best, 0); assert.equal(Q.record(store, 'a').best, 0); assert.equal(Q.best.say(0), '20 to 0'); assert.equal(m['rival:a'].includes('"best"'), false, 'it takes the place of the old one');
});

test('rivals: your high score against each, won or not, and whether the last game beat it', () => {
  const m = {}, store = { json: k => (k in m ? JSON.parse(m[k]) : null), setJSON: (k, v) => { m[k] = JSON.stringify(v); } }, Q = made({ points: (v, i) => v.p[i] }), end = (game, me) => Q.keep(store, { camp: 0 }, { game, bots: { 1: 'casual' }, seat: 0, winners: [1], view: { p: [me, 20] } }), at = () => plain(Q.high(store, 'a'));
  assert.equal(Q.high(store, 'a'), null); Q.meet(store, { camp: 0 }, { 1: 'casual' }); assert.equal(Q.high(store, 'a'), null, 'met, and no game finished');
  end(1, 9); assert.deepEqual(at(), { best: 9, before: null, fresh: false }, 'a first score beats nothing'); end(2, 14); assert.deepEqual(at(), { best: 14, before: 9, fresh: true }, 'lost, and still your best'); end(3, 14); assert.deepEqual(at(), { best: 14, before: 14, fresh: false });
});

test('rivals: your current and best streak against each: 0 after a loss or a tie, the best one stays, Undo after the end takes it back, and an old record says only what it proves', () => {
  const m = {}, store = { json: k => (k in m ? JSON.parse(m[k]) : null), setJSON: (k, v) => { m[k] = JSON.stringify(v); } }, Q = made({}), end = (game, W, camp = 0) => Q.keep(store, { camp }, { game, bots: { 1: 'casual' }, seat: 0, winners: W, view: {} }), at = (id = 'a') => { const x = R.streak(store, id); return [x.run, x.top]; };
  assert.deepEqual(at(), [0, 0], 'never met'); Q.meet(store, { camp: 0 }, { 1: 'casual' }); assert.deepEqual(at(), [0, 0], 'a game begun and left counts for nothing');
  end(1, [0]); assert.deepEqual(at(), [1, 1]); end(2, [0]); end(2, [0]); assert.deepEqual(at(), [2, 2], 'a game counts once'); Q.meet(store, { camp: 0 }, { 1: 'casual' }); assert.deepEqual(at(), [2, 2], 'nor does one left in the middle of a streak');
  end(3, [1]); assert.deepEqual(at(), [0, 2]); end(3, [0]); assert.deepEqual(at(), [3, 3], 'the last move taken back, and won after all'); end(3, [1]); assert.deepEqual(at(), [0, 2], 'and lost again: the win never was');
  end(4, [0]); end(5, [0, 1]); assert.deepEqual(at(), [0, 2], 'a tie is no win'); end(6, [0], 1); assert.deepEqual([at('b'), at()], [[1, 1], [0, 2]], 'each rival has their own'); assert.deepEqual([Q.record(store, 'a').run, Q.record(store, 'a').top], [0, 2]);
  const old = (won, lost, tied, run) => { m['rival:a'] = JSON.stringify({ won, lost, tied, run }); return at(); };
  assert.deepEqual([old(4, 0, 0, 4), old(0, 3, 0, 0), old(2, 2, 0, 0), old(3, 1, 0, 1), old(3, 1, 0, 0), old(10, 2, 1, 1), old(5, 1, 0, 1)], [[4, 4], [0, 0], [0, 1], [1, 2], [0, 3], [1, 3], [1, 4]], 'a record from before there was a best one');
  old(3, 1, 0, 0); end(7, [1]); assert.deepEqual(at(), [0, 3], 'kept from then on'); end(8, [0]); end(9, [1]); assert.deepEqual(at(), [0, 3]);
});

test('rivals: opponents that are no characters: who sits there goes by the game (as), and your record is kept for each level', () => {
  const Q = TL.rivals.make({ dials: { casual: {}, capable: {}, skilled: {}, expert: {}, master: {} }, as: (v, i) => ({ name: v.sides[i], what: 'from ' + v.sides[i] }) }), v = { sides: ['Elves', 'Orcs'] }, w = plain(Q.who('skilled', v, 'Computer', 1));
  assert.deepEqual([w.name, w.what, w.id, w.label, w.index], ['Orcs', 'from Orcs', 'skilled', TL.rivals.name('skilled'), -1]); assert.equal(Q.who('skilled', v, 'Computer').name, 'Computer', 'nobody says where they sit'); assert.equal(Q.list.length, 0);
});
test('every game with rivals: their lines are short, its bars have plain names and lie between nothing and all, and nothing they say or show goes by what is hidden', () => {
  for (const id of ON) {
    const { TL: T, G } = world(id), Q = G.rivals; for (const L of Q.list) for (const [k, l] of Object.entries(L.says || {})) { assert.ok(['score', 'lose', 'yours', 'win', 'beaten', 'think'].includes(k), `${id} ${L.name}: says.${k}`); for (const x of [].concat(l)) assert.ok(x.length <= 60, `${id}: too long for a bubble: ${x}`); }
    for (const l of Q.levels) for (const k of Q.skills(l.id, {})) { assert.match(k.name, /^[A-Z][a-z]+( [a-z]+)?$/, id); assert.ok(k.value >= 0 && k.value <= 1); }
    if (!Q.list.length) continue; const s = T.newGame(G, Object.assign({ seats: 2, seed: 4 }, { level: Q.list[0].id, players: [{ kind: 'human' }, { kind: 'bot', level: Q.list[0].level }] })), v = T.view(G, s, 0); assert.equal(typeof Q.mood(v, 1, 2), 'string'); assert.equal(Q.react(v, v, 2, { 1: Q.list[0].level }), null, id);
  }
});

test('the looks of the card are names of their own: none is one of the engine\u2019s parts, which every table is made of', () => {
  const { TL: T } = world(null), parts = T.scene.parts().filter(x => x !== 'mood'), css = T.scene.rivals.css, mine = new Set([...css.matchAll(/(?:^|[,}]) *\.t-([a-z-]+) *\{/gm)].map(m => m[1])); assert.ok(mine.size > 15);
  assert.deepEqual([...mine].filter(x => parts.includes(x)), []);
});

test('the names of the levels stand in one place: renamed there, no game on them, no help and no achievement keeps an old one', () => {
  assert.ok(ON.includes('one-more')); const old = R.LEVELS.map(l => l.name), word = new RegExp(`(^|[^A-Za-z])(${old.join('|')})(?![A-Za-z])`);
  for (const id of ON) {
    for (const f of fs.readdirSync(path.join(ROOT, 'games', id)).filter(f => /\.js$/.test(f))) { const code = read(`games/${id}/${f}`).replace(/\/\*[\s\S]*?\*\//g, '').replace(/Master of [A-Z]/g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1'); assert.ok(!word.test(code), `games/${id}/${f} writes the name of a level itself: ${(word.exec(code) || [])[2]}. Ask for it: TL.rivals.name('…')`); }
    const { TL: T, G } = world(id, {}, T => T.rivals.LEVELS.forEach((l, i) => { l.name = 'Zug' + i; }));
    const said = [String(G.help), JSON.stringify(G.tips || {}), JSON.stringify(G.levels), JSON.stringify(T.achievements.list(id))].concat(G.rivals.list.map((L, camp) => JSON.stringify(G.rivals.who(L.level, { camp })))).join('\n'); assert.ok(!word.test(said), id + ' still says ' + (word.exec(said) || [])[2]); assert.match(said, /Zug0/);
  }
  for (const f of ['bots', 'shell', 'scene', 'scene-rivals', 'app', 'achievements']) assert.ok(!new RegExp(`['"\`>](${old.join('|')})['"\`<]`).test(read(`engine/${f}.js`)), f);
});

test('who you are playing: renamed levels show on every screen; the picture opens the card, the computer waits for it, and a touch beside it goes on (One More…)', { skip }, async () => {
  const p = await page('one-more', {}), $ = q => p.d.querySelector(q), g = () => JSON.parse(p.w.localStorage.getItem('tl2-one-more-game')), text = () => p.d.body.textContent;
  try {
    p.w.TL.rivals.LEVELS.forEach((l, i) => { l.name = 'Zug' + i; });
    tap(p, button(p, /^Campaign/)); await later(60); assert.match(text(), /Zug0 · Cautious/); assert.match(text(), /Zug2 · Aggressive/); assert.ok(!/Skilled|Casual/.test($('.t-ladder').textContent)); tap(p, button(p, /Back/)); await later(700);
    tap(p, button(p, /^Custom game/)); await later(60); const level = () => p.d.querySelectorAll('.t-levels > button'); assert.equal(level().length, 5); tap(p, button(p, /^Balanced/)); assert.match(level()[0].textContent, /PebbleZug0/); tap(p, level()[2]); assert.ok(level()[2].classList.contains('on')); assert.ok(button(p, /^Balanced/).classList.contains('on')); tap(p, button(p, /^Play$/)); await later(60);
    assert.equal(g().state.style, 'balanced'); assert.deepEqual(plain(g().players.map(x => [x.kind, x.level, x.name])), [['human', null, 'You'], ['bot', 'skilled', 'Ruby']].map(x => (x[1] === null ? ['human', undefined, 'You'] : x)).map(x => plain(x)));
    assert.match($('.seats').textContent, /Zug2 · Balanced/); const face = $('.t-who'); assert.match(face.getAttribute('aria-label'), /^About Ruby/); assert.equal(p.d.querySelectorAll('.t-who').length, 1, 'only the computer');
    for (let k = 0; k < 20 && g().state.turn !== 1; k++) { tap(p, $('[data-key=draw]')); await later(30); const bank = button(p, /^Bank/); if (bank && !bank.disabled) tap(p, bank); await later(400); }
    tap(p, $('.t-who')); await later(30); const card = $('.t-rival'); assert.ok(card, 'the card'); assert.ok(!$('.t-rival-what'), 'no line about them: the level and the style say it'); for (const w of ['Ruby', 'Zug2', 'Balanced']) assert.ok(card.textContent.includes(w), w); const steps = JSON.stringify(g().state.zones); await later(2200); assert.equal(JSON.stringify(g().state.zones), steps, 'the computer waits'); assert.ok($('.t-rival'), 'and the card stays');
    tap(p, $('.t-shade')); await later(30); assert.ok(!$('.t-rival')); if (g().state.turn === 1) { await later(2600); assert.notEqual(JSON.stringify(g().state), steps); }
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('a whole end against a rival: the line, the record on the card, only the next one\u2019s name on its button, and a reset (One More\u2026)', { skip }, async () => {
  const won = { beaten: [] }, p = await page('one-more', { 'tl2-one-more-campaign': JSON.stringify(won) }), $ = q => p.d.querySelector(q), g = () => JSON.parse(p.w.localStorage.getItem('tl2-one-more-game'));
  try {
    tap(p, button(p, /^Campaign/)); await later(60); tap(p, $('.t-level')); await later(60); assert.deepEqual(plain(JSON.parse(p.w.localStorage.getItem('tl2-one-more-rival:pebble'))), { won: 0, lost: 0, tied: 0, run: 0 }, 'met');
    tap(p, $('.t-who')); await later(30); assert.match($('.t-rival').textContent, /Judgment.*Nerve.*Your record starts with this game/); assert.equal(p.d.querySelectorAll('.t-skill-fill').length, 2); tap(p, $('.t-shade')); await later(30);
    const save = g(), Z = save.state.zones, gem = i => !/boom/.test(i); for (const i of Z.draw.items.filter(gem).slice(0, 19)) { Z.draw.items.splice(Z.draw.items.indexOf(i), 1); Z['saved@0'].items.push(i); } Z.draw.items.sort((a, b) => gem(a) - gem(b)); Z.dug.items = []; save.state.turn = 0; save.state.phase = 'turn';
    const q = await page('one-more', { 'tl2-one-more-game': JSON.stringify(save), 'tl2-one-more-rival:pebble': '{"won":1,"lost":2,"tied":0,"run":1,"best":3,"least":12}' }); try {
      const d = s => q.d.querySelector(s); if (!d('.t-who')) tap(q, button(q, /^Continue/)); await later(60); assert.match(d('.t-who').getAttribute('aria-label'), /worried/, 'nineteen behind');
      tap(q, d('[data-key=draw]')); for (let k = 0; k < 60 && !d('.over'); k++) await later(100); assert.equal(d('.t-next').textContent, 'Next: Flint'); assert.match(d('.over').textContent, /New best win against Pebble: 20 to [01] \(it was 20 to 12\)/);
      const r = JSON.parse(q.w.localStorage.getItem('tl2-one-more-rival:pebble')); assert.deepEqual([r.won, r.lost, r.run, r.top, r.least <= 1, r.best], [2, 2, 2, 2, true, undefined]); assert.ok(q.w.TL.saves.parts({ id: 'one-more', rivals: {} }).some(x => x.keys.includes('rival:*')), 'it can be reset');
      assert.deepEqual(q.errors, []);
    } finally { q.close(); }
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('somebody who plays well, for the measure of the top level: level 4, or half-way between the last two of three', () => {
  const x = n => ({ n }), five = TL.rivals.make({ dials: { casual: x(1), capable: x(2), skilled: x(3), expert: x(4), master: x(5) } }), three = TL.rivals.make({ levels: 3, dials: { casual: x(0), skilled: x(1), master: { n: 2, all: true } } });
  assert.equal(five.dials('good').n, 4); assert.deepEqual(JSON.parse(JSON.stringify(three.dials('good'))), { level: 'good', n: 1.5, all: true }); assert.equal(five.bots((v, d) => d.n).good(), 4);
});
