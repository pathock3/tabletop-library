/* =====================================================================
   TL GRID: square and hex boards.  No DOM.  Cells are "x,y" strings (hex: axial "q,r"), so they work as object keys
   and save as plain JSON.
     const G = TL.grid.square(8, 8, { diagonal: false })     or TL.grid.hex({ radius: 3 }) / hex({ cols, rows })
     G.cells()  G.has(c)  G.neighbours(c)  G.distance(a, b)  G.line(a, b)  G.dirs  G.step(c, dir)
     G.path(a, b, passable)      shortest path (a list of cells, a and b included) or null
     G.reach(from, steps, passable, cost)   every cell within that many steps -> { cell: steps }
     G.areas(test)               connected groups of cells that pass test(cell), largest first
     G.push(board, from, dir, o) slide the piece on from one cell in a direction; o.chain pushes whatever it hits
     G.toPixel(c, size) / G.fromPixel(x, y, size)   centres for drawing (the tabletop uses these)
   What is on each cell is the game's own: usually s.board = { "x,y": piece }; blocked or destroyed cells can be a
   set the passable test reads.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const key = (x, y) => x + ',' + y;
  const xy = c => c.split(',').map(Number);

  function common(G) {
    G.step = (c, d) => { const [x, y] = xy(c); return key(x + d[0], y + d[1]); };
    G.neighbours = c => G.dirs.map(d => G.step(c, d)).filter(G.has);
    G.path = (a, b, passable = () => true) => {
      if (!G.has(a) || !G.has(b)) return null;
      const prev = { [a]: null }, q = [a];
      while (q.length) { const c = q.shift(); if (c === b) break; for (const n of G.neighbours(c)) if (!(n in prev) && (n === b || passable(n))) { prev[n] = c; q.push(n); } }
      if (!(b in prev)) return null;
      const out = []; for (let c = b; c !== null; c = prev[c]) out.unshift(c); return out;
    };
    G.reach = (from, steps, passable = () => true, cost = () => 1) => {
      const best = { [from]: 0 }, q = [from];
      while (q.length) { q.sort((p, r) => best[p] - best[r]); const c = q.shift(); for (const n of G.neighbours(c)) { if (!passable(n)) continue; const d = best[c] + cost(n, c); if (d <= steps && (best[n] === undefined || d < best[n])) { best[n] = d; q.push(n); } } }
      return best;
    };
    G.areas = test => {
      const seen = new Set(), out = [];
      for (const c of G.cells()) { if (seen.has(c) || !test(c)) continue; const area = [], q = [c]; seen.add(c); while (q.length) { const x = q.shift(); area.push(x); for (const n of G.neighbours(x)) if (!seen.has(n) && test(n)) { seen.add(n); q.push(n); } } out.push(area); }
      return out.sort((a, b) => b.length - a.length);
    };
    // the largest connected area of cells whose value equals v, then the next (for tiebreaks): sizes, largest first
    G.areaSizes = (board, v) => G.areas(c => board[c] === v).map(a => a.length);
    G.push = (board, from, d, o = {}) => {
      const to = G.step(from, d);
      if (!G.has(to) || (o.blocked && o.blocked(to))) return false;
      if (board[to] !== undefined && board[to] !== null) { if (!o.chain || !G.push(board, to, d, o)) return false; }
      board[to] = board[from]; delete board[from]; return true;
    };
    G.inLine = (a, b) => G.line(a, b).length === G.distance(a, b) + 1 && G.dirs.some(d => { let c = a; for (let i = 0; i < 64; i++) { if (c === b) return true; c = G.step(c, d); if (!G.has(c)) return false; } return false; });
    return G;
  }

  function square(w, h, o = {}) {
    const dirs = o.diagonal ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const G = { type: 'square', w, h, dirs, key, xy,
      has: c => { if (typeof c !== 'string') return false; const [x, y] = xy(c); return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < w && y < h; },
      cells: () => { const out = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out.push(key(x, y)); return out; },
      distance: (a, b) => { const [ax, ay] = xy(a), [bx, by] = xy(b); const dx = Math.abs(ax - bx), dy = Math.abs(ay - by); return o.diagonal ? Math.max(dx, dy) : dx + dy; },
      line: (a, b) => { const [ax, ay] = xy(a), [bx, by] = xy(b), n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)), out = []; for (let i = 0; i <= n; i++) { const t = n ? i / n : 0; out.push(key(Math.round(ax + (bx - ax) * t), Math.round(ay + (by - ay) * t))); } return [...new Set(out)]; },
      toPixel: (c, size) => { const [x, y] = xy(c); return [(x + 0.5) * size, (y + 0.5) * size]; },
      fromPixel: (px, py, size) => key(Math.floor(px / size), Math.floor(py / size)),
      bounds: size => [w * size, h * size],
    };
    return common(G);
  }
  // axial hexes. o.radius: a hexagon of hexes around 0,0; or o.cols × o.rows (an "odd-r" style rectangle, stored axial)
  function hex(o = {}) {
    const dirs = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
    const pointy = o.orientation !== 'flat';
    let set;
    if (o.radius !== undefined) { set = new Set(); const R = o.radius; for (let q = -R; q <= R; q++) for (let r = Math.max(-R, -q - R); r <= Math.min(R, -q + R); r++) set.add(key(q, r)); }
    else { set = new Set(); for (let row = 0; row < (o.rows || 5); row++) for (let col = 0; col < (o.cols || 5); col++) set.add(key(col - Math.floor(row / 2), row)); }
    if (o.cells) set = new Set(o.cells);
    const list = [...set];
    const cube = c => { const [q, r] = xy(c); return [q, r, -q - r]; };
    const G = { type: 'hex', dirs, key, xy, orientation: pointy ? 'pointy' : 'flat',
      has: c => set.has(c),
      cells: () => list.slice(),
      distance: (a, b) => { const A = cube(a), B = cube(b); return Math.max(Math.abs(A[0] - B[0]), Math.abs(A[1] - B[1]), Math.abs(A[2] - B[2])); },
      line: (a, b) => { const n = G.distance(a, b), A = cube(a), B = cube(b), out = [];
        for (let i = 0; i <= n; i++) { const t = n ? i / n : 0; let [x, y, z] = [0, 1, 2].map(k => A[k] + (B[k] - A[k]) * t + 1e-6); let rx = Math.round(x), ry = Math.round(y), rz = Math.round(z); const dx = Math.abs(rx - x), dy = Math.abs(ry - y), dz = Math.abs(rz - z); if (dx > dy && dx > dz) rx = -ry - rz; else if (dy > dz) ry = -rx - rz; out.push(key(rx, ry)); }
        return out; },
      toPixel: (c, size) => { const [q, r] = xy(c); return pointy ? [size * Math.sqrt(3) * (q + r / 2), size * 1.5 * r] : [size * 1.5 * q, size * Math.sqrt(3) * (r + q / 2)]; },
      fromPixel: (px, py, size) => { let q, r; if (pointy) { q = (Math.sqrt(3) / 3 * px - py / 3) / size; r = (2 / 3 * py) / size; } else { q = (2 / 3 * px) / size; r = (-px / 3 + Math.sqrt(3) / 3 * py) / size; }
        let x = q, z = r, y = -x - z, rx = Math.round(x), ry = Math.round(y), rz = Math.round(z); const dx = Math.abs(rx - x), dy = Math.abs(ry - y), dz = Math.abs(rz - z); if (dx > dy && dx > dz) rx = -ry - rz; else if (dy > dz) ry = -rx - rz; else rz = -rx - ry; return key(rx, rz); },
      corners: (c, size) => { const [cx, cy] = G.toPixel(c, size); return [...Array(6).keys()].map(i => { const a = Math.PI / 180 * (60 * i - (pointy ? 30 : 0)); return [cx + size * Math.cos(a), cy + size * Math.sin(a)]; }); },
    };
    return common(G);
  }
  // a grid from a board component's grid field (SPEC 3.8): { type: 'square', cols, rows } or { type: 'hex', radius }
  const fromBoard = (g = {}) => (g.type === 'hex' ? hex(g) : square(g.cols || 8, g.rows || 8, g));

  TL.grid = { square, hex, fromBoard, key, xy };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.grid;
})(typeof window !== 'undefined' ? window : globalThis);
