/* ==== games/memorize-pi/data.js ==== */
/* Memorize Pi: the digits, the row colours and every number the rules use. */
const GAME_DATA = {
  title: 'Memorize Pi',
  // the first 100 decimal places, copied from the spec: never calculated. Ten rows of ten
  digits: '1415926535' + '8979323846' + '2643383279' + '5028841971' + '6939937510' + '5820974944' + '5923078164' + '0628620899' + '8628034825' + '3421170679',
  perRow: 10,
  // one colour for each row: c is the solid back, k the ink on it, t the pale front (its digit is always dark)
  rows: [
    { name: 'red', c: '#d62839', k: '#ffffff', t: '#ffe1e3' }, { name: 'orange', c: '#f3821f', k: '#2b1400', t: '#ffe9d2' }, { name: 'yellow', c: '#fbd021', k: '#2f2500', t: '#fff7cf' },
    { name: 'green', c: '#1f8a3b', k: '#ffffff', t: '#dcf5df' }, { name: 'aqua', c: '#43d6c4', k: '#00302b', t: '#dcfbf6' }, { name: 'blue', c: '#1f5fe0', k: '#ffffff', t: '#dfe9ff' },
    { name: 'purple', c: '#7a33c4', k: '#ffffff', t: '#efe0ff' }, { name: 'pink', c: '#ff7fbf', k: '#3d0020', t: '#ffe5f2' }, { name: 'brown', c: '#80502c', k: '#ffffff', t: '#f3e3d3' }, { name: 'gray', c: '#aab6c2', k: '#17202a', t: '#eef2f6' },
  ],
  ink: '#161629',
  // how long the celebrations last (ms): a cleared row, all 100 digits (or all ten rows), and a new best
  party: { row: 1500, all: 4000, best: 2600 },
};

;
/* ==== games/memorize-pi/rules.js ==== */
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

;
/* ==== games/memorize-pi/pieces.js ==== */
/* =====================================================================
   Memorize Pi: the physical deck, 101 two-sided cards (SPEC 3.8). The "3." card is the same on both sides; each digit card has its
   position in the corner of both sides, and its digit on the front only. The screen's cards show exactly this, and nothing else.
   ===================================================================== */
const MemorizePiPieces = (() => {
  const D = GAME_DATA, C = TL.components, colour = n => D.rows[Math.floor((n - 1) / D.perRow)], FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'position', 'digit'], ['three', 'pi', 1, '3.', 'three', 0, '3.']]
    .concat([...D.digits].map((d, i) => ['card-' + (i + 1), 'pi', 1, 'Position ' + (i + 1), 'down', i + 1, d])));
  const components = C.fromRows(TL.csv.components(csv, { name: 'memorize-pi/pieces.csv', columns: { position: 'int' } }), { kind: 'card', size: 'poker', face: 'up', extra: r => ({ position: r.position, digit: r.digit }) });
  const text = (x, y, size, fill, t, more = '') => `<text x="${x}" y="${y}" ${FONT} font-size="${size}" fill="${fill}" ${more}>${t}</text>`, mid = 'text-anchor="middle" dominant-baseline="central"';
  function three(c) { const [W, H] = C.sizeOf(c); return C.svg(c, `<rect width="${W}" height="${H}" rx="4" fill="${D.ink}"/><rect x="2.5" y="2.5" width="${W - 5}" height="${H - 5}" rx="3" fill="#fff"/>` + text(W / 2, H / 2, W * .72, D.ink, '3.', mid)); }
  const faces = {
    three,
    up: c => { if (!c.position) return three(c); const [W, H] = C.sizeOf(c), k = colour(c.position);
      return C.svg(c, `<rect width="${W}" height="${H}" rx="4" fill="${k.c}"/><rect x="2.5" y="2.5" width="${W - 5}" height="${H - 5}" rx="3" fill="${k.t}"/>` + text(5.5, 15, 11, D.ink, c.position) + text(W / 2, H / 2 + 4, W * .86, D.ink, c.digit, mid)); },
    down: c => { const [W, H] = C.sizeOf(c), k = colour(c.position);
      return C.svg(c, `<rect width="${W}" height="${H}" rx="4" fill="${k.c}"/>` + text(5.5, 15, 11, k.k, c.position)); },
  };
  const layout = { table: [900, 900], zones: { deck: { kind: 'pile', at: [-380, 0], label: 'Cards' }, board: { kind: 'grid', at: [40, 0], label: 'The table', face: 'up' } }, setup: [{ deck: 'pi', zone: 'deck', faceDown: true }] };
  return { csv, components, faces, layout };
})();

