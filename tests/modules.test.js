// The rules modules (SPEC 3.6): each one's rules, on small plain states, the way a game's moves use them.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadToolkit } = require('./helpers');
const TL = loadToolkit();
const R = (seed = 1) => TL.random({ rng: seed });
const refuses = (fn, re) => assert.throws(fn, e => e.illegal && (!re || re.test(e.message)));

test('zones: pieces move between zones, top is the end, faces and peeks decide who sees what', () => {
  const s = {};
  TL.zones.make(s, 'deck', { kind: 'pile' }); TL.zones.make(s, 'hand@0', { kind: 'hand' }); TL.zones.make(s, 'hand@1', { kind: 'hand' }); TL.zones.make(s, 'table', { kind: 'area' });
  TL.zones.add(s, 'deck', ['a#1', 'b#1', 'c#1']);
  assert.equal(TL.zones.top(s, 'deck'), 'c#1'); assert.deepEqual(TL.zones.top(s, 'deck', 2), ['c#1', 'b#1']);
  assert.deepEqual(TL.zones.moveTop(s, 'deck', 'hand@0', 2), ['c#1', 'b#1']);
  assert.equal(s.zones['hand@0'].owner, 0, 'a seat zone belongs to its seat');
  assert.equal(TL.zones.where(s, 'b#1'), 'hand@0');
  assert.ok(TL.zones.visible(s, 'b#1', 0) && !TL.zones.visible(s, 'b#1', 1) && !TL.zones.visible(s, 'b#1', -1), 'a hand is seen by its owner only');
  assert.ok(!TL.zones.visible(s, 'a#1', 0), 'a pile lies face down');
  TL.zones.peek(s, 'a#1', 1); assert.ok(TL.zones.visible(s, 'a#1', 1) && !TL.zones.visible(s, 'a#1', 0), 'a peek is private');
  TL.zones.move(s, 'b#1', 'table'); assert.ok(TL.zones.visible(s, 'b#1', 1), 'the table is face up');
  TL.zones.flip(s, 'b#1'); assert.equal(TL.zones.faceOf(s, 'b#1'), 'down');
  refuses(() => TL.zones.add(s, 'table', 'c#1'), /already/);
  const v = TL.zones.view(s, 1);
  assert.deepEqual(v.zones['hand@0'].items, ['?'], 'another seat\'s hand shows only backs');
  assert.deepEqual(v.zones.deck.items, ['a#1'], 'what you peeked at you still see');
  assert.deepEqual(TL.zones.problems(s), []);
  refuses(() => TL.zones.zone(s, 'nope'));
});

test('zones: setup builds the layout\'s zones, one per seat where owned by seats, and deals the setup', () => {
  const game = { components: [{ id: 'x', kind: 'card', deck: 'main', count: 6, name: 'X', size: 'poker', face: 'f', back: 'b' }, { id: 'pawn', kind: 'piece', count: 3, name: 'Pawn', colour: 'red' }],
    layout: { table: [600, 400], zones: { deck: { kind: 'pile', at: [0, 0] }, hand: { kind: 'hand', owner: 'seat', at: [0, -50] }, home: { kind: 'area', owner: 'seat', at: [0, 0] } },
      setup: [{ deck: 'main', zone: 'deck' }, { component: 'pawn', zone: 'home' }] } };
  const s = TL.zones.setup({}, game, 3, R());
  assert.equal(TL.zones.count(s, 'deck'), 6);
  assert.deepEqual(['home@0', 'home@1', 'home@2'].map(z => TL.zones.items(s, z)), [['pawn#1'], ['pawn#2'], ['pawn#3']], 'copy k goes to seat k-1');
  assert.deepEqual(TL.zones.owned(s, 'hand'), ['hand@0', 'hand@1', 'hand@2']);
  assert.notDeepEqual(TL.zones.items(s, 'deck'), ['x#1', 'x#2', 'x#3', 'x#4', 'x#5', 'x#6'], 'piles are shuffled');
  assert.equal(TL.zones.view(s, 0, game).zones.deck.items[0], '?b', 'a hidden card shows its back');
});

test('cards: draw, reshuffle the discard, deal round the table, peek, search, limits', () => {
  const s = {}, r = R(5);
  TL.zones.make(s, 'deck', { kind: 'pile' }); TL.zones.make(s, 'discard', { kind: 'pile', face: 'up' });
  for (let i = 0; i < 3; i++) TL.zones.make(s, 'hand@' + i, { kind: 'hand' });
  TL.zones.add(s, 'deck', [1, 2, 3, 4, 5, 6, 7].map(n => 'c' + n + '#1'));
  const dealt = TL.cards.deal(s, 'deck', 'hand', 3, 2);
  assert.deepEqual(Object.values(dealt).map(x => x.length), [2, 2, 2]);
  TL.cards.discard(s, TL.zones.top(s, 'hand@0'));
  TL.cards.discard(s, TL.zones.top(s, 'hand@1'));
  const got = TL.cards.draw(s, 'deck', 'hand@2', 3, { reshuffle: 'discard', random: r, keepTop: true });
  assert.equal(got.length, 2, 'one from the deck, one shuffled back in (the face-up discard stays)');
  assert.equal(TL.zones.count(s, 'discard'), 1);
  refuses(() => TL.cards.draw(s, 'deck', 'hand@2', 1, { exact: true }));
  assert.equal(TL.cards.over(s, 'hand@2', 3), 1);
  assert.equal(TL.cards.cid('mine-dig#2'), 'mine-dig');
  TL.zones.add(s, 'deck', ['q#1', 'r#1']); assert.deepEqual(TL.cards.peekTop(s, 'deck', 1, 2), ['r#1']); assert.ok(TL.zones.visible(s, 'r#1', 2));
  assert.equal(TL.cards.find(s, 'deck', 'q'), 'q#1');
});

test('deck52: 52 cards and jokers, ranks, suits, colours and faces that draw', () => {
  const D = TL.deck52.make({ decks: 2, jokers: 2 });
  assert.equal(D.components.length, 53);
  assert.equal(TL.components.copies(D.components).length, 108);
  assert.equal(TL.deck52.rank('spades-q#2'), 12); assert.equal(TL.deck52.value('hearts-a#1', { aceHigh: true }), 14);
  assert.equal(TL.deck52.colour('diamonds-7#1'), 'red'); assert.equal(TL.deck52.name('clubs-10#1'), '10 of Clubs'); assert.ok(TL.deck52.isJoker('joker#3'));
  const game = { id: 'd52', components: D.components, faces: D.faces };
  assert.deepEqual(TL.components.problems(game), []);
  assert.deepEqual(TL.components.checkFaces(game), []);
  const big = TL.deck52.make({ look: 'big', back: 'red' });
  assert.deepEqual(TL.components.checkFaces({ id: 'b', components: big.components, faces: big.faces }), []);
  const half = TL.deck52.make({ split: true, ranks: ['a', '7'], decks: 2, back: { red: { fill: '#a00', mark: '<path d="M0 0H9"/>' } } });          // (the red and the black cards as two decks, each with its back)
  assert.deepEqual([half.components.length, ...new Set(half.components.map(c => c.deck + ' ' + c.back))], [8, 'black black-back', 'red red-back']); assert.deepEqual(TL.components.checkFaces({ id: 'h', components: half.components, faces: half.faces }), []);
  assert.deepEqual(TL.deck52.ids({ suits: ['spades'], ranks: ['j', '2'], decks: 2 }), ['spades-j#1', 'spades-j#2', 'spades-2#1', 'spades-2#2']);
  for (const id of TL.deck52.ids()) assert.ok(!/[♠♥♦♣]/.test(TL.deck52.svg(id)), 'suits are drawn: a tablet may show the letters as emoji');
});

