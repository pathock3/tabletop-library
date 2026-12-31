/* =====================================================================
   TL CARDS: piles of cards in zones (modules/zones.js). Draw, deal, discard, reshuffle, trash, flip, peek, search,
   hand limits, and reading a card's own data from the game's component list.  No DOM.
     TL.cards.draw(s, 'draw', 'hand@0', 2, { reshuffle: 'discard', random: ctx.random })
   When a pile runs out and o.reshuffle names a discard pile, the discard is shuffled into it (its top card stays
   behind if o.keepTop is true, as many games keep the face-up discard).
     draw(s, from, to, n, { reshuffle, random, keepTop, face, exact }) -> the cards drawn (fewer when the piles run out)
     deal(s, from, 'hand', seats, n)     n to each seat's hand, one at a time
     play(s, card, to, { face })   discard(s, card, to)   trash(s, card)   reveal(s, card)   conceal(s, card)
     mustHold(s, zone, card)     refuses the move when the card is not there     over(s, zone, max): how many too many
     peekTop(s, zone, n, seat)   search(s, zone, test, game)   find(s, zone, id)   info(game, card) -> its component
     total(s, zone, game, field)     a number on the cards, added up
     show(s, { title, pieces, result, seats })     a pop-up of cards for everyone, or for some seats
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const Z = () => TL.zones;
  const no = msg => { throw TL.illegal(msg); };

  const cid = piece => { const u = TL.components && TL.components.parseUid(piece); return u ? u.id : String(piece).split('#')[0]; };
  const info = (game, piece) => (game.components || []).find(c => c.id === cid(piece)) || null;

  function refill(s, from, discard, random, keepTop) {
    const d = Z().zone(s, discard);
    const keep = keepTop && d.items.length ? d.items.pop() : null;
    Z().moveAll(s, discard, from);
    if (keep) d.items.push(keep);
    Z().shuffle(s, from, random);
  }
  // draw n cards; returns those drawn (fewer if both piles run out, unless o.exact: then it refuses)
  function draw(s, from, to, n = 1, o = {}) {
    const out = [];
    for (let i = 0; i < n; i++) {
      if (!Z().count(s, from) && o.reshuffle && Z().count(s, o.reshuffle) > (o.keepTop ? 1 : 0)) refill(s, from, o.reshuffle, o.random || no('reshuffling needs ctx.random'), o.keepTop);
      if (!Z().count(s, from)) { if (o.exact) no('not enough cards in ' + from); break; }
      out.push(...Z().moveTop(s, from, to, 1, o.face ? { face: o.face } : {}));
    }
    return out;
  }
  // deal n to each seat's zone (toBase@seat), one at a time round the table, starting with o.first (default 0)
  function deal(s, from, toBase, seats, n, o = {}) {
    const list = Array.isArray(seats) ? seats : [...Array(seats).keys()];
    const first = o.first || 0, order = list.slice(first).concat(list.slice(0, first)), out = {};
    for (let r = 0; r < n; r++) for (const seat of order) (out[seat] = out[seat] || []).push(...draw(s, from, Z().at(toBase, seat), 1, o));
    return out;
  }
  const discard = (s, piece, to = 'discard', o = {}) => Z().move(s, piece, to, o);
  const trash = (s, piece, to = 'trash') => Z().move(s, piece, to);
  const play = (s, piece, to, o = {}) => Z().move(s, piece, to, o);
  const reveal = (s, piece) => Z().flip(s, piece, 'up');
  const conceal = (s, piece) => Z().flip(s, piece, 'down');
  // let one seat look at the top n of a pile (they stay face down for everyone else)
  function peekTop(s, zone, n, seat) { const l = Z().top(s, zone, n); for (const p of l) Z().peek(s, p, seat); return l; }
  // the pieces in a zone that pass test(piece, component)
  const search = (s, zone, test, game) => Z().items(s, zone).filter(p => test(p, game ? info(game, p) : null));
  // pick a named card out of a zone (to put it somewhere else): the first copy of that component
  const find = (s, zone, compId) => Z().items(s, zone).find(p => cid(p) === compId) || null;
  // how many over the limit a hand is (0 if it fits)
  const over = (s, zone, max) => Math.max(0, Z().count(s, zone) - max);
  function mustHold(s, zone, piece) { if (Z().where(s, piece) !== zone) no(piece + ' is not in ' + zone); }
  const total = (s, zone, game, field) => Z().items(s, zone).reduce((a, p) => a + (Number((info(game, p) || {})[field]) || 0), 0);

  // Show some cards to the table (or to some seats) in a numbered pop-up with the result in words: "+4 hearts".
  // It lives in the state (s.showing), so every screen shows it, online too; each screen closes it with OK.
  //   TL.cards.show(s, { title: 'Red flips 3', pieces: [...], result: '+4 hearts', seats: [0] })   (seats: who may see; default all)
  function show(s, o) {
    const n = ((s.showing && s.showing.n) || 0) + 1;
    s.showing = { n, title: o.title || '', pieces: (o.pieces || []).slice(), result: o.result || '', seats: o.seats ? o.seats.slice() : null };
    if (o.labels) s.showing.labels = o.labels.slice();
    return n;
  }
  const clearShow = s => { delete s.showing; };

  TL.cards = { show, clearShow, cid, info, draw, deal, discard, trash, play, reveal, conceal, peekTop, search, find, over, mustHold, total, refill };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.cards;
})(typeof window !== 'undefined' ? window : globalThis);
