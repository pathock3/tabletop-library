// Ready for Tabletop Simulator (SPEC.md 3.8): seats with TTS colours, the component list and table layout a game
// declares, CSV sheets of pieces, and face drawings that are self-contained SVG at their real size.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadToolkit, ROOT } = require('./helpers');
const TL = loadToolkit();
const C = TL.components;

const svg = ([w, h], body = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#fff"/>${body}</svg>`;
const CARDS = `id,deck,count,name,back,text
mine-dig,mine,3,Dig,mine-back,"Dig two, keep one"
mine-boom,mine,1,"Boom, big",mine-back,"Lose ""all"" gold"
`;
function sample(extra = {}) {
  const rows = TL.csv.components(CARDS, { name: 'cards.csv' });
  return Object.assign({
    id: 'sample', seats: { min: 2, max: 4 },
    setup: () => ({ turn: 0 }), moves: { pass() {} },
    components: C.fromRows(rows, { size: 'poker', face: 'card', extra: r => ({ text: r.text }) }).concat([
      { id: 'd6', kind: 'die', sides: 6, count: 2, name: 'Die' },
      { id: 'gold', kind: 'token', count: 30, name: 'Gold', size: [20, 20], shape: 'circle', face: 'gold', back: 'gold' },
      { id: 'map', kind: 'board', name: 'Map', size: [400, 300], face: 'map', grid: { type: 'hex', cell: 25 } },
    ]),
    faces: {
      card: (c, copy) => svg(C.SIZES.poker, `<text x="5" y="10">${c.name} ${copy}</text>`),
      'mine-back': () => svg(C.SIZES.poker),
      gold: () => svg([20, 20]),
      map: () => svg([400, 300]),
    },
    layout: {
      table: [900, 600],
      zones: { draw: { kind: 'pile', at: [0, 0] }, hand: { kind: 'hand', owner: 'seat', at: [0, -60] }, bank: { kind: 'bag', at: [200, 0] } },
      setup: [{ deck: 'mine', zone: 'draw', faceDown: true }, { component: 'gold', zone: 'bank' }],
    },
  }, extra);
}

test('seats: up to 16, named by Tabletop Simulator colours', () => {
  assert.equal(TL.SEAT_COLOURS.length, 16);
  assert.deepEqual(TL.SEAT_COLOURS.slice(10), ['Navy', 'Pine', 'Mint', 'Tan', 'Sky', 'Plum']);
  const base = { id: 'x', setup: () => ({}), moves: { a() {} } };
  const g = TL.defineGame(Object.assign({}, base, { seats: { min: 2, max: 16 } }));
  assert.equal(g.seatColour(0), 'White'); assert.equal(g.seatColour(15), 'Plum');
  assert.throws(() => TL.defineGame(Object.assign({}, base, { seats: { min: 2, max: 17 } })), /at most 16 seats/);
  const own = TL.defineGame(Object.assign({}, base, { seats: { min: 2, max: 2, colours: ['Red', 'Blue'] } }));
  assert.equal(own.seatColour(1), 'Blue');
  assert.throws(() => TL.defineGame(Object.assign({}, base, { seats: { min: 1, max: 2, colours: ['Red', 'Grey'] } })), /not a Tabletop Simulator player colour/);
  assert.throws(() => TL.defineGame(Object.assign({}, base, { seats: { min: 1, max: 2, colours: ['Red', 'Red'] } })), /its own colour/);
});

test('csv: quoted cells, typed columns, and errors that name the row and column', () => {
  const rows = TL.csv.components(CARDS);
  assert.equal(rows.length, 2);
  assert.equal(rows[1].name, 'Boom, big'); assert.equal(rows[1].text, 'Lose "all" gold'); assert.equal(rows[0].count, 3);
  const t = TL.csv.table('Card Name,Cost,Tags,Rare,Colour\nA,2,x;y,yes,red\n,,,,\n', { columns: { cost: 'int', tags: 'list', rare: 'yesno', colour: ['red', 'blue'] } });
  assert.deepEqual(t, [{ cardname: 'A', cost: 2, tags: ['x', 'y'], rare: true, colour: 'red' }]);
  assert.throws(() => TL.csv.table('cost\nlots\n', { name: 'c.csv', columns: { cost: 'int' } }), /c\.csv row 2, column "cost": "lots" is not a whole number/);
  assert.throws(() => TL.csv.components('id,deck,count,name\na,b,1,A\n', { name: 'c.csv' }), /the column "back" is missing/);
  assert.throws(() => TL.csv.components('id,deck,count,name,back\na,d,1,A,bk\na,d,1,B,bk\n', { name: 'c.csv' }), /row 3: id "a" is already used on row 2/);
  assert.throws(() => TL.csv.components('id,deck,count,name,back\nBig Card,d,1,A,bk\n'), /must be lowercase/);
});

test('components and layout: a good game passes, and every copy has a stable id', () => {
  const def = sample();
  const g = TL.defineGame(def);
  assert.equal(g.id, 'sample');
  const all = C.copies(def.components);
  assert.equal(all.length, 3 + 1 + 2 + 30 + 1);
  assert.deepEqual(all.slice(0, 4).map(x => x.uid), ['mine-dig#1', 'mine-dig#2', 'mine-dig#3', 'mine-boom#1']);
  assert.deepEqual(C.parseUid('mine-dig#2'), { id: 'mine-dig', copy: 2 });
  assert.deepEqual(C.pixels(def.components[0]), [744, 1039], 'a poker card is 744 x 1039 px at 300 dpi');
  assert.equal(C.seatPlaces(def, 4).length, 4);
  assert.deepEqual(C.seatPlaces(def, 2)[0], [0, 300, 270], 'seat 0 sits at the bottom edge, looking up the table');
});

test('components and layout: mistakes fail when the game is defined, all listed at once', () => {
  const broken = sample();
  broken.components = broken.components.concat([
    { id: 'Bad Id', kind: 'card' },
    { id: 'd7', kind: 'die', sides: 7, count: 1, name: 'Odd die' },
    { id: 'odd', kind: 'card', deck: 'mine', count: 1, name: 'Odd', size: 'tarot', face: 'card', back: 'nope' },
    { id: 'gold', kind: 'token', count: 0, name: 'Gold again', size: [20, 20], face: 'gold' },
  ]);
  broken.layout = Object.assign({}, broken.layout, { setup: [{ deck: 'nodeck', zone: 'nowhere' }] });
  let err; try { TL.defineGame(broken); } catch (e) { err = e.message; }
  for (const bit of ['"Bad Id"', 'd7: sides', 'one size per deck', 'back "nope"', 'gold: the id is used twice', 'gold: count', 'zone "nowhere"', 'no deck "nodeck"'])
    assert.ok(err && err.includes(bit), 'should mention ' + bit + '\n' + err);
});

test('faces: every drawing is a self-contained SVG at its real size', () => {
  assert.deepEqual(C.checkFaces(sample()), []);
  assert.match(C.render(sample(), 'mine-dig', 2), /Dig 2/);
  const P = C.svgProblem;
  assert.equal(P(svg([63, 88]), [63, 88]), '');
  assert.match(P(svg([63, 80]), [63, 88]), /real size/);
  assert.match(P('<div></div>', [1, 1]), /starting with <svg/);
  assert.match(P('<svg width="1mm" height="1mm" viewBox="0 0 1 1"></svg>', [1, 1]), /xmlns/);
  assert.match(P(svg([1, 1], '<image href="https://example.com/a.png"/>'), [1, 1]), /outside itself/);
  assert.equal(P(svg([1, 1], '<image href="data:image/png;base64,AAAA"/>'), [1, 1]), '');
  assert.match(P(svg([1, 1], '<rect fill="var(--ink)"/>'), [1, 1]), /CSS variables/);
  const bad = sample(); bad.faces = Object.assign({}, bad.faces, { gold: () => svg([10, 10]) });
  assert.match(C.checkFaces(bad).join('\n'), /gold face: must say width="20mm"/);
});

test('csv.format writes a sheet that reads back the same (quoting only what needs it), and svg() wraps a drawing at its real size', () => {
  const rows = [['id', 'deck', 'count', 'name', 'back', 'text'], ['a', 'd', 2, 'Say "hi", then go', 'b', 'line one\nline two'], ['c', 'd', 1, 'Plain', 'b', '']];
  const text = TL.csv.format(rows);
  assert.match(text, /^id,deck,count,name,back,text\na,d,2,"Say ""hi"", then go",b,"line one\nline two"\nc,d,1,Plain,b,\n$/);
  const back = TL.csv.components(text, { columns: { text: 'text' } });
  assert.equal(back[0].name, 'Say "hi", then go'); assert.equal(back[0].text, 'line one\nline two'); assert.equal(back[1].count, 1);
  const svg = TL.components.svg({ size: 'poker' }, '<text>' + TL.components.xml('a < b & "c"') + '</text>');
  assert.equal(TL.components.svgProblem(svg, [63, 88]), '');
  assert.match(svg, /a &lt; b &amp; &quot;c&quot;/);
});

test('manifest: every physical copy in Tabletop Simulator terms, ready for an exporter (SPEC 3.8)', () => {
  const D = TL.deck52.make({ jokers: 1 });
  const P = TL.parts.make('token', { id: 'coin', name: 'Coin', count: 3, look: 'disc', icon: 'star' });
  const C = TL.parts.make('counter', { id: 'hp', name: 'Health', min: 0, max: 10, look: 'dial' });
  const game = { id: 'm', components: D.components.concat(P.components, C.components, [{ id: 'd6', kind: 'die', sides: 6, count: 2, name: 'Die' }, { id: 'skull', kind: 'die', sides: 6, labels: ['1', '2', '3', '4', '5', 'S'], count: 1, name: 'Skull die' }]),
    faces: Object.assign({}, D.faces, P.faces, C.faces), layout: { table: [600, 400], zones: { deck: { kind: 'pile', at: [0, 0] } }, setup: [{ deck: 'standard', zone: 'deck', faceDown: true }] } };
  const m = TL.components.manifest(game);
  assert.equal(m.length, 53 + 3 + 1 + 2 + 1);
  const ace = m.find(x => x.uid === 'spades-a#1');
  assert.deepEqual([ace.type, ace.memo, ace.zone, ace.faceDown, ace.images.face, ace.images.back], ['Card', 'spades-a#1', 'deck', true, 'spades-a-face.png', 'spades-a-back.png']);
  assert.deepEqual(ace.tags, ['m', 'standard']); assert.deepEqual(ace.size, [63, 88]);
  assert.equal(m.find(x => x.id === 'coin').type, 'Custom_Token');
  assert.equal(m.find(x => x.id === 'hp').type, 'Counter');
  assert.equal(m.find(x => x.id === 'd6').type, 'Die_6'); assert.equal(m.find(x => x.id === 'skull').type, 'Custom_Dice');
  assert.equal(new Set(m.map(x => x.uid)).size, m.length, 'every copy once');
});

test('Tabletop Simulator export: every physical piece becomes a named, traceable object with its pictures', () => {
  const path = require('path'); require(path.join(ROOT, 'v2/demo/game.js'));
  const G = globalThis.WorkbenchGame, P = TL.tts.plan(G, { seats: 1, base: 'file:///x/' });
  const all = []; const walk = o => { all.push(o); (o.ContainedObjects || []).forEach(walk); }; P.save.ObjectStates.forEach(walk);
  const pieces = all.filter(o => o.Memo);
  assert.equal(pieces.length, TL.components.manifest(G).length, 'one object per copy');
  for (const o of pieces) { assert.match(o.Memo, /^[a-z0-9-]+#\d+$/); assert.equal(o.Tags[0], G.id); }
  const deck = all.find(o => o.Name === 'Deck' && o.ContainedObjects.length === 52);
  assert.ok(deck && deck.Transform.rotZ === 180, 'the deck starts face down');
  for (const c of deck.ContainedObjects) assert.ok(c.CustomDeck[Math.floor(c.CardID / 100)].FaceURL.startsWith('file:///x/'));
  assert.equal(new Set(P.images.map(i => i.name)).size, P.images.length);
  for (const i of P.images) assert.match(i.svg(), /^<svg/);
  assert.ok(all.some(o => o.Name === 'HandTrigger'), 'a hand for the seat');
  assert.doesNotThrow(() => JSON.parse(JSON.stringify(P.save)));
  const sheets = TL.tts.plan(G, { seats: 1, base: 'file:///x/', sheets: true });
  assert.ok(sheets.sheets.every(s => s.cols <= 10 && s.rows <= 7 && s.cells.length <= 69));
  const z = TL.tts.zip([{ name: 'a.txt', data: 'hello' }, { name: 'b/c.txt', data: 'hi' }]);
  const dv = new DataView(z.buffer); assert.equal(dv.getUint32(0, true), 0x04034b50); assert.equal(dv.getUint16(z.length - 12, true), 2);
});

test('Tabletop Simulator export: six-sided custom dice become real Custom_Dice with their faces where TTS reads them', () => {
  const game = { id: 'dd', components: [{ id: 'd6', kind: 'die', sides: 6, count: 1, name: 'Die' }, { id: 'skull', kind: 'die', sides: 6, labels: ['1', '2', '3', '4', '5', 'Skull'], count: 2, name: 'Skull die' }, { id: 'd8', kind: 'die', sides: 8, labels: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], count: 1, name: 'Eight' }],
    faces: {}, layout: { table: [600, 400], zones: { tray: { kind: 'area', at: [0, 0] } }, setup: [{ component: 'skull', zone: 'tray' }, { component: 'd6', zone: 'tray' }] } };
  const P = TL.tts.plan(game, { seats: 1, base: 'file:///x/' });
  const all = []; const walk = o => { all.push(o); (o.ContainedObjects || []).forEach(walk); }; P.save.ObjectStates.forEach(walk);
  const skulls = all.filter(o => o.Memo && o.Memo.startsWith('skull#'));
  assert.equal(skulls.length, 2);
  for (const o of skulls) {
    assert.equal(o.Name, 'Custom_Dice'); assert.equal(o.CustomImage.CustomDice.Type, 1); assert.equal(o.CustomImage.ImageURL, 'file:///x/skull-die.png');
    assert.deepEqual(o.RotationValues.map(r => r.Value), ['1', '2', '3', '4', '5', 'Skull']);
    assert.deepEqual(o.RotationValues[0].Rotation, { x: -90, y: 0, z: 0 }); assert.deepEqual(o.RotationValues[5].Rotation, { x: 90, y: 0, z: 0 });
  }
  assert.equal(P.dice.length, 1, 'one picture per die kind, shared by its copies');
  assert.equal(P.dice[0].cells.length, 6);
  const inner = P.images.filter(i => i.inner); assert.equal(inner.length, 6); assert.match(inner[5].svg(), /Skull/);
  const plain = all.find(o => o.Memo === 'd6#1'); assert.equal(plain.Name, 'Die_6'); assert.equal(plain.RotationValues[1].Value, 2);
  assert.equal(all.find(o => o.Memo === 'd8#1').Name, 'Die_8', 'other custom dice keep a standard die, faces named in the description');
});

test('print and play: every printable piece at real size on pages, backs mirrored, a parts list last', () => {
  require('vm').runInThisContext(require('./helpers').read('v2/engine/print.js'));
  require(require('path').join(ROOT, 'v2/template/game.js'));
  const P = TL.print.pages(globalThis.SampleGame, { paper: 'letter' });
  const faces = P.filter(p => /faces/.test(p.svg) && !/backs/.test(p.title));
  assert.equal(faces.length, 6, '52 poker cards, nine to a letter page');
  assert.equal(P.length, 6 * 2 + 1, 'each page of faces has its page of backs, then the parts list');
  assert.equal((faces[0].svg.match(/<image /g) || []).length, 9);
  assert.match(P[0].svg, /width="215.9mm" height="279.4mm"/);
  assert.match(P[P.length - 1].svg, /parts/);
  assert.match(TL.print.pages(globalThis.SampleGame, { paper: 'a4' })[0].svg, /width="210mm"/);
});

test('rules book: made from the game itself (box, setup, How to play)', () => {
  const html = TL.print.rulebook(globalThis.SampleGame);
  assert.match(html, /<h1>Crazy Eights<\/h1>/); assert.match(html, /What is in the box/); assert.match(html, /Setting up/); assert.match(html, /How to play/);
  assert.ok((html.match(/<figure>/g) || []).length >= 52);
});
