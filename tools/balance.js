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
//   --option coins --values 2,3,5    each value of a setup choice (game.options), for a game on the engine's own computer players
// How a game is loaded and played is in tests/fair.js. Nothing is written anywhere.
const { plan, GAMES } = require('../tests/fair');
const args = process.argv.slice(2), id = args[0], usage = 'usage: node tools/balance.js <game id | crazy-eights | --all> [--games N] [--seconds N] [--seats N] [--levels a,b] [--variant name] [--climb] [--seed N]\ngames: ' + GAMES.join(', ');
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };
if (!id || (id !== '--all' && id !== 'crazy-eights' && !GAMES.includes(id))) { console.error(usage); process.exit(1); }
const one = x => {
  const p = plan(x);
  if (p.cannot) { console.log(`${p.title} can't be tested: ${p.cannot}.\n`); return; }
  const o = { games: Number(opt('games')) || 400, maxMs: 1000 * (Number(opt('seconds')) || 60), seats: Number(opt('seats')) || undefined, seed: Number(opt('seed')) || 1 };
  if (opt('option')) return console.log(p.TL.balanceSweep(p.G, Object.assign(o, { seats: o.seats || p.seats.usual, option: opt('option'), values: (opt('values') || '').split(',').map(v => (isNaN(v) ? v : Number(v))) })).text + '\n');
  if (args.includes('--climb')) return console.log(p.climb(o).text + '\n');
  const tests = opt('levels') ? [opt('levels').split(',')] : p.levels.length > 1 ? [[p.same], p.levels] : [[p.same]];
  for (const variant of opt('variant') ? [opt('variant')] : p.variants ? Object.keys(p.variants) : [undefined]) for (const levels of tests) console.log(p.run(Object.assign({}, o, { variant, levels })).text + '\n');
  if (p.note) console.log('About these numbers: ' + p.note + '\n');
};
try { (id === '--all' ? GAMES : [id]).forEach(one); } catch (e) { console.error(e.message); process.exit(1); }
