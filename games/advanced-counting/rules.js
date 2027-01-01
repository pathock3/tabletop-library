/* Advanced Counting: the rules. It started as the original game's script and is this game's own file now, so change it here. */
const Engine = (() => {
  const D = GAME_DATA;

  // ---------- levels ----------
  const levels = D.levels.map((l, index) => ({ index, id: l.id, rows: l.rows, cols: l.cols, count: l.rows * l.cols }));
  const levelCount = () => levels.length;
  function level(i) { if (!Number.isInteger(i) || i < 0 || i >= levels.length) throw new Error('no such level ' + i); return levels[i]; }
  const nameOf = l => l.rows + '×' + l.cols;          // what a level is called: its grid
  const levelIndexOf = id => levels.findIndex(l => l.id === id);

  // ---------- seeded shuffle ----------
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(list, rng) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // The numbers 1..count in a fresh random order; position p holds layout[p].
  function deal(levelIndex, rng) {
    const n = level(levelIndex).count;
    return shuffle(Array.from({ length: n }, (_, i) => i + 1), rng);
  }

  // ---------- the round ----------
  // There is no separate "attempt" mode to switch on.  phase 'study': nobody is counting — cards can be turned up and down freely
  // (practise 10, 11, 12 by turning just those down).  The moment EVERY card is face down, the next tap begins an attempt
  // (phase 'recall'): tap 1, 2, 3… in order.  A wrong tap counts a mistake and turns everything face up again.  Completing the
  // sequence finishes the level ('done') — however the cards came to be face down.
  // The clock is the sum of the spans in which it ran; `now` is always passed in (milliseconds).
  function newRound({ levelIndex, practice = false, seed = 1, rng, layout, now = 0 }) {
    const def = level(levelIndex);
    const lay = layout ? layout.slice() : deal(levelIndex, rng || mulberry32(seed));
    if (lay.length !== def.count) throw new Error('layout does not fit the level');
    return {
      levelIndex, def, practice: !!practice, seed, layout: lay,
      faceUp: lay.map(() => true),
      phase: 'study', next: 1, mistakes: 0, tries: 1,
      acc: 0, since: practice ? null : now, timeMs: null,       // a practice clock starts at Start; a climb clock when the level is dealt
      paused: false,
    };
  }
  const running = r => r.since !== null && !r.paused && r.phase !== 'done';
  function elapsed(r, now) {
    if (r.phase === 'done') return r.timeMs;
    return r.acc + (running(r) ? Math.max(0, now - r.since) : 0);
  }
  function pause(r, now) { if (r.phase === 'done' || r.paused) return; if (r.since !== null) r.acc += Math.max(0, now - r.since); r.paused = true; r.since = r.since === null ? null : now; }
  function resume(r, now) { if (r.phase === 'done' || !r.paused) return; r.paused = false; if (r.since !== null) r.since = now; }
  const isRunning = r => running(r);

  const allDown = r => r.faceUp.every(f => !f);
  // Which label the primary button wears right now (null: nothing to do — everything is already face down, or you are counting).
  function primaryLabel(r) { return r.phase === 'study' && !allDown(r) ? (r.practice ? D.texts.start : D.texts.flip) : null; }

  // The primary button: turn every card face down.  (That alone starts nothing: the first tap on a card does.)
  function flip(r, now) {
    if (r.phase !== 'study' || allDown(r)) return false;
    r.faceUp = r.faceUp.map(() => false);
    return true;
  }

  // A tap on the card at position `pos`.  Returns what happened.
  function tapCard(r, pos, now) {
    if (r.phase === 'done' || !Number.isInteger(pos) || pos < 0 || pos >= r.layout.length) return { type: 'ignored' };
    if (r.phase === 'study') {
      if (!allDown(r)) {
        r.faceUp[pos] = !r.faceUp[pos];                         // free card flips: turn cards down and up to test yourself
        return { type: 'toggle', pos, up: r.faceUp[pos] };
      }
      r.phase = 'recall'; r.next = 1;                           // everything is face down: this tap begins an attempt (nothing says so)
      if (r.practice && r.since === null) r.since = now;        // a practice clock starts with the attempt
    }
    if (r.faceUp[pos]) return { type: 'ignored' };              // already turned over correctly
    const number = r.layout[pos];
    if (number === r.next) {
      r.faceUp[pos] = true; r.next++;
      if (r.next > r.def.count) {
        const ms = elapsed(r, now);
        r.phase = 'done'; r.timeMs = roundTime(ms);
        return { type: 'complete', pos, number, result: result(r) };
      }
      return { type: 'correct', pos, number };
    }
    r.mistakes++; r.tries++;                                    // wrong: the identical layout comes back face up
    r.faceUp = r.faceUp.map(() => true);
    r.phase = 'study'; r.next = 1;
    return { type: 'wrong', pos, number };
  }
  const roundTime = ms => Math.round(ms / D.time.resolutionMs) * D.time.resolutionMs;
  function result(r) {
    return { levelIndex: r.levelIndex, levelId: r.def.id, mistakes: r.mistakes, timeMs: r.timeMs, tries: r.tries, practice: r.practice };
  }

  // ---------- time ----------
  // 7.3s  /  1:05.3  /  1:02:05
  function formatTime(ms) {
    const tenths = Math.max(0, Math.round(ms / 100));
    const s = Math.floor(tenths / 10), t = tenths % 10;
    if (s < 60) return s + '.' + t + 's';
    const m = Math.floor(s / 60), sec = s % 60;
    if (m < 60) return m + ':' + String(sec).padStart(2, '0') + '.' + t;
    return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
  }

  // ---------- layout of the cards on the screen ----------
  const gapFor = (rows, cols) => { const big = Math.max(rows, cols); for (const [upTo, gap] of D.layout.gaps) if (big <= upTo) return gap; return D.layout.gaps[D.layout.gaps.length - 1][1]; };
  // The biggest cards (and the gap between them) that fit a rows x cols grid into width x height.
  function fitCards(rows, cols, width, height) {
    const L = D.layout, gap = gapFor(rows, cols);
    const cw = (width - gap * (cols - 1)) / cols, ch = (height - gap * (rows - 1)) / rows;
    const w = Math.max(1, Math.min(cw, L.maxCardWidth, ch * L.aspectWide));
    const h = Math.max(1, Math.min(ch, w / L.aspectTall));
    return { w: Math.floor(w), h: Math.floor(h), gap, big: Math.floor(w) >= L.bigCardWidth };
  }
  // Delay (ms) before each card turns, spreading outward from card `origin` like a ripple.  The whole wave never exceeds maxMs.
  function waveDelays(rows, cols, origin, step = D.ui.staggerStepMs, maxMs = D.ui.staggerMaxMs) {
    const or = Math.floor(origin / cols), oc = origin % cols;
    const dist = Array.from({ length: rows * cols }, (_, p) => Math.abs(Math.floor(p / cols) - or) + Math.abs((p % cols) - oc));
    const far = Math.max(...dist, 1), each = Math.min(step, maxMs / far);
    return dist.map(d => Math.round(d * each));
  }
  // The chime for card k of n: how many semitones above the base note, climbing across the level.
  function chimeSemitones(k, n) {
    const sc = D.chime.scale, last = sc.length - 1;
    const idx = n <= 1 ? 0 : Math.floor(((k - 1) / (n - 1)) * last + 1e-9);
    return sc[Math.min(last, Math.max(0, idx))];
  }

  // ---------- records ----------
  // One person's: the highest level completed, and each level's best. (Who is playing is the library's: engine/profiles.js.)
  const Records = (() => {
    const blank = () => ({ v: 1, highest: null, levels: {} });
    const highestIndex = p => (p.highest ? levelIndexOf(p.highest) : -1);
    // The highest level unlocked: the lowest level above the highest one beaten, whatever the last run was.
    // Nothing beaten yet: null (only 2×2 is open). Everything beaten: the top level.
    const continueIndex = p => { const hi = highestIndex(p); return hi < 0 ? null : Math.min(hi + 1, levels.length - 1); };
    // A finished climb level updates the records and says which ones are new.  Practice never does.
    function applyResult(p, res) {
      const badges = { level: false, mistakes: false, time: false };
      if (res.practice) return { badges, saved: false };
      const prev = highestIndex(p), old = p.levels[res.levelId];
      badges.level = res.levelIndex > prev;
      if (old) {
        badges.mistakes = res.mistakes < old.mistakes;
        badges.time = res.timeMs < old.timeMs;
        old.mistakes = Math.min(old.mistakes, res.mistakes);
        old.timeMs = Math.min(old.timeMs, res.timeMs);
      } else p.levels[res.levelId] = { mistakes: res.mistakes, timeMs: res.timeMs };
      if (badges.level) p.highest = res.levelId;
      return { badges, saved: true };
    }
    const recordsFor = (p, i) => p.levels[levels[i].id] || null;
    const serialize = p => JSON.stringify(p);
    // Reads whatever was stored; anything damaged is dropped, never trusted.
    function restore(raw) {
      let q = raw; const p = blank();
      if (typeof raw === 'string') { try { q = JSON.parse(raw); } catch (e) { return p; } }
      if (!q || typeof q !== 'object') return p;
      if (q.levels && typeof q.levels === 'object') for (const id of levels.map(L => L.id).concat(D.pastLevels)) {
        const r = q.levels[id];
        if (r && Number.isFinite(r.mistakes) && Number.isFinite(r.timeMs) && r.mistakes >= 0 && r.timeMs >= 0) p.levels[id] = { mistakes: Math.floor(r.mistakes), timeMs: Math.floor(r.timeMs) };
      }
      let hi = typeof q.highest === 'string' ? levelIndexOf(q.highest) : -1;
      for (const L of levels) if (p.levels[L.id] && L.index > hi) hi = L.index;     // a level with a record has been completed
      if (D.pastLevels.some(id => q.highest === id || p.levels[id])) hi = levels.length - 1;          // (finished a level that is gone: every level there is)
      p.highest = hi >= 0 ? levels[hi].id : null;
      return p;
    }
    return { applyResult, recordsFor, highestIndex, continueIndex, serialize, restore };
  })();

  return { levels, nameOf, levelCount, level, levelIndexOf, mulberry32, shuffle, deal, newRound, elapsed, pause, resume, isRunning, primaryLabel, flip, tapCard, result,
           formatTime, fitCards, waveDelays, chimeSemitones, gapFor, Records };
})();
