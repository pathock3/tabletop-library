/* =====================================================================
   Stackjack: its table, laid out from the engine's parts (engine/scene.js): the main menu with its fan of cards and chips, the leaderboard,
   every player's line and deck, the questions a card asks, the round results, the draft and the end. The computer players' moves are played
   from here, each at its own pace. The sizes and colours are in theme.js; --u is how big everything is on this screen.
   ===================================================================== */
const StackjackTable = (() => {
  const D = GAME_DATA, R = D.rules, E = Engine, DEF = E.DEF;
  const COLOURS = ['#e8c14a', '#58b6f0', '#e8744c', '#7ad08a', '#b48cf0', '#f08ab4'], colour = p => ({ '--pc': COLOURS[p % 6] });
  const SEATS = [{ name: 'You', kind: 'human' }].concat(E.Rivals.levels.map(l => ({ name: l.name, kind: 'ai', level: l.id })));
  const cls = (...x) => x.filter(Boolean).join(' '), big = (t, text, o, look) => t.button(text, Object.assign({}, o, { look: cls('big', look) }));
  // the game, with each card one object again, as the rules keep them (game.js, decode); worked out once for each state
  const joined = new WeakMap();
  const game = t => { const g = t.view.g; if (!joined.has(g)) joined.set(g, StackjackGame.decode({ g: JSON.parse(JSON.stringify(g)) }).g); return joined.get(g); };
  // ---------------- who sits here ----------------
  // Several people at one screen: the screen is one seat's at a time, that of the person whose turn it is, and calls everybody by name. The move before
  // stays in view for a moment (t.v.at, still the seat of whoever made it), then the table turns to the next person (cue).
  const several = t => (t.mine || []).length > 1, here = (t, p) => (several(t) ? t.mine.includes(p) : p === t.me);
  const turnOf = s => (s.pending ? s.pending.who : (E.openPlayers(s) || [])[0]);
  function seat(t, s) {
    if (!several(t)) return t.me; if (here(t, t.v.at)) return t.v.at;
    const p = turnOf(s), from = p === null || p === undefined ? s.active : p; for (let k = 0; k < s.n; k++) if (here(t, (from + k) % s.n)) return (from + k) % s.n;          // (a computer player begins: who comes after it)
    return t.me;
  }
  // a look into a deck, which nobody else at the screen may see: a question that shows a card still in the deck of the one who is asked
  const secret = s => !!(s.pending && s.pending.show && s.pl[s.pending.who] && s.pl[s.pending.who].deck.some(c => s.pending.show.includes(c.u)));
  const asked = s => JSON.stringify([s.round, s.log.length, s.rng, s.pending.who, s.pending.prompt]);
  // a player's name on a chip: its first letters, as many as it takes to tell the players apart (Player 2: P2)
  function initials(s, i, n) {
    const short = (q, k) => { const m = /^Player (\d)$/.exec(q.name); return m ? 'P' + m[1] : q.name.slice(0, k); };
    for (let k = n; k <= 3; k++) if (!s.pl.some((q, j) => j !== i && short(q, k).toLowerCase() === short(s.pl[i], k).toLowerCase())) return short(s.pl[i], k); return String(i + 1);
  }
  // a card as the pieces know it: number-eight#1, wild-squeeze#2
  const cardId = (s, c) => `${DEF[c.id].cat === 'Number card' ? 'number' : 'wild'}-${c.id}#${1 + Object.values(s.cards).filter(x => x.id === c.id && x.u < c.u).length}`;

  // ---------------- sizes ----------------
  function dims(t) { const W = t.W, H = t.H, land = W > H * 1.05, u = land ? Math.min(W / 1180, H / 820) : Math.min(W / 820, H / 1180); return { W, H, land, u: Math.max(.55, Math.min(u, 1.7)) }; }
  // the main menu's: also small enough for everything on it to fit between the edges, with Continue or without
  const frontSize = (t, saved) => Math.max(.4, Math.min(dims(t).u, (t.H - t.safe.top - t.safe.bottom - 74) / (saved ? 930 : 850)));
  // the widest a card can be so that n of them fit in a w x h box (a card is 1.42 times as tall as it is wide)
  const fitW = (n, w, h, max) => Math.max(34, Math.floor(Math.min(max, (w - 8) / Math.max(n, 1) - 8, (h - 6) / 1.42)));
  // how big the cards are so that the table fills the screen: the others on top, you below
  function tableSizes(t, s, occupied) {
    const d = dims(t), px = n => Math.round(n * d.u), body = d.H - (px(56) + 8) - px(50) - 28 - (px(26 + 40 * occupied) + 10), others = s.pl.length - 1, me = seat(t, s), longest = i => s.pl[i].line.length;
    const cols = Math.max(1, Math.min(others, d.land ? 3 : 2)), rows = Math.max(1, Math.ceil(others / cols)), oppH = Math.round(body * (d.land ? .4 : .36)), head = px(40) + 14;
    const oppCw = fitW(Math.max(4, ...s.pl.map((p, i) => (i === me ? 0 : longest(i)))), (d.W - 28 - (cols - 1) * 8) / cols - 24 - px(56), oppH / rows - head - 8, px(190));
    const actions = d.land ? px(210) + 12 : 0, mine = body - oppH - (d.land ? 0 : px(90)) - 8;
    return { cols, oppH, oppCw, meCw: fitW(Math.max(4, longest(me)), d.W - 28 - actions - 28 - px(92), mine - head - 12, px(300)) };
  }

  // ---------------- cards ----------------
  const valText = id => { const v = DEF[id].val; return v.kind === 'fixed' ? String(v.v) : v.kind === 'flex' ? v.opts.join('/') : v.kind === 'range' ? v.min + '–' + v.max : v.kind === 'ringer' ? '1/←' : '#'; };
  function face(t, id, o = {}) {
    const d = DEF[id], start = d.cat === 'Number card', val = o.val !== undefined ? String(o.val) : valText(id), long = d.text.length > 70 ? 'tiny' : d.text.length > 40 ? 'sm' : '';
    return t.card(null, Object.assign({ look: cls(o.big && 'lg', start && 'start', o.look), kids: [start ? t.text(val, 'cn tl') : null, start ? t.text(val, 'cn br') : null, t.text(val, cls('cval', val.length > 3 && 'wide')), start ? null : t.text(d.name, cls('cname', d.name.length > 11 && 'x1')), o.big && d.text ? t.text(d.text, cls('cab', long)) : null] }, o.more));
  }
  // what you may do now (null: it is not your turn)
  const options = (t, s) => { const me = seat(t, s), pl = s.pl[me]; return E.isOpen(s) && pl.status === 'active' && !pl.locked && s.active === me ? E.turnOptions(s, me) : null; };
  const mineToAnswer = (t, s) => !!s.pending && s.pending.who === seat(t, s);
  const named = (t, s, p) => (p === t.me && !several(t) ? 'You' : s.pl[p].name), whose = (t, s, p) => (named(t, s, p) === 'You' ? 'your' : s.pl[p].name + "'s");
  function lines(v, t) {
    const s = game(t), zones = {};
    s.pl.forEach((pl, p) => {
      const vals = E.lineValuesFor(s, p, null);
      zones['line-' + p] = { items: pl.line.map((e, i) => {
        const m = s.mod[e.c.u] || {}, kind = DEF[e.c.id].val.kind, shown = m.chosen != null || kind === 'fixed' || kind === 'headcount' ? vals[i] : valText(e.c.id);
        return { id: cardId(s, e.c), u: e.c.u, card: e.c.id, seat: p, val: shown + (m.chosen == null && (m.fd || m.half) ? ` (${vals[i]})` : ''), look: m.side ? 'side' : '' };
      }) };
    });
    return zones;
  }

  // ---------------- a player: their name, points and total, their deck and their line ----------------
  const total = (s, p) => { const b = s.pl[p].status === 'busted' ? null : E.bestTotal(s, p); return b === null ? 'BUST' : String(b); };
  const badges = pl => (pl.status === 'busted' ? ['Busted'] : pl.getaway !== null ? ['Getaway 17'] : pl.locked ? ['Locked in'] : []);
  const load = (t, n, dots) => t.row(Array.from({ length: dots ? Math.min(n, 5) : 0 }, () => t.box(null, 'dot')).concat(t.text(`**${n}**`), 'Load'), { look: 'load', label: n + ' Load' });
  function player(t, s, p, target, cw) {
    const pl = s.pl[p], turn = E.isOpen(s) && s.active === p && pl.status === 'active' && !pl.locked, mine = p === seat(t, s);
    return t.box([
      t.row([t.text(named(t, s, p), 'who'), t.text(`${pl.pts} / ${s.winAt}`, 'pts')].concat(badges(pl).map(x => t.text(x, cls('bdg', x === 'Busted' && 'bad'))), t.text(total(s, p), 'tot')), 'phead'),
      t.row([t.box([t.box(null, 'bk'), t.box(null, 'bk'), t.box(null, 'bk'), t.text(String(pl.deck.length), 'n')], { look: 'pile', key: 'pile-' + p, label: pl.deck.length + ' cards in the deck' }), t.zone('line-' + p, { look: cls('line', mine && 'bigline'), kids: pl.load ? load(t, pl.load, true) : null })], { look: 'pbody', style: { '--cw': (cw || 54) + 'px' } }),
      pl.status === 'busted' ? t.text('BUST', 'stamp') : null,
    ], Object.assign({ look: cls('pnl', mine && 'me', pl.status === 'busted' && 'busted', target && 'tgt', turn && 'turn'), key: 'player-' + p, style: colour(p) }, target ? { tap: 'answer ' + target } : mine ? { open: 'deck' } : null));
  }

  // ---------------- the leaderboard: a space for every total, a chip for every player (the first to arrive on top) ----------------
  function spaces(s) {
    const cols = { bust: [] }, at = i => (s.pl[i].arrivedAt == null ? 1e9 : s.pl[i].arrivedAt); for (let k = 1; k <= 21; k++) cols[k] = [];
    for (const i of s.part) { const b = s.pl[i].status === 'busted' ? null : E.bestTotal(s, i); cols[b === null ? 'bust' : Math.max(1, Math.min(21, b))].push(i); }
    for (const k of Object.keys(cols)) cols[k].sort((a, b) => at(a) - at(b));
    return cols;
  }
  const crowd = cols => Math.max(1, ...Object.values(cols).map(c => c.length));
  function leaderboard(t, s, cols) {
    const cell = (k, label) => t.box([t.text(label, 'lbn')].concat(cols[k].map((i, n, all) => t.box([t.text(initials(s, i, 1), 'n'), all.length > 1 && !n ? t.text('1st', 'first') : null], { look: cls('lbchip', i === seat(t, s) && 'me'), key: 'chip-' + i, piece: `score-chip#${i + 1}`, label: s.pl[i].name, style: colour(i) }))), cls('lbc', k === 21 && 'top', k === 'bust' && 'bust'));
    return t.grid(Array.from({ length: 21 }, (_, k) => cell(k + 1, String(k + 1))).concat(cell('bust', 'BUST')), { look: 'lb', style: { '--rows': crowd(cols) } });
  }

  // ---------------- the table ----------------
  function saying(t, s, ho) {
    const me = seat(t, s), pl = s.pl[me], pd = s.pending, turn = E.isOpen(s) && s.pl[s.active] && s.active !== me ? s.pl[s.active].name + "'s turn…" : '', deciding = pd && pd.who != null && !mineToAnswer(t, s) ? s.pl[pd.who].name + ' is deciding…' : '';
    if (several(t)) return ho ? pl.name + ': hit, or pass to lock in your score.' : deciding || turn;
    if (ho) return 'Your turn: hit, or pass to lock in your score.';
    if (pl.status === 'busted') return 'You busted.' + (turn ? ' ' + turn : '');
    if (pl.locked) return 'Your score is locked in. ' + (turn || 'Waiting for the others…');
    return deciding || turn;
  }
  // what the last move did: the card drawn (or the pass, or the ability used) and everything that came of it, not only its last line
  function lately(s) {
    const L = s.log.slice(-6).filter(x => x.r === s.round).map(x => x.t); let k = L.length - 1; while (k > 0 && !/ (draws?|pass(es)?|uses?|doubles? down)\b/.test(L[k])) k--;
    return L.slice(Math.max(k, L.length - 3)).join(' ');
  }
  function table(t, s) {
    const pd = s.pending, me = seat(t, s), ho = options(t, s), cols = spaces(s), z = tableSizes(t, s, crowd(cols)), aim = p => { const o = mineToAnswer(t, s) && pd.kind === 'target' && pd.opts.find(o => o.p === p); return o ? o.id : null; };
    const order = s.pl.map((p, i) => (several(t) ? (me + i) % s.n : i)).filter(i => i !== me).sort((a, b) => s.part.includes(b) - s.part.includes(a)), can = id => ho && ho.some(o => o.id === id), act = (id, text, look) => t.button(text, { look: 'act ' + look, tap: 'act ' + id });
    return [leaderboard(t, s, cols), t.grid(order.map(i => player(t, s, i, aim(i), z.oppCw)), { look: 'opps', style: { '--cols': z.cols, '--oppH': z.oppH + 'px' } }),
      t.box([t.text(saying(t, s, ho)), t.text(lately(s), 'small')], 'status'),
      t.row([player(t, s, me, aim(me), z.meCw), t.row(ho ? [can('hit') ? act('hit', 'Hit', 'hit') : null, act('pass', 'Pass', 'pass'), can('double') ? act('double', 'Double Down', 'dd') : null] : null, 'actions')], 'merow')];
  }
  // the question a card asks
  function question(t, s) {
    const pd = s.pending, name = several(t) && pd && pd.who !== null ? s.pl[pd.who].name : null; if (!mineToAnswer(t, s) || pd.kind === 'pick' || (t.sheet && ['card', 'deck'].includes(t.sheet.name))) return null;
    if (name && secret(s) && t.v.look !== asked(s)) return t.box(t.box([t.title(`Only ${name} looks`, 'h3'), big(t, `I'm ${name}: show me`, { set: { look: asked(s) } }, 'gold')], 'sheetin'), { look: 'sheet', key: 'question' });
    const show = (pd.show || []).map(u => s.cards[u]).filter(Boolean), ans = o => ({ tap: 'answer ' + o.id });
    const inside = pd.kind === 'target' ? t.col(pd.opts.map(o => big(t, '', Object.assign({ kids: [t.box(null, { look: 'sdot', style: { background: COLOURS[o.p % 6] } }), ' ' + o.label] }, ans(o)))), 'opts2')
      : pd.kind === 'card' ? t.row(pd.opts.map(o => t.button('', Object.assign({ look: 'pickc', kids: face(t, s.cards[o.u].id) }, ans(o)))), 'pickrow')
        : [show.length ? t.row([pd.showLabel ? t.text(pd.showLabel, 'small') : null].concat(show.map(c => face(t, c.id))), 'pickrow showrow') : null, t.col(pd.opts.map(o => big(t, o.label, ans(o), pd.kind === 'window' && o.id === 'decline' && 'ghost')), 'opts2')];
    return t.box(t.box([name ? t.text(name, 'asked') : null, t.title(pd.prompt, 'h3'), inside], 'sheetin'), { look: cls('sheet', pd.kind === 'target' && 'bottom'), key: 'question' });
  }

  // ---------------- the draft, the round's results, the end ----------------
  const points = (t, s, now) => t.row(s.pl.map((p, i) => t.box([named(t, s, i), t.text(`${p.pts} / ${s.winAt} points`, 'small'), t.gauge(Math.round(p.pts / s.winAt * 100) / 100, 'bar')], { look: cls('sc', now === i && 'now'), style: colour(i) })), 'score');
  function draft(t, s) {
    const dr = s.draft, mine = mineToAnswer(t, s) && s.pending.kind === 'pick', who = dr && dr.k < dr.order.length ? dr.order[dr.k] : null, d = dims(t), px = n => Math.round(n * d.u);
    const n = Math.max(1, s.market.length), W = d.W - 36, H = d.H - px(56) - 8 - px(64) - px(84) - px(58) - 44; let cw = 40;
    for (let c = 1; c <= n; c++) { const rows = Math.ceil(n / c); cw = Math.max(cw, Math.floor(Math.min((W - (c - 1) * 14) / c - 8, (H - (rows - 1) * 14) / rows / 1.42 - 6, 320))); }
    return t.box([points(t, s, who), t.title('Draft wildcards'),
      t.text(`${who === null ? '' : mine ? (several(t) ? s.pl[who].name + ', pick' : 'Pick') + ' a wildcard! Tap a card.' : s.pl[who].name + ' is picking…'} Row ${dr && dr.row || 1} of ${R.picksPerPlayer}: one pick each, fewest points first${dr && dr.tie ? ' (ties broken at random)' : ''}.`, 'dsub'),
      t.row(s.market.map(c => t.button('', Object.assign({ look: cls('mk', mine && 'canpick'), key: 'm' + c.u, kids: face(t, c.id, { big: true }) }, mine ? { tap: 'answer c' + c.u } : { open: 'card', arg: c.u }))), { look: 'market', style: { '--cw': cw + 'px' } }),
      t.row([t.button(several(t) ? `${s.pl[seat(t, s)].name}'s deck` : 'Your deck', { look: 'chip', open: 'deck' })].concat(dr ? dr.picks.map(x => t.text(`${named(t, s, x.p)}: ${DEF[s.cards[x.u].id].name}`, 'pk')) : []), 'dfoot')], 'draft');
  }
  // the totals as spaces on a track: chips that share one stand in the order they arrived, the first in front
  function track(t, s, rows) {
    const live = rows.filter(x => !x.busted), at = x => (x.arrived == null ? 1e9 : x.arrived), totals = [...new Set(live.map(x => x.total))].sort((a, b) => b - a); if (!totals.length) return null;
    return [t.row(totals.map(n => { const here = live.filter(x => x.total === n).sort((a, b) => at(b) - at(a));
      return t.box([t.box(here.map((x, k) => t.box([t.text(initials(s, x.p, 2), 'n'), here.length > 1 && k === here.length - 1 ? t.text('1st', 'first') : null], { look: 'chp', style: Object.assign({ zIndex: k + 1 }, colour(x.p)) })), 'stack'), t.text(String(n), 'sn')], 'space'); }), 'track'), t.text('Tied totals? Whoever got there first wins the tie.', 'tiehint')];
  }
  function results(t, s) {
    const r = s.result; if (!r) return null; const rows = r.rows.slice().sort((a, b) => (b.pts - a.pts) || ((a.place || 99) - (b.place || 99)));
    return t.full([t.title(s.tiebreak ? 'Tiebreak round results' : `Round ${r.round} results`), track(t, s, r.rows),
      t.col(rows.map((x, k) => t.box([t.row([t.text(named(t, s, x.p), 'who'), t.text(x.busted ? 'BUST' : String(x.total), 'rt'), t.text(`${x.busted ? 'bust' : 'place ' + x.place} · +${x.pts}${x.busted && x.pts ? ' for Side Bet' : ''}${x.prio ? ' · picks first' : ''}${x.over ? ` (+${x.over} would pass ${s.winAt})` : ''}`, 'rp')], 'rtop'),
        t.row(x.line.map(l => t.sides(face(t, s.cards[l.u].id), t.box(t.text(DEF[s.cards[l.u].id].cat === 'Number card' ? '21' : 'Wild'), 'cardbk' + (DEF[s.cards[l.u].id].cat === 'Number card' ? '' : ' wild')), { key: `end-${r.round}-${x.p}-${l.u}`, up: true, turns: { ms: 700, delay: 'calc(var(--d, 0s) + .5s)' } })).concat(x.load ? load(t, x.load) : null), 'rline')], { look: cls('rrow', x.busted && 'bad'), style: Object.assign({ '--d': (.5 + k * .6) + 's' }, colour(x.p)) })), 'rrows'),
      points(t, s, null), t.row([t.button('Skip', { look: 'chip', set: { skip: true } }), big(t, s.tiebreak ? 'Continue' : Math.max(...s.pl.map(p => p.pts)) >= s.winAt ? 'Finish' : 'Continue to the draft', { tap: 'answer continue' }, 'gold')], 'ractions')], { look: cls('results', t.v.skip && 'skip'), key: 'results-' + r.round });
  }
  const wins = (t, s) => (named(t, s, s.winner) === 'You' ? 'You win!' : `${s.pl[s.winner].name} wins!`);
  function over(t, s) {
    const order = s.pl.map((p, i) => i).sort((a, b) => s.pl[b].pts - s.pl[a].pts), H = s.history;
    return t.screen([t.box([t.text('21', 'suits'), t.title(wins(t, s), 'h1')], 'hero'),
      t.box(order.map((i, k) => t.row([t.text(`${k + 1}. ${named(t, s, i)}`, 'who'), t.text(`${s.pl[i].pts} / ${s.winAt} pts`)], 'frow')), 'final'),
      t.table([{ head: true, cells: [''].concat(H.map(h => `R${h.round}${h.tiebreak ? 'T' : ''}`)) }].concat(order.map(i => [named(t, s, i)].concat(H.map(h => (h.pts[i] != null ? String(h.pts[i]) : '–'))))), { look: 'hist' }),
      big(t, 'Play again', { do: 'again' }, 'gold'), big(t, 'Main menu', { do: 'home' }, 'ghost')], 'over');
  }
  // the round, and what you are after: the place that would win you the game, once one would
  function goal(t, s) {
    if (s.tiebreak) return 'Tiebreak round · The highest total wins'; const me = seat(t, s), k = several(t) && s.phase !== 'play' ? -1 : R.POINTS_BY_PLACE[s.n].indexOf(s.winAt - s.pl[me].pts);
    return `Round ${s.round} · ` + (k < 0 ? `Land on ${s.winAt} points` : ['1st', '2nd', '3rd'][k] || k + 1 + 'th').concat(k < 0 ? '' : ` place wins ${several(t) ? s.pl[me].name : 'you'} the game`);
  }
  function screen(t) {
    const s = game(t); if (s.phase === 'over') return over(t, s);
    return t.screen([t.bar([t.menuButton(), t.text(goal(t, s), 'rnd')], 'topbar'),
      s.phase === 'draft' ? draft(t, s) : s.phase === 'results' ? results(t, s) : table(t, s), question(t, s)], 'game');
  }

  // ---------------- the main menu ----------------
  const start = seats => ({ players: seats.map(x => (x.kind === 'human' ? { kind: 'human', name: x.name } : { kind: 'bot', name: x.name, level: x.level })), options: { seats }, seed: (Math.random() * 2 ** 31) | 0 });
  // Pass & Play: 2 to 4 people at this screen; computer players fill the table, which always seats four
  const ERASE = 'Tap again to erase your current game', going = t => { const x = t.savedGame(); return !!(x && x.state && x.state.g && x.state.g.phase !== 'over'); };
  const FILL = { 2: ['casual', 'master'], 3: ['skilled'], 4: [] }, NAME = 10;
  const kept = t => { const k = t.keep('people', {}) || {}; return { n: FILL[k.n] ? k.n : 2, names: Array.from({ length: 4 }, (_, i) => String((k.names || [])[i] || '').slice(0, NAME)) }; };
  const together = t => { const k = kept(t), name = i => { const x = k.names[i].trim(); return !x || /^you$/i.test(x) ? 'Player ' + (i + 1) : x; };
    return start(Array.from({ length: k.n }, (_, i) => ({ name: name(i), kind: 'human' })).concat(FILL[k.n].map(level => SEATS.find(x => x.level === level)))); };
  function pass(t) {
    const k = kept(t), bots = FILL[k.n].map(level => SEATS.find(x => x.level === level).name);
    return { look: 'people', kids: [t.title('Pass & Play'), t.choice(k.n, [2, 3, 4].map(n => [n, n + ' people']), n => ({ run: () => { t.save('people', Object.assign(kept(t), { n })); t.redraw(); } })),
      t.col(Array.from({ length: k.n }, (_, i) => t.row([t.box(null, { look: 'sdot', style: { background: COLOURS[i] } }), t.field(k.names[i], (t, x) => { const now = kept(t); now.names[i] = x; t.save('people', now); }, { hint: 'Player ' + (i + 1), max: NAME, plain: true, label: 'Name of player ' + (i + 1), key: 'name-' + i })], 'person')), 'persons'),
      t.text(bots.length ? `${bots.join(' and ')} fill${bots.length > 1 ? '' : 's'} the table.` : ' ', 'small'), big(t, 'Deal', { go: together, confirm: going(t) ? ERASE : undefined, key: 'deal' }, 'gold')] };
  }
  function front(t) {
    const saved = going(t);
    const stack = (side, ...list) => t.box([].concat(...list.map(([n, c]) => Array.from({ length: n }, () => t.box(null, { look: 'pchip', style: { '--c': c } })))), 'chipstack ' + side);
    return t.screen([t.library('libback'), t.box(null, 'spot'), t.box([['eight', -26], ['four', -13], ['seven', 0], ['two', 13], ['five', 26]].map(([id, r], k) => t.box(face(t, id), { look: 'fc', style: { '--r': r + 'deg', '--k': k } })), 'fan'),
      stack('l', [6, '#c8321a'], [3, '#1f6fc0']), stack('r', [5, '#1c1c24'], [4, '#e0a82e']), t.box([t.title('Stackjack', 'h1'), t.text(D.tagline, 'tag')], 'hero'),
      t.stack([saved ? big(t, 'Continue', { do: 'continue' }, 'gold') : null, big(t, 'New game', { go: () => start(SEATS), confirm: saved ? ERASE : undefined, key: 'new' }, !saved && 'gold'), [big(t, 'Pass & Play', { open: 'pass' }), big(t, 'Play online', { do: 'versus', confirm: saved ? ERASE : undefined })], [big(t, 'How to play', { open: 'help' }), big(t, 'Settings', { do: 'settings' })], t.achievements('big')], 'choices'),
      t.credits()], { look: 'home', style: { '--u': frontSize(t, saved).toFixed(3) } });
  }

  // ---------------- the pop-ups ----------------
  const close = (t, text, look) => big(t, text, { close: true }, look);
  // how it is played, in pictures; every rule in words (data.js, texts.steps) is folded under it
  function how(t) {
    const c = (v, o) => t.chit(v, Object.assign({ c: '#f7efd8', ink: '#2a1a0a' }, o)), back = () => c('♠', { c: '#8f2b1c', ink: '#f0c95a' }), say = (x, c) => t.chit(x, { shape: 'pill', c, ink: '#fff' }), P = R.POINTS_BY_PLACE[SEATS.length], wild = id => c(valText(id), { note: DEF[id].name });
    return t.howTo({ goal: `Win rounds of 21, stack your deck, and land on exactly ${R.WIN_POINTS} points.`, steps: [
      { pic: [back(), '→', c(8), c(7), c(5)], title: 'Three cards each', text: 'From your own deck of eight, 1 to 8. Everybody sees them.' },
      { pic: [say('Hit', '#c8321a'), 'or', say('Pass', '#1f6fc0')], title: 'Hit or pass', text: 'Take one more card, or lock in your score. Then it is the next player’s turn.' },
      { pic: [c(8), '+', c(7), '+', c(5), '=', t.chit('20', { shape: 'round', c: '#ffd45e' })], title: 'Get close to 21', text: 'The highest total wins the round. A tie? Whoever got there first.' },
      { pic: [t.chit('20', { shape: 'round', c: '#ffd45e' }), '+', c(4), '=', t.chit('24', { shape: 'round', c: '#c8321a', ink: '#fff' }), '✕'], title: 'Over 21: you bust', text: 'You score nothing this round.' },
      { pic: [wild('long-shot'), wild('squeeze'), '→', back()], title: 'Draft wildcards', text: 'After a round everyone takes two, one at a time. Fewest points picks first.' },
      { pic: [t.bunch(P.map((n, i) => t.chit(n, { shape: 'round', c: ['#ffd45e', '#dfe4ea', '#e0a070', '#a9b6a4'][i] })), '1st to ' + P.length + 'th'), '→', '🏆'], title: `Exactly ${R.WIN_POINTS} points wins`, text: `A round that would take you past ${R.WIN_POINTS} scores you nothing.` },
    ], more: D.texts.steps.map(x => `- **${x.title}.** ${x.text}`).join('\n') });
  }
  const sheets = {
    pass,
    help: (t, from) => ({ stay: true, kids: [how(t), big(t, 'Got it', from ? { open: from } : { close: true }, 'gold')] }),
    tip: (t, q) => ({ stay: true, kids: [t.title(q.title), t.text(q.text, 'p'), close(t, 'Got it', 'gold')] }),
    deck(t) {
      const s = game(t), me = seat(t, s), list = E.deckList(s, me), count = {}; list.forEach(id => { count[id] = (count[id] || 0) + 1; });
      const ids = Object.keys(count).sort((a, b) => (DEF[a].cat === 'Number card') - (DEF[b].cat === 'Number card') || DEF[a].name.localeCompare(DEF[b].name));
      return { live: true, kids: [t.title(`${several(t) ? s.pl[me].name + "'s" : 'Your'} deck (${list.length} cards)`, 'h3'), t.scroll(ids.map(id => t.row([t.text(DEF[id].name, 'who'), count[id] > 1 ? t.text('×' + count[id]) : null, t.text(`${valText(id)} · ${DEF[id].text || DEF[id].cat}`, 'small')], 'drow')), 'decklist'), close(t, 'Close')] };
    },
    card(t, u) {
      const s = game(t), c = s.cards[u]; if (!c) return null;
      const d = DEF[c.id], at = s.pl.findIndex(p => p.line.some(e => e.c.u === c.u)), use = at === seat(t, s) && (options(t, s) || []).find(o => o.u === c.u);
      return { live: true, kids: [face(t, c.id, { big: true, look: 'zoom' }), t.title(d.name, 'h3'), t.text(`**${d.cat}** · value ${valText(c.id)}${at >= 0 ? ` · in ${whose(t, s, at)} line` : ''}${c.o >= 0 && c.o !== at ? ' · owned by ' + named(t, s, c.o).replace('You', 'you') : ''}`, 'p'), t.text(d.text || 'No ability.', 'p'),
        use ? big(t, 'Use ' + d.name, { tap: 'act ' + use.id, shut: true }, 'gold') : null, close(t, 'Close', 'ghost')] };
    },
  };
  const menu = t => [close(t, 'Back to the game', 'gold')].concat(t.menu(['engine', big(t, 'Settings', { do: 'settings' }), big(t, 'Main menu', { do: 'home' }, 'ghost')], 'big'));

  // the first-time tips, the most important first
  function tip(t) {
    const s = game(t), pd = s.pending, pl = s.pl[seat(t, s)], tied = s.phase === 'results' && s.result && s.result.rows.some((x, k, a) => !x.busted && a.some((y, m) => m !== k && !y.busted && y.total === x.total));
    return [[s.phase === 'play', 'welcome'], [options(t, s), 'turn'], [pl.load > 0, 'load'], [mineToAnswer(t, s) && pd.kind === 'window', 'window'], [pl.status === 'busted', 'bust'], [s.phase === 'results', 'reveal'], [tied, 'tied'], [s.phase === 'draft', 'draft']]
      .filter(x => x[0]).map(([, k]) => ({ key: k, title: D.texts.tips[k][0], text: D.texts.tips[k][1] }));
  }
  // the computer players: one decides on its turn, the move before it staying in view for a moment; or it answers a question
  function cue(t) {
    const s = game(t), pd = s.pending, p = turnOf(s); if (s.phase === 'over' || p === null || p === undefined) return null;
    if (several(t) && here(t, p) && seat(t, s) !== p) return { key: 'seat-' + JSON.stringify([s.round, s.log.length, s.rng, p]), ms: s.phase === 'draft' ? R.nextPickMs : R.aiTurnMs, set: { at: p } };          // (the next person at this screen)
    if (!t.drives || s.pl[p].kind !== 'ai') return null;
    return { key: JSON.stringify([s.round, s.log.length, s.rng, p, pd, s.pl.map(x => x.line.length + x.status)]), ms: !pd ? R.aiTurnMs : pd.kind === 'ack' ? 250 : R.passDelayMs, move: () => { const id = AI.answer(s, p); return id ? (pd ? { move: 'answer', args: { id } } : { move: 'act', args: { p, id } }) : null; } };
  }
  return {
    buttons: { main: ['gold', 'act'], pieces: { mk: 'a card in the market', pickc: 'a card to pick' } },
    css: typeof StackjackTheme === 'string' ? StackjackTheme : '', sizes: t => ({ '--u': dims(t).u.toFixed(3) }),
    pieces: { '*': (c, t) => { const s = game(t), me = c.seat === seat(t, s); return face(t, c.card, { big: me, look: cls(c.look, me && (options(t, s) || []).some(o => o.u === c.u) && 'glow'), val: c.val, more: { open: 'card', arg: c.u, label: DEF[c.card].name } }); } },
    versus: { now: true, start: () => start(SEATS) },          // (Play online: a friend takes a computer player's seat)
    zones: lines, front, screen, sheets, menu, tip, cue,
    ui: (m, t) => ({ tap: m.move === 'answer' ? 'answer ' + m.args.id : m.args.p === t.me ? 'act ' + m.args.id : 'act ' + m.args.p + ' ' + m.args.id }),
    vars: { skip: false, at: null, look: null },
    after(t, m, was) { const p = m.move === 'act' ? m.args.p : was.g.pending ? was.g.pending.who : null; if (several(t) && here(t, p)) t.v.at = p; if (m.move === 'answer') t.v.skip = false; },
    // (Undo, a reload: the table is at once that of whoever's turn it is; a friend's move online stays in view for a moment, as any other)
    fresh(t, was) { const g = t.view.g; t.v.skip = false; t.v.look = null; if (!was || g.round < was.g.round || g.log.length <= was.g.log.length) t.v.at = null; },
    // a card drawn flies in from its deck; a chip slides to its new space
    motion: { ms: 420, from: (id, zone) => (zone ? 'pile-' + zone.slice(5) : null), glow: true },
    carry: [['look-tips', 'tabletop-library-stackjack-tips']],          // (once: the tips already seen in the original game)
    won: t => { const s = game(t); return s.phase !== 'over' ? null : { key: 'over', lost: !here(t, s.winner), words: wins(t, s) }; },
    tips: false, end: false,
    settings: [{ use: 'again', note: 'As if it were your first game' }],
    resets: [{ id: 'game', keys: ['look-save'] }, { id: 'choices', note: 'The names under Pass & Play', keys: ['look-people'] }, { id: 'tips', keys: ['look-tips'] }],
  };
})();
