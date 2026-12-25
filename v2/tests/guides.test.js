// The guides a coding session reads (CLAUDE.md, v2/CLAUDE.md, v2/SPEC.md and v2/spec/, docs/, .claude/skills/) match the
// code. Patrick, 2026-12-25: "keep these updated as we make other changes". What a machine can check is checked here: the
// files, commands and TL names they mention exist, every engine file, tool, test file and game is covered, the guides that load
// into every session stay short, and the add-a-game recipe still makes a working game. A failure says which guide to change.
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const { ROOT, read, engineFiles, MODULES } = require('./helpers');

const has = rel => fs.existsSync(path.join(ROOT, rel));
const list = (dir, re) => fs.readdirSync(path.join(ROOT, dir)).filter(f => re.test(f)).map(f => dir + '/' + f);
const walk = dir => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(dir + '/' + e.name) : [dir + '/' + e.name]));
const GAMES = fs.readdirSync(path.join(ROOT, 'v2/games')).filter(d => has(`v2/games/${d}/index.html`));
const SKILLS = has('.claude/skills') ? fs.readdirSync(path.join(ROOT, '.claude/skills')).map(d => `.claude/skills/${d}/SKILL.md`) : [];
const MAIN = ['CLAUDE.md', 'v2/CLAUDE.md'];
const NOTES = GAMES.map(g => `v2/games/${g}/NOTES.md`);
const GUIDES = [...MAIN, 'README.md', 'v2/SPEC.md', ...list('v2/spec', /\.md$/), ...list('docs', /\.md$/), ...SKILLS, ...(has('games/CLAUDE.md') ? ['games/CLAUDE.md'] : [])];
const none = (bad, why) => assert.deepEqual(bad, [], why);

test('guides: what loads into every session stays short; the rest stays in pieces worth reading whole', () => {
  // Anthropic's advice for a CLAUDE.md is under 200 lines, and shorter is followed better. Over the limit: move detail to
  // v2/spec/ or a skill, or cut what the code already says. Raising a number here is not the fix.
  const max = f => (f === 'CLAUDE.md' ? [100, 8000] : f === 'v2/CLAUDE.md' ? [100, 8000] : f.startsWith('.claude/') ? [150, 9000] : [200, 14000]);
  none(GUIDES.filter(f => { const t = read(f), [lines, size] = max(f); return t.split('\n').length > lines || t.length > size; }).map(f => `${f}: ${read(f).split('\n').length} lines, ${read(f).length} characters (at most ${max(f).join(' and ')})`), 'too long');
});

test('guides: every file they name exists', () => {
  const bad = [];
  for (const g of GUIDES.concat(NOTES)) {
    const text = read(g), from = path.dirname(g), names = new Set();
    for (const [, x] of text.matchAll(/`([^`\n]+)`/g)) if (/^[\w.@-][\w./<>@-]*\/[\w./<>-]*$|^[\w-]+(\.[\w-]+)*\.(js|md|json|jsonc|csv|html|yml)$/.test(x) && !/^(api|tl2|https?:|TL\.)/.test(x)) names.add(x);
    for (const [, x] of text.matchAll(/\]\(([^)#\s]+)\)/g)) if (!/^https?:|^mailto:/.test(x)) names.add(x);
    for (const x of names) {
      if (/^(_site|node_modules|v2\/files)(\/|$)|^\/|^data-|\.\.\./.test(x)) continue;          // made by the build, or not in the repository
      // from the guide's own folder, v2/, the engine, a game's folder, the tests or the root
      const places = [from, 'v2', 'v2/engine', 'v2/spec', 'v2/tests', '.github/workflows', '.', ...(g.startsWith('docs/archive') ? ['docs/archive'] : [])], games = /<(id|game|game id)>/.test(x) ? GAMES : [''];
      if (places.some(p => games.some(id => has(path.join(p, x.replace(/<[\w ]+>/, id)))))) continue;
      if ([...GAMES.flatMap(id => ['v2/games/' + id, `v2/games/${id}/tests`, 'games/' + id]), 'v2/engine/sync'].some(p => has(path.join(p, x)))) continue;
      if (x === 'sheets.json') continue;          // a file a game may have, and none has today
      bad.push(`${g}: ${x}`);
    }
  }
  none(bad, 'named in a guide, but not there (moved, renamed or deleted?)');
});

test('guides: every command they give can be run', () => {
  const scripts = JSON.parse(read('package.json')).scripts, bad = [];
  for (const g of GUIDES) {
    const text = read(g);
    for (const [, s] of text.matchAll(/npm run ([\w:-]+)/g)) if (!scripts[s]) bad.push(`${g}: npm run ${s}`);
    for (const [, tool, rest] of text.matchAll(/node (?!--)((?:v2\/|tools\/)[\w./<>-]+\.js)([^`\n]*)/g)) {
      const f = tool.replace(/<id>/, GAMES[0]);
      if (!has(f)) { bad.push(`${g}: node ${tool}`); continue; }
      for (const [, flag] of rest.matchAll(/\s--([\w-]+)/g)) if (!new RegExp(`--${flag}\\b|opt\\('${flag}'\\)`).test(read(f))) bad.push(`${g}: node ${tool} --${flag}`);
    }
    for (const [, f] of text.matchAll(/node --test (?:--test-name-pattern="[^"]*" )?([\w./<>-]+)/g)) if (!GAMES.some(id => has(f.replace('<id>', id)))) bad.push(`${g}: node --test ${f}`);
  }
  none(bad, 'a command that no longer works');
});

