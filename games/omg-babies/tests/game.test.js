// OMG Babies! on the engine: whole recorded games, its pieces, the recap, and online seats.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'bots', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`games/omg-babies/${f}.js`), { filename: `games/omg-babies/${f}.js` });
const { OmgBabiesGame: G, OmgBabiesPieces: P } = vm.runInThisContext('({ OmgBabiesGame, OmgBabiesPieces })');

const plain = x => JSON.parse(JSON.stringify(x));

test('the pieces: every card, die and token drawn, and pieces.csv matches', () => {
  assert.deepEqual(piecesProblems('omg-babies', G, P), []);
});

golden('omg-babies', G, { 'random taps': { seeds: 8, play(seed, note) {
  const settings = { bots: 1 + (seed % 7), rounds: 3 + (seed % 4), level: ['casual', 'skilled', 'master'][seed % 3] }, pick = TL.random({ rng: TL.seedFrom('ob' + seed) });
  let s = TL.newGame(G, { seed, options: { settings } }), k = 0;
  note(s);
  for (; k < 4000 && !G.isOver(s); k++) {
    const ms = TL.legalMoves(G, s, 0); assert.ok(ms.length, 'seed ' + seed + ' step ' + k + ': something to do');
    // mostly onward, so games finish; now and then anything a person could tap
    const on = ms.filter(m => ['toAfternoon', 'finish', 'next', 'buy'].includes(m.args.a.type));
    const r = TL.apply(G, s, 0, on.length && pick.next() < 0.55 ? on[pick.int(0, on.length - 1)] : ms[pick.int(0, ms.length - 1)]); assert.ok(r.ok, r.error); s = r.state;
    note(s, s.g);
  }
  assert.ok(G.isOver(s), 'seed ' + seed + ' finished');
  note(s, G.result(s));
} } });

test('refused actions are refused as before, and the recap lists each computer parent', () => {
  let s = TL.newGame(G, { seed: 3, options: { settings: { bots: 3 } } });
  assert.equal(TL.apply(G, s, 0, { move: 'act', args: { a: { type: 'finish' } } }).error, 'phase');
  for (const t of ['toAfternoon', 'finish', 'next']) s = TL.apply(G, s, 0, { move: 'act', args: { a: { type: t } } }).state;
  assert.equal(s.recaps[0].length, 3);
  assert.ok(s.recaps[0].every(r => typeof r.name === 'string' && typeof r.notes === 'string'));
});

const plays = (s, seat, t) => { const r = TL.apply(G, s, seat, { move: 'act', args: { a: { type: t } } }); assert.ok(r.ok, t + ': ' + r.error); return r.state; };
test('online: a friend takes a computer parent\'s seat (and its babies), plays their own turns, and gives it back to the computer', () => {
  const players = [{ kind: 'human', name: 'You' }, { kind: 'bot', name: 'Maya' }, { kind: 'bot', name: 'Theo' }];
  let s = TL.newGame(G, { seed: 4, players, options: { settings: { bots: 2, rounds: 3 } } });
  const babies = plain(s.g.players[1].babies);
  let r = TL.apply(G, s, 1, { move: '_seat', args: { seat: 1, person: true, name: 'Ana' } }); assert.ok(r.ok, r.error); s = r.state;
  assert.equal(s.g.players[1].name, 'Ana'); assert.ok(s.g.players[1].human); assert.deepEqual(plain(s.g.players[1].babies), babies);
  assert.deepEqual(G.active(s), [0]);
  for (const t of ['toAfternoon', 'finish', 'next']) s = plays(s, 0, t);
  assert.deepEqual(G.active(s), [1], 'my Next stops at Ana\'s turn');
  assert.equal(TL.apply(G, s, 0, { move: 'act', args: { a: { type: 'toAfternoon' } } }).ok, false, 'not my turn now');
  for (const t of ['toAfternoon', 'finish', 'next']) s = plays(s, 1, t);
  assert.deepEqual(G.active(s), [0], 'Ana\'s Next lets Theo play, then it is mine');
  assert.deepEqual(G.viewFor(s, 0).recap.map(x => x.name), ['Ana', 'Theo'], 'my recap: everyone since my last turn');
  assert.deepEqual(G.viewFor(s, 1).recap.map(x => x.name), ['Theo']);
  for (const t of ['toAfternoon', 'finish', 'next']) s = plays(s, 0, t);
  r = TL.apply(G, s, 1, { move: '_seat', args: { seat: 1, person: false } }); assert.ok(r.ok, r.error); s = r.state;
  assert.equal(s.g.players[1].name, 'Maya'); assert.deepEqual(G.active(s), [0], 'Maya played her turn at once, then Theo');
  assert.equal(TL.apply(G, s, 2, { move: '_seat', args: { seat: 0, person: true, name: 'X' } }).ok, false, 'a person\'s seat cannot be taken');
});

