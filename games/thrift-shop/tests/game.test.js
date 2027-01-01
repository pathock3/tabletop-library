// Thrift Shop on the engine: whole recorded games, and its pieces.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'sheet', 'rules', 'bots', 'art', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`games/thrift-shop/${f}.js`), { filename: `games/thrift-shop/${f}.js` });
const { ThriftShopGame: G, ThriftShopPieces: P } = vm.runInThisContext('({ ThriftShopGame, ThriftShopPieces })');

test('the pieces: every card and counter drawn, and pieces.csv matches', () => {
  assert.deepEqual(piecesProblems('thrift-shop', G, P), []);
});

golden('thrift-shop', G, { 'random taps': { seeds: 6, play(seed, note) {
  const settings = { bots: 1 + (seed % 5), rounds: 2 + (seed % 2), typeBacks: seed % 2 === 0 }, pick = TL.random({ rng: TL.seedFrom('ts' + seed) });
  let s = TL.newGame(G, { seed, options: { settings } }), k = 0;
  note(s);
  for (; k < 6000 && s.g.phase !== 'over'; k++) {
    const ms = G.candidates(s); assert.ok(ms.length, 'seed ' + seed + ' step ' + k + ' (' + s.g.phase + ')');
    // the thrift mostly grabs and lets the bots act, and ends after a while; the rest of the round goes straight on
    let mv = ms[pick.int(0, ms.length - 1)];
    if (mv.move === 'endThrift' && pick.next() < 0.9) continue;
    if (s.g.phase === 'build' && pick.next() < 0.3) mv = ms.find(m => m.move === 'done');
    const r = TL.apply(G, s, 0, mv); if (r.ok) s = r.state;
    note(s, [r.ok, s.g]);
  }
  assert.equal(s.g.phase, 'over', 'seed ' + seed + ' finished after ' + k);
} } });

// Patrick, December 27, 2026: "I want them to support online play with humans."
test('online: friends take computer shoppers\' places; the thrift waits until all are ready, the looks until all are done', () => {
  const go = (seat, move, args) => { const r = TL.apply(G, s, seat, { move, args: args || {} }); if (r.ok) s = r.state; return r; }, hand = i => s.g.players[i].hand;
  let s = TL.newGame(G, { seed: 9, options: { settings: { bots: 3, rounds: 2 } } }); assert.ok(go(1, '_seat', { seat: 1, person: true, name: 'Emily', by: 'Pat' }).ok); assert.deepEqual(s.g.players.map(p => p.human), [true, true, false, false]); assert.equal(s.g.players[0].name, 'Pat');
  for (let round = 1; round <= 2; round++) {
    const ready = i => (round === 1 ? go(i, 'begin') : go(i, 'act', { a: { type: 'keep', card: null } }));
    assert.ok(!(ready(0).out || {}).waits); assert.equal(s.g.phase, round === 1 ? 'invite' : 'keep'); assert.deepEqual(TL.active(G, s), [1]); assert.equal(ready(1).out.waits.length, 4); assert.equal(s.g.phase, 'thrift');
    assert.equal(go(0, 'bot', { i: 1 }).ok, false, 'a person is nobody\'s bot');
    const free = s.g.cells.findIndex(c => c), n = hand(1).length; if (n < s.g.cfg.handLimit) { assert.ok(go(1, 'act', { a: { type: 'take', cell: free, seat: 0 } }).ok); assert.equal(hand(1).length, n + 1, 'a move is the seat\'s that makes it, whatever it says'); assert.equal(go(0, 'act', { a: { type: 'take', cell: free } }).ok, false, 'somebody was first'); }
    go(0, 'bot', { i: 2, at: 12.5 }); assert.equal(TL.view(G, s, 1).at, 12.5); go(0, 'endThrift'); assert.equal(s.at, undefined); assert.equal(s.g.phase, 'build'); assert.deepEqual(TL.active(G, s), [0, 1]);
    assert.ok(go(1, 'done').ok); assert.equal(s.g.phase, 'build'); assert.equal(go(1, 'done').ok, false);
    // the friend leaves in the second round: the computer goes on for them
    if (round === 2) { assert.ok(go(1, '_seat', { seat: 1, person: false }).ok); assert.equal(s.g.players[1].human, false); }
    assert.ok(go(0, 'done').ok); assert.equal(s.g.phase, 'reveal'); assert.equal(s.g.results.players.length, 4); go(0, 'act', { a: { type: 'next' } });
  }
  assert.equal(s.g.phase, 'over');
  // left while the others wait for them: at the invites the thrift begins, over the outfits the computer builds one
  for (const at of ['invite', 'build', 'keep']) {
    s = TL.newGame(G, { seed: 5, options: { settings: { bots: 2 } } }); go(1, '_seat', { seat: 1, person: true, name: 'Emily' }); go(0, 'begin'); if (at !== 'invite') { go(1, 'begin'); for (let k = 0; k < 6; k++) go(1, 'act', { a: { type: 'take', cell: s.g.cells.findIndex(c => c) } }); go(0, 'endThrift'); go(0, 'done'); }
    if (at === 'keep') { go(1, 'done'); for (const i of [0, 1]) if (s.g.phase === 'swap') go(i, 'act', { a: { type: 'keepSwap' } }); go(0, 'act', { a: { type: 'next' } }); go(0, 'act', { a: { type: 'keep', card: null } }); }
    assert.equal(s.g.phase, at); go(1, '_seat', { seat: 1, person: false }); assert.notEqual(s.g.phase, at, at);
  }
});

