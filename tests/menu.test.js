// The library's one menu (engine/offline/menu.js): offline mode and syncing; the profiles beside it; and what the main address opens. The clicks run in jsdom, and are skipped without it (TL_NODE_DEPS=<folder with node_modules>).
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

test('menu: only the library has it, before what tells it about offline', () => {
  const html = built('index.html'), i = html.indexOf(TAG); assert.ok(i > 0 && i < html.indexOf('<script data-from="engine/offline/register.js">'));
  for (const f of ['games/one-more/index.html', 'offline/index.html']) assert.ok(!built(f).includes(TAG), f);
});

test('menu: its links are nowhere else on the shelf, and no version is named', () => {
  const src = read('index.html');
  assert.doesNotMatch(src, /(check|demo|template)\/index\.html|\.\.\/index\.html/);
  assert.doesNotMatch(src, /new engine|\(beta\)|Version [12]/);
  const about = /  about: \{[\s\S]*?\n  \},\n/;
  assert.match(about.exec(src)[0], /About Patrick Blim-Hockberger[\s\S]*I am a composer[\s\S]*my game designs, contact me at/);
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

test('menu: a panel over the shelf with offline mode and syncing, no profiles and no links; closes by a tap beside it or Escape, and has no X', { skip }, () => {
  const p = open('index.html'), menu = () => p.$('.tlm-menu'), show = () => { p.$('.tlm-open').click(); assert.ok(menu()); };
  assert.equal(menu(), null); show(); assert.ok(p.$('a.box'), 'the shelf is still there under it');
  assert.equal(p.d.querySelectorAll('.tlm-menu a').length, 0); assert.doesNotMatch(menu().textContent, /profile|playing as|engine|Version [12]|beta/i);
  assert.ok(p.$('#offline input[role=switch]')); assert.match(p.$('#sync').textContent, /Sync saves/); assert.equal(p.d.querySelectorAll('#sync button').length, 2);
  p.$('#offline h3').click(); assert.ok(menu(), 'a tap inside leaves it open');
  assert.equal(p.$('.tlm-x'), null); p.$('.tlm-back').click(); assert.equal(menu(), null); assert.equal(p.d.activeElement, p.$('.tlm-open'));
  show(); p.d.dispatchEvent(new p.w.KeyboardEvent('keydown', { key: 'Escape' })); assert.equal(menu(), null);
  p.w.location.hash = '#sync=' + 'a'.repeat(30); p.w.dispatchEvent(new p.w.Event('hashchange')); assert.match(menu().textContent, /Link this device\?/); p.$('.tlm-back').click(); assert.ok(menu(), 'a sync link is not lost by a tap beside it');
  p.close();
});

test('menu: offline mode says on or off, and how much space it takes', { skip }, () => {
  const p = open('index.html'), g = (key, saved) => ({ key, saved, bytes: 1048576 });
  p.$('.tlm-open').click();
  const M = p.w.TLShelfMenu, text = () => p.$('#offline .tlm-state').textContent, sw = () => p.$('#offline input');
  M.offline({ on: true, shared: 1048576, games: [g('a', true), g('b', false)] }); assert.equal(text(), 'On \u00b7 1 of 2 games saved');
  M.offline({ on: true, shared: 1048576, games: [g('a', true), g('b', true)] }); assert.equal(text(), 'On \u00b7 3.0 MB'); assert.ok(sw().checked && !sw().disabled);
  p.w.__online = false; p.w.dispatchEvent(new p.w.Event('offline')); assert.ok(sw().disabled, 'stays as it is without the internet'); p.w.__online = true; p.w.dispatchEvent(new p.w.Event('online'));
  M.offline({ on: false, shared: 1048576, games: [g('a', false), g('b', false)] }); assert.equal(text(), 'Off'); assert.equal(sw().checked, false);
  p.close();
});

test('the old Play offline page sends its links to the menu, a sync link with its code', () => {
  const js = /<script>(location\.replace[\s\S]*?)<\/script>/.exec(built('offline/index.html'))[1];
  const go = hash => { let to; new Function('location', js)({ hash, replace: x => { to = x; } }); return to; };
  assert.equal(go(''), '../#menu'); assert.equal(go('#sync'), '../#menu'); assert.equal(go('#sync=abc'), '../#sync=abc');
});

test('shelf: who is playing is beside the menu; adding, renaming, picking and deleting work, and the games follow', { skip }, () => {
  const p = open('index.html'), w = p.w || p.dom.window, d = w.document, $ = s => d.querySelector(s), P = w.TL.profiles, click = el => { assert.ok(el); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); };
  const type = t => { $('.tlp-in').value = t; $('.tlm form').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); };
  assert.match($('.tlp-btn').textContent, /Player 1/); assert.equal($('.tlm'), null, 'nobody is asked who they are');
  click($('.tlp-btn')); assert.match($('.tlm h2').textContent, /Who is playing/); assert.equal($('[data-do=delete]'), null, 'the only one cannot be deleted');
  click($('[data-do=name]')); type('Patrick'); assert.match($('.tlp-btn').textContent, /Patrick/);
  click($('[data-do=add]')); type('patrick'); assert.match($('.tlp-why').textContent, /already/); type('Emily <b>'); assert.equal($('.tlm'), null); assert.match($('.tlp-btn').textContent, /Emily <b>/); assert.notEqual(P.now(), 'main');
  w.localStorage.setItem('tl2-' + P.space('stackjack') + '-game', 'x'); click($('.tlp-btn')); assert.equal(d.querySelectorAll('.tlp-row').length, 2); assert.match($('.tlp-pick[aria-current]').textContent, /Playing now$/); assert.doesNotMatch($('.tlm').textContent, /played|Stackjack|saves|records/i);
  click(d.querySelectorAll('[data-do=delete]')[1]); assert.match($('.tlm').textContent, /saves, campaigns, records and settings in Stackjack/); click($('[data-do=list]')); assert.equal(P.list().length, 2);
  click(d.querySelectorAll('[data-do=delete]')[1]); click($('[data-do=gone]')); assert.equal(P.list().length, 1); assert.match($('.tlp-btn').textContent, /Patrick/); assert.equal(w.localStorage.getItem('tl2-' + P.space('stackjack') + '-game'), null);
  w.close();
});

