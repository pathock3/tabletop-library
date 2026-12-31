/* =====================================================================
   TL SCENE, CARDS: a playing card of the standard deck (modules/deck52.js), and cards arranged in any way at all, on a game's own table (scene.js; spec/table-layouts.md).

     t.playing(piece, { face, back, down, look, … })       piece: 'hearts-7#1', 'joker#2', or a piece this screen may not see (it starts with ?): its back
        face     'classic' (corners and pips, as in a shop) or 'big' (one large number and suit: for small cards, or across a table)
        back     'classic' (blue), 'red', 'black', 'green' or { fill, line, mark } (deck52.js); also what a hidden card shows
        down     it lies face down. When that changes the card turns over (t.sides); leave it out for a card that never does
     Its width is --card (64px): set it in the theme, on the card or on anything around it. The height follows. It has the piece as its key, so it glides from place to place
     (`motion`), and takes everything any part takes: tap, run, pick, target, order, label. Looks set by the engine: .red, .black, and .can, .picked … as usual.

     t.spread(kids, { … })       cards (or any parts) laid out one after another; `card` is how wide one is, `ratio` its height for that width (88 / 63). One of:
        row: { w, gap }              side by side, over each other when they would not fit in w (a hand, a long meld)
        fan: { w, turn, sink }       held in a hand: turned by up to `turn` degrees to each side (12), the outer ones lower by `sink` px
        line: { from, to, turn }     evenly along a line between two points, upright unless `turn` says otherwise (cards that make a bridge, a path, a border)
        line and steps: [0, 1, 3]    along that line by where each stands, in cards: 1 on is touching, 2 leaves room for one card. In the middle of the line, and all of them smaller when it is too short.
                                     TL.scene.gaps([4, 5, 8]) makes the steps of cards in order: neighbours touch, one missing number leaves a gap of one card, more a gap of two (never how many)
        at: [[x, y, turn], …]        wherever the game says: the middle of each
        A line or a list of places fills the box it lies in (which needs position: relative); a row and a fan have a size of their own. null among the kids leaves its place empty.

     TL.scene.ring({ W, H, seats, me, base: [w, h], lanes, slots, max, end, gap, middle })     players around the table, each at a corner, with lanes side by side between neighbours
        me at the bottom, the others clockwise: 2 face each other, 3 make a triangle, 4 a square, more an oval. lanes: { name: 1 | -1 }, each from every player to the next one clockwise (1)
        or the other way; slots: how many cards fit in one. middle: [w, h] keeps so much free in the middle (a deck, a market): the cards get smaller when they
        must. Gives { at(seat), lane(name, to), middle: [x, y, w] (the middle of that room and how wide it really is) }, and a lane is { from, to, mid, length, thick, turn, card, spot(0 to 1), line }: `card` is
        the widest card that fits there upright, `line` goes into t.spread, `spot` runs from `from` to `to`. No lane touches a base or another lane. Zombie Force 2 is laid out with it.
   ===================================================================== */
