// The guides a coding session reads (CLAUDE.md, CLAUDE.md, SPEC.md and spec/, docs/, .claude/skills/) match the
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
const GAMES = fs.readdirSync(path.join(ROOT, 'games')).filter(d => has(`games/${d}/index.html`));
const SKILLS = has('.claude/skills') ? fs.readdirSync(path.join(ROOT, '.claude/skills')).map(d => `.claude/skills/${d}/SKILL.md`) : [];
const MAIN = ['CLAUDE.md', 'engine/CLAUDE.md'];
const NOTES = GAMES.map(g => `games/${g}/NOTES.md`);
const GUIDES = [...MAIN, 'README.md', 'SPEC.md', ...list('spec', /\.md$/), ...list('docs', /\.md$/), ...SKILLS];
const none = (bad, why) => assert.deepEqual(bad, [], why);

test('guides: what loads into every session stays short; the rest stays in pieces worth reading whole', () => {
  // Anthropic's advice for a CLAUDE.md is under 200 lines, and shorter is followed better. Over the limit: move detail to
  // spec/ or a skill, or cut what the code already says. Raising a number here is not the fix.
  const max = f => (MAIN.includes(f) ? [100, 8000] : f.startsWith('.claude/') ? [150, 9000] : [200, 14000]);
  none(GUIDES.filter(f => { const t = read(f), [lines, size] = max(f); return t.split('\n').length > lines || t.length > size; }).map(f => `${f}: ${read(f).split('\n').length} lines, ${read(f).length} characters (at most ${max(f).join(' and ')})`), 'too long');
});

test('guides: every file they name exists', () => {
  const bad = [];
  for (const g of GUIDES.concat(NOTES)) {
    const text = read(g), from = path.dirname(g), names = new Set();
    for (const [, x] of text.matchAll(/`([^`\n]+)`/g)) if (/^[\w.@-][\w./<>@-]*\/[\w./<>-]*$|^[\w-]+(\.[\w-]+)*\.(js|md|json|jsonc|csv|html|yml)$/.test(x) && !/^(api|tl2|https?:|TL\.)/.test(x)) names.add(x);
    for (const [, x] of text.matchAll(/\]\(([^)#\s]+)\)/g)) if (!/^https?:|^mailto:/.test(x)) names.add(x);
    for (const x of names) {
      if (/^(_site|node_modules|files)(\/|$)|^\/|^data-|\.\.\./.test(x)) continue;          // made by the build, or not in the repository
      // from the guide's own folder, the engine, a game's folder, the tests or the root
      const places = [from, 'engine', 'spec', 'tests', '.github/workflows', '.', ...(g.startsWith('docs/archive') ? ['docs/archive'] : [])], games = /<(id|game|game id)>/.test(x) ? GAMES : [''];
      if (places.some(p => games.some(id => has(path.join(p, x.replace(/<[\w ]+>/, id)))))) continue;
      if ([...GAMES.flatMap(id => ['games/' + id, `games/${id}/tests`]), 'engine/sync'].some(p => has(path.join(p, x)))) continue;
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
    for (const [, tool, rest] of text.matchAll(/node (?!--)((?:games\/|tools\/)[\w./<>-]+\.js)([^`\n]*)/g)) {
      const f = tool.replace(/<id>/, GAMES[0]);
      if (!has(f)) { bad.push(`${g}: node ${tool}`); continue; }
      for (const [, flag] of rest.matchAll(/\s--([\w-]+)/g)) if (!new RegExp(`--${flag}\\b|opt\\('${flag}'\\)`).test(read(f))) bad.push(`${g}: node ${tool} --${flag}`);
    }
    for (const [, f] of text.matchAll(/node --test (?:--test-name-pattern="[^"]*" )?([\w./<>-]+)/g)) if (!GAMES.some(id => has(f.replace('<id>', id)))) bad.push(`${g}: node --test ${f}`);
  }
  none(bad, 'a command that no longer works');
});

