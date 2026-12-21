/* =====================================================================
   TL DECKS: each seat's own deck, as in deckbuilders.  No DOM.  Uses zones named per seat:
     deck@seat (face down)  hand@seat (owner sees)  play@seat (face up)  discard@seat (face up)  and a shared trash.
   create(s, seats, o) makes them (o.names to rename any), give(s, seat, pieces) puts a starting deck in and shuffles.
   drawUpTo(s, seat, n, random): draw until the hand holds n, shuffling the discard back in when the deck runs out.
   cleanup(s, seat): hand and play go to the discard. gain(s, seat, piece): a bought card goes to the discard (or o.to).
   check(list, rules): a deck built before play keeps to { size, min, max, maxCopies, allowed }.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const Z = () => TL.zones;
  const NAMES = { deck: 'deck', hand: 'hand', play: 'play', discard: 'discard', trash: 'trash' };
  const nm = (s, k) => (s.deckNames && s.deckNames[k]) || NAMES[k];
  const z = (s, k, seat) => Z().at(nm(s, k), seat);

  function create(s, seats, o = {}) {
    if (o.names) s.deckNames = Object.assign({}, NAMES, o.names);
    for (let i = 0; i < seats; i++) {
      for (const [k, kind, face] of [['deck', 'pile', 'down'], ['hand', 'hand', 'owner'], ['play', 'area', 'up'], ['discard', 'pile', 'up']])
        if (!Z().has(s, z(s, k, i))) Z().make(s, z(s, k, i), { kind, face, owner: i });
    }
    if (!Z().has(s, nm(s, 'trash'))) Z().make(s, nm(s, 'trash'), { kind: 'pile', face: 'up', owner: null });
    return s;
  }
  function give(s, seat, pieces, random) { Z().add(s, z(s, 'deck', seat), pieces); if (random) Z().shuffle(s, z(s, 'deck', seat), random); }
  function draw(s, seat, n, random) {
    return TL.cards.draw(s, z(s, 'deck', seat), z(s, 'hand', seat), n, { reshuffle: z(s, 'discard', seat), random });
  }
  function drawUpTo(s, seat, n, random) { const need = n - Z().count(s, z(s, 'hand', seat)); return need > 0 ? draw(s, seat, need, random) : []; }
  function play(s, seat, piece) { TL.cards.mustHold(s, z(s, 'hand', seat), piece); Z().move(s, piece, z(s, 'play', seat)); }
  function cleanup(s, seat) { Z().moveAll(s, z(s, 'play', seat), z(s, 'discard', seat)); Z().moveAll(s, z(s, 'hand', seat), z(s, 'discard', seat)); }
  function gain(s, seat, piece, o = {}) { Z().move(s, piece, o.to ? z(s, o.to, seat) : z(s, 'discard', seat), o.face ? { face: o.face } : {}); }
  function trash(s, piece) { Z().move(s, piece, nm(s, 'trash')); }
  // every card a seat owns, wherever it is
  const owned = (s, seat) => ['deck', 'hand', 'play', 'discard'].flatMap(k => (Z().has(s, z(s, k, seat)) ? Z().items(s, z(s, k, seat)) : []));
  const names = (s, seat) => ({ deck: z(s, 'deck', seat), hand: z(s, 'hand', seat), play: z(s, 'play', seat), discard: z(s, 'discard', seat), trash: nm(s, 'trash') });

  // rules for a deck someone builds before play; returns a list of problems (empty = fine). cid(piece) gives its card id.
  function check(list, r = {}, cid = p => String(p).split('#')[0]) {
    const out = [];
    if (r.size !== undefined && list.length !== r.size) out.push('the deck must have exactly ' + r.size + ' cards');
    if (r.min !== undefined && list.length < r.min) out.push('the deck needs at least ' + r.min + ' cards');
    if (r.max !== undefined && list.length > r.max) out.push('the deck can have at most ' + r.max + ' cards');
    const counts = {}; for (const p of list) counts[cid(p)] = (counts[cid(p)] || 0) + 1;
    if (r.maxCopies !== undefined) for (const [k, n] of Object.entries(counts)) if (n > r.maxCopies) out.push('at most ' + r.maxCopies + ' of ' + k);
    if (r.allowed) for (const k of Object.keys(counts)) if (!r.allowed.includes(k)) out.push(k + ' is not allowed');
    return out;
  }

  TL.decks = { create, give, draw, drawUpTo, play, cleanup, gain, trash, owned, names, check };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.decks;
})(typeof window !== 'undefined' ? window : globalThis);
