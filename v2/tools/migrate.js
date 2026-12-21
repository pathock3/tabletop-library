#!/usr/bin/env node
// Makes the v2 copy of an old game:   node v2/tools/migrate.js <game id>
// The old page (games/<id>/index.html) is never changed. Its copy (v2/games/<id>/index.html) gets:
//   - the toolkit's scripts (v2/engine/*.js) before the game's own scripts, and the game's hooks.js after them
//     (the build pastes them all into the published page, so it is still one file)
//   - the icons' address one folder further up
//   - the small edits listed in v2/games/<id>/migrate.json: each is a text replacement inside one named <script>,
//     and must match exactly the number of times it says, or nothing is written.
// The game's rules (its data, engine and bots scripts) are copied byte for byte; a test checks that they stay so.
// After migration the v2 copy is where the game lives on (v2/CLAUDE.md): this script is for moving a game over once.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', '..');
const id = process.argv[2];
if (!id) { console.error('usage: node v2/tools/migrate.js <game id>'); process.exit(1); }
const src = path.join(root, 'games', id, 'index.html');
const dir = path.join(root, 'v2', 'games', id);
const cfg = JSON.parse(fs.readFileSync(path.join(dir, 'migrate.json'), 'utf8'));
let html = fs.readFileSync(src, 'utf8');

const ENGINE = ['core', 'store', 'net', 'table', 'csv', 'components', 'parts'];
const count = (s, f) => s.split(f).length - 1;
function inScript(name, fn) {
  const re = new RegExp('(<script id="' + name + '">)([\\s\\S]*?)(</script>)');
  const m = re.exec(html);
  if (!m) throw new Error(id + ': no <script id="' + name + '">');
  html = html.slice(0, m.index) + m[1] + fn(m[2]) + m[3] + html.slice(m.index + m[0].length);
}
for (const e of cfg.edits || []) {
  inScript(e.script, body => {
    const n = count(body, e.find);
    if (n !== (e.count || 1)) throw new Error(`${id}: "${e.find.slice(0, 60)}" is in <script id="${e.script}"> ${n} times, not ${e.count || 1}`);
    return body.split(e.find).join(e.replace);
  });
}
// icons and favicon: one folder further from the site's root
const before = count(html, '"../../assets/');
html = html.split('"../../assets/').join('"../../../assets/');
if (!before) throw new Error(id + ': no icon links found');
// the toolkit goes in before the game's first script; the hooks after its last
const first = html.indexOf('<script id="');
if (first < 0) throw new Error(id + ': no game scripts');
html = html.slice(0, first) + ENGINE.map(n => `<script src="../../engine/${n}.js"></script>\n`).join('') + html.slice(first);
const last = html.lastIndexOf('</script>') + '</script>'.length;
const own = ['pieces.js', 'game.js', 'hooks.js'].filter(f => fs.existsSync(path.join(dir, f)));          // the game's physical pieces (SPEC 3.8), the game in the toolkit's shape, then how the page connects to the toolkit
html = html.slice(0, last) + own.map(f => `\n<script src="${f}"></script>`).join('') + html.slice(last);
fs.writeFileSync(path.join(dir, 'index.html'), html);
console.log('wrote', path.relative(root, path.join(dir, 'index.html')), '(' + (cfg.edits || []).length + ' edits)');