(function (root) {
  'use strict';
  const S = root.TL.scene, C = () => root.TL.deck52, hidden = p => p === undefined || p === null || String(p)[0] === '?', kept = new Map();
  const once = (k, draw) => { if (!kept.has(k)) kept.set(k, draw()); return kept.get(k); };          // (drawn once: a table is drawn again at every touch)
  const face = p => (hidden(p.card) ? '' : once(String(p.card).split('#')[0] + '|' + (p.face || ''), () => C().svg(p.card, { look: p.face }))), back = p => once('back|' + JSON.stringify(p.back || ''), () => C().backSvg(p.back));
  S.part('playing', (p, c) => {
    const cls = hidden(p.card) ? 'back' : (C().colour(p.card) || 'joker') + (p.down ? ' down' : ''); if (p.down === undefined || hidden(p.card)) return { cls, inner: hidden(p.card) ? back(p) : face(p) };
    return { cls, inner: `<div class="t-pcturn"><div class="t-pcside">${face(p)}</div><div class="t-pcside other">${back(p)}</div></div>` };
  }, (card, o) => Object.assign({ card }, hidden(card) ? {} : { key: card, piece: card, label: C().name(card) }, typeof o === 'string' ? { look: o } : o));
  const RATIO = 88 / 63, round = n => Math.round(n * 10) / 10, px = n => round(n) + 'px';
  // where n cards lie: [[x, y (their middles), turn], …], and how big the box around them is (none: it fills the one it is in)
  function places(n, o) {
    const w = o.card || 64, h = w * (o.ratio || RATIO); if (o.at) return { at: o.at };
    if (o.line && o.steps) {
      const { from: A, to: B, turn = 0 } = o.line, dx = B[0] - A[0], dy = B[1] - A[1], far = Math.hypot(dx, dy) || 1, u = [dx / far, dy / far], T = turn * Math.PI / 180, c = Math.abs(u[0] * Math.cos(T) + u[1] * Math.sin(T)), q = Math.abs(u[1] * Math.cos(T) - u[0] * Math.sin(T));
      const on = Math.min(c > 1e-6 ? w / c : 1e9, q > 1e-6 ? h / q : 1e9) * 1.04, last = o.steps.length ? Math.max(...o.steps) : 0, k = Math.min(1, far / ((last + 1) * on));          // (on: from the middle of one card to the next when they touch)
      return { card: w * k, at: o.steps.map(x => { const z = (x - last / 2) * on * k; return [(A[0] + B[0]) / 2 + u[0] * z, (A[1] + B[1]) / 2 + u[1] * z, turn]; }) };
    }
    if (o.line) { const { from: A, to: B, turn = 0 } = o.line; return { at: Array.from({ length: n }, (_, i) => { const f = (i + .5) / n; return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, turn]; }) }; }
    const q = o.fan || o.row || {}, step = n > 1 ? Math.min(w + (q.gap === undefined ? 6 : q.gap), ((q.w || 1e9) - w) / (n - 1)) : 0, W = w + step * (n - 1), sink = o.fan ? (q.sink === undefined ? w * .16 : q.sink) : 0;
    return { W, H: h + sink, at: Array.from({ length: n }, (_, i) => { const k = n > 1 ? i / (n - 1) * 2 - 1 : 0; return [w / 2 + step * i, h / 2 + sink * k * k, o.fan ? k * (q.turn === undefined ? 12 : q.turn) : 0]; }) };
  }
  S.part('spread', (p, c) => {
    const L = places(p.kids.length, p), w = L.card || p.card || 64, h = w * (p.ratio || RATIO);
    return { cls: L.W ? '' : 'over', style: Object.assign({ '--card': px(w) }, L.W ? { width: px(L.W), height: px(L.H) } : {}), inner: p.kids.map((k, i) => (k && L.at[i] ? c.draw(Object.assign({}, k, { style: Object.assign({}, k.style, { left: px(L.at[i][0] - w / 2), top: px(L.at[i][1] - h / 2), rotate: L.at[i][2] ? round(L.at[i][2]) + 'deg' : undefined, 'z-index': i }) })) : '')).join('') };
  }, (kids, o) => Object.assign({ kids }, o));
  // cards in order, as far apart as their numbers say: next to each other, a gap of one, or, however many are missing, a gap of `most`
  S.gaps = (numbers, most = 2) => { let x = 0; return numbers.map((n, i) => (i ? x += Math.min(most + 1, Math.max(1, Math.abs(n - numbers[i - 1]))) : x)); };
  function ring(o) {
    if (!o.middle) return around(o); const [mw, mh] = o.middle; let R, max = o.max || 64;
    for (let k = 0; k < 24; k++, max *= .94) { R = around(Object.assign({}, o, { max })); R.middle = middle(R, o, mw, mh); if (R.middle[2] >= mw) break; }
    return R;
  }
  // the best place for something `mh` high in the middle of the table: as near the middle as there is room for its width, or else where it is widest
  function middle(R, o, mw, mh) {
    const turned = (x, y, w, h, a) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const p = i * w / 2, q = j * h / 2; return [x + p * Math.cos(a) - q * Math.sin(a), y + p * Math.sin(a) + q * Math.cos(a)]; }), gap = o.gap === undefined ? 8 : o.gap;
    const quads = Array.from({ length: o.seats }, (_, i) => [turned(...R.at(i), ...R.base, 0), ...Object.keys(o.lanes || {}).map(c => { const L = R.lane(c, i); return turned(...L.mid, L.length, L.thick, L.turn * Math.PI / 180); })]).flat(), cx = R.W / 2; let best = null;
    const wide = y => { const a = y - mh / 2, b = y + mh / 2; let near = cx; for (const Q of quads) Q.forEach((p, i) => { const q = Q[(i + 1) % 4], lo = Math.min(p[1], q[1]), hi = Math.max(p[1], q[1]); if (hi <= a || lo >= b) return; const xs = [Math.max(a, lo), Math.min(b, hi)].map(z => (hi - lo < .01 ? p[0] : p[0] + (q[0] - p[0]) * (z - p[1]) / (q[1] - p[1]))).concat(hi - lo < .01 ? [q[0]] : []); near = Math.min(near, Math.min(...xs) <= cx && Math.max(...xs) >= cx ? 0 : Math.min(...xs.map(x => Math.abs(x - cx)))); }); return 2 * near - 2 * gap; };
    for (let y = mh / 2; y <= R.H - mh / 2; y += 2) { const w = wide(y), off = Math.abs(y - R.H / 2), v = w >= mw ? 1e6 - off : w; if (!best || v > best.v) best = { v, y, w }; }
    return [cx, best ? best.y : R.H / 2, best ? best.w : 0];
  }
  function around(o) {
    const { W, H, seats: n, me = 0, base: [bw, bh], lanes = {}, slots = 5, max = 64, end = 0, gap = 8 } = o, L = bw / 2, R = W - L, T = bh / 2, B = H - T;
    const corner = { 2: [[W / 2, B], [W / 2, T]], 3: [[W / 2, B], [L, T], [R, T]], 4: [[L, B], [L, T], [R, T], [R, B]] }[n] || Array.from({ length: n }, (_, k) => { const a = Math.PI / 2 + k / n * 2 * Math.PI; return [W / 2 + Math.cos(a) * (R - L) / 2, H / 2 + Math.sin(a) * (B - T) / 2]; });
    const seat = i => ((i % n) + n) % n, at = i => corner[seat(i - me)], dot = (p, q) => p[0] * q[0] + p[1] * q[1];
    // from where to where along a strip (the middle M, the way u, across v, half as thick as h) the base around C lies in it
    function under(C, M, u, v, h, w = bw) {          // (w: how wide that base counts)
      const box = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [C[0] + x * w / 2 - M[0], C[1] + y * bh / 2 - M[1]]), s = [];
      box.forEach((p, i) => { const q = box[(i + 1) % 4], a = dot(p, v), b = dot(q, v); if (Math.abs(a) <= h) s.push(dot(p, u)); for (const e of [-h, h]) if ((a - e) * (b - e) < 0) { const f = (e - a) / (b - a); s.push(dot([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], u)); } });
      const mid = dot([C[0] - M[0], C[1] - M[1]], u); return s.length ? [Math.min(...s), Math.max(...s)] : [mid, mid];
    }
    function lane(name, to) {
      const dir = lanes[name], from = seat(to - dir), P = at(from), Q = at(to), lean = (a, b, i) => (n === 3 && seat(i - me) === 0 ? [a[0] + Math.sign(b[0] - a[0]) * bw * .3, a[1]] : a), A = lean(P, Q, from), Z = lean(Q, P, to), far = Math.hypot(Z[0] - A[0], Z[1] - A[1]), u = [(Z[0] - A[0]) / far, (Z[1] - A[1]) / far], v = [-u[1], u[0]];          // (v: to the right of whoever walks along it, so two lanes never cross; at the tip of a triangle they start a little apart)
      const straight = Math.min(Math.abs(u[0]), Math.abs(u[1])) < .01, room = straight ? ((Math.abs(u[0]) < .01 ? bw : bh) / (n === 2 ? 2 : 1) - gap) / 2 : 1e9, most = Math.min(max, (room - gap * .7) / (Math.abs(v[0]) + RATIO * Math.abs(v[1])));          // (two straight lanes are no wider together than the bases they join)
      const wide = C => (n === 3 && !straight && C[1] < H / 2 ? 2 * W : bw);          // (a slanting lane also stays below the straight ones between the two bases on top)
      const side = n === 2 ? ((dir < 0) === (seat(from - me) === 0) ? 1 : -1) : 0; let card = most * .6, thick, length, mid;          // (two players have both ways between them)
      // the lane begins and ends where its whole width is clear of the bases; the wider its cards, the sooner that is, so both are found together
      for (let k = 0; k < 12; k++) {
        thick = card * Math.abs(v[0]) + RATIO * card * Math.abs(v[1]) + gap * .7; const off = thick / 2 + gap / 2, M = [(A[0] + Z[0]) / 2 + v[0] * off + side * Math.max(thick + gap, bw / 2 - thick - gap), (A[1] + Z[1]) / 2 + v[1] * off];
        const a = under(P, M, u, v, thick / 2 + gap / 2, wide(P))[1] + gap, z = under(Q, M, u, v, thick / 2 + gap / 2, wide(Q))[0] - gap; length = z - a; mid = [M[0] + u[0] * (a + z) / 2, M[1] + u[1] * (a + z) / 2];
        const d = (length - 2 * end) / slots, fits = Math.min(most, .94 * Math.max(d * Math.abs(u[0]), d * Math.abs(u[1]) / RATIO)); if (k < 11) card = (card + fits) / 2; else card = Math.min(card, fits);
      }
      const spot = f => { const k = (f - .5) * (length - 2 * end); return [mid[0] + u[0] * k, mid[1] + u[1] * k]; };
      return { from, to, mid, length, thick, card, turn: Math.atan2(u[1], u[0]) * 180 / Math.PI, spot, line: { from: spot(0), to: spot(1) } };
    }
    return { W, H, at, lane, base: [bw, bh] };
  }
  S.ring = ring;
  S.cards = { places, css: `
.t-spread { position: relative; flex: none; isolation: isolate; } .t-spread.over { position: absolute; inset: 0; pointer-events: none; } .t-spread > * { position: absolute; }
:where(.t-playing) { position: relative; } .t-playing { display: block; flex: none; box-sizing: border-box; width: var(--card, 64px); aspect-ratio: 63 / 88; border-radius: calc(var(--card, 64px) * .06); } .t-playing svg { display: block; width: 100%; height: 100%; }
.t-pcturn { position: absolute; inset: 0; transform-style: preserve-3d; -webkit-transform-style: preserve-3d; transition: transform .4s cubic-bezier(.45,.05,.35,1); } .t-playing.down > .t-pcturn { transform: rotateY(180deg); } .t-pcside { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; } .t-pcside.other { transform: rotateY(180deg); }
@media (prefers-reduced-motion: reduce) { .t-pcturn { transition: none; } }
` };
})(typeof window !== 'undefined' ? window : globalThis);
