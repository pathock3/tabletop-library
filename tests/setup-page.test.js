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
      assert.ok(all(p, '.t-tabs').length === (p.w.GAME.table.who.bot || p.w.GAME.table.who.solo ? 1 : 0), 'the first question is tabs, the answers in it are not'); for (const row of all(p, '.t-pick')) { assert.equal([...row.children].filter(b => b.classList.contains('on')).length, 1, 'one answer is on: ' + row.textContent); const n = row.children.length, of = +row.style.getPropertyValue('--n'); assert.ok(!(n % of), `${n} answers, ${of} in a line`); }
      assert.ok(all(p, '.t-set-play').length === 1 && !all(p, '.t-set-play')[0].children[0].disabled, 'one Play');
    };
    assert.ok(all(p, '.t-setup > .t-ask:not(.t-more)').length <= (all(p, '.t-more-button').length ? 3 : 4)); check(); const levels = all(p, '.t-levels'); assert.ok(levels.length <= 1);
    if (levels.length) { assert.ok(!levels[0].closest('.t-more-asks')); tap(p, levels[0].children[0]); assert.ok(all(p, '.t-levels')[0].children[0].classList.contains('on')); }
    const more = all(p, '.t-more-button')[0]; if (more) { assert.ok(more.querySelector('small').textContent, 'it says how things stand'); tap(p, more); assert.ok(all(p, '.t-more-asks > .t-ask').length > 1, 'Never use more options if there\u2019s only going to be one thing in it (Patrick, January 2, 2027)'); check(); }
    // the computer or people comes first; with people, where; and then only what fits (Patrick, January 1, 2027)
    const S = p.w.GAME.table.who, rows = all(p, '.t-tabs, .t-pick'), says = row => [...row.children].map(b => b.textContent), names = ['bot', 'here', 'online'].filter(k => S[k]), people = () => button(p, /^(People|A person)$/); assert.ok(S && names.length > 1, 'it says who can play'); assert.ok(all(p, '.t-setup > .t-ask')[0].contains(rows[0]));
    if (S.bot) { assert.ok(says(rows[0]).includes('The computer')); assert.ok(!button(p, /^Online$/) && !button(p, /^(Pass and Play|Face to face)$/), 'not asked yet'); tap(p, people()); }
    const here = button(p, /^(Pass and Play|Face to face)$/); assert.equal(!!here, !!S.here); if (here) { tap(p, here); check(); assert.ok(!all(p, '.t-levels').length || /computer/.test(all(p, '.t-setup')[0].textContent), 'levels only where computers fill places'); assert.doesNotMatch(all(p, '.t-set-play')[0].textContent, /online/); }
    if (button(p, /^Online$/)) tap(p, button(p, /^Online$/)); check(); assert.match(all(p, '.t-set-play')[0].textContent, /^Play online/); assert.match(all(p, '.t-setup')[0].textContent, /send a link/); assert.ok(all(p, '.t-setup > .t-ask:not(.t-more)').length <= (all(p, '.t-more-button').length ? 3 : 4));
    tap(p, here || button(p, /^The computer$/)); if (!S.here) check(); else if (S.bot) { assert.ok(people().classList.contains('on')); }
    tap(p, all(p, '.t-set-play > button')[0]); await later(80); assert.ok(p.d.querySelector('.is-table'), 'Play plays'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('set-up page: one thing alone under More options is a box of its own, and two are folded (Mini Roll & Writes, where a game of Wizard Darts has two)', { skip }, async () => {
  for (const [game, more, asks] of [[/Wizard Darts/, 1, /Match/], [/Target Practice/, 0, /Teach me/]]) { const p = await page('mini-roll-writes', {}); try {
    tap(p, button(p, game)); await later(60); assert.equal(all(p, '.t-more-button').length, more, String(game)); assert.equal(all(p, '.t-setup > .t-ask:not(.t-more) .t-ask-q').some(e => asks.test(e.textContent)), !more, 'shown openly when it is alone'); assert.deepEqual(p.errors, []);
  } finally { p.close(); } }
});
test('set-up page: what each answer starts: the computer, people with computers among them, and a choice made before this page asked', { skip }, async () => {
  const play = async (id, kept, words, start = /^(Play|Start the day!|Climb)$/) => { const p = await page(id, kept); try { tap(p, button(p, /^(Custom game|New game)/)); await later(60); for (const w of words) tap(p, typeof w === 'function' ? w(p) : button(p, w)); tap(p, button(p, start)); await later(80); assert.deepEqual(p.errors, []); return p.w.APP.save.players.map(x => x.kind[0]).join(''); } finally { p.close(); } };
  const P = /^(People|A person)$/, H = /^(Pass and Play|Face to face)$/, last = (name, n) => p => p.d.querySelector(`.is-front [data-key="${name}-${n}"]`);
  for (const id of ['gladiators', 'treasures-of-time']) { assert.equal(await play(id, {}, []), 'hbbb', id); assert.equal(await play(id, {}, [P, H]), 'hhbb', id + ': two people, and computers in the other places'); assert.equal(await play(id, {}, [P, H, last('people', 3)]), 'hhhb', id); assert.equal(await play(id, { [`tl2-${id}-look-choices`]: '{"n":3,"people":3,"level":"master"}' }, []), 'hhh', id + ': as it was chosen before'); }
  assert.equal(await play('omg-babies', {}, [P, H, last('people', 3)]), 'hhhb'); assert.equal(await play('omg-babies', {}, [P, H, /^The computer$/]), 'hbbb');
  assert.equal(await play('blockzilla', {}, [last('choice', 4), P, H]), 'hhbb'); assert.equal(await play('blockzilla', {}, [last('choice', 3)]), 'hbb');
  assert.equal(await play('mountaineering', {}, [/^Alone$/]), 'h'); assert.equal(await play('mountaineering', {}, [P, H]), 'hhh'); assert.equal(await play('mountaineering', { 'tl2-mountaineering-look-choices': '{"who":"solo"}' }, []), 'h'); assert.equal(await play('zombie-force-2', {}, [P, H]), 'hhh'); assert.equal(await play('flip-wizard', {}, [P, H]), 'hh');
});
