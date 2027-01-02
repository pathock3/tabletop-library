/* =====================================================================
   Thrift Shop: its table, laid out from the engine's parts (engine/scene.js), on a fixed sideways stage (stage): the shop front, the
   two invites, the thrift through the face-down mess against the sand timer (tick), the hand (put cards back, drag them into order),
   the figure to build with its bonus spaces and trait choices, the Changing Room Key, the reveal, the final standings, the round log,
   the art gallery and the invite rules. Sizes and colours: theme.js. Pictures: art.js.
   The computer shoppers run on this screen (online, on the host's): every grab of theirs is a move. The thrift's clock runs on every
   device (tick.all), set by the host's at each of those moves.
   ===================================================================== */
const ThriftShopTable = (() => {
  const D = GAME_DATA, E = Engine, B = Bots, SH = SHEET, CARDS = SH.cards;
  const IMP = Object.fromEntries(D.impressions.map(i => [i.id, i])), SLOT = Object.fromEntries(D.slots.map(s => [s.id, s]));
  const INK = { Head: '#2f7dc4', Top: '#d2495b', Bottom: '#2f8f5b', Accessory: '#c98a12' };          // a card's edge and its type: the colour of its back (data.js, typeColors), a shade darker for the white word on it
  const lighter = (hex, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + 255 * k).toString(16).padStart(2, '0')).join('');
  const BACK = Object.fromEntries(Object.entries(D.typeColors).map(([k, c]) => [k, { '--tc': c, '--tc2': lighter(c, .22) }]));          // a card's back
  const PAIRS = [['Fancy', 'Wacky'], ['Cute', 'Spooky']], BONUS_LABEL = { Head: '2nd Head', Top: '2nd Top', Bottom: '2nd Bottom', Accessory: '2nd accessory' };
  const id = c => `card-${c + 1}#1`, act = a => ({ move: 'act', args: { a } });          // (made by this screen's seat)
  // The numbers this device keeps: only what differs from the usual ones (`chosen`), so that a new usual number reaches everybody who never chose another.
  const chosen = raw => { const o = Object.assign({}, raw); delete o.chosen; return o; };
  const settings = t => E.cleanSettings(chosen(t.keep('settings', {}))), mine = t => t.view.g.players[t.me], slotOf = (p, c) => E.ALLSLOTS.find(k => p.board[k] === c);
  let sideways = false;          // "Carry on" was tapped on the strip that asks for a sideways iPad

  // ---------------- cards ----------------
  const traits = c => D.impressions.map((im, i) => [im, c.v[i]]).filter(([, v]) => v !== 0);
  // the traits on the left, the garment on the right, the name on top; an accessory has what it does instead of traits
  function card(t, c, o) {
    const x = CARDS[c], acc = x.type === 'Accessory';
    return t.card({ hd: [t.text(x.type, 'ty'), t.text(x.name, 'nm')], imps: acc ? null : traits(x).map(([im, v]) => t.row([t.text(im.icon, 'ic'), t.text(String(v), v < 0 ? 'v neg' : 'v')], { look: 'im', style: { '--c': im.color } })), art: t.art('card', c, { crop: '.garment' }), ab: acc ? x.abilityText : null },
      Object.assign({}, o, { look: ['hc', acc ? 'acc' : '', acc && x.abilityText.length > 120 ? 'long' : '', o && o.look].filter(Boolean).join(' '), style: { '--t': INK[x.type] } }));
  }
  const pieces = { card(p, t) {
    const g = t.view.g, c = p.n - 1, on = g && !p.show && ['build', 'swap'].includes(g.phase) ? slotOf(mine(t), c) : null;
    // (just taken out of the mess: it lay face down there, so it turns over on its way into the hand)
    const ty = g && g.cfg.typeBacks ? CARDS[c].type : null, turn = t.marked(p.id) ? { enter: { ms: 420, keys: [{ transform: 'translateY(60px) scale(.8) rotateY(180deg)' }, { transform: 'none' }], back: t.box(t.text(ty ? SLOT[ty].icon : '🧥', 'ic'), { look: 'tile down' + (ty ? ' typed' : ''), style: ty ? BACK[ty] : undefined }) } } : {};
    return card(t, c, on ? Object.assign({ look: 'played' }, turn, g.phase === 'build' ? { move: act({ type: 'unplace', slot: on }) } : {}) : turn);
  } };
  // (an invite about a neighbor says who that is)
  const rival = (t, inv) => { const b = SH.scoring[inv.name].find(b => b.kind === 'rivalry'), n = t.view.g.n; return b ? you(t, (t.me + (b.neighbor === 'right' ? n - 1 : 1)) % n) : null; };
  const chips = (t, inv) => t.row(D.impressions.map(im => (inv.rewards.includes(im.id) ? t.text(`${im.icon} ${im.id}`, { look: 'ichip on', style: { '--c': im.color } }) : inv.penalizes.includes(im.id) ? t.text(`− ${im.icon} ${im.id}`, { look: 'ichip minus', style: { '--c': im.color } }) : null)).concat(rival(t, inv) ? t.text(`against ${rival(t, inv)}`, 'ichip who') : null), 'impchips');

  const you = (t, i) => (i === t.me ? 'You' : t.view.g.players[i].name);
  // online: this screen's player has done their part, and waits for the others
  const waiting = t => { const g = t.view.g, i = t.me; return g.phase === 'invite' ? g.ready.includes(i) : g.phase === 'build' || g.phase === 'keep' ? g.players[i].done : g.phase === 'swap' && (!g.swapSeats.includes(i) || g.swapped.includes(i)); };
  const hold = t => t.text('Waiting for the others…', 'say');

  // ---------------- the bar on top ----------------
  function bar(t, mode) {
    const g = t.view.g, round = t.text(`Round ${g.round}/${g.cfg.rounds}`, 'rd'), left = t => Math.max(0, Math.ceil(g.cfg.thriftSecs - t.v.elapsed));
    return t.bar([
      t.col([t.menuButton()], 'corner'),
      E.invitesOf(g).map((v, k) => t.col([t.box([t.text(k ? 'Invite B' : 'Invite A', 'small'), t.text(v.name)], 'h2'), t.text(v.payout, 'pay'), chips(t, v)], 'invitecard')),
      mode === 'thrift' ? t.live(t => t.col([round, t.art('sand', [Math.max(0, 1 - t.v.elapsed / g.cfg.thriftSecs)]), t.text(String(left(t)), 'secs')], left(t) <= 10 ? 'timerbox low' : 'timerbox'))
        : t.col([round, t.text({ build: 'Build your look', swap: 'Key swap', invite: 'Get ready' }[mode] || 'Likes', 'small')], 'timerbox'),
      t.grid(g.players.map((p, i) => t.row([t.text(you(t, i)), t.text(String(E.totalLikes(g, i)), 'n')], i === t.me ? 'ln me' : 'ln')), 'board'),
    ], 'topbar');
  }

  // ---------------- between rounds: the new invites, and the one card to keep ----------------
  function keeping(t) {
    const g = t.view.g, p = mine(t), c = t.picks('keep')[0], done = waiting(t);
    return t.col([
      t.row([t.menuButton(), t.text(`ROUND ${g.round} OF ${g.cfg.rounds} · TWO INVITES, BOTH SCORE`, 'over'), t.grid(g.players.map((q, i) => t.row([t.text(you(t, i)), t.text(String(E.totalLikes(g, i)), 'n')], i === t.me ? 'ln me' : 'ln')), 'board')], 'keeptop'),
      t.row(inviteCards(g, t), 'two'),
      t.text(!p.hand.length ? 'You have no cards to keep.' : done ? 'Your card is chosen.' : 'Keep one card. The rest go back into the mess.', 'say'),
      t.zone('hand', { look: 'handrow keephand', key: 'hand', style: { gridTemplateColumns: `repeat(${Math.max(5, g.cfg.handLimit, p.hand.length)},1fr)` } }),
      done ? hold(t) : t.button(c === undefined ? 'Keep nothing' : `Keep ${CARDS[c].name}`, { look: c === undefined && p.hand.length ? 'btn alt start' : 'btn gold start', note: `The ${g.cfg.thriftSecs}-second scramble starts`, move: act({ type: 'keep', card: c === undefined ? null : c }) }),
    ], { look: 'keep', key: 'keep ' + g.round });
  }

  // ---------------- the thrift ----------------
  function tile(t, i) {
    const g = t.view.g, key = 'cell-' + i, m = t.marked(key), cell = g.cells[i] || (m && m.look === 'gone' ? m.value : null), dbg = t.v.debug;
    if (!cell) return t.box(null, { look: 'tile empty', key });
    const ty = g.cfg.typeBacks ? CARDS[cell.c].type : null;
    return t.box(dbg ? t.text(CARDS[cell.c].name, 'nm') : t.text(ty ? SLOT[ty].icon : '🧥', 'ic'), Object.assign({ look: ['tile down', ty ? 'typed' : '', dbg ? 'dbg' : ''].filter(Boolean).join(' '), key, style: ty ? BACK[ty] : undefined }, g.phase === 'thrift' && g.cells[i] ? { move: act({ type: 'take', cell: i }), quick: 'lift' } : {}));
  }
  const inviteCards = (g, t) => E.invitesOf(g).map((v, k) => t.col([t.text(k ? 'Invite B' : 'Invite A', 'small'), t.text(v.name, 'h1'), t.text(v.story, 'story'), t.text(v.payout, 'pay'), chips(t, v)], 'one'));
  function invitePanel(t) {
    const g = t.view.g;
    return t.col([
      t.text(`ROUND ${g.round} OF ${g.cfg.rounds} · TWO INVITES, BOTH SCORE`, 'over'),
      t.row(inviteCards(g, t), 'two'),
      t.text(`${g.cfg.startHand ? 'Look over your hand, then start' : 'Everyone starts with an empty hand. Start'} the ${g.cfg.thriftSecs}-second scramble.`, 'say'),
      g.cfg.typeBacks ? t.row(E.SLOTS.map(k => t.text(`${SLOT[k].icon} ${k}`, { look: 'back', style: BACK[k] })).concat(t.text('Card backs show the type', 'small')), 'legend') : null,
      waiting(t) ? hold(t) : t.button('Start', { look: 'btn gold start', move: { move: 'begin' } }),
    ], { look: 'invitepanel', key: 'invites' });
  }
  function thrift(t) {
    const g = t.view.g, p = mine(t), cols = Math.max(5, g.cfg.handLimit), n = t.picks('back').length;
    return [
      bar(t, g.phase),
      t.box([t.grid(g.cells.map((_, i) => tile(t, i)), { look: 'mess', style: { '--cols': D.mess.cols, gridTemplateRows: `repeat(${Math.ceil(g.cells.length / D.mess.cols)},1fr)` } }), g.phase === 'invite' ? invitePanel(t) : null], 'middle'),
      t.row([
        t.zone('hand', { look: cols >= 7 ? 'handrow dense' : 'handrow', key: 'hand', style: { gridTemplateColumns: `repeat(${cols},1fr)` }, order: g.phase === 'thrift' ? reorder : undefined }),
        t.col([t.text('Your hand', 'small'), t.text(`${p.hand.length}/${g.cfg.handLimit}`, 'n'), t.button(`Put back${n ? ` (${n})` : ''}`, { look: 'btn gold', size: 'std', fill: true, commit: 'back' }), t.text(n ? 'Tap Put back to confirm' : E.handFull(g, p) ? 'Hand full: select cards to put back' : 'Tap cards to select', 'small')], 'handside'),
      ], 'handwrap'),
      t.v.debug ? t.box(g.players.map((q, i) => (i === t.me ? null : t.text(`**${q.name}**: ${q.hand.map(c => CARDS[c].name).join(', ')}`))), 'dbgpanel') : null,
    ];
  }
  const reorder = (from, to) => act({ type: 'reorder', from, to });

  // ---------------- the figure to build ----------------
  const AREAS = { Head: [14, 0, 150, 92], Top: [14, 92, 150, 124], Bottom: [14, 216, 150, 124], Accessory: [160, 140, 80, 120] };          // on the figure's own 240 × 340
  // the space a card goes to when it is aimed at one: the bonus space, if the main one is taken and the bonus is open
  function aim(p, c, slot) {
    const ty = CARDS[c].type;
    return slot === ty && p.board[ty] != null && p.board[ty] !== c && E.openBonus(p.board).has(ty) && p.board[E.BONUS[ty]] == null ? E.BONUS[ty] : slot;
  }
  const wear = (g, p, c, slot) => act(g.phase === 'swap' ? { type: 'swap', slot: aim(p, c, slot), card: c } : { type: 'place', card: c, slot: aim(p, c, slot) });
  const spaces = p => E.SLOTS.concat([...E.openBonus(p.board)].map(ty => E.BONUS[ty]));
  // a space of the outfit: the picked card goes there, else what is worn there comes off
  function space(t, k, ty, kids, look, style) {
    const g = t.view.g, p = mine(t), c = t.picks('wear')[0], open = g.phase !== 'swap' || (p.board[k] != null && !p.mem.swapUsed);          // (the Key swaps a worn card: an empty space can take nothing)
    const o = { look: ['zone', look, c !== undefined && CARDS[c].type === ty && open ? 'target' : ''].filter(Boolean).join(' '), key: 'zone-' + k, target: k, style };
    if (c !== undefined) o.move = wear(g, p, c, k); else if (g.phase === 'build' && p.board[k] != null) o.move = act({ type: 'unplace', slot: k });
    return t.box(kids, o);
  }
  const figure = (t, p) => t.box([t.art('figure', [p.board])].concat(E.SLOTS.map(k => { const [x, y, w, h] = AREAS[k]; return space(t, k, k, t.text(k + (p.board[k] == null ? ' · ' + SLOT[k].bare : ''), 'lab'), '', { left: x / 2.4 + '%', top: y / 3.4 + '%', width: w / 2.4 + '%', height: h / 3.4 + '%' }); })), 'figwrap');
  function bonus(t, p) {
    const open = [...E.openBonus(p.board)]; if (!open.length) return null;
    return t.grid(open.map(ty => { const k = E.BONUS[ty]; return space(t, k, ty, [t.text(BONUS_LABEL[ty], 'lab'), t.text(p.board[k] != null ? CARDS[p.board[k]].name : 'Empty', 'n')], 'xz'); }), 'extras');
  }
  // a worn accessory that asks for a choice of traits (the rules fill in a first one)
  function choices(t, p) {
    const rows = E.ACCSLOTS.filter(k => p.board[k] != null && CARDS[p.board[k]].ability && CARDS[p.board[k]].ability.pick).map(k => {
      const x = CARDS[p.board[k]], ab = x.ability, cur = p.picks[k] || [], choose = l => act({ type: 'setTraits', slot: k, traits: l }), mix = ab.kind === 'mixtape';
      const line = (on, next) => t.row(D.impressions.map(im => t.button(im.icon, { look: 'chip trait', opt: true, on: on(im.id), label: im.id, move: choose(next(im.id)) })), 'chips');
      const swapIn = i => v => { const l = cur.slice(); if (l[1 - i] === v) l[1 - i] = l[i]; l[i] = v; return l; };
      return t.col([t.text(x.name, 'n'), t.text(ab.pick === 'pair' ? 'Choose a pair to swap' : mix ? 'Choose the traits' : ab.pick === 2 ? 'Choose two traits' : ab.social ? `Choose a trait. Your ${t.view.g.n > 2 ? 'neighbors are' : 'neighbor is'} ${E.neighbors(t.view.g.n, t.me).map(j => t.view.g.players[j].name).join(' and ')}` : 'Choose a trait', 'small')].concat(
        ab.pick === 'pair' ? t.row(PAIRS.map(pr => t.button(`${IMP[pr[0]].icon} ⇄ ${IMP[pr[1]].icon}`, { look: 'chip wide trait', opt: true, on: cur.includes(pr[0]), kids: t.text(pr.join(' / '), 'w'), move: choose(pr) })), 'chips')
          : mix ? [t.text('Add this trait…', 'small'), line(v => cur[0] === v, swapIn(0)), t.text('…to this one', 'small'), line(v => cur[1] === v, swapIn(1))]
            : line(v => cur.includes(v), v => (ab.pick === 2 ? (cur.includes(v) ? cur : [cur[1], v]) : [v]))), 'pick');
    });
    return rows.length ? t.col(rows, 'strip') : null;
  }
  // the Changing Room Key: every look is out, so its totals are too (but for what the mess still hides)
  const seen = (g, i) => E.impressionTotals(g.players[i].board, Object.assign(E.ctxOf(g, g.players[i]), g.phase === 'swap' ? { near: E.neighbors(g.n, i).map(j => g.players[j].board) } : {}));
  const others = (t, g) => t.row(g.players.map((q, i) => (i === t.me ? null : t.col([t.text(q.name, 'n'), t.art('figure', [q.board], 'fig'), t.grid(D.impressions.map(im => t.text(im.icon + seen(g, i).totals[im.id], { look: 'ichip', style: { '--c': im.color } })), 'tot')], Object.assign({ look: 'other' }, t.opponent(i) ? { open: 'rival', arg: i } : {})))), 'others');
  function totals(t, g, p) {
    const { totals: T, effects } = seen(g, t.me), words = m => (typeof m === 'string' ? m : m.sum ? m.sum.join(' + ') : m.diff ? m.diff.join(' − ') : 'lower of ' + m.min.join(' & '));
    return t.col([
      D.impressions.map(im => t.row([t.box([t.text(im.icon, 'ic'), ' ' + im.id]), t.text(String(T[im.id]), T[im.id] < 0 ? 'v neg' : 'v')], { look: 'im', style: { '--c': im.color } })),
      E.invitesOf(g).map((v, k) => { const m = SH.scoring[v.name][0].metric; return t.text(`${k ? 'B' : 'A'}: ${words(m)} **${E.metricValue(m, T)}**`, 'metric'); }), effects.map(f => t.text(f, 'metric fxl')),
    ], 'totals');
  }
  function build(t) {
    const g = t.view.g, p = mine(t), out = g.phase === 'swap', swap = out && !waiting(t), used = p.mem && p.mem.swapUsed;
    const hand = t.zone('hand', { look: 'handrow dense', key: 'hand', order: reorder, style: out ? { gridTemplateRows: `repeat(${Math.max(3, Math.ceil(p.hand.length / 2))},minmax(0,1fr))` } : undefined });
    return [bar(t, g.phase), t.row([
      out ? t.col([hand, others(t, g)], 'handcol') : hand, figure(t, p),
      t.col([swap ? t.col([t.text('🔑 Changing Room Key', 'n'), t.text(used ? 'Swapped! You can still change a trait choice.' : 'Every look is out. Tap a card in your hand, then the matching part of your outfit, to swap them. Or keep your outfit.', 'small')], 'swapnote') : null,
        choices(t, p), bonus(t, p), totals(t, g, p), waiting(t) ? hold(t) : t.button(swap && !used ? 'Keep my outfit' : 'Done', { look: 'btn gold ok', move: swap ? act({ type: 'keepSwap' }) : { move: 'done' } })], 'buildside'),
    ], 'build')];
  }

  // ---------------- the reveal, and the final standings ----------------
  function reveal(t) {
    const g = t.view.g, R = g.results, best = Math.max(...R.players.map(r => r.likes)), nm = c => CARDS[c].name;
    const mini = (c, hit) => t.col([t.art('card', c, 'mt'), t.text(nm(c), 'i')], hit ? 'mini hit' : 'mini');
    const notes = (R.swaps || []).map(w => t.text(`🔑 **${you(t, w.seat)}** swapped **${nm(w.out)}** for **${nm(w.in)}**`, 'flip'))
      .concat((R.flips || []).map(f => t.box([f.seat === t.me ? `🎲 **Your** ${f.accessory} flipped ` : `🎲 **${you(t, f.seat)}’s** ${f.accessory} flipped `, f.cards.map(c => mini(c, c === f.hit)), f.hit == null ? t.text('no clothing left in the mess', 'em') : null, t.text('(back in the mess, face down)', 'small')], 'flip')));
    return [bar(t, 'reveal'), t.col([
      t.text(E.invitesOf(g).map(v => `**${v.name}**: ${v.story}`).join('  ·  '), 'say'),
      notes.length ? t.col(notes, 'flips') : null,
      t.row(R.players.map((r, i) => {
        const win = r.likes === best && best > 0, also = ['Top', 'Bottom'].filter(k => r.board[E.BONUS[k]] != null).map(k => nm(r.board[E.BONUS[k]]));
        return t.col([
          t.row([t.text(you(t, i) + (win ? ' 🎉' : '')), t.text('+' + r.likes, 'em')], 'h4'), t.art('figure', [r.board], 'fig'),
          t.row(D.impressions.map(im => t.text(im.icon + r.totals[im.id], { look: r.totals[im.id] === 0 ? 'ichip zero' : 'ichip', style: { '--c': im.color } })), 'tot'),
          also.length ? t.text('Also wearing: ' + also.join(', '), 'fx') : null, t.text(r.effects.join('\n'), 'fx'),
          r.byInvite.map((b, k) => t.box([t.box([`${k ? 'B' : 'A'} ${b.name} `, t.text('+' + b.likes, 'pts')], 'n'), b.parts.map(x => t.box([(x.vs === undefined ? x.text : x.text.replace(' vs ', ` vs ${you(t, x.vs)} `)) + ' ', t.text(x.likes ? '+' + x.likes : '0', 'pts')]))], 'parts')),
        ], { look: ['rv', i === t.me ? 'me' : '', win ? 'win' : ''].filter(Boolean).join(' '), style: { animationDelay: i * 120 + 'ms' } });
      }), g.n > 5 ? 'rvrow' : 'rvrow few'),
      t.button(g.round >= g.cfg.rounds ? 'See final results' : 'Next round', { look: 'btn gold next', move: act({ type: 'next' }) }),
    ], { look: 'reveal', key: 'reveal ' + g.round })];
  }
  function final(t) {
    const g = t.view.g, tot = g.players.map((_, i) => E.totalLikes(g, i)), top = Math.max(...tot), win = tot.map((x, i) => (x === top ? i : -1)).filter(i => i >= 0);
    return t.col([
      t.text(`👑 ${win.map(i => you(t, i)).join(' and ')} ${win.length > 1 ? 'share the crown' : win[0] === t.me ? 'win' : 'wins'}!`, 'crown'),
      t.col(tot.map((_, i) => i).sort((a, b) => tot[b] - tot[a]).map(i => t.rank(you(t, i), g.players[i].likes.join(' + '), String(tot[i]), { look: 'row2', win: tot[i] === top })), 'final'),
      t.row([t.button('Play again', { look: 'btn gold', do: 'again' }), t.button('Round log', { look: 'btn', open: 'log' }), t.button('Menu', { look: 'btn alt', do: 'home' })], 'choices last'),
    ], { look: 'reveal end', key: 'final' });
  }

  // ---------------- the shop front ----------------
  // a shopper in a random goofy outfit, five cards in a fan, and the mess on the table
  const some = type => { const l = CARDS.map((_, i) => i).filter(i => CARDS[i].type === type); return l[Math.floor(Math.random() * l.length)]; };
  const dressed = () => ({ board: { Head: some('Head'), Top: some('Top'), Bottom: some('Bottom'), Accessory: some('Accessory') }, fan: ['Head', 'Accessory', 'Top', 'Bottom', 'Accessory'].map(some) });
  const start = t => { const o = settings(t); return { players: [{ kind: 'human', name: 'You' }].concat(Array.from({ length: o.bots }, (_, k) => ({ kind: 'bot', level: o.botSpeed, name: D.names[k % D.names.length] }))), options: { settings: o } }; };
  function front(t) {
    if (t.v.screen) return own(t);
    const L = t.v.look = t.v.look || dressed(), saved = t.savedGame(), go = saved && !saved.over;
    return t.screen([
      t.library('libback'),
      t.box(null, 'awning'),
      t.box([t.box(Array.from({ length: 22 }, (_, i) => t.box(null, { look: 'bulb', style: { '--d': (i % 4) * .25 + 's' } })), 'bulbs'), t.text('OPEN', 'open'), t.box([t.text('Patrick’s', 'small'), t.text('THRIFT \nSHOP')], 'h1'), t.text('Dig. Dress. Post your fit.', 'slogan')], 'sign'),
      t.box([t.box(L.fan.map((c, k) => t.box(card(t, c), { look: 'fc', style: { '--r': [-18, -9, 0, 9, 18][k] + 'deg', '--x': (k - 2) * 44 + 'px', zIndex: k < 3 ? k : 4 - k } })), 'fanwrap'),
        t.button('', { look: 'shopper', label: 'Give the shopper a new look', kids: [t.art('figure', [L.board]), t.text('New look!', 'bubble')], run: t => { t.v.look = dressed(); } })], 'hero'),
      (T => (t.W < 520 ? t.stack([T.go, T.start, T.online, [T.how, T.set], T.prizes]) : t.row([T.go, T.start, T.online, t.row([T.how, T.set, T.prizes], 'asks')], 'tags four')))({
        go: go ? t.button('Continue', { note: 'Your game as you left it', look: 'tag go', do: 'continue' }) : null,
        start: t.button('Go thrifting', { note: '2–8 players · 15 min', look: go ? 'tag' : 'tag go', go: start }), online: t.button('', { look: 'tag', kids: t.text('Play online', 'w'), do: 'versus', confirm: go ? 'Tap again to start' : undefined }),
        how: t.button('', { look: 'tag', kids: t.text('How to play', 'w'), open: 'how' }), set: t.button('', { look: 'tag', kids: t.text('Settings', 'w'), do: 'settings' }), prizes: t.achievements('tag', { inline: true, words: t.text('Achievements', 'w') }) }),
      t.box([t.row(Array.from({ length: 36 }, (_, i) => t.box(null, { look: 'old', style: { '--i': i } })), 'mess-strip'), t.credits()], 'counter'),
    ], { look: 'shopfront', key: 'front', whole: true });
  }

  // ---------------- behind the scenes (Debug): the art gallery, and the rules of every invite ----------------
  function own(t) {
    const top = (title, more) => t.row([t.button('‹ Back', { look: 'btn alt', set: { screen: '' } }), t.text(title, 'h2'), more], 'top');
    if (t.v.screen === 'rules') return t.screen([top(`Invite rules (${SH.invites.length})`), t.scroll(SH.invites.map(v => t.box([t.box([`**${v.name}** `, t.text(v.shape, 'small')]), t.text(v.payout + (v.notes ? ` *${v.notes}*` : '')), t.text(JSON.stringify(SH.scoring[v.name]), 'code')], 'rrow')), 'scroll rules')], { look: 'page', key: 'rules' });
    const type = t.v.type || 'Head', worn = !!t.v.worn, missing = CARDS.filter((_, i) => !Art.has(i)).length;
    return t.screen([
      top('Art gallery', t.text(missing ? missing + ' cards have no art' : 'All 120 cards have art ✓', missing ? 'count bad' : 'count')),
      t.row([E.SLOTS.map(k => t.button(k, { look: 'chip', on: k === type, set: { type: k } })), t.button(worn ? 'On the figure' : 'Card art', { look: 'chip', on: worn, set: { worn: !worn } }), t.row(E.SLOTS.map(k => t.box(t.text(SLOT[k].icon, 'ic'), { look: 'tile down typed gback', style: BACK[k] })), 'gbacks')], 'choices tight'),
      t.scroll(CARDS.map((c, i) => (c.type !== type ? null : t.col([worn ? t.art('figure', [{ [type]: i }], 'gart') : t.art('card', i, { look: 'gart', crop: '.garment' }), t.text(c.name, 'n'),
        t.text((c.power ? c.power + ' · ' : '') + (type === 'Accessory' ? c.abilityText : traits(c).map(([im, v]) => im.icon + v).join(' ')), 'small')], { look: Art.has(i) ? 'gcell' : 'gcell bad', key: 'g' + i }))), 'scroll gallery'),
    ], { look: 'page', key: 'gallery' });
  }

  // ---------------- the pop-ups ----------------
  const how = (t, S) => {
    const im = (i, n) => t.chit(D.impressions[i].icon, { shape: 'pill', c: D.impressions[i].color, ink: '#fff', note: n }), card = (i, o) => t.chit(D.slots[i].icon, Object.assign({ c: '#fff6e2' }, o)), back = () => t.chit('?', { c: '#8a5a34', ink: '#ffe3b0' });
    return t.howTo({ goal: `Win the most Likes over ${S.rounds} rounds.`, steps: [
      { pic: [back(), back(), back(), '→', card(0), card(2)], title: 'Thrift', text: `Everyone at once, for ${S.thriftSecs} seconds. Tap a card in the mess to take it, put back what you don’t want.` },
      { pic: [card(0), card(1), card(2), card(3)], title: 'Build an outfit', text: 'One Head, Top, Bottom and Accessory. Drag them onto the figure. Empty spots are fine.' },
      { pic: [im(0, '+3'), im(1, '+1'), im(2, '−1'), im(3, '0')], title: 'Clothes have traits', text: 'Fancy, Wacky, Cute and Spooky. Your outfit adds them up.' },
      { pic: [t.chit('💌', { c: '#fff6e2', note: 'Invite A' }), '+', t.chit('💌', { c: '#fff6e2', note: 'Invite B' }), '→', '❤️'], title: 'Two Invites', text: 'Each says which traits it wants. Both score for everyone.' },
      { pic: [t.chit('🎩', { c: '#fff6e2', ring: true }), '→', t.bunch([back(), back(), back()], 'back in the mess')], title: 'Keep one card', text: 'Worn or not. The others go back, and you thrift again.' },
    ], more: `# The goal
Win the most **Likes** over ${S.rounds} rounds. Each round has **two Invites**; both score for everyone, so your round Likes are A + B. They reward the four traits: 👑 Fancy, 🤪 Wacky, 🧸 Cute and 👻 Spooky.
# Thrift (${S.thriftSecs} seconds, everyone at once)
- You start the game with **no cards**, so round 1 is a pure dig.
- After that, everyone sees the new Invites and keeps **one card**, worn or not. All the others go back into the mess, face down. You may keep the same card again, or none.
- Tap any card in the mess to take it. Every card is face down: you cannot peek${S.typeBacks ? ', but the back is colour-coded by type: 🎩 Head blue, 👕 Top red, 👖 Bottom green, 👜 Accessory gold' : ''}.
- Your hand holds ${S.handLimit} cards. Tap cards in your hand to select them, then press **Put back (N)**: they go back into the mess face down.
- Drag cards in your hand to reorder them.
# Build (no timer)
- Play up to ${S.maxPlayed} cards: one Head, Top, Bottom and Accessory (an accessory can allow more). Drag a card onto the figure, or tap the card and then the part of the figure. Empty slots are allowed (bald, undershirt, heart boxers, empty hand).
- Clothes add their traits. Accessories add bonuses; when one says “Choose a trait”, pick it in the panel on the right. Order: clothing, then other bonuses, then Mixtape and Reversible Tote, then Invisible Dog Leash, then Golden Trophy.
- **Social accessories** depend on your neighbors: the players to your left and right (with two players, each other). They look only at the numbers printed on what your neighbors wear, and an empty slot counts as 0. Choose your trait, then see who shows up in what.
# Reveal
Everyone’s look is shown on their figure with the totals, the accessory effects and the Likes from each Invite. A Changing Room Key lets its owner see every look first, then swap one worn card for one of the same type in their hand, before anything scores; Mystery Grab Bag and Scratch-Off Ticket flip cards from the mess, then put them back face down.
# Ties
Tied players share a place and both get the better payout. Lucky Penny wins every tie.` });
  };
  const sheets = {
    how: t => ({ look: 'sheet', kids: [how(t, settings(t)), t.button('Got it', { look: 'btn gold', close: true })] }),
    menu: t => ({ look: 'sheet', kids: [t.text('Menu', 'h3')].concat(t.menu([
      t.button('Round log', { look: 'btn', open: 'log' }), t.button('Settings', { look: 'btn', do: 'settings' }),
      t.v.debug ? t.button('🎨 Art gallery', { look: 'btn alt', set: { screen: 'gallery' }, shut: true }) : null, t.v.debug ? t.button('📋 Invite rules', { look: 'btn alt', set: { screen: 'rules' }, shut: true }) : null,
      'engine', t.button('Main menu', { look: 'btn', do: 'home' }),
      t.button('Back to the table', { look: 'btn alt', close: true })], 'btn')) }),
    log: (t, copied) => ({ look: 'sheet sheetwide', kids: [t.text('Round log', 'h3'), t.field(E.logText(t.view.g), null, { look: 'log', lines: 2, read: true }), t.row([t.button(copied ? 'Copied' : 'Copy', { look: 'btn gold', run: t => { if (t.copy(E.logText(t.view.g))) t.open('log', true); } }), t.button('Close', { look: 'btn alt', close: true })], 'choices')] }),
  };

  // ---------------- what a move does on the screen, and the thrift's clock ----------------
  const after = (t, m, before, res) => {
    const out = res.out || {}, a = m.move === 'bot' ? out.a : (m.args || {}).a, bot = m.move === 'bot';
    if (out.waits) { t.v.on = t.view.g.round; t.v.elapsed = 0; t.v.next = out.waits.map(w => t.clock() + w * 1000); }
    if (bot) t.v.next[m.args.i] = t.clock() + out.wait * 1000;
    if (!a) return;
    if (a.type === 'take') { t.mark('cell-' + a.cell, 'gone', 380, before.g.cells[a.cell]); if (!bot) t.mark(id(out.card), 'arrive', 400); }
    if (a.type === 'putBack') t.mark(out.cells.map(c => 'cell-' + c), bot ? 'landed flash' : 'landed', bot ? 1200 : 400);
    if (a.type === 'next') t.v.elapsed = 0;
  };
  const tick = { every: 100, all: true, run(t, secs) {
    const g = t.view.g; if (g.phase !== 'thrift' || t.v.screen) return;
    // the thrift began on another device, or this page was opened in the middle of it
    if (t.v.on !== g.round) { t.v.on = g.round; t.v.elapsed = t.view.at || 0; t.v.next = g.players.map(() => t.clock() + B.delaySecs(g.cfg, Math.random()) * 1000); }
    const was = Math.ceil(g.cfg.thriftSecs - t.v.elapsed); t.v.elapsed += secs; const left = Math.ceil(g.cfg.thriftSecs - t.v.elapsed); if (left < was && left < 10 && left > 0) t.sound('tick', { rate: left < 4 ? 1.2 : 1 });          // (the last seconds are heard)
    if (!t.drives) { t.v.elapsed = Math.max(t.v.elapsed, t.view.at || 0); return; }
    for (let i = 1; i < g.n; i++) if (!g.players[i].human && t.clock() >= (t.v.next[i] || 0)) t.play({ move: 'bot', args: { i, at: Math.round(t.v.elapsed * 10) / 10 } });
    if (t.v.elapsed >= g.cfg.thriftSecs) t.play({ move: 'endThrift' });
  } };
  function errors(code, m, t) {
    const a = (m.args || {}).a || {}, g = t.view.g;
    if (a.type === 'take') return code === 'full' ? 'Hand full. Put a card back first.' : '';
    if (a.type !== 'place' && a.type !== 'swap') return '';
    t.mark('zone-' + a.slot, 'bad', 350);
    if (a.type === 'swap') return mine(t).mem.swapUsed ? 'You already swapped.' : mine(t).board[a.slot] == null ? 'You can only swap a card you are wearing.' : 'Swap it with a card of the same type.';
    return code === 'limit' ? `You can only play ${g.cfg.maxPlayed} cards (more with an accessory that allows it).` : `That part of the figure takes a ${CARDS[a.card].type}.`;
  }

  // ---------------- what the hand can do: go back (several at once), be worn (one, tapped or dragged to a space) ----------------
  function moves(t) {
    const g = t.view.g, p = mine(t), pick = (name, cards, max, a) => (cards.length ? [Object.assign(act(a), { ui: { id: name, select: cards.map(id), values: cards, min: 1, max, arg: 'a.cards', inOrder: true } })] : []);
    if (g.phase === 'keep') return waiting(t) ? [] : pick('keep', p.hand, 1, { type: 'keep' });
    if (g.phase === 'thrift') return pick('back', p.hand, p.hand.length, { type: 'putBack' });
    if ((g.phase !== 'build' && g.phase !== 'swap') || waiting(t)) return [];
    const free = p.hand.filter(c => !slotOf(p, c));
    return pick('wear', free, 1, { type: 'place' }).concat(p.hand.flatMap(c => spaces(p).map(k => Object.assign(wear(g, p, c, k), { ui: { drag: id(c), to: k } }))));
  }

  // ---------------- Settings: the numbers a new game starts with, and Debug ----------------
  const LABELS = { bots: 'Computer shoppers', rounds: 'Rounds per game', thriftSecs: 'Thrifting timer (seconds)', startHand: 'Starting hand (cards)', handLimit: 'Hand limit', maxPlayed: 'Most cards in a look' };
  const store = () => TL.store('thrift-shop'), now = () => E.cleanSettings(chosen(store().json('look-settings') || {}));
  const put = more => { const o = E.cleanSettings(Object.assign({}, now(), more)); for (const k of Object.keys(o)) if (o[k] === D.settings[k]) delete o[k]; store().setJSON('look-settings', Object.assign({ chosen: true }, o)); };
  const row = (k, label, more) => Object.assign({ id: k, label, get: () => now()[k], set: v => put({ [k]: v }) }, more);
  const rows = () => [
    { heading: 'The next game' },
    ...Object.keys(LABELS).map(k => row(k, LABELS[k], { number: { min: D.limits[k][0], max: D.limits[k][1], step: D.steps[k] } })),
    row('botSpeed', 'Computer shoppers’ level', { note: 'Harder ones grab faster and read the Invites better', choices: E.Rivals.levels.map(l => [l.id, l.name]) }),
    row('typeBacks', 'Colour-coded card backs', { note: 'Each back in the mess shows its type: Head, Top, Bottom or Accessory', toggle: true }),
    { id: 'defaults', label: 'Back to the usual numbers', done: 'Back to the usual numbers ✓', run: () => put(Object.assign({}, D.settings, { debug: now().debug })) },
    { heading: 'Everything else' },
    row('debug', 'Debug', { note: 'Shows every face-down card and the computer shoppers’ hands, and opens the art gallery and the invite rules', toggle: true }),
    ...(now().debug ? [{ id: 'gallery', label: '🎨 Art gallery', go: { screen: 'gallery' } }, { id: 'rulesview', label: '📋 Invite rules', go: { screen: 'rules' } }] : []),
  ];

  const sand = f => `<svg viewBox="0 0 40 56" width="36" height="52"><defs><clipPath id="hgT"><path d="M6 4H34L20 28Z"/></clipPath><clipPath id="hgB"><path d="M20 28L34 52H6Z"/></clipPath></defs><path d="M6 4H34L20 28L34 52H6L20 28Z" fill="#ffffff14" stroke="#fff1cc" stroke-width="2.5" stroke-linejoin="round"/><rect x="0" y="${4 + (1 - f) * 24}" width="40" height="${f * 24}" fill="#f2b63a" clip-path="url(#hgT)"/><rect x="0" y="${52 - (1 - f) * 24}" width="40" height="${(1 - f) * 24}" fill="#f2b63a" clip-path="url(#hgB)"/></svg>`;
  return {
    won: t => { const g = t.view.g, tot = g.players.map((_, i) => E.totalLikes(g, i)), top = Math.max(...tot); return g.phase !== 'over' ? null : { key: 'over', lost: tot[t.me] < top, words: tot.filter(x => x === top).length > 1 ? 'You share the crown!' : 'You win!', note: 'The best dressed of them all' }; },
    versus: { now: true, start },          // (Play online: a friend takes a computer shopper's place)
    buttons: { main: ['gold', 'go'], small: { trait: 'on a card as big as the hand, where all four traits stand beside each other' }, pieces: { shopper: 'the shopper, who changes clothes when touched' } },
    css: ThriftShopTheme, stage: { w: 1180, h: 820 }, tips: false, pieces, moves, sheets, front, after, tick, errors, drag: { hold: true },
    art: { card: c => Art.card(c), figure: b => Art.figure(b), sand },
    vars: () => ({ screen: '', elapsed: 0, next: [], on: 0 }), place: t => (t.v.screen || { invite: 'thrift', swap: 'build' }[t.view.g.phase] || t.view.g.phase),
    carry: [['look-settings', 'thriftshop26-settings']],
    zones: (v, t) => ({ hand: { items: v.g.players[t.me].hand.map(id) } }),
    screen(t) {
      t.v.debug = settings(t).debug; if (t.v.screen) return own(t);
      const f = t.view.g.phase, on = f === 'invite' || f === 'thrift' ? thrift : f === 'keep' ? keeping : f === 'build' || f === 'swap' ? build : f === 'reveal' ? reveal : final;
      return [t.stage(on(t), { key: 'stage' }), t.H > t.W && !sideways ? t.row([t.text('Thrift Shop is built for a sideways iPad.'), t.button('Carry on', { look: 'btn', run: () => { sideways = true; } })], 'rotate') : null];
    },
    // a touch on nothing lets go of the card picked for the outfit
    rush: { when: t => !!t.view.g && t.view.g.phase !== 'thrift' },          // (the scramble is a race: nothing in it waits, and what the others do is there to be seen)
    nothing: t => { if (['build', 'swap'].includes(t.view.g && t.view.g.phase) && t.picks('wear').length) t.unpick(); },
    settings: rows,
    resets: [{ id: 'game' }, { id: 'choices', note: 'The numbers for the next game, and Debug', keys: ['look-settings'] }],
  };
})();
