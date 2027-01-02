// Pokémon Roll! rebuilt on the engine: whole recorded campaigns, the table, fair Undo, earlier saves, its pieces and its screens.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');
const { page, skip, later, tap, button } = require('../../../tests/pages');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'bots', 'pieces', 'kanto', 'places', 'fame', 'art', 'theme', 'table', 'game']) vm.runInThisContext(read(`games/pokemon-roll/${f}.js`), { filename: `games/pokemon-roll/${f}.js` });
const L = vm.runInThisContext('({ GAME_DATA, Engine, Bots, PokemonRollGame, PokemonRollPieces })');
const { PokemonRollGame: G, GAME_DATA: D } = L;

const plain = x => JSON.parse(JSON.stringify(x));
const LV = ['easy', 'normal', 'master'];
const starts = (t, who) => { D.rules.starts = who; t.after(() => { D.rules.starts = 'random'; }); };          // it is luck who puts down the first card: here always one of the two, for the length of one test

function theirs(s) { for (let k = 0; k < 200; k++) { const r = TL.apply(G, s, 0, { move: 'their' }); if (!r.ok) return s; s = r.state; } throw new Error('their turn did not end'); }

golden('pokemon-roll', G, { 'campaigns with the computer in your seat': { seeds: 3, play(seed, note) {
  const ai = LV[seed % 3], level = LV[(seed + 1) % 3 || 1], starter = D.starters[seed % D.starters.length].key;
  let s = TL.apply(G, TL.newGame(G, { seed, options: { ai } }), 0, { move: 'act', args: { a: { t: 'start', starter } } }).state, k = 0;
  note(s, s.g);
  for (; k < 20000 && s.g.phase !== 'won'; k++) { const r = TL.apply(G, s, 0, { move: 'auto', args: { level } }); assert.ok(r.ok, r.error); s = theirs(r.state); note(s, s.g); }          // (never Easy in your seat: against Hard computers that can go on for ever)
  if (s.g.res) s = TL.apply(G, s, 0, { move: 'act', args: { a: { t: 'done' } } }).state;          // (the last result is read, then the game is over)
  assert.ok(G.isOver(s), 'seed ' + seed + ' finished after ' + k + ' steps');
  const more = TL.apply(G, s, 0, { move: 'keepgoing' });
  assert.ok(more.ok && !G.isOver(more.state) && more.state.g.phase === 'map', 'Keep playing goes back to the map');
} } });

// every legal move with a gesture: a tap, drag or button names something that is on the table right now
function onTable(v, ui) {
  const pieces = new Set([].concat(...Object.values(v.zones).map(z => z.items), ...Object.values(v.attached || {})));
  const zones = new Set(Object.keys(v.zones)), lanes = (v.zones.field || {}).lanes || [];
  const target = t => zones.has(t) || pieces.has(t) || (/^place:/.test(t) && v.places && v.places[t.slice(6)]) || (/^slot:field:(\d+):[01]$/.test(t) && +t.split(':')[2] < lanes.length) || (/^gap:field:(\d+)$/.test(t) && +t.split(':')[2] <= lanes.length);
  if (ui.button !== undefined) return true;
  if (ui.tap !== undefined) return !!target(ui.tap);
  if (ui.drag !== undefined) return pieces.has(ui.drag) && !!target(ui.to);
  return true;
}

test('the same rules for people: random taps, drags and buttons are all taken, each names something on the table, and the game goes on', () => {
  let n = 0; const kinds = {};
  for (let seed = 1; seed <= 6; seed++) {
    const pick = TL.random({ rng: TL.seedFrom('taps' + seed) });
    let s = TL.newGame(G, { seed, options: { ai: LV[seed % 3] } });
    for (let k = 0; k < 900 && !G.isOver(s); k++) {
      const ms = TL.legalMoves(G, s, 0), v = G.viewFor(s, 0), ui = ms.filter(m => m.ui);
      assert.ok(ms.length, 'seed ' + seed + ' step ' + k + ': something to do');
      for (const m of ui) assert.ok(onTable(v, m.ui), 'seed ' + seed + ' step ' + k + ': ' + JSON.stringify(m.ui) + ' is on the table');
      assert.equal(typeof G.banner(v), 'string');
      // mostly what a person might tap (fleeing now and then), sometimes the computer's choice so the campaign moves on
      const people = ui.filter(m => !(m.args.a && m.args.a.t === 'forfeit') || pick.next() < 0.05);
      const mv = people.length && pick.next() < 0.7 ? people[pick.int(0, people.length - 1)] : ms.find(m => m.move === 'auto') || ms[0];
      const r = TL.apply(G, s, 0, mv); assert.ok(r.ok, 'seed ' + seed + ' step ' + k + ': ' + JSON.stringify(mv.args) + ' ' + r.error);
      s = r.state; n++; const t = mv.move === 'act' ? mv.args.a.t : mv.move; kinds[t] = (kinds[t] || 0) + 1;
      assert.equal(new Set(s.g.coll.map(c => c.uid)).size, s.g.coll.length, 'no card twice');
      assert.ok(s.g.coll.length >= 1);
    }
  }
  for (const t of ['start', 'go', 'place', 'their', 'rollseen', 'assign', '_go', 'beat', 'skip', 'next', 'take', 'pickup', 'rearrange', 'reroll', 'done']) assert.ok(kinds[t] > 0, t + ' was played: ' + JSON.stringify(kinds));
  assert.ok(n > 3000);
});

test('a round is played back on the table: health counts down card by card, and Skip shows the end', () => {
  let s = TL.newGame(G, { seed: 11 }), seen = 0;
  for (let k = 0; k < 3000 && seen < 5; k++) {
    const ms = TL.legalMoves(G, s, 0), beat = ms.find(m => m.move === 'beat');
    if (beat && s.pb.n === 0) {
      const b = s.g.battle, v0 = G.viewFor(s, 0);
      for (const u of b.units.filter(x => !x.gone && !x.recalled && b.before[x.uid] !== undefined && !(v0.statuses[`x`]))) {
        const p = Object.keys(v0.statuses).find(q => q.endsWith('#' + (100000 + u.uid * 2 + (u.sh ? 1 : 0))) && q.startsWith(L.PokemonRollPieces.pieceId(u.id)));
        if (p && v0.statuses[p][0].name.startsWith('♥')) assert.equal(v0.statuses[p][0].name, '♥ ' + Math.max(0, b.before[u.uid]) + '/' + u.max, 'before the play-back: health as the round began');
      }
      assert.ok(ms.some(m => m.move === 'skip'));
      const r = TL.apply(G, s, 0, ms.find(m => m.move === 'skip')); assert.ok(r.ok); s = r.state;
      const v1 = G.viewFor(s, 0);
      for (const u of s.g.battle.units.filter(x => !x.gone && !x.recalled && !x.ko)) { const p = Object.keys(v1.statuses).find(q => q.endsWith('#' + (100000 + u.uid * 2 + (u.sh ? 1 : 0)))); if (p) assert.equal(v1.statuses[p][0].name, '♥ ' + Math.max(0, u.hp) + '/' + u.max, 'after Skip: health now'); }
      seen++; continue;
    }
    const mv = ms.find(m => m.move === 'auto' && m.args.level === 'master') || ms.find(m => m.move === 'their') || ms[0];
    s = TL.apply(G, s, 0, mv).state;
  }
  assert.equal(seen, 5);
});

test('a trainer fight: you may use as many Pokémon as they have, all the way through, also when only they sent in a new one', () => {
  let only = 0;
  for (let seed = 1; seed <= 6; seed++) {
    let s = TL.apply(G, TL.newGame(G, { seed, options: { ai: 'normal' } }), 0, { move: 'act', args: { a: { t: 'start', starter: D.starters[seed % D.starters.length].key } } }).state;
    for (let k = 0; k < 1500 && s.g.phase !== 'won'; k++) {
      const b = s.g.battle; if (b && b.cap0 != null) { const mine = b.units.filter(u => u.side === 0 && !u.recalled && !u.gone).length + b.rsv[0].length + (b.stage === 'place' ? b.hand[0].length : 0); assert.ok(mine >= b.cap0, `seed ${seed}: ${mine} of yours left to use in a fight for ${b.cap0}`); if (b.refill && !b.refillSent) only++; }
      let r = TL.apply(G, s, 0, { move: 'their' }); if (!r.ok) r = TL.apply(G, s, 0, { move: 'auto', args: { level: 'normal' } }); if (!r.ok) break; s = r.state;
    }
  }
  assert.ok(only > 0, 'it happened that only they sent one in');
});
test('the cards to choose from come right after each other, however many there are', () => {
  const T = vm.runInThisContext('PokemonRollTable'), ids = Object.values(L.Engine.CARDS).filter(c => c.loc === 1).map(c => c.id).slice(0, 4), g = TL.apply(G, TL.newGame(G, { seed: 5 }), 0, { move: 'act', args: { a: { t: 'start', starter: D.starters[0].key } } }).state.g;
  Object.assign(g, { phase: 'result', res: { win: true, node: 'L1', pick: ids.map(id => ({ id, sh: 0 })) } }); const t = { v: {}, view: { g }, drives: true }; let ms = 0, n = 0; for (let q; (q = T.cue(t)) && n < 9; n++) { ms += q.ms; q.run(t); }
  assert.equal(n, 3); assert.ok(ms < 700, 'four cards are there in ' + ms + ' ms');
  g.starter = 'pikachu'; g.res = { win: true, node: 'L1', evolve: 5 }; t.v = {}; const q = T.cue(t); assert.ok(q.ms < 300, 'and both ways to evolve'); q.run(t); assert.equal(T.cue(t), null);
});
test('the other side puts its cards down one at a time (a move the table makes itself), and its dice stay hidden until the round is shown', () => {
  let s = TL.newGame(G, { seed: 3 }), theirMoves = 0, hidden = 0;
  for (let k = 0; k < 1500 && !G.isOver(s); k++) {
    const ms = TL.legalMoves(G, s, 0), th = ms.find(m => m.move === 'their');
    if (th) { assert.equal(ms.length, 1, 'nothing else to do while they place'); assert.ok(th.ui.auto > 0); theirMoves++; }
    const b = s.g.battle;
    if (b && b.stage === 'assign') { const v = G.viewFor(s, 0); assert.ok(!Object.keys(v.dice).some(p => +p.split('#')[1] > 10), 'their dice are not shown while you give out yours'); hidden++; }
    s = TL.apply(G, s, 0, ms.find(m => m.move === 'auto') || ms[0]).state;
  }
  assert.ok(theirMoves > 10 && hidden > 10);
});

test('once they put a card down yours are locked in, and only what you sent out since can be moved; Brock\u2019s line, and Misty and Surge hold their best back', t => { starts(t, 'them');
  const go = (s, a) => { const r = TL.apply(G, s, 0, a === 'their' ? { move: 'their' } : { move: 'act', args: { a } }); assert.ok(r.ok, r.error); return r.state; };
  let s = go(his(HIS.length), { t: 'go', node: 'B1' }); assert.ok(s.g.battle.allOut); assert.match(L.Engine.sigLine(s.g.battle, s.g.battle.sigId), /my signature Pok\u00e9mon/);
  const no = a => assert.ok(!TL.apply(G, s, 0, { move: 'act', args: { a } }).ok), at = () => s.g.battle.cols.map(c => c[0]);
  s = theirs(s); assert.equal(s.g.battle.cols.length, 1, 'one card on an empty table'); s = go(s, { t: 'place', side: 0, uid: 1, join: 0 }); const one = at()[0]; s = go(s, { t: 'rearrange', side: 0, uid: one, at: 1 }); assert.equal(at()[1], one, 'they have not answered yet: it may move');
  s = go(s, { t: 'place', side: 0, uid: 2, join: 0 }); s = theirs(s); const two = at()[0]; no({ t: 'rearrange', side: 0, uid: one, join: 0 }); no({ t: 'pickup', uid: two }); assert.ok(!TL.legalMoves(G, s, 0).some(m => m.args && m.args.a && m.args.a.t === 'rearrange'), 'Brock has shown his second: the matchups are set');
  const later = plain(s); later.g.battle.fresh = [two]; assert.ok(!TL.apply(G, later, 0, { move: 'act', args: { a: { t: 'rearrange', side: 0, uid: two, join: 1 } } }).ok, 'a new one does not swap with one that is locked in');
  s = go(s, { t: 'ready' }); assert.equal(s.g.battle.stage, 'assign');
  for (const id of ['B2', 'B3']) assert.deepEqual([D.trainers[id].n, D.trainers[id].out], [3, 2]);
});

test('a lone card with one place to go goes down by itself, unless you just took it back', () => {
  let s = TL.newGame(G, { seed: 21 }), auto = 0, held = 0;
  for (let k = 0; k < 3000 && auto < 3; k++) {
    const ms = TL.legalMoves(G, s, 0), a = ms.find(m => m.ui && m.ui.auto && m.args.a && m.args.a.t === 'place');
    if (a) { auto++; const r = TL.apply(G, s, 0, a); assert.ok(r.ok); const up = TL.legalMoves(G, r.state, 0).find(m => m.args.a && m.args.a.t === 'pickup');
      if (up) { const r2 = TL.apply(G, r.state, 0, up); assert.ok(r2.ok); assert.ok(!TL.legalMoves(G, r2.state, 0).some(m => m.ui && m.ui.auto && m.args.a && m.args.a.t === 'place'), 'taken back: it stays in your hand'); held++; } }
    s = TL.apply(G, s, 0, ms.find(m => m.move === 'auto') || ms.find(m => m.move === 'their') || ms[0]).state;
  }
  assert.ok(auto >= 3 && held >= 1, auto + ' ' + held);
});

// Patrick's game of December 26, 2026, which stopped with an error: on the way to a battle the camera still showed a copy of the map while the battle was drawn again
const HIS = [{ t: 'go', node: 'L2' }, 'their', { t: 'place', side: 0, uid: 1, join: 0 }, { t: 'ready' }, { t: 'rollseen' }, { t: 'reroll', side: 0, all: true }, { t: 'assign', side: 0, uid: 2, die: 0 }, { t: '_go' }, { t: 'next' }, { t: 'reroll', side: 0, all: true }, { t: '_autoassign' }, { t: '_go' }, { t: 'next' }, { t: 'reroll', side: 0, all: true }, { t: '_autoassign' }, { t: 'unassign', side: 0, uid: 2 }, { t: '_go' }, { t: 'next' }, { t: 'take', i: 0 }];

test('fair Undo: what you have seen stands (a wild card, your dice, a round played), and Fight! may be taken back until you roll', t => { starts(t, 'them');
  const step = (s, a) => { const r = TL.apply(G, s, 0, typeof a === 'string' ? { move: a } : { move: 'act', args: { a } }); assert.ok(r.ok, r.error); return [r.state, G.undoStops(s, r.state, () => false)]; }, said = {};
  let s = G.decode(JSON.parse(read('games/pokemon-roll/tests/his-game.json')));
  for (const a of HIS) { const [t, stop] = step(s, a), k = a.t || a; (said[k] = said[k] || new Set()).add(!!stop); s = t; }
  const is = (k, v) => assert.deepEqual([...said[k]], [v], k);
  is('go', false); is('their', true); is('place', false); is('ready', false); is('rollseen', true); is('reroll', true); is('assign', false); is('unassign', false); is('_autoassign', false); is('_go', true);
});

