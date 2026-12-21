/* =====================================================================
   TL BOTS: computer players.  Choosing a move has no DOM (the tests use it); the driver runs bots at a human pace.
   TL.bots.choose(Game, s, seat, level, random) -> a legal move
     level 'easy' | 'medium' | 'hard'. The game's own bots come first: Game.bots[level](view, seat, moves, random, ctx)
     (a bot sees only its own view: Game.viewFor(s, seat)). Without them:
       easy    a random legal move (but never 'resign'-style moves a game marks ui.last)
       medium  the best move by Game.score(s, seat) one move ahead, with some randomness
       hard    the best move by Game.score one move ahead, looking at the best answer when the next mover is someone
               else (up to 40 moves wide); without Game.score both play like easy
   TL.bots.Driver: used by app.js. schedule(fn) runs fn after a think-time that depends on the level and o.speed,
   pause() / resume() (while a menu or a cover is open), cancel().  Real-time games call it again and again.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const LEVELS = ['easy', 'medium', 'hard'];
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
  function choose(g, s, seat, level = 'easy', random = TL.random({ rng: 1 })) {
    let moves = TL.legalMoves(g, s, seat);
    if (!moves.length) return null;
    const own = g.bots && (g.bots[level] || (level === 'hard' && g.bots.medium) || g.bots.easy);
    if (own) { const mv = own(g.viewFor(s, seat), seat, moves, random, { game: g, level }); if (mv) return mv; }
    const calm = moves.filter(m => !(m.ui && m.ui.last));
    if (calm.length) moves = calm;
    if (!g.score || level === 'easy') return random.pick(moves);
    const scored = moves.map(m => ({ m, v: scoreAfter(g, s, seat, m, level === 'hard') + (level === 'medium' ? random.next() * 0.75 : random.next() * 1e-6) }));
    scored.sort((a, b) => b.v - a.v);
    return scored[0].m;
  }

  class Driver {
    constructor(o = {}) { this.speed = o.speed || 1; this.timer = null; this.paused = false; this.pending = null; this.random = o.random || Math.random; }
    think(level) { const [lo, hi] = THINK[level] || THINK.easy; return (lo + this.random() * (hi - lo)) / this.speed; }
    schedule(fn, level, ms) {
      this.cancel();
      this.pending = { fn, level, ms: ms === undefined ? this.think(level) : ms };
      if (!this.paused) this.arm();
    }
    arm() { const p = this.pending; if (!p) return; this.timer = setTimeout(() => { this.timer = null; const f = this.pending && this.pending.fn; this.pending = null; if (f) f(); }, p.ms); }
    pause() { this.paused = true; if (this.timer) { clearTimeout(this.timer); this.timer = null; } }
    resume() { this.paused = false; if (this.pending && !this.timer) this.arm(); }
    cancel() { if (this.timer) clearTimeout(this.timer); this.timer = null; this.pending = null; }
    get busy() { return !!this.pending; }
  }

  TL.bots = { LEVELS, THINK, choose, Driver };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.bots;
})(typeof window !== 'undefined' ? window : globalThis);