// Patrick, December 29, 2026: "5 rounds, 90-second timer, two invites per round that both score for everyone, 7-card hand limit, wear up to 4 cards"
test('five rounds, 90 seconds, 7 cards in hand, 4 worn; the device keeps only a number somebody chose', () => {
  const { D, SHEET, E } = vm.runInThisContext('({ D: GAME_DATA, SHEET, E: Engine })'), o = E.cleanSettings({}); assert.deepEqual([o.rounds, o.thriftSecs, o.handLimit, o.maxPlayed, D.invitesPerRound], [5, 90, 7, 4, 2]);
  assert.ok(D.limits.rounds[1] * D.invitesPerRound <= SHEET.invites.length); assert.ok((D.limits.bots[1] + 1) * D.limits.handLimit[1] < SHEET.cards.length);
  const kept = {}, was = TL.store; TL.store = () => ({ json: () => kept.v, setJSON: (_, v) => { kept.v = v; } });
  try {
    const row = k => G.table.settings().find(r => r.id === k), read = () => ['bots', 'rounds', 'thriftSecs', 'handLimit'].map(k => row(k).get());
    kept.v = { chosen: true, bots: 5 }; assert.deepEqual(read(), [5, 5, 90, 7], 'a device that had December 31\'s 7, 60 and 6 as its usual numbers gets these back');
    kept.v = { bots: 5, rounds: 7, thriftSecs: 90, startHand: 0, handLimit: 4, maxPlayed: 4, botSpeed: 'normal', typeBacks: true, debug: false }; assert.deepEqual(read(), [5, 7, 90, 4], 'choices from before, when every number was kept');
    row('rounds').set(6); assert.deepEqual(kept.v, { chosen: true, bots: 5, rounds: 6, handLimit: 4 }); row('rounds').set(5); assert.deepEqual(kept.v, { chosen: true, bots: 5, handLimit: 4 });
    row('defaults').run(); assert.deepEqual(kept.v, { chosen: true });
  } finally { TL.store = was; }
});

