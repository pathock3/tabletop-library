/* =====================================================================
   Mini Roll & Writes: its table, laid out from the engine's parts (engine/scene.js): the main menu with the four games, each one's
   setup, the four boards, the results, passing the device and the menu. The sizes and colours are in theme.js.
   The computer's moves are made here, one at a time, at the pace of D.ai.delay and after each Tap to continue (`cue`).
   ===================================================================== */
const MiniRollWritesTable = (() => {
  const D = GAME_DATA, G = D.games, E = Engine, other = E.other;
  const move = a => ({ move: 'act', args: { a } }), act = a => ({ move: move(a) }), cls = (...a) => a.filter(Boolean).join(' ');
  const btn = (t, text, o, look) => t.button(text, Object.assign({ look: cls('btn', look) }, o)), hint = (t, text) => t.text(text, 'hint'), upTo = n => Array.from({ length: n }, (_, i) => i + 1);

  // ---------------- drawings ----------------
  const hat = () => `<svg viewBox="0 0 560 150" role="img" aria-label="A wizard hat among the stars"><g fill="#ffe9a8"><path d="M60 40l6 14 14 6-14 6-6 14-6-14-14-6 14-6z"/><path d="M500 30l5 11 11 5-11 5-5 11-5-11-11-5 11-5z"/><path d="M450 110l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/><path d="M110 112l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/></g>
        <g transform="translate(280 78)"><ellipse cx="0" cy="48" rx="120" ry="22" fill="#2b1f72" stroke="#f2c14e" stroke-width="5"/><path d="M-70 44 Q-30 -10 -8 -64 Q20 -30 18 -14 Q60 -4 70 44 Z" fill="#4a36ad" stroke="#f2c14e" stroke-width="5" stroke-linejoin="round"/><path d="M-66 30 Q0 50 66 30" fill="none" stroke="#f2c14e" stroke-width="9"/><g fill="#ffe9a8"><path d="M-14 8l4 8 8 4-8 4-4 8-4-8-8-4 8-4z"/><circle cx="26" cy="22" r="4"/></g></g></svg>`;

  // ---------------- the main menu: the four games, then each one's setup ----------------
  const cfg = { vs: 'cpu', rounds: 3, goal: 0, match: 3 };          // (as chosen last, while the page is open)
  const library = (t, text, look) => (t.lib ? t.link(text, D.library.href, look) : null);
  function front(t) {
    if (t.v.kind) return setup(t, t.v.kind);
    const kept = t.savedGame(), k = kept && kept.state.g && kept.state.g.kind;
    return t.screen([
      library(t, '‹ Library', 'libback'), t.button('⚙️', { look: 'gear', label: 'Settings', do: 'settings' }), t.art('hat', [], 'banner'),
      t.title(D.title), t.text('Four tiny dice games for two wizards', 'sub'), kept && !kept.over ? btn(t, 'Continue' + (G[k] ? ' ' + G[k].title : ''), { do: 'continue' }, 'gold') : null,
      t.grid(Object.keys(G).map(id => t.button(null, { look: 'tile', set: { kind: id }, kids: [t.token('2 players', 'two'), t.text(G[id].icon, 'ic'), t.box([t.token(G[id].title, 'name'), t.token(G[id].tag, 'tag')], 'words')] })), 'tiles'),
      t.text(`A game by Patrick Blim-Hockberger · ${t.build}`, 'credit'),
    ], { look: 'menu', whole: true });
  }
  function setup(t, k) {
    const c = G[k], level = t.keep('level', 'normal'), teach = t.tips.on(), change = x => () => { Object.assign(cfg, x); };
    const row = (value, list, f) => t.choice(value, list, v => ({ run: f(v) }), 'row'), head = (text, look) => t.title(text, cls('h3', look));
    const match = () => [head('Match', 'more'), row(cfg.match, [[3, 'Best of 3 games'], [1, 'One game']], v => change({ match: v }))];
    const o = { vs: cfg.vs, level, rounds: cfg.rounds, goal: cfg.goal, match: cfg.match };
    return t.screen([
      t.button('‹ Games', { look: 'libback', set: { kind: null } }), t.title(`${c.icon} ${c.title}`), t.text(c.tag, 'tag'),
      t.panel([
        head('Who do you play?'), row(cfg.vs === 'pass' ? 'pass' : level, D.levels.map(([v, l]) => [v, '🤖 ' + l]).concat([['pass', '👥 Pass & Play']]), v => () => { cfg.vs = v === 'pass' ? 'pass' : 'cpu'; if (v !== 'pass') t.save('level', v); }),
        k === 'darts' ? [head('How long?', 'more'), row(cfg.goal || cfg.rounds, [[3, '3 rounds'], [4, '4 rounds'], [21, 'First to 21'], [25, 'First to 25']], v => change(v <= 4 ? { rounds: v, goal: 0 } : { goal: v }))] : null,
        k === 'darts' || k === 'ship' ? match() : null,
        head('Help', 'more'), t.row([t.button((teach ? '✓ ' : '') + 'Teach me as I play', { look: 'chip', on: teach, run: () => t.save('teach', !teach) }), t.button('📖 How to play', { look: 'chip', open: 'help', arg: k })], 'row'),
      ]),
      // (Pass & Play is a seat for each wizard, so it can be played online too, each on their own device)
      btn(t, 'Play!', { go: { players: cfg.vs === 'pass' ? [{ kind: 'human', name: 'Player 1' }, { kind: 'human', name: 'Player 2' }] : [{ kind: 'human', name: 'You' }], options: { kind: k, o } } }, 'gold play'),
    ], 'setup');
  }

  // ---------------- who is who, and whose turn it is ----------------
  const name = (s, seat) => (s.vs === 'cpu' ? (seat === 0 ? 'You' : 'Computer') : 'Player ' + (seat + 1)), ended = s => s.phase === 'gameover' || s.phase === 'matchover';
  // may this screen act now? (one shared screen plays both wizards)
  function mine(t, s) { const p = E.pending(s); if (!p || t.v.hold || t.rolling) return false; return s.vs === 'pass' ? t.own < 0 || p.seat === t.own : p.seat === 0; }
  const at = (t, s) => (s.vs === 'cpu' ? 0 : t.own >= 0 ? t.own : s.turn);          // the wizard at the bottom of the screen
  // one shared screen: who has to hold the device now, before something secret shows
  function holder(t, s) {
    if (s.vs !== 'pass' || t.own >= 0) return null; const p = E.pending(s); if (!p) return null;
    if (s.kind === 'lie') return ['roll', 'claim', 'brag'].includes(s.phase) ? s.turn : s.phase === 'accuse' ? other(s.turn) : null;
    return s.kind === 'ship' && s.phase === 'setup' ? p.seat : null;
  }
  const top = (t, title) => t.bar([t.button('☰', { look: 'mbtn', label: 'Menu', open: 'menu' }), t.text(title, 'ttl'), t.box(null, 'side')]);
  const who = (t, s, seat, big, small, on) => t.box([t.text(name(s, seat) + (small ? ' · ' + small : ''), 'small'), t.text(String(big), 'n')], cls('who', on ? 'act' : '')), scores = (t, a, b) => t.row([a, b], 'scorebar');
  const die = (t, value, sides, size, o) => t.die(Object.assign({ value, sides, style: { '--ds': size + 'px' } }, o));

  // ---------------- Wizard Darts ----------------
  const WALL = ['#2fa37a', '#2fa37a', '#3a8fd1', '#3a8fd1', '#6a5be0', '#6a5be0', '#b05bd0', '#c44b95', '#d9593f', '#e0332f'];
  function darts(t, s) {
    const my = mine(t, s), o = s.opts, cell = r => (r === null || r === undefined ? '·' : r ? t.token('+' + r, 'hit') : t.token('0', 'miss'));
    const rows = upTo(Math.max(s.pad.length, o.goal ? 3 : o.rounds)).map(n => { const r = s.pad[n - 1] || []; return [String(n), cell(r[0]), cell(r[1])]; });
    const goal = o.goal ? `First to ${o.goal}` : `Round ${Math.min(s.round, o.rounds + 99)} of ${o.rounds}${s.round > o.rounds ? ' (extra)' : ''}`, over = s.phase === 'gameover';
    const mid = s.phase === 'declare' ? [hint(t, my ? `${name(s, s.turn)}: set the wall — harder shots score more` : `${name(s, s.turn)} is aiming…`), t.grid(upTo(10).map(n => t.button(String(n), Object.assign({ note: `${(11 - n) * 10}% · +${n}`, look: cls('wallb', my ? '' : 'far'), key: 'wall-' + n, style: { background: WALL[n - 1] } }, my ? act({ t: 'declare', n }) : {}))), 'wall')]
      : s.phase === 'throw' ? [hint(t, `${name(s, s.turn)} aims for **${s.n}** or higher (${(11 - s.n) * 10}%)`), die(t, null, 10, 130, my ? act({ t: 'throw' }) : {}), hint(t, my ? 'Tap the die to throw' : 'Throwing…')]
        : [hint(t, ' '), die(t, s.last ? s.last.roll : null, 10, 110, { still: true })];
    return [scores(t, who(t, s, 0, s.score[0], '', !over && s.turn === 0), who(t, s, 1, s.score[1], '', !over && s.turn === 1)),
      hint(t, goal + (o.match > 1 ? ` · game ${s.gameNo} · wins ${s.wins[0]}–${s.wins[1]}` : '') + (s.adv !== null && s.adv !== undefined ? ` · advantage: ${name(s, s.adv)}` : '')),
      t.box(t.table([{ head: true, cells: ['', name(s, 0), name(s, 1)] }].concat(rows, [{ look: 'tot', cells: ['Σ', String(s.score[0]), String(s.score[1])] }])), 'pad'), mid];
  }

  // ---------------- Target Practice ----------------
  function targets(t, s) {
    const my = mine(t, s), me = at(t, s), foe = other(me), deciding = s.phase === 'decide', hit = deciding ? E.tpHitIndex(s) : -1, keep = t.v.keep;
    const row = (seat, aimed) => t.grid(G.tp.cards.map((c, i) => { const down = s.flipped[seat][i], glow = aimed && hit === i && !down; return t.card({ n: c.join('/') }, Object.assign({ key: `target-${seat}-${i}`, down, look: glow ? 'glow' : '' }, glow && my ? act({ t: 'take' }) : {})); }), 'cards');
    const d = s.dice || (s.last && s.last.dice), first = v => die(t, v, 6, 100, Object.assign({ still: true }, my ? act({ t: 'roll' }) : {}));
    const mid = s.phase === 'roll' ? [hint(t, my ? 'Tap the dice to roll' : name(s, s.turn) + ' is rolling…'), t.row([first(1), first(2)], 'row')]
      : deciding || s.last ? [hint(t, deciding ? `${name(s, s.turn)} rolled **${d[0] + d[1]}**${hit >= 0 ? ' — it hits!' : ''}` : ''),
        t.row(d ? d.map((v, i) => die(t, v, 6, 100, Object.assign({ look: deciding && keep.includes(i) ? 'keep' : '' }, my && deciding && s.left > 0 ? { set: { keep: keep.includes(i) ? [] : [i] } } : {}))) : [], 'row'),
        deciding && my ? t.row([s.left > 0 ? btn(t, `🎲 ${keep.length ? 'Keep 1, roll the other' : 'Roll both again'}${s.left > 1 ? ' (' + s.left + ' left)' : ''}`, act({ t: 'reroll', keep }), 'gold again') : null, hit >= 0 ? null : btn(t, 'End turn', act({ t: 'end' }), 'alt')], 'row') : null] : null;
    return [scores(t, who(t, s, foe, E.tpLeft(s, me), 'targets left', s.turn === foe), who(t, s, me, E.tpLeft(s, foe), 'targets left', s.turn === me)),
      t.text(`${name(s, foe)}'s targets`, 'lbl'), row(foe, s.turn === me), mid, t.text(`${name(s, me)}'s targets`, 'lbl'), row(me, s.turn === foe)];
  }

  // ---------------- Where's the Lie? ----------------
  function lie(t, s) {
    const my = mine(t, s), roller = name(s, s.turn), goal = s.opts.goal, says = n => t.text(String(n), 'bigsay'), l = s.last, c = G.lie;
    const bar = seat => t.box([t.text(name(s, seat), 'small'), t.text(String(s.score[seat]), 'n'), t.gauge(s.score[seat] / goal)], cls('who', s.turn === seat && s.phase !== 'gameover' ? 'act' : '')), cup = (size, o) => t.token('🥤', Object.assign({ look: 'cup', style: { '--ds': size + 'px' } }, o));
    const mid = {
      roll: () => [hint(t, my ? `${roller}: roll in secret` : roller + ' is rolling…'), cup(150, my ? act({ t: 'roll' }) : {}), hint(t, my ? 'Tap the cup' : '')],
      claim: () => [hint(t, my ? 'Your die (only you can see it):' : roller + ' is looking at their die…'), my ? [die(t, s.secret, 10, 120), hint(t, 'Say what you rolled — truth or lie:'), t.grid(upTo(10).map(n => btn(t, String(n), act({ t: 'claim', n }), 'gold')), 'claimpad')] : cup(120)],
      accuse: () => [hint(t, `${roller} says they rolled`), says(s.claim), my ? t.row([btn(t, '🤥 Liar!', act({ t: 'accuse', yes: true }), 'gold red'), btn(t, '👍 I believe you', act({ t: 'accuse', yes: false }), 'gold')], 'row') : hint(t, `${name(s, other(s.turn))} is deciding…`)],
      brag: () => [hint(t, `${roller} said`), says(s.claim), my ? [hint(t, `You lied and got away with it! Reveal your die (${s.secret}) for +${c.bonus} point?`), t.row([btn(t, `Reveal +${c.bonus}`, act({ t: 'brag', yes: true }), 'gold'), btn(t, 'Keep it secret', act({ t: 'brag', yes: false }), 'alt')], 'row')] : hint(t, '…')],
    }[s.phase] || (() => (l ? [hint(t, `${name(s, l.seat)} said`), says(l.claim), l.secret !== null && l.secret !== undefined ? [hint(t, 'and rolled'), die(t, l.secret, 10, 100, { still: true })] : null] : null));
    return [scores(t, bar(0), bar(1)), hint(t, `First to ${goal}`), mid()];
  }

  // ---------------- Wizard Battleship ----------------
  function ship(t, s) {
    const c = G.ship, me = at(t, s), foe = other(me), my = mine(t, s), aiming = s.phase === 'choose' && my && t.v.pick === 'attack', tried = {};
    for (const e of s.log) if (e.seat === me && e.k === 'attack') tried[e.n] = e.hit ? 'hit' : 'miss';
    const line = e => t.box(e.k === 'radar' ? [`${name(s, e.seat)} 📡 around **${e.c}** (±${e.w}): `, e.yes ? t.token('something is near!', 'near') : 'nothing there'] : [`${name(s, e.seat)} 💥 attacked **${e.n}**: `, e.hit ? t.token('destroyed!', 'boom') : 'miss']);
    const grid = t.grid(upTo(c.range).map(n => t.button(String(n), Object.assign({ look: cls('cell', tried[n], aiming ? '' : 'far'), key: 'cell-' + n }, aiming && !tried[n] ? act({ t: 'attack', n }) : {}))), 'sea');
    const width = (i, wide) => btn(t, `±${wide ? c.wide : c.narrow}`, act({ t: 'radarpick', pick: i, wide }), 'width');
    const mid = s.phase === 'choose' && my ? (t.v.pick === 'attack' ? hint(t, 'Tap a number to attack it') : [hint(t, `${name(s, s.turn)}: radar or attack?`), t.row([btn(t, '📡 Radar', act({ t: 'radar' }), 'gold mode'), btn(t, '💥 Attack', { set: { pick: 'attack' } }, 'gold mode fire')], 'row')])
      : s.phase === 'radarpick' ? [hint(t, my ? 'Pick a die and how wide to look' : name(s, s.turn) + ' is using radar…'), t.row(s.dice.map((v, i) => t.box([die(t, v, 20, 104), my ? t.row([width(i, false), width(i, true)], 'row widths') : null], 'scan')), 'row')]
        : hint(t, ended(s) ? '' : name(s, s.turn) + ' is thinking…'), down = seat => s.dead[seat].filter(Boolean).length + '/' + c.targets;
    return [scores(t, who(t, s, me, down(foe), 'destroyed', s.turn === me), who(t, s, foe, down(me), 'destroyed', s.turn === foe)),
      t.text(`${name(s, foe)}'s numbers — ${aiming ? 'attack one' : 'attacked ✕ / destroyed 💥'}`, 'lbl'), grid, mid, t.scroll(s.log.length ? s.log.slice(-8).map(line) : t.text('Nothing has happened yet.', 'quiet'), 'log'),
      s.targets[me] ? t.box(['Your hidden numbers: ', s.targets[me].map((n, i) => t.token(String(n), cls('mn', s.dead[me][i] ? 'dead' : '')))], 'mymini') : null];
  }
  function hiding(t, s) {
    const c = G.ship, seat = E.pending(s).seat, n = t.v.nums, tap = x => (n.includes(x) ? n.filter(y => y !== x) : n.length < c.targets ? n.concat(x) : n);
    return [top(t, `${c.icon} Hide your numbers`), hint(t, `${name(s, seat)}: tap two different numbers to hide`), t.grid(upTo(c.range).map(x => t.button(String(x), { look: cls('cell', n.includes(x) ? 'mine' : ''), set: { nums: tap(x) } })), 'sea'),
      hint(t, `${n.length} of ${c.targets} chosen`), btn(t, 'Hide them!', Object.assign({ off: n.length !== c.targets }, act({ t: 'setup', seat, nums: n })), 'gold')];
  }

  // ---------------- what a move brought: Tap to continue ----------------
  function told(s, was, a) {
    const nm = seat => name(s, seat), l = s.last, how = (tone, title, body) => ({ tone, title, body });
    if (s.kind === 'darts' && a.t === 'throw' && l) return how(l.hit ? 'good' : 'bad', l.hit ? `🎯 ${nm(l.seat)} hit! +${l.pts}` : `${nm(l.seat)} missed`, `Needed ${l.n} or more — rolled ${l.roll}`);
    if (s.kind === 'tp' && l && a.t !== 'nextgame') return how(l.hit >= 0 ? 'good' : 'bad', l.hit >= 0 ? `🎯 ${nm(l.seat)} hit the ${G.tp.cards[l.hit].join('/')}!` : `${nm(l.seat)} missed`, `Final total ${l.sum}${l.rerolled ? ' after ' + l.rerolled + ' re-roll' + (l.rerolled > 1 ? 's' : '') : ''}`);
    if (s.kind === 'lie' && s.phase === 'result') return lieTold(s);
    if (s.kind === 'ship' && s.log.length > was.log.length) { const e = s.log[s.log.length - 1]; return e.k === 'radar' ? how(e.yes ? 'good' : '', `📡 ${nm(e.seat)}: around ${e.c} (±${e.w})`, e.yes ? 'Something is within range!' : 'Nothing in range.') : how(e.hit ? 'good' : 'bad', e.hit ? `💥 ${nm(e.seat)} destroyed ${e.n}!` : `${nm(e.seat)} attacked ${e.n}: miss`, ''); }
    return null;
  }
  function lieTold(s) {
    const l = s.last, me = name(s, l.seat), foe = name(s, other(l.seat));
    if (l.accused && l.lied) return { tone: l.seat === 0 && s.vs === 'cpu' ? 'bad' : 'good', title: `🕵️ Caught! ${name(s, l.gain.seat)} scores ${l.gain.pts}`, body: `${me} said ${l.claim} but rolled ${l.secret}` };
    if (l.accused) return { tone: 'good', title: `${foe} accused wrongly!`, body: `${me} really rolled ${l.claim}: +${l.gain.pts} and another turn` };
    return { tone: 'good', title: `${me} scores ${l.gain.pts}`, body: !l.lied ? 'Nobody accused — and it was true' : l.revealed ? `It was a lie! Revealed (rolled ${l.secret}) for the bonus point` : 'Nobody accused' };
  }
  const due = (t, s) => t.v.hold || (s.kind === 'lie' && s.phase === 'result' && !t.rolling ? lieTold(s) : null);          // (a lie's result waits for the tap, after a reload too)
  const banner = (t, s, h) => t.box([t.text(h.title, 'n'), h.body ? t.text(h.body, 'small') : null, t.text('Tap to continue', 'small faint')], Object.assign({ look: cls('result', h.tone), key: 'result' }, s.kind === 'lie' && s.phase === 'result' ? Object.assign({ also: () => { t.v.hold = null; } }, act({ t: 'continue' })) : { set: { hold: null } }));
  function over(t, s) {
    const w = s.winner, match = s.phase === 'matchover', you = s.vs === 'cpu' ? (w === 0 ? 'You win' : 'Computer wins') : name(s, w) + ' wins', wins = s.wins;
    const again = match || s.kind === 'lie' || s.kind === 'tp' ? btn(t, 'Play again', { do: 'again' }, 'gold') : btn(t, `Next game (${name(s, other(w))} has the ${s.kind === 'darts' ? 'advantage' : 'first move'})`, act({ t: 'nextgame' }), 'gold');
    return t.box(t.box([t.title(`${w === 0 && s.vs === 'cpu' ? '🏆 ' : ''}${you}${match ? ' the match!' : ' the game!'}`), s.kind === 'darts' || s.kind === 'lie' ? t.text(`Final score ${s.score[0]} – ${s.score[1]}`, 'p') : null,
      s.opts.match > 1 ? t.text(`Games won: ${name(s, 0)} ${wins[0]} – ${wins[1]} ${name(s, 1)}`, 'p') : null, again, btn(t, 'Other games', { do: 'home' })], 'paper'), 'cover');
  }

  function screen(t) {
    const s = t.view.g, h = holder(t, s), hold = due(t, s);
    if (h !== null && t.v.viewer !== h) return t.box([t.title(`Pass to ${name(s, h)}`), t.text(s.kind === 'ship' ? 'Hide your numbers where the other wizard cannot see.' : 'Make sure nobody else is looking at the screen.', 'p'), btn(t, "I'm ready", { set: { viewer: h } }, 'gold')], 'handoff');
    const inside = s.kind === 'ship' && s.phase === 'setup' ? hiding(t, s) : [top(t, `${G[s.kind].icon} ${G[s.kind].title}`), t.box({ darts, tp: targets, lie, ship }[s.kind](t, s), 'board')];
    return [t.screen(inside, { look: 'game', key: ['step', s.phase, s.turn].join('-') }), hold ? banner(t, s, hold) : ended(s) && !t.rolling ? over(t, s) : null];
  }

  // ---------------- the pop-ups ----------------
  const close = (t, text) => btn(t, text, { close: true }, 'gold');
  const sheets = {
    help: (t, k) => ({ title: G[k].title, kids: [D.help[k].map(p => t.text(p, 'p')), t.title('Judgment calls', 'calls'), D.judgments.filter(j => j.startsWith(G[k].title)).map(p => t.text(p, 'p call')), close(t, 'Got it')] }),
    tip: (t, q) => ({ title: '💡 Tip', stay: true, kids: [t.text(q.text, 'p'), close(t, 'OK')] }),
  };
  const menu = t => { const k = t.view.g.kind; return t.menu([btn(t, `📖 How to play ${G[k].title}`, { open: 'help', arg: k }), btn(t, '⚙️ Settings', { do: 'settings' }), 'engine', btn(t, '🔄 New game', { do: 'again' }), btn(t, '🎲 Other games', { do: 'home' }), library(t, '‹ Back to the library', 'btn'), close(t, 'Keep playing')], 'btn', true); };

  const rolls = { darts: ['throw'], tp: ['roll', 'reroll'], lie: ['roll'], ship: ['radar'] }, CLEAR = () => ({ hold: null, pick: null, nums: [], keep: [] });
  return {
    css: typeof MiniRollWritesTheme === 'string' ? MiniRollWritesTheme : '', art: { hat }, front, screen, sheets, menu,
    vars: () => Object.assign({ kind: null, viewer: null }, CLEAR()), fresh: t => Object.assign(t.v, CLEAR()), errors: () => '',
    tip: t => ({ key: t.view.g.kind, text: D.tips[t.view.g.kind] }),
    roll: { ms: 700, sound: 'roll', when: (m, was) => (rolls[was.g.kind] || []).includes(m.args.a.t) },
    after(t, m) { const a = m.args.a; t.v.keep = []; t.v.pick = null; if (a.t === 'setup') { t.v.nums = []; if (t.view.g.vs === 'pass') t.v.viewer = null; } },
    landed(t, m, was) { const s = t.view.g, h = told(s, was.g, m.args.a); if (h) { t.v.hold = h; t.sound(h.tone === 'good' ? 'hit' : h.tone === 'bad' ? 'miss' : 'tap'); } if (ended(s)) t.sound('win'); },
    // the computer wizard's next move
    cue(t) { const s = t.view.g, p = E.pending(s); return s.vs !== 'cpu' || !t.drives || t.v.hold || !p || p.seat !== 1 || ended(s) || s.phase === 'result' ? null : { key: JSON.stringify(s), ms: D.ai.delay, move() { const a = Bots.step(s); return a && move(a); } }; },
    // once: the computer's level, Teach me and the tips already seen in the old game come along
    carry: ['level', 'teach', 'tips'].map(k => ['look-' + k, 'tabletop-library-mini-roll-writes-' + k]),
    tips: false, sounds: false, sound: true, endSounds: false, settings: ['sound', 'tips', 'again', 'speed', 'text', 'lang'],
    resets: [{ id: 'game' }, { id: 'tips', keys: ['look-tips'] }, { id: 'choices', note: 'The computer’s level, and Teach me as I play', keys: ['look-level', 'look-teach'] }],
  };
})();