test('melds: sets, runs with aces high or low, wilds, and finding melds in a hand', () => {
  assert.ok(TL.melds.isSet(['hearts-7#1', 'spades-7#1', 'clubs-7#1']));
  assert.ok(!TL.melds.isSet(['hearts-7#1', 'spades-7#1']));
  assert.ok(TL.melds.isSet(['hearts-7#1', 'joker#1', 'clubs-7#1']));
  assert.ok(TL.melds.isRun(['hearts-5#1', 'hearts-6#1', 'hearts-7#1']));
  assert.ok(!TL.melds.isRun(['hearts-5#1', 'spades-6#1', 'hearts-7#1']), 'same suit');
  assert.ok(TL.melds.isRun(['hearts-5#1', 'spades-6#1', 'hearts-7#1'], { sameSuit: false }));
  assert.ok(TL.melds.isRun(['hearts-q#1', 'hearts-k#1', 'hearts-a#1']), 'ace high');
  assert.ok(TL.melds.isRun(['hearts-a#1', 'hearts-2#1', 'hearts-3#1']), 'ace low');
  assert.ok(!TL.melds.isRun(['hearts-k#1', 'hearts-a#1', 'hearts-2#1']), 'no wrapping round');
  const r = TL.melds.arrangeRun(['hearts-5#1', 'joker#1', 'hearts-7#1']);
  assert.deepEqual(r.map(x => x.as), [5, 6, 7]); assert.ok(r[1].wild);
  const found = TL.melds.find(['hearts-5#1', 'hearts-6#1', 'hearts-7#1', 'spades-7#1', 'clubs-7#1']);
  assert.ok(found.some(m => m.kind === 'run' && m.cards.length === 3) && found.some(m => m.kind === 'set' && m.cards.length === 3));
  assert.ok(TL.melds.canLayOff(['hearts-5#1', 'hearts-6#1', 'hearts-7#1'], 'hearts-8#1'));
});

test('decks: each seat\'s deck, draw up to five with reshuffles, clean up, gain, trash, deck rules', () => {
  const s = {}, r = R(2);
  TL.decks.create(s, 2);
  TL.decks.give(s, 0, ['copper#1', 'copper#2', 'copper#3', 'estate#1', 'estate#2', 'copper#4'], r);
  assert.equal(TL.decks.drawUpTo(s, 0, 5, r).length, 5);
  TL.decks.play(s, 0, TL.zones.top(s, 'hand@0'));
  TL.decks.cleanup(s, 0);
  assert.equal(TL.zones.count(s, 'discard@0'), 5);
  assert.equal(TL.decks.drawUpTo(s, 0, 5, r).length, 5, 'the discard is shuffled back when the deck runs out');
  TL.zones.make(s, 'supply', { kind: 'row', face: 'up' }); TL.zones.add(s, 'supply', 'gold#1');
  TL.decks.gain(s, 0, 'gold#1'); assert.equal(TL.zones.where(s, 'gold#1'), 'discard@0');
  TL.decks.trash(s, 'gold#1'); assert.equal(TL.zones.where(s, 'gold#1'), 'trash');
  assert.equal(TL.decks.owned(s, 0).length, 6);
  refuses(() => TL.decks.play(s, 1, 'copper#1'));
  assert.deepEqual(TL.decks.check(['a#1', 'a#2', 'a#3', 'b#1'], { size: 4, maxCopies: 2 }), ['at most 2 of a']);
});

test('market: a row refilled from its deck, prices with discounts, buying refuses what you cannot pay', () => {
  const s = {}, game = { components: [{ id: 'm1', cost: 3 }, { id: 'm2', cost: 1 }] };
  TL.zones.make(s, 'mdeck', { kind: 'pile' }); TL.zones.add(s, 'mdeck', ['m2#1', 'm2#2', 'm2#3', 'm1#1', 'm1#2']);
  TL.zones.make(s, 'mine', { kind: 'area' });
  TL.market.create(s, 'market', { deck: 'mdeck', size: 3 });
  assert.equal(TL.zones.count(s, 'market'), 3);
  const card = TL.zones.items(s, 'market')[0];
  assert.equal(TL.market.price(s, game, card), TL.cards.info(game, card).cost);
  TL.tokens.gain(s, 0, 'coin', 2);
  const tooDear = TL.zones.items(s, 'market').find(p => TL.market.price(s, game, p) > 2);
  refuses(() => TL.market.buy(s, tooDear, 'mine', { pay: () => TL.tokens.pay(s, 0, 'coin', 3) }), /not enough/);
  assert.equal(TL.zones.where(s, tooDear), 'market', 'nothing moved');
  TL.market.buy(s, card, 'mine');
  assert.equal(TL.zones.count(s, 'market'), 3, 'refilled'); assert.equal(TL.zones.count(s, 'mdeck'), 1);
  TL.market.create(s, 'bin', { discount: 2 }); TL.zones.move(s, TL.zones.top(s, 'mdeck'), 'bin');
  assert.equal(TL.market.price(s, game, TL.zones.top(s, 'bin')), Math.max(0, TL.cards.info(game, TL.zones.top(s, 'bin')).cost - 2));
});

test('market: a conveyor belt: one in at the front, one off the far end when it is full; a card back to the front, also from the discard', () => {
  const s = {}, z = n => TL.zones.items(s, n).slice(); TL.zones.make(s, 'deck', { kind: 'pile' }); TL.zones.add(s, 'deck', ['k#1', 'k#2', 'k#3', 'k#4', 'k#5', 'k#6']); TL.zones.make(s, 'gone', { kind: 'pile', face: 'up' });
  TL.market.create(s, 'belt', { deck: 'deck', discard: 'gone', size: 3 }); const [a, b, c] = z('belt');
  let r = TL.market.slide(s, 'belt'); assert.equal(r.out, c); assert.deepEqual(z('belt'), [r.came, a, b]); assert.deepEqual(z('gone'), [c]);
  TL.zones.move(s, a, 'deck', { at: 'bottom' }); r = TL.market.slide(s, 'belt'); assert.equal(r.out, null, 'a gap closes first'); assert.equal(z('belt').length, 3); assert.equal(z('belt')[2], b);
  assert.equal(TL.market.toFront(s, b), null); assert.equal(z('belt')[0], b); const end = z('belt')[2];
  assert.equal(TL.market.toFront(s, c, 'belt'), end, 'the row stays as long as it was'); assert.equal(z('belt')[0], c); assert.deepEqual(z('gone'), [end]); refuses(() => TL.market.toFront(s, end), /not in a row/);
});

test('marks: counted things on a piece, up to a most; nobody is told about those on a card they cannot see', () => {
  const s = { zones: {} }, M = TL.marks; TL.zones.make(s, 'hand@0', { kind: 'hand' }); TL.zones.make(s, 'field', { kind: 'area' }); TL.zones.add(s, 'hand@0', 'a#1'); TL.zones.add(s, 'field', 'b#1');
  assert.equal(M.put(s, 'b#1', 'damage', 30), 30); assert.equal(M.put(s, 'b#1', 'charge', 5, { max: 3 }), 3); assert.equal(M.take(s, 'b#1', 'charge', 9), 3); assert.deepEqual(M.all(s, 'b#1'), { damage: 30 });
  M.put(s, 'a#1', 'charge', 2); assert.deepEqual(Object.keys(TL.zones.view(s, 1).marks), ['b#1']); assert.equal(TL.zones.view(s, 0).marks['a#1'].charge, 2);
  assert.deepEqual(M.clear(s, 'b#1'), { damage: 30 }); assert.equal(M.count(s, 'b#1', 'damage'), 0); assert.equal(M.clear(s, 'a#1', 'charge'), 2); assert.deepEqual(s.marks, {}); refuses(() => M.set(s, 'a#1', 'charge', -1), /cannot have/);
});

test('duel: one fights and the rest wait; a switch a turn; damage stays; defeats; shields break in order', () => {
  const s = {}, game = { components: [{ id: 'cat', health: 50 }, { id: 'ox', health: 100 }] }, U = TL.duel, Z = TL.zones; U.create(s, 2, { bench: 1 }); Z.make(s, 'box', { kind: 'pile' }); Z.add(s, 'box', ['cat#1', 'cat#2', 'cat#3', 'ox#1', 'w#1', 'w#2']);
  assert.equal(U.join(s, 0, 'cat#1'), 'active'); assert.ok(!U.ready(s, 0), 'a new one rests'); U.turn(s, 0); assert.ok(U.ready(s, 0)); assert.equal(U.join(s, 0, 'cat#2'), 'bench'); refuses(() => U.join(s, 0, 'cat#3'), /bench is full/);
  U.join(s, 1, 'ox#1', { ready: true }); assert.ok(U.ready(s, 1)); U.act(s, 0); refuses(() => U.act(s, 0), /cannot act/); assert.deepEqual(U.hit(s, game, 'ox#1', 30, { times: 2 }), { dealt: 60, left: 40, out: false }); assert.deepEqual(U.health(s, game, 'ox#1'), { of: 100, left: 40 });
  U.turn(s, 0); U.swap(s, 0, 'cat#2'); assert.equal(U.active(s, 0), 'cat#2'); assert.ok(!U.ready(s, 0)); refuses(() => U.swap(s, 0, 'cat#1'), /switched/);
  assert.ok(U.hit(s, game, 'ox#1', 40).out); assert.equal(Z.where(s, 'ox#1'), 'lost'); assert.equal(U.active(s, 1), null); assert.deepEqual(s.marks, {}); assert.equal(U.hit(s, game, 'cat#2', 50, { to: 'box' }).out, true); assert.equal(Z.where(s, 'cat#2'), 'box'); U.send(s, 0, 'cat#1'); assert.ok(!s.duel.sides[0].acted);
  U.shield(s, 1, 'w#1'); U.shield(s, 1, 'w#2'); assert.ok(Z.visible(s, 'w#1', 1) && !Z.visible(s, 'w#1', 0)); Z.make(s, 'hand@1', { kind: 'hand' }); assert.equal(U.crack(s, 1, 'hand@1'), 'w#1', 'the first one laid breaks first'); assert.equal(U.crack(s, 1, 'hand@1'), 'w#2'); assert.equal(U.crack(s, 1, 'hand@1'), null);
});

