// This Means WAR! on the engine: whole recorded games, its pieces, the halved strengths, and pass and play as two seats.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'bots', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`games/this-means-war/${f}.js`), { filename: `games/this-means-war/${f}.js` });
const { ThisMeansWarGame: G, ThisMeansWarPieces: P } = vm.runInThisContext('({ ThisMeansWarGame, ThisMeansWarPieces })');

const plain = x => JSON.parse(JSON.stringify(x));
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

test('the pieces: every card and token drawn, and pieces.csv matches', () => {
  assert.deepEqual(piecesProblems('this-means-war', G, P), []);
});

golden('this-means-war', G, { 'the computer on both sides': { seeds: 6, play(seed, note) {
  const E = vm.runInThisContext('Engine'), B = vm.runInThisContext('Bots'), facs = E.offered.map(f => f.id), r1 = rng(seed * 7 + 1);
  let s = TL.newGame(G, { seed, options: { mode: seed % 3 ? 'ai' : 'pass', factions: [facs[seed % facs.length], facs[(seed * 3 + 1) % facs.length]] } }), k = 0;
  note(s);
  for (; k < 6000 && s.g.step !== 'over'; k++) {
    E.use(s.g); const p = E.actor(s.g); if (p == null) break;
    const r = TL.apply(G, s, 0, { move: 'act', args: { a: plain(B.nextAction(E.viewFor(s.g, p), r1, [{ sense: .2 }, {}][seed % 2])) } }); assert.ok(r.ok, r.error); s = r.state;
    note(s, s.g);
  }
  assert.equal(s.g.step, 'over', 'seed ' + seed + ' finished after ' + k);
} } });