// Patrick, December 29, 2026: "NEW ROUND TRANSITION (replaces hands carrying over)"
test('between rounds: the new invites, one card kept (or none), all the others back in the mess, and the thrift starts', () => {
  const { Engine: E, SHEET } = vm.runInThisContext('({ Engine, SHEET })'); let s = TL.newGame(G, { seed: 4, options: { settings: { bots: 3 } } });
  const go = (move, args) => { const r = TL.apply(G, s, 0, { move, args: args || {} }); if (r.ok) s = r.state; return r; }, act = a => go('act', { a }), all = () => s.g.cells.filter(Boolean).map(x => x.c).concat(s.g.players.flatMap(p => p.hand)).sort((a, b) => a - b).join();
  go('begin'); for (let i = 0; i < 7; i++) act({ type: 'take', cell: s.g.cells.findIndex(Boolean) }); for (let k = 0; k < 24; k++) go('bot', { i: 1 + k % 3 }); go('endThrift'); const mine = s.g.players[0].hand.slice(), full = all(); act({ type: 'place', card: mine[0] }); go('done'); if (s.g.phase === 'swap') act({ type: 'keepSwap' });
  const before = E.inviteNames(s.g).join(); assert.ok(act({ type: 'next' }).ok); assert.equal(s.g.phase, 'keep'); assert.equal(s.g.round, 2); assert.notEqual(E.inviteNames(s.g).join(), before); assert.deepEqual(TL.active(G, s), [0]); assert.deepEqual(s.g.players[0].hand, mine, 'every card can be chosen');
  assert.equal(act({ type: 'keep', card: s.g.cells.find(Boolean).c }).ok, false); const at = s, r = act({ type: 'keep', card: mine[0] }); assert.equal(r.out.waits.length, 4); assert.equal(s.g.phase, 'thrift'); assert.deepEqual(s.g.players[0].hand, [mine[0]]); assert.ok(s.g.players.every(p => p.hand.length <= 1)); assert.equal(all(), full, 'all 120 cards are still in the game');
  s = at; act({ type: 'keep', card: null }); assert.equal(s.g.players[0].hand.length, 0); assert.equal(SHEET.cards.length, 120);
});

test('Social accessories look at what the neighbors wear, printed; Pinwheel adds one to all four', () => {
  const { Engine: E, SHEET, Bots: B } = vm.runInThisContext('({ Engine, SHEET, Bots })'), at = n => { const i = SHEET.cards.findIndex(c => c.name === n); assert.ok(i >= 0, n); return i; }, wear = (...names) => { const b = Object.fromEntries(E.ALLSLOTS.map(k => [k, null])); for (const n of names) b[SHEET.cards[at(n)].type] = at(n); return b; };
  const add = (name, trait, own, ...near) => E.impressionTotals(wear(name, ...own), { picks: { Accessory: [trait] }, near }).totals[trait] - E.impressionTotals(wear(...own)).totals[trait], tiara = wear('Tiara'), wig = wear("Powdered Judge's Wig"), none = wear();
  assert.deepEqual([add('Unique Glasses', 'Spooky', [], tiara, wig), add('Unique Glasses', 'Cute', [], tiara, wig), add('Unique Glasses', 'Wacky', [], wig, none)], [4, 0, 4], 'a negative number is not a positive amount');
  assert.deepEqual([add('Insecure Glasses', 'Cute', [], tiara, none), add('Insecure Glasses', 'Cute', [], wig, none)], [4, -2]);
  const cape = wear('Vampire Cape'), blazer = wear('Black Velvet Blazer'); assert.deepEqual([add('Friendship Bracelet', 'Spooky', [], cape, blazer), add('Friendship Bracelet', 'Spooky', [], cape), add('Friendship Bracelet', 'Cute', [], cape, blazer)], [4, 2, 0]);
  assert.deepEqual([add('Instant Camera', 'Spooky', [], blazer, cape), add('Instant Camera', 'Fancy', [], wear('Barrel'), none)], [4, 0]);
  assert.deepEqual([add('Roller Skates', 'Fancy', ['Ball Gown Skirt'], wear('Cobweb Ball Skirt'), none), add('Roller Skates', 'Fancy', ['Ball Gown Skirt'], wear('Pinstripe Trousers'), none), add('Roller Skates', 'Fancy', [], none)], [4, 0, 0]);
  const full = wear('Tiara', 'Vampire Cape', 'Tutu'); assert.deepEqual([add('Woke Up Like This Mug', 'Cute', ['Tiara'], full, full), add('Woke Up Like This Mug', 'Cute', ['Tiara'], full, tiara), add('Woke Up Like This Mug', 'Cute', ['Tiara', 'Vampire Cape', 'Tutu'], full)], [4, 0, 0]);
  assert.deepEqual(E.impressionTotals(wear('Pinwheel')).totals, { Fancy: 1, Wacky: 1, Cute: 1, Spooky: 1 });
  assert.deepEqual([E.neighbors(2, 0), E.neighbors(4, 0), E.neighbors(3, 2)], [[1], [1, 3], [0, 1]]);
  // while you dress, nobody knows yet; a computer shopper guesses, the same whatever the others wear
  assert.match(E.impressionTotals(wear('Unique Glasses'), { picks: { Accessory: ['Cute'] } }).effect, /neighbors/); assert.equal(B.guess(['Prom', 'Goth Concert'], 4)({ kind: 'insecure', slot: 'Head', n: 4, miss: -2 }, 'Fancy', none) > 0, true);
  const count = p => SHEET.cards.filter(c => c.power === p).length; assert.deepEqual(['Basic', 'Social', 'Shaper', 'Rule-bender', 'Rare'].map(count), [8, 6, 7, 8, 1]);
});

