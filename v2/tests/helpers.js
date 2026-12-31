// Shared by the v2 tests: load a v2 game (the toolkit, the game's own rule scripts and its game.js) into this Node process,
// in one place, for the tests in v2/tests and in each game's folder.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..', '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
// a page's one engine tag (engine/all.js) stands for every engine file, in the order all.js lists them
const engineFiles = () => JSON.parse(/const FILES = (\[[\s\S]*?\]);/.exec(read('v2/engine/all.js'))[1]);
const expandEngine = html => html.replace(/<script src="([^"]*)engine\/all\.js"><\/script>/g, (t, pre) => engineFiles().map(f => `<script src="${pre}engine/${f}.js"></script>`).join('\n'));
const scriptsOf = html => { const out = {}; const re = /<script id="(\w+)">([\s\S]*?)<\/script>/g; let m; while ((m = re.exec(html))) out[m[1]] = m[2]; return out; };
const run = (code, file) => vm.runInThisContext(code, { filename: file });

// the engine's files that have no DOM (the rules modules too), in the order a page loads them
const MODULES = ['zones', 'turns', 'cards', 'deck52', 'melds', 'decks', 'market', 'draft', 'tricks', 'dice', 'tokens', 'marks', 'duel', 'grid', 'track', 'places', 'auction', 'secret', 'effects', 'scoring', 'campaign', 'memory', 'tiles', 'roles', 'match', 'house', 'sheet', 'trade'];
const ENGINE = ['core', 'profiles', 'store', 'achievements', 'net', 'csv', 'components', 'parts', ...MODULES.map(m => 'modules/' + m), 'bots', 'testing'];
function loadToolkit() { if (!globalThis.TL || !globalThis.TL.History) for (const f of ['core', 'profiles', 'store', 'achievements', 'net', 'csv', 'components', 'parts']) run(read(`v2/engine/${f}.js`), `v2/engine/${f}.js`);
  if (!globalThis.TL.zones) for (const f of ENGINE.slice(8)) run(read(`v2/engine/${f}.js`), `v2/engine/${f}.js`);
  return globalThis.TL; }
// rules: the ids of the page's own scripts to run (never the screen), in page order; names: the globals to hand back
function loadGame(id, rules, names) {
  loadToolkit();
  const s = scriptsOf(read(`v2/games/${id}/index.html`));
  for (const r of rules) { if (!(r in s)) throw new Error(id + ': no script ' + r); run(s[r], `v2/games/${id}/index.html#${r}`); }
  if (fs.existsSync(path.join(ROOT, `v2/games/${id}/pieces.js`))) run(read(`v2/games/${id}/pieces.js`), `v2/games/${id}/pieces.js`);          // the game's physical pieces (SPEC 3.8), as the page loads them
  run(read(`v2/games/${id}/game.js`), `v2/games/${id}/game.js`);
  return run('({ ' + names.join(', ') + ' })', 'globals');
}
// SPEC 3.8: a game's pieces. Returns every problem found (an empty list when all is well):
//   the component list and layout pass TL.components.check; every face, back and die side draws as a self-contained SVG
//   of the piece's real size with every tag closed; pieces.csv is exactly the sheet the game's pieces.js makes;
//   the page loads csv.js, components.js, parts.js and pieces.js before game.js.
function piecesProblems(id, G, P) {
  const TL = globalThis.TL, C = TL.components, out = C.problems(G).concat(C.checkFaces(G));
  const balanced = svg => { const stack = []; const re = /<(\/?)([a-zA-Z][\w:-]*)\b[^>]*?(\/?)>/g; let m;
    while ((m = re.exec(svg))) { if (m[3]) continue; if (!m[1]) stack.push(m[2]); else if (stack.pop() !== m[2]) return false; } return !stack.length; };
  for (const c of G.components) for (const f of c.kind === 'die' ? [] : ['face', 'back', 'hiddenFace'].filter(k => c[k] !== undefined)) {
    for (const copy of [1, c.count || 1]) { const svg = C.render(G, c.id, copy, f); if (!balanced(svg)) out.push(c.id + ' ' + f + ' (copy ' + copy + '): a tag is not closed'); }
  }
  const file = path.join(ROOT, `v2/games/${id}/pieces.csv`);
  if (!fs.existsSync(file)) out.push(`v2/games/${id}/pieces.csv is missing (node v2/tools/pieces-csv.js ${id})`);
  else if (fs.readFileSync(file, 'utf8') !== P.csv) out.push(`v2/games/${id}/pieces.csv differs from the game's pieces (node v2/tools/pieces-csv.js ${id})`);
  const html = expandEngine(read(`v2/games/${id}/index.html`)), at = src => html.indexOf(`<script src="${src}"></script>`);
  for (const src of ['../../engine/csv.js', '../../engine/components.js', '../../engine/parts.js', 'pieces.js']) if (at(src) < 0 || at(src) > at('game.js')) out.push(`the page does not load ${src} before game.js`);
  return out;
}
module.exports = { MODULES, ENGINE, ROOT, read, scriptsOf, loadToolkit, loadGame, piecesProblems, engineFiles, expandEngine };