test('the strengths are halved (Patrick, Dec 24): 1 to 7, the factions\' changes by a half, the dragons and every bonus', () => {
  const E = vm.runInThisContext('Engine'), pw = id => E.CT[id].power;
  assert.deepEqual(['assassin', 'spy', 'sorcerer', 'ranger', 'warrior', 'general', 'leader'].map(pw), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(['drogon', 'rhaegal', 'viserion'].map(pw), [6, 5.5, 5.5]);
  for (const f of Object.values(E.FAC)) for (const v of Object.values(f.power || {})) assert.ok(Math.abs(v) === 0.5, 'a faction changes a strength by a half');
  assert.equal(E.FAC.fellowship.flip.sorcerer.power, 3);
  const txt = JSON.stringify(GAME_DATA.abilities) + JSON.stringify(GAME_DATA.factions || {});
  for (const old of ['+6', '+8', '-4', '12 P', '11 P', 'for +4 P. The next', '+4 P for the next round', 'Ranger, +2 P', 'Warrior, +3 P', '+4 for one round']) assert.ok(!txt.includes(old), 'no card text still says ' + old);
});

test('every card is in one place only, whatever the abilities do, and each ability can be used at its moment', () => {
  const E = vm.runInThisContext('Engine'), B = vm.runInThisContext('Bots'), F = E.offered.map(f => f.id), asked = new Set();
  for (let g = 0; g < 49; g++) {
    const s = E.createGame({ seed: g * 77 + 5, first: g % 2, factions: [F[g % F.length], F[Math.floor(g / F.length) % F.length]] }), r = rng(g + 1);
    for (let k = 0; k < 4000 && s.step !== 'over'; k++) {
      const p = E.actor(s), a = B.nextAction(E.viewFor(s, p), r, g % 2 ? { sense: .2 } : {}); if (s.prompt && s.prompt.step === 'psychic') { asked.add('psychic'); assert.equal(s.battle.first, 1 - p, 'asked just before the other side leads'); }
      assert.ok(E.apply(s, a).ok); const b = s.battle, ids = [].concat(...s.hands, ...s.decks, ...s.fallen, ...s.units.map(u => u.cards), ...(b ? b.side.flatMap(d => [d.hand, d.aside]) : []), b && b.stage !== 'result' ? b.played.filter(Boolean) : []).map(c => c.id);
      assert.equal(new Set(ids).size, ids.length, `game ${g}: a card in two places after ${a.type}`);
    }
  }
  assert.ok(asked.has('psychic'));
  // the All-Seeing Eye: "when deployed"
  const s = E.createGame({ seed: 3, first: 1, factions: ['basic', 'mordor'] }); while (s.step === 'flag') E.apply(s, { type: 'flag', castle: E.map.starts[E.actor(s)][0] });
  s.hands[1].push({ id: 'w', type: 'general', owner: 1 }); s.units.push({ id: 90, owner: 0, at: '0,0', cards: [{ id: 'x', type: 'spy', owner: 0 }] }); const eye = () => E.viewFor(s, 1).powers.some(x => x.ability === 'eye');
  assert.ok(E.apply(s, { type: 'deploy', cards: ['w'], castle: E.supplied(s, 1)[0] }).ok); assert.ok(eye()); s.turns += 2; assert.ok(!eye());
});

test('pass and play is two seats: online, each side plays only for itself from its own device', () => {
  const E = vm.runInThisContext('Engine'), B = vm.runInThisContext('Bots');
  const players = [{ kind: 'human', name: 'Red' }, { kind: 'human', name: 'Blue' }];
  let s = TL.newGame(G, { seed: 11, players, options: { mode: 'pass', factions: ['basic', 'basic'] } });
  let moved = 0;
  for (let k = 0; k < 400 && s.g.step !== 'over'; k++) {
    E.use(s.g); const p = E.actor(s.g); if (p == null) break;
    assert.deepEqual(TL.active(G, s), [p]);
    const a = plain(B.nextAction(E.viewFor(s.g, p), rng(k + 1)));
    if (a.by == null) assert.equal(TL.apply(G, s, 1 - p, { move: 'act', args: { a } }).ok, false, 'the other side cannot act for ' + p);
    const r = TL.apply(G, s, a.by != null ? a.by : p, { move: 'act', args: { a } }); assert.ok(r.ok, r.error); s = r.state; moved++;
  }
  assert.ok(moved > 25);
});

// Patrick, December 27, 2026: "it should let you start an online game, then each player chooses their faction."
test('Play online: the game starts, then each side chooses its own faction, unseen until both have', () => {
  let s = TL.newGame(G, { seed: 11, players: [{ kind: 'human', name: 'Red' }, { kind: 'human', name: 'Blue' }], options: { mode: 'pass', net: true } });
  const go = (seat, id) => { const r = TL.apply(G, s, seat, { move: 'faction', args: { id } }); if (r.ok) s = r.state; return r.ok; };
  assert.deepEqual(TL.active(G, s), [0, 1]); assert.ok(G.atOnce(s)); assert.equal(go(1, 'nobody'), false); assert.ok(go(1, 'mordor')); assert.equal(go(1, 'basic'), false, 'chosen once'); assert.deepEqual(TL.active(G, s), [0]);
  assert.equal(TL.view(G, s, 0).picking[1], true, 'only that they have chosen'); assert.equal(TL.view(G, s, 1).picking[1], 'mordor');
  assert.ok(go(0, 'benders')); assert.equal(s.picking, undefined); assert.equal(G.atOnce(s), false); assert.deepEqual(plain(s.g.fac), ['benders', 'mordor']); assert.equal(s.g.map, 'large'); assert.equal(s.g.step, 'flag'); assert.deepEqual(TL.active(G, s), [0]);
});

// Patrick, December 31, 2026: "I think we just remove the small board. We only play on the big board."
// January 1, 2027: "the first level should use that small map that we used to use before", so the first rival of the campaign, and nowhere else
test('every war but the first rival\u2019s is on the Large board, whatever was chosen; one begun on the Small board plays on to its end', () => {
  const E = vm.runInThisContext('Engine'), B = vm.runInThisContext('Bots'), names = s => Object.keys(s.g.castles).length;
  for (const options of [{}, { mode: 'ai', map: 'small' }, { mode: 'pass', map: 'classic' }]) assert.equal(names(TL.newGame(G, { seed: 4, options })), 10);
  let s = TL.newGame(G, { seed: 4, options: { factions: ['got', 'pokemon'] } }); s = Object.assign(plain(s), { g: E.createGame({ seed: 4, first: 1, map: 'small', factions: ['got', 'pokemon'] }) }); assert.equal(names(s), 7);
  for (let k = 0; k < 4000 && s.g.step !== 'over'; k++) { E.use(s.g); const p = E.actor(s.g), r = TL.apply(G, s, 0, { move: 'act', args: { a: plain(B.nextAction(E.viewFor(s.g, p), rng(k + 1))) } }); assert.ok(r.ok, r.error); s = r.state; }
  assert.equal(s.g.step, 'over'); assert.ok(s.g.winner >= 0);
});

// The table as this side sees it, with every part written down instead of drawn: enough to ask what is on the screen.
TL.scene = TL.scene || { hexAt: ([q, r]) => [q, r] };
function screenOf(state, vars) {
  const T = vm.runInThisContext('ThisMeansWarTable'), t = new Proxy({ view: plain(state), own: 0, viewer: 0, W: 820, H: 1180, drives: true, v: Object.assign(T.vars(), { announced: state.g.battle && [state.g.battle.hex, state.g.outcomes.length, state.g.turns].join('#') }, vars) }, { get: (o, k) => (k in o ? o[k] : (...args) => ({ part: k, args })) });
  if (state.mode === 'ai') t.own = -1; return JSON.stringify(T.screen(t));
}
const atWar = (factions, body) => { const E = vm.runInThisContext('Engine'), g = E.createGame({ seed: 5, first: 0, factions }); while (g.step === 'flag') E.apply(g, { type: 'flag', castle: E.map.starts[E.actor(g)][0] }); body(g, E, (owner, at, ...types) => g.units.push({ id: g.uid++, owner, at, acted: false, cards: types.map(type => ({ id: `${owner}-${type}-0`, type, owner })) })); return { g, mode: 'ai', human: 1 }; };

test('Jon Snow escapes: the board is there to tap, not the battle over it (a game stood still here)', () => {
  const s = atWar(['basic', 'got'], (g, E, unit) => { unit(0, '0,1', 'warrior', 'spy'); unit(1, '0,1', 'ranger', 'sorcerer'); for (const a of [{ type: 'endMove' }, { type: 'ability', ability: 'guardian', card: '1-ranger-0' }]) assert.ok(E.apply(g, a).ok); });
  const E = vm.runInThisContext('Engine'); assert.ok(E.apply(s.g, { type: 'answer', choice: 0 }).ok); assert.ok(E.apply(s.g, { type: 'answer', choice: 'ok' }).ok);
  assert.equal(s.g.prompt.step, 'escape'); assert.ok(!screenOf(s).includes('"look":"battle"')); assert.ok(E.apply(s.g, { type: 'answer', choice: s.g.prompt.hexes[0] }).ok); assert.ok(screenOf(s).includes('"look":"battle"'));
});

test('the computer: each level wins more than the one below it, and nearly every game ends with a winner', () => {
  const E = vm.runInThisContext('Engine'), B = vm.runInThisContext('Bots'), F = E.offered.map(f => f.id);
  const play = (levels, seed) => { const r = rng(seed), s = E.createGame({ seed, first: seed >> 1 & 1, factions: [F[seed % 7], F[(seed * 3 + 1) % 7]] }); for (let k = 0; k < 4000 && s.step !== 'over'; k++) { const p = E.actor(s), a = E.apply(s, B.nextAction(E.viewFor(s, p), r, levels[p])); assert.ok(a.ok, a.error); } return s; };
  const share = (a, b, n) => { let won = 0, drawn = 0; for (let g = 0; g < n; g++) { const s = play(g % 2 ? [b, a] : [a, b], g + 1); if (s.winner === g % 2) won++; if (s.winner < 0) drawn++; } assert.ok(drawn <= n * .02, `${drawn} of ${n} without a winner`); return won / n; };
  const d = id => B.Rivals.dials(id), quick = Object.assign({}, d('master'), { rounds: 1, deals: 3, turns: 1 });          // (the top one thinks less than it does in a game, so the test is quick)
  assert.ok(share(d('capable'), d('casual'), 120) > .6); assert.ok(share(d('skilled'), d('capable'), 120) > .55); assert.ok(share(quick, d('skilled'), 20) >= .5);
  // The top one deals what it cannot see at random: a view that is alike gives the same move, whatever really lies hidden
  const s = E.createGame({ seed: 9, first: 0, factions: ['got', 'mordor'] }); while (s.step === 'flag') E.apply(s, { type: 'flag', castle: E.map.starts[E.actor(s)][0] }); const other = plain(s); other.decks[1].reverse(); other.hands[1] = other.decks[1].splice(0, other.hands[1].length); other.castles[E.map.starts[1][0]].flagOf = null; other.castles[E.map.starts[1][1]].flagOf = 1;
  assert.deepEqual(plain(B.nextAction(E.viewFor(s, 0), rng(4), d('master'))), plain(B.nextAction(E.viewFor(other, 0), rng(4), d('master'))));
});

test('a battle says who was the stronger and why: the sums, a weakness, a card that was beaten and survives, who takes the castle', () => {
  const round = (factions, mine, theirs, power) => { const s = atWar(factions, (g, E, unit) => { unit(0, '0,1', theirs); unit(1, '0,1', mine, 'ranger'); E.apply(g, { type: 'endMove' }); if (g.battle.stage === 'start') E.apply(g, { type: 'ready' }); assert.ok(E.apply(g, { type: 'play', card: `1-${mine}-0` }).ok); assert.ok(E.apply(g, { type: 'play', card: `0-${theirs}-0`, power }).ok); assert.equal(g.battle.stage, 'result'); }); return screenOf(s); };
  const troll = round(['pokemon', 'mordor'], 'warrior', 'general', 'hyper'); assert.ok(troll.includes('Dragonite (6 + 2 = 8)  ▶  Cave Troll (5)'), 'the Troll did not win by surviving'); assert.ok(troll.includes('Cave Troll survives (It Takes Two)'));
  assert.ok(round(['basic', 'basic'], 'leader', 'assassin').includes('Leader’s weakness is the Assassin')); assert.ok(round(['basic', 'basic'], 'spy', 'spy').includes('Equal: each defeats the other'));
  const s = atWar(['basic', 'fellowship'], (g, E, unit) => { unit(0, '0,1', 'general'); unit(1, '0,1', 'sorcerer', 'ranger'); E.apply(g, { type: 'endMove' }); E.apply(g, { type: 'play', card: '1-sorcerer-0' }); E.apply(g, { type: 'play', card: '0-general-0' }); });
  assert.ok(screenOf(s).includes('General (6)  ▶  Gandalf the Grey (3.5)')); assert.ok(screenOf(s).includes('He returns as Gandalf the White'));
});

test('an ability that asks which unit is answered on the board: the units that may be chosen glow, and a tap on one chooses it', () => {
  const E = vm.runInThisContext('Engine'), T = vm.runInThisContext('ThisMeansWarTable'), s = atWar(['basic', 'benders'], (g, E, unit) => { unit(0, '0,-1', 'spy'); unit(0, '1,-1', 'ranger', 'leader'); unit(0, '1,-1', 'general'); unit(1, '0,0', 'leader'); g.cur = 1; assert.ok(E.apply(g, { type: 'power', ability: 'counter', card: '1-leader-0' }).ok); });
  assert.equal(s.g.prompt.step, 'unit'); const seen = screenOf(s); assert.ok(!seen.includes('"key":"asked"') && !seen.includes('Resolve!')); let made = null;
  // (the last unit on a space with two)
  const u = s.g.units[2], runs = []; const t = new Proxy({ view: plain(s), own: -1, viewer: 0, W: 820, H: 1180, v: Object.assign(T.vars(), {}), play: m => { made = m; } }, { get: (o, k) => (k in o ? o[k] : (...args) => { const x = args.find(a => a && a.run && String(a.key).startsWith('unit-')); if (x) runs.push(x); return {}; }) });
  T.screen(t); runs.find(x => x.key === 'unit-' + u.id).run(t); assert.deepEqual(plain(made.args.a), { type: 'answer', choice: u.id });
});

test('what the other side\'s abilities did is told until your turn is over, and only what both may know', () => {
  const s = atWar(['benders', 'basic'], (g, E, unit) => { unit(0, '0,0', 'leader'); unit(1, '0,1', 'warrior', 'ranger'); for (const a of [{ type: 'power', ability: 'counter', card: '0-leader-0' }, { type: 'answer', choice: g.units[1].id }, { type: 'answer', choice: '1-warrior-0' }]) assert.ok(E.apply(g, a).ok); }), E = vm.runInThisContext('Engine'), line = '✨ **Tacullu** · Counter Summon: Warrior falls';
  assert.ok(screenOf(s).includes(line), 'as it happens'); assert.ok(E.apply(s.g, { type: 'endMove' }).ok); assert.equal(s.g.cur, 1); assert.ok(screenOf(s).includes(line), 'and on your own turn');
  assert.ok(!screenOf(Object.assign({}, s, { human: 0 })).includes(line), 'not to the side that did it'); s.g.turns += 1; assert.ok(!screenOf(s).includes(line));
  // Russell's die says what it brings
  const r = atWar(['basic', 'survivor'], (g, E) => { g.cur = 1; g.hands[1] = [{ id: '1-assassin-0', type: 'assassin', owner: 1 }]; assert.ok(E.apply(g, { type: 'power', ability: 'chaos', card: '1-assassin-0' }).ok); }); assert.match(r.g.prompt.title, /^🎲 [1-6] · \w[\w ]+: \w/);
});

// Patrick, December 31, 2026: "we should go for the slight nerf of both of the top two cards for benders."
test('Counter Summon and Telepathic Command reach adjacent enemy units only', () => {
  const can = (at, ...types) => { const s = atWar(['basic', 'benders'], (g, E, unit) => { unit(0, '0,0', 'spy', 'general'); unit(1, at, ...types); g.cur = 1; }), E = vm.runInThisContext('Engine'); return [s.g, E.viewFor(s.g, 1).powers.map(x => x.ability).filter(a => a !== 'stun')]; };
  assert.deepEqual(can('0,1', 'leader', 'assassin', 'spy')[1].sort(), ['counter', 'telepathy']); assert.deepEqual(can('0,2', 'leader', 'assassin', 'spy')[1], []); assert.deepEqual(can('0,1', 'assassin')[1], [], 'another card of its unit attacks');
  const [g] = can('0,1', 'leader', 'spy'), E = vm.runInThisContext('Engine'); g.units.push({ id: 80, owner: 0, at: '0,3', acted: false, cards: [{ id: '0-warrior-0', type: 'warrior', owner: 0 }] }); assert.ok(E.apply(g, { type: 'power', ability: 'counter', card: '1-leader-0' }).ok); assert.equal(g.prompt.options.length, 1, 'the far one is not offered');
});

test('Mewtwo is asked in the battle, not before "Start battle"', () => {
  const s = atWar(['pokemon', 'basic'], (g, E, unit) => { g.cur = 0; unit(0, '0,1', 'sorcerer', 'leader'); unit(1, '0,1', 'spy'); E.apply(g, { type: 'endMove' }); }), seen = who => (x => [x.includes('Start battle'), x.includes('Go first this round?')])(screenOf(Object.assign({}, s, { human: 0 }), who));
  assert.equal(s.g.prompt.step, 'psychic'); assert.deepEqual(seen({ announced: null }), [true, false]); assert.deepEqual(seen({}), [false, true]);
});

// ---------------- January 1, 2027: the campaign ----------------
const E = () => vm.runInThisContext('Engine'), B = () => vm.runInThisContext('Bots'), D = () => vm.runInThisContext('GAME_DATA');
const against = (level, factions, camp, seed = 7) => TL.newGame(G, { seed, players: [{ kind: 'human', name: 'You' }, { kind: 'bot', level, name: 'Computer' }], options: { mode: 'ai', factions }, level: camp });
const step = (id, seed, mine = null) => against(B().campaign.find(l => l.id === id).level, [null, mine], id, seed);
const REAL = () => E().offered.filter(f => !f.basic).map(f => f.id), castles = s => Object.keys(s.g.castles).length;

test('the campaign is made from the factions that are offered: the basics, two steps for each of them, and a last battle once one of them has won on the harder', () => {
  const L = plain(B().campaign), F = REAL(); assert.equal(L.length, 2 + 2 * F.length); assert.deepEqual(L.map(l => l.id), ['basics'].concat(F.flatMap(f => [f + '-capable', f + '-skilled']), 'finale'));
  const C = TL.campaign.open(TL.campaign.memoryStore()), open = () => C.status(G.campaign).filter(l => l.state === 'open').map(l => l.id);
  assert.deepEqual(open(), ['basics']); C.beat('basics'); assert.deepEqual(open(), F.map(f => f + '-capable')); C.beat('got-capable'); assert.ok(open().includes('got-skilled') && !open().includes('mordor-skilled') && !open().includes('finale'));
  C.beat('got-skilled'); assert.ok(open().includes('finale'), 'one win on Skilled, with any faction');
  // one that gets its last ability joins by itself, and meets the other one of its set
  const src = ['data', 'rules', 'bots'].map(f => read(`games/this-means-war/${f}.js`)).join('\n').replace('const offered = D.factions.filter(isComplete)', "const offered = D.factions.filter(f => isComplete(f) || ['rebels', 'empire'].includes(f.id))"), more = new Function('TL', src + '; return Bots.campaign;')(TL);
  assert.equal(more.length, L.length + 4); assert.equal(more.find(l => l.id === 'rebels-skilled').they, 'empire'); assert.equal(more.find(l => l.id === 'empire-capable').they, 'rebels'); assert.ok(more[more.length - 1].any.includes('empire-skilled'));
});

test('a campaign war: the basics on the small map without factions; the Fellowship and Mordor always against each other; every other faction against one drawn at random, never its own and never Basic', () => {
  const b = step('basics', 3); assert.equal(castles(b), 7); assert.deepEqual(plain(b.g.fac), ['basic', 'basic']); assert.equal(b.level, 'casual'); assert.equal(E().FAC.basic.play, undefined, 'no abilities');
  for (const l of B().campaign.slice(1)) { const met = new Set(); for (let n = 0; n < 60; n++) { const s = step(l.id, n * 13 + 1, 'survivor'); assert.equal(s.camp, l.id); assert.equal(s.level, l.level); assert.equal(castles(s), 10); assert.equal(s.g.fac[1], l.you || 'survivor'); met.add(s.g.fac[0]); }
    assert.deepEqual([...met].sort(), l.you === 'fellowship' ? ['mordor'] : l.you === 'mordor' ? ['fellowship'] : REAL().filter(f => f !== (l.you || 'survivor')).sort(), l.id); }
  assert.deepEqual(plain(step('got-capable', 5).g.fac), plain(step('got-capable', 5).g.fac), 'the same seed deals the same war');
  // a custom game: both as you chose them, on the large map at every level
  const s = against('casual', ['got', 'got']); assert.deepEqual(plain(s.g.fac), ['got', 'got']); assert.equal(castles(s), 10); assert.equal(s.camp, undefined);
});

test('on the small map a starting castle cannot be taken before both sides have had a turn; on the large one it can', () => {
  const at = (map, turns) => { const g = E().createGame({ seed: 5, first: 1, map, factions: ['basic', 'basic'] }); while (g.step === 'flag') E().apply(g, { type: 'flag', castle: E().map.starts[E().actor(g)][0] });
    const c = E().map.starts[0][0], [x, y] = E().map.castleHex[c].split(',').map(Number), near = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]].map(([a, b]) => `${x + a},${y + b}`).find(h => E().map.hexSet[h] && !E().map.hexCastle[h]);
    g.turns = turns; g.units.push({ id: 900, owner: 1, at: near, acted: false, cards: [{ id: '1-ranger-0', type: 'ranger', owner: 1 }] }); const hex = E().map.castleHex[c]; return { g, hex, move: () => E().apply(g, { type: 'move', unit: 900, to: hex }) }; };
  for (const turns of [1, 2]) { const s = at('small', turns); const r = s.move(); assert.equal(r.ok, false, 'turn ' + turns); assert.ok(!s.g.units.some(u => u.at === s.hex)); }
  assert.ok(at('small', 3).move().ok); assert.ok(at('large', 1).move().ok);
  // and whatever two players that guess do, no war on the small map is over by then
  for (let n = 0; n < 60; n++) { const r = rng(n + 1), g = E().createGame({ seed: n * 31 + 2, first: 1, map: 'small', factions: ['benders', 'pokemon'] }); for (let k = 0; k < 400 && g.turns <= 2; k++) { assert.notEqual(g.step, 'over'); assert.ok(E().apply(g, B().nextAction(E().viewFor(g, E().actor(g)), r, { sense: .2 })).ok); } }
});

