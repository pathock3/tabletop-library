/* =====================================================================
   Memorize Pi: the rules (no screen, no clock). It never checks an answer: the player says when they made a mistake.
   A state is one visit to a row, or one Gauntlet. progress (rows cleared, best run) comes in with it and goes out changed.
     row:       { mode, row, up: [10], live, phase: 'play' | 'cleared', was, last, missed, seen, progress }
                live: this attempt can still clear the row    was: the row was cleared before this attempt
                last: the card flipped last, missed: the one flipped just before I messed up (null: none)
                seen: a card has been up since the row was opened
     gauntlet:  { mode, n, phase: 'run' | 'party' | 'over', result, before, progress }      n: cards flipped
   ===================================================================== */
const Engine = (() => {
  const D = GAME_DATA, PER = D.perRow, ROWS = D.rows.length, ALL = D.digits.length;
  const down = () => Array(PER).fill(0);
  function cleanProgress(x) {
    const p = x && typeof x === 'object' ? x : {}, b = p.best;
    return { rows: Array.from({ length: ROWS }, (_, i) => (Array.isArray(p.rows) && p.rows[i] ? 1 : 0)), best: Number.isInteger(b) && b >= 0 && b <= ALL ? b : null };
  }
  const cleared = p => p.rows.filter(Boolean).length;
  // the first row not cleared yet; all cleared: row 1
  const firstOpen = p => Math.max(0, p.rows.indexOf(0));
  function open(s, row) { s.row = row; s.up = down(); s.live = true; s.phase = 'play'; s.was = s.progress.rows[row]; s.last = s.missed = null; s.seen = 0; }
  function start(s) { s.n = 0; s.phase = 'run'; s.result = null; s.before = s.progress.best; }
  function newState(o) {
    const s = { mode: o.mode === 'gauntlet' ? 'gauntlet' : 'row', progress: cleanProgress(o.progress) };
    if (s.mode === 'gauntlet') start(s); else open(s, Number.isInteger(o.row) && o.row >= 0 && o.row < ROWS ? o.row : firstOpen(s.progress));
    return s;
  }
  function record(s, result) { s.result = result; s.progress.best = s.before === null ? result : Math.max(s.before, result); }

  // the digit a Gauntlet ended on (from 0), or -1: Stop and all 100 miss nothing
  const missedAt = s => (s.mode === 'gauntlet' && s.phase === 'over' && s.result === s.n - 1 ? s.n - 1 : -1);

  const row = {
    flip(s, i) {
      if (s.phase !== 'play') return 'cleared'; if (!(i in s.up)) return 'no such card';
      s.up[i] = s.up[i] ? 0 : 1; s.seen = 1; s.last = s.up[i] ? i : null;
      if (s.live && s.up.every(Boolean)) { s.phase = 'cleared'; s.progress.rows[s.row] = 1; }
    },
    up(s) { if (s.phase !== 'play') return 'cleared'; s.live = false; s.seen = 1; s.up = s.up.map(() => 1); s.last = null; },
    down(s) { if (s.phase !== 'play') return 'cleared'; s.live = true; s.up = down(); s.was = s.progress.rows[s.row]; s.last = s.missed = null; },
    // the cards stay as they are, and the last one flipped is the one they missed; during the celebration it takes the clear back (never one from before)
    miss(s) { if (!s.live) return 'no attempt'; if (s.phase === 'cleared') s.progress.rows[s.row] = s.was; s.phase = 'play'; s.live = false; s.missed = Number.isInteger(s.last) ? s.last : null; },
    next(s) { if (s.phase !== 'cleared') return 'not cleared'; if (s.row + 1 >= ROWS) return 'the last row'; open(s, s.row + 1); },
  };
  const gauntlet = {
    flip(s) { if (s.phase !== 'run') return 'over'; s.n++; if (s.n === ALL) { s.phase = 'party'; record(s, ALL); } },
    // the last card flipped is the one they missed
    miss(s) { if (s.phase === 'over' || !s.n) return 'nothing to miss'; record(s, s.n - 1); s.phase = 'over'; },
    stop(s) { if (s.phase !== 'run' || !s.n) return 'nothing to stop'; record(s, s.n); s.phase = 'over'; },
    finish(s) { if (s.phase !== 'party') return 'not finished'; s.phase = 'over'; },
    again(s) { if (s.phase !== 'over') return 'not over'; start(s); },
    // from a run that ended with a miss straight to the row of the missed digit
    practice(s) { const i = missedAt(s); if (i < 0) return 'nothing missed'; for (const k of ['n', 'result', 'before']) delete s[k]; s.mode = 'row'; open(s, Math.floor(i / PER)); },
  };
  // what to do next in a row, for its bright button: a row never cleared and not looked at yet is studied first ('up'); after studying or a miss
  // the cards go down for a try ('down'); during a try the cards are what to tap (null)
  const nextStep = s => (s.phase !== 'play' ? null : !s.live ? 'down' : s.progress.rows[s.row] || s.seen ? null : 'up');
  // every row is cleared, and this one was the last of them
  const allCleared = s => s.mode === 'row' && s.phase === 'cleared' && !s.was && cleared(s.progress) === ROWS;
  const move = (s, name, arg) => { const f = (s.mode === 'gauntlet' ? gauntlet : row)[name]; return f ? f(s, arg) : 'no such move'; };
  return { ROWS, PER, ALL, newState, move, cleanProgress, cleared, firstOpen, allCleared, missedAt, nextStep };
})();