test('guides: every TL name they use is in the engine', () => {
  const src = walk('engine').filter(f => f.endsWith('.js')).map(read).join('\n'), words = new Set(src.match(/[A-Za-z_]\w*/g)), bad = [];
  for (const g of GUIDES) for (const [all, a, b] of read(g).matchAll(/\bTL\.([A-Za-z]\w*)(?:\.([A-Za-z]\w*))?/g)) if (!new RegExp(`\\bTL\\.${a}\\b|\\b${a},|\\b${a} \\}`).test(src) || (b && !words.has(b))) bad.push(`${g}: ${all}`);
  none(bad, 'not in the engine any more');
});

test('guides: the engine map names every engine file and tool, once, and nothing else', () => {
  const rows = [...read('spec/engine-map.md').matchAll(/^\| `((?:engine|tools)\/[^`]+)` \|/gm)].map(m => m[1]).sort();
  assert.deepEqual(rows, walk('engine').filter(f => !f.endsWith('CLAUDE.md')).concat(list('tools', /\.js$/)).sort(), 'spec/engine-map.md');
  const mods = [...read('spec/rules-modules.md').matchAll(/`engine\/modules\/(\w+)\.js` \|$/gm)].map(m => m[1]).sort();
  assert.deepEqual(mods, list('engine/modules', /\.js$/).map(f => path.basename(f, '.js')).sort(), 'spec/rules-modules.md');
  assert.deepEqual(MODULES.slice().sort(), mods, 'MODULES in tests/helpers.js');
  assert.deepEqual(engineFiles().filter(f => f.startsWith('modules/')).map(f => f.slice(8)).sort(), mods, 'the list in engine/all.js');
});

test('guides: every engine file opens with a comment that says what it is', () => {
  none(walk('engine').filter(f => f.endsWith('.js') && !/^\/\*[^]{80,}?\*\//.test(read(f))), 'no explanation at the top');
});

test('guides: the testing guide names every test file; the index lists every part of the spec; the main guide lists every skill', () => {
  const t = read('spec/testing.md'), spec = read('SPEC.md'), main = read('CLAUDE.md');
  none(list('tests', /\.js$/).filter(f => !t.includes('`' + path.basename(f) + '`')), 'spec/testing.md');
  none(list('spec', /\.md$/).filter(f => !spec.includes('`' + f + '`')), 'SPEC.md');
  none(SKILLS.filter(f => !main.includes('`' + f + '`')), 'CLAUDE.md');
  none(list('docs/archive', /\.md$/).filter(f => !f.endsWith('README.md') && (!read('docs/archive/README.md').includes(path.basename(f)) || !/^> \*\*History, not instructions\.\*\*/.test(read(f)))), 'archived without saying so');
  // comments in the code point at the spec by number
  const numbers = new Set([...spec.matchAll(/^\| (\d[\d.b]*) \|/gm)].map(m => m[1])), bad = [];
  for (const f of ['engine', 'games', 'tests', 'tools'].flatMap(walk).filter(f => f.endsWith('.js'))) for (const [, n] of read(f).matchAll(/\bSPEC(?:\.md)?,? \(?(\d(?:\.\d+b?)?)/g)) if (!numbers.has(n) && !numbers.has(n.split('.')[0])) bad.push(f + ': SPEC ' + n);
  none(bad, 'a comment points at a part of the spec that is not in the index');
});

// Patrick, December 31, 2026: "There's just one shelf." So nothing numbers versions of the library, for players or in a guide.
// Not meant by it: old addresses (/v2/…), the names of saves, files and Patrick's own rulebooks (v2.7.1), and his quoted words
const NUMBERED = /(?<![\w.\/])v[12](?![\w.\/-])|\bversions? (?:[12]|one|two)\b|\bbeta\b|\b(?:old|new) engine\b/i;
const js = f => { const all = read(f), code = all.replace(/\/\*[^]*?\*\/|(^|\s)\/\/.*$/gm, '$1'); return { all, code }; };
test('one library: no guide, comment or text a player sees numbers a version of it or tells of an old or a new engine', () => {
  const guides = GUIDES.concat(NOTES).flatMap(g => read(g).replace(/"[^"\n]*"/g, '').split('\n').filter(l => NUMBERED.test(l) && !/new engine file|\bv1 = /.test(l)).map(l => g + ': ' + l.trim().slice(0, 120)));
  none(guides, 'say "the library", "the game", or "the original" for what was there before December 27, 2026');
  const files = ['engine', 'games', 'tools'].flatMap(walk).filter(f => /\.js$/.test(f) && !/\/(tests|history)\//.test(f));
  none(files.flatMap(f => (read(f).match(/\/\*[^]*?\*\/|(?:^|\s)\/\/.*$/gm) || []).flatMap(c => c.split('\n')).filter(l => NUMBERED.test(l.replace(/"[^"\n]*"/g, '')) && !/brand-new engine|new engine file/.test(l)).map(l => f + ': ' + l.trim().slice(0, 120))), 'comments');
  // what players read is in quotes: words with a space or the ends of the text around them (so not a drawing's "v2", or the name of a save)
  const seen = /(?<=^|[\s(\u201c\u00b7])v[12](?=$|[\s).,:;!?\u201d\u00b7])|\bversion (?:[12]|one|two)\b|\bbeta\b|\b(?:old|new) engine\b/i;
  const texts = files.filter(f => !f.startsWith('tools/')).concat('index.html', GAMES.map(g => `games/${g}/index.html`)).flatMap(f => (js(f).code.match(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`|>[^<>{}]+</g) || []).filter(t => t.length < 5000 && seen.test(t.slice(1, -1)) && !/ d="|^.[MmLlHhVvCcZzQqAaSsTt\d\s.,-]+.$/.test(t)).map(t => f + ': ' + t.slice(0, 140)));
  none(texts, 'text in a game or on the shelf');
});

