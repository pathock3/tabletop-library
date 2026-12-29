/* =====================================================================
   TL SCENE, DICE (SPEC 3.5; how to: spec/table-layouts.md): solid dice with 6, 10 or 20 sides. They are real pieces: a finger takes them up and flings them, they
   fall, bounce, knock against each other and the edges of the table, and come to rest on the number the rules rolled.

     t.die({ sides, value, solid: true, key, … })   a solid die lying still, as big as its part. value null: a ? on top; key: needed when it is thrown
         colour, ink, digits: true, faces: [{ icon, fill, size }]      its own colours (none: ivory (6), violet (10), teal (20)); numbers instead of pips; pictures
                                                    instead of numbers, one for each side; text: words under it
         fling: true | { run | move | commit … }    a finger can take it up and fling it: that does what a tap on it does, or this. What it does must roll the die (below).
                                                    Give it a tap too: some people tap, and a mouse or a keyboard cannot fling
         hand: 'red'                                dice with the same hand (or none) are taken up together
         rolls: { id, from, quick }                       it is thrown when it is first drawn with this id; t.rolled(id): it has landed (until then, don't tell what it shows)
         still: true                                it is never thrown
     roll: { ms, when, throws }     (in the layout) throws: true, or (t, move, before) => { keys, from }: a move that rolls throws these dice (without keys, every solid die the screen
                                    shows). quick: true (here or in a die's rolls): they turn over fast where they lie, half a second in all, and show what was rolled: for a game that
                                    rolls all the time. A finger that flings them still sends them round the table. Leave it out where the rolls are what the game is about.
                                    Until they lie still t.rolling is true and t.before is the view before the move, so the table can keep to itself what the roll brought.
                                    ms: how long it takes when no die is seen (a cup)
     from: 'bottom' | 'top'         they come in from that edge (another player's roll). Without it they leap up from where they lay, or fly on from the hand that flung them
   A throw takes one to two seconds. A tap on nothing ends it: they lie there at once. With reduced motion they simply lie there.
   ===================================================================== */
