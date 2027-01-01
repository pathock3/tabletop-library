// Pokémon Roll!: every ability does what its card says, the order Pokémon are put down in, and the order a trainer's team comes out in.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit } = require('../../../tests/helpers');

loadToolkit();
for (const f of ['data', 'rules', 'bots']) vm.runInThisContext(read(`games/pokemon-roll/${f}.js`), { filename: `games/pokemon-roll/${f}.js` });
const { GAME_DATA: D, Engine: E, Bots: B } = vm.runInThisContext('({ GAME_DATA, Engine, Bots })');

// it is luck who puts down the first card: here always one of the two, for the length of one test
const starts = (t, who) => { D.rules.starts = who; t.after(() => { D.rules.starts = 'random'; }); };
const idOf = n => { const c = E.CARDS[n] || Object.values(E.CARDS).find(x => x.name === n); assert.ok(c, 'there is a ' + n); return c.id; };
const PLAIN = 'Lickitung';          // (its ability only changes heals on itself, so it does nothing in these fights)
// a fight set up as it is written: mine and theirs, one name a column (null: nobody there), about to give out the dice
function field(mine, theirs, o = {}) {
  const s = E.newGame({ seed: o.seed || 5, starter: 'bulbasaur', ai: 'normal' }), card = n => ({ id: idOf(n), sh: 0 }), b0 = E._t.startBattle(s, 'loc', 'L1', mine.filter(Boolean).map(card), theirs.filter(Boolean).map(card));
  s.phase = 'battle'; const units = sd => b0.units.filter(u => u.side === sd), at = (l, sd) => { let k = 0; return l.map(n => (n ? units(sd)[k++] : null)); }, me = at(mine, 0), foe = at(theirs, 1);
  b0.cols = me.map((u, i) => [u && u.uid, foe[i] && foe[i].uid]); b0.hand = [[], []]; E._t.startRound(s); const b = s.battle; b.round = o.round || 1; b.gmReady = true;
  const f = { s, b, me, foe, do(a) { return E.apply(s, a); }, big(...l) { for (const u of l) u.hp = u.max = 60; return f; } };
  // everyone's number this round, then the round is played (questions: ans, or what the game would choose)
  f.round = (m, t, ans = {}) => {
    [m, t].forEach((faces, sd) => { const us = (sd ? foe : me); b.dice[sd] = []; b.asg[sd] = {}; faces.forEach((v, i) => { if (v && us[i] && !us[i].ko && !us[i].skip) { b.dice[sd].push(v); b.asg[sd][us[i].uid] = { dice: [b.dice[sd].length - 1], tgt: null }; } }); });
    b.gmReady = true; f.hp = Object.fromEntries(b.units.map(u => [u.uid, u.hp])); let r = f.do({ t: 'go2' }); assert.ok(r.ok, r.error);
    for (let k = 0; b.ask && k < 40; k++) { const q = b.ask; r = f.do(q.kind === 'yn' ? { t: 'decide', yes: ans.dodge !== false } : q.kind === 'may' && (ans.may === null || (!ans.may && E.autoChoice(b) == null)) ? { t: 'decide', yes: false } : q.kind === 'may' && ans.may ? { t: 'choose', tgt: ans.may.uid } : q.kind === 'alloc' ? { t: 'alloc', auto: true } : (() => { const c = ans.pick ? ans.pick.uid : E.autoChoice(b); return Array.isArray(c) ? { t: 'choose', tgts: c } : { t: 'choose', tgt: c }; })()); assert.ok(r.ok, r.error); }
    assert.equal(b.stage, 'resolved'); return f;
  };
  f.lost = u => f.hp[u.uid] - u.hp; f.said = re => b.events.some(e => re.test(e.msg || '')); f.did = k => b.events.some(e => e.t === 'ab' && e.k === k); return f;
}
const L = 'Lickitung', DR = 'Dragonair', IDLE = 1, NIL = 2;          // Lickitung: 4 = 2a, 1 = nothing. Dragonair: 4 = 3a, 3 = 2a, 2 = nothing. Both hit with normal attacks
const abilities = {
  'When KO\'d, stun the card that KO\'d it': n => { const f = field([n], [DR, L]); f.me[0].hp = 1; f.round([4], [4, 1]); assert.ok(f.me[0].ko && f.foe[0].skipNext); },          // (a 4: its 1 is a recoil, and then it would have brought itself to 0)
  'block against each attack': n => { const f = field([n], [DR]).big(); f.me[0].hp = f.me[0].max = 60; f.round([1], [4]); const own = { Metapod: 2, Kakuna: 2 }[E.CARDS[idOf(n)].name] || 0; assert.equal(f.lost(f.me[0]) - own, 2); },
  'pierce to the card that KO\'d it': n => { const f = field([n], [DR, L]); f.foe[0].hp = f.foe[0].max = 20; f.me[0].hp = 1; f.round([4], [4, 1]); assert.ok(f.me[0].ko); assert.equal(20 - f.foe[0].hp >= 4, true); },
  'Only the card opposite can hit it': n => { const f = field([n, L], [L, 'Weezing']).big(); f.me.concat(f.foe).forEach(u => { u.hp = u.max = 60; }); f.round([2, 1], [1, 6]); assert.equal(f.lost(f.me[0]), 0); assert.ok(f.lost(f.me[1]) >= 5); },
  'you may reroll any 1': n => { const f = field([n, L], [L, L]); f.b.dice[0] = [1, 1]; f.b.rr[0] = 0; for (let k = 0; k < 30; k++) { f.b.dice[0][0] = 1; assert.ok(f.do({ t: 'reroll', side: 0, die: 0 }).ok, 'every time a 1 comes up'); } f.b.dice[0][0] = 3; assert.ok(!f.do({ t: 'reroll', side: 0, die: 0 }).ok); },
  'You may reroll any 2': n => { const f = field([n, L], [L, L]); f.b.dice[0] = [2, 5]; assert.equal(f.b.rr[0], 1); assert.ok(f.do({ t: 'reroll', side: 0, die: 0 }).ok); assert.equal(f.b.rr[0], 1); f.b.dice[0] = [2, 5]; assert.ok(f.do({ t: 'reroll', side: 0, all: true }).ok); f.b.dice[0] = [2, 5]; assert.ok(f.do({ t: 'reroll', side: 0, die: 0 }).ok, 'after the reroll too'); },
  '3 block against each ground': n => typed(n, 'Geodude', 'ground'), '3 block against each normal': n => typed(n, DR, 'normal'), '3 block against each electric': n => typed(n, 'Raichu', 'electric'), '3 block against each grass or water': n => { typed(n, 'Scyther', 'grass'); typed(n, 'Golduck', 'water'); }, '3 block against each fire or ground': n => { typed(n, 'Flareon', 'fire'); typed(n, 'Geodude', 'ground'); },
  'can\'t be healed': n => { const one = !/<\^>/.test(E.CARDS[idOf(n)].ability), f = field([null, n, L], ['Clefable', L, L]); f.foe[1].hp = 3; f.foe[2].hp = 3; f.round([null, NIL, 1], [4, 1, 1], {}); for (const u of [f.foe[1]]) assert.equal(u.hp, 3); const g = field([null, n, L], [L, 'Clefable', L]); g.foe[2].hp = g.foe[0].hp = 3; g.round([null, NIL, 1], [1, 4, 1]); assert.equal(g.foe[2].hp + g.foe[0].hp > 6, one, 'who beside it can be healed'); },
  'extra reroll each round': n => {
    const f = field([n, L, L], [L, L, L]); assert.equal(f.b.rr[0], 2); f.b.dice[0] = [1, 2, 3];
    assert.ok(f.do({ t: 'reroll', side: 0, all: true }).ok); assert.equal(f.b.rr[0], 1); assert.ok(f.do({ t: 'assign', side: 0, uid: f.me[0].uid, die: 0 }).ok); assert.ok(f.do({ t: 'reroll', side: 0, all: true }).ok, 'the dice may be thrown a second time'); assert.equal(f.b.rr[0], 0); assert.ok(!f.do({ t: 'reroll', side: 0, all: true }).ok); assert.ok(!f.do({ t: 'reroll', side: 0, die: 1 }).ok);
    assert.equal(field([n, n], [L, L]).b.rr[0], 3); assert.equal(field([L], [n]).b.rr[1], 1, 'theirs too');
  },
  'stun the card that damaged it': n => { const f = field([n], [DR]).big(); f.me[0].hp = f.me[0].max = 60; f.round([1], [4]); assert.ok(f.foe[0].skipNext); },
  'When KO\'d, heal each neighbor': n => { const f = field([L, n, L], [L, DR, L]), k = +/neighbor (\d)/.exec(E.CARDS[idOf(n)].ability)[1]; f.me[1].hp = 1; f.me[0].hp = f.me[2].hp = 1; f.round([1, 1, 1], [1, 4, 1]); assert.equal(f.me[0].hp, 1 + 2 * k); assert.equal(f.me[2].hp, 1 + 2 * k); },          // (Lickitung's own heals are doubled)
  'When one attack deals it 4+': n => { const f = field([n], ['Raticate']); f.me[0].hp = f.me[0].max = 60; f.foe[0].hp = f.foe[0].max = 60; f.round([1], [6]); assert.equal(f.lost(f.foe[0]), 2); f.b.stage = 'assign'; f.round([1], [5]); assert.equal(f.lost(f.foe[0]), 0); },
  'Enemies can\'t change columns': n => still(n), 'Enemies can\'t use abilities to change columns': n => still(n),
  'Water attacks heal it': n => absorbs(n, 'Golduck', 5), 'Fire attacks heal it': n => absorbs(n, 'Flareon', 4),
  'Neighbors get +3 max health': n => { const f = field([L, n, L, L], [L, L, L, L]); assert.deepEqual(f.me.map(u => u.max - E.CARDS[u.id].hp), [3, 0, 3, 0]); },
  'add 2 to any one die': n => { const f = field([n, L], [L, L]); f.b.dice[0] = [3, 5]; assert.ok(f.do({ t: 'tweak', side: 0, uid: f.me[0].uid, die: 1 }).ok); assert.equal(f.b.dice[0][1], 6); assert.ok(!f.do({ t: 'tweak', side: 0, uid: f.me[0].uid, die: 0 }).ok); f.b.round++; assert.ok(!f.do({ t: 'tweak', side: 0, uid: f.me[0].uid, die: 0 }).ok); f.b.round++; assert.ok(f.do({ t: 'tweak', side: 0, uid: f.me[0].uid, die: 0 }).ok); assert.equal(f.b.dice[0][0], 5); },
  'Neighbors\' grass attacks deal +2': n => adds(n, 'Weepinbell', 5, 3, 2), 'Neighbors\' water attacks deal +2': n => adds(n, 'Tentacool', 5, 3, 2), 'Neighbors\' attacks deal +1': n => adds(n, DR, 4, 3, 1), 'Neighbors\' attacks deal +2': n => adds(n, DR, 4, 3, 2),
  'within 2 columns deal +1 with attacks': n => adds(n, DR, 4, 3, 1, 2), 'with psychic attacks': n => adds(n, 'Kadabra', 4, 2, 1, 2), 'with water attacks': n => adds(n, 'Tentacool', 5, 3, 1, 2), 'with electric attacks': n => adds(n, 'Electabuzz', 4, 3, 1, 2), 'with fire attacks': n => adds(n, 'Vulpix', 6, 3, 1, 2),
  'Neighbors\' water moves get +1': n => { adds(n, 'Tentacool', 5, 3, 1); guards(n, 'Shellder', 3, 1); }, 'Neighbors\' ground moves get +1': n => adds(n, 'Geodude', 6, 3, 1),
  'Neighbors\' heals get +3': n => { const f = field(['Clefable', n], [L, L]); f.me[0].hp = 1; f.me[0].max = 30; f.round([3, 1], [1, 1]); assert.equal(f.me[0].hp, 1 + 3 + 3); },
  'Neighbors\' counters get +2': n => { guards(n, 'Tentacool', 3, 2); const f = field(['Raichu', n], [L, L]), g = field(['Muk', n], [L, L]); g.round([3, 2], [1, 1]); assert.equal(g.b.pools.find(p => p.uid === g.me[0].uid).n, 2, 'a block is not a counter'); assert.ok(f); },
  'its neighbors get 1 counter': n => { const f = field([L, n], [DR, L]); f.me[0].hp = f.me[0].max = 60; f.foe[0].hp = f.foe[0].max = 60; f.round([1, 1], [4, 1]); assert.equal(f.lost(f.me[0]), 2); assert.equal(f.lost(f.foe[0]), 1); },
  'dodges the first attack': n => { const f = field([n, L], [DR, 'Weezing']); f.me[0].hp = f.me[0].max = 60; f.round([4, 1], [4, 6]); assert.equal(f.lost(f.me[0]), 5, 'the first misses, the second does not'); },
  'takes no damage from cards level 30': n => { const f = field([n, L], ['Golduck', L]); f.me[0].hp = f.me[0].max = 60; E.CARDS[f.foe[0].id].level >= 4 || (f.foe[0].id = idOf('Seaking')); const lv = D.rules.levelLabels[E.CARDS[f.foe[0].id].level - 1]; f.round([3, 1], [5, 1]); assert.equal(f.lost(f.me[0]) === 0, lv >= 30); const g = field([n, L], ['Suicune', L]); g.me[0].hp = g.me[0].max = 60; g.round([3, 1], [6, 1]); assert.equal(g.lost(g.me[0]), 0); assert.ok(g.b.fzAsk.length || g.me[0].frozen || g.said(/frozen/) || g.b.events.some(e => e.st === 'freeze'), 'a status still takes'); const last = field([n], ['Golduck']); last.foe[0].id = f.foe[0].id; last.me[0].hp = last.me[0].max = 60; last.round([3], [5]); assert.ok(last.lost(last.me[0]) > 0, 'the last one left: anybody can damage it'); },
  'May add 1 to its own die': n => ownDie(n, 2), 'Each round, may add 1 to its own die': n => ownDie(n, 1),
  'fighting attacks also deal 1 to each neighboring ally': n => { const f = field([L, n, L], [L, L, L]).big(); f.me.concat(f.foe).forEach(u => { u.hp = u.max = 60; }); f.round([1, 4, 1], [1, 1, 1]); assert.equal(f.lost(f.me[0]) + f.lost(f.me[2]), 2); f.b.stage = 'assign'; f.round([1, 3, 1], [1, 1, 1]); assert.equal(f.lost(f.me[0]), 0, 'Scratch is not a fighting attack'); },
  'for each damage it took last round': n => { const f = field([n], [DR]).big(); f.me[0].hp = f.me[0].max = f.foe[0].hp = f.foe[0].max = 60; f.round([2], [4]); f.do({ t: 'next' }); f.b.gmReady = true; f.round([3], [2]); assert.equal(f.lost(f.foe[0]), 2 + 3); },
  'for each damage it countered last round': n => { const c = E.CARDS[idOf(n)], face = c.moves.findIndex(m => /^\d+c/.test(m)) + 1, k = +/\d+/.exec(c.moves[face - 1])[0], f = field([n], [DR]); f.me[0].hp = f.me[0].max = f.foe[0].hp = f.foe[0].max = 60; f.round([face], [4]); const got = Math.min(3, k); assert.equal(f.me[0].cnt, got); f.do({ t: 'next' }); const at = c.moves.findIndex(m => /^\d+a/.test(m)) + 1, base = +/\d+/.exec(c.moves[at - 1])[0], x2 = c.movEls[at - 1] === 'ice' ? 2 : 1; f.round([at], [2], { pick: f.foe[0] }); assert.equal(f.lost(f.foe[0]), (base + got) * x2); },
  'turn any 3 you roll into a 4': n => turns(n, 3, 4), 'turn any 4 you roll into a 3': n => turns(n, 4, 3), 'turn a 1 into a 6': n => { const f = field([n, L], [L, L]); f.b.dice[0] = [1, 1]; assert.ok(f.do({ t: 'tweak', side: 0, uid: f.me[0].uid, die: 0 }).ok); assert.equal(f.b.dice[0][0], 6); assert.ok(!f.do({ t: 'tweak', side: 0, uid: f.me[0].uid, die: 1 }).ok, 'once a battle'); },
  'swap two enemy cards': n => { const f = field([n, L, L], [DR, L, 'Muk']); assert.ok(f.do({ t: 'swap', side: 0, uid: f.me[0].uid, a: f.foe[0].uid, b: f.foe[2].uid }).ok); assert.equal(f.b.cols[0][1], f.foe[2].uid); assert.ok(!f.do({ t: 'swap', side: 0, uid: f.me[0].uid, a: f.foe[0].uid, b: f.foe[2].uid }).ok); },
  'swap this card with an ally': n => swaps(n, false), 'swap places with any ally': n => swaps(n, true), 'Before each roll, it may move to any column': n => swaps(n, false),
  'May redirect the attack': n => { const f = field([n, L], [DR, L]); f.me[0].hp = f.me[0].max = 5; f.foe[0].hp = f.foe[0].max = 60; f.round([1, 1], [4, 1]); const own = 1; assert.equal(f.lost(f.me[0]), own); assert.equal(f.lost(f.foe[0]) + f.lost(f.foe[1]), 3); f.b.stage = 'assign'; f.b.round++; f.me[0].hp = 60; f.me[0].max = 60; f.round([1, 1], [4, 1]); assert.equal(f.lost(f.me[0]), 3 + own, 'not two rounds in a row'); },
  'Each charge it receives counts double': n => { const f = field([n], [L]); f.foe[0].hp = f.foe[0].max = 90; f.round([6], [1], { pick: f.foe[0] }); f.do({ t: 'next' }); f.round([4], [1]); const c = E.CARDS[idOf(n)]; assert.equal(f.b.events.find(e => e.t === 'dmg').n, +/\d+/.exec(c.moves[3])[0] + 2); },
  'Once per battle, +3 to one of its attacks': n => { const f = field([n], [L]); f.foe[0].hp = f.foe[0].max = 60; assert.ok(f.do({ t: 'once', uid: f.me[0].uid }).ok); f.round([4], [1]); assert.equal(f.lost(f.foe[0]), 5); f.do({ t: 'next' }); f.round([4], [1]); assert.equal(f.lost(f.foe[0]), 2); },
  'Acts first each round': n => { const f = field([n], ['Clefable']); f.foe[0].hp = 2; f.round([4], [4]); assert.ok(f.foe[0].ko, 'it may not heal itself out of it'); assert.ok(!f.b.events.some(e => e.t === 'heal')); const g = field([n, L], [L, 'Clefable']); g.foe[0].hp = 60; g.foe[0].max = 60; g.foe[1].hp = 3; g.round([4, 1], [1, 4]); assert.equal(g.lost(g.foe[0]), 2); assert.equal(g.foe[1].hp, 7, 'everyone else still acts'); const d = field([n], [DR]); d.me[0].hp = d.foe[0].hp = 60; d.round([6], [4]); assert.equal(d.lost(d.me[0]), 0, 'its dodge still works'); },
  'the card opposite\'s die drops by 3': n => { const f = field([n], [DR]); f.foe[0].hp = f.foe[0].max = f.me[0].hp = f.me[0].max = 60; f.round([6], [6]); assert.equal(f.foe[0].lastDie, 3); f.do({ t: 'next' }); f.round([6], [6]); assert.equal(f.foe[0].lastDie, 6); f.do({ t: 'next' }); f.round([6], [2]); assert.equal(f.foe[0].lastDie, 1); },
  'the only electric card in play': n => { for (const [o, k] of [[L, 3], ['Jolteon', 2]]) { const f = field([n, L], [L, o]); f.foe[0].hp = f.foe[0].max = 60; f.round([5, 1], [1, 1]); assert.equal(f.lost(f.foe[0]), k); } },
  'one extra column to the left': n => reaches(n, 0), 'one extra column to the right': n => reaches(n, 2),
  'keep that ally\'s ability active': n => { const f = field([n, 'Electrode', L], [L, DR, L]); f.me[1].hp = 1; f.round([1, 1, 1], [1, 4, 1]); assert.ok(E.hauntAsk(f.b)); assert.ok(f.do({ t: 'haunt', uid: f.me[1].uid }).ok); f.do({ t: 'next' }); if (f.b.stage === 'match') f.do({ t: 'matchpass', side: f.b.mt.side }); assert.equal(f.b.rr[0], 2, 'Electrode\u2019s reroll stays'); },
  'Whenever any card is KO\'d, it heals 2': n => { const f = field([n, L, L], [L, DR, DR]); f.me[0].hp = 1; f.me[1].hp = 1; f.me[2].hp = 1; f.round([2, 1, 1], [1, 4, 4]); assert.equal(f.me[0].hp, 5); },
  'survives a KO with 1 health': n => { const f = field([n], [DR]); f.me[0].hp = 1; f.foe[0].hp = f.foe[0].max = 60; f.round([2], [4]); assert.equal(f.me[0].hp, 1); f.do({ t: 'next' }); f.me[0].hp = 1; f.round([3], [4]); assert.ok(f.me[0].ko); },
  'recoil for each side its attack finds no card': n => { const f = field([n, L], [L, L]).big(); f.me.concat(f.foe).forEach(u => { u.hp = u.max = 60; }); f.round([6, 1], [1, 1]); assert.equal(f.lost(f.me[0]), 1); const g = field([L, n, L], [L, L, L]); g.me[1].hp = 60; g.round([1, 6, 1], [1, 1, 1]); assert.equal(g.lost(g.me[1]), 0); },
  'Heals on it are doubled': n => { const f = field([n, 'Clefable'], [L, L]); f.me[0].hp = 1; f.me[0].max = 60; f.round([1, 3], [1, 1], { pick: f.me[0] }); assert.equal(f.me[0].hp, 7); },
  'After each round, if the card opposite has more health': n => { const f = field([n], [L]); f.me[0].hp = 2; f.foe[0].hp = 7; const own = +(/recoil (\d)/.exec(E.CARDS[idOf(n)].moves[1]) || [0, 0])[1]; f.round([2], [1]); assert.equal(own, 0); assert.deepEqual([f.me[0].hp, f.foe[0].hp], [3, 6]); f.me[0].hp = 5; f.foe[0].hp = 5; f.do({ t: 'next' }); f.round([2], [1]); assert.deepEqual([f.me[0].hp, f.foe[0].hp], [5, 5]); },
  'you may swap that card with another enemy': n => { const f = field([n, L], ['Flareon', 'Geodude']); f.foe[0].hp = f.foe[0].max = 60; f.foe[1].hp = 2; f.round([4, 1], [2, 4]); assert.ok(f.did('rhySwap')); assert.equal(f.b.cols[0][1], f.foe[1].uid); },
  'its heals become attacks': n => { const c = E.CARDS[idOf(n)], face = c.moves.findIndex(m => /^\d+h/.test(m)) + 1, k = +/\d+/.exec(c.moves[face - 1])[0], f = field([n, null], [L, L]); f.foe.forEach(u => { u.hp = u.max = 60; }); f.round([face], [1, 1]); assert.equal(f.lost(f.foe[0]), k); assert.equal(f.lost(f.foe[1]), /<\^ or \^>/.test(c.ability) ? k : 0); const g = field([n, L], [L, L]); g.me[0].hp = 1; g.round([face, 1], [1, 1], { pick: g.me[0] }); assert.equal(g.lost(g.foe[0]), 0); assert.ok(g.me[0].hp > 1); },
  'one of your team\'s dice to a 5': n => { const f = field([n, L], [L, L]); f.b.dice[0] = [1, 2]; assert.ok(f.do({ t: 'tweak', side: 0, uid: f.me[0].uid, die: 1 }).ok); assert.equal(f.b.dice[0][1], 5); f.b.round++; assert.ok(!f.do({ t: 'tweak', side: 0, uid: f.me[0].uid, die: 0 }).ok); f.b.round++; assert.ok(f.do({ t: 'tweak', side: 0, uid: f.me[0].uid, die: 0 }).ok); },
  'you may freeze an ally\'s die': n => { const f = field([n, L], [DR, L]); f.me[0].hp = 1; f.round([3, 5], [4, 1]); assert.ok(f.me[1].frozen == null); assert.ok(f.do({ t: 'ice', uid: f.me[1].uid }).ok); assert.equal(f.me[1].frozen, 5); f.do({ t: 'next' }); if (f.b.stage === 'match') f.do({ t: 'matchpass', side: f.b.mt.side }); assert.ok(f.b.dice[0].includes(5)); },
  'While below 4 health, its attacks deal +2': n => { for (const [hp, k] of [[3, 7], [4, 5]]) { const f = field([n], [L]); f.foe[0].hp = f.foe[0].max = 60; f.me[0].hp = hp; f.round([4], [1]); assert.equal(f.lost(f.foe[0]), k); } },
  'If its attack hits, it is stunned': n => { const f = field([n], [L]); f.foe[0].hp = 60; f.round([4], [1]); assert.ok(f.me[0].skipNext); const g = field([n], ['Persian']); g.foe[0].hp = 60; g.round([4], [6]); assert.equal(g.lost(g.foe[0]), 0); assert.ok(!g.me[0].skipNext, 'a dodged attack did not hit'); },
  '9 block against attacks from the card opposite': n => { for (const [l, k] of [[[n, L], 0], [[n], 3]]) { const f = field(l, l.length > 1 ? [DR, L] : [DR]); f.me[0].hp = f.me[0].max = 60; f.round(l.map(() => 1), l.length > 1 ? [4, 1] : [4]); assert.equal(f.lost(f.me[0]), k + (/a$/.test(E.CARDS[idOf(n)].moves[0]) ? 0 : 0)); } },
  'Fire types on both teams get no elemental bonuses': n => { for (const [o, k] of [[n, 3], [L, 6]]) { const f = field(['Vulpix', o], ['Scyther', L]); f.foe[0].hp = f.foe[0].max = 60; f.round([6, 1], [2, 1]); assert.equal(f.lost(f.foe[0]), k); } },
  'choose any card in play': n => { const f = field([n, L], ['Electrode', L]); assert.ok(f.b.copyAsk.length); assert.equal(f.b.rr[0], 1); assert.ok(f.do({ t: 'copy', uid: f.me[0].uid, tgt: f.foe[0].uid }).ok); assert.equal(f.me[0].id, idOf('Electrode')); assert.equal(f.me[0].max, E.CARDS[idOf(n)].hp); assert.equal(f.b.rr[0], 2, 'the copied reroll counts at once'); },
  'change one teammate\'s move to any element': n => { const f = field([n, DR], [L, L]); f.foe[1].hp = f.foe[1].max = 60; assert.ok(f.do({ t: 'retype', uid: f.me[0].uid, tgt: f.me[1].uid, el: 'psychic' }).ok); f.round([1, 4], [1, 1]); assert.equal(f.lost(f.foe[1]), 6, 'Lickitung is weak to it now'); f.do({ t: 'next' }); assert.ok(!f.do({ t: 'retype', uid: f.me[0].uid, tgt: f.me[1].uid, el: 'psychic' }).ok); f.round([1, 4], [1, 1]); assert.equal(f.lost(f.foe[1]), 3, 'not two rounds in a row'); },
  'Any card that attacks it takes': n => { const k = +/takes (\d)/.exec(E.CARDS[idOf(n)].ability)[1], f = field([n], [DR]); f.me[0].hp = f.me[0].max = f.foe[0].hp = f.foe[0].max = 60; f.round([1], [4]); assert.equal(f.lost(f.foe[0]), k); },
  'every enemy that shares the target\'s element': n => { const f = field([n, L, L], [L, 'Muk', DR]); f.foe.forEach(u => { u.hp = u.max = 60; }); f.round([6, 1, 1], [1, 1, 2]); assert.deepEqual(f.foe.map(f.lost), [5, 5, 0], 'nobody twice'); assert.ok(f.foe[0].skipNext && f.foe[1].skipNext); const g = field([n, L, L], [L, DR, 'Muk']); g.foe.forEach(u => { u.hp = u.max = 60; }); g.round([4, 1, 1], [1, 2, 1]); assert.deepEqual(g.foe.map(g.lost), [4, 0, 4]); },
  'Allies\' dragon attacks': n => { const f = field([L, DR, n], [L, L, L]); f.foe.forEach(u => { u.hp = u.max = 60; }); f.round([1, 5, 2], [1, 1, 1]); const hit = f.foe.map(f.lost); assert.equal(hit[1], 3); assert.equal(hit[0] + hit[2], 3, 'the target and one neighbour'); const g = field([L, n], [L, L]); g.foe.forEach(u => { u.hp = u.max = 60; }); g.round([1, 5], [1, 1]); assert.deepEqual(g.foe.map(g.lost), [0, 2], 'not its own'); },
  'If it rolls a 1, it is stunned': n => rolled(n, [1], [4, 6]), 'If it rolls a 1 or 6, it is stunned': n => rolled(n, [1, 6], [4, 5]),
  'Its psychic attacks may target any enemy': n => { const f = field([n, L, L, L], [L, L, L, 'Muk']); f.foe.forEach(u => { u.hp = u.max = 60; }); f.round([4, 1, 1, 1], [1, 1, 1, 1], { pick: f.foe[3] }); assert.equal(f.lost(f.foe[3]) > 0, true); assert.equal(f.lost(f.foe[0]), 0); },
  'the element their target is weak to': n => { const f = field([n], [L]); f.foe[0].hp = f.foe[0].max = 60; f.round([5], [1]); assert.equal(f.lost(f.foe[0]), 10); const g = field([n], ['Geodude']); g.foe[0].hp = g.foe[0].max = 60; g.round([5], [2]); assert.equal(g.lost(g.foe[0]), 10); },
  'grass attacks heal the attacker': n => { const k = +/attacker (\d)/.exec(E.CARDS[idOf(n)].ability)[1], f = field(['Weepinbell', n], [L, L]); f.me[0].hp = 1; f.round([5, 1], [1, 1]); assert.equal(f.me[0].hp, 1 + k); },
  'Enemies that arrive opposite it': n => { const k = +/take (\d)/.exec(E.CARDS[idOf(n)].ability)[1], f = field([n, 'Abra'], [L, DR]); f.do({ t: 'swap', side: 0, uid: f.me[1].uid, a: f.foe[0].uid, b: f.foe[1].uid }); assert.equal(f.foe[1].max - f.foe[1].hp, k); assert.equal(f.foe[0].max, f.foe[0].hp); },
  'Once per battle, you may dodge one attack': n => { const f = field([n], [DR]); f.me[0].hp = f.me[0].max = 60; f.round([2], [4]); assert.equal(f.lost(f.me[0]), 0); f.do({ t: 'next' }); f.round([2], [4]); assert.equal(f.lost(f.me[0]), 3); const g = field([n], [DR]); g.me[0].hp = 60; g.round([2], [4], { dodge: false }); assert.equal(g.lost(g.me[0]), 3); },
  'only the first attack against it can hit': n => { const f = field([n, L], [DR, 'Weezing']); f.me[0].hp = f.me[0].max = 60; f.round([2, 1], [4, 6]); assert.equal(f.lost(f.me[0]), 3); },
  '1 less per column away': n => { const f = field([n, L, L], [L, L, L]); f.foe.forEach(u => { u.hp = u.max = 60; }); const k = +/\d+/.exec(E.CARDS[idOf(n)].moves[4])[0]; f.round([5, 1, 1], [1, 1, 1]); assert.deepEqual(f.foe.map(f.lost), [k, k - 1, Math.max(0, k - 2)]); },
  'Its attacks deal +1 per Nido ally': n => { const f = field([n, 'Nidoking', 'Nidorino'], [L, L, L]); f.foe[0].hp = f.foe[0].max = 60; f.round([4, 2, 2], [1, 1, 1]); assert.equal(f.lost(f.foe[0]), 4); },
  'max health per Nido ally': n => { const f = field([n, 'Nidorina', 'Nidorino'], [L, L, L]); assert.equal(f.me[0].max, E.CARDS[idOf(n)].hp + 2); },
  'Gets 1 counter each round per Nido ally': n => { const f = field([n, 'Nidoking', 'Nidorina'], [DR, L, L]); f.me[0].hp = f.foe[0].hp = 60; f.round([2, 2, 2], [4, 1, 1]); assert.equal(f.lost(f.me[0]), 1); assert.equal(f.lost(f.foe[0]), 2); },
  'block against each attack per Nido ally': n => { const f = field([n, 'Nidoking', 'Nidorina'], [DR, L, L]); f.me[0].hp = 60; f.round([2, 2, 2], [4, 1, 1]); assert.equal(f.lost(f.me[0]), 1); },
};
function typed(n, by, el) { const c = E.CARDS[idOf(by)], face = c.movEls.map((e, i) => [e || 'normal', c.moves[i], i]).filter(x => x[0] === el && /^\d+a( <.*)?$/.test(x[1]))[0][2] + 1, k = +/\d+/.exec(c.moves[face - 1])[0], x2 = E.CARDS[idOf(n)].weak.toLowerCase() === el ? 2 : 1, f = field([n], [by]); f.me[0].hp = f.me[0].max = 60; f.round([NIL], [face]); assert.equal(f.lost(f.me[0]), Math.max(0, k * x2 - 3), n + ' against ' + el); }
function absorbs(n, by, face) { const c = E.CARDS[idOf(by)], k = +/\d+/.exec(c.moves[face - 1])[0], f = field([n], [by]); f.me[0].hp = 10; f.me[0].max = 60; f.round([NIL], [face]); const own = E.CARDS[idOf(n)].moves[1]; assert.equal(f.me[0].hp >= 10 + k, true, own); }
// a neighbour of n hits k harder with this die, a card two columns away only within its reach
function adds(n, who, face, base, k, range = 1) { for (const [l, more] of [[[who, n, L, L], k], [[who, L, n, L], range > 1 ? k : 0], [[who, L, L, n], 0]]) { const f = field(l, [L, L, L, L]); f.foe[0].hp = f.foe[0].max = 60; f.me[0].hp = 60; const c = E.CARDS[idOf(who)], x2 = (c.movEls[face - 1] || 'normal') === 'psychic' ? 2 : 1; f.round(l.map((x, i) => (i ? 1 : face)), [1, 1, 1, 1]); assert.equal(f.lost(f.foe[0]), (base + more) * x2, who + ' beside ' + n); } }
function guards(n, who, face, k) { const f = field([who, n], [L, L]); f.round([face, 1], [1, 1]); const base = +/\d+/.exec(E.CARDS[idOf(who)].moves[face - 1])[0]; assert.equal(f.b.pools.find(p => p.uid === f.me[0].uid).n, base + k); }
function still(n) { const f = field(['Kadabra', L], [n, L]); assert.ok(!f.do({ t: 'gswap', uid: f.me[0].uid, with: f.me[1].uid }).ok, 'theirs stops yours'); const g = field(['Kadabra', n], [L, L]); assert.ok(g.do({ t: 'gswap', uid: g.me[0].uid, with: g.me[1].uid }).ok, 'yours does not stop yours'); }
function ownDie(n, every) { const f = field([n, L], [L, L]), u = f.me[0].uid; f.b.dice[0] = [6, 3]; assert.ok(!f.do({ t: 'tweak', side: 0, uid: u }).ok, 'a die first'); f.do({ t: 'assign', side: 0, uid: u, die: 0 }); assert.ok(f.do({ t: 'tweak', side: 0, uid: u }).ok); assert.equal(f.b.dice[0][0], 1); assert.ok(!f.do({ t: 'tweak', side: 0, uid: u }).ok); f.b.round++; assert.equal(f.do({ t: 'tweak', side: 0, uid: u }).ok, every === 1); if (every > 1) { f.b.round++; assert.ok(f.do({ t: 'tweak', side: 0, uid: u }).ok); } }
function turns(n, a, z) { const f = field([n, L, L], [L, L, L]); f.b.dice[0] = [a, a, 5]; for (const i of [0, 1]) { assert.ok(f.do({ t: 'tweak', side: 0, uid: f.me[0].uid, die: i }).ok); assert.equal(f.b.dice[0][i], z); } assert.ok(!f.do({ t: 'tweak', side: 0, uid: f.me[0].uid, die: 2 }).ok); }
function swaps(n, once) { const f = field([n, L, DR], [L, L, L]), go = () => f.do({ t: 'gswap', uid: f.me[0].uid, with: f.me[2].uid }).ok; assert.ok(go()); assert.equal(f.b.cols[2][0], f.me[0].uid); assert.ok(!go()); f.b.round++; assert.equal(go(), !once); }
function reaches(n, far) { const f = field([L, DR, n], [L, L, L]), g = far ? field([n, DR, L], [L, L, L]) : f; g.foe.forEach(u => { u.hp = u.max = 60; }); g.round(g.me.map((u, i) => (i === 1 ? 4 : 1)), [1, 1, 1]); assert.equal(g.lost(g.foe[1]), 3); assert.equal(g.lost(g.foe[far]), 3); assert.equal(g.lost(g.foe[2 - far]), 0); }
function rolled(n, yes, no) { for (const [l, on] of [[yes, true], [no, false]]) for (const v of l) { const f = field([n], [L]); f.foe[0].hp = f.me[0].hp = 60; f.round([v], [1]); assert.equal(!!f.me[0].skipNext, on, 'a ' + v); } }

