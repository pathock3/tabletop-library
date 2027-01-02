/* =====================================================================
   TL PARTS: ready-made kinds of physical piece that any game can use, each with several looks (SPEC 3.9).
   A game never draws its own marker, token, counter, track board, plain card or card back: it asks for one here,
   picks a look and its colours, and gets back components and face drawings that follow SPEC 3.8 (fixed ids,
   counts, real sizes in millimetres, self-contained SVG faces). A new game that needs a new kind of piece, or a new
   look for an old one, adds it here so every later game can use it.

     const P = TL.parts;
     const dmg = P.make('token', { id: 'damage', name: 'Damage', count: 40, look: 'chip', icon: 'burst', fill: '#cf2f2f' });
     const hp  = P.make('counter', { id: 'health', name: 'Health', count: 10, min: 0, max: 11, look: 'dial' });
     const all = P.combine(dmg, hp);            // { components: [...], faces: {...} }: concat into the game's own lists

   Kinds (P.kinds()) and their looks (P.looks(kind)):
     token     a flat piece with an icon, a label or both: marker, status, coin, badge.     looks: disc, chip, cube, badge, tag
     counter   a token that holds a number from min to max (Tabletop Simulator's Counter).  looks: dial, plate
     track     a board with one or more numbered tracks (Health 0-10, rounds 1-4...).       looks: strip, ladder
     card      a card with a title, an optional picture and lines of text.                 looks: portrait, plain, rules, moves
               rules: title band, cost badge (cost), art window (image, or art: an icon), type line (subtitle),
               rules text that wraps and takes the biggest size that fits (text: **bold**, {icon}), corner numbers
               (stats: { bl, br }). TL.parts.textBlock draws the same text box for any look; addIcon adds a keyword icon.
               moves: a card whose die roll picks its move: a strip of tags across the top (strip: [{ text, fill }]),
               the name, health (hp) and level on the left, a square art window on the right (image; crop: [w, h] of
               the first frame of a sprite strip), the ability box (text), and six move cells edge to edge, 6-5-4 down
               the left and 3-2-1 down the right (cells: [{ text, fill }] for the faces 1 to 6; an empty one is pale grey),
               each with its number in a white box in its top-left corner.
   P.draw(kind, look, component, copy, style) draws any look for a game's own component (its own cards).
   and P.back(name, options) makes a card-back drawing for a deck (P.looks('back')).      looks: framed, striped, picture
     (picture: '<svg …>', a drawing that fills the whole card; the game's table can show the same one: pictures, scene.js)

   Options every kind takes:
     id, name, count            as in SPEC 3.8 (count is per variant)
     look                       a look's name, or { name, ...style } to change its style, or a function
                                (component, copy, style) -> the SVG inside the outer tag, for a look of the game's own
     fill, ink, edge, font      colours (ink: text and icon; edge: outlines) and the font family
     icon, label                an icon from P.icons() and/or a short word or number
     byCopy                     [style, ...] or copy -> style: copy k of a piece looks different (each player's colour)
     variants                   [{ id, name, count?, ...style }, ...]: several pieces of the same kind and look
                                (the four status tokens, eight badges); each becomes its own component
   P.addLook(kind, name, draw) adds a look for every game: draw(component, copy, style) -> SVG inner text.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const C = () => TL.components;

  // ---------------- icons: paths in a 24 x 24 box ----------------
  const ICONS = {
    heart: { d: 'M12 21C5 15.5 2 12 2 8.2A4.9 4.9 0 0 1 12 6a4.9 4.9 0 0 1 10 2.2C22 12 19 15.5 12 21Z' },
    star: { d: 'M12 2l2.9 6.6 7.1.7-5.4 4.7 1.6 7-6.2-3.7L5.8 21l1.6-7L2 9.3l7.1-.7Z' },
    burst: { d: 'M12 1l2.4 5.6L20 4l-2.6 5.6L23 12l-5.6 2.4L20 20l-5.6-2.6L12 23l-2.4-5.6L4 20l2.6-5.6L1 12l5.6-2.4L4 4l5.6 2.6Z' },
    drop: { d: 'M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z' },
    bolt: { d: 'M13.5 1L4 14h7l-2 9 11-14h-7.5Z' },
    snowflake: { d: 'M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5', stroke: true },
    plus: { d: 'M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7Z' },
    gem: { d: 'M7 4h10l5 5-10 12L2 9Z' },
    crown: { d: 'M3 18L2 7l6 4 4-7 4 7 6-4-1 11Z' },
    shield: { d: 'M12 2l9 3v6c0 5.5-4 9.5-9 11-5-1.5-9-5.5-9-11V5Z' },
    flame: { d: 'M12 2c1 5 6 7 6 13a6 6 0 0 1-12 0c0-4 3-5 3-9 2 2 2 4 3 5 1-3 0-6 0-9Z' },
    sleep: { d: 'M3 4h8.5v2.2L6.6 12h4.9v2.6H3v-2.2L7.9 6.6H3ZM13 11h8v2.1L16.6 18.5H21V21h-8v-2.1L17.4 13.5H13Z' },
    wind: { d: 'M2 9h11.5a3 3 0 1 0-2.9-3.800M2 13.5h16.5a3 3 0 1 1-2.9 3.800M2 18h8a2.2 2.2 0 1 1-2.1 2.800', stroke: true },
    dot: { d: 'M12 6a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z' },
  };
  const r2 = v => Math.round(v * 100) / 100;
  function icon(name, cx, cy, size, colour) {
    const ic = ICONS[name]; if (!ic) return '';
    const s = size / 24, t = `translate(${r2(cx - size / 2)} ${r2(cy - size / 2)}) scale(${r2(s)})`;
    return ic.stroke ? `<path transform="${t}" d="${ic.d}" fill="none" stroke="${colour}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<path transform="${t}" d="${ic.d}" fill="${colour}"/>`;
  }

  // ---------------- style ----------------
  const DEFAULT = { fill: '#e8e2d0', edge: '#1d1712', font: 'Arial, Helvetica, sans-serif' };
  // dark or light text on a fill (#rgb or #rrggbb), so a label stays readable whatever colour a game picks
  function inkFor(fill) {
    let h = String(fill || '').replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join('');
    if (!/^[0-9a-f]{6}$/i.test(h)) return '#1d1712';
    const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
    return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? '#1d1712' : '#ffffff';
  }
  // the style of copy k: the look's own style, then the piece's, then byCopy's for that copy
  function styleOf(c, copy) {
    const p = c.part, by = p.byCopy, extra = typeof by === 'function' ? by(copy) : Array.isArray(by) && by.length ? by[(copy - 1) % by.length] : null;
    const s = Object.assign({}, DEFAULT, p.style, extra || {});
    if (!s.ink) s.ink = inkFor(s.fill);
    return s;
  }
  const txt = (s, x, y, size, t, o = '') => `<text x="${r2(x)}" y="${r2(y)}" font-family="${C().xml(s.font)}" font-size="${r2(size)}" text-anchor="middle" fill="${s.ink}"${o}>${C().xml(t)}</text>`;
  // fit a word into a width: a rough size for Arial (an average letter is about 0.58 of the size)
  const fit = (t, w, max) => Math.min(max, w / Math.max(1, String(t).length * 0.58));

  // ---------------- rules text ----------------
  // A block of rules text that wraps to its box and takes the largest size that fits (never below o.min), so the words
  // stay as big as the card allows. In the text: **bold** words, {icon} for an inline icon (TL.parts.icons(), or a
  // game's own with addIcon), and a new line for a new paragraph. o: { max, min, align: 'left' | 'center', lineGap }
  const W_CHAR = 0.56;                                          // an average letter in Arial is about 0.56 of the size
  function tokens(text) {
    const out = [];
    for (const para of String(text || '').split('\n')) {
      if (out.length) out.push({ br: true });
      let bold = false;
      for (const part of para.split(/(\*\*|\{[a-z0-9-]+\})/)) {
        if (part === '**') { bold = !bold; continue; }
        const m = /^\{([a-z0-9-]+)\}$/.exec(part);
        if (m && ICONS[m[1]]) { out.push({ icon: m[1] }); continue; }
        for (const w of part.split(/(\s+)/)) if (w && !/^\s+$/.test(w)) out.push({ word: w, bold }); else if (w) out.push({ space: true });
      }
    }
    return out;
  }
  function layoutText(toks, size, w, gap) {
    const lines = [[]]; let x = 0;
    const width = t => (t.icon ? size * 1.05 : t.word.length * size * W_CHAR * (t.bold ? 1.08 : 1));
    for (const t of toks) {
      if (t.br) { lines.push([]); x = 0; continue; }
      if (t.space) { if (x > 0) x += size * 0.28; continue; }
      const tw = width(t);
      if (x > 0 && x + tw > w) { lines.push([]); x = 0; }
      lines[lines.length - 1].push(Object.assign({ x, w: tw }, t)); x += tw;
    }
    return { lines, height: lines.length * size * gap };
  }
  function textBlock(s, text, x, y, w, h, o = {}) {
    const toks = tokens(text), gap = o.lineGap || 1.22, min = o.min || 2.4;
    let size = o.max || 5, L = layoutText(toks, size, w, gap);
    while (size > min && L.height > h) { size = Math.max(min, size - 0.2); L = layoutText(toks, size, w, gap); }
    let out = '';
    const top = y + Math.max(0, (h - L.height) / 2) + size * 0.85;
    L.lines.forEach((line, i) => {
      const lw = line.length ? line[line.length - 1].x + line[line.length - 1].w : 0, dx = o.align === 'left' ? 0 : (w - lw) / 2, ly = top + i * size * gap;
      for (const t of line) {
        if (t.icon) out += icon(t.icon, x + dx + t.x + t.w / 2, ly - size * 0.33, size * 1.0, s.ink);
        else out += `<text x="${r2(x + dx + t.x)}" y="${r2(ly)}" font-family="${C().xml(s.font)}" font-size="${r2(size)}" fill="${s.ink}"${t.bold ? ' font-weight="800"' : ''}>${C().xml(t.word)}</text>`;
      }
    });
    return out;
  }
  function addIcon(name, d, o = {}) { if (!/^[a-z0-9-]+$/.test(name)) throw new Error('TL.parts: an icon name is lowercase letters, digits and dashes'); ICONS[name] = { d, stroke: !!o.stroke }; }

  // ---------------- kinds and looks ----------------
  const KINDS = {};
  function addLook(kind, name, draw) {
    if (!KINDS[kind]) throw new Error('TL.parts: no kind ' + kind);
    if (typeof draw !== 'function') throw new Error('TL.parts: a look is a drawing function');
    KINDS[kind].looks[name] = draw;
  }

  // token: a round, square or badge-shaped flat piece with an icon and/or a label
  const centre = (s, c, W, H, k = 0.55) => {
    const [cx, cy] = [W / 2, H / 2];
    if (s.icon && s.label !== undefined && s.label !== '') return icon(s.icon, cx, cy - H * 0.1, Math.min(W, H) * k * 0.75, s.ink) + txt(s, cx, cy + H * 0.3, fit(s.label, W * 0.7, H * 0.22), s.label, ' font-weight="800"');
    if (s.icon) return icon(s.icon, cx, cy, Math.min(W, H) * k, s.ink);
    if (s.label !== undefined && s.label !== '') { const fs = fit(s.label, W * 0.72, H * 0.42); return txt(s, cx, cy + fs * 0.36, fs, s.label, ' font-weight="900"'); }
    return '';
  };
  KINDS.token = {
    kind: 'token', size: [20, 20],
    shapeOf: look => ({ disc: 'circle', chip: 'circle', cube: 'rounded', badge: 'custom', tag: 'rounded' }[look] || 'circle'),
    looks: {
      disc: (c, copy, s) => { const [W] = C().sizeOf(c), R = W / 2;
        return `<circle cx="${R}" cy="${R}" r="${r2(R - 0.4)}" fill="${s.fill}" stroke="${s.edge}" stroke-width=".8"/><circle cx="${R}" cy="${R}" r="${r2(R * 0.8)}" fill="none" stroke="${s.ink}" stroke-opacity=".35" stroke-width=".5"/>` + centre(s, c, W, W); },
      chip: (c, copy, s) => { const [W] = C().sizeOf(c), R = W / 2, notch = Array.from({ length: 8 }, (_, i) =>
          `<rect x="${r2(R - W * 0.06)}" y="0.6" width="${r2(W * 0.12)}" height="${r2(W * 0.14)}" fill="${s.stripe || '#ffffff'}" transform="rotate(${i * 45} ${R} ${R})"/>`).join('');
        return `<circle cx="${R}" cy="${R}" r="${r2(R - 0.4)}" fill="${s.fill}" stroke="${s.edge}" stroke-width=".8"/>${notch}<circle cx="${R}" cy="${R}" r="${r2(R * 0.66)}" fill="${s.fill}" stroke="${s.stripe || '#ffffff'}" stroke-width=".7"/>` + centre(s, c, W, W, 0.42); },
      cube: (c, copy, s) => { const [W, H] = C().sizeOf(c);
        return `<rect x=".4" y=".4" width="${r2(W - 0.8)}" height="${r2(H - 0.8)}" rx="${r2(W * 0.14)}" fill="${s.fill}" stroke="${s.edge}" stroke-width=".8"/><rect x="${r2(W * 0.12)}" y="${r2(H * 0.12)}" width="${r2(W * 0.76)}" height="${r2(H * 0.76)}" rx="${r2(W * 0.08)}" fill="#ffffff" fill-opacity=".18"/>` + centre(s, c, W, H); },
      badge: (c, copy, s) => { const [W, H] = C().sizeOf(c), k = W / 24;
        return `<path transform="scale(${r2(k)} ${r2(H / 24)})" d="${ICONS.shield.d}" fill="${s.fill}" stroke="${s.edge}" stroke-width="${r2(0.8 / k)}"/><path transform="translate(${r2(W * 0.12)} ${r2(H * 0.1)}) scale(${r2(k * 0.76)} ${r2(H / 24 * 0.76)})" d="${ICONS.shield.d}" fill="none" stroke="${s.ink}" stroke-opacity=".5" stroke-width="${r2(0.6 / k)}"/>` + centre(s, c, W, H * 0.92, 0.45); },
      tag: (c, copy, s) => { const [W, H] = C().sizeOf(c);
        let g = `<rect x=".4" y=".4" width="${r2(W - 0.8)}" height="${r2(H - 0.8)}" rx="${r2(Math.min(W, H) * 0.2)}" fill="${s.fill}" stroke="${s.edge}" stroke-width=".8"/>`;
        if (s.icon) g += icon(s.icon, W / 2, H * 0.42, Math.min(W, H) * 0.5, s.ink);
        if (s.label !== undefined && s.label !== '') g += txt(s, W / 2, s.icon ? H * 0.86 : H / 2 + H * 0.12, fit(s.label, W * 0.84, s.icon ? H * 0.2 : H * 0.34), s.label, ' font-weight="800"');
        return g; },
    },
    fields: o => ({ icon: o.icon, label: o.label }),
  };

  // counter: a number from min to max, set by hand (Tabletop Simulator has a Counter object for this)
  KINDS.counter = {
    kind: 'token', size: [26, 26],
    shapeOf: look => (look === 'plate' ? 'rounded' : 'circle'),
    looks: {
      dial: (c, copy, s) => { const [W] = C().sizeOf(c), R = W / 2, { min, max } = c.counter, n = max - min + 1;
        let g = `<circle cx="${R}" cy="${R}" r="${r2(R - 0.4)}" fill="${s.fill}" stroke="${s.edge}" stroke-width=".8"/>`;
        for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + 2 * Math.PI * i / n, fs = Math.min(W * 0.11, W * 2.2 / n);
          g += txt(s, R + Math.cos(a) * R * 0.76, R + Math.sin(a) * R * 0.76 + fs * 0.36, fs, String(min + i), ' font-weight="700"'); }
        g += `<circle cx="${R}" cy="${R}" r="${r2(R * 0.5)}" fill="#ffffff" fill-opacity=".25" stroke="${s.edge}" stroke-width=".5"/>`;
        return g + (s.icon ? icon(s.icon, R, R, W * 0.32, s.ink) : txt(s, R, R + W * 0.04, fit(s.label || c.name, W * 0.42, W * 0.12), s.label || c.name, ' font-weight="800"')); },
      plate: (c, copy, s) => { const [W, H] = C().sizeOf(c);
        return `<rect x=".4" y=".4" width="${r2(W - 0.8)}" height="${r2(H - 0.8)}" rx="${r2(H * 0.18)}" fill="${s.fill}" stroke="${s.edge}" stroke-width=".8"/>` +
          (s.icon ? icon(s.icon, W / 2, H * 0.34, H * 0.36, s.ink) : txt(s, W / 2, H * 0.4, fit(s.label || c.name, W * 0.8, H * 0.22), s.label || c.name, ' font-weight="800"')) +
          txt(s, W / 2, H * 0.8, H * 0.2, c.counter.min + ' to ' + c.counter.max); },
    },
    fields: o => {
      if (!Number.isInteger(o.min) || !Number.isInteger(o.max) || o.max <= o.min) throw new Error('TL.parts counter ' + o.id + ': needs whole numbers min < max');
      const start = o.start === undefined ? o.min : o.start;
      if (!Number.isInteger(start) || start < o.min || start > o.max) throw new Error('TL.parts counter ' + o.id + ': start must be between min and max');
      return { counter: { min: o.min, max: o.max, start }, icon: o.icon, label: o.label };
    },
  };

  // track: a board of numbered spaces, one row (strip) or column (ladder) per track. Markers sit on the spaces.
  //   tracks: [{ id, name, from, to, start?, labels? (one per space, under the number), icon? }]
  const trackGeom = (c, look) => {
    const sp = c.space, gap = sp * 0.25, head = c.tracks.some(t => t.name) ? sp * 2.6 : 0, n = Math.max(...c.tracks.map(t => t.to - t.from + 1)), rows = c.tracks.length, m = 4;
    return look === 'ladder'
      ? { W: m * 2 + rows * sp + (rows - 1) * gap * 2, H: m * 2 + head * 0.45 + n * sp, sp, gap, head: head * 0.45, m, ladder: true }
      : { W: m * 2 + head + n * sp, H: m * 2 + rows * sp + (rows - 1) * gap, sp, gap, head, m, ladder: false };
  };
  // where the space for value v of a track is, in millimetres from the board's top-left corner (its centre)
  function spaceAt(c, trackId, v) {
    const g = trackGeom(c, c.part.look), i = c.tracks.findIndex(t => t.id === trackId), t = c.tracks[i];
    if (!t || v < t.from || v > t.to) return null;
    const k = v - t.from;
    return g.ladder ? [r2(g.m + i * (g.sp + g.gap * 2) + g.sp / 2), r2(g.H - g.m - k * g.sp - g.sp / 2)]
      : [r2(g.m + g.head + k * g.sp + g.sp / 2), r2(g.m + i * (g.sp + g.gap) + g.sp / 2)];
  }
  const trackDraw = (c, copy, s) => {
    const [W, H] = C().sizeOf(c), g = trackGeom(c, c.part.look);
    let out = `<rect x=".4" y=".4" width="${r2(W - 0.8)}" height="${r2(H - 0.8)}" rx="3" fill="${s.fill}" stroke="${s.edge}" stroke-width=".8"/>`;
    c.tracks.forEach((t, i) => {
      const spaceFill = t.fill || s.space || '#ffffff', spaceInk = inkFor(spaceFill);
      if (t.name) {
        if (g.ladder) out += txt(s, g.m + i * (g.sp + g.gap * 2) + g.sp / 2, g.m + g.head * 0.7, fit(t.name, g.sp + g.gap * 1.6, g.head * 0.5), t.name, ' font-weight="800"');
        else out += (t.icon ? icon(t.icon, g.m + g.sp * 0.4, g.m + i * (g.sp + g.gap) + g.sp / 2, g.sp * 0.6, s.ink) : '') +
          `<text x="${r2(g.m + (t.icon ? g.sp * 0.85 : 0))}" y="${r2(g.m + i * (g.sp + g.gap) + g.sp / 2 + g.sp * 0.12)}" font-family="${C().xml(s.font)}" font-size="${r2(fit(t.name, g.head - g.sp * (t.icon ? 0.95 : 0.1), g.sp * 0.34))}" font-weight="800" fill="${s.ink}">${C().xml(t.name)}</text>`;
      }
      for (let v = t.from; v <= t.to; v++) {
        const [x, y] = spaceAt(c, t.id, v), h = g.sp / 2 - 0.5, star = v === t.start;
        out += `<rect x="${r2(x - h)}" y="${r2(y - h)}" width="${r2(h * 2)}" height="${r2(h * 2)}" rx="${r2(g.sp * 0.12)}" fill="${spaceFill}" stroke="${s.edge}" stroke-width="${star ? 1 : 0.5}"/>`;
        if (star) out += icon('star', x + h * 0.62, y - h * 0.62, g.sp * 0.3, s.edge);
        const lab = t.labels && t.labels[v - t.from];
        out += txt({ font: s.font, ink: spaceInk }, x, y + (lab ? -g.sp * 0.02 : g.sp * 0.14), g.sp * (lab ? 0.36 : 0.42), String(v), ' font-weight="900"');
        if (lab) out += txt({ font: s.font, ink: spaceInk }, x, y + g.sp * 0.34, fit(lab, g.sp * 0.9, g.sp * 0.2), lab);
      }
    });
    if (s.title) out += txt(s, W / 2, H - 1.2, Math.min(3, g.m * 0.7), s.title, ' font-weight="700"');
    return out;
  };
  KINDS.track = {
    kind: 'board', size: null,
    looks: { strip: trackDraw, ladder: trackDraw },
    fields: o => {
      if (!Array.isArray(o.tracks) || !o.tracks.length) throw new Error('TL.parts track ' + o.id + ': needs tracks');
      const tracks = o.tracks.map(t => {
        if (!t || !C().ID.test(String(t.id))) throw new Error('TL.parts track ' + o.id + ': each track needs an id');
        if (!Number.isInteger(t.from) || !Number.isInteger(t.to) || t.to < t.from) throw new Error('TL.parts track ' + o.id + '/' + t.id + ': from and to must be whole numbers, from <= to');
        if (t.labels && t.labels.length !== t.to - t.from + 1) throw new Error('TL.parts track ' + o.id + '/' + t.id + ': one label per space');
        return Object.assign({}, t);
      });
      return { tracks, space: o.space || 12 };
    },
    sizeFor: (c, look) => { const g = trackGeom(c, look); return [r2(g.W), r2(g.H)]; },
  };

  // card: a title, an optional picture (a data: image), and lines of text. For cards whose look isn't the game's own:
  // trainer cards, rule cards, reference cards.
  const lines = (s, list, x, y, w, size) => (list || []).map((l, i) => `<text x="${r2(x)}" y="${r2(y + i * size * 1.3)}" font-family="${C().xml(s.font)}" font-size="${r2(Math.min(size, fit(l, w, size)))}" fill="${s.ink}">${C().xml(l)}</text>`).join('');
  const picture = (img, x, y, w, h) => (img ? `<image x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" preserveAspectRatio="xMidYMid meet" image-rendering="pixelated" href="${C().xml(img)}"/>` : '');
  KINDS.card = {
    kind: 'card', size: 'poker',
    looks: {
      portrait: (c, copy, s) => { const [W, H] = C().sizeOf(c);
        return `<rect x=".6" y=".6" width="${r2(W - 1.2)}" height="${r2(H - 1.2)}" rx="3.5" fill="${s.fill}" stroke="${s.edge}" stroke-width="1.2"/>` +
          txt(s, W / 2, 9, fit(c.title, W - 10, 5.5), c.title, ' font-weight="900"') + (c.subtitle ? txt(s, W / 2, 13.5, fit(c.subtitle, W - 10, 3), c.subtitle) : '') +
          `<rect x="5" y="16" width="${r2(W - 10)}" height="${r2(H * 0.42)}" rx="2" fill="${s.panel || '#ffffff'}" fill-opacity=".8"/>` + picture(c.image, 7, 17, W - 14, H * 0.42 - 2) +
          lines(s, c.lines, 6, 16 + H * 0.42 + 6, W - 12, 3.3); },
      // a card whose rules are its words: title band, cost badge, art window, type line, rules text that fits, corner numbers
      rules: (c, copy, s) => { const [W, H] = C().sizeOf(c), band = s.band || s.edge, bandInk = inkFor(band), artH = H * 0.36;
        let g = `<rect x=".6" y=".6" width="${r2(W - 1.2)}" height="${r2(H - 1.2)}" rx="3.5" fill="${s.fill}" stroke="${s.edge}" stroke-width="1.2"/>`;
        g += `<rect x="3" y="3" width="${r2(W - 6)}" height="11" rx="2" fill="${band}"/>` + txt({ font: s.font, ink: bandInk }, W / 2, 10.6, fit(c.title, W - (c.cost !== undefined ? 22 : 10), 5.6), c.title, ' font-weight="900"');
        if (c.cost !== undefined) g += `<circle cx="9" cy="8.5" r="6.2" fill="${s.accent || '#ffd23f'}" stroke="${s.edge}" stroke-width=".8"/>` + txt({ font: s.font, ink: inkFor(s.accent || '#ffd23f') }, 9, 10.6, 6, String(c.cost), ' font-weight="900"');
        g += `<rect x="5" y="16" width="${r2(W - 10)}" height="${r2(artH)}" rx="2" fill="${s.panel || '#ffffff'}" fill-opacity=".85"/>`;
        g += c.image ? picture(c.image, 6, 17, W - 12, artH - 2) : c.art ? icon(c.art, W / 2, 16 + artH / 2, artH * 0.7, s.artInk || band) : '';
        const typeY = 16 + artH + 4.6;
        if (c.subtitle) g += txt(s, W / 2, typeY, fit(c.subtitle, W - 12, 3.4), c.subtitle, ' font-style="italic" font-weight="700"');
        const boxY = typeY + 2, boxH = H - boxY - (c.stats ? 11 : 5);
        g += `<rect x="4" y="${r2(boxY)}" width="${r2(W - 8)}" height="${r2(boxH)}" rx="2" fill="#ffffff" fill-opacity=".55"/>`;
        g += textBlock(s, c.text || (c.lines || []).join('\n'), 6, boxY + 1, W - 12, boxH - 2, { max: s.textMax || 5.2, min: 2.6 });
        if (c.stats) for (const [k, v] of Object.entries(c.stats)) { const x = k[1] === 'l' ? 8.5 : W - 8.5, y = H - 5.8;
          g += `<circle cx="${x}" cy="${r2(y)}" r="5.2" fill="${band}" stroke="${s.edge}" stroke-width=".7"/>` + txt({ font: s.font, ink: bandInk }, x, y + 2, 5.6, String(v), ' font-weight="900"'); }
        return g; },
      // a die-face card: the roll picks one of six moves (Pokémon Roll's owner-approved design, for any dice-and-cards game)
      moves: (c, copy, s) => { const [W, H] = C().sizeOf(c), ink = s.ink || '#14110f';
        const bg = s.fill || '#f4efe3', edge = s.edge || '#14110f';
        let g = `<rect x=".6" y=".6" width="${r2(W - 1.2)}" height="${r2(H - 1.2)}" rx="3.2" fill="${bg}" stroke="${edge}" stroke-width="1.2"/>`;
        const strip = c.strip || [], sh = 6.4, sw = W - 4; let sx = 2;
        const weights = strip.map((t, i) => (strip.length === 2 ? (i ? .6 : .4) : 1 / strip.length));
        strip.forEach((t, i) => { const w = sw * weights[i]; g += `<rect x="${r2(sx)}" y="2" width="${r2(w)}" height="${sh}" rx="${i === 0 ? 1.6 : 0}" fill="${t.fill || edge}"/>` + txt({ font: s.font, ink: inkFor(t.fill || edge) }, sx + w / 2, 6.6, fit(t.text, w - 2, 3.4), t.text, ' font-weight="800"'); sx += w; });
        const top = 2 + sh, half = (H - top) * 0.5, art = Math.min(half - 2, W * 0.52), ax = W - 2 - art;
        g += `<rect x="2" y="${r2(top)}" width="${r2(W - 4)}" height="${r2(half)}" fill="${s.band || '#dcd3c0'}"/>`;
        if (c.image) {
          const [fw, fh] = c.crop || [null, null];
          g += fw ? `<svg x="${r2(ax)}" y="${r2(top + 1)}" width="${r2(art)}" height="${r2(art)}" viewBox="0 0 ${fw} ${fh}" preserveAspectRatio="xMidYMid meet"><image width="${c.crop[2] || fw}" height="${fh}" image-rendering="pixelated" href="${C().xml(c.image)}"/></svg>` : picture(c.image, ax, top + 1, art, art);
        }
        const lw = ax - 4;
        g += txt({ font: s.font, ink }, 3.5, top + 7, fit(c.title, lw, 6), c.title, ' font-weight="900" text-anchor="start"').replace('text-anchor="middle"', '');
        if (c.hp !== undefined) g += `<text x="3.5" y="${r2(top + 15)}" font-family="${C().xml(s.font)}" font-size="6.4" font-weight="900" fill="#c62828">♥ ${C().xml(String(c.hp))}</text>`;
        if (c.level !== undefined) g += `<text x="3.5" y="${r2(top + 21)}" font-family="${C().xml(s.font)}" font-size="3.4" font-weight="700" fill="${ink}">Lv ${C().xml(String(c.level))}</text>`;
        const abY = top + art + 2, cellsY = top + half, abH = Math.max(0, cellsY - abY - 0.6);
        if (c.text && abH > 3) { g += `<rect x="3" y="${r2(abY)}" width="${r2(W - 6)}" height="${r2(abH)}" rx="1.4" fill="#ffffff" fill-opacity=".8"/>`; g += textBlock(Object.assign({}, s, { ink }), c.text, 4, abY + 0.4, W - 8, abH - 0.8, { max: 3.4, min: 1.8 }); }
        const cw = (W - 4) / 2, ch = (H - 2 - cellsY) / 3, cells = c.cells || [];
        [[6, 0, 0], [5, 0, 1], [4, 0, 2], [3, 1, 0], [2, 1, 1], [1, 1, 2]].forEach(([n, cx, cy]) => {
          const cell = cells[n - 1] || {}, x = 2 + cx * cw, y = cellsY + cy * ch, empty = !cell.text, fill = empty ? '#e4e1da' : cell.fill || '#ffffff';
          g += `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(cw)}" height="${r2(ch)}" fill="${fill}" stroke="${edge}" stroke-width=".35"/>`;
          g += `<rect x="${r2(x + .5)}" y="${r2(y + .5)}" width="${r2(ch * .5)}" height="${r2(ch * .5)}" rx=".6" fill="#ffffff" stroke="${edge}" stroke-width=".3"/>` + txt({ font: s.font, ink: '#14110f' }, x + .5 + ch * .25, y + .5 + ch * .38, ch * .38, String(n), ' font-weight="900"');
          if (!empty) g += textBlock({ font: s.font, ink: cell.ink || inkFor(fill) }, cell.text, x + ch * .5 + 1, y + .6, cw - ch * .5 - 1.6, ch - 1.2, { max: 3.6, min: 1.6 });
        });
        return g; },
      plain: (c, copy, s) => { const [W, H] = C().sizeOf(c);
        return `<rect x=".6" y=".6" width="${r2(W - 1.2)}" height="${r2(H - 1.2)}" rx="3.5" fill="${s.fill}" stroke="${s.edge}" stroke-width="1.2"/>` +
          `<rect x="3" y="3" width="${r2(W - 6)}" height="12" rx="2" fill="${s.band || s.edge}"/>` + txt({ font: s.font, ink: inkFor(s.band || s.edge) }, W / 2, 11, fit(c.title, W - 10, 5.5), c.title, ' font-weight="900"') +
          (c.subtitle ? txt(s, W / 2, 21, fit(c.subtitle, W - 10, 3.2), c.subtitle, ' font-style="italic"') : '') + picture(c.image, W - 21, 24, 16, 16) +
          lines(s, c.lines, 6, c.image ? 46 : 30, W - 12, 3.5); },
    },
    fields: o => {
      if (typeof o.deck !== 'string') throw new Error('TL.parts card ' + o.id + ': needs a deck');
      if (typeof o.back !== 'string') throw new Error('TL.parts card ' + o.id + ': needs back (the name of a drawing, e.g. one from TL.parts.back)');
      if (o.image !== undefined && !/^data:image\//.test(o.image)) throw new Error('TL.parts card ' + o.id + ': image must be a data: image, so the drawing stands on its own');
      if (o.art !== undefined && !ICONS[o.art]) throw new Error('TL.parts card ' + o.id + ': art "' + o.art + '" is not an icon (' + Object.keys(ICONS).join(', ') + ')');
      const out = { deck: o.deck, back: o.back, title: o.title || o.name, subtitle: o.subtitle, image: o.image, lines: o.lines || [] };
      if (o.text !== undefined) out.text = o.text; if (o.cost !== undefined) out.cost = o.cost; if (o.art !== undefined) out.art = o.art;
      if (o.stats !== undefined) { for (const k of Object.keys(o.stats)) if (!['bl', 'br'].includes(k)) throw new Error('TL.parts card ' + o.id + ': stats go in the bottom corners, bl and br'); out.stats = Object.assign({}, o.stats); }
      return out;
    },
  };

  // ---------------- making pieces ----------------
  function lookOf(kind, look) {
    const K = KINDS[kind], first = Object.keys(K.looks)[0];
    if (typeof look === 'function') return { name: 'own', draw: look, style: {} };
    const name = look === undefined ? first : typeof look === 'string' ? look : look.name || first;
    if (!K.looks[name]) throw new Error('TL.parts ' + kind + ': no look "' + name + '" (looks: ' + Object.keys(K.looks).join(', ') + ')');
    const style = typeof look === 'object' ? Object.assign({}, look) : {}; delete style.name;
    return { name, draw: K.looks[name], style };
  }
  const STYLE_KEYS = ['fill', 'ink', 'edge', 'font', 'icon', 'label', 'stripe', 'space', 'panel', 'band', 'title', 'accent', 'artInk', 'textMax'];
  const pick = (o, keys) => { const out = {}; for (const k of keys) if (o[k] !== undefined) out[k] = o[k]; return out; };

  // make(kind, options) -> { components, faces }. Each variant (or the piece itself) is one component.
  function make(kind, o) {
    const K = KINDS[kind];
    if (!K) throw new Error('TL.parts: no kind "' + kind + '" (kinds: ' + Object.keys(KINDS).join(', ') + ')');
    if (!o || !C().ID.test(String(o.id))) throw new Error('TL.parts ' + kind + ': needs an id (lowercase letters, digits and dashes)');
    const L = lookOf(kind, o.look), list = o.variants || [{}];
    const components = [], faces = {};
    for (const v of list) {
      const opts = Object.assign({}, o, v, { id: v.id || o.id, name: v.name || o.name });
      delete opts.variants;
      const fields = K.fields(opts);
      const c = Object.assign({ id: opts.id, kind: K.kind, name: opts.name, count: opts.count === undefined ? 1 : opts.count }, fields);
      c.part = { kind, look: L.name, style: Object.assign({}, L.style, pick(opts, STYLE_KEYS), fields.icon !== undefined ? { icon: fields.icon } : {}, fields.label !== undefined ? { label: fields.label } : {}), byCopy: opts.byCopy };
      c.size = opts.size || (K.sizeFor ? K.sizeFor(c, L.name) : K.size);
      if (K.shapeOf) c.shape = K.shapeOf(L.name);
      const face = c.id + '-face';
      c.face = face;
      faces[face] = (comp, copy = 1) => C().svg(comp, L.draw(comp, copy, styleOf(comp, copy)));
      if (K.kind === 'token' && c.back === undefined) c.back = face;          // a token shows the same on both sides unless the game names a back
      if (opts.back && K.kind !== 'card') c.back = opts.back;
      components.push(c);
    }
    return { components, faces };
  }

  // make several and put them together; two drawings with one name is a mistake
  function combine(...sets) {
    const out = { components: [], faces: {} };
    for (const s of sets) {
      out.components.push(...s.components);
      for (const [k, f] of Object.entries(s.faces || {})) { if (k in out.faces) throw new Error('TL.parts: two drawings are called ' + k); out.faces[k] = f; }
    }
    return out;
  }

  // ---------------- card backs ----------------
  const BACKS = {
    framed: (c, s) => { const [W, H] = C().sizeOf(c), R = Math.min(W, H) * 0.26;
      return `<rect x=".6" y=".6" width="${r2(W - 1.2)}" height="${r2(H - 1.2)}" rx="3.5" fill="${s.fill}" stroke="${s.edge}" stroke-width="1.2"/>` +
        `<rect x="4" y="4" width="${r2(W - 8)}" height="${r2(H - 8)}" rx="2.5" fill="none" stroke="${s.accent}" stroke-width="1"/>` +
        `<circle cx="${r2(W / 2)}" cy="${r2(H * 0.42)}" r="${r2(R)}" fill="${s.accent}" stroke="${s.edge}" stroke-width=".8"/>` + icon(s.icon || 'star', W / 2, H * 0.42, R * 1.2, s.fill) +
        txt(Object.assign({}, s, { ink: s.ink || inkFor(s.fill) }), W / 2, H * 0.76, fit(s.title || '', W - 12, 6), s.title || '', ' font-weight="900"') +
        (s.subtitle ? txt(Object.assign({}, s, { ink: s.ink || inkFor(s.fill) }), W / 2, H * 0.76 + 6, fit(s.subtitle, W - 12, 3.4), s.subtitle) : ''); },
    striped: (c, s) => { const [W, H] = C().sizeOf(c), n = Math.ceil((W + H) / 6);
      let stripes = ''; for (let i = 0; i < n; i++) stripes += `<path d="M${r2(i * 6 - H)} ${H}L${r2(i * 6)} 0" stroke="${s.accent}" stroke-width="2" stroke-opacity=".55"/>`;
      const id = 'clip-' + String(s.title || 'back').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      return `<defs><clipPath id="${id}"><rect x=".6" y=".6" width="${r2(W - 1.2)}" height="${r2(H - 1.2)}" rx="3.5"/></clipPath></defs>` +
        `<rect x=".6" y=".6" width="${r2(W - 1.2)}" height="${r2(H - 1.2)}" rx="3.5" fill="${s.fill}"/><g clip-path="url(#${id})">${stripes}</g>` +
        `<rect x="3" y="${r2(H / 2 - 8)}" width="${r2(W - 6)}" height="16" rx="2" fill="${s.edge}"/>` + txt({ font: s.font, ink: inkFor(s.edge) }, W / 2, H / 2 + 2, fit(s.title || '', W - 12, 6), s.title || '', ' font-weight="900"') +
        `<rect x=".6" y=".6" width="${r2(W - 1.2)}" height="${r2(H - 1.2)}" rx="3.5" fill="none" stroke="${s.edge}" stroke-width="1.2"/>`; },
    picture: (c, s) => { const [W, H] = C().sizeOf(c), open = /^\s*<svg\b[^>]*>/.exec(s.picture || ''), box = open && /\bviewBox="([^"]+)"/.exec(open[0]);
      if (!box) throw new Error('TL.parts back: the look "picture" needs picture, an <svg> with a viewBox');
      return `<svg x="0" y="0" width="${W}" height="${H}" viewBox="${box[1]}" preserveAspectRatio="none">` + s.picture.slice(open[0].length); },
  };
  // back(name, { look, fill, accent, edge, title, subtitle, icon, picture }) -> { components: [], faces: { [name]: drawing } }, for combine()
  function back(name, o = {}) {
    const look = o.look || 'framed', draw = typeof look === 'function' ? look : BACKS[look];
    if (!draw) throw new Error('TL.parts back ' + name + ': no look "' + look + '" (looks: ' + Object.keys(BACKS).join(', ') + ')');
    const s = Object.assign({}, DEFAULT, { accent: '#ffd23f' }, o);
    return { components: [], faces: { [name]: c => C().svg(c, draw(c, s)) } };
  }
  function addBackLook(name, draw) { if (typeof draw !== 'function') throw new Error('TL.parts: a look is a drawing function'); BACKS[name] = draw; }

  // Box art from the game's own definition: its title, tagline and player count over a fan of its own card faces
  // (or its other pieces), on its theme's colours. The new-game screen uses it when a game has no art of its own, and
  // the Tabletop Simulator export uses it as the save's picture.  TL.parts.boxArt(Game, { width: 600 }) -> SVG
  const THEMES = { felt: ['#2f8a52', '#0f3a21'], wood: ['#8a5a33', '#4b2d16'], sand: ['#e7cf9a', '#a8864a'], slate: ['#46505e', '#171b21'], night: ['#2a2350', '#09071a'] };
  function boxArt(def, o = {}) {
    const W = o.width || 600, H = Math.round(W * 0.62), [c1, c2] = THEMES[def.theme] || THEMES.felt;
    const comps = (def.components || []).filter(c => c.face && def.faces && def.faces[c.face] && c.kind !== 'die');
    const cards = comps.filter(c => c.kind === 'card'), pick = (cards.length >= 3 ? [cards[Math.floor(cards.length / 3)], cards[Math.floor(cards.length / 2)], cards[cards.length - 1]] : comps.slice(0, 3));
    const href = c => { try { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(def.faces[c.face](c, 1)); } catch (e) { return null; } };
    const ch = H * 0.62, fan = pick.map((c, i) => { const [w, h] = C().sizeOf(c) || [63, 88], k = ch / h, cw = w * k, u = href(c); if (!u) return ''; const a = (i - (pick.length - 1) / 2) * 12, cx = W * 0.72 + (i - (pick.length - 1) / 2) * cw * 0.42;
      return `<g transform="rotate(${a} ${cx} ${H * 0.95})"><rect x="${cx - cw / 2 + 4}" y="${H * 0.22 + 6}" width="${cw}" height="${ch}" rx="10" fill="#000" opacity=".35"/><image href="${xmlEsc(u)}" x="${cx - cw / 2}" y="${H * 0.22}" width="${cw}" height="${ch}" preserveAspectRatio="xMidYMid meet"/></g>`; }).join('');
    const title = String(def.title || def.id || ''), size = Math.max(28, Math.min(64, (W * 0.5) / Math.max(4, title.length) * 1.9));
    const seats = def.seats ? (def.seats.min === def.seats.max ? def.seats.min : def.seats.min + '–' + def.seats.max) + (def.seats.max === 1 ? ' player' : ' players') : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${xmlEsc(title)}">`
      + `<defs><radialGradient id="bx" cx="35%" cy="30%" r="90%"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>`
      + `<rect width="${W}" height="${H}" rx="18" fill="url(#bx)"/><rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="12" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>${fan}`
      + `<text x="${W * 0.06}" y="${H * 0.42}" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="${size}" fill="#fff" stroke="rgba(0,0,0,.35)" stroke-width="1">${xmlEsc(title)}</text>`
      + (def.tagline ? `<text x="${W * 0.06}" y="${H * 0.42 + size * 0.75}" font-family="-apple-system, system-ui, sans-serif" font-size="${Math.round(size * 0.32)}" fill="rgba(255,255,255,.85)">${xmlEsc(String(def.tagline).slice(0, 48))}</text>` : '')
      + (seats ? `<text x="${W * 0.06}" y="${H * 0.9}" font-family="-apple-system, system-ui, sans-serif" font-weight="700" font-size="${Math.round(H * 0.06)}" fill="#fff">${xmlEsc(seats)}</text>` : '')
      + `</svg>`;
  }
  const xmlEsc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  TL.parts = {
    make, combine, back, addLook, addBackLook, spaceAt, inkFor, textBlock, addIcon, boxArt,
    draw: (kind, look, comp, copy = 1, style = {}) => { const L = lookOf(kind, look); return C().svg(comp, L.draw(comp, copy, Object.assign({ fill: '#ffffff', ink: '#14110f', edge: '#14110f', font: 'Arial, Helvetica, sans-serif' }, L.style, style))); },
    kinds: () => Object.keys(KINDS), looks: kind => (kind === 'back' ? Object.keys(BACKS) : Object.keys((KINDS[kind] || { looks: {} }).looks)), icons: () => Object.keys(ICONS),
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.parts;
})(typeof window !== 'undefined' ? window : globalThis);