(function (root) {
  'use strict';
  const S = root.TL.scene, COLOURS = { 6: ['#f4edff', '#2a1f3d'], 10: ['#7559ec', '#fff6d8'], 20: ['#35b8a8', '#06322d'] };
  const add = (a, b) => a.map((x, i) => x + b[i]), mul = (a, k) => a.map(x => x * k), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => mul(a, 1 / Math.hypot(...a));
  const mid = list => mul(list.reduce(add), 1 / list.length);
  // 3 × 3 turns, as rows
  const times = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])), on = (M, v) => M.map(r => dot(r, v));
  const turn = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a), k = 1 - c; return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]]; };
  const lean = (x, y) => times(turn([1, 0, 0], x), turn([0, 1, 0], y)), LIGHT = unit([-.35, .55, 1]);

  // ---- the solids: faces { at: corners, n: outward, mid: where its number stands, up: the top of the number, value } ----
  const face = (at, up, m) => { let n = unit(cross(add(at[1], mul(at[0], -1)), add(at[2], mul(at[0], -1)))); const c = m || mid(at); if (dot(n, c) < 0) n = mul(n, -1); const u = add(up, mul(c, -1)); return { at, n, mid: c, up: unit(add(u, mul(n, -dot(u, n)))) }; };
  function cube() {
    const k = .6, out = []; [[[0, 0, 1], [0, 1, 0], 1], [[0, 0, -1], [0, 1, 0], 6], [[0, 1, 0], [0, 0, -1], 2], [[0, -1, 0], [0, 0, 1], 5], [[1, 0, 0], [0, 1, 0], 3], [[-1, 0, 0], [0, 1, 0], 4]].forEach(([n, u, value]) => {
      const r = cross(u, n), p = (a, b) => mul(add(n, add(mul(r, a), mul(u, b))), k); out.push(Object.assign(face([p(-1, 1), p(1, 1), p(1, -1), p(-1, -1)], add(mul(n, k), u)), { value })); });
    return { faces: out, r: k, text: k };
  }
  function ten() {          // (two crowns of five kites: the zigzag round the middle is as high as keeps each kite flat)
    const c = Math.cos(Math.PI / 5), a = 1.02, h = a * (1 - c) / (1 + c), rim = i => { const w = i * Math.PI / 5; return [.96 * Math.cos(w), .96 * Math.sin(w), i % 2 ? h : -h]; }, out = [];
    [1, 7, 3, 9, 5].forEach((v, k) => { const i = 2 * k, up = [[0, 0, a], rim(i - 1), rim(i), rim(i + 1)], down = up.map(p => mul(p, -1)); for (const [q, value] of [[up, v], [down, 11 - v]]) out.push(Object.assign(face(q, q[0], add(mul(q[0], .37), mul(q[2], .63))), { value })); });
    return { faces: out, r: .8, text: .5 };
  }
  function twenty() {
    const g = (1 + Math.sqrt(5)) / 2, V = []; for (const x of [-1, 1]) for (const y of [-g, g]) V.push([0, x, y], [x, y, 0], [y, 0, x]); const P = V.map(v => mul(unit(v), .97)), d = 1.06 * .97, near = (a, b) => Math.hypot(...add(a, mul(b, -1))) < d, out = [], nums = [20, 2, 18, 4, 16, 6, 14, 8, 12, 10];
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if (near(P[i], P[j]) && near(P[j], P[k]) && near(P[i], P[k])) out.push(face([P[i], P[j], P[k]], P[i]));
    for (const f of out) if (f.value === undefined) { f.value = nums.shift(); out.find(q => dot(q.n, f.n) < -.99).value = 21 - f.value; }
    return { faces: out, r: .85, text: .43 };
  }
  const made = {}, solid = n => made[n] || (made[n] = ({ 6: cube, 10: ten, 20: twenty }[n])());
  // how the die lies when it shows this number: that face to the front, its number upright, all of it leaning a little so its sides show
  function rest(sides, value) { const F = solid(sides).faces, f = F.find(q => q.value === value) || F[0]; return times(sides === 10 ? lean(.26, -.2) : lean(.16, -.12), [cross(f.up, f.n), f.up, f.n]); }

  // ---- the drawing, for any way it is turned. high: how far above the table (its shadow stays down there) ----
  const PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]], f2 = x => x.toFixed(3);
  function draw(sides, M, o) {
    const B = solid(sides), high = (o && o.high) || 0, [body, ink] = [(o && o.colour) || COLOURS[sides][0], (o && o.ink) || COLOURS[sides][1]], own = o && o.faces; let out = `<ellipse cx="${f2(.08 + high * .25)}" cy="${f2(.72 + high * .1)}" rx="${f2(.74 + high * .1)}" ry=".3" fill="#000" opacity="${f2(.38 / (1 + high))}"/><g transform="translate(0 ${f2(-high)})">`;
    for (const f of B.faces) {
      const n = on(M, f.n), pic = own && own[f.value - 1], fill = (pic && pic.fill) || body; if (n[2] < .01) continue;
      const d = 'M' + f.at.map(p => { const q = on(M, p); return f2(q[0]) + ' ' + f2(-q[1]); }).join('L') + 'Z', lit = dot(n, LIGHT), shade = lit > .8 ? ['#fff', (lit - .8) * .7] : ['#120828', (.8 - lit) * .6];
      out += `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width=".06" stroke-linejoin="round"/><path d="${d}" fill="${shade[0]}" fill-opacity="${f2(shade[1])}" stroke="#fff" stroke-opacity=".28" stroke-width=".012" stroke-linejoin="round"/>`;
      if (n[2] < .12) continue;
      // (the number on top is the one that counts: those on the sides are fainter)
      const u = on(M, f.up), r = on(M, cross(f.up, f.n)), c = on(M, f.mid), at = `<g transform="matrix(${[r[0], -r[1], -u[0], u[1], c[0], -c[1]].map(f2).join(' ')})" fill="${ink}" opacity="${f2(Math.min(1, Math.pow(n[2] / .93, 9)))}">`, ask = o && o.ask && f.value === o.ask;
      if (pic && !ask) out += at + `<text y="${f2(B.text * .36)}" font-size="${B.text * (pic.size || 1)}" text-anchor="middle">${S.esc(pic.icon)}</text></g>`;
      else if (sides === 6 && !ask && !(o && o.digits)) out += at + PIPS[f.value].map(([x, y]) => `<circle cx="${x * .31}" cy="${y * .31}" r=".115"/>`).join('') + '</g>';
      else out += at + `<text y="${f2(B.text * .36)}" font-size="${B.text}" font-weight="900" text-anchor="middle">${ask ? '?' : f.value}</text>${(f.value === 6 || f.value === 9) && !ask && sides !== 6 ? `<rect x="${f2(-B.text * .24)}" y="${f2(B.text * .45)}" width="${f2(B.text * .48)}" height="${f2(B.text * .08)}"/>` : ''}</g>`;
    }
    return out + '</g>';
  }
  const looks = p => ({ colour: p.colour, ink: p.ink, digits: p.digits, faces: p.faces });
  const picture = p => { const none = p.value === undefined || p.value === null, v = none ? p.sides : p.value; return `<svg viewBox="-1 -1 2 2" aria-hidden="true">${draw(p.sides, rest(p.sides, v), Object.assign(looks(p), { ask: none ? v : 0 }))}</svg>`; };

  // ---- the throw: real dice. Each is a solid body that falls, bounces on its corners, rubs along the table and knocks against the edges and the other dice ----
  // Lengths are in halves of a die (the drawing's own unit), y upwards, z towards you. How it is thrown decides how it rolls; the rules decide the number: the throw is worked out to
  // its end first, and the die is then taken in the hand the way round that brings that number to the top. Nothing is turned over or swapped on the way.
  const G = 78, STEP = 1 / 240, KEEP = 2, TIP = 18, LONG = 2.24, MOST = 46, rnd = (a, b) => a + Math.random() * (b - a), Z = [0, 0, 1], flip = M => [0, 1, 2].map(i => M.map(r => r[i])), I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const corners = n => { const B = solid(n); if (!B.corners) { const seen = new Set(); B.corners = B.faces.flatMap(f => f.at).filter(p => { const k = p.map(x => x.toFixed(2)).join(); return !seen.has(k) && seen.add(k); }); } return B.corners; };
  const frame = f => flip([cross(f.up, f.n), f.up, f.n]), clean = M => { const n = unit(M[2]), r = unit(cross(M[1], n)); return [r, cross(n, r), n]; };
  const LEAN = { 6: lean(.16, -.12), 10: lean(.26, -.2), 20: lean(.16, -.12) };
  // bodies: [{ sides, k: its size against the first one's, p, v, w, M }]; box: { x0, x1, y0, y1 } -> { frames: [per moment, per die: { p, M }], secs, knocks: [{ at, hard }] }
  function simulate(bodies, box) {
    const B = bodies.map(b => ({ k: b.k, V: corners(b.sides).map(c => mul(c, b.k)), r: solid(b.sides).r * b.k, inv: 1 / (.42 * b.k * b.k), p: b.p.slice(), v: b.v.slice(), w: b.w.slice(), M: b.M })), frames = [], knocks = [], walls = [[1, 0, 0, box.x0], [-1, 0, 0, -box.x1], [0, 1, 0, box.y0], [0, -1, 0, -box.y1]]; let calm = 0, n = 0;
    const knock = hard => { if (hard > 5) knocks.push({ at: n * STEP, hard }); };
    const push = (b, r, j) => { b.v = add(b.v, j); b.w = add(b.w, mul(cross(r, j), b.inv)); }, heavy = (b, r, d) => { const c = cross(r, d); return 1 + dot(c, c) * b.inv; };
    for (const b of B) { b.p[0] = Math.max(box.x0 + b.r, Math.min(box.x1 - b.r, b.p[0])); b.p[1] = Math.max(box.y0 - 4, Math.min(box.y1 + 4, b.p[1])); }
    for (; n * STEP < LONG && calm < 24; n++) {
      if (n % KEEP === 0) frames.push(B.map(b => ({ p: b.p, M: b.M })));
      let quiet = true;
      for (const b of B) {
        b.v = [b.v[0], b.v[1], b.v[2] - G * STEP]; const C = b.V.map(c => on(b.M, c)), low = Math.min(...C.map(c => c[2])) + b.p[2];
        for (const [i, [x, y, z, d]] of [[-1, [0, 0, 1, 0]], ...walls.entries()].filter(q => q[0] < 0 || q[1][0] * b.p[0] + q[1][1] * b.p[1] - q[1][3] < 1.3 * b.k)) {
          const N = [x, y, z]; if (i >= 0 && dot(N, b.v) > 0 && dot(N, b.p) < d) continue;          // (thrown in from outside the edge: it comes in)
          let deep = 0; const hits = C.filter(c => { const q = dot(N, c) + dot(N, b.p) - d; if (q < 0) deep = Math.min(deep, q); return q < .004; });
          for (let turnN = 0; turnN < 3 && hits.length; turnN++) for (const r of hits) {
            const u = add(b.v, cross(b.w, r)), un = dot(u, N); if (un >= 0) continue; if (!turnN) knock(-un);
            const j = -(1 + (un < -2.5 ? (i < 0 ? .38 : .5) : 0)) * un / heavy(b, r, N) / (turnN ? 1 : Math.min(2, hits.length)); push(b, r, mul(N, j));
            const q = add(b.v, cross(b.w, r)), ut = add(q, mul(N, -dot(q, N))), s = Math.hypot(...ut); if (s > 1e-4) { const T = mul(ut, -1 / s); push(b, r, mul(T, Math.min(.42 * j, s / heavy(b, r, T)))); }
          }
          if (deep < 0) b.p = add(b.p, mul(N, -deep * .5));
        }
        const drag = low < .05 ? .992 : .9995; b.w = mul(b.w, drag); if (low < .05) b.v = [b.v[0] * .996, b.v[1] * .996, b.v[2]];
      }
      for (let a = 0; a < B.length; a++) for (let c = a + 1; c < B.length; c++) {
        const A = B[a], C = B[c], d = add(C.p, mul(A.p, -1)), far = Math.hypot(...d) || .01, least = (A.r + C.r) * 1.4; if (far >= least) continue; const N = far < .02 ? [1, 0, 0] : mul(d, 1 / far), un = dot(add(C.v, mul(A.v, -1)), N);
        if (un < 0) { knock(-un); const j = -1.35 * un / 2; A.v = add(A.v, mul(N, -j)); C.v = add(C.v, mul(N, j)); const spin = cross(N, [rnd(-1, 1), rnd(-1, 1), 0]); A.w = add(A.w, mul(spin, j * .5)); C.w = add(C.w, mul(spin, -j * .5)); }
        const out = mul([N[0], N[1], Math.max(0, N[2])], (least - far) * .2); A.p = add(A.p, mul(out, -1)); C.p = add(C.p, out);
      }
      for (const b of B) { const s = Math.hypot(...b.w); if (s > 40) b.w = mul(b.w, 40 / s); if (s > 1e-5) b.M = clean(times(turn(mul(b.w, 1 / s), s * STEP), b.M)); b.p = add(b.p, mul(b.v, STEP)); if (Math.hypot(...b.v) > .7 || s > .7) quiet = false; }
      calm = quiet ? calm + 1 : 0;
    }
    frames.push(B.map(b => ({ p: b.p, M: b.M })));
    // a die that stopped on an edge or a corner tips over onto the side nearest to the table
    const tips = B.map((b, i) => { const n = solid(bodies[i].sides).faces.map(f => on(b.M, f.n)).reduce((x, y) => (y[2] > x[2] ? y : x)); return { by: Math.acos(Math.min(1, n[2])), axis: unit([n[1], -n[0], 0]) }; });
    if (tips.some(q => q.by > .02)) for (let k = 1; k <= TIP; k++) {
      frames.push(B.map((b, i) => { if (tips[i].by <= .02) return { p: b.p, M: b.M }; const M = times(turn(tips[i].axis, tips[i].by * (k / TIP) ** 2), b.M); return { p: [b.p[0], b.p[1], -Math.min(...b.V.map(c => on(M, c)[2]))], M }; })); n += KEEP;
    }
    return { frames, secs: n * STEP, knocks };
  }
  // the way round a die has to be taken so that it ends on `value`: the side that came to lie on top, and the side that should
  function takenSo(sides, end, value) { const F = solid(sides).faces, top = F.reduce((a, f) => (on(end, f.n)[2] > on(end, a.n)[2] ? f : a)), want = F.find(f => f.value === value) || F[0]; return times(frame(top), flip(frame(want))); }

  // where a die's part is on the table, how big it is and how it is turned (a seat across from you is upside down)
  function lies(R, e) {
    const o = R.getBoundingClientRect(), zoom = o.width / (R.clientWidth || o.width || 1) || 1, svg = e.querySelector('svg'), m = svg && svg.getScreenCTM && svg.getScreenCTM(), q = e.getBoundingClientRect();
    if (m) return { x: (m.e - o.left) / zoom, y: (m.f - o.top) / zoom, u: Math.hypot(m.a, m.b) / zoom || 1, turn: -Math.atan2(m.b, m.a) };
    return { x: (q.left - o.left + q.width / 2) / zoom, y: (q.top - o.top + q.height / 2) / zoom, u: (q.width || 80) / 2 / zoom, turn: 0 };
  }
  function above(R, n) { const doc = R.ownerDocument, layer = doc.createElement('div'); layer.className = 't-toss'; layer.dataset.fx = '1'; layer.setAttribute('aria-hidden', 'true'); R.appendChild(layer); return { layer, all: Array.from({ length: n }, () => { const s = doc.createElement('div'); s.innerHTML = '<svg viewBox="-1 -1 2 2"></svg>'; layer.appendChild(s); return s; }) }; }
  const show = (s, d, x, y, u, z, M) => { s.style.cssText = `width:${2 * u}px;height:${2 * u}px;transform:translate(${x - u}px,${y - u}px)`; s.firstChild.innerHTML = draw(d.sides, times(LEAN[d.sides], M), Object.assign({}, d.look, { high: Math.min(2.4, Math.max(0, z)) * .75 })); };

  // the dice in the hand: they come together under the finger, and tumble against each other as it moves. dice: as for toss
  function grab(R, dice, at, sound) {
    const { layer, all } = above(R, dice.length), now = () => root.performance.now(), n = dice.length, H = dice.map((d, i) => { const q = lies(R, d.e), a = i / n * 6.283; return { x: q.x, y: q.y, u: q.u, off: n > 1 ? [Math.cos(a) * q.u * (n > 4 ? 1.9 : 1.15), Math.sin(a) * q.u * (n > 4 ? 1.9 : 1.15)] : [0, 0], M: rest(d.sides, d.value || d.sides), z: 0 }; }), trail = []; let to = at, id = 0, dir = [0, 0], rattled = 0;
    H.forEach((h, i) => { h.M = times(flip(LEAN[dice[i].sides]), h.M); });
    const step = () => { H.forEach((h, i) => { const x = h.x + (to.x + h.off[0] - h.x) * .4, y = h.y + (to.y + h.off[1] - h.y) * .4, dx = (x - h.x) / h.u, dy = -(y - h.y) / h.u, far = Math.hypot(dx, dy); if (far > .002) h.M = clean(times(turn(unit([-dy, dx, .25 * (i % 2 ? 1 : -1) * far]), far * .8), h.M)); h.x = x; h.y = y; h.z += (1.5 - h.z) * .25; show(all[i], dice[i], x, y, h.u, h.z, h.M); }); id = root.requestAnimationFrame(step); };
    const note = p => { const t = now(), l = trail[trail.length - 1]; if (l) { const d = [p.x - l.x, p.y - l.y]; if (n > 1 && dot([...d, 0], [...dir, 0]) < -20 && t - rattled > 90) { rattled = t; if (sound) sound('clack'); } if (Math.hypot(...d) > 3) dir = d; } trail.push({ x: p.x, y: p.y, t }); while (trail.length > 2 && t - trail[0].t > 90) trail.shift(); };
    note(at); step();
    return { move(p) { to = p; note(p); }, stop() { root.cancelAnimationFrame(id); layer.remove(); },
      // let go: how fast the hand went, and where every die was in it
      let() { const t = now(), a = trail.find(q => t - q.t < 110) || trail[trail.length - 1], b = trail[trail.length - 1], s = Math.max(.016, (b.t - a.t) / 1000), still = t - b.t > 80 || a === b; return { v: still ? [0, 0] : [(b.x - a.x) / s, (b.y - a.y) / s], dice: H.map((h, i) => ({ key: dice[i].key, x: h.x, y: h.y, z: h.z, u: h.u, M: h.M })) }; } };
  }

  // dice: [{ e: its part, find: it again after a drawing, key, sides, value, look: { colour, ink, digits, faces } }]. how: { from: 'bottom' | 'top': the edge they come in from (without it they jump up from where
  // they lie), flung: what let() gave, within: a rectangle on the table they stay in, speed, sound(name) } -> { ms: until they lie in their places, back(): stops it, every die lies where it belongs }
  function toss(R, dice, { from, start, flung, within, speed = 1, sound } = {}) {
    const { layer, all } = above(R, dice.length), W = R.clientWidth || 800, H = R.clientHeight || 1000, home = dice.map(d => lies(R, d.e)), u = home[0].u || 40, room = within || { x: 0, y: 0, w: W, h: H }, box = { x0: room.x / u + .3, x1: (room.x + room.w) / u - .3, y0: -(room.y + room.h) / u + .3, y1: -room.y / u - .3 }, mid2 = [(box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2];
    const small = [], bodies = dice.map((d, i) => {
      const q = home[i], h = flung && flung.dice.find(x => x.key === d.key), k = q.u / u, b = { sides: d.sides, k }, lay = !from && start && start.get(d.key), edge = from || (lay ? null : 'bottom'); let v; small[i] = h ? h.u : lay ? lay.u : q.u;          // (it may have been smaller where it was)
      if (h) { b.p = [h.x / u, -h.y / u, Math.max(1.2, h.z)]; b.M = h.M; v = [flung.v[0] / u, -flung.v[1] / u]; const s = Math.hypot(...v); if (s > MOST) v = v.map(x => x * MOST / s); else if (s < 7) { const a = Math.atan2(mid2[1] - b.p[1], mid2[0] - b.p[0]) + rnd(-.8, .8); v = [Math.cos(a) * 9, Math.sin(a) * 9]; } v = v.map(x => x * rnd(.9, 1.06)); }
      else if (edge) { const top = edge === 'top', y = top ? box.y1 : box.y0, x = Math.max(box.x0 + 1, Math.min(box.x1 - 1, mid2[0] + rnd(-.25, .25) * (box.x1 - box.x0) + (i - (dice.length - 1) / 2) * 2.2)), far = Math.min(24, Math.abs(mid2[1] - y) * 1.1 + 6); b.p = [x, y + (top ? 1.5 : -1.5), rnd(1.6, 2.6)]; b.M = turn(unit([rnd(-1, 1), rnd(-1, 1), rnd(.1, 1)]), rnd(0, 6.2)); v = [(mid2[0] - x) * rnd(.4, 1.1) + rnd(-3, 3), (top ? -1 : 1) * far * rnd(.95, 1.25)]; }
      else { b.p = [lay.x / u, -lay.y / u, solid(d.sides).r * k + .1]; b.M = times(flip(LEAN[d.sides]), rest(d.sides, lay.value || d.sides)); const a = Math.atan2(mid2[1] - b.p[1], mid2[0] - b.p[0]) + rnd(-1.1, 1.1), s = rnd(9, 15); v = [Math.cos(a) * s, Math.sin(a) * s]; }
      b.v = [v[0], v[1], h || edge ? rnd(-2, 3) : rnd(12, 16)]; b.w = add(mul([-v[1], v[0], 0], rnd(.7, 1.1)), [rnd(-6, 6), rnd(-6, 6), rnd(-5, 5)]); return b;
    });
    const S1 = simulate(bodies, box), last = S1.frames[S1.frames.length - 1], quick = Math.max(1, S1.secs / 1.35), land = S1.secs / quick * 1000, glide = 300, ms = (land + glide) * speed, taken = dice.map((d, i) => takenSo(d.sides, last[i].M, d.value));
    const ends = dice.map((d, i) => { const M = times(last[i].M, taken[i]), f = solid(d.sides).faces.find(q => q.value === d.value) || solid(d.sides).faces[0], up = on(M, f.up); let by = home[i].turn - Math.atan2(-up[0], up[1]); while (by > Math.PI) by -= 2 * Math.PI; while (by < -Math.PI) by += 2 * Math.PI; return { M, by }; });
    const t0 = root.performance.now(), knocks = S1.knocks.filter((k, i, a) => !i || k.at - a[i - 1].at > .02); let id = 0, over = false, told = -1;
    const step = () => {
      if (over || !R.isConnected) return; const now = (root.performance.now() - t0) / speed, at = Math.min(land, now) / 1000 * quick, n = Math.min(S1.frames.length - 1, at / (STEP * KEEP)), a = S1.frames[Math.floor(n)], b = S1.frames[Math.min(S1.frames.length - 1, Math.floor(n) + 1)], w = n - Math.floor(n), g = Math.max(0, Math.min(1, (now - land) / glide)), s = g * g * (3 - 2 * g);
      while (sound && knocks.length && knocks[0].at <= at) { knocks.shift(); if (at - told > .07) { told = at; sound('clack'); } }
      dice.forEach((d, i) => {
        if (!d.e.isConnected) { const e = d.find && d.find(); if (e) d.e = e; }
        const q = home[i]; if (g > 0 && d.e.isConnected) Object.assign(q, lies(R, d.e));
        const p = add(mul(a[i].p, 1 - w), mul(b[i].p, w)), M = s ? times(turn(Z, ends[i].by * s), ends[i].M) : times(a[i].M, taken[i]), r = solid(d.sides).r * bodies[i].k;
        show(all[i], d, p[0] * u + (q.x - p[0] * u) * s, -p[1] * u + (q.y + p[1] * u) * s, small[i] + (q.u - small[i]) * Math.min(1, now / 250), (p[2] - r) / bodies[i].k * (1 - s), M);
      });
      if (now < land + glide) id = root.requestAnimationFrame(step);
    };
    step(); return { ms, back() { over = true; root.cancelAnimationFrame(id); layer.remove(); } };
  }
  // the quick roll: every die jumps up where it lies, turning, and comes down on its number. dice, speed, sound, and what comes back: as for toss
  const SPIN = 440, LATER = 35;
  function spin(R, dice, { speed = 1, sound } = {}) {
    const { layer, all } = above(R, dice.length), home = dice.map(d => lies(R, d.e)), t0 = root.performance.now(), how = dice.map((d, i) => ({ end: times(turn(Z, home[i].turn), times(flip(LEAN[d.sides]), rest(d.sides, d.value || d.sides))), axis: unit([rnd(.6, 1) * (Math.random() < .5 ? -1 : 1), rnd(-.7, .7), rnd(-.35, .35)]), by: rnd(8.5, 11.5), up: rnd(1.5, 2) })), ms = (SPIN + LATER * (dice.length - 1)) * speed; let id = 0, over = false, down = false;
    const step = () => {
      if (over || !R.isConnected) return; const now = (root.performance.now() - t0) / speed;
      dice.forEach((d, i) => {
        if (!d.e.isConnected) { const e = d.find && d.find(); if (e) d.e = e; } if (d.e.isConnected) Object.assign(home[i], lies(R, d.e));
        const g = Math.max(0, Math.min(1, (now - i * LATER) / SPIN)), a = Math.min(1, g / .78), b = Math.max(0, (g - .78) / .22), h = how[i], q = home[i];          // (up and down, turning all the way; then one small bounce)
        if (g >= .78 && !down) { down = true; if (sound) sound('clack'); }
        show(all[i], d, q.x, q.y, q.u, a < 1 ? h.up * 4 * a * (1 - a) : .22 * 4 * b * (1 - b), times(turn(h.axis, h.by * (1 - a) * (1 - a * .35)), h.end));
      });
      if (now < ms / speed) id = root.requestAnimationFrame(step);
    };
    step(); return { ms, back() { over = true; root.cancelAnimationFrame(id); layer.remove(); } };
  }
  S.dice = { spin, looks, lies, SIDES: [6, 10, 20], picture, draw, rest, solid, corners, simulate, takenSo, grab, toss, css: `
.t-die.solid { display: block; position: relative; } .t-die.solid > svg, .t-toss svg { display: block; width: 100%; height: 100%; overflow: visible; font-family: inherit; } .t-die.solid.thrown { visibility: hidden; }
.t-toss { position: absolute; inset: 0; z-index: 95; pointer-events: none; overflow: hidden; } .t-die[data-fling] { touch-action: none; cursor: grab; } .t-toss > * { position: absolute; left: 0; top: 0; will-change: transform; }
` };
})(typeof window !== 'undefined' ? window : globalThis);