const of = c => Object.keys(abilities).filter(k => c.ability.includes(k)).sort((a, b) => b.length - a.length)[0];
test('every card with an ability has one that is checked here, and the computer reads it', () => {
  for (const c of Object.values(E.CARDS)) if (c.ability) { assert.ok(of(c), c.name + ': ' + c.ability); assert.ok(E.tagsOf(c).length, c.name + ' has an ability the rules know'); }
});
for (const k of Object.keys(abilities)) {
  const seen = new Set(), cards = Object.values(E.CARDS).filter(c => c.ability && of(c) === k && !seen.has(c.name + c.ability) && seen.add(c.name + c.ability));
  if (cards.length) test(cards[0].ability + ' (' + cards.map(c => c.name).join(', ') + ')', () => { for (const c of cards) try { abilities[k](c.id); } catch (e) { e.message = c.name + ' ' + c.id + ': ' + e.message; throw e; } });
}

// Articuno (Patrick, December 31, 2026): no ability for now, its four attacks say freeze themselves
test('a card with no ability: Articuno freezes by its attacks, and nobody can copy or keep an ability it does not have', () => {
  const id = idOf('Articuno'), c = E.CARDS[id]; assert.equal(c.ability, ''); assert.deepEqual(E.tagsOf(c), []); assert.deepEqual(c.moves, ['', '', '2a, freeze', '1a <<^>>, freeze', '2a <<^>>, freeze', '3a <<^>>, freeze']);
  for (const [v, hit] of [[6, 5], [5, 5], [4, 5], [3, 1]]) { const l = [L, L, L, L, L], f = field([L, L, id, L, L], l); f.foe.forEach(u => { u.hp = u.max = 60; }); f.round([1, 1, v, 1, 1], [1, 1, 1, 1, 1]); assert.equal(f.b.fzAsk.length, hit, 'a ' + v); assert.ok(!f.did('atkStatus')); }
  const p = field([id, L], ['Psyduck', L]); p.foe[1].hp = p.foe[1].max = 60; p.round([6, 1], [3, 1]); assert.equal(p.lost(p.foe[0]), 0); assert.ok(p.b.fzAsk.includes(p.foe[0].uid), 'no damage to Psyduck, and still frozen');
  const g = field(['Haunter', id], [L, DR]); g.me[1].hp = 1; g.round([2, 1], [1, 4]); assert.ok(g.me[1].ko); assert.ok(!E.hauntAsk(g.b), 'Haunter has nothing to keep');
  const h = field([L, L], ['Haunter', id]); h.foe[1].hp = 1; h.round([1, 4], [2, 1]); assert.ok(h.foe[1].ko); assert.ok(!h.foe[0].hauntUsed && !h.foe[0].ghost, 'nor has theirs: it waits for a fallen friend that has one');
  const d = field(['Ditto'], [id]); assert.ok(d.do({ t: 'copy', uid: d.me[0].uid, tgt: d.foe[0].uid }).ok); d.foe[0].hp = d.foe[0].max = 60; d.round([3], [1]); assert.equal(d.lost(d.foe[0]), 2); assert.deepEqual(d.b.fzAsk, [d.foe[0].uid]);
});