test('draft: draw three keep one; pick and pass, everyone picking at once', () => {
  const s = {}, r = R(3);
  TL.zones.make(s, 'deck', { kind: 'pile' }); TL.zones.add(s, 'deck', [...Array(12).keys()].map(i => 'k' + i + '#1'));
  TL.zones.make(s, 'hand@0', { kind: 'hand' }); TL.zones.make(s, 'discard', { kind: 'pile', face: 'up' });
  const offered = TL.draft.offer(s, 'deck', 0, 3);
  TL.draft.keep(s, 0, offered[1], 'hand@0', { rest: 'discard' });
  assert.deepEqual([TL.zones.count(s, 'hand@0'), TL.zones.count(s, 'discard'), TL.zones.count(s, 'choose@0')], [1, 2, 0]);
  TL.draft.packs(s, 'deck', 3, 3);
  const before1 = TL.zones.items(s, 'pack@0').slice();
  for (let i = 0; i < 3; i++) { if (i < 2) assert.equal(TL.draft.pick(s, i, TL.zones.top(s, 'pack@' + i)), false); else assert.equal(TL.draft.pick(s, i, TL.zones.top(s, 'pack@' + i)), true); }
  assert.deepEqual(TL.zones.items(s, 'pack@1'), before1.slice(0, 2), 'seat 0\'s pack passed left to seat 1');
  refuses(() => TL.draft.pick(s, 0, 'k0#1'));
  while (!TL.draft.done(s)) for (const i of TL.draft.waiting(s)) TL.draft.pick(s, i, TL.zones.top(s, 'pack@' + i));
  assert.deepEqual([0, 1, 2].map(i => TL.zones.count(s, 'picked@' + i)), [3, 3, 3]);
  void r;
});

test('tricks: follow suit, trumps win, the winner takes the trick and leads', () => {
  const s = {};
  for (let i = 0; i < 3; i++) TL.zones.make(s, 'hand@' + i, { kind: 'hand' });
  TL.zones.add(s, 'hand@0', ['hearts-10#1', 'spades-2#1']); TL.zones.add(s, 'hand@1', ['hearts-k#1', 'clubs-a#1']); TL.zones.add(s, 'hand@2', ['spades-3#1', 'diamonds-4#1']);
  TL.tricks.start(s, 0);
  TL.tricks.play(s, 0, 'hearts-10#1', { hand: 'hand@0' });
  assert.deepEqual(TL.tricks.legal(s, 'hand@1'), ['hearts-k#1'], 'must follow suit');
  refuses(() => TL.tricks.play(s, 1, 'clubs-a#1', { hand: 'hand@1' }), /follow/);
  TL.tricks.play(s, 1, 'hearts-k#1', { hand: 'hand@1' });
  assert.deepEqual(TL.tricks.legal(s, 'hand@2'), ['spades-3#1', 'diamonds-4#1'], 'no hearts: anything goes');
  TL.tricks.play(s, 2, 'spades-3#1', { hand: 'hand@2' });
  assert.equal(TL.tricks.winner(s), 1);
  assert.equal(TL.tricks.winner(s, { trump: 'spades' }), 2, 'a trump beats the suit led');
  const done = TL.tricks.finish(s, { trump: 'spades' });
  assert.equal(done.winner, 2); assert.equal(TL.zones.count(s, 'won@2'), 3); assert.equal(s.trick.leader, 2);
});

test('dice: roll, keep, lock, labels, patterns and dice as cards', () => {
  const s = {}, r = R(9);
  for (let i = 1; i <= 5; i++) TL.dice.add(s, 'd6#' + i, { sides: 6 }, 'tray');
  TL.dice.add(s, 'skull#1', { labels: ['1', '2', '3', '4', '5', 'skull'] }, 'tray');
  TL.dice.rollZone(s, 'tray', r);
  for (const p of TL.zones.items(s, 'tray')) assert.ok(TL.dice.value(s, p) >= 1 && TL.dice.value(s, p) <= 6);
  TL.dice.keep(s, 'd6#1'); TL.dice.lock(s, 'd6#2'); const kept = TL.dice.value(s, 'd6#1'), locked = TL.dice.value(s, 'd6#2');
  for (let i = 0; i < 20; i++) TL.dice.rollZone(s, 'tray', r);
  assert.equal(TL.dice.value(s, 'd6#1'), kept); assert.equal(TL.dice.value(s, 'd6#2'), locked);
  refuses(() => TL.dice.keep(s, 'd6#2'), /locked/);
  assert.deepEqual(TL.dice.free(s, 'tray').length, 4);
  TL.dice.set(s, 'skull#1', 6); assert.equal(TL.dice.label(s, 'skull#1'), 'skull');
  assert.ok(TL.dice.ofAKind([3, 3, 3, 1], 3) && !TL.dice.ofAKind([3, 3, 1], 3));
  assert.ok(TL.dice.straight([2, 3, 4, 5, 1], 5) && !TL.dice.straight([1, 2, 4, 5], 4));
  assert.ok(TL.dice.fullHouse([2, 2, 5, 5, 5]));
  assert.ok(TL.dice.matches([6, 6, 1], { kind: 'count', value: 6, n: 2 }) && TL.dice.matches([4, 5], { kind: 'sum', atLeast: 9 }));
  assert.equal(TL.dice.effect({ 1: 'miss', '2-5': 'hit', 6: 'crit' }, 4), 'hit');
  const a = { rng: 4 }, b = { rng: 4 }; const sa = {}, sb = {}; TL.dice.add(sa, 'x', {}); TL.dice.add(sb, 'x', {});
  TL.dice.roll(sa, ['x'], TL.random(a)); TL.dice.roll(sb, ['x'], TL.random(b)); assert.equal(TL.dice.value(sa, 'x'), TL.dice.value(sb, 'x'), 'the same seed rolls the same');
});

test('tokens: gain from a limited supply, pay all or nothing, convert, once per game', () => {
  const s = {};
  TL.tokens.supply(s, { coin: 5 });
  assert.equal(TL.tokens.gain(s, 0, 'coin', 4), 4); assert.equal(TL.tokens.gain(s, 1, 'coin', 4), 1, 'the supply runs out');
  refuses(() => TL.tokens.pay(s, 1, { coin: 1, energy: 1 }), /energy/);
  assert.equal(TL.tokens.count(s, 1, 'coin'), 1, 'nothing paid when any part is missing');
  TL.tokens.pay(s, 0, 'coin', 2); assert.equal(s.tokens.supply.coin, 2, 'payments go back to the supply');
  TL.tokens.gain(s, 0, 'energy', 4); TL.tokens.convert(s, 0, 'energy', 'coin', 2); assert.equal(TL.tokens.count(s, 0, 'energy'), 2);
  assert.equal(TL.tokens.gain(s, 0, 'hp', 9, { max: 5 }), 5, 'a cap');
  TL.tokens.once(s, 0, 'wild'); refuses(() => TL.tokens.once(s, 0, 'wild')); assert.ok(TL.tokens.usedOnce(s, 0, 'wild'));
  TL.tokens.transfer(s, 0, 'pool', 'energy', 1); assert.equal(TL.tokens.count(s, 'pool', 'energy'), 1);
  assert.deepEqual(TL.tokens.most(s, [0, 1], 'coin'), [0]);
});

