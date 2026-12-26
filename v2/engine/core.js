/* =====================================================================
   TL CORE: the part every v2 game shares.  No DOM: it runs in the page and in Node (the tests).
   - defineGame: one shape for every game (seats, setup, moves, who may act, views, legal moves, the end)
   - seeded randomness whose position is a plain number in the state, so it saves, undoes and goes online
   - apply: a move is all-or-nothing (refused halfway = the state is as it was)
   - History: the snapshots behind Undo and Redo, with the fair-play rule and Playtest mode
   - playRandom: the random-legal-move bot the tests use to play whole games
   - phases: a game may list which moves each phase allows (s.phase); a move from another phase is refused
   - time: the engine never reads the clock. TL.advance(Game, s, ms) moves s.now on and fires the timers in s.timers
     (TL.setTimer / clearTimer / timeLeft), each timer's onExpire running like a move. Every move sees ctx.now.
   - views: viewFor(s, seat) defaults to TL.zones.view (cards face down or in another seat's hand are hidden); seat -1 is a watcher
   The global is TL (Tabletop Library), so it never clashes with a game's own `Engine`.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});

  // ---------------- randomness ----------------
  // mulberry32, the generator every game in the library already uses. The whole generator is one 32-bit number.
  function rngNext(state) {
    let t = (state + 0x6D2B79F5) | 0;
    const next = t;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next >>> 0];
  }
  // A random source that reads and writes its position in an object (normally the game state: s.rng).
  function random(holder, key = 'rng') {
    const next = () => { const [v, n] = rngNext(holder[key] | 0); holder[key] = n; return v; };
    return {
      next,
      int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),          // lo..hi, both included
      pick: arr => arr[Math.floor(next() * arr.length)],
      shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; },
      die: (sides = 6) => 1 + Math.floor(next() * sides),
    };
  }
  // The closure form the older games use (same numbers as random() from the same seed).
  function mulberry32(seed) { const h = { rng: seed >>> 0 }; return random(h).next; }
  const seedFrom = x => { let h = 2166136261 >>> 0; for (const c of String(x)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };

  // ---------------- copies ----------------
  const clone = x => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));

  // ---------------- seats ----------------
  // Up to 16 seats, each named by a Tabletop Simulator player colour, so seat 3 here is the same seat in TTS.
  // The first ten are TTS's long-standing colours in its own order; the last six arrived with TTS 2.0.
  // (Grey and Black are TTS's spectator and game-master colours, never a player's seat.)
  const SEAT_COLOURS = Object.freeze(['White', 'Brown', 'Red', 'Orange', 'Yellow', 'Green', 'Teal', 'Blue', 'Purple', 'Pink',
    'Navy', 'Pine', 'Mint', 'Tan', 'Sky', 'Plum']);
  const MAX_SEATS = SEAT_COLOURS.length;
  // A game may choose its own colours (seats.colours, in seat order); otherwise seat i is SEAT_COLOURS[i].
  function checkSeats(id, seats) {
    const bad = m => { throw new Error(id + ': seats: ' + m); };
    const { min, max } = seats;
    if (!Number.isInteger(min) || !Number.isInteger(max) || min < 1 || max < min) bad('min and max must be whole numbers, 1 <= min <= max');
    if (max > MAX_SEATS) bad('at most ' + MAX_SEATS + ' seats (Tabletop Simulator has ' + MAX_SEATS + ' player colours)');
    if (seats.colours !== undefined) {
      const c = seats.colours;
      if (!Array.isArray(c) || c.length < max) bad('colours must name a colour for each of the ' + max + ' seats');
      for (const x of c) if (!SEAT_COLOURS.includes(x)) bad('"' + x + '" is not a Tabletop Simulator player colour (' + SEAT_COLOURS.join(', ') + ')');
      if (new Set(c).size !== c.length) bad('each seat needs its own colour');
    }
  }

  // ---------------- one shape for every game ----------------
  // A definition can hold plain-JSON state (the v2 way) or wrap an older engine whose state needs encode/decode to copy.
  function defineGame(def) {
    if (!def || typeof def.id !== 'string' || !def.id) throw new Error('defineGame: every game needs an id');
    if (typeof def.setup !== 'function') throw new Error(def.id + ': defineGame needs setup()');
    if (!def.moves || !Object.keys(def.moves).length) throw new Error(def.id + ': defineGame needs moves');
    let g;
    g = Object.assign({
      version: 1,
      seats: { min: 1, max: 1 },
      encode: s => s,                    // state -> plain JSON (an older engine may hold a function, e.g. its random generator)
      decode: x => x,                    // plain JSON -> state
      active: s => (s.over ? [] : [s.turn | 0]),
      isOver: s => !!s.over,
      result: s => s.result || null,
      viewFor: (s, seat) => (TL.zones && s && s.zones ? TL.zones.view(s, seat, g) : s),
      // What Undo may not take back, in Fair play: each game says so for itself. undoStops(before, after, usual): did the step between
      // these two states show something new (true, or 'shown'), or did somebody else make it ('played': a computer player whose moves the
      // game makes itself), or may it not be taken back for a reason of the game's own (the words to say why)? Nothing: it may be taken
      // back. usual() is the engine's own answer, and the one for a game that says nothing: a die rolled, a card turned up or drawn.
      undoStops: (before, after, usual) => usual(),
      describe: m => m.move,
    }, def);
    checkSeats(def.id, g.seats);
    g.seatColour = i => (g.seats.colours || SEAT_COLOURS)[i];
    // The game's physical pieces and where they sit on the table (engine/components.js): checked here, so a
    // mistake fails the tests the moment the game is defined, not when someone exports it later.
    if (def.components !== undefined || def.layout !== undefined) {
      if (!TL.components) throw new Error(def.id + ': components and layout need engine/components.js loaded before the game');
      TL.components.check(def);
    }
    g.moves = {};
    for (const [name, m] of Object.entries(def.moves)) g.moves[name] = typeof m === 'function' ? { run: m, anytime: false } : Object.assign({ anytime: false }, m);
    // A game whose computer players live inside its own rules can hand one of their seats to a person (online) and back:
    // def.handOver(s, seat, person, name) changes the game's own state (person true: a person now plays that seat, called
    // name; false: the game's computer player takes it back) and returns an error text, or nothing. The engine makes it the
    // move _seat, so it saves, undoes and goes online like any other (engine/app.js and table.js offer it to the host).
    // (A game that names its seats only once it is dealt can also give def.seatNames(s): its computer players are named so.)
    if (typeof def.handOver === 'function') {
      if (g.moves._seat) throw new Error(def.id + ': the move name _seat is the engine\'s (handOver)');
      g.moves._seat = { anytime: true, run: (s, m) => def.handOver(s, m.seat | 0, !!m.person, m.name === undefined ? undefined : String(m.name)) };
    }
    g.copy = s => g.decode(clone(g.encode(s)));
    return Object.freeze(g);
  }

  function newGame(g, opts = {}) {
    const seed = opts.seed === undefined ? Math.floor(Math.random() * 2147483647) : opts.seed >>> 0;
    return g.setup(Object.assign({ seats: g.seats.min }, opts, { seed }));
  }
  const active = (g, s) => (g.isOver(s) ? [] : g.active(s));

  // One move by one seat. All-or-nothing: the move runs on a copy, and the copy only replaces the state if it worked.
  // Returns { ok, state, error, out } and never throws for a refused move (a bug in the move still throws).
  function apply(g, s, seat, mv) {
    const m = g.moves[mv && mv.move];
    if (!m) return { ok: false, state: s, error: 'unknown move ' + (mv && mv.move) };
    if (g.isOver(s) && !m.afterEnd) return { ok: false, state: s, error: 'the game is over' };          // (a move marked afterEnd, such as Keep playing, can be made once it is over)
    if (!m.anytime && !m.afterEnd && !active(g, s).includes(seat)) return { ok: false, state: s, error: 'not your turn' };
    if (!m.anytime && g.phases && s && s.phase !== undefined) {
      const ph = g.phases[s.phase];
      if (ph && ph.moves && !ph.moves.includes(mv.move)) return { ok: false, state: s, error: 'not now' };
    }
    const t = g.copy(s);
    let out;
    try { out = m.run(t, mv.args || {}, { seat, random: random(t), now: (t && t.now) || 0, game: g }); } catch (e) { if (e && e.illegal) return { ok: false, state: s, error: e.message }; throw e; }
    if (typeof out === 'string') return { ok: false, state: s, error: out };
    return { ok: true, state: t, out };
  }
  // A move a game refuses (thrown from inside an older engine) is marked so apply() can tell it from a bug.
  const illegal = msg => { const e = new Error(msg); e.illegal = true; return e; };

  // The moves a seat could make now. A game gives legalMoves(s, seat); otherwise candidates(s, seat) are tried one by one on copies.
  function legalMoves(g, s, seat) {
    if (g.isOver(s)) return [];
    if (g.legalMoves) return g.legalMoves(s, seat);
    if (!g.candidates) return [];
    return g.candidates(s, seat).filter(mv => apply(g, s, seat, mv).ok);
  }

  // ---------------- time and timers ----------------
  // Deadlines live in the state, so they save, undo and go online like everything else: s.timers[name] = { at, data }.
  function setTimer(s, name, ms, data) { if (!s.timers) s.timers = {}; s.timers[name] = { at: (s.now || 0) + ms }; if (data !== undefined) s.timers[name].data = data; return s; }
  function clearTimer(s, name) { if (s.timers) delete s.timers[name]; return s; }
  const timeLeft = (s, name) => (s.timers && s.timers[name] ? Math.max(0, s.timers[name].at - (s.now || 0)) : null);
  // Time passes: returns the new state (a copy), with every timer whose deadline has come fired in deadline order.
  // A timer's onExpire(s, ctx, data) may set more timers; one that falls inside the same step fires too.
  function advance(g, s, ms) {
    if (g.isOver(s)) return s;
    const t = g.copy(s);
    const end = (t.now || 0) + Math.max(0, ms);
    for (let guard = 0; guard < 1000; guard++) {
      const due = Object.entries(t.timers || {}).filter(([, v]) => v.at <= end).sort((a, b) => a[1].at - b[1].at || (a[0] < b[0] ? -1 : 1))[0];
      if (!due) break;
      const [name, v] = due;
      t.now = Math.max(t.now || 0, v.at);
      delete t.timers[name];
      const def = (g.timers || {})[name] || (g.timers || {})[name.split(':')[0]];
      if (def && def.onExpire) def.onExpire(t, { seat: -1, random: random(t), now: t.now, game: g, timer: name }, v.data);
      if (g.isOver(t)) return t;
    }
    t.now = end;
    return t;
  }
  const view = (g, s, seat) => g.viewFor(s, seat);

  // ---------------- choosing several pieces ----------------
  // A legal move can leave a choice of several pieces to the player: ui.select lists the pieces to choose from,
  // ui.min / ui.max how many (default 1 and all), ui.arg the argument that receives them (default 'pieces').
  // The table lets a person tick them; bots, the tests and fuzz call fill(mv, random) for one concrete choice.
  function fill(mv, random) {
    const u = mv && mv.ui;
    if (!u || !Array.isArray(u.select)) return mv;
    const arg = u.arg || 'pieces', list = u.select.slice(), lo = u.min === undefined ? 1 : u.min, hi = Math.min(list.length, u.max === undefined ? list.length : u.max);
    const n = lo + Math.floor(random.next() * (Math.max(lo, hi) - lo + 1));
    random.shuffle(list);
    return Object.assign({}, mv, { args: Object.assign({}, mv.args, { [arg]: list.slice(0, n) }) });
  }

  // ---------------- replays ----------------
  // A record of a game is its seed, its options and its steps: { seat, move } for a move, { time: ms } for time passing.
  // replay(Game, record, upto) plays it again from the start (the same seed gives the same game), stopping after `upto`
  // steps if given. Throws, naming the step, if a recorded move is refused (the record does not match these rules).
  function replay(g, rec, upto) {
    let s = newGame(g, Object.assign({}, rec.opts || {}, { seats: rec.seats, seed: rec.seed }));
    const steps = rec.steps || [], n = upto === undefined ? steps.length : Math.min(upto, steps.length);
    for (let i = 0; i < n; i++) {
      const st = steps[i];
      if (st.time !== undefined) { s = advance(g, s, st.time); continue; }
      const r = apply(g, s, st.seat, st.move);
      if (!r.ok) throw new Error(g.id + ': replay step ' + (i + 1) + ' (' + JSON.stringify(st.move) + ') was refused: ' + r.error);
      s = r.state;
    }
    return s;
  }
  // what a step looks like in a record: the move without its screen hint
  const recordMove = mv => { const m = { move: mv.move }; if (mv.args && Object.keys(mv.args).length) m.args = clone(mv.args); return m; };

  // ---------------- the random bot: plays a whole game with random legal moves ----------------
  // Used by every game's tests (fuzz). Fails loudly on an error, on a seat with nothing it may do, or on a game that never ends.
  function playRandom(g, opts = {}) {
    const pickRng = random({ rng: seedFrom('pick' + (opts.seed | 0)) });
    let s = newGame(g, opts);
    const log = [];
    const maxSteps = opts.maxSteps || 20000;
    for (let step = 0; step < maxSteps; step++) {
      if (g.isOver(s)) return { state: s, steps: step, log, over: true, result: g.result(s) };
      const seats = active(g, s);
      if (!seats.length) throw new Error(g.id + ': nobody may act, but the game is not over (seed ' + opts.seed + ', step ' + step + ')');
      const seat = pickRng.pick(seats);
      const moves = legalMoves(g, s, seat);
      if (!moves.length) throw new Error(g.id + ': seat ' + seat + ' may act but has no legal move (seed ' + opts.seed + ', step ' + step + ')');
      const mv = fill(opts.choose ? opts.choose(s, seat, moves, pickRng) : pickRng.pick(moves), pickRng);
      const r = apply(g, s, seat, mv);
      if (!r.ok) throw new Error(g.id + ': a legal move was refused: ' + JSON.stringify(mv) + ' → ' + r.error + ' (seed ' + opts.seed + ', step ' + step + ')');
      if (opts.check) opts.check(r.state, mv, seat);
      log.push({ seat, mv });
      s = r.state;
    }
    throw new Error(g.id + ': the game did not end within ' + maxSteps + ' moves (seed ' + opts.seed + ')');
  }

  // ---------------- undo and redo ----------------
  // History keeps every distinct state the game has been in (as the saved text the game writes), oldest first.
  // The game tells it, for a saved text: info(text) -> { game, turn, humans, over }   (game: changes when a new game starts;
  // turn: the seat whose decision it is, or -1; humans: the seats people play; itself: true where the table makes the next move by itself), same(a, b) -> only screen details differ,
  // and stops(a, b) -> the step from a to b is not to be taken back in fair play: true or 'shown' (it showed something new), 'played'
  // (somebody else made it) or the words that say why.
  //   Fair play (the default): take back your own actions in your own turn, as long as nobody else has acted since and
  //   nothing hidden was shown. Playtest: step back (and forward again) through everything, skipping computer moves.
  class History {
    constructor(o) {
      this.info = o.info; this.same = o.same || ((a, b) => a === b); this.stops = o.stops || (() => false);
      this.max = o.max || 400;
      this.items = []; this.at = -1;
    }
    clear() { this.items = []; this.at = -1; }
    get current() { return this.at >= 0 ? this.items[this.at] : null; }
    // A save was written. Returns 'new' (a new state), 'same' (only screen details changed) or 'reset' (a new game).
    observe(text) {
      if (text === null || text === undefined) return 'none';
      const inf = this.info(text);
      if (!inf) return 'none';
      const cur = this.current;
      if (cur && cur.info.game !== inf.game) { this.items = [{ text, info: inf }]; this.at = 0; return 'reset'; }
      if (cur && this.same(cur.text, text)) { cur.text = text; cur.info = inf; return 'same'; }
      this.items = this.items.slice(0, this.at + 1);
      this.items.push({ text, info: inf });
      if (this.items.length > this.max) this.items.splice(0, this.items.length - this.max);
      this.at = this.items.length - 1;
      return cur ? 'new' : 'reset';
    }
    // Where Undo would go: { j: an index, or -1; why: why there is none }. mine(seat): is that seat played by a person on this device?
    // A state the table goes on from by itself (info.itself) is no place to go back to, for it would only go on again: Undo goes back past it, to where somebody chose.
    back(mode, mine) {
      const it = this.items, isMine = seat => seat >= 0 && mine(seat), no = why => ({ j: -1, why });
      if (this.at <= 0) return no('Nothing to undo yet.');
      for (let j = this.at - 1; j >= 0; j--) {
        const q = it[j].info;
        // fair play: every step on the way back was made on this device, and none of them showed anything hidden
        if (mode !== 'playtest' && (!isMine(q.turn) || q.over)) return no(isMine(q.turn) ? '' : 'Someone else has played since your last move.');
        const stop = this.stops(it[j].text, it[j + 1].text);
        if (mode !== 'playtest' && stop) return no(stop === true || stop === 'shown' ? 'Your last move showed something new, so it stands. (Playtest mode can undo anything.)' : stop === 'played' ? 'Someone else has played since your last move.' : String(stop));
        if (stop === 'played') continue;          // (a computer player's choice: it would only make it again)
        if (isMine(q.turn) && !q.over && !q.itself) return { j, why: '' };
      }
      return no(mode === 'playtest' ? 'Nothing of yours to undo.' : 'Nothing to undo yet.');
    }
    undoTarget(mode, mine) { return this.back(mode, mine).j; }
    why(mode, mine) { return this.back(mode, mine).why; }          // (shown under the greyed button)
    undo(mode, mine) { const j = this.undoTarget(mode, mine); if (j < 0) return null; this.at = j; return this.items[j].text; }
    canRedo() { return this.at >= 0 && this.at < this.items.length - 1; }
    redo() { if (!this.canRedo()) return null; this.at++; return this.items[this.at].text; }
    // the next state after the current one, skipping computer moves (Playtest's Redo puts you back where you can act again)
    redoTarget(mine) { for (let j = this.at + 1; j < this.items.length; j++) if ((this.items[j].info.turn >= 0 && mine(this.items[j].info.turn) && !this.items[j].info.itself) || this.items[j].info.over || j === this.items.length - 1) return j; return -1; }
    redoTo(mine) { const j = this.redoTarget(mine); if (j < 0) return null; this.at = j; return this.items[j].text; }
  }

  // for undoStops: TL.changed(s => [what is seen of s]) says whether any of it is different after a step
  const changed = seen => (a, b) => JSON.stringify(seen(a)) !== JSON.stringify(seen(b));

  Object.assign(TL, { changed, version: '2.0.0-pilot', SEAT_COLOURS, MAX_SEATS, rngNext, random, mulberry32, seedFrom, clone, defineGame, newGame, active, apply, illegal, legalMoves, playRandom, History, setTimer, clearTimer, timeLeft, advance, view, fill, replay, recordMove });
  if (typeof module !== 'undefined' && module.exports) module.exports = TL;
})(typeof window !== 'undefined' ? window : globalThis);
