/* Every button is the engine's (engine/button.js, spec/buttons.md): one set of sizes, one shape. A theme gives it colours, a border and a font, never a size.
   Patrick, January 2, 2027: "the engine should have a default button size for iPhone 14 and for the base iPad. … every single button in the game should be part of the engine."
   Found here: a game's theme (or a page of the engine or the library) that sizes a button itself, and a small button nobody gave a reason for. */
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { ROOT, loadToolkit } = require('./helpers');

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), games = fs.readdirSync(path.join(ROOT, 'games')).filter(g => fs.existsSync(path.join(ROOT, 'games', g, 'theme.js')));
const code = g => fs.readdirSync(path.join(ROOT, 'games', g)).filter(f => /^(table|sheets|home|menu|pieces|game).*\.js$/.test(f)).map(f => read(`games/${g}/${f}`)).join('\n');
// what the game says of its own buttons: table.buttons
const TL = loadToolkit(), B = {};
const said = g => { if (!B[g]) { const s = code(g), i = s.search(/^\s*buttons: \{/m); let d = 0, j = s.indexOf('{', i); if (i < 0) return (B[g] = {}); for (let k = j; ; k++) { if (s[k] === '{') d++; if (s[k] === '}' && !--d) { B[g] = Function('return ' + s.slice(j, k + 1))(); break; } } } return B[g]; };
const list = o => (Array.isArray(o) ? o : Object.keys(o || {}));
// the looks its buttons have: the ones it names, and the ones it gives a t.button
const NOT = new Set(['on', 'off', 'can', 'sel', 'done', 'open', 'next', 'lock', 'small', 'foe', 'me', 'mine', 'up', 'down', 'red', 'green', 'blue']);
const COMMON = ['btn', 'tbtn', 'bigbtn'];          // (what the games call theirs, also where a helper of the game's own makes them)
const looks = g => { const b = said(g), out = new Set([...COMMON, ...list(b.main), ...list(b.small), ...list(b.cards)]); for (const m of code(g).matchAll(/\bt\.(?:button|link)\((?:[^\n]{0,120}?)look: (?:cls\()?'([^']+)'/g)) for (const w of m[1].split(' ')) if (w && !NOT.has(w)) out.add(w); for (const p of list(b.pieces)) out.delete(p); return out; };

const SIZE = /(?:^|;)\s*((?:min-|max-)?(?:height|width|block-size|inline-size)|padding(?:-\w+)*|border-radius|font-size|line-height|font|aspect-ratio|zoom)\s*:/;
const plain = css => css.replace(/\/\*[\s\S]*?\*\//g, ''), rules = css => [...plain(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => [m[1].trim(), m[2]]);
// the part of a selector that is styled, without what it only asks about: :not(…), :has(…)
const last = sel => { let s = sel, p; do { p = s; s = s.replace(/:(?:not|has|nth-[\w-]+)\([^()]*\)/g, ''); } while (s !== p); return s.replace(/:(?:where|is)\(([^()]*)\)/g, ' $1').split(/[\s>+~]+/).filter(Boolean).pop() || ''; };
const sized = (g, css, look, pieces) => { const bad = [];
  for (const [sel, body] of rules(css)) { const m = SIZE.exec(body); if (!m) continue;
    for (const one of sel.split(/,(?![^(]*\))/).map(x => x.trim())) { const l = last(one), c = [...l.matchAll(/\.([\w-]+)/g)].map(x => x[1]); if (/::|:(before|after)/.test(one) || !c.length || c.some(x => pieces.has(x) || x === 'hand' || (/^t-/.test(x) && x !== 't-button' && x !== 't-btn'))) continue;          // (a card, a title, a face: not a button)
     
      if (c.some(x => x === 't-button' || x === 't-btn' || look.has(x))) bad.push(`${g}: ${one} sets ${m[1]}`); } }
  return bad; };
// what a theme may not give a button any more: a font, a weight, spaced or capital letters, a shadow on its words, a raised edge (0 5px 0). A rule that is for other things too is left alone
const split = v => v.split(/,(?![^(]*\))/).map(x => x.trim()), HARD = /^(inset )?0 -?\d+px 0(px)?( -?\d+px)? (?!\d)/;
const LOOK = /^(font-weight|font-family|font-style|letter-spacing|text-transform|text-shadow|border-width)$/;
const isButton = (one, look, pieces) => { const l = last(one), c = [...l.matchAll(/\.([\w-]+)/g)].map(x => x[1]); return !/::|:(before|after)/.test(one) && c.length > 0 && !c.some(x => pieces.has(x) || x === 'hand' || (/^t-/.test(x) && x !== 't-button' && x !== 't-btn')) && c.some(x => x === 't-button' || x === 't-btn' || look.has(x)); };
const dressed = (g, css, look, pieces) => rules(css).filter(([sel]) => split(sel).every(one => isButton(one, look, pieces))).flatMap(([sel, body]) => body.split(';').map(d => d.split(':').map(x => x.trim())).filter(([k, v]) => LOOK.test(k) || (k === 'box-shadow' && split(v || '').some(x => HARD.test(x)))).map(([k]) => `${g}: ${sel} sets ${k}`));
const pieces = g => new Set([...list(said(g).pieces), ...TL_OWN]), TL_OWN = ['t-level', 't-who', 't-tip', 't-more-button', 't-menu-btn', 't-corner'];

test('a theme never sizes a button: colours, border and font only', () => {
  assert.deepEqual(games.flatMap(g => sized(g, read(`games/${g}/theme.js`), looks(g), pieces(g))), [], 'the size is the engine’s (spec/buttons.md). What is a piece and not a button is named in table.buttons.pieces, with what it is');
  const is = (css, n) => assert.equal(sized('x', css, new Set(['go']), new Set(['card'])).length, n, css);
  is('.go { padding: 4px; }', 1); is('.t-button { color: red; font-size: 12px; }', 1); is('.row > .go:active { min-height: 70px; }', 1); is('.a, .b .go { border-radius: 4px; }', 1); is('@media (max-width: 4px) { .go { height: 4px; } }', 1);
  is('.go { color: red; border-width: 2px; }', 0); is('.go b { font-size: 12px; }', 0); is('.t-button.card { height: 90px; }', 0); is('.foot:has(.go) { padding: 4px; }', 0); is('.go::before { height: 4px; }', 0);
});

test('a theme never gives a button a font or a raised edge: one look everywhere, flat like the menu button (Patrick, January 2, 2027: "Size, shape, formatting, font, coloring, all these things")', () => {
  assert.deepEqual(games.flatMap(g => dressed(g, read(`games/${g}/theme.js`), looks(g), pieces(g))), [], 'the look is the engine’s (spec/buttons.md)');
  const is = (css, n) => assert.equal(dressed('x', css, new Set(['go']), new Set(['card'])).length, n, css);
  is('.go { font-weight: 400; }', 1); is('.go { box-shadow: 0 5px 0 #000, 0 9px 9px #000; }', 1); is('.go { color: red; box-shadow: 0 0 20px gold; }', 0); is('.go.card { box-shadow: 0 5px 0 #000; }', 0); is('.go, .other { font-weight: 400; }', 0);
});

test('a small button, a choice as a card and a piece that is pressed each say why', () => {
  for (const g of games) { const b = said(g), c = code(g);
    for (const k of Object.keys(b)) assert.ok(['main', 'small', 'cards', 'pieces'].includes(k), `${g}: table.buttons.${k} is nothing`);
    for (const k of ['small', 'cards', 'pieces']) for (const [look, why] of Object.entries(b[k] || {})) assert.ok(typeof why === 'string' && why.split(' ').length >= (k === 'small' ? 6 : 3), `${g}: ${k} ${look}: say why, in words`);
    for (const look of [...list(b.main), ...list(b.small), ...list(b.cards), ...list(b.pieces)]) assert.ok(new RegExp(`(?<![\\w-])${look}(?![\\w-])`).test(c.replace(/^\s*buttons: \{.*$/m, '')), `${g}: no button looks like ${look} any more: take it out of table.buttons`);
    assert.ok(!/size: 'small'/.test(c), `${g}: a small button is named in table.buttons.small, with its reason`); }
});

test('the sizes: 72 and 60 on an iPad, 56 and 48 on a phone, never under 44', () => {
  const px = (name, w, h) => { const m = new RegExp(`${name}: clamp\\((\\d+)px, ([\\d.]+)vmin, (\\d+)px\\)`).exec(TL.button.size), v = Math.min(w, h) * m[2] / 100; return Math.round(Math.max(+m[1], Math.min(+m[3], v))); };
  for (const [w, h, main, std, small] of [[820, 1180, 72, 60, 50], [1180, 820, 72, 60, 50], [390, 844, 56, 48, 44], [844, 390, 56, 48, 44], [320, 568, 56, 48, 44]]) assert.deepEqual([px('--btn-main', w, h), px('--btn', w, h), px('--btn-small', w, h)], [main, std, small], `${w} by ${h}`);
});

test('which button is which: by the words of its look, and what closes a pop-up is never the main one', () => {
  const t = { buttons: { main: ['go'], small: { mini: 'there is no room for more' }, cards: { mode: 'a way to play' }, pieces: { card: 'a card' } } }, k = (look, o) => TL.button.kind(Object.assign({ look }, o), t);
  assert.deepEqual([k('btn go'), k('btn'), k('btn mini'), k('mode'), k('card go'), k('go', { close: true }), k('btn', { size: 'main' }), k('', { cls: 't-level' })], ['main', 'std', 'small', 'card', '', 'std', 'main', '']);
  assert.ok(TL.button.sign({ text: '+' }) && !TL.button.sign({ text: '7' }) && !TL.button.sign({ text: 'OK' }));
});

test('the engine’s own pages and the library take their buttons from TL.button too', () => {
  for (const f of ['engine/scene.js', 'engine/shell.js', 'engine/table.js', 'engine/trouble.js', 'engine/saves.js', 'engine/achievements.js', 'engine/tabletop.js', 'engine/offline/menu.js', 'engine/offline/profiles-shelf.js', 'engine/offline/sync-panel.js'])
    assert.ok(/TL\.button\.(css|size)|button\.css\(|--btn\b/.test(read(f)), `${f}: its buttons have a size of their own`);
});
