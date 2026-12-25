#!/usr/bin/env node
// Opens every published v2 game in a real browser (WebKit, the engine inside Safari) at iPad and iPhone size, starts a game,
// makes some taps, and fails on any error a page throws, on a game that can't be started, and on a saved game that is gone
// after a reload. GitHub runs it after every update (.github/workflows/browser.yml) and keeps the pictures.
//   node v2/tools/browser-check.js <built site> <folder for the pictures> [game id ...]
// It needs Playwright and its WebKit, which only the GitHub job installs: nothing on the site depends on them.
const fs = require('fs');
const http = require('http');
const path = require('path');
const [siteArg, shots, ...only] = process.argv.slice(2), site = path.resolve(siteArg || '.');
if (!siteArg || !shots) { console.error('usage: node v2/tools/browser-check.js <built site> <folder for the pictures> [game id ...]'); process.exit(1); }
const { webkit } = require('playwright');
const SIZES = { ipad: { width: 820, height: 1180 }, iphone: { width: 402, height: 874 } };
const TAPS = 30;
// a game on the shelf that still waits for its cards (`waiting` in v2/index.html) is opened with its stand-in cards: without them no game starts
const waiting = id => new RegExp("id: '" + id + "',[^}]*\\bwaiting:").test(fs.readFileSync(path.join(site, 'v2/index.html'), 'utf8'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

// what leaves the game or changes more than the game: never tapped
const LEAVE = /how to play|see every|rules|library|home|reset|delete|erase|online|watch|sync|share|copy|link|send|report|google|quit|exit|leave|sheet|new game screen/i;
// what gets a game going, the likeliest first
const START = [/^(start|begin|deal|let.?s (go|play)|play|dig in|ready|start game|start the game|start thrifting)\b/i, /^(new game|new run|campaign|quick|single|vs|against|solo|one player|1 player|continue|next|ok|got it|done|choose|pick|confirm)\b/i, /(start|play|computer|easy|normal|begin|continue|next|ready|got it|new)/i];

const server = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(site, p);
  if (!f.startsWith(site) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end('no'); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
// the same taps every time
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// everything on the page that can be tapped now (seen at its middle, not covered)
const tappable = () => {
  const out = [], W = innerWidth, H = innerHeight;
  for (const e of document.querySelectorAll('button, [role=button], [data-act], [data-a], [data-tid], [data-uid], [data-card], [data-hex], [data-cell], [data-go], label, input[type=radio], input[type=checkbox]')) {
    const b = e.getBoundingClientRect(); if (b.width < 8 || b.height < 8 || e.disabled) continue;
    const x = b.left + b.width / 2, y = b.top + b.height / 2; if (x < 2 || y < 2 || x > W - 2 || y > H - 2) continue;
    const top = document.elementFromPoint(x, y); if (!top || !(e === top || e.contains(top) || top.contains(e))) continue;
    out.push({ x, y, text: (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60) });
  }
  return out;
};
const saved = () => { for (let i = 0; i < localStorage.length; i++) { const v = localStorage.getItem(localStorage.key(i)); if (v && v.startsWith('{"app":1')) return v.length; } return 0; };
// text that is cut off, or that the engine's Undo button lies on
const faults = () => {
  const out = new Set(), dock = document.querySelector('.tl-dock:not([hidden]) .tl-undo'), d = dock && dock.getBoundingClientRect();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const t = n.data.trim(), e = n.parentElement; if (!t || !e || e.closest('script, style, .tl-dock, svg')) continue;
    const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width < 2 || b.height < 2 || b.right < 0 || b.bottom < 0 || b.left > innerWidth || b.top > innerHeight) continue;
    const top = document.elementFromPoint(Math.min(innerWidth - 2, Math.max(1, b.left + b.width / 2)), Math.min(innerHeight - 2, Math.max(1, b.top + b.height / 2)));
    if (d && b.left < d.right - 4 && b.right > d.left + 4 && b.top < d.bottom - 4 && b.bottom > d.top + 4) out.add('under Undo: "' + t.slice(0, 40) + '"');
    if (!top || !(top === e || e.contains(top) || top.contains(e))) continue;          // (something is over it: a sheet, a card)
    for (let a = e; a && a !== document.body; a = a.parentElement) {
      const c = getComputedStyle(a); if (c.overflowX === 'visible') continue; if (/auto|scroll/.test(c.overflowX)) break;
      const q = a.getBoundingClientRect(); if (b.right > q.right + 3 || b.left < q.left - 3) { out.add('cut off: "' + t.slice(0, 40) + '"'); } break;
    }
    if (b.right > innerWidth + 3) out.add('off the screen: "' + t.slice(0, 40) + '"');
  }
  return [...out];
};

async function check(browser, id, size) {
  const errors = [], notes = new Set(), shot = n => path.join(shots, `${id}-${size}-${n}.jpg`);
  const ctx = await browser.newContext({ viewport: SIZES[size], hasTouch: true, isMobile: true, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const page = await ctx.newPage(), url = `http://localhost:${server.address().port}/v2/games/${id}/`, start = url + (waiting(id) ? '?standins' : '');
  page.on('pageerror', e => errors.push((e.stack || e.message || String(e)).split('\n').slice(0, 4).join(' | ')));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  page.on('dialog', d => d.dismiss().catch(() => {}));
  const look = async () => { for (const f of await page.evaluate(faults).catch(() => [])) notes.add(f); };
  const rand = rng([...id].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)), told = [];
  const tap = async (t, plain) => { told.push(t.text || 'the table'); if (plain) await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); (e && (e.closest('button, [data-act]') || e)).click(); }, [t.x, t.y]).catch(() => {}); else await page.touchscreen.tap(t.x, t.y); await page.waitForTimeout(350); if (!page.url().startsWith(url)) { errors.push('left the game after tapping ' + JSON.stringify(t.text)); await page.goto(start); } };
  const answer = await page.goto(start, { waitUntil: 'load' }); if (!answer.ok()) throw new Error('the page answered ' + answer.status());
  await page.waitForTimeout(900);
  await page.screenshot({ quality: 60, path: shot('1-menu') }); await look();
  let started = 0; const tried = {};
  for (let k = 0; k < 24 && !(started = await page.evaluate(saved)); k++) {
    const all = (await page.evaluate(tappable))
      .filter(t => t.text && !LEAVE.test(t.text) && !/^back/i.test(t.text) && (tried[t.text] || 0) < 3);
    // the way on may be below the edge of a small screen
    if (!all.some(x => START[0].test(x.text)) && k % 3 === 2) { await page.evaluate(() => { for (const e of document.querySelectorAll('*')) if (e.scrollHeight > e.clientHeight + 8 && /auto|scroll/.test(getComputedStyle(e).overflowY)) e.scrollTop = e.scrollHeight; }); await page.waitForTimeout(200); continue; }
    let t = null; for (const r of START) { t = all.find(x => r.test(x.text) && !tried[x.text]) || all.find(x => r.test(x.text)); if (t) break; }
    t = t || all[Math.floor(rand() * all.length)]; if (!t) break;
    tried[t.text] = (tried[t.text] || 0) + 1; await tap(t, k > 8);          // (a plain click once touches got nowhere: a drag surface can swallow a quick touch)
  }
  if (!started) started = await page.evaluate(saved);
  if (!started) errors.push('no game could be started; tapped: ' + told.join(' > '));
  await page.waitForTimeout(700); await page.screenshot({ quality: 60, path: shot('2-start') }); await look();
  for (let k = 0; started && k < TAPS; k++) {
    const all = (await page.evaluate(tappable)).filter(t => !LEAVE.test(t.text) && !/^(settings|menu|☰|pause|how to play)/i.test(t.text));
    if (!all.length) { await page.waitForTimeout(500); continue; }
    await tap(all[Math.floor(rand() * all.length)]); if (k % 10 === 9) await look();
  }
  await page.screenshot({ quality: 60, path: shot('3-played') });
  if (started) { await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(900); if (!(await page.evaluate(saved))) errors.push('the saved game was gone after a reload'); await page.screenshot({ quality: 60, path: shot('4-back') }); }
  await ctx.close();
  return { id, size, errors: [...new Set(errors)], notes: [...notes], taps: told.length };
}

