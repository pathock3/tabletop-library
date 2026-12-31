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
  const level = (levelIndex, practice) => t => { t.sound('tick'); return { players: [{ kind: 'human', name: 'You' }], options: { levelIndex, practice, now: t.clock() }, seed: seed() }; };

  // ---------------- the main menu ----------------
  // the round left on the table: { index, practice }, or null
  function left(t) {
    const x = t.savedGame(), r = x && x.state && x.state.r;
    return !r || r.phase === 'done' || !E.levels[r.levelIndex] ? null : { index: r.levelIndex, practice: !!r.practice };
  }
  const goOn = { do: 'continue', sound: 'tick' };
  function menu(t) {
    const btn = (w, o) => t.button(w, Object.assign({ look: 'btn' }, o)), first = P.continueIndex(records(t)) === null && !left(t);          // (nothing to choose from yet: Play goes straight to level A)
    return t.screen([
      t.library('libback'),
      t.box([t.title(D.title), t.text(T.tagline, 'tag')], 'head'),
      t.box(t.grid([3, 1, 4, 2].map((n, i) => card(t, n, true, { style: { '--i': i } })), 'fan'), { look: 'hero', fit: fits(2, 2, { max: 150, pad: [30, 48] }) }),
      t.box([btn(T.play, first ? { go: level(0, false) } : { set: { screen: 'levels' }, sound: 'tick' }), btn(T.highScores, { set: { screen: 'scores' }, sound: 'tick' }), btn(T.howToPlay, { open: 'rules' }), btn(T.settings, { do: 'settings' })], 'buttons'),
      t.credits(),
    ], { look: t.lib ? 'menu haslib' : 'menu', key: 'menu' });
  }
  const heading = (t, title) => t.bar([t.button('‹', { look: 'back-btn', label: 'Back', set: { screen: 'menu' }, sound: 'tick' }), t.title(title), t.box()], 'shead');
  // Play: every level with its best time, the ones not reached yet dimmed. The round left on the table goes on where it stopped.
  function levels(t) {
    const p = records(t), next = P.continueIndex(p), top = next === null ? 0 : next, on = left(t);
    const tile = L => { const going = !!on && !on.practice && on.index === L.index, open = L.index <= top || going, rec = P.recordsFor(p, L.index), time = rec && E.formatTime(rec.timeMs);
      return t.button('', Object.assign({ look: 'lv' + (going ? ' going' : ''), off: !open, label: `Level ${L.id}${going ? ', ' + T.inProgress : open ? '' : ', locked'}${time ? `, ${T.best.toLowerCase()} time ${time}` : ''}`, kids: [t.text(L.id, 'ln'), t.text(going ? T.inProgress : `${L.rows}×${L.cols}`, 'lg'), time ? t.text(time, 'lt') : null] }, going ? goOn : { go: level(L.index, false) })); };
    return t.screen([heading(t, T.pickLevel), t.scroll(t.grid(E.levels.map(tile), 'lvgrid'), 'lvs')], { look: 'levels', key: 'levels' });
  }
  function scores(t) {
    const p = records(t), hi = P.highestIndex(p), on = left(t);
    const line = L => { const rec = P.recordsFor(p, L.index), none = rec ? '' : ' none';
      return t.button('', Object.assign({ look: 'line' + (L.index === hi ? ' hi' : ''), kids: [t.text(L.id, 'rl'), t.text(`${L.rows}×${L.cols}`, 'rg'), t.text(rec ? E.formatTime(rec.timeMs) : T.noRecord, 'rt' + none), t.text(rec ? String(rec.mistakes) : T.noRecord, 'rm' + none), t.text('▸', 'ch')] }, on && on.practice && on.index === L.index ? goOn : { go: level(L.index, true) })); };
    return t.screen([
      heading(t, T.highScoresTitle),
      hi >= 0 ? t.row([t.text(`★ ${E.levels[hi].id}`, 'hi')], 'sub') : null,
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
    menu: t => ({ look: 'gmenu', shade: 'drop', kids: t.menu([t.button(T.menuItems[0], { open: 'rules' }), t.button(T.menuItems[1], { do: 'home' }), t.button(T.settings, { do: 'settings', shut: true }), 'engine'], '') }),
  };

  // ---------------- the table ----------------
  // beside every figure that set no record: the record it was up against ("how close was I?")
  function results(t, r) {
    const b = t.v.won || { badges: {}, best: {} }, last = r.levelIndex + 1 >= E.levelCount(), vals = { level: r.def.id, mistakes: String(r.mistakes), time: E.formatTime(r.timeMs) };
    const col = (k, i) => t.box([t.text(T.columns[i], 'lab'), t.text(vals[k], 'val'), t.box(b.badges[k] ? t.text(T.newRecord, 'record') : b.best[k] ? t.text(`${T.best} ${b.best[k]}`, 'best') : null, 'slot')], 'col');
    const ok = r.practice ? { do: 'home', at: { screen: 'scores' }, sound: 'tick' } : last ? { do: 'home', sound: 'tick' } : { tap: 'deal', sound: 'tick' };
    const on = t.button(r.practice ? T.done : last ? T.mainMenu : T.nextLevel, Object.assign({ look: 'btn gold ok' }, ok));
    return t.box(t.box([t.grid(Object.keys(vals).map(col), 'cols'), t.row([t.button(T.again, { look: 'btn ok', tap: 'again', sound: 'tick' }), on], 'next')], 'sheet'), { look: 'over results', key: 'results' });
  }
  function screen(t) {
    const r = t.view.r, label = E.primaryLabel(r);
    return t.screen([
      t.bar([t.menuButton('mbtn'), t.row([t.text(r.def.id, 'id'), r.practice ? t.text(T.practice, 'mode') : null], 'lvl'), t.box()], 'top'),
      t.box(t.zone('board', { look: 'board', style: { '--cols': r.def.cols } }), { look: 'boardwrap', key: 'board ' + key(r), fit: fits(r.def.rows, r.def.cols, { pad: [2 * D.ui.boardPadding, 2 * D.ui.boardPadding] }) }),
      t.box(t.button(label || T.flip, { look: 'btn gold flip' + (label ? '' : ' none'), tap: 'flip' }), 'dock'),
      r.phase === 'done' ? results(t, r) : null,
    ], 'play');
  }

  // ---------------- what a move does on the screen ----------------
  const wave = (r, from) => E.waveDelays(r.def.rows, r.def.cols, from);
  function after(t, m, before, res) {
    const was = before.r, r = t.view.r, out = res.out || {}, a = m.args;
    if (m.move === 'deal') { t.v.won = t.v.wrong = null; t.v.delays = []; t.v.key = key(r); t.sound('riffle'); return; }
    if (m.move !== 'tap' && m.move !== 'flip') return;
    const turned = r.layout.map((n, i) => i).filter(i => r.faceUp[i] !== was.faceUp[i]), chime = () => t.sound('chime', { rate: Math.pow(2, E.chimeSemitones(out.number, r.def.count) / 12) });
    t.v.delays = m.move === 'flip' ? wave(r, 0) : out.type === 'wrong' ? wave(r, a.pos) : [];
    if (m.move === 'flip') t.v.wrong = null;
    if (out.type === 'wrong') { t.v.wrong = a.pos; t.sound('miss'); t.sound('riffle', { after: 140 }); t.fx([{ kind: 'no', of: cardId(r.layout[a.pos]) }, { kind: 'shake', zone: 'board', ms: D.ui.shakeMs }]); }
    else if (m.move === 'flip') t.sound('riffle'); else if (out.type === 'toggle') t.sound('flip'); else chime();
    const right = out.type === 'correct' || out.type === 'complete', hops = turned.filter(i => out.type !== 'wrong' || i !== a.pos);
    t.fx({ kind: 'hop', of: hops.map(i => cardId(r.layout[i])), size: right ? 1.09 : 1.07, ms: right ? 340 : 460, delays: hops.map(i => t.v.delays[i] || 0) });
    if (out.type === 'complete') finish(t, out.result);
  }
  function finish(t, res) {
    const p = records(t), rec = P.recordsFor(p, res.levelIndex), was = rec && Object.assign({}, rec), hi = P.highestIndex(p); let badges = {};          // (what the records were before this round)
    if (!res.practice) { badges = P.applyResult(p, res).badges; t.save('records', p); }
    t.v.won = { badges, best: { level: hi >= 0 ? E.levels[hi].id : '', mistakes: was ? String(was.mistakes) : '', time: was ? E.formatTime(was.timeMs) : '' } };
    t.sound('fanfare', { after: 260 });
    if (badges.level || badges.mistakes || badges.time) t.sound('sparkle', { after: 1100 });
  }

  return {
    css: typeof AdvancedCountingTheme === 'string' ? AdvancedCountingTheme : '',
    pieces: { card: (p, t) => card(t, p.n, p.up, { look: p.look, label: p.up ? `Card ${p.n}` : 'A card, face down', deals: p.deals, style: { '--d': (t.v.delays[p.index] || 0) + 'ms' }, quick: true }) },
    zones: (v, t) => { const r = v.r, w = wave(r, 0), counted = r.phase === 'recall' || r.phase === 'done';
      return { board: { items: r.layout.map((n, i) => ({ id: cardId(n), up: r.faceUp[i], deals: w[i], look: r.faceUp[i] && counted ? 'gilt' : t.v.wrong === i ? 'wrong' : '' })) } }; },
    ui: (m, t) => ({ tap: m.move === 'tap' ? cardId(t.view.r.layout[m.args.pos]) : m.move === 'deal' && m.args.levelIndex === t.view.r.levelIndex ? 'again' : m.move }),
    vars: () => ({ screen: 'menu', delays: [], wrong: null, won: null, key: null }),
    front: t => (t.v.screen === 'scores' ? scores : t.v.screen === 'levels' ? levels : menu)(t), screen, sheets, after,
    fresh(t) { const k = key(t.view.r); t.v.won = t.v.wrong = null; t.v.delays = []; if (t.v.key !== k) { t.v.key = k; t.sound('riffle'); } },
    // the time of the touch goes with every move, and a level that is dealt gets a chance of its own
    stamp: (m, t) => Object.assign({ now: t.clock() }, m.move === 'deal' ? { seed: seed() } : null),
    // the clock stops while nobody can see the cards
    pause(t, on) { const r = t.view.r; if (r.phase !== 'done' && r.paused !== on) t.play({ move: on ? 'pause' : 'resume', args: {} }); },
    errors: () => '',
    // a level counted: confetti; the last one: the whole party (its own fanfare plays with both)
    won(t) { const r = t.view.r; return r.phase !== 'done' ? null : { key: key(r), sound: false, small: r.practice || r.levelIndex + 1 < E.levelCount(), words: 'You did it!', note: 'Every level counted' }; },
    // once: the profiles (with their records) from the old game come along
    carry: [['look-profiles', 'tabletop-library-advanced-counting-profiles']],
    tips: false, sounds: false, sound: true, endSounds: false, end: false,
    settings: ['sound'],
    resets: [
      { id: 'game', label: 'Round in progress' },
      { id: 'scores', label: 'High scores', note: 'And the levels you have unlocked', keys: ['look-records', 'look-profiles', 'look-profiles-from'] },
    ],
  };
})();
