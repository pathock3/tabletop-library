/* =====================================================================
   One More…: its table, laid out from the engine's parts (engine/scene.js): the cave, the seats along the top with their big scores, the
   draw pile, the gems dug this turn in the middle, the boom pile with its pips, the Bank bar and the line that says what happened, the
   main menu with its Campaign and Custom game pages beside it, How to play, and the end with its confetti. The 44 cards are loose pieces (scene-loose.js):
   they fly between these places, one after another when you bank. Sizes and colours: theme.js.
   ===================================================================== */
const OneMoreTable = (() => {
  const D = GAME_DATA, T = D.texts, P = OneMorePieces, TOTAL = D.deck.gems + D.deck.booms, SHUFFLED = ' The deck was shuffled back in', ONE_LESS = ' and a bomb was taken out';
  const ALL = Array.from({ length: TOTAL }, (_, n) => P.uidOf(n)), NUM = new Map(ALL.map((id, n) => [id, n]));          // (each card has a number, 0 to 43: the gems, then the booms)
  const isBoom = id => NUM.get(id) >= D.deck.gems, clamp = (lo, v, hi) => Math.max(lo, Math.min(hi, v)), chance = (id, k) => TL.scene.loose.lay.chance(typeof id === 'string' ? NUM.get(id) : id, k);

  // ---------------- drawings ----------------
  const TONES = [['#c9fff6', '#3df2d0', '#12b39c', '#08766f'], ['#ffd1f0', '#ff5cc4', '#c8179a', '#800a62'], ['#fff0bd', '#ffc24a', '#e08a0f', '#94520a'], ['#d3e8ff', '#5eaaff', '#2b6fe0', '#173f9c']];
  const gemInner = ([a, b, d, e]) => `<polygon points="25,20 75,20 62,42 38,42" fill="${a}"/><polygon points="25,20 38,42 5,42" fill="${b}"/><polygon points="75,20 95,42 62,42" fill="${d}"/><polygon points="5,42 38,42 50,92" fill="${d}"/><polygon points="38,42 62,42 50,92" fill="${b}"/><polygon points="62,42 95,42 50,92" fill="${e}"/>`
    + '<path d="M50 20 L38 42 M50 20 L62 42 M50 42 L50 92" stroke="rgba(255,255,255,.4)" stroke-width="1.2" fill="none"/><polygon points="25,20 75,20 95,42 50,92 5,42" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.6" stroke-linejoin="round"/><polygon points="30,24 40,24 34,36" fill="rgba(255,255,255,.7)"/>';
  const STAR = '<polygon points="79,1 82,8 90,10 82,12 79,19 76,12 68,10 76,8" fill="#fff6c8"/>';
  const bombInner = '<circle cx="46" cy="60" r="31" fill="#171029"/><circle cx="41" cy="55" r="23" fill="#261a45"/><ellipse cx="35" cy="47" rx="9" ry="6" fill="rgba(255,255,255,.35)" transform="rotate(-30 35 47)"/><rect x="55" y="22" width="16" height="13" rx="3" fill="#4a3a63" transform="rotate(35 63 28)"/><path d="M68 24 Q80 20 79 10" stroke="#e8c27a" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
  const svg = (inner, box = '0 0 100 100', more = '') => `<svg viewBox="${box}"${more} aria-hidden="true">${inner}</svg>`;
  // the cave: jagged stalactites along the top, a rough floor
  function ridge(from, to, step, high) { let x = 0, k = from, out = ''; while (x < 1000) { const w = step[0] + chance(k, 9) * step[1], h = high[0] + chance(k + to, 9) * high[1]; out += from ? `L${(x + w * .5).toFixed(0)} ${h.toFixed(0)} L${(x + w).toFixed(0)} 60 ` : `L${x.toFixed(0)} 0 L${(x + w * .5).toFixed(0)} ${h.toFixed(0)} `; x += w; k++; } return out; }
  const wide = d => svg(`<path d="${d}"/>`, '0 0 1000 100', ' preserveAspectRatio="none"');
  const art = {
    gem: c => svg(gemInner(TONES[c])), bomb: () => svg(bombInner + `<g class="fuse"><circle cx="79" cy="10" r="8" fill="#ffb347" opacity=".55"/>${STAR}</g>`),
    rival: (id, mood) => svg(OneMorePeople.draw(id, mood)),          // (people.js)
    back: () => svg('<polygon points="25,28 75,28 92,48 50,92 8,48" fill="none" stroke="#a58bff" stroke-width="3.5" stroke-linejoin="round"/><path d="M8 48 H92 M25 28 L38 48 L50 92 L62 48 L75 28" fill="none" stroke="#a58bff" stroke-width="2" stroke-linejoin="round" opacity=".7"/>'),          // (only the little sign beside how many cards are left: the back itself is back.js)
    teeth: () => wide('M0 0 ' + ridge(0, 50, [26, 46], [14, 70]) + 'L1000 0 Z'), floor: () => wide('M0 100 L0 60 ' + ridge(100, 70, [40, 80], [20, 40]) + 'L1000 100 Z'),
    step(n) {
      const pile = '<rect x="14" y="14" width="40" height="56" rx="5" fill="#2c2178" stroke="#a58bff" stroke-width="3"/>' + CARD_BACK.replace(/^<svg\b[^>]*>/, '<svg x="20" y="8" width="40" height="56" viewBox="0 0 250 350">') + '<rect x="20" y="8" width="40" height="56" rx="5" fill="none" stroke="#a58bff" stroke-width="3"/>';
      const arrow = x => `<path d="M${x} 42 H${x + 20} M${x + 13} 34 L${x + 21} 42 L${x + 13} 50" fill="none" stroke="#9d93c9" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      const mini = (c, x, y) => `<g transform="translate(${x} ${y}) scale(1)"><rect width="44" height="60" rx="7" fill="#1c1450" stroke="${TONES[c][1]}" stroke-width="3"/><g transform="translate(5 10) scale(.34)">${gemInner(TONES[c])}</g></g>`;
      return svg([pile + arrow(70) + mini(0, 110, 8), mini(0, 14, 10) + mini(2, 40, 10) + mini(3, 66, 10) + arrow(118) + '<text x="172" y="50" text-anchor="middle" font-size="34" font-weight="900" fill="#3df2d0">+3</text>',
        mini(1, 12, 10) + mini(0, 38, 10) + `<g transform="translate(112 4) scale(.7)"><circle cx="50" cy="52" r="46" fill="#ff7a1c" opacity=".55"/>${bombInner}${STAR}</g>`][n], '0 0 200 80');
    },
  };
  const cave = t => t.box([t.art('teeth', [], 'teeth'), t.art('floor', [], 'floor'), t.box(Array.from({ length: 18 }, (_, i) => t.box(null, { look: 'mote', style: { left: (chance(i, 21) * 100).toFixed(1) + '%', top: (chance(i, 22) * 100).toFixed(1) + '%', animationDelay: (chance(i, 23) * 9).toFixed(1) + 's', animationDuration: (7 + chance(i, 24) * 6).toFixed(1) + 's' } })), 'dust')], { look: 'cave', key: 'cave' });
  const face = (t, id) => (isBoom(id) ? { bomb: t.art('bomb'), lbl: 'BOMB', ash: '' } : { gem: t.art('gem', NUM.get(id) % D.deck.colours), sparkle: '', ash: '' });
  const colour = id => (isBoom(id) ? 'boom' : 'c' + NUM.get(id) % D.deck.colours);

  // ---------------- the game as the table shows it: the seats in turn order, the cards by where they lie ----------------
  function read(v) {
    const items = name => (v.zones[name] ? v.zones[name].items : []).filter(id => NUM.has(id)), order = v.order, table = items('dug'), pile = items('boom-pile'), gone = items('out'), safe = order.map(s => items('saved@' + s));
    const known = new Set([...table, ...pile, ...gone, ...safe.flat()]), boomed = v.phase === 'boomed' && v.lastBoom, tail = boomed ? pile.slice(-(v.lastBoom.lost + 1)) : [];
    return { order, draw: ALL.filter(id => !known.has(id)), table: boomed ? [] : table, pile, gone, safe, over: !!v.over, phase: v.over ? 'over' : v.phase, boom: boomed ? { card: tail[tail.length - 1], lost: tail.slice(0, v.lastBoom.lost) } : null };
  }
  const name = (t, seat) => (t.names || [])[seat] || D.defaultNames[seat] || 'Player ' + (seat + 1), isBot = (t, seat) => !!(t.bots && t.bots[seat]), colourOf = seat => D.seatColours[seat % D.seatColours.length];
  const who = (t, seat, you, them) => (!isBot(t, seat) && (/^you$/i.test(name(t, seat)) || t.view.order.filter(s => !isBot(t, s)).length === 1) ? you : `${name(t, seat)} ${them}`);
  const mayPlay = t => !!t.frame && t.frame.moves.length > 0 && !t.v.hold && t.view.phase === 'turn' && !t.view.over && !t.view.reached;

  // the sizes of everything, from the screen. The cards are as big as the deck, the one thing you tap (Patrick, January 1, 2027: "the deck should be bigger, so that you can tap it without thinking
  // about it"), and drawn smaller everywhere else (dug, mini, and in the seats). Both piles stand in one column on the right, all the rest of the table is for the gems dug
  // The scores stand in one row with the menu button, so the table gets the rest of the height (Patrick, the same night: "a bunch of dead space at the top of the screen")
  function dims(t) {
    const W = t.W, H = t.H, land = W > H, low = H < 520, n = t.seats || 2, small = Math.min(W, H) < 600, menu = small ? 56 : 72;
    const cols = land || n <= 3 ? n : n === 4 ? 2 : 3, rows = Math.ceil(n / cols), panel = (W - 20 - menu - 10 - (cols - 1) * 8) / cols, ph = Math.round(clamp(40, panel * (small && !land ? .3 : .36), small ? 58 : 74)), pw = Math.round(ph / 1.4), sc = Math.round(clamp(24, (panel - pw - 36) / 1.5, low ? 44 : small ? 42 : 60));
    const bar = Math.max(menu, ph + 15, sc * .95 + (small ? 30 : 20) + 15), felt = H - 8 - rows * bar - (rows - 1) * 8 - (low ? 6 : 8) - 10, pad = low ? 16 : small ? 16 : 24, odds = low ? 46 : small ? 62 : 92, least = low ? 54 : small ? 76 : 116;          // (bar: one row of scores; felt: the table; odds: the box with what is left in the deck; least: the discard pile at its smallest)
    const gaps = low ? 14 : small ? 34 : 44, room = felt - pad - 2 - odds - least - gaps, cw = Math.round(clamp(70, Math.min(land ? W * .2 : W * .31, room / 1.53), 240)), ch = Math.round(cw * 1.4), left = W - 44 - cw - 28, edge = Math.max(3, Math.round(cw * .03));
    const pile = Math.max(least, felt - pad - 2 - odds - gaps - ch - LAYERS * edge), dug = Math.min(1, (land ? 158 : left / 2.3) / cw, (felt - 24 - (low ? 66 : 150)) * .6 / ch), mini = Math.min(.42, pile * .8 / ch);          // (mini: the cards of the discard pile, so small that they lie in their space fanned and askew)
   
    return { W, H, cw, ch, pw, ph, bar: Math.round(bar), dug, mini, odds, on: Math.round(low ? 26 : Math.min(odds * .56, (cw / 2 - 13) / 1.95)), edge, sc, tight: panel < 150 };
  }
  // the deck stands on up to four more cards, whole ones, each a little lower than the one above it: fewer as it runs out
  const LAYERS = 4, layers = n => (n < 2 ? 0 : Math.min(LAYERS, Math.ceil((n - 1) / 9)));

  // ---------------- the cards, wherever they lie ----------------
  function cards(t, g) {
    const d = dims(t), v = t.view, shown = g.boom ? g.boom.lost.concat(g.boom.card) : g.table, on = new Set(shown), rest = g.pile.filter(id => !on.has(id)), step = D.pace.countStep * t.speed();
    const heap = (dx, dy, turn) => (i, n, box, id) => ({ x: (chance(id, 1) - .5) * dx, y: (chance(id, 2) - .5) * dy, r: (chance(id, 3) - .5) * turn });
    const band = h => (g.boom ? Math.min(h * .45, d.H < 520 ? 56 : clamp(40, .1 * Math.min(d.W, d.H), 104) + 72) : 0);          // (room for BOOM! above the cards)
    return t.loose([
      { name: 'draw', on: 'well-draw', items: g.draw, lay: (i, n) => ({ x: 0, y: 0, z: i, op: n - 1 - i < 2 ? 1 : 0 }) },
      { name: 'lost', on: 'well-boom', items: rest.filter(id => !isBoom(id)), lay: (i, n, b, id) => Object.assign(heap(5, 5, 8)(i, n, b, id), { s: d.mini, z: 20 + i, op: i >= n - 3 ? 1 : 0 }) },
      { name: 'booms', on: 'well-boom', up: true, items: rest.filter(isBoom), lay: (i, n, b) => { const k = n > 1 ? i / (n - 1) - .5 : 0, wide = Math.min(1, (n - 1) / 3); return { x: k * wide * .2 * b.cw * d.mini, y: k * wide * .1 * b.ch * d.mini, r: k * wide * 9, s: d.mini, z: 60 + i }; } },
      { name: 'gone', on: 'well-boom', up: true, items: g.gone, lay: () => ({ x: 0, y: 0, s: d.mini, z: 1, op: 0 }) },
      { name: 'table', on: 'middle', up: true, items: shown, lay(i, n, b) { const up = band(b.h), q = t.lay.rows(i, n, Object.assign({}, b, { h: b.h - up, cw: b.cw * d.dug, ch: b.ch * d.dug }), { up: 6 }); return Object.assign(q, { y: q.y + up / 2, s: d.dug, z: 200 + i }); } },
    ].concat(g.order.map((seat, k) => ({ name: 'saved@' + seat, on: 'pile-' + seat, up: true, items: g.safe[k], lay: (i, n, b, id) => Object.assign(heap(b.w * .18, b.h * .16, 26)(i, n, b, id), { s: Math.min(b.w / b.cw, b.h / b.ch) * .8, z: 100 + i }) }))),
    { look: 'cards', key: 'cards', pace: (id, from, to, k) => (to === 'draw' ? { ms: 700, delay: chance(id, 5) * 320, hop: false } : to[0] === 's' ? { ms: D.pace.gemFly, delay: k * step } : to === 'booms' || to === 'lost' ? { ms: 500, delay: k * 35 } : { ms: 420, hop: !g.boom || id !== g.boom.card }) });
  }
  const pieces = { '*': (p, t) => { const b = t.view.phase === 'boomed' && p.zone === 'table', boom = isBoom(p.id); return t.card(null, { front: face(t, p.id), back: {}, look: [colour(p.id), p.zone === 'draw' ? 'indeck' : '', b ? (boom ? 'bang' : 'lost') : p.zone === 'table' ? 'atrisk' : ''].filter(Boolean).join(' ') }); } };

  // ---------------- the table ----------------
  function seat(t, g, s, k) {
    const v = t.view, turn = s === v.turn && !v.over;
    return t.row([t.box(null, Object.assign({ look: 'pilezone', key: 'pile-' + s }, turn && mayPlay(t) && g.table.length ? { label: 'Bank ' + g.table.length, run: t => touch(t, 'bank') } : {})), t.col([t.row([t.text(name(t, s), 'nm'), t.text(t.about(s) || '\u00a0', 'sub')], 'called'), t.count(g.safe[k].length, { key: 'score-' + s, look: 'score', of: v.race ? '/' + v.target : '', step: D.pace.countStep * t.speed(), delay: 560 })], 'sinfo'), t.face(s, 'pic')],
      { look: ['seat', turn ? 'cur' : '', turn && mayPlay(t) && g.table.length ? 'can' : ''].filter(Boolean).join(' '), key: 'seat-' + s, style: { '--c': colourOf(s) } });
  }
  // what you need to know to decide whether to dig, on the deck itself and nowhere else (Patrick, January 1, 2027: "how many cards are in the drop pile and how many of them are bombs … at the
  // bottom of it. So that's all there at a glance"). No percentage: working that out is the game. The bombs' number gets warmer as their share grows
  const WARM = [[0, [239, 234, 255]], [.1, [255, 214, 140]], [.2, [255, 170, 66]], [.34, [255, 104, 66]], [.6, [255, 66, 66]]];
  const warm = x => { let k = 1; while (k < WARM.length - 1 && x > WARM[k][0]) k++; const [a, p] = WARM[k - 1], [b, q] = WARM[k], u = clamp(0, (x - a) / (b - a), 1); return `rgb(${p.map((c, i) => Math.round(c + (q[i] - c) * u)).join()})`; };
  function odds(t, cards, bombs) {
    const share = cards ? bombs / cards : 0, one = (pic, n, word, look, style) => t.box([t.box([t.art(pic), t.text(String(n), 'num')], 'pair'), t.text(word, 'word')], { look: 'odd ' + look, style });
    return t.box([one('back', cards, cards === 1 ? 'card' : 'cards', 'left'), bombs === null ? null : one('bomb', bombs, bombs === 1 ? 'bomb' : 'bombs', 'risk' + (bombs && share >= .34 ? ' hot' : ''), { '--w': warm(share) })], { look: 'odds', key: 'odds' });
  }
  function screen(t) {
    const v = t.view, c = v.counts, g = read(v), can = mayPlay(t), n = g.table.length, d = dims(t), deep = layers(g.draw.length), gems = g.pile.filter(id => !isBoom(id)).length - (g.boom ? g.boom.lost.length : 0);
    const hint = t.hints() && can ? (n ? T.hintMore : T.hintDig) : '', said = t.v.note ? t.v.note + (t.v.hold ? ' Tap to go on.' : '') : hint;
    return t.screen([
      cave(t),
      t.box([
        t.row([t.menuButton({ do: 'menu' }), t.grid(g.order.map((s, k) => seat(t, g, s, k)), `seats n${g.order.length}${d.tight ? ' tight' : ''}`)], 'topbar'),
        t.grid([
          t.col([
            t.box(g.boom ? t.box(t.text('BOOM!', 'big'), { look: 'banner', key: 'banner' }) : null, { look: 'zone ztable' + (n ? ' has' : ''), key: 'middle' }),
            t.col([t.button(`Bank **${n}**`, { look: 'bankbtn', off: !(can && n), run: t => touch(t, 'bank') }), t.text(said, 'narr')], 'bankbar'),
          ], 'dugside'),
          t.col([
            t.row([t.box(null, { look: 'well' + (g.pile.length ? ' held' : ''), key: 'well-boom' }), t.col([t.text('Discard pile', 'zname'), t.row([t.count(gems, { key: 'discard', look: 'dn', step: 35, delay: 380 }), t.text(gems === 1 ? 'gem' : 'gems', 'dw')], 'dline'), t.text(`**${c.boomsOut}**/${c.boomTotal} ${c.boomTotal === 1 ? 'bomb' : 'bombs'}`, 'zcount'), t.row(Array.from({ length: c.boomTotal }, (_, i) => t.box(null, i < c.boomsOut ? 'pip lit' : 'pip')), 'pips')], 'dsays')], { look: 'zone zboom', key: 'discards' }),
            t.col([t.box(g.draw.length ? t.box(Array.from({ length: deep }, (_, i) => t.box(null, { look: 'under', style: { top: (deep - i) * d.edge + 'px' } })), { look: 'stack', style: { bottom: -deep * d.edge + 'px' } }) : null, { look: 'well' + (g.draw.length ? ' held' : ''), key: 'well-draw', style: { marginTop: (LAYERS - deep) * d.edge + 'px', marginBottom: deep * d.edge + 'px' } }), odds(t, g.draw.length, c.boomsInDraw)],
              { look: 'zone zdraw' + (can && t.can('draw') ? (n ? ' can' : ' can first') : ''), style: { '--c': colourOf(v.turn) }, key: 'draw', label: `Draw pile: ${g.draw.length} cards` + (c.boomsInDraw === null ? '' : `, ${c.boomsInDraw} of them bombs`), run: t => touch(t, 'draw') }),
          ], 'piles'),
        ], 'felt'),
      ], 'stage'),
      cards(t, g),
      t.ending ? end(t) : null,
    ], t.still() ? 'table calm' : 'table');
  }

  // your turn has only just come from a computer, and this tap was still meant to hurry it: it must not dig for you
  function early(t) {
    const P = D.pace, now = t.clock(), since = now - (t.v.came === undefined ? -1e9 : t.v.came); if (since < P.turnGuardMs) { t.v.skip = now; return true; }
    return since < P.turnFreshMs && now - (t.v.skip === undefined ? -1e9 : t.v.skip) < P.skipGuardMs;
  }
  const beside = (t, e) => { const q = t.at('draw'), o = t.root.getBoundingClientRect(); return !!q && !!(e.clientX || e.clientY) && Math.abs(e.clientX - o.left - q.x) < q.w / 2 + 26 && Math.abs(e.clientY - o.top - q.y) < q.h / 2 + 26; };
  // ---------------- touches: anywhere on the table answers ----------------
  function touch(t, what) {
    const v = t.view; if (v.over) return;
    if (isBot(t, v.turn) && !t.v.hold && v.phase === 'turn') { t.v.skip = t.clock(); return; }          // while the computer plays: it goes faster (rush), and nothing else
    if (v.phase === 'boomed') { if (isBot(t, v.turn)) t.v.skip = t.clock(); if (t.clock() - (t.v.boomAt || -1e9) >= D.pace.boomGuardMs) { t.tell(); if (t.frame.moves.length) t.play({ move: 'next' }); } return; }          // (a tap right after a boom was meant for one more card)
    if (t.v.hold) { t.v.hold = false; t.tell(); t.hold(false); return; }
    if (what === 'draw' && t.can('draw') && !early(t)) t.play({ move: 'dig' }); else if (what === 'bank' && v.zones.dug.items.length && t.frame.moves.length) t.play({ move: 'bank' });
  }

  // ---------------- what just happened: the line at the bottom, the flash of a boom, the wait between two computers ----------------
  // the turn has gone to a person: said after what the one before them did
  const next = (t, from) => { const v = t.view; if (v.over || isBot(t, v.turn) || v.turn === from) return ''; if (isBot(t, from)) t.v.came = t.clock(); return ' ' + who(t, v.turn, 'Your turn!', 'is next.'); };
  function told(t, before) {
    if (!before || !before.zones || before.order.join() !== t.view.order.join()) return;
    const a = read(before), b = read(t.view), v = t.view;
    const again = b.gone.length > a.gone.length || (a.pile.length > 0 && !b.pile.length && b.phase !== 'boomed'), news = SHUFFLED + (b.gone.length > a.gone.length ? ONE_LESS : '') + '.', shuffled = () => t.mark('draw', 'riffle', 600);
    if (b.boom && a.phase !== 'boomed') {
      const n = b.boom.lost.length, cw = dims(t).cw; t.v.note = `${who(t, v.turn, 'You drew', 'drew')} a bomb and ${n ? `lost ${n} ${n === 1 ? 'gem' : 'gems'}` : 'lost nothing'}.`; t.v.boomAt = t.clock();
      t.fx([{ kind: 'shake', delay: 250 }, { kind: 'flash', at: b.boom.card, delay: 250 }, { kind: 'burst', at: b.boom.card, n: 18, reach: [.7 * cw, 2.2 * cw], delay: 250 }]); return;
    }
    const k = b.safe.findIndex((x, i) => x.length > a.safe[i].length);
    if (k >= 0) {
      const s = b.order[k], n = b.safe[k].length - a.safe[k].length; if (!(before.reached && b.over)) t.v.note = who(t, s, `You banked ${n}.`, `banked ${n}.`) + (again ? news : '') + next(t, s);
      if (isBot(t, s) && isBot(t, v.turn) && !b.over) { t.v.hold = true; t.hold(true); }          // a computer has banked and another one is next: it goes on after a tap. A person just plays
      if (again) shuffled(); return;
    }
    if (a.phase === 'boomed' && b.phase !== 'boomed') { const s = before.turn; t.v.note = (t.v.note || '') + (again ? news : '') + next(t, s); if (t.v.came !== undefined) t.v.came -= D.pace.turnGuardMs; if (again) shuffled(); return; }          // (the boom has been there to be seen)
    if (v.reached) { t.v.note = `${who(t, v.turn, 'You have', 'has')} ${v.target} gems!`; return; }          // (the last gem lands, then all of them are banked by themselves)
    if (b.table.length > a.table.length) { if (!isBot(t, v.turn)) t.v.note = ''; if (again) { t.v.note = news.trim(); shuffled(); } }
  }

  // ---------------- the end: who won, the places, who goes first next time, confetti in the winners' colours ----------------
  const lost = (t, win) => { const you = (t.ending.names || []).findIndex(n => /^you$/i.test(n)); return you >= 0 && !win.includes(you); };          // (a loss to the computer stays calm)
  function end(t) {
    const r = t.ending.result || {}, win = r.winners || [], nm = s => (t.ending.names || [])[s] || 'Player ' + (s + 1), you = s => /^you$/i.test(nm(s)), first = OneMoreRules.rematchOrder(r)[0];
    const camp = t.view && t.view.camp, on = D.campaign[camp] && t.onward(D.campaign, camp, { won: win.length === 1 && win[0] === 0, go: L => TL.campaign.start(L), look: 'bigbtn', gold: 'gold', plain: 'alt' });
    const [head, why] = r.tie && r.scores.length === 2 ? ['A tie!', `${r.scores[0]} gems each — every gem is saved.`] : r.tie ? ['Shared win', win.map(nm).join(' & ') + ' tie with ' + r.scores[win[0]] + '.']
      : [you(win[0]) ? 'You win!' : nm(win[0]) + ' wins!', r.reason === 'target' ? `First to ${D.rules.race.target} gems.` : `All ${D.deck.gems} gems are saved.`];
    const high = t.high((r.ranking.find(x => isBot(t, x.seat)) || {}).seat);
    return t.full([
      t.still() || lost(t, win) ? null : t.box(Array.from({ length: 26 }, (_, k) => t.box(null, { look: 'bit', style: { left: (chance(k, 1) * 100).toFixed(1) + '%', '--d': (chance(k, 2) * 2.5).toFixed(2) + 's', '--t': (3 + chance(k, 3) * 2.5).toFixed(2) + 's', '--rot': Math.round(180 + chance(k, 4) * 540) + 'deg', '--c': colourOf(win[k % win.length]) } })), 'confetti'),
      t.box([t.cheered ? null : t.text(on && on.title ? on.title : head, 'h1'), t.text(why, t.cheered ? 'why alone' : 'why'),          // (the party has said who won)
        t.grid(r.ranking.map(x => { const w = win.includes(x.seat); return t.col([t.face(x.seat, 'there'), t.text(w ? '👑' : '', 'crown'), t.text(nm(x.seat), 'pn'), t.text(String(x.score), 'ps'), t.text(w ? (r.tie ? 'tied' : 'winner') : ['', '1st', '2nd', '3rd'][x.place] || x.place + 'th', 'pl')], { look: w ? 'place win' : 'place', style: { '--c': colourOf(x.seat) } }); }), 'places'),
        high && t.text(high, 'high'), t.text(`${you(first) ? 'You go' : nm(first) + ' goes'} first next time.`, 'next'), on ? on.buttons : [t.button('Play again', { look: 'bigbtn', size: 'main', do: 'again' }), t.button('Main menu', { look: 'bigbtn alt', do: 'home' })]], 'panel over'),
    ], { look: 'scrim', key: 'end' });
  }

  // a rival's picture, by who they are and how the game is going for them
  const picture = (t, who) => t.art('rival', [(D.campaign[who.index] || D.campaign[0]).id, who.mood || '']);

  // ---------------- the main menu, with Campaign and Custom game beside it ----------------
  function front(t) {
    const fan = (id, r, x, d) => t.card({ face: t.card(face(t, ALL[id]), 'facecard') }, { look: 'hc ' + colour(ALL[id]), style: { '--r': r + 'deg', '--x': x + 'px', '--d': d + 's' } });
    const human = name => ({ kind: 'human', name });
    const home = () => t.box([
      t.library('libback'),
      t.col([
        t.box([fan(0, -17, -62, 0), fan(1, -3, -4, -1.2), fan(D.deck.gems, 13, 56, -2.4)], 'fan'), t.box([t.text('One More', 'w'), t.text('…', 'dots')], 'logo'), t.text(`Push your luck to be the first to collect ${D.rules.race.target} gems!`, 'tag'),
        t.stack(t.openers({ look: 'mode', gold: 'primary', note: 'A friend, any level, online' }).concat([[t.button('How to play', { look: 'mode', open: 'help' }), t.button('Settings', { look: 'mode', do: 'settings' })]], t.achievements('mode'))),
      ], 'hero'), t.credits(),
    ], { look: 'page home', whole: true, grow: t.W < 480 ? 1.08 : 1.3 });
    // a game of your own: who you play, and everything about the computer together (Patrick, January 1, 2027: the five levels stood in two rows, and "AI should be all grouped together")
    const mine = Object.assign({ level: 'casual', style: 'random' }, t.keep('choices', {})), put = x => ({ run: () => t.save('choices', Object.assign({}, mine, x)) });
    const choose = () => t.box(t.box([t.head('Custom game', 'mode'), t.setUp({
      who: { kids: { bot: [
          t.levelPick(mine.level, level => put({ level }), { names: id => OneMoreBots.Rivals.names(id, 1)[0], art: id => t.art('rival', [D.campaign.find(l => l.level === id).id, '']), streaks: true }),
          t.part2('How they play', t.pick(mine.style, [['random', 'Random']].concat(OneMoreBots.Rivals.styles.map(y => [y.id, y.name])), style => put({ style }))),
        ] }, note: { here: 'Two players, one device' } },
      play: t.who === 'bot' ? OneMoreBots.Rivals.start(mine.level, mine.style) : { players: [human('Player 1'), human('Player 2')] }, look: 'mode primary',
    })], 'inner t-paged'), { look: 'page', whole: true, grow: t.setGrow });
    const ladder = () => t.box(t.box(t.campaignPage({ back: 'mode', start: l => TL.campaign.start(D.campaign[l.index]),
      art: l => picture(t, l), high: true, streaks: true }), 'inner t-paged'), { look: 'page', whole: true, grow: 1.3 });
    return t.screen([cave(t), t.box(t.v.page === 'campaign' ? ladder() : t.v.page === 'custom' ? choose() : home(), { look: 'view', key: 'view' })], t.still() ? 'calm' : '');
  }
  const help = t => ({ shade: 'scrim', look: 'panel help', kids: [
    t.text('How to play', 'h1'),
    t.grid([['1 · Dig', 'Tap the pile to turn over a card. A gem is yours… for now.'], ['2 · Bank', 'Tap Bank to keep your gems for good. Your turn ends.'], ['3 · Bomb', 'Draw a bomb and you lose this turn’s gems. Dig for just one more…?']].map(([h, l], i) => t.box([t.art('step', i), t.text(h, 'n'), t.text(l, 'line')], 'hcard')), 'how'),
    t.text(`**${D.players.min} players:** the moment your saved gems and this turn’s gems make ${D.rules.race.target}, you win (${D.rules.race.target - 1}–${D.rules.race.target - 1} is a tie).\n**${D.players.min + 1}–${D.players.max} players:** when all ${D.deck.gems} gems are saved, the most gems wins.`, 'para'),
    t.text(`There are ${D.deck.gems} gems and ${D.deck.booms} bombs. When the last bomb is drawn, everything nobody has saved is shuffled back in, **and one bomb is taken out of the game** (never the last one): the deck gets safer each time through.`, 'para dim'),
    t.fold('The fine print', t.page(T.judgments.map(j => '- ' + j).join('\n')), { look: 'fine' }), t.button('Close', { look: 'bigbtn', close: true })] });

  return {
    who: { bot: true, people: 'A person', here: true, online: true, was: t => ((t.keep('choices', {}) || {}).who === 'two' ? 'here' : 'bot') },
    versus: { names: true, start: (t, names) => ({ players: names.map((n, i) => ({ kind: 'human', name: n || 'Player ' + (i + 1) })) }) },
<<<<<<< HEAD
    css: OneMoreTheme, pictures: { back: CARD_BACK }, art, pieces, screen, front, sheets: { help, tip: (t, q) => ({ shade: 'scrim', look: 'panel tip', kids: [t.text(q.title, 'h1'), t.text(q.text, 'para'), t.button('Got it', { look: 'bigbtn', close: true })] }) }, rivals: { art: picture, moods: true, look: 'panel', shade: 'scrim' }, hints: true, tips: false,
=======
    buttons: { main: ['primary', 'bankbtn'] },
    css: OneMoreTheme, pictures: { back: CARD_BACK }, art, pieces, screen, front, sheets: { help }, rivals: { art: picture, moods: true, look: 'panel', shade: 'scrim' }, hints: true, tips: false,
>>>>>>> origin/main
    rush: { mine: 'skip', theirs: 'faster' },          // a tap in a rival's turn makes it go faster and leaves nothing out (Patrick, January 1, 2027: "tapping could speed up the animation for the other player's turn, but it doesn't skip it")
    camera: { places: { home: { x: 0, y: 0 }, campaign: { x: 1, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page || 'home' : null) },
    sizes(t) { const d = dims(t); return { '--cw': d.cw + 'px', '--ch': d.ch + 'px', '--pw': d.pw + 'px', '--ph': d.ph + 'px', '--mini': d.mini.toFixed(3), '--odds': d.odds + 'px', '--on': d.on + 'px', '--sc': d.sc + 'px', '--bar': d.bar + 'px' }; },
    after: (t, m, before) => told(t, before), fresh(t, before) { if (t.v.hold) { t.v.hold = false; t.hold(false); } told(t, before); },
    // a touch on the table saves only on the gems, or just beside them: a stray one on the empty felt never banks a turn. One just beside the deck was meant for the deck
    // once, as the first game for two begins (Patrick, January 2, 2027: "the first time you ever play, it should let you know second player starts with 1 gem")
    tip: t => { const v = t.view, n = D.rules.headStart; if (!v.race || v.over || v.turn !== v.order[0] || v.counts.saved !== n || v.scores[v.order[1]] !== n || v.counts.atRisk || v.counts.boomsOut) return null; const [a, b] = v.order.map(s => name(t, s)), you = x => /^you$/i.test(x), gem = n === 1 ? '1 gem' : n + ' gems';
      return { key: 'second', title: `The second player starts with ${gem}`, text: `${you(a) ? 'You go' : a + ' goes'} first this time, so ${you(b) ? 'you already have' : b + ' already has'} ${gem} saved.` }; },
    nothing: (t, e) => { if (!t.front && !t.ending) touch(t, beside(t, e) ? 'draw' : t.within('table', e, 18) ? 'bank' : ''); },
    won: t => { const r = t.ending && t.ending.result, W = r && r.winners || [], names = t.ending && t.ending.names || [], name = s => names[s] || 'Player ' + (s + 1), you = names.findIndex(n => /^you$/i.test(n)); return !r ? null : { key: 'end', lost: lost(t, W), colours: W.map(colourOf).concat('#ffffff', '#ffd45e'), words: W.length === 1 && W[0] === 0 && t.view && D.campaign[t.view.camp] ? `You beat ${TL.campaign.said(D.campaign[t.view.camp].name)}!` : W.length > 1 ? 'A shared win!' : you >= 0 ? 'You win!' : name(W[0]) + ' wins!' }; },
    settings: ['sound', { use: 'hints', key: 'hints' }],
    resets: [{ id: 'campaign', note: 'The rivals you beat' }, { id: 'game' }, { id: 'tips', keys: ['look-tips'] }, { id: 'choices', note: 'The custom game, and prompts above the table', keys: ['hints', 'games-finished', 'head-start', 'look-choices'] }],
  };
})();
