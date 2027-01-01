// Zombie Force 2: each rule of Patrick's rulebook, whole recorded games, the computer players and the pieces.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit(), Z = TL.zones;
for (const f of ['data', 'rules', 'bots', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`games/zombie-force-2/${f}.js`), { filename: `games/zombie-force-2/${f}.js` });
const { G, P, E, D } = vm.runInThisContext('({ G: ZombieForceGame, P: ZombiePieces, E: ZombieRules, D: GAME_DATA })');
const SUIT = { h: 'hearts', d: 'diamonds', c: 'clubs', s: 'spades' }, id = x => SUIT[x[0]] + '-' + x.slice(1) + '#1', ids = t => t.split(' ').filter(Boolean).map(id);
// a table set up by hand: seat 0 to play, with these cards in hand and these in the Worksites (zone: 'h5 d6')
function table(seats, hand, sites = {}, bridges = []) {
  const s = TL.newGame(G, { seats, seed: 5 }); s.turn = 0; s.phase = 'play';
  for (const z of Object.keys(s.zones)) if (/^(hand|red|black)@/.test(z)) for (const p of s.zones[z].items.slice()) Z.move(s, p, E.colour(p) + '-deck');
  for (const [z, cards] of [['hand@0', hand], ...Object.entries(sites)]) for (const p of ids(cards)) Z.move(s, p, z);
  for (const [c, base, by, cards] of bridges) { for (const p of ids(cards)) Z.move(s, p, `${c}@${base}`); s.bridges[c][base] = { by, low: 2 }; Z.move(s, E.items(s, 'leaders@' + base).find(p => E.colour(p) === c), 'won@' + by); }
  return s;
}
const go = (s, move, args) => { const r = TL.apply(G, s, s.turn, { move, args }); assert.ok(r.ok, move + ': ' + r.error); return r.state; };
const can = s => TL.legalMoves(G, s, 0).map(m => [m.move, (m.args.card || '').replace('#1', ''), m.args.colour].filter(Boolean).join(' '));
const leaders = (s, i) => E.items(s, 'leaders@' + i).map(E.colour).sort().join(' ');

