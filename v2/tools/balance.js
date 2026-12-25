#!/usr/bin/env node
// Plays a v2 game computer against computer and says whether it is fair (SPEC 3.10):
//   node v2/tools/balance.js <game id | crazy-eights> [--games 200] [--seats 3] [--levels hard,easy] [--seed 1]
//   add --option coins --values 2,3,5 to try each value of a setup choice (game.options) and compare
// Seat order, levels and game length come back as a short report. Nothing is written anywhere.
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const { ROOT, read, loadToolkit } = require('../tests/helpers');
const args = process.argv.slice(2), id = args[0];
if (!id) { console.error('usage: node v2/tools/balance.js <game id | crazy-eights> [--games N] [--seats N] [--levels a,b] [--seed N]'); process.exit(1); }
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };
const TL = loadToolkit();
const dir = id === 'crazy-eights' ? path.join('v2', 'tests', 'samples', id) : path.join('v2', 'games', id);
const page = read(path.join(dir, 'index.html'));
const name = (/TL\.run\((\w+)/.exec(page) || [])[1];
if (!name) { console.error(id + ': this page does not start with TL.run, so it is not built on the engine yet'); process.exit(1); }
if (fs.existsSync(path.join(ROOT, dir, 'pieces.js'))) vm.runInThisContext(read(path.join(dir, 'pieces.js')), { filename: path.join(dir, 'pieces.js') });
vm.runInThisContext(read(path.join(dir, 'game.js')), { filename: path.join(dir, 'game.js') });
const G = vm.runInThisContext(name);
const common = { games: Number(opt('games')) || 200, seats: Number(opt('seats')) || undefined, levels: opt('levels') ? opt('levels').split(',') : undefined, seed: Number(opt('seed')) || 1 };
if (opt('option')) console.log(TL.balanceSweep(G, Object.assign(common, { option: opt('option'), values: (opt('values') || '').split(',').map(v => (isNaN(v) ? v : Number(v))) })).text);
else console.log(TL.balance(G, common).text);
