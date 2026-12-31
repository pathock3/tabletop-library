// The sounds (engine/sound.js; spec/sound.md): how loud and how long each may be, that nothing repeats exactly, that every name a game
// uses is there and every sound of its own is used, and that Safari's interruptions don't silence it.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), vm = require('vm');
const { ROOT, read } = require('./helpers'), { GAMES, world, skip, page, later } = require('./pages'), A = require('./audio');

const S = A.engine(function () {}), SHARED = S.names();
const LOUD = { hand: [-45, -26], cue: [-40, -24], moment: [-28, -17] };          // (the loudest 400 ms, in LUFS)
function fine(book, name, what) {
  const Q = A.engine(function () {}); Q.book(book); const d = Q.get(name), room = d.room || 'hand', m = A.measure(A.heard(book, name, { secs: 2.5 })), say = `${what} ${name}: ${JSON.stringify(m)}`;
  assert.ok(m.peak < 0, 'too loud for the way out: ' + say); assert.ok(m.loud >= LOUD[room][0] && m.loud <= LOUD[room][1], `not as loud as a ${room} sound is: ` + say);
  assert.ok(m.loud - m.phone < 11, 'nearly gone on a small speaker: ' + say); assert.ok(m.ms <= (room === 'moment' ? 2200 : room === 'cue' ? 1100 : 700), 'too long: ' + say);
}

test('the shared set: in range, and never the same twice', () => {
  for (const n of SHARED) fine({}, n, 'shared');
  for (const n of ['draw', 'flip', 'place', 'clack']) { const x = A.heard({}, n, { n: 2, secs: 1 }), k = Math.round(.4 * A.SR); let same = true; for (let i = 0; i < k; i++) if (Math.abs(x[i] - x[i + A.SR]) > 1e-6) { same = false; break; } assert.ok(!same, n + ' differs a little every time'); }
  const near = A.measure(A.heard({}, 'place')), far = A.measure(A.heard({}, 'place', { far: true })); assert.ok(near.loud - far.loud > 4, 'somebody else\'s move is softer: ' + (near.loud - far.loud));
});

// what a game's moves sound like, in games played at random
const OPTS = { kingslayer: { houses: 5, level: 'normal', rules: {} }, stackjack: { seats: [{ name: 'You', kind: 'human' }, { name: 'Easy', kind: 'ai', level: 'easy' }, { name: 'Hard', kind: 'ai', level: 'hard' }] } };
function heardIn(id) {
  const { TL, G } = world(id), names = new Set(), own = A.names(G.soundBook).own, all = new Set(SHARED.concat(own)); let moves = 0;
  const take = (list, why) => { for (const x of [].concat(list || [])) { const one = typeof x === 'string' ? { name: x } : x; assert.ok(all.has(one.name), `${id}: no sound is called "${one.name}" (${why})`); assert.equal(one.delay, undefined, id + ': it is `after`, not `delay`'); if (one.rate !== undefined) assert.ok(one.rate > .3 && one.rate < 4, `${id}: ${one.name} at rate ${one.rate}`); assert.ok(one.after === undefined || one.after >= 0, id + ': after ' + one.after); names.add(one.name); } };
  for (const [k, seats] of [[1, G.seats.min], [2, Math.min(G.seats.max, Math.max(2, G.seats.min))], [3, Math.min(G.seats.max, 4)]]) {
    const random = TL.random({ rng: 77 + k }); let s; try { s = TL.newGame(G, { seats, seed: 40 + k, options: OPTS[id], players: Array.from({ length: seats }, (_, i) => ({ kind: i ? 'bot' : 'human', level: 'medium', name: i ? 'B' + i : 'You' })) }); } catch (e) { continue; }
    for (let step = 0, until = Date.now() + 1500; step < 400 && Date.now() < until && !G.isOver(s); step++) {
      const act = TL.active(G, s); if (!act.length) break; const seat = act[Math.floor(random.next() * act.length)], all = TL.legalMoves(G, s, seat); if (!all.length) break;
      const mv = TL.fill(all[Math.floor(random.next() * all.length)], random), r = TL.apply(G, s, seat, mv); if (!r.ok) break;
      take(G.soundFor ? G.soundFor(s, r.state, mv, seat) : (G.sounds || {})[mv.move], JSON.stringify(mv)); if (G.soundFor && G.sounds) take(G.sounds[mv.move], mv.move); s = r.state; moves++;
    }
  }
  return { names, own, all, moves, G };
}
for (const id of GAMES) test(`${id}: its sounds`, () => {
  const { names, own, all, moves, G } = heardIn(id), files = ['game.js', 'table.js'].map(f => read(`v2/games/${id}/${f}`)), code = files.join('\n');
  assert.ok(moves > 2, 'some moves were played: ' + moves);
  for (const m of files[1].matchAll(/(?:t\.sound\(|sound: )'([\w-]+)'/g)) if (m[1] !== 'sound') assert.ok(all.has(m[1]), `table.js: no sound is called "${m[1]}"`);
  const rest = files[0].slice(0, files[0].indexOf('soundBook')) + files[0].slice(Math.max(0, files[0].indexOf('    soundFor'))) + files[1];
  for (const n of own) { fine(G.soundBook, n, id); assert.ok(names.has(n) || new RegExp(`['"]${n}['"]`).test(rest), `${n} is never heard`); assert.ok(!SHARED.includes(n), `${n} is one of the shared sounds: a game's own has a name of its own`); }
  if (G.table.sounds !== false) assert.ok(names.size, 'its moves are heard');
});

test('Safari: a sound that was interrupted is there again at the next touch, and nothing piles up while it may not play', () => {
  const on = {}, made = [], c = new A.Ctx(1); let woken = 0; c.state = 'suspended'; c.resume = () => { woken++; c.state = 'running'; return Promise.resolve(); }; const osc = c.createOscillator; c.createOscillator = function () { made.push(1); return osc.call(this); };
  const file = path.join(ROOT, 'v2/engine/sound.js'), box = { console, Math, Object, Array, JSON, Date, document: { addEventListener: (e, f) => { on[e] = f; } } }; box.window = box; box.AudioContext = function () { return c; }; vm.runInNewContext(fs.readFileSync(file, 'utf8'), box, { filename: file }); const T = box.TL.sound;
  c.resume = () => { woken++; return Promise.resolve(); }; T.play('piece'); assert.equal(made.length, 0, 'before the first touch nothing is kept for later');
  on.pointerup(); T.play('piece'); assert.ok(made.length > 0, 'the touch itself is heard');
  c.resume = () => { woken++; c.state = 'running'; return Promise.resolve(); }; c.state = 'interrupted'; const n = woken; on.click(); assert.equal(woken, n + 1); assert.equal(c.state, 'running');
  T.on(false); const k = made.length; T.play('coin'); assert.equal(made.length, k, 'off is off');
});

test('every touch is heard once: by what it did, or a tap; and a thing that can\'t be done says so', { skip }, async () => {
  const p = await page('one-more'), names = [], play = p.w.TL.sound.play; p.w.TL.sound.play = (n, o) => { names.push(n); return play(n, o); };
  const T = [...p.d.querySelectorAll('button')].find(b => /how to play|rules/i.test(b.textContent)); assert.ok(T, 'there is a button that only opens something'); T.dispatchEvent(new p.w.MouseEvent('click', { bubbles: true, cancelable: true })); await later(30);
  assert.deepEqual(names, ['tap']); assert.deepEqual(p.errors, []); p.close();
});