test('against the computer: two seats, each acts only for its own side; the other side is its faction and its level, and a win counts for that level of the campaign', () => {
  let s = step('mordor-capable', 3); assert.deepEqual(TL.active(G, s), [0]); const mine = plain(B().nextAction(E().viewFor(s.g, 1), rng(1)));
  assert.equal(TL.apply(G, s, 1, { move: 'act', args: { a: mine } }).ok, false); const acted = [0, 0], who = B().Rivals.who(s.level, TL.view(G, s, 0), 'Computer', 1); assert.equal(who.name, 'The Fellowship'); assert.equal(who.label, TL.rivals.name('capable'));
  for (let k = 0; k < 4000 && !G.isOver(s); k++) { const seat = TL.active(G, s)[0], p = E().actor(s.g), r = TL.apply(G, s, seat, { move: 'act', args: { a: plain(B().nextAction(E().viewFor(s.g, p), rng(k + 1), { sense: seat ? .1 : 1 })) } }); assert.ok(r.ok, r.error); s = r.state; acted[seat]++; }
  assert.ok(acted[0] > 5 && acted[1] > 5); assert.deepEqual(plain(G.result(s).winners), [s.g.winner === 1 ? 0 : 1]); assert.deepEqual(plain(TL.active(G, s)), []); s = plain(s);
  s.g.winner = 1; assert.deepEqual(plain(G.campaignResult(s)), { beat: 'mordor-capable' }); s.g.winner = 0; assert.deepEqual(plain(G.campaignResult(s)), {}); s.g.winner = 1; delete s.camp; assert.deepEqual(plain(G.campaignResult(s)), {}, 'a custom game is none of it');
  // a game from before, one seat and the old name of its level, still opens
  const old = TL.newGame(G, { seed: 3, players: [{ kind: 'human', name: 'Pat' }], options: { level: 'hard' } }); assert.equal(old.rival, undefined); assert.deepEqual(TL.active(G, old), [0]); assert.equal(G.isOver(old), false);
});

