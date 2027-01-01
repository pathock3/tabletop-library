// Stackjack on the engine: whole recorded games, its pieces, and Patrick's playtest changes (Dec 24 and 25).
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'ai', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`games/stackjack/${f}.js`), { filename: `games/stackjack/${f}.js` });
const { StackjackGame: G, StackjackPieces: P } = vm.runInThisContext('({ StackjackGame, StackjackPieces })');

const NAME = id => TL.rivals.name(id), SEATS = [{ name: 'You', kind: 'human' }, { name: NAME('casual'), kind: 'ai', level: 'casual' }, { name: NAME('skilled'), kind: 'ai', level: 'skilled' }, { name: NAME('master'), kind: 'ai', level: 'master' }];

test('the pieces: every card and token drawn, and pieces.csv matches', () => {
  assert.deepEqual(piecesProblems('stackjack', G, P), []);
});

const OPEN = g => Engine.openPlayers(g) || [];
// a whole game with the computer in every seat, as the screen plays it (its answers, and each player's turn in order)
function playOut(seed, quick, note = () => {}) {
  let s = TL.newGame(G, { seed, options: { seats: SEATS, quick } }), k = 0, turns = [];
  for (; k < 20000 && s.g.phase !== 'over'; k++) {
    const g = s.g; let mv;
    if (g.pending) mv = { move: 'answer', args: { id: AI.answer(g, g.pending.who != null ? g.pending.who : 0) || g.pending.opts[0].id } };
    else {
      const open = OPEN(g); assert.equal(open.length, 1, 'one player at a time');
      const p = open[0]; for (const j of g.part) if (j !== p) assert.equal(TL.apply(G, s, 0, { move: 'act', args: { p: j, id: 'pass' } }).ok, false, 'not ' + j + '\'s turn');
      turns.push(p); mv = { move: 'act', args: { p, id: AI.answer(g, p) } };
    }
    const r = TL.apply(G, s, 0, mv); assert.ok(r.ok, 'seed ' + seed + ' step ' + k + ' ' + JSON.stringify(mv) + ' ' + r.error); s = r.state; note(s);
    if (!s.g.pending) Engine.auditCards(s.g);          // (while a question waits, a drawn card can be in hand)
    for (const p of s.g.pl) assert.ok(p.pts <= s.g.winAt, 'nobody goes past ' + s.g.winAt);
  }
  return { s, k, turns };
}
const { Engine, AI } = vm.runInThisContext('({ Engine, AI })');

test('Patrick\'s playtest changes (Dec 24): one each of 1 to 8, turns around the table, 4/3/2/1 and 0 for a bust, exactly 21, two rows of wildcards', () => {
  const s = TL.newGame(G, { seed: 3, options: { seats: SEATS } }), g = s.g;
  for (const i of g.part) {
    const mine = Object.values(g.cards).filter(c => c.o === i).map(c => c.id).sort();
    assert.deepEqual(mine, ['eight', 'five', 'four', 'one', 'seven', 'six', 'three', 'two']);
  }
  assert.deepEqual(GAME_DATA.rules.POINTS_BY_PLACE[4], [4, 3, 2, 1]);
  for (const i of g.part) assert.equal(g.pl[i].line.length, 3, 'everyone starts the round with three cards (Patrick, Dec 25)');
  for (const i of g.part) assert.equal(g.pl[i].lastDrawn, g.pl[i].line[2].c.u, 'the third card is the one that counts as drawn');
  // the first player goes first, then round the table; a pass or a hit passes the turn on
  let t = s; const seen = [];
  for (let n = 0; n < 4 && !t.g.pending; n++) { const p = OPEN(t.g)[0]; seen.push(p); const r = TL.apply(G, t, 0, { move: 'act', args: { p, id: 'pass' } }); assert.ok(r.ok); t = r.state; }
  assert.deepEqual(seen, [0, 1, 2, 3].map(k => (g.first + k) % 4));
  // points that would take you past 21 are not scored: everyone at 20, everyone passes at once
  const x = JSON.parse(JSON.stringify(s.g)); x.pl.forEach(p => { p.pts = 20; });
  let u = { g: G.decode({ g: x }).g };
  for (let n = 0; n < 4 && !u.g.pending; n++) u = TL.apply(G, u, 0, { move: 'act', args: { p: OPEN(u.g)[0], id: 'pass' } }).state;
  while (u.g.pending && u.g.pending.kind !== 'results') u = TL.apply(G, u, 0, { move: 'answer', args: { id: u.g.pending.opts[0].id } }).state;
  const rows = u.g.result.rows, byPlace = rows.filter(r => !r.busted).sort((a, b) => a.place - b.place);
  assert.equal(byPlace[0].pts, 0); assert.equal(byPlace[0].over, 4, 'first place would pass 21');
  assert.equal(byPlace[3].pts, 1, 'fourth place lands on 21');
  assert.ok(u.g.pl.every(p => p.pts <= 21));
});

