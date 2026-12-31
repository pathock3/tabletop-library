/* =====================================================================
   TL COMPONENTS: a game's physical pieces and its table layout, described the way Tabletop Simulator sees a game.
   Nothing here exports anything. These rules keep every v2 game ready for a later exporter (see SPEC.md 3.8):

   1. components: every piece type in the box, with a fixed id, a count, a real-world size in millimetres, and its
      face and back. Kinds: card, die, token, tile, board, piece.
        { id: 'mine-dig', kind: 'card', deck: 'mine', count: 3, name: 'Dig', size: 'poker', face: 'mineCard', back: 'mineBack' }
        { id: 'd6', kind: 'die', sides: 6, count: 2, name: 'Die' }                       standard die: needs no drawing
        { id: 'gold', kind: 'token', count: 30, name: 'Gold', size: [20, 20], shape: 'circle', face: 'gold', back: 'gold' }
        { id: 'map', kind: 'board', count: 1, name: 'Map', size: [500, 500], face: 'map', grid: { type: 'hex', cell: 25 } }
   2. ids never change: lowercase letters, digits and dashes, never reused or renumbered. Each physical copy is
      id + '#' + copy (copy counts from 1), so a piece in Tabletop Simulator can be traced to the row it came from.
   3. Card and token data can come from CSV (TL.csv.components) and becomes components with fromRows().
   4. faces: drawing functions, named by the components' face and back fields, that return a self-contained SVG
      sized in millimetres: <svg xmlns=… width="63mm" height="88mm" viewBox=…>. No page CSS, no outside links,
      so a later exporter can turn any face into a PNG. faces[name](component, copy) -> string.
   5. Dice say what they are: sides 4, 6, 8, 10, 12 or 20, and labels (one per side) only when the faces aren't 1..sides.
      Custom dice name a face drawing per side in sideFaces.
   6. layout: the table, named zones and the setup, in millimetres.
        layout: { table: [900, 600],
                  zones: { draw: { kind: 'pile', at: [0, 0] }, hand: { kind: 'hand', owner: 'seat', at: [0, -60] } },
                  setup: [{ deck: 'mine', zone: 'draw', faceDown: true }, { component: 'd6', zone: 'dice' }] }
      A table zone's at is from the table's centre; a seat zone's at is from that seat's edge of the table, facing in.
      Where seats sit comes from seatPlaces(n) (evenly round the table) unless layout.seatPlaces gives them.
   7. Seats use Tabletop Simulator's colour names (TL.SEAT_COLOURS, in core.js), up to 16.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});

  const ID = /^[a-z][a-z0-9-]*$/;
  const KINDS = ['card', 'die', 'token', 'tile', 'board', 'piece'];
  const DICE = [4, 6, 8, 10, 12, 20];
  const SHAPES = ['square', 'rounded', 'circle', 'hex', 'custom'];          // custom = cut out of the drawing's transparency
  const ZONE_KINDS = ['pile', 'hand', 'row', 'area', 'bag', 'grid', 'tray', 'track', 'lanes'];          // tray: dice; track: markers on a track board; lanes: a duel board (columns of two facing spaces; in Tabletop Simulator two rows of snap points)
  // Standard card sizes in millimetres (width, height). One size per deck.
  const SIZES = Object.freeze({ poker: [63, 88], bridge: [57, 89], mini: [44, 63], tarot: [70, 120] });
  const DPI = 300;                                                         // masters are drawn for this; an exporter scales down

  const sizeOf = c => (typeof c.size === 'string' ? SIZES[c.size] : c.size);
  const isPair = a => Array.isArray(a) && a.length === 2 && a.every(n => typeof n === 'number' && Number.isFinite(n));
  const uid = (id, copy) => id + '#' + copy;

  // Every problem in a game's components and layout, as a list (empty when it's all right).
  function problems(def) {
    const out = [], P = m => out.push(m);
    const faces = def.faces || {};
    const list = def.components || [];
    if (def.components !== undefined && !Array.isArray(def.components)) return ['components must be a list'];
    const ids = new Set(), decks = new Map();
    const needFace = (c, field, optional) => {
      if (c[field] === undefined) { if (!optional) P(c.id + ': needs ' + field + ' (the name of a drawing in faces)'); return; }
      if (typeof faces[c[field]] !== 'function') P(c.id + ': ' + field + ' "' + c[field] + '" is not a drawing in faces');
    };
    for (const c of list) {
      const id = c && c.id;
      if (typeof id !== 'string' || !ID.test(id)) { P('component id ' + JSON.stringify(id) + ' must be lowercase letters, digits and dashes, starting with a letter'); continue; }
      if (ids.has(id)) P(id + ': the id is used twice');
      ids.add(id);
      if (!KINDS.includes(c.kind)) { P(id + ': kind must be one of ' + KINDS.join(', ')); continue; }
      if (typeof c.name !== 'string' || !c.name) P(id + ': needs a name');
      const count = c.count === undefined && c.kind === 'board' ? 1 : c.count;
      if (!Number.isInteger(count) || count < 1) P(id + ': count must be a whole number, at least 1');
      if (c.kind === 'die') {
        if (!DICE.includes(c.sides)) P(id + ': sides must be one of ' + DICE.join(', ') + ' (the dice Tabletop Simulator has)');
        if (c.labels !== undefined && (!Array.isArray(c.labels) || c.labels.length !== c.sides)) P(id + ': labels must give one label per side');
        if (c.sideFaces !== undefined) {
          if (!Array.isArray(c.sideFaces) || c.sideFaces.length !== c.sides) P(id + ': sideFaces must name one drawing per side');
          else c.sideFaces.forEach((f, i) => { if (typeof faces[f] !== 'function') P(id + ': side ' + (i + 1) + ' drawing "' + f + '" is not in faces'); });
        }
        continue;
      }
      const sz = sizeOf(c);
      if (!isPair(sz) || sz[0] <= 0 || sz[1] <= 0) P(id + ': size must be ' + Object.keys(SIZES).join(', ') + ' or [width, height] in millimetres');
      if (c.kind === 'card') {
        if (typeof c.deck !== 'string' || !ID.test(c.deck)) P(id + ': needs a deck id (lowercase letters, digits and dashes)');
        else {
          const d = decks.get(c.deck);
          if (d && (JSON.stringify(sizeOf(d)) !== JSON.stringify(sz))) P(id + ': every card in deck "' + c.deck + '" must be the same size (one size per deck)');
          if (!d) decks.set(c.deck, c);
        }
        needFace(c, 'face'); needFace(c, 'back');
        if (c.hidden !== undefined && !['back', 'own'].includes(c.hidden)) P(id + ': hidden must be "back" (the default) or "own" (a face named hiddenFace)');
        if (c.hidden === 'own') needFace(c, 'hiddenFace');
      } else if (c.kind === 'token' || c.kind === 'tile') {
        if (c.shape !== undefined && !SHAPES.includes(c.shape)) P(id + ': shape must be one of ' + SHAPES.join(', '));
        needFace(c, 'face'); needFace(c, 'back', true);
      } else if (c.kind === 'board') {
        needFace(c, 'face');
        if (c.grid !== undefined && !(c.grid && ['square', 'hex'].includes(c.grid.type) && c.grid.cell > 0)) P(id + ': grid must be { type: "square" or "hex", cell: size in millimetres }');
      } else if (c.kind === 'piece') {
        if (c.face !== undefined) needFace(c, 'face');
        if (c.face === undefined && c.colour === undefined) P(id + ': a piece needs a face drawing or a colour');
      }
    }

    const L = def.layout;
    if (L !== undefined) {
      if (!L || typeof L !== 'object') return out.concat('layout must be an object');
      if (!isPair(L.table)) P('layout.table must be [width, height] in millimetres');
      const zones = L.zones || {};
      for (const [z, v] of Object.entries(zones)) {
        if (!ID.test(z)) P('zone "' + z + '": its name must be lowercase letters, digits and dashes');
        if (!v || !ZONE_KINDS.includes(v.kind)) { P('zone ' + z + ': kind must be one of ' + ZONE_KINDS.join(', ')); continue; }
        if (v.owner !== undefined && !['table', 'seat'].includes(v.owner)) P('zone ' + z + ': owner must be "table" or "seat"');
        if (!isPair(v.at)) P('zone ' + z + ': at must be [x, y] in millimetres');
        if (v.rotation !== undefined && typeof v.rotation !== 'number') P('zone ' + z + ': rotation is in degrees');
      }
      if (L.seatPlaces !== undefined) {
        for (const [n, places] of Object.entries(L.seatPlaces)) {
          if (!Array.isArray(places) || places.length !== Number(n) || !places.every(p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite)))
            P('layout.seatPlaces[' + n + '] must list ' + n + ' places as [x, y, facing in degrees]');
        }
      }
      for (const [i, s] of (L.setup || []).entries()) {
        const where = 'layout.setup[' + i + ']';
        if (!s || !(s.zone in zones)) P(where + ': zone "' + (s && s.zone) + '" is not in layout.zones');
        if (s && s.deck !== undefined) { if (!decks.has(s.deck)) P(where + ': there is no deck "' + s.deck + '"'); }
        else if (s && s.component !== undefined) { if (!ids.has(s.component)) P(where + ': there is no component "' + s.component + '"'); }
        else P(where + ': needs a deck or a component');
        if (s && s.count !== undefined && !(Number.isInteger(s.count) && s.count >= 1)) P(where + ': count must be a whole number, at least 1');
      }
    }
    return out;
  }

  function check(def) {
    const p = problems(def);
    if (p.length) throw new Error((def.id || 'game') + ': components and layout:\n  ' + p.join('\n  '));
    return true;
  }

  // Every physical copy, in component order: { id, copy, uid, component }. The uid is what state should hold.
  function copies(list) {
    const out = [];
    for (const c of list || []) { const n = c.count === undefined && c.kind === 'board' ? 1 : c.count; for (let k = 1; k <= n; k++) out.push({ id: c.id, copy: k, uid: uid(c.id, k), component: c }); }
    return out;
  }
  const parseUid = u => { const m = /^([a-z][a-z0-9-]*)#(\d+)$/.exec(String(u)); return m ? { id: m[1], copy: Number(m[2]) } : null; };

  // CSV rows (TL.csv.components) -> card or token components. extra(row) adds the game's own fields (its text, numbers).
  function fromRows(rows, o = {}) {
    return rows.map(r => Object.assign({
      id: r.id, kind: o.kind || 'card', deck: r.deck, count: r.count, name: r.name,
      size: r.size || o.size, face: r.face || o.face, back: r.back,
    }, o.extra ? o.extra(r) : {}));
  }

  // Where each seat sits for n players: evenly round an oval inside the table, seat 0 at the bottom, going clockwise.
  // Returns [x, y, facing] in millimetres from the centre; facing is the direction the seat looks, in degrees.
  function seatPlaces(def, n) {
    const L = def.layout || {};
    if (L.seatPlaces && L.seatPlaces[n]) return L.seatPlaces[n].map(p => p.slice());
    const [w, h] = L.table || [900, 600];
    const out = [];
    for (let i = 0; i < n; i++) {
      const a = Math.PI / 2 + (2 * Math.PI * i) / n;                 // 90° = bottom edge (y grows downwards, as on screen)
      const x = Math.round(Math.cos(a) * w / 2 * 1000) / 1000 || 0, y = Math.round(Math.sin(a) * h / 2 * 1000) / 1000 || 0;
      out.push([x, y, Math.round(((a * 180 / Math.PI) + 180) % 360)]);
    }
    return out;
  }

  // ---------------- drawings ----------------
  // Draw one face (or back) of one copy. Throws if the drawing isn't a self-contained SVG of the component's size.
  function render(def, compId, copy = 1, field = 'face') {
    const c = (def.components || []).find(x => x.id === compId);
    if (!c) throw new Error((def.id || 'game') + ': no component ' + compId);
    const fn = (def.faces || {})[c[field]];
    if (typeof fn !== 'function') throw new Error(compId + ': no ' + field + ' drawing');
    const svg = fn(c, copy);
    const why = svgProblem(svg, sizeOf(c));
    if (why) throw new Error(compId + ' ' + field + ': ' + why);
    return svg;
  }
  // Why a drawing is not a self-contained SVG of [w, h] millimetres, or '' when it is.
  function svgProblem(svg, size) {
    if (typeof svg !== 'string' || !/^\s*<svg[\s>]/.test(svg)) return 'must return SVG text starting with <svg';
    const open = svg.match(/^\s*<svg\b[^>]*>/)[0];
    if (!/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(open)) return 'needs xmlns="http://www.w3.org/2000/svg" so it stands on its own';
    if (!/\bviewBox="[^"]+"/.test(open)) return 'needs a viewBox';
    if (size) {
      const w = (open.match(/\bwidth="([\d.]+)mm"/) || [])[1], h = (open.match(/\bheight="([\d.]+)mm"/) || [])[1];
      if (Number(w) !== size[0] || Number(h) !== size[1]) return 'must say width="' + size[0] + 'mm" height="' + size[1] + 'mm" (its real size)';
    }
    if (!/<\/svg>\s*$/.test(svg)) return 'must end with </svg>';
    if (/(?:href|src)\s*=\s*"(?!#|data:)/i.test(svg) || /url\(\s*['"]?(?!#|data:)/i.test(svg)) return 'links to something outside itself (only #ids and data: are allowed)';
    if (/var\(--/.test(svg)) return 'uses the page\'s CSS variables, so it would look different outside the page';
    if (/<(script|foreignObject)\b/i.test(svg)) return 'must not contain scripts or HTML';
    return '';
  }
  // Draw every face, back, hidden face and die side once, for the tests. Returns the problems found.
  function checkFaces(def) {
    const out = [];
    for (const c of def.components || []) {
      const fields = c.kind === 'die' ? [] : ['face', 'back', 'hiddenFace'].filter(f => c[f] !== undefined);
      for (const f of fields) { try { render(def, c.id, 1, f); } catch (e) { out.push(e.message); } }
      if (c.kind === 'die' && c.sideFaces) c.sideFaces.forEach((name, i) => {
        try { const why = svgProblem(def.faces[name](c, i + 1), c.size ? sizeOf(c) : null); if (why) out.push(c.id + ' side ' + (i + 1) + ': ' + why); } catch (e) { out.push(c.id + ' side ' + (i + 1) + ': ' + e.message); }
      });
    }
    return out;
  }
  // Helpers for face drawings. xml() makes text safe inside SVG; svg() wraps a drawing in the self-contained outer tag
  // for a component's real size (the drawing's own units are millimetres unless viewBox says otherwise).
  const xml = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function svg(c, inner, viewBox) {
    const [w, h] = sizeOf(c);
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + 'mm" height="' + h + 'mm" viewBox="' + (viewBox || '0 0 ' + w + ' ' + h) + '">' + inner + '</svg>';
  }
  // Pixels for a master image of a component at DPI (an exporter's starting point).
  const pixels = (c, dpi = DPI) => sizeOf(c).map(mm => Math.round(mm / 25.4 * dpi));

  // ---------------- ready for an exporter (SPEC 3.8) ----------------
  // Every physical copy in Tabletop Simulator's terms, so a later exporter only writes files. Nothing here writes a file.
  //   type     the TTS object: Card (inside a DeckCustom), Die_4…Die_20, Custom_Dice, Custom_Token, Counter, Custom_Tile,
  //            Custom_Board, Figurine_Custom (a piece with a drawing) or PlayerPawn (a piece with only a colour)
  //   nickname the component's name; memo 'id#copy' (traces the TTS object back to its row); tags [game id, deck or kind]
  //   images   file names, one per drawing: '<id>-face.png', '<id>-back.png', '<id>-hidden.png', '<id>-side-<n>.png'
  //            (a part whose copies differ, byCopy, gets '<id>-<copy>-face.png'). One image per face is what TTS 2.0's
  //            batch import and Sheet Builder take; a sheet for the older 14.x branch can be packed from them.
  //   zone     where layout.setup puts it (the zone's name), and faceDown
  const DIE_TYPES = { 4: 'Die_4', 6: 'Die_6', 8: 'Die_8', 10: 'Die_10', 12: 'Die_12', 20: 'Die_20' };
  function ttsType(c) {
    if (c.kind === 'card') return 'Card';
    if (c.kind === 'die') return c.sideFaces || c.labels ? 'Custom_Dice' : DIE_TYPES[c.sides];
    if (c.kind === 'token') return c.counter ? 'Counter' : 'Custom_Token';
    if (c.kind === 'tile') return 'Custom_Tile';
    if (c.kind === 'board') return 'Custom_Board';
    return c.face ? 'Figurine_Custom' : 'PlayerPawn';
  }
  function manifest(def) {
    const L = def.layout || {}, out = [];
    const placed = {};
    for (const row of L.setup || []) for (const x of copies(def.components)) if (row.deck !== undefined ? x.component.deck === row.deck : x.id === row.component) {
      if (!placed[x.uid]) placed[x.uid] = { zone: row.zone, faceDown: !!row.faceDown };
    }
    for (const x of copies(def.components)) {
      const c = x.component, per = c.part && c.part.byCopy ? x.copy + '-' : '';
      const images = {};
      if (c.kind === 'die') { if (c.sideFaces) images.sides = c.sideFaces.map((f, i) => c.id + '-side-' + (i + 1) + '.png'); }
      else for (const f of ['face', 'back', 'hiddenFace']) if (c[f] !== undefined) images[f === 'hiddenFace' ? 'hidden' : f] = c.id + '-' + per + (f === 'hiddenFace' ? 'hidden' : f) + '.png';
      const item = { uid: x.uid, id: c.id, copy: x.copy, type: ttsType(c), nickname: c.name, memo: x.uid, tags: [def.id, c.deck || c.kind], images };
      if (c.kind !== 'die') item.size = sizeOf(c);
      if (c.kind === 'die') { item.sides = c.sides; if (c.labels) item.labels = c.labels.slice(); }
      if (c.shape) item.shape = c.shape;
      if (c.grid) item.grid = Object.assign({}, c.grid);
      if (c.counter) item.counter = Object.assign({}, c.counter);
      if (placed[x.uid]) Object.assign(item, placed[x.uid]);
      out.push(item);
    }
    return out;
  }

  TL.components = { manifest, ttsType, ID, KINDS, DICE, SHAPES, ZONE_KINDS, SIZES, DPI, problems, check, copies, uid, parseUid, fromRows, seatPlaces, render, svgProblem, checkFaces, pixels, sizeOf, xml, svg };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.components;
})(typeof window !== 'undefined' ? window : globalThis);
