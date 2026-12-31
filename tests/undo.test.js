// What Undo may not take back is each game's own word (undoStops, engine/core.js). Here every game is played for a while and asked about each step: its
// answer must never break (the page would take that for "may be taken back"), and a few steps that must stand do.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GAMES, world } = require('./pages');

const OPTIONS = { stackjack: { seats: [{ kind: 'human', name: 'You' }, { kind: 'ai', level: 'medium' }] }, kingslayer: { houses: 4, level: 'normal' }, 'pokemon-roll': { ai: 'normal', starter: 'charmander' } };
function play(id, steps, seed = 3) {
  const { TL, G } = world(id), n = id === 'kingslayer' ? 4 : Math.max(1, G.seats.min), out = [];
  let s = TL.newGame(G, { seed, seats: n, players: Array.from({ length: n }, (_, i) => ({ kind: i ? 'bot' : 'human', level: 'easy', name: 'P' + i })), options: OPTIONS[id] || {} }), a = seed;
  for (let k = 0; k < steps && !G.isOver(s); k++) {
    const seat = TL.active(G, s)[0]; if (seat === undefined) break; const ms = TL.legalMoves(G, s, seat); if (!ms.length) break; a = (a * 16807) % 2147483647;
    const mv = ms[a % ms.length], r = TL.apply(G, s, seat, mv); if (!r.ok) continue;
    out.push({ mv, before: s, stop: G.undoStops(s, r.state, () => false), after: r.state }); s = r.state;
  }
  return out;
}
test('undoStops: every game answers for every step, with true, false or words', () => {
  for (const id of GAMES.filter(g => g !== 'dig-dig-boom')) { const l = play(id, 120); assert.ok(l.length > 5, id + ': ' + l.length + ' steps'); for (const x of l) assert.ok(['boolean', 'string', 'undefined'].includes(typeof x.stop) || x.stop === null, id + ' ' + JSON.stringify(x.mv) + ': ' + x.stop); }
});
test('undoStops: a card drawn, a look at the shelves and a computer player\'s move stand; what only you chose may be taken back', () => {
  const kinds = (id, steps, seeds = [3]) => { const m = {}; for (const x of seeds.flatMap(n => play(id, steps, n))) { const k = (x.mv.args && x.mv.args.a && (x.mv.args.a.type || x.mv.args.a.t)) || (x.mv.args && x.mv.args.id) || x.mv.move; (m[k] = m[k] || new Set()).add(x.stop); } return m; }, only = (m, k, v) => assert.deepEqual([...(m[k] || [])], [v], k);
  const thrift = kinds('thrift-shop', 150); only(thrift, 'take', true); only(thrift, 'place', false);
  const omg = kinds('omg-babies', 150, [1, 2, 3, 4, 5, 6]);          // (several games, so that each kind of tap comes up, whatever the dice do)
  only(omg, 'toAfternoon', true); only(omg, 'daycare', false);
  const war = play('this-means-war', 150), mine = war.filter(x => x.mv.args.a.type === 'deploy'); assert.ok(mine.some(x => x.stop === 'played') && mine.some(x => x.stop === false), 'the computer\'s units stand, yours may be taken back');
  const jack = play('stackjack', 120), left = x => x.g.pl.reduce((n, p) => n + p.deck.length, 0); assert.ok(jack.some(x => x.stop === 'played')); for (const x of jack) if (left(x.after) < left(x.before)) assert.ok(x.stop, 'a card drawn');
});
