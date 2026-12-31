#!/usr/bin/env node
// Box covers (docs/box-art.md): draws covers/drawings/<id>.js and writes covers/<id>.js, the picture the shelf shows.
//   node tools/covers.js <game id ...>      draw these (all of them with none named), and say what is wrong with one that would not show
//   node tools/covers.js --check            write nothing: do the pictures match their drawings?
// Needs opentype.js in TL_NODE_DEPS (spec/testing.md).
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', 'covers'), DRAWINGS = path.join(DIR, 'drawings');
const ids = () => fs.readdirSync(DRAWINGS).filter(f => f.endsWith('.js') && f !== 'kit.js').map(f => f.slice(0, -3));
const fileOf = (id, svg) => `// The box of ${id}, made by tools/covers.js from covers/drawings/${id}.js: change the drawing, not this.\nCOVERS[${JSON.stringify(id)}] = ${JSON.stringify(svg)};\n`;
const svgOf = id => { const COVERS = {}; new Function('COVERS', fs.readFileSync(path.join(DIR, id + '.js'), 'utf8'))(COVERS); return COVERS[id]; };
// what keeps a browser from showing a picture: tags left open, an attribute given twice, a name (id) that is missing or taken twice, numbers that are none
function faults(svg) {
  const bad = [], open = [], names = new Set();
  if (!/^<svg viewBox="0 0 300 380" role="img" aria-label="[^"]+">/.test(svg)) bad.push('its first tag');
  if (/NaN|undefined|Infinity/.test(svg)) bad.push('a number that is none');
  for (const [tag, close, name, rest, self] of svg.matchAll(/<(\/?)([\w-]+)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>/g)) {
    if (close) { if (open.pop() !== name) bad.push('a stray ' + tag); continue; }
    const at = [...rest.matchAll(/([\w:-]+)="([^"]*)"/g)], twice = at.map(a => a[1]).filter((a, i, all) => all.indexOf(a) !== i);
    if (twice.length) bad.push(name + ' has ' + twice[0] + ' twice'); if (!self) open.push(name);
    for (const [, a, v] of at) if (a === 'id') { if (names.has(v)) bad.push('id ' + v + ' twice'); names.add(v); }
  }
  if (open.length) bad.push('left open: ' + open.join(', '));
  if (svg.replace(/<\/?[\w-]+(?:\s+[\w:-]+="[^"<]*")*\s*\/?>/g, '').trim()) bad.push('something that is no tag');
  for (const [, n] of svg.matchAll(/(?:url\(|href=")#([\w-]+)/g)) if (!names.has(n)) bad.push('#' + n + ' is not there');
  return [...new Set(bad)];
}
module.exports = { ids, fileOf, svgOf, faults };
if (require.main === module) {
  const check = process.argv.includes('--check'), named = process.argv.slice(2).filter(a => !a.startsWith('--')); let wrong = 0;
  for (const id of named.length ? named : ids()) {
    const svg = require(path.join(DRAWINGS, id + '.js')), to = path.join(DIR, id + '.js'), text = fileOf(id, svg), bad = faults(svg);
    if (check && (!fs.existsSync(to) || fs.readFileSync(to, 'utf8') !== text)) bad.push('covers/' + id + '.js is not what the drawing gives');
    if (!check && !bad.length) fs.writeFileSync(to, text);
    console.log(id + ': ' + (bad.length ? 'WRONG: ' + bad.join('; ') : (check ? 'as drawn, ' : 'written, ') + Math.round(text.length / 1024) + ' KB')); if (bad.length) wrong++;
  }
  process.exit(wrong ? 1 : 0);
}
