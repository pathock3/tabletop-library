// How to play in pictures (engine/scene-how.js, spec/how-to-play.md): every game, by what Patrick asked for on January 1, 2027.
'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..'), { GAMES, page, button, tap, later, skip } = require('./pages');
const OWN = ['advanced-counting', 'dig-dig-boom', 'fossil-frenzy', 'one-more'];          // (pictures of their own, from before)
const HOW = GAMES.filter(id => /t\.howTo\(/.test(fs.readFileSync(path.join(ROOT, 'games', id, 'table.js'), 'utf8')));

test('How to play: every game shows it in pictures', () => { assert.deepEqual(GAMES.filter(id => !HOW.includes(id)).sort(), OWN); });
for (const id of HOW) test(`How to play: ${id}: a picture, a title and a few words in each step, and every rule folded under them`, { skip }, async () => {
  const p = await page(id, {});
  try {
    tap(p, button(p, /^How to play/)); await later(40);
    const look = () => {
      const H = p.d.querySelector('.t-howto'), S = [...H.querySelectorAll('.t-how-step')]; assert.ok(S.length >= 3 && S.length <= 6, S.length + ' steps');
      for (const s of S) {
        const title = s.querySelector('.t-how-h').textContent, words = s.querySelector('.t-how-line').textContent; assert.ok(s.querySelector('.t-how-row').children.length, title + ': a picture');
        assert.ok(title.split(' ').length <= 6, title); assert.ok(words.split(/\s+/).length <= 24, `${title}: ${words.split(/\s+/).length} words`); assert.doesNotMatch(s.textContent, /undefined|NaN|\[object/);
      }
      const more = H.querySelector('details'); if (id !== 'memorize-pi') assert.ok(more && !more.open && more.textContent.length > 300, 'all the rules, folded');
    };
    if (id === 'mini-roll-writes') for (let i = 0; i < 5; i++) { tap(p, p.d.querySelectorAll('.t-sheet .t-button')[i]); await later(20); look(); tap(p, button(p, /^Got it$/)); tap(p, button(p, /^How to play/)); await later(20); } else look();
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('the menu stays open when a computer’s move that was on its way lands (Zombie Force 2)', { skip }, async () => {
  let landed = false;
  for (let deal = 0; deal < 12 && !landed; deal++) {          // (dealt again when you begin: no computer's move is on its way then)
    const p = await page('zombie-force-2', {}), saved = () => p.w.localStorage.getItem('tl2-zombie-force-2-game'), open = () => !!p.d.querySelector('.t-sheet');
    try {
      tap(p, button(p, /^Custom game/)); await later(40); tap(p, p.d.querySelector('.is-front .t-set-play > button'));
      for (let round = 0; round < 4 && !landed; round++) {          // (opened at one moment after another, until a move lands behind it)
        await later(130); if (open()) tap(p, p.d.querySelector('.t-sheet .t-button:last-child')); tap(p, p.d.querySelector('[aria-label=Menu]')); const was = saved(); assert.ok(open());
        for (let i = 0; i < 10 && !landed; i++) { await later(80); assert.ok(open(), 'still open'); landed = saved() !== was; }
        if (!landed) tap(p, button(p, /^Back to/));
      }
    } finally { p.close(); }
  }
  assert.ok(landed, 'a move landed behind the menu');
});