test('the gold box is the whole campaign: a goal for each faction in it, for Master, and for all of it; a harder win counts for the easier goal', () => {
  const { world } = require('../../../tests/pages'), A = world('this-means-war').TL.achievements, goals = world('this-means-war').TL.achievements.list('this-means-war').filter(g => g.tier === 'gold').map(g => g.id); assert.ok(A);
  assert.deepEqual([...goals].sort(), REAL().map(f => 'as-' + f).concat('hard', 'campaign').sort(), 'a faction that joins the campaign gets a goal in achievements.js');
  const kept = beaten => ({ json: k => (k === 'campaign' ? { beaten } : null), get: () => null }), all = plain(B().campaign.map(l => l.id)), src = []; new Function('TL', read('games/this-means-war/achievements.js'))({ rivals: TL.rivals, achievements: { LATER: {}, define: (id, l) => src.push(...l), beat: (l, x) => TL.rivals.rank(x.level) >= TL.rivals.rank(l) && x.won, beatHard: x => x.level === 'master' && x.won } });
  const goal = id => src.find(g => g.id === id); assert.ok(goal('campaign').before(kept(all))); for (const id of all) assert.equal(goal('campaign').before(kept(all.filter(x => x !== id))), false, id); assert.ok(goal('as-got').before(kept(['got-skilled']))); assert.ok(!goal('as-got').before(kept(['got-capable'])));
  const s = against('master', ['basic', 'mordor']); assert.ok(goal('as-mordor').when(s, { level: 'master', won: true })); assert.ok(goal('as-mordor').when(s, { level: 'skilled', won: true })); assert.ok(!goal('as-mordor').when(s, { level: 'capable', won: true })); assert.ok(!goal('as-got').when(s, { level: 'master', won: true }));
});
