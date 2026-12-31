// What the sounds measure, and as files to listen to (spec/sound.md):
//   node v2/tools/sounds.js                  the shared set: length, peak, loudness, and loudness on a small speaker
//   node v2/tools/sounds.js kingslayer       a game's own (--all: every game's)
//   node v2/tools/sounds.js kingslayer --wav <folder>      and a .wav of each there, three playings of it, as they differ
'use strict';
const fs = require('fs'), path = require('path'), A = require('../tests/audio'), { GAMES, world } = require('../tests/pages');
const args = process.argv.slice(2), w = args.indexOf('--wav'), to = w >= 0 ? args.splice(w, 2)[1] : null, ids = args.includes('--all') ? [null].concat(GAMES) : [args[0] || null];
for (const id of ids) {
  const book = id && world(id).G.soundBook, N = A.names(book), list = id ? N.own : N.shared; if (!list.length) continue;
  console.log('\n' + (id || 'shared'));
  for (const n of list) {
    const m = A.measure(A.heard(book, n)); console.log('  ' + n.padEnd(10) + String(m.ms).padStart(5) + ' ms' + String(m.peak).padStart(8) + ' dB peak' + String(m.loud).padStart(8) + ' LUFS' + String(m.phone).padStart(8) + ' on a phone');
    if (to) { fs.mkdirSync(to, { recursive: true }); fs.writeFileSync(path.join(to, (id || 'shared') + ' ' + n + '.wav'), A.wav(A.heard(book, n, { n: 3 }))); }
  }
}
