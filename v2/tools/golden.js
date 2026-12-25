#!/usr/bin/env node
// Records a game's whole test games again after a rule change Patrick asked for (v2/tests/golden.js says how they are used):
//   node v2/tools/golden.js <game id> [more ids]      or   --all
const path = require('path');
const fs = require('fs');
const { spawnSync } = require('child_process');
const root = path.join(__dirname, '..', '..'), all = fs.readdirSync(path.join(root, 'v2', 'games'));
const ids = process.argv.includes('--all') ? all : process.argv.slice(2);
if (!ids.length || ids.some(id => !all.includes(id))) { console.error('usage: node v2/tools/golden.js <game id> | --all\ngames: ' + all.join(', ')); process.exit(1); }
let bad = 0;
for (const id of ids) {
  const r = spawnSync('node', ['--test', '--test-name-pattern', 'recorded games', path.join('v2', 'games', id, 'tests', 'v2.test.js')], { cwd: root, encoding: 'utf8', env: Object.assign({}, process.env, { GOLDEN: 'write' }) });
  if (r.status) { bad++; console.error(r.stdout + r.stderr); } else console.log(id + ': recorded');
}
process.exit(bad ? 1 : 0);
