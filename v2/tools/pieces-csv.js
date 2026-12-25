#!/usr/bin/env node
// Writes a v2 game's pieces.csv (SPEC 3.8) from its pieces.js:   node v2/tools/pieces-csv.js <game id>
// The sheet is made from the game's own data, so after a change to the game's cards or tiles, run this to bring the sheet in line
// (the game's tests fail until the two agree). It loads the page's rule scripts the way the tests do.
const fs = require('fs');
const path = require('path');
const { ROOT, read, scriptsOf, loadToolkit } = require('../tests/helpers');
const vm = require('vm');
const id = process.argv[2];
if (!id) { console.error('usage: node v2/tools/pieces-csv.js <game id>'); process.exit(1); }
loadToolkit();
const dir = path.join(ROOT, 'v2', 'games', id);
const s = scriptsOf(read(`v2/games/${id}/index.html`));
const RULES = ['data', 'engine', 'bots', 'campaign', 'dig', 'board', 'run', 'ai'];          // every rule script a game's pieces may read (never the screen)
for (const r of RULES) if (r in s) vm.runInThisContext(s[r], { filename: `v2/games/${id}/index.html#${r}` });
// a game whose scripts are files of their own: the ones the page loads before pieces.js
const files = [...read(`v2/games/${id}/index.html`).matchAll(/<script src="([\w.-]+\.js)"/g)].map(m => m[1]);
for (const f of files.slice(0, Math.max(0, files.indexOf('pieces.js')))) vm.runInThisContext(read(`v2/games/${id}/${f}`), { filename: `v2/games/${id}/${f}` });
const code = read(`v2/games/${id}/pieces.js`);
const name = (/^const (\w+Pieces) =/m.exec(code) || [])[1];
if (!name) throw new Error(id + ': pieces.js defines no const ...Pieces');
const P = vm.runInThisContext(code + '\n' + name, { filename: `v2/games/${id}/pieces.js` });
fs.writeFileSync(path.join(dir, 'pieces.csv'), P.csv);
console.log('wrote', path.relative(ROOT, path.join(dir, 'pieces.csv')), '(' + (P.csv.trim().split('\n').length - 1) + ' rows)');
