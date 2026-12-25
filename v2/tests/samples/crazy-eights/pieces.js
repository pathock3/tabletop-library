/* =====================================================================
   Crazy Eights: the physical pieces and the table (SPEC 3.8), loaded before game.js.
   components: every piece in the box · faces: how each is drawn · layout: the zones, and what starts where · csv: the pieces
   as a sheet, which `node v2/tools/pieces-csv.js <id>` writes to pieces.csv (the tests fail until the two match).
   This deck is the engine's standard 52 cards. Cards, tokens and tracks of a game's own come from TL.parts (SPEC 3.9), or from
   drawings of its own (games/one-more/pieces.js).
   ===================================================================== */
const CrazyEightsPieces = (() => {
  const { components, faces } = TL.deck52.make({ look: 'big' });
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back']].concat(components.map(c => [c.id, c.deck, c.count, c.name, c.back])));
  const layout = {
    table: [700, 500],          // millimetres; at: from the table's centre, or for a seat's zone from that seat's edge
    zones: {
      draw: { kind: 'pile', at: [-60, 0], label: 'Draw' },
      discard: { kind: 'pile', at: [60, 0], face: 'up', label: 'Discard' },
      hand: { kind: 'hand', owner: 'seat', at: [0, -40] },
    },
    setup: [{ deck: 'standard', zone: 'draw' }],
  };
  return { csv, components, faces, layout };
})();