test('a wild fight, when you go first: nothing of theirs comes out before your card; and a fight saved before that says nothing about who started, and goes on as it began', t => {
  const act = (s, a) => { const r = TL.apply(G, s, 0, a === 'their' ? { move: 'their' } : { move: 'act', args: { a } }); assert.ok(r.ok, r.error); return r.state; }, go = { t: 'go', node: 'L2' }, new1 = () => TL.newGame(G, { seats: 1, seed: 851736128, options: { ai: 'normal', starter: 'bulbasaur' } });
  starts(t, 'you'); let s = act(new1(), go); assert.equal(s.g.battle.pl.side, 0); assert.match(G.banner(G.viewFor(s, 0)), /^You go first!/); assert.ok(!TL.apply(G, s, 0, { move: 'their' }).ok); assert.ok(!TL.apply(G, s, 0, { move: 'act', args: { a: { t: 'ready' } } }).ok, 'nobody to fight yet');
  s = act(s, { t: 'place', side: 0, uid: s.g.battle.hand[0][0], at: 0 }); assert.equal(s.g.battle.pl.side, 1); s = act(s, 'their'); assert.deepEqual(s.g.battle.placed, [1, 1]); assert.ok(!L.Engine.unmatched(s.g.battle), 'across from yours'); s = act(s, { t: 'ready' }); assert.equal(s.g.battle.stage, 'assign');
  D.rules.starts = 'them'; let old = act(new1(), go); delete old.g.battle.starts; D.rules.starts = 'you'; old = G.decode(plain(G.encode(old))); old = act(old, 'their'); old = act(old, { t: 'place', side: 0, uid: old.g.battle.hand[0][0], join: 0 }); old = act(old, { t: 'ready' }); assert.equal(old.g.battle.stage, 'assign');
});

test('Professor Oak\u2019s first tip in the wild: when they go first, once their card is down, also when your only Pokémon has gone down by itself; when you go first, what that means, and nothing about their card before there is one to answer', t => {
  const T = vm.runInThisContext('PokemonRollTable'), act = (s, a) => { const r = TL.apply(G, s, 0, a === 'their' ? { move: 'their' } : { move: 'act', args: { a } }); assert.ok(r.ok, r.error); return r.state; };
  const keys = (s, due = 'move') => T.tip({ v: { due }, view: { g: s.g }, marked: () => false, tip: null }).map(q => q.key).filter(k => k !== 'shiny');
  const start = (who, more) => { starts(t, who); let s = TL.newGame(G, { seats: 1, seed: 851736128, options: { ai: 'normal', starter: 'bulbasaur' } }); if (more) s.g.coll.push({ uid: s.g.nextUid++, id: '46', sh: 0 }); return act(s, { t: 'go', node: 'L2' }); }, mine = (s, to) => act(s, { t: 'place', side: 0, uid: s.g.battle.hand[0][0], ...to });
  for (const more of [false, true]) {
    let s = start('them', more); assert.deepEqual(keys(s), [], 'their card comes first'); s = act(s, 'their'); if (more) assert.deepEqual(keys(s), ['place']); s = mine(s, { join: 0 }); assert.deepEqual(keys(s), ['place']);
    s = start('you', more); if (more) assert.deepEqual(keys(s), ['placeWildFirst']); s = act(mine(s, { at: 0 }), 'their'); assert.deepEqual(keys(s), [], 'nothing to answer');
  }
});

test('saves from earlier in December 2026 (the original game\'s own state, up to five of them) come over as they are', () => {
  const { Engine: E, Bots: B } = L, o = E.newGame({ seed: 77, starter: D.starters[2].key, ai: 'master' });
  for (let k = 0; k < 40; k++) { const a = B.heroStep(o, 'normal'); if (!a || !B.applyHero(o, a).ok) break; for (let g; (g = B.step(o, o.ai)); ) if (!E.apply(o, g).ok) break; }
  o.slot = 2; o.at = 12345;
  const x = G.importSave.convert(JSON.stringify(o));
  assert.deepEqual(x.players, [{ kind: 'human', name: 'You' }]);
  const want = plain(o); delete want.slot; delete want.at;
  assert.deepEqual(plain(x.state.g), plain(E.repair(want)));
  assert.deepEqual(G.importSave.key, ['save', 'save-2', 'save-3', 'save-4', 'save-5']);
  assert.equal(G.saves, 'many'); assert.equal(G.slotsWere.n, 5); assert.equal(G.slotsWere.at(3), 'look-at:3');
  const s = G.decode(JSON.parse(JSON.stringify(G.encode(x.state))));
  assert.ok(TL.legalMoves(G, s, 0).length > 0, 'it plays on');
  assert.throws(() => G.importSave.convert(JSON.stringify({ v: 1, phase: 'map' })), 'a save from another version is left alone');
});

test('a move the rules refuse is a refusal, not a crash', () => {
  const s = TL.newGame(G, { seed: 9 });
  assert.equal(TL.apply(G, s, 0, { move: 'act', args: { a: { t: 'start', starter: 'nobody' } } }).ok, false);
  const s2 = TL.apply(G, s, 0, { move: 'act', args: { a: { t: 'start', starter: D.starters[0].key } } }).state;
  assert.equal(TL.apply(G, s2, 0, { move: 'act', args: { a: { t: 'go', node: 'no-such-place' } } }).ok, false);
  assert.equal(TL.apply(G, s2, 0, { move: 'their' }).ok, false);
  assert.equal(TL.apply(G, s2, 0, { move: 'beat' }).ok, false);
});
test('pieces (SPEC 3.8): every card on the card sheet is one physical card in its location\'s deck, with the map and ten dice', () => {
  const { PokemonRollGame: G, PokemonRollPieces: P, GAME_DATA: D } = L;
  assert.deepEqual(piecesProblems('pokemon-roll', G, P), []);
  const ids = D.cardsPsv.trim().split('\n').map(l => l.split('|')[1].trim());
  const cards = G.components.filter(c => c.kind === 'card' && !c.part);          // the card sheet's cards (the trainer cards are engine parts)
  assert.equal(cards.length, ids.length, 'one card per line of the sheet');
  const box = new Set(TL.components.copies(G.components).map(c => c.uid));
  for (const id of ids) assert.ok(box.has(P.uidOf(id)), id + ' is a card in the box');
  assert.equal(new Set(ids.map(P.uidOf)).size, ids.length, 'no two sheet ids are the same card');
  for (const c of cards) {
    const f = D.cardsPsv.trim().split('\n').map(l => l.split('|')).find(r => r[1].trim() === c.card);
    assert.equal(c.hp, +f[6], c.id + ': health'); assert.equal(c.level, +f[4], c.id + ': level');
    assert.deepEqual(c.moves, f.slice(9, 15).map(x => x.trim()), c.id + ': the six moves, Roll of 6 first');
  }
  const die = G.components.find(c => c.kind === 'die');
  assert.equal(die.sides, 6); assert.equal(die.count, 2 * D.rules.maxDice);
});

test('pieces (SPEC 3.9): shiny stars, health counters, statuses, badges, trainer cards and a back per deck are engine parts', () => {
  const { PokemonRollGame: G, GAME_DATA: D } = L, get = id => G.components.find(c => c.id === id), side = D.rules.locationMax;
  const cards = G.components.filter(c => c.kind === 'card' && !c.part);
  assert.equal(get('shiny').count, Math.ceil(cards.length * D.rules.shinyChance / 10) * 10);
  assert.deepEqual(get('health').counter, { min: 0, max: Math.max(...cards.map(c => c.hp)) + D.rules.shinyHp, start: Math.max(...cards.map(c => c.hp)) + D.rules.shinyHp });
  assert.equal(get('health').count, 2 * side);
  for (const s of ['poison', 'stun', 'sleep', 'dodge', 'freeze', 'charge']) assert.equal(get(s).count, 2 * side, s);
  const gyms = D.nodes.filter(n => n.gym), bosses = D.nodes.filter(n => n.kind === 'boss');
  assert.equal(G.components.filter(c => c.id.startsWith('badge-')).length, gyms.length);
  const trainers = G.components.filter(c => c.deck === 'trainers');
  assert.equal(trainers.length, bosses.length);
  assert.ok(trainers.every(c => c.image && c.image.startsWith('data:image/png')), 'every trainer card has the game\'s art');
  // a back for each deck: every location deck, the starters and the trainers
  const decks = new Set(G.components.filter(c => c.kind === 'card').map(c => c.deck));
  for (const d of decks) assert.ok(G.components.filter(c => c.deck === d).every(c => c.back === 'back-' + d), d + ' has its own back');
  assert.equal(decks.size, D.locations.length + 2);
  assert.equal(G.components.filter(c => c.kind === 'die').length, 1, 'no coloured dice: no gym leader has a die colour');
  assert.ok(!D.nodes.some(n => n.die && n.die.length));
});

test('its table, and the engine moves its buttons use', () => {
  const L = G.table;
  assert.ok(!G.look && L && L.screen && L.front && L.sheets.dex && L.sheets.slots, 'a layout of the engine\'s table with its main menu, Pokédex and saved games');
  assert.equal(L.autoMoves, false); assert.equal(L.tips, false);
  // what its buttons change besides the rules' actions are engine moves: the other trainers' level, a note read, Keep playing
  let s = TL.newGame(G, { seed: 7, options: { ai: 'normal', starter: 'bulbasaur' } });
  assert.equal(s.g.phase, 'map', 'a starter chosen on the main menu starts the game on the map');
  assert.equal(TL.view(G, s, 0).g.seed, s.g.seed, 'the view carries the game for the table');
  s = TL.apply(G, s, 0, { move: 'ai', args: { level: 'master' } }).state; assert.equal(s.g.ai, 'master');
  s.g.notes.push('rivals'); s = TL.apply(G, s, 0, { move: 'clearnote' }).state; assert.equal(s.g.notes.length, 0);
  assert.equal(TL.apply(G, s, 0, { move: 'keepgoing' }).ok, false, 'Keep playing only once Champion');
});

// (his game is from before it was luck who starts in the wild: they did)
// (and from before every trainer held the real cards, January 1, 2027, so what lay where is kept as it was dealt then: his-game.json, without the cards of trainers who were not in it)
const his = n => { const was = D.rules.starts; D.rules.starts = 'them'; let s = G.decode(JSON.parse(read('games/pokemon-roll/tests/his-game.json'))); for (const a of HIS.slice(0, n)) { const r = TL.apply(G, s, 0, a === 'their' ? { move: 'their' } : { move: 'act', args: { a } }); assert.ok(r.ok, r.error); s = r.state; } D.rules.starts = was; return s; };
// that game as it stood after n of its moves, on the real page, carried on with
async function onPage(n, state, more) {
  const save = { app: 1, version: G.version, game: 'pokemon-roll-t1-abc', players: [{ kind: 'human', name: 'You' }], state: G.encode(state || his(n)) };
  const p = await page('pokemon-roll', { 'tl2-pokemon-roll-file:t1-abc:save': JSON.stringify(save), ...more }); p.w.eval(`GAME_DATA.rules.starts = '${D.rules.starts === 'random' ? 'them' : D.rules.starts}'`); p.$ = q => p.d.querySelector('.is-table ' + q); p.say = () => (p.$('.status') || {}).textContent || '';
  tap(p, p.d.querySelector('[data-key=go]')); await later(700); await until(() => p.$('.prail, .phead, .maptop')); await later(60); return p;          // (on the map the camera comes closer first)
}
const until = async (f, ms = 4000) => { for (const t = Date.now(); Date.now() - t < ms; await later(20)) if (f()) return true; return false; };

