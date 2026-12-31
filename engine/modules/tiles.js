/* =====================================================================
   TL TILES: placing tiles whose edges must match, with rotation, on a square or hex grid (TL.grid).  No DOM.
   A tile's edges are listed clockwise from the top (square: 4 edges; pointy hex: 6, from the upper right).
   s.tiles[cell] = { piece, rot }  (rot: quarter turns on squares, sixth turns on hexes)
     TL.tiles.rotate(edges, rot)                    the edges after turning it rot steps clockwise
     TL.tiles.fits(s, G, cell, edges, rot, o)       does it fit there? o.match(a, b) compares two touching edges
                                                    (default: equal); o.mustTouch: it must touch a tile already placed
     TL.tiles.place(s, G, cell, piece, edges, rot, o)   places it (refuses where it does not fit)
     TL.tiles.spots(s, G, edges, o)                 every [cell, rot] where it would fit
     TL.tiles.turn(s, piece, steps, n)              turn a tile not yet placed (in a hand or on display): s.turned[piece]
     TL.tiles.turned(s, piece)                      its turns so far (0 when never turned); place() takes it as rot
   The table draws placed tiles at their rot, and tiles in s.turned turned too; a move with ui.turn = piece puts a
   turn button on that piece.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const no = msg => { throw TL.illegal(msg); };
  const T = s => s.tiles || (s.tiles = {});
  const rotate = (edges, rot) => { const n = edges.length, r = ((rot % n) + n) % n; return edges.map((_, i) => edges[(i - r + n) % n]); };
  // which edge of a cell faces each direction in the grid's dirs list, and the opposite edge
  function sides(G) {
    if (G.type === 'square') return { dirEdge: { '0,-1': 0, '1,0': 1, '0,1': 2, '-1,0': 3 }, n: 4 };
    return { dirEdge: { '1,-1': 0, '1,0': 1, '0,1': 2, '-1,1': 3, '-1,0': 4, '0,-1': 5 }, n: 6 };
  }
  function fits(s, G, cell, edges, rot, o = {}) {
    if (!G.has(cell) || T(s)[cell]) return false;
    const { dirEdge, n } = sides(G), mine = rotate(edges, rot), match = o.match || ((a, b) => a === b);
    let touches = 0;
    for (const [d, e] of Object.entries(dirEdge)) {
      const nb = G.step(cell, d.split(',').map(Number)), t = T(s)[nb];
      if (!t) continue;
      touches++;
      const theirs = rotate(o.edgesOf(t.piece), t.rot);
      if (!match(mine[e], theirs[(e + n / 2) % n])) return false;
    }
    return !(o.mustTouch && Object.keys(T(s)).length && !touches);
  }
  function place(s, G, cell, piece, edges, rot, o = {}) { if (!fits(s, G, cell, edges, rot, o)) no('that tile does not fit there'); T(s)[cell] = { piece, rot }; if (s.turned) delete s.turned[piece]; }
  function spots(s, G, edges, o = {}) { const out = []; const n = sides(G).n; for (const c of G.cells()) for (let r = 0; r < n; r++) if (fits(s, G, c, edges, r, o)) out.push([c, r]); return out; }
  function turn(s, piece, steps = 1, n = 4) { const t = s.turned || (s.turned = {}); t[piece] = (((t[piece] || 0) + steps) % n + n) % n; return t[piece]; }
  const turned = (s, piece) => (s.turned && s.turned[piece]) || 0;
  TL.tiles = { rotate, fits, place, spots, turn, turned };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.tiles;
})(typeof window !== 'undefined' ? window : globalThis);