golden('stackjack', G, { 'the computer in every seat, one turn at a time': { seeds: 5, play(seed, note) {
  const { s, k } = playOut(seed, seed % 2 === 0, note), g = s.g;
  assert.equal(g.phase, 'over', 'seed ' + seed + ' finished after ' + k);
  assert.equal(g.pl[g.winner].pts, g.winAt, 'seed ' + seed + ': the winner has exactly ' + g.winAt);
} } });

test('the draft: a row of one wildcard per player, everyone takes one, then a second row', () => {
  let s = TL.newGame(G, { seed: 5, options: { seats: SEATS } });
  for (let k = 0; k < 5000 && s.g.phase !== 'draft'; k++) { const g = s.g; const mv = g.pending ? { move: 'answer', args: { id: AI.answer(g, g.pending.who != null ? g.pending.who : 0) || g.pending.opts[0].id } } : { move: 'act', args: { p: OPEN(g)[0], id: AI.answer(g, OPEN(g)[0]) } }; s = TL.apply(G, s, 0, mv).state; }
  assert.equal(s.g.phase, 'draft'); assert.equal(s.g.market.length, 4); assert.equal(s.g.draft.row, 1);
  for (let n = 0; n < 4; n++) s = TL.apply(G, s, 0, { move: 'answer', args: { id: s.g.pending.opts[0].id } }).state;
  assert.equal(s.g.draft.row, 2); assert.equal(s.g.market.length, 4, 'a fresh row of four');
  for (let n = 0; n < 4; n++) s = TL.apply(G, s, 0, { move: 'answer', args: { id: s.g.pending.opts[0].id } }).state;
  assert.equal(s.g.phase, 'play'); for (const i of s.g.part) assert.equal(Object.values(s.g.cards).filter(c => c.o === i).length, 10, 'two wildcards each');
  for (const i of s.g.part) assert.equal(s.g.pl[i].line.length >= 3 || s.g.pl[i].status !== 'active', true, 'the next round deals three again');
});

test('random choices among every option are always accepted, and the cards all stay accounted for', () => {
  for (let seed = 1; seed <= 4; seed++) {
    const pick = TL.random({ rng: TL.seedFrom('sj' + seed) });
    let s = TL.newGame(G, { seed, options: { seats: SEATS } });
    for (let k = 0; k < 600 && s.g.phase !== 'over'; k++) {
      const ms = G.candidates(s); if (!ms.length) break;
      const r = TL.apply(G, s, 0, ms[pick.int(0, ms.length - 1)]); assert.ok(r.ok, r.error); s = r.state; if (!s.g.pending) Engine.auditCards(s.g);
    }
  }
});