// Koffing, Drowzee, Hypno, Diglett and Dugtrio (Patrick, December 31, 2026: "Yes, do all those"): the same, pierce, stun and dodge stand on every attack
test('Koffing pierces, Drowzee and Hypno stun, Diglett and Dugtrio dodge by their attacks, each of them, and have no ability', () => {
  const big = l => l.filter(Boolean).forEach(u => { u.hp = u.max = 60; }), each = (n, go) => E.CARDS[idOf(n)].moves.forEach((m, i) => { if (/\d[ap]/.test(m)) go(i + 1, +/\d+/.exec(m)[0], m); });
  for (const n of ['Koffing', 'Drowzee', 'Hypno', 'Diglett', 'Dugtrio']) { const c = E.CARDS[idOf(n)]; assert.equal(c.ability, '', n); assert.deepEqual(E.tagsOf(c), [], n); }
  each('Koffing', (v, k) => { const f = field(['Koffing'], ['Metapod']); big(f.foe); f.round([v], [5]); assert.equal(f.lost(f.foe[0]), k, 'through 5 block, on a ' + v); });
  for (const n of ['Drowzee', 'Hypno']) each(n, (v, k) => {
    const f = field([n], [L]); big(f.foe); f.round([v], [1]); assert.ok(f.foe[0].skipNext && f.lost(f.foe[0]) >= k, n + ' on a ' + v); if (/drain/.test(E.CARDS[idOf(n)].moves[v - 1])) { const d = field([n], [L]); big(d.me.concat(d.foe)); d.me[0].hp = 10; d.round([v], [1]); assert.equal(d.me[0].hp, 10 + d.lost(d.foe[0]), 'and still drains'); }
    const g = field([n], ['Kakuna']); big(g.me.concat(g.foe)); g.round([v], [6]); assert.equal(g.lost(g.foe[0]), 0); assert.ok(!g.foe[0].skipNext, 'a blocked attack stuns nobody');
    const h = field([L, n, 'Doduo'], [L, L, L]); big(h.me.concat(h.foe)); h.round([1, v, 1], [1, 1, 1]); assert.deepEqual(h.foe.map(u => !!u.skipNext), [true, true, false], 'beside Doduo it reaches one more, and stuns that one too');
  });
  for (const n of ['Diglett', 'Dugtrio']) {
    each(n, v => { const f = field([n, L], [DR, 'Pidgeot']); big(f.me.concat(f.foe)); f.round([v, 1], [4, 1]); assert.equal(f.lost(f.me[0]), 0, n + ' dodges on a ' + v); });
    const two = field([L, n, L], [L, 'Hypno', 'Weezing']); big(two.me.concat(two.foe)); two.round([1, 6, 1], [1, 4, 6]); assert.equal(two.lost(two.me[1]), 5, 'the first misses, the second hits');
    const no = field([n], [DR]); big(no.me.concat(no.foe)); no.round([1], [4]); assert.equal(no.lost(no.me[0]), 4, 'no attack, no dodge: 3 and its own recoil');
    const r = field([n], ['Rapidash']); big(r.me.concat(r.foe)); r.round([6], [4]); assert.ok(r.lost(r.me[0]) > 0, 'Rapidash is faster');
  }
});

