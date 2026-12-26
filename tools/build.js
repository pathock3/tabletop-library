#!/usr/bin/env node
// Builds the deployable site into _site/: the library's index.html plus games/<id>/index.html for every game,
// each stamped with the commit, date and branch it came from.   node tools/build.js [outDir]
// The v2 pages share one published copy of the engine (v2/files/engine-<fingerprint>.js); see v2/SPEC.md 3.3.
// node tools/build.js --single <v2 game id> <file.html>   makes one v2 game as a single file that needs nothing else
// (for splitting a game off one day; it is not part of the published site).
// `npm run build` runs the tests first, so a failing test stops a deploy.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = path.join(__dirname, '..');
const SINGLE = process.argv[2] === '--single';
const out = path.resolve((SINGLE ? process.argv[4] : process.argv[2]) || path.join(root, '_site'));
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
// v2 (the shared engine): its homepage and each game moved onto it
const v2Dir = path.join(root, 'v2');
const v2Games = fs.existsSync(path.join(v2Dir, 'games')) ? fs.readdirSync(path.join(v2Dir, 'games')).filter(d => fs.existsSync(path.join(v2Dir, 'games', d, 'index.html'))).sort() : [];
const v2Pages = [...['index.html'].filter(f => fs.existsSync(path.join(v2Dir, f))).map(f => path.join('v2', f)), ...v2Games.map(g => path.join('v2', 'games', g, 'index.html'))];
// A v2 page's source points at the engine and its game's own scripts one by one, so there is one copy of each to edit.
// Published, those become two files next to the page's own few lines (SPEC 3.3):
//   v2/files/engine-<fingerprint>.js   the whole engine, once, for every v2 page
//   v2/files/<game>-<fingerprint>.js   that game's own scripts, in the page's order
// The fingerprint is of what the file holds, so a file never changes under its name: browsers may keep it for good
// (_headers), an update downloads only the files that changed, and a page always gets exactly the engine it was built with.
// <script src=".../engine/all.js"> stands for every engine file (v2/engine/all.js lists them in load order)
const crypto = require('crypto');
const fingerprint = body => crypto.createHash('sha256').update(body).digest('hex').slice(0, 16);
function engineFiles() {
  const m = /const FILES = (\[[\s\S]*?\]);/.exec(fs.readFileSync(path.join(v2Dir, 'engine', 'all.js'), 'utf8'));
  if (!m) throw new Error('v2/engine/all.js: no FILES list');
  return JSON.parse(m[1]);
}
const fileOf = (rel, src) => {
  const file = path.normalize(path.join(path.dirname(path.join(root, rel)), src));
  if (path.relative(v2Dir, file).startsWith('..')) throw new Error(rel + ': ' + src + ' is outside v2/');
  return file;
};
// several scripts as one: each keeps its own first line saying where it came from, and starts on a line of its own.
// A file-wide 'use strict' would spread to the scripts after it, so it is refused (inside a function it is fine).
function join(files) {
  return files.map(f => {
    const js = fs.readFileSync(f, 'utf8');
    if (/^(?:\s|\/\*[\s\S]*?\*\/|\/\/[^\n]*\n)*(['"])use strict\1/.test(js)) throw new Error(path.relative(root, f) + " starts with 'use strict' for the whole file: put it inside a function");
    return '/* ==== ' + path.relative(v2Dir, f).split(path.sep).join('/') + ' ==== */\n' + js + '\n;\n';
  }).join('');
}
const FILES_DIR = path.join('v2', 'files'), v2Files = new Map();          // published name -> what it holds
function publish(name, js) { const f = name + '-' + fingerprint(js) + '.js'; v2Files.set(f, js); return f; }
const pasteSheets = (rel, html) => html.replace(/<script type="(text\/csv|application\/json)" id="([\w-]+)" src="([^"]+\.(?:csv|json))"><\/script>/g, (tag, type, id, src) => {
  // a game's spreadsheet data (v2: TL.csv.fromPage): the CSV file is pasted into the page as it builds
  const text = fs.readFileSync(fileOf(rel, src), 'utf8');
  if (/<\/script/i.test(text)) throw new Error(src + ' contains "</script", which would end the pasted sheet early');
  return '<script type="' + type + '" id="' + id + '" data-from="' + src.replace(/^(\.\.\/)+/, '') + '">' + text + '</script>';
});
function shareScripts(rel, html) {
  const up = '../'.repeat(rel.split(path.sep).length - 2), name = path.basename(path.dirname(rel));
  const tag = f => '<script src="' + up + 'files/' + f + '" onerror="tlFileMissing()"></script>';
  let first = true;
  const once = t => { const r = first ? '<script data-from="engine/offline/retry.js">\n' + fs.readFileSync(path.join(v2Dir, 'engine', 'offline', 'retry.js'), 'utf8') + '</script>\n' + t : t; first = false; return r; };
  html = html.replace(/(?:<script src="[^"]+\.js"><\/script>\s*?\n?)+/g, run => {
    const srcs = [...run.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]), tags = [];
    let own = [];
    const flush = () => { if (own.length) tags.push(tag(publish(name, join(own)))); own = []; };
    for (const s of srcs) if (/engine\/all\.js$/.test(s)) { flush(); tags.push(tag(publish('engine', join(engineFiles().map(f => path.join(v2Dir, 'engine', f + '.js')))))); } else own.push(fileOf(rel, s));
    flush();
    return once(tags.join('\n') + '\n');
  });
  return pasteSheets(rel, html);
}
// everything pasted into the page itself: a single file that works on its own (--single)
function inlineScripts(rel, html) {
  html = html.replace(/<script src="([^"]*)engine\/all\.js"><\/script>/g, (tag, pre) => engineFiles().map(f => '<script src="' + pre + 'engine/' + f + '.js"></script>').join('\n'));
  return pasteSheets(rel, html.replace(/<script src="([^"]+\.js)"><\/script>/g, (tag, src) => {
    const js = fs.readFileSync(fileOf(rel, src), 'utf8');
    if (/<\/script/i.test(js)) throw new Error(src + ' contains "</script", which would end the pasted script early');
    return '<script data-from="' + src.replace(/^(\.\.\/)+/, '') + '">\n' + js + '</script>';
  }));
}
if (SINGLE) {
  const id = process.argv[3], rel = path.join('v2', 'games', id || '', 'index.html');
  if (!v2Games.includes(id) || !process.argv[4]) throw new Error('node tools/build.js --single <game> <file.html>, where <game> is one of ' + v2Games.join(', '));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, inlineScripts(rel, fs.readFileSync(path.join(root, rel), 'utf8')).replace('content="__BUILD__"', () => 'content="' + label + '"'));
  console.log('built', id, 'as one file:', out, '—', label);
  process.exit(0);
}

