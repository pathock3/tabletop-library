/* =====================================================================
   TL SCENE, DICE (SPEC 3.5; how to: spec/table-layouts.md): solid dice with 6, 10 or 20 sides, thrown across the table: they roll in from an edge,
   bounce, and come to rest on the number the rules rolled.

     t.die({ sides, value, solid: true, key, colour, ink, style, … })       a solid die lying still, as big as its part. value null: a ? on top; key: needed when it is thrown.
                                    colour, ink: its own colours, or none for ivory (6), violet (10) and teal (20)
     roll: { ms, when, throws }     throws: true, or (t, move, before) => { keys, from }: in a move that rolls, these solid dice are thrown (without keys, every solid die the
                                    screen shows that is not `still`), from: 'bottom' or 'top', the edge they come in from. They lie still at LAND of ms, so there is a moment to read them.
                                    ms: about 1300. Until they have landed t.before is the view before the move, so the table can keep to itself what the roll brought
   With reduced motion they simply lie there.
   ===================================================================== */
(function (root) {
  'use strict';
  const S = root.TL.scene, LAND = .82, COLOURS = { 6: ['#f4edff', '#2a1f3d'], 10: ['#7559ec', '#fff6d8'], 20: ['#35b8a8', '#06322d'] };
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
    const B = solid(sides), high = (o && o.high) || 0, [fill, ink] = [(o && o.colour) || COLOURS[sides][0], (o && o.ink) || COLOURS[sides][1]]; let out = `<ellipse cx="${f2(.08 + high * .25)}" cy="${f2(.72 + high * .1)}" rx="${f2(.74 + high * .1)}" ry=".3" fill="#000" opacity="${f2(.38 / (1 + high))}"/><g transform="translate(0 ${f2(-high)})">`;
    for (const f of B.faces) {
      const n = on(M, f.n); if (n[2] < .01) continue;
      const d = 'M' + f.at.map(p => { const q = on(M, p); return f2(q[0]) + ' ' + f2(-q[1]); }).join('L') + 'Z', lit = dot(n, LIGHT), shade = lit > .8 ? ['#fff', (lit - .8) * .7] : ['#120828', (.8 - lit) * .6];
      out += `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width=".06" stroke-linejoin="round"/><path d="${d}" fill="${shade[0]}" fill-opacity="${f2(shade[1])}" stroke="#fff" stroke-opacity=".28" stroke-width=".012" stroke-linejoin="round"/>`;
      if (n[2] < .12) continue;
      // (the number on top is the one that counts: those on the sides are fainter)
      const u = on(M, f.up), r = on(M, cross(f.up, f.n)), c = on(M, f.mid), at = `<g transform="matrix(${[r[0], -r[1], -u[0], u[1], c[0], -c[1]].map(f2).join(' ')})" fill="${ink}" opacity="${f2(Math.min(1, Math.pow(n[2] / .93, 9)))}">`, ask = o && o.ask && f.value === o.ask;
      if (sides === 6 && !ask) out += at + PIPS[f.value].map(([x, y]) => `<circle cx="${x * .31}" cy="${y * .31}" r=".115"/>`).join('') + '</g>';
      else out += at + `<text y="${f2(B.text * .36)}" font-size="${B.text}" font-weight="900" text-anchor="middle">${ask ? '?' : f.value}</text>${(f.value === 6 || f.value === 9) && !ask ? `<rect x="${f2(-B.text * .24)}" y="${f2(B.text * .45)}" width="${f2(B.text * .48)}" height="${f2(B.text * .08)}"/>` : ''}</g>`;
    }
    return out + '</g>';
  }
  const picture = p => { const none = p.value === undefined || p.value === null, v = none ? p.sides : p.value; return `<svg viewBox="-1 -1 2 2" aria-hidden="true">${draw(p.sides, rest(p.sides, v), { colour: p.colour, ink: p.ink, ask: none ? v : 0 })}</svg>`; };

  // ---- the throw ----
  const HOPS = [[0, .34, .9], [.34, .62, .55], [.62, .82, .26], [.82, .95, .08]];          // (each bounce: from, to, how high)
  const height = u => { const h = HOPS.find(q => u < q[1]); if (!h) return 0; const w = (u - h[0]) / (h[1] - h[0]); return h[2] * (h[0] ? 4 * w * (1 - w) : 1 - w * w); };
  // dice: [{ e: its part, sides, value, colour, ink }]; back(): stops it, and every die lies where it belongs
  function toss(R, dice, { ms, from }) {
    const doc = R.ownerDocument, layer = doc.createElement('div'); layer.className = 't-toss'; layer.dataset.fx = '1'; layer.setAttribute('aria-hidden', 'true'); R.appendChild(layer);
    const W = R.clientWidth || 800, H = R.clientHeight || 1000, all = dice.map((d, i) => { const s = doc.createElement('div'); s.innerHTML = '<svg viewBox="-1 -1 2 2"></svg>'; layer.appendChild(s); return Object.assign({ s, svg: s.firstChild, rest: rest(d.sides, d.value), side: (Math.random() - .5) * W * .5 + (i - (dice.length - 1) / 2) * W * .12, late: i * .05 }, d); });
    const t0 = root.performance.now(), land = ms * LAND; let id = 0, over = false;
    const step = () => {
      if (over) return; const now = root.performance.now() - t0, o = R.getBoundingClientRect(); let going = false;
      for (const d of all) {
        if (!d.e.isConnected) { const e = d.find(); if (!e) continue; d.e = e; }
        const u = Math.max(0, Math.min(1, (now / land - d.late) / (1 - d.late))), q = d.e.getBoundingClientRect(), size = q.width, x1 = q.left - o.left + size / 2, y1 = q.top - o.top + q.height / 2, x0 = Math.max(size, Math.min(W - size, x1 + d.side)), y0 = from === 'top' ? -size : H + size;
        const left = Math.pow(1 - u, 1.8), dx = x1 - x0, dy = y1 - y0, far = Math.hypot(dx, dy) || 1, k = size / o.width * W;          // (it rolls as far as it travels: no sliding)
        d.s.style.cssText = `width:${size}px;height:${size}px;transform:translate(${x1 - dx * left - size / 2}px,${y1 - dy * left - size / 2}px)`;
        const M = times(turn([dy / far, dx / far, 0], -left * far / (k * .5 * solid(d.sides).r)), d.rest); if (d.u !== 1) d.svg.innerHTML = draw(d.sides, M, { high: height(u), colour: d.colour, ink: d.ink }); d.u = u; if (u < 1) going = true;
      }
      if (going) id = root.requestAnimationFrame(step);
    };
    step(); return { back() { over = true; root.cancelAnimationFrame(id); layer.remove(); } };
  }
  S.dice = { SIDES: [6, 10, 20], LAND, picture, draw, rest, solid, toss, css: `
.t-die.solid { display: block; position: relative; } .t-die.solid > svg, .t-toss svg { display: block; width: 100%; height: 100%; overflow: visible; font-family: inherit; } .t-die.solid.thrown > svg { visibility: hidden; }
.t-toss { position: absolute; inset: 0; z-index: 21; pointer-events: none; overflow: hidden; } .t-toss > * { position: absolute; left: 0; top: 0; will-change: transform; }
` };
})(typeof window !== 'undefined' ? window : globalThis);
