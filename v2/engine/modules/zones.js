/* =====================================================================
   TL ZONES: where every piece is.  The floor every other rules module stands on, and what the tabletop draws.
   No DOM: runs in the page and in Node.

   s.zones[name] = { kind, owner, face, items, shown, seen }
     kind    pile | hand | row | area | bag | grid | tray | track      (as in the game's layout, SPEC 3.8)
     owner   null (the table) or a seat number. A seat's own zone is named zone@seat ("hand@2").
     face    how its pieces lie: 'down' (nobody sees them), 'up' (everybody), 'owner' (only the owning seat)
             Default by kind: pile and bag down, hand owner, everything else up.
     items   piece ids (copy ids such as "mine-dig#2", or any string a game uses). The END of the list is the TOP.
     shown   { piece: 'up' | 'down' }  a single piece lying differently from its zone (a card turned face up on a pile)
     seen    { piece: [seats] }        seats that have peeked at a face-down piece (it stays face down for the rest)
     cells   { piece: cell }           where a piece sits inside a grid or track zone ("x,y", or a space number; the table draws pieces on a grid, but on a track only TL.track's markers)
   Refusals throw TL.illegal(...), so inside a move they refuse the move cleanly (the state goes back as it was).

     TL.zones.setup(s, game, seats, random)     every zone of the game's layout, with its pieces (piles and bags shuffled)
     TL.zones.make(s, name, { kind, face, items, limit })     one more zone     at('hand', 2) -> 'hand@2'
     items(s, zone)   count(s, zone)   top(s, zone, n)   where(s, piece) -> its zone, or null
     move(s, piece, to, { at: 'top' | 'bottom' | index, face })     moveTop(s, from, to, n)     moveAll(s, from, to)
     add(s, zone, pieces, o)   remove(s, piece)   shuffle(s, zone, random)   pull(s, bag, to, random): a random piece
     place(s, piece, zone, cell, { alone })     onto a board or track     cellOf(s, piece)   onCell(s, zone, cell)
     flip(s, piece, 'up' | 'down')   faceOf(s, piece)   peek(s, piece, seat)   visible(s, piece, seat)
     view(s, seat, game)     what a seat may see (the default viewFor): a hidden piece reads '?' and its back's name
     fog(s, zone)   reveal(s, zone, cells, seat)   fogged(s, zone, cell, seat)     board cells a seat has not uncovered
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const no = msg => { throw (TL.illegal ? TL.illegal(msg) : new Error(msg)); };
  const DEFAULT_FACE = { pile: 'down', bag: 'down', hand: 'owner' };
  const at = (name, seat) => (seat === undefined || seat === null ? name : name + '@' + seat);
  const split = name => { const i = String(name).lastIndexOf('@'); return i < 0 ? { base: name, seat: null } : { base: name.slice(0, i), seat: Number(name.slice(i + 1)) }; };

  function make(s, name, o = {}) {
    if (!s.zones) s.zones = {};
    const sp = split(name);
    const kind = o.kind || 'area';
    s.zones[name] = { kind, owner: o.owner !== undefined ? o.owner : sp.seat, face: o.face || DEFAULT_FACE[kind] || 'up', items: (o.items || []).slice(), shown: {}, seen: {} };
    if (o.region) s.zones[name].region = o.region;
    if (o.limit !== undefined) s.zones[name].limit = o.limit;
    return s.zones[name];
  }
  const zone = (s, name) => (s.zones && s.zones[name]) || no('there is no zone ' + name);
  const has = (s, name) => !!(s.zones && s.zones[name]);
  const items = (s, name) => zone(s, name).items;
  const count = (s, name) => (has(s, name) ? s.zones[name].items.length : 0);
  const top = (s, name, n) => { const it = items(s, name); return n === undefined ? it[it.length - 1] : it.slice(Math.max(0, it.length - n)).reverse(); };
  function where(s, piece) { for (const [n, z] of Object.entries(s.zones || {})) if (z.items.includes(piece)) return n; return null; }
  const owned = (s, base) => Object.keys(s.zones || {}).filter(n => split(n).base === base).sort((a, b) => split(a).seat - split(b).seat);
  const ofSeat = (s, seat) => Object.keys(s.zones || {}).filter(n => s.zones[n].owner === seat);

  function forget(z, piece) { delete z.shown[piece]; delete z.seen[piece]; if (z.cells) delete z.cells[piece]; }
  function remove(s, piece) {
    const n = where(s, piece); if (!n) no(piece + ' is not on the table');
    const z = s.zones[n]; z.items.splice(z.items.indexOf(piece), 1); forget(z, piece); return n;
  }
  // put pieces in a zone. o.at: 'top' (default), 'bottom' or an index; o.face: 'up' | 'down' for these pieces only
  function add(s, name, pieces, o = {}) {
    const z = zone(s, name), list = Array.isArray(pieces) ? pieces : [pieces];
    if (z.limit !== undefined && z.items.length + list.length > z.limit) no(name + ' is full');
    for (const p of list) if (where(s, p)) no(p + ' is already in ' + where(s, p));
    if (o.at === 'bottom') z.items.unshift(...list.slice().reverse());
    else if (typeof o.at === 'number') z.items.splice(o.at, 0, ...list);
    else z.items.push(...list);
    if (o.face) for (const p of list) z.shown[p] = o.face;
    if (o.cell !== undefined) { if (!z.cells) z.cells = {}; for (const p of list) z.cells[p] = o.cell; }
    return list;
  }
  // grid and track zones: where a piece sits, which piece sits on a cell, and moving a piece to a cell (in the same or another zone)
  function cellOf(s, piece) { const n = where(s, piece); return n && s.zones[n].cells ? s.zones[n].cells[piece] : undefined; }
  function onCell(s, name, cell) { const z = zone(s, name); return z.cells ? z.items.filter(p => z.cells[p] === cell) : []; }
  function place(s, piece, name, cell, o = {}) {
    const z = zone(s, name);
    if (o.alone && onCell(s, name, cell).some(p => p !== piece)) no('that space is taken');
    if (where(s, piece) === name) { if (!z.cells) z.cells = {}; z.cells[piece] = cell; return name; }
    if (where(s, piece)) remove(s, piece);
    add(s, name, piece, Object.assign({}, o, { cell }));
    return name;
  }
  function move(s, piece, to, o = {}) { const from = remove(s, piece); add(s, to, piece, o); return from; }
  // move the top n (default 1) from one zone to another, one at a time, so the first moved ends up underneath
  function moveTop(s, from, to, n = 1, o = {}) {
    const z = zone(s, from), out = [];
    for (let i = 0; i < n; i++) { if (!z.items.length) break; const p = z.items.pop(); forget(z, p); add(s, to, p, o); out.push(p); }
    return out;
  }
  function moveAll(s, from, to, o = {}) { return moveTop(s, from, to, count(s, from), o); }
  function shuffle(s, name, random) { if (!random) no('shuffle needs ctx.random'); const z = zone(s, name); random.shuffle(z.items); z.shown = {}; z.seen = {}; return z.items; }
  // a bag gives a random piece, not the top one
  function pull(s, from, to, random, o = {}) {
    const z = zone(s, from); if (!z.items.length) return null;
    const i = Math.floor(random.next() * z.items.length), p = z.items.splice(i, 1)[0]; forget(z, p); add(s, to, p, o); return p;
  }
  function flip(s, piece, face) {
    const n = where(s, piece); if (!n) no(piece + ' is not on the table');
    const z = s.zones[n], now = faceOf(s, piece);
    const want = face || (now === 'up' ? 'down' : 'up');
    if (want === (z.face === 'owner' ? null : z.face)) delete z.shown[piece]; else z.shown[piece] = want;
    return want;
  }
  function faceOf(s, piece) { const n = where(s, piece); if (!n) return null; const z = s.zones[n]; return z.shown[piece] || z.face; }
  function peek(s, piece, seat) { const n = where(s, piece); if (!n) no(piece + ' is not on the table'); const z = s.zones[n]; const l = z.seen[piece] || (z.seen[piece] = []); if (!l.includes(seat)) l.push(seat); }
  // may this seat (-1: a watcher) see what this piece is?
  function visible(s, piece, seat) {
    const n = where(s, piece); if (!n) return false;
    const z = s.zones[n], f = z.shown[piece] || z.face;
    if (f === 'up') return true;
    if (f === 'owner') return seat === z.owner;
    return !!(z.seen[piece] && z.seen[piece].includes(seat));
  }

  // what one seat may see: every hidden piece becomes "?" + its back's name (the back is public; it says which deck)
  function hiddenAs(piece, game) {
    if (!game || !game.components || !TL.components) return '?';
    const u = TL.components.parseUid(piece), c = u && game.components.find(x => x.id === u.id);
    return '?' + (c ? (c.back || c.deck || c.kind) : '');
  }
  const isHidden = p => typeof p === 'string' && p[0] === '?';
  function view(s, seat, game) {
    if (!s || !s.zones) return s;
    const v = JSON.parse(JSON.stringify(s));
    for (const [n, z] of Object.entries(v.zones)) {
      z.items = z.items.map(p => (visible(s, p, seat) ? p : hiddenAs(p, game)));
      for (const k of Object.keys(z.shown)) if (!z.items.includes(k)) delete z.shown[k];
      for (const k of Object.keys(z.seen)) if (!z.items.includes(k)) delete z.seen[k];
      if (z.cells) { const c = {}; z.cellList = s.zones[n].items.map((p, i) => { if (z.cells[p] !== undefined && !isHidden(z.items[i])) c[z.items[i]] = z.cells[p]; return z.cells[p] === undefined ? null : z.cells[p]; }); z.cells = c; }
      if (n && z.kind === 'bag') z.items = z.items.map(() => '?');
      // fog: this seat gets the list of covered cells, and nothing that stands on them
      if (s.fog && s.fog[n] && z.cellList) {
        const keep = z.cellList.map(c => c === null || c === undefined || !fogged(s, n, c, seat));
        z.items = z.items.filter((_, i) => keep[i]); z.cellList = z.cellList.filter((_, i) => keep[i]);
        for (const p of Object.keys(z.cells)) if (!z.items.includes(p)) delete z.cells[p];
        const zd = (game && game.layout && game.layout.zones && (game.layout.zones[n] || game.layout.zones[split(n).base])) || {}, gd = z.grid || zd.grid;
        z.fog = gd && TL.grid ? TL.grid.fromBoard(gd).cells().filter(c => fogged(s, n, c, seat)) : [];
      }
    }
    delete v.fog;
    // a pop-up showing some cards (TL.cards.show) shows them only to the seats it names
    if (v.showing && v.showing.seats && !v.showing.seats.includes(seat)) v.showing.pieces = v.showing.pieces.map(p => hiddenAs(p, game));
    if (v.marks) for (const k of Object.keys(v.marks)) if (where(s, k) && !visible(s, k, seat)) delete v.marks[k];          // (what lies on a hidden piece would name it: modules/marks.js)
    if (v.dice) for (const k of Object.keys(v.dice)) if (!s.zones || (where(s, k) && !visible(s, k, seat))) delete v.dice[k];
    if (v.sheets && TL.sheet) TL.sheet.view(v, seat);
    return v;
  }

  // Build the zones from the game's layout and put the pieces where layout.setup says.
  //   A zone owned by 'seat' becomes one zone per seat (hand@0, hand@1, ...).
  //   A setup row naming a seat zone shares its copies round the seats: copy k goes to seat (k-1) mod seats.
  //   Piles and bags are shuffled unless the row says shuffle: false. faceDown: true / faceUp: true override the zone.
  // ---- fog: board cells each seat has not uncovered yet; pieces on them stay out of that seat's view ----
  //   layout zone fog: true (or TL.zones.fog(s, zone)) starts every cell covered;
  //   reveal(s, zone, cells, seat) uncovers for one seat, reveal(s, zone, cells) for everyone; fogged(s, zone, cell, seat)
  function fog(s, zone, o = {}) { (s.fog || (s.fog = {}))[zone] = { all: (o.open || []).slice(), by: {} }; }
  function reveal(s, zone, cells, seat) {
    const F = s.fog && s.fog[zone]; if (!F) return;
    const list = seat === undefined ? F.all : (F.by[seat] || (F.by[seat] = []));
    for (const c of [].concat(cells)) if (!list.includes(String(c))) list.push(String(c));
  }
  const fogged = (s, zone, cell, seat) => { const F = s.fog && s.fog[zone]; if (!F) return false; const c = String(cell); return !F.all.includes(c) && !(seat >= 0 && (F.by[seat] || []).includes(c)); };
  function setup(s, game, seats, random) {
    const L = game.layout || {};
    for (const [name, z] of Object.entries(L.zones || {})) {
      const o = { kind: z.kind, face: z.face, region: z.region, limit: z.limit };
      if (z.owner === 'seat') for (let i = 0; i < seats; i++) make(s, at(name, i), Object.assign({}, o, { owner: i }));
      else make(s, name, Object.assign({}, o, { owner: null }));
      if (z.fog) fog(s, name);
    }
    const copies = TL.components ? TL.components.copies(game.components || []) : [];
    for (const row of L.setup || []) {
      const zdef = (L.zones || {})[row.zone] || {};
      let list = copies.filter(c => (row.deck !== undefined ? c.component.deck === row.deck : c.id === row.component)).map(c => c.uid);
      if (row.count !== undefined) list = list.slice(0, row.count);
      const face = row.faceDown ? 'down' : row.faceUp ? 'up' : undefined;
      if (zdef.owner === 'seat') list.forEach((p, k) => add(s, at(row.zone, k % seats), p, face ? { face } : {}));
      else add(s, row.zone, list, face ? { face } : {});
    }
    for (const [name, z] of Object.entries(s.zones || {})) {
      const row = (L.setup || []).find(r => r.zone === split(name).base);
      if ((z.kind === 'pile' || z.kind === 'bag') && random && !(row && row.shuffle === false)) shuffle(s, name, random);
    }
    return s;
  }

  // every piece id on the table, once (the tests check no piece is lost or doubled)
  const all = s => [].concat(...Object.values(s.zones || {}).map(z => z.items));
  function problems(s) {
    const seen = new Set(), out = [];
    for (const [n, z] of Object.entries(s.zones || {})) for (const p of z.items) { if (seen.has(p)) out.push(p + ' is in two places (' + n + ')'); seen.add(p); }
    return out;
  }

  TL.zones = { fog, reveal, fogged, cellOf, onCell, place, at, split, make, zone, has, items, count, top, where, owned, ofSeat, remove, add, move, moveTop, moveAll, shuffle, pull, flip, faceOf, peek, visible, view, isHidden, setup, all, problems };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.zones;
})(typeof window !== 'undefined' ? window : globalThis);
