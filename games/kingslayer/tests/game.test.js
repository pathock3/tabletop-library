// Kingslayer on the engine: whole recorded games, its pieces, and online seats.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'bots', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`games/kingslayer/${f}.js`), { filename: `games/kingslayer/${f}.js` });
const { KingslayerGame: G, KingslayerPieces: P } = vm.runInThisContext('({ KingslayerGame, KingslayerPieces })');



test('the pieces: every card and token drawn, and pieces.csv matches', () => {
  assert.deepEqual(piecesProblems('kingslayer', G, P), []);
});

golden('kingslayer', G, { 'random taps': { seeds: 8, play(seed, note) {
  let s = TL.newGame(G, { seed, options: { houses: 4 + (seed % 7), level: ['casual', 'skilled', 'master'][seed % 3], rules: seed % 4 === 0 ? { winCoins: 6 } : {} } }), k = 0;
  const pick = TL.random({ rng: TL.seedFrom('ks' + seed) });
  note(s);
  for (; k < 3000 && s.g.phase !== 'over'; k++) {
    const ms = G.candidates(s); assert.ok(ms.length, 'seed ' + seed + ' step ' + k + ': something to do (' + s.g.phase + ')');
    const r = TL.apply(G, s, 0, ms[pick.int(0, ms.length - 1)]); if (r.ok) s = r.state;
    note(s, [r.ok, s.g, s.ack]);
  }
  assert.equal(s.g.phase, 'over', 'seed ' + seed + ' finished after ' + k + ' steps');
} } });

test('online: a friend takes over a computer house, plays it from their own seat, and gives it back to the computer', () => {
  const players = [{ kind: 'human', name: 'You' }].concat([2, 3, 4, 5].map(k => ({ kind: 'bot', name: 'House ' + k })));
  let s = TL.newGame(G, { seed: 7, players, options: { houses: 5, level: 'skilled' } });
  assert.deepEqual(G.seatNames(s), s.g.houses.map(h => h.name));
  assert.equal(s.g.phase, 'negotiate'); assert.deepEqual(TL.active(G, s), [0], 'the computer houses have all said their piece');
  let r = TL.apply(G, s, 2, { move: '_seat', args: { seat: 2, person: true, name: 'Ana' } }); assert.ok(r.ok, r.error); s = r.state;
  assert.ok(s.g.houses[2].human);
  assert.equal(TL.apply(G, s, 2, { move: 'act', args: { a: { type: 'beat', seat: 0 } } }).state.g.done.includes(0), false, 'a move is made by its own seat, whatever it says');
  const to = 0, msg = GAME_DATA.ravens[0].id;
  r = TL.apply(G, s, 2, { move: 'act', args: { a: { type: 'raven', to, msg, coins: 0 } } }); assert.ok(r.ok, r.error); s = r.state;
  assert.ok(s.g.msgs.some(m => m.from === 2 && m.to === 0));
  for (let k = 0; k < 20 && s.g.phase === 'negotiate'; k++) for (const seat of [0, 2]) { const x = TL.apply(G, s, seat, { move: 'act', args: { a: { type: 'early' } } }); if (x.ok) s = x.state; }
  assert.equal(s.g.phase, 'vote', 'the vote waits for both people');
  assert.ok(TL.active(G, s).includes(0) && TL.active(G, s).includes(2));
  r = TL.apply(G, s, 0, { move: 'act', args: { a: { type: 'vote', target: 1 } } }); assert.ok(r.ok, r.error); s = r.state;
  assert.ok(!(2 in s.g.votes), 'the friend has not voted yet');
  r = TL.apply(G, s, 2, { move: '_seat', args: { seat: 2, person: false } }); assert.ok(r.ok, r.error); s = r.state;
  assert.equal(s.g.houses[2].human, false); assert.ok(2 in s.g.votes || s.g.phase !== 'vote', 'the computer house voted at once');
  assert.equal(TL.apply(G, s, 1, { move: '_seat', args: { seat: 0, person: false } }).ok, false, 'your own house is never handed to the computer');
});