;
/* ==== games/memorize-pi/theme.js ==== */
/* Memorize Pi: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const MemorizePiTheme = String.raw`
.t-root { color: #fff; background: radial-gradient(circle at 50% 0, #2b3078, #10122e 75%); font-family: ui-rounded, "SF Pro Rounded", "Nunito", -apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", Roboto, sans-serif; }
.t-screen { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 12px; padding: max(10px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(14px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
.t-bar { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 52px; } .t-title { font-size: clamp(24px, 5vw, 42px); font-weight: 900; line-height: 1; white-space: nowrap; } .t-title small { font-size: .55em; font-weight: 700; opacity: .85; margin-left: .3em; }
.lib { color: #fff; background: #ffffff1a; border-color: #ffffff66; } .t-bar.name { justify-content: center; }
.t-button { min-height: 60px; padding: 6px 16px; border-radius: 18px; background: #ffffff; color: #161629; font-size: 21px; font-weight: 800; box-shadow: 0 4px 0 #0006; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; line-height: 1.15; }
.t-button:active { transform: translateY(3px); box-shadow: none; } .t-button:disabled { opacity: .38; } .t-button small { font-size: 17px; font-weight: 700; } .t-button.go { background: #ffd43b; } .t-button.dare { background: #ff9f7a; } .t-button.miss { background: #ff5a6a; color: #26000a; } .t-button.back { min-height: 48px; font-size: 17px; background: #ffffff26; color: #fff; box-shadow: none; }
.t-grid.two, .t-grid.run { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } .t-grid.run { grid-template-columns: 1fr 2fr; } .t-grid.three { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; } .t-panel { flex: none; display: flex; flex-direction: column; gap: 12px; width: min(760px, 100%); margin: 0 auto; }
.t-text.say { font-size: clamp(18px, 3vw, 26px); font-weight: 700; text-align: center; height: 48px; line-height: 1.1; display: grid; place-items: center; flex: none; }
/* the cards */
.board { flex: 1; min-height: 0; min-width: 0; display: flex; align-items: center; justify-content: center; gap: var(--g); } .t-col.board { flex-direction: column; } .t-row.ten { display: flex; gap: var(--g); flex: none; }
.t-card { position: relative; display: block; flex: none; width: var(--w); height: calc(var(--w) * 1.4); perspective: calc(var(--w) * 6); border-radius: calc(var(--w) * .1); }
.t-face { border-radius: calc(var(--w) * .1); overflow: hidden; border: calc(var(--w) * .05) solid var(--c); } .t-face.front { background: var(--t); color: #161629; display: grid; place-items: center; } .t-face.back { background: var(--c); color: var(--k); }
.s-at { position: absolute; left: 6%; top: 2%; font-weight: 800; font-size: max(9px, calc(var(--w) * .2)); line-height: 1.1; } .s-digit { font-size: calc(var(--w) * .86); font-weight: 900; line-height: 1; padding-top: calc(var(--w) * .22); } .three .t-face.front { background: #fff; border-color: #ffd43b; } .three .s-digit { font-size: calc(var(--w) * .74); padding: 0; }
.t-box.gap { width: var(--w); flex: none; }
.t-row.ten[data-n]:active { transform: scale(1.02); } .board.tap { cursor: pointer; touch-action: none; outline: none; }
.one > .three { align-self: center; } .one > .three.top { transform: translateY(calc((var(--w) * -1.4 - var(--g)) / 2)); } .t-zone.cards { display: grid; grid-template-columns: repeat(var(--cols), var(--w)); gap: var(--g); touch-action: none; } .t-zone.cards .t-card { touch-action: none; }
.t-card.next::after, .t-card.missed::after { content: ""; position: absolute; inset: -3px; border-radius: calc(var(--w) * .14); border: 4px solid #fff; box-shadow: 0 0 0 3px #161629, 0 0 14px 4px #fff; z-index: 2; pointer-events: none; } .t-card.missed::after { inset: calc(var(--w) * -.03 - 2px); border-width: calc(var(--w) * .03 + 2px); box-shadow: 0 0 0 4px #ff2e48, 0 0 0 6px #161629; } .t-card.next, .t-card.missed { z-index: 2; }
.t-row.end { height: 48px; display: flex; align-items: center; justify-content: center; gap: 16px; white-space: nowrap; } .t-text.result { font-size: clamp(30px, 5.4vw, 46px); font-weight: 900; } .t-text.best { font-size: clamp(18px, 3vw, 24px); font-weight: 800; color: #ffd43b; }
.t-text.slip { font-size: clamp(20px, 3.2vw, 28px); font-weight: 900; color: #ffa3ac; white-space: nowrap; }
.party .t-text.say { color: #ffd43b; font-size: clamp(26px, 5.4vw, 46px); line-height: 1; font-weight: 900; }
.t-shade { position: absolute; inset: 0; z-index: 20; background: #0009; display: grid; place-items: center; justify-content: normal; padding: 16px; } .t-sheet { width: min(480px, 100%); max-height: 100%; overflow-y: auto; background: #fff; color: #161629; border-radius: 26px; padding: 22px; display: flex; flex-direction: column; gap: 12px; } .t-sheet .t-title { font-size: 30px; font-weight: 900; line-height: normal; } .t-sheet p { font-size: 20px; line-height: 1.35; } .t-sheet .t-button { background: #e8eafa; } .t-sheet .t-button.go { background: #ffd43b; } .t-sheet .t-button.miss { background: #ff5a6a; } .t-page { display: flex; flex-direction: column; gap: 12px; }
/* sideways: the grid on the left, everything else beside it */
@media (orientation: landscape) { .t-screen.side { display: grid; grid-template: auto 1fr / 1fr minmax(290px, 34%); column-gap: 18px; } .t-screen.side .board { grid-area: 1 / 1 / 3 / 2; } .t-screen.side .t-panel { align-self: center; } .t-screen.side .t-grid.two { grid-template-columns: 1fr; } .t-screen.side .t-grid.run { grid-template-columns: 1fr; } .t-screen.side .run .miss { order: -1; } .t-screen.side .t-title { font-size: clamp(22px, 3.3vw, 40px); } .t-screen.side .t-row.end { height: auto; flex-direction: column; gap: 2px; } }
@media (min-width: 700px) and (min-height: 700px) { .t-screen:not(.side) .t-panel .t-button { min-height: 78px; font-size: 26px; } }
@media (max-width: 480px) { .t-button { font-size: 19px; padding: 6px 10px; } .t-button small { font-size: 15px; } }
@media (max-height: 480px) { .t-screen { gap: 6px; } .t-button { min-height: 46px; font-size: 17px; } .t-panel { gap: 7px; } .t-text.say { font-size: 17px; height: 26px; } .party .t-text.say { font-size: 24px; } .t-text.result { font-size: 30px; } .t-screen:not(.side) .t-panel { display: grid; grid-template-columns: 2fr 1fr; width: 100%; } .t-screen:not(.side) .say { grid-column: 1 / -1; } }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
@media (orientation: landscape) { .t-screen.side .t-bar .t-title { font-size: 26px; } .t-screen.side .t-grid.three { grid-template-columns: 1fr; } }
/* How to play and Settings: quieter than what starts a row. On a narrow page the name stands beside ‹ Library; sideways the panel is on the left, under it, and the cards on the right */
.t-grid.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } .t-button.quiet { background: #ffffff26; color: #fff; box-shadow: none; } .t-screen .t-panel .t-button.quiet { min-height: 54px; font-size: 18px; }
@media (max-width: 560px) { .t-bar.name { padding-left: 128px; } }
@media (orientation: landscape) { .t-screen.side { grid-template-columns: minmax(290px, 34%) 1fr; } .t-screen.side .t-bar { grid-area: 1 / 1; } .t-screen.side .t-panel { grid-area: 2 / 1; } .t-screen.side .board { grid-area: 1 / 2 / 3 / 3; } .t-screen.side .t-bar.name { padding: 58px 0 0; } }
@media (orientation: landscape) and (max-height: 480px) { .t-screen.side .t-bar.name { padding: 0 0 0 128px; } .t-screen .t-panel .t-button.quiet { min-height: 44px; font-size: 16px; } }
`;

;
/* ==== games/memorize-pi/table.js ==== */
/* =====================================================================
   Memorize Pi: its table, laid out from the engine's parts (engine/scene.js). The grid is the main menu; a row and the Gauntlet are the
   table. Nothing on a card ever changes but which side is up. What is kept for good (rows cleared, best run) goes into each new game and
   is written back whenever a move changes it. The sizes and colours are in theme.js.
   ===================================================================== */
const MemorizePiTable = (() => {
  const D = GAME_DATA, E = Engine, PER = E.PER, NAME = 'progress';
  const digits = n => n + (n === 1 ? ' digit' : ' digits'), best = p => (p.best === null ? 'No runs yet' : 'Best: ' + digits(p.best));
  const missedIt = i => `Digit ${i + 1} is ${D.digits[i]}.`;          // (which one to learn, in words too)
  const progress = t => E.cleanProgress(t.keep('progress', null)), cardId = i => `card-${i + 1}#1`, row = r => [...Array(PER).keys()].map(i => r * PER + i);

  // ---------------- the cards ----------------
  const pieces = {
    card(p, t) {
      const i = p.n - 1, k = D.rows[Math.floor(i / PER)];
      return t.card(null, { front: { at: i + 1, digit: D.digits[i] }, back: { at: i + 1 }, up: p.up, look: p.look, label: `Card ${i + 1}${p.up ? ': ' + D.digits[i] : ', face down'}`, style: { '--c': k.c, '--k': k.k, '--t': k.t }, quick: true });
    },
  };
  const three = (t, look) => t.card(null, { front: { digit: '3.' }, back: {}, up: true, look: 'three ' + (look || ''), label: '3 point' });
  // the biggest cards that fit, in the shape of a printed card: the whole grid, or one row (upright: two lines of five)
  function sizes(t, one) {
    if (!one) return { cols: PER + 1, lines: D.rows.length, gap: Math.max(2, Math.min(t.W, t.H) * .006) };
    const lines = t.H >= t.W ? 2 : 1; return { cols: PER / lines + (one.row === 0 ? 1 : 0), lines, gap: Math.max(6, t.W * .012) };
  }
  // the hundred cards; at(r): what is special about a row, up(i) and look(i): about a card
  const grid = (t, up, at, look) => D.rows.map((k, r) => t.row([r ? t.box(null, 'gap') : three(t)].concat(row(r).map(i => t.piece({ id: cardId(i), up: up(i), look: look && look(i), still: true }))), Object.assign({ look: 'ten', style: { '--c': k.c }, key: 'row-' + r }, at && at(r))));

  // ---------------- the grid: the main menu ----------------
  function front(t) {
    const p = progress(t), open = r => ({ go: { players: [{ kind: 'human', name: 'You' }], options: { progress: p, mode: 'row', row: r } } });
    return t.screen([
      t.library('lib'), t.bar(t.title('Memorize Pi'), 'name'),
      t.col(grid(t, i => p.rows[Math.floor(i / PER)], r => Object.assign({ label: `Row ${r + 1}${p.rows[r] ? ', cleared' : ''}` }, open(r))), { look: 'board', fit: sizes(t) }),
      t.panel([t.text('Tap a row to practice it.', 'say'), t.grid([t.button('Checkpoints', Object.assign({ look: 'go', note: `${E.cleared(p)} of ${E.ROWS}` }, open(E.firstOpen(p)))),
        t.button('Gauntlet', { look: 'dare', note: best(p), go: { players: [{ kind: 'human', name: 'You' }], options: { progress: p, mode: 'gauntlet' } } })], 'two'), t.grid([t.button('How to play', { look: 'quiet', open: 'how' }), t.button('Settings', { look: 'quiet', do: 'settings' }), t.achievements('quiet')], 'pair')]), t.credits(),
    ], 'side');
  }
  const close = (t, text) => t.button(text, { look: 'go', close: true });
  const sheets = {
    how: t => {
      const up = (n, o) => t.chit(n, Object.assign({ shape: 'tile' }, o)), down = () => t.chit('π', { shape: 'tile', c: '#4a5a8a', ink: '#ffffffa0' });
      return { kids: [t.howTo({ steps: [
        { pic: [up(1), up(4), up(1), up(5)], title: 'Learn a row', text: 'Tap it. Flip all up and study. Then flip all down.' },
        { pic: [t.bunch(['💬'], '“four!”'), '→', up(1), up(4, { ring: true }), down(), down()], title: 'Say it, then check', text: 'Say each digit, then flip its card. All ten with no mistakes clears the row.' },
        { pic: [up(1), up(4), t.chit(1, { shape: 'tile', c: '#ffd9d4', ink: '#c4232f' }), down()], title: 'Made a mistake?', text: 'Tap “I messed up”. The digit to learn gets a red frame.' },
        { pic: [up('3.'), up(1), up(4), up(1), '→', '…'], title: 'The Gauntlet', text: 'Start at 3. and flip the cards in order. How far can you go?' },
      ] }), close(t, 'Got it')] };
    },
  };

  // ---------------- one row, and the Gauntlet ----------------
  const back = t => t.button('‹ Back to grid', { look: 'back', do: 'home' }), miss = t => t.button('I messed up', { look: 'miss', tap: 'miss' });
  function oneRow(t, s) {
    const a = s.row * PER, done = s.phase === 'cleared', missed = Number.isInteger(s.missed), f = sizes(t, s);
    return t.screen([
      t.bar([back(t), t.title(`Row ${s.row + 1} `, { note: `${a + 1} to ${a + PER}` })]),
      t.box([s.row ? null : three(t, f.lines === 2 ? 'top' : ''), t.zone('row', { look: 'cards', style: { '--cols': PER / f.lines } })], { look: 'board one', fit: f }),
      t.panel([t.text(done ? (E.allCleared(s) ? `All ${E.ROWS} rows cleared!` : `Row ${s.row + 1} cleared!`) : s.live ? 'Say each digit. Then flip to check.' : missed ? missedIt(a + s.missed) + ' Flip all down to try again.' : 'Practice time! Then flip all down.', 'say'),
        t.grid([['up', 'Flip all up'], ['down', 'Flip all down']].map(([k, w]) => t.button(w, { look: E.nextStep(s) === k ? 'go' : '', tap: k })), 'two'), miss(t)]),
    ], done ? 'party' : '');
  }
  const newBest = s => s.phase === 'over' && s.result > (s.before || 0);
  function gauntlet(t, s) {
    const over = s.phase === 'over', missed = E.missedAt(s);
    return t.screen([
      t.bar([t.title('Gauntlet'), missed < 0 ? null : t.text(missedIt(missed), 'slip')]),
      t.col(grid(t, i => i < s.n, null, i => (s.phase === 'run' && i === s.n ? 'next' : i === missed ? 'missed' : '')), { look: 'board tap', fit: sizes(t), tap: 'next', quick: true, label: 'Flip the next card' }),
      t.panel(over ? [t.row([t.text(digits(s.result), 'result'), t.text(newBest(s) ? 'New best!' : best(s.progress), 'best')], 'end'), t.grid([t.button('Try again', { look: 'go', tap: 'again' }), missed < 0 ? null : t.button(`Practice row ${Math.floor(missed / PER) + 1}`, { tap: 'practice' }), t.button('Back to grid', { do: 'home' })].filter(Boolean), missed < 0 ? 'two' : 'three')]
        : [t.text(s.phase === 'party' ? 'All 100 digits!' : s.n ? digits(s.n) + (s.before ? ` · Best ${s.before}` : '') : 'Say a digit. Then tap to check.', 'say'),
          t.grid([t.button('Stop', s.n ? { tap: 'stop' } : { do: 'home' }), miss(t)], 'run')]),          // (nothing flipped yet: no run to keep)
    ], 'side' + (s.phase === 'party' ? ' party' : ''));
  }
  return {
    css: typeof MemorizePiTheme === 'string' ? MemorizePiTheme : '', pieces, sheets, front,
    zones: v => ({ row: { items: v.s.mode === 'row' ? v.s.up.map((u, i) => ({ id: cardId(v.s.row * PER + i), up: !!u, look: v.s.missed === i ? 'missed' : '' })) : [] } }),
    ui: (m, t) => (m.move === 'flip' ? { tap: t.view.s.mode === 'row' ? cardId(t.view.s.row * PER + m.args.i) : 'next' } : m.move === 'next' ? null : { tap: m.move }),
    screen: t => (t.view.s.mode === 'row' ? oneRow : gauntlet)(t, t.view.s),
    // a cleared row: the cards jump, confetti, then the next row (after the last one, the grid). All ten rows or all 100 digits: more of both. A new best: confetti
    cue(t) {
      const s = t.view.s, colours = D.rows.map(r => r.c);
      const all = [{ kind: 'wave', each: 16, times: 2 }, { kind: 'confetti', n: 140, ms: D.party.all, colours }];
      if (s.mode === 'row' && E.allCleared(s)) return { key: 'rows', waits: true, ms: D.party.all, sound: 'fanfare', fx: all, do: 'home' };
      if (s.phase === 'cleared') return Object.assign({ key: 'row ' + s.row, ms: D.party.row, sound: 'win', fx: [{ kind: 'wave' }, { kind: 'confetti', n: 36, ms: D.party.row, colours }] }, s.row + 1 < E.ROWS ? { move: { move: 'next', args: {} } } : { do: 'home' });
      if (s.phase === 'party') return { key: 'all', waits: true, ms: D.party.all, sound: 'fanfare', fx: all, move: { move: 'finish', args: {} } };
      if (newBest(s) && s.result < E.ALL) return { key: 'best', sound: 'good', fx: [{ kind: 'confetti', n: 60, ms: D.party.best, colours }] };          // (100 has had its own)
      return null;
    },
    drawn(t) { if (!t.front && JSON.stringify(t.keep('progress', null)) !== JSON.stringify(t.view.s.progress)) t.save(NAME, t.view.s.progress); },
    rush: { moves: true },          // (a tap brings the next row at once; the big parties are left whole)
    motion: { ms: 380, enter: 'right' },          // (a row opens from its place on the grid; the next row slides in)
    tips: false, frontMove: false, end: false,
    settings: [],
    resets: [{ id: 'game', label: 'Rows cleared and the best Gauntlet', keys: ['look-progress'] }],          // (one part, so nothing to tick: there is no Continue here, so the row on the table is nothing to keep)
  };
})();

;
/* ==== games/memorize-pi/achievements.js ==== */
// This game's achievements (engine/achievements.js, spec/achievements.md). Why the platinum ones: NOTES.md.
(() => {
  const all = p => Engine.cleared(Engine.cleanProgress(p)) === Engine.ROWS;
  // the digits of the best Gauntlet run, once it is over (until then the last card can still be one you missed)
  const run = (id, title, text, n) => ({ id, tier: 'platinum', title, text, when: s => s.s.mode === 'gauntlet' && s.s.phase === 'over' && s.s.progress.best >= n, before: store => (store.json('look-progress') || {}).best >= n });
  TL.achievements.define('memorize-pi', [
    { id: 'all-rows', tier: 'gold', title: 'All 100 digits', text: 'Clear all ten rows.', when: s => s.s.phase === 'cleared' && all(s.s.progress), before: store => { const { rows } = store.json('look-progress') || {}; return Array.isArray(rows) && rows.slice(0, 10).filter(Boolean).length === 10; } },
    run('run-50', 'Halfway round', 'Get 50 digits right in a single Gauntlet run.', 50),
    run('run-100', 'Full circle', 'Get all 100 digits right in a single Gauntlet run.', 100),
  ]);
})();

;
/* ==== games/memorize-pi/game.js ==== */
/* Memorize Pi on the engine (TL.defineGame). The rules are rules.js, the table is table.js, its colours theme.js. The state is { s }. */
const MemorizePiGame = (() => {
  const E = Engine, D = GAME_DATA, WORDS = { flip: 'Flip a card', up: 'Flip all up', down: 'Flip all down', miss: 'I messed up', next: 'Next row', stop: 'Stop', finish: 'Finish', again: 'Try again', practice: 'Practice the row' };
  const moves = {}; for (const m of Object.keys(WORDS)) moves[m] = (st, a) => E.move(st.s, m, a && a.i);
  return TL.defineGame({
    id: 'memorize-pi', version: 1,
    title: D.title, tagline: 'Learn 100 digits of pi, one row at a time.', credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 1, max: 1 },
    components: MemorizePiPieces.components, faces: MemorizePiPieces.faces, layout: MemorizePiPieces.layout,
    theme: 'felt',
    reload: 'table',          // (an iPad that loads the page again by itself must not end a long run)
    table: MemorizePiTable, undoRow: false,          // (no Undo: a flip is taken back by flipping again)
    help: 'Learn a row: tap it. Flip all up and study. Then flip all down.\n\nCheckpoints: say each digit, then flip its card to check. Flip all ten with no mistakes to clear the row.\n\nGauntlet: start at 3. and see how far you get.\n\nMade a mistake? Tap I messed up. The digit to learn gets a red frame.',
    setup: o => ({ s: E.newState(o.options || {}) }),
    active: () => [0],
    isOver: () => false,
    moves,
    // (all from the shared set: this game is about the digits)
    soundFor: (before, after, mv) => ({ flip: 'flip', up: 'shuffle', down: 'shuffle', next: 'draw', again: 'draw', practice: 'draw', miss: 'miss' }[mv.move] || null),
    candidates: st => {
      const s = st.s, out = [], A = (move, args) => out.push({ move, args: args || {} });
      if (s.mode === 'row' && s.phase === 'play') { s.up.forEach((_, i) => A('flip', { i })); A('up'); A('down'); if (s.live) A('miss'); }
      else if (s.mode === 'row') { A('miss'); if (s.row + 1 < E.ROWS) A('next'); }
      else { if (s.phase === 'run') A('flip'); if (s.phase !== 'over' && s.n) A('miss'); if (s.phase === 'run' && s.n) A('stop'); if (s.phase === 'party') A('finish'); if (s.phase === 'over') A('again'); if (E.missedAt(s) >= 0) A('practice'); }
      return out;
    },
    viewFor: st => ({ s: st.s }),
    describe: m => WORDS[m.move] || m.move,
  });
})();

;