// ---- the order Pokémon are put down in, and the order a team comes out in ----
// whoever starts one, the other side two, then two and two … and whoever is left the last one
const draft = (n, one = 1) => { const l = [one]; for (let sd = 1 - one; l.length < 2 * n; sd = 1 - sd) l.push(...[sd, sd].slice(0, 2 * n - l.length)); return l.join(''); };
const team = (s, n) => { const pool = Object.values(E.CARDS).filter(c => c.loc && !c.legend && c.level >= 3); for (let k = 0; s.coll.length < n; k++) { const c = pool[E.ri(s, pool.length)]; if (!s.coll.some(x => x.id === c.id)) s.coll.push({ uid: s.nextUid++, id: c.id, sh: 0 }); } };
const theirs = s => { for (let k = 0; k < 30 && s.battle && s.battle.stage === 'place' && s.battle.pl.side === 1; k++) { const r = E.apply(s, B.step(s, s.ai)); assert.ok(r.ok, r.error); } };
const strength = x => E.CARDS[x.id].level * 2 + (x.sh ? 1 : 0), rising = l => l.every((x, i) => !i || strength(l[i - 1]) <= strength(x));
const order = b => b.units.filter(u => !u.gone).sort((p, q) => p.pseq - q.pseq).map(u => u.side).join('');

