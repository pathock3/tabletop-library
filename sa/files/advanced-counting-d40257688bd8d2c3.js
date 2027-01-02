/* ==== games/advanced-counting/data.js ==== */
/* Advanced Counting: the cards and every number of the rules. It started as the original game's script and is this game's own file now, so change it here. */
const GAME_DATA = {
  title: 'Advanced Counting',

  // ---- LEVELS: 2×2 to 7×7, the grid grows by one row or column at a time, square whenever possible. Cards are numbered 1..rows x cols.
  // A level is called by its grid; the letter is only its name in the saved records, so it stays. ----
  levels: [
    { id: 'A', rows: 2, cols: 2 }, { id: 'B', rows: 2, cols: 3 }, { id: 'C', rows: 3, cols: 3 }, { id: 'D', rows: 3, cols: 4 },
    { id: 'E', rows: 4, cols: 4 }, { id: 'F', rows: 4, cols: 5 }, { id: 'G', rows: 5, cols: 5 }, { id: 'H', rows: 5, cols: 6 },
    { id: 'I', rows: 6, cols: 6 }, { id: 'J', rows: 6, cols: 7 }, { id: 'K', rows: 7, cols: 7 },
  ],
  pastLevels: ['L', 'M'],      // 7×8 and 8×8, gone since December 31, 2026: whoever finished one has every level, and its record stays in the save

  // ---- RECORDS ----
  time: { resolutionMs: 100 }, // times are kept to a tenth of a second, so a record is always visibly better

  // ---- SIZES FROM THE BUILD SPEC (px) AND TIMINGS (ms) ----
  ui: {
    menuButtonHeight: 58,      // the main menu's buttons, all alike
    smallPhoneMaxWidth: 430,   // "small phone": a screen this narrow ...
    smallPhoneMaxHeight: 520,  // ... or this short (landscape phones)
    flipMs: 440,               // one card turning over
    staggerStepMs: 55,         // delay between neighbouring cards in a wave of flips
    staggerMaxMs: 650,         // ... but a whole wave never takes longer than this
    shakeMs: 380,              // the table shudders on a wrong tap
    resultsDelayMs: 480,       // the results sheet fades in after the last card has turned (in theme.js); its button answers as soon as it shows, not before
    boardPadding: 4,           // space kept free around the cards
  },

  // ---- CARD GEOMETRY: the cards fill the space they are given ----
  layout: {
    aspectTall: 0.64,          // card width / height when the space is narrow (cards are as tall as they can be)
    aspectWide: 0.8,           // ... and no wider than this when the space is short
    maxCardWidth: 180,         // even 2×2 does not get silly big
    bigCardWidth: 56,          // cards this wide also show a small index in two corners
    gaps: [[3, 14], [5, 10], [6, 8], [7, 6]],   // [largest side of the grid, gap in px]
  },

  // ---- TEXTS ----
  texts: {
    tagline: 'How high can you count?',
    flip: 'Flip', start: 'Start', play: 'Play', pickLevel: 'Choose a level', inProgress: 'In progress',
    settings: 'Settings', soundLabel: 'Sound', highScores: 'High scores', howToPlay: 'How to play',
    menu: 'Menu', mainMenu: 'Main menu',
    best: 'Best', nextLevel: 'Next level', again: 'Again', mainMenu: 'Main menu', newRecord: 'NEW RECORD!',
    columns: ['LEVEL', 'MISTAKES', 'TIME'],
    scoreColumns: ['LEVEL', 'BEST TIME', 'MISTAKES'],
    practice: 'Practice', highScoresTitle: 'High scores', noRecord: '—',
    done: 'Done',
    rulesTitle: 'How to play',
    steps: [
      { cards: [3, 1, 4, 2], down: [], title: 'Look', note: 'Study the cards.' },
      { cards: [3, 1, 4, 2], down: [0, 1, 2, 3], title: 'Flip', note: 'Turn them face down.' },
      { cards: [3, 1, 4, 2], down: [0, 2], title: 'Count', note: 'Tap 1, 2, 3 … in order.' },
    ],
    rulesLines: [
      'Wrong tap? The same cards come back face up, in the same places. Look again and retry.',
      'Finish a level to climb to the next, from 2×2 up to 7×7. How high can you count?',
    ],
    finePrintTitle: 'Fine print',
    finePrint: [
      'Levels: 2×2 (cards 1–4), 2×3, 3×3, 3×4, 4×4, 4×5, 5×5, 5×6, 6×6, 6×7 and 7×7 (cards 1–49). Each level is a fresh shuffle.',
      'The Flip button turns every card face down. There is no attempt switch: whenever every card is face down, your next tap begins counting — tap 1, 2, 3… in order. A correct tap leaves the card face up. A wrong tap counts one mistake and turns every card face up again, on the identical layout. Only finishing a level deals a new layout. Turning every card down by hand and then counting them in order counts too.',
      'The clock starts when a level is dealt (your tap on Play, a level, Next level or Again) and stops on the last correct tap, so it includes studying and every retry. It is not shown during play, and it never runs while a results sheet is up.',
      'The climb: Play lists the levels, and you start at any you have unlocked. After each level the results wait for your tap on Next level; the next level’s clock starts on that tap. After 7×7 the button reads Main menu. Again deals the level you just finished once more, in a new order, to beat your best; it counts for your records like any other round (practice stays practice). Menu → Main menu leaves the round without asking; finished levels are already saved.',
      '2×2 is always open, and completing a level unlocks the one after it. The first time, Play goes straight to 2×2.',
      'Practising: when some cards are face up, tap any card to turn it face down or face up again — for example turn just 10, 11 and 12 down and test yourself; this costs nothing and works in every round. Practice rounds (tap a level in High scores) are the same, but never change your records or show NEW RECORD!; their button reads Start, and their clock starts with the first counting tap.',
      'Records: highest level completed in the climb, and for each level the best time and the fewest mistakes (kept separately). NEW RECORD! under LEVEL when you complete a level above your previous highest; under MISTAKES or TIME when you beat your earlier best for that level. The first time you complete a level only sets the mark to beat. Times are kept to a tenth of a second and a tie is not a record.',
      'High scores lists all 11 levels with — for levels not yet completed, and a star on your highest level.',
      'The clock also pauses while this Rules panel is open or the page is hidden.',
      'While counting, the Flip button stays out of sight (it has nothing to do); in practice it reads Start whenever the cards are face up. Cards you have turned correctly keep a soft gold edge, and the card you got wrong glows red for a moment; neither says what comes next.',
      'Undo, in the Menu, takes back cards you turned while looking. The Flip button, a tap while counting and a mistake stand.',
      'The results appear as soon as the last card is turned. Times are shown as 7.3s, 1:05.3 or 1:02:05.',
      'A round you leave is kept: it is marked In progress under Play (a practice round goes on from its row in High scores), and its clock waits for you. Starting another round replaces it.',
      'Tapping a card while the Menu is open only closes the Menu. While counting, tapping a card that is already face up does nothing.',
      'Sound is synthesised (no files). Sound can be switched off under Settings on the main menu; it is remembered on this device.',
    ],
  },

  // ---- SOUND ----
  // The chime climbs with the card number: semitones above its lowest note, the whole level spread over them (no thirds: neither glad nor sad)
  chime: { scale: [0, 2, 5, 7, 10, 12, 14, 17, 19, 22] },
};

