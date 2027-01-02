// What ☰ holds in a game, and Restart (spec/menu.md): short, the same in every game, by what Patrick asked for on January 1, 2027.
'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), { GAMES, page, button, tap, later, skip } = require('./pages');
const OPTIONS = { 'pokemon-roll': { ai: 'easy', starter: 'charmander' }, kingslayer: { houses: 4, level: 'normal' }, stackjack: { seats: ['human', 'medium'] } };
const has = (p, re) => [...p.d.querySelectorAll('button')].find(b => !b.closest('.is-front, .sh-start') && re.test(b.textContent.replace(/^\W+/, '').trim())), menu = p => p.d.querySelector('.is-table [aria-label=Menu]');
const play = async (p, id, o) => { const G = p.w.GAME, n = id === 'kingslayer' ? 4 : Math.max(G.seats.min, 1); p.w.APP.newGame(p.w.eval(`Array.from({ length: ${n} }, (_, i) => ({ kind: i ? 'bot' : 'human', level: 'easy', name: 'P' + i }))`), p.w.eval('(' + JSON.stringify(Object.assign({ seed: 3, options: OPTIONS[id] }, o)) + ')')); await later(80); };

// The whole menu is the engine's (Patrick, January 2, 2027: "we want that menu to be as consistent as possible between games, which is where the engine comes in"): these rows, these words, this order.
// A game's own rows have one place, and each is named here: a new one is a choice, not a habit
const ROWS = ['Back to the game', 'Undo', 'Restart', 'OWN', 'Play with others', 'Achievements', 'Settings', 'Report a problem', 'Main menu'];
const OWN = { kingslayer: ['Rules in this game'], 'pokemon-roll': ['Pokédex', 'Hall of Fame'], 'shadow-academy': ['What happened'], 'this-means-war': ['Your faction’s cards', 'Your units'], 'thrift-shop': ['Round log'] };
const LEFT = {          // what does not apply, and why
  Undo: { 'dig-dig-boom': 'nothing to take back before the Dig', 'flip-wizard': 'everybody acts at once', gladiators: 'everybody acts at once', 'treasures-of-time': 'everybody acts at once', 'one-more': 'Patrick: no Undo' },
  Achievements: { 'pokemon-roll': 'in the Hall of Fame (Patrick)', 'shadow-academy': 'in progress, it has none', triathlon: 'in progress, it has none' },
};
for (const id of GAMES.filter(x => x !== 'memorize-pi')) test(`the menu of ${id}: the engine's rows, words and order, in one column, with a picture at Achievements only`, { skip }, async () => {
  const p = await page(id, {});
  try {
    await play(p, id); tap(p, menu(p)); await later(40); const M = p.d.querySelector('.is-table .t-menu-shade > .t-menu-sheet > .t-menu'), rows = [...M.children];
    const want = ROWS.filter(r => !(LEFT[r] || {})[id]).flatMap(r => (r === 'OWN' ? OWN[id] || [] : [r]));
    assert.deepEqual(rows.map(b => b.textContent.trim()), want); assert.equal(M.parentElement.querySelector('.t-title').textContent, 'Menu'); assert.equal(M.parentElement.children.length, 2, 'the word Menu and the rows, nothing else');
    assert.deepEqual(rows.filter(b => b.querySelector('img, svg, .t-icon')).map(b => b.textContent), want.filter(r => r === 'Achievements')); assert.ok(rows.every(b => b.matches('button.t-btn')));
    tap(p, rows[0]); await later(20); assert.ok(!p.d.querySelector('.t-menu-shade'), 'Back to the game closes it'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('no game writes the menu itself, or has another word for Main menu', () => {
  const fs = require('node:fs'), path = require('node:path');
  for (const id of GAMES) { const dir = path.join(__dirname, '../games', id), src = fs.readdirSync(dir).filter(f => /^(table|sheets|home|menu|pieces|game)\b.*\.js$/.test(f)).map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
    assert.doesNotMatch(src, /\bt\.menu(Rows)?\(|'menu:(undo|restart|online|report)'|'Keep playing', \{ close|Back to the (game|table|race|duel|auction|mountain)'/, id + ': the engine lays out the menu; table.menu gives its look and the game\u2019s own rows (spec/menu.md)');
    for (const [, words] of src.matchAll(/t\.button\('([^']*)', \{[^{}]*do: 'home' \}/g)) if (id !== 'memorize-pi') assert.equal(words, 'Main menu', id);
    for (const [, a, b] of src.matchAll(/(?:btn|big)\((?:t, )?'([^']*)',(?: '([^']*)',)? \{[^{}]*do: 'home' \}/g)) assert.ok([a, b].includes('Main menu'), `${id}: ${a}`); }
  const p = { menu: require('node:fs').readFileSync(path.join(__dirname, '../engine/scene.js'), 'utf8') }; assert.match(p.menu, /throw new Error\('table\.menu\.rows/, 'a row that the engine has is refused as the menu opens');
});

for (const id of GAMES.filter(x => x !== 'memorize-pi')) test(`menu in a game: ${id}: short, and Restart deals the same game again`, { skip }, async () => {
  const p = await page(id, {});
  try {
    await play(p, id); const before = JSON.stringify(p.w.APP.state); assert.ok(menu(p), 'there is a ☰'); tap(p, menu(p)); await later(40);
    for (const re of [/How to play/, /^New (game|duel)/, /^Retry/, /against each other/]) assert.ok(!has(p, re), `${re} is not in the menu`);
    const open = p.d.querySelector('.sh-card, .is-table .t-menu'); assert.ok(open && !/local file/.test(open.closest('.t-shade, .sh-scrim, .is-table').textContent), 'no version');
    for (const re of [/^Restart/, /^(Play with others|Online)/, /^Settings/]) assert.ok(has(p, re), `${re} is in the menu`);
    tap(p, has(p, /^Restart/)); await later(20); assert.equal(JSON.stringify(p.w.APP.state), before, 'one tap restarts nothing'); tap(p, has(p, /^Tap again to start over/)); await later(120);
    assert.notEqual(JSON.stringify(p.w.APP.state), before, 'another deal'); assert.ok(!has(p, /^(Restart|Tap again to start over)/), 'the menu is gone'); assert.ok(p.d.querySelector('.is-table')); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('Restart: a campaign level against the same opponent, also one drawn by lot, and the choices a game was made with (This Means WAR!)', { skip }, async () => {
  const p = await page('this-means-war', {});
  try {
    const A = p.w.APP, L = p.w.GAME.campaign.levels.find(l => l.id === 'finale') || p.w.GAME.campaign.levels.slice(-1)[0]; A.newGame(p.w.eval("[{ kind: 'human', name: 'You' }, { kind: 'bot', level: '" + (L.level || 'master') + "', name: 'Computer' }]"), p.w.eval(`({ seed: 11, level: '${L.id}', options: { mode: 'ai', factions: [null, 'pokemon'] } })`)); await later(60);
    const fac = A.state.g.fac.slice(), id = A.save.game; for (let k = 0; k < 4; k++) { tap(p, menu(p)); await later(20); tap(p, has(p, /^Restart/)); await later(10); tap(p, has(p, /^Tap again to start over/)); await later(80); assert.deepEqual([...A.state.g.fac], [...fac]); assert.equal(A.save.opts.level, L.id); }
    assert.notEqual(A.save.game, id, 'another game'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('Play with others in a game: no Play against each other, and a seat\u2019s link can be seen again once it is out', { skip }, () => {
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '../engine/table.js'), 'utf8'); assert.doesNotMatch(src, />Play against each other<\/button>/); assert.match(src, /x\.role === 'player'\) \? `<button data-tl="online"/);
});

// Patrick, January 2, 2027 (One More…): "If you restart, that should end your streak. As in, it should count as a loss … Are you sure? This will end your streak."
test('Restart in One More…: a loss against the rival; with a streak running it asks first, and Keep playing keeps both', { skip }, async () => {
  const rec = { won: 3, lost: 1, tied: 0, run: 2, top: 2 }, p = await page('one-more', { 'tl2-one-more-rival:flint': JSON.stringify(rec) }), A = p.w.APP, at = () => { const x = JSON.parse(p.all()['tl2-one-more-rival:flint']); return [x.won, x.lost, x.run, x.top]; }, card = () => p.d.querySelector('[role=alertdialog]'), tip = () => p.d.querySelector('.is-table .t-shade');
  const go = (seats, n) => A.newGame(p.w.eval(`[{ kind: 'human', name: 'You' }, ${seats}]`), { seed: n }), FLINT = "{ kind: 'bot', level: 'capable', name: 'Flint' }", restart = async () => { tap(p, menu(p)); await later(30); tap(p, has(p, /^Restart/)); await later(30); };
  try {
    go(FLINT, 3); await later(60); assert.match(tip().textContent, /The second player starts with 1 gem.*(You go first this time, so Flint already has|Flint goes first this time, so you already have) 1 gem saved/); tap(p, button(p, /^Got it/)); await later(30); assert.ok(!tip());
    let id = A.save.game; await restart(); assert.match(card().textContent, /Are you sure\?This will end your streak\./); assert.equal(A.save.game, id);
    tap(p, card().querySelector('[data-a=no]')); await later(40); assert.equal(A.save.game, id, 'the game goes on'); assert.deepEqual(at(), [3, 1, 2, 2]);
    await restart(); tap(p, card().querySelector('[data-a=yes]')); await later(60); assert.notEqual(A.save.game, id); assert.deepEqual(at(), [3, 2, 0, 2], 'a loss, and the best streak stays'); assert.ok(!card() && !tip(), 'told once');
    id = A.save.game; await restart(); assert.ok(!card(), 'no streak: a second tap, as everywhere'); tap(p, has(p, /^Tap again to start over/)); await later(60); assert.notEqual(A.save.game, id); assert.deepEqual(at(), [3, 3, 0, 2]);
    go("{ kind: 'human', name: 'Emily' }", 5); await later(40); await restart(); assert.ok(!card(), 'two people: no record'); tap(p, has(p, /^Tap again/)); await later(40); assert.deepEqual(at(), [3, 3, 0, 2]); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