// a round about to end, with these cards in the lines (the rest of each deck as it was): everyone passes, and any question left is answered by `say`
function lastPasses(lines, say) {
  const g = Engine.newGame({ seed: 3, seats: SEATS });
  g.stack = [{ t: 'turn', step: 0 }]; g.pending = null; g.first = 0; g.active = 0; g.cause = {}; g.mod = {};
  lines.forEach((ids, p) => {
    const pl = g.pl[p]; pl.status = 'active'; pl.locked = false; pl.load = 0; for (const e of pl.line.splice(0)) (e.c.o >= 0 ? g.pl[e.c.o].deck : g.wild).push(e.c);
    for (const id of ids) { let k = pl.deck.findIndex(c => c.id === id), c = k >= 0 ? pl.deck.splice(k, 1)[0] : g.wild.splice(g.wild.findIndex(x => x.id === id), 1)[0]; c.o = p; pl.line.push({ c, down: false, unk: false }); }
  });
  Engine.trackAll(g); Engine.run(g); const asked = [];
  for (let n = 0; n < 60 && g.phase === 'play'; n++) {
    if (g.pending) { const id = say(g.pending, g); asked.push([g.pending.who, g.pending.prompt, id]); assert.ok(Engine.answer(g, id).ok); }
    else assert.ok(Engine.act(g, Engine.openPlayers(g)[0], 'pass').ok);
    if (!g.pending) Engine.auditCards(g);
  }
  assert.equal(g.phase, 'results'); return { g, asked };
}

test('what happened is told to you as "you", and about the others by name', () => {
  const said = lastPasses([['holdout', 'eight', 'seven', 'four'], ['last-call'], ['eight'], ['seven']], pd => (pd.kind === 'target' ? 'p0' : pd.kind === 'window' ? 'holdout' : pd.opts[0].id)).g.log.map(x => x.t);
  for (const x of ['You pass: your score is locked in.', `${NAME('casual')} passes: ${NAME('casual')}'s score is locked in.`, `You take 1 Load from ${NAME('casual')}.`]) assert.ok(said.includes(x), x + ' in ' + said.join(' | '));
});

test('Last Call: one given up before its turn does nothing, and two in one line are two', () => {
  // the first player's Last Call pushes the second over 21, who gives up their own Last Call with Holdout: the round still ends
  const a = lastPasses([['last-call', 'eight'], ['last-call', 'holdout', 'eight', 'seven'], ['eight'], ['seven']], (pd, g) =>
    pd.kind === 'target' ? 'p1' : pd.kind === 'window' ? 'holdout' : pd.kind === 'card' ? 'c' + g.pl[1].line.find(e => e.c.id === 'last-call').c.u : pd.opts[0].id);
  assert.deepEqual(a.asked.map(x => x[0]), [0, 1, 1]); assert.deepEqual(a.g.result.rows.map(r => r.total), [13, 16, 8, 7]);
  // both copies in one line each give 1 Load
  const b = lastPasses([['last-call', 'last-call', 'eight'], ['eight'], ['seven'], ['six']], (pd, g) => (g.pl[1].load ? 'p2' : 'p1'));
  assert.deepEqual(b.g.result.rows.map(r => r.load), [0, 1, 1, 0]);
});

test('the computer players: each level wins more than the one below it; every wildcard has a worth; and none of them looks at what is hidden', () => {
  assert.deepEqual(Object.keys(GAME_DATA.ai.draftWorth).sort(), GAME_DATA.wild.map(c => c.id).sort());
  const won = { casual: 0, skilled: 0, master: 0 }, play = g => (g.pending ? [g.pending.who, id => Engine.answer(g, id)] : [Engine.openPlayers(g)[0], id => Engine.act(g, Engine.openPlayers(g)[0], id)]);
  for (let seed = 1; seed <= 60; seed++) {
    const levels = ['casual', 'skilled', 'master'].map((_, k, all) => all[(k + seed) % 3]), g = Engine.newGame({ seed, seats: levels.map(level => ({ name: level, kind: 'ai', level })) });
    for (let n = 0; n < 9000 && g.phase !== 'over'; n++) {
      if (g.pending && g.pending.kind === 'results') { Engine.answer(g, 'continue'); continue; }
      const [p, go] = play(g), id = AI.answer(g, p);
      if (n % 9 === 0 && !(g.pending && g.pending.show)) {          // the cards nobody has looked at, in another order: the same answer
        const x = G.decode({ g: JSON.parse(JSON.stringify(g)) }).g; x.pl.forEach((q, i) => { if (i !== p || !(q.known.top.length || q.known.bottom || q.known.all || Engine.faceUp(x, p, 'bottom-deal'))) q.deck.reverse(); }); x.wild.reverse();
        assert.equal(AI.answer(x, p), id, 'seed ' + seed + ' step ' + n);
      }
      assert.ok(go(id).ok);
    }
    assert.equal(g.phase, 'over'); won[levels[g.winner]]++;
  }
  assert.ok(won.master > won.skilled && won.skilled > won.casual && won.casual > 0, JSON.stringify(won));
});

