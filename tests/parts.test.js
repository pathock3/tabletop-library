// TL.parts (SPEC 3.9): the kinds of piece any game can use, each with several looks. Every kind and look must make
// components that pass SPEC 3.8's checks and drawings that are self-contained SVG of their real size.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadToolkit } = require('./helpers');
const TL = loadToolkit();
const C = TL.components, P = TL.parts;

const balanced = svg => { const stack = []; const re = /<(\/?)([a-zA-Z][\w:-]*)\b[^>]*?(\/?)>/g; let m;
  while ((m = re.exec(svg))) { if (m[3]) continue; if (!m[1]) stack.push(m[2]); else if (stack.pop() !== m[2]) return false; } return !stack.length; };
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const OPTS = {
  token: look => ({ id: 'tok-' + look, name: 'Token', count: 3, look, icon: 'burst', label: '2', fill: '#cf2f2f', byCopy: [{ fill: '#2b86d1' }, { fill: '#e8344e', label: '' }] }),
  counter: look => ({ id: 'cnt-' + look, name: 'Health', count: 2, look, min: 0, max: 11, start: 10, icon: 'heart' }),
  track: look => ({ id: 'trk-' + look, name: 'Board', look, tracks: [{ id: 'hp', name: 'Health', from: 0, to: 10, start: 10, icon: 'heart' }, { id: 'round', name: 'Round', from: 1, to: 4, labels: ['a', 'b', 'c', 'd'] }] }),
  card: look => ({ id: 'crd-' + look, name: 'Brock', deck: 'trainers', back: 'trainer-back', look, subtitle: 'Gym leader', image: PNG, lines: ['Ground', 'Two Pokémon'] }),
};
function everything() {
  const sets = [];
  for (const kind of P.kinds()) for (const look of P.looks(kind)) sets.push(P.make(kind, OPTS[kind](look)));
  for (const look of P.looks('back')) sets.push(P.back(look === 'framed' ? 'trainer-back' : 'back-' + look, { look, title: 'Trainers', fill: '#0a2c66', picture: '<svg viewBox="0 0 250 350" width="250"><rect width="250" height="350"/></svg>' }));
  return P.combine(...sets);
}

test('parts: every kind and look makes pieces that pass SPEC 3.8 and draw at their real size', () => {
  assert.deepEqual(P.kinds(), ['token', 'counter', 'track', 'card']);
  for (const kind of P.kinds()) assert.ok(P.looks(kind).length >= 2, kind + ' has several looks');
  assert.ok(P.looks('back').length >= 2);
  const all = everything(), G = { id: 'parts', components: all.components, faces: all.faces };
  G.components.push({ id: 'striped-card', kind: 'card', deck: 'other', name: 'Other', count: 1, size: 'poker', face: 'back-striped', back: 'back-striped' });
  assert.deepEqual(C.problems(G), []);
  assert.deepEqual(C.checkFaces(G), []);
  for (const c of G.components) for (const copy of [1, 2, 3]) {
    const svg = C.render(G, c.id, Math.min(copy, c.count), 'face');
    assert.ok(balanced(svg), c.id + ' copy ' + copy + ': every tag closed');
  }
});