test('grid: square and hex neighbours, distance, paths around blocks, reach, connected areas, pushing, pixels', () => {
  const G = TL.grid.square(5, 5);
  assert.deepEqual(G.neighbours('0,0').sort(), ['0,1', '1,0']);
  assert.equal(G.distance('0,0', '3,4'), 7); assert.equal(TL.grid.square(5, 5, { diagonal: true }).distance('0,0', '3,4'), 4);
  const wall = new Set(['1,0', '1,1', '1,2', '1,3']);
  const p = G.path('0,0', '2,0', c => !wall.has(c));
  assert.equal(p.length, 11, 'around the wall'); assert.equal(G.path('0,0', '2,0', c => !wall.has(c) && c !== '1,4'), null);
  const reach = G.reach('2,2', 1); assert.equal(Object.keys(reach).length, 5);
  const board = { '0,0': 'r', '0,1': 'r', '1,1': 'r', '4,4': 'r', '3,3': 'b' };
  assert.deepEqual(G.areaSizes(board, 'r'), [3, 1]);
  assert.ok(G.push(board, '0,0', [1, 0], { chain: true })); assert.equal(board['1,0'], 'r'); assert.equal(board['0,0'], undefined);
  assert.equal(G.fromPixel(...G.toPixel('3,2', 40), 40), '3,2');
  const H = TL.grid.hex({ radius: 2 });
  assert.equal(H.cells().length, 19); assert.equal(H.neighbours('0,0').length, 6); assert.equal(H.distance('0,0', '2,-2'), 2);
  assert.equal(H.line('0,0', '2,0').length, 3);
  for (const c of H.cells()) assert.equal(H.fromPixel(...H.toPixel(c, 30), 30), c, 'pixel round trip ' + c);
  assert.equal(TL.grid.hex({ cols: 4, rows: 3 }).cells().length, 12);
});

test('track: capped tracks, a race course with checkpoints, laps and a finishing order', () => {
  const s = {};
  TL.track.create(s, 'hp', { min: 0, max: 10, start: 10 });
  assert.equal(TL.track.move(s, 'hp', 0, 3).to, 10, 'capped at the top');
  assert.equal(TL.track.move(s, 'hp', 0, -12).to, 0);
  TL.track.create(s, 'course', { length: 10, laps: 2, checkpoints: [5] });
  const e = TL.track.move(s, 'course', 0, 6); assert.deepEqual(e.passed, [5]);
  const e2 = TL.track.move(s, 'course', 0, 5); assert.equal(e2.lap, 1); assert.equal(e2.to, 1); assert.ok(!e2.finished);
  TL.track.move(s, 'course', 1, 3);
  const e3 = TL.track.move(s, 'course', 0, 12); assert.ok(e3.finished);
  assert.deepEqual(TL.track.order(s, 'course'), [0, 1]); assert.ok(TL.track.finished(s, 'course', 0));
});

test('places: limits, once per seat, taking workers back, majorities by region', () => {
  const s = {};
  TL.places.create(s, { farm: { limit: 1 }, mine: { limit: 2, region: 'north' }, keep: { region: 'north', once: true } });
  TL.places.put(s, 'farm', 0); refuses(() => TL.places.put(s, 'farm', 1), /full/);
  TL.places.put(s, 'mine', 1); TL.places.put(s, 'mine', 1); TL.places.put(s, 'keep', 0); refuses(() => TL.places.put(s, 'keep', 0));
  assert.deepEqual(TL.places.majority(s, 'north'), { counts: { 0: 1, 1: 2 }, first: [1], second: [0] });
  assert.deepEqual(TL.places.open(s, 0), ['keep'].filter(() => false));
  TL.places.clear(s); assert.equal(TL.places.free(s).length, 3);
  const c = JSON.parse(JSON.stringify(s)); TL.places.put(c, 'keep', 1); assert.deepEqual(TL.places.who(c, 'keep'), [1], 'a place with no limit still takes workers after a save');
});

test('auction: live open bidding, once around, sealed bids with ties, paying with cards', () => {
  const s = {};
  TL.auction.start(s, 'lot1', 3, { kind: 'open', min: 1 });
  TL.auction.bid(s, 0, 2); refuses(() => TL.auction.bid(s, 1, 2), /at least 3/);
  TL.auction.bid(s, 1, 4); TL.auction.pass(s, 0); TL.auction.pass(s, 2);
  assert.deepEqual(TL.auction.result(s), { winner: 1, price: 4, bid: 4, lot: 'lot1' });
  TL.auction.start(s, 'lot1b', 3, { kind: 'open', min: 1, stands: true }); TL.auction.pass(s, 0); TL.auction.pass(s, 1); TL.auction.bid(s, 2, 1); assert.equal(TL.auction.result(s).winner, 2, 'a pass stands when somebody bids');
  TL.auction.start(s, 'lot1c', 3, { kind: 'open', min: 1, stands: true }); TL.auction.pass(s, 0); TL.auction.bid(s, 1, 1); TL.auction.bid(s, 0, 2); assert.deepEqual(TL.auction.waitingOn(s), [1, 2], 'who passed is back with a bid');
  TL.auction.start(s, 'lot2', [0, 1, 2], { kind: 'round' });
  refuses(() => TL.auction.bid(s, 1, 5), /turn/);
  TL.auction.bid(s, 0, 1); TL.auction.pass(s, 1); TL.auction.bid(s, 2, 3);
  assert.equal(TL.auction.result(s).winner, 2);
  TL.auction.start(s, 'lot3', 3, { kind: 'sealed' });
  TL.auction.bid(s, 2, 5); TL.auction.bid(s, 0, 5);
  assert.deepEqual(TL.auction.view(s.auction, 1).bids[2], { hidden: true }, 'sealed bids are hidden until the reveal');
  TL.auction.bid(s, 1, 1);
  assert.equal(TL.auction.result(s).winner, 2, 'a tie goes to the earlier bid');
  TL.auction.start(s, 'lot4', 2, { kind: 'open', maxCards: 2 });
  refuses(() => TL.auction.bid(s, 0, { cards: ['a', 'b', 'c'] }), /2 cards/);
  TL.auction.bid(s, 0, { cards: ['a', 'b'] }, { value: () => 3 }); assert.equal(s.auction.high.amount, 6);
  TL.auction.queue(s, ['x', 'y']); assert.equal(TL.auction.nextLot(s), 'x');
});

test('house: lots sold live one after another, paid with up to two bid cards; refusing costs the best card; a card each in between, and a hand limit', () => {
  const got = [], H = TL.house.make({ cards: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], sold: (s, seat, lot) => { got.push([seat, lot]); return lot === 'odd'; }, over: s => { s.done = true; } }), s = { seats: 3, rng: 5 }, h = () => s.house, no = (x, re) => assert.match(String(x), re);
  H.open(s, ['a', 'b', 'odd', 'd']); assert.deepEqual([h().queue, h().lots, h().hands.map(c => c.length)], [['a', 'b'], ['odd', 'd'], [3, 3, 3]]); assert.deepEqual(H.waiting(s).sort(), [0, 1, 2]);
  h().hands = [[4, 6, 9], [1, 2, 3], [10, 8, 5]]; assert.equal(H.bid(s, 0, 3), undefined); no(H.bid(s, 0, 4), /yours/); refuses(() => H.bid(s, 1, 3), /at least 4/); no(H.bid(s, 1, 20), /19/); H.pass(s, 1); H.pass(s, 2); assert.equal(h().step, 'pay');
  no(H.pay(s, 1, [1]), /not now/); no(H.pay(s, 0, [4, 6, 9]), /one or 2/); no(H.pay(s, 0, [7]), /your cards/); H.pay(s, 0, [4]); assert.deepEqual(got, [[0, 'a']]); assert.deepEqual(h().queue, ['b', 'odd']); assert.deepEqual(h().hands.map(c => c.length), [3, 4, 4]);
  // more than it can pay: it loses its best card, and the lot is up again; a passed seat may still bid
  h().hands[1] = [1, 2, 3]; H.pass(s, 0); H.pass(s, 2); H.legal(s, 0).length || assert.fail('a passed seat may bid'); H.bid(s, 0, 1); assert.deepEqual(H.waiting(s), [1], 'the pass of seat 2 stands'); H.bid(s, 1, 19); assert.deepEqual(H.waiting(s), [0]); H.pass(s, 0); no(H.pay(s, 1, [2, 3]), /less than 19/); H.refuse(s, 1); assert.deepEqual(h().hands[1], [1, 2]); assert.equal(h().queue[0], 'b'); assert.equal(h().last.what, 'refused');
  for (const i of [0, 1, 2]) H.pass(s, i); assert.equal(h().last.what, 'none'); assert.equal(h().queue[0], 'odd');
  // too many cards: discard first
  h().hands[2] = [1, 2, 3, 4, 5]; H.bid(s, 0, 1); H.pass(s, 1); H.pass(s, 2); H.pay(s, 0, [h().hands[0][0]]); assert.equal(h().step, 'hold'); H.resume(s); assert.equal(h().step, 'trim'); assert.deepEqual(H.waiting(s), [2]); H.discard(s, 2, 1); assert.equal(h().step, 'bid'); assert.equal(h().queue.length, 1);
  const v = H.view(JSON.parse(JSON.stringify(s)), 0); assert.ok(v.house.hands[1].every(c => c === 0) && v.house.hands[0].every(c => c > 0));
  for (const i of [0, 1, 2]) H.pass(s, i); assert.ok(s.done);
  assert.deepEqual(TL.house.cheapest([1, 4, 5, 9], 9), [4, 5]); assert.deepEqual(TL.house.cheapest([2, 3], 9), null); assert.equal(TL.house.most([2, 9, 5]), 14);
});

