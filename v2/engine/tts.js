/* =====================================================================
   TL TTS: the Tabletop Simulator exporter (SPEC 3.8).  Turns a game's pieces, drawings and table layout into a TTS
   save and its images, following the export plan: the classic save format (2.0 and 14.x both load it), one PNG per
   face, back and hidden face at 300 dpi, two-sided tokens and tiles, every object named, with its memo id#copy and
   tags [game id, deck or kind]. No rules and no Lua: TTS gets the pieces and the setup.
     TL.tts.plan(Game, { seats, base, sheets }) -> { save, images: [{ name, svg, px: [w, h], inner }], sheets: [...], dice: [{ name, cells }] }   no DOM
       dice: each six-sided custom die kind is one 768 px Custom_Dice picture (cells: its faces for values 1-6); the faces
       themselves are inner images, drawn only to be packed in
       base: where the images will be, as TTS reads it: 'file:///Users/me/TTS/my-game/' or an https folder
       sheets: true packs each deck's cards into sheets of up to 10 × 7 (for the 14.x branch); 2.0 needs none
     TL.tts.exportZip(Game, o) -> Promise of a Blob (a .zip): the save JSON, an images folder and a READ ME   (browser)
     TL.tts.zip(files) -> Uint8Array: a plain (stored) zip of [{ name, data: Uint8Array | string }]
   The menu of every engine game has "Export for Tabletop Simulator" (TL.run), which asks where the files will go.
   Units: TTS measures in inches; the engine's millimetres are divided by 25.4. The table's centre is TTS's centre,
   and the bottom of the screen (seat 1) faces TTS's White seat.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const IN = 25.4;
  const CARD = [63.5, 88.9];                  // a TTS card at scale 1, in millimetres
  const COLOURS = { White: [1, 1, 1], Brown: [0.443, 0.231, 0.09], Red: [0.856, 0.1, 0.094], Orange: [0.956, 0.392, 0.113], Yellow: [0.905, 0.898, 0.172], Green: [0.192, 0.701, 0.168], Teal: [0.129, 0.694, 0.607], Blue: [0.118, 0.53, 1], Purple: [0.627, 0.125, 0.941], Pink: [0.96, 0.439, 0.807], Navy: [0.1, 0.15, 0.45], Pine: [0.1, 0.4, 0.25], Mint: [0.6, 0.95, 0.75], Tan: [0.8, 0.65, 0.45], Sky: [0.55, 0.8, 1], Plum: [0.5, 0.15, 0.4] };

  // A six-sided Custom_Dice: one 768 × 768 picture, the top third unused, the faces in a 3 × 2 grid of 256 px cells
  // (as real Custom_Dice textures and a TTS-calibrated generator lay them out). D6_CELL[v - 1] is the [column, row]
  // of the face that shows value v (row 0 starts at y 256); values 1 and 6 are painted turned 180°.
  // D6_ROT[v - 1] is the rest rotation TTS saves for value v on a six-sided die (Die_6 and Custom_Dice Type 1 alike).
  const D6_CELL = [[0, 1], [0, 0], [1, 1], [1, 0], [2, 0], [2, 1]], D6_TURN = [180, 0, 0, 0, 0, 180];
  const D6_ROT = [{ x: -90, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -90 }, { x: 0, y: 0, z: 90 }, { x: 0, y: 0, z: -180 }, { x: 90, y: 0, z: 0 }];
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const labelFace = t => '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff"/><text x="50" y="52" font-size="' + (String(t).length > 2 ? 26 : 52) + '" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="Helvetica, Arial, sans-serif" fill="#222">' + esc(t) + '</text></svg>';

  let guidN = 0;
  const guid = seedText => { let h = 2166136261 ^ guidN++; for (const ch of String(seedText)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return ('000000' + ((h >>> 0) % 0xffffff).toString(16)).slice(-6); };
  const tf = (x, z, o = {}) => ({ posX: +(x).toFixed(3), posY: o.y !== undefined ? o.y : 1.5, posZ: +(z).toFixed(3), rotX: 0, rotY: o.rotY || 0, rotZ: o.faceDown ? 180 : 0, scaleX: o.sx || 1, scaleY: o.sy || 1, scaleZ: o.sz || o.sx || 1 });
  function base(kind, item, t, extra = {}) {
    return Object.assign({ GUID: guid(item ? item.uid : kind), Name: kind, Transform: t, Nickname: item ? item.nickname || '' : '', Description: '', GMNotes: '', Memo: item ? item.memo : '', Tags: item ? item.tags.slice() : [],
      ColorDiffuse: { r: 1, g: 1, b: 1 }, Locked: false, Grid: true, Snap: true, IgnoreFoW: false, MeasureMovement: false, DragSelectable: true, Autoraise: true, Sticky: true, Tooltip: true, GridProjection: false, Hands: false, XmlUI: '', LuaScript: '', LuaScriptState: '' }, extra);
  }

  function plan(def, o = {}) {
    guidN = 0;
    const C = TL.components, seats = o.seats || (def.seats && def.seats.max) || 1, folder = o.base || '';
    const url = name => folder + name;
    const L = def.layout || {}, zones = L.zones || {};
    const items = C.manifest(def), comp = id => def.components.find(c => c.id === id);
    const images = new Map(), backs = {}, dice = [], diceDone = {};
    const want = (name, compId, copy, field, px, inner) => { if (!images.has(name)) { const c = comp(compId); images.set(name, { name, compId, copy, field, px: px || C.pixels(c), inner: !!inner }); } return url(name); };
    // one picture for each six-sided custom die kind: its faces packed where TTS reads them
    function dieImage(it) {
      const name = it.id + '-die.png';
      if (!diceDone[name]) {
        diceDone[name] = true;
        const c = comp(it.id), cells = [];
        for (let i = 0; i < 6; i++) {
          const n = c.sideFaces ? it.id + '-side-' + (i + 1) + '.png' : it.id + '-label-' + (i + 1) + '.png';
          want(n, it.id, i + 1, (c.sideFaces ? 'side:' : 'label:') + i, [256, 256], true); cells.push(n);
        }
        dice.push({ name, cells });
      }
      return url(name);
    }
    // the images of one copy
    function imgs(it) {
      const c = comp(it.id), per = c.part && c.part.byCopy;
      const out = {};
      if (it.images.face) out.face = want(it.images.face, it.id, per ? it.copy : 1, 'face');
      if (it.images.back) {
        // one picture for a back that many kinds of card share (a deck's back), named after its first card kind
        const k = per ? null : 'back:' + c.back; if (k && backs[k]) out.back = url(backs[k]); else { out.back = want(it.images.back, it.id, per ? it.copy : 1, 'back'); if (k) backs[k] = it.images.back; }
      }
      if (it.images.hidden) out.hidden = want(it.images.hidden, it.id, 1, 'hiddenFace');
      return out;
    }
    // where a zone sits on the TTS table (seat zones: in front of each seat)
    const places = C.seatPlaces(def, seats);
    function spot(zoneName, seat) {
      const z = zones[zoneName] || {}, at = z.at || [0, 0];
      if (z.owner === 'seat' && seat !== undefined) { const [sx, sy] = places[seat] || [0, 0], k = 0.75; return [(sx * k + at[0] * 0.25) / IN, -(sy * k + at[1] * 0.25) / IN]; }
      return [at[0] / IN, -at[1] / IN];
    }
    // deck numbering: one CustomDeck per card image (2.0), or one per sheet (14.x)
    let deckKey = 0;
    const sheets = [];
    function cardObj(it, x, z, faceDown, sheetRef) {
      const c = comp(it.id), [w, h] = C.sizeOf(c), I = imgs(it);
      let key, index = 0, entry;
      if (sheetRef) { key = sheetRef.key; index = sheetRef.index; entry = sheetRef.entry; }
      else { key = ++deckKey; entry = { FaceURL: I.face, BackURL: I.back || I.face, NumWidth: 1, NumHeight: 1, BackIsHidden: true, UniqueBack: !!(c.part && c.part.byCopy && I.back), Type: 0 }; }
      const t = tf(x, z, { faceDown, sx: w / CARD[0], sz: h / CARD[1] });
      return base('Card', it, t, { CardID: key * 100 + index, SidewaysCard: w > h, CustomDeck: { [key]: entry }, HideWhenFaceDown: true, Hands: true });
    }
    function sheetFor(list) {
      // up to 69 cards a sheet (the 70th cell is the hidden face), under 4096 px
      const refs = new Map();
      const byBack = {}; for (const it of list) { const c = comp(it.id), k = (c.deck || '') + '|' + (c.back || ''); (byBack[k] = byBack[k] || []).push(it); }
      for (const group of Object.values(byBack)) for (let i = 0; i < group.length; i += 69) {
        const part = group.slice(i, i + 69), key = ++deckKey, cols = Math.min(10, part.length + 1), rows = Math.ceil((part.length + 1) / cols);
        const name = (def.id || 'game') + '-sheet-' + key + '.png', back = imgs(part[0]).back;
        const entry = { FaceURL: url(name), BackURL: back || url(name), NumWidth: cols, NumHeight: rows, BackIsHidden: true, UniqueBack: false, Type: 0 };
        sheets.push({ name, cols, rows, cells: part.map(it => it.images.face), hidden: part[0].images.hidden || null });
        part.forEach((it, k) => refs.set(it.uid, { key, index: k, entry }));
      }
      return refs;
    }
    const objects = [], snaps = [];
    const byZone = {};
    for (const it of items) { const k = it.zone || '(none)'; (byZone[k] = byZone[k] || []).push(it); }
    for (const [zn, list] of Object.entries(byZone)) {
      const z = zones[zn] || {}, seatZone = z.owner === 'seat';
      // a seat zone's copies are dealt round the seats, as the engine's setup does
      const groups = seatZone ? [...Array(seats).keys()].map(i => list.filter((_, k) => k % seats === i)) : [list];
      groups.forEach((group, seat) => {
        if (!group.length) return;
        const [x, zz] = zn === '(none)' ? [0, 6] : spot(zn, seatZone ? seat : undefined);
        const cards = group.filter(it => it.type === 'Card'), others = group.filter(it => it.type !== 'Card');
        if (cards.length) {
          const refs = o.sheets ? sheetFor(cards) : null;
          const faceDown = z.kind === 'pile' ? z.face !== 'up' : !!cards[0].faceDown;
          const objs = cards.map((it, k) => cardObj(it, x, zz, faceDown, refs && refs.get(it.uid)));
          if ((z.kind === 'pile' || z.kind === 'bag' || zn === '(none)') && objs.length > 1) {
            const deck = base('Deck', null, tf(x, zz, { faceDown, sx: objs[0].Transform.scaleX, sz: objs[0].Transform.scaleZ }), { Nickname: z.label || zn, Tags: [def.id || 'game', zn], DeckIDs: objs.map(c => c.CardID), CustomDeck: Object.assign({}, ...objs.map(c => c.CustomDeck)), HideWhenFaceDown: true, Hands: false, ContainedObjects: objs });
            objects.push(deck);
          } else objs.forEach((c, k) => { c.Transform.posX = +(x + (k - (objs.length - 1) / 2) * (c.Transform.scaleX * CARD[0] / IN + 0.2)).toFixed(3); objects.push(c); });
        }
        const made = others.map((it, k) => thing(it, x + (k - (others.length - 1) / 2) * 1.2, zz));
        if (z.kind === 'bag' && made.length) objects.push(base('Bag', null, tf(x, zz), { Nickname: z.label || zn, Tags: [def.id || 'game', zn], ContainedObjects: made }));
        else objects.push(...made);
      });
      if (zn !== '(none)' && z.kind !== 'pile' && z.kind !== 'bag') {
        const seatsHere = seatZone ? [...Array(seats).keys()] : [undefined];
        for (const sIdx of seatsHere) { const [x, zz] = spot(zn, sIdx); snaps.push({ Position: { x: +x.toFixed(3), y: 1, z: +zz.toFixed(3) }, Rotation: { x: 0, y: 0, z: 0 }, Tags: [zn] }); }
      }
    }
    // zones with nothing in them at the start still get their snap points; hand zones become TTS hands
    for (const [zn, z] of Object.entries(zones)) {
      if (z.kind === 'hand') continue;
      if (!byZone[zn] && z.kind !== 'pile') { const list = z.owner === 'seat' ? [...Array(seats).keys()] : [undefined]; for (const sIdx of list) { const [x, zz] = spot(zn, sIdx); snaps.push({ Position: { x: +x.toFixed(3), y: 1, z: +zz.toFixed(3) }, Rotation: { x: 0, y: 0, z: 0 }, Tags: [zn] }); } }
    }
    const colourNames = (def.seats && def.seats.colours) || TL.SEAT_COLOURS || Object.keys(COLOURS);
    const hands = [];
    for (let i = 0; i < seats; i++) {
      const [sx, sy, deg] = places[i] || [0, 0, 0], name = colourNames[i] || 'White', rgb = COLOURS[name] || [1, 1, 1];
      hands.push({ Color: name, Transform: { posX: +(sx / IN * 1.1).toFixed(3), posY: 4, posZ: +(-sy / IN * 1.1).toFixed(3), rotX: 0, rotY: (deg + 180) % 360, rotZ: 0, scaleX: 12, scaleY: 6, scaleZ: 4 } });
      objects.push(base('HandTrigger', null, hands[i].Transform, { Nickname: name + ' hand', FogColor: name, ColorDiffuse: { r: rgb[0], g: rgb[1], b: rgb[2], a: 0 }, Tags: [def.id || 'game', 'hand'] }));
    }
    function thing(it, x, z) {
      const c = comp(it.id), I = imgs(it), [w, h] = it.size || [20, 20];
      const t = tf(x, z, { sx: Math.max(0.2, w / 25.4), sz: Math.max(0.2, h / 25.4), faceDown: it.faceDown });
      switch (it.type) {
        case 'Custom_Token': return base('Custom_Token', it, tf(x, z, { sx: w / 50, sz: w / 50, faceDown: it.faceDown }), { CustomImage: { ImageURL: I.face, ImageSecondaryURL: I.back || I.face, ImageScalar: 1, WidthScale: 0, CustomToken: { Thickness: 0.2, MergeDistancePixels: 15, StandUp: false, Stackable: true } } });
        case 'Counter': return base('Counter', it, tf(x, z), { Counter: { value: (it.counter && it.counter.start) || 0 } });
        case 'Custom_Tile': return base('Custom_Tile', it, t, { CustomImage: { ImageURL: I.face, ImageSecondaryURL: I.back || I.face, ImageScalar: 1, WidthScale: 0, CustomTile: { Type: it.shape === 'hex' ? 1 : it.shape === 'circle' ? 2 : 0, Thickness: 0.2, Stackable: true, Stretch: true } } });
        case 'Custom_Board': return base('Custom_Board', it, tf(x, z, { y: 1, sx: w / 254, sz: w / 254 }), { Locked: true, CustomImage: { ImageURL: I.face, ImageSecondaryURL: '', ImageScalar: h / w, WidthScale: 0 } });
        case 'Figurine_Custom': return base('Figurine_Custom', it, tf(x, z, { sx: w / 30, sz: w / 30 }), { CustomImage: { ImageURL: I.face, ImageSecondaryURL: I.back || I.face, ImageScalar: 1, WidthScale: 0 } });
        case 'PlayerPawn': return base('PlayerPawn', it, tf(x, z));
        default:
          // a standard die: TTS knows its faces; a six-sided one gets its saved rest rotations
          if (/^Die_/.test(it.type)) return base(it.type, it, tf(x, z), it.sides === 6 ? { RotationValues: D6_ROT.map((r, i) => ({ Value: i + 1, Rotation: Object.assign({}, r) })) } : {});
          if (it.type === 'Custom_Dice' && it.sides === 6) {
            const values = [...Array(6).keys()].map(i => (it.labels && it.labels[i] !== undefined ? String(it.labels[i]) : String(i + 1)));
            return base('Custom_Dice', it, tf(x, z), { CustomImage: { ImageURL: dieImage(it), ImageSecondaryURL: '', ImageScalar: 1, WidthScale: 0, CustomDice: { Type: 1 } }, RotationValues: values.map((v, i) => ({ Value: v, Rotation: Object.assign({}, D6_ROT[i]) })) });
          }
          if (it.type === 'Custom_Dice') { const nm = it.images.sides || []; nm.forEach((n, i) => want(n, it.id, i + 1, 'side:' + i)); return base('Die_' + it.sides, it, tf(x, z), { Description: 'Custom faces: ' + nm.join(', ') }); }
          return base('Custom_Token', it, t, { CustomImage: { ImageURL: I.face, ImageSecondaryURL: I.back || I.face, ImageScalar: 1, WidthScale: 0, CustomToken: { Thickness: 0.2, MergeDistancePixels: 15, StandUp: false, Stackable: true } } });
      }
    }
    const save = {
      SaveName: def.title || def.id, EpochTime: 0, Date: '', VersionNumber: 'v20.0', GameMode: def.title || def.id, GameType: '', GameComplexity: '',
      PlayingTime: [0, 0], PlayerCounts: [def.seats ? def.seats.min : 1, def.seats ? def.seats.max : 1], Tags: [def.id || 'game'], Gravity: 0.5, PlayArea: 0.5,
      Table: 'Table_Custom_Square', Sky: '', Note: (def.title || def.id) + ' from the tabletop engine. Every object\u2019s memo is its id#copy.', TabStates: {}, Grid: { Type: 0, Lines: false, Color: { r: 0, g: 0, b: 0 }, Opacity: 0.75, ThickLines: false, Snapping: false, Offset: false, BothSnapping: false, xSize: 2, ySize: 2, PosOffset: { x: 0, y: 1, z: 0 } },
      Hands: { Enable: true, DisableUnused: false, Hiding: 0 }, ComponentTags: { labels: [] }, Turns: { Enable: false }, DecalPallet: [], LuaScript: '', LuaScriptState: '', XmlUI: '',
      SnapPoints: snaps, ObjectStates: objects,
    };
    // the drawings each image comes from
    const imgList = [...images.values()].map(x => {
      const c = comp(x.compId);
      let svg;
      if (String(x.field).startsWith('side:')) { const i = Number(x.field.slice(5)); svg = () => def.faces[c.sideFaces[i]](c, i + 1); }
      else if (String(x.field).startsWith('label:')) { const i = Number(x.field.slice(6)); svg = () => labelFace(c.labels && c.labels[i] !== undefined ? c.labels[i] : i + 1); }
      else svg = () => C.render(def, x.compId, x.copy, x.field);
      return { name: x.name, svg, px: x.px, inner: x.inner };
    });
    return { save, images: imgList, sheets, dice, folder };
  }

  // ---- a stored zip (no compression): enough for images that are already PNG ----
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const utf8 = s => new TextEncoder().encode(s);
  function zip(files) {
    const parts = [], central = []; let offset = 0;
    for (const f of files) {
      const name = utf8(f.name), data = typeof f.data === 'string' ? utf8(f.data) : f.data, crc = crc32(data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true);
      parts.push(new Uint8Array(h.buffer), name, data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, offset, true);
      central.push(new Uint8Array(c.buffer), name);
      offset += 30 + name.length + data.length;
    }
    const size = central.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, offset, true);
    const all = parts.concat(central, [new Uint8Array(e.buffer)]), out = new Uint8Array(all.reduce((a, b) => a + b.length, 0));
    let at = 0; for (const p of all) { out.set(p, at); at += p.length; }
    return out;
  }

  // ---- in the browser: draw each SVG to a PNG and pack everything ----
  function png(svg, w, h) {
    return new Promise((res, rej) => {
      const img = new root.Image(), k = Math.min(1, 4096 / Math.max(w, h));
      img.onload = () => { const cv = root.document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); cv.toBlob(b => (b ? b.arrayBuffer().then(a => res({ data: new Uint8Array(a), canvas: cv })) : rej(new Error('could not draw a picture'))), 'image/png'); };
      img.onerror = () => rej(new Error('could not draw a picture'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }
  async function exportZip(def, o = {}) {
    const P = plan(def, o), files = [], drawn = {};
    const dir = (def.id || 'game') + '/';
    const total = P.images.length + P.sheets.length + P.dice.length; let done = 0;
    for (const im of P.images) { const r = await png(im.svg(), im.px[0], im.px[1]); drawn[im.name] = r.canvas; if (!im.inner) files.push({ name: dir + 'images/' + im.name, data: r.data }); if (o.progress) o.progress(++done, total); }
    // six-sided custom dice: each face into its cell of the 768 px picture
    for (const d of P.dice) {
      const cv = root.document.createElement('canvas'); cv.width = 768; cv.height = 768;
      const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 768, 768);
      d.cells.forEach((n, i) => {
        const [col, row] = D6_CELL[i], cx = col * 256 + 128, cy = 256 + row * 256 + 128;
        g.save(); g.translate(cx, cy); if (D6_TURN[i]) g.rotate(Math.PI); g.drawImage(drawn[n], -128, -128, 256, 256); g.restore();
      });
      const b = await new Promise(r => cv.toBlob(r, 'image/png')); files.push({ name: dir + 'images/' + d.name, data: new Uint8Array(await b.arrayBuffer()) });
      if (o.progress) o.progress(++done, total);
    }
    for (const sh of P.sheets) {
      const first = drawn[sh.cells[0]], cw = first.width, ch = first.height, k = Math.min(1, 4096 / Math.max(cw * sh.cols, ch * sh.rows));
      const cv = root.document.createElement('canvas'); cv.width = Math.floor(cw * k) * sh.cols; cv.height = Math.floor(ch * k) * sh.rows;
      const g = cv.getContext('2d');
      sh.cells.forEach((n, i) => g.drawImage(drawn[n], (i % sh.cols) * Math.floor(cw * k), Math.floor(i / sh.cols) * Math.floor(ch * k), Math.floor(cw * k), Math.floor(ch * k)));
      if (sh.hidden && drawn[sh.hidden]) g.drawImage(drawn[sh.hidden], (sh.cols - 1) * Math.floor(cw * k), (sh.rows - 1) * Math.floor(ch * k), Math.floor(cw * k), Math.floor(ch * k));
      const b = await new Promise(r => cv.toBlob(r, 'image/png')); files.push({ name: dir + 'images/' + sh.name, data: new Uint8Array(await b.arrayBuffer()) });
    }
    files.unshift({ name: dir + (def.id || 'game') + '.json', data: JSON.stringify(P.save, null, 2) });
    // the save's picture in Tabletop Simulator's list: a PNG with the save's name, beside it
    if (TL.parts && TL.parts.boxArt) { try { const r = await png(TL.parts.boxArt(def, { width: 512 }), 512, 317); files.splice(1, 0, { name: dir + (def.id || 'game') + '.png', data: r.data }); } catch (e) { /* a save without its picture still loads */ } }
    files.push({ name: dir + 'READ ME.txt', data: readMe(def, P) });
    return new root.Blob([zip(files)], { type: 'application/zip' });
  }
  function readMe(def, P) {
    return [
      (def.title || def.id) + ' for Tabletop Simulator',
      '',
      '1. Put the folder "images" where the export expected it: ' + (P.folder || '(the folder you chose)'),
      '2. Put ' + (def.id || 'game') + '.json in Tabletop Simulator\u2019s Saves folder (on a Mac: Library/Tabletop Simulator/Saves in your home folder; on Windows: Documents/My Games/Tabletop Simulator/Saves).',
      '3. In Tabletop Simulator, open Games > Save & Load and load it.',
      '',
      'To share it online, use Tabletop Simulator\u2019s Cloud Manager (Modding > Cloud Manager) to upload the images, then save again.',
      'Tabletop Simulator 2.0 can also take the images folder in one go with its batch import, or turn them into card sheets with its Sheet Builder.',
      'Each object\u2019s memo is its id and copy (for example mine-dig#2), so every piece can be traced back to the game\u2019s own list.',
      'The rules stay in the engine: Tabletop Simulator gets the pieces and the starting table, and players move them by hand.',
    ].join('\n');
  }
  TL.tts = { plan, zip, exportZip, crc32 };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.tts;
})(typeof window !== 'undefined' ? window : globalThis);
