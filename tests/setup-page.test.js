// The page a game is set up on (engine/scene-setup.js, spec/setup-page.md): calm in every game, by the rules Patrick asked for on January 1, 2027.
'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..'), { GAMES, page, button, tap, later, skip } = require('./pages');
const IN = { 'mini-roll-writes': /Wizard Darts/, kingslayer: /^Take the throne/, 'fossil-frenzy': /^Pass & Play/ }, all = (p, q) => [...p.d.querySelectorAll('.is-front ' + q)];
const SET = GAMES.filter(id => /t\.setUp\(/.test(fs.readFileSync(path.join(ROOT, 'games', id, 'table.js'), 'utf8')));

test('set-up pages: the games that have one', () => { assert.ok(SET.length >= 13, SET.join(' ')); });
for (const id of SET) test(`set-up page: ${id}: few boxes, one answer each, the computer in one box, one Play`, { skip }, async () => {
  const p = await page(id, {});
  try {
    assert.equal(all(p, '.t-pick').length, 0, 'no options on the main menu'); tap(p, button(p, IN[id] || /^(Custom game|New game|New duel)/)); await later(60);
    const check = () => {
      for (const row of all(p, '.t-pick')) { assert.equal([...row.children].filter(b => b.classList.contains('on')).length, 1, 'one answer is on: ' + row.textContent); const n = row.children.length, of = +row.style.getPropertyValue('--n'); assert.ok(!(n % of), `${n} answers, ${of} in a line`); }
      assert.ok(all(p, '.t-set-play').length === 1 && !all(p, '.t-set-play')[0].children[0].disabled, 'one Play');
    };
    assert.ok(all(p, '.t-setup > .t-ask:not(.t-more)').length <= 3); check(); const levels = all(p, '.t-levels'); assert.ok(levels.length <= 1);
    if (levels.length) { assert.ok(!levels[0].closest('.t-more-asks')); tap(p, levels[0].children[0]); assert.ok(all(p, '.t-levels')[0].children[0].classList.contains('on')); }
    const more = all(p, '.t-more-button')[0]; if (more) { assert.ok(more.querySelector('small').textContent, 'it says how things stand'); tap(p, more); assert.ok(all(p, '.t-more-asks .t-ask').length); check(); }
    const two = button(p, /^(Pass and Play|Face to face)$/); if (two) { tap(p, two); assert.equal(all(p, '.t-levels').length, 0, 'nobody plays against the computer: no levels'); check(); }
    tap(p, all(p, '.t-set-play > button')[0]); await later(80); assert.ok(p.d.querySelector('.is-table'), 'Play plays'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