// Patrick, December 27, 2026: "I want them to support online play with humans."
test('online: a friend takes a computer player\'s seat, plays only for it, and hands it back', () => {
  let s = TL.newGame(G, { seed: 4, options: { seats: SEATS } }), k = 0; const two = () => TL.apply(G, s, 1, { move: '_seat', args: { seat: 1, person: true, name: 'Emily', by: 'Pat' } });
  s = two().state; assert.deepEqual(s.g.pl.map(p => p.name + ' ' + p.kind), ['Pat human', 'Emily human', NAME('skilled') + ' ai', NAME('master') + ' ai']); assert.equal(two().ok, false);
  const did = [0, 0];
  for (; k < 20000 && s.g.phase !== 'over'; k++) {
    const g = s.g, who = g.pending ? g.pending.who : OPEN(g)[0], person = who === 0 || who === 1, mv = g.pending ? { move: 'answer', args: { id: AI.answer(g, who != null ? who : 0) || g.pending.opts[0].id } } : { move: 'act', args: { p: who, id: AI.answer(g, who) } };
    assert.deepEqual(TL.active(G, s), person ? [who] : [0, 1]); if (person) { did[who]++; assert.equal(TL.apply(G, s, 1 - who, mv).ok, false, 'nobody plays for somebody else'); }
    const r = TL.apply(G, s, person ? who : 0, mv); assert.ok(r.ok, r.error); s = r.state;
  }
  assert.equal(s.g.phase, 'over'); assert.ok(did[0] > 5 && did[1] > 5);
  s = TL.newGame(G, { seed: 4, options: { seats: SEATS } }); s = two().state; const back = TL.apply(G, s, 1, { move: '_seat', args: { seat: 1, person: false } }); assert.ok(back.ok); assert.equal(back.state.g.pl[1].name, NAME('casual')); assert.equal(back.state.g.pl[1].kind, 'ai');
});

