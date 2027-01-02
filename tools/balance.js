#!/usr/bin/env node
// Plays the games computer against computer and says whether they are fair (SPEC 3.10):
//   node tools/balance.js <game id | crazy-eights | --all>
// Without more, each game gets two tests at its usual number of players: everybody at the same level (does turn order
// matter?), then the levels against each other, shifted a seat every game (does a stronger level win more?).
//   --games 400        games in each test       --seconds 60    or stop each test after this long (the report says how many it played)
//   --seats 3          another number of players    --seed 1
//   --levels hard,easy only this test, with these levels round the table
//   --variant darts    one kind of game, where a game has several
//   --climb            a beginner against each rival of the campaign, or against a table of each level, for a game on the library's levels (spec/rivals.md): are the steps even?
//   --climb --good     the same for somebody who plays well (level 4, or half-way between the last two of three)
//   --ladder           does every level beat the one below it, in a game of one's own? Only as many games as it takes to be sure; --games 4000 and --seconds 60 at most for each step. With --all every game, several at
//                      once, and it ends with an error when a level doesn't: the Saturday checkup runs this (spec/testing.md)
//   --option coins --values 2,3,5    each value of a setup choice (game.options), for a game on the engine's own computer players
// How a game is loaded and played is in tests/fair.js. Nothing is written anywhere.
const { plan, GAMES } = require('../tests/fair');
const args = process.argv.slice(2), id = args[0], usage = 'usage: node tools/balance.js <game id | crazy-eights | --all> [--games N] [--seconds N] [--seats N] [--levels a,b] [--variant name] [--climb [--good]] [--ladder] [--seed N]\ngames: ' + GAMES.join(', ');
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };
if (!id || (id !== '--all' && id !== 'crazy-eights' && !GAMES.includes(id))) { console.error(usage); process.exit(1); }
const one = x => {
  const p = plan(x);
  if (p.cannot) { console.log(`${p.title} can't be tested: ${p.cannot}.\n`); return; }
  const o = { games: Number(opt('games')) || 400, maxMs: 1000 * (Number(opt('seconds')) || 60), seats: Number(opt('seats')) || undefined, seed: Number(opt('seed')) || 1 };
  if (opt('option')) return console.log(p.TL.balanceSweep(p.G, Object.assign(o, { seats: o.seats || p.seats.usual, option: opt('option'), values: (opt('values') || '').split(',').map(v => (isNaN(v) ? v : Number(v))) })).text + '\n');
  if (args.includes('--climb')) return console.log(p.climb(args.includes('--good') ? Object.assign(o, { as: 'good' }) : o).text + '\n');
  if (args.includes('--ladder')) { if (p.levels.length < 2) return console.log(`${p.title}: its computer players have one level.`); const r = p.ladder(Object.assign(o, { games: Number(opt('games')) || undefined })); if (!r.ok) process.exitCode = 1; return console.log(r.text); }
  const tests = opt('levels') ? [opt('levels').split(',')] : p.levels.length > 1 ? [[p.same], p.levels] : [[p.same]];
  for (const variant of opt('variant') ? [opt('variant')] : p.variants ? Object.keys(p.variants) : [undefined]) for (const levels of tests) console.log(p.run(Object.assign({}, o, { variant, levels })).text + '\n');
  if (p.note) console.log('About these numbers: ' + p.note + '\n');
};
if (id === '--all' && args.includes('--ladder')) {          // each game in a process of its own, as many at once as there are processors; the slow ones first
  const { spawn } = require('child_process'), todo = GAMES.slice().sort((a, b) => (b === 'dig-dig-boom') - (a === 'dig-dig-boom') || (b === 'this-means-war') - (a === 'this-means-war'));
  const next = () => { const g = todo.shift(); if (!g) return; let out = ''; const c = spawn(process.execPath, [__filename, g, ...args.slice(1)]); c.stdout.on('data', d => { out += d; }); c.stderr.on('data', d => { out += d; }); c.on('close', code => { if (code) process.exitCode = 1; console.log(out.trim()); next(); }); };
  for (let i = 0; i < Math.max(1, require('os').cpus().length); i++) next();
} else try { (id === '--all' ? GAMES : [id]).forEach(one); } catch (e) { console.error(e.message); process.exit(1); }
