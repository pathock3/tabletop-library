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
  const back = t => t.button('‹ Back to grid', { look: 'back', do: 'home' }), miss = t => t.button('I messed up', { look: 'miss', mid: true, tap: 'miss' });
  function oneRow(t, s) {
    const a = s.row * PER, done = s.phase === 'cleared', missed = Number.isInteger(s.missed), f = sizes(t, s);
    return t.screen([
      t.bar([back(t), t.title(`Row ${s.row + 1} `, { note: `${a + 1} to ${a + PER}` })]),
      t.box([s.row ? null : three(t, f.lines === 2 ? 'top' : ''), t.zone('row', { look: 'cards', style: { '--cols': PER / f.lines } })], { look: 'board one', fit: f }),
      t.panel([t.text(done ? (E.allCleared(s) ? `All ${E.ROWS} rows cleared!` : `Row ${s.row + 1} cleared!`) : s.live ? 'Say each digit. Then flip to check.' : missed ? missedIt(a + s.missed) + ' Flip all down to try again.' : 'Practice time! Then flip all down.', 'say'),
        t.grid([['up', 'Flip all up'], ['down', 'Flip all down']].map(([k, w]) => t.button(w, { look: E.nextStep(s) === k ? 'step go' : 'step', tap: k })), 'two'), miss(t)]),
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
    buttons: { main: ['go', 'dare', 'step', 'miss'] },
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
    rush: { mine: x => (x.kind === 'move' ? 'skip' : ''), moves: true },          // (a tap brings the next row at once, for a cleared row has nothing more to show; the big parties are left whole)
    motion: { ms: 380, enter: 'right' },          // (a row opens from its place on the grid; the next row slides in)
    tips: false, frontMove: false, end: false,
    settings: [],
    resets: [{ id: 'game', label: 'Rows cleared and the best Gauntlet', keys: ['look-progress'] }],          // (one part, so nothing to tick: there is no Continue here, so the row on the table is nothing to keep)
  };
})();