// Patrick's rule of December 27, 2026: every game with room for somebody else can be played on one iPad too.
const { skip, later, page, tap, button } = require('../../../tests/pages');
test('Pass & Play, the rules: each person plays only for their own seat, is told of by name, and computers fill the table', () => {
  const seats = [{ name: 'Sam', kind: 'human' }, { name: 'Emily', kind: 'human' }, SEATS[1], SEATS[3]], did = [0, 0]; let s = TL.newGame(G, { seed: 8, options: { seats } });
  for (let k = 0; k < 20000 && s.g.phase !== 'over'; k++) {
    const g = s.g, who = g.pending ? g.pending.who : OPEN(g)[0], person = who === 0 || who === 1, id = AI.answer(g, who != null ? who : 0) || g.pending.opts[0].id, mv = g.pending ? { move: 'answer', args: { id } } : { move: 'act', args: { p: who, id } };
    if (person) { did[who]++; assert.deepEqual(TL.active(G, s), [who]); assert.equal(TL.apply(G, s, 1 - who, mv).ok, false, 'nobody plays for somebody else'); }
    const r = TL.apply(G, s, person ? who : 0, mv); assert.ok(r.ok, r.error); s = r.state;
    for (const x of s.g.log) assert.ok(!/\b[Yy]ou(r|'s)?\b/.test(x.t), x.t);
  }
  assert.equal(s.g.phase, 'over'); assert.ok(did[0] > 5 && did[1] > 5);
});
test('Pass & Play, the screen: the names, the table that turns to whoever\'s turn it is, a look into a deck for one person alone, and the same after a reload', { skip }, async () => {
  const KEY = 'tl2-stackjack-game', saved = p => JSON.parse(p.w.localStorage.getItem(KEY)), front = p => p.d.querySelector('.pnl.me .who').textContent, text = p => [...p.d.querySelectorAll('.t-root')].map(e => e.textContent).join(' ');
  const ready = p => { for (let b; (b = button(p, /^Got it/)); ) tap(p, b); }, until = async (p, f) => { for (let k = 0; k < 60 && !f(); k++) { ready(p); await later(50); } assert.ok(f(), 'it came: ' + f); };
  let p = await page('stackjack', {}), kept;
  try {
    tap(p, button(p, /^Pass & Play/)); assert.match(text(p), new RegExp(`${NAME('casual')} and ${NAME('master')} fill the table`)); tap(p, button(p, /^4 people/)); assert.equal(p.d.querySelectorAll('.person input').length, 4); tap(p, button(p, /^2 people/));
    const field = p.d.querySelector('.person input'); field.value = 'Sam'; field.dispatchEvent(new p.w.Event('input', { bubbles: true })); tap(p, button(p, /^Deal/)); await later(60); ready(p);
    assert.deepEqual(saved(p).state.g.pl.map(q => q.name + ' ' + q.kind), ['Sam human', 'Player 2 human', NAME('casual') + ' ai', NAME('master') + ' ai']); kept = p.all();
  } finally { p.close(); }
  // Sam to play and a Shiner in the line: Sam's deck is only for Sam
  const x = JSON.parse(kept[KEY]), g = G.decode({ g: x.state.g }).g; g.stack = [{ t: 'turn', step: 'open' }]; g.pending = null; g.first = g.active = 0; g.pl.forEach(q => { q.locked = false; q.status = 'active'; q.load = 0; });
  const card = g.wild.splice(g.wild.findIndex(c => c.id === 'shiner'), 1)[0]; card.o = 0; g.pl[0].line.push({ c: card, down: false, unk: false }); x.state.g = g; kept[KEY] = JSON.stringify(x);
  p = await page('stackjack', kept);
  try {
    tap(p, button(p, /^Continue/)); await later(60); ready(p); assert.equal(front(p), 'Sam'); assert.match(text(p), /Sam: hit, or pass/);
    tap(p, [...p.d.querySelectorAll('.pnl.me .t-card')].find(e => /Shiner/.test(e.textContent))); tap(p, button(p, /^Use Shiner/)); ready(p);
    assert.match(text(p), /Only Sam looks/); assert.ok(!button(p, /^Keep it on top/), 'nothing shows yet'); assert.equal(p.d.querySelectorAll('.sheetin .t-card').length, 0); kept = p.all();
  } finally { p.close(); }
  p = await page('stackjack', kept);
  try {
    tap(p, button(p, /^Continue/)); await later(60); ready(p); assert.match(text(p), /Only Sam looks/, 'after a reload too'); tap(p, button(p, /^I'm Sam/)); assert.equal(p.d.querySelectorAll('.sheetin .t-card').length, 1); tap(p, button(p, /^Keep it on top/)); await later(20);
    // the move stays in view with no button to touch, then the table turns to the next person
    tap(p, button(p, /^Pass/)); assert.equal(front(p), 'Sam'); assert.ok(!button(p, /^(Hit|Pass)$/)); assert.match(text(p), /Player 2's turn…/); await until(p, () => button(p, /^Hit/)); assert.equal(front(p), 'Player 2'); assert.ok(!/Only/.test(text(p)));
    // Undo gives the turn back at once
    tap(p, p.d.querySelector('[aria-label=Menu]')); tap(p, button(p, /^Undo/)); await later(60); ready(p); const back = button(p, /^Back to the game/); if (back) tap(p, back); assert.equal(front(p), 'Sam'); assert.ok(button(p, /^Hit/));
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
