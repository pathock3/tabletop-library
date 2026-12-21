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
for (const rel of pages.concat(v2Pages)) {
  let html = fs.readFileSync(path.join(root, rel), 'utf8');
  if (v2Pages.includes(rel)) html = inlineScripts(rel, html);
  if (!html.includes('content="__BUILD__"')) throw new Error(rel + ' is missing the <meta name="build" content="__BUILD__"> placeholder');
  fs.mkdirSync(path.dirname(path.join(out, rel)), { recursive: true });
  let page = html.replace('content="__BUILD__"', () => 'content="' + label + '"');
  if (beacon) { const i = page.lastIndexOf('</body>'); page = i < 0 ? page + beacon : page.slice(0, i) + beacon + page.slice(i); }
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
console.log('built', pages.length, 'pages,', v2Pages.length, 'v2 pages and', icons.length, 'icons into', path.relative(root, out) || '.', '—', label);
