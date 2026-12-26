// The library's one menu (engine/offline/menu.js): offline mode, syncing, profiles and the way to the old engine; and what the main address opens. The clicks run in jsdom, and are skipped without it (TL_NODE_DEPS=<folder with node_modules>).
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

test('menu: its links are nowhere else on the shelf, which is laid out and worded like the old one', () => {
  const src = read('v2/index.html');
  assert.doesNotMatch(src, /(check|demo|template)\/index\.html|\.\.\/index\.html/);
  assert.doesNotMatch(src, /new engine|\(beta\)|Version [12]/);
  const about = /  about: \{[\s\S]*?\n  \},\n/;
  if (fs.existsSync(path.join(ROOT, 'index.html'))) assert.equal(about.exec(src)[0], about.exec(read('index.html'))[0], 'About Patrick');
});

test('front: the main address opens the new library, unless the old one was asked for or is being come back to', () => {
  const js = /<script>(\(function \(\) \{ var old[\s\S]*?)<\/script>/.exec(built('index.html'))[1];
  const go = (url, { referrer = '', kept = {} } = {}) => { let to = null; const u = new URL(url, 'https://library.test/');
    new Function('location', 'sessionStorage', 'document', js)({ search: u.search, hash: u.hash, pathname: u.pathname, replace: x => { to = x; } }, { getItem: k => kept[k] || null, setItem: (k, v) => { kept[k] = v; } }, { referrer, documentElement: { style: {} } }); return to; };
  assert.equal(go('/'), 'v2/index.html'); assert.equal(go('/index.html#sync=abc'), 'v2/index.html#sync=abc');
  const kept = {}; assert.equal(go('/?old', { kept }), null); assert.equal(go('/', { kept }), null, 'remembered until the app is closed');
  assert.equal(go('/', { referrer: 'https://library.test/games/stackjack/' }), null, 'back from an old game');
  assert.equal(go('/', { referrer: 'https://library.test/v2/games/stackjack/' }), 'v2/index.html');
});

let JSDOM = null;
for (const d of [process.env.TL_NODE_DEPS && path.join(process.env.TL_NODE_DEPS, 'node_modules', 'jsdom'), 'jsdom'].filter(Boolean)) { try { JSDOM = require(d).JSDOM; break; } catch (e) { /* next */ } }
const skip = !JSDOM && 'needs jsdom';
function open(f, { online = true } = {}) {
  const dom = new JSDOM(built(f.split('?')[0]), { url: 'https://library.test/' + f, runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(w) {
    w.navigator.serviceWorker = { register: async () => { throw new Error('not here'); }, ready: new Promise(() => {}), addEventListener() {} };
    w.matchMedia = () => ({ matches: false, addEventListener() {} }); w.scrollTo = () => {};
    Object.defineProperty(w.navigator, 'onLine', { get: () => w.__online !== false }); w.__online = online; w.fetch = async () => { throw new w.TypeError('offline'); };
  } });
  const d = dom.window.document, $ = s => d.querySelector(s);
  return { w: dom.window, d, $, close: () => dom.window.close() };
}

test('menu: fills the screen, holds its settings itself, and its one link is to the old engine', { skip }, () => {
  const v1 = open('index.html?old'), v2 = open('v2/index.html');
  assert.equal(v2.$('.tlm-full'), null); v2.$('.tlm-btn').click(); assert.ok(v2.$('.tlm-full'));
  assert.deepEqual([...v2.d.querySelectorAll('.tlm-full a')].map(a => new URL(a.href).pathname + new URL(a.href).search), ['/index.html?old']);
  assert.ok(v2.$('#offline input[role=switch]')); assert.match(v2.$('#sync').textContent, /Sync saves/); assert.equal(v2.d.querySelectorAll('#sync button').length, 2);
  assert.doesNotMatch(v2.$('.tlm-full').textContent, /Version [12]|beta|airplane/i);
  // the old library has only the way back, and its own footer link is taken away
  assert.equal(new URL(v1.$('.tlm-btn').href).pathname, '/v2/index.html'); assert.equal(v1.$('footer a'), null); assert.match(v1.$('footer').textContent, /^\s*Version /);
  // closes by the X and by Escape
  v2.$('.tlm-x').click(); assert.equal(v2.$('.tlm-full'), null); assert.equal(v2.d.activeElement, v2.$('.tlm-btn'));
  v2.$('.tlm-btn').click(); v2.d.dispatchEvent(new v2.w.KeyboardEvent('keydown', { key: 'Escape' })); assert.equal(v2.$('.tlm-full'), null);
  v1.close(); v2.close();
});

test('menu: offline mode says on or off, and how much space it takes', { skip }, () => {
  const p = open('v2/index.html'), g = (key, saved) => ({ key, saved, bytes: 1048576 });
  p.$('.tlm-btn').click();
  const M = p.w.TLShelfMenu, text = () => p.$('#offline small').textContent, sw = () => p.$('#offline input');
  M.offline({ on: true, shared: 1048576, games: [g('a', true), g('b', false)] }); assert.equal(text(), 'On \u00b7 1 of 2 games saved');
  M.offline({ on: true, shared: 1048576, games: [g('a', true), g('b', true)] }); assert.equal(text(), 'On \u00b7 3.0 MB'); assert.ok(sw().checked && !sw().disabled);
  p.w.__online = false; p.w.dispatchEvent(new p.w.Event('offline')); assert.ok(sw().disabled, 'stays as it is without the internet'); p.w.__online = true; p.w.dispatchEvent(new p.w.Event('online'));
  M.offline({ on: false, shared: 1048576, games: [g('a', false), g('b', false)] }); assert.equal(text(), 'Off'); assert.equal(sw().checked, false);
  p.close();
});

test('the old Play offline page sends its links to the menu, a sync link with its code', () => {
  const js = /<script>(location\.replace[\s\S]*?)<\/script>/.exec(built('offline/index.html'))[1];
  const go = hash => { let to; new Function('location', js)({ hash, replace: x => { to = x; } }); return to; };
  assert.equal(go(''), '../v2/index.html#menu'); assert.equal(go('#sync'), '../v2/index.html#menu'); assert.equal(go('#sync=abc'), '../v2/index.html#sync=abc');
});

test('shelf: who is playing is beside the menu and in it; adding, renaming, picking and deleting work, and the games follow', { skip }, () => {
  const p = open('v2/index.html'), w = p.w || p.dom.window, d = w.document, $ = s => d.querySelector(s), P = w.TL.profiles, click = el => { assert.ok(el); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); };
  const type = t => { $('.tlp-in').value = t; $('.tlm form').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); };
  assert.match($('.tlp-btn').textContent, /Player 1/); assert.equal($('.tlm'), null, 'nobody is asked who they are');
  click($('.tlm-btn:not(.tlp-btn)')); assert.match($('.tlm-full').textContent, /Playing as Player 1/); click($('[data-more]')); assert.match($('.tlm h2').textContent, /Who is playing/); assert.equal($('[data-do=delete]'), null, 'the only one cannot be deleted');
  click($('[data-do=name]')); type('Patrick'); assert.match($('.tlp-btn').textContent, /Patrick/);
  click($('[data-do=add]')); type('patrick'); assert.match($('.tlp-why').textContent, /already/); type('Emily <b>'); assert.equal($('.tlm'), null); assert.match($('.tlp-btn').textContent, /Emily <b>/); assert.notEqual(P.now(), 'main');
  w.localStorage.setItem('tl2-' + P.space('stackjack') + '-game', 'x'); click($('.tlp-btn')); assert.equal(d.querySelectorAll('.tlp-row').length, 2); assert.match($('.tlp-pick[aria-current]').textContent, /Playing now.*Stackjack/);
  click(d.querySelectorAll('[data-do=delete]')[1]); assert.match($('.tlm').textContent, /saves, campaigns, records and settings in Stackjack/); click($('[data-do=list]')); assert.equal(P.list().length, 2);
  click(d.querySelectorAll('[data-do=delete]')[1]); click($('[data-do=gone]')); assert.equal(P.list().length, 1); assert.match($('.tlp-btn').textContent, /Patrick/); assert.equal(w.localStorage.getItem('tl2-' + P.space('stackjack') + '-game'), null);
  w.close();
});
