// Shared by the v2 tests: load a v2 game (the toolkit, the game's own rule scripts and its game.js) into this Node process,
// the way the old games' tests/load.js do, and compare a v2 page with the old page it came from.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..', '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const scriptsOf = html => { const out = {}; const re = /<script id="(\w+)">([\s\S]*?)<\/script>/g; let m; while ((m = re.exec(html))) out[m[1]] = m[2]; return out; };
const run = (code, file) => vm.runInThisContext(code, { filename: file });

function loadToolkit() { if (!globalThis.TL || !globalThis.TL.History) for (const f of ['core', 'store', 'net', 'csv', 'components']) run(read(`v2/engine/${f}.js`), `v2/engine/${f}.js`); return globalThis.TL; }
// rules: the ids of the page's own scripts to run (never the screen), in page order; names: the globals to hand back
function loadGame(id, rules, names) {
  loadToolkit();
  const s = scriptsOf(read(`v2/games/${id}/index.html`));
  for (const r of rules) { if (!(r in s)) throw new Error(id + ': no script ' + r); run(s[r], `v2/games/${id}/index.html#${r}`); }
  run(read(`v2/games/${id}/game.js`), `v2/games/${id}/game.js`);
  return run('({ ' + names.join(', ') + ' })', 'globals');
}
module.exports = { ROOT, read, scriptsOf, loadToolkit, loadGame };