test('the rivals of every game: asked as the library is built, each with a picture of its own or a letter, and nothing in it that only its game has', () => {
  const all = require('../tools/rivals').list(['one-more', 'fossil-frenzy', 'triathlon']); assert.deepEqual(all.map(g => g.id), ['one-more', 'fossil-frenzy']);
  for (const g of all) for (const [i, r] of g.rivals.entries()) { assert.ok(r.name && r.tag && (r.face || /^<svg[\s\S]*<\/svg>$/.test(r.svg)), r.id); assert.equal(r.after, i ? g.rivals[i - 1].id : ''); assert.ok(r.bars.every(b => b[1] >= 0 && b[1] <= 100)); }
  assert.ok(built('index.html').includes('"id":"pebble"')); assert.ok(!built('games/one-more/index.html').includes('TLShelfRivals'));
});

test('the Rivals page: who you met with your record, who is open, and a dark shape for who is locked; for the profile that plays', { skip }, () => {
  const p = open('index.html'), set = (k, v) => p.w.localStorage.setItem('tl2-' + k, JSON.stringify(v)), show = () => { p.$('.tlm-open').click(); p.$('#rivals button').click(); }, head = () => [...p.d.querySelectorAll('.tlr h3')].find(e => /One More/.test(e.textContent)), text = () => { const out = []; for (let e = head().nextElementSibling; e && e.matches('.tlr-one'); e = e.nextElementSibling) out.push(e.textContent); return out; };
  try { show(); assert.match(text()[0], /Pebble.*Not played yet/); assert.ok(text().slice(1).every(x => /^Not met yet/.test(x)), 'no name of anybody locked'); assert.ok(!/Dragon/.test(p.$('.tlr').textContent)); p.$('.tlr-done').click(); assert.equal(p.$('.tlr'), null);
  set('one-more-campaign', { beaten: ['pebble'] }); set('one-more-rival:flint', { won: 1, lost: 2, tied: 0, run: 1, best: 21, least: 6 }); set('one-more-rival:dragon', { won: 0, lost: 1, tied: 0, run: 0, best: 4 }); show();
  assert.match(text()[0], /Pebble.*Beaten/); assert.match(text()[1], /Flint.*Won 1 of 3.*Judgment.*Nerve.*1won2lost1current streak1best streak20 to 6best win/); assert.match(text()[2], /^Not met yet/); assert.match(text()[4], /The Dragon.*Won 0 of 1/, 'met in a custom game'); assert.match(head().textContent, /One More….*2 of 5 beaten/);
  p.d.dispatchEvent(new p.w.KeyboardEvent('keydown', { key: 'Escape' })); assert.equal(p.$('.tlr'), null);
  } finally { p.close(); }
});