// the output folder is emptied first: never let that be the repo or one of its parents
const rel0 = path.relative(out, root);
if (rel0 === '' || !rel0.startsWith('..')) throw new Error('Refusing to build into ' + out + ': it is the repository or contains it');
fs.rmSync(out, { recursive: true, force: true });
// The offline copy (v2/engine/offline/): every published page registers /sw.js, which saves the whole library on the
// device so each game opens with no internet; the two library pages also link their web-app manifest.
const OFFLINE = path.join(v2Dir, 'engine', 'offline');
const registerJs = fs.readFileSync(path.join(OFFLINE, 'register.js'), 'utf8');
const menuJs = fs.readFileSync(path.join(OFFLINE, 'menu.js'), 'utf8');          // the libraries' one menu
const profilesJs = fs.readFileSync(path.join(v2Dir, 'engine', 'profiles.js'), 'utf8');          // who is playing: in the engine for the games, pasted into the shelf
const shelfJs = fs.readFileSync(path.join(OFFLINE, 'profiles-shelf.js'), 'utf8');          // and its buttons, on the /v2/ shelf
const panelJs = fs.readFileSync(path.join(OFFLINE, 'sync-panel.js'), 'utf8');          // and syncing, in its menu
const syncJs = fs.readFileSync(path.join(v2Dir, 'engine', 'sync', 'client.js'), 'utf8');          // save syncing between devices (v2/engine/sync/)
const MANIFESTS = {
  'index.html': { file: 'manifest.webmanifest', name: "Patrick's Tabletop Library", short_name: 'Tabletop Library', start_url: './', scope: './', icons: 'assets/' },
  [path.join('v2', 'index.html')]: { file: path.join('v2', 'manifest.webmanifest'), name: "Patrick's Tabletop Library", short_name: 'Tabletop Library', start_url: './', scope: '../', icons: '../assets/' },
};
// The main address opens the v2 library (Patrick, 2026-12-26). The old library is still published there, and stays when it is
// asked for: ?old (the v2 menu's link, remembered until the app is closed), or coming back from one of its games.
const FRONT = `<script>(function () { var old = /[?&]old\\b/.test(location.search), s; try { s = sessionStorage; if (old) s.setItem('tl-old', '1'); else old = s.getItem('tl-old') === '1'; } catch (e) { /* no storage */ }
if (old || location.pathname.replace(/index\\.html$/, '') + 'games/' === document.referrer.replace(/^https?:\\/\\/[^/]*/, '').replace(/(\\/games\\/).*$/, '$1')) return;
document.documentElement.style.display = 'none'; location.replace('v2/index.html' + location.search + location.hash); })();</script>\n`;
const upTo = rel => '../'.repeat(rel.split(path.sep).length - 1) || './';
const OFFLINE_PAGE = path.join('offline', 'index.html');          // the old address of offline play and syncing: it sends its links on to the library's menu
const V2_SHELF = path.join('v2', 'index.html');
const offlineTag = rel => (rel === V2_SHELF ? '<script data-from="engine/profiles.js">\n' + profilesJs + '</script>\n' : '') + '<script data-from="engine/sync/client.js">\n' + syncJs.replace("'__ROOT__'", () => JSON.stringify(upTo(rel))).replace('apply = __APPLY__', 'apply = ' + !!MANIFESTS[rel]) + '</script>\n'
  + (MANIFESTS[rel] ? '<script data-from="engine/offline/menu.js">\n' + menuJs.replace('first = __FIRST__', 'first = ' + (rel === 'index.html')) + '</script>\n' : '')
  + (rel === V2_SHELF ? '<script data-from="engine/offline/profiles-shelf.js">\n' + shelfJs + '</script>\n<script data-from="engine/offline/sync-panel.js">\n' + panelJs + '</script>\n' : '')
  + '<script data-from="engine/offline/register.js">\n' + registerJs.replace("'__ROOT__'", () => JSON.stringify(upTo(rel))).replace('library = __LIBRARY__', 'library = ' + !!MANIFESTS[rel]) + '</script>\n';