;
/* ==== games/advanced-counting/rules.js ==== */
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

;
/* ==== games/advanced-counting/pieces.js ==== */
/* =====================================================================
   Advanced Counting: the physical pieces, the way Tabletop Simulator sees them (SPEC 3.8), from the game's own data:
   one deck of number cards, 1 up to the biggest level's count (7 × 7 = 49), cream faces with the number in the middle
   and the indigo back of the screen's cards. Nothing here changes play.
   pieces.csv is the same list in the required columns (id, deck, count, name, back) plus the number.
   ===================================================================== */
const AdvancedCountingPieces = (() => {
  const D = GAME_DATA, C = TL.components;
  const MAX = Math.max(...D.levels.map(l => l.rows * l.cols));
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'number']]
    .concat(Array.from({ length: MAX }, (_, i) => ['card-' + (i + 1), 'numbers', 1, String(i + 1), 'back', i + 1])));
  const components = C.fromRows(TL.csv.components(csv, { name: 'advanced-counting/pieces.csv', columns: { number: 'int' } }), {
    kind: 'card', size: 'mini', face: 'number', extra: r => ({ number: r.number }),
  });
  const faces = {
    number: c => { const [W, H] = C.sizeOf(c);
      return C.svg(c, `<defs><linearGradient id="f" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#fffbee"/><stop offset=".55" stop-color="#f6edd0"/><stop offset="1" stop-color="#ebdfba"/></linearGradient></defs>` +
        `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="3" fill="url(#f)" stroke="#cfc196" stroke-width="1"/>` +
        `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" dominant-baseline="central" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="${c.number > 9 ? W * 0.42 : W * 0.55}" fill="#2a2314">${c.number}</text>`); },
    back: c => { const [W, H] = C.sizeOf(c);
      return C.svg(c, `<defs><radialGradient id="b" cx="30%" cy="20%" r="100%"><stop offset="0" stop-color="#4a50b8"/><stop offset=".45" stop-color="#2b2f86"/><stop offset="1" stop-color="#171a4d"/></radialGradient></defs>` +
        `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="3" fill="url(#b)" stroke="#c9bb90" stroke-width="1"/>` +
        `<rect x="3" y="3" width="${W - 6}" height="${H - 6}" rx="2" fill="none" stroke="#f2d58a" stroke-opacity=".5" stroke-width=".6"/>` +
        `<path d="M${W / 2} ${H / 2 - 6}L${W / 2 + 6} ${H / 2}L${W / 2} ${H / 2 + 6}L${W / 2 - 6} ${H / 2}Z" fill="none" stroke="#f2d58a" stroke-opacity=".7" stroke-width=".8"/>`); },
  };
  const layout = {
    table: [600, 600],
    zones: {
      deck: { kind: 'pile', at: [-220, 0], label: 'Cards' },
      board: { kind: 'grid', at: [40, 0], label: 'The table', face: 'up' },
    },
    setup: [{ deck: 'numbers', zone: 'deck', faceDown: true }],
  };
  return { csv, components, faces, layout };
})();

;
/* ==== games/advanced-counting/theme.js ==== */
/* Advanced Counting: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const AdvancedCountingTheme = String.raw`
.t-root {
  --felt: #0f5a3a; --felt-d: #08301f; --felt-dd: #041a11; --felt-l: #1c7a52;
  --cream: #f7efd8; --cream-d: #e3d6b0; --ink: #1d1a2e; --red: #c43a40;
  --indigo: #2b2f86; --indigo-d: #171a4d; --gold: #e8c46a; --gold-d: #b08a2e;
  --text: #f3ead2; --dim: #a9cdb7;
  --serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Times New Roman", serif;
  --sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif;
  color: var(--text); font-family: var(--sans); background: radial-gradient(ellipse 85% 75% at 50% 42%, #1d7a50 0%, #14583a 38%, #0b3a26 72%, #05200f 100%); }

/* ---------- shared: screens, buttons ---------- */
.t-screen { position: absolute; inset: 0; display: flex; flex-direction: column; animation: fadein .35s ease-out;
  padding: max(14px, env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(18px, env(safe-area-inset-left)); }
@keyframes fadein { 0% { opacity: 0; } 100% { opacity: 1; } }
.btn { height: 58px; width: 100%; border-radius: 16px; font-size: 20px; font-weight: 700; letter-spacing: .3px; color: var(--cream); display: flex; align-items: center; justify-content: center; gap: 8px;
  background: linear-gradient(180deg, rgba(255,255,255,.11), rgba(255,255,255,.02)), rgba(4,36,24,.62); border: 1.5px solid rgba(232,196,106,.55);
  box-shadow: 0 5px 16px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.14); transition: transform .08s, filter .1s; }
