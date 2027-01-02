/* =====================================================================
   TL BOTS: computer players.  Choosing a move has no DOM (the tests use it); the driver runs bots at a human pace.
   TL.bots.choose(Game, s, seat, level, random) -> a legal move
     level 'easy' | 'medium' | 'hard', or one of the five of modules/rivals.js. The game's own bots come first: Game.bots[level](view, seat, moves, random, ctx)
     (a bot sees only its own view: Game.viewFor(s, seat)). Without them:
       easy    a random legal move (but never 'resign'-style moves a game marks ui.last)
       medium  the best move by Game.score(s, seat) one move ahead, with some randomness
       hard    the best move by Game.score one move ahead, looking at the best answer when the next mover is someone
               else (up to 40 moves wide); without Game.score both play like easy
   Fair play: a computer player never uses what it may not see. Medium and Hard judge moves on guesses: copies of
   the game where every piece hidden from that seat (other hands, face-down piles) is shuffled among the hidden places,
   hidden roles are shuffled among the seats that hide them, and the random generator is replaced, so a look-ahead
   cannot learn the order of a deck or a coming roll (TL.bots.guess). Medium averages 3 guesses, Hard 8.
   TL.bots.Driver: used by app.js. schedule(fn) runs fn after a think-time that depends on the level and o.speed,
   pause() / resume() (while a menu or a cover is open), cancel().  Real-time games call it again and again.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const LEVELS = ['easy', 'medium', 'hard'];
  const like = level => (TL.rivals && TL.rivals.LIKE[level]) || level;          // (the five levels, for a game with no computer players of its own)
  const THINK = { easy: [700, 1200], medium: [600, 1000], hard: [500, 900] };       // milliseconds, turn-based

  function after(g, s, seat, mv) { const r = TL.apply(g, s, seat, mv); return r.ok ? r.state : null; }
  function scoreAfter(g, s, seat, mv, deep) {
    const t = after(g, s, seat, mv); if (!t) return -Infinity;
    if (g.isOver(t)) { const r = g.result(t) || {}; if (r.winner === seat || (Array.isArray(r.winners) && r.winners.includes(seat))) return 1e9; if (r.winner !== undefined || r.winners) return -1e9; }
    let v = g.score(t, seat);
    if (deep) {
      const next = TL.active(g, t).find(x => x !== seat);
      if (next !== undefined) {
        const replies = TL.legalMoves(g, t, next).slice(0, 40);
        let worst = Infinity;
        for (const r of replies) { const u = after(g, t, next, r); if (u) worst = Math.min(worst, g.score(u, seat)); }
        if (worst < Infinity) v = (v + 2 * worst) / 3;
      }
    }
    return v;
  }
  // one guess at the hidden part of the game, made only from what this seat can see (and the list of what is unseen)
  function guess(g, s, seat, random) {
    const t = g.copy(s);
    if (t && t.zones && TL.zones) {
      const slots = [], pool = [];
      for (const [n, z] of Object.entries(t.zones)) z.items.forEach((p, i) => { if (!TL.zones.visible(s, p, seat)) { slots.push([n, i]); pool.push(p); } });
      pool.sort(); random.shuffle(pool);
      slots.forEach(([n, i], k) => { t.zones[n].items[i] = pool[k]; });
      for (const z of Object.values(t.zones)) { z.seen = {}; if (z.cells) { /* a hidden piece keeps the place it lies on */ } }
    }
    if (t && t.roles && t.roles.hidden) {
      const hid = Object.keys(t.roles.of).map(Number).filter(k => k !== seat && !t.roles.shown.includes(k));
      const rs = hid.map(k => t.roles.of[k]).sort(); random.shuffle(rs); hid.forEach((k, i) => { t.roles.of[k] = rs[i]; });
    }
    if (t && t.secrets) for (const x of Object.values(t.secrets)) if (!x.revealed) for (const k of Object.keys(x.choices)) if (Number(k) !== seat) delete x.choices[k];
    if (t && 'rng' in t) t.rng = Math.floor(random.next() * 4294967295) >>> 0;
    return t;
  }
  function choose(g, s, seat, asked = 'easy', random = TL.random({ rng: 1 })) {
    const level = like(asked);
    let moves = TL.legalMoves(g, s, seat);
    if (!moves.length) return null;
    // a move that leaves a choice of pieces becomes a few concrete choices to compare
    moves = [].concat(...moves.map(m => (m.ui && Array.isArray(m.ui.select) ? [...Array(level === 'easy' ? 1 : 6)].map(() => TL.fill(m, random)) : [m])));
    // an offer builder move becomes the offers this seat would gain from (modules/trade.js); none: it is left out
    if (TL.trade) moves = [].concat(...moves.map(m => {
      if (!(m.ui && m.ui.trade)) return [m];
      const u = m.ui.trade;
      const others = u.with || s.order || [...Array(s.seats || 0).keys()];
      if (u.counter !== undefined) { const of = (s.trades && s.trades.list || []).find(x => x.id === u.counter); if (!of) return [];
        return TL.trade.ideas(s, seat, g, { with: [of.from], tokens: u.tokens }).slice(0, 2).map(x => Object.assign({}, m, { args: Object.assign({}, m.args, { to: x.to, give: x.give, get: x.get, reply: u.counter }) })); }
      return TL.trade.ideas(s, seat, g, { with: others.filter(i => i !== seat), tokens: u.tokens }).slice(0, level === 'easy' ? 1 : 3).map(x => Object.assign({}, m, { args: Object.assign({}, m.args, { to: x.to, give: x.give, get: x.get }) }));
    }));
    // answering an offer: say yes to one that gains, no to one that loses (Easy answers at random)
    if (TL.trade && level !== 'easy' && s.trades) {
      const isYes = m => (m.ui.answer ? m.ui.answer === 'accept' : /accept|yes|take/i.test(m.ui.button || m.move)), isNo = m => (m.ui.answer ? m.ui.answer === 'decline' : /decline|no\b|refuse/i.test(m.ui.button || m.move));
      moves = moves.filter(m => { if (!(m.ui && m.ui.offer !== undefined)) return true; const of = s.trades.list.find(x => x.id === m.ui.offer); if (!of) return true; const good = TL.trade.gain(s, of, seat, g) > 0; return good ? !isNo(m) : !isYes(m); });
      if (!moves.length) return null;
    }
    const own = g.bots && (g.bots[asked] || g.bots[level] || (level === 'hard' && g.bots.medium) || g.bots.easy);
    if (own) { const mv = own(g.viewFor(s, seat), seat, moves, random, { game: g, level: asked }); if (mv) return TL.fill(mv, random); }
    const calm = moves.filter(m => !(m.ui && m.ui.last));
    if (calm.length) moves = calm;
    if (!g.score || level === 'easy') return random.pick(moves);
    const n = level === 'hard' ? 8 : 3, guesses = [...Array(n)].map(() => guess(g, s, seat, random));
    // a move judged on every guess where it can be made (one a guess refuses counts as nothing learned)
    const scored = moves.map(m => { let v = 0, k = 0; for (const t of guesses) { const x = scoreAfter(g, t, seat, m, level === 'hard'); if (Number.isFinite(x) || Math.abs(x) === 1e9) { v += x; k++; } }
      return { m, v: (k ? v / k : -1e8) + (level === 'medium' ? random.next() * 0.75 : random.next() * 1e-6) }; });
    scored.sort((a, b) => b.v - a.v);
    return scored[0].m;
  }

  class Driver {
    constructor(o = {}) { this.speed = o.speed || 1; this.timer = null; this.paused = false; this.pending = null; this.random = o.random || Math.random; }
    think(level) { const [lo, hi] = THINK[level] || THINK[like(level)] || THINK.easy; return (lo + this.random() * (hi - lo)) / this.speed; }
    // least: no touch makes it move sooner than this (what it did last has to be seen). fast: it goes so many times as fast already
    schedule(fn, level, ms, least, fast = 1) {
      this.cancel();
      this.pending = { fn, level, ms: ms === undefined ? this.think(level) : ms, least: least || 0, fast };
      if (fast > 1) this.pending.ms = Math.max(this.pending.ms / fast, Math.min(this.pending.ms, this.pending.least));
      if (!this.paused) this.arm();
    }
    arm() { const p = this.pending; if (!p) return; p.at = Date.now(); this.timer = setTimeout(() => { this.timer = null; const f = this.pending && this.pending.fn; this.pending = null; if (f) f(); }, p.ms); }
    now() { if (!this.timer || this.paused) return false; clearTimeout(this.timer); this.timer = null; const p = this.pending, gone = p ? Date.now() - p.at : 0; if (p && p.least > gone) { p.ms = Math.min(p.least, p.ms) - gone; p.least -= gone; this.arm(); return true; } const f = this.pending && this.pending.fn; this.pending = null; if (f) f(); return true; }          // (no more thinking)
    // what is left of its wait goes so many times as fast
    faster(x) { const p = this.pending; if (!this.timer || this.paused || !p || p.fast >= x) return; clearTimeout(this.timer); const gone = Date.now() - p.at; p.ms = Math.max(0, Math.min(p.ms - gone, Math.max((p.ms - gone) / x, p.least - gone))); p.least = Math.max(0, p.least - gone); p.fast = x; this.arm(); }
    pause() { this.paused = true; if (this.timer) { clearTimeout(this.timer); this.timer = null; } }
    resume() { this.paused = false; if (this.pending && !this.timer) this.arm(); }
    cancel() { if (this.timer) clearTimeout(this.timer); this.timer = null; this.pending = null; }
    get busy() { return !!this.pending; }
  }

  TL.bots = { LEVELS, THINK, choose, guess, Driver };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.bots;
})(typeof window !== 'undefined' ? window : globalThis);