test('the table starts empty: a card goes across from another, or starts a column at either end, up to the most Pokémon the fight can have (Patrick, December 30, 2026)', t => { starts(t, 'them');
  const ends = [0, 0]; let half = 0;
  for (let seed = 1; seed <= 180; seed++) {
    const s = E.newGame({ seed, starter: 'pikachu', ai: ['easy', 'normal', 'master'][seed % 3] }); if (s.phase === 'start') E.chooseStarter(s, D.starters[0].key); team(s, 6); for (const n of D.nodes) if (n.id !== 'B6') s.done[n.id] = 1; const wild = seed % 2;
    const r = E.apply(s, { t: 'go', node: wild ? 'L1' : 'B6' }); assert.ok(r.ok, r.error); const b = s.battle, most = b.grow; assert.ok(most >= 3 && b.cols.length === 0); theirs(s); assert.equal(b.cols.length, 1);
    assert.deepEqual(E.slotsFor(b, 0), [{ join: 0 }, { at: 0 }, { at: 1 }]); const lead = b.cols[0][1], uid = b.hand[0][0];
    assert.ok(E.apply(s, { t: 'place', side: 0, uid, at: seed % 3 ? 0 : 1 }).ok); const me = b.fresh[0]; assert.equal(b.cols.length, 2); assert.deepEqual(E.moveOut(b, b.units.find(u => u.uid === me)), seed % 3 ? [{ at: 2 }] : [{ at: 0 }], 'alone at one end: it can go to the other');
    if (seed % 5 === 0) { assert.ok(E.apply(s, { t: 'pickup', uid: me }).ok); assert.deepEqual(b.cols, [[null, lead]], 'taken back: its column is gone'); continue; }
    if (wild) assert.ok(!E.apply(s, { t: 'ready' }).ok, 'nobody across from them');
    for (let k = 0; k < 60 && b.stage === 'place' && b.placed[1] < most; k++) {
      const was = b.cols.map(c => c.join()), n = b.placed[1]; theirs(s); if (b.stage !== 'place') break; if (b.placed[1] === n + 1 && b.cols.length === was.length + 1) ends[b.cols[0][1] != null && !was.includes(b.cols[0].join()) ? 0 : 1]++;
      if (b.pl.side !== 0) continue; assert.ok(b.cols.length <= most); if (b.cols.length === most) { half++; assert.ok(E.slotsFor(b, 0).every(x => x.at == null)); } else assert.ok(!E.apply(JSON.parse(JSON.stringify(s)), { t: 'place', side: 0, uid: b.hand[0][0], at: 1 }).ok || b.cols.length === 1, 'never between two');
      if (b.pl.confirm) break; if (b.pl.optional && b.pl.canDraw) { E.apply(s, { t: 'drawwild' }); continue; } const q = E.apply(s, B.placement(s, 0, 'easy')); assert.ok(q.ok, q.error);
    }
    if (b.placed[0] === most && b.placed[1] === most) { assert.equal(b.cols.length, most); assert.ok(!E.unmatched(b), 'full: everyone has an opponent'); assert.ok(E.apply(s, { t: 'ready' }).ok); assert.equal(b.grow, undefined); }
  }
  assert.ok(half > 20 && ends[0] > 5 && ends[1] > 5, 'theirs come out on both sides: ' + ends);
});

test('one wild Pokémon at a time at first; one more after Brock, after Misty or Lt. Surge, after Erika or Sabrina, and after Lance; a trainer decides how many are out against them (Patrick, December 31, 2026)', () => {
  const s = E.newGame({ seed: 5, starter: 'pikachu', ai: 'normal' }); team(s, 7); const want = { B1: 2, B3: 3, B2: null, B4: 4, B6: null, B5: null, B7: null, B8: null, E4: 5 };
  const wild = () => { const c = JSON.parse(JSON.stringify(s)); assert.ok(E.apply(c, { t: 'go', node: 'L1' }).ok); return c.battle.grow; }; assert.equal(wild(), 1);
  let now = 1; for (const id of Object.keys(want)) {
    if (id === 'E4') s.done[s.elite] = 1; const r = E.apply(s, { t: 'go', node: id }); assert.ok(r.ok, id + ' ' + r.error); assert.equal(s.battle.grow, D.trainers[id].out || D.trainers[id].n, id + ' decides, whatever you have won'); assert.equal(s.battle.lend, undefined);
    for (const k of ['gm']) s.battle.hand[1] = []; E.endBattle(s, true); assert.equal(s.res.wildMax || null, want[id], id + ': told when it goes up'); now = want[id] || now; s.phase = 'map'; s.res = null; s.battle = null; s.visitors = []; assert.equal(wild(), now, 'after ' + id);
  }
});

test('against wild Pokémon: it is luck who starts; they one, you two, they two, you two …, or the same with the sides changed; and you may only stop when both sides are equal (Patrick, December 31, 2026)', () => {
  const lens = [new Set(), new Set()], began = [0, 0];
  for (let seed = 1; seed <= 140; seed++) for (const node of ['L1']) {
    const s = E.newGame({ seed, starter: 'pikachu', ai: ['easy', 'normal', 'master'][seed % 3] }), dice = 1 + seed % 4; if (s.phase === 'start') E.chooseStarter(s, D.starters[0].key); team(s, 6); const real = D.rules.wildMore; let k = 1; for (const g of real) if (k < dice) { s.done[g[0]] = 1; k++; }
    let r = E.apply(s, { t: 'go', node }); assert.ok(r.ok, r.error); const b = s.battle, cap = b.cap, one = b.starts; began[one]++; assert.equal(b.pl.side, one); assert.equal(b.hand[1].length, one, 'none is drawn before you have put yours down'); theirs(s); const stop = 1 + E.ri(s, cap + 1);
    for (let guard = 0; guard < 60 && b.stage === 'place'; guard++) {
      const [mine, them] = b.placed, seq = order(b); assert.ok(draft(cap, one).startsWith(seq), seed + ': ' + seq + ' of ' + draft(cap, one));
      const next = draft(cap, one)[seq.length], put = B.placement(s, 0, 'normal'), can = { put: E.slotsFor(b, 0).length > 0 && b.hand[0].length > 0 && !!put && (() => { const c = JSON.parse(JSON.stringify(s)); return E.apply(c, put).ok; })(), draw: (() => { const c = JSON.parse(JSON.stringify(s)); return E.apply(c, { t: 'drawwild' }).ok; })(), fight: (() => { const c = JSON.parse(JSON.stringify(s)); return E.apply(c, { t: 'ready' }).ok; })() };
      if (!b.pl.fix) { assert.equal(can.put, next === '0', seed + ' ' + seq + ': yours only in your turn'); assert.equal(can.draw, next === '1', seed + ' ' + seq + ': the deck only in theirs'); if (mine !== them || !mine) assert.ok(!can.fight); else if (!E.unmatched(b)) assert.ok(can.fight); }
      if (E.ri(s, 6) === 0) { const f = b.units.find(u => u.side === 0 && !u.ko && b.fresh.includes(u.uid)); if (f) { assert.ok(E.apply(s, { t: 'pickup', uid: f.uid }).ok); continue; } }          // (taking the latest one back changes nothing about whose turn it is)
      if (b.pl.fix || (E.unmatched(b) && !next)) { const u = b.units.find(x => x.side === 0 && !x.ko && b.cols[E.colIdx(b, x.uid)][1] == null), to = b.cols.findIndex(c => c[1] != null && c[0] == null); r = E.apply(s, { t: 'rearrange', side: 0, uid: u.uid, join: to }); assert.ok(r.ok, r.error); if (b.pl.fix) E.apply(s, { t: 'ready' }); continue; }
      if (can.fight && (mine >= stop || !next)) { E.apply(s, { t: 'ready' }); lens[one].add(seq.length / 2); break; }
      r = E.apply(s, next === '1' ? { t: 'drawwild' } : put); assert.ok(r.ok, r.error); theirs(s);
    }
    assert.notEqual(b.stage, 'place');
  }
  for (const l of lens) assert.deepEqual([...l].sort(), [1, 2, 3, 4], 'fights of every size, whoever starts'); assert.ok(Math.min(...began) > 45, 'as often you as they: ' + began);
});

test('Bill and the Dojo: three against three; all of theirs come out first, you put down three, and nobody follows', t => { starts(t, 'them');
  const first = new Set(); let won = 0;
  for (let seed = 1; seed <= 40; seed++) for (const node of ['dojo', 'bill']) {
    const s = E.newGame({ seed, starter: 'pikachu', ai: 'normal' }); team(s, 9); const real = D.rules.wildMore; for (const g of real.slice(0, 2 + seed % 3)) s.done[g[0]] = 1;
    s.vcards = { dojo: ['107', '56', '106'].map(idOf) }; s.visitors = [node]; assert.ok(E.apply(s, { t: 'go', node: 'V_' + node }).ok); const b = s.battle, guests = E.visitorCards(node, s);
    theirs(s); const them = b.units.filter(u => u.side === 1); assert.deepEqual(b.placed, [0, 3]); assert.deepEqual(them.map(u => u.id).sort(), guests.slice().sort()); assert.equal(b.cols.length, 3); if (node === 'dojo') assert.ok(rising(them), 'the weakest first'); else first.add(them[0].id);
    for (let k = 0; k < 3; k++) { assert.equal(b.pl.side, 0); assert.ok(!E.apply(JSON.parse(JSON.stringify(s)), { t: 'ready' }).ok, 'not before all three are down'); assert.ok(!E.apply(JSON.parse(JSON.stringify(s)), { t: 'drawwild' }).ok); const r = E.apply(s, B.placement(s, 0, 'normal')); assert.ok(r.ok, r.error); }
    assert.ok(!E.slotsFor(b, 0).length); assert.ok(b.cols.every(c => c[0] != null && c[1] != null)); assert.ok(E.apply(s, { t: 'ready' }).ok); assert.equal(b.stage, 'assign'); assert.equal(b.cap0, 3);
    for (const u of b.units) if (u.side === 1) { u.hp = 0; u.ko = true; } E.endBattle(s, true); assert.equal(s.res.gm.length, 3); if (s.res.pick) { won++; assert.ok(E.apply(s, { t: 'take', i: s.res.pick.findIndex(c => !(s.res.have || []).includes(c.id)) }).ok); assert.deepEqual(s.visitors, []); }
  }
  assert.equal(first.size, 3, 'Bill sends them in any order'); assert.ok(won > 40);
});

test('Bill and the Dojo, when you go first: all three of yours, then all of theirs; a fight from before says nothing about who started, and they did', t => {
  starts(t, 'you'); for (let seed = 1; seed <= 12; seed++) for (const node of ['dojo', 'bill']) {
    const s = E.newGame({ seed, starter: 'pikachu', ai: 'normal' }); team(s, 9); for (const g of D.rules.wildMore.slice(0, 3)) s.done[g[0]] = 1; s.vcards = { dojo: ['107', '56', '106'].map(idOf) }; s.visitors = [node]; assert.ok(E.apply(s, { t: 'go', node: 'V_' + node }).ok); const b = s.battle;
    for (let k = 0; k < 3; k++) { assert.equal(b.pl.side, 0); assert.deepEqual(b.placed, [k, 0]); assert.ok(E.apply(s, B.placement(s, 0, 'normal')).ok); } assert.equal(b.pl.side, 1); theirs(s); assert.deepEqual(b.placed, [3, 3]); assert.ok(b.cols.every(c => c[0] != null && c[1] != null)); assert.ok(E.apply(s, { t: 'ready' }).ok); assert.equal(b.stage, 'assign');
  }
  const s = E.newGame({ seed: 4, starter: 'pikachu', ai: 'normal' }); team(s, 7); assert.ok(E.apply(s, { t: 'go', node: 'B1' }).ok); const b = s.battle; delete b.starts; assert.equal(E.whoStarted(b), 1);
});

test('Charizard burns whoever arrived opposite it once every card is in place, just before the dice; a card moved away in time is spared', t => { starts(t, 'them');
  const s = E.newGame({ seed: 3, starter: 'pikachu', ai: 'normal' }); const real = D.rules.wildMore; for (const g of real.slice(0, 3)) s.done[g[0]] = 1; for (const n of ['Lickitung', 'Snorlax', 'Tauros']) s.coll.push({ uid: s.nextUid++, id: idOf(n), sh: 0 });
  s.vcards = { dojo: ['6.6', '107', '106'] }; s.visitors = ['dojo']; assert.ok(E.apply(s, { t: 'go', node: 'V_dojo' }).ok); const b = s.battle, act = a => { const r = E.apply(s, a); assert.ok(r.ok, r.error); }, mine = n => b.units.find(u => u.side === 0 && !u.ko && u.id === idOf(n)); theirs(s);
  const hot = b.cols.findIndex(c => E.U(b, c[1]).id === '6.6'), rest = [0, 1, 2].filter(i => i !== hot), put = (n, join) => act({ t: 'place', side: 0, uid: E.handOf(b, 0).find(c => c.id === idOf(n)).hid, join }), whole = () => b.units.every(u => u.hp === u.max);
  put('Lickitung', hot); put('Snorlax', rest[0]); put('Tauros', rest[1]); assert.ok(whole(), 'nothing burns while cards are put down');
  act({ t: 'rearrange', side: 0, uid: mine('Lickitung').uid, join: rest[0] }); assert.ok(whole()); act({ t: 'ready' }); assert.equal(b.stage, 'assign'); assert.ok(!b.rolled);
  assert.equal(mine('Snorlax').max - mine('Snorlax').hp, 2); assert.equal(mine('Lickitung').hp, mine('Lickitung').max); assert.deepEqual(b.entered.map(e => e.u), [mine('Snorlax').uid]); assert.ok(b.units.filter(u => u.side === 1).every(u => u.hp === u.max));
});

