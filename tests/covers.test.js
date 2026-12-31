// The boxes on the shelf (docs/box-art.md): every game has one that a browser can show, with its own title, and no two
// name a colour alike. Whether a picture matches its drawing is checked where opentype.js is at hand (TL_NODE_DEPS).
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { ROOT, read } = require('./helpers');
const C = require('../tools/covers.js');

const page = read('index.html'), LIBRARY = new Function(/<script id="data">([\s\S]*?)<\/script>/.exec(page)[1] + '; return LIBRARY;')();
const named = [...page.matchAll(/<script src="covers\/([\w-]+)\.js"><\/script>/g)].map(m => m[1]);
const files = fs.readdirSync(path.join(ROOT, 'covers')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));

test('covers: each is on the shelf, has its drawing, and belongs to a game whose old picture is gone', () => {
  assert.deepEqual(named.slice().sort(), files.slice().sort(), 'the script lines in index.html');
  assert.deepEqual(C.ids().sort(), files.slice().sort(), 'covers/drawings');
  for (const id of files) { const g = LIBRARY.games.find(x => x.id === id); assert.ok(g, id); assert.ok(!('art' in g), id + ' still names a picture in ART'); }
  for (const g of LIBRARY.games) assert.ok(files.includes(g.id) || new RegExp(`^    '?${g.art}'?: \\(\\) =>`, 'm').test(page), g.id + ' has no box');
});

test('covers: a browser can show every one, with the title as the shelf spells it', () => {
  const seen = new Map();
  for (const id of files) {
    const svg = C.svgOf(id); assert.deepEqual(C.faults(svg), [], id);
    assert.equal(/aria-label="([^"]*)"/.exec(svg)[1].replace(/&amp;/g, '&'), LIBRARY.games.find(g => g.id === id).title);
    for (const [, n] of svg.matchAll(/ id="([^"]+)"/g)) { assert.ok(!seen.has(n), `${id} and ${seen.get(n)} both name something ${n}`); seen.set(n, id); }
  }
  const box = s => `<svg viewBox="0 0 300 380" role="img" aria-label="x">${s}</svg>`;
  assert.deepEqual(C.faults(box('<path d="M0 0"/>')), []);
  for (const s of ['<path d="" d=""/>', '<g>', '<use href="#x"/>', '<path d="MNaN"/>', '<p', '</g>']) assert.ok(C.faults(box(s)).length, s);
});

test('covers: each picture is what its drawing gives', t => {
  if (!process.env.TL_NODE_DEPS || !fs.existsSync(path.join(process.env.TL_NODE_DEPS, 'node_modules/opentype.js'))) return t.skip('no opentype.js');
  for (const id of files) assert.equal(read(`covers/${id}.js`), C.fileOf(id, require('../covers/drawings/' + id + '.js')), id);
});