test('secret: everyone chooses, the choices stay hidden from the others until all have chosen, votes tally', () => {
  const s = {};
  TL.secret.open(s, 'shot', [0, 1, 2]);
  assert.equal(TL.secret.choose(s, 'shot', 0, 'left'), false);
  assert.equal(TL.secret.view(s, 1).secrets.shot.choices[0], '?');
  assert.deepEqual(TL.secret.waiting(s, 'shot'), [1, 2]);
  TL.secret.choose(s, 'shot', 1, 'right'); TL.secret.choose(s, 'shot', 2, 'left');
  assert.deepEqual(TL.secret.revealed(s, 'shot'), { 0: 'left', 1: 'right', 2: 'left' });
  assert.deepEqual(TL.secret.tally(TL.secret.revealed(s, 'shot')).top, ['left']);
  refuses(() => TL.secret.choose(s, 'shot', 0, 'x'), /revealed/);
});

test('effects: a phrase book runs card text, triggers fire by event, statuses count down and modify', () => {
  const s = { drew: 0 };
  const book = TL.effects.book().add('Draw {n}', (st, { n }) => { st.drew += n; }).add('Gain {n} {type}', (st, { n, type }, ctx) => TL.tokens.gain(st, ctx.seat, type, n));
  book.run(s, 'Draw 2. Gain 3 coin.', { seat: 0 });
  assert.equal(s.drew, 2); assert.equal(TL.tokens.count(s, 0, 'coin'), 3);
  assert.deepEqual(book.unknown('Draw 1. Fly away.'), ['Fly away']);
  refuses(() => book.run(s, 'Fly away.', {}), /Fly away/);
  TL.effects.fire(s, 'start-turn', { seat: 0 }, [{ when: 'start-turn', book, text: 'Draw 1' }, { when: 'on-buy', book, text: 'Draw 5' }]);
  assert.equal(s.drew, 3);
  TL.effects.addStatus(s, 'm#1', 'poison', { amount: 2, turns: 2 }); TL.effects.addStatus(s, 'm#1', 'poison', { amount: 1 });
  assert.equal(TL.effects.status(s, 'm#1', 'poison').amount, 3, 'statuses stack');
  TL.effects.addStatus(s, 'm#1', 'rage', { amount: 2, stat: 'attack' });
  assert.equal(TL.effects.modified(s, 'm#1', 'attack', 4), 6);
  TL.effects.tick(s, 'm#1'); assert.ok(TL.effects.has(s, 'm#1', 'poison')); TL.effects.tick(s, 'm#1'); assert.ok(!TL.effects.has(s, 'm#1', 'poison'));
});

test('scoring: best of each set, drop the lowest, majorities with shared points, tiebreak chains', () => {
  assert.equal(TL.scoring.bestN([1, 5, 3, 4], 2), 9); assert.equal(TL.scoring.dropLowest([1, 5, 3], 1), 8);
  const sets = TL.scoring.sets([{ era: 'a', v: 3 }, { era: 'a', v: 5 }, { era: 'a', v: 1 }, { era: 'b', v: 2 }], x => x.era, x => x.v, { bestPerSet: 2, dropLowestSets: 1 });
  assert.equal(sets.total, 8);
  assert.deepEqual(TL.scoring.majorities({ 0: 3, 1: 3, 2: 1 }, { points: [6, 2] }).points, { 0: 4, 1: 4 });
  assert.deepEqual(TL.scoring.majorities({ 0: 3, 1: 2, 2: 2 }, { points: [6, 2] }).points, { 0: 6, 1: 1, 2: 1 });
  const sc = { 0: 10, 1: 10, 2: 7 }, cards = { 0: 2, 1: 5, 2: 1 };
  assert.deepEqual(TL.scoring.rank([0, 1, 2], [w => sc[w], w => -cards[w]]).map(r => [r.who, r.place]), [[0, 1], [1, 2], [2, 3]]);
  assert.deepEqual(TL.scoring.rank([0, 1], [w => sc[w]]).map(r => r.place), [1, 1]);
  assert.deepEqual(TL.scoring.winners(sc), [0, 1]);
  assert.equal(TL.scoring.setCollection({ a: 3, b: 1 }, { 1: 1, 2: 3, 3: 6 }), 7);
});

test('campaign: unlocks, levels, carried decks, story seen and records survive being opened again', () => {
  const store = TL.campaign.memoryStore();
  const C = TL.campaign.open(store, { levels: 3 });
  C.unlock('forest'); C.levelUp(); C.levelUp(); C.levelUp(); C.carry(['a#1']); C.see('intro'); C.record('best', 10); C.record('best', 8);
  const D = TL.campaign.open(store, { levels: 3 });
  assert.ok(D.unlocked('forest')); assert.equal(D.level(), 3); assert.ok(D.atTop()); assert.deepEqual(D.carried(), ['a#1']); assert.ok(D.seen('intro')); assert.equal(D.best('best'), 10);
  D.reset(); assert.equal(TL.campaign.open(store).level(), 1);
});

test('memory: tiles face down, private peeks, flip and match, memorise phase', () => {
  const s = {}, r = R(4);
  TL.memory.deal(s, 'grid', ['a#1', 'a#2', 'b#1', 'b#2'], r);
  assert.ok(!TL.zones.visible(s, 'a#1', 0));
  TL.memory.peek(s, 'a#1', 0); assert.ok(TL.zones.visible(s, 'a#1', 0) && !TL.zones.visible(s, 'a#1', 1));
  const same = (x, y) => TL.cards.cid(x) === TL.cards.cid(y);
  TL.memory.flip(s, 'a#1'); TL.memory.flip(s, 'b#1');
  assert.equal(TL.memory.resolve(s, same).match, false); assert.ok(!TL.zones.visible(s, 'b#1', 1), 'a miss turns back down');
  TL.memory.flip(s, 'a#1'); TL.memory.flip(s, 'a#2');
  TL.zones.make(s, 'won@0', { kind: 'pile', face: 'up' });
  assert.equal(TL.memory.resolve(s, same, { to: 'won@0' }).match, true); assert.equal(TL.zones.count(s, 'won@0'), 2);
  refuses(() => TL.memory.flip(s, 'a#1'));
  TL.memory.showAll(s, 'grid'); assert.ok(TL.zones.visible(s, 'b#2', 1)); TL.memory.hideAll(s, 'grid'); assert.ok(!TL.zones.visible(s, 'b#2', 1));
});

test('tiles: rotation and edges that must match, on squares and hexes', () => {
  assert.deepEqual(TL.tiles.rotate(['n', 'e', 's', 'w'], 1), ['w', 'n', 'e', 's']);
  const s = {}, G = TL.grid.square(3, 3), E = { t1: ['road', 'grass', 'grass', 'grass'], t2: ['grass', 'grass', 'road', 'grass'] };
  const o = { edgesOf: p => E[p.split('#')[0]], mustTouch: true };
  TL.tiles.place(s, G, '1,1', 't1#1', E.t1, 0, o);
  assert.ok(TL.tiles.fits(s, G, '1,0', E.t2, 0, o), 'its road meets the road below');
  assert.ok(!TL.tiles.fits(s, G, '1,0', E.t1, 0, o));
  assert.ok(!TL.tiles.fits(s, G, '0,0', E.t1, 0, o), 'must touch a placed tile');
  assert.ok(TL.tiles.spots(s, G, E.t2, o).length > 0);
  refuses(() => TL.tiles.place(s, G, '1,1', 't2#1', E.t2, 0, o));
  const H = TL.grid.hex({ radius: 1 }), hs = {}, HE = { h: [1, 2, 3, 4, 5, 6] };
  const ho = { edgesOf: () => HE.h };
  TL.tiles.place(hs, H, '0,0', 'h#1', HE.h, 0, ho);
  assert.ok(TL.tiles.spots(hs, H, HE.h, ho).every(([c]) => c !== '0,0'));
});