// Patrick, December 31, 2026: "when people tie for second, I think they all get the payout for second."
test('everybody who ties for second gets the payout for second, on every Invite that has one', () => {
  const { E, S } = vm.runInThisContext('({ E: Engine, S: SHEET })'), checked = [];
  for (const v of S.invites) {
    if (!/2nd/.test(v.payout)) continue;
    const who = n => Object.fromEntries(['Fancy', 'Wacky', 'Cute', 'Spooky'].map(t => [t, v.rewards.includes(t) ? n : 0])), likes = all => E.scoreInvite(v.name, all.map(who)).likes;
    const second = +/2nd[^.]*?:? (\d)/.exec(v.payout.replace(/2nd (Fanciest|Cutest|Wackiest|Spookiest)( \([^)]*\))?/, '2nd'))[1];
    assert.equal(likes([6, 4, 2, 1])[1], second, v.name + ': alone in second'); assert.deepEqual(likes([6, 4, 4, 1]).slice(1, 3), [second, second], v.name + ': two'); assert.deepEqual(likes([6, 4, 4, 4, 1]).slice(1, 4), [second, second, second], v.name + ': three');
    checked.push(v.name);
  }
  assert.ok(checked.length >= 18, checked.length + ' Invites have a second place');
});

// Of an attribute written twice a browser keeps the first, so a drawing's own colour or width was lost behind the usual dark line (until December 31, 2026).
test('no drawing sets an attribute twice, and a shape keeps the line it asks for', () => {
  const { A, S } = vm.runInThisContext('({ A: Art, S: SHEET })'), twice = svg => (svg.match(/<\w+ [^>]*>/g) || []).filter(tag => { const names = [...tag.matchAll(/\s([\w-]+)="/g)].map(m => m[1]); return new Set(names).size < names.length; });
  S.cards.forEach((c, i) => assert.deepEqual(twice(A.card(i)), [], c.name));
  assert.deepEqual(twice(A.figure({})), [], 'the figure');
  const { path, rect, circ, ell, INK } = A.helpers;
  for (const draw of [o => path('M0 0', 'none', o), o => rect(0, 0, 1, 1, 'none', 0, o), o => circ(0, 0, 1, 'none', o), o => ell(0, 0, 1, 1, 'none', o)]) {
    assert.ok(draw().includes(`stroke="${INK}" stroke-width="3"`)); assert.match(draw('stroke="#fff"'), /stroke-width="3".* stroke="#fff"/); assert.ok(draw('stroke-width="12"').includes(`stroke="${INK}"`));
    assert.deepEqual(twice(draw('stroke="#fff" stroke-width="12"')), []);
  }
});