test('a shield over two protects both, each by the full number; over one of several, only that one', () => {
  const go = (mine, faces, pick) => { const f = field(mine, mine.map(() => DR)); f.me.concat(f.foe).forEach(u => { u.hp = u.max = 60; }); f.round(faces, mine.map(() => 4), pick == null ? {} : { pick: f.me[pick] }); return f.me.map(u => f.lost(u)); };
  assert.deepEqual(go(['Kakuna', L], [6, 1]), [0, 0], 'nobody on the other side: nothing to choose'); assert.deepEqual(go([L, 'Kakuna', L], [1, 6, 1], 0), [0, 0, 3]); assert.deepEqual(go([L, 'Kakuna', L], [1, 6, 1], 2), [3, 0, 0]);
  assert.deepEqual(go([L, 'Kakuna', L], [1, 5, 1]), [3, 0, 3], 'a 5 is for itself'); assert.deepEqual(go([L, 'Mr. Mime', L], [1, 1, 1]), [0, 0, 0], 'all three'); assert.deepEqual(go([L, 'Sandslash', L], [1, 6, 1], 0), [0, 3, 3], 'one of them');
});

test('against a trainer: the same order, at the start and for replacements; at Easy their team comes out weakest first, the shiny ones after the others; the best is last at every level; who starts is luck, and then the two sides change places completely (Patrick, December 31, 2026)', () => {
  let refills = 0, shiny = 0; const began = [0, 0];
  for (let seed = 1; seed <= 16; seed++) for (const nd of D.nodes.filter(n => n.kind === 'boss')) {
    const s = E.newGame({ seed, starter: 'pikachu', ai: ['easy', 'normal', 'master'][seed % 3] }); if (s.phase === 'start') E.chooseStarter(s, D.starters[0].key); team(s, 6 + seed % 3); for (const n of D.nodes) if (n !== nd) s.done[n.id] = 1; if (nd.elite) s.elite = nd.id; if (nd.final) s.final = nd.id; E._t.repair(s);
    if (seed % 4 === 0) for (const i of s.bosses[nd.id].slice(0, -1)) if (E.ri(s, 2)) { i.sh = 1; shiny++; }
    const r0 = E.apply(s, { t: 'go', node: nd.id }); assert.ok(r0.ok, nd.id + ' ' + r0.error); const b = s.battle; let from = 0; const flip = b.starts === 0 ? 1 : 0; began[b.starts]++; assert.equal(b.pl.side, b.starts); assert.equal(b.pl.left, 1);
    const best = s.bosses[nd.id][s.bosses[nd.id].length - 1].id;
    const put = n => { const seq0 = order(b).length; for (let k = 0; k < 40 && b.stage === 'place'; k++) { theirs(s); if (b.stage !== 'place') break; if (b.pl.confirm) { assert.ok(E.apply(s, { t: 'ready' }).ok); break; } const r = E.apply(s, B.placement(s, 0, 'normal')); assert.ok(r.ok, r.error); } const got = order(b).slice(from); from = order(b).length; return got; };
    assert.equal(put(), draft(b.nOut).replace(/./g, c => (flip ? 1 - c : +c)), nd.id);
    for (let k = 0; k < 400 && s.phase === 'battle' && s.battle === b; k++) {
      if (b.stage === 'place') { const miss = [0, 1].map(sd => b.need[sd] - b.placed[sd]), got = put(); refills++; const l = []; const one = b.starts; let sd = miss[one] ? one : 1 - one, first = miss[one] > 0; while (miss[0] + miss[1] > 0) { for (let q = first ? 1 : 2; q > 0 && miss[sd] > 0; q--) { l.push(sd); miss[sd]--; } first = false; if (miss[1 - sd]) sd = 1 - sd; } assert.equal(got, l.join(''), 'replacements'); continue; }
      const h = B.step(s, s.ai) || B.heroStep(s, 'normal'); if (!h) break; const r = B.applyHero(s, h); if (!r.ok) break;
    }
    const out = b.units.filter(u => u.side === 1).map(u => ({ id: u.was || u.id, sh: u.sh })), rest = out.filter(x => x.id !== best);
    if (s.ai === 'easy') assert.ok(rising(rest), nd.id + ' ' + JSON.stringify(out)); if (out.some(x => x.id === best)) assert.equal(out[out.length - 1].id, best, 'the best one last');
    assert.equal(new Set(out.map(x => x.id)).size, out.length, 'nobody twice'); assert.ok(out.every(x => s.bosses[nd.id].some(c => c.id === x.id)), 'only their own team');
  }
  assert.ok(refills > 30 && shiny > 8); assert.ok(began[0] && began[1]);
  const luck = [0, 0]; for (let seed = 1; seed <= 600; seed++) { const s = E.newGame({ seed, starter: 'pikachu', ai: 'normal' }); assert.ok(E.apply(s, { t: 'go', node: 'B1' }).ok); luck[s.battle.starts]++; } assert.ok(Math.min(...luck) > 250, 'as often you as they: ' + luck);
});

test('every number of a round says which attack it came from, before anything changed it (for the screen)', () => {
  const f = field([DR, L], ['Lickitung', DR]).big(); f.big(...f.me, ...f.foe).round([4, 1], [1, 4]); const ev = f.b.events, hits = ev.filter(e => e.t === 'hit'); assert.ok(hits.length >= 2);
  for (const h of hits) { const next = ev[ev.indexOf(h) + 1]; assert.ok(next && next.t !== 'hit' && next.u === h.u); if (next.t === 'dmg') { assert.equal(next.by, h.by); assert.equal(next.n, h.n * (next.weak ? 2 : 1)); } }
  assert.equal(ev.filter(e => e.t === 'phase').pop().p, 'end');
});

test('a card of your hand goes onto one of yours that is not locked in yet, and takes its place', t => {
  const was = D.rules.starts; D.rules.starts = 'them'; t.after(() => { D.rules.starts = was; });
  const s = E.newGame({ seed: 4, starter: 'pikachu', ai: 'easy' }); team(s, 5); const r = E.apply(s, { t: 'go', node: 'B1' }); assert.ok(r.ok, r.error); const b = s.battle; theirs(s);
  assert.ok(E.apply(s, { t: 'place', side: 0, uid: b.hand[0][0], join: 0 }).ok); const old = E.U(b, b.cols[0][0]), n = b.hand[0].length, k = b.hand[0][1], id = b.hcards[k].id, pl = JSON.stringify([b.pl, b.placed]);
  assert.ok(E.apply(s, { t: 'exchange', uid: old.uid, with: k }).ok); const now = E.U(b, b.cols[0][0]); assert.equal(now.id, id); assert.equal(b.hand[0].length, n); assert.ok(b.hand[0].some(h => b.hcards[h].id === old.id)); assert.equal(JSON.stringify([b.pl, b.placed]), pl, 'whose turn it is stays');
  assert.ok(E.apply(s, { t: 'pickup', uid: now.uid }).ok, 'and it may still go back'); assert.ok(E.apply(s, { t: 'place', side: 0, uid: b.hand[0][0], join: 0 }).ok); assert.ok(E.apply(s, { t: 'place', side: 0, uid: b.hand[0][0], at: 0 }).ok); theirs(s);
  assert.equal(E.apply(s, { t: 'exchange', uid: b.cols.map(c => c[0]).find(x => x != null), with: b.hand[0][0] }).ok, false, 'they have answered: locked in');
});

test('sending out: Normal answers a card of yours that stands alone, Hard chooses card and spot, the signature waits; how many are out', () => {
  const start = (id, ai, seed) => { const s = E.newGame({ seed, starter: 'pikachu', ai }), nd = D.nodes.find(n => n.id === id); team(s, 7); for (const n of D.nodes) if (n !== nd) s.done[n.id] = 1; if (nd.elite) s.elite = id; if (nd.final) s.final = id; const r = E.apply(s, { t: 'go', node: id }); assert.ok(r.ok, r.error); return s; };
  for (const [id, n] of Object.entries({ B1: 2, B2: 2, B3: 2, B4: 3, B5: 3, B6: 3, B7: 3, B8: 3, E1: 4, E4: 4, F1: 5, F2: 5, F3: 5 })) { if (id === 'B1') continue; assert.equal(start(id, 'easy', 3).battle.nOut, n, id); }
  let answers = 0, called = { easy: 0, normal: 0, master: 0 }, ends = new Set();
  for (const ai of ['easy', 'normal', 'master']) for (let seed = 1; seed <= 8; seed++) {
    const s = start('B8', ai, seed), b = s.battle, sig = b.sigId;
    for (let k = 0; k < 30 && b.stage === 'place'; k++) {
      if (b.pl.side === 0) { const r = E.apply(s, b.pl.confirm ? { t: 'ready' } : B.placement(s, 0, 'easy')); assert.ok(r.ok, r.error); continue; }
      const alone = b.cols.some(c => c[0] != null && c[1] == null), n = b.units.length, before = JSON.stringify(s), a = B.placement(s, 1, ai);
      assert.equal(JSON.stringify(s), before, 'thinking changes nothing, or Undo would stop');
      if (alone && ai === 'normal') { assert.ok(a.join != null, 'it answers'); answers++; } const other = a.from != null || a.uid !== b.hand[1][0]; if (ai === 'normal' && !alone) assert.ok(!other, 'else the next one');
      if (other) called[ai]++; const r = E.apply(s, a); assert.ok(r.ok, r.error); assert.notEqual(b.units[n].id, sig, 'three of five: the signature waits'); if (a.at != null) ends.add(a.at ? 1 : 0);
    }
  }
  assert.ok(answers > 8); assert.equal(called.easy, 0); assert.ok(called.normal > 0 && called.master > 0, JSON.stringify(called)); assert.equal(ends.size, 2, 'both ends');
  // told to call up the signature early: refused
  const s = start('B8', 'easy', 2), b = s.battle; assert.equal(E.apply(s, { t: 'place', side: 1, uid: b.hand[1][0], at: 0, from: b.rsv[1].length - 1 }).ok, false);
});