test('roles: dealt in secret, seen by their own seat, revealed, with powers from the game', () => {
  const s = {};
  TL.roles.deal(s, ['king', 'thief', 'guard'], 3, R(7), { hidden: true });
  const mine = TL.roles.of(s, 1);
  assert.equal(TL.roles.view(s, 1).roles.of[1], mine); assert.equal(TL.roles.view(s, 1).roles.of[0], '?');
  TL.roles.reveal(s, 0); assert.equal(TL.roles.view(s, 1).roles.of[0], TL.roles.of(s, 0));
  assert.equal(TL.roles.seats(s, 'king').length, 1);
  const game = { powers: { thief: { steal: 2 } } };
  assert.equal(TL.roles.power(game, s, TL.roles.seats(s, 'thief')[0], 'steal'), 2);
});

test('turns: order and rounds, eliminated seats are skipped, windows, teams, and both endings', () => {
  const s = {};
  TL.turns.start(s, 4);
  TL.turns.next(s); TL.turns.next(s); TL.turns.eliminate(s, 3);
  const n = TL.turns.next(s); assert.equal(n.seat, 0); assert.ok(n.newRound); assert.equal(s.round, 2);
  TL.turns.orderBy(s, x => ({ 0: 1, 1: 9, 2: 5, 3: 0 })[x]); assert.deepEqual(s.order, [1, 2, 0, 3]); assert.equal(s.turn, 1);
  TL.turns.openWindow(s, 'veto', { seats: [0, 2] });
  assert.deepEqual(TL.turns.waiting(s), [0, 2]);
  assert.equal(TL.turns.pass(s, 0), null); refuses(() => TL.turns.pass(s, 0));
  const closed = TL.turns.answer(s, 2, 'veto'); assert.deepEqual(closed.answers, { 2: 'veto' }); assert.equal(TL.turns.window(s), null);
  const game = { seats: { teams: [[0, 2], [1, 3]] } };
  assert.equal(TL.turns.team(game, 2), 0); assert.deepEqual(TL.turns.teammates(game, 3), [1, 3]);
  const e = {}; TL.turns.start(e, 3); TL.turns.next(e); TL.turns.oneMoreEach(e);
  assert.ok(!TL.turns.next(e).over); assert.ok(!TL.turns.next(e).over); assert.ok(TL.turns.next(e).over, 'everyone else had one more turn');
  const f = {}; TL.turns.start(f, 2); TL.turns.finishRound(f); assert.ok(!TL.turns.next(f).over); assert.ok(TL.turns.next(f).over, 'the round finished');
});

test('match: running totals, best-of series, circuit multipliers, order by standings, handicap', () => {
  const m = TL.match.create({ seats: 3, games: 2, multipliers: [1, 2] });
  TL.match.record(m, { scores: { 0: 5, 1: 3, 2: 0 } }); TL.match.record(m, { scores: { 0: 0, 1: 3, 2: 1 } });
  assert.ok(TL.match.over(m)); assert.deepEqual(TL.match.winner(m), [1]); assert.equal(m.totals[1], 9);
  assert.deepEqual(TL.match.nextOrder(m, { lastFirst: true }), [2, 0, 1]);
  const b = TL.match.create({ seats: 2, bestOf: 3 });
  TL.match.record(b, { winner: 0 }); assert.ok(!TL.match.over(b)); TL.match.record(b, { winner: 0 }); assert.ok(TL.match.over(b));
  assert.deepEqual(TL.match.handicap(b, 2), { 0: 2 });
});

test('core: phases refuse moves from another phase, timers fire as time passes, moves see the time', () => {
  const G = TL.defineGame({ id: 'clock', seats: { min: 1, max: 1 },
    setup: o => TL.setTimer({ turn: 0, rng: o.seed, phase: 'a', fired: [], now: 0 }, 'buzz', 1000),
    phases: { a: { moves: ['go'] }, b: { moves: ['stop'] } },
    moves: { go(s, a, ctx) { s.phase = 'b'; s.at = ctx.now; }, stop(s) { s.over = true; } },
    timers: { buzz: { onExpire(s, ctx) { s.fired.push(ctx.now); TL.setTimer(s, 'buzz', 1000); } } },
  });
  let s = TL.newGame(G, { seed: 1 });
  assert.equal(TL.apply(G, s, 0, { move: 'stop' }).error, 'not now');
  s = TL.advance(G, s, 2500); assert.deepEqual(s.fired, [1000, 2000]); assert.equal(s.now, 2500); assert.equal(TL.timeLeft(s, 'buzz'), 500);
  s = TL.apply(G, s, 0, { move: 'go' }).state; assert.equal(s.at, 2500);
  assert.ok(TL.apply(G, s, 0, { move: 'stop' }).ok);
});

test('bots: easy picks any legal move, medium and hard use the game\'s score, the game\'s own bots come first', () => {
  const G = TL.defineGame({ id: 'pick', seats: { min: 2, max: 2 },
    setup: o => ({ turn: 0, rng: o.seed, got: [0, 0], n: 0 }),
    moves: { take(s, { k }, ctx) { s.got[ctx.seat] += k; s.n++; s.turn = 1 - s.turn; if (s.n >= 6) s.over = true; } },
    legalMoves: () => [1, 2, 3].map(k => ({ move: 'take', args: { k } })),
    score: (s, seat) => s.got[seat] - s.got[1 - seat],
  });
  const s = TL.newGame(G, { seed: 1 });
  assert.equal(TL.bots.choose(G, s, 0, 'hard').args.k, 3);
  const r = TL.random({ rng: 3 }); const seen = new Set(); for (let i = 0; i < 30; i++) seen.add(TL.bots.choose(G, s, 0, 'easy', r).args.k);
  assert.equal(seen.size, 3);
  const G2 = TL.defineGame(Object.assign({}, G, { id: 'pick2', bots: { easy: (v, seat, moves) => moves[0] } }));
  assert.equal(TL.bots.choose(G2, s, 0, 'easy').args.k, 1);
});

test('bots play fair: a computer player\'s choice never depends on cards hidden from it', () => {
  // seat 0 guesses which card seat 1 holds; scoring by the real card would let a cheating bot always guess right
  const G = TL.defineGame({ id: 'guess', seats: { min: 2, max: 2 },
    setup: o => { const s = { rng: o.seed, turn: 0, over: false, right: null }; TL.zones.make(s, 'hand@1', { kind: 'hand' }); TL.zones.make(s, 'deck', { kind: 'pile' }); TL.zones.add(s, 'hand@1', 'red#1'); TL.zones.add(s, 'deck', ['blue#1', 'green#1']); return s; },
    moves: { call(s, { colour }) { s.right = TL.zones.top(s, 'hand@1').startsWith(colour); s.over = true; } },
    legalMoves: () => ['red', 'blue', 'green'].map(colour => ({ move: 'call', args: { colour } })),
    score: (s, seat) => (seat === 0 && s.right ? 10 : 0),
  });
  const a = TL.newGame(G, { seed: 1 }), b = TL.clone(a);
  b.zones['hand@1'].items = ['blue#1']; b.zones.deck.items = ['red#1', 'green#1'];
  for (const level of ['medium', 'hard']) for (let k = 1; k <= 20; k++) {
    const ca = TL.bots.choose(G, a, 0, level, TL.random({ rng: k })), cb = TL.bots.choose(G, b, 0, level, TL.random({ rng: k }));
    assert.deepEqual(ca, cb, level + ': the same choice whichever card is hidden');
  }
  const guess = TL.bots.guess(G, a, 0, TL.random({ rng: 3 }));
  assert.deepEqual(TL.zones.all(guess).sort(), TL.zones.all(a).sort(), 'a guess holds the same pieces');
  assert.notEqual(guess.rng, a.rng, 'and a different random generator, so a look-ahead cannot see a coming roll');
});

