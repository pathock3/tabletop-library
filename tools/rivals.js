#!/usr/bin/env node
// Who there is to play against in the whole library, for its Rivals page (engine/offline/rivals-shelf.js). tools/build.js puts the answer into the page as it builds, so it is never
// out of date: a game is on that page as soon as it has a campaign of rivals on the five levels (spec/rivals.md).   node tools/rivals.js   shows it
//   list() -> [{ id, rivals: [{ id, name, what, tag: 'Skilled · Aggressive', face, colour, svg, bars: [[name, 0 … 100]], after: the rival to beat first, or '', best: how the best score reads, where it is not most points }] }]
const fs = require('fs'), path = require('path');
const { world } = require('../tests/pages');
const Cap = s => String(s).charAt(0).toUpperCase() + String(s).slice(1);

// a rival's picture as one drawing that needs nothing else: the first one the game's own `art` makes of them, or the emoji it shows. A picture that leans on the game's page (a gradient kept there) is no use here
function drawing(TL, G, L, who) {
  const T = G.table, own = T && T.rivals && T.rivals.art; if (!own || !T.art) return '';
  // (a game against them, as it begins: a picture may go by who plays in which colour)
  let view = {}; try { const o = TL.campaign.start(L); view = TL.view(G, TL.newGame(G, { seats: o.players.length, seed: 1, level: L.id, players: o.players, names: o.players.map(p => p.name) }), 0); } catch (e) { /* then without one */ }
  const part = (...a) => ({ kids: a }), t = new Proxy({ art: (name, args) => ({ svg: T.art[name] ? T.art[name](...[].concat(args === undefined ? [] : args)) : '' }), view, v: {}, bots: {}, names: [] }, { get: (o, k) => (k in o ? o[k] : part) });
  const find = x => (!x || typeof x !== 'object' ? '' : typeof x.svg === 'string' ? x.svg : Object.values(x).reduce((got, k) => got || find(k), ''));
  const emoji = x => (typeof x === 'string' ? (/^\p{Extended_Pictographic}[\p{Extended_Pictographic}\u200d\ufe0f\p{Emoji_Modifier}]*$/u.test(x) ? x : '') : !x || typeof x !== 'object' ? '' : Object.values(x).reduce((got, k) => got || emoji(k), ''));
  let svg = '', made; try { made = own(t, who); svg = find(made); } catch (e) { return ''; } if (!svg) return emoji(made);
  const needs = [...svg.matchAll(/url\(#([\w-]+)\)|href="#([\w-]+)"/g)].map(m => m[1] || m[2]); return /^<svg/.test(svg) && needs.every(id => svg.includes(`id="${id}"`)) ? svg : '';
}
function list(ids = fs.readdirSync(path.join(__dirname, '..', 'games')).filter(d => fs.existsSync(path.join(__dirname, '..', 'games', d, 'index.html'))).sort()) {
  return ids.filter(id => fs.readdirSync(path.join(__dirname, '..', 'games', id)).some(f => /\.js$/.test(f) && /TL\.rivals\.make\(/.test(fs.readFileSync(path.join(__dirname, '..', 'games', id, f), 'utf8')))).map(id => {
    const { TL, G } = world(id), R = G.rivals, free = !G.campaign || G.campaign.linear === false;
    return { id, rivals: !R || !G.campaign ? [] : R.list.map((L, i) => { const who = R.who(L.level, { camp: i }), pic = who.face || drawing(TL, G, L, Object.assign({ mood: '', seat: 1 }, who)); return { id: L.id, name: Cap(who.name), what: who.what || '', tag: who.label, face: /^</.test(pic) ? '' : pic, colour: who.colour || '', svg: /^</.test(pic) ? pic : '',
      bars: R.skills(L.level, { camp: i }).map(k => [k.name, Math.round(k.value * 100)]), after: free || !i ? '' : R.list[i - 1].id, best: R.best.own ? Object.assign({ as: R.best.as, name: R.best.name, say: R.best.pattern }, R.best.until ? { until: { as: R.best.until.as, name: R.best.until.name, say: R.best.until.pattern } } : {}) : undefined }; }) };
  }).filter(g => g.rivals.length);
}
module.exports = { list };
if (require.main === module) for (const g of list()) { console.log(g.id); for (const r of g.rivals) console.log('  ' + [r.name, r.tag, r.what, r.face || (r.svg ? 'drawn' : 'no picture'), r.bars.map(b => b.join(' ')).join(', ')].join(' | ')); }