test('guides: every TL name they use is in the engine', () => {
  const src = walk('v2/engine').filter(f => f.endsWith('.js')).map(read).join('\n'), words = new Set(src.match(/[A-Za-z_]\w*/g)), bad = [];
  for (const g of GUIDES) for (const [all, a, b] of read(g).matchAll(/\bTL\.([A-Za-z]\w*)(?:\.([A-Za-z]\w*))?/g)) if (!new RegExp(`\\bTL\\.${a}\\b|\\b${a},|\\b${a} \\}`).test(src) || (b && !words.has(b))) bad.push(`${g}: ${all}`);
  none(bad, 'not in the engine any more');
});

test('guides: the engine map names every engine file and tool, once, and nothing else', () => {
  const rows = [...read('v2/spec/engine-map.md').matchAll(/^\| `((?:engine|tools)\/[^`]+)` \|/gm)].map(m => 'v2/' + m[1]).sort();
  assert.deepEqual(rows, walk('v2/engine').concat(list('v2/tools', /\.js$/)).sort(), 'v2/spec/engine-map.md');
  const mods = [...read('v2/spec/rules-modules.md').matchAll(/`engine\/modules\/(\w+)\.js` \|$/gm)].map(m => m[1]).sort();
  assert.deepEqual(mods, list('v2/engine/modules', /\.js$/).map(f => path.basename(f, '.js')).sort(), 'v2/spec/rules-modules.md');
  assert.deepEqual(MODULES.slice().sort(), mods, 'MODULES in v2/tests/helpers.js');
  assert.deepEqual(engineFiles().filter(f => f.startsWith('modules/')).map(f => f.slice(8)).sort(), mods, 'the list in v2/engine/all.js');
});

test('guides: every engine file opens with a comment that says what it is', () => {
  none(walk('v2/engine').filter(f => f.endsWith('.js') && !/^\/\*[^]{80,}?\*\//.test(read(f))), 'no explanation at the top');
});

test('guides: the testing guide names every test file; the index lists every part of the spec; the main guide lists every skill', () => {
  const t = read('v2/spec/testing.md'), spec = read('v2/SPEC.md'), main = read('CLAUDE.md');
  none(list('v2/tests', /\.js$/).filter(f => !t.includes('`' + path.basename(f) + '`')), 'v2/spec/testing.md');
  none(list('v2/spec', /\.md$/).filter(f => !spec.includes('`' + f.slice(3) + '`')), 'v2/SPEC.md');
  none(SKILLS.filter(f => !main.includes('`' + f + '`')), 'CLAUDE.md');
  none(list('docs/archive', /\.md$/).filter(f => !f.endsWith('README.md') && (!read('docs/archive/README.md').includes(path.basename(f)) || !/^> \*\*History, not instructions\.\*\*/.test(read(f)))), 'archived without saying so');
  // comments in the code point at the spec by number
  const numbers = new Set([...spec.matchAll(/^\| (\d[\d.b]*) \|/gm)].map(m => m[1])), bad = [];
  for (const f of walk('v2').filter(f => f.endsWith('.js')).concat('tools/build.js')) for (const [, n] of read(f).matchAll(/\bSPEC(?:\.md)?,? \(?(\d(?:\.\d+b?)?)/g)) if (!numbers.has(n) && !numbers.has(n.split('.')[0])) bad.push(f + ': SPEC ' + n);
  none(bad, 'a comment points at a part of the spec that is not in the index');
});

test('guides: each skill says what it does and when to use it', () => {
  for (const f of SKILLS) {
    const m = /^---\nname: ([a-z0-9-]{1,64})\ndescription: (.{40,1024})\n---\n/.exec(read(f)); assert.ok(m, f + ': its first lines');
    assert.equal(m[1], path.basename(path.dirname(f))); assert.match(m[2], /\bUse (only )?when\b/, f);
  }
});

test('guides: every game has its notes, and a box on the shelf', () => {
  none(NOTES.filter(f => !has(f)), 'no NOTES.md');
  const shelf = [...read('v2/index.html').matchAll(/^\s+path: 'games\/([\w-]+)\/index\.html'/gm)].map(m => m[1]).sort();
  assert.deepEqual(shelf, GAMES.slice().sort(), 'LIBRARY in v2/index.html');
});

test('guides: the add-a-game recipe makes a working game: the template copied, renamed, recorded and tested', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tl-recipe-')), id = 'recipe-check', to = path.join(dir, 'v2/games', id);
  const run = (...a) => { const r = spawnSync(process.execPath, a, { cwd: dir, encoding: 'utf8', env: Object.assign({}, process.env, { NODE_TEST_CONTEXT: undefined, GOLDEN: '' }) }); assert.equal(r.status, 0, 'node ' + a.join(' ') + '\n' + r.stdout + r.stderr); };
  try {
    for (const d of ['v2/engine', 'v2/tests', 'v2/tools']) fs.cpSync(path.join(ROOT, d), path.join(dir, d), { recursive: true });
    fs.cpSync(path.join(ROOT, 'v2/tests/samples/crazy-eights'), to, { recursive: true });
    for (const f of ['pieces.js', 'game.js', 'index.html', 'tests/v2.test.js']) fs.writeFileSync(path.join(to, f), fs.readFileSync(path.join(to, f), 'utf8').replace(/CrazyEights/g, 'RecipeCheck').replace(/sample-crazy-eights/g, id));
    run('v2/tools/pieces-csv.js', id);
    run('v2/tools/golden.js', id);
    run('--test', `v2/games/${id}/tests/v2.test.js`);
    run('--test', '--test-name-pattern=' + id, 'v2/tests/settings.test.js');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