const { GAME_DATA: DATA, Engine: E, Bots: B } = vm.runInThisContext('({ GAME_DATA, Engine, Bots })');
const dice = ids => [...ids].map(k => ({ f: DATA.faces.find(f => f.id === k).n }));
test('Play dice go to whatever pays best, and on the last day only Joy still pays', () => {
  const p = { babies: [{ id: 0, up: true }], poop: 6, energy: 0 };
  assert.equal(E.bestUse(p, dice('LLP')).joy, 1, 'any other day the Play die rests (2 Energy) rather than add 1 Joy');
  assert.equal(E.bestUse(p, dice('LLP'), true).joy, 2, 'on the last day it makes three of a kind');
  const s = E.newGame({ seed: 1, humans: [0], settings: { bots: 1, rounds: 3 } }); assert.equal(E.lastDay(s), false); s.round = 3; assert.equal(E.lastDay(s), true);
  s.phase = 'afternoon'; s.players[0].dice = dice('LLP'); E.apply(s, { type: 'finish', seat: 0 }); assert.equal(s.players[0].joy > 0 && s.summary.dice.joy, 2);
});
test('the computer parents: each level beats the one below it, and none of them touches the game\'s own dice to think', () => {
  const lineup = ['casual', 'skilled', 'master'], best = { casual: 0, skilled: 0, master: 0 };
  for (let g = 0; g < 24; g++) {
    const s = E.newGame({ seed: 100 + g, humans: [], settings: { bots: 2 } }), who = i => lineup[(i + g) % 3];
    while (s.phase !== 'over') { s.cfg.level = who(s.turn); B.turn(s, s.turn); E.apply(s, { type: 'next', seat: s.turn }); }
    s.players.forEach((p, i) => { best[who(i)] += p.peak / 24; });
  }
  assert.ok(best.master > best.skilled + 1 && best.skilled > best.casual + 4, JSON.stringify(best));
  const s = E.newGame({ seed: 9, humans: [], settings: { bots: 1, level: 'master' } }), p = s.players[0]; s.cfg.rounds = 2; s.round = 2;
  E.apply(s, { type: 'toAfternoon', seat: 0 }); p.energy = 0; const rng = s.rng; s.goalRow = [null, null, null, null, null]; B.afternoon(s, 0); assert.equal(s.rng, rng, 'no roll, so the game\'s dice are where they were');
});
test('starting Energy: 3, then 4, then 5 for everyone after', () => {
  assert.deepEqual(plain(E.newGame({ seed: 1, humans: [0], settings: { bots: 5 } }).players.map(p => p.energy)), [3, 4, 5, 5, 5, 5]);
});
test('the night table adds up to what you have, and the recap says where the Joy came from', () => {
  for (let seed = 0; seed < 40; seed++) {
    const s = E.newGame({ seed, humans: [0], settings: { bots: 1, rounds: 5 } });
    for (let k = 0; k < 10; k++) {
      const p = s.players[s.turn]; if (seed % 2) E.apply(s, { type: 'newBaby', seat: s.turn }); if (seed % 5 === 0) E.apply(s, { type: 'deepClean', seat: s.turn });
      E.apply(s, { type: 'toAfternoon', seat: s.turn }); [0, 1, 2].forEach(slot => E.apply(s, { type: 'buy', seat: s.turn, slot })); E.apply(s, { type: 'finish', seat: s.turn });
      const m = s.summary; assert.deepEqual([m.mid.joy + m.dice.joy + m.night.joy, m.mid.poop - m.dice.poop + m.night.poop, m.mid.energy + m.dice.energy + m.night.energy], [p.joy, p.poop, p.energy]);
      E.apply(s, { type: 'next', seat: s.turn });
    }
  }
  let s = TL.newGame(G, { seed: 3, options: { settings: { bots: 3 } } }); for (const t of ['toAfternoon', 'finish', 'next']) s = plays(s, 0, t);
  assert.match(s.recaps[0].map(r => r.notes).join(' '), /New baby: \w+ · /);
  const p = s.g.players[0]; p.babies.push({ id: 39, up: true }); p.energy = 3; assert.ok(E.apply(s.g, { type: 'daycare', seat: 0, babies: [1] }).ok); assert.equal(s.g.summary.notes[0], 'To daycare: Moe');
  E.apply(s.g, { type: 'daycare', seat: 0, babies: [1] }); assert.equal(s.g.summary.notes[1], 'Back home: Moe');
});
test('several people at one iPad: their turns go round before the computer parents\', each with their own recap', () => {
  const players = [{ kind: 'human', name: 'Player 1' }, { kind: 'human', name: 'Player 2' }, { kind: 'bot', name: 'Theo' }], settings = { bots: 2, rounds: 3, people: 2 };
  let s = TL.newGame(G, { seed: 6, players, options: { settings } }); assert.deepEqual(plain(s.g.players.map(p => [p.name, p.human])), [['Player 1', true], ['Player 2', true], ['Theo', false]]);
  for (let r = 0; r < 3; r++) for (const seat of [0, 1]) { assert.deepEqual(G.active(s), [seat]); for (const t of ['toAfternoon', 'finish', 'next']) s = plays(s, seat, t); if (!G.isOver(s) && !seat) assert.equal(G.viewFor(s, 1).recap.at(-1).name, 'Player 1'); }
  assert.ok(G.isOver(s)); assert.equal(E.cleanSettings({ bots: 1, people: 4 }).people, 2, 'never more people than players'); assert.equal(E.cleanSettings({ bots: 3 }).people, 1);
});
test('Goals never run out: the Memories people bought come back, and everybody keeps what they bought (Patrick, December 31, 2026)', () => {
  const D = vm.runInThisContext('GAME_DATA'), skill = i => D.goals[i].type === 'Skill'; let back = 0;
  for (const [bots, rounds] of [[7, 7], [5, 20], [7, 20]]) for (let seed = 0; seed < 4; seed++) {
    const s = E.newGame({ seed, humans: [], settings: { bots, rounds, level: 'casual' } });
    for (let k = 0; k < 400 && s.phase !== 'over'; k++) {
      B.turn(s, s.turn); assert.ok(s.goalRow.every(g => g != null), 'always five to buy'); assert.equal(new Set(s.goalRow.concat(s.goalDeck)).size, s.goalRow.length + s.goalDeck.length, 'one of each at a time');
      for (const p of s.players) { const all = p.goals.map(i => D.goals[i]); assert.deepEqual(plain(p.skills), plain(all.filter(g => g.type === 'Skill').map(g => g.gives))); }
      E.apply(s, { type: 'next', seat: s.turn });
    }
    const sold = s.players.flatMap(p => plain(p.goals)); assert.equal(sold.filter(skill).length, new Set(sold.filter(skill)).size, 'a Skill stays with whoever bought it'); back += sold.length > new Set(sold).size;
  }
  assert.ok(back > 0, 'some came back');
  const old = E.newGame({ seed: 2, humans: [0], settings: { bots: 1 } }); old.goalDeck = []; old.goalRow = [null, null, null, null, null]; old.phase = 'night'; E.apply(old, { type: 'next', seat: 0 }); assert.ok(old.goalRow.every(g => g != null), 'a game saved when they had run out has Goals again');
});
test('what each Play die counts as is shown before Finish, and is exactly what Finish does (Patrick, December 31, 2026)', () => {
  const rand = TL.random({ rng: 5 }), D = vm.runInThisContext('GAME_DATA');
  for (let k = 0; k < 400; k++) {
    const s = E.newGame({ seed: k, humans: [0], settings: { bots: 1, rounds: 3 } }), p = s.players[0]; s.round = rand.int(1, 3); p.poop = rand.int(0, 6); p.energy = rand.int(0, 10); p.babies[0].up = rand.int(0, 4) > 0; s.phase = 'afternoon'; p.dice = Array.from({ length: rand.int(1, 9) }, () => ({ f: rand.int(0, 2) ? rand.int(1, 6) : 6 }));
    const u = E.bestUse(p, p.dice, E.lastDay(s)), w = E.wilds(p, p.dice, E.lastDay(s)); assert.deepEqual(plain(w.map(x => x.i)), plain(p.dice.map((d, i) => (d.f === 6 ? i : -1)).filter(i => i >= 0)));
    const asIs = p.dice.filter((d, i) => !w.some(x => x.i === i && !x.as)).map((d, i) => { const x = w.find(q => q.i === p.dice.indexOf(d)); return { f: x ? D.faces.find(f => f.id === x.as).n : d.f }; }), z = E.bestUse(p, asIs, E.lastDay(s));
    assert.deepEqual([z.joy, z.poop, z.energy], [u.joy, u.poop, u.energy], 'the dice as they are labelled are worth the same');
    if (E.lastDay(s) && u.joy) for (const x of w) assert.ok(['L', 'M', 'S', null].includes(x.as) || E.bestUse(p, p.dice.filter((d, i) => i !== x.i), true).joy === u.joy, 'on the last day a Play die never gives up Joy');
    E.apply(s, { type: 'finish', seat: 0 }); assert.deepEqual(plain(s.summary.dice.wild), plain(w.map(x => x.as)));
  }
  const s = E.newGame({ seed: 1, humans: [0], settings: { bots: 1 } }), p = s.players[0]; s.phase = 'afternoon'; p.dice = [{ f: 2 }, { f: 6 }]; s.goalRow[0] = D.goals.findIndex(g => g.cost === '2M'); assert.ok(E.apply(s, { type: 'buy', slot: 0, seat: 0 }).ok); assert.match(s.summary.notes[0], /\+1 Joy, with 1 ⭐/);
});
