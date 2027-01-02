/* =====================================================================
   Mini Roll & Writes: its table, laid out from the engine's parts (engine/scene.js): the main menu with the five games, each one's
   setup, the five boards, the results, passing the device and the menu. The sizes and colours are in theme.js.
   The computer's moves are made here, one at a time, at the pace of D.ai.delay and after each Tap to continue (`cue`).
   ===================================================================== */
const MiniRollWritesTable = (() => {
  const D = GAME_DATA, G = D.games, E = Engine, other = E.other;
  const move = a => ({ move: 'act', args: { a } }), act = a => ({ move: move(a) }), cls = (...a) => a.filter(Boolean).join(' ');
  const btn = (t, text, o, look) => t.button(text, Object.assign({ look: cls('btn', look) }, o)), hint = (t, text) => t.text(text, 'hint'), upTo = n => Array.from({ length: n }, (_, i) => i + 1);

  // ---------------- drawings ----------------
  const hat = () => `<svg viewBox="0 0 560 150" role="img" aria-label="A wizard hat among the stars"><g fill="#ffe9a8"><path d="M60 40l6 14 14 6-14 6-6 14-6-14-14-6 14-6z"/><path d="M500 30l5 11 11 5-11 5-5 11-5-11-11-5 11-5z"/><path d="M450 110l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/><path d="M110 112l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/></g>
        <g transform="translate(280 78)"><ellipse cx="0" cy="48" rx="120" ry="22" fill="#2b1f72" stroke="#f2c14e" stroke-width="5"/><path d="M-70 44 Q-30 -10 -8 -64 Q20 -30 18 -14 Q60 -4 70 44 Z" fill="#4a36ad" stroke="#f2c14e" stroke-width="5" stroke-linejoin="round"/><path d="M-66 30 Q0 50 66 30" fill="none" stroke="#f2c14e" stroke-width="9"/><g fill="#ffe9a8"><path d="M-14 8l4 8 8 4-8 4-4 8-4-8-8-4 8-4z"/><circle cx="26" cy="22" r="4"/></g></g></svg>`;

  const prize = () => `<svg viewBox="0 0 240 230" role="img" aria-label="A trophy in a wizard hat"><path d="M66 112h108c0 52-20 78-44 82v14h26v14H84v-14h26v-14c-24-4-44-30-44-82z" fill="#f2c14e" stroke="#8a5f12" stroke-width="5" stroke-linejoin="round"/><path d="M68 124c-40-6-40 44 12 46M172 124c40-6 40 44-12 46" fill="none" stroke="#f2c14e" stroke-width="10" stroke-linecap="round"/><path d="M82 124c2 30 10 46 22 56" fill="none" stroke="#fff3c4" stroke-width="7" stroke-linecap="round"/><path d="M120 128l7 14 15 2-11 11 3 15-14-7-14 7 3-15-11-11 15-2z" fill="#fff6d8"/>
        <ellipse cx="120" cy="106" rx="84" ry="16" fill="#2b1f72" stroke="#fff0b8" stroke-width="5"/><path d="M72 102Q100 60 112 14 136 36 134 50 164 62 168 102 120 116 72 102z" fill="#5a43cf" stroke="#fff0b8" stroke-width="5" stroke-linejoin="round"/><path d="M75 94Q120 108 166 94" fill="none" stroke="#f2c14e" stroke-width="8"/><g fill="#ffe9a8"><path d="M112 58l4 8 8 4-8 4-4 8-4-8-8-4 8-4z"/><circle cx="144" cy="78" r="4"/></g></svg>`;

  // a computer wizard's head: one drawing (data.js, people); mood: how it goes for them
  function wizard(name, mood = '') {
    const p = D.people[name] || D.people.Tumble, O = '#1a1036', L = `stroke="${O}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`, star = (x, y, r) => `<path d="M${x} ${y - r}L${x + r * .3} ${y - r * .3}L${x + r} ${y}L${x + r * .3} ${y + r * .3}L${x} ${y + r}L${x - r * .3} ${y + r * .3}L${x - r} ${y}L${x - r * .3} ${y - r * .3}Z" fill="#ffe9a8" stroke="none"/>`;
    const behind = { Tumble: `<path d="M20 52L10 66L22 68L18 82L32 78ZM80 52L90 66L78 68L82 82L68 78Z" fill="${p.hair}"/>`, Zing: `<path d="M22 48L6 50L18 60L8 72L24 72ZM78 48L94 50L82 60L92 72L76 72Z" fill="${p.hair}"/>`, 'Madame Maybe': `<path d="M22 44Q8 76 16 100H84Q92 76 78 44Z" fill="${p.hair}"/>`,
      Cinder: `<path d="M22 46Q2 54 12 70Q4 76 16 90Q22 82 28 84ZM78 46Q98 54 88 70Q96 76 84 90Q78 82 72 84Z" fill="${p.hair}"/>`, Soot: `<circle cx="17" cy="56" r="9" fill="${p.hair}"/><circle cx="14" cy="71" r="8" fill="${p.hair}"/><circle cx="83" cy="56" r="9" fill="${p.hair}"/><circle cx="86" cy="71" r="8" fill="${p.hair}"/>`, 'Professor Ping': `<path d="M20 50Q8 62 18 76L82 76Q92 62 80 50Z" fill="${p.hair}"/>` }[name] || '';
    const beard = name === 'Professor Ping' ? `<path d="M26 66Q24 104 50 106Q76 104 74 66Q62 76 50 74Q38 76 26 66Z" fill="${p.hair}"/>` : '';
    const top = { Tumble: `<path d="M8 47Q50 30 92 47Q84 55 50 50Q16 55 8 47Z" fill="${p.hat}"/><path d="M20 44Q28 10 62 6Q90 4 94 22Q82 16 76 22Q82 34 80 43Q50 34 20 44Z" fill="${p.hat}"/>${star(46, 28, 8)}`, Zing: `<path d="M26 40Q46 24 88 4Q84 24 76 40Q50 32 26 40Z" fill="${p.hat}"/><path d="M12 43Q50 30 88 43Q80 51 50 46Q20 51 12 43Z" fill="${p.hat}"/><path d="M30 36L10 12L24 14L26 4L40 30Z" fill="#ffe9a8"/>`,
      'Madame Maybe': `<path d="M10 42Q50 28 90 42Q82 51 50 46Q18 51 10 42Z" fill="${p.hat}"/><path d="M28 38Q42 20 46 -2Q62 16 74 38Q50 30 28 38Z" fill="${p.hat}"/><path d="M30 34Q50 26 71 34" fill="none" stroke="#f2c14e" stroke-width="6"/>${star(52, 17, 6)}`, Cinder: `<path d="M14 43Q50 30 86 43Q78 51 50 46Q22 51 14 43Z" fill="${p.hat}"/><path d="M28 39Q34 30 32 16Q42 18 44 4Q60 10 60 20Q68 18 68 10Q78 24 73 39Q50 31 28 39Z" fill="${p.hat}"/><path d="M42 33Q42 22 50 16Q60 24 58 33Q50 30 42 33Z" fill="#ffd84f" stroke="none"/>`,
      Soot: `<path d="M14 43Q50 30 86 43Q78 51 50 46Q22 51 14 43Z" fill="${p.hat}"/><path d="M28 39Q38 24 42 8Q60 12 73 39Q50 31 28 39Z" fill="${p.hat}"/><circle cx="46" cy="4" r="7" fill="#c9c6d6"/><circle cx="58" cy="-1" r="5" fill="#e4e2ec"/>`, 'Professor Ping': `<path d="M10 42Q50 28 90 42Q82 51 50 46Q18 51 10 42Z" fill="${p.hat}"/><path d="M28 38Q40 24 50 0Q62 22 74 38Q50 30 28 38Z" fill="${p.hat}"/><g fill="none" stroke="#6df0d8"><path d="M40 -2Q50 -12 60 -2"/><path d="M34 -8Q50 -22 66 -8"/></g>${star(50, 22, 7)}` }[name] || '';
    const on = { Tumble: '<g fill="#d98f5a" stroke="none"><circle cx="31" cy="72" r="2"/><circle cx="36" cy="75" r="2"/><circle cx="69" cy="72" r="2"/><circle cx="64" cy="75" r="2"/></g>', 'Madame Maybe': '<g fill="#f2c14e"><circle cx="21" cy="78" r="5"/><circle cx="79" cy="78" r="5"/></g><path d="M27 53L21 49M73 53L79 49" fill="none"/>', 'Professor Ping': '<g fill="#ffffff55"><circle cx="38" cy="61" r="10"/><circle cx="62" cy="61" r="10"/></g>' }[name] || '';
    return `<svg viewBox="-13 -18 126 126" aria-hidden="true"><g ${L}>${behind}<path d="M22 60Q22 34 50 34T78 60Q78 90 50 90T22 60Z" fill="${p.skin}"/>${beard}${on}${top}</g>${TL.scene.rivals.expression(mood, 27, 42, 46, O)}</svg>`;
  }

  // ---------------- the main menu: the five games, the campaign of five wizards, then each game's setup ----------------
  const against = L => TL.campaign.start(L);
  const cfg = { vs: 'cpu', rounds: 3, goal: 0, match: 3 };          // (as chosen last, while the page is open)
  function front(t) {
    if (t.v.kind) return setup(t, t.v.kind);
    if (t.v.page === 'campaign') return t.paged(t.campaignPage({ line: 'Five wizards, each with a game of their own. Beat one to meet the next.', done: 'You beat all five wizards. The tallest hat is yours.', start: l => against(D.campaign[l.index]), art: l => t.art('wizard', [D.campaign[l.index].who[0]]), note: l => G[D.campaign[l.index].id].title }), 'campaign');
    const L = t.levels(), done = id => L.some(l => l.id === id && l.state === 'beaten'), kept = t.savedGame(), k = kept && kept.state.g && kept.state.g.kind;
    return t.screen([
      t.library('libback'), t.art('hat', [], 'banner'),
      t.title(D.title), kept && !kept.over ? btn(t, 'Continue' + (G[k] ? ' ' + G[k].title : ''), { do: 'continue' }, 'gold') : null,
      t.button(null, { look: 'btn camp', key: 'goal', set: { page: 'campaign' }, kids: [t.text('Campaign'), t.pips()] }),
      t.grid(Object.keys(G).map(id => t.button(null, { look: done(id) ? 'tile done' : 'tile', set: { kind: id }, kids: [done(id) ? t.token('✓ Beaten', 'beat') : null, t.token(E.seats(id) + ' players', 'two'), t.text(G[id].icon, 'ic'), t.box([t.token(G[id].title, 'name'), t.token(G[id].tag, 'tag')], 'words')] })), 'tiles'),
      t.row([btn(t, 'How to play', { open: 'helps' }), btn(t, 'Settings', { do: 'settings' }), t.achievements('btn', { inline: true })], 'asks'), t.credits(),
    ], { look: 'menu', whole: true, grow: 1.35 });
  }
  const people = k => upTo(E.seats(k)).map(n => ({ kind: 'human', name: 'Player ' + n }));
  // how each game is played, in pictures; every rule in words (data.js, help) is folded under it
  function howTo(t, k) {
    const c = G[k], die = (v, o) => t.chit(v, Object.assign({ shape: 'die', c: '#8d6cf0', ink: '#fff' }, o)), paper = (v, o) => t.chit(v, Object.assign({ shape: 'tile', c: '#f6ecd0', ink: '#2a1f3d' }, o)), flame = o => t.chit('🔥', Object.assign({ shape: 'die', c: '#fff3dc' }, o)), skull = o => t.chit('💀', Object.assign({ shape: 'die', c: '#cfc6e4' }, o)), pill = (w, col = '#f2c14e') => t.chit(w, { shape: 'pill', c: col, ink: '#2a1f3d' });
    const S = {
      darts: { goal: 'Score the most by hitting the wall.', steps: [
        { pic: [t.bunch([paper(3)], 'easy'), t.bunch([paper(6, { ring: true })], ''), t.bunch([paper(9)], 'hard')], title: 'Pick a number', text: 'From 1 to 10. The harder the shot, the more it is worth.' },
        { pic: [die(7), '>', paper(6), '→', pill('+6')], title: 'Roll that or higher', text: 'You hit, and score the number you picked.' },
        { pic: [die(4), '<', paper(6), '→', pill('0', '#d9cfe8')], title: 'Roll lower: you miss', text: 'No points. Then it is the other wizard’s turn.' },
        { pic: ['🎯', '🎯', '🎯', '→', '🏆'], title: 'Highest score wins', text: 'A tie? You play extra rounds.' }] },
      ship: { goal: 'Find and destroy both of the other wizard’s numbers.', steps: [
        { pic: [paper(7, { ring: true }), paper(16, { ring: true }), '🤫'], title: 'Hide two numbers', text: 'Different ones, from 1 to 20.' },
        { pic: [t.bunch([t.cells(['aba'], { a: '#f2c14e', b: '#8d6cf0' })], 'narrow'), t.bunch([t.cells(['aaabaaa'], { a: '#f2c14e', b: '#8d6cf0' })], 'wide')], title: 'Radar', text: 'Roll two dice, pick one, and ask: is one near it? Narrow is 1 either way, wide is 3.' },
        { pic: [pill('16!'), '→', paper(16, { off: true }), '💥'], title: 'Or attack', text: 'Say any number. If it is one of theirs, it is destroyed.' },
        { pic: [paper(7, { off: true }), paper(16, { off: true }), '→', '🏆'], title: 'Destroy both to win', text: 'One action a turn: radar or attack.' }] },
      lie: { goal: `Be the first to ${c.goal || 50} points.`, steps: [
        { pic: [die(3), '→', t.bunch(['💬'], '“eight!”')], title: 'Roll in secret', text: 'Then say any number from 1 to 10. True or not.' },
        { pic: ['🙂', '→', pill('+8')], title: 'They believe you', text: 'You score what you said. Show that it was a lie for 1 more.' },
        { pic: ['🤨', '→', pill('8 − 3 = 5'), '→', '🙃'], title: 'Caught lying', text: 'You score nothing. They score the size of the lie.' },
        { pic: ['🤨', die(8), '→', pill('+8'), '🔁'], title: 'Wrongly accused', text: 'You score your number and take another turn.' }] },
      tp: { goal: 'Knock out all nine of the other wizard’s targets.', steps: [
        { pic: ['2/3', '4', '5', '…', '11/12'].map(x => (x === '…' ? x : paper(x === '2/3' || x === '11/12' ? '' : x, { note: x === '2/3' || x === '11/12' ? x : undefined }))), title: 'Nine targets each', text: 'One for every total two dice can make.' },
        { pic: [die(3), '+', die(5), '→', paper(8, { ring: true }), '🎯'], title: 'Roll both dice', text: 'If the total is one of their targets, you may hit it.' },
        { pic: [die(5, { ring: true }), '🔁', die('?')], title: 'Or roll again', text: 'Once: keep one die and roll the other, or roll both.' },
        { pic: [paper(7), '→', '🔁', '🔁'], title: 'One target left?', text: 'As soon as either of you has only one, you may roll again twice.' }] },
      survivor: { goal: 'Win an advantage, or risk your vote.', steps: [
        { pic: [flame(), flame(), skull(), t.chit('', { shape: 'die' }), t.chit('', { shape: 'die' })], title: 'Roll five dice', text: 'Each has two flames, two skulls and two blanks.' },
        { pic: [flame(), t.chit('', { shape: 'die' }), '🔁', skull({ off: true })], title: 'Go on for more', text: 'Flames and blanks can be rolled again. Every flame is a point. Skulls stay.' },
        { pic: [t.bunch([flame()], '× 4 or more'), '→', '🗿'], title: 'Stop, and take it', text: 'The more flames, the better the advantage.' },
        { pic: [skull(), skull(), skull(), skull(), skull()], title: 'Five skulls', text: 'You win nothing, and lose your vote.' }] },
    }[k];
    return t.howTo(Object.assign({ title: c.title, more: D.help[k].map(x => '- ' + x).join('\n') + '\n' + (J => (J.length ? '# My calls where the rules are silent\n' + J.map(j => '- ' + j).join('\n') : ''))(D.judgments.filter(j => j.startsWith(c.title))) }, S));
  }
  function setup(t, k) {
    const c = G[k], level = E.Rivals.level(t.keep('level')), teach = t.tips.on(), change = x => () => { Object.assign(cfg, x); };
    const who = cfg.vs === 'pass' ? 'pass' : 'cpu', put = x => ({ run: change(x) }), o = { vs: who, level, rounds: cfg.rounds, goal: cfg.goal, match: cfg.match }, many = k === 'darts' || k === 'ship', rivals = E.wizards(k).length;
    return t.screen([
      t.button('‹ Games', { look: 'libback', set: { kind: null } }), t.title(`${c.icon} ${c.title}`), t.text(c.tag, 'tag'),
      t.setUp({
        asks: [
          { ask: 'Who do you play?', kids: [t.pick(who, [['cpu', rivals > 1 ? 'Computers' : 'The computer'], ['pass', 'Pass and Play']], vs => put({ vs })), who === 'cpu' ? t.levelPick(level, v => ({ run: () => t.save('level', v) })) : null] },
          k === 'darts' ? { ask: 'How long?', kids: t.pick(cfg.goal || cfg.rounds, [[3, '3 rounds'], [4, '4 rounds'], [21, 'First to 21'], [25, 'First to 25']], v => put(v <= 4 ? { rounds: v, goal: 0 } : { goal: v })) } : null,
        ],
        more: { now: [many ? (cfg.match === 3 ? 'Best of 3 games' : 'One game') : '', teach ? 'Teach me as I play' : 'No tips'].filter(Boolean), asks: [
          many ? { ask: 'Match', kids: t.pick(cfg.match, [[3, 'Best of 3 games'], [1, 'One game']], match => put({ match })) } : null,
          { ask: 'Teach me as I play', kids: t.pick(teach, [[true, 'On'], [false, 'Off']], v => ({ run: () => t.save('teach', v) }), { small: true }) },
        ] },
        // (Pass and Play is a seat for each wizard, so it can be played online too, each on their own device)
        play: { players: who === 'pass' ? people(k) : [{ kind: 'human', name: 'You' }].concat(E.wizards(k).map(name => ({ kind: 'bot', level, name }))), options: { kind: k, o } }, word: 'Play!', online: true, look: ['btn gold', 'btn'],
      }),
      t.button('📖 How to play', { look: 'chip', open: 'help', arg: k }),
    ], { look: 'setup', whole: .4, grow: t.setGrow });
  }

  // ---------------- who is who, and whose turn it is ----------------
  const name = (s, seat) => (s.vs === 'cpu' ? (seat === 0 ? 'You' : E.wizards(s.kind)[seat - 1]) : 'Player ' + (seat + 1)), ended = s => s.phase === 'gameover' || s.phase === 'matchover';
  const does = (nm, you, they) => nm + ' ' + (nm === 'You' ? you : they);          // (You roll, Zing rolls)
  // may this screen act now? (one shared screen plays both wizards)
  function mine(t, s) { const p = E.pending(s); if (!p || t.v.hold || t.rolling) return false; return s.vs !== 'pass' ? p.seat === 0 : s.kind === 'survivor' ? t.mine.includes(p.seat) : t.own < 0 || p.seat === t.own; }          // (three seats: one device may have two of them)
  // what the table shows: while dice are in the air, how it was before them (the roll keeps its secret until it lies still); while a result waits for its tap, still the wizard who rolled
  const shown = (t, s) => (t.before && t.before.g && s.kind !== 'lie' && s.kind !== 'ship' ? Object.assign({}, t.before.g, { flying: s }) : t.v.hold && s.last && ['darts', 'tp', 'survivor'].includes(s.kind) ? Object.assign({}, t.v.beat || s, { turn: s.last.seat, phase: 'told', last: s.last, dice: null }) : t.v.hold && s.kind === 'ship' && s.log.length ? Object.assign({}, s, { turn: s.log[s.log.length - 1].seat, phase: 'told' }) : s);          // (beat: the dice lie there with their total, and only then it is scored)
  const holds = (t, s) => (s.vs === 'cpu' ? s.turn === 0 : t.own < 0 || t.own === s.turn);          // (does this screen belong to the wizard whose turn it is?)
  const at = (t, s) => (s.vs === 'cpu' ? 0 : t.own >= 0 ? t.own : s.turn);          // the wizard at the bottom of the screen
  // one shared screen: who has to hold the device now, before something secret shows
  function holder(t, s) {
    if (s.vs !== 'pass' || t.own >= 0) return null; const p = E.pending(s); if (!p) return null;
    if (s.kind === 'lie') return ['roll', 'claim', 'brag'].includes(s.phase) ? s.turn : s.phase === 'accuse' ? other(s.turn) : null;
    return s.kind === 'ship' && !t.v.hold && !ended(s) ? p.seat : null;          // (every turn shows your own hidden numbers; what the last move brought is read first, by the wizard who made it)
  }
  const top = (t, title, note) => t.bar([t.menuButton('mbtn'), note ? t.box([t.text(title, 'ttl'), t.text(note, 'vs')], 'ttls') : t.text(title, 'ttl'), t.box(null, 'side')]);
  const plate = (t, s, seat, kids, look) => t.box([t.face(seat), t.box(kids, 'says')], cls('who', t.opponent(seat) ? 'foe' : '', look));          // (a computer wizard's picture stands beside what there is to say of them)
  const who = (t, s, seat, big, small, on) => plate(t, s, seat, [t.text(name(s, seat), 'small'), small ? t.text(small, 'small') : null, t.text(String(big), 'n')], on ? 'act' : ''), scores = (t, ...all) => t.row(all, 'scorebar');
  const rollsNow = s => does(name(s, s.turn), 'are', 'is') + ' rolling…';
  const die = (t, value, sides, size, o) => t.die(Object.assign({ value, sides, solid: true, style: { '--ds': size + 'px' } }, o));

  // a board: what stands on top, and two halves: under each other on an upright screen, side by side on a sideways one (theme.js). foot: the place under the dice, for a button, or for
  // what the roll brought, so that never lies over anything
  const board = (look, head, a, b) => t => t.box([t.box(head, 'head'), t.box(a, 'half one'), t.box(b, 'half two')], 'board ' + look);
  const foot = (t, s, kids, look) => { const h = due(t, s); return t.box(h && !t.v.beat ? banner(t, s, h) : t.v.beat ? null : kids, cls('foot', look)); };

  // ---------------- Wizard Darts ----------------
  const WALL = ['#2fa37a', '#2fa37a', '#3a8fd1', '#3a8fd1', '#6a5be0', '#6a5be0', '#b05bd0', '#c44b95', '#d9593f', '#e0332f'];
  function darts(t, s) {
    const my = mine(t, s), o = s.opts, cell = r => (r === null || r === undefined ? '·' : r ? t.token('+' + r, 'hit') : t.token('0', 'miss'));
    const rows = upTo(Math.max(s.pad.length, o.goal ? 3 : o.rounds)).map(n => { const r = s.pad[n - 1] || []; return [String(n), cell(r[0]), cell(r[1])]; });
    const goal = o.goal ? `First to ${o.goal}` : `Round ${Math.min(s.round, o.rounds + 99)} of ${o.rounds}${s.round > o.rounds ? ' (extra)' : ''}`, over = s.phase === 'gameover';
    const mid = s.phase === 'declare' ? [hint(t, my ? `${name(s, s.turn)}: set the wall — harder shots score more` : `${name(s, s.turn)} is aiming…`), t.grid(upTo(10).map(n => t.button(String(n), Object.assign({ note: `${(11 - n) * 10}% · +${n}`, look: cls('wallb', my ? '' : 'far'), key: 'wall-' + n, style: { background: WALL[n - 1] } }, my ? act({ t: 'declare', n }) : {}))), 'wall')]
      : s.phase === 'throw' ? [hint(t, `${does(name(s, s.turn), 'aim', 'aims')} for **${s.n}** or higher (${(11 - s.n) * 10}%)`), die(t, s.flying ? s.flying.last.roll : null, 10, 150, Object.assign({ key: 'dart' }, my ? Object.assign({ fling: true }, act({ t: 'throw' })) : {})), foot(t, s, hint(t, my ? 'Tap the die, or fling it' : 'Throwing…'))]
        : [hint(t, s.last ? `${name(s, s.last.seat)} aimed for **${s.last.n}** or higher` : ' '), die(t, s.last ? s.last.roll : null, 10, 150, { still: true, key: 'dart' }), foot(t, s, null)];
    return board('darts', [scores(t, who(t, s, 0, s.score[0], '', !over && s.turn === 0), who(t, s, 1, s.score[1], '', !over && s.turn === 1)),
      hint(t, goal + (o.match > 1 ? ` · game ${s.gameNo} · wins ${s.wins[0]}–${s.wins[1]}` : '') + (s.adv !== null && s.adv !== undefined ? ` · advantage: ${name(s, s.adv)}` : ''))],
      t.box(t.table([{ head: true, cells: ['', name(s, 0), name(s, 1)] }].concat(rows, [{ look: 'tot', cells: ['Σ', String(s.score[0]), String(s.score[1])] }])), 'pad'), mid)(t);
  }

  // ---------------- Target Practice ----------------
  function targets(t, s) {
    const my = mine(t, s), me = at(t, s), foe = other(me), deciding = s.phase === 'decide', hit = deciding ? E.tpHitIndex(s) : -1, keep = t.v.keep;
    const row = (seat, aimed) => t.grid(G.tp.cards.map((c, i) => { const down = s.flipped[seat][i], glow = aimed && !down && (hit === i || (s.phase === 'told' && s.last.hit === i)); return t.sides(t.card({ n: c.join('/') }), t.card({ n: c.join('/') }, { down: true }), Object.assign({ key: `target-${seat}-${i}`, up: !down, look: 'target' + (glow ? ' glow' : '') }, glow && my ? act({ t: 'take' }) : {})); }), 'cards');
    // (the dice as they lie, or as they will land; a die that was kept does not move)
    const now = s.flying || s, d = now.dice || (now.last && now.last.dice) || [1, 2], waiting = s.phase === 'roll', again = my && deciding && s.left > 0;
    const one = i => t.box([die(t, waiting && !s.flying ? i + 1 : d[i], 6, 110, Object.assign({ key: 'die-' + i, look: deciding && keep.includes(i) ? 'keep' : '' }, my && waiting ? Object.assign({ fling: true }, act({ t: 'roll' })) : again ? { set: { keep: keep.includes(i) ? [] : [i] }, fling: keep.includes(i) ? undefined : act({ t: 'reroll', keep }) } : {})),
      t.text(again && keep.length ? (keep.includes(i) ? 'Keep' : 'Roll again') : ' ', cls('fate', keep.includes(i) ? 'kept' : ''))], 'onedie');
    const mid = [hint(t, s.flying ? rollsNow(s) : waiting ? (my ? 'Tap the dice, or fling them' : rollsNow(s)) : `${name(s, s.turn)} rolled **${d[0] + d[1]}**${hit >= 0 || (s.phase === 'told' && s.last.hit >= 0) ? ' — it hits!' : ' — no target left there'}`), t.row([one(0), one(1)], 'row'),
      foot(t, s, deciding && my ? [s.left > 0 ? btn(t, `🎲 ${keep.length ? 'Keep 1, roll the other' : 'Roll both again'}${s.left > 1 ? ' (' + s.left + ' left)' : ''}`, act({ t: 'reroll', keep }), 'gold again') : null] : null)];
    const aims = (seat, aimed, look) => t.box([t.text(name(s, seat) === 'You' ? 'Your targets' : `${name(s, seat)}’s targets`, 'lbl'), row(seat, aimed)], 'aims ' + look);
    return board('tp', scores(t, who(t, s, foe, E.tpLeft(s, foe), 'targets left', s.turn === foe), who(t, s, me, E.tpLeft(s, me), 'targets left', s.turn === me)),
[aims(foe, s.turn === me, 'theirs'), aims(me, s.turn === foe, 'own')], mid)(t);
  }

  // ---------------- Survivor Dice Game ----------------
  const FACE = { flame: { icon: '🔥', fill: '#fff0cf', size: 1.35 }, skull: { icon: '💀', fill: '#54406e', size: 1.35 }, blank: { icon: '', fill: '#fff0cf' } }, SIDES = G.survivor.faces.map(f => FACE[f]), REWARD = i => G.survivor.rewards[i];
  function survivor(t, s) {
    const c = G.survivor, my = mine(t, s), now = s.flying || s, dice = s.phase === 'told' ? s.last.dice : s.flying ? now.dice || now.last.dice : s.dice, p = s.players[s.turn], live = E.svLive(s), told = s.phase === 'told', at = E.svReward(p);
    const box = i => { const q = s.players[i], done = i < s.turn, r = E.svReward(q); return plate(t, s, i, [t.text(name(s, i), 'small'), t.text('🔥 ' + q.flames, 'n'), t.text(q.out ? '💀 Lost their vote'.replace('their', name(s, i) === 'You' ? 'your' : 'their') : done && r < 0 ? 'No advantage' : r >= 0 ? REWARD(r)[1] : ' ', 'small')], cls(i === s.turn && s.phase !== 'gameover' ? 'act' : '', q.out ? 'out' : '')); };
    const ladder = c.rewards.map((r, i) => t.row([t.text('🔥 ' + r[0], 'n'), t.text(r[1], 'what'), t.text(r[2], 'long')], cls('rung', i === at ? 'now' : i < at ? 'did' : ''))).reverse();
    const skull = i => !!s.dice && !told && !live.includes(i), roll = my ? act({ t: 'roll' }) : {};
    const one = i => die(t, dice ? dice[i] : null, 6, 96, Object.assign({ key: 'die-' + i, faces: SIDES, look: skull(i) ? 'locked' : '' }, told ? { still: true } : my && !skull(i) ? Object.assign({ fling: true }, roll) : {}));
    const say = told ? ' ' : s.flying ? rollsNow(s) : !my ? rollsNow(s) : !s.dice ? `${name(s, s.turn)}: tap the dice, or fling them` : 'Roll again, or stop?';
    const ask = my && !told ? t.row(s.dice ? [btn(t, `Roll ${live.length} ${live.length === 1 ? 'die' : 'dice'}`, roll, 'gold again'), btn(t, at >= 0 ? 'Stop: ' + REWARD(at)[1] : 'Stop', act({ t: 'stop' }), 'gold again stop')] : [btn(t, 'Don’t play', act({ t: 'stop' }), 'alt')], 'row') : null;
    return board('sv', scores(t, ...s.players.map((_, i) => box(i))), t.col(ladder, 'ladder'), [hint(t, say), t.row(upTo(c.dice).map(n => one(n - 1)), 'row svdice'), foot(t, s, ask)])(t);
  }
  function journeyOver(t, s) {
    const party = !lost(s), you = s.players[0], r = E.svReward(you), say = s.vs === 'pass' ? 'Journey over' : you.out ? 'You lose your vote' : r < 0 ? 'No advantage' : r ? 'You win an Idol' : 'You win safety', sub = s.vs === 'pass' || r < 0 ? '' : r ? REWARD(r)[2] : REWARD(r)[1] + '. ' + REWARD(r)[2];
    const side = i => { const q = s.players[i], k = E.svReward(q); return t.box([t.face(i), t.text(name(s, i), 'small'), t.text('🔥 ' + q.flames, 'n'), t.text(q.out ? '💀 Loses the vote'.replace('Loses', name(s, i) === 'You' ? 'You lose' : 'Loses') : k < 0 ? (q.rolls ? 'No advantage' : 'Didn’t play') : REWARD(k)[1], 'small'), k < 0 ? null : t.text(REWARD(k)[2], 'small')], cls('side2', k >= 0 ? 'best' : '')); };
    return t.box([party ? t.box(null, 'rays') : null, t.box([t.text(party ? '🔥' : s.vs === 'pass' || you.out ? '💀' : '🕯️', 'torch'), t.box(say.split(' ').map((word, n) => t.box([...word].map((ch, i) => t.token(ch, { look: 'ch', style: { '--i': n * 6 + i } })), 'word')), 'champion'), sub ? t.text(sub, 'won') : null,
      t.row(s.players.map((_, i) => side(i)), 'final'), progress(t, s), t.box(onward(t, s, [btn(t, 'Play again', { do: 'again' }, 'gold')]), 'ends')], 'finale')], { look: cls('cover', party ? 'party big' : 'calmly'), key: 'over' });
  }

  // ---------------- Where's the Lie? ----------------
  function lie(t, s) {
    const my = mine(t, s), roller = name(s, s.turn), goal = s.opts.goal, says = n => t.text(String(n), 'bigsay'), l = s.last, c = G.lie;
    const bar = seat => plate(t, s, seat, [t.text(name(s, seat), 'small'), t.text(String(s.score[seat]), 'n'), t.gauge(s.score[seat] / goal)], s.turn === seat && s.phase !== 'gameover' ? 'act' : ''), cup = (size, o) => t.token('🥤', Object.assign({ look: 'cup', style: { '--ds': size + 'px' } }, o));
    const mid = {
      roll: () => [hint(t, my ? `${roller}: roll in secret` : roller + ' is rolling…'), cup(150, my ? act({ t: 'roll' }) : {}), hint(t, my ? 'Tap the cup' : '')],
      claim: () => [hint(t, t.rolling ? does(roller, 'are', 'is') + ' rolling…' : my ? 'Your die (only you can see it):' : roller + ' is looking at their die…'), holds(t, s) ? [die(t, s.secret, 10, 150, { key: 'secret' }), t.box([hint(t, 'Say what you rolled — truth or lie:'), t.grid(upTo(10).map(n => btn(t, String(n), act({ t: 'claim', n }), 'gold')), 'claimpad')], cls('say', t.rolling ? 'later' : ''))] : cup(150, { key: 'cup', look: cls('cup', t.rolling ? 'shaken' : '') })],
      accuse: () => [hint(t, does(roller, 'say you', 'says they') + ' rolled'), says(s.claim), my ? t.row([btn(t, '🤥 Liar!', act({ t: 'accuse', yes: true }), 'gold red'), btn(t, '👍 I believe you', act({ t: 'accuse', yes: false }), 'gold')], 'row') : hint(t, `${name(s, other(s.turn))} is deciding…`)],
      brag: () => [hint(t, `${roller} said`), says(s.claim), my ? [hint(t, `You lied and got away with it! Reveal your die (${s.secret}) for +${c.bonus} point?`), t.row([btn(t, `Reveal +${c.bonus}`, act({ t: 'brag', yes: true }), 'gold'), btn(t, 'Keep it secret', act({ t: 'brag', yes: false }), 'alt')], 'row')] : hint(t, '…')],
    }[s.phase] || (() => (l ? [hint(t, `${name(s, l.seat)} said`), says(l.claim), l.secret !== null && l.secret !== undefined ? [hint(t, 'and rolled'), die(t, l.secret, 10, 120, { still: true })] : null, foot(t, s, null)] : null));
    return board('lie', null, [scores(t, bar(0), bar(1)), hint(t, `First to ${goal}` + (s.score[0] + s.score[1] === c.secondStart && !s.hist.length ? `. ${does(name(s, other(s.turn)), 'go', 'goes')} second, so ${name(s, other(s.turn)) === 'You' ? 'you start' : 'starts'} on ${c.secondStart}.` : ''))], mid())(t);
  }

  // ---------------- Wizard Battleship ----------------
  const LINES = 8;          // (how many lines of what happened are shown)
  function ship(t, s) {
    const c = G.ship, me = at(t, s), foe = other(me), my = mine(t, s), aiming = s.phase === 'choose' && my && t.v.pick === 'attack', tried = {};
    for (const e of s.log) if (e.seat === me && e.k === 'attack') tried[e.n] = e.hit ? 'hit' : 'miss';
    // your notes, as on paper: numbers your radar found nothing at get one stroke (they can still be attacked)
    const clear = n => !tried[n] && s.log.some(e => e.seat === me && e.k === 'radar' && !e.yes && Math.abs(e.c - n) <= e.w), found = s.log.filter(e => e.seat === me && e.k === 'radar' && e.yes).slice(-5), rest = s.log.filter(e => !found.includes(e)).slice(found.length - LINES), lines = s.log.filter(e => found.includes(e) || rest.includes(e));          // (what your radar found stays in the list, whatever happened since)
    const line = e => t.box(e.k === 'radar' ? [`${name(s, e.seat)} 📡 around **${e.c}** (±${e.w}): `, e.yes ? t.token('something is near!', 'near') : 'nothing there'] : [`${name(s, e.seat)} 💥 attacked **${e.n}**: `, e.hit ? t.token('destroyed!', 'boom') : 'miss']);
    const grid = t.grid(upTo(c.range).map(n => t.button(String(n), Object.assign({ look: cls('cell', tried[n], clear(n) ? 'clear' : '', aiming ? '' : 'far'), key: 'cell-' + n }, aiming && !tried[n] ? act({ t: 'attack', n }) : {}))), 'sea');
    const width = (i, wide) => btn(t, `±${wide ? c.wide : c.narrow}`, act({ t: 'radarpick', pick: i, wide }), 'width');
    const mid = s.phase === 'told' ? foot(t, s, null) : s.phase === 'choose' && my ? (t.v.pick === 'attack' ? hint(t, 'Tap a number to attack it') : [hint(t, `${name(s, s.turn)}: radar or attack?`), t.row([btn(t, '📡 Radar', act({ t: 'radar' }), 'gold mode'), btn(t, '💥 Attack', { set: { pick: 'attack' } }, 'gold mode fire')], 'row')])
      : s.phase === 'radarpick' ? [hint(t, my ? 'Pick a die and how wide to look' : t.rolling ? 'The radar dice are rolling…' : name(s, s.turn) + ' is using radar…'), t.row(s.dice.map((v, i) => t.box([die(t, v, 20, 120, { key: 'radar-' + i }), holds(t, s) ? t.row([width(i, false), width(i, true)], cls('row widths', t.rolling ? 'later' : '')) : null], 'scan')), 'row')]
        : hint(t, ended(s) ? '' : name(s, s.turn) + ' is thinking…'), down = seat => s.dead[seat].filter(Boolean).length + '/' + c.targets;
    return board('ship', scores(t, who(t, s, me, down(foe), 'destroyed', s.turn === me), who(t, s, foe, down(me), 'destroyed', s.turn === foe)),
      [t.text(`${name(s, foe)}'s numbers — ${aiming ? 'attack one' : 'attacked ✕ / destroyed 💥'}`, 'lbl'), grid], [t.box(mid, 'mid'), t.scroll(s.log.length ? lines.map(line) : t.text('Nothing has happened yet.', 'quiet'), 'log'),
      s.targets[me] ? t.box(['Your hidden numbers: ', s.targets[me].map((n, i) => t.token(String(n), cls('mn', s.dead[me][i] ? 'dead' : '')))], 'mymini') : null])(t);
  }
  function hiding(t, s) {
    const c = G.ship, seat = E.pending(s).seat, n = t.v.nums, tap = x => (n.includes(x) ? n.filter(y => y !== x) : n.length < c.targets ? n.concat(x) : n);
    if (s.vs === 'cpu' ? seat !== 0 : t.own >= 0 && t.own !== seat) return [top(t, `${c.icon} ${c.title}`), t.box([hint(t, `${name(s, seat)} is hiding their numbers…`)], 'board hide')];          // (the computer's moment, or each on their own device: the other wizard waits)
    return [top(t, `${c.icon} Hide your numbers`), t.box([hint(t, `${name(s, seat)}: tap two different numbers to hide`), t.grid(upTo(c.range).map(x => t.button(String(x), { look: cls('cell', n.includes(x) ? 'mine' : ''), set: { nums: tap(x) } })), 'sea'),
      hint(t, `${n.length} of ${c.targets} chosen`), btn(t, 'Hide them!', Object.assign({ off: n.length !== c.targets }, act({ t: 'setup', seat, nums: n })), 'gold')], 'board hide')];
  }

  // ---------------- what a move brought: Tap to continue ----------------
  function told(s, was, a) {
    const nm = seat => name(s, seat), l = s.last, how = (tone, title, body) => ({ tone, title, body });
    if (s.kind === 'darts' && a.t === 'throw' && l) return how(l.hit ? 'good' : 'bad', l.hit ? `🎯 ${nm(l.seat)} hit! +${l.pts}` : `${nm(l.seat)} missed`, `Needed ${l.n} or more — rolled ${l.roll}`);
    if (s.kind === 'tp' && l && a.t !== 'nextgame') return how(l.hit >= 0 ? 'good' : 'bad', l.hit >= 0 ? `🎯 ${nm(l.seat)} hit the ${G.tp.cards[l.hit].join('/')}!` : `${nm(l.seat)} missed`, `Final total ${l.sum}${l.rerolled ? ' after ' + l.rerolled + ' re-roll' + (l.rerolled > 1 ? 's' : '') : ''}`);
    if (s.kind === 'lie' && s.phase === 'result') return lieTold(s);
    if (s.kind === 'survivor' && l && a.t !== 'nextgame') { const me = nm(l.seat), You = me === 'You'; return l.out ? how('bad', '💀 All skulls!', `${me} ${You ? 'lose your' : 'loses their'} vote`) : !l.played ? how('', `${me} ${You ? 'don’t' : 'doesn’t'} play`, `${You ? 'Your vote is' : 'Their vote is'} safe`) : l.reward < 0 ? how('', `${me} ${You ? 'stop' : 'stops'} with ${l.flames} 🔥`, 'No advantage, no vote lost') : how('good', `${me} ${You ? 'win' : 'wins'} ${l.reward ? 'an Idol' : REWARD(0)[1]}!`, `${l.flames} flames. ${REWARD(l.reward)[2]}`); }
    if (s.kind === 'ship' && s.log.length > was.log.length) { const e = s.log[s.log.length - 1]; return e.k === 'radar' ? how(e.yes ? 'good' : '', `📡 ${nm(e.seat)}: around ${e.c} (±${e.w})`, e.yes ? 'Something is within range!' : 'Nothing in range.') : how(e.hit ? 'good' : 'bad', e.hit ? `💥 ${nm(e.seat)} destroyed ${e.n}!` : `${nm(e.seat)} attacked ${e.n}: miss`, ''); }
    return null;
  }
  function lieTold(s) {
    const l = s.last, me = name(s, l.seat), foe = name(s, other(l.seat));
    if (l.accused && l.lied) return { tone: l.seat === 0 && s.vs === 'cpu' ? 'bad' : 'good', title: `🕵️ Caught! ${does(name(s, l.gain.seat), 'score', 'scores')} ${l.gain.pts}`, body: `${me} said ${l.claim} but rolled ${l.secret}` };
    if (l.accused) return { tone: 'good', title: `${foe} accused wrongly!`, body: `${me} really rolled ${l.claim}: +${l.gain.pts} and another turn` };
    return { tone: 'good', title: `${does(me, 'score', 'scores')} ${l.gain.pts}`, body: !l.lied ? 'Nobody accused — and it was true' : l.revealed ? `It was a lie! Revealed (rolled ${l.secret}) for the bonus point` : 'Nobody accused' };
  }
  const due = (t, s) => t.v.hold || (s.kind === 'lie' && s.phase === 'result' && !t.rolling ? lieTold(s) : null);          // (a lie's result waits for the tap, after a reload too)
  const banner = (t, s, h) => t.box([t.text(h.title, 'n'), h.body ? t.text(h.body, 'small') : null, t.text('Tap to continue', 'small faint')], Object.assign({ look: cls('result', h.tone), key: 'result' }, s.kind === 'lie' && s.phase === 'result' ? Object.assign({ also: () => { t.v.hold = null; } }, act({ t: 'continue' })) : { set: { hold: null } }));
  // against the computer: how far the campaign is, under the result of a game you won
  const progress = (t, s) => { if (!E.beatComputer(s)) return null; const L = t.levels(), n = L.filter(l => l.state === 'beaten').length; return n ? t.text(n === L.length ? 'You have beaten all five wizards!' : `You have beaten ${n} of the ${L.length} wizards.`, 'small beaten') : null; };
  // the buttons at the end: in the campaign, the next wizard, or this one again
  const onward = (t, s, buttons) => (D.campaign[s.camp] ? t.onward(D.campaign, s.camp, { won: E.beatComputer(s), go: against, look: 'btn', gold: 'gold' }).buttons : buttons).concat(btn(t, 'Other games', { do: 'home' }));
  function over(t, s) {
    if (s.kind === 'survivor') return journeyOver(t, s);
    const w = s.winner, match = s.phase === 'matchover', you = s.vs === 'cpu' ? (w === 0 ? 'You win' : name(s, w) + ' wins') : name(s, w) + ' wins', wins = s.wins;
    const again = match || s.kind === 'lie' || s.kind === 'tp' ? btn(t, 'Play again', { do: 'again' }, 'gold') : btn(t, `Next game (${does(name(s, other(w)), 'have', 'has')} the ${s.kind === 'darts' ? 'advantage' : 'first move'})`, act({ t: 'nextgame' }), 'gold');
    const party = !lost(s), big = match || !(s.opts.match > 1), score = s.kind === 'darts' || s.kind === 'lie' ? s.score : null, side = i => t.box([t.face(i), t.text(name(s, i), 'small'), score ? t.text(String(score[i]), 'n') : null, s.opts.match > 1 ? t.text('⭐'.repeat(wins[i]) || '–', 'stars') : null], cls('side2', i === w ? 'best' : ''));
    return t.box([party ? t.box(null, 'rays') : null, t.box([t.art(party ? 'cup' : 'hat', [], cls('prize', party ? '' : 'calm')),
      t.box(you.split(' ').map((word, n) => t.box([...word].map((ch, i) => t.token(ch, { look: 'ch', style: { '--i': n * 6 + i } })), 'word')), 'champion'), t.text(match ? 'the match!' : 'the game!', 'won'),
      score || s.opts.match > 1 || t.opponent(1) ? t.row([side(0), side(1)], 'final') : null, progress(t, s), t.box(onward(t, s, [again]), 'ends')], 'finale')], { look: cls('cover', party ? 'party' : '', big ? 'big' : ''), key: 'over' });
  }
  const lost = s => (s.kind === 'survivor' ? !s.players.some((p, i) => (i === 0 || s.vs === 'pass') && E.svReward(p) >= 0) : s.vs === 'cpu' && s.winner !== 0);          // (nothing to celebrate)
  const PARTY = ['#ffe07a', '#ff7a9a', '#6df0d8', '#a08bff', '#ffffff', '#ff9a4a'];

  function screen(t) {
    const s = t.view.g, h = holder(t, s), hold = due(t, s), on = shown(t, s);
    if (h !== null && t.v.viewer !== h) return t.box([t.title(`Pass to ${name(s, h)}`), t.text(s.kind === 'ship' && s.phase === 'setup' ? 'Hide your numbers where the other wizard cannot see.' : 'Make sure nobody else is looking at the screen.', 'p'), btn(t, "I'm ready", { set: { viewer: h } }, 'gold')], 'handoff');
    const inside = s.kind === 'ship' && s.phase === 'setup' ? hiding(t, s) : [top(t, `${G[s.kind].icon} ${G[s.kind].title}`, s.vs === 'cpu' ? `${TL.rivals.and(E.wizards(s.kind))} · ${TL.rivals.name(E.Rivals.level(s.level, s))}` : ''), { darts, tp: targets, lie, ship, survivor }[s.kind](t, on)];
    return [t.screen(inside, { look: 'game', whole: .4, key: ['step', ['darts', 'tp', 'survivor'].includes(s.kind) ? on.turn : s.phase + s.turn].join('-') }), !hold && ended(s) && !t.rolling ? over(t, s) : null];
  }

  // ---------------- the pop-ups ----------------
  const close = (t, text) => btn(t, text, { close: true }, 'gold');
  const sheets = {
    helps: t => ({ title: 'How to play', kids: t.menu(Object.keys(G).map(k => btn(t, G[k].icon + ' ' + G[k].title, { open: 'help', arg: k })).concat(close(t, 'Close')), 'btn', true) }),
    help: (t, k) => ({ kids: [howTo(t, k), close(t, 'Got it')] }),
    tip: (t, q) => ({ title: '💡 Tip', stay: true, kids: [t.text(q.text, 'p'), close(t, 'OK')] }),
  };
  const menu = t => { const k = t.view.g.kind; return t.menu([btn(t, `📖 How to play ${G[k].title}`, { open: 'help', arg: k }), btn(t, 'Settings', { do: 'settings' }), 'engine', btn(t, '🔄 New game', { do: 'again' }), btn(t, '🎲 Other games', { do: 'home' }), close(t, 'Keep playing')], 'btn', true); };

  const rolls = { darts: ['throw'], tp: ['roll', 'reroll'], lie: ['roll'], ship: ['radar'], survivor: ['roll'] }, CLEAR = () => ({ hold: null, beat: null, pick: null, nums: [], keep: [] });
  const tell = (t, h) => t.sound(h.tone === 'good' ? 'good' : h.tone === 'bad' ? 'miss' : 'pencil');
  return {
    css: typeof MiniRollWritesTheme === 'string' ? MiniRollWritesTheme : '', art: { hat, cup: prize, wizard }, rivals: { art: (t, who) => t.art('wizard', [who.name, who.mood]), moods: true, clear: ['pad', 'result', 'champion', 'side2', 't-die'], wait: t => !!(t.v.hold || t.v.beat) }, front, screen, sheets, menu,
    vars: () => Object.assign({ kind: null, page: 'home', viewer: null }, CLEAR()), fresh: t => Object.assign(t.v, CLEAR()), errors: () => '',
    tip: t => ({ key: t.view.g.kind, text: D.tips[t.view.g.kind] }),
    roll: { ms: 1350, sound: 'roll', throws: (t, m, was) => ({ from: was.g.vs === 'cpu' && was.g.turn > 0 ? 'top' : undefined, keys: was.g.kind === 'survivor' ? E.svLive(was.g).map(i => 'die-' + i) : m.args.a.t === 'reroll' ? [0, 1].filter(i => !(m.args.a.keep || []).includes(i)).map(i => 'die-' + i) : undefined }), when: (m, was) => (rolls[was.g.kind] || []).includes(m.args.a.t) },
    after(t, m, was) { const a = m.args.a; t.v.keep = []; t.v.pick = null; if (a.t === 'setup') t.v.nums = []; if (a.t === 'nextgame') t.v.viewer = null; else if (!(rolls[t.view.g.kind] || []).includes(a.t)) t.sound('pencil', { far: t.view.g.vs === 'cpu' && was.g.turn > 0 }); },
    landed(t, m, was) { const s = t.view.g, h = told(s, was.g, m.args.a); if (!h) return; t.v.hold = h; if (rolls[s.kind].includes(m.args.a.t) && s.last && s.kind !== 'lie') t.v.beat = was.g; else tell(t, h); },
    // the computer wizard's next move
    cue(t) { const s = t.view.g, p = E.pending(s), big = s.phase === 'matchover' || !(s.opts.match > 1);
      if (t.v.beat) return { key: 'beat', ms: D.ai.look, run: t => { t.v.beat = null; if (t.v.hold) tell(t, t.v.hold); } };
      if (ended(s) && !t.v.hold) return Object.assign({ key: 'won ' + s.gameNo + s.phase }, lost(s) ? { sound: 'lose' } : { sound: big ? 'fanfare' : 'win', fx: [{ kind: 'confetti', high: true, n: big ? 120 : 50, ms: big ? 5000 : 3000, colours: PARTY }, { kind: 'fireworks', high: true, n: big ? 14 : 5, ms: big ? 7000 : 2500, colours: PARTY }] });
      return s.vs !== 'cpu' || !t.drives || t.v.hold || !p || p.seat < 1 || ended(s) || s.phase === 'result' ? null : { key: JSON.stringify(s), ms: s.kind === 'survivor' && s.dice ? D.ai.look : D.ai.delay, move() { const a = Bots.step(s); return a && move(a); } }; },
    versus: { start(t) { return { players: people(t.v.kind), options: { kind: t.v.kind, o: { vs: 'pass', rounds: cfg.rounds, goal: cfg.goal, match: cfg.match } } }; } },
    // once: the computer's level, Teach me and the tips already seen in the original game come along
    carry: ['level', 'teach', 'tips'].map(k => ['look-' + k, 'tabletop-library-mini-roll-writes-' + k]),
    tips: false, sounds: false, endSounds: false, settings: ['sound', 'tips', 'again'],
    resets: [{ id: 'campaign', note: 'The wizards you beat' }, { id: 'game' }, { id: 'tips', keys: ['look-tips'] }, { id: 'choices', note: 'The computer’s level, and Teach me as I play', keys: ['look-level', 'look-teach'] }],
  };
})();
