/* =====================================================================
   TL SCENE, THE AUCTION HOUSE: the screen of an auction (modules/house.js), for a table laid out by the game (scene.js; spec/table-layouts.md):
   the lot that is up with the highest bid, the one after it, everybody at the sale, your bid cards, and what you can do. Games: Treasures of Time, GLADIATORS.

     TL.scene.house(t, { H, bar, lot, back, seat, mine, note }) -> a t.screen
       H                 the game's TL.house.make(…)
       bar               a part (or a list) for the top: the menu button, a title
       lot(t, lot, look) how a lot looks; look: 'big' (it is up), 'next', 'mini' (in what happened last)
       back(t)           what is on the back of a lot: the next one turns over as it comes off the pile
       seat(t, i)        what else stands with a player: what they bought
       mine              a part with what is yours, above your cards
       sale(t, seat)     instead of the buttons, while the house waits for something of the game's own (step 'hold'); or null
     A lot's width is var(--lot) when it is up and var(--next) when it is next: they fit the room there is. Tapping bid cards sets the bid to their total.
     table.vars: put TL.scene.house.vars in it; table.css: begin with TL.scene.house.css. Its colours: --panel, --line, --gold, --ink.
     TL.scene.house.fx(t, before)   call it in `after` and `fresh`: a bid that lands, a lot that is sold.
   With several people at one screen (the engine's split screen) your bid cards lie face down until you look at them.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL, S = TL.scene, sum = a => a.reduce((x, y) => x + y, 0), named = (t, i, you, they) => (t.names[i] === 'You' ? 'You ' + you : t.names[i] + ' ' + they);
  const gold = (t, n, o = {}) => t.card({ n: n || '✦', g: n ? 'gold' : '' }, Object.assign({ key: 'gold-' + (n || 'x' + o.i), look: ['hs-gold', n ? '' : 'hs-down', o.on ? 'on' : ''].filter(Boolean).join(' '), label: n ? n + ' gold' : 'A bid card, face down' }, o.act));
  // the lot that comes next has just been taken off the pile, where it lay face down: it turns over
  const off = (t, o, lot) => (o.back && lot ? Object.assign(lot, { enter: { ms: 480, keys: [{ transform: 'perspective(800px) rotateY(180deg)' }, { transform: 'perspective(800px) rotateY(0deg)' }], back: o.back(t) } }) : lot);
  function last(t, o) {
    const l = t.view.house.last; if (!l) return t.text('The first lot is up!', 'hs-last');
    const words = l.what === 'none' ? 'Nobody wanted it.' : l.what === 'refused' ? `${named(t, l.seat, 'do', 'does')} not pay ${l.price}, and ${t.names[l.seat] === 'You' ? 'lose' : 'loses'} a ${l.paid[0]}. Bid again!` : `${named(t, l.seat, 'bought', 'bought')} it for ${l.price}${l.paid.length > 1 || l.paid[0] !== l.price ? ` (${l.paid.join(' + ')})` : ''}.`;
    return t.row([o.lot(t, l.lot, 'mini'), t.text(words)], { look: 'hs-last', key: 'last-' + l.n + l.what });
  }
  // the bids on the lot that is up: none while somebody still chooses which cards to keep (the last lot's bids are not this one's)
  // (a game on the five levels has a picture of each computer player beside the name: scene-rivals.js)
  const sale = v => (v.house.step === 'trim' ? null : v.auction);
  function person(t, o, i) {
    const v = t.view, h = v.house, a = sale(v), high = a && a.high && a.high.seat === i, out = a && a.passed.includes(i) && !high;
    const now = h.step === 'pay' && a.winner === i ? 'paying…' : h.step === 'bid' ? (high ? `**${a.high.amount}**` : out ? 'passed' : '…') : '';
    return t.col([t.row([t.face(i, 'hs-face'), t.text(`**${t.names[i]}**`, 'hs-name'), t.text(`✋${h.hands[i].length}`, 'hs-count'), t.text(now, 'hs-now' + (high ? ' high' : ''))], 'hs-line'), o.seat ? o.seat(t, i) : null], { look: 'hs-seat' + (high ? ' high' : out ? ' out' : ''), key: 'seat-' + i });
  }
  function hand(t, o) {
    const v = t.view, h = v.house, me = t.me, hid = t.mine.length > 1 && !t.v.look, cards = h.hands[me].slice().sort((a, b) => a - b), paying = h.step === 'pay' && v.auction.winner === me, trim = h.step === 'trim' && cards.length > o.H.O.limit, picks = t.v.pick && t.v.pick.n === h.n ? t.v.pick.cards.filter(c => cards.includes(c)) : [], bids = h.step === 'bid' && !(v.auction.high && v.auction.high.seat === me), pick = paying ? chosen(t, o) : bids ? picks : [], flip = (L, c) => (L.includes(c) ? L.filter(x => x !== c) : L.concat(c).slice(-o.H.O.pay));
    const act = c => (hid ? { run: t => { t.v.look = true; } } : trim ? { tap: 'gold-' + c, confirm: true } : paying ? { run: t => { t.v.pay = { n: h.n, cards: flip(chosen(t, o), c) }; } } : bids ? { run: t => { const L = flip(picks, c); t.v.pick = { n: h.n, cards: L }; t.v.bid = L.length ? { n: h.n, to: sum(L) } : null; } } : {});
    return t.row([t.row(cards.map((c, i) => gold(t, hid ? 0 : c, { i, on: !hid && pick.includes(c), act: act(c) })), 'hs-cards'), t.mine.length > 1 ? t.button(hid ? 'Look' : 'Hide', { look: 'hs-look', set: { look: hid } }) : null], 'hs-hand');
  }
  // the cards picked to pay with: at first the ones with the least to spare
  const chosen = (t, o) => { const h = t.view.house, p = t.v.pay; return p && p.n === h.n ? p.cards.filter(c => h.hands[t.me].includes(c)) : TL.house.cheapest(h.hands[t.me], t.view.auction.price, o.H.O.pay) || []; };
  function act(t, o) {
    const v = t.view, h = v.house, a = v.auction, me = t.me, hand = h.hands[me], hid = t.mine.length > 1 && !t.v.look;
    if (h.step === 'hold') return (o.sale && o.sale(t, me)) || t.text(`Waiting for ${t.names[a.winner]}…`, 'hs-say');
    if (h.step === 'trim') return t.text(hand.length > o.H.O.limit ? `You may keep ${o.H.O.limit} bid cards. **Tap one twice to discard it.**` : 'The others choose which cards to keep…', 'hs-say');
    if (h.step === 'pay') {
      if (a.winner !== me) return t.text(`${t.names[a.winner]} won it for **${a.price}** and is paying…`, 'hs-say');
      const L = chosen(t, o), n = sum(L), top = Math.max(0, ...hand);
      return t.col([t.text(TL.house.most(hand, o.H.O.pay) < a.price ? `You won it for **${a.price}**, but cannot pay that.` : `You won it for **${a.price}**! Pay with one or two cards.`, 'hs-say'),
        t.row([t.button(hid ? 'Pay' : L.length ? `Pay ${L.join(' + ')}${L.length > 1 ? ' = ' + n : ''}` : 'Pay', { look: 'go', off: n < a.price, move: { move: 'pay', args: { cards: L } } }), t.button('Do not pay', { note: hid ? 'lose your best card' : `lose your ${top}`, tap: 'refuse', confirm: 'Tap again: do not pay' })], 'hs-acts')], 'hs-do');
    }
    if (a.high && a.high.seat === me) return t.text('**Yours is the highest bid.** Wait and see…', 'hs-say');
    if (!hand.length) return t.text('You have no bid cards, so you cannot bid.', 'hs-say');
    const least = a.high ? a.high.amount + a.step : a.min, max = o.H.O.max, x = Math.max(least, Math.min(max, t.v.bid && t.v.bid.n === h.n ? t.v.bid.to : least)), can = TL.house.most(hand, o.H.O.pay), out = a.passed.includes(me), set = to => ({ set: { bid: { n: h.n, to }, pick: null }, quick: true });
    if (least > max) return t.button('Pass', { tap: 'pass', off: out });
    return t.col([t.text(hid ? 'Look at your cards, then bid.' : out ? `You passed. You can still bid, up to **${can}**.` : x > can ? `You can only pay **${can}**. If nobody bids more, you lose your ${Math.max(...hand)}.` : `You can pay up to **${can}**. Tap cards to bid their total.`, 'hs-say' + (!hid && x > can ? ' hs-risk' : '')),
      t.row([t.button('−', Object.assign({ look: 'hs-step', off: x <= least, label: 'Bid less' }, set(x - 1))), t.button(`Bid ${x}`, { look: 'go hs-bid', key: 'bid', confirm: !hid && x > can ? `Tap again: ${x}` : undefined, move: { move: 'bid', args: { amount: x } } }), t.button('+', Object.assign({ look: 'hs-step', off: x >= max, label: 'Bid more' }, set(x + 1))), t.button(out ? 'Passed' : 'Pass', { look: 'hs-pass', tap: 'pass', off: out })], 'hs-acts')], 'hs-do');
  }
  function house(t, o) {
    const v = t.view, h = v.house, a = sale(v), wide = t.W > t.H * 1.15, others = [...Array(v.seats).keys()].filter(i => i !== t.me), lot = Math.round(Math.max(130, wide ? Math.min(t.W * .24, (t.H - 210) * .6) : Math.min(t.W * .42, (t.H - (others.length > 3 ? 640 : 560)) * .56)));
    const stage = t.row([
      t.col([t.box(h.queue[0] ? o.lot(t, h.queue[0], 'big') : null, { look: 'hs-lot', key: 'lot' }), t.text(a && a.high ? `**${a.high.amount}** · ${t.names[a.high.seat]}` : h.step === 'trim' ? 'Up next' : 'No bids yet', { look: 'hs-high' + (a && a.high ? ' on' : ''), key: 'high' })], 'hs-up'),
      t.col([t.text(h.queue[1] ? 'Next' : 'The last one', 'hs-label'), h.queue[1] ? off(t, o, o.lot(t, h.queue[1], 'next')) : null, t.text(h.lots.length ? `${h.lots.length} more` : ' ', 'hs-label')], 'hs-next')], { look: 'hs-stage', key: 'stage', style: { '--lot': lot + 'px', '--next': Math.round(lot * .5) + 'px' } });
    const seats = t.grid(others.map(i => person(t, o, i)), 'hs-seats n' + others.length), mine = t.col([person(t, o, t.me), o.mine || null], 'hs-mine'), low = t.col([hand(t, o), act(t, o)], 'hs-low');
    return t.screen(wide ? [o.bar, t.row([t.col([stage, last(t, o)], 'hs-left'), t.col([seats, mine, low], 'hs-right')], 'hs-wide')] : [o.bar, seats, stage, last(t, o), mine, low], { look: 'house' + (wide ? ' wide' : ''), whole: .5, grow: 1.35 });
  }
  function fx(t, before) {
    const v = t.view, a = v.auction, b = before && before.auction, l = v.house && v.house.last, m = before && before.house && before.house.last; if (!v.house || !before || !before.house) return;
    if (a && a.high && (!b || !b.high || b.high.order !== a.high.order || before.house.n !== v.house.n)) t.fx({ kind: 'hop', of: 'high', size: 1.18, ms: 260 });
    if (l && l.what === 'sold' && (!m || m.n !== l.n)) t.fx({ kind: 'light', of: 'seat-' + l.seat, ms: 900 });
  }
  house.fx = fx; house.vars = { look: false, pay: null, bid: null, pick: null };
  house.css = `
.t-screen.house { display: flex; flex-direction: column; align-items: center; gap: 10px; } .t-col.hs-do, .t-col.hs-low, .t-col.hs-up, .t-col.hs-next { align-items: center; gap: 8px; } .t-col.hs-low { width: 100%; }
.t-grid.hs-seats { display: grid; width: 100%; max-width: 900px; gap: 8px; grid-template-columns: repeat(2, 1fr); } .t-grid.n1 { grid-template-columns: 1fr; } .t-grid.n3 { grid-template-columns: repeat(3, 1fr); } .t-grid.n5 { grid-template-columns: repeat(3, 1fr); }
.t-col.hs-seat { background: var(--panel); border: 3px solid transparent; border-radius: 14px; padding: 6px 10px; gap: 4px; min-width: 0; } .t-col.hs-seat.high { border-color: var(--gold); } .t-col.hs-seat.out { opacity: .62; } .t-col.hs-mine { width: 100%; max-width: 900px; gap: 6px; }
.t-row.hs-line { gap: 8px; align-items: center; } .t-text.hs-name { flex: 1; font-size: 17px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .t-text.hs-count { font-size: 14px; opacity: .85; } .t-text.hs-now { font-size: 14px; font-weight: 700; min-width: 30px; text-align: right; } .t-text.hs-now.high { font-size: 20px; color: var(--ink); background: var(--gold); border-radius: 10px; padding: 0 9px; }
.t-button.hs-face { --face: 34px; min-height: 44px; margin: -6px -7px -6px -8px; padding: 0; background: none; border: 0; } @container (max-width: 210px) { .hs-face + .t-text.hs-name { flex: 1 0 calc(100% - 46px); } } @container (max-width: 150px) { .hs-face { order: 1; } .hs-face ~ * { order: 2; } .hs-face + .t-text.hs-name { order: 0; flex: 1 0 100%; } }
.t-row.hs-stage { flex: 1 0 auto; align-items: center; justify-content: center; gap: clamp(16px, 5vw, 48px); } .t-text.hs-high { font-size: 21px; font-weight: 800; padding: 5px 18px; border-radius: 20px; background: var(--panel); white-space: nowrap; } .t-text.hs-high.on { background: var(--gold); color: var(--ink); } .t-text.hs-high b { font-size: 1.35em; }
.t-col.hs-seat { container-type: inline-size; } @container (max-width: 210px) { .t-row.hs-line { flex-wrap: wrap; row-gap: 0; } .t-text.hs-name { flex: 1 0 100%; font-size: 15px; } .t-text.hs-now { margin-left: auto; } }
.t-text.hs-label { font-size: 14px; font-weight: 700; opacity: .8; } .t-row.hs-last { align-items: center; gap: 10px; font-size: 16px; font-weight: 600; min-height: 44px; } .t-text.hs-last { font-size: 16px; font-weight: 600; min-height: 44px; display: flex; align-items: center; }
.t-row.hs-hand { gap: 12px; align-items: center; justify-content: center; } .t-row.hs-hand, .t-row.hs-cards { max-width: 100%; min-width: 0; } .t-row.hs-cards { gap: 7px; min-height: 86px; align-items: flex-end; } .t-card.hs-gold { flex: 0 1 62px; min-width: 0; width: 62px; height: 86px; border-radius: 9px; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1; background: linear-gradient(160deg, #fff1b8, #f0bd45 60%, #d1912a); color: #4a2f08; border: 2px solid #8d5d14; transition: transform .15s; } .hs-gold .s-n { font-size: 31px; font-weight: 900; } .hs-gold .s-g { font-size: 12px; font-weight: 800; } .t-card.hs-gold.on { transform: translateY(-10px); box-shadow: 0 0 0 4px #fff; } .t-card.hs-gold.armed { transform: translateY(-10px); box-shadow: 0 0 0 4px #ff9d84; } .t-card.hs-gold.hs-down { background: repeating-linear-gradient(45deg, #7a4c12 0 8px, #8d5d14 8px 16px); color: #f0bd45; }
.t-text.hs-say { font-size: 17px; font-weight: 600; text-align: center; min-height: 1.35em; } .t-text.hs-risk { color: #ffb09e; } .t-col.hs-low > .t-text.hs-say:last-child { min-height: 91px; align-content: center; } .t-row.hs-acts { gap: 8px; align-items: stretch; justify-content: center; } .t-row.hs-acts .t-button { min-height: 60px; } .t-button.hs-step { width: 58px; padding: 0; font-size: 28px; } .t-button.hs-bid { min-width: 128px; font-size: 23px; } .t-button.hs-look { min-height: 52px; }
.t-row.hs-wide { flex: 1; align-self: stretch; gap: 18px; align-items: stretch; } .t-col.hs-left { flex: 0 0 42%; align-items: center; justify-content: center; gap: 8px; } .t-col.hs-right { flex: 1; min-width: 0; gap: 10px; align-items: center; justify-content: center; gap: 22px; } .t-col.hs-left .t-row.hs-stage { flex: 0 1 auto; }
@media (max-width: 560px) { .t-col.hs-do > .t-text.hs-say { min-height: 2.7em; align-content: end; } .t-col.hs-low > .t-text.hs-say:last-child { min-height: 114px; } }
.t-screen.house .t-button small { display: block; font-size: 13px; font-weight: 700; opacity: .85; }
`;
  S.house = house;
})(typeof window !== 'undefined' ? window : globalThis);
