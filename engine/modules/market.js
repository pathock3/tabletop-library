/* =====================================================================
   TL MARKET: face-up rows of cards to buy, refilled from a deck.  No DOM.
     TL.market.create(s, 'market', { deck: 'market-deck', size: 5 })   a row zone filled from a pile zone
     TL.market.refill(s, 'market')                                     tops the row back up to its size
     TL.market.buy(s, piece, 'discard@0', { pay })                     takes it out (pay(cost) may refuse), then refills
   Tiers: create one row per tier, each with its own deck. A private market is a row owned by a seat (name@seat).
   price(s, game, piece): the card's own cost (component.cost, or o.cost(component)) less any discount, never below 0.
   A discount bin is a row whose o.discount is taken off every price in it. sweep(s, row) clears a row and refills it.
   A conveyor belt: slide(s, row, { random }) brings one new card in at the front (the start of the row) and moves the rest along;
   when the row was full, the one at the far end falls off, into the row's discard. A gap (a card that was bought) is closed first, so
   then nothing falls off. -> { out, came }, a piece or null each. toFront(s, piece) puts a card back at the front of its row;
   toFront(s, piece, row) one from elsewhere (the discard, say), and the last falls off when that makes the row too long (-> that one, or null).
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const Z = () => TL.zones;
  const no = msg => { throw TL.illegal(msg); };
  const M = s => s.markets || (s.markets = {});

  function create(s, row, o = {}) {
    if (!Z().has(s, row)) Z().make(s, row, { kind: 'row', face: 'up', owner: o.owner !== undefined ? o.owner : null });
    M(s)[row] = { deck: o.deck || null, size: o.size || 0, discount: o.discount || 0, discard: o.discard || null };
    return refill(s, row);
  }
  function refill(s, row, o = {}) {
    const m = M(s)[row] || no('there is no market ' + row);
    if (!m.deck) return [];
    const need = m.size - Z().count(s, row);
    return need > 0 ? TL.cards.draw(s, m.deck, row, need, { face: 'up', reshuffle: m.discard || undefined, random: o.random }) : [];
  }
  function price(s, game, piece, o = {}) {
    const c = TL.cards.info(game, piece) || {};
    const base = o.cost ? o.cost(c) : Number(c.cost) || 0;
    const row = Z().where(s, piece), m = (row && M(s)[row]) || {};
    return Math.max(0, base - (m.discount || 0) - (o.discount || 0));
  }
  function buy(s, piece, to, o = {}) {
    const row = Z().where(s, piece);
    if (!row || !M(s)[row]) no(piece + ' is not for sale');
    if (o.pay) { const why = o.pay(o.price !== undefined ? o.price : null); if (typeof why === 'string') no(why); }
    Z().move(s, piece, to, o.face ? { face: o.face } : {});
    if (o.refill !== false) refill(s, row, o);
    return row;
  }
  function sweep(s, row, o = {}) { const m = M(s)[row]; Z().moveAll(s, row, o.to || m.discard || m.deck); return refill(s, row, o); }
  // the conveyor belt: one in at the front, one off the far end when it was full
  function slide(s, row, o = {}) {
    const m = M(s)[row] || no('there is no market ' + row), full = Z().count(s, row) >= m.size, out = full ? Z().top(s, row) : null;
    if (out) Z().move(s, out, o.to || m.discard || m.deck, o.to || m.discard ? {} : { at: 'bottom' });
    const came = m.deck ? TL.cards.draw(s, m.deck, row, 1, { face: 'up', reshuffle: m.discard || undefined, random: o.random })[0] || null : null;
    if (came) Z().move(s, came, row, { at: 'bottom', face: 'up' });
    return { out, came };
  }
  function toFront(s, piece, row) {
    const at = Z().where(s, piece), to = row || at; if (!at || !M(s)[to]) no(piece + ' is not in a row');
    Z().move(s, piece, to, { at: 'bottom', face: 'up' }); if (at === to || !M(s)[to].size || Z().count(s, to) <= M(s)[to].size) return null;
    const out = Z().top(s, to); Z().move(s, out, M(s)[to].discard, { face: 'up' }); return out;
  }
  const rows = s => Object.keys(M(s));

  TL.market = { create, refill, price, buy, sweep, slide, toFront, rows };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.market;
})(typeof window !== 'undefined' ? window : globalThis);
