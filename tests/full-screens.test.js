/* A moment that fills the screen (a win, a loss, a draw, the end of a round, a battle) lies on the engine's solid background: t.full in engine/scene-win.js, spec/full-screens.md.
   Patrick, January 1, 2027: "We made that victory screen not transparent. But the same problem exists in another game. Update it in the engine, and ensure any game with a similar screen uses the engine."
   Found here: a game's theme that lays a see-through background of its own over the whole table. What may: the shades behind pop-ups, each named below with what it is. */
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { ROOT } = require('./helpers'), { world } = require('./pages');

// what may be see-through: pop-ups, which are closed again with the game behind them unchanged, and pieces that fill something smaller than the screen. Never a result
const ALLOWED = {
  'advanced-counting': { '.over': 'the shade behind the rules and the settings', '.drop': 'behind the menu' },
  'dig-dig-boom': { '.zoom': 'one card, looked at closely', '.gmenu-back': 'behind the menu', '.mnote-back': 'a note on a Monster', '.ownedback': 'the cards you own', '.duelmenuback': 'behind the menu of two at one screen', '.tipcatch': 'catches the tap that closes a tip', '.bcrown': 'a piece: the Crown on a space' },
  'fossil-frenzy': { '.backdrop': 'behind the menu', '.tipback': 'behind a tip' },
  'one-more': { '.flash': 'a bomb goes off: gone in under a second' },
  'pokemon-roll': { '.sheet': 'a question or a choice', '.oakov': 'Professor Oak talks', '.mark': 'a piece: the caught mark on a card' },
  'stackjack': { '.sheet': 'behind a pop-up' }, 'this-means-war': { '.sheet': 'a question in the middle of a war' },
  'thrift-shop': { '.invitepanel': 'the invites, pulled over the clothes' }
};
const plain = css => css.replace(/\/\*[\s\S]*?\*\//g, ''), rules = css => [...plain(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => [m[1].trim(), m[2]]);
// a colour one can see through
const alpha = s => [...s.matchAll(/rgba?\([^()]*?[,/]\s*(0?\.\d+|0|\d+%)\s*\)|#[\da-f]{6}([\da-f]{2})\b|#[\da-f]{3}([\da-f])\b(?![\da-f])/gi)].some(m => (m[1] !== undefined && /rgba|\//.test(m[0]) ? (m[1].endsWith('%') ? parseFloat(m[1]) / 100 : +m[1]) : m[2] ? parseInt(m[2], 16) / 255 : m[3] ? parseInt(m[3], 16) / 15 : 1) < 1);
const covers = b => /(^|;)\s*inset:\s*0\s*(;|$)/.test(b) && !/pointer-events:\s*none/.test(b);
const games = fs.readdirSync(path.join(ROOT, 'games')).filter(g => fs.existsSync(path.join(ROOT, 'games', g, 'theme.js')));
// the theme's text as the page gets it
const theme = g => fs.readFileSync(path.join(ROOT, 'games', g, 'theme.js'), 'utf8');

const own = (g, css) => { const may = Object.keys(ALLOWED[g] || {}), bad = [], look = new Map();
  for (const [sel, body] of rules(css)) for (const one of sel.split(',').map(s => s.trim())) { if (/::|^@|%$|^from$|^to$/.test(one)) continue; const last = one.split(/[\s>+~]+/).pop(); if (covers(body) && last[0] === '.') look.set(last, true); }
  for (const [sel, body] of rules(css)) { const bg = /background(?:-color|-image)?:\s*([^;]+)/.exec(body); if (!bg || !alpha(bg[1])) continue;
    for (const one of sel.split(',').map(s => s.trim())) { if (/::|t-shade|t-root|^@/.test(one)) continue; const last = one.split(/[\s>+~]+/).pop(); if (last[0] === '.' && (look.has(last) || covers(body)) && !may.includes(last)) bad.push(`${g}: ${one}`); } }
  return bad; };

test('no game lays a see-through screen of its own over the table', () => {
  assert.deepEqual(games.flatMap(g => own(g, theme(g))), [], 'use t.full (spec/full-screens.md). A pop-up that is closed again, or a piece, is named in ALLOWED with what it is');
  for (const g of Object.keys(ALLOWED)) for (const c of Object.keys(ALLOWED[g])) assert.ok(theme(g).includes(c), `${g}: ${c} is gone: take it out of ALLOWED`);
  assert.deepEqual(own('x', '.end { position: absolute; inset: 0; background: rgba(0,0,0,.8); }'), ['x: .end']); assert.deepEqual(own('x', '.end, .more { inset: 0; } .end { background: linear-gradient(#000, #000c); }'), ['x: .end']);
  assert.deepEqual(own('x', '.end { inset: 0; background: #000; } .glow { inset: 0; pointer-events: none; background: #0008; }'), []);
});

test('the engine’s screen is solid, and its background is not the games’ to change', () => {
  for (const g of games) { assert.ok(!/\.t-full\b/.test(theme(g)), `${g}: .t-full is the engine's; what a game wants goes on a class of its own`); assert.ok(!/\.t-win(-back)?\b/.test(theme(g)), `${g}: the win is the engine's (table.back: its colour)`); }
  const W = world().TL.scene.win, css = W.css; assert.match(css, /\.t-full \{[^}]*inset: 0;[^}]*opacity: 1 !important;[^}]*background: [^;]+ !important/); assert.ok(!alpha(/\.t-full \{([^}]*)\}/.exec(css)[1]));
  const [middle, edge] = W.shade('#7a180a'); assert.match(middle, /^hsl\(8 \d+% 31%\)$/); assert.match(edge, /^hsl\(8 \d+% 9%\)$/); assert.throws(() => W.shade('rgba(0,0,0,.5)'), /#rrggbb/);          // (a see-through colour is not one)
});