// ---- the computer uses its cards' abilities: Normal and Hard where they help, Easy by chance ----
const USES = { Starmie: 'tweak', Staryu: 'tweak', Paras: 'tweak', Parasect: 'tweak', Poliwag: 'tweak', Cubone: 'tweak', Magnemite: 'tweak', Golduck: 'inc', Exeggcute: 'inc', Abra: 'swap', Kadabra: 'gswap', Celebi: 'gswap', Gyarados: 'gswap', Voltorb: 'reroll', Electrode: 'reroll', Rattata: 'reroll', Growlithe: 'reroll' };
// their side of a round, step by step: what it did
function theirRound(f, level) { const did = []; f.b.gmReady = false; f.b.asg[1] = {}; for (let k = 0; k < 80 && !f.b.gmReady; k++) { const a = B.step(f.s, level); assert.ok(a, 'it goes on'); const r = E.apply(f.s, a); assert.ok(r.ok, JSON.stringify(a) + ' ' + r.error); did.push(a); } assert.ok(f.b.gmReady); return did; }
for (const level of ['easy', 'normal', 'master']) test('the computer uses the abilities that ask for a choice, and never gets stuck on one: ' + level, () => {
  const never = [], always = [];
  for (const [n, kind] of Object.entries(USES)) {
    let used = 0; const N = 40;
    for (let k = 0; k < N; k++) {
      const f = field([L, DR, 'Weezing'], [n, n === 'Magnemite' ? 'Mr. Mime' : 'Muk', 'Flareon']); for (let q = 0; q < k; q++) E.ri(f.s, 6); f.s.ai = level; f.b.dice[1] = [0, 1, 2].map(() => 1 + E.ri(f.s, 6)); f.b.rr[1] = (kind === 'reroll' && /Volt|Elec/.test(n) ? 1 : 0) + (level === 'master' ? 1 : 0);
      const did = theirRound(f, level); if (did.some(a => a.t === kind || (kind === 'inc' && a.t === 'gm' && a.asg.some(x => x.inc)))) used++;
      assert.ok(f.b.dice[1].every(v => v >= 1 && v <= 6)); assert.equal(new Set(Object.values(f.b.asg[1]).flatMap(x => x.dice)).size, 3, 'every card has its die');
    }
    if (!used) never.push(n); if (used === N && level === 'easy') always.push(n);
  }
  assert.deepEqual(never, []); assert.deepEqual(always, [], 'Easy leaves it to chance');
});
test('Normal uses them where they help: a 5 for its worst die, a 1 into a 6, a blank past its own number', () => {
  const at = (n, dice) => { const f = field([L, L], [n, DR]); f.b.dice[1] = dice.slice(); f.b.rr[1] = 0; const did = theirRound(f, 'normal'); return { did, dice: f.b.dice[1], f }; };
  assert.deepEqual(at('Cubone', [1, 5]).dice, [6, 5]); assert.ok(at('Starmie', [2, 5]).dice.every(v => v === 5)); assert.deepEqual(at('Starmie', [5, 5]).did.map(a => a.t), ['gm'], 'nothing to gain: it is saved');
  for (const n of ['Exeggcute', 'Golduck']) { const c = E.CARDS[idOf(n)], worth = (f, v) => E.preview(f.b, f.foe[0], v).value; for (let v = 1; v <= 6; v++) { const f = field([L], [n]); f.b.dice[1] = [v]; f.b.rr[1] = 0; const a = worth(f, v), z = worth(f, v % 6 + 1); theirRound(f, 'normal'); if (z > a + .4) assert.equal(f.b.dice[1][0], v % 6 + 1, c.name + ' ' + v); if (z < a) assert.equal(f.b.dice[1][0], v, c.name + ' ' + v); } }
  const two = field([L, L], ['Starmie', DR]); two.b.rr[1] = 0; two.b.dice[1] = [2, 2]; assert.equal(theirRound(two, 'normal').filter(a => a.t === 'tweak').length, 1); two.b.round++; two.b.dice[1] = [2, 2]; assert.equal(theirRound(two, 'normal').filter(a => a.t === 'tweak').length, 0, 'not two rounds in a row');
});
test('nobody stays in the fight at 0: a card taken along by the one it beat falls in the same round, wherever it stands', () => {
  const f = field([DR, L], ['Weedle', L]); f.foe[0].hp = 1; f.me[0].hp = 3; f.round([4, 1], [2, 1]); assert.ok(f.foe[0].ko); assert.ok(f.me[0].ko, 'the sting hurt it for 4');
});
test('its own recoil does not take the place of the card that KO\'d it', () => {
  const f = field([DR, L], ['Weedle', L]); f.foe[0].hp = 1; f.me[0].hp = f.me[0].max = 20; f.round([4, 1], [1, 1]); assert.ok(f.foe[0].ko); assert.equal(f.lost(f.me[0]), 4);
});
// Patrick, December 31, 2026: "the Pokemon who brought it down to 0 is the one that knocked it out … everything just resolves left to right, and so the player doesn't get to like choose"
test('the hit that brings a card to 0 knocks it out, left to right, and a later hit on it changes nothing', () => {
  for (const n of ['Weedle', 'Beedrill', 'Caterpie', 'Butterfree', 'Pidgey']) for (const left of [true, false]) {          // Pidgey's 6 reaches two columns, so both of mine hit the same card; which of them stands on the left decides
    const f = left ? field(['Pidgey', DR], [L, n]) : field([DR, 'Pidgey'], [n, L]), x = f.foe[left ? 1 : 0]; f.me.forEach(u => { u.hp = u.max = 20; }); x.hp = 1;
    f.round(left ? [6, 4] : [4, 6], [1, 1], { pick: x }); assert.ok(x.ko); assert.equal(f.b.events.filter(e => e.t === 'dmg' && e.u === x.uid && e.by !== x.uid).length, 2, n + ' was hit by both');
    const hurt = u => (/pierce/.test(E.CARDS[idOf(n)].ability) ? f.lost(u) >= 4 : !!u.skipNext); assert.deepEqual(f.me.map(hurt), [true, false], n + ': the one on the left did it');
  }
  const own = field([DR, L], ['Weedle', L]); own.foe[0].hp = 1; own.me[0].hp = own.me[0].max = 20; own.b.units.forEach(u => { u.zeroBy = null; });
  E._t.dealDamage(own.s, own.b, own.foe[0], 1, own.foe[0], true); E._t.dealDamage(own.s, own.b, own.foe[0], 2, own.me[0]); assert.equal(own.foe[0].zeroBy, own.foe[0].uid, 'brought down by its own recoil: nobody else did it');
  own.foe[0].hp = 2; E._t.dealDamage(own.s, own.b, own.foe[0], 2, own.me[0]); assert.equal(own.foe[0].zeroBy, own.me[0].uid, 'back above 0 and down again: the new hit counts');
  E._t.dealDamage(own.s, own.b, own.me[1], 99, null, true); E._t.dealDamage(own.s, own.b, own.me[1], 1, own.foe[1]); assert.equal(own.me[1].zeroBy, null, 'poison did it, nobody else');
});
test('a card Rapidash brings to 0 falls without its move', () => {
  const f = field(['Rapidash'], [DR]); f.me[0].hp = f.me[0].max = 20; f.foe[0].hp = 1; const face = [1, 2, 3, 4, 5, 6].find(v => /\d[ap]/.test(E.CARDS[idOf('Rapidash')].moves[v - 1])); f.round([face], [4]); assert.ok(f.foe[0].ko); assert.equal(f.lost(f.me[0]) < 3, true);
});
test('sudden death: the last two that stood, never a card you took back before the fight', () => {
  const f = field(['Snorlax', L, DR], [L, DR, L]); const away = f.me[0]; away.ko = away.recalled = true; f.b.cols[0][0] = null; f.b.dice[0].pop(); f.b.units.forEach(u => { if (u !== away) u.hp = 1; }); f.foe[0].ko = f.me[1].ko = true; f.foe[0].hp = f.me[1].hp = f.foe[1].hp = 0; f.foe[1].ko = true; f.b.cols = [[f.me[2].uid, f.foe[2].uid]];
  f.round([0, 0, 1], [0, 0, 1]); if (f.b.out !== 'sudden') { f.me[2].ko = f.foe[2].ko = true; f.b.out = 'sudden'; } assert.ok(f.do({ t: 'next' }).ok); assert.deepEqual(f.b.cols, [[f.me[2].uid, f.foe[2].uid]]); assert.ok(away.ko);
});
test('a card you got from Bill or the Dojo does not come back into the wild with a beaten trainer\'s team', () => {
  const s = E.newGame({ seed: 8, starter: 'bulbasaur', ai: 'normal' }), tid = Object.keys(s.held).find(k => s.held[k].length > 1), [mine, theirs] = s.held[tid].filter(id => !E.CARDS[id].legend);
  s.phase = 'result'; s.visitors = ['bill']; s.res = { win: true, node: 'V_bill', bill: true, visitor: 'bill', pick: [{ id: mine, sh: 0 }], have: [] }; assert.ok(E.apply(s, { t: 'take', i: 0 }).ok);
  E._t.releaseTeam(s, tid, true); const wild = Object.values(s.decks).flat(); assert.ok(!wild.includes(mine)); if (theirs) assert.ok(wild.includes(theirs));
});
test('Charizard burns the last card on the table: whoever still has Pokémon waiting sends them in, and the fight goes on', () => {
  for (const wait of [1, 0]) {
    const f = field([L], ['Charizard']); f.b.fcols = true; f.b.nOut = 1; f.b.hcards = {}; f.b.sendLeft = wait; f.b.rsv = [[{ id: idOf(DR), sh: 0 }], []]; f.me[0].hp = 1; f.me[0].arr = 2; f.foe[0].arr = 1; E._t.startRound(f.s);
    assert.ok(f.me[0].ko); assert.equal(f.b.out, wait ? null : 'gm'); assert.ok(f.do({ t: 'next' }).ok); if (!wait) { assert.equal(f.s.phase, 'result'); continue; }
    assert.equal(f.b.stage, 'place'); const h = f.b.hand[0][0]; assert.ok(f.do(Object.assign({ t: 'place', side: 0, uid: h }, E.slotsFor(f.b, 0)[0])).ok); assert.ok(f.do({ t: 'ready' }).ok); assert.equal(f.b.stage, 'assign'); assert.equal(E.living(f.b, 0).length, 1);
  }
});
test('what the round tells adds up to the health: max health lost with a fallen neighbor, a card that hangs on, a neighbor swapped away', () => {
  const sum = (f, u) => f.b.events.filter(e => e.u === u.uid && e.t === 'dmg').reduce((n, e) => n + e.n, 0);
  const f = field([L, DR], [L, 'Vileplume']); f.foe[1].hp = 1; const u = f.foe[0]; assert.equal(u.hp, u.max); f.round([4, 4], [1, 1]); assert.ok(f.foe[1].ko); assert.equal(sum(f, u), f.lost(u)); assert.equal(u.hp, u.max); assert.ok(f.b.events.some(e => e.u === u.uid && e.t === 'dmg' && e.by === f.foe[1].uid));
  const n = Object.values(E.CARDS).find(c => E.tagsOf(c).some(t => t.t === 'survive')).name, g = field([n, L], [DR, L]); g.me[0].hp = 2; g.round([4, 1], [4, 1]); assert.equal(g.me[0].hp, 1); assert.equal(g.b.events.filter(e => e.u === g.me[0].uid && e.t === 'dmg').pop().hp, 1);
  const z = Object.values(E.CARDS).find(c => E.tagsOf(c).some(t => t.t === 'swapper')); if (z) { const q = field([z.id, L, L], [L, 'Vileplume', DR]), a = q.foe[0], m = q.foe.map(x => x.max); assert.ok(q.do({ t: 'swap', side: 0, uid: q.me[0].uid, a: q.foe[1].uid, b: q.foe[2].uid }).ok); assert.deepEqual(q.foe.map(x => x.max), [m[0] - 3, m[1], m[2]]); assert.equal(a.hp, a.max); }
});
// "In Pokemon Roll, an ability that says MAY means I should be able to choose whether or not it triggers" (Patrick, January 1, 2027)
test('an ability that says you may asks you first, every time; no means it does nothing and is not used up', () => {
  const asked = (f, m, t) => { [m, t].forEach((l, sd) => { const us = sd ? f.foe : f.me; f.b.dice[sd] = l.slice(); f.b.asg[sd] = {}; l.forEach((v, i) => { f.b.asg[sd][us[i].uid] = { dice: [i], tgt: null }; }); }); f.b.gmReady = true; assert.ok(f.do({ t: 'go2' }).ok); return f.b.ask; };
  // Alakazam: who it lands on is yours to say, and no leaves it for the next attack
  let f = field(['Alakazam', L], [DR, L]).big(), q = asked(f, [1, 1], [4, 1]); assert.deepEqual([q.kind, q.what, q.uid, q.by, q.at], ['may', 'redirect', f.me[0].uid, f.foe[0].uid, f.me[0].uid]); assert.ok(!f.do({ t: 'choose', tgt: f.me[1].uid }).ok, 'not onto your own');
  let hp = f.b.units.map(u => u.hp); assert.ok(f.do({ t: 'choose', tgt: f.foe[1].uid }).ok); assert.equal(f.b.stage, 'resolved'); assert.ok(f.did('redirect')); assert.ok(f.foe[1].hp < hp[3]);
  f = field(['Alakazam', L], [DR, L]).big(); f.round([1, 1], [4, 1], { may: null }); assert.ok(!f.did('redirect')); assert.ok(f.lost(f.me[0]) >= 3); f.do({ t: 'next' }); assert.ok(asked(f, [1, 1], [4, 1]), 'asked again the round after a no');
  f = field(['Alakazam', L], [DR, L]).big(); f.round([1, 1], [4, 1], { may: f.foe[0] }); f.do({ t: 'next' }); assert.equal(asked(f, [1, 1], [4, 1]), null, 'not two rounds in a row');
  f = field(['Alakazam', L], [L, L]).big(); assert.equal(asked(f, [1, 1], [1, 1]), null, 'no attack, no question');
  // Rhyhorn and Rhydon
  for (const n of ['Rhyhorn', 'Rhydon']) {
    const g = (foes, ans) => { const x = field([n, L], foes); x.big(...x.me, ...x.foe); x.round([4, 1], foes.map(() => 1), ans); return x; };
    f = g([L, 'Geodude'], { may: null }); assert.ok(!f.did('rhySwap')); assert.equal(f.b.cols[0][1], f.foe[0].uid); f = g([L, 'Geodude']); f = g([L, 'Geodude'], { may: f.foe[1] }); assert.ok(f.did('rhySwap')); assert.equal(f.b.cols[0][1], f.foe[1].uid); assert.equal(f.b.cols[1][1], f.foe[0].uid);
  }
  // Jynx: no freezes nobody, and the next round waits for the answer
  f = field(['Jynx', L, DR], [DR, L, L]); f.me[0].hp = 1; f.round([3, 5, 2], [4, 1, 1]); assert.ok(E.iceAsk(f.b)); assert.ok(!f.do({ t: 'next' }).ok); assert.ok(!f.do({ t: 'ice', uid: f.foe[0].uid }).ok); assert.ok(f.do({ t: 'ice', uid: null }).ok); assert.ok(f.me.every(u => u.frozen == null)); assert.equal(E.iceAsk(f.b), null); assert.ok(f.do({ t: 'next' }).ok);
  // Porygon and Victreebel: nothing until you say so, and it can be taken back
  f = field(['Porygon', DR], [L, L]).big(); f.round([1, 4], [1, 1]); assert.equal(f.lost(f.foe[1]), 3); assert.ok(!f.did('retype'));
  f = field(['Porygon', DR], [L, L]).big(); assert.ok(!f.do({ t: 'retype', uid: f.me[0].uid, tgt: f.me[0].uid, el: 'fire' }).ok, 'a teammate'); f.do({ t: 'retype', uid: f.me[0].uid, tgt: f.me[1].uid, el: 'psychic' }); f.do({ t: 'retype', uid: f.me[0].uid, tgt: null }); f.round([1, 4], [1, 1]); assert.equal(f.lost(f.foe[1]), 3); f.do({ t: 'next' }); assert.ok(E.canRetype(f.b, f.me[0]), 'not used up');
  f = field(['Victreebel'], [L]).big(); f.round([4], [1]); assert.equal(f.lost(f.foe[0]), 2); f.do({ t: 'next' }); f.do({ t: 'once', uid: f.me[0].uid }); f.do({ t: 'once', uid: f.me[0].uid }); f.round([4], [1]); assert.equal(f.lost(f.foe[0]), 2); f.do({ t: 'next' }); f.do({ t: 'once', uid: f.me[0].uid }); f.round([4], [1]); assert.equal(f.lost(f.foe[0]), 5);
  // theirs never ask you
  for (const n of ['Alakazam', 'Rhyhorn', 'Porygon', 'Victreebel', 'Jynx']) { f = field([DR, L], [n, L]); f.foe[0].hp = 1; assert.equal(asked(f, [4, 1], [4, 4]), null, n); assert.equal(E.iceAsk(f.b), null); }
});
test('the computer in your seat answers every one of these', () => {
  for (const n of ['Alakazam', 'Rhyhorn', 'Rhydon', 'Jynx', 'Porygon', 'Victreebel']) for (let k = 0; k < 12; k++) { const f = field([n, DR, L], [DR, L, 'Flareon'], { seed: 20 + k }); let c = 0; for (; c < 400 && f.s.phase === 'battle'; c++) { const a = B.step(f.s, 'normal') || B.heroStep(f.s, 'normal'); assert.ok(a, n + ': nothing to do'); const r = B.applyHero(f.s, a); assert.ok(r.ok, n + ' ' + JSON.stringify(a) + ' ' + r.error); } assert.ok(c < 400, n); }
});
// "Agatha seemed to have Pokemon I already had caught, while all other trainers do not" (Patrick, January 1, 2027)
test('Agatha is not promised a ghost', () => {
  const n = [0, 0, 0, 0]; for (let seed = 1; seed <= 360; seed++) { const s = E.newGame({ seed, starter: 'charmander', ai: 'normal' }); if (s.elite === 'E3') n[s.bosses.E3.filter(c => E.CARDS[c.id].type === 'Dark').length]++; }
  assert.ok(n[0] > 30 && n[1] > 20, 'none in many games: ' + n);
});
test('every trainer holds the real cards: none of them can be caught while that trainer is unbeaten', () => {
  for (let i = 0; i < 150; i++) {
    const s = E.newGame({ seed: i * 7 + 1, starter: D.starters[i % D.starters.length].key, ai: 'normal' }), wild = new Set(Object.values(s.decks).flat().concat(Object.values(s.discard).flat())), seen = new Set(), mine = D.starters[i % D.starters.length].levels;
    for (const n of D.nodes.filter(n => n.kind === 'boss')) { if ((n.elite && n.id !== s.elite) || (n.final && n.id !== s.final)) { assert.ok(!s.bosses[n.id] && !s.held[n.id], n.name + ' is not in this game'); continue; } assert.ok(s.bosses[n.id].length, n.name); for (const c of s.bosses[n.id]) { if (E.CARDS[c.id].loc === 0) continue; assert.ok(!wild.has(c.id), n.name + ' has ' + c.id + ', which is in the wild too'); if (n.id === 'F3' && mine.includes(c.id)) continue; assert.ok(!seen.has(c.id), n.name + ' has ' + c.id + ', which another trainer has'); seen.add(c.id); } }
  }
});
test('a saved game in which trainers who are not in it held cards: every one of them is back in the wild, once, and only what you can have', () => {
  for (let i = 0; i < 60; i++) {
    const s = E.newGame({ seed: i * 5 + 2, starter: D.starters[i % D.starters.length].key, ai: 'normal' }), out = D.nodes.filter(n => (n.elite && n.id !== s.elite) || (n.final && n.id !== s.final)).map(n => n.id), all = x => Object.values(x.decks).concat(Object.values(x.discard), Object.values(x.held)).flat().concat(x.legend).sort(), before = all(s); assert.equal(out.length, 4);
    // as it was: they hold some from the piles, one legendary among them, and one card that has been yours since a visitor left it with you
    for (const tid of out) { const l = Object.values(s.decks).filter(d => d.length > 3), ids = [0, 1, 2].map(k => l[(i + k) % l.length].pop()); s.held[tid] = ids; s.bosses[tid] = ids.map(id => ({ id, sh: 0 })); }
    const leg = s.legend.pop(), yours = s.held[out[0]][0]; s.held[out[3]].push(leg); s.coll.push({ uid: 999, id: yours, sh: 0 }); (s.banned = {})[yours] = true;
    const rng = s.rng, kept = JSON.stringify([s.bosses[s.elite], s.bosses[s.final], s.held[s.elite]]); E.mend(s); const once = JSON.stringify(s); E.mend(s); assert.equal(JSON.stringify(s), once, 'done once');
    assert.deepEqual(all(s), before.filter(id => id !== yours)); assert.ok(s.legend.includes(leg), 'a legendary is one still to be spotted'); assert.ok(out.every(t => !s.bosses[t] && !s.held[t])); assert.equal(s.rng, rng); assert.equal(JSON.stringify([s.bosses[s.elite], s.bosses[s.final], s.held[s.elite]]), kept, 'those who are in it keep theirs');
  }
});
test('nobody has more than six Pokémon, and in a game begun when Blue and Red had seven the weakest one they can spare goes home', () => {
  let seen = 0; for (let seed = 1; seed <= 90; seed++) {
    const s = E.newGame({ seed, starter: 'charmander', ai: 'normal' }), f = s.final; for (const id in s.bosses) assert.ok(s.bosses[id].length <= 6, id); assert.equal(s.bosses[f].length, 6); assert.ok(E.CARDS[s.bosses[f][5].id].trainerLegend); if (f === 'F3') continue; seen++;
    const x = Object.values(s.decks).flat().find(i => E.CARDS[i].level === 4), loc = E.CARDS[x].loc, rng = s.rng; s.decks[loc] = s.decks[loc].filter(i => i !== x); s.bosses[f].unshift({ id: x, sh: 0 }); s.held[f].unshift(x); const was = s.bosses[f].map(c => c.id);
    s.battle = { node: f }; E.mend(s); assert.equal(s.bosses[f].length, 7, 'not in the middle of the fight'); s.battle = null; E.mend(s); const team = s.bosses[f].map(c => c.id); assert.equal(team.length, 6); assert.equal(team[5], was[6], 'the legendary stays last'); assert.equal(s.rng, rng);
    for (const q of D.trainers[f].quotas) assert.ok(team.some(i => E.CARDS[i].type === q.el), q.el); const gone = was.find(i => !team.includes(i)); if (E.CARDS[gone].loc) assert.ok(s.decks[E.CARDS[gone].loc].includes(gone) && !s.held[f].includes(gone), 'back in the wild');
  } assert.ok(seen > 30);
});
test('Hard: of spots that are worth the same, any (Patrick, January 1, 2027)', () => {
  const n = [0, 0]; for (let seed = 1; seed <= 60; seed++) { const s = E.newGame({ seed, starter: 'pikachu', ai: 'master' }); team(s, 4); s.done.B1 = 1; assert.ok(E.apply(s, { t: 'go', node: 'B2' }).ok); const b = s.battle; b.starts = 0; b.pl = { side: 1, left: 1 }; b.cols = []; b.units = []; b.placed = [0, 0];
    for (const h of b.hand[1].slice()) { const a = B.step(s, 'master'); if (!a || a.t !== 'place') break; if (b.cols.length === 1 && a.at != null) n[a.at ? 1 : 0]++; if (!E.apply(s, a).ok) break; b.pl = { side: 1, left: 1 }; if (b.cols.length > 1) break; } }
  assert.ok(n[0] + n[1] > 30 && Math.min(...n) > (n[0] + n[1]) * .25, 'left ' + n[0] + ', right ' + n[1]);
});
