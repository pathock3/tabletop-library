#!/usr/bin/env node
// Builds the deployable site into _site/: the library's index.html plus games/<id>/index.html for every game,
// each stamped with the commit, date and branch it came from.   node tools/build.js [outDir]
// `npm run build` runs the tests first, so a failing test stops a deploy.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(root, '_site'));
const sh = cmd => { try { return execSync(cmd, { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { return ''; } };

// Cloudflare Workers Builds provides these; locally fall back to git.
const sha = (process.env.WORKERS_CI_COMMIT_SHA || sh('git rev-parse HEAD') || '').slice(0, 7) || 'unknown';
let branch = process.env.WORKERS_CI_BRANCH || sh('git rev-parse --abbrev-ref HEAD');
if (branch === 'HEAD') branch = '';
branch = branch.replace(/[<>"&]/g, '');          // goes into HTML
const date = new Date().toISOString().slice(0, 10);
// Cloudflare Web Analytics (visitors, unique visitors per day, pages = games). The token is public (it is in every page's source).
// The beacon goes into the DEPLOYED copy only: production (main) builds on Cloudflare. Source files, local builds and previews stay offline.
const ANALYTICS_TOKEN = process.env.CF_ANALYTICS_TOKEN !== undefined ? process.env.CF_ANALYTICS_TOKEN : '044ce551c7e6488099c8d00b4b973d8f';
const beacon = ANALYTICS_TOKEN && process.env.WORKERS_CI_BRANCH === 'main'
  ? "<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{\"token\": \"" + ANALYTICS_TOKEN.replace(/[^\w-]/g, '') + "\"}'></script><!-- End Cloudflare Web Analytics -->\n"
  : '';
const label = [sha, date, branch && branch !== 'main' ? 'preview: ' + branch : ''].filter(Boolean).join(' · ');

const gamesDir = path.join(root, 'games');
const games = fs.existsSync(gamesDir) ? fs.readdirSync(gamesDir).filter(d => fs.existsSync(path.join(gamesDir, d, 'index.html'))).sort() : [];
const pages = ['index.html', ...games.map(g => path.join('games', g, 'index.html'))];
// v2 (the new engine, in beta): its homepage and each game moved onto it
const v2Dir = path.join(root, 'v2');
const v2Games = fs.existsSync(path.join(v2Dir, 'games')) ? fs.readdirSync(path.join(v2Dir, 'games')).filter(d => fs.existsSync(path.join(v2Dir, 'games', d, 'index.html'))).sort() : [];
const v2Pages = [...['index.html', 'check/index.html', 'demo/index.html', 'template/index.html'].filter(f => fs.existsSync(path.join(v2Dir, f))).map(f => path.join('v2', f)), ...v2Games.map(g => path.join('v2', 'games', g, 'index.html'))];
// A v2 page points at the shared engine files (<script src="../../engine/core.js">) so there is one copy to edit;
// the published page has them pasted in, so it is still one file that works offline, like the old games.
// <script src=".../engine/all.js"> stands for every engine file (v2/engine/all.js lists them in load order)
function engineFiles() {
  const m = /const FILES = (\[[\s\S]*?\]);/.exec(fs.readFileSync(path.join(v2Dir, 'engine', 'all.js'), 'utf8'));
  if (!m) throw new Error('v2/engine/all.js: no FILES list');
  return JSON.parse(m[1]);
}
function inlineScripts(rel, html) {
  html = html.replace(/<script src="([^"]*)engine\/all\.js"><\/script>/g, (tag, pre) => engineFiles().map(f => '<script src="' + pre + 'engine/' + f + '.js"></script>').join('\n'));
  return html.replace(/<script src="([^"]+\.js)"><\/script>/g, (tag, src) => {
    const file = path.normalize(path.join(path.dirname(path.join(root, rel)), src));
    if (path.relative(v2Dir, file).startsWith('..')) throw new Error(rel + ': ' + src + ' is outside v2/');
    const js = fs.readFileSync(file, 'utf8');
    if (/<\/script/i.test(js)) throw new Error(src + ' contains "</script", which would end the pasted script early');
    return '<script data-from="' + src.replace(/^(\.\.\/)+/, '') + '">\n' + js + '</script>';
  }).replace(/<script type="(text\/csv|application\/json)" id="([\w-]+)" src="([^"]+\.(?:csv|json))"><\/script>/g, (tag, type, id, src) => {
    // a game's spreadsheet data (v2: TL.csv.fromPage): the CSV file is pasted into the page as it builds
    const file = path.normalize(path.join(path.dirname(path.join(root, rel)), src));
    if (path.relative(v2Dir, file).startsWith('..')) throw new Error(rel + ': ' + src + ' is outside v2/');
    const text = fs.readFileSync(file, 'utf8');
    if (/<\/script/i.test(text)) throw new Error(src + ' contains "</script", which would end the pasted sheet early');
    return '<script type="' + type + '" id="' + id + '" data-from="' + src.replace(/^(\.\.\/)+/, '') + '">' + text + '</script>';
  });
}