(async () => {
  fs.mkdirSync(shots, { recursive: true });
  await new Promise(r => server.listen(0, r));
  const games = fs.readdirSync(path.join(site, 'v2/games')).filter(g => !only.length || only.includes(g)), jobs = games.flatMap(id => Object.keys(SIZES).map(size => [id, size]));
  const browser = await webkit.launch(), results = [];
  await Promise.all([...Array(3)].map(async () => { for (let j; (j = jobs.shift());) { let r; try { r = await check(browser, ...j); } catch (e) { r = { id: j[0], size: j[1], errors: ['the check itself stopped: ' + e.message.split('\n')[0]], notes: [], taps: 0 }; } results.push(r); console.log((r.errors.length ? '✗ ' : '✓ ') + r.id + ' on ' + r.size + ' (' + r.taps + ' taps)' + r.errors.map(e => '\n    ERROR ' + e).join('') + r.notes.map(e => '\n    look: ' + e).join('')); } }));
  await browser.close(); server.close();
  const bad = results.filter(r => r.errors.length);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## ${results.length - bad.length} of ${results.length} checks passed\n\n` + results.sort((a, b) => (a.id + a.size < b.id + b.size ? -1 : 1)).map(r => `- ${r.errors.length ? '❌' : '✅'} **${r.id}** on ${r.size}` + r.errors.map(e => '\n  - ' + e.replace(/</g, '&lt;')).join('') + r.notes.map(e => '\n  - look: ' + e.replace(/</g, '&lt;')).join('')).join('\n') + '\n');
  process.exit(bad.length ? 1 : 0);
})();