// the computer houses: one house's vote, after what the others wrote to it
const { Engine: E, Bots: B, GAME_DATA: D } = vm.runInThisContext('({ Engine, Bots, GAME_DATA })');
function votesOf(level, ravens, sov) {          // how often house 1 votes for house 0 when house 0 sends it these ravens in the last beat
  let n = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const s = E.newGame({ houses: 5, humans: [0], level, seed, rules: { startCoins: 5, duration: [{ kind: 'sovereign', secs: 30 }] } });
    s.sov = sov; s.houses[0].coins = 5;
    while (B.step(s)) ;
    for (const [msg, coins] of ravens) assert.ok(E.apply(s, { type: 'raven', seat: 0, to: 1, msg, coins }).ok);
    E.apply(s, { type: 'beat', seat: 0 }); while (B.step(s)) ;
    if (s.votes[1] === 0) n++;
  }
  return n;
}
test('a raven in the last beat is heard, asking again adds nothing, and the sovereign can bribe too', () => {
  const none = votesOf('skilled', [], 2), one = votesOf('skilled', [['vote', 0]], 2), five = votesOf('skilled', Array(5).fill(['vote', 0]), 2), paid = votesOf('skilled', [['vote', 3]], 2);
  assert.ok(one > none + 8, `asked once ${one}, not asked ${none}`); assert.ok(Math.abs(five - one) < 8, `asked five times ${five}, once ${one}`); assert.ok(paid > one, `with coins ${paid}`);
  assert.ok(votesOf('skilled', [['support', 3]], 0) > votesOf('skilled', [], 0) + 8, 'coins from the sovereign count');
});
test('the computer levels: each wins more than the one below it', () => {
  const won = { casual: 0, skilled: 0, master: 0 }, lineup = ['casual', 'skilled', 'master', 'casual', 'skilled', 'master'];
  for (let seed = 1; seed <= 90; seed++) {
    const s = E.newGame({ humans: [], houses: 6, seed }), at = i => lineup[(i + seed) % 6];
    for (let k = 0; k < 1e5 && s.phase !== 'over' && s.round <= D.sim.maxRounds; k++) { s.level = at(E.pending(s)[0]); B.step(s); }
    for (const i of s.winners || []) won[at(i)]++;
  }
  assert.ok(won.master > won.skilled && won.skilled > won.casual, JSON.stringify(won));
});

test('the summary says who backed the new sovereign, that a tie keeps the old one, and which council cards were used in the open', () => {
  const at = votes => { const s = E.newGame({ houses: 4, humans: [0, 1, 2, 3], seed: 3, rules: { duration: [{ kind: 'sovereign', secs: 30 }] } }); s.sov = 0; s.houses[3].hand = ['royalExecutioner']; s.houses[1].hand = ['decoy', 'propaganda'];
    assert.ok(E.apply(s, { type: 'execute', seat: 3, target: 1 }).ok); for (let i = 0; i < 4; i++) E.apply(s, { type: 'early', seat: i }); votes.forEach((target, seat) => assert.ok(E.apply(s, { type: 'vote', seat, target }).ok)); return s; };
  const name = (s, i) => s.houses[i].name, coup = at([1, 2, 1, 1]), tie = at([1, 0, 0, 1]);
  assert.ok(coup.last.events.includes(`${name(coup, 0)}, ${name(coup, 2)} and ${name(coup, 3)} backed the new sovereign: +1 each.`), coup.last.events.join(' '));
  assert.ok(coup.last.events[0].startsWith(name(coup, 3) + ' the Royal Executioner stole 2 council cards from ' + name(coup, 1)));
  assert.equal(tie.sov, 0); assert.ok(tie.last.events.some(e => e.startsWith('A tie leaves the crown where it is')), tie.last.events.join(' '));
});

test('whole games never add or lose a council card, nor leave a vault below zero', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const s = E.newGame({ humans: [], houses: 4 + (seed % 7), seed, level: ['casual', 'skilled', 'master'][seed % 3] }), all = s.rules.cards.slice().sort();
    for (let k = 0; k < 1e5 && s.phase !== 'over' && s.round <= D.sim.maxRounds; k++) {
      B.step(s); assert.ok(s.houses.every(h => h.coins >= 0));
      assert.deepEqual(s.deck.concat(s.discard, ...s.houses.map(h => h.hand), s.armed.map(a => a.id)).sort(), all, 'seed ' + seed + ' round ' + s.round);
    }
  }
});