test('guides: each skill says what it does and when to use it', () => {
  for (const f of SKILLS) {
    const m = /^---\nname: ([a-z0-9-]{1,64})\ndescription: (.{40,1024})\n---\n/.exec(read(f)); assert.ok(m, f + ': its first lines');
    assert.equal(m[1], path.basename(path.dirname(f))); assert.match(m[2], /\bUse (only )?when\b/, f);
  }
});

test('guides: every game has its notes, and a box on the shelf', () => {
  none(NOTES.filter(f => !has(f)), 'no NOTES.md');
  const shelf = [...read('index.html').matchAll(/^\s+path: 'games\/([\w-]+)\/index\.html'/gm)].map(m => m[1]).sort();
  assert.deepEqual(shelf, GAMES.slice().sort(), 'LIBRARY in index.html');
});

test('guides: the add-a-game recipe makes a working game: the template copied, renamed, recorded and tested', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tl-recipe-')), id = 'recipe-check', to = path.join(dir, 'games', id);
  const run = (...a) => { const r = spawnSync(process.execPath, a, { cwd: dir, encoding: 'utf8', env: Object.assign({}, process.env, { NODE_TEST_CONTEXT: undefined, GOLDEN: '' }) }); assert.equal(r.status, 0, 'node ' + a.join(' ') + '\n' + r.stdout + r.stderr); };
  try {
    for (const d of ['engine', 'tests', 'tools']) fs.cpSync(path.join(ROOT, d), path.join(dir, d), { recursive: true });
    fs.cpSync(path.join(ROOT, 'tests/samples/crazy-eights'), to, { recursive: true });
    for (const f of ['pieces.js', 'game.js', 'index.html', 'tests/game.test.js']) fs.writeFileSync(path.join(to, f), fs.readFileSync(path.join(to, f), 'utf8').replace(/CrazyEights/g, 'RecipeCheck').replace(/sample-crazy-eights/g, id));
    run('tools/pieces-csv.js', id);
    run('tools/golden.js', id);
    run('--test', `games/${id}/tests/game.test.js`);
    run('--test', '--test-name-pattern=' + id, 'tests/settings.test.js');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
