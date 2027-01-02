// What ☰ holds in a game, and Restart (spec/menu.md): short, the same in every game, by what Patrick asked for on January 1, 2027.
'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), { GAMES, page, button, tap, later, skip } = require('./pages');
const OPTIONS = { 'pokemon-roll': { ai: 'easy', starter: 'charmander' }, kingslayer: { houses: 4, level: 'normal' }, stackjack: { seats: ['human', 'medium'] } };
const has = (p, re) => [...p.d.querySelectorAll('button')].find(b => !b.closest('.is-front, .sh-start') && re.test(b.textContent.replace(/^\W+/, '').trim())), menu = p => p.d.querySelector('.is-table [aria-label=Menu]');
const play = async (p, id, o) => { const G = p.w.GAME, n = id === 'kingslayer' ? 4 : Math.max(G.seats.min, 1); p.w.APP.newGame(p.w.eval(`Array.from({ length: ${n} }, (_, i) => ({ kind: i ? 'bot' : 'human', level: 'easy', name: 'P' + i }))`), p.w.eval('(' + JSON.stringify(Object.assign({ seed: 3, options: OPTIONS[id] }, o)) + ')')); await later(80); };

for (const id of GAMES.filter(x => x !== 'memorize-pi')) test(`menu in a game: ${id}: short, and Restart deals the same game again`, { skip }, async () => {
  const p = await page(id, {});
  try {
    await play(p, id); const before = JSON.stringify(p.w.APP.state); assert.ok(menu(p), 'there is a ☰'); tap(p, menu(p)); await later(40);
    for (const re of [/How to play/, /^New (game|duel)/, /^Retry/, /against each other/]) assert.ok(!has(p, re), `${re} is not in the menu`);
    const open = p.d.querySelector('.sh-card, .is-table .t-menu'); assert.ok(open && !/local file/.test(open.closest('.t-shade, .sh-scrim, .gmenu, .is-table').textContent), 'no version');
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
