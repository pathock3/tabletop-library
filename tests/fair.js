// Which games can be played computer against computer, and how (tools/balance.js, tests/balance.test.js; SPEC 3.10).
//   plan(id) loads the game the way its page does and returns { id, title, G, TL, seats: { min, max, usual }, levels, names,
//            same, variants, note, run(options), climb(options), ladder(options) }, or { id, title, cannot: 'why, in plain words' }.
// A game whose seats the engine's computer players can fill (TL.defineGame's bots or score, two seats or more) needs nothing
// of its own. A game that runs its computer players inside its own rules says how in its folder, in tests/balance.js:
//   module.exports = {
//     seats: { min, max, usual },      how many can play, and how many usually do
//     levels: ['easy', 'hard'],        weakest first; one name when they all play alike
//     same: 'skilled',                 the level everybody plays at when turn order is tested (the middle one if left out)
//     variants: { darts: 'Wizard Darts' },   kinds of game to test apart, if there are any
//     note: '…',                       anything that changes what the numbers mean
//     play(get, { seed, seats, lineup, random, variant })   one whole game; get('Engine') is a script's global. Returns
//                                      { winners: [seats], steps, order: [seats in turn order], has: [[what a seat held]] }, or null if it never ended
//   };
// or module.exports = { cannot: 'why' }.
const fs = require('fs'), path = require('path'), vm = require('vm');
const { ROOT, read, loadToolkit } = require('./helpers');
const { GAMES, world } = require('./pages');

const LEVELS = ['easy', 'medium', 'hard'];
function sample(id) {          // a game that is not on the shelf: the template
  const TL = loadToolkit(), dir = 'tests/samples/' + id + '/', html = read(dir + 'index.html');
  for (const m of html.matchAll(/<script src="([^"]+\.js)"><\/script>/g)) if (!/engine\/all/.test(m[1])) vm.runInThisContext(read(dir + m[1]), { filename: dir + m[1] });
  return { TL, G: vm.runInThisContext(/TL\.run\((\w+)/.exec(html)[1]) };
}
function load(id) {
  if (!GAMES.includes(id)) return sample(id);
  const w = world(id); vm.runInContext(read('engine/testing.js'), w.box, { filename: 'engine/testing.js' });
  return { TL: w.TL, G: w.G, get: name => vm.runInContext(name, w.box) };
}
function plan(id) {
  const { TL, G, get } = load(id), file = path.join(ROOT, 'games', id, 'tests/balance.js');
  const own = fs.existsSync(file) ? require(file) : null, base = { id, title: G.title || id, G, TL, get };
  if (own && own.cannot) return Object.assign(base, { cannot: own.cannot });
  if (!own) {
    // a script of computer players the engine knows nothing about: say so, rather than call the game untestable
    if (get && get('typeof Bots !== "undefined" || typeof AI !== "undefined"') && !G.bots) return Object.assign(base, { missing: true, cannot: `it runs its own computer players, so it needs games/${id}/tests/balance.js (tests/fair.js says how)` });
    if (G.seats.max < 2) return Object.assign(base, { cannot: 'it is a game for one player with no computer players' });
    if (!G.bots && !G.score) return Object.assign(base, { cannot: 'it has no computer players that choose their moves' });
  }
  const named = Object.fromEntries((G.levels || []).map(l => [l.id, l.name]));
  const p = own || { seats: { min: Math.max(2, G.seats.min), max: G.seats.max }, levels: G.bots ? (G.levels ? G.levels.map(l => l.id) : LEVELS).filter(l => G.bots[l]) : LEVELS };          // (a game's own levels, weakest first)
  const usual = p.seats.usual || Math.max(p.seats.min, Math.min(p.seats.max, 4)), same = p.same || p.levels[Math.floor((p.levels.length - 1) / 2)];
  const climb = o => TL.climb(G, Object.assign({ seats: usual }, o, { seats: o.seats || usual }, own ? { play: x => own.play(get, x) } : {}));          // (a beginner against each level: spec/rivals.md)
  // every level against the one below it, in a game of one's own; a game with kinds of its own (variants): in each
  const ladder = o => {
    const chance = Math.random, kinds = p.variants ? Object.keys(p.variants).filter(k => !(p.solo || []).includes(k)) : [undefined], list = kinds.map(variant => {
      const play = own && (x => { Math.random = () => x.random.next(); return own.play(get, Object.assign({ variant }, x)); });
      try { return TL.ladder(G, Object.assign({ levels: p.levels, names: Object.assign(Object.fromEntries(((TL.rivals || {}).LEVELS || []).map(l => [l.id, l.name])), named), title: base.title + (variant ? ', ' + p.variants[variant] : '') }, o, { seats: o.seats || usual }, play ? { play } : {})); } finally { Math.random = chance; }
    });
    return { ok: list.every(r => r.ok), rows: list.flatMap(r => r.rows), text: list.map(r => r.text).join('\n') };
  };
  const run = o => {
    const seats = o.seats || usual; if (seats < p.seats.min || seats > p.seats.max) throw new Error(`${base.title} is for ${p.seats.min} to ${p.seats.max} players`);
    for (const l of o.levels || []) if (!p.levels.includes(l)) throw new Error(`${base.title} has no level called ${l}: ${p.levels.join(', ')}`);
    const play = own && (x => { Math.random = () => x.random.next(); return own.play(get, Object.assign({ variant: o.variant }, x)); });          // (some computer players use Math.random: the same every time here)
    const chance = Math.random, title = base.title + (o.variant ? ', ' + p.variants[o.variant] : '');
    try { return TL.balance(G, Object.assign({ levelNames: own ? {} : named, title }, o, { seats, levels: o.levels || [same] }, play ? { play } : {})); } finally { Math.random = chance; }
  };
  return Object.assign(base, { seats: { min: p.seats.min, max: p.seats.max, usual }, levels: p.levels, names: named, same, variants: p.variants || null, note: p.note || '', run, climb, ladder });
}
module.exports = { plan, GAMES };
