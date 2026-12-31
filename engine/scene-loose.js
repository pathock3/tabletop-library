/* =====================================================================
   TL SCENE, LOOSE PIECES (SPEC 3.5; how to: spec/table-layouts.md): pieces that do not sit in a part but lie above the table, and fly from
   one place on it to another: a stack that gets thinner, the row in the middle, a heap in front of a player. Every piece is on the page all
   the time, so it glides, turns over and lands from wherever it is.

     t.loose([group, …], { pace(id, from, to, k) -> { ms, delay, hop }, look })       the layer; give it a place after the parts it lies on
       group: { name, on: the key of the part it lies on, items: [ids], up: true (face up), lay(i, n, box, id) -> { x, y, r, s, z, op } }
         box { w, h, cw, ch }: the size of that part and of a piece. x, y: from the middle of the part to the middle of the piece; r: turned (degrees);
         s: size (1); z: which lies on top; op: 0 when it lies hidden under others. The pieces look as game.table.pieces says (zone: the group's name).
       pace: how a piece goes from one group to another (k: how many went to that part before it, in this move, in the order of the groups): ms, delay (both in ms), hop: false for no little jump
     t.lay.rows(i, n, box, { most, least, gap, turn, up })   a row that closes up, then breaks into more rows (most, least, gap: in card sizes; up: how much higher, in px)
     t.lay.chance(id, k)      a number from 0 to 1 that is always the same for a piece: for a heap that lies untidily, but stays as it lies
     t.within(name, event, margin)      was the touch on the pieces of that group, or just beside them?
     effects (t.fx, cue): { kind: 'flash', at: piece, look, delay }   light from a piece over the whole table (--fx, --fy: where, in the theme's look)
                          { kind: 'burst', at: piece, n, reach: [from, to], look, delay }   sparks out of it (--dx, --dy), reach in px
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {}), S = TL.scene, CLOSE = 1100;
  const chance = (id, k) => { let h = (id * 2654435761 + k * 40503) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  function rows(i, n, box, o = {}) {
    const { w, h, cw, ch } = box, most = cw * (o.most || 1.12), least = cw * (o.least || .52), span = Math.max(0, w - cw - 14);
    const per = r => Math.ceil(n / r), step = r => (per(r) <= 1 ? most : Math.min(most, span / (per(r) - 1))), room = r => (r <= 1 ? Infinity : (h - ch - 40) / (r - 1));
    let r = 1; while (r < 5 && step(r) < least && room(r + 1) >= ch * .42) r++;
    const each = per(r), dx = Math.max(step(r), cw * .16), dy = r > 1 ? Math.min(ch * (o.gap || 1.04), room(r)) : 0;
    const row = Math.floor(i / each), k = Math.min(each, n - row * each), m = i % each - (k - 1) / 2;
    return { x: m * dx, y: (row - (r - 1) / 2) * dy + Math.abs(m) * 1.2 - (o.up || 0), r: k > 1 ? m * (o.turn === undefined ? 1.4 : o.turn) : 0 };
  }
  S.part('loose', (p, c) => ({ attr: ` data-loose="${c.bind(p, 'loose')}"`, inner: p.groups.flatMap(g => g.items.map((x, i) => [String(x), g, i, x])).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([, g, i, x]) => c.piece(x, { name: g.name }, i)).join('') }), (groups, o) => Object.assign({ groups }, o));

  // after every drawing: where each piece lies now (M: what the table remembers of them)
  function place(R, layer, p, M, still) {
    const base = layer.getBoundingClientRect(), news = [], moved = [], count = {}, all = new Map([...layer.children].map(e => [e.dataset.piece, e])); if (!all.size) return;
    const one = layer.firstElementChild, cw = one.offsetWidth, ch = one.offsetHeight; M.groups = {}; M.layer = layer;
    const plan = [];
    for (const g of p.groups) {
      const on = R.querySelector(`[data-key="${g.on}"]`); if (!on) continue;
      const b = on.getBoundingClientRect(), k = layer.offsetWidth / (base.width || 1) || 1, box = { w: b.width * k, h: b.height * k, cw, ch }, ox = (b.left - base.left) * k + box.w / 2, oy = (b.top - base.top) * k + box.h / 2;
      g.items.forEach((id, i) => { const e = all.get(String(id)); if (e) { const q = g.lay(i, g.items.length, box, id); plan.push([e, String(id), g, Object.assign({}, q, { x: ox + q.x, y: oy + q.y })]); } });
    }
    for (const [e, id, g, q] of plan) {
      const m = M.pieces.get(id) || {}, went = m.on !== undefined && m.e === e && m.on !== g.name, how = went ? Object.assign({ ms: 420, delay: 0 }, p.pace && p.pace(id, m.on, g.name, count[g.on] = (count[g.on] === undefined ? -1 : count[g.on]) + 1)) : { ms: 340, delay: 0 };
      if (went && still) { how.ms = 10; how.delay = 0; }
      if (m.e !== e) news.push(e);
      const top = went && !still ? 500 + (q.z || 0) : m.e === e && m.until > Date.now() ? m.top : null;
      Object.assign(m, { e, on: g.name, x: q.x, y: q.y, z: q.z || 0, top }); if (went && !still) { m.until = Date.now() + CLOSE; moved.push([e, m, how]); } M.pieces.set(id, m);
      e._laid = `--delay:${(how.delay / 1000).toFixed(3)}s;--dur:${how.ms / 1000}s;opacity:${q.op === undefined ? 1 : q.op};transform:translate(${(q.x - cw / 2).toFixed(1)}px,${(q.y - ch / 2).toFixed(1)}px) rotate(${(q.r || 0).toFixed(1)}deg) scale(${(q.s || 1).toFixed(3)});z-index:`;
      e._more = g.up ? 'up' : ''; wear(e, m, m.e !== e || news.includes(e));
      const B = M.groups[g.name] = M.groups[g.name] || { l: 1e9, r: -1e9, t: 1e9, b: -1e9 }; B.l = Math.min(B.l, q.x - cw / 2); B.r = Math.max(B.r, q.x + cw / 2); B.t = Math.min(B.t, q.y - ch / 2); B.b = Math.max(B.b, q.y + ch / 2);
    }
    if (news.length) { void layer.offsetWidth; for (const e of news) wear(e, M.pieces.get(e.dataset.piece), false); }          // (a piece that was not here yet is simply there)
    for (const [e, m, how] of moved) if (how.hop !== false) { const i = e.firstElementChild; if (i && i.animate) i.animate([{ scale: 1, translate: '0 0' }, { scale: 1.16, translate: '0 -10px', offset: .35 }, { scale: .97, translate: '0 0', offset: .7 }, { scale: 1, translate: '0 0' }].map(f => Object.assign(f, { easing: 'ease-out' })), { duration: 520, delay: how.delay, fill: 'backwards' }); }
    if (moved.length) setTimeout(() => { for (const [e, m] of moved) if (m.e === e && m.until <= Date.now() + 20) { m.top = null; if (e.isConnected) wear(e, m, false); } }, CLOSE);
  }
  // its place is kept beside what the game says of it (scene.js, morph)
  function wear(e, m, fresh) {
    if (e._base === undefined) e._base = e.getAttribute('style') || '';
    if (m) e._now = e._laid + (m.top === null || m.top === undefined ? m.z : m.top) + (fresh ? ';transition:none' : '');
    e.setAttribute('style', [e._base, e._now].filter(Boolean).join(';')); for (const x of ['up']) e.classList.toggle(x, e._more === x);
    const i = e.querySelector('.t-in'); if (i) i.style.transition = fresh ? 'none' : '';
  }
  const within = (M, name, e, margin) => { const b = M.groups && M.groups[name]; if (!b || !M.layer) return false; if (!e.clientX && !e.clientY) return true; const o = M.layer.getBoundingClientRect(), x = e.clientX - o.left, y = e.clientY - o.top, m = margin || 0; return x >= b.l - m && x <= b.r + m && y >= b.t - m && y <= b.b + m; };

  // light and sparks out of a piece, where it is going to lie
  function effect(f, R, M) {
    const m = M.pieces.get(String(f.at)), doc = R.ownerDocument; if (!m) return;
    const go = () => {
      if (!R.isConnected) return; const W = R.clientWidth, H = R.clientHeight, box = doc.createElement('div'); box.className = 't-sparks'; box.dataset.fx = '1';
      const add = (look, vars) => { const e = doc.createElement('i'); e.className = look; for (const [k, v] of Object.entries(vars)) e.style.setProperty(k, v); box.appendChild(e); };
      if (f.kind === 'flash') add(f.look || 'flash', { '--fx': (m.x / W * 100).toFixed(1) + '%', '--fy': (m.y / H * 100).toFixed(1) + '%' });
      else for (let i = 0; i < (f.n || 18); i++) { const a = chance(i, 31) * Math.PI * 2, d = f.reach[0] + chance(i, 32) * (f.reach[1] - f.reach[0]); add(f.look || 'spark', { left: m.x + 'px', top: m.y + 'px', '--dx': (Math.cos(a) * d).toFixed(0) + 'px', '--dy': (Math.sin(a) * d).toFixed(0) + 'px' }); }
      R.appendChild(box); setTimeout(() => box.remove(), f.ms || 1000);
    };
    if (f.delay) setTimeout(go, f.delay); else go();
  }
  S.loose = { place, within, effect, lay: { rows, chance }, css: `
.t-loose { position: absolute; inset: 0; pointer-events: none; } .t-loose > * { position: absolute; left: 0; top: 0; will-change: transform; transform-origin: 50% 50%; transition: transform var(--dur, .42s) cubic-bezier(.2,.85,.25,1.06) var(--delay, 0s), opacity .25s linear var(--delay, 0s); }
.t-loose > .t-card.flips { perspective: none; } .t-loose > .t-card > .t-in { transform: perspective(700px) rotateY(180deg); transition: transform .42s ease var(--delay, 0s); } .t-loose > .t-card.up > .t-in { transform: perspective(700px) rotateY(0deg); }
.t-sparks { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 7; } .t-sparks > i { position: absolute; }
` };
})(typeof window !== 'undefined' ? window : globalThis);
