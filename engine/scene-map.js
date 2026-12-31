/* =====================================================================
   TL SCENE, THE MAP: a board of hex or square spaces drawn as one picture, for a table laid out by the game (scene.js; spec/table-layouts.md).
   A space is named by its two hex coordinates [q, r]; sizes are in spaces (1 is from the middle of a space to its corner, or `unit`).

     t.map(kids, { hex: 'flat' | 'pointy' | 'square' (spaces are [column, row]), turned: true, rim: colour, pad: [x, y] })    the whole board, as big as its box; turned: seen from the
                                                       other side; rim: the edge drawn under every space; pad: the room left around it;
                                                       unit: how long 1 is in its drawings (34: a game's drawings and lines are in those units)
     t.space([q, r], { fill, size, shine, kids, … })   a space (any touch a part may have); kids stand on it, in its own coordinates
     t.way([q, r], [q, r], look)                       a line from one space to another
     t.counter([q, r], { colour, text, badge, shift: [x, y], piece, … })   a round counter, with a mark on it and a number at its corner
     t.spot([q, r], kids, look)                        anything drawn at a space, above everything before it
     t.label(text, { x, y, look })                     words inside a space or a spot
   Drawings (t.art) inside a map are the game's, in the same coordinates. Later parts lie on top. TL.scene.hexAt([q, r], flat, turned) -> [x, y].
   ===================================================================== */
(function (root) {
  'use strict';
  const S = root.TL.scene, SQ = Math.sqrt(3), n2 = x => x.toFixed(2);
  function hexAt([q, r], flat, turned) { const x = flat ? 1.5 * q : SQ * (q + r / 2), y = flat ? SQ * (r + q / 2) : 1.5 * r; return turned ? [-x, -y] : [x, y]; }
  // (squares stand as far apart as pointy hexes do, so a piece drawn for one board fits the other)
  const squareAt = ([x, y], turned) => (turned ? [-SQ * x, -SQ * y] : [SQ * x, SQ * y]);
  const box = (x, y, size) => { const h = size * SQ / 2; return [[-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]) => n2(x + a) + ',' + n2(y + b)).join(' '); };
  const corners = (x, y, size, flat) => flat === 'square' ? box(x, y, size) : Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 180 * (60 * i - (flat ? 0 : 30)); return n2(x + size * Math.cos(a)) + ',' + n2(y + size * Math.sin(a)); }).join(' ');
  const at = (c, a) => (c.map.flat === 'square' ? squareAt(a, c.map.turned) : hexAt(a, c.map.flat, c.map.turned)).map(n => n * c.map.u), look = o => (typeof o === 'string' ? { look: o } : o);
  S.part('map', (p, c) => {
    const flat = p.hex === 'square' ? 'square' : p.hex !== 'pointy', was = c.map, u = p.unit || 1, pad = (p.pad || (flat === 'square' ? [.95, .95] : flat ? [1.05, .95] : [.95, 1.05])).map(n => n * u); c.map = { flat, turned: !!p.turned, u };
    const spaces = [p.kids].flat(9).filter(k => k && k.is === 'space').map(k => at(c, k.at)), xs = spaces.map(s => s[0]), ys = spaces.map(s => s[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
    const rim = p.rim ? spaces.map(([x, y]) => `<polygon points="${corners(x, y, u, flat)}" fill="${p.rim}" stroke="${p.rim}" stroke-width="${.5 * u}" stroke-linejoin="round"></polygon>`).join('') : '', inner = rim + c.draw(p.kids); c.map = was;
    return { tag: 'svg', attr: ` viewBox="${n2(x0 - pad[0])} ${n2(y0 - pad[1])} ${n2(Math.max(...xs) - x0 + 2 * pad[0])} ${n2(Math.max(...ys) - y0 + 2 * pad[1])}" preserveAspectRatio="xMidYMid meet"`, inner };
  });
  const placed = (x, y, inner) => (inner ? `<g class="t-on" transform="translate(${n2(x)} ${n2(y)})">${inner}</g>` : '');
  S.part('space', (p, c) => { const [x, y] = at(c, p.at), { flat: f, u } = c.map;
    return { tag: 'g', inner: `<polygon class="hex" points="${corners(x, y, (p.size || .95) * u, f)}" fill="${p.fill || '#ccc'}"></polygon>` + (p.shine ? `<polygon class="shine" points="${corners(x, y - .04 * u, .78 * u, f)}" fill="#fff" opacity=".1"></polygon>` : '') + placed(x, y, c.draw(p.kids)) }; }, (a, o) => Object.assign({ at: a }, look(o)));
  S.part('way', (p, c) => { const [a, b] = [at(c, p.a), at(c, p.b)]; return { tag: 'line', attr: ` x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"` }; }, (a, b, o) => Object.assign({ a, b }, look(o)));
  S.part('counter', (p, c) => { const [X, Y] = at(c, p.at), u = c.map.u, s = p.shift || [0, 0], x = X + s[0] * u, y = Y + s[1] * u, T = v => c.draw(String(v));
    return { tag: 'g', inner: `<circle cx="${x}" cy="${y}" r="${.5 * u}" fill="transparent"></circle><circle class="body" cx="${x}" cy="${y}" r="${.44 * u}" fill="${p.colour}"></circle><text class="mark" x="${x}" y="${y + .05 * u}">${T(p.text)}</text>` + (p.badge === undefined ? '' : `<circle class="badge" cx="${x + .34 * u}" cy="${y - .34 * u}" r="${.24 * u}"></circle><text class="num" x="${x + .34 * u}" y="${y - .33 * u}">${T(p.badge)}</text>`) }; }, (a, o) => Object.assign({ at: a }, look(o)));
  S.part('spot', (p, c) => { const [x, y] = at(c, p.at); return { tag: 'g', inner: placed(x, y, c.draw(p.kids)) }; }, (a, kids, o) => Object.assign({ at: a, kids }, look(o)));
  S.part('label', (p, c) => ({ tag: 'text', attr: ` x="${p.x || 0}" y="${p.y || 0}"`, inner: c.draw(String(p.text)) }), (text, o) => Object.assign({ text }, look(o)));
  Object.assign(S, { hexAt });
})(typeof window !== 'undefined' ? window : globalThis);
