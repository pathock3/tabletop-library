/* =====================================================================
   OMG Babies!: its table, laid out from the engine's parts (engine/scene.js). What stands where on the table, in the main menu and in
   the pop-ups; how a baby, a die and a Goal look; and what a touch on each does. The sizes and colours are in theme.js.
   ===================================================================== */
const OmgBabiesTable = (() => {
  const D = GAME_DATA, R = D.rules, E = Engine, F = D.faces, face = id => F.find(f => f.id === id);
  const PHASE = { morning: '🌅 Morning', afternoon: '☀️ Afternoon', night: '🌙 Night', over: 'Game over' };

  // ---------------- drawings: a cartoon baby, different for every baby card ----------------
  const SKIN = ['#f9d3b4', '#f2c19a', '#d9a07a', '#b97f5a', '#8a5a3c', '#fbe0c8'], HAIR = ['#6a3f1e', '#2b1d12', '#e0a838', '#b9501e', '#3a3a3a', '#f0c870'], SUIT = ['#ff8fb8', '#8ad4f0', '#ffd23f', '#8fe3c0', '#cdb4f0', '#ffb08a'];
  function baby(id) {
    const sk = SKIN[id % 6], hr = HAIR[(id * 5 + 1) % 6], su = SUIT[(id * 7 + 2) % 6], style = id % 4, eyes = id % 3;
    const tuft = [`<path d="M40 22Q50 6 60 22Q50 14 40 22Z" fill="${hr}"/>`, `<path d="M32 28Q50 4 68 28Q50 18 32 28Z" fill="${hr}"/>`, `<circle cx="50" cy="16" r="8" fill="${hr}"/><circle cx="40" cy="20" r="6" fill="${hr}"/><circle cx="60" cy="20" r="6" fill="${hr}"/>`, ''][style];
    const eye = [`<circle cx="38" cy="48" r="4.5" fill="#2b1d12"/><circle cx="62" cy="48" r="4.5" fill="#2b1d12"/><circle cx="39.5" cy="46.5" r="1.5" fill="#fff"/><circle cx="63.5" cy="46.5" r="1.5" fill="#fff"/>`, `<path d="M32 48Q38 42 44 48M56 48Q62 42 68 48" fill="none" stroke="#2b1d12" stroke-width="3.5" stroke-linecap="round"/>`, `<circle cx="38" cy="48" r="5.5" fill="#fff" stroke="#2b1d12" stroke-width="2.5"/><circle cx="62" cy="48" r="5.5" fill="#fff" stroke="#2b1d12" stroke-width="2.5"/><circle cx="39" cy="48.5" r="2.6" fill="#2b1d12"/><circle cx="61" cy="48.5" r="2.6" fill="#2b1d12"/>`][eyes];
    const mouth = id % 5 === 0 ? `<ellipse cx="50" cy="66" rx="6" ry="7" fill="#c0455a" stroke="#4a2f5a" stroke-width="2"/>` : `<path d="M42 64Q50 72 58 64" fill="none" stroke="#4a2f5a" stroke-width="3" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M22 100Q22 80 50 80Q78 80 78 100Z" fill="${su}" stroke="#4a2f5a" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="48" r="30" fill="${sk}" stroke="#4a2f5a" stroke-width="3"/><circle cx="20" cy="50" r="6" fill="${sk}" stroke="#4a2f5a" stroke-width="3"/><circle cx="80" cy="50" r="6" fill="${sk}" stroke="#4a2f5a" stroke-width="3"/>${tuft}${eye}<circle cx="30" cy="58" r="5" fill="#ff9aa8" opacity=".55"/><circle cx="70" cy="58" r="5" fill="#ff9aa8" opacity=".55"/>${mouth}</svg>`;
  }

  const mix = c => '#' + [1, 3, 5].map(i => Math.round(255 - (255 - parseInt(c.slice(i, i + 2), 16)) * .5).toString(16).padStart(2, '0')).join('');
  const FACES = F.map(f => ({ icon: f.icon, fill: mix(f.color), size: .95 }));
  // ---------------- the pieces: which are in which zone, and how each looks ----------------
  const babyId = b => `baby-${b.id + 1}#1`, goalId = gi => `goal-${gi + 1}#1`, dieId = i => 'die#' + (i + 1);
  const act = a => ({ move: 'act', args: { a } }), did = (t, ...types) => !!t.just && types.includes(t.just.args.a.type);
  const pieces = {
    baby(p, t) { const side = down => t.card({ art: t.art('baby', p.n - 1), name: D.babyNames[p.n - 1] }, { look: 'baby', down }); return t.sides(side(false), side(true), { up: p.up, look: 'babe' + (did(t, 'newBaby') && p.last ? ' new' : ''), label: D.babyNames[p.n - 1] + (p.up ? '' : ', at daycare') }); },
    die: (p, t) => t.die({ sides: 6, solid: true, value: p.f, faces: FACES, text: p.wild === undefined ? F[p.f - 1].name : p.wild ? `= ${face(p.wild).name}` : '= nothing', look: p.fixed ? 'fixed' : p.wild === undefined ? '' : 'wild', still: !!p.fixed, fling: t.picks('reroll').includes(p.index) ? { commit: 'reroll' } : undefined }),
    goal(p, t) {
      const g = D.goals[p.n - 1], skill = g.type === 'Skill', armed = t.armed('tap:' + p.id), q = t.view.g.players[t.me], stars = armed ? (E.payment(q.dice, E.goalCost(g)) || []).filter(i => F[q.dice[i].f - 1].id === 'P').length : 0;
      return t.card({ top: [t.row(Object.entries(E.goalCost(g)).map(([k, n]) => t.token(n + face(k).icon)), 'cost'), t.token(skill ? 'Skill' : `+${g.joy} Joy`, 'worth')], name: `**${g.name}**`, gives: skill ? `forever +1 ${face(g.gives).name}` : null, again: armed ? `**Tap again to buy**${stars ? ` (uses ${stars} ⭐)` : ''}` : null }, { look: 'goal' + (skill ? ' skill' : ''), why: 'You cannot pay for that' });
    },
    empty: (p, t) => t.card({}, { look: 'goal', empty: true }),
  };
  function zones(v, t) {
    const s = v.g, p = s.players[t.me], wild = t.rolling || s.phase !== 'afternoon' ? {} : Object.fromEntries(E.wilds(p, p.dice, E.lastDay(s)).map(x => [x.i, x.as]));          // (what each Play die counts as right now)
    return {
      home: { items: p.babies.map((b, i) => ({ id: babyId(b), up: b.up, last: i === p.babies.length - 1 })) },
      dice: { items: p.dice.map((d, i) => ({ id: dieId(i), f: d.f, fixed: d.fixed, wild: wild[i] })) },
      goals: { items: s.goalRow.map((gi, k) => (gi === null || gi === undefined ? 'empty-' + k : goalId(gi))) },
    };
  }
  // what a touch does: the legal moves on the table, and the two that take the pieces you picked
  const TAP = { newBaby: 'new-baby', deepClean: 'deep-clean', toAfternoon: 'afternoon', finish: 'finish', next: 'next' };
  const ui = (m, t) => { const a = m.args.a; return a.type === 'buy' ? { tap: goalId(t.view.g.goalRow[a.slot]), confirm: true } : TAP[a.type] ? { tap: TAP[a.type] } : null; };
  function moves(t) {
    const s = t.view.g, p = s.players[t.me], all = () => [...p.dice.keys()].filter(k => !p.dice[k].fixed);
    if (s.phase === 'morning' && t.v.daycare) return [Object.assign(act({ type: 'daycare', babies: [] }), { ui: { id: 'daycare', select: p.babies.map(babyId), values: [...p.babies.keys()], arg: 'a.babies' } })];
    if (s.phase === 'afternoon') return [Object.assign(act({ type: 'reroll', dice: [] }), { ui: { id: 'reroll', select: all().map(dieId), values: all(), arg: 'a.dice' } })];
    return [];
  }

  // ---------------- the table ----------------
  const several = t => (t.mine || []).length > 1;          // (several people at this iPad: the screen is whose turn it is, and calls everybody by name)
  const recapping = t => !!t.sheet && t.sheet.name === 'recap';          // (the last recap is read first: its button shows the winner, and the party waits for it)
  const counted = l => { const n = {}; for (const k of l) n[k] = (n[k] || 0) + 1; return Object.entries(n).map(([k, c]) => (k === 'null' ? `${c} × nothing` : `${c} × ${face(k).icon} ${face(k).name}`)).join(', '); };          // [L, L, D] -> 2 × 💡 Learn, 1 × 🧷 Diaper
  const signed = n => (n < 0 ? '−' + -n : n > 0 ? '+' + n : '0'), many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
  function home(t, s, p) {
    const n = E.home(p).length;
    return t.panel([
      t.zone('home', { look: 'babies n' + p.babies.length, empty: t.text('No babies yet.', 'say') }),
      t.row([t.meter({ label: `Poop (−1 Joy per ${R.nightJoyPerPoops})`, icon: '💩', n: p.poop, max: 24, none: 'none!' }), t.meter({ label: `Energy ${p.energy}`, icon: '⚡', n: p.energy, of: R.energyMax, max: R.energyMax })], 'meters'),
      p.skills.length ? t.text('Skills: ' + [...new Set(p.skills)].map(k => `${face(k).icon} +${p.skills.filter(q => q === k).length} ${face(k).name}`).join(' · '), 'say') : null,
    ], { look: 'home', title: (several(t) ? p.name + '\u2019s' : 'Your') + ' Home ', note: `${n === 1 ? '1 baby' : n + ' babies'} at home${p.babies.length - n ? ` · ${p.babies.length - n} at daycare` : ''}` });
  }
  const tile = (t, text, note, o) => t.button(text, Object.assign({ note, look: 'tile' }, o));
  function morning(t, s, p) {
    const e = p.energy, n = t.picks('daycare').length;
    if (t.v.daycare) return [t.text(`Daycare: tap the babies to send to daycare (face down) or bring home (face up). **${n}** picked.`, 'say'), t.row([t.button(`Do it (${R.daycareCost}⚡)`, { look: 'mint', commit: 'daycare' }), t.button('Cancel', { set: { daycare: false } })])];
    return [t.text(e ? `Morning: spend Energy, or go straight to the afternoon. (You have ${e}⚡.)` : 'Morning: no Energy to spend, so on to the afternoon. (😴 dice give ⚡.)', 'say'), t.grid([
      tile(t, '👶 New Baby', `${R.newBabyCost}⚡ · ${E.diceCount(p) >= R.maxDice ? `no more dice: ${R.maxDice} is the most` : 'one more die a day'} (${s.babyDeck.length} left)`, { tap: 'new-baby' }),
      tile(t, '🏠 Daycare', `${R.daycareCost}⚡ · babies there: no dice, no mess`, { set: { daycare: true }, off: !(e >= R.daycareCost && p.babies.length) }),
      tile(t, '🧹 Deep Clean', `${R.deepCleanCost}⚡ · lose all Poop, Energy and Joy (your best stays)`, { tap: 'deep-clean' }),
      tile(t, '☀️ To the afternoon', `roll ${E.diceCount(p)} dice${p.skills.length ? ' + ' + p.skills.length + ' skill' : ''}`, { tap: 'afternoon', look: 'tile sun' }),
    ], 'tiles')];
  }
  function afternoon(t, s, p) {
    const u = E.bestUse(p, p.dice, E.lastDay(s)), n = E.home(p).length, held = t.picks('reroll').length;
    return [t.text((p.energy >= R.rerollCost ? `Afternoon: tap dice, then fling them to reroll (${R.rerollCost}⚡).` : 'Afternoon: no Energy to reroll.') + (!t.rolling && p.dice.some(d => F[d.f - 1].id === 'P') ? ' ⭐ is wild: it counts as what you see under it, or fills in when you buy a Goal.' : ' Spend dice on Goals, then finish.'), 'say'),
      t.zone('dice', { empty: t.text('No dice left.', 'say') }),
      t.row([t.button(`Reroll ${held || ''} (${R.rerollCost}⚡)`, { look: 'sun', commit: 'reroll', off: p.energy < R.rerollCost }), t.button('Finish afternoon ▸', { look: 'mint', tap: 'finish' })]),
      t.text(t.rolling ? 'Rolling…\n\u00a0' : E.lastDay(s) ? `If you finish now: ${n ? `**+${u.joy} Joy**` : 'no Joy (you need a baby at home)'}\nThe last day: only Joy counts now, so your ⭐ go to Joy.` : `If you finish now: ${n ? `**+${u.joy} Joy**` : 'no Joy (you need a baby at home)'} · 🧷 −${u.poop} poop · 😴 +${u.energy}⚡\nThen night: ${signed(-Math.min(p.joy + u.joy, Math.floor((p.poop - u.poop) / R.nightJoyPerPoops)))} Joy, +${n} 💩, ${signed(-Math.min(n, p.energy + u.energy))}⚡`, 'say'),
      t.title('Goals to buy', 'small'), t.zone('goals')];
  }
  function night(t, s) {
    const m = s.summary, b = m.before, d = m.dice || {}, n = m.night || {}, a = m.after || {}, mid = m.mid, did = mid && ['joy', 'poop', 'energy'].map(k => signed(mid[k] - b[k]));
    return [t.table([{ head: true, cells: ['', 'Joy', 'Poop', 'Energy'] }, mid ? ['This morning', b.joy, b.poop, b.energy] : null, mid && did.some(x => x !== '0') ? ['What you did', ...did] : null, m.notes.length ? { wide: m.notes.join(' · ') } : null,
      ['Afternoon dice', signed(d.joy || 0), signed(-d.poop || 0), signed(d.energy || 0)], d.wild && d.wild.length ? { wide: `Your ⭐ counted as ${counted(d.wild)}` } : null, [n.dirty === undefined ? 'Night' : `Night with ${n.dirty} 💩`, signed(n.joy || 0), signed(n.poop || 0), signed(n.energy || 0)],
      { head: true, cells: ['Now', a.joy, a.poop, a.energy] }].filter(Boolean), { cols: 4 }), t.button('Next ▸', { look: 'go', mid: true, tap: 'next' })];
  }
  function final(t, s) {
    const who = i => (i === t.me && !several(t) ? 'You' : s.players[i].name), win = s.winners, order = s.players.map((p, i) => i).sort((a, b) => s.players[b].peak - s.players[a].peak);
    return [t.col([t.title(`🏆 ${win.map(who).join(' and ')} ${win.length > 1 ? 'tie' : who(win[0]) === 'You' ? 'win' : 'wins'}!`, 'won'), t.text('The most Joy at any point wins.', 'why'),
      order.map(i => t.rank(who(i), `${many(s.players[i].babies.length, 'baby', 'babies')} · ${many(s.players[i].goals.length, 'goal', 'goals')}`, s.players[i].peak, { win: win.includes(i) }))], 'final'),
      t.row([t.button('Play again', { look: 'go', go: start(t) }), t.button('Menu', { do: 'home' })], 'ends')];
  }
  function screen(t) {
    const s = t.view.g, p = s.players[t.me], over = s.phase === 'over', at = Math.min(s.round, s.cfg.rounds);
    return t.screen([
      t.bar([t.menuButton(), t.title(`Round ${at} of ${s.cfg.rounds}`, { note: PHASE[s.phase], look: 'round' }), t.score(p.joy, `best ${p.peak}`)]),
      t.row(s.players.map((q, i) => (i === t.me ? null : t.seat(q.name, [`${q.joy} Joy · best ${q.peak}`, `👶${E.home(q).length} 💩${q.poop} ⚡${q.energy}`], Object.assign({ turn: !over && s.turn === i }, t.opponent(i) ? { open: 'rival', arg: i } : {})))), 'rivals n' + (s.n - 1)),
      home(t, s, p),
      t.scroll(over && recapping(t) ? t.text('The last day is over.', 'say') : over ? final(t, s) : s.turn !== t.me ? t.text(`**${s.players[s.turn].name}** is taking their turn: ${PHASE[s.phase]}.`, 'say') : { morning, afternoon, night }[s.phase](t, s, p), 'panel'),
    ], { whole: .7, grow: 1.4 });
  }

  // ---------------- the main menu ----------------
  const settings = t => { const c = E.cleanSettings(t.keep('settings', {})); return Object.assign(c, { people: t.who === 'here' ? Math.max(2, c.people) : 1 }); };
  // the engine's seats: you, then the computer parents with their names (a friend online can take one over)
  function playersFor(c) {
    return Array.from({ length: c.bots + 1 }, (_, i) => (i < c.people ? { kind: 'human', name: c.people === 1 ? 'You' : 'Player ' + (i + 1) } : { kind: 'bot', level: c.level, name: D.names[(i - 1) % D.names.length] }));
  }
  // a new game, one question after the other (Patrick, January 1, 2027; until then all of it stood on the main menu)
  function setUp(t, c) {
    const change = x => ({ run: () => t.save('settings', E.cleanSettings(Object.assign({}, c, x))) }), bots = c.bots + 1 - c.people, most = Math.min(D.limits.people[1], c.bots + 1), rounds = [...new Set([3, 5, 7, 9, 11, c.rounds])].sort((a, b) => a - b);
    return t.paged([t.head('New game'), t.setUp({
      who: { note: { online: 'Each on your own device. You send a link, and friends take the computer’s places.' } },
      asks: [
        { ask: 'How many players?', kids: [
          t.pick(c.bots, [1, 3, 5, 7].map(n => [n, String(n + 1)]), bots => change({ bots }), { name: 'n' }),
          t.who === 'here' && most > 2 ? t.part2('How many of them are people?', t.pick(c.people, Array.from({ length: most - 1 }, (_, i) => [i + 2, String(i + 2)]), people => change({ people }), { name: 'people' })) : null,
        ] },
        bots > 0 && !(t.who === 'online' && bots === 1) ? { ask: bots === 1 ? 'The computer parent' : `The ${bots} computer parents`, kids: t.levelPick(c.level, level => change({ level })) } : null,
      ],
      more: { now: [c.rounds + ' rounds'], asks: [{ ask: 'How many rounds?', kids: t.pick(c.rounds, rounds.map(n => [n, String(n)]), rounds => change({ rounds })) }] },
      play: start(t), word: 'Start the day!', look: 'go',
    })], 'custom');
  }
  const start = (t, o) => { const c = Object.assign(settings(t), o); return { players: playersFor(c), options: { settings: c } }; };
  function front(t) {
    const c = settings(t), kept = t.savedGame(), going = !!kept && !kept.over;
    if (t.v.page === 'custom') return setUp(t, c);
    return t.screen([
      t.library('back'), t.title('OMG**Babies!**', 'logo'), t.text('Take care of babies. Roll the dice. Clean up the poop. Collect the most Joy!', 'tagline'),
      t.box([0, 7, 14].map((id, k) => t.art('baby', id, { look: 'bb', style: { left: [6, 36, 66][k] + '%', top: [18, 4, 22][k] + '%', 'animation-delay': k * .4 + 's' } })).concat(t.text('💩 ⭐ 🧸', 'toys')), 'crib'),
      t.stack([
        going ? t.button('Continue', { look: 'go', do: 'continue' }) : null,
        t.button('New game', { look: going ? '' : 'go', set: { page: 'custom' } }),
        [t.button('How to play', { look: 'sky', open: 'how' }), t.button('Settings', { do: 'settings' })], t.achievements(),
      ]),
      t.credits(),
    ], { look: 'menu', whole: true, grow: 1.4 });
  }

  // ---------------- the pop-ups ----------------
  const sheets = {
    how: t => ({ kids: [how(t, `You take care of babies. The player with the most **Joy at any point** wins. Play ${settings(t).rounds} rounds; each turn has a Morning, an Afternoon and a Night. Everyone starts with a baby and ${R.startPoop} 💩; the first player has ${R.startEnergy}⚡, the next ${R.startEnergy + 1}⚡, everyone after that ${R.startEnergyCap}⚡.
- **Morning** (each costs ${R.newBabyCost}⚡): draw a **New Baby**; send babies to **Daycare** (face down: they are not in your Home) or bring them back; or **Deep Clean** (lose all Poop, Joy and Energy).
- **Afternoon**: roll ${R.baseDice} dice plus 1 for each baby at home (at most ${R.maxDice}). Reroll any dice for ${R.rerollCost}⚡. 💡 Learn, 👟 Move, 💬 Social, 🧷 Diaper (removes up to ${R.diaperRemoves} Poop each), 😴 Rest (+${R.restGives}⚡ each), ⭐ Play (wild).
- **Play dice ⭐**: you never have to choose. Buy a Goal and they fill in for dice you are missing. When you finish, each one left counts as whatever pays best: Joy, Diapers or Rest, and on the last day always Joy. Under each ⭐ you see what it counts as right now.
- **Joy** (you need a baby at home): matching Learn, Move or Social dice: 2 of a kind 1 Joy, 3 → 2, 4 → 4, 5 → 6 … 10 → 15.
- **Goals**: spend dice to buy a Memory (gain its Joy) or a Skill (a permanent extra die face). When the Goals run out, the Memories that were bought are shuffled and come back; you keep their Joy.
- **Night**: −1 Joy per ${R.nightJoyPerPoops} Poop, then +1 Poop and −1⚡ for each baby at home.`), t.button('Got it', { look: 'go', close: true })] }),
    recap: (t, list) => ({ title: several(t) && t.view.g.phase !== 'over' ? `${t.view.g.players[t.me].name}, while you slept…` : 'While you slept…', kids: list.map(r => t.text(`**${r.name}: ${r.joy2} Joy** (${signed(r.joy)} today, best ${r.peak})${r.notes ? '\n' + r.notes : ''}`, 'line')).concat(t.button(t.view.g.phase === 'over' ? 'See the winner' : 'My turn!', { look: 'go', close: true })) }),
  };
  // (how it is played, in pictures; more: every rule in words)
  function how(t, more) {
    const die = (id, o) => t.chit(face(id).icon, Object.assign({ shape: 'die', c: face(id).color }, o)), baby = (i, o) => t.chit('', Object.assign({ shape: 'tile', c: '#fff', kids: t.art('baby', [i]) }, o)), pill = (w, c = '#fff') => t.chit(w, { shape: 'pill', c });
    return t.howTo({ goal: 'Take care of babies. The most Joy at any point of the game wins.', steps: [
      { pic: [pill(`−${R.newBabyCost} ⚡`), '→', baby(0), 'or', t.bunch(['🏫'], 'Daycare')], title: 'Morning', text: 'Spend Energy: draw a new baby, or send babies to Daycare.' },
      { pic: [die('L'), die('M'), die('S'), '+', t.bunch([baby(7), '→', die('P')], '1 more each')], title: 'Afternoon: roll', text: `${R.baseDice} dice, and 1 more for each baby at home. Reroll any for ${R.rerollCost} ⚡.` },
      { pic: [die('L'), die('L'), die('L'), die('L'), '→', pill('+4 Joy', '#ffd23f')], title: 'Match dice for Joy', text: 'The same Learn, Move or Social dice. Two give 1 Joy, three give 2, four give 4.' },
      { pic: [die('M'), die('M'), '→', t.chit('🎞️', { c: '#fff', note: 'Memory' }), 'or', t.chit('🎓', { c: '#fff', note: 'Skill' })], title: 'Or buy a Goal', text: 'A Memory gives Joy. A Skill adds to your dice for good.' },
      { pic: [t.bunch([die('D')], `−${R.diaperRemoves} 💩`), t.bunch([die('R')], `+${R.restGives} ⚡`), t.bunch([die('P')], 'any')], title: 'The other dice', text: 'Diapers clean up. Rest gives Energy. Play counts as whatever you need.' },
      { pic: [baby(14), '→', pill('+1 💩'), pill('−1 ⚡')], title: 'Night', text: `For each baby at home. And every ${R.nightJoyPerPoops} Poop cost you 1 Joy, so clean up first.` },
    ], more });
  }
  const menu = t => t.menu(['settings', 'engine', t.button('Main menu', { do: 'home' }), t.button('Back to the babies', { look: 'go', close: true })]);

  const seen = {};          // the recaps already shown at this screen (a recap is shown when it comes round to your turn)
  return {
    who: { bot: true, here: true, online: true, was: t => ((t.keep('settings', {}) || {}).people > 1 ? 'here' : 'bot') },
    versus: { now: true, start: t => start(t, { people: 1 }) },          // (Play online: a friend takes a seat, in the game as it is set up)
    rivals: { look: 'own' },          // (the card about a computer parent looks like the game's other pop-ups)
    buttons: { main: ['go'], cards: { tile: 'something to do this morning, with what it costs and does' } },
    css: typeof OmgBabiesTheme === 'string' ? OmgBabiesTheme : '', art: { baby }, pieces, zones, ui, moves, screen, front, sheets, menu,
    vars: { daycare: false, page: 'home' }, camera: { places: { home: { x: 0, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page || 'home' : null) }, carry: [['look-settings', 'omgbabies-settings']],
    errors: { energy: 'Not enough Energy', cost: 'You cannot pay for that', deck: 'No more babies', '*': 'Not allowed' },
    roll: { ms: 0, when: m => ['toAfternoon', 'reroll'].includes(m.args.a.type), throws: (t, m) => ({ keys: m.args.a.type === 'reroll' ? m.args.a.dice.map(dieId) : undefined }) },
    after(t, m, was) {
      const a = m.args.a; t.v.daycare = false;
      if (a.type === 'deepClean') t.toast('All clean (and tired)');
      if (a.type === 'buy') t.toast('Got it: ' + D.goals[was.g.goalRow[a.slot]].name);
      if (a.type === 'next' && t.view.recap.length) t.open('recap', t.view.recap);
    },
    // a move from elsewhere (Undo, a friend online, a reload): when it made it your turn, what happened since your last one, once
    fresh(t) {
      const g = t.view.g, key = t.me + ':' + g.round + ':' + g.turn; t.v.daycare = false;
      if (g.phase === 'morning' && g.turn === t.me && t.view.recap.length && !seen[key] && g.players.some((p, i) => p.human && i !== t.me)) { seen[key] = 1; t.open('recap', t.view.recap); }
    },
    won: t => { const s = t.view.g, W = s.winners || []; return s.phase !== 'over' || recapping(t) ? null : { key: 'over', lost: !W.some(i => i === t.me || (several(t) && t.mine.includes(i))), words: W.length > 1 ? 'A tie for the win!' : several(t) ? s.players[W[0]].name + ' wins!' : 'You win!', note: 'The most Joy of all!' }; },
    tips: false, settings: [],
    resets: [{ id: 'game' }, { id: 'choices', note: 'The players, level and rounds on the main menu', keys: ['look-settings'] }],
  };
})();