for (const rel of pages.concat(v2Pages, [OFFLINE_PAGE])) {
  let html = fs.readFileSync(rel === OFFLINE_PAGE ? path.join(OFFLINE, 'page.html') : path.join(root, rel), 'utf8');
  if (v2Pages.includes(rel)) html = shareScripts(rel, html);
  if (!html.includes('content="__BUILD__"')) throw new Error(rel + ' is missing the <meta name="build" content="__BUILD__"> placeholder');
  fs.mkdirSync(path.dirname(path.join(out, rel)), { recursive: true });
  let page = html.replace('content="__BUILD__"', () => 'content="' + label + '"');
  const tail = offlineTag(rel) + beacon;
  { const i = page.lastIndexOf('</body>'); page = i < 0 ? page + tail : page.slice(0, i) + tail + page.slice(i); }
  if (MANIFESTS[rel]) { const i = page.indexOf('</head>'); if (i < 0) throw new Error(rel + ' has no </head>'); page = page.slice(0, i) + (rel === 'index.html' ? FRONT : '') + '<link rel="manifest" href="manifest.webmanifest">\n' + page.slice(i); }
  fs.writeFileSync(path.join(out, rel), page);
}
fs.mkdirSync(path.join(out, FILES_DIR), { recursive: true });
for (const [name, js] of v2Files) fs.writeFileSync(path.join(out, FILES_DIR, name), js);
// old addresses that still work: Loaded Blackjack was renamed Stackjack (a redirect page, plus a _redirects rule for the host)
const MOVED = { 'games/loaded-blackjack': 'games/stackjack' };
for (const [from, to] of Object.entries(MOVED)) {
  fs.mkdirSync(path.join(out, from), { recursive: true });
  const dest = '/' + to + '/';
  fs.writeFileSync(path.join(out, from, 'index.html'), '<!doctype html><meta charset="utf-8"><title>Stackjack</title><meta http-equiv="refresh" content="0;url=../../' + to + '/index.html"><link rel="canonical" href="' + dest + '"><script>location.replace("../../' + to + '/index.html" + location.search + location.hash)</script><p><a href="../../' + to + '/index.html">Stackjack has moved here.</a></p>\n');
}
// always ask the server whether a page has changed (cheap: it answers "unchanged" when it has not), so reopening the app after a deploy shows the new version instead of an old cached copy
// (the v2 files never change under their names, so those are kept for good; "! Cache-Control" takes the first rule's value off them.
// A missing one is answered by the Worker, v2/engine/sync/worker.js, which makes sure that answer is not kept)
fs.writeFileSync(path.join(out, '_headers'), '/*\n  Cache-Control: no-cache\n/v2/files/*\n  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable\n');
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
// the offline copy's list: every published file it saves, with a fingerprint of what it holds (a page's build stamp is
// left out, so a deploy that changes nothing else downloads nothing new), and one fingerprint for the whole list.
// Only the v2 games are for offline play (Patrick, 2026-12-25): the original games under games/ are left out.
const published = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else published.push(path.relative(out, f)); } })(out);
const offlineFiles = {};
for (const rel of published.sort()) {
  if (['_headers', '_redirects', 'sw.js'].includes(rel) || rel.startsWith('games' + path.sep)) continue;
  let body = fs.readFileSync(path.join(out, rel));
  if (rel.endsWith('.html')) body = body.toString('utf8').replace(/<meta name="build" content="[^"]*">/, '');
  offlineFiles[rel.split(path.sep).join('/').replace(/(^|\/)index\.html$/, '$1')] = fingerprint(body);
}
// the games offline mode saves: every v2 page but the
// library, with the files each needs. bytes is what a game adds on its own; the engine is counted once (SHARED).
const titleOf = rel => { const m = /<title>([^<]*)<\/title>/.exec(fs.readFileSync(path.join(out, rel), 'utf8')); return m ? m[1].replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"') : rel; };
const sizeOf = rel => fs.statSync(path.join(out, rel)).size;
const needsOf = rel => [...fs.readFileSync(path.join(out, rel), 'utf8').matchAll(/<script src="(?:\.\.\/)+files\/([\w-]+\.js)"/g)].map(m => 'v2/files/' + m[1]);
const offlineGames = v2Pages.filter(rel => !MANIFESTS[rel]).map(rel => { const needs = needsOf(rel);
  return { key: rel.split(path.sep).join('/').replace(/index\.html$/, ''), title: titleOf(rel).split(' \u00b7 ')[0], bytes: sizeOf(rel) + needs.filter(f => !f.startsWith('v2/files/engine-')).reduce((n, f) => n + sizeOf(f), 0), needs }; })
  .sort((a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base', ignorePunctuation: true }));
const offlineShared = [...v2Files.keys()].filter(f => f.startsWith('engine-')).reduce((n, f) => n + sizeOf(path.join(FILES_DIR, f)), 0);
const offlineVersion = fingerprint(JSON.stringify([offlineFiles, offlineGames, offlineShared]));
fs.writeFileSync(path.join(out, 'sw.js'), fs.readFileSync(path.join(OFFLINE, 'sw.js'), 'utf8')
  .replace('__VERSION__', () => JSON.stringify(offlineVersion)).replace('__FILES__', () => JSON.stringify(offlineFiles, null, 1)).replace('__GAMES__', () => JSON.stringify(offlineGames, null, 1)).replace('__SHARED__', () => String(offlineShared)));
console.log('built', pages.length, 'pages,', v2Pages.length, 'v2 pages sharing', v2Files.size, 'files, and', icons.length, 'icons into', path.relative(root, out) || '.', '—', label);