// the output folder is emptied first: never let that be the repo or one of its parents
const rel0 = path.relative(out, root);
if (rel0 === '' || !rel0.startsWith('..')) throw new Error('Refusing to build into ' + out + ': it is the repository or contains it');
fs.rmSync(out, { recursive: true, force: true });
// The offline copy (v2/engine/offline/): every published page registers /sw.js, which saves the whole library on the
// device so each game opens with no internet; the two library pages also link their web-app manifest.
const OFFLINE = path.join(v2Dir, 'engine', 'offline');
const registerJs = fs.readFileSync(path.join(OFFLINE, 'register.js'), 'utf8');
const syncJs = fs.readFileSync(path.join(v2Dir, 'engine', 'sync', 'client.js'), 'utf8');          // save syncing between devices (v2/engine/sync/)
const MANIFESTS = {
  'index.html': { file: 'manifest.webmanifest', name: "Patrick's Tabletop Library", short_name: 'Tabletop Library', start_url: './', scope: './', icons: 'assets/' },
  [path.join('v2', 'index.html')]: { file: path.join('v2', 'manifest.webmanifest'), name: 'Tabletop Library: new engine (beta)', short_name: 'Tabletop beta', start_url: './', scope: '../', icons: '../assets/' },
};
const upTo = rel => '../'.repeat(rel.split(path.sep).length - 1) || './';
const OFFLINE_PAGE = path.join('offline', 'index.html');          // the Play offline page (choose which games are saved, and sync saves)
const offlineTag = rel => '<script data-from="engine/sync/client.js">\n' + syncJs.replace("'__ROOT__'", () => JSON.stringify(upTo(rel))).replace('apply = __APPLY__', 'apply = ' + !!(MANIFESTS[rel] || rel === OFFLINE_PAGE)) + '</script>\n'
  + '<script data-from="engine/offline/register.js">\n' + registerJs.replace("'__ROOT__'", () => JSON.stringify(upTo(rel))).replace('library = __LIBRARY__', 'library = ' + !!MANIFESTS[rel]) + '</script>\n';