test('the pieces: all drawn, and pieces.csv matches', () => { assert.deepEqual(piecesProblems('zombie-force-2', G, P), []); });
test('setup: two decks without kings and queens, a red and a black leader each, a red and a black card in hand', () => {
  for (const n of [2, 3, 4]) { const s = TL.newGame(G, { seats: n, seed: n }); for (let i = 0; i < n; i++) { assert.equal(leaders(s, i), 'black red'); assert.deepEqual(E.items(s, 'hand@' + i).map(E.colour), ['red', 'black']); }
    for (const c of E.COLOURS) { assert.equal(E.items(s, c + '-deck').length, 22 - n); assert.ok(E.items(s, c + '-deck').every(p => E.colour(p) === c && E.rank(p) < 12)); } }
  assert.ok(new Set(Array.from({ length: 30 }, (_, k) => TL.newGame(G, { seats: 3, seed: k }).turn)).size === 3, 'who goes first is random');
});
test('a turn: draw one from either deck, then play or discard one; then the next player clockwise', () => {
  let s = TL.newGame(G, { seats: 3, seed: 2 }); const who = s.turn; assert.deepEqual(TL.legalMoves(G, s, who).map(m => m.move), ['draw', 'draw']); assert.equal(TL.apply(G, s, who, { move: 'discard', args: { card: E.items(s, 'hand@' + who)[0] } }).ok, false);
  s = go(s, 'draw', { colour: 'red' }); assert.equal(E.items(s, 'hand@' + who).length, 3); assert.equal(TL.apply(G, s, who, { move: 'draw', args: { colour: 'red' } }).ok, false);
  s = go(s, 'discard', { card: E.items(s, 'hand@' + who)[0] }); assert.equal(E.items(s, 'hand@' + who).length, 2); assert.equal(s.turn, (who + 1) % 3); assert.equal(s.phase, 'draw');
  const v = G.viewFor(s, who); assert.ok(E.items(v, 'hand@' + s.turn).every(p => /^\?/.test(typeof p === 'string' ? p : '?')), 'other hands are hidden');
});
test('red goes to the right and black to the left: a card joins your Worksite of its colour, never a number that is there already', () => {
  let s = table(3, 'h5 c5 d7', { 'red@2': 'd5' }); assert.equal(E.active(s, 0, 'red'), 2); assert.equal(E.active(s, 0, 'black'), 1); assert.ok(!can(s).includes('build hearts-5')); assert.ok(can(s).includes('exchange hearts-5 red'));
  s = go(s, 'build', { card: id('c5') }); assert.deepEqual(E.items(s, 'black@1'), [id('c5')]); assert.equal(s.turn, 1);
});
test('a straight of 5, 4 or 3 cards (2, 3 or 4 players) is a bridge: it takes the leader, the other cards are discarded, and your Worksite moves on', () => {
  for (const [n, have, more] of [[2, 'h3 d4 h5 d6', 'h9'], [3, 'h4 d5 h6', 'h9'], [4, 'd5 h6', 'h9']]) {
    const base = n - 1; let s = table(n, 'd7 c2 c3', { ['red@' + base]: have + ' ' + more }); s = go(s, 'build', { card: id('d7') });
    assert.equal(E.items(s, 'red@' + base).length, D.straight[n]); assert.ok(E.items(s, 'red-discard').includes(id(more))); assert.equal(leaders(s, base), 'black'); assert.equal(E.taken(s, 0), 1);
    assert.equal(E.active(s, 0, 'red'), n === 2 ? null : base - 1); if (n > 2) assert.deepEqual(E.builders(s, 'red', base - 1).sort(), [0, base].sort(), 'both work on the same one now');
  }
});
test('a straight that came out longer keeps its lowest cards by itself, and the turn goes on', () => {
  let s = table(4, 'd6 c2 c3', { 'red@3': 'h4 d5 h7 d8' }); s = go(s, 'build', { card: id('d6') }); assert.deepEqual(E.ranks(s, 'red', 3).sort(), [4, 5, 6]); assert.equal(s.turn, 1); assert.equal(s.phase, 'draw'); assert.equal(E.colour(s.bridges.red[3].leader), 'red');
});
test('defending: a card takes the same card out of the Worksite into your own base, and both are discarded', () => {
  let s = table(3, 'h5 c8 h9', { 'red@0': 'd5 d6', 'black@0': 's8' }); assert.ok(can(s).includes('defend hearts-5') && can(s).includes('defend clubs-8') && !can(s).includes('defend hearts-9'));
  s = go(s, 'defend', { card: id('h5') }); assert.deepEqual(E.ranks(s, 'red', 0), [6]); assert.deepEqual(E.items(s, 'red-discard').slice().sort(), ids('d5 h5').sort());
  assert.ok(!can(table(3, 'h5 c8 c2', {}, [['red', 0, 1, 'd4 d5 d6 d7']])).includes('defend hearts-5'), 'never a finished bridge');
});
test('an Ace is any number, only to complete a bridge, on its own colour (or on the other one when none of its own is left)', () => {
  let s = table(3, 'ha c2 c3', { 'red@2': 'h5 d6 h9' }); assert.ok(!can(s).some(x => x.startsWith('build hearts-a'))); assert.ok(can(s).includes('exchange hearts-a black'));
  s = table(3, 'ha c2 c3', { 'red@2': 'h5 d6 h8' }); s = go(s, 'build', { card: id('ha') }); assert.equal(s.bridges.red[2].ace, 7); assert.equal(E.items(s, 'red@2').length, 4); assert.equal(E.taken(s, 0), 1);
  s = table(3, 'ha c2 c3', { 'black@1': 'c5 s6 c7' }); assert.ok(!can(s).some(x => x.startsWith('build hearts-a')));
  s = table(3, 'ha c2 c3', { 'black@1': 'c5 s6 c7' }, [['red', 2, 1, 'h2 h3 h4 h5'], ['red', 1, 2, 'd6 d7 d8 d9']]); assert.equal(E.active(s, 0, 'red'), null); s = go(s, 'build', { card: id('ha') }); assert.equal(s.bridges.black[1].ace, 4, 'a 4 or an 8: the lower one'); assert.ok(E.built(s, 'black', 1));
});
test('a Jack clears the Worksite of its colour into your base; once a bridge stands there, the one on the other side of it', () => {
  let s = table(3, 'hj c2 c3', { 'red@0': 'h5 d6' }); s = go(s, 'jack', { card: id('hj') }); assert.equal(E.items(s, 'red@0').length, 0); assert.equal(E.items(s, 'red-discard').length, 3);
  s = table(3, 'hj c2 c3', { 'red@1': 'h9' }, [['red', 0, 1, 'd4 d5 d6 d7']]); assert.equal(E.jackAt(s, 0, 'red'), 1); s = go(s, 'jack', { card: id('hj') }); assert.equal(E.items(s, 'red@1').length, 0); assert.ok(E.built(s, 'red', 0));
  assert.ok(!can(table(3, 'hj c2 c3', { 'red@2': 'h5' })).includes('jack hearts-j'), 'not your own Worksite');
});
test('exchanging: a special card, a double, or a colour with no enemy leader left; for either colour, as often as you like, and it is not your play', () => {
  let s = table(3, 'hj h5 c9', { 'red@2': 'd5' }); assert.deepEqual(can(s).filter(x => /^exchange/.test(x)), ['exchange hearts-j red', 'exchange hearts-j black', 'exchange hearts-5 red', 'exchange hearts-5 black']);
  s = go(s, 'exchange', { card: id('hj'), colour: 'black' }); assert.equal(s.turn, 0); assert.equal(s.phase, 'play'); assert.equal(E.items(s, 'hand@0').length, 3); s = go(s, 'exchange', { card: id('h5'), colour: 'red' }); assert.equal(s.turn, 0);
  assert.ok(can(table(2, 'h5 c9 c2', {}, [['red', 1, 0, 'd4 d5 d6 d7 d8']])).includes('exchange hearts-5 red'));
});
test('an empty draw pile: its discards are shuffled into a new one', () => {
  let s = table(3, 'h5 c9 c2'); Z.moveAll(s, 'red-deck', 'red-discard'); s = go(s, 'discard', { card: id('h5') }); assert.equal(E.items(s, 'red-discard').length, 0); assert.equal(E.items(s, 'red-deck').length, 22);
});
test('without leaders you are out: your hand is discarded and your turns are skipped; your bridges stay', () => {
  let s = table(3, 'd7 c2 c3', { 'red@2': 'h4 d5 h6', 'hand@2': 'c9 s9' }, [['black', 2, 1, 'c4 c5 c6 c7'], ['red', 1, 2, 'h7 h8 h9 h10']]); s = go(s, 'build', { card: id('d7') });
  assert.deepEqual(s.out, [2]); assert.equal(E.items(s, 'hand@2').length, 0); assert.ok(E.built(s, 'red', 1)); s = go(s, 'draw', { colour: 'red' }); s = go(s, 'discard', { card: E.items(s, 'hand@1')[0] }); assert.equal(s.turn, 0, 'seat 2 is skipped');
});
test('the match ends with one player left: the most leaders win, a tie goes to who survived longest, and an eliminated player can win; three matches win the game', () => {
  const end = bridges => go(table(3, 'd7 c2 c3', { 'red@2': 'h4 d5 h6' }, bridges), 'build', { card: id('d7') });
  let s = table(3, 'd7 c2 c3', { 'red@2': 'h4 d5 h6' }, [['black', 2, 1, 'c4 c5 c6 c7']]); Z.move(s, E.items(s, 'leaders@1')[0], 'won@2'); Z.move(s, E.items(s, 'leaders@1')[0], 'won@2'); s.out = [1]; s.zones['hand@1'].items = [];
  s = TL.apply(G, s, 0, { move: 'build', args: { card: id('d7') } }).state; assert.equal(s.phase, 'scored'); assert.deepEqual(s.places, [2, 0, 1], 'two leaders win, though out'); assert.deepEqual(s.wins, [0, 0, 1]); assert.ok(end);
  assert.equal(TL.apply(G, s, 0, { move: 'next' }).state.match, 2); s = TL.newGame(G, { seats: 2, seed: 1, players: [{ kind: 'human' }, { kind: 'bot' }] }); s.phase = 'scored'; assert.deepEqual(TL.active(G, s), [0], 'only people start the next match');
});
test('computer players never throw away a card that can do something, and always finish a bridge they can finish', () => {
  for (const level of ['casual', 'skilled', 'master']) for (let seed = 1; seed < 4; seed++) {
    const random = TL.random({ rng: seed }); let s = TL.newGame(G, { seats: 2 + seed % 3, seed });
    for (let k = 0; k < 500 && !G.isOver(s); k++) {
      const i = TL.active(G, s)[0], all = TL.legalMoves(G, s, i), m = TL.bots.choose(G, s, i, level, random), wins = x => { const w = x.move === 'build' && E.site(s, i, x.args.card); return w && E.straights(s, x.args.card, w.colour, w.base).length > 0; };
      if (m.move === 'discard') assert.ok(!all.some(x => ['build', 'defend', 'jack'].includes(x.move)), level + ' threw away a card it could use'); if (all.some(wins)) assert.ok(wins(m), level + ' did not finish its bridge');
      s = TL.apply(G, s, i, m).state;
    }
  }
});
test('a computer player whose cards are all useless stops exchanging and ends its turn', () => {
  // every red card that is left is in its red Worksite already, so exchanging red for red could go on for ever (a few matches in a thousand stopped like this)
  for (const level of ['casual', 'skilled', 'master']) {
    let s = table(2, 'h2 d3 h4', { 'red@1': 'd2 h3 d4' }), n = 0; for (const z of ['red-deck', 'black-deck', 'red-discard', 'black-discard']) s.zones[z].items = [];
    const random = TL.random({ rng: 3 }); for (; s.turn === 0 && n < 30; n++) { const m = TL.bots.choose(G, s, 0, level, random); s = go(s, m.move, m.args); }
    assert.ok(n <= 5, level + ' took ' + n + ' moves');
  }
});
test('what everybody did in their last turn is remembered, a card drawn aside', () => {
  let s = table(2, 'h5 c5 c9'); s = go(s, 'build', { card: id('h5') }); s = go(s, 'draw', { colour: 'red' }); assert.deepEqual(s.did.map(d => [d.seat, d.what, d.card]), [[0, 'build', id('h5')]]);
  s = go(s, 'discard', { card: E.items(s, 'hand@1')[0] }); assert.deepEqual(s.did.map(d => [d.seat, d.what]), [[0, 'build'], [1, 'discard']]); s = go(s, 'draw', { colour: 'red' }); assert.deepEqual(s.did.map(d => d.seat), [1]);
});
test('the campaign: each rival by name, as many matches as its level says, and a level is beaten by an outright win', () => {
  D.campaign.forEach((L, camp) => {
    let s = TL.newGame(G, { seats: L.who.length + 1, seed: 3, level: L.id, players: [{ kind: 'human' }].concat(L.who.map(() => ({ kind: 'bot', level: L.level }))) }); assert.equal(s.camp, camp); assert.equal(E.need(s), L.wins); for (const n of L.who) assert.ok(D.people[n], n);
    const random = TL.random({ rng: 7 + camp }); for (let k = 0; k < 6000 && !G.isOver(s); k++) { const i = TL.active(G, s)[0]; s = TL.apply(G, s, i, TL.bots.choose(G, s, i, L.level, random)).state; }
    assert.ok(G.isOver(s)); assert.equal(Math.max(...s.wins), L.wins);
  });
  assert.equal(E.need(TL.newGame(G, { seats: 3, seed: 3 })), D.wins, 'any other game');
});
test('whole random games', () => { TL.fuzz(G, { seeds: 3, seats: [2, 3, 4], maxSteps: 60000 }); });
golden('zombie-force-2', G, { 'computer players': { seeds: 9, play(seed, note) {
  const random = TL.random({ rng: TL.seedFrom('zf' + seed) }), L = ['casual', 'skilled', 'master']; let s = TL.newGame(G, { seats: 2 + seed % 3, seed }), k = 0; note(s);
  for (; k < 6000 && !G.isOver(s); k++) { const i = TL.active(G, s)[0], r = TL.apply(G, s, i, TL.bots.choose(G, s, i, L[(seed + i) % 3], random)); assert.ok(r.ok, r.error); s = r.state; assert.equal(G.check(s), null); note(s); }
  assert.ok(G.isOver(s));
} } });
test('the table: a Worksite holds only what was played, nothing tells which card finishes a bridge, and cards can be dragged onto their track', () => {
  const T = vm.runInThisContext('ZombieTable'), s = table(3, 'h7 ca dj', { 'red@2': 'h5 d6 h8', 'black@1': 'c4 s9', 'red@0': 'h3' }), v = TL.view ? TL.view(G, s, 0) : G.viewFor ? G.viewFor(s, 0) : s;
  const said = [], t = { view: v, me: 0, mine: [0], v: {}, names: ['You', 'Rex', 'Vera'], toast: x => said.push(x) }, drags = T.moves(t).map(m => [m.move, m.args.card, m.ui.to]);
  assert.deepEqual(drags, [['build', id('h7'), 'track-red-2'], ['build', id('ca'), 'track-black-1'], ['jack', id('dj'), 'track-red-0']].map(x => x.map(String)));
  assert.equal(T.drag.drop(t, id('ca'), { move: 'build' }), false, 'an Ace may be tried anywhere it could go'); assert.equal(said.length, 1); assert.notEqual(T.drag.drop(t, id('h7'), { move: 'build' }), false);
  const words = read('games/zombie-force-2/table.js'); assert.ok(!/Complete the bridge|'ends'/.test(words), 'the button says Build whatever the card does');
});
