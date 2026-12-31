/* =====================================================================
   Flip Wizard: its table, laid out from the engine's parts (engine/scene.js). One wizard's side fills the screen; two people at one iPad each have
   half of it, face to face (the engine's split screen draws this table twice). The minute runs on the screen (tick) and ends with the move `time`.
   Sizes and colours: theme.js. The symbols are drawn in pieces.js.
   ===================================================================== */
const FlipWizardTable = (() => {
  const D = GAME_DATA, E = FlipRules, P = FlipWizardPieces, Y = D.symbols, LEVELS = [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']];
  const says = (n, you, they) => (n === 'You' ? 'You ' + you : n + ' ' + they), other = t => 1 - t.me, face = t => !!(t.view.cfg && t.mine.length > 1);
  const mark = (t, id, look, two) => t.art('symbol', [id, !!two], look);

  // when the cards have just turned down, the next symbol has just come up or the battle is just there, a tap meant for what was there before does nothing for a moment
  const step = v => [v.round, v.phase, v.k].join('-'), early = t => ['flip', 'battle'].includes(t.view.phase) && t.v.step !== step(t.view), EARLY = .6;

  // ---------------- the grid ----------------
  function card(t, i, seat, small) {
    const v = t.view, c = v.grid[seat][i], mine = !small && seat === t.me, study = v.phase === 'memorise' && mine, hid = study && t.v.hid[i], up = !!c && !hid, P0 = v.pairs[v.k], flip = v.phase === 'flip' && mine && !v.done[seat];
    const past = v.phase === 'flip' && mine && P0 && !v.up[seat][i] && v.wrong[seat] !== i && E.lineOf(i, P0.arrow) < v.line[seat], good = v.up[seat][i], bad = v.wrong[seat] === i;
    return t.card(null, Object.assign({ front: { pic: c ? mark(t, E.symbolOf(c), '', E.worth(c) === 2) : null, two: c && E.worth(c) === 2 ? '×2' : null }, back: { star: '✦' }, up, key: (small ? 's' : 'c') + seat + '-' + i, style: c ? { '--c': Y[E.symbolOf(c)].dark } : {}, look: [small ? 'small' : '', seat ? 'day' : 'nite', good ? 'good' : '', bad ? 'bad' : '', past ? 'past' : '', v.phase === 'battle' || v.phase === 'over' ? (good ? '' : 'spent') : ''].filter(Boolean).join(' '), label: up ? Y[E.symbolOf(c)].one : 'A card, face down' },
      study && !v.ready[seat] ? { quick: true, run: t => { t.v.hid = Object.assign({}, t.v.hid, { [i]: !t.v.hid[i] }); } } : flip && !early(t) ? { quick: true, tap: 'c-' + i, why: v.up[seat][i] ? undefined : 'You cannot go back' } : {}));
  }
  const grid = (t, seat, small) => t.box(t.grid(Array.from({ length: E.N * E.N }, (_, i) => card(t, i, seat, small)), 'cards'), { look: small ? 'far' : 'near', key: (small ? 'far' : 'near') + v5(t), fit: { cols: 5, lines: 5, gap: small ? 3 : 7, tall: 1, wide: 1.25, max: small ? 40 : 170 } });
  const v5 = t => t.view.round;

  // ---------------- what stands around it ----------------
  function health(t, seat) {
    const v = t.view, h = v.hp[seat], d = v.report ? v.report.change[seat] : 0;
    return t.col([t.row([t.text(`**${t.names[seat]}**`, 'who'), d ? t.text((d > 0 ? '+' : '−') + Math.abs(d), d > 0 ? 'up' : 'hurt') : null, t.count(Math.max(h, h), { key: 'hp-' + seat, down: true, look: 'hp', step: 60 })], 'line'), t.gauge(h / D.health, { colour: h > D.health / 2 ? '#5fd68a' : h > D.health / 4 ? '#f2b63c' : '#ef5a4a' })], { look: 'health' + (seat ? ' day' : ' nite'), key: 'health-' + seat });
  }
  // the four pairs of this round: which symbol, and which way
  const pairs = t => { const v = t.view; return t.row(v.pairs.map((p, i) => t.col([mark(t, p.symbol, 'sym'), t.art('pointer', [p.arrow], 'arr')], { look: 'pair' + (v.phase === 'flip' && i === v.k ? ' now' : i < v.k ? ' gone' : ''), key: 'pair-' + i, label: `${Y[p.symbol].name}, going ${p.arrow}` })), 'pairs'); };
  const left = t => Math.max(0, Math.ceil(t.view.cfg.secs - (t.v.clock || 0)));
  function status(t) {
    const v = t.view, foe = t.names[other(t)], p = v.pairs[v.k], a = p && D.arrows[p.arrow];
    if (v.phase === 'memorise') return v.ready[t.me] ? t.text(`Waiting for ${foe}…`, 'status') : t.text('**Memorise your cards.** Tap one to test yourself.', 'status');
    if (v.phase === 'flip' && !v.done[t.me]) return t.text(`${v.wrong[t.me] !== null ? '**Wrong card!** Now' : 'Flip'} **${Y[p.symbol].name.toLowerCase()}**, ${a.by} by ${a.by}, going **${a.name}**.`, 'status');
    if (v.phase === 'flip') return t.text(v.wrong[t.me] !== null ? `Wrong card! Waiting for ${foe}…` : `Waiting for ${foe}…`, 'status' + (v.wrong[t.me] !== null ? ' oops' : ''));
    return null;
  }
  const clock = t => t.live(t => t.row([t.gauge(1 - (t.v.clock || 0) / t.view.cfg.secs, 'time'), t.text(String(left(t)), 'secs')], 'clock' + (left(t) <= 10 ? ' low' : '')), {});
  function action(t) {
    const v = t.view;
    if (v.phase === 'memorise') return t.button(v.ready[t.me] ? 'Waiting…' : 'I am ready', { look: 'go main', tap: 'ready', key: 'main', off: v.ready[t.me], confirm: left(t) > 5 ? 'Tap again to hide them' : undefined });
    return t.button(v.done[t.me] ? 'Waiting…' : 'Done with these', { look: 'go main', tap: early(t) ? undefined : 'done', key: 'main', off: v.done[t.me] });
  }

  // ---------------- the battle ----------------
  function battle(t) {
    const v = t.view, R = v.report, over = v.phase === 'over', me = t.me, W = E.winner(v), n = i => t.names[i];
    const line = x => {
      const who = x.hurt !== null ? n(x.hurt) : x.heals !== undefined ? n(x.heals) : '', what = x.hurt !== null ? t.text(`${who} −${x.n}`, 'hurt') : x.heals !== undefined ? t.text(`${who} +${x.n}`, 'up') : t.text('blocked', 'even');
      return t.row([t.row([t.text(String(x.a), 'n'), mark(t, x.hit, 'sm')], 'side' + (x.seat ? ' day' : ' nite')), t.text('against', 'vs'), t.row([t.text(String(x.b), 'n'), mark(t, x.stop, 'sm')], 'side' + (x.seat ? ' nite' : ' day')), what], 'clash');
    };
    const title = !over ? `Round ${v.round}` : W < 0 ? 'Both wizards lose' : says(n(W), 'win!', 'wins!');
    const next = E.nextHandicap(v), note = !over ? null : W < 0 ? (v.hp[0] === v.hp[1] ? null : `${n(v.hp[0] < v.hp[1] ? 0 : 1)} lost most.`) : next[W] ? `Next game, ${n(W) === 'You' ? 'you start' : n(W) + ' starts'} with ${D.health - next[W]} health.` : null;
    return t.col([t.title(title, 'big'), t.col(R.lines.slice().sort((a, b) => (a.seat === me ? 0 : 1) - (b.seat === me ? 0 : 1)).map(line), 'clashes'), note ? t.text(note, 'note') : null,
      over ? t.row([t.button('Play again', { look: 'go', go: again(t) }), t.button('Main menu', { do: 'home' })], 'ends')
        : t.button(v.ready[me] ? `Waiting for ${n(1 - me)}…` : 'Next round', { look: 'go main', tap: early(t) ? undefined : 'ready', key: 'main', off: v.ready[me] })], { look: 'battle', key: 'battle' });
  }
  function screen(t) {
    const v = t.view, wide = t.W > t.H * 1.1, two = face(t), busy = v.phase === 'memorise' || v.phase === 'flip';
    const top = t.bar([t.menuButton('menu'), health(t, t.me), health(t, other(t))]);
    if (v.phase === 'ready') return t.screen([top, t.col([t.title('Ready?', 'big'), t.text(`You have ${v.cfg.secs} seconds to memorise 25 cards.`, 'status'), t.button(v.ready[t.me] ? `Waiting for ${t.names[other(t)]}…` : 'Deal the cards', { look: 'go main', tap: 'ready', off: v.ready[t.me] })], 'middle')], 'play');
    if (!busy) return t.screen(wide ? [t.row([grid(t, t.me), t.col([top, battle(t)], 'beside')], 'across')] : [top, two && t.H < 560 ? null : grid(t, t.me), battle(t)], 'play' + (wide ? ' wide' : ''));
    const info = [v.phase === 'flip' ? pairs(t) : null, v.phase === 'memorise' ? clock(t) : null, status(t), two ? null : grid(t, other(t), true), action(t)];
    return t.screen(wide ? [t.row([grid(t, t.me), t.col([top].concat(info), 'beside')], 'across')]
      : [top, v.phase === 'flip' ? pairs(t) : null, v.phase === 'memorise' ? clock(t) : null, status(t), grid(t, t.me), t.row([two ? null : grid(t, other(t), true), action(t)], 'foot')], 'play' + (wide ? ' wide' : ''));
  }

  // ---------------- the main menu ----------------
  function choices(t) { const k = t.keep('choices', {}) || {}; return Object.assign({ who: k.who === 'two' ? 'two' : 'one', level: LEVELS.some(([id]) => id === k.level) ? k.level : 'medium' }, { secs: E.clean(k).secs, keep: E.clean(k).keep }); }
  const people = c => (c.who === 'two' ? [{ kind: 'human', name: 'Night' }, { kind: 'human', name: 'Day' }] : [{ kind: 'human', name: 'You' }, { kind: 'bot', level: c.level, name: 'Wizard' }]);
  const start = t => { const c = choices(t); return { players: people(c), split: c.who === 'two', options: { secs: c.secs, keep: c.keep } }; };
  const again = t => ({ split: face(t), options: { secs: t.view.cfg.secs, keep: t.view.cfg.keep, handicap: E.nextHandicap(t.view) } });
  function front(t) {
    const c = choices(t), kept = t.savedGame(), going = !!kept && !kept.over, set = x => ({ run: () => t.save('choices', Object.assign({}, c, x)) });
    return t.screen([
      t.library('back'), t.box([t.art('cover', [], 'cover'), t.title('Flip **Wizard**', 'logo')], 'scene'),
      t.text('Memorise your spells. Flip them fast. Outwit the other wizard.', 'tagline'),
      t.col([
        t.choice(c.who, [['one', 'Against the computer'], ['two', 'Two people, face to face']], who => set({ who })),
        c.who === 'one' ? t.choice(c.level, LEVELS, level => set({ level })) : null,
        t.text('Time to memorise', 'label'), t.choice(c.secs, D.secs.map(n => [n, n + ' seconds']), secs => set({ secs })),
        t.text('Handicap: whoever wins starts the next game with less health', 'label'), t.choice(c.keep, [[true, 'On'], [false, 'Off']], keep => set({ keep })),
        going ? t.button('Continue', { look: 'go big', do: 'continue' }) : null,
        t.button('Play', { look: 'big' + (going ? '' : ' go'), go: start(t), confirm: going ? 'Tap again for a new game' : undefined }),
        t.button('Play online', { look: 'big', do: 'versus', confirm: going ? 'Tap again for a new game' : undefined }),
        t.row([t.button('How to play', { open: 'how' }), t.button('Settings', { do: 'settings' }), t.achievements()], 'two'),
      ], 'stack'),
      t.credits(),
    ], { look: 'front', whole: true, grow: 1.4 });
  }

  // ---------------- the pop-ups ----------------
  const count = id => Y[id].cards + 2 * Y[id].doubles;
  const how = () => `# How to play Flip Wizard
Take the other wizard\u2019s health down to nothing.
- **Memorise**: your 25 cards lie face up until the time is over. Then they all turn face down.
- **Flip**: four symbols come up, each with an arrow. Flip as many cards of that symbol as you can. Both wizards flip at the same time.
- **The arrow**: finish one row or column before you go to the next one it points to. You can never go back.
- **A wrong card** ends that symbol for you. It turns face down again.
- **The battle**: your swords hit their shields, your fireballs hit their force fields. Each one left over does 1 damage. Shields left over do 1 damage too, and each force field left over gives ${D.heal} health back.
- **Doubles** count as two.
- **A new round**: shuffle everything and go again. You both start with ${D.health} health.
- **Each deck** has ${D.symbols.sword.cards + D.symbols.sword.doubles} sword cards, ${D.symbols.fireball.cards + D.symbols.fireball.doubles} fireballs, ${D.symbols.shield.cards + D.symbols.shield.doubles} shields and ${D.symbols.force.cards + D.symbols.force.doubles} force fields.`;
  const sheets = { how: t => ({ stops: true, kids: [t.page(how()), t.button('Got it', { look: 'go', close: true })] }) };
  const menu = t => t.menu([t.button('How to play', { open: 'how' }), t.button('New game', { go: start(t), confirm: 'Tap again to leave this game' }), 'settings', 'engine', t.button('Main menu', { do: 'home' }), t.button('Back to the game', { look: 'go', close: true })]);

  function cover() {
    const stars = Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 137) % 640}" cy="${(i * 71) % 210}" r="${1 + i % 3}" fill="#fff" opacity="${.4 + (i % 4) * .15}"/>`).join('');
    const at = (id, x, y, r, s, bg) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-14" y="-14" width="128" height="128" rx="16" fill="${bg}" stroke="#1a1330" stroke-width="5"/>${P.symbol(id).replace(/<\/?svg[^>]*>/g, '')}</g>`;
    return `<svg viewBox="0 0 640 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${stars}<path d="M0 330V262Q160 212 320 258T640 246V330Z" fill="#150f2c"/>${at('fireball', 96, 128, -14, .95, '#f7f2e4')}${at('sword', 214, 158, -4, .95, '#3a2a6b')}${at('shield', 330, 152, 5, .95, '#f7f2e4')}${at('force', 446, 118, 13, .95, '#3a2a6b')}</svg>`;
  }

  return {
    versus: { now: true, start: t => { const c = choices(t); return { players: people(Object.assign({}, c, { who: 'one' })), options: { secs: c.secs, keep: c.keep } }; } },          // (Play online: a friend is the other wizard)
    css: typeof FlipWizardTheme === 'string' ? FlipWizardTheme : '', art: { symbol: P.symbol, pointer: P.pointer, cover }, screen, front, sheets, menu,
    vars: { hid: {}, clock: 0, round: 0, step: '', wait: 0 }, cover: () => false,
    // the minute: on every device; the one that drives the game ends it. How far it had run is kept, for a page that is opened again
    tick: { every: 200, all: true, run(t, secs) {
      const v = t.view; if (!v) return;
      if (early(t)) { t.v.wait += secs; if (t.v.wait >= EARLY) t.set({ step: step(v), wait: 0 }); return; }
      if (v.phase !== 'memorise') return;
      if (t.v.round !== v.round) { t.v.round = v.round; t.v.hid = {}; const k = t.keep('clock', null); t.v.clock = k && k.game === v.rng && k.round === v.round ? k.at : 0; }
      const was = left(t); t.v.clock += secs; if (left(t) < was && left(t) <= 5 && left(t) > 0 && t.me === t.mine[0]) t.sound('tick');          // (the last five seconds are heard, once for both halves of the screen)
      if (Math.floor(t.v.clock) !== t.v.kept) { t.v.kept = Math.floor(t.v.clock); t.save('clock', { game: v.rng, round: v.round, at: t.v.kept }); }
      if (t.v.clock >= v.cfg.secs && t.drives) t.play({ move: 'time', args: {} });
    } },
    fresh(t) { if (t.v.round !== t.view.round) { t.v.hid = {}; t.v.clock = 0; } },
    after(t, m) { if (m.move === 'flip') { const i = m.args.i, k = 'c' + t.me + '-' + i; if (t.view.wrong[t.me] === i) t.fx({ kind: 'no', of: k }); } },
    errors: text => text[0].toUpperCase() + text.slice(1) + '.',
    won(t) { const v = t.view, W = v.phase === 'over' ? E.winner(v) : -1; return v.phase !== 'over' ? null : { key: 'over', lost: W < 0 || !t.mine.includes(W), words: W < 0 ? 'Both lose' : says(t.names[W], 'win!', 'wins!'), note: 'The better memory wins' }; },
    settings: ['sound'],
    resets: [{ id: 'game', keys: ['look-clock'] }, { id: 'choices', note: 'The opponent, the time and the handicap on the main menu', keys: ['look-choices'] }],
  };
})();