test('from the map into a battle, on the real page: the road closes, then the battle is there, and the map does not come back for a moment', { skip }, async () => {
  const p = await onPage(HIS.length);
  try {
    tap(p, p.$('[data-key=at-L2]')); let back = false; assert.ok(await until(() => { if (p.$('[data-key=placing]') && p.d.querySelector('.tl-cam-copy')) back = true; return p.$('[data-key=placing]'); }), 'the battle is on the table');
    await until(() => { if (p.d.querySelector('.tl-cam-copy')) back = true; }, 900); assert.ok(!back, 'no copy of the map over it');
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('a saved game: the camera comes closer to the map that is already there, nothing rolls out, and then those you have beaten are marked from left to right', { skip }, async () => {
  const s = his(HIS.length); for (const id of ['B1', 'B2', 'B3', 'B4']) s.g.done[id] = true; s.g.notes = [];
  const save = { app: 1, version: G.version, game: 'pokemon-roll-t1-abc', players: [{ kind: 'human', name: 'You' }], state: G.encode(s) }, p = await page('pokemon-roll', { 'tl2-pokemon-roll-file:t1-abc:save': JSON.stringify(save) }); p.$ = q => p.d.querySelector('.is-table ' + q);
  try {
    const rolls = [], animate = p.w.Element.prototype.animate; await later(300); p.w.Element.prototype.animate = function (k, o) { if (this.closest('.is-table') && this.classList.contains('mat-roll')) rolls.push(1); return animate.call(this, k, o); };
    const marks = () => p.d.querySelectorAll('.is-table .place.done').length, seen = [];
    tap(p, p.d.querySelector('[data-key=go]')); await later(500); assert.ok(p.$('[data-key=at-B1]'), 'the map'); assert.equal(marks(), 0, 'as the main menu has it'); assert.ok(!p.$('.maptop')); assert.ok(p.$('[data-key=at-B2] .lktag'));
    tap(p, p.$('[data-key=at-B1]')); await later(60); assert.ok(p.$('[data-key=at-B1]'), 'a touch on the way in goes nowhere');
    await until(() => { const n = marks(); if (seen[seen.length - 1] !== n) seen.push(n); return n === 4; }); assert.deepEqual(seen, seen.slice().sort()); assert.ok(seen.length > 2, 'one after another: ' + seen); await until(() => !p.$('[data-key=at-B2] .lktag')); assert.ok(p.$('.maptop')); assert.equal(rolls.length, 0, 'no fresh map'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('a trainer you tap is left alone on the table, and is one picture all the way to their place in the fight', { skip }, async () => {
  const p = await onPage(HIS.length), $ = q => p.$(q); try {
    const spot = { left: 200, top: 300, width: 156, height: 220 }, own = p.w.Element.prototype.getBoundingClientRect, r = q => Object.assign({ right: q.left + q.width, bottom: q.top + q.height, x: q.left, y: q.top }, q);
    p.w.Element.prototype.getBoundingClientRect = function () { return this.dataset && this.dataset.key === 'at-B1' ? r(spot) : this.tagName === 'IMG' && this.closest('.ptr, .trainer') ? r({ left: 10, top: 4, width: 44, height: 44 }) : own.call(this); };
    const calls = [], animate = p.w.Element.prototype.animate; p.w.Element.prototype.animate = function (k, o) { calls.push({ e: this, k }); return animate.call(this, k, o); };
    const back = calls.length; tap(p, $('[data-key=at-B1]')); await until(() => p.d.querySelector('.figure img')); const f = p.d.querySelector('.figure'), at = ['left', 'top', 'width'].map(k => parseFloat(f.style[k]));
    assert.ok(at[0] > 200 && at[0] + at[2] < 356 && at[1] > 334 && at[1] + at[2] < 490, 'inside the room on their building: ' + at); assert.ok(calls.slice(back).some(c => c.e.dataset.key === 'at-B1' && c.k[c.k.length - 1].opacity === 0), 'the room, the roof and the name go');
    assert.ok(await until(() => $('[data-key=placing]'))); const c = calls.find(q => q.e.tagName === 'IMG' && q.e.closest('.ptr, .trainer') && /scale/.test(q.k[0].transform)); assert.ok(c, 'they come from there'); assert.ok(!p.d.querySelector('.figure'), 'there is one of them');
    const [x, y, s] = /translate\((.+)px,(.+)px\) scale\((.+)\)/.exec(c.k[0].transform).slice(1).map(Number), near = (a, b) => assert.ok(Math.abs(a - b) < .2, a + ' is ' + b); near(32 + x - 22 * s, at[0]); near(26 + y - 22 * s, at[1]); near(44 * s, at[2]); assert.equal(c.k[c.k.length - 1].transform, 'none'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('your dice wait for a tap in every round, not only the first; a Pokémon can be returned before the first roll only', () => {
  let s = TL.newGame(G, { seed: 5 }), first = 0, later1 = 0;
  for (let k = 0; k < 2500 && !G.isOver(s); k++) {
    const ms = TL.legalMoves(G, s, 0), b = s.g.battle, waits = !!(b && G.viewFor(s, 0).waits);
    if (waits && !ms.some(m => m.args && m.args.a && m.args.a.t === 'copy')) {          // (Ditto chooses whom to copy before the roll)
      assert.ok(ms.some(m => m.args && m.args.a && m.args.a.t === 'rollseen'), 'the roll is offered'); assert.ok(!Object.keys(G.viewFor(s, 0).dice).some(q => +q.split('#')[1] <= 10), 'your dice are not shown before it');
      const recall = ms.some(m => m.args && m.args.a && m.args.a.t === 'recall'); if (b.rolled) { later1++; assert.ok(!recall, 'nobody goes back in a later round'); } else first++;
      const r = TL.apply(G, s, 0, { move: 'act', args: { a: { t: 'rollseen' } } }); assert.ok(r.ok, r.error); assert.ok(!G.viewFor(r.state, 0).waits); assert.deepEqual(plain(r.state.g.battle.dice), plain(b.dice), 'the same dice'); s = r.state; continue;
    }
    s = TL.apply(G, s, 0, ms.find(m => m.move === 'auto') || ms.find(m => m.move === 'their') || ms[0]).state;
  }
  assert.ok(first > 5 && later1 > 5, first + ' first rounds, ' + later1 + ' later');
  // a game saved in the middle of a round before this was so: its dice are on the table, and it goes on
  const old = his(9); assert.ok(old.toRoll); delete old.toRoll; assert.ok(!G.viewFor(old, 0).waits); assert.ok(TL.apply(G, old, 0, { move: 'act', args: { a: { t: 'reroll', side: 0, all: true } } }).ok);
});

test('on the real page: Undo is in the menu, a first-time tip holds the dice, an attack flies as its own element, the deck flies off, a caught card stays gone', { skip, timeout: 120000 }, async t => {
  const undoRow = p => { tap(p, p.$('[data-key=menu]')); return p.$('[data-key=menu-undo]'); }, shutMenu = p => tap(p, [...p.d.querySelectorAll('.is-table button')].find(b => /^(Back|Close)/.test(b.textContent)) || p.$('.t-shade'));
  await t.test('Undo is the first row of the menu, on the map and in a fight, and never on the table', async () => {
    const p = await onPage(HIS.length); try {
      const u = undoRow(p); assert.ok(u && u.classList.contains('off'), 'nothing to take back yet'); shutMenu(p);
      tap(p, p.$('[data-key=at-B1]')); assert.ok(await until(() => p.$('.prail, .phead'))); assert.deepEqual(p.errors, []); p.close();
      const q = await onPage(6), given = () => q.d.querySelectorAll('.is-table .board .dbadge').length, had = given(); try {
        for (const e of ['pointerdown', 'pointerup', 'click']) q.$('.rail .die:not(.used)').dispatchEvent(new q.w.MouseEvent(e, { bubbles: true, cancelable: true })); await later(60); tap(q, q.$('.board .card:not(.foe)')); assert.ok(await until(() => given() > had), 'a die given'); await later(60); const u = undoRow(q); assert.ok(u && !u.classList.contains('off'), 'and it may be taken back');
        tap(q, u); assert.ok(await until(() => given() === had), 'taken back'); assert.deepEqual(q.errors, []);
      } finally { q.close(); }
    } finally { p.close(); }
  });
  await t.test('Undo after a gym leader has put a card down', async () => {
    const p = await onPage(HIS.length), cards = () => p.d.querySelectorAll('.is-table .board .card').length; p.$('.maptop').dispatchEvent(new p.w.MouseEvent('pointerdown', { bubbles: true })); try {
      tap(p, p.$('[data-key=at-B1]')); assert.ok(await until(() => cards() === 1), 'Brock has put one down'); await later(100); tap(p, undoRow(p));
      assert.ok(await until(() => p.$('[data-key=at-B1]')), 'back to where you chose him'); await later(1200); assert.ok(p.$('[data-key=at-B1]') && !cards(), 'and there it stays: his card does not go down again'); assert.deepEqual(p.errors, []);
    } finally { p.close(); }
  });
  await t.test('a card you sent out goes back when it is let go over your hand', async () => {
    const p = await onPage(HIS.length), $ = q => p.$(q), hand = () => p.d.querySelectorAll('.pfan .card').length, at = (e, type, x, y) => e.dispatchEvent(Object.assign(new p.w.MouseEvent(type, { bubbles: true, clientX: x, clientY: y }), { pointerId: 1 })); try {
      tap(p, $('[data-key=at-B1]')); assert.ok(await until(() => $('.pfan .card') && $('.slot.ok')), 'your turn: the open spots show before a card is picked'); await later(300); assert.equal($('.vsn').textContent, '2 vs 2'); const n = hand();
      tap(p, $('.pfan .card')); await later(60); if (!$('.board .card.mov')) tap(p, $('.board .slot.ok')); assert.ok(await until(() => $('.board .card.mov')), 'put down'); await later(300); assert.equal(hand(), n - 1); const ok = [...p.d.querySelectorAll('button')].find(b => /^OK/.test(b.textContent)); if (ok) { tap(p, ok); await later(300); }
      p.d.elementsFromPoint = () => [$('[data-zone="hand@0"]')]; const c = $('.board .card.mov'), root = $('.bt'); at(c, 'pointerdown', 50, 50); at(root, 'pointermove', 52, 90); at(root, 'pointermove', 54, 140); at(root, 'pointerup', 54, 140);
      assert.ok(await until(() => hand() === n), 'back in the hand'); assert.deepEqual(p.errors, []);
    } finally { p.close(); }
  });
  await t.test('the Poké Ball, then one of your cards: it goes back', async () => {
    const E = L.Engine; let s = his(HIS.length); const step = move => { const r = TL.apply(G, s, 0, move); assert.ok(r.ok, r.error); s = r.state; }; step({ move: 'act', args: { a: { t: 'go', node: 'B1' } } });
    for (let k = 0; k < 20 && s.g.battle.stage === 'place'; k++) { const ms = TL.legalMoves(G, s, 0), put = ms.find(m => m.args && m.args.a && m.args.a.t === 'place'); step(ms.find(m => m.move === 'their') || put || ms.find(m => m.args && m.args.a && m.args.a.t === 'ready')); } assert.ok(G.viewFor(s, 0).waits); const n = E.living(s.g.battle, 0).length, p = await onPage(0, s), $ = q => p.$(q); try {
      assert.ok(await until(() => $('.pball'))); for (let k = 0; k < 4; k++) { const ok = [...p.d.querySelectorAll('button')].find(b => /^OK/.test(b.textContent)); if (!ok) break; tap(p, ok); await later(200); }
      tap(p, $('.pball')); assert.ok(await until(() => $('.pball.on'))); const mine = () => [...p.d.querySelectorAll('.board .card.act')]; assert.equal(mine().length, n, 'yours can be tapped'); tap(p, mine()[0]); await later(300);
      const gap = [...p.d.querySelectorAll('button')].find(b => /Leave it empty/.test(b.textContent)); if (gap) { assert.ok(mine().length, 'a neighbour can be tapped'); tap(p, mine()[0]); }
      assert.ok(await until(() => { tap(p, $('.pball') || $('.bt')); return mine().length === n - 1 || !$('.pball'); }), 'one fewer'); assert.deepEqual(p.errors, []);
    } finally { p.close(); }
  });
  await t.test('tips', async () => {
    const s = his(4); s.g.battle.units.find(u => u.side === 1).sh = 1; const p = await onPage(0, s); try {
      assert.ok(await until(() => p.$('.tipoak')), 'a shiny: Professor Oak says what that is'); assert.match(p.say(), /Tap anywhere to roll/);
      const card = p.$('.board .card'); tap(p, p.$('.board')); await later(80); assert.match(p.say(), /Tap anywhere to roll/, 'a tap beside the tip rolls nothing'); assert.ok(p.$('.tipoak'));
      tap(p, card); await later(80); assert.ok(p.d.querySelector('.t-shade.high'), 'a card opens over it'); tap(p, p.d.querySelector('.t-shade .sheet')); await later(60);
      tap(p, button(p, /^OK/)); await later(60); assert.ok(!p.$('.tipoak')); tap(p, p.$('.board')); assert.ok(await until(() => !/Tap anywhere/.test(p.say())), 'now it rolls'); assert.deepEqual(p.errors, []);
    } finally { p.close(); }
  });
  await t.test('attacks', async () => {
    const s = his(16), p = await onPage(0, s); try {
      assert.ok(await until(() => p.$('.rail.rgo'))); const orbs = new Set(); tap(p, p.$('.rail.rgo')); await until(() => { for (const e of p.d.querySelectorAll('.orb')) orbs.add(e.textContent); }, 3000);
      const own = new Set(s.g.battle.units.map(u => { const k = L.Engine.typeOf(u); return D.elements[k[0].toUpperCase() + k.slice(1)].icon; }).concat('✚')); assert.ok(orbs.size > 0, 'something flew'); assert.ok(await until(() => p.$('.rcs .rc')), 'and what it did stays on the card'); assert.ok(p.$('.rcs .rc .b').textContent, 'with its number or word'); assert.deepEqual([...orbs].filter(q => !own.has(q)), [], 'each the picture of an element that fights here (' + [...own].join(' ') + ')'); assert.deepEqual(p.errors, []);
    } finally { p.close(); }
  });
  await t.test('the deck after Fight!', async () => {
    const p = await onPage(3); try {
      const go = button(p, /^Fight!/); assert.ok(go); tap(p, go); assert.ok(await until(() => p.$('.deckaway'))); const deck = p.$('.deckaway'); let moved = 0;
      new p.w.MutationObserver(l => { for (const m of l) for (const e of m.addedNodes) if (e === deck) moved++; }).observe(p.$('[data-key=fighting]'), { childList: true });
      assert.ok(await until(() => !deck.isConnected)); await later(30); assert.equal(moved, 0, 'it flies off in one go (put in again, its film would start over)'); assert.deepEqual(p.errors, []);
    } finally { p.close(); }
  });
  await t.test('a second finger moves the table while the first holds a die', async () => {
    const p = await onPage(5); try {
      const root = p.d.querySelector('.t-root'), board = () => p.$('.board'), die = () => p.$('.rail [data-piece]'), at = (e, type, id, x, y) => { const q = new p.w.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y }); Object.defineProperty(q, 'pointerId', { value: id }); Object.defineProperty(q, 'pointerType', { value: 'touch' }); e.dispatchEvent(q); };
      assert.ok(await until(die)); for (const [k, v] of [['scrollWidth', 900], ['clientWidth', 400]]) Object.defineProperty(p.w.HTMLElement.prototype, k, { configurable: true, get() { return this.classList.contains('board') ? v : 0; } });
      at(board(), 'pointerdown', 2, 300, 100); at(board(), 'pointermove', 2, 200, 100); assert.equal(board().scrollLeft, 0, 'one finger alone scrolls the usual way'); at(board(), 'pointerup', 2, 200, 100);
      at(die(), 'pointerdown', 1, 50, 50); at(root, 'pointermove', 1, 90, 90); const held = () => root.querySelectorAll('.t-ghost').length; assert.equal(held(), 1);
      at(board(), 'pointerdown', 2, 300, 100); at(board(), 'pointermove', 2, 200, 100); assert.equal(board().scrollLeft, 100); at(board(), 'pointerup', 2, 200, 100); assert.equal(held(), 1, 'the die stays in the hand');
      at(root, 'pointermove', 1, 120, 90); assert.equal(root.querySelector('.t-ghost').style.left, '120px'); at(root, 'pointerup', 1, 120, 90); assert.equal(held(), 0); assert.deepEqual(p.errors, []);
    } finally { p.close(); }
  });
  await t.test('a ball is crossed when its card falls, not before', async () => {
    let n = 5, s; for (; n < HIS.length; n++) if (HIS[n].t === '_go' && his(n + 1).g.battle.units.some(u => u.side === 1 && u.ko)) break; assert.ok(n < HIS.length);
    const p = await onPage(n); try {
      const dead = () => (p.$('.board').innerHTML.match(/kofall/) ? 1 : 0), balls = () => [...p.d.querySelectorAll('.balls')].map(b => (b.innerHTML.match(/#8a8f98/g) || []).length).reduce((a, b) => a + b, 0), before = balls(); let early = 0;
      assert.ok(await until(() => p.$('.rgo'))); tap(p, p.$('.rgo')); for (let k = 0; k < 400 && !dead() && balls() === before; k++) await later(10); if (balls() > before && !dead()) early++;
      assert.equal(early, 0); assert.deepEqual(p.errors, []);
    } finally { p.close(); }
  });
  await t.test('the cards to catch: a Poké Ball on the very cards that have been yours, in any game; the menu and the Pokédex, and the same choice afterwards', async () => {
    const ids = his(HIS.length - 1).g.res.pick.map(c => c.id), K = 'tl2-pokemon-roll-look-dexcaught', p = await onPage(HIS.length - 1), balls = () => ids.map((id, i) => !!p.$(`[data-key=pick${i}] .been .pbi`)); try {
      assert.ok(await until(() => p.$('[data-key=pick0]'))); tap(p, p.$('.scr')); await later(60); assert.deepEqual(balls(), ids.map(() => false), 'none has been caught yet, and standing here to be chosen is not being caught');
      p.w.localStorage.setItem(K, JSON.stringify(Object.assign(JSON.parse(p.w.localStorage.getItem(K)), { [ids[0]]: 1 }))); tap(p, p.$('[data-key=pick0]')); await later(60); assert.deepEqual(balls(), ids.map((id, i) => i === 0)); assert.ok(!p.$('[data-key=pick0]').classList.contains('owned'), 'it can still be caught');
      const same = () => p.$('[data-key=pick0]').classList.contains('sel') && !p.$('[data-key=throw]').classList.contains('off') && !p.d.querySelector('.t-shade');
      tap(p, p.$('[data-key=menu]')); await later(60); tap(p, button(p, /^Back to the game$/)); await later(60); assert.ok(same(), 'after the menu');
      tap(p, p.$('[data-key=menu]')); await later(60); tap(p, p.$('[data-key=dex]')); await later(60); assert.ok(p.d.querySelector('.dexbox')); tap(p, p.d.querySelector('.dexbox')); await later(60); tap(p, button(p, /^Done$/)); await later(900); assert.ok(same(), 'after the Pokédex'); assert.deepEqual(p.errors, []);
    } finally { p.close(); }
  });
  await t.test('Gotcha!', async () => {
    const p = await onPage(HIS.length - 1); try {
      assert.ok(await until(() => p.$('[data-key=pick0]'))); tap(p, p.$('.scr')); await later(60); tap(p, p.$('[data-key=pick0]')); await later(60); tap(p, p.$('[data-key=throw]'));
      assert.ok(await until(() => p.d.querySelector('.tl-cam-copy'), 6000), 'the camera goes to the map'); const c = p.d.querySelector('.tl-cam-copy .picks > .card'); assert.ok(c); assert.equal(c.style.opacity, '0', 'the caught card does not come back in the picture it leaves'); assert.deepEqual(p.errors, []);
    } finally { p.close(); }
  });
});

test('choosing a target: whose move it is keeps its colours, with its move lit and named; other cards that cannot be chosen are greyed', { skip }, async () => {
  const E = L.Engine, id = n => Object.values(E.CARDS).find(c => c.name === n).id;
  for (const [who, face, words, own] of [['Butterfree', 4, /Pick a side for Butterfree/, false], ['Clefairy', 3, /Tap who Clefairy heals/, true]]) {
    const g = E.newGame({ seed: 5, starter: 'bulbasaur', ai: 'normal' }), team = l => l.map(n => ({ id: id(n), sh: 0 })), b0 = E._t.startBattle(g, 'loc', 'L1', team(['Lickitung', who, 'Lickitung']), team(['Lickitung', 'Lickitung', 'Lickitung'])), side = k => b0.units.filter(u => u.side === k);
    g.phase = 'battle'; b0.cols = [0, 1, 2].map(i => [side(0)[i].uid, side(1)[i].uid]); b0.hand = [[], []]; E._t.startRound(g); const b = g.battle; b.gmReady = true; for (const u of b.units) { u.max = 20; u.hp = 9; }
    [[1, face, 1], [1, 1, 1]].forEach((d, k) => { b.dice[k] = d; b.asg[k] = {}; side(k).forEach((u, i) => { b.asg[k][u.uid] = { dice: [i], tgt: null }; }); }); assert.ok(E.apply(g, { t: 'go2' }).ok); assert.ok(b.ask && b.ask.opts);
    const p = await onPage(0, { g, pb: null, noAuto: false }); try {
      assert.ok(await until(() => p.$('.card.asker'), 6000)); const c = p.$('.card.asker'); assert.match(c.textContent, new RegExp(who)); assert.ok(!c.classList.contains('notgt')); assert.equal(c.classList.contains('tgt'), own, 'it may be a target itself');
      assert.equal(c.querySelector('.f.hot .n').textContent, String(face)); assert.match(p.say(), words); assert.ok(p.$('.askm').textContent.length); assert.equal(p.d.querySelectorAll('.is-table .card.asker').length, 1); assert.ok(p.$('.card.notgt')); assert.deepEqual(p.errors, []);
    } finally { p.close(); }
  }
});

test('a status is one token on the card; a card that loses this round is grey, and a touch anywhere on it says why', { skip }, async () => {
  const E = L.Engine, id = n => Object.values(E.CARDS).find(c => c.name === n).id, g = E.newGame({ seed: 5, starter: 'bulbasaur', ai: 'normal' }), team = l => l.map(n => ({ id: id(n), sh: 0 }));
  for (const c of Object.values(E.CARDS)) g.discard[c.loc] = g.discard[c.loc] || []; const b0 = E._t.startBattle(g, 'loc', 'L1', team(['Lickitung', 'Butterfree']), team(['Pikachu', 'Lickitung'])), side = k => b0.units.filter(u => u.side === k);
  g.phase = 'battle'; b0.cols = [0, 1].map(i => [side(0)[i].uid, side(1)[i].uid]); b0.hand = [[], []]; side(0)[0].skipNext = true; side(0)[1].poison = true; E._t.startRound(g); Object.assign(g.battle, { gmReady: true, rolled: true, dice: [[3], []], asg: [{}, {}] });
  const p = await onPage(0, { g, pb: null, noAuto: false }); try {
    assert.ok(await until(() => p.$('.card.out'), 6000)); const c = p.$('.card.out'), names = e => [...e.querySelectorAll('.t-made-of')].map(x => x.getAttribute('aria-label')); assert.deepEqual(names(c), ['Stun']); assert.doesNotMatch(c.textContent.replace(c.querySelector('.faces').textContent, ''), /💫/);
    const sick = [...p.d.querySelectorAll('.is-table .board .card:not(.out)')].find(e => names(e).length); assert.deepEqual(names(sick), ['Poison']);
    tap(p, c.querySelector('.faces')); await later(80); const s = p.d.querySelector('.stl'); assert.match(s.textContent, /^Stun.*loses its next turn/); assert.ok(s.querySelector('.t-made-of svg')); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('the Pokédex: a card\'s back is the place it has in the game now, wherever an older game met it', { skip }, async () => {
  const E = L.Engine, D = L.GAME_DATA, c = Object.values(E.CARDS).find(x => x.name === 'Vaporeon'), was = c.loc === 1 ? 2 : 1, now = D.locations.find(l => l.id === c.loc).name, K = 'tl2-pokemon-roll-look-';
  const p = await page('pokemon-roll', { [K + 'dex']: JSON.stringify({ [c.dex]: 1 }), [K + 'dexcards']: JSON.stringify({ [c.id]: 1 }), [K + 'dexfound2']: JSON.stringify({ [c.id]: [was] }) }), $ = q => p.d.querySelector(q);
  try {
    tap(p, button(p, /^Pokédex$/)); tap(p, $('.dexbox')); tap(p, [...p.d.querySelectorAll('.dxc')].find(e => /Vaporeon/.test(e.textContent)));
    assert.equal($('.dxplace').textContent, '📍 ' + now); assert.ok($('.dxv2 .dxsays .dxinfo')); assert.ok($('.dxturn .t-side.back').textContent.includes(now)); for (const k of ['width', 'height']) assert.equal($('.dxone').style[k], $('.dexbox').style[k], 'as big as the list');
    const open = () => tap(p, [...p.d.querySelectorAll('.dxc')].find(e => /Vaporeon/.test(e.textContent))); tap(p, button(p, /^All/)); assert.ok(!$('.dxone') && $('.dexbox')); open(); tap(p, [...p.d.querySelectorAll('.t-shade .sheet')].pop()); await later(900); assert.ok(!$('.dxone') && !$('.dexbox'), 'a touch beside it leaves the Pokédex'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('a beaten trainer\'s Pokémon go home: the victory page says where those live whose place you know, and not where the others do; beating them teaches you nothing', { skip }, async () => {
  const E = L.Engine, g = E.newGame({ seed: 7, starter: 'bulbasaur', ai: 'normal' }), wild = g.bosses.B2.map(c => ({ id: c.id, sh: 0 })), K = 'tl2-pokemon-roll-look-', name = c => D.locations.find(l => l.id === E.CARDS[c.id].loc).name, learned = p => JSON.parse(p.w.localStorage.getItem(K + 'dexfound2') || '{}'); assert.ok(wild.length > 1);
  g.phase = 'result'; g.done.B1 = g.done.B2 = true; g.notes = []; g.res = { win: true, node: 'B2', wild, cleared: g.bosses.B2 }; g.seenCards = { B1: [{ id: '35', sh: 0 }], B2: wild };
  for (const known of [[], wild.slice(0, 1), wild]) {
    const was = Object.fromEntries(known.map(c => [c.id, [E.CARDS[c.id].loc]])), lost = wild.filter(c => !known.includes(c)), p = await onPage(0, { g, pb: null, noAuto: false }, { [K + 'dexfound2']: JSON.stringify(was) }), $ = q => [...p.d.querySelectorAll(q)]; try {
      await later(80); const home = $('.home')[0].textContent; assert.deepEqual(learned(p), was, 'nothing learned'); assert.equal($('.homem').length, wild.length);
      for (const c of known) assert.ok($('.homeat:not(.lost)').some(e => e.querySelector('.homep').textContent === name(c) && e.querySelector(`[aria-label="${E.CARDS[c.id].name}"]`)), 'where it lives'); for (const c of lost) if (!known.some(k => name(k) === name(c))) assert.ok(!home.includes(name(c)), 'not given away');
      assert.equal($('.homeat.lost .homem').length, lost.length); assert.equal($('.homeat.lost').length, lost.length ? 1 : 0);
      if (lost.length) { assert.match(home, lost.length > 1 ? /Find these in the wild to learn where they live/ : /Find this one in the wild to learn where it lives/); assert.ok(!$('.homeat.lost button.homep').length, 'nothing to tap: the title says it all'); }
      assert.match(home, /Their team can now be found in the wild/); assert.ok(!/You know where/.test(home), 'the places say it');
      assert.deepEqual(p.errors, []);
    } finally { p.close(); }
  }
});
test('the victory page: the bubble holds only the trainer\'s words; under it one list, your turns first, and no line without news', { skip }, async () => {
  const E = L.Engine, g = E.newGame({ seed: 7, starter: 'bulbasaur', ai: 'normal' }), K = 'tl2-pokemon-roll-look-'; g.phase = 'result'; g.turn = g.bossTurns.B1 = 7; g.done.B1 = true; g.notes = [];
  for (const [wildMax, wild] of [[2, g.bosses.B1.map(c => ({ id: c.id, sh: 0 }))], [undefined, []]]) {
    g.res = { win: true, node: 'B1', wild, cleared: g.bosses.B1, wildMax }; const p = await onPage(0, { g, pb: null, noAuto: false }, { [K + 'dexfound2']: '{}' }); try {
      assert.equal(p.$('.bubble').textContent, 'Brock“' + D.nodes.find(n => n.id === 'B1').say + '”'); const l = [...p.d.querySelectorAll('.vline')].map(e => e.textContent); assert.match(l[0], /^You beat Brock in 7 turns .*New best!/);
      assert.deepEqual(l.slice(1), wildMax ? ['You can now face up to 2 wild Pokémon', 'Their team can now be found in the wild'] : []); assert.equal(!!p.$('.homes'), !!wildMax); assert.deepEqual(p.errors, []);
    } finally { p.close(); }
  }
});
test('no shield stands on a card that always blocks: its ability says so', { skip }, async () => {
  const E = L.Engine, id = n => Object.values(E.CARDS).find(c => c.name === n).id, g = E.newGame({ seed: 5, starter: 'bulbasaur', ai: 'normal' }), team = l => l.map(n => ({ id: id(n), sh: 0 })), nido = Object.values(E.CARDS).filter(c => /per Nido ally/.test(c.ability) && /block/.test(c.ability)).map(c => c.name); assert.equal(nido.length, 2);
  const b0 = E._t.startBattle(g, 'loc', 'L1', team(['Metapod'].concat(nido)), team(['Shellder', 'Onix', 'Kakuna'])), side = k => b0.units.filter(u => u.side === k); g.phase = 'battle'; b0.cols = [0, 1, 2].map(i => [side(0)[i].uid, side(1)[i].uid]); b0.hand = [[], []]; E._t.startRound(g); g.battle.gmReady = true;
  const p = await onPage(0, { g, pb: null, noAuto: false }); try { assert.ok(await until(() => p.d.querySelectorAll('.board .card .side').length === 6, 6000)); for (const s of p.d.querySelectorAll('.board .card .side')) assert.match(s.textContent, /^♥ \d+\/\d+Lv \S+$/); assert.deepEqual(p.errors, []); } finally { p.close(); }
});
test('a legendary you were told about: the Pokédex knows its place, and has a page for it that does not count as seen', { skip }, async () => {
  const E = L.Engine, K = 'tl2-pokemon-roll-look-', s = TL.newGame(G, { seed: 7, options: { ai: 'normal', starter: 'charmander' } }), m = Object.values(E.CARDS).find(c => c.name === 'Mewtwo'), g = s.g; g.phase = 'map'; g.notes = []; g.legend = [m.id].concat(g.legend.filter(i => i !== m.id)); g.legendDue = true; E._t.maybeSpecial(g); assert.equal(g.notes[0], 'legend:' + m.id);
  const p = await onPage(0, s), $ = q => p.d.querySelector(q); try {
    assert.ok(await until(() => /Mewtwo is hiding at Cinnabar Island/.test(p.d.body.textContent))); assert.deepEqual(JSON.parse(p.w.localStorage.getItem(K + 'dexfound2'))[m.id], [m.loc]); tap(p, button(p, /Go find it/)); await later(80);
    tap(p, $('.place .legpin')); await later(80); assert.equal($('.legat').textContent, '📍 Cinnabar Island'); tap(p, button(p, /^OK$/)); await later(80);
    tap(p, $(`[data-key="at-${D.nodes.find(n => n.loc === 8).id}"] .eye`)); await later(80); assert.match($('.glance').textContent, /Mewtwo/); assert.match($('.loctx').textContent, new RegExp(/–/.source)); tap(p, button(p, /^OK$/)); await later(80);
    const n = Object.keys(JSON.parse(p.w.localStorage.getItem(K + 'dex'))).length; tap(p, $('.t-menu-btn')); await later(80); tap(p, button(p, /^Pokédex$/)); await until(() => $('.dexbox')); tap(p, $('.dexbox')); await later(80); assert.match($('.dxcount').textContent, new RegExp('^' + n + ' of .* seen'));
    const cell = [...p.d.querySelectorAll('.dxc')].find(e => /Mewtwo/.test(e.textContent)); assert.ok(cell.querySelector('.sil > img')); tap(p, cell); await later(80); assert.equal($('.dxplace').textContent, '📍 Cinnabar Island'); assert.ok($('.dxone .card.sil')); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('the i on the map: the cards you have met at a place, a "?" for the others; Bill and the Dojo keep theirs a surprise', { skip }, async () => {
  const E = L.Engine, g = E.newGame({ seed: 7, starter: 'bulbasaur', ai: 'normal' }); g.phase = 'map'; g.visitors = ['bill']; g.notes = []; const ids = g.decks[5].concat(g.discard[5] || []), one = ids[0], vap = Object.values(E.CARDS).find(c => c.name === 'Vaporeon'); g.sh[one] = 1;
  const low = Math.min(...g.decks[4].map(i => E.CARDS[i].level)); g.decks[4] = g.decks[4].filter(i => E.CARDS[i].level === low); g.discard[4] = [];
  const p = await onPage(0, { g, pb: null, noAuto: false }), put = (k, v) => p.w.localStorage.setItem('tl2-pokemon-roll-look-' + k, JSON.stringify(v)); try {
    tap(p, p.d.querySelector('[data-key="at-L4"] .eye')); await later(80); assert.match(p.d.querySelector('.loctx').textContent, /Level \d+ right now/, 'only the levels still in the piles'); tap(p, button(p, /^OK$/)); await later(80);
    // the Poké Ball (Patrick, December 31, 2026): on a card that has been yours and not on one you only met; a "?" stays a plain "?", caught or not
    const two = ids.find(i => i !== one), info = async () => { tap(p, p.d.querySelector('[data-key="at-L5"] .eye')); await later(80); const r = [...p.d.querySelectorAll('.glance .card')].map(c => [c.closest('[data-key]').dataset.key, !!c.querySelector('.been .pbi')]), n = p.d.querySelectorAll('.glance .pbi').length; tap(p, button(p, /^OK$/)); await later(80); return { met: Object.fromEntries(r), n }; };
    put('dexfound2', { [one]: [5], [two]: [5] }); put('dexcaught', { [two]: 1, [ids[2]]: 1 }); assert.deepEqual(await info(), { met: { ['gl' + one]: false, ['gl' + two]: true }, n: 1 }); put('dexcaught', {}); assert.equal((await info()).n, 0);
    put('dexfound2', { [one]: [5] }); put('dexshiny', { [one]: 1 }); put('dexcards', { [vap.id]: 1 });
    tap(p, p.d.querySelector('[data-key="at-L5"] .eye')); await later(80); const at = q => [...p.d.querySelectorAll('.glance ' + q)];
    assert.equal(at('.glc').length, ids.length); assert.equal(at('.glq').length, ids.length - 1); assert.equal(at('.card').length, 1); assert.ok(at('.card')[0].classList.contains('shiny')); assert.match(at('.card')[0].textContent, new RegExp(E.CARDS[one].name)); assert.equal(at('.glkind').length, new Set(ids.map(i => E.CARDS[i].type)).size);
    for (const i of ids.slice(1)) if (E.CARDS[i].name !== E.CARDS[one].name) assert.ok(!p.d.querySelector('.glance').textContent.includes(E.CARDS[i].name), 'a card you have not met is not named'); tap(p, button(p, /^OK$/)); await later(80);
    assert.equal(p.d.querySelector('.place.visitor .eye'), null, 'a visitor has no i: the touch itself tells'); tap(p, p.d.querySelector('.place.visitor')); await later(80); assert.ok(button(p, /^Not now$/) && button(p, /^Challenge!$/)); assert.equal(p.d.querySelectorAll('.glcards .glq').length, 3); assert.equal(p.d.querySelectorAll('.glcards .card').length, 0, 'not even one the Pokédex knows'); for (const d of Object.values(L.GAME_DATA.specials.defs)) assert.doesNotMatch((d.info || '') + (d.say || ''), /Vaporeon|Jolteon|Flareon|Eevee|evolution/i);
    tap(p, button(p, /^Not now$/)); await later(80); assert.ok(p.d.querySelector('.place.visitor'), 'still on the map'); tap(p, p.d.querySelector('.place.visitor')); await later(80); tap(p, button(p, /^Challenge!$/)); await later(1500); assert.equal(p.d.querySelector('.place'), null, 'the fight has begun'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('saved games: each shows its level of difficulty, whatever word an older game has for it; with one alone, Continue does', { skip }, async () => {
  const save = (id, ai) => { const s = TL.newGame(G, { seed: 7, options: { starter: 'charmander' } }); if (ai) s.g.ai = ai; else delete s.g.ai; return { ['tl2-pokemon-roll-file:' + id + ':save']: JSON.stringify({ app: 1, version: G.version, game: 'pokemon-roll-' + id, at: 1000 + id.length, players: [{ kind: 'human', name: 'You' }], state: G.encode(s) }) }; }, go = p => p.d.querySelector('[data-key=go]');
  let all = {}; [['a', 'easy'], ['bb', 'normal'], ['ccc', 'medium'], ['dddd', 'master'], ['eeeee', 'hard'], ['ffffff', null]].forEach(([id, ai]) => { all = { ...all, ...save(id, ai) }; }); const p = await page('pokemon-roll', all); try {
    assert.equal(go(p).textContent, 'Continue'); tap(p, go(p)); await later(60); assert.deepEqual([...p.d.querySelectorAll('.slotb .lvtag')].map(e => e.textContent), ['Skilled', 'Master', 'Master', 'Skilled', 'Skilled', 'Casual']); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
  const q = await page('pokemon-roll', save('a', 'master')); try { assert.match(go(q).textContent, /^ContinueCharmanderMaster$/); tap(q, go(q)); assert.ok(await until(() => q.d.querySelector('.maptop')), 'and it opens the game'); assert.deepEqual(q.errors, []); } finally { q.close(); }
});
test('the i of a place, opened in a battle there: a Pokémon shows the moment it is on the table, and what a Ditto copies teaches nothing', { skip }, async t => {
  starts(t, 'them'); const E = L.Engine, K = 'tl2-pokemon-roll-look-dexfound2', dit = Object.values(E.CARDS).find(c => c.name === 'Ditto'), nodeOf = D.nodes.find(n => n.loc === dit.loc).id, g0 = TL.newGame(G, { seed: 7, options: { ai: 'normal', starter: 'charmander' } }); g0.g.phase = 'map'; g0.g.notes = []; g0.g.done = Object.fromEntries(D.nodes.filter(n => n.gym).map(n => [n.id, true]));
  g0.g.decks[dit.loc] = [dit.id].concat(g0.g.decks[dit.loc].filter(i => i !== dit.id)); const all = g0.g.decks[dit.loc].length, p = await onPage(0, g0), $ = q => [...p.d.querySelectorAll(q)], info = () => [$('.loctx .pbox').map(e => e.textContent), $('.glance .card').map(e => e.closest('[data-key]').dataset.key), $('.glance .glc').length]; try {
    tap(p, $(`[data-key="at-${nodeOf}"]`)[0]); assert.ok(await until(() => p.$('.card.foe'), 9000), 'it is on the table'); tap(p, p.$('[data-key=placing] .eye') || p.$('.eye')); await later(80);
    assert.deepEqual(info(), [[(all - 1) + 'in the draw pile', '0in the discard pile', '1on the table'], ['gl' + dit.id], all]); assert.deepEqual(JSON.parse(p.w.localStorage.getItem(K)), { [dit.id]: [dit.loc] }, 'the Pokédex knows it too'); tap(p, button(p, /^OK$/)); await later(80); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
  const s = TL.newGame(G, { seed: 7, options: { ai: 'normal', starter: 'charmander' } }), g = s.g; g.phase = 'battle'; g.notes = []; E._t.startBattle(g, 'loc', nodeOf, [{ id: g.coll[0].id, sh: 0 }], [{ id: dit.id, sh: 0 }]); const b = g.battle, u = x => b.units.find(q => q.side === x), vap = Object.values(E.CARDS).find(c => c.name === 'Vaporeon'); b.mode = 'wild'; b.loc = dit.loc; b.cols = [[u(0).uid, u(1).uid]]; b.hand = [[], []]; Object.assign(u(1), { was: dit.id, id: vap.id, copied: true }); E._t.startRound(g); b.gmReady = true; b.copyAsk = [];
  const q = await onPage(0, s); try { assert.deepEqual(Object.keys(JSON.parse(q.w.localStorage.getItem(K))), [dit.id]); assert.deepEqual(q.errors, []); } finally { q.close(); }
});
test('a legendary, spotted or set free by beating its trainer, is shuffled into what is left of the draw pile, and the discard pile stays; with none left, it and the discard pile are the new draw pile', () => {
  const E = L.Engine, sizes = [0, 1, 4]; for (const how of ['spotted', 'set free']) { const at = {}; for (let seed = 1; seed <= 180; seed++) {
    const g = E.newGame({ seed, starter: 'bulbasaur', ai: 'normal' }), loc = E.CARDS[g.legend[0]].loc, left = sizes[seed % 3]; if (g.decks[loc].length < left + 4) continue; g.phase = 'map'; g.notes = []; const mate = how === 'set free' ? g.decks[loc].pop() : null;
    g.discard[loc] = g.decks[loc].splice(left); const deck = [...g.decks[loc]], disc = [...g.discard[loc]], id = g.legend[0];
    if (mate) { g.legend.shift(); g.held = { E4: seed % 2 ? [mate, id] : [id, mate] }; E._t.releaseTeam(g, 'E4', true); } else { g.legendDue = true; E._t.maybeSpecial(g); assert.equal(g.notes[0], 'legend:' + id); }          // (mate: another card of the trainer's, from the same place)
    assert.deepEqual([...g.discard[loc]], left ? disc : []); assert.deepEqual([...g.decks[loc]].sort(), deck.concat(left ? [] : disc, id, mate || []).sort()); (at[left] = at[left] || []).push(g.decks[loc].indexOf(id) / (g.decks[loc].length - 1));
  } for (const n of sizes) { assert.ok(at[n].length > 20); assert.ok(at[n].includes(0) && at[n].some(x => x > .7), how + ', ' + n + ' left: anywhere in it'); } }
  const g = E.newGame({ seed: 3, starter: 'bulbasaur', ai: 'normal' }), one = g.decks[1].pop(); g.discard[1] = g.decks[1]; g.decks[1] = []; const disc = [...g.discard[1]]; g.held = { B1: [one] }; E._t.releaseTeam(g, 'B1', true); assert.deepEqual([[...g.decks[1]], [...g.discard[1]]], [[one], disc], 'an ordinary card set free alone changes nothing else');
  const none = E.newGame({ seed: 3, starter: 'bulbasaur', ai: 'normal' }), id = none.legend[0], loc = E.CARDS[id].loc; none.phase = 'map'; none.decks[loc] = []; none.discard[loc] = []; none.legendDue = true; E._t.maybeSpecial(none); assert.deepEqual([...none.decks[loc]], [id], 'nothing there at all');
});
test('the legendaries in the wild: a spotted one and one a beaten trainer let go, wherever in its place it lies, until you catch it', () => {
  const E = L.Engine, g = E.newGame({ seed: 7, starter: 'bulbasaur', ai: 'normal' }), legs = Object.values(E.CARDS).filter(c => c.legend).map(c => c.id), wild = () => [...E.wildLegends(g)];
  assert.deepEqual(wild(), [], 'none to begin with'); g.phase = 'map';
  g.notes = []; g.legendDue = true; E._t.maybeSpecial(g); const one = g.notes[0].slice(7); assert.deepEqual(wild(), [one], 'spotted');
  const two = legs.find(id => id !== one); g.legend = g.legend.filter(id => id !== two); g.held = { E4: [two] }; assert.deepEqual(wild(), [one], 'a trainer has it');
  E._t.releaseTeam(g, 'E4', false); assert.deepEqual(wild(), [one], 'you lost: it stays theirs'); assert.ok(g.legend.includes(two));
  g.legend = g.legend.filter(id => id !== two); g.held = { E4: [two] }; E._t.releaseTeam(g, 'E4', true); assert.deepEqual(wild().sort(), [one, two].sort(), 'you won: it went home');
  const l = E.CARDS[one].loc; g.decks[l] = g.decks[l].filter(id => id !== one); g.discard[l].push(one); assert.deepEqual(wild().sort(), [one, two].sort(), 'you met it and did not take it');
  g.discard[l] = g.discard[l].filter(id => id !== one); g.coll.push({ uid: g.nextUid++, id: one, sh: 0 }); assert.deepEqual(wild(), [two], 'caught');
});
test('the legendaries in the wild, on the real page: each is a pin on its place on the map, also one a trainer let go; a touch lists them all', { skip }, async () => {
  const E = L.Engine, game = ids => { const g = E.newGame({ seed: 7, starter: 'bulbasaur', ai: 'normal' }); g.phase = 'map'; g.notes = []; for (const id of ids) { g.legend = g.legend.filter(x => x !== id); g.decks[E.CARDS[id].loc].push(id); } return { g, pb: null, noAuto: false }; };          // (nothing but the cards in the decks says so, as after a trainer, or in an older saved game)
  const none = await onPage(0, game([])); try { assert.ok(none.d.querySelector('.mypile')); assert.equal(none.d.querySelector('.legpin'), null); } finally { none.close(); }
  const two = ['Mewtwo', 'Articuno'].map(n => Object.values(E.CARDS).find(c => c.legend && c.name === n)), at = l => 'at-' + D.nodes.find(n => n.loc === l).id, p = await onPage(0, game(two.map(c => c.id))), $ = q => [...p.d.querySelectorAll(q)]; try {
    assert.deepEqual($('.legpin').map(e => [e.getAttribute('aria-label').split(':')[0], e.closest('.place').getAttribute('data-key')]).sort(), [['Articuno', at(7)], ['Mewtwo', at(8)]]); assert.deepEqual(JSON.parse(p.w.localStorage.getItem('tl2-pokemon-roll-look-dexfound2')), { [two[0].id]: [8], [two[1].id]: [7] }, 'and the Pokédex knows');
    tap(p, $('.legpin')[0]); await later(80); assert.deepEqual($('.legone').map(e => [e.querySelector('.card').textContent.match(/Mewtwo|Articuno/)[0], e.querySelector('.legat').textContent]), [['Articuno', '📍 Seafoam Islands'], ['Mewtwo', '📍 Cinnabar Island']]);
    tap(p, $('.legat')[1]); await later(80); assert.match(p.d.querySelector('.locinfo').textContent, /Cinnabar Island.*Mewtwo/); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('"<^ or ^>": you pick a side, never the card both sides hit', { skip }, async () => {
  const E = L.Engine, id = n => Object.values(E.CARDS).find(c => c.name === n).id, g = E.newGame({ seed: 5, starter: 'bulbasaur', ai: 'normal' }), team = l => l.map(n => ({ id: id(n), sh: 0 })), P = 'Lickitung';
  const b0 = E._t.startBattle(g, 'loc', 'L1', team([P, 'Butterfree', P]), team([P, P, P])), side = k => b0.units.filter(u => u.side === k); g.phase = 'battle'; b0.cols = [0, 1, 2].map(i => [side(0)[i].uid, side(1)[i].uid]); b0.hand = [[], []]; E._t.startRound(g); const b = g.battle; b.gmReady = true; for (const u of b.units) { u.max = 20; u.hp = 9; }
  [[1, 4, 1], [1, 1, 1]].forEach((d, k) => { b.dice[k] = d; b.asg[k] = {}; side(k).forEach((u, i) => { b.asg[k][u.uid] = { dice: [i], tgt: null }; }); }); assert.ok(E.apply(g, { t: 'go2' }).ok); const foe = side(1).map(u => u.uid);
  assert.deepEqual(E.sidesOf(b), [{ all: [foe[0], foe[1]], tgt: foe[0] }, { all: [foe[1], foe[2]], tgt: foe[2] }]);
  const p = await onPage(0, { g, pb: null, noAuto: false }); try {
    assert.ok(await until(() => p.d.querySelectorAll('.duob').length === 2, 6000)); const two = [...p.d.querySelectorAll('.duob')].map(e => e.textContent.replace(/[^◀▲▶]/g, '')); assert.deepEqual(two, ['◀▲', '▲▶']); assert.equal(p.d.querySelectorAll('.card.both').length, 3); assert.ok(!p.d.querySelector('.card.tgt'));
    tap(p, p.d.querySelectorAll('.card.both')[1]); await later(60); assert.equal(p.d.querySelectorAll('.duob').length, 2, 'the middle one says nothing'); assert.match(p.d.body.textContent, /Both choices hit this one/);
    tap(p, p.d.querySelectorAll('.duob')[1]); await later(80); assert.equal(p.d.querySelectorAll('.duob').length, 0); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('the Pokédex: it comes up, opens and you go into its screen; a touch takes the film to its end', { skip }, async () => {
  const p = await page('pokemon-roll', {}), $ = q => p.d.querySelector(q);
  try {
    tap(p, button(p, /^Pokédex$/)); assert.ok($('.t-film.high .pdex .pdlid') && $('.dexbox'), 'the film, over the Pokédex itself');
    tap(p, $('.dexbox')); assert.ok(!$('.t-film') && $('.dexbox'));
    tap(p, p.d.querySelector('.t-shade .sheet')); assert.ok($('.t-film .pdex'), 'a touch beside it shuts it'); await later(900); assert.ok(!$('.dexbox') && !$('.t-film'));
    tap(p, button(p, /^Hall of Fame/)); assert.ok($('.t-film .t-doorway .t-leaf.l') && $('.hall'), 'through its doors'); tap(p, $('.hall')); assert.ok(!$('.t-film') && $('.hall [data-key="hmachine"]') && $('[data-key="hcase"]') && $('[data-key="hstatue"]')); assert.match($('.hall').textContent, /No wins yet/); assert.ok(!$('.hflame'), 'no flame before the first win');
    tap(p, button(p, /^Leave/)); await later(900); assert.ok(!$('.hall') && !$('.t-film'), 'and out again');
    tap(p, button(p, /^New game/)); const all = p.d.querySelectorAll('.aiblurb > *'), on = () => [...all].filter(e => !e.classList.contains('t-not')); assert.equal(all.length, 3, 'every level keeps its place'); assert.equal(on().length, 1); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('the map: every place, trainer and visitor has a spot of its own on Kanto, and none lies on another', () => {
  const K = vm.runInThisContext('PokemonRollKanto');
  const box = (n, deck) => { const [x, y] = K.at(n) || [], w = deck ? K.DW : K.BW, h = deck ? K.DH : K.BH; assert.ok(x - w / 2 >= 0 && x + w / 2 <= K.W && y - h / 2 >= 0 && y + h / 2 <= K.H, n.id + ' is on the map'); return [x - w / 2, y - h / 2, x + w / 2, y + h / 2]; };
  const all = new Map(); for (const n of D.nodes) all.set(K.at(n), [n.id, box(n, n.kind === 'loc')]); assert.deepEqual(K.SPOT.V_bill, K.SPOT.V_dojo, 'only one visitor at a time'); for (const id of ['V_bill']) all.set(K.SPOT[id], [id, box({ id })]);
  assert.ok(K.DW * K.DH > K.BW * K.BH, 'the wild places are the bigger ones'); for (const [k, x, y] of K.STANDS) assert.ok(K.MARKS[k] && x > 0 && x < K.W && y > 0 && y <= K.H, k + ' stands on the map');
  const l = [...all.values()]; l.forEach(([a, p], i) => l.slice(i + 1).forEach(([b, q]) => assert.ok(p[2] <= q[0] || q[2] <= p[0] || p[3] <= q[1] || q[3] <= p[1], a + ' lies on ' + b)));
});

// Patrick, December 31, 2026, about the road to Mt. Silver: "it gets covered up by another mountain on the way there"
test('the map: nothing lies over a road, the towns stand clear of the buildings you tap, and the Power Plant comes before Misty and Lt. Surge', () => {
  vm.runInThisContext(read('engine/pixels.js'), { filename: 'engine/pixels.js' });
  const K = vm.runInThisContext('PokemonRollKanto'), { p, road } = K.paint(), paved = new Set(['#7d5638', '#a37348', '#c79762', '#8794b8', '#b99a62', '#fdfaf0', '#d9deeb', '#f3e2b0'].map(K.calm)), hidden = [];
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (road.has(x, y) && !paved.has(p.at(x, y))) hidden.push([x * K.PX, y * K.PX].map(Math.round)); assert.deepEqual(hidden.slice(0, 5), [], hidden.length + ' pixels of road are covered');
  for (const [k, x, y] of K.STANDS) if (/house|tower/.test(k)) for (const n of D.nodes) { const [a, b] = K.at(n), deck = n.kind === 'loc', w = (deck ? K.DW : K.BW) / 2 + 6, h = (deck ? K.DH : K.BH) / 2; assert.ok(Math.abs(x - a) >= w || y <= b - h || y - 8 >= b + h, `a ${k} at ${x},${y} under ${n.id}`); }
  assert.ok(K.SPOT.L3[0] < K.SPOT.B2[0] && K.SPOT.L3[0] < K.SPOT.B3[0]);
  for (const n of D.nodes) if (n.gym && n.id !== 'B8') { assert.deepEqual([...K.RINGS[n.id]].sort(), D.nodes.filter(q => (q.needs || []).includes(n.id)).map(q => q.id).sort(), 'the ring of ' + n.name); for (const q of K.RINGS[n.id]) { const r = K.ring(n.id), [x, y] = K.SPOT[q]; assert.ok(x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h); } }
});

test('every wild place has its picture and every trainer a room: one for the first Elite Four opponent, another for Lance, one for all the last opponents', () => {
  vm.runInThisContext(read('engine/pixels.js'), { filename: 'engine/pixels.js' });
  const A = vm.runInThisContext('PokemonRollArt'), P = vm.runInThisContext('PokemonRollPlaces'), room = id => A.art.portrait(id).split('<image')[0];
  for (const n of D.nodes) if (n.kind === 'loc') { assert.match(P.wild(n.loc), /fill="#[0-9a-f]{6}"/, n.name); assert.ok(A.art.back(n.loc).includes(P.wild(n.loc)), n.name); } else if (n.kind === 'boss') assert.ok(A.hasScene(n.id), n.name);
  assert.equal(room('E1'), room('E2')); assert.equal(room('E1'), room('E3')); assert.notEqual(room('E1'), room('E4')); assert.equal(room('F1'), room('F2')); assert.equal(room('F1'), room('F3')); assert.equal(new Set(['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'E1', 'E4', 'F1'].map(room)).size, 11);
});

test('a round in steps: healing first and only when there is any, your attacks, theirs; what each step says adds up to what really happened to every card', () => {
  const E = L.Engine, S = G.table._t, all = Object.values(E.CARDS).map(c => c.id); let rounds = 0, kinds = new Set();
  for (let seed = 1; seed <= 45; seed++) {
    const s = E.newGame({ seed, starter: D.starters[seed % D.starters.length].key, ai: LV[seed % 3] }); for (const n of D.nodes) if (n.id !== 'B8') s.done[n.id] = 1;
    for (let i = 0; i < 9; i++) { const id = all[E.ri(s, all.length)]; if (!s.coll.some(c => c.id === id)) s.coll.push({ uid: s.nextUid++, id, sh: 0 }); } s.bosses.B8 = s.bosses.B8.map(() => ({ id: all[E.ri(s, all.length)], sh: 0 }));
    E.apply(s, { t: 'go', node: 'B8' });
    for (let k = 0, last = -1; s.battle && s.phase === 'battle' && k < 3000; k++) {
      const b = s.battle; if (b.stage === 'resolved' && b.round !== last && b.events.length) {
        last = b.round; rounds++; const steps = S.stepsOf(b).map(x => S.prepare(b, x)), order = ['first', 'heal', 0, 1, 'end'], keys = steps.map(x => order.indexOf(x.key)), really = {};
        assert.deepEqual(keys, keys.slice().sort((x, y) => x - y), 'in their order, each once'); for (const x of steps) { if (x.key === 'heal') assert.ok(Object.keys(x.nets).length || Object.keys(x.says).length, 'no empty healing'); for (const u in x.says) for (const q of x.says[u]) assert.ok(q.words && !/undefined|NaN|null/.test(q.words), q.words); }
        for (const u of b.units) really[u.uid] = Math.max(0, b.before[u.uid]); for (const e of b.events) { if (e.t === 'dmg' || e.t === 'heal') really[e.u] = e.hp; if (e.t === 'ab') kinds.add(e.k); }
        assert.deepEqual(plain(steps[steps.length - 1].last), really, 'the last step ends where the round ended');
        for (const x of steps) for (const u of b.units) { const sum = (x.nets[u.uid] || []).reduce((n, q) => n + (q.k === 'hurt' ? -q.n : q.n), x.from[u.uid]); if (!x.hung.includes(u.uid) && !b.events.some(e => e.k === 'survive' && e.u === u.uid)) assert.equal(x.to[u.uid], Math.max(0, sum), E.CARDS[u.id].name + ': the numbers add up'); }
      }
      const m = (b.stage === 'place' || !b.gmReady) && L.Bots.step(s, s.ai); if (m && E.apply(s, m).ok) continue; const h = L.Bots.heroStep(s, 'normal'); if (!h || !L.Bots.applyHero(s, h).ok) break;
    }
  }
  assert.ok(rounds > 150, rounds + ' rounds'); assert.ok(kinds.size > 30, kinds.size + ' kinds of abilities seen');
  // every ability the rules tell of has words, and there are none for what they never tell
  const src = read('games/pokemon-roll/rules.js'), told = [...src.matchAll(/\babil\(b, (?:[^(),']|\([^()]*\))+, '(\w+)'/g)].map(m => m[1]); assert.ok(told.length > 35, told.length); for (const k of new Set([...told, ...kinds])) assert.ok(S.SAYS[k], k + ' has words'); for (const k in S.SAYS) assert.ok(src.includes(`'${k}'`), k + ' is told of');
});
test('a round in steps, on the real page: a tap plays your attacks, a tap in the middle makes it faster and a second one goes on to theirs, a finished step waits for a tap', { skip, timeout: 60000 }, async () => {
  // (what is on the table is looked at all the time, never after a set pause: the page may be slow, as when everything is tested at once)
  const both = his(7), b = both.g.battle; b.dice[0][0] = 6; b.units.find(u => u.side === 1).hp = 9;          // (a round in which both of them strike, and both are left)
  const p = await onPage(0, both), rail = () => ((p.d.querySelector('.rail') || {}).textContent || ''), go = '.rail.rgo', waits = () => /Tap to go on/.test(rail()), on = () => (/Your attacks|Their attacks|Healing|Before the attacks|The end of the round/.exec(rail()) || [''])[0];
  const touch = () => { const e = p.$('.board'); e.dispatchEvent(Object.assign(new p.w.MouseEvent('pointerdown', { bubbles: true }), { pointerId: 1 })); tap(p, e); }, seen = []; try {
    assert.ok(await until(() => p.$(go), 15000)); tap(p, p.$(go)); assert.ok(await until(on, 15000), rail());
    for (let h = on(); h && seen.length < 6; h = on()) {
      assert.ok(!seen.includes(h), 'each step once: ' + seen.concat(h)); seen.push(h);
      if (seen.length % 2 === 0) { assert.ok(await until(waits, 15000), 'it waits'); await later(1500); assert.equal(on(), h, 'and stays'); }
      else if (!waits()) { touch(); assert.equal(on(), h, 'faster, and nothing left out'); }          // (a page so slow that the step has been played already waits for the one touch)
      touch(); assert.ok(await until(() => on() !== h, 15000), 'on to the next: ' + h);
    }
    assert.deepEqual(seen, ['Your attacks', 'Their attacks']); assert.ok(!p.$('.nett') && !p.$('.told'), 'and the table is clear again'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('a round is heard beat by beat as it is played, and nothing before it lands', { skip, timeout: 60000 }, async () => {
  const p = await onPage(16), heard = [], play = p.w.TL.sound.play; p.w.TL.sound.play = (n, o) => { heard.push(n); return play(n, o); };
  try {
    const own = p.w.TL.sound.names(); for (const n of ['spring', 'hit', 'bighit', 'shield', 'mend', 'faint', 'badge']) assert.ok(own.includes(n), n);
    const hits = () => heard.filter(n => ['hit', 'bighit', 'shield', 'mend', 'miss'].includes(n)).length, go = '.rail.rgo'; assert.ok(await until(() => p.$(go))); tap(p, p.$(go)); assert.equal(hits(), 0, 'not as the button is touched');
    assert.ok(await until(hits, 9000), 'the first beat is heard: ' + heard); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('the Hall of Fame: every win keeps its number, and what they tell together', () => {
  const H = vm.runInThisContext('PokemonRollHall'), C = L.Engine.CARDS, D = L.GAME_DATA, [a, b, c] = Object.values(C).filter(x => x.loc && x.level > 3).filter((x, i, l) => l.findIndex(y => y.dex === x.dex) === i).map(x => x.id);
  const F = H.facts([{ t: 30, turns: 40, ai: 'normal', team: [{ id: '6.6', sh: 0 }, { id: a, sh: 0 }] }, { t: 10, turns: 50, ai: 'normal', starter: 'squirtle', team: [{ id: a, sh: 1 }, { id: 'gone', sh: 0 }] }, { t: 20, turns: 45, ai: 'hard', starter: 'charmander', team: [{ id: a, sh: 0 }, { id: a, sh: 0 }, { id: b, sh: 0 }] }], C, D.starters);
  assert.equal(F.list.map(r => r.no + ':' + r.turns).join(' '), '1:50 2:45 3:40', 'the oldest is No. 1'); assert.equal(F.list[0].team.length, 1, 'a card that is no more'); assert.equal(F.list[1].ai, 'master', 'a level under its old name');
  assert.equal(F.loyal[0].id, a); assert.equal(F.loyal[0].n, 3, 'twice on one team is one win'); assert.equal(F.starters.charmander, 2, 'an old win without its starter: seen in the team'); assert.equal(F.starters.squirtle, 1); assert.equal(F.starters.pikachu, 0); assert.ok(F.won.has(C[b].dex) && !F.won.has(C[c].dex)); assert.equal(H.facts(null, C, D.starters).list.length, 0);
  for (const [w, h] of [[137, 197], [134, 292], [197, 137], [292, 134], [288, 158]]) { const L = H.plan({ w, h }), all = [L.machine, L.badges, L.statue, ...L.torches]; for (const [x, y, l, m] of all) assert.ok(x >= 0 && y >= 0 && x + l <= w && y + m <= h, `${w} x ${h}: everything stands in the room`); all.forEach((p, i) => all.slice(i + 1).forEach(q => assert.ok(p[0] + p[2] <= q[0] || q[0] + q[2] <= p[0] || p[1] + p[3] <= q[1] || q[1] + q[3] <= p[1], `${w} x ${h}: nothing stands in something else`))); }
});

test('the Hall of Fame on the page: the machine turns its wins over, and becoming Champion goes through it to the last picture', { skip }, async () => {
  const p = await page('pokemon-roll', { 'tl2-pokemon-roll-look-hof': JSON.stringify([[50, 'normal'], [41, 'easy'], [60, 'normal']].map(([turns, ai], i) => ({ t: 1000 + i, turns, size: 'short', ai, starter: 'charmander', team: [{ id: '6.6', sh: 0 }] }))), 'tl2-pokemon-roll-look-scores': '{"short":{"B1":5,"game":41}}' }), $ = q => p.d.querySelector(q), no = () => $('.hpcno').textContent, by = k => $(`[data-key="${k}"]`);
  try {
    tap(p, button(p, /^Hall of Fame/)); tap(p, $('.hall')); assert.ok($('.hflame')); assert.match($('.hall').textContent, /3 wins.*Badges 1\/8.*Charizard/);
    tap(p, by('hmachine')); tap(p, $('.hofpage')); assert.match(no(), /No\. 3$/, 'the newest first'); tap(p, by('hnext')); assert.match(no(), /No\. 2$/); tap(p, by('hnext')); assert.match(no(), /No\. 1$/); assert.ok(by('hnext').disabled); assert.match($('.hpcmore').textContent, /Caught the most times.*Starters you have won with.*Charmander3 wins/);
    tap(p, by('hofback')); assert.ok($('.hall') && !$('.hofpage'), 'the room is still there'); tap(p, by('hcase')); tap(p, $('.hofpage')); assert.equal(p.d.querySelectorAll('.hbadge').length, 8); assert.equal(p.d.querySelectorAll('.hbadge.got').length, 1); assert.equal(p.d.querySelectorAll('.hwho').length, 6, 'nobody secret is given away'); assert.ok(!/Blue|Red|Oak|Agatha/.test($('.hofpage').textContent)); tap(p, by('hofback')); tap(p, by('hstatue')); tap(p, $('.hofpage')); assert.match($('.hofpage').textContent, /There for all 3 of your wins/); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
  // the last battle is won: where their Pokémon go, who else of yours joins the team, then the hall, and a tap at a time to the last picture
  const won = TL.apply(G, TL.newGame(G, { seed: 5 }), 0, { move: 'act', args: { a: { t: 'start', starter: 'charmander', ai: 'normal' } } }).state || TL.newGame(G, { seed: 5 }), g = won.g; Object.assign(g, { phase: 'won', starter: 'charmander', turn: 33, res: { win: true, node: 'F1', kind: 'boss', wild: [], cleared: [], team: [{ id: '6.6', sh: 0 }, { id: '25.3', sh: 1 }] } }); g.done.F1 = true; g.final = 'F1'; g.bossTurns.F1 = 33;
  const q = await onPage(0, won), $q = x => q.d.querySelector(x); try {
    assert.ok(!$q('.leadtalk'), 'nothing said that the party would cover'); assert.ok($q('.turnsline')); tap(q, button(q, /^Hall of Fame/)); await later(80);
    assert.match($q('.fhead').textContent, /Choose|one more/); assert.ok(!$q('.hceremony')); const mate = $q('.fone').getAttribute('aria-label').split(',')[0]; assert.ok(button(q, /^Just these/), 'nobody has to be chosen'); tap(q, $q('.fone')); await later(40); assert.ok($q('.fone.on')); tap(q, $q('[data-key="famed"]')); await later(80); tap(q, q.d.body.querySelector('.hceremony')); await later(60); assert.ok($q('.at-door') || $q('.at-balls'));
    for (let k = 0; k < 9 && !$q('.hphoto'); k++) { tap(q, $q('.hceremony')); await later(60); } assert.ok($q('.hphoto'), 'the last picture'); assert.match($q('.hphoto').textContent, /No\. 1.*33 turns.*Charizard.*Pikachu/); assert.ok($q('.hphoto').textContent.includes(mate), 'and the one chosen to stand with them'); assert.equal(JSON.parse(q.w.localStorage.getItem('tl2-pokemon-roll-look-hof'))[0].team.length, 3, 'on record with them'); assert.equal(JSON.parse(q.w.localStorage.getItem('tl2-pokemon-roll-look-hof')).length, 1, 'written down once');
    tap(q, button(q, /^Keep playing/)); await later(1200); assert.ok($q('.place'), 'back on the map'); assert.deepEqual(q.errors, []);
  } finally { q.close(); }
});

test('best times beside fewest turns: a win is timed from the start of its game, and the badge case shows either', { skip }, async () => {
  const K = 'tl2-pokemon-roll-look-', s = TL.newGame(G, { seed: 5 }), g = TL.apply(G, s, 0, { move: 'act', args: { a: { t: 'start', starter: 'charmander', ai: 'normal' } } }).state || s;
  g.g.turn = 4; g.g.bossTurns.B1 = 4; g.g.done.B1 = true; g.g.phase = 'result'; g.g.res = { win: true, node: 'B1', kind: 'boss', wild: [], cleared: [], team: [] };
  for (const [timed, had, says] of [[true, null, /⏱ 1[01]:0\d New best!/], [true, 60000, /⏱ 1[01]:0\d \(best 1:00\)/], [false, null, null]]) {
    const p = await onPage(0, g, Object.assign({}, timed && { [K + 'clock']: JSON.stringify([[g.g.seed + ':charmander', 660000]]) }, had && { [K + 'times']: JSON.stringify({ short: { B1: had } }) })); try {
      const line = p.d.querySelector('.turnsline').textContent; assert.match(line, /4 turns/); if (says) assert.match(line, says); else assert.ok(!/⏱/.test(line), 'a game begun before the clock has no time');
      assert.match(line, new RegExp('on ' + D.ai.normal.label)); const t = JSON.parse(p.w.localStorage.getItem(K + 'bests')).short.normal; assert.equal(t.turns.B1, 4); if (!timed) assert.equal(t.times.B1, undefined); else assert.ok(had ? t.times.B1 === had : t.times.B1 >= 660000); assert.deepEqual(p.errors, []);
    } finally { p.close(); }
  }
  const p = await page('pokemon-roll', { [K + 'scores']: '{"short":{"B1":5,"game":41}}', [K + 'times']: '{"short":{"B1":545000,"game":4360000}}' }), by = k => p.d.querySelector(`[data-key="${k}"]`); try {
    tap(p, button(p, /^Hall of Fame/)); tap(p, p.d.querySelector('.hall')); tap(p, by('hcase')); tap(p, p.d.querySelector('.hofpage')); assert.match(p.d.querySelector('.hofpage').textContent, /Brock5 turns.*Fewest turns to beat the game: 41/);
    tap(p, button(p, /^Fastest time/)); assert.match(p.d.querySelector('.hofpage').textContent, /Brock9:05.*Fastest time to beat the game: 1:12:40/); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

// a whole game up to the move that wins it, played by the computer in your seat
function lastMove(seed, ai) {
  let s = TL.newGame(G, { seed, options: { ai, starter: 'charmander' } }); const mv = { move: 'auto', args: { level: 'master' } };
  for (let k = 0; k < 20000; k++) { const r = TL.apply(G, s, 0, mv); assert.ok(r.ok, r.error); const n = theirs(r.state); if (n.g.phase === 'won') return { s, mv }; s = n; } throw new Error('never won');
}
test('the extra achievements on the page: becoming Champion gives the fast wins of that very game, on Normal but not on Easy; the Pokédex counts as it fills', { skip }, async () => {
  const K = 'tl2-pokemon-roll-', { s, mv } = lastMove(3, 'normal'), turns = s.g.turn, got = p => Object.keys(p.w.localStorage).filter(k => k.startsWith(K + 'medal:')).map(k => k.slice(K.length + 6)).sort(), dex = Object.fromEntries(Array.from({ length: 19 }, (_, i) => [String(i + 101), 1]));
  const want = [40, 30, 20].filter(n => turns <= n).map(n => 'turns-' + n); assert.ok(want.length, turns + ' turns');
  for (const [ai, minutes, times] of [['normal', 25, ['time-60', 'time-45', 'time-30']], ['easy', 25, []], ['normal', null, []]]) {
    const q = JSON.parse(JSON.stringify(s)); q.g.ai = ai; q.g.low = ai; const clock = minutes === null ? {} : { [K + 'look-clock']: JSON.stringify([[q.g.seed + ':' + q.g.starter, minutes * 60000]]) };
    const p = await onPage(0, q, Object.assign({ [K + 'look-dexcaught']: JSON.stringify(dex) }, clock)); try {
      assert.ok(!got(p).some(id => /^(turns|time)-/.test(id)), 'not before it is won'); p.w.APP.table.t.play(mv, 0); await until(() => p.w.APP.state.g.phase === 'won'); await later(200);
      assert.deepEqual(got(p).filter(id => /^(turns|time)-/.test(id)), (ai === 'easy' ? [] : want).concat(times).sort(), ai + ' ' + minutes); assert.ok(got(p).includes('caught-20'), 'your own team filled the Pokédex up to twenty'); assert.equal(got(p).includes('champion'), ai !== 'easy'); assert.deepEqual(p.errors, []);
    } finally { p.close(); }
  }
});

test('records are apart for each level, and the ones from before they were say where they belong', { skip }, async () => {
  const K = 'tl2-pokemon-roll-look-', hof = [[50, 'normal'], [41, 'easy'], [60, 'hard']].map(([turns, ai], i) => ({ t: 1000 + i, turns, ms: turns * 60000, size: 'short', ai, starter: 'charmander', team: [{ id: '6.6', sh: 0 }] }));
  const p = await page('pokemon-roll', { [K + 'hof']: JSON.stringify(hof), [K + 'scores']: '{"short":{"B1":5,"B2":9,"game":41,"F1":41}}', [K + 'levels']: '{"B2":"easy"}' }), by = k => p.d.querySelector(`[data-key="${k}"]`), text = () => p.d.querySelector('.hofpage').textContent; try {
    tap(p, button(p, /^Hall of Fame/)); tap(p, p.d.querySelector('.hall')); tap(p, by('hcase')); tap(p, p.d.querySelector('.hofpage')); assert.match(text(), /Brock5 turns.*Misty–.*beat the game: 50/, 'a game starts on Normal');
    tap(p, by('ateasy')); assert.match(text(), /Brock–.*Misty9 turns.*beat the game: 41/); tap(p, by('atmaster')); assert.match(text(), /Brock–.*Misty–.*beat the game: 60/); tap(p, button(p, /^Fastest time/)); assert.match(text(), /beat the game: 1:00:00/); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
  // a win on Hard leaves Normal's record alone; a game that was ever on Easy counts for Easy
  for (const [ai, low, at] of [['master', undefined, 'master'], ['master', 'easy', 'easy']]) {
    const s = TL.newGame(G, { seed: 5 }), g = TL.apply(G, s, 0, { move: 'act', args: { a: { t: 'start', starter: 'charmander', ai: 'normal' } } }).state || s; Object.assign(g.g, { ai, low, turn: 4, phase: 'result', res: { win: true, node: 'B1', kind: 'boss', wild: [], cleared: [], team: [] } }); g.g.bossTurns.B1 = 4; g.g.done.B1 = true;
    const q = await onPage(0, g, { [K + 'scores']: '{"short":{"B1":3}}' }); try { assert.match(q.d.querySelector('.turnsline').textContent, new RegExp(`on ${D.ai[at].label} New best!`)); const b = JSON.parse(q.w.localStorage.getItem(K + 'bests')).short; assert.equal(b[at].turns.B1, 4); assert.equal(b.normal.turns.B1, 3); assert.deepEqual(q.errors, []); } finally { q.close(); }
  }
});

test('Bill and the Dojo: after you choose, where the other two are', { skip }, async () => {
  const E = L.Engine, K = 'tl2-pokemon-roll-look-', id = n => Object.values(E.CARDS).find(c => c.name === n).id, three = ['Vaporeon', 'Jolteon', 'Flareon'].map(id);
  for (const [own, says] of [[[], /Jolteon lives in the wild, and you can still catch it\. A trainer has Flareon\. Beat that trainer/], [['Jolteon', 'Flareon'], null]]) {
    const s = TL.newGame(G, { seed: 7, options: { starter: 'charmander' } }), g = s.g, gm = three.map(id => ({ id, sh: 0 })); for (const l in g.decks) g.decks[l] = g.decks[l].filter(x => !three.includes(x)); g.decks[E.CARDS[three[1]].loc].push(three[1]); own.forEach((n, i) => g.coll.push({ uid: 50 + i, id: id(n), sh: 0 }));
    Object.assign(g, { phase: 'result', notes: [], visitors: ['bill'], res: { win: true, node: 'V_bill', kind: 'loc', gm, pick: gm, have: own.map(id), bill: true, visitor: 'bill', team: [] } }); const r = TL.apply(G, s, 0, { move: 'act', args: { a: { t: 'take', i: 0 } } }); assert.ok(r.ok, r.error);
    assert.equal(r.state.g.phase, says ? 'result' : 'map', 'nothing to explain: straight back to the map'); if (!says) continue;
    const p = await onPage(0, r.state); try { assert.match(p.d.querySelector('.home').textContent, says); assert.deepEqual(JSON.parse(p.w.localStorage.getItem(K + 'dexfound2') || '{}'), {}, 'you did not meet them where they live'); assert.match(p.d.querySelector('.homeat.lost').textContent, /Find this one in the wild to learn where it lives/); assert.ok(!p.d.querySelector('.home').textContent.includes(D.locations.find(l => l.id === E.CARDS[three[1]].loc).name)); tap(p, button(p, /^Continue/)); await later(60); assert.ok(p.d.querySelector('.place')); assert.deepEqual(p.errors, []); } finally { p.close(); }
  }
});

test('a team of fewer than six at the end: others of yours may join it in the Hall of Fame, up to six, and nobody twice', () => {
  const E = L.Engine, g = E.newGame({ seed: 5, starter: 'charmander', ai: 'normal' }), ids = Object.values(E.CARDS).filter(c => c.loc).slice(0, 7).map(c => c.id); g.coll = ids.map((id, i) => ({ uid: 100 + i, id, sh: i === 4 ? 1 : 0 }));
  Object.assign(g, { phase: 'won', res: { win: true, node: 'F1', team: ids.slice(0, 4).map(id => ({ id, sh: 0 })) } }); const fame = l => E.apply(g, { t: 'fame', ids: l }).ok;
  assert.equal(E.fameMore(g).n, 2); assert.equal(E.fameMore(g).from.length, 3); assert.ok(!fame([ids[0]]), 'already on it'); assert.ok(!fame(ids.slice(4)), 'too many'); assert.ok(!fame([]));
  assert.ok(fame([ids[4], ids[6]])); assert.deepEqual(g.res.team.map(c => c.id + c.sh), [...ids.slice(0, 4).map(i => i + 0), ids[4] + 1, ids[6] + 0]); assert.ok(!fame([ids[5]]), 'six is full'); g.phase = 'map'; assert.equal(E.fameMore(g).n, 0);
});

test('how many times you caught each Pokémon: once a catch, over all games, and it can be reset', { skip }, async () => {
  const K = 'tl2-pokemon-roll-look-', at = his(HIS.length), mine = at.g.coll.filter(c => !c.starter).map(c => c.id), old = Object.values(L.Engine.CARDS).find(c => c.loc && !mine.includes(c.id)).id; assert.ok(mine.length, 'something is caught in this game');
  const p = await onPage(HIS.length, at), read = () => JSON.parse(p.w.localStorage.getItem(K + 'catches')), n = id => (read().base[id] || 0) + read().games.reduce((k, [, l]) => k + l.filter(x => x === id).length, 0); try {
    for (const id of mine) assert.equal(n(id), 1, 'caught once, also after the screen was drawn many times'); assert.ok(!(at.g.coll.filter(c => c.starter).some(c => n(c.id))), 'the starter is not a catch'); assert.equal(n(old), 0);
  } finally { p.close(); }
  const t = G.table.resets || []; assert.ok(JSON.stringify(t).includes('look-catches'), 'Reset game data knows it');
});

test('a die on a Pokémon can be pressed slowly: that does not open the card under it', { skip }, async () => {
  const E = L.Engine, s = TL.apply(G, TL.newGame(G, { seed: 7 }), 0, { move: 'act', args: { a: { t: 'start', starter: 'charmander', ai: 'normal' } } }).state || TL.newGame(G, { seed: 7, options: { starter: 'charmander' } }), g = s.g, id = n => ({ id: Object.values(E.CARDS).find(c => c.name === n).id, sh: 0 });
  E._t.startBattle(g, 'loc', 'L1', ['Lickitung', 'Dragonair'].map(id), ['Lickitung', 'Golduck'].map(id)); const b = g.battle, u = x => b.units.filter(q => q.side === x); g.phase = 'battle'; b.cols = u(0).map((x, i) => [x.uid, u(1)[i].uid]); b.hand = [[], []]; E._t.startRound(g); b.round = 1; b.gmReady = true; b.rolled = true; g.notes = [];
  const p = await onPage(0, s), press = (e, type, x = 50, y = 50) => { const ev = new p.w.Event(type, { bubbles: true, cancelable: true }); Object.assign(ev, { pointerId: 1, pointerType: 'mouse', button: 0, clientX: x, clientY: y }); e.dispatchEvent(ev); }, big = () => !!p.d.querySelector('.sheet .card, .t-sheet .card'); try {
    assert.ok(await until(() => p.$('.card:not(.foe)[data-target]'))); tap(p, p.$('[data-piece="die#1"]')); await later(40); tap(p, p.$('.card:not(.foe)[data-target]')); assert.ok(await until(() => p.$('.dbadge[data-piece]')), 'a die lies on a card');
    press(p.$('.dbadge[data-piece]'), 'pointerdown'); await later(650); assert.ok(!big(), 'the die is held, not the card'); press(p.$('.dbadge[data-piece]'), 'pointerup'); await later(40);
    press(p.$('.card:not(.foe) .art'), 'pointerdown'); assert.ok(await until(big, 1500), 'holding the card itself still opens it'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('a frozen die is ice, on its card and among your dice, and a touch on it says why it stays', { skip }, async () => {
  const E = L.Engine, s = TL.newGame(G, { seed: 7, options: { starter: 'charmander' } }), g = s.g, id = n => ({ id: Object.values(E.CARDS).find(c => c.name === n).id, sh: 0 });
  E._t.startBattle(g, 'loc', 'L1', ['Lickitung', 'Dragonair'].map(id), ['Lickitung', 'Golduck'].map(id)); const b = g.battle, u = x => b.units.filter(q => q.side === x); g.phase = 'battle'; b.cols = u(0).map((x, i) => [x.uid, u(1)[i].uid]); b.hand = [[], []]; u(0)[1].frozen = 4; E._t.startRound(g); b.round = 2; b.gmReady = true; b.rolled = true; g.notes = [];
  assert.ok(E.iced(b, u(0)[1]) && !E.iced(b, u(0)[0])); assert.ok(!E.apply(g, { t: 'unassign', side: 0, uid: u(0)[1].uid }).ok, 'it stays');
  const p = await onPage(0, s); try {
    assert.ok(await until(() => p.$('.dbadge.iced'))); assert.equal(p.d.querySelectorAll('.dbadge.iced').length, 1); assert.match(p.$('.dbadge.iced').textContent, /4.*❄/); assert.equal(p.d.querySelectorAll('.die.iced').length, 1);
    const ev = new p.w.Event('pointerdown', { bubbles: true, cancelable: true }); Object.assign(ev, { pointerId: 1, pointerType: 'mouse', button: 0, clientX: 5, clientY: 5 }); p.$('.dbadge.iced').dispatchEvent(ev); assert.ok(await until(() => /Dragonair’s die is frozen: it keeps its 4/.test(p.d.body.textContent))); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

// a game in which the secret last opponent is beaten, and everybody else, or all but what `but` says
function beatAll(seed, but = {}) { const E = L.Engine, g = E.newGame({ seed, starter: 'bulbasaur', ai: 'normal' }); g.phase = 'map'; g.notes = []; for (const n of D.nodes) if (n.kind === 'boss' && g.bosses[n.id] && n.id !== but.not) { g.done[n.id] = true; E._t.releaseTeam(g, n.id, true); } return g; }
const catchAll = g => { for (const l of Object.keys(g.decks)) for (const id of g.decks[l].splice(0).concat(g.discard[l].splice(0))) g.coll.push({ uid: g.nextUid++, id, sh: 0 }); return g; };
test('the secret last opponent beaten: the legendaries nobody has seen appear, once a game; with the rest of the wild caught after that the Pokédex is complete (Patrick)', () => {
  const E = L.Engine, legs = Object.values(E.CARDS).filter(c => c.legend).map(c => c.id);
  for (const seed of [1, 2, 3, 4, 5]) {
    const g = beatAll(seed), left = plain(g.legend), out = plain(E.wildLegends(g)); assert.ok(g.done[g.final] && left.length >= 5 && out.length, 'those of Lance and the last opponent are back in the wild'); g.legendDue = true;
    assert.equal(E.afterGame(g), true); assert.deepEqual(plain(E.wildLegends(g)).sort(), legs.slice().sort(), 'every legendary there is'); for (const id of left) assert.ok(g.decks[E.CARDS[id].loc].includes(id), 'at its own place');
    assert.equal(g.notes.length, 1); assert.match(g.notes[0], /^dexdone:/); assert.deepEqual(g.notes[0].slice(8).split(',').sort(), left.slice().sort(), 'only those that are new'); assert.deepEqual(plain(g.legendsHiding).sort(), left.slice().sort(), 'the Pokédex learns where');
    assert.equal(g.legend.length, 0); assert.equal(g.legendDue, false, 'nothing waits for a legendary that will not come'); assert.equal(E.afterGame(g), false, 'once'); catchAll(g); assert.equal(E.afterGame(g), true); assert.equal(g.notes[1], 'dexdone:'); assert.equal(E.afterGame(g), false); assert.equal(g.notes.length, 2);
  }
  const early = beatAll(1); early.done[early.final] = false; assert.equal(E.afterGame(early), false, 'not before the last opponent'); assert.equal(E.afterGame(catchAll(early)), false, 'whatever you have caught'); const busy = beatAll(1); busy.phase = 'battle'; assert.equal(E.afterGame(busy), false);
  const gym = beatAll(2, { not: 'B8' }); assert.equal(E.afterGame(gym), true, 'a gym leader may be left'); catchAll(gym); assert.equal(E.afterGame(gym), false, 'but not for the Pokédex');
  const none = beatAll(3); for (const id of none.legend.splice(0)) none.decks[E.CARDS[id].loc].push(id); assert.equal(E.afterGame(none), false, 'all of them seen: nothing shakes'); assert.deepEqual(plain(none.notes), []);
  // after Keep playing, when a saved game is opened, and the Pokédex with the last catch
  const s = TL.newGame(G, { seed: 5, options: { ai: 'normal', starter: 'bulbasaur' } }); s.g = beatAll(5); s.g.phase = 'won'; s.g.res = null; assert.equal(E.afterGame(s.g), false, 'the ceremony first'); const on = TL.apply(G, s, 0, { move: 'keepgoing' }); assert.ok(on.ok, on.error); assert.match(on.state.g.notes.join(), /^dexdone:./);
  s.g.phase = 'map'; const saved = JSON.parse(JSON.stringify(G.encode ? G.encode(s) : s)), open = G.decode(saved); assert.match(open.g.notes.join(), /^dexdone:./); assert.equal(G.decode(JSON.parse(JSON.stringify(open))).g.notes.length, open.g.notes.length);
  const last = beatAll(4); E.afterGame(last); last.notes = []; catchAll(last); const id = last.coll.pop().id; Object.assign(last, { phase: 'result', res: { win: true, node: 'L' + E.CARDS[id].loc, kind: 'loc', pick: [{ id, sh: 0 }], gm: [{ id, sh: 0 }], team: [] } }); const r = E.apply(last, { t: 'take', i: 0 }); assert.ok(r.ok, r.error); if (last.phase === 'result') E.apply(last, { t: 'done' });
  assert.equal(last.phase, 'map'); assert.deepEqual(plain(last.notes), ['dexdone:']); assert.ok(last.coll.some(c => c.id === id));
});

test('the page about it, on the real page: the ground shakes, then each legendary with its name and place, and then the Pokédex knows them; the achievements are in the Hall of Fame and nowhere else', { skip }, async () => {
  const E = L.Engine, s = TL.newGame(G, { seed: 5, options: { ai: 'normal', starter: 'bulbasaur' } }); s.g = beatAll(5); const left = plain(s.g.legend), p = await onPage(0, s), $ = q => p.d.querySelector(q), by = k => $(`[data-key="${k}"]`); try {
    assert.ok(await until(() => $('.dexout'), 20000)); assert.match($('.dexout').textContent, /Congratulations, Champion.*The ground is shaking/); for (const id of left) assert.ok(!$('.dexout').textContent.includes(E.CARDS[id].name), 'not yet'); tap(p, button(p, /^What’s happening/)); await later(80); const text = $('.dexout').textContent; for (const id of left) { assert.ok(text.includes(E.CARDS[id].name), E.CARDS[id].name); assert.ok(text.includes(D.locations.find(l => l.id === E.CARDS[id].loc).name)); } assert.match(text, /appearing everywhere/);
    const found = JSON.parse(p.w.localStorage.getItem('tl2-pokemon-roll-look-dexfound2')); for (const id of left) assert.deepEqual(found[id], [E.CARDS[id].loc]); tap(p, button(p, /^Go find them!/)); await later(80); assert.equal($('.dexout'), null);
    tap(p, $('.is-table [aria-label=Menu]')); await later(40); assert.ok(button(p, /^Hall of Fame/)); assert.equal(button(p, /Achievements/), undefined, 'no row of its own'); tap(p, button(p, /^Hall of Fame/)); tap(p, $('.hall')); await later(60);
    tap(p, by('hgoals')); await later(40); assert.match($('.tla-page').textContent, /Achievements.*Gold.*Champion.*Midnight.*Beat Brock.*Extra.*20 shinies/s); tap(p, $('.tla-page [data-a=ok]')); await later(40); assert.ok($('.hall'), 'back in the room'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('after Lance: the victory page lights up his legendary among the others, and then the last opponent makes an entrance', { skip }, async () => {
  const E = L.Engine, s = TL.newGame(G, { seed: 7, options: { ai: 'normal', starter: 'charmander' } }), leg = Object.values(E.CARDS).find(c => c.legend), two = Object.values(E.CARDS).filter(c => c.loc && !c.legend && c.loc !== leg.loc).slice(0, 2);
  Object.assign(s.g, { phase: 'result', notes: ['freed:' + leg.id, 'rivals'], res: { win: true, node: 'E4', kind: 'boss', wild: [...two, leg].map(c => ({ id: c.id, sh: 0 })), cleared: [], team: [] } }); s.g.done.E4 = true; s.g.bossTurns.E4 = 9;          // (a game saved when it still had a page of its own)
  for (const known of [true, false]) { const p = await onPage(0, G.decode(JSON.parse(JSON.stringify(G.encode(s)))), { 'tl2-pokemon-roll-look-dexfound2': JSON.stringify(Object.assign({ [two[0].id]: [two[0].loc] }, known ? { [leg.id]: [leg.loc] } : {})) }); try {
    assert.ok(await until(() => p.d.querySelector('.homeleg')), 'the legendary'); assert.ok(p.d.querySelector('.homeleg').textContent.includes(leg.name)); const first = p.d.querySelector('.homeat'); assert.ok(first.classList.contains('leg'), 'its box comes first'); assert.match(first.textContent, /Legendary!/);
    const place = D.locations.find(l => l.id === leg.loc).name; assert.equal(p.d.querySelector('.homeleg').textContent, `${leg.name} is loose at ${place}!`); assert.equal(first.querySelector('.homep').textContent, place, 'its place, whether you knew it or not'); assert.ok(!first.classList.contains('lost')); assert.equal(p.d.querySelectorAll('.homem.leg').length, 1); assert.equal(p.d.querySelectorAll('.homem').length, 3);
    tap(p, button(p, /^Continue/)); assert.ok(!/set .* free!/.test(p.d.body.textContent), 'no page of its own');
    assert.ok(await until(() => p.d.querySelector('.debut')), 'then the entrance'); for (let k = 0; k < 3; k++) { const d = p.d.querySelector('.debut'); if (d) tap(p, d); await later(60); } assert.ok(p.d.querySelector('.debut'), 'it ends with its button only'); assert.deepEqual(p.errors, []);
  } finally { p.close(); } }
});

test('a lower level in the middle of a game: Settings asks first, and the game remembers the lowest it was on', { skip }, async () => {
  const q = TL.newGame(G, { seed: 5, options: { ai: 'master' } }), lv = (s, level) => TL.apply(G, s, 0, { move: 'ai', args: { level } }).state; let s = lv(q, 'normal'); assert.equal(s.g.low, 'normal'); s = lv(s, 'master'); assert.deepEqual([s.g.ai, s.g.low], ['master', 'normal']); assert.equal(lv(s, 'easy').g.low, 'easy');
  const st = TL.apply(G, q, 0, { move: 'act', args: { a: { t: 'start', starter: 'charmander' } } }).state || q, p = await onPage(0, st), $ = x => p.d.querySelector(x), opt = w => [...p.d.querySelectorAll('.sh-seg button')].find(b => b.textContent === w), on = () => [...p.d.querySelectorAll('.sh-seg button.on')].map(b => b.textContent);
  try {
    p.w.TL.settings.open(); await later(20); assert.ok(on().includes(D.ai.master.label), 'the level of this game, whatever the next one starts with'); tap(p, opt(D.ai.normal.label)); await later(20);
    assert.match($('[role=alertdialog]').textContent, new RegExp(`Switch to ${D.ai.normal.label}\\?.*earn Midnight achievements`)); tap(p, $('[role=alertdialog] [data-a=no]')); await later(20); assert.ok(on().includes(D.ai.master.label), 'nothing changed'); assert.equal(JSON.parse(p.w.localStorage.getItem('tl2-pokemon-roll-look-set') || '{}').ai === 'normal', false);
    tap(p, opt(D.ai.easy.label)); await later(20); assert.match($('[role=alertdialog]').textContent, /earn gold or Midnight achievements/); tap(p, $('[role=alertdialog] [data-a=yes]')); await later(20); assert.ok(on().includes(D.ai.easy.label));
    tap(p, opt(D.ai.master.label)); await later(20); assert.equal($('[role=alertdialog]'), null, 'up needs no question'); tap(p, opt(D.ai.normal.label)); await later(20); assert.equal($('[role=alertdialog]'), null, 'nothing left to lose'); assert.ok(on().includes(D.ai.normal.label)); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
