// The libraries' one menu (engine/offline/menu.js): the version 1 / version 2 switch, Play offline, Sync saves and
// version 2's extras. The clicks run in jsdom, and are skipped without it (TL_NODE_DEPS=<folder with node_modules>).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { ROOT, read } = require('./helpers');

const SITE = fs.mkdtempSync(path.join(os.tmpdir(), 'tl-menu-'));
execFileSync('node', [path.join(ROOT, 'tools', 'build.js'), SITE], { stdio: 'ignore' });
const built = f => fs.readFileSync(path.join(SITE, f), 'utf8');
const TAG = '<script data-from="engine/offline/menu.js">';

test('menu: only the two libraries have it, each knows which one it is, and it comes before what tells it about offline', () => {
  for (const [f, first] of [['index.html', true], ['v2/index.html', false]]) {
    const html = built(f), i = html.indexOf(TAG);
    assert.ok(i > 0 && i < html.indexOf('<script data-from="engine/offline/register.js">'), f);
    assert.match(html, new RegExp('var first = ' + first + ','), f);
  }
  for (const f of ['games/one-more/index.html', 'v2/games/one-more/index.html', 'offline/index.html', 'v2/check/index.html']) assert.ok(!built(f).includes(TAG), f);
});

test('menu: its links are nowhere else on the version 2 shelf, and Play offline has one way back', () => {
  const src = read('v2/index.html');
  assert.doesNotMatch(src, /(check|demo|template)\/index\.html|\.\.\/index\.html/);
  const page = built('offline/index.html');
  assert.equal((page.match(/Back to /g) || []).length, 1);
});

let JSDOM = null;
for (const d of [process.env.TL_NODE_DEPS && path.join(process.env.TL_NODE_DEPS, 'node_modules', 'jsdom'), 'jsdom'].filter(Boolean)) { try { JSDOM = require(d).JSDOM; break; } catch (e) { /* next */ } }
const skip = !JSDOM && 'needs jsdom';
function open(f, { online = true } = {}) {
  const dom = new JSDOM(built(f), { url: 'https://library.test/' + f, runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(w) {
    w.navigator.serviceWorker = { register: async () => { throw new Error('not here'); }, ready: new Promise(() => {}), addEventListener() {} };
    w.matchMedia = () => ({ matches: false, addEventListener() {} }); w.scrollTo = () => {};
    Object.defineProperty(w.navigator, 'onLine', { get: () => w.__online !== false }); w.__online = online; w.fetch = async () => { throw new w.TypeError('offline'); };
  } });
  const d = dom.window.document, $ = s => d.querySelector(s);
  return { w: dom.window, d, $, links: () => [...d.querySelectorAll('.tlm a')].map(a => new URL(a.href).pathname + new URL(a.href).search + new URL(a.href).hash), close: () => dom.window.close() };
}

test('menu: opens from the button, shows which library this is, and links to the other one and everything else', { skip }, () => {
  const v1 = open('index.html'), v2 = open('v2/index.html');
  for (const p of [v1, v2]) { assert.equal(p.$('.tlm'), null); p.$('.tlm-btn').click(); assert.ok(p.$('.tlm')); assert.equal(p.d.querySelectorAll('.tlm [aria-current]').length, 1); }
  assert.match(v1.$('.tlm [aria-current]').textContent, /Version 1/);
  assert.match(v2.$('.tlm [aria-current]').textContent, /Version 2/);
  assert.deepEqual(v1.links(), ['/v2/index.html', '/offline/index.html?from=v1', '/offline/index.html?from=v1#sync']);
  assert.deepEqual(v2.links(), ['/index.html', '/offline/index.html?from=v2', '/offline/index.html?from=v2#sync', '/v2/check/index.html', '/v2/template/index.html', '/v2/demo/index.html']);
  for (const l of v1.links().concat(v2.links())) assert.ok(fs.existsSync(path.join(SITE, l.split(/[?#]/)[0])), l);
  // the original page's own footer link is what the switch replaces, so it is taken away
  assert.equal(v1.$('footer a'), null);
  assert.match(v1.$('footer').textContent, /^\s*Version /);
  // closes by the X, by Escape and by a tap outside it
  v2.$('.tlm-x').click(); assert.equal(v2.$('.tlm'), null); assert.equal(v2.d.activeElement, v2.$('.tlm-btn'));
  v2.$('.tlm-btn').click(); v2.d.dispatchEvent(new v2.w.KeyboardEvent('keydown', { key: 'Escape' })); assert.equal(v2.$('.tlm'), null);
  v2.$('.tlm-btn').click(); v2.$('.tlm h2').click(); assert.ok(v2.$('.tlm'), 'a tap inside keeps it open'); v2.$('.tlm-back').click(); assert.equal(v2.$('.tlm'), null);
  v1.close(); v2.close();
});

test('menu: says what is saved for offline, and offline greys out what needs the internet or is not saved', { skip }, () => {
  const p = open('v2/index.html'), g = (key, chosen, saved) => ({ key, chosen, saved });
  p.$('.tlm-btn').click();
  const M = p.w.TLShelfMenu, text = () => p.$('.tlm').textContent;
  M.offline({ games: [g('v2/template/', true, true), g('v2/demo/', false, false), g('v2/games/one-more/', true, true)] });
  assert.match(text(), /2 games are saved on this device/);
  assert.equal(p.d.querySelectorAll('.tlm-row.off').length, 0);
  p.w.__online = false; p.w.dispatchEvent(new p.w.Event('offline'));
  assert.deepEqual([...p.d.querySelectorAll('.tlm-row.off')].map(a => a.getAttribute('href')), ['check/index.html', 'demo/index.html']);
  p.close();
});

test('Play offline: one Back, to the library the player came from', { skip }, () => {
  for (const [q, to] of [['?from=v1', '/index.html'], ['?from=v2', '/v2/index.html'], ['', '/v2/index.html']]) {
    const dom = new JSDOM(built('offline/index.html'), { url: 'https://library.test/offline/' + q, runScripts: 'dangerously', beforeParse(w) { w.fetch = async () => { throw new w.TypeError('x'); }; } });
    assert.equal(new URL(dom.window.document.getElementById('back').href).pathname, to, q); dom.window.close();
  }
});