for (const rel of pages.concat(v2Pages, [OFFLINE_PAGE])) {
  let html = fs.readFileSync(rel === OFFLINE_PAGE ? path.join(OFFLINE, 'page.html') : path.join(root, rel), 'utf8');
  if (v2Pages.includes(rel)) html = inlineScripts(rel, html);
  if (!html.includes('content="__BUILD__"')) throw new Error(rel + ' is missing the <meta name="build" content="__BUILD__"> placeholder');
  fs.mkdirSync(path.dirname(path.join(out, rel)), { recursive: true });
  let page = html.replace('content="__BUILD__"', () => 'content="' + label + '"');
  const tail = offlineTag(rel) + beacon;
  { const i = page.lastIndexOf('</body>'); page = i < 0 ? page + tail : page.slice(0, i) + tail + page.slice(i); }
  if (MANIFESTS[rel]) { const i = page.indexOf('</head>'); if (i < 0) throw new Error(rel + ' has no </head>'); page = page.slice(0, i) + '<link rel="manifest" href="manifest.webmanifest">\n' + page.slice(i); }
  fs.writeFileSync(path.join(out, rel), page);
}
// old addresses that still work: Loaded Blackjack was renamed Stackjack (a redirect page, plus a _redirects rule for the host)
const MOVED = { 'games/loaded-blackjack': 'games/stackjack' };
for (const [from, to] of Object.entries(MOVED)) {
  fs.mkdirSync(path.join(out, from), { recursive: true });
  const dest = '/' + to + '/';
  fs.writeFileSync(path.join(out, from, 'index.html'), '<!doctype html><meta charset="utf-8"><title>Stackjack</title><meta http-equiv="refresh" content="0;url=../../' + to + '/index.html"><link rel="canonical" href="' + dest + '"><script>location.replace("../../' + to + '/index.html" + location.search + location.hash)</script><p><a href="../../' + to + '/index.html">Stackjack has moved here.</a></p>\n');
}
// always ask the server whether a page has changed (cheap: it answers "unchanged" when it has not), so reopening the app after a deploy shows the new version instead of an old cached copy
fs.writeFileSync(path.join(out, '_headers'), '/*\n  Cache-Control: no-cache\n');
fs.writeFileSync(path.join(out, '_redirects'), Object.entries(MOVED).map(([from, to]) => '/' + from + '/* /' + to + '/:splat 301').join('\n') + '\n');
// shared icons (Favorites / Home Screen) are published in assets/, the same place they sit in the repo; pages link to them, but still work without them
const assets = path.join(root, 'assets');
const icons = fs.existsSync(assets) ? fs.readdirSync(assets).filter(f => f.endsWith('.png')) : [];
fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
for (const f of icons) fs.copyFileSync(path.join(assets, f), path.join(out, 'assets', f));
// web-app manifests for the two library pages (the Home Screen name, icon and look)
for (const m of Object.values(MANIFESTS)) {
  fs.mkdirSync(path.dirname(path.join(out, m.file)), { recursive: true });
  fs.writeFileSync(path.join(out, m.file), JSON.stringify({ name: m.name, short_name: m.short_name, start_url: m.start_url, scope: m.scope, display: 'standalone', orientation: 'any', background_color: '#1b130e', theme_color: '#1b130e',
    icons: [{ src: m.icons + 'apple-touch-icon.png', sizes: '180x180', type: 'image/png' }, { src: m.icons + 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }] }, null, 2) + '\n');
}
// the offline copy's list: every published file with a fingerprint of what it holds (a page's build stamp is left
// out, so a deploy that changes nothing else downloads nothing new), and one fingerprint for the whole list
const crypto = require('crypto');
const published = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else published.push(path.relative(out, f)); } })(out);
const offlineFiles = {};
for (const rel of published.sort()) {
  if (['_headers', '_redirects', 'sw.js'].includes(rel)) continue;
  let body = fs.readFileSync(path.join(out, rel));
  if (rel.endsWith('.html')) body = Buffer.from(body.toString('utf8').replace(/<meta name="build" content="[^"]*">/, ''));
  const key = rel.split(path.sep).join('/').replace(/(^|\/)index\.html$/, '$1');
  offlineFiles[key] = crypto.createHash('sha256').update(body).digest('hex').slice(0, 16);
}
// the games the player can choose to save or not (the Play offline page): every page but the two libraries, the Play offline page, the connection check (small, and online only) and old-address redirects
const titleOf = rel => { const m = /<title>([^<]*)<\/title>/.exec(fs.readFileSync(path.join(out, rel), 'utf8')); return m ? m[1].replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"') : rel; };
const offlineGames = pages.concat(v2Pages).filter(rel => !MANIFESTS[rel] && rel !== path.join('v2', 'check', 'index.html')).map(rel => ({ key: rel.split(path.sep).join('/').replace(/index\.html$/, ''), title: titleOf(rel).split(' \u00b7 ')[0], shelf: rel.startsWith('v2' + path.sep) ? 'New engine (beta)' : 'The library', bytes: fs.statSync(path.join(out, rel)).size }))
  .sort((a, b) => (a.shelf === b.shelf ? 0 : a.shelf === 'The library' ? -1 : 1) || a.title.localeCompare(b.title, 'en', { sensitivity: 'base', ignorePunctuation: true }));
const offlineVersion = crypto.createHash('sha256').update(JSON.stringify([offlineFiles, offlineGames])).digest('hex').slice(0, 16);
fs.writeFileSync(path.join(out, 'sw.js'), fs.readFileSync(path.join(OFFLINE, 'sw.js'), 'utf8')
  .replace('__VERSION__', () => JSON.stringify(offlineVersion)).replace('__FILES__', () => JSON.stringify(offlineFiles, null, 1)).replace('__GAMES__', () => JSON.stringify(offlineGames, null, 1)));
console.log('built', pages.length, 'pages,', v2Pages.length, 'v2 pages and', icons.length, 'icons into', path.relative(root, out) || '.', '—', label);