test('cards: a numbered pop-up shows cards to the table or to some seats only, and Undo stops after it', () => {
  const s = {}; TL.zones.make(s, 'deck', { kind: 'pile' }); TL.zones.add(s, 'deck', ['a#1', 'b#1', 'c#1']);
  const n = TL.cards.show(s, { title: 'Red peeks', pieces: TL.zones.top(s, 'deck', 2), result: '+4 hearts', seats: [0] });
  assert.equal(n, 1); assert.deepEqual(s.showing.pieces, ['c#1', 'b#1']);
  assert.deepEqual(TL.zones.view(s, 0).showing.pieces, ['c#1', 'b#1'], 'the seat it is shown to sees the cards');
  assert.deepEqual(TL.zones.view(s, 1).showing.pieces, ['?', '?'], 'another seat sees only that cards were shown');
  assert.equal(TL.zones.view(s, 1).showing.result, '+4 hearts');
  assert.equal(TL.cards.show(s, { pieces: [] }), 2, 'each showing has its own number, so each screen opens it once');
});

test('scoring: a summary adds each seat\'s lines and sorts best first; the running scoreboard adds rounds up', () => {
  const s = {};
  TL.scoring.summary(s, { title: 'Round 1', rows: [{ seat: 0, lines: [['Sets', 3], ['Bonus', 1]] }, { seat: 1, lines: [['Sets', 6], ['Bonus', -2]] }, { seat: 2, total: 9 }] });
  assert.deepEqual(s.summary.rows.map(r => [r.seat, r.total]), [[2, 9], [0, 4], [1, 4]]);
  assert.equal(s.summary.n, 1);
  TL.scoring.record(s, 'Round 1', { 0: 4, 1: 4 }); TL.scoring.record(s, 'Round 2', { 0: 2, 1: 7 });
  assert.deepEqual(TL.scoring.totals(s), { 0: 6, 1: 11 });
});

