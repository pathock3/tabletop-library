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
  assert.deepEqual(Q.who('casual', { style: 'wild' }), { name: 'Ann', what: 'New here', level: R.name('casual'), style: 'Wild', label: R.name('casual') + ' · Wild', index: 0 }); assert.equal(Q.who('master', { camp: 2 }, 'Dog').name, 'Dog');
  assert.deepEqual(Q.start('master', 'shy').players.map(p => p.name), ['You', 'Cat', 'Dog']); assert.equal(Q.start('casual').options.style, 'random');
});

test('rivals: the engine knows the five levels: its own computer players, the top one counts for a gold, a beginner goes up the campaign', () => {
  assert.equal(TL.achievements.beatHard({ seat: 0, winners: [0], players: [{ kind: 'human' }, { kind: 'bot', level: 'master' }] }), true); assert.equal(TL.achievements.beatHard({ seat: 0, winners: [0], players: [{ kind: 'human' }, { kind: 'bot', level: 'expert' }] }), false);
  const G = TL.defineGame({ id: 'plain', setup: () => ({ n: 0, turn: 0 }), moves: { one: s => { s.n += 1; }, two: s => { s.n += 2; } }, legalMoves: () => [{ move: 'one' }, { move: 'two' }], score: s => s.n }); for (const l of ['expert', 'master']) assert.equal(TL.bots.choose(G, TL.newGame(G), 0, l).move, 'two', l);
  vm.runInThisContext(read('engine/testing.js')); const g = require('./fair').plan('one-more'), r = g.TL.climb(g.G, { games: 60 }); assert.equal(r.rows.length, 5); assert.ok(r.rows[0].win > r.rows[4].win, r.text);
});

test('the names of the levels stand in one place: renamed there, no game on them, no help and no achievement keeps an old one', () => {
  assert.ok(ON.includes('one-more')); const old = R.LEVELS.map(l => l.name), word = new RegExp(`(^|[^A-Za-z])(${old.join('|')})(?![A-Za-z])`);
  for (const id of ON) {
    for (const f of fs.readdirSync(path.join(ROOT, 'games', id)).filter(f => /\.js$/.test(f))) { const code = read(`games/${id}/${f}`).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1'); assert.ok(!word.test(code), `games/${id}/${f} writes the name of a level itself: ${(word.exec(code) || [])[2]}. Ask for it: TL.rivals.name('…')`); }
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
    tap(p, button(p, /^Custom game/)); await later(60); assert.equal(p.d.querySelectorAll('.t-pick').length, 5); assert.equal($('.t-styles .on').textContent, 'Random style'); tap(p, button(p, /^Balanced/)); assert.equal($('.t-styles .on').textContent, 'Balanced'); assert.match($('.t-pick').textContent, /PebbleZug0/); tap(p, p.d.querySelectorAll('.t-pick')[2]); await later(60);
    assert.equal(g().state.style, 'balanced'); assert.deepEqual(plain(g().players.map(x => [x.kind, x.level, x.name])), [['human', null, 'You'], ['bot', 'skilled', 'Ruby']].map(x => (x[1] === null ? ['human', undefined, 'You'] : x)).map(x => plain(x)));
    assert.match($('.seats').textContent, /Zug2 · Balanced/); const face = $('.t-who'); assert.match(face.getAttribute('aria-label'), /^About Ruby/); assert.equal(p.d.querySelectorAll('.t-who').length, 1, 'only the computer');
    for (let k = 0; k < 20 && g().state.turn !== 1; k++) { tap(p, $('[data-key=draw]')); await later(30); const bank = button(p, /^Bank/); if (bank && !bank.disabled) tap(p, bank); await later(400); }
    tap(p, $('.t-who')); await later(30); const card = $('.t-rival'); assert.ok(card, 'the card'); for (const w of ['Ruby', 'One more, then home', 'Zug2', 'Balanced']) assert.ok(card.textContent.includes(w), w); const steps = JSON.stringify(g().state.zones); await later(2200); assert.equal(JSON.stringify(g().state.zones), steps, 'the computer waits'); assert.ok($('.t-rival'), 'and the card stays');
    tap(p, $('.t-shade')); await later(30); assert.ok(!$('.t-rival')); if (g().state.turn === 1) { await later(2600); assert.notEqual(JSON.stringify(g().state), steps); }
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
