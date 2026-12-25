// The libraries' one menu (engine/offline/menu.js): the version 1 / version 2 switch, Play offline and Sync saves. The clicks run in jsdom, and are skipped without it (TL_NODE_DEPS=<folder with node_modules>).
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
  for (const f of ['v2/games/one-more/index.html', 'offline/index.html']) assert.ok(!built(f).includes(TAG), f);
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
  assert.deepEqual(v2.links(), ['/index.html', '/offline/index.html?from=v2', '/offline/index.html?from=v2#sync']);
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

test('menu: says what is saved for offline', { skip }, () => {
  const p = open('v2/index.html'), g = (key, saved) => ({ key, saved });
  p.$('.tlm-btn').click();
  const M = p.w.TLShelfMenu, text = () => p.$('.tlm').textContent;
  M.offline({ on: true, games: [g('v2/games/stackjack/', true), g('v2/games/kingslayer/', false)] });
  assert.match(text(), /On\. 1 of 2 games saved so far/);
  M.offline({ on: true, games: [g('v2/games/stackjack/', true), g('v2/games/kingslayer/', true)] });
  assert.match(text(), /On\. Every game is saved on this device/);
  M.offline({ on: false, games: [g('v2/games/stackjack/', false), g('v2/games/kingslayer/', false)] });
  assert.match(text(), /Off\. The games need the internet/);
  p.close();
});

test('Play offline: one Back, to the library the player came from', { skip }, () => {
  for (const [q, to] of [['?from=v1', '/index.html'], ['?from=v2', '/v2/index.html'], ['', '/v2/index.html']]) {
    const dom = new JSDOM(built('offline/index.html'), { url: 'https://library.test/offline/' + q, runScripts: 'dangerously', beforeParse(w) { w.fetch = async () => { throw new w.TypeError('x'); }; } });
    assert.equal(new URL(dom.window.document.getElementById('back').href).pathname, to, q); dom.window.close();
  }
});

test('shelf: who is playing is beside the menu and in it; adding, renaming, picking and deleting work, and the games follow', { skip }, () => {
  const p = open('v2/index.html'), w = p.w || p.dom.window, d = w.document, $ = s => d.querySelector(s), P = w.TL.profiles, click = el => { assert.ok(el); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); };
  const type = t => { $('.tlp-in').value = t; $('.tlm form').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); };
  assert.match($('.tlp-btn').textContent, /Player 1/); assert.equal($('.tlm'), null, 'nobody is asked who they are');
  click($('.tlm-btn:not(.tlp-btn)')); assert.match($('.tlm').textContent, /Playing as Player 1/); click($('[data-more]')); assert.match($('.tlm h2').textContent, /Who is playing/); assert.equal($('[data-do=delete]'), null, 'the only one cannot be deleted');
  click($('[data-do=name]')); type('Patrick'); assert.match($('.tlp-btn').textContent, /Patrick/);
  click($('[data-do=add]')); type('patrick'); assert.match($('.tlp-why').textContent, /already/); type('Emily <b>'); assert.equal($('.tlm'), null); assert.match($('.tlp-btn').textContent, /Emily <b>/); assert.notEqual(P.now(), 'main');
  w.localStorage.setItem('tl2-' + P.space('stackjack') + '-game', 'x'); click($('.tlp-btn')); assert.equal(d.querySelectorAll('.tlp-row').length, 2); assert.match($('.tlp-pick[aria-current]').textContent, /Playing now.*Stackjack/);
  click(d.querySelectorAll('[data-do=delete]')[1]); assert.match($('.tlm').textContent, /saves, campaigns, records and settings in Stackjack/); click($('[data-do=list]')); assert.equal(P.list().length, 2);
  click(d.querySelectorAll('[data-do=delete]')[1]); click($('[data-do=gone]')); assert.equal(P.list().length, 1); assert.match($('.tlp-btn').textContent, /Patrick/); assert.equal(w.localStorage.getItem('tl2-' + P.space('stackjack') + '-game'), null);
  w.close();
});