test('campaign: levels open in order, a result beats and records, each store keeps its own progress', () => {
  const store = TL.campaign.memoryStore();
  const camp = { levels: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C', needs: ['a'] }] };
  const C = TL.campaign.open(store);
  assert.deepEqual(C.status(camp).map(l => l.state), ['open', 'locked', 'locked']);
  const news = C.apply({ beat: 'a', records: { 'level:a': 12 } }, camp);
  assert.deepEqual(C.status(camp).map(l => l.state), ['beaten', 'open', 'open']);
  assert.equal(C.status(camp)[0].best, 12);
  assert.ok(news.includes('A beaten') && news.includes('Now open: B') && news.includes('New record: 12'));
  assert.deepEqual(C.apply({ records: { 'level:a': 9 } }, camp), []);
  const B = TL.campaign.open(TL.campaign.memoryStore());
  assert.equal(B.status(camp)[0].state, 'open');
});

test('sheet: boxes cross left to right, the next-only rule, number boxes, locks and hidden copies', () => {
  const s = {};
  TL.sheet.create(s, 'pad', { sections: [{ id: 'red', boxes: ['2', '3', '4', '5'], order: 'ltr' }, { id: 'miss', boxes: 3, order: 'next' }, { id: 'n', boxes: 2, kind: 'number', min: 1, max: 6 }] }, 2);
  TL.sheet.mark(s, 'pad', 0, 'red', 2);
  assert.deepEqual(TL.sheet.open(s, 'pad', 0, 'red'), [3]);
  assert.throws(() => TL.sheet.mark(s, 'pad', 0, 'red', 1), /left to right/);
  assert.throws(() => TL.sheet.mark(s, 'pad', 0, 'miss', 1), /next box/);
  TL.sheet.mark(s, 'pad', 0, 'miss', 0);
  assert.throws(() => TL.sheet.mark(s, 'pad', 0, 'n', 0, 9), /from 1 to 6/);
  TL.sheet.mark(s, 'pad', 0, 'n', 1, 5); TL.sheet.mark(s, 'pad', 0, 'n', 0, 2);
  assert.equal(TL.sheet.total(s, 'pad', 0, 'n'), 7);
  assert.equal(TL.sheet.count(s, 'pad', 1, 'red'), 0);
  TL.sheet.lock(s, 'pad', 'red'); assert.throws(() => TL.sheet.mark(s, 'pad', 1, 'red', 0), /closed/);
  assert.equal(TL.sheet.triangle(4), 10);
  assert.deepEqual(TL.sheet.parse(TL.sheet.target('pad', 1, 'red', 3)), { name: 'pad', seat: 1, id: 'red', i: 3 });
  s.sheets.pad.hidden = true; const v = TL.sheet.view(JSON.parse(JSON.stringify(s)), 1);
  assert.equal(v.sheets.pad.by[0], null); assert.ok(v.sheets.pad.by[1]);
});

test('trade: an offer, a counter and an accept move tokens and pieces; broken promises are refused', () => {
  const g = { components: [{ id: 'ore', kind: 'card', count: 2 }], layout: { zones: { stash: { kind: 'row', owner: 'seat' } }, setup: [{ component: 'ore', zone: 'stash' }] } };   // ore#1 to seat 0, ore#2 to seat 1
  const s = { rng: 7 }; TL.zones.setup(s, g, 2, TL.random(s));
  TL.tokens.gain(s, 0, 'coin', 3); TL.tokens.gain(s, 1, 'coin', 1);
  const id = TL.trade.offer(s, 0, 1, { give: { tokens: { coin: 2 } }, get: { pieces: ['ore#2'] } });
  assert.equal(TL.trade.open(s, 1).length, 1); assert.equal(TL.trade.open(s, 0).length, 0);
  assert.throws(() => TL.trade.accept(s, id, 0), /not yours/);
  const c = TL.trade.counter(s, id, 1, { give: { pieces: ['ore#2'] }, get: { tokens: { coin: 3 } } });
  assert.equal(TL.trade.open(s, 1).length, 0);
  TL.trade.accept(s, c, 0);
  assert.equal(TL.tokens.count(s, 0, 'coin'), 0); assert.equal(TL.tokens.count(s, 1, 'coin'), 4);
  assert.deepEqual(TL.zones.items(s, 'stash@0'), ['ore#1', 'ore#2']);
  assert.throws(() => TL.trade.offer(s, 0, 1, { give: { tokens: { coin: 1 } } }), /not enough coin/);
  assert.equal(TL.trade.describe({ give: { tokens: { coin: 2 }, pieces: [] }, get: { tokens: {}, pieces: ['ore#2'] } }), '2 coin for ore#2');
});

test('fog: covered cells hide what stands on them until uncovered, for one seat or everyone', () => {
  const g = { components: [{ id: 'pawn', kind: 'piece', count: 2 }], layout: { zones: { map: { kind: 'grid', grid: { type: 'square', cols: 3, rows: 3 }, fog: true } } } };
  const s = { rng: 1 }; TL.zones.setup(s, g, 2, TL.random(s));
  TL.zones.place(s, 'pawn#1', 'map', '0,0'); TL.zones.place(s, 'pawn#2', 'map', '2,2');
  let v = TL.zones.view(s, 0, g);
  assert.deepEqual(v.zones.map.items, []); assert.equal(v.zones.map.fog.length, 9); assert.equal(v.fog, undefined);
  TL.zones.reveal(s, 'map', ['0,0'], 0);
  v = TL.zones.view(s, 0, g); assert.deepEqual(v.zones.map.items, ['pawn#1']); assert.deepEqual(v.zones.map.cellList, ['0,0']);
  assert.deepEqual(TL.zones.view(s, 1, g).zones.map.items, []);
  TL.zones.reveal(s, 'map', ['2,2']);
  assert.deepEqual(TL.zones.view(s, 1, g).zones.map.items, ['pawn#2']);
  assert.equal(TL.zones.fogged(s, 'map', '1,1', 0), true);
});

test('tiles: a loose tile keeps its turns until it is placed', () => {
  const s = {};
  assert.equal(TL.tiles.turn(s, 't#1'), 1); assert.equal(TL.tiles.turn(s, 't#1', 3), 0); assert.equal(TL.tiles.turn(s, 't#1', -1), 3);
  assert.equal(TL.tiles.turned(s, 't#1'), 3);
  const G = TL.grid.square(2, 2); TL.tiles.place(s, G, '0,0', 't#1', ['a', 'b', 'c', 'd'], 3);
  assert.equal(TL.tiles.turned(s, 't#1'), 0); assert.deepEqual(s.tiles['0,0'], { piece: 't#1', rot: 3 });
});

test('csv: a sheet pasted into the page reads back, and two versions of a sheet compare by id', () => {
  const doc = { getElementById: id => (id === 'cards' ? { type: 'text/csv', textContent: '\nid,name\na,Ace\n' } : null) };
  assert.equal(TL.csv.fromPage('cards', doc), 'id,name\na,Ace\n');
  assert.throws(() => TL.csv.fromPage('none', doc), /no sheet/);
  const d = TL.csv.diff('id,name,cost\na,Ace,1\nb,Bee,2\n', 'id,name,cost\na,Ace,3\nc,Sea,1\n');
  assert.deepEqual(d, { added: ['c'], removed: ['b'], changed: [{ key: 'a', cols: ['cost'] }] });
});

test('lang: engine words change language, phrases keep their names, a game adds its own words, English comes back', () => {
  require('vm').runInThisContext(require('./helpers').read('engine/lang.js'));
  const L = TL.lang;
  assert.equal(L.use('es'), 'es');
  assert.equal(L.t('New game'), 'Partida nueva');
  assert.equal(L.t('Ana’s turn'), 'Turno de Ana');
  assert.equal(L.t('Player 2 is thinking…'), 'Jugador 2 está pensando…');
  assert.equal(L.t('  Not now '), '  Ahora no ');
  L.add('es', { 'Draw': 'Robar' }); assert.equal(L.t('Draw'), 'Robar');
  assert.equal(L.t('Something new'), 'Something new');
  assert.equal(L.use('xx'), 'en'); assert.equal(L.t('New game'), 'New game');
});

test('trade: computers make offers they gain from, answer by worth, counter the other way round, and a window closes trading', () => {
  const G = TL.defineGame({ id: 'trade-bots', version: 1, seats: { min: 2, max: 2 }, tokens: { coin: {}, ore: {} },
    tradeValue: (s, seat, x) => ((x.tokens.ore || 0) * (seat === 0 ? 3 : 1)) + ((x.tokens.coin || 0) * (seat === 0 ? 1 : 2)),
    setup(o) { const s = { rng: o.seed, order: [0, 1], turn: 0 }; TL.tokens.gain(s, 0, 'coin', 3); TL.tokens.gain(s, 1, 'ore', 3); return s; },
    moves: {
      offer(s, { to, give, get, reply }, ctx) { if (reply) TL.trade.counter(s, reply, ctx.seat, { give, get }); else TL.trade.offer(s, ctx.seat, to, { give, get }); s.turn = 1; },
      accept(s, { id }, ctx) { TL.trade.accept(s, id, ctx.seat); s.turn = 0; },
      decline(s, { id }, ctx) { TL.trade.decline(s, id, ctx.seat); s.turn = 0; },
    },
    candidates(s, seat) {
      if (seat === 0) return [{ move: 'offer', args: { to: 1, give: { tokens: { coin: 1 } }, get: {} }, ui: { trade: { with: [1], tokens: ['coin', 'ore'] } } }];
      return [].concat(...TL.trade.open(s, seat).map(o => [{ move: 'accept', args: { id: o.id }, ui: { button: 'Accept', offer: o.id } }, { move: 'decline', args: { id: o.id }, ui: { button: 'Decline', offer: o.id } }]));
    },
    active: s => [s.turn], isOver: () => false, result: () => ({}),
  });
  const s = TL.newGame(G, { seats: 2, seed: 3 }), r = TL.random({ rng: 5 });
  const mv = TL.bots.choose(G, s, 0, 'medium', r);
  assert.equal(mv.move, 'offer'); assert.ok(mv.args.get.tokens.ore >= 1 && mv.args.give.tokens.coin >= 1, JSON.stringify(mv.args));
  const s1 = TL.apply(G, s, 0, mv).state, of = TL.trade.open(s1, 1)[0];
  assert.ok(TL.trade.gain(s1, of, 1, G) > 0);
  assert.equal(TL.bots.choose(G, s1, 1, 'medium', r).move, 'accept');
  const bad = TL.newGame(G, { seats: 2, seed: 3 }); TL.trade.offer(bad, 0, 1, { give: { tokens: { coin: 1 } }, get: { tokens: { ore: 3 } } }); bad.turn = 1;
  assert.equal(TL.bots.choose(G, bad, 1, 'medium', r).move, 'decline');
  assert.deepEqual(TL.trade.waiting(bad), [1]);
  TL.trade.window(bad, 1000); assert.ok(TL.trade.isOpen(bad)); TL.trade.timer.onExpire(bad);
  assert.equal(TL.trade.open(bad, 1).length, 0); assert.equal(TL.trade.isOpen(bad), false);
});

test('csv: a page reloads its published sheets onto this device, uses them, and can go back to the built ones', async () => {
  const store = {}, g = globalThis, keep = { document: g.document, localStorage: g.localStorage, location: g.location, fetch: g.fetch };
  g.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
  g.location = { pathname: '/x/' };
  g.document = { getElementById: id => (id === 'cards' ? { type: 'text/csv', textContent: 'id,name\na,Ace\n' } : id === 'sheets' ? { textContent: '{"cards":"https://docs.google.com/spreadsheets/d/e/x/pub?output=csv"}' } : null) };
  g.fetch = async url => ({ ok: true, text: async () => 'id,name\na,Ace\nb,Bee\n', url });
  try {
    assert.deepEqual(TL.csv.links(), { cards: 'https://docs.google.com/spreadsheets/d/e/x/pub?output=csv' });
    assert.deepEqual(await TL.csv.reload(), ['cards: 1 new, 0 gone, 0 changed']);
    assert.equal(TL.csv.sheet('cards'), 'id,name\na,Ace\nb,Bee\n');
    assert.deepEqual(TL.csv.overridden(), ['cards']);
    TL.csv.useBuilt(); assert.equal(TL.csv.sheet('cards'), 'id,name\na,Ace\n');
    g.document.getElementById = id => (id === 'sheets' ? { textContent: '{"cards":"https://example.com/x.csv"}' } : null);
    assert.deepEqual(await TL.csv.reload(), ['cards: not a published Google Sheets link']);
  } finally { Object.assign(g, keep); for (const [k, v] of Object.entries(keep)) if (v === undefined) delete g[k]; }
});

test('lang: French and German have every engine phrase Spanish has', () => {
  require('vm').runInThisContext(require('./helpers').read('engine/lang.js'));
  for (const c of ['fr', 'de']) for (const k of Object.keys(TL.lang.dict.es)) assert.ok(TL.lang.dict[c][k], c + ' is missing "' + k + '"');
  TL.lang.use('fr'); assert.equal(TL.lang.t('Ana’s turn'), 'Au tour de Ana');
  TL.lang.use('de'); assert.equal(TL.lang.t('Player 2 is thinking…'), 'Spieler 2 überlegt…');
  TL.lang.use('en');
});

test('campaign: a level can open with any one of some levels, beside all of those it needs (any)', () => {
  const C = TL.campaign.open(TL.campaign.memoryStore()), camp = { levels: [{ id: 'a', needs: [] }, { id: 'b', needs: [] }, { id: 'c', any: ['a', 'b'] }, { id: 'd', needs: ['a'], any: ['b', 'c'] }] }, open = id => C.status(camp).find(l => l.id === id).state;
  assert.equal(open('c'), 'locked'); C.beat('a'); assert.equal(open('c'), 'open'); assert.equal(open('d'), 'locked'); C.beat('c'); assert.equal(open('d'), 'open');
});
test('campaign: a top-three leaderboard ranks by its keys in order, then by which result came first', () => {
  const store = TL.campaign.memoryStore(), C = TL.campaign.open(store), o = { keep: 3, by: ['diff', 'me'] };
  assert.equal(C.top('level:a', { diff: 5, me: 20, them: 15 }, Object.assign({ at: 1 }, o)), 1);
  assert.equal(C.top('level:a', { diff: 5, me: 25, them: 20 }, Object.assign({ at: 2 }, o)), 1, 'the same difference: more points scored ranks higher');
  assert.equal(C.top('level:a', { diff: 5, me: 25, them: 20 }, Object.assign({ at: 3 }, o)), 2, 'a full tie: the earlier one stays ahead');
  assert.equal(C.top('level:a', { diff: -2, me: 10, them: 12 }, Object.assign({ at: 4 }, o)), 0, 'not in the top three');
  assert.equal(C.top('level:a', { diff: 9, me: 30, them: 21 }, Object.assign({ at: 5 }, o)), 1);
  assert.deepEqual(TL.campaign.open(store).tops('level:a').map(x => [x.diff, x.me, x.at]), [[9, 30, 5], [5, 25, 2], [5, 25, 3]]);
  const news = C.apply({ tops: { 'level:a': { entry: { diff: 7, me: 20, them: 13 }, o } } }, { levels: [{ id: 'a', name: 'Pip' }] });
  assert.deepEqual(news, ['Your top three: number 2 on Pip']);
});
