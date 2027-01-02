/* =====================================================================
   Flip Wizard: its table, laid out from the engine's parts (engine/scene.js). One wizard's side fills the screen; two people at one iPad each have
   half of it, face to face (the engine's split screen draws this table twice). The minute runs on the screen (tick) and ends with the move `time`.
   Sizes and colours: theme.js. The symbols are drawn in pieces.js.
   ===================================================================== */
const FlipWizardTable = (() => {
  const D = GAME_DATA, E = FlipRules, P = FlipWizardPieces, Y = D.symbols, { Rivals } = FlipBots;
  const says = (n, you, they) => (n === 'You' ? 'You ' + you : n + ' ' + they), other = t => 1 - t.me, face = t => !!(t.view.cfg && t.mine.length > 1);
  const mark = (t, id, look, two) => t.art('symbol', [id, !!two], look);

  // when the cards have just turned down, the next symbol has just come up or the battle is just there, a tap meant for what was there before does nothing for a moment
  const step = v => [v.round, v.phase, v.k].join('-'), early = t => ['flip', 'battle'].includes(t.view.phase) && t.v.step !== step(t.view), EARLY = .6;

  // ---------------- the grid ----------------
  function card(t, i, seat, small) {
    const v = t.view, c = v.grid[seat][i], mine = !small && seat === t.me, study = v.phase === 'memorise' && mine, hid = study && t.v.hid[i], up = !!c && !hid, P0 = v.pairs[v.k], flip = v.phase === 'flip' && mine && !v.done[seat];
    const past = v.phase === 'flip' && mine && P0 && P0.arrow && !v.up[seat][i] && v.wrong[seat] !== i && E.lineOf(i, P0.arrow, E.size(v)) < v.line[seat], good = v.up[seat][i], bad = v.wrong[seat] === i;
    return t.card(null, Object.assign({ front: { pic: c ? mark(t, E.symbolOf(c), '', E.worth(c) === 2) : null, two: c && E.worth(c) === 2 ? '×2' : null }, back: { star: '✦' }, up, key: (small ? 's' : 'c') + seat + '-' + i, style: c ? { '--c': Y[E.symbolOf(c)].dark } : {}, look: [small ? 'small' : '', seat ? 'day' : 'nite', good ? 'good' : '', bad ? 'bad' : '', past ? 'past' : '', v.phase === 'battle' || v.phase === 'over' ? (good ? '' : 'spent') : ''].filter(Boolean).join(' '), label: up ? Y[E.symbolOf(c)].one : 'A card, face down' },
      study && !v.ready[seat] ? { quick: true, run: t => { t.v.hid = Object.assign({}, t.v.hid, { [i]: !t.v.hid[i] }); } } : flip && !early(t) ? { quick: true, tap: 'c-' + i, why: v.up[seat][i] || !P0 || !P0.arrow ? undefined : 'You cannot go back' } : {}));
  }
  const grid = (t, seat, small) => t.box(t.grid(Array.from({ length: E.size(t.view) ** 2 }, (_, i) => card(t, i, seat, small)), { look: 'cards', style: { '--n': E.size(t.view) } }), { look: small ? 'far' : 'near', key: (small ? 'far' : 'near') + v5(t), fit: { cols: E.size(t.view), lines: E.size(t.view), gap: small ? 3 : 7, tall: 1, wide: 1.25, max: small ? 40 : 170 } });
  const v5 = t => t.view.round;

  // ---------------- what stands around it ----------------
  function health(t, seat) {
    const v = t.view, h = v.hp[seat], d = v.report ? v.report.change[seat] : 0;
    return t.col([t.row([t.text(`**${t.names[seat]}**`, 'who'), d ? t.text((d > 0 ? '+' : '−') + Math.abs(d), d > 0 ? 'up' : 'hurt') : null, t.count(Math.max(h, h), { key: 'hp-' + seat, down: true, look: 'hp', step: 60 })], 'line'), t.gauge(h / E.health(v), { colour: h > E.health(v) / 2 ? '#5fd68a' : h > E.health(v) / 4 ? '#f2b63c' : '#ef5a4a' }), t.face(seat, 'pic')], { look: 'health' + (seat ? ' day' : ' nite') + (t.opponent(seat) ? ' met' : ''), key: 'health-' + seat });
  }
  // the four symbols: which one you are matching and which are over. With the variant 'arrows' in the order they come, and which way
  const symbols = t => { const v = t.view, me = t.me; return t.row(E.SYMBOLS.map(k => t.col([mark(t, k, 'sym')], { look: 'pair' + (v.type[me] === k && !v.done[me] ? ' now' : v.shut[me].includes(k) ? ' gone' : ''), key: 'sym-' + k, label: Y[k].name + (v.type[me] === k ? ', now' : v.shut[me].includes(k) ? ', over' : '') })), 'pairs'); };
  const pairs = t => { const v = t.view; return !E.ordered(v) ? symbols(t) : t.row(v.pairs.map((p, i) => t.col([mark(t, p.symbol, 'sym'), p.arrow ? t.art('pointer', [p.arrow], 'arr') : null], { look: 'pair' + (v.phase === 'flip' && i === v.k ? ' now' : i < v.k ? ' gone' : ''), key: 'pair-' + i, label: Y[p.symbol].name + (p.arrow ? `, going ${p.arrow}` : '') })), 'pairs'); };
  const left = t => Math.max(0, Math.ceil(t.view.cfg.secs - (t.v.clock || 0)));
  function status(t) {
    const v = t.view, foe = t.names[other(t)], p = v.pairs[v.k], a = p && p.arrow && D.arrows[p.arrow];
    if (v.phase === 'memorise') return v.ready[t.me] ? t.text(`Waiting for ${foe}…`, 'status') : t.text('**Memorise your cards.** Tap one to test yourself.', 'status');
    if (v.phase === 'flip' && !p) {
      const now = v.type[t.me], shut = v.shut[t.me], last = shut[shut.length - 1], low = k => Y[k].name.toLowerCase();
      if (v.done[t.me]) return t.text((v.wrong[t.me] !== null ? `${Y[E.symbolOf(v.grid[t.me][v.wrong[t.me]])].name} were over! ` : '') + `Waiting for ${foe}…`, 'status' + (v.wrong[t.me] !== null ? ' oops' : ''));
      return t.text(!now ? '**Flip any card.** Then match it.' : `${last ? Y[last].name + ' are over. ' : ''}${last ? 'Now' : 'Flip'} **${low(now)}**: all you remember.`, 'status');
    }
    if (v.phase === 'flip' && !v.done[t.me]) return t.text(`${v.wrong[t.me] !== null ? '**Wrong card!** Now' : 'Flip'} **${Y[p.symbol].name.toLowerCase()}**${a ? `, ${a.by} by ${a.by}, going **${a.name}**.` : ': all you remember.'}`, 'status');
    if (v.phase === 'flip') return t.text(v.wrong[t.me] !== null ? `Wrong card! Waiting for ${foe}…` : `Waiting for ${foe}…`, 'status' + (v.wrong[t.me] !== null ? ' oops' : ''));
    return null;
  }
  const clock = t => t.live(t => t.row([t.gauge(1 - (t.v.clock || 0) / t.view.cfg.secs, 'time'), t.text(String(left(t)), 'secs')], 'clock' + (left(t) <= 10 ? ' low' : '')), {});
  function action(t) {
    const v = t.view;
    if (v.phase === 'memorise') return t.button(v.ready[t.me] ? 'Waiting…' : 'I am ready', { look: 'go main', tap: 'ready', key: 'main', off: v.ready[t.me], confirm: left(t) > 5 ? 'Tap again to hide them' : undefined });
    return t.button(v.done[t.me] ? 'Waiting…' : E.ordered(v) ? 'Done with these' : 'I am done', { look: 'go main', confirm: E.ordered(v) ? undefined : 'Tap again to stop', tap: early(t) ? undefined : 'done', key: 'main', off: v.done[t.me] });
  }

  // ---------------- the battle ----------------
  function battle(t) {
    const v = t.view, R = v.report, over = v.phase === 'over', me = t.me, W = E.winner(v), n = i => t.names[i];
    const line = x => {
      const who = x.hurt !== null ? n(x.hurt) : x.heals !== undefined ? n(x.heals) : '', what = x.hurt !== null ? t.text(`${who} −${x.n}`, 'hurt') : x.heals !== undefined ? t.text(`${who} +${x.n}`, 'up') : t.text('blocked', 'even');
      return t.row([t.row([t.text(String(x.a), 'n'), mark(t, x.hit, 'sm')], 'side' + (x.seat ? ' day' : ' nite')), t.text('against', 'vs'), t.row([t.text(String(x.b), 'n'), mark(t, x.stop, 'sm')], 'side' + (x.seat ? ' nite' : ' day')), what], 'clash');
    };
    const L = D.campaign[v.camp], on = L && over && t.onward(D.campaign, v.camp, { won: W === 0, go: against }), title = !over ? `Round ${v.round}` : on && on.title ? on.title : W < 0 ? 'Both wizards lose' : says(n(W), 'win!', 'wins!');
    const next = E.nextHandicap(v), note = !over ? null : W < 0 ? (v.hp[0] === v.hp[1] ? null : `${n(v.hp[0] < v.hp[1] ? 0 : 1)} lost most.`) : !L && next[W] ? `Next game, ${n(W) === 'You' ? 'you start' : n(W) + ' starts'} with ${D.health - next[W]} health.` : null;
    return t.col([t.title(title, 'big'), t.col(R.lines.slice().sort((a, b) => (a.seat === me ? 0 : 1) - (b.seat === me ? 0 : 1)).map(line), 'clashes'), note ? t.text(note, 'note') : null,
      over ? t.row(on ? on.buttons : [t.button('Play again', { look: 'go', go: again(t) }), t.button('Main menu', { do: 'home' })], 'ends')
        : t.button(v.ready[me] ? `Waiting for ${n(1 - me)}…` : 'Next round', { look: 'go main', tap: early(t) ? undefined : 'ready', key: 'main', off: v.ready[me] })], { look: 'battle', key: 'battle' });
  }
  function screen(t) {
    const v = t.view, wide = t.W > t.H * 1.1, two = face(t), busy = v.phase === 'memorise' || v.phase === 'flip';
    const top = t.bar([t.menuButton('menu'), health(t, t.me), health(t, other(t))]);
    if (v.phase === 'ready') return t.screen([top, t.col([t.title('Ready?', 'big'), t.text(`You have ${v.cfg.secs} seconds to memorise ${E.size(v) ** 2} cards.`, 'status'), t.button(v.ready[t.me] ? `Waiting for ${t.names[other(t)]}…` : 'Deal the cards', { look: 'go main', tap: 'ready', off: v.ready[t.me] })], 'middle')], 'play');
    if (!busy) return t.screen(wide ? [t.row([grid(t, t.me), t.col([top, battle(t)], 'beside')], 'across')] : [top, two && t.H < 560 ? null : grid(t, t.me), battle(t)], 'play' + (wide ? ' wide' : ''));
    const info = [v.phase === 'flip' ? pairs(t) : null, v.phase === 'memorise' ? clock(t) : null, status(t), two ? null : grid(t, other(t), true), action(t)];
    return t.screen(wide ? [t.row([grid(t, t.me), t.col([top].concat(info), 'beside')], 'across')]
      : [top, v.phase === 'flip' ? pairs(t) : null, v.phase === 'memorise' ? clock(t) : null, status(t), grid(t, t.me), t.row([two ? null : grid(t, other(t), true), action(t)], 'foot')], 'play' + (wide ? ' wide' : ''));
  }

  // ---------------- the main menu ----------------
  function choices(t) { const k = t.keep('choices', {}) || {}; return Object.assign({ who: k.who === 'two' ? 'two' : 'one', level: Rivals.level(k.level) }, { secs: E.clean(k).secs, keep: E.clean(k).keep }); }
  const people = c => (c.who === 'two' ? [{ kind: 'human', name: 'Night' }, { kind: 'human', name: 'Day' }] : [{ kind: 'human', name: 'You' }, Rivals.start(c.level).players[1]]);
  const against = L => TL.campaign.start(L);
  const start = t => (t.view && D.campaign[t.view.camp] ? against(D.campaign[t.view.camp]) : custom(t));          // (the same game again: this wizard, or the custom game)
  const custom = t => { const c = choices(t); return { players: people(c), split: c.who === 'two', options: { secs: c.secs, keep: c.keep } }; };
  const again = t => ({ split: face(t), options: { secs: t.view.cfg.secs, keep: t.view.cfg.keep, handicap: E.nextHandicap(t.view) } });
  const HATS = [['#7fc97a', 0], ['#ef7fb0', 1], ['#e0713a', 2], ['#4fa3e0', 3], ['#8f5bf0', 4]];
  function front(t) {
    if (t.v.page === 'campaign') return t.paged(t.campaignPage({ line: 'Beat a wizard to meet the next one.', done: 'You have beaten every wizard.', start: l => against(D.campaign[l.index]),
      art: l => t.art('wizard', HATS[l.index]), note: l => { const L = D.campaign[l.index]; return `${L.grid * L.grid} cards · ${L.secs} seconds · ${L.health} health`; } }), 'campaign');
    if (t.v.page === 'custom') return setUp(t);
    return t.screen([
      t.library('back'), t.box([t.art('cover', [], 'cover'), t.title('Flip **Wizard**', 'logo')], 'scene'),
      t.text('Memorise your spells. Flip them fast. Outwit the other wizard.', 'tagline'),
      t.col(t.openers({ note: 'Two people, any level, online' }).concat(t.row([t.button('How to play', { open: 'how' }), t.button('Settings', { do: 'settings' }), t.achievements()], 'two')), 'stack'),
      t.credits(),
    ], { look: 'front', key: 'home', whole: true, grow: 1.4 });
  }
  function setUp(t) {
    const c = choices(t), set = x => ({ run: () => t.save('choices', Object.assign({}, c, x)) });
    return t.paged([t.head('Custom game'), t.setUp({
      asks: [{ ask: 'Who do you play?', kids: [
        t.pick(c.who, [['one', 'The computer'], ['two', 'Face to face']], who => set({ who })),
        c.who === 'one' ? t.levelPick(c.level, level => set({ level }), { names: id => Rivals.names(id, 1)[0] }) : null,
      ], note: c.who === 'one' ? null : 'Two people, one on each side of the iPad' }],
      more: { now: [c.secs + ' seconds to memorise', 'Handicap ' + (c.keep ? 'on' : 'off')], asks: [
        { ask: 'Time to memorise', kids: t.pick(c.secs, D.secs.map(n => [n, n + ' seconds']), secs => set({ secs })) },
        { ask: 'Handicap', note: 'Whoever wins starts the next game with less health.', kids: t.pick(c.keep, [[true, 'On'], [false, 'Off']], keep => set({ keep }), { small: true }) },
      ] },
      play: custom(t), online: true,
    })], 'custom');
  }
  // a wizard of the campaign: a hat in their colour, and a beard that grows with what they know
  const wizard = (c, k) => `<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#1a1330" stroke-width="4" stroke-linejoin="round">${k ? `<path d="M${30 - k} 56Q${26 - k} ${72 + k * 4} 50 ${74 + k * 5.5}Q${74 + k} ${72 + k * 4} ${70 + k} 56Z" fill="${['', '#8a4b2a', '#3a2a2a', '#b9b3c9', '#fff'][k]}"/>` : ''}<circle cx="50" cy="54" r="21" fill="${['#ffd9b0', '#c98a5a', '#f2c79a', '#8d5a3a', '#f0d2b8'][k]}"/><path d="M14 46Q50 60 86 46Q70 38 66 34L${56 + k * 2} 4L34 34Q30 38 14 46Z" fill="${c}"/></g><g fill="#1a1330"><circle cx="42" cy="58" r="3.4"/><circle cx="58" cy="58" r="3.4"/></g><path d="${k === 4 ? 'M35 51L46 55M65 51L54 55' : ''}M43 ${k ? 67 : 66}Q50 ${k === 4 ? 64 : 72} 57 ${k ? 67 : 66}" fill="none" stroke="#1a1330" stroke-width="3" stroke-linecap="round"/><path d="M50 22l2.500 6 6 2.500-6 2.500-2.500 6-2.500-6-6-2.500 6-2.500z" fill="#ffe27a"/></svg>`;

  // ---------------- the pop-ups ----------------
  const count = id => Y[id].cards + 2 * Y[id].doubles;
  function how(t, v, ways) {
    const s = (id, o) => t.chit('', Object.assign({ shape: 'tile', c: '#f7f2e4', kids: t.art('symbol', [id]) }, o)), back = () => t.chit('?', { shape: 'tile', c: '#4b378c', ink: '#cdbdf5' });
    return t.howTo({ goal: 'Take the other wizard\u2019s health down to nothing.', steps: [
      { pic: [s('sword'), s('shield'), s('fireball'), s('sword')], title: 'Memorise your cards', text: 'They lie face up until the time is over. Then they all turn face down.' },
      ways ? { pic: [s('sword', { ring: true }), '→', s('sword'), back(), s('sword')], title: 'Flip the symbol', text: 'Four symbols come up, one after another. Flip all you remember.' }
        : { pic: [s('sword'), back(), s('sword'), back()], title: 'Flip the same symbol', text: 'Your first card is the symbol to match. Flip all you remember.' },
      ways ? { pic: [t.art('pointer', [Object.keys(D.arrows)[0]]), '→', s('sword'), s('sword')], title: 'Follow the arrow', text: 'Finish one row or column before the next. You can never go back.' }
        : { pic: [s('sword', { off: true }), '→', s('fireball', { ring: true })], title: 'Change when you like', text: 'Flip another symbol and match that one. The one you left is over.' },
      ways ? { pic: [s('sword'), s('sword'), s('shield'), '✕'], title: 'A wrong card', text: 'It ends that symbol for you.' }
        : { pic: [s('fireball'), s('sword', { off: true }), '✕'], title: 'Don’t go back', text: 'A symbol that is over ends your round. You can also stop when you like.' },
      { pic: [s('sword'), '→', s('shield'), t.box(null, 't-gapx'), s('fireball'), '→', s('force')], title: 'The battle', text: 'Your swords hit their shields, fireballs hit force fields. Each one left over does 1 damage.' },
      { pic: [s('shield'), '→', t.bunch(['💔'], '1 damage'), s('force'), '→', t.bunch(['💙'], `+${D.heal} health`)], title: 'Left over', text: `Spare shields do 1 damage too. Each spare force field heals you ${D.heal}.` },
    ], more: `- **Memorise**: your ${v ? E.size(v) ** 2 : 25} cards lie face up until the time is over. Then they all turn face down.
${ways ? '- **Flip**: four symbols come up, one after another. Flip as many cards of each as you can remember. Both wizards flip at the same time.' : '- **Flip**: turn up any card. Its symbol is the one to match: flip as many of those as you can remember. Both wizards flip at the same time.\n- **Another symbol**: that card counts too, and now you match that one. The symbol you left is over.'}
${ways ? '- **The arrow**: each symbol has one. Finish one row or column before you go to the next one it points to. You can never go back.\n' : ''}${ways ? '- **A wrong card** ends that symbol for you. It turns face down again.' : '- **The end**: a card with a symbol that is over ends your round, and does not count. You can also stop when you like.'}
- **The battle**: your swords hit their shields, your fireballs hit their force fields. Each one left over does 1 damage. Shields left over do 1 damage too, and each force field left over gives ${D.heal} health back.
- **Doubles** count as two.
- **A new round**: shuffle everything and go again. You both start with ${v ? E.health(v) : D.health} health.
- **Each deck** has ${D.symbols.sword.cards + D.symbols.sword.doubles} sword cards, ${D.symbols.fireball.cards + D.symbols.fireball.doubles} fireballs, ${D.symbols.shield.cards + D.symbols.shield.doubles} shields and ${D.symbols.force.cards + D.symbols.force.doubles} force fields.` });
  }
  // (the card about the other wizard: the time stands still while you read it)
  const rival = (t, seat) => Object.assign({}, TL.scene.rivals.card(t, seat, { rivals: about }), { stops: true }), about = { art: (t, who) => t.art('wizard', HATS[who.index]), look: 'about' };
  const sheets = { rival, how: t => ({ stops: true, kids: [t.view && t.view.cfg ? how(t, t.view, E.arrows(t.view)) : how(t, null, t.variant('arrows')), t.button('Got it', { look: 'go', close: true })] }) };
  const menu = t => t.menu([t.button('How to play', { open: 'how' }), t.button('New game', { go: start(t), confirm: 'Tap again to leave this game' }), 'settings', 'engine', t.button('Main menu', { do: 'home' }), t.button('Back to the game', { look: 'go', close: true })]);

  function cover() {
    const stars = Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 137) % 640}" cy="${(i * 71) % 210}" r="${1 + i % 3}" fill="#fff" opacity="${.4 + (i % 4) * .15}"/>`).join('');
    const at = (id, x, y, r, s, bg) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-14" y="-14" width="128" height="128" rx="16" fill="${bg}" stroke="#1a1330" stroke-width="5"/>${P.symbol(id).replace(/<\/?svg[^>]*>/g, '')}</g>`;
    return `<svg viewBox="0 0 640 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${stars}<path d="M0 330V262Q160 212 320 258T640 246V330Z" fill="#150f2c"/>${at('fireball', 96, 128, -14, .95, '#f7f2e4')}${at('sword', 214, 158, -4, .95, '#3a2a6b')}${at('shield', 330, 152, 5, .95, '#f7f2e4')}${at('force', 446, 118, 13, .95, '#3a2a6b')}</svg>`;
  }

  return {
    versus: { now: true, start: t => { const c = choices(t); return { players: people(Object.assign({}, c, { who: 'one' })), options: { secs: c.secs, keep: c.keep } }; } },          // (Play online: a friend is the other wizard)
    css: typeof FlipWizardTheme === 'string' ? FlipWizardTheme : '', art: { symbol: P.symbol, pointer: P.pointer, cover, wizard }, screen, front, sheets, menu, rivals: about,
    camera: { places: { home: { x: 0, y: 0 }, campaign: { x: 1, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page : null) },
    vars: { page: 'home', hid: {}, clock: 0, round: 0, step: '', wait: 0 }, cover: () => false,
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
    won(t) { const v = t.view, W = v.phase === 'over' ? E.winner(v) : -1; return v.phase !== 'over' ? null : { key: 'over', lost: W < 0 || !t.mine.includes(W), words: W < 0 ? 'Both lose' : D.campaign[v.camp] && W === 0 ? `You beat ${TL.campaign.said(D.campaign[v.camp].name)}!` : says(t.names[W], 'win!', 'wins!'), note: 'The better memory wins' }; },
    settings: ['sound'],
    resets: [{ id: 'campaign', note: 'The wizards you beat' }, { id: 'game', keys: ['look-clock'] }, { id: 'choices', note: 'The opponent, the time and the handicap of a custom game', keys: ['look-choices'] }],
  };
})();
