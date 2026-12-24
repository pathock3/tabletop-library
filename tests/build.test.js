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
const games = fs.readdirSync(path.join(root, 'games')).filter(d => fs.existsSync(path.join(root, 'games', d, 'index.html')));
// v2, the new engine (beta): its homepage and the games moved onto it
const v2Games = fs.existsSync(path.join(root, 'v2', 'games')) ? fs.readdirSync(path.join(root, 'v2', 'games')).filter(d => fs.existsSync(path.join(root, 'v2', 'games', d, 'index.html'))) : [];
const v2Pages = [...['index.html', 'check/index.html', 'demo/index.html', 'template/index.html'].filter(f => fs.existsSync(path.join(root, 'v2', f))).map(f => 'v2/' + f), ...v2Games.map(g => `v2/games/${g}/index.html`)];

test('build: the library page and every game are built, each stamped with commit, date and branch', () => {
  const dir = build({ WORKERS_CI_COMMIT_SHA: 'abcdef1234567', WORKERS_CI_BRANCH: 'claude/test-branch' });
  const pages = ['index.html', ...games.map(g => `games/${g}/index.html`)];
  assert.ok(games.includes('fossil-frenzy'));
  for (const rel of pages) {
    assert.match(stamp(read(dir, rel)), /^abcdef1 · \d{4}-\d\d-\d\d · preview: claude\/test-branch$/, rel);
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    const offline = (read(dir, rel).match(/<script data-from="engine\/sync\/client\.js">[\s\S]*?<\/script>\n<script data-from="engine\/offline\/register\.js">[\s\S]*?<\/script>\n/) || [''])[0];
    const manifest = rel === 'index.html' ? '<link rel="manifest" href="manifest.webmanifest">\n'.length : 0;
    assert.ok(offline, rel + ': registers the offline copy');
    assert.equal(read(dir, rel).length - src.length, stamp(read(dir, rel)).length - '__BUILD__'.length + offline.length + manifest, rel + ': only the stamp and the offline copy change');
  }
});

test('build: only the pages and the icons are published (no tests, docs or tools)', () => {
  const dir = build();
  const files = [];
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => (e.isDirectory() ? walk(path.join(d, e.name)) : files.push(path.relative(dir, path.join(d, e.name)))));
  walk(dir);
  const icons = fs.readdirSync(path.join(root, 'assets')).filter(f => f.endsWith('.png'));
  assert.deepEqual(files.sort(), ['index.html', '_redirects', '_headers', 'sw.js', 'manifest.webmanifest', path.join('v2', 'manifest.webmanifest'), path.join('offline', 'index.html'), path.join('games', 'loaded-blackjack', 'index.html'), ...icons.map(f => path.join('assets', f)), ...games.map(g => path.join('games', g, 'index.html')), ...v2Pages.map(p => path.normalize(p))].sort(), '(the extra files are the redirect from the old Loaded Blackjack address, the cache rule and the offline copy)');
});

test('icons: every page has a Home Screen / Favorites icon that exists, and the page title is the Home Screen name', () => {
  const dir = build();
  for (const rel of ['index.html', ...games.map(g => `games/${g}/index.html`)]) {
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
  const pages = ['index.html', ...games.map(g => `games/${g}/index.html`)];
  const count = (dir, rel) => (read(dir, rel).match(/static\.cloudflareinsights\.com\/beacon\.min\.js/g) || []).length;
  const prod = build({ WORKERS_CI_BRANCH: 'main', CF_ANALYTICS_TOKEN: 'tok123' });
  for (const rel of pages) { assert.equal(count(prod, rel), 1, rel); assert.match(read(prod, rel), /data-cf-beacon='\{"token": "tok123"\}'/, rel); }
  const prev = build({ WORKERS_CI_BRANCH: 'claude/x', CF_ANALYTICS_TOKEN: 'tok123' });
  const local = build({ WORKERS_CI_BRANCH: '' , CF_ANALYTICS_TOKEN: 'tok123' });
  const none = build({ WORKERS_CI_BRANCH: 'main', CF_ANALYTICS_TOKEN: '' });
  for (const rel of pages) for (const d of [prev, local, none]) assert.equal(count(d, rel), 0, rel);
  for (const rel of pages) assert.doesNotMatch(fs.readFileSync(path.join(root, rel), 'utf8'), /cloudflareinsights/, rel + ' (source) stays offline');
});

test('build: the unbuilt files still open on their own and call themselves a local file', () => {
  for (const rel of ['index.html', ...games.map(g => `games/${g}/index.html`)]) {
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.equal(stamp(src), '__BUILD__', rel);
    assert.match(src, /'local file'/, rel);
  }
});

test('build: the old Loaded Blackjack address redirects to Stackjack', () => {
  const { execFileSync } = require('child_process'), os = require('os');
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'site-'));
  execFileSync('node', [path.join(__dirname, '..', 'tools', 'build.js'), out], { stdio: 'ignore' });
  assert.match(fs.readFileSync(path.join(out, 'games', 'loaded-blackjack', 'index.html'), 'utf8'), /stackjack\/index\.html/);
  assert.match(fs.readFileSync(path.join(out, '_redirects'), 'utf8'), /\/games\/loaded-blackjack\/\* \/games\/stackjack\/:splat 301/);
  assert.ok(fs.existsSync(path.join(out, 'games', 'stackjack', 'index.html')));
});

test('build: pages are always revalidated, so a reopened app shows the latest deploy', () => {
  const dir = build(); assert.match(read(dir, '_headers'), /\/\*\s+Cache-Control: no-cache/);
});

test('build: each v2 page is published as one file, with the engine files it uses pasted in', () => {
  const dir = build({ WORKERS_CI_COMMIT_SHA: 'abcdef1234567', WORKERS_CI_BRANCH: 'claude/test-branch' });
  for (const rel of v2Pages) {
    const out = read(dir, rel), src = require('../v2/tests/helpers').expandEngine(fs.readFileSync(path.join(root, rel), 'utf8'));
    assert.match(stamp(out), /^abcdef1 · /, rel);
    assert.doesNotMatch(out, /<script src=/, rel + ': nothing left to fetch');
    for (const [, s] of src.matchAll(/<script src="([^"]+)"><\/script>/g)) assert.ok(out.includes(fs.readFileSync(path.join(root, path.dirname(rel), s), 'utf8')), rel + ': ' + s + ' is pasted in');
    for (const [, id, f] of src.matchAll(/<script type="text\/csv" id="([\w-]+)" src="([^"]+)"><\/script>/g)) assert.ok(out.includes('<script type="text/csv" id="' + id + '" data-from="' + f.replace(/^(\.\.\/)+/, '') + '">' + fs.readFileSync(path.join(root, path.dirname(rel), f), 'utf8') + '</script>'), rel + ': the sheet ' + f + ' is pasted in');
  }
  for (const g of v2Games) {
    const html = read(dir, `v2/games/${g}/index.html`);
    const href = html.match(/<link rel="apple-touch-icon" href="([^"]+)">/)[1];
    assert.ok(fs.existsSync(path.join(dir, 'v2', 'games', g, href)), g + ': its icon is found');
  }
});
