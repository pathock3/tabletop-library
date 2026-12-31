const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const build = (env = {}) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tl-build-'));
  execFileSync('node', [path.join(root, 'tools', 'build.js'), dir], { env: { ...process.env, ...env }, stdio: 'ignore' });
  return dir;
};
const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf8');
const stamp = html => html.match(/<meta name="build" content="([^"]*)">/)[1];
// the library's page and each game's
const GAMES = fs.existsSync(path.join(root, 'games')) ? fs.readdirSync(path.join(root, 'games')).filter(d => fs.existsSync(path.join(root, 'games', d, 'index.html'))) : [];
const PAGES = ['index.html', ...GAMES.map(g => `games/${g}/index.html`)];

const pages = [...PAGES, 'offline/index.html'];
// the games that were once under /v2/ (tools/build.js): only they have an old address to send on
const LIVED = JSON.parse(/const LIVED_IN_V2 = (\[.*?\]);/.exec(fs.readFileSync(path.join(root, 'tools', 'build.js'), 'utf8'))[1].replace(/'/g, '"'));

test('build: every page is built and stamped with commit, date and branch', () => {
  const dir = build({ WORKERS_CI_COMMIT_SHA: 'abcdef1234567', WORKERS_CI_BRANCH: 'claude/test-branch' });
  assert.ok(GAMES.includes('fossil-frenzy'));
  for (const rel of pages) assert.match(stamp(read(dir, rel)), /^abcdef1 · \d{4}-\d\d-\d\d · preview: claude\/test-branch$/, rel);
});

test('build: only the pages and the icons are published (no tests, docs or tools)', () => {
  const dir = build();
  const files = [];
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => (e.isDirectory() ? walk(path.join(d, e.name)) : files.push(path.relative(dir, path.join(d, e.name)))));
  walk(dir);
  const icons = fs.readdirSync(path.join(root, 'assets')).filter(f => f.endsWith('.png'));
  assert.deepEqual(files.sort(), ['_headers', 'sw.js', 'manifest.webmanifest', path.join('offline', 'index.html'), ...[...new Set(PAGES.flatMap(p => [...read(dir, p).matchAll(/<script src="(?:\.\.\/)*files\/([^"]+)"/g)].map(m => path.join('files', m[1]))))], ...icons.map(f => path.join('assets', f)), ...LIVED.concat('loaded-blackjack', '').map(g => (g ? path.join('v2', 'games', g, 'index.html') : path.join('v2', 'index.html'))), path.join('games', 'loaded-blackjack', 'index.html'), ...PAGES.map(p => path.normalize(p))].sort(), '(the extra files are the pages that send old addresses on, the cache rule, the offline copy, and the shared files: exactly the ones the pages name)');
});

test('icons: every page has a Home Screen / Favorites icon that exists, and the page title is the Home Screen name', () => {
  const dir = build();
  for (const rel of pages) {
    const html = read(dir, rel);
    const href = html.match(/<link rel="apple-touch-icon" href="([^"]+)">/);
    assert.ok(href, rel + ' has no apple-touch-icon');
    assert.ok(fs.existsSync(path.join(dir, path.normalize(path.join(path.dirname(rel), href[1])))), rel + ' points at a missing icon');
    assert.match(html, /<link rel="icon" type="image\/png" href="[^"]*favicon\.png">/, rel);
  }
  const png = fs.readFileSync(path.join(dir, 'assets', 'apple-touch-icon.png'));
  assert.equal(png.readUInt32BE(16), 180); assert.equal(png.readUInt32BE(20), 180);   // iPad wants 180x180

});

test('build: production (main) builds are not labelled as previews', () => {
  const dir = build({ WORKERS_CI_COMMIT_SHA: 'abcdef1234567', WORKERS_CI_BRANCH: 'main' });
  assert.doesNotMatch(stamp(read(dir, 'index.html')), /preview/);
});

test('analytics: the Cloudflare beacon is in every page of a production (main) build, and nowhere else', () => {
  const count = (dir, rel) => (read(dir, rel).match(/static\.cloudflareinsights\.com\/beacon\.min\.js/g) || []).length;
  const prod = build({ WORKERS_CI_BRANCH: 'main', CF_ANALYTICS_TOKEN: 'tok123' });
  for (const rel of pages) { assert.equal(count(prod, rel), 1, rel); assert.match(read(prod, rel), /data-cf-beacon='\{"token": "tok123"\}'/, rel); }
  const prev = build({ WORKERS_CI_BRANCH: 'claude/x', CF_ANALYTICS_TOKEN: 'tok123' });
  const local = build({ WORKERS_CI_BRANCH: '' , CF_ANALYTICS_TOKEN: 'tok123' });
  const none = build({ WORKERS_CI_BRANCH: 'main', CF_ANALYTICS_TOKEN: '' });
  for (const rel of pages) for (const d of [prev, local, none]) assert.equal(count(d, rel), 0, rel);
  for (const rel of pages) assert.doesNotMatch(fs.readFileSync(path.join(root, rel === 'offline/index.html' ? 'engine/offline/page.html' : rel), 'utf8'), /cloudflareinsights/, rel + ' (source) stays offline');
});

test('build: old addresses lead to the library and the games, with what came after them, and never for good (a 301 would be kept)', async () => {
  const dir = build();
  assert.ok(!fs.existsSync(path.join(dir, '_redirects')), 'no redirect rules');
  for (const [from, to] of [['v2/', '/'], ...LIVED.map(g => [`v2/games/${g}/`, `/games/${g}/`]), ['games/loaded-blackjack/', '/games/stackjack/'], ['v2/games/loaded-blackjack/', '/games/stackjack/']]) {
    assert.ok(fs.existsSync(path.join(dir, to, 'index.html')), to);          // (a game taken off the site leaves the list too)
    const html = read(dir, from + 'index.html'), log = []; assert.match(html, /<body><\/body>/, from + ': shows nothing');
    const here = new URL('https://library.test/' + from + '?from=library#tl-room=abc.def'), full = u => new URL(u, here).href;
    const location = { search: here.search, hash: here.hash, replace: u => log.push('go ' + full(u)) };
    require('vm').runInNewContext(/<script>(.*?)<\/script>/.exec(html)[1], { location, setTimeout: () => {}, fetch: async (u, o) => { log.push(o.cache + ' ' + full(u)); return { text: async () => '' }; } });
    await new Promise(ok => setTimeout(ok));
    // asked for afresh first: a browser may still hold a permanent redirect from there to here (December 27 to 31, 2026)
    assert.deepEqual(log, ['reload https://library.test' + to + '?from=library', 'go https://library.test' + to + '?from=library#tl-room=abc.def'], from);
  }
});

test('build: pages are always revalidated, so a reopened app shows the latest deploy; the shared files, whose names change with what they hold, are kept for good', () => {
  const h = read(build(), '_headers');
  assert.match(h, /^\/\*\n  Cache-Control: no-cache\n/);
  assert.match(h, /\n\/files\/\*\n  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable\n$/, 'the first rule\u2019s value is taken off, or the two would be joined');
});

const { expandEngine } = require('./helpers');
const sources = rel => { const src = fs.readFileSync(path.join(root, rel), 'utf8'); return { src, files: [...expandEngine(src).matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => fs.readFileSync(path.join(root, path.dirname(rel), m[1]), 'utf8')) }; };
test('build: the engine is published once, and each page loads it and its own file, everything in the order of its source page', () => {
  const dir = build({ WORKERS_CI_COMMIT_SHA: 'abcdef1234567', WORKERS_CI_BRANCH: 'claude/test-branch' }), engines = new Set();
  for (const rel of PAGES) {
    const out = read(dir, rel), { src, files } = sources(rel);
    assert.match(stamp(out), /^abcdef1 · /, rel);
    const named = [...out.matchAll(/<script src="([^"]+)"([^>]*)><\/script>/g)];
    let all = '', whole = out;          // (whole: the page with its files in their places, as the library has some of its scripts in the page itself)
    for (const [, s, attrs] of named) {
      assert.match(s, /^(\.\.\/)*files\/[\w-]+-[0-9a-f]{16}\.js$/, rel);
      assert.equal(attrs, ' onerror="tlFileMissing()"', rel + ': loaded in order, before what follows it, and noticed when it does not arrive');
      const js = read(dir, path.join(path.dirname(rel), s));
      assert.equal(require('crypto').createHash('sha256').update(js).digest('hex').slice(0, 16), /-([0-9a-f]{16})\.js$/.exec(s)[1], s + ': named after what it holds');
      assert.doesNotThrow(() => new (require('vm').Script)(js, { filename: s }), s + ' is a whole script');
      if (/files\/engine-/.test(s)) engines.add(path.basename(s));
      all += js; whole = whole.replace(/<script src="[^"]+"[^>]*><\/script>/, () => js);
    }
    if (rel === 'index.html') all = whole;
    let at = 0;
    for (const f of files) { const i = all.indexOf(f, at); assert.ok(i >= 0, rel + ': one of its scripts is missing or out of order: ' + f.slice(0, 80)); at = i + f.length; }
    if (named.length) { const i = out.indexOf('function tlFileMissing'); assert.ok(i > 0 && i < out.indexOf(named[0][0]), rel + ': what to do about a missing file comes first'); }
    if (/engine\/all\.js/.test(src)) { assert.equal(named.length, 2, rel + ': the engine and its own file'); assert.ok(out.length < 60000, rel + ' is a small page (' + out.length + ')'); }
    for (const [, id, f] of src.matchAll(/<script type="text\/csv" id="([\w-]+)" src="([^"]+)"><\/script>/g)) assert.ok(out.includes('<script type="text/csv" id="' + id + '" data-from="' + f.replace(/^(\.\.\/)+/, '') + '">' + fs.readFileSync(path.join(root, path.dirname(rel), f), 'utf8') + '</script>'), rel + ': the sheet ' + f + ' is pasted in');
  }
  assert.equal(engines.size, 1, 'one engine for every page');
  for (const g of GAMES) {
    const html = read(dir, `games/${g}/index.html`);
    const href = html.match(/<link rel="apple-touch-icon" href="([^"]+)">/)[1];
    assert.ok(fs.existsSync(path.join(dir, 'games', g, href)), g + ': its icon is found');
  }
});

test('build --single: one game as one file that needs nothing else (for splitting a game off; not published)', () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'tl-single-')), 'dig.html');
  execFileSync('node', [path.join(root, 'tools', 'build.js'), '--single', 'dig-dig-boom', f], { stdio: 'ignore' });
  const html = fs.readFileSync(f, 'utf8');
  assert.doesNotMatch(html, /<script src=/, 'nothing left to fetch');
  assert.notEqual(stamp(html), '__BUILD__');
  for (const js of sources('games/dig-dig-boom/index.html').files) assert.ok(html.includes(js));
  assert.throws(() => execFileSync('node', [path.join(root, 'tools', 'build.js'), '--single', 'not-a-game', f], { stdio: 'ignore' }));
});