.btn:active { transform: scale(.985); filter: brightness(1.25); }
.gold { background: linear-gradient(180deg, #f8e3a0 0%, #e6bd5a 52%, #c4922f 100%); color: #173a27; border: 0; text-shadow: 0 1px 0 rgba(255,255,255,.4);
  box-shadow: 0 6px 0 #86601a, 0 14px 26px rgba(0,0,0,.5), inset 0 2px 0 rgba(255,255,255,.55); }
.gold:active { transform: translateY(5px); filter: none; box-shadow: 0 1px 0 #86601a, 0 5px 12px rgba(0,0,0,.5), inset 0 2px 0 rgba(255,255,255,.55); }

/* ---------- main menu ---------- */
.libback { background: rgba(8,42,28,.72); border-color: #ffd36a; color: #fff6d8; }
.libback:active { transform: translateY(2px); }
.head { flex: none; text-align: center; padding-top: 4px; }
.haslib .head { padding-top: 58px; }                 /* the way-back chip sits above the title, never over it */
.head .t-title { margin: 0; font-family: var(--serif); font-weight: 800; font-size: clamp(30px, min(9.2vw, 9vh), 76px); line-height: 1.22; padding-bottom: .06em;      /* tall enough that the tail of the g is not clipped by the gradient text */ letter-spacing: .5px; white-space: nowrap;
  background: linear-gradient(180deg, #fff1c2 8%, #f1cd7a 50%, #c9983c 100%); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 3px 0 rgba(0,0,0,.35)); }
.tag { margin: 0; font-family: var(--serif); font-style: italic; font-size: clamp(16px, 2.6vh, 22px); color: var(--dim); }
.buttons { flex: none; display: grid; gap: 12px; width: min(100%, 420px); align-self: center; }          /* (not stretched across a whole iPad) */
.hero { flex: 1 1 0; min-height: 0; padding: 14px 0; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.fan { display: grid; grid-template-columns: repeat(2, var(--w)); gap: var(--g); }
.fan .t-card { transform: rotate(calc((var(--i) - 1.5) * 3deg)); }
.fan .t-in { animation: herospin 9s ease-in-out infinite; animation-delay: calc(var(--i) * .16s); }
@keyframes herospin { 0%, 34% { transform: rotateY(0deg); } 42%, 60% { transform: rotateY(180deg); } 68%, 100% { transform: rotateY(360deg); } }
.credit { margin: 1em 0; font-size: 12px; letter-spacing: .6px; color: var(--dim); opacity: .75; padding-bottom: 2px; }
@media (max-width: 340px) { .hero { visibility: hidden; } }
@media (max-height: 560px) { .hero { display: none; } .buttons { grid-template-columns: 1fr 1fr; width: min(100%, 560px); margin: auto 0; } }

/* ---------- cards ---------- */
.t-card { position: relative; width: var(--w); height: var(--h); touch-action: manipulation; }
.t-in { position: absolute; inset: 0; transform-style: preserve-3d; -webkit-transform-style: preserve-3d; transition: transform 440ms cubic-bezier(.35,.08,.25,1) var(--d, 0ms); }
.t-face { position: absolute; inset: 0; border-radius: calc(var(--w) * .09); backface-visibility: hidden; -webkit-backface-visibility: hidden; box-shadow: 0 1px 0 rgba(0,0,0,.35), 0 calc(var(--w) * .05) calc(var(--w) * .12) rgba(0,0,0,.45); }
.t-face.front { background: linear-gradient(165deg, #fffbee 0%, #f6edd0 55%, #ebdfba 100%); border: 1px solid #cfc196; display: grid; place-items: center; }
.t-face.front::before { content: ""; position: absolute; inset: calc(var(--w) * .05); border: 1px solid rgba(120,98,48,.32); border-radius: calc(var(--w) * .054); pointer-events: none; }
.s-num { font-family: var(--serif); font-weight: 800; color: var(--ink); font-size: calc(var(--w) * .66); line-height: 1; letter-spacing: -.02em; text-shadow: 0 1px 0 rgba(255,255,255,.7); font-variant-numeric: lining-nums; transform: translateY(calc(var(--w) * -.02)); }
.n2 .s-num { font-size: calc(var(--w) * .52); letter-spacing: -.05em; }
.t-face.back { background: #f3ead0; border: 1px solid #c9bb90; }
.t-face.back::before { content: ""; position: absolute; inset: calc(var(--w) * .055); border-radius: calc(var(--w) * .054); border: 1px solid rgba(232,196,106,.9);
  background-color: var(--indigo);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Cpath d='M12 1L23 12L12 23L1 12Z' fill='none' stroke='%23f2d58a' stroke-opacity='.42' stroke-width='1'/%3E%3Cpath d='M12 7L17 12L12 17L7 12Z' fill='%23f2d58a' fill-opacity='.16'/%3E%3Ccircle cx='12' cy='12' r='1.5' fill='%23f2d58a' fill-opacity='.7'/%3E%3C/svg%3E"),
    radial-gradient(ellipse at 30% 20%, #4a50b8 0%, #2b2f86 45%, #171a4d 100%);
  background-size: calc(var(--w) * .27) calc(var(--w) * .27), 100% 100%; background-position: center, center; box-shadow: inset 0 0 calc(var(--w) * .12) rgba(5,6,40,.7); }
.t-face.back::after { content: ""; position: absolute; left: 50%; top: 50%; width: 46%; aspect-ratio: 1; transform: translate(-50%, -50%) rotate(45deg); border-radius: 22%;
  background: radial-gradient(circle, #f5dc94 0 14%, #25297a 15% 38%, #f2d58a 39% 46%, #1b1e5c 47% 100%); border: 1.5px solid #f2d58a; box-shadow: 0 0 calc(var(--w) * .1) rgba(0,0,0,.5); }
.gilt .t-face.front { box-shadow: 0 0 0 2px rgba(232,196,106,.8), 0 0 calc(var(--w) * .2) rgba(232,196,106,.55), 0 calc(var(--w) * .05) calc(var(--w) * .12) rgba(0,0,0,.4); }
.wrong .t-face.front { animation: wrongglow 1.4s ease-out forwards; }
@keyframes wrongglow { 0% { box-shadow: 0 0 0 3px var(--red), 0 0 22px rgba(255,80,80,.9); } 100% { box-shadow: 0 1px 0 rgba(0,0,0,.35), 0 3px 8px rgba(0,0,0,.45); } }
@media (prefers-reduced-motion: reduce) { .t-face, .fan .t-in, .record, .over, .t-screen, .gmenu { animation: none !important; } }

/* ---------- play ---------- */
.t-screen.play { position: absolute; inset: 0; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; animation: fadein .3s ease-out;
  padding: max(8px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left)); }
.top { height: 46px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; position: relative; }
.mbtn { justify-self: start; border-radius: 50%; font-weight: 600; color: var(--cream); background: rgba(4,36,24,.55); border: 1.5px solid rgba(232,196,106,.35); opacity: .92; }
.mbtn:active { filter: brightness(1.3); }
.lvl { display: flex; align-items: center; gap: 8px; font-family: var(--serif); color: var(--gold); opacity: .9; }
.id { font-weight: 700; display: grid; place-items: center; height: 34px; padding: 0 13px; border-radius: 17px; border: 1.5px solid rgba(232,196,106,.7); font-size: 20px; white-space: nowrap; background: rgba(0,0,0,.18); }
.mode { font-size: 15px; font-style: italic; color: var(--dim); }
.t-shade.drop { display: block; background: none; }
.gmenu { display: block; position: absolute; top: calc(max(8px, env(safe-area-inset-top)) + 50px); left: max(10px, env(safe-area-inset-left)); min-width: 190px; background: linear-gradient(180deg, #0d3d28, #082a1b); border: 1.5px solid rgba(232,196,106,.55); border-radius: 14px; padding: 6px; box-shadow: 0 14px 34px rgba(0,0,0,.6); animation: dropdown .16s ease-out; }
@keyframes dropdown { 0% { opacity: 0; transform: translateY(-8px); } 100% { opacity: 1; transform: none; } }
.gmenu .t-button { display: block; width: 100%; min-height: 48px; padding: 0 14px; border-radius: 10px; font-size: 18px; font-weight: 600; text-align: left; color: var(--cream); }
.gmenu .t-button:active { background: rgba(255,255,255,.12); }
.boardwrap { position: relative; min-height: 0; min-width: 0; }
.board { grid-template-columns: repeat(var(--cols), var(--w)); position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); display: grid; gap: var(--g); justify-content: center; align-content: center; }
.dock { display: flex; justify-content: center; align-items: center; padding-top: 8px; min-height: 12px; }
.flip { width: min(72%, 440px); height: 72px; border-radius: 22px; font-family: var(--serif); font-size: 32px; font-weight: 800; letter-spacing: 2px; }
.flip.none { visibility: hidden; }
@media (max-width: 430px) { .flip { height: 64px; } .t-screen.play { padding-left: max(6px, env(safe-area-inset-left)); padding-right: max(6px, env(safe-area-inset-right)); } .gmenu { left: max(6px, env(safe-area-inset-left)); } }
@media (min-aspect-ratio: 11/10) {
  .t-screen.play { grid-template-rows: auto minmax(0, 1fr); grid-template-columns: minmax(0, 1fr) clamp(190px, 24vw, 280px); }
  .top { grid-column: 1 / -1; }
  .dock { padding: 0 0 0 10px; }
  .flip { width: 100%; height: 120px; }
}

/* ---------- overlays: results, rules ---------- */
.over { position: absolute; inset: 0; z-index: 20; display: grid; place-items: center; padding: 16px; background: rgba(2,18,11,.62); animation: fadein .2s ease-out; }
.over.results { animation: resultsin .3s ease-out 480ms backwards; }          /* (after the last card has turned; until it shows it takes no touch, so a quick second tap on the last card can't press Next level) */
@keyframes resultsin { 0% { opacity: 0; visibility: hidden; } 1% { visibility: visible; } 100% { opacity: 1; } }
.sheet, .t-sheet.rules { width: min(100%, 560px); border-radius: 24px; padding: 26px 20px 22px; text-align: center; background: linear-gradient(180deg, #0f4a31, #082b1c); border: 1.5px solid rgba(232,196,106,.7); box-shadow: 0 20px 50px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.12); }
@media (max-width: 430px) { .sheet { padding: 22px 10px 20px; } }
.cols { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.lab { font-size: 13px; font-weight: 700; letter-spacing: 2px; color: var(--dim); }
.val { font-family: var(--serif); font-weight: 800; font-size: clamp(38px, 10vw, 62px); line-height: 1.1; margin-top: 6px; color: var(--cream); font-variant-numeric: tabular-nums; white-space: nowrap; }
.slot { height: 34px; margin-top: 8px; display: flex; align-items: center; justify-content: center; }
.best { font-size: clamp(13px, 3.6vw, 17px); font-weight: 700; letter-spacing: .3px; color: #e8c46a; opacity: .92; white-space: nowrap; }
.record { display: inline-block; padding: 5px 9px; border-radius: 99px; font-size: clamp(9px, 2.5vw, 12px); font-weight: 800; letter-spacing: .7px; color: #3a2a05; background: linear-gradient(180deg, #fff0b8, #e9b947); animation: glow 1.8s ease-in-out infinite; white-space: nowrap; }
@keyframes glow { 0%, 100% { box-shadow: 0 0 6px rgba(255,214,102,.45), 0 0 14px rgba(255,214,102,.25); } 50% { box-shadow: 0 0 14px rgba(255,226,130,.95), 0 0 30px rgba(255,214,102,.6); } }
.next { display: grid; grid-template-columns: 2fr 3fr; gap: 14px; width: min(100%, 460px); margin: 18px auto 0; }
.ok { height: 72px; padding: 0 6px; border-radius: 22px; font-family: var(--serif); font-size: clamp(22px, 5.6vw, 30px); font-weight: 800; letter-spacing: 1px; white-space: nowrap; }
.t-shade.over { display: flex; align-items: center; justify-content: center; }
.t-sheet.rules { max-height: 100%; width: min(100%, 640px); display: flex; flex-direction: column; padding: 20px 18px 16px; text-align: left; }
.rules .t-title { margin: 0 0 10px; font-family: var(--serif); font-size: 28px; color: var(--gold); text-align: center; }
.rules .body { flex: 1 1 auto; min-height: 0; padding: 0 4px; }
.steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 6px 0 14px; }
.step { display: block; text-align: center; }
.mini { --w: 26px; --h: 38px; display: grid; grid-template-columns: repeat(2, var(--w)); gap: 4px; justify-content: center; margin-bottom: 8px; }
.mc { width: var(--w); height: var(--h); border-radius: 3px; display: grid; place-items: center; font-family: var(--serif); font-weight: 800; font-size: 15px; color: var(--ink); background: linear-gradient(165deg, #fffbee, #ebdfba); border: 1px solid #cfc196; box-shadow: 0 2px 4px rgba(0,0,0,.4); }
.mc.dn { color: transparent; background: radial-gradient(circle, #f2d58a 0 14%, transparent 16%), linear-gradient(160deg, #3a40a8, #1b1e5c); border: 2px solid #f3ead0; }
.step .name { font-weight: 700; font-family: var(--serif); font-size: 18px; color: var(--cream); }
.step .note { display: inline; font-size: 14px; color: var(--dim); }
.rules .credit { margin: 8px 0; font-size: 11px; line-height: 1.4; }
.rules p { margin: 8px 0; font-size: 16px; line-height: 1.4; color: var(--text); }
.t-fold { margin-top: 10px; border-top: 1px solid rgba(255,255,255,.14); padding-top: 8px; }
.rules summary { font-size: 14px; color: var(--dim); cursor: pointer; padding: 8px 0; list-style: none; }
.rules summary::-webkit-details-marker { display: none; }
.rules summary::before { content: "\25B8  "; }
.t-fold[open] summary::before { content: "\25BE  "; }
.rules ol { margin: 4px 0 0; padding-left: 22px; font-size: 13px; line-height: 1.45; color: #cfe2d4; }
.rules ol li { margin: 0 0 6px; }
.rules .done { margin: 12px auto 0; flex: none; width: min(60%, 260px); height: 54px; font-size: 20px; }

/* ---------- choose a level ---------- */
.t-scroll.lvs { flex: 1 1 0; min-height: 0; display: flex; }
.lvgrid { width: min(100%, 720px); margin: auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 12px; padding: 8px 2px 16px; }
@media (min-width: 700px) { .lvgrid { grid-template-columns: repeat(4, 1fr); gap: 16px; } }
.lv { min-height: 92px; border-radius: 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; color: var(--cream); background: linear-gradient(180deg, rgba(255,255,255,.11), rgba(255,255,255,.02)), rgba(4,36,24,.62); border: 1.5px solid rgba(232,196,106,.55); box-shadow: 0 5px 16px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.14); }
@media (min-width: 700px) and (min-height: 700px) { .lv { min-height: 124px; } }
.lv:active { filter: brightness(1.25); }
.lv .ln { font-family: var(--serif); font-size: 36px; font-weight: 800; line-height: 1; }
.lv .lg { font-size: 15px; line-height: 1.15; color: var(--dim); white-space: nowrap; }
.lv.going { border-color: var(--gold); } .lv.going .lg { color: var(--gold); font-weight: 700; }
.lv:disabled { opacity: .35; box-shadow: none; }

/* ---------- high scores ---------- */
.shead { flex: none; display: grid; grid-template-columns: 56px 1fr 56px; align-items: center; height: 52px; }
.back-btn { width: 48px; height: 48px; border-radius: 24px; font-size: 34px; line-height: 1; color: var(--cream); background: rgba(4,36,24,.5); border: 1.5px solid rgba(232,196,106,.35); display: grid; place-items: center; padding-bottom: 4px; }
.shead .t-title { margin: 0; text-align: center; font-family: var(--serif); font-size: 28px; color: var(--gold); }
.sub { text-align: center; color: var(--dim); font-size: 15px; margin: 2px 0 8px; display: flex; justify-content: center; gap: 14px; }
.sub .hi { color: var(--gold); font-weight: 700; }
.t-scroll.rows { flex: 1 1 0; min-height: 0; display: grid; gap: 7px; grid-template-columns: 1fr; grid-template-rows: repeat(11, minmax(44px, 60px)); align-content: start; }
.line { display: grid; grid-template-columns: minmax(88px, 1fr) minmax(84px, 1fr) minmax(78px, .8fr) 22px; align-items: center; gap: 6px; padding: 0 14px 0 10px; border-radius: 14px; text-align: left; font-size: 17px; font-variant-numeric: tabular-nums;
  background: rgba(4,36,24,.52); border: 1.5px solid rgba(232,196,106,.22); box-shadow: 0 3px 8px rgba(0,0,0,.25); }
.line:active { filter: brightness(1.35); }
.line .rl { font-family: var(--serif); font-size: 26px; font-weight: 800; color: var(--cream); display: flex; align-items: center; gap: 2px; }
.line .rt, .line .rm { font-weight: 700; color: var(--cream); }
.line .rt.none, .line .rm.none { color: rgba(169,205,183,.5); font-weight: 500; }
.line .ch { color: var(--gold); opacity: .7; text-align: right; font-size: 18px; }
.line.hi { border-color: rgba(232,196,106,.9); background: linear-gradient(90deg, rgba(232,196,106,.2), rgba(4,36,24,.52) 70%); }
.line.hi .rl::after { content: "\2605"; font-size: 15px; color: var(--gold); margin-left: 4px; transform: translateY(-5px); }
.colh { flex: none; display: grid; grid-template-columns: minmax(88px, 1fr) minmax(84px, 1fr) minmax(78px, .8fr) 22px; gap: 6px; padding: 6px 14px 6px 10px; font-size: 13px; font-weight: 800; letter-spacing: 1px; color: var(--gold); }
/* the list is one readable column, never stretched across a wide screen, with its column headings always shown */
.scores .shead, .scores .sub, .scores .colh, .scores .rows { width: min(100%, 560px); margin-left: auto; margin-right: auto; }

/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
.back-btn { width: 56px; min-width: 56px; height: 56px; border-radius: 28px; }
@media (min-width: 600px) { .buttons { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; width: min(660px, 92%); max-width: none; } .buttons .btn { width: auto; max-width: none; min-height: 84px; margin: 0; font-size: 23px; } }
.gmenu { min-width: 290px; } .t-sheet.gmenu { max-height: calc(100% - max(8px, env(safe-area-inset-top)) - 60px); }
@media (max-height: 520px) { .gmenu { min-width: 440px; } }          /* (a phone on its side: two columns, or the last row falls off the bottom) */
 .gmenu .t-menu { gap: 4px; } .gmenu .t-menu > .t-button { min-height: 58px; font-size: 19px; justify-content: flex-start; text-align: left; }
`;

;
/* ==== games/advanced-counting/table.js ==== */
/* =====================================================================
   Advanced Counting: its table, laid out from the engine's parts (engine/scene.js): the main menu with its fan of cards, the levels to pick from, the High scores (and
   practice from them), How to play, the cards on the table, and the results with their records. The records are those of the player this
   device is set to (engine/profiles.js). The clock is the device's: every move carries the time of the touch. Sizes and colours: theme.js.
   ===================================================================== */
const AdvancedCountingTable = (() => {
  const D = GAME_DATA, T = D.texts, E = Engine, P = E.Records, G = D.layout;
  const cardId = n => `card-${n}#1`, key = r => [r.seed, r.levelIndex, r.practice ? 'p' : 'c'].join(':');
  const records = t => P.restore(JSON.stringify(t.keep('records', null)));
  const gap = (rows, cols) => (G.gaps.find(([upTo]) => Math.max(rows, cols) <= upTo) || G.gaps[G.gaps.length - 1])[1];
  const fits = (rows, cols, more) => Object.assign({ cols, lines: rows, gap: gap(rows, cols), tall: G.aspectTall, wide: G.aspectWide, max: G.maxCardWidth }, more);
  const card = (t, n, up, o) => t.card(null, Object.assign({ front: { num: n }, back: {}, up }, o, { look: [n > 9 ? 'n2' : '', o && o.look].filter(Boolean).join(' ') }));
  const seed = () => Math.floor(Math.random() * 4294967296);
  // a level from its start: from the main menu (a level picked, or practice from the scores)
  const level = (levelIndex, practice) => t => { return { players: [{ kind: 'human', name: 'You' }], options: { levelIndex, practice, now: t.clock() }, seed: seed() }; };

  // ---------------- the main menu ----------------
  // the round left on the table: { index, practice }, or null
  function left(t) {
    const x = t.savedGame(), r = x && x.state && x.state.r;
    return !r || r.phase === 'done' || !E.levels[r.levelIndex] ? null : { index: r.levelIndex, practice: !!r.practice };
  }
  const goOn = { do: 'continue' };
  function menu(t) {
    const btn = (w, o) => t.button(w, Object.assign({ look: 'btn' }, o)), first = P.continueIndex(records(t)) === null && !left(t);          // (nothing to choose from yet: Play goes straight to 2×2)
    return t.screen([
      t.library('libback'),
      t.box([t.title(D.title), t.text(T.tagline, 'tag')], 'head'),
      t.box(t.grid([3, 1, 4, 2].map((n, i) => card(t, n, true, { style: { '--i': i } })), 'fan'), { look: 'hero', fit: fits(2, 2, { max: 150, pad: [30, 48] }) }),
      t.box([btn(T.play, first ? { go: level(0, false) } : { set: { screen: 'levels' } }), btn(T.highScores, { set: { screen: 'scores' } }), btn(T.howToPlay, { open: 'rules' }), btn(T.settings, { do: 'settings' }), t.achievements('btn')], 'buttons'),
      t.credits(),
    ], { look: t.lib ? 'menu haslib' : 'menu', key: 'menu' });
  }
  const heading = (t, title) => t.bar([t.button('‹', { look: 'back-btn', label: 'Back', set: { screen: 'menu' } }), t.title(title), t.box()], 'shead');
  // Play: every level by its grid, the ones not reached yet dimmed (no times here: Patrick, December 31, 2026; they are in High scores). The round left on the table goes on where it stopped.
  function levels(t) {
    const p = records(t), next = P.continueIndex(p), top = next === null ? 0 : next, on = left(t);
    const tile = L => { const going = !!on && !on.practice && on.index === L.index, open = L.index <= top || going;
      return t.button('', Object.assign({ look: 'lv' + (going ? ' going' : ''), off: !open, label: `${L.rows} by ${L.cols}${going ? ', ' + T.inProgress : open ? '' : ', locked'}`, kids: [t.text(E.nameOf(L), 'ln'), going ? t.text(T.inProgress, 'lg') : null] }, going ? goOn : { go: level(L.index, false) })); };
    return t.screen([heading(t, T.pickLevel), t.scroll(t.grid(E.levels.map(tile), 'lvgrid'), 'lvs')], { look: 'levels', key: 'levels' });
  }
  function scores(t) {
    const p = records(t), hi = P.highestIndex(p), on = left(t);
    const line = L => { const rec = P.recordsFor(p, L.index), none = rec ? '' : ' none';
      return t.button('', Object.assign({ look: 'line' + (L.index === hi ? ' hi' : ''), kids: [t.text(E.nameOf(L), 'rl'), t.text(rec ? E.formatTime(rec.timeMs) : T.noRecord, 'rt' + none), t.text(rec ? String(rec.mistakes) : T.noRecord, 'rm' + none), t.text('▸', 'ch')] }, on && on.practice && on.index === L.index ? goOn : { go: level(L.index, true) })); };
    return t.screen([
      heading(t, T.highScoresTitle),
      hi >= 0 ? t.row([t.text(`★ ${E.nameOf(E.levels[hi])}`, 'hi')], 'sub') : null,
      t.grid(T.scoreColumns.map(w => t.text(w)).concat(t.box()), 'colh'),
      t.scroll(E.levels.map(line), 'rows'),
    ], { look: 'scores', key: 'scores' });
  }

  // ---------------- the pop-ups ----------------
  const sheets = {
    rules: t => ({ look: 'rules', shade: 'over', stay: true, stops: true, kids: [t.title(T.rulesTitle), t.scroll([
      t.grid(T.steps.map(s => t.col([t.grid(s.cards.map((n, i) => t.text(String(n), s.down.includes(i) ? 'mc dn' : 'mc')), 'mini'), t.text(s.title, 'name'), t.text(s.note, 'note')], 'step')), 'steps'),
      t.page(T.rulesLines.join('\n')), t.fold(T.finePrintTitle, [t.page(T.finePrint.map((l, i) => `${i + 1}. ${l}`).join('\n'), 'fine'), t.text(t.build, 'credit')])], 'body'),
      t.button(T.done, { look: 'btn gold done', close: true })] }),
    menu: t => ({ look: 'gmenu', shade: 'drop', kids: t.menu([t.button(T.mainMenu, { do: 'home' }), t.button(T.settings, { do: 'settings', shut: true }), 'engine'], '') }),
  };

  // ---------------- the table ----------------
  // beside every figure that set no record: the record it was up against ("how close was I?")
  function results(t, r) {
    const b = t.v.won || { badges: {}, best: {} }, last = r.levelIndex + 1 >= E.levelCount(), vals = { level: E.nameOf(r.def), mistakes: String(r.mistakes), time: E.formatTime(r.timeMs) };
    const col = (k, i) => t.box([t.text(T.columns[i], 'lab'), t.text(vals[k], 'val'), t.box(b.badges[k] ? t.text(T.newRecord, 'record') : b.best[k] ? t.text(`${T.best} ${b.best[k]}`, 'best') : null, 'slot')], 'col');
    const ok = r.practice ? { do: 'home', at: { screen: 'scores' } } : last ? { do: 'home' } : { tap: 'deal' };
    const on = t.button(r.practice ? T.done : last ? T.mainMenu : T.nextLevel, Object.assign({ look: 'btn gold ok' }, ok));
    return t.box(t.box([t.grid(Object.keys(vals).map(col), 'cols'), t.row([t.button(T.again, { look: 'btn ok', tap: 'again' }), on], 'next')], 'sheet'), { look: 'over results', key: 'results' });
  }
  function screen(t) {
    const r = t.view.r, label = E.primaryLabel(r);
    return t.screen([
      t.bar([t.menuButton('mbtn'), t.row([t.text(E.nameOf(r.def), 'id'), r.practice ? t.text(T.practice, 'mode') : null], 'lvl'), t.box()], 'top'),
      t.box(t.zone('board', { look: 'board', style: { '--cols': r.def.cols } }), { look: 'boardwrap', key: 'board ' + key(r), fit: fits(r.def.rows, r.def.cols, { pad: [2 * D.ui.boardPadding, 2 * D.ui.boardPadding] }) }),
      t.box(t.button(label || T.flip, { look: 'btn gold flip' + (label ? '' : ' none'), tap: 'flip' }), 'dock'),
      r.phase === 'done' ? results(t, r) : null,
    ], 'play');
  }

  // ---------------- what a move does on the screen ----------------
  const wave = (r, from) => E.waveDelays(r.def.rows, r.def.cols, from);
  function after(t, m, before, res) {
    const was = before.r, r = t.view.r, out = res.out || {}, a = m.args;
    if (m.move === 'deal') { t.v.won = t.v.wrong = null; t.v.delays = []; t.v.key = key(r); t.sound('shuffle'); return; }
    if (m.move !== 'tap' && m.move !== 'flip') return;
    const turned = r.layout.map((n, i) => i).filter(i => r.faceUp[i] !== was.faceUp[i]), chime = () => t.sound('chime', { rate: Math.pow(2, E.chimeSemitones(out.number, r.def.count) / 12) });
    t.v.delays = m.move === 'flip' ? wave(r, 0) : out.type === 'wrong' ? wave(r, a.pos) : [];
    if (m.move === 'flip') t.v.wrong = null;
    if (out.type === 'wrong') { t.v.wrong = a.pos; t.sound('miss'); t.sound('shuffle', { after: 140 }); t.fx([{ kind: 'no', of: cardId(r.layout[a.pos]) }, { kind: 'shake', zone: 'board', ms: D.ui.shakeMs }]); }
    else if (m.move === 'flip') t.sound('shuffle'); else if (out.type === 'toggle') t.sound('flip'); else chime();
    const right = out.type === 'correct' || out.type === 'complete', hops = turned.filter(i => out.type !== 'wrong' || i !== a.pos);
    t.fx({ kind: 'hop', of: hops.map(i => cardId(r.layout[i])), size: right ? 1.09 : 1.07, ms: right ? 340 : 460, delays: hops.map(i => t.v.delays[i] || 0) });
    if (out.type === 'complete') finish(t, out.result);
  }
  function finish(t, res) {
    const p = records(t), rec = P.recordsFor(p, res.levelIndex), was = rec && Object.assign({}, rec), hi = P.highestIndex(p); let badges = {};          // (what the records were before this round)
    if (!res.practice) { badges = P.applyResult(p, res).badges; t.save('records', p); }
    t.v.won = { badges, best: { level: hi >= 0 ? E.nameOf(E.levels[hi]) : '', mistakes: was ? String(was.mistakes) : '', time: was ? E.formatTime(was.timeMs) : '' } };
    if (badges.level || badges.mistakes || badges.time) t.sound('good', { after: 1300 });          // (a new record, once the party has begun)
  }

  return {
    css: typeof AdvancedCountingTheme === 'string' ? AdvancedCountingTheme : '',
    pieces: { card: (p, t) => card(t, p.n, p.up, { look: p.look, label: p.up ? `Card ${p.n}` : 'A card, face down', deals: p.deals, style: { '--d': (t.v.delays[p.index] || 0) + 'ms' }, quick: true }) },
    zones: (v, t) => { const r = v.r, w = wave(r, 0), counted = r.phase === 'recall' || r.phase === 'done';
      return { board: { items: r.layout.map((n, i) => ({ id: cardId(n), up: r.faceUp[i], deals: w[i], look: r.faceUp[i] && counted ? 'gilt' : t.v.wrong === i ? 'wrong' : '' })) } }; },
    ui: (m, t) => ({ tap: m.move === 'tap' ? cardId(t.view.r.layout[m.args.pos]) : m.move === 'deal' && m.args.levelIndex === t.view.r.levelIndex ? 'again' : m.move }),
    vars: () => ({ screen: 'menu', delays: [], wrong: null, won: null, key: null }),
    front: t => (t.v.screen === 'scores' ? scores : t.v.screen === 'levels' ? levels : menu)(t), screen, sheets, after,
    fresh(t) { const k = key(t.view.r); t.v.won = t.v.wrong = null; t.v.delays = []; if (t.v.key !== k) { t.v.key = k; t.sound('shuffle'); } },
    // the time of the touch goes with every move, and a level that is dealt gets a chance of its own
    stamp: (m, t) => Object.assign({ now: t.clock() }, m.move === 'deal' ? { seed: seed() } : null),
    // the clock stops while nobody can see the cards
    pause(t, on) { const r = t.view.r; if (r.phase !== 'done' && r.paused !== on) t.play({ move: on ? 'pause' : 'resume', args: {} }); },
    errors: () => '',
    // a level counted: confetti; the last one: the whole party
    won(t) { const r = t.view.r; return r.phase !== 'done' ? null : { key: key(r), small: r.practice || r.levelIndex + 1 < E.levelCount(), words: 'You did it!', note: 'Every level counted' }; },
    // once: the profiles (with their records) from the original game come along
    carry: [['look-profiles', 'tabletop-library-advanced-counting-profiles']],
    tips: false, sounds: false, endSounds: false, end: false,
    settings: ['sound'],
    resets: [
      { id: 'game', label: 'Round in progress' },
      { id: 'scores', label: 'High scores', note: 'And the levels you have unlocked', keys: ['look-records', 'look-profiles', 'look-profiles-from'] },
    ],
  };
})();

;
/* ==== games/advanced-counting/achievements.js ==== */
// This game's achievements (engine/achievements.js, spec/achievements.md): one for every level up to 6×6. "5 by 5 should be good enough for gold", "platinum is for 6 by 6"
// (Patrick, December 31, 2026), so 5×6, on the way there, is platinum too. 7×7 and a level with no mistake are extra
// (Claude's ideas, which he had built on January 1, 2027); 6×7 has none. Practice does not count, as for the records.
(() => {
  const GOLD = 'G', LEVELS = [['A', '2×2', 4], ['B', '2×3', 6], ['C', '3×3', 9], ['D', '3×4', 12], ['E', '4×4', 16], ['F', '4×5', 20], ['G', '5×5', 25], ['H', '5×6', 30], ['I', '6×6', 36]];
  const ALL = 'ABCDEFGHIJKLM';          // every level a save can name, also 7×8 and 8×8, which are gone
  const done = s => s.r.phase === 'done' && !s.r.practice, at = level => Engine.levelIndexOf(level);
  // the highest level in the saved records, read the way the game does (rules.js, Records.restore): the library asks this without the game
  const beaten = store => {
    const q = store.json('look-records') || {}, has = r => !!r && [r.mistakes, r.timeMs].every(n => Number.isFinite(n) && n >= 0);
    return [...ALL].reduce((hi, level, i) => (q.highest === level || has((q.levels || {})[level]) ? i : hi), -1);
  };
  TL.achievements.define('advanced-counting', LEVELS.map(([level, grid, n], i) => ({
    id: 'level-' + level.toLowerCase(), tier: level <= GOLD ? 'gold' : 'platinum', title: 'Count to ' + n, text: `Finish the ${grid} level or a bigger one.`,
    when: s => done(s) && s.r.levelIndex >= at(level),
    before: store => beaten(store) >= i,
  })).concat([
    { id: 'level-k', tier: 'extra', title: 'Count to 49', text: 'Finish the 7×7 level, the biggest there is.', when: s => done(s) && s.r.levelIndex >= at('K'), before: store => beaten(store) >= ALL.indexOf('K') },
    { id: 'no-slip', tier: 'extra', title: 'Not one slip', text: 'Finish the 5×5 level or a bigger one without a single mistake.', when: s => done(s) && s.r.levelIndex >= at('G') && s.r.mistakes === 0,
      before: store => { const q = (store.json('look-records') || {}).levels || {}; return [...ALL].slice(ALL.indexOf('G')).some(l => q[l] && q[l].mistakes === 0 && q[l].timeMs >= 0); } },
  ]));
})();

;
/* ==== games/advanced-counting/game.js ==== */
/* =====================================================================
   Advanced Counting on the engine (TL.defineGame). The rules are the original game's own script, unchanged (rules.js is its
   Engine), so every round comes out exactly as it did; the table is laid out in table.js from the engine's parts.
   The state is { r }: the round on the table, the original game's own round as it always was. A game is one climb (or one
   practice round): Next level deals the next level as a move. The clock is the device's: each move carries the time it
   was made (now, in milliseconds), as the original screen passed it in, so a round plays back and goes online exactly.
   ===================================================================== */
const AdvancedCountingGame = (() => {
  const E = Engine, D = GAME_DATA;
  const num = (v, d) => (Number.isFinite(+v) ? +v : d);
  const deal = (o, seed) => E.newRound({ levelIndex: Math.max(0, Math.min(E.levelCount() - 1, num(o.levelIndex, 0) | 0)), practice: !!o.practice, seed: seed >>> 0, now: num(o.now, 0) });
  // what you could do now (for the tests and the random player): tap any card, or turn them all down
  function candidates(s) {
    const r = s.r, now = num(r.acc, 0) + 1000, out = r.layout.map((n, pos) => ({ move: 'tap', args: { pos, now } }));
    if (E.primaryLabel(r)) out.push({ move: 'flip', args: { now } });
    if (r.phase === 'done') out.push({ move: 'deal', args: { levelIndex: r.levelIndex, practice: r.practice, seed: r.seed + 1, now } });          // (Again: the same level once more)
    if (r.phase === 'done' && !r.practice && r.levelIndex + 1 < E.levelCount()) out.push({ move: 'deal', args: { levelIndex: r.levelIndex + 1, practice: false, seed: r.seed + 1, now } });
    return out;
  }
  return TL.defineGame({
    id: 'advanced-counting', version: 1,
    title: D.title, tagline: D.texts.tagline, credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 1, max: 1 },
    components: AdvancedCountingPieces.components, faces: AdvancedCountingPieces.faces, layout: AdvancedCountingPieces.layout,
    theme: 'felt',
    table: AdvancedCountingTable,
    // one bar for every number, higher as you count; the rest is the shared set's
    soundBook: ({ pluck }) => ({ chime: { level: 1.18, v: pluck(0, .5, .26).concat(pluck(12, .34, .16)), db: .5, room: 'cue' } }),
    help: D.texts.rulesLines.join('\n\n'),
    // options: which level, practice or the climb, and when the clock starts (the device's time); the seed deals the cards
    setup: o => ({ r: deal(o.options || {}, o.seed) }),
    active: () => [0],
    isOver: () => false,
    moves: {
      deal: (s, m) => { if (s.r.phase !== 'done') return 'finish this level first'; s.r = deal(m, num(m.seed, s.r.seed + 1)); },
      tap: (s, m) => { const res = E.tapCard(s.r, m.pos, num(m.now, 0)); if (res.type === 'ignored') return 'nothing to turn'; return res; },
      flip: (s, m) => (E.flip(s.r, num(m.now, 0)) ? undefined : 'nothing to turn down'),
      pause: (s, m) => { if (s.r.phase === 'done' || s.r.paused) return 'not running'; E.pause(s.r, num(m.now, 0)); },
      resume: (s, m) => { if (!s.r.paused) return 'not paused'; E.resume(s.r, num(m.now, 0)); },
    },
    candidates: s => candidates(s),
    // Undo turns back only cards turned while looking: a Flip, a tap while counting (so a mistake too), the clock and a level that was dealt stand, or the records would say nothing
    undoStops: (a, b) => a.r.seed !== b.r.seed || a.r.levelIndex !== b.r.levelIndex || a.r.paused !== b.r.paused || a.r.phase !== 'study' || b.r.phase !== 'study' || b.r.faceUp.every(f => !f) ? 'It counts, so it stands.' : false,
    viewFor: s => ({ r: s.r }),
    describe: m => ({ tap: 'Tap a card', flip: 'Turn them down', deal: 'Deal a level', pause: 'Pause', resume: 'Go on' }[m.move] || m.move),
    // nothing is hidden from the player in this game: what you see face down you have already seen
  });
})();

;
