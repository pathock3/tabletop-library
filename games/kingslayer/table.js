/* =====================================================================
   Kingslayer: its table, laid out from the engine's parts (engine/scene.js): the main menu, the new-game screen, the houses,
   the ravens, the banners, the council cards, the round summaries, and the Rules Lab with Simulate. The numbers shown come from
   the rules in play (GAME_DATA.rules and the lab's changes). The sizes and colours are in theme.js.
   ===================================================================== */
const KingslayerTable = (() => {
  const D = GAME_DATA, E = Engine;
  const clone = o => JSON.parse(JSON.stringify(o)), same = (a, b) => JSON.stringify(a) === JSON.stringify(b), plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const kindName = k => (k === 'sovereign' ? 'Sovereign' : 'Assassins'), raven = id => D.ravens.find(r => r.id === id);

  // ---------------- drawings ----------------
  const crest = () => `<svg viewBox="0 0 300 250" role="img" aria-label="Crown and dagger"><defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".6" stop-color="#e8b84a"/><stop offset="1" stop-color="#a87518"/></linearGradient></defs>
    <path d="M150 238 L136 70 L150 30 L164 70Z" fill="#cfd6df" stroke="#1a0d12" stroke-width="4" stroke-linejoin="round" transform="rotate(14 150 140)"/>
    <rect x="118" y="180" width="64" height="12" rx="5" fill="url(#gg)" stroke="#1a0d12" stroke-width="4" transform="rotate(14 150 186)"/>
    <path d="M60 170 L48 70 L98 112 L150 40 L202 112 L252 70 L240 170Z" fill="url(#gg)" stroke="#1a0d12" stroke-width="6" stroke-linejoin="round"/>
    <rect x="58" y="164" width="184" height="26" rx="6" fill="url(#gg)" stroke="#1a0d12" stroke-width="6"/>
    <circle cx="150" cy="38" r="11" fill="#c8322f" stroke="#1a0d12" stroke-width="4"/><circle cx="48" cy="66" r="9" fill="#3a74c2" stroke="#1a0d12" stroke-width="4"/><circle cx="252" cy="66" r="9" fill="#4e9a43" stroke="#1a0d12" stroke-width="4"/>
    <circle cx="150" cy="177" r="8" fill="#c8322f" stroke="#1a0d12" stroke-width="3"/><circle cx="100" cy="177" r="6" fill="#fff" stroke="#1a0d12" stroke-width="3"/><circle cx="200" cy="177" r="6" fill="#fff" stroke="#1a0d12" stroke-width="3"/></svg>`;

  // ---------------- the rules in play: the 2022 rulebook and the lab's changes, kept on the device ----------------
  const edits = t => t.keep('rules', {}), rules = t => Object.assign(clone(D.rules), clone(edits(t))), changed = t => Object.keys(edits(t)).length;
  function setRule(t, k, val) { const x = edits(t); if (same(val, D.rules[k])) delete x[k]; else x[k] = clone(val); t.save('rules', x); }
  const houses = t => t.keep('houses', D.houseRange.default), level = t => E.Rivals.level(t.keep('level'));
  function rulesText(t) {
    const R = rules(t), tr = R.tracker.join(', ') + (R.trackerWrap ? ', then +' + R.trackerWrap + ' each time round' : '');
    return `# The goal
Be the first house to hold **${R.winCoins} coins**. If several get there together, they all win. Everyone starts with ${R.startCoins}.${R.openVaults ? '' : ' Vaults are secret: they are opened at the end.'}
# A round
- A duration card says **Sovereign** or **Assassins** and how long the arguing lasts (here: a beat of ${R.beatSecs} seconds each, set by the card).
- **Argue.** Tap a house to send it a raven (a ready-made message).${R.bribes ? ' Add coins to make it a bribe.' : ''} Computer houses answer, plot and lie; asking one of them again in the same round adds nothing. “Vote now” skips the wait.
- **Vote.** Everyone flies the banner of one *other* house at the same moment, the sovereign too.
# Sovereign round
- Most votes becomes sovereign. A tie with the sitting sovereign: the sovereign stays. A tie between challengers is decided by rock-paper-scissors (the app draws it).${R.sovereignBlocksByVote ? ' **Lab rule:** the sovereign voting for the top challenger blocks the coup.' : ''}
- **Sovereign stays:** takes the next payout on the tracker (${tr}), the tracker moves on, and ${plural(R.treasuryAddRepeat, 'coin')} from the bank goes into the Royal Treasury.
- **New sovereign:** takes the whole Royal Treasury, then ${R.treasuryAddNew} from the bank is left in it and the tracker resets. Every house that voted for them takes ${R.supporterCoins} from the bank. All council cards are shuffled back.
- ${R.councilEvery === 'round' ? 'Every round' : 'After a coup'} the sovereign names one house to the **small council**: it draws a council card.
# Assassins round
Every house loses ${plural(R.assassinLoss, 'coin')} for each vote it receives (down to an empty vault).
# Small council cards
${R.cards.length} cards are in the game. Each says what it does; the ones that work by themselves do so when the round is counted.
# What this app is
A playtest table, not a replacement for people. Ravens stand in for talking; there is no timer; the computer houses reason from their ravens, past votes and bribes, and some lie. The **Rules Lab** lets you change any number above and **Simulate** has the computer houses play whole games to see what the change does.
# My calls where the rulebook is silent
- Payout tracker numbers, starting coins and the duration cards’ lengths are my guesses; change them in the Rules Lab.
- The sovereign’s own vote counts like anyone’s.
- The empty-vault fee for late voters does not apply: nobody can be late here.`;
  }

  // the same in pictures (rulesText: every rule in words, folded under it)
  function how(t) {
    const R = rules(t), H = ['#c43d3d', '#3f74c9', '#3f9c5a', '#c99a2e'], house = (i, o) => t.chit('🏰', Object.assign({ shape: 'tile', c: H[i] }, o)), coin = n => t.chit(n, { shape: 'round', c: '#ffd45e' }), flag = i => t.chit('⚑', { shape: 'round', c: H[i], ink: '#fff' });
    return t.howTo({ goal: `Be the first house to hold ${R.winCoins} coins.`, steps: [
      { pic: [house(0), '→', t.bunch(['🐦‍⬛'], R.bribes ? 'or a bribe' : 'a word'), '→', house(1)], title: 'Argue', text: 'Tap a house to send it a raven. Promise, plot, lie.' },
      { pic: [flag(0), flag(2), flag(3), '→', house(1, { ring: true })], title: 'Vote, all at once', text: 'Everyone flies the banner of one other house.' },
      { pic: [house(1, { ring: true }), '→', '👑', '+', t.bunch(['💰'], 'the Treasury')], title: 'The most votes rules', text: `A new sovereign takes the Royal Treasury. Each house that backed them gets ${plural(R.supporterCoins, 'coin')}.` },
      { pic: R.tracker.slice(0, 4).flatMap((n, i) => (i ? ['→', coin(n)] : [coin(n)])), title: 'Stay on the throne', text: 'A sovereign who stays takes more each time.' },
      { pic: [flag(0), flag(2), '→', house(3, { off: true }), t.bunch([coin('−' + 2 * R.assassinLoss)], 'two votes')], title: 'Assassins round', text: `Nobody rules. Each vote costs the house it names ${plural(R.assassinLoss, 'coin')}.` },
      { pic: ['👑', '→', t.chit('📜', { c: '#f0e2bd', note: 'Council' }), '→', house(2)], title: 'The small council', text: `${R.councilEvery === 'round' ? 'Every round' : 'After a coup'} the sovereign gives one house a card with a power.` },
    ], more: rulesText(t) });
  }

  // ---------------- the main menu, and the new-game screen ----------------
  const btn = (t, text, o, look) => t.button(text, Object.assign({ look: 'btn' + (look ? ' ' + look : '') }, o));
  const LEVELS = () => E.Rivals.levels.map(l => [l.id, l.name, { casual: 'Plots clumsily', skilled: 'Remembers favours', master: 'Holds grudges, hunts bribes' }[l.id]]);
  // the engine's seats: you, then a computer player for each other house (named after its house once the game is dealt; online, a friend can take one over)
  function playersFor(t) {
    const n = Math.max(D.houseRange.min, Math.min(D.houseRange.max, houses(t)));
    return [{ kind: 'human', name: 'You' }].concat(Array.from({ length: n - 1 }, (_, k) => ({ kind: 'bot', name: 'House ' + (k + 2), level: level(t) })));
  }
  const start = t => ({ players: playersFor(t), options: { houses: houses(t), level: level(t), rules: clone(edits(t)) } });
  const back = t => btn(t, '‹ Back', { set: { screen: 'menu' }, also: () => { if (lab.stop) lab.stop(); } }, 'sm alt');
  function front(t) {
    if (t.v.screen !== 'menu') return t.v.screen === 'lab' ? labScreen(t) : setup(t);
    const kept = t.savedGame(), going = !!kept && !kept.over, n = changed(t);
    return t.screen([
      t.library('libback'), t.art('crest', [], 'crest'), t.title('Kingslayer', 'big'), t.text('A negotiation game of thrones. Swear, bribe, betray, take the crown.', 'sub'),
      t.stack([
        going ? btn(t, 'Continue', { do: 'continue' }, 'gold') : null, btn(t, 'Take the throne', { set: { screen: 'setup' } }, going ? '' : 'gold'),
        btn(t, `Rules Lab & Simulate${n ? ` · ${n} changed` : ''}`, { set: { screen: 'lab' } }),
        [btn(t, 'How to play', { open: 'how' }, 'alt'), btn(t, 'Settings', { do: 'settings' }, 'alt')], t.achievements('btn alt'),
      ]),
      t.credits(),
    ], { look: 'menu', whole: true, grow: 1.45 });          // (without a saved game only the last small line is cut on a sideways iPad, as in the original)
  }
  const keep = (name, v) => ({ run: t => t.save(name, v) }), chips = (t, now, list, name) => t.choice(now, list, v => keep(name, v), 'row');
  function setup(t) {
    const n = changed(t), teach = t.tips.on();
    return t.screen([
      t.row([back(t), t.title('New game')], 'top'),
      t.setUp({
        who: { ask: 'Who wants the throne?', note: { online: 'Each on your own device. You send a link, and friends take the computer houses.' } },
        asks: [
          { ask: 'How many houses?', kids: t.pick(houses(t), Array.from({ length: D.houseRange.max - D.houseRange.min + 1 }, (_, i) => [D.houseRange.min + i, String(D.houseRange.min + i)]), v => keep('houses', v), { name: 'houses' }) },
          { ask: `The ${houses(t) - 1} computer houses`, kids: t.pick(level(t), LEVELS().map(l => l.slice(0, 2)), v => keep('level', v), { name: 'level' }), note: LEVELS().find(l => l[0] === level(t))[2] + '.' },
        ],
        more: { now: [n ? plural(n, 'rule') + ' changed' : 'The 2022 rulebook', teach ? 'Teach me' : ''].filter(Boolean), asks: [
          { ask: 'Rules', kids: btn(t, 'Open the Rules Lab', { set: { screen: 'lab' } }, 'sm alt'), note: n ? `**${plural(n, 'rule')} changed** from the 2022 rulebook.` : 'The 2022 rulebook (with my guesses where it is silent).' },
          { ask: 'Teach me', kids: t.pick(teach, [[true, 'On'], [false, 'Off']], v => ({ run: () => t.tips.set(v) }), { small: true }), note: 'Short tips the first time something comes up.' },
        ] },
        play: start(t), word: 'Begin', look: 'btn gold',
      }),
    ], { look: 'setup', whole: true, grow: t.setGrow });
  }

  // ---------------- the Rules Lab ----------------
  const cap = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  // one rule: its name and its control
  function control(t, c) {
    const val = rules(t)[c.key], chg = !same(val, D.rules[c.key]), chip = (text, on, change, o) => t.button(text, Object.assign({ look: 'chip', on, run: () => setRule(t, c.key, change()) }, o));
    const list = change => () => { const a = clone(val); change(a); return a; }, act = change => ({ run: () => setRule(t, c.key, change()) });
    const deck = change => list(a => { change(a); if (!a.some(x => x.kind === 'sovereign')) a[0].kind = 'sovereign'; });          // (a deck with no Sovereign card has no game in it)
    const right = {
      num: () => t.stepper(val, act(() => cap(val - c.step, c.min, c.max)), act(() => cap(val + c.step, c.min, c.max))),
      toggle: () => chip(val ? 'On' : 'Off', val, () => !val),
      choice: () => t.row(c.options.map(o => chip(o[1], val === o[0], () => o[0])), 'wrapchips'),
      list: () => t.row(val.map((x, i) => chip(String(x), true, list(a => { a[i] = a[i] >= c.max ? c.min : a[i] + 1; }))).concat(chip('＋', false, list(a => a.push(a.length ? a[a.length - 1] + 1 : 1))), chip('－', false, list(a => { if (a.length > 1) a.pop(); }))), 'wrapchips'),
    }[c.kind];
    const below = {
      duration: () => t.col(val.map((d, i) => t.row([
        chip(kindName(d.kind), d.kind !== 'assassins', list(a => { a[i].kind = a[i].kind === 'sovereign' ? 'assassins' : 'sovereign'; if (!a.some(x => x.kind === 'sovereign')) a[i].kind = 'sovereign'; }), { look: 'chip kind' }),
        t.stepper(`${d.secs} s`, act(list(a => { a[i].secs = cap(a[i].secs - 30, 30, 180); })), act(list(a => { a[i].secs = cap(a[i].secs + 30, 30, 180); })), 'secs')], 'ctl plain tight'))
        .concat(t.row([chip('＋ Add a card', false, list(a => { if (a.length < 12) a.push({ kind: 'sovereign', secs: 90 }); })), chip('－ Remove the last', false, deck(a => { if (a.length > 2) a.pop(); }))], 'row')), 'deck'),
      cards: () => t.row(Object.keys(D.cards).map(id => chip(D.cards[id].title, val.includes(id), () => Object.keys(D.cards).filter(k => (k === id ? !val.includes(k) : val.includes(k))))), 'wrapchips left'),
    }[c.kind];
    return t.row([t.text(c.label + (chg ? ' · changed' : ''), 'label'), right && right(), below && below()], 'ctl' + (chg ? ' chg' : ''));
  }
  // Simulate: the computer houses play whole games on the 2022 rules and on yours (it goes on while you look at another part of the lab)
  const lab = { set: { houses: 6, level: 'skilled', games: 100 }, sim: null, base: {}, stop: null };
  function simulate(t) {
    const S = Object.assign({}, lab.set), key = JSON.stringify(S), o = { houses: S.houses, level: S.level, games: S.games, seed: 7 }, show = () => { if (t.root.isConnected && t.v.screen === 'lab') t.redraw(); };
    const sim = lab.sim = { running: true, progress: 0, base: lab.base[key] || null, mine: null }, from = sim.base ? 0 : 0.5;
    const mine = () => { lab.stop = Sim.run(rules(t), o, p => { sim.progress = from + p * (1 - from); show(); }, r => { sim.mine = r; sim.running = false; show(); }); };
    if (sim.base) mine(); else lab.stop = Sim.run({}, o, p => { sim.progress = p * 0.5; show(); }, r => { sim.base = lab.base[key] = r; mine(); });
  }
  const one = v => v.toFixed(1), pct = v => Math.round(v * 100) + '%', points = d => Math.round(d * 100) + ' pts';
  const METRICS = [
    ['Rounds per game (average)', 'avgRounds', one, one], ['Shortest 10% / median / longest 10%', null, r => r.p10 + ' / ' + r.median + ' / ' + r.p90],
    ['Sovereign rounds that were a coup', 'coupShare', pct, points], ['Rounds that were Assassins', 'assassinShare', pct, points],
    ['Winner held the throne at the end', 'winnerWasSov', pct, points], ['Won by a sovereign who stayed on', 'winByStaying', pct, points],
    ['Starting sovereign won', 'startSovWin', pct, points], ['Winner’s coins', 'avgWinnerCoins', one, one], ['Other houses’ coins at the end', 'avgOthersCoins', one, one], ['Games ending in a tie', 'ties', pct, points],
  ];
  function compared(t, a, b) {
    return t.table([{ head: true, cells: ['', '2022 rules', 'Your rules'] }].concat(METRICS.map(([label, k, f, d]) => {
      const by = k ? b[k] - a[k] : 0;
      return [label, f(k ? a[k] : a), [f(k ? b[k] : b), Math.abs(by) > 1e-9 ? ['\n', t.token(`${by > 0 ? '▲' : '▼'} ${d(Math.abs(by))}`, 'd')] : null]];
    }), [['Games finished', `${a.finished}/${a.games}`, `${b.finished}/${b.games}`]]), { look: 'cmp' });
  }
  function simPanel(t) {
    const S = lab.set, sim = lab.sim, set = k => v => ({ run: () => { S[k] = v; } }), done = sim && !sim.running && sim.base && sim.mine;
    return t.panel([t.title('Simulate', 'h3'), t.text('The computer houses play whole games on your rules and on the 2022 rules, so you can see what an idea does.', 'hint'),
      t.choice(S.houses, [4, 6, 8, 10].map(n => [n, `${n} houses`]), set('houses'), 'row'), t.choice(S.level, LEVELS().map(l => l.slice(0, 2)), set('level'), 'row'), t.choice(S.games, [50, 100, 300].map(n => [n, `${n} games`]), set('games'), 'row'),
      btn(t, 'Run the simulation', { run: () => simulate(t), off: !!(sim && sim.running) }, 'gold'),
      sim && sim.running ? [t.gauge(sim.progress), t.text(`The computer houses are playing… ${Math.round(sim.progress * 100)}%`, 'hint')] : null,
      done ? [compared(t, sim.base, sim.mine), t.text(`${S.games} games each, ${S.houses} computer houses at ${TL.rivals.name(S.level)}. Same dice and seats for both. Computer houses are not people: read the swing, not the exact number.${same(rules(t), D.rules) ? ' (You have not changed any rules yet, so both columns match.)' : ''}`, 'hint')] : null]);
  }
  function labScreen(t) {
    const presets = t.keep('presets', []), note = t.keep('note', ''), drop = i => presets.filter((_, k) => k !== i);
    const savePreset = () => { const name = (t.v.preset || '').trim() || 'Preset ' + (presets.length + 1); t.save('presets', presets.concat({ name, rules: clone(edits(t)), note: t.keep('note', '') })); t.v.preset = '';          // (the note as it stands now: typing one does not draw the page again)
      t.toast('Saved “' + name + '”', 1600); };
    return t.screen([
      t.row([back(t), t.title('Rules Lab'), btn(t, 'Reset to 2022', { run: () => t.save('rules', {}), off: !changed(t) }, 'sm alt')], 'top'),
      t.scroll([
        t.panel([t.text('Change any rule, then **Simulate** to see what it does or **Play** to feel it. Your changes are kept on this device.', 'hint'), btn(t, 'Play with these rules', { set: { screen: 'setup' } }, 'gold')]),
        simPanel(t),
        t.panel([t.title('Rules', 'h3'), D.lab.map(c => control(t, c))]),
        t.panel([t.title('Notes & presets', 'h3'), t.field(note, (_, v) => t.save('note', v), { lines: 3, hint: 'What are you testing?', key: 'note' }),
          t.row([t.field(t.v.preset, (_, v) => { t.v.preset = v; }, { hint: 'Preset name', key: 'preset' }), btn(t, 'Save', { run: savePreset }, 'sm')], 'row one'),
          presets.map((p, i) => t.row([t.text([`**${p.name}**`, p.note || ''].join('\n'), 'label'), t.button('Load', { look: 'chip', run: () => { t.save('rules', clone(p.rules)); t.save('note', p.note || ''); } }), t.button('✕', { look: 'chip', label: 'Delete', run: () => t.save('presets', drop(i)) })], 'ctl preset'))]),
      ]),
    ]);
  }

  // ---------------- the table ----------------
  const act = a => ({ move: { move: 'act', args: { a } } }), summaryDue = v => !!(v.g.last && v.ack < v.g.last.round && (v.g.phase === 'name' || v.g.phase === 'over' || v.g.round > v.g.last.round));
  // what tapping another house does now
  function tapHouse(t, s, i) {
    const me = t.me, m = t.v.mode, sure = E.pending(s).includes(me);
    if (m && m.type === 'sparrow') return m.a === null ? { set: { mode: { type: 'sparrow', a: i } } } : act({ type: 'sparrow', seat: me, a: m.a, b: i });
    if (m) return act({ type: m.type, seat: me, target: i });
    if (s.phase === 'negotiate') return s.tongues.includes(me) ? { off: true, why: 'Your tongue is cut off.' } : { open: 'raven', arg: i, also: x => { x.v.coins = 0; } };
    if (s.phase === 'vote' && !(me in s.votes) && sure) return t.v.sel === i ? act({ type: 'vote', seat: me, target: i, mow: t.v.mow }) : { set: { sel: i } };
    return s.phase === 'name' && s.sov === me ? act({ type: 'name', seat: me, target: i }) : {};
  }
  function house(t, s, v, i) {
    const h = v.houses[i], sov = i === s.sov, mine = i === t.me, ravens = v.msgs.filter(m => m.round === s.round && m.from === i && m.to === t.me).length, voted = s.phase === 'vote' && (v.voted || []).includes(i);
    const wanted = !mine && (!!t.v.mode || (s.phase === 'name' && s.sov === t.me && t.view.ack >= (s.last ? s.last.round : 0)));
    const note = [mine ? 'Your house' : '', sov ? 'Sovereign' : '', h.coins !== null ? `🪙 ${h.coins}` : '', h.handCount ? `📜${h.handCount}` : '', voted ? 'banner flown' : '', !mine && h.open ? h.hand.map(c => (c ? D.cards[c].title : '')).join(', ') : ''].filter(Boolean).join(' · ');
    return t.button(h.name, Object.assign({ note, key: 'house-' + i, icon: t.token('', 'shield'), look: ['house', sov ? 'sov' : '', t.v.sel === i && s.phase === 'vote' ? 'sel' : '', wanted ? 'target' : '', voted ? 'voted' : ''].filter(Boolean).join(' '), style: { '--c': h.color },
      kids: [sov ? t.token('👑', 'crown') : null, ravens ? t.token(`✉ ${ravens}`, 'badge') : null] }, mine ? { off: true } : tapHouse(t, s, i)));
  }
  // whose banner a house flies: a line
  const line = (t, v, i, to, word, o, make) => (make || t.row)(make ? null : [], Object.assign({ look: 'vrow' }, o, { style: Object.assign({ '--c': v.houses[i].color }, (o || {}).style), kids: [t.text(v.houses[i].name + ((o || {}).you ? ' (you)' : ''), 'nm'), (o || {}).word || null, to === undefined ? null : [t.token(word, 'arrow'), t.token(v.houses[to].name, { look: 'to', style: { '--c2': v.houses[to].color } })]] }));
  function inbox(t, s, v) {
    if (s.phase === 'vote' && s.flags['late' + t.me]) return t.scroll(Object.keys(v.votes).map(k => line(t, v, k, v.votes[k], 'flies')), 'inbox');
    const list = v.msgs.filter(x => x.round === s.round).reverse(); if (!list.length) return null;
    return t.scroll(list.slice(0, 6).map(x => {
      const mine = x.from === t.me, o = v.houses[mine ? x.to : x.from];
      return t.box([`${mine ? 'You → ' : ''}${o.name}: “${raven(x.msg).text}”`, x.coins ? t.text(`${mine ? 'you paid' : 'paid you'} ${x.coins} 🪙`, 'paid') : null], { look: 'raven', style: { '--c': o.color } });
    }), 'inbox');
  }
  function councilCard(t, s, v, id) {
    const c = D.cards[id], me = t.me, sovereign = s.dur.kind === 'sovereign', mode = type => ({ set: { mode: { type, a: null } } }); let b = null;
    if (s.phase === 'negotiate' && !t.v.mode) {
      if (c.hook === 'armed' && sovereign) b = ['Play it for this round', act({ type: 'play', seat: me, card: id })];
      else if (c.hook === 'accuse' && !s.sparrowUsed.includes(me)) b = ['Accuse two houses', mode('sparrow')];
      else if (c.hook === 'whispers') b = !v.houses[me].open ? ['Reveal and peek at the council', act({ type: 'reveal', seat: me })] : s.flags['tg' + me] ? null : ['Cut off a tongue', mode('tongue')];
      else if (c.hook === 'steal') b = ['Steal a house’s cards', mode('execute')];
    }
    if (s.phase === 'vote' && !(me in s.votes)) {
      if (c.hook === 'lateVote' && !s.flags['late' + me] && E.pending(s).length > 1) b = ['Vote last, after seeing the others', act({ type: 'vote', seat: me, late: true })];
      if (c.hook === 'extraVotes' && sovereign) b = [t.v.mow ? '✓ Revealed with my vote' : `Reveal with my vote (+${c.votes})`, { set: { mow: !t.v.mow }, on: t.v.mow }];
    }
    return t.card({ type: c.type, title: c.title, text: c.text }, { look: 'council', key: 'card-' + id, kids: b ? btn(t, b[0], b[1]) : null });
  }
  function actions(t, s, v) {
    const m = t.v.mode, me = t.me, say = text => t.text(text, 'say'), late = s.flags['late' + me];
    if (m) return [say({ sparrow: m.a === null ? 'High Sparrow: tap the first house' : 'Now tap the second house', tongue: 'Tap the house to silence', execute: 'Tap the house whose cards you steal' }[m.type]), btn(t, 'Cancel', { set: { mode: null } }, 'sm alt')];
    if (s.phase === 'negotiate') return [say(s.tongues.includes(me) ? 'Your tongue is cut off: no ravens until the vote.' : `Tap a house to send a raven${s.rules.bribes && v.houses[me].coins ? ' (and coins as a bribe)' : ''}.`),
      t.row([btn(t, s.beat < s.maxBeat ? 'Listen: next beat' : 'Time! To the vote', act({ type: 'beat', seat: me })), btn(t, 'Vote now', act({ type: 'early', seat: me }), 'gold')], 'row')];
    if (s.phase === 'vote') {
      const assassins = s.dur.kind === 'assassins';
      if (me in s.votes) return say('Banner flown. Waiting for the others…');
      if (t.v.sel === null) return say((assassins ? 'Tap the house that should **lose a coin**.' : 'Tap the house whose banner you fly.') + (late ? ' (You see how the others voted.)' : ''));
      return say(`Tap **${v.houses[t.v.sel].name}** again to ${assassins ? 'send the assassins' : 'fly their banner'}${t.v.mow ? ' (Master of War revealed)' : ''}.`);
    }
    return say(s.phase === 'name' && s.sov === me ? 'You are the sovereign: tap a house to name it to the small council.' : '…');
  }
  function screen(t) {
    const s = t.view.g, v = E.viewFor(s, t.me), me = v.houses[t.me], order = v.houses.map((_, i) => i).filter(i => i !== t.me).concat(t.me);
    const sub = { negotiate: `Argue · beat ${s.beat} of ${s.maxBeat}`, vote: 'Fly a banner', after: 'The banners are up' }[s.phase] || 'Round counted', small = (label, value, look) => t.box([t.text(label, 'small'), t.text(value, 'big')], look);
    return [t.screen([
      t.bar([t.menuButton(), t.box([t.text(`Round ${s.round} · ${s.dur.kind === 'sovereign' ? 'Sovereign vote' : 'Assassins'}`, 'big'), t.token(sub, 'sub')], 'status'), t.score(`🪙 ${me.coins}`, undefined, { look: 'vault', label: 'Your vault' })]),
      t.row([small('Royal Treasury', `🪙 ${s.treasury}`), small('Next payout', String(E.payoutAmount(s, s.tracker))), small('Duration card', `${kindName(s.dur.kind)} · ${s.dur.secs}s`, 'dur ' + s.dur.kind)], 'throne'),
      t.grid(order.map(i => house(t, s, v, i)), { look: 'houses', style: { '--cols': t.W < 560 ? 2 : 3 } }),
      inbox(t, s, v),
      t.row([me.hand.map(id => councilCard(t, s, v, id)), s.armed.filter(a => a.seat === t.me).map(a => t.card({}, { look: 'council none', key: 'played-' + a.id, kids: `Played this round:\n${D.cards[a.id].title}` })),
        me.hand.length || s.armed.some(a => a.seat === t.me) ? null : t.card({}, { look: 'council none', kids: 'No council card.\nThe sovereign may name you to the small council.' })], 'hand'),
      t.col(actions(t, s, v), 'actions'),
    ], 'game'), summaryDue(t.view) ? summary(t, s, v) : s.phase === 'after' && E.pending(s).includes(t.me) ? lordCommander(t, s, v) : null];
  }

  // ---------------- the round summary, and the Lord Commander ----------------
  // a house that promised you its support this round, and what it did (a vote the Lord Commander changed says nothing about it)
  function word(t, s, v, L, i) {
    if (i === t.me || L.forced === i || !v.msgs.some(m => m.round === L.round && m.from === i && m.to === t.me && raven(m.msg).intent === 'pledge')) return null;
    const kept = L.kind === 'assassins' ? L.votes[i] !== t.me : L.votes[i] === t.me; return t.token((kept ? '✓ kept ' : '✗ broke ') + (t.W < 560 ? 'word' : 'their word'), kept ? 'word' : 'word broke');
  }
  const tally = (t, hs, tallied, look) => { const most = Math.max(1, ...tallied); return t.panel(hs.map((h, i) => ({ i, n: tallied[i] })).filter(x => x.n || look || (t.W >= 560 && hs.length < 7)).sort((a, b) => b.n - a.n).map(({ i, n }) => t.row([t.token(hs[i].name, 'nm'), t.gauge(n / most, { colour: hs[i].color }), t.token(look === 'coins' ? `🪙 ${n}` : String(n), 'n')], 'tallyrow')), 'tally' + (look ? ' ' + look : '')); };
  function summary(t, s, v) {
    const L = s.last, hs = v.houses, over = s.phase === 'over', name = i => hs[i].name + (i === t.me ? ' (you)' : '');
    const title = L.outcome === 'assassins' ? 'The assassins strike' : `${hs[L.winner].name} ${L.outcome === 'repeat' ? 'stays sovereign' : 'takes the throne'}`;
    return t.scroll([
      over ? [t.title(`👑 ${s.winners.map(name).join(' and ')} ${s.winners.length > 1 ? 'win' : 'wins'}!`), t.text(`${s.winners.includes(t.me) ? 'Your savvy and ruthlessness have broken your fellow houses.' : 'They will despise you, and you them.'} ${s.round} rounds.`, 'quip'), t.title('The vaults are opened', 'h3'), tally(t, hs, s.houses.map(h => h.coins), 'coins')] : null,
      t.title(over ? 'Last round' : `Round ${L.round}: ${title}`), L.rps ? t.text('Challengers tied: rock-paper-scissors decided it.', 'say') : null,
      hs.map((h, i) => line(t, v, i, L.votes[i], L.kind === 'assassins' ? 'strikes' : 'flies', { you: i === t.me, word: word(t, s, v, L, i), style: { 'animation-delay': i * 90 + 'ms' } })),
      tally(t, hs, L.tally),
      t.col(L.events.concat(`**Your vault: ${L.before[t.me]} → ${hs[t.me].coins}**`).map(e => t.text(e)), 'events'),
      over ? t.row([btn(t, 'Play again', { do: 'again' }, 'gold'), btn(t, 'Main menu', { do: 'home' }), changed(t) ? btn(t, 'Rules Lab', { do: 'home', at: { screen: 'lab' } }, 'alt') : null], 'row foot') : t.row(btn(t, 'Continue', { mid: true, move: { move: 'read' } }, 'gold'), 'foot'),
    ], { look: 't-full over', key: 'summary-' + L.round });
  }
  function lordCommander(t, s, v) {
    const who = t.v.voter, me = t.me, pick = (i, to, o) => line(t, v, i, to, 'flies', o, t.button);
    return t.scroll([
      t.title('The banners are up'), tally(t, v.houses, v.houses.map((_, i) => Object.values(s.votes).filter(x => x === i).length)), t.text(who === null ? 'You hold the Lord Commander: tap a vote to change it…' : `…and tap who ${v.houses[who].name} will vote for instead.`, 'say'),
      who === null ? Object.keys(s.votes).map(Number).filter(k => k !== me).map(k => pick(k, s.votes[k], { set: { voter: k } })) : v.houses.map((h, i) => (i === who ? null : pick(i, undefined, act({ type: 'lc', seat: me, voter: who, target: i })))),
      t.row(btn(t, who === null ? 'Keep every vote' : 'Back', who === null ? act({ type: 'lc', seat: me, pass: true }) : { set: { voter: null } }, 'gold'), 'foot'),
    ], { look: 'over', key: 'commander' });
  }

  // ---------------- the pop-ups ----------------
  const close = (t, text, look) => btn(t, text, { close: true }, look);
  const sheets = {
    raven(t, to) {
      const s = t.view.g, h = s.houses[to], me = s.houses[t.me], n = t.v.coins, step = d => ({ set: { coins: cap(n + d, 0, me.coins) } });
      return { kids: [t.title('Raven to ', { note: 'House ' + h.name, look: 'to-house', style: { '--c': h.color === '#222' ? '#fff' : h.color } }),
        s.rules.bribes ? t.row([t.text('Bribe', 'label'), t.stepper(n, step(-1), step(1)), t.token(`🪙 of ${me.coins}`)], 'ctl plain') : null,
        t.row(D.ravens.map(r => t.button(r.text, Object.assign({ look: 'chip', shut: true }, act({ type: 'raven', seat: t.me, to, msg: r.id, coins: n })))), 'ravens'), close(t, 'Never mind', 'alt')] };
    },
    how: t => ({ kids: [how(t), close(t, 'Got it', 'gold')] }),
    // (from the menu: what was changed in the Rules Lab, and which council cards are in it)
    rules: t => ({ title: 'Rules in this game', kids: [t.text(changed(t) ? `${changed(t)} changed from the 2022 rulebook.` : 'The 2022 rulebook.', 'words'), t.text(`**Council cards:** ${rules(t).cards.map(id => D.cards[id].title).join(', ')}.`, 'words'), close(t, 'Got it', 'gold')] }),
    tip: (t, q) => ({ title: q.title, kids: [t.text(q.text, 'words'), close(t, 'Got it', 'gold'), q.more ? btn(t, 'Full rules', { open: 'how' }, 'alt') : null] }),
  };
  const menu = { look: 'btn', back: 'btn gold', rows: [{ text: 'Rules in this game', open: 'rules' }] };
  // the first time something comes up
  function tip(t) {
    const s = t.view.g; if (s.phase !== 'negotiate' || summaryDue(t.view)) return null;
    return [s.round === 1 ? { key: 'first', more: true, title: 'Your first round', text: 'Argue first: tap a house to send it a raven, with coins if you want to bribe. When everyone is ready, you each fly one other house’s banner at the same time. A new sovereign takes the Royal Treasury, and everyone who backed them gets a coin.' } : null,
      s.dur.kind === 'assassins' ? { key: 'assassins', title: 'Assassins round', text: 'This round nobody becomes sovereign. Each vote a house receives costs it coins, so vote for the house you want to hurt, and make friends so they do not vote for you.' }
        : s.houses[t.me].hand.length ? { key: 'card', title: 'A council card', text: 'The sovereign named you to the small council. The card says what it does; some work by themselves, others have a button on the card.' } : null];
  }

  const START = { sel: null, mow: false, mode: null, voter: null };          // what a move, or a game from elsewhere, clears
  return {
    who: { bot: true, online: true },
    versus: { now: true, start },          // (Play online: a friend takes a seat, in the game as it is set up)
    buttons: { main: ['gold'], pieces: { house: 'the banner of a player' } },
    css: typeof KingslayerTheme === 'string' ? KingslayerTheme : '', art: { crest }, screen, front, sheets, menu, tip, tipKey: 'tip-*',
    vars: () => Object.assign({ screen: 'menu', coins: 0, preset: '' }, START), fresh: t => Object.assign(t.v, START),
    // once: what the original game kept (its settings, the lab's changes, notes and presets, and the tips already seen) comes along
    carry: ['rules', 'note', 'presets', 'houses', 'level', 'teach', 'tip-first', 'tip-assassins', 'tip-card'].map(k => ['look-' + k, 'kingslayer-' + k]),
    errors(e, m, t) { t.v.mode = null; return m.args && m.args.a.type === 'vote' && !m.args.a.late ? 'Not allowed' : 'Not allowed: ' + e; },
    after(t, m, was, r) {
      Object.assign(t.v, START); const a = (m.args || {}).a || {}, out = r.out || {}, say = (x, ms) => t.toast(x, ms || 1600), g = t.view.g, o = was && was.g, hs = g.houses;
      if (a.type === 'raven') say('Raven sent' + (a.coins ? ` with ${a.coins} 🪙` : ''));
      if (a.type === 'sparrow') say(out.correct ? `Caught them! ${out.got} coins to you.` : 'Wrong: nobody paid you.');
      // what the other houses did meanwhile: a card used in the open, and who joined the council
      const news = o && o.round === g.round && a.type !== 'sparrow' && !summaryDue(t.view) ? (g.told || []).slice((o.told || []).length) : [];
      if (news.length) say(news.join(' '), 3200);
      if (o && g.round > o.round && g.last && g.last.named !== undefined && g.last.sovAfter !== t.me) say(`${hs[g.last.sovAfter].name} names ${g.last.named === t.me ? 'you' : hs[g.last.named].name} to the small council`, 2400);
      if (a.type === 'reveal') say('Council cards: ' + hs.map((h, i) => (i !== t.me && h.hand.length ? h.name + ': ' + h.hand.map(c => D.cards[c].title).join(', ') : '')).filter(Boolean).join(' · '));
    },
    won: t => { const s = t.view.g, W = s.winners || []; return s.phase !== 'over' ? null : { key: 'over', lost: !W.includes(t.me), words: W.length > 1 ? 'You share the throne!' : 'You win!', note: 'The crown is yours.' }; },
    tips: false, settings: ['tips', 'again'],
    resets: [{ id: 'game' }, { id: 'lab', label: 'Rules Lab', note: 'The rules you changed, your notes and your presets', keys: ['look-rules', 'look-note', 'look-presets'] },
      { id: 'tips', keys: ['look-tip-*'] }, { id: 'choices', note: 'Houses, the computer’s level and Teach me', keys: ['look-houses', 'look-level', 'look-teach'] }],
  };
})();