test('parts: looks, colours, copies and variants', () => {
  const t = P.make('token', { id: 'damage', name: 'Damage', count: 4, look: { name: 'chip', stripe: '#000000' }, icon: 'burst', fill: '#cf2f2f', byCopy: k => ({ label: String(k) }) });
  const c = t.components[0], face = n => t.faces[c.face](c, n);
  assert.equal(c.kind, 'token'); assert.equal(c.shape, 'circle'); assert.equal(c.back, c.face);
  assert.deepEqual(c.part.look, 'chip');
  assert.match(face(1), /fill="#cf2f2f"/); assert.match(face(1), /fill="#000000"/);
  assert.match(face(3), />3<\/text>/);
  // the same kind in another look, as another game would style it
  const other = P.make('token', { id: 'damage', name: 'Damage', count: 4, look: 'cube', fill: '#ffffff', label: '1' });
  assert.equal(other.components[0].shape, 'rounded'); assert.notEqual(other.faces[other.components[0].face](other.components[0], 1), face(1));
  // variants: one component each, sharing the look
  const v = P.make('token', { id: 'status', name: 'Status', count: 10, look: 'disc', variants: [{ id: 'poison', name: 'Poison', icon: 'drop', fill: '#6a3fa0' }, { id: 'stun', name: 'Stun', icon: 'bolt', fill: '#f9a825', count: 6 }] });
  assert.deepEqual(v.components.map(x => [x.id, x.count]), [['poison', 10], ['stun', 6]]);
  assert.equal(P.inkFor('#f9a825'), '#1d1712'); assert.equal(P.inkFor('#6a3fa0'), '#ffffff');
  // a look of the game's own, for this piece only, and one added for every game
  const own = P.make('token', { id: 'own', name: 'Own', look: (cc, copy, s) => `<circle cx="10" cy="10" r="9" fill="${s.fill}"/>`, fill: '#123456' });
  assert.match(own.faces['own-face'](own.components[0], 1), /#123456/);
  P.addLook('token', 'test-ring', (cc, copy, s) => `<circle cx="10" cy="10" r="8" fill="none" stroke="${s.fill}"/>`);
  assert.ok(P.looks('token').includes('test-ring'));
  assert.throws(() => P.make('token', { id: 'x', name: 'X', look: 'nope' }), /no look "nope"/);
  assert.throws(() => P.make('widget', { id: 'x', name: 'X' }), /no kind "widget"/);
  assert.throws(() => P.combine(t, t), /two drawings are called damage-face/);
});

test('parts: counters and tracks say what they hold', () => {
  const h = P.make('counter', { id: 'health', name: 'Health', min: 0, max: 11 }).components[0];
  assert.deepEqual(h.counter, { min: 0, max: 11, start: 0 });
  assert.throws(() => P.make('counter', { id: 'bad', name: 'Bad', min: 3, max: 1 }), /min < max/);
  assert.throws(() => P.make('counter', { id: 'bad', name: 'Bad', min: 0, max: 5, start: 9 }), /start must be between/);
  const strip = P.make('track', { id: 'board', name: 'Board', tracks: [{ id: 'hp', name: 'Health', from: 0, to: 10, start: 10 }, { id: 'grit', name: 'Grit', from: 0, to: 6 }] }).components[0];
  const [W, H] = C.sizeOf(strip);
  for (const [t, v] of [['hp', 0], ['hp', 10], ['grit', 6]]) { const [x, y] = P.spaceAt(strip, t, v); assert.ok(x > 0 && x < W && y > 0 && y < H, t + ' ' + v + ' is on the board'); }
  assert.ok(P.spaceAt(strip, 'hp', 10)[0] > P.spaceAt(strip, 'hp', 0)[0], 'a strip counts left to right');
  assert.equal(P.spaceAt(strip, 'grit', 7), null);
  const ladder = P.make('track', { id: 'lb', name: 'Leaderboard', look: 'ladder', tracks: [{ id: 'n', from: 0, to: 10 }] }).components[0];
  assert.ok(P.spaceAt(ladder, 'n', 10)[1] < P.spaceAt(ladder, 'n', 0)[1], 'a ladder counts upwards');
  assert.throws(() => P.make('track', { id: 'x', name: 'X', tracks: [{ id: 'a', from: 1, to: 3, labels: ['one'] }] }), /one label per space/);
  assert.throws(() => P.make('card', { id: 'x', name: 'X', deck: 'd', back: 'b', image: 'https://example.com/a.png' }), /data: image/);
});

test('rules cards: text wraps and takes the biggest size that fits, with bold words and inline icons', () => {
  const TL = globalThis.TL;
  const mk = text => TL.parts.make('card', { id: 'x', name: 'X', deck: 'd', back: 'b', look: 'rules', cost: 3, art: 'bolt', subtitle: 'Spell', stats: { bl: 2, br: 4 }, text });
  const short = mk('Draw 2.'), long = mk('Draw 2 cards. Then each other player discards a card of their choice, and you gain 1 {gem} for every card discarded this way, up to 3. **Trash** this card.');
  const size = set => Math.max(...[...set.faces['x-face'](set.components[0], 1).matchAll(/font-size="([\d.]+)"/g)].map(m => Number(m[1])).filter(n => n < 5.3));
  const svgShort = short.faces['x-face'](short.components[0], 1), svgLong = long.faces['x-face'](long.components[0], 1);
  assert.ok(TL.components.svgProblem(svgLong, [63, 88]) === null || !TL.components.svgProblem(svgLong, [63, 88]));
  assert.match(svgLong, /font-weight="800"[^>]*>Trash</, 'bold words');
  assert.ok((svgLong.match(/<path/g) || []).length >= 2, 'the art icon and the inline gem icon');
  const sizes = svg => [...svg.matchAll(/<text [^>]*font-size="([\d.]+)"[^>]*>(?:Draw|Trash)/g)].map(m => Number(m[1]));
  assert.ok(sizes(svgShort)[0] > sizes(svgLong)[0], 'short text is drawn bigger than long text');
  assert.ok(sizes(svgLong)[0] >= 2.6, 'never smaller than the floor');
  assert.throws(() => TL.parts.make('card', { id: 'y', name: 'Y', deck: 'd', back: 'b', look: 'rules', art: 'nope' }), /not an icon/);
  TL.parts.addIcon('coinx', 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Z');
  assert.match(mk('Gain {coinx}').faces['x-face'](mk('Gain {coinx}').components[0], 1), /M12 2a10/, 'a game can add a keyword icon');
  void size;
});

test('the moves card look: a strip of tags, name, health and level, a cropped sprite, the ability, and six move cells 6-5-4 left and 3-2-1 right', () => {
  const c = { id: 'mon', kind: 'card', name: 'Pikachu', deck: 'd', count: 1, size: 'poker', title: 'Pikachu', hp: 8, level: 40, image: PNG, crop: [1, 1, 3],
    strip: [{ text: 'Electric', fill: '#f9a825' }, { text: 'weak: Ground ×2', fill: '#8d6e63' }], text: 'Each round, only the first attack against it can hit',
    cells: [{ text: '1 Recoil' }, {}, { text: '2⚔', fill: '#ffe9a0' }, { text: '3⚔' }, { text: '3⚔ ◀▲' }, { text: '3⚔ Stun' }] };
  const svg = P.draw('card', 'moves', c, 1, { fill: '#ffe9a0' });
  assert.ok(balanced(svg));
  assert.match(svg, /^<svg[^>]*viewBox="0 0 63(\.\d+)? 88/);
  for (const t of ['Electric', 'weak: Ground ×2', 'Pikachu', '♥ 8', 'Lv 40', 'Recoil', 'Stun']) assert.ok(svg.includes(C.xml(t)), t);
  assert.match(svg, /viewBox="0 0 1 1"[^>]*><image width="3"/, 'the first frame of the sprite strip');
  // the numbers in the cells' corners: 6, 5, 4 down the left column, 3, 2, 1 down the right
  const nums = [...svg.matchAll(/font-weight="900"[^>]*>([1-6])<\/text>/g)].map(m => m[1]);
  assert.deepEqual(nums, ['6', '5', '4', '3', '2', '1']);
  assert.ok(P.looks('card').includes('moves'));
});

test('box art: made from the game itself, a self-contained SVG with its title and a fan of its own cards', () => {
  for (const f of ['pieces', 'game']) require('vm').runInThisContext(require('./helpers').read(`tests/samples/crazy-eights/${f}.js`), { filename: `crazy-eights/${f}.js` });
  const svg = TL.parts.boxArt(globalThis.CrazyEightsGame);
  assert.match(svg, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  assert.ok(svg.includes('Crazy Eights') && svg.includes('2–5 players'));
  assert.equal((svg.match(/<image /g) || []).length, 3);
  assert.doesNotMatch(svg, /https?:\/\/(?!www\.w3\.org)/, 'nothing fetched from outside');
});
