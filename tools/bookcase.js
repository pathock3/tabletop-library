#!/usr/bin/env node
// Draws the library's bookcase: writes engine/offline/bookcase.js, which holds the grain of the walnut and the arched top with the library's name on it.
//   TL_NODE_DEPS=<folder> node tools/bookcase.js      (needs opentype.js there, spec/testing.md, and Playwright with Chromium)
//   … node tools/bookcase.js --words                  only the lettering, after a heading over the shelves changed (LIBRARY.shelves in index.html): the grain stays, and it needs no Playwright
// The grain is a small picture and the lettering is shapes, so an iPad has nothing to work out while the shelf scrolls and needs no typeface.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const ot = require(path.join(process.env.TL_NODE_DEPS || '/tmp/deps', 'node_modules', 'opentype.js'));
const buf = fs.readFileSync(path.join(root, 'covers/drawings/fonts/cinzel.ttf'));
const F = ot.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));

// a line of lettering on a curve: the ends at height y, the middle `rise` higher
function lettering(text, cx, y, w, rise) {
  const gs = F.stringToGlyphs(text), kern = i => (i < gs.length - 1 ? F.getKerningValue(gs[i], gs[i + 1]) : 0);
  const size = w / (gs.reduce((s, g, i) => s + g.advanceWidth + kern(i), 0) / F.unitsPerEm), k = size / F.unitsPerEm;
  let x = cx - w / 2, d = '';
  gs.forEach((g, i) => {
    const mid = x + g.advanceWidth * k / 2, u = (mid - cx) / (w / 2), a = Math.atan(2 * rise * u / (w / 2)), my = y - rise * (1 - u * u), c = Math.cos(a), s = Math.sin(a);
    const at = (px, py) => { const X = px - g.advanceWidth * k / 2; return `${+(mid + X * c - py * s).toFixed(1)} ${+(my + X * s + py * c).toFixed(1)}`; };
    for (const q of g.getPath(0, 0, size).commands) d += q.type === 'Z' ? 'Z' : q.type + (q.type === 'Q' ? at(q.x1, q.y1) + ' ' : q.type === 'C' ? at(q.x1, q.y1) + ' ' + at(q.x2, q.y2) + ' ' : '') + at(q.x, q.y);
    x += (g.advanceWidth + kern(i)) * k;
  });
  return d;
}
// the top: `w` wide, `h` high with its cap; the arch stands `lift` above the shoulders
function crest(w, h, cap, lift, lines) {
  const b = h - cap, m = w / 2, e = w * .02, arch = (o, x) => `M${x} ${lift + o}H${w * .15}C${w * .21} ${lift + o} ${w * .25} ${o} ${m} ${o}S${w * .79} ${lift + o} ${w * .85} ${lift + o}H${w - x}`;
  return { w, h, b, cap, shape: arch(1, e) + `V${b}H${e}Z`, light: arch(2, e), groove: arch(13, e + 14), name: lines.map(l => lettering(...l)).join('') };
}
const wide = crest(1000, 130, 26, 28, [['Patrick’s Tabletop Library', 500, 89, 745, 25]]);
const phone = crest(500, 143, 20, 22, [['Patrick’s', 250, 61, 170, 6], ['Tabletop Library', 250, 109, 376, 14]]);

// the headings over the shelves: straight, in the same letters; h is the height of a line
const words = Object.fromEntries(new Function(/<script id="data">([\s\S]*?)<\/script>/.exec(fs.readFileSync(path.join(root, 'index.html'), 'utf8'))[1] + '; return LIBRARY;')().shelves.map(s => s[1]).filter(Boolean).map(t => { const w = Math.round(F.getAdvanceWidth(t, 40)); return [t, { w: w + 4, h: 40, d: lettering(t, w / 2 + 2, 33, w, 0) }]; }));

const FILE = path.join(root, 'engine/offline/bookcase.js');
async function grains() {
  if (process.argv.includes('--words')) { const w = {}; new Function('window', fs.readFileSync(FILE, 'utf8'))(w); return { grain: w.TLBookcase.grain, up: w.TLBookcase.up }; }
  const b = await require('playwright').chromium.launch(), p = await b.newPage();
  const grain = up => p.evaluate(async up => {
    const [W, H] = up ? [120, 800] : [800, 240], f = up ? '.13 .005' : '.005 .13';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="4" seed="11" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .05 0 0 0 0 .02 0 0 0 0 .01 1.8 0 0 0 -.62"/></filter><rect width="${W}" height="${H}" filter="url(#g)"/></svg>`;
    const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(svg); await i.decode();
    const c = document.createElement('canvas'); c.width = W / 2; c.height = H / 2; c.getContext('2d').drawImage(i, 0, 0, W / 2, H / 2);          // (half as fine as it is shown: a quarter of the bytes, and softer)
    return c.toDataURL('image/webp', .5);
  }, up);
  const out = { grain: await grain(false), up: await grain(true) }; await b.close(); return out;
}
(async () => {
  const out = Object.assign(await grains(), { wide, phone, words });
  fs.writeFileSync(FILE, '/* The library\'s bookcase (index.html): the grain of the walnut, lying and standing, the arched top for a wide screen and for a phone, and the headings over the shelves. Written by tools/bookcase.js: change it there. */\n'
    + 'window.TLBookcase = ' + JSON.stringify(out, null, 1) + ';\n');
  for (const k in out) console.log(k, JSON.stringify(out[k]).length);
})();
