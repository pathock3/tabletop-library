// The real game pages for tests: world(id, saved) runs a game's scripts without a page (its definition and the engine with it);
// page(id, saved) opens the page itself in jsdom, with everything saved on the device as given (skip says why it can't:
// TL_NODE_DEPS=<folder with node_modules>).
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), vm = require('vm');
const { ROOT, read, ENGINE, engineFiles } = require('./helpers');

const GAMES = fs.readdirSync(path.join(ROOT, 'games')).filter(d => fs.existsSync(path.join(ROOT, 'games', d, 'index.html'))).sort();
class Storage {
  constructor(o) { this._m = new Map(Object.entries(o || {})); }
  get length() { return this._m.size; } key(i) { return [...this._m.keys()][i] ?? null; }
  getItem(k) { return this._m.has(String(k)) ? this._m.get(String(k)) : null; } setItem(k, v) { this._m.set(String(k), String(v)); } removeItem(k) { this._m.delete(String(k)); }
}
// a game's scripts, in its page's order, in a world of their own (no page): its definition and the engine that goes with it
function world(id, saved, ready) {
  const S = class extends Storage {}, box = { console, setTimeout, clearTimeout, setInterval, clearInterval, Storage: S, localStorage: new S(saved), Math, Date, JSON };
  box.window = box; const ctx = vm.createContext(box);
  const run = f => vm.runInContext(read(f), ctx, { filename: f });
  for (const f of ENGINE.filter(f => f !== 'testing').concat('sound', 'camera', 'motion', 'say', 'pixels', 'mat', 'menubutton', 'scene', 'scene-map', 'scene-sides', 'scene-cards', 'scene-house', 'scene-loose', 'scene-film', 'scene-pile', 'scene-room', 'scene-rivals', 'scene-setup', 'scene-how', 'scene-dice', 'scene-win', 'full', 'scene-drawn', 'scene-measure', 'lang')) { if (f === 'net') { run('engine/saves.js'); run('engine/settings.js'); } run('engine/' + f + '.js'); }
  if (ready) ready(box.TL);          // (the engine is there, the game not yet)
  if (!id) return { TL: box.TL, box };
  const html = read(`games/${id}/index.html`), base = `games/${id}/`;
  for (const m of html.matchAll(/<script type="(?:text\/csv|application\/json)" id="([\w-]+)" src="([^"]+)"/g)) (box.SHEETS = box.SHEETS || {})[m[1]] = read(path.join(base, m[2]));
  box.MutationObserver = class { observe() {} disconnect() {} };
  const nothing = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === 'dataset' ? {} : k === 'forEach' ? () => {} : nothing()), set: () => true, apply: () => nothing() });
  Object.assign(box, { location: { hash: '', href: '', search: '' }, screen: { width: 1024, height: 768 }, performance, innerWidth: 1024, innerHeight: 768, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), requestAnimationFrame: () => 0, getComputedStyle: () => ({}), navigator: {} });
  box.document = { head: nothing(), querySelectorAll: () => [], body: nothing(), createElement: nothing, getElementById: n => (box.SHEETS && box.SHEETS[n] ? { textContent: box.SHEETS[n] } : null), querySelector: () => null, addEventListener() {}, documentElement: nothing() };
  for (const m of html.matchAll(/<script src="([^"]+\.js)"><\/script>/g)) if (!/engine\/all/.test(m[1])) run(path.join(base, m[1]));
  const G = vm.runInContext(/TL\.run\((\w+)/.exec(html)[1], ctx);
  return { TL: box.TL, box, G, html };
}

let JSDOM = null;
for (const d of [process.env.TL_NODE_DEPS && path.join(process.env.TL_NODE_DEPS, 'node_modules', 'jsdom'), 'jsdom'].filter(Boolean)) { try { JSDOM = require(d); break; } catch (e) { /* next */ } }
const skip = !JSDOM && 'needs jsdom';
const later = ms => new Promise(r => setTimeout(r, ms));
// session: what this tab remembers (a page that is loaded again)
async function page(id, saved, session) {
  const errors = [], vc = new JSDOM.VirtualConsole(); vc.on('jsdomError', e => { if (!/Not implemented|parse CSS/.test(e.message)) errors.push(e.message + ' ' + (e.detail && e.detail.stack || '')); }); vc.on('error', (...a) => errors.push(a.join(' ')));
  let html = read(`games/${id}/index.html`).replace(/TL\.run\((\w+)(?:, \{)?/, (t, g) => `window.APP = TL.run(window.GAME = ${g}, { reload: () => { window.RELOADED = true; }${/\{$/.test(t) ? ',' : ' }'}`).replace(/<script type="(text\/csv|application\/json)" id="([\w-]+)" src="([^"]+)"><\/script>/g, (t, type, n, src) => `<script type="${type}" id="${n}">${read(path.join('games', id, src))}</script>`);
  html = html.replace(/<script src="([^"]+)"><\/script>/g, (t, src) => (/all\.js$/.test(src) ? engineFiles().map(f => 'engine/' + f + '.js') : ['games/' + id + '/' + src]).map(f => `<script>${read(f).replace(/<\/script/gi, '<\\/script')}</script>`).join('\n'));
  const dom = new JSDOM.JSDOM(html, { url: 'https://library.test/games/' + id + '/index.html', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
    w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.scrollTo = () => {};
    w.HTMLCanvasElement.prototype.getContext = () => null;
    // (jsdom has no animations: these show nothing on the way but take their time, and one that fills forwards leaves its last look until it is cancelled, so the camera,
    // films and cards that come in go the way they go in a browser)
    w.Element.prototype.animate = function (keys, o) {
      const n = typeof o === 'number' ? { duration: o } : o || {}, end = /forwards|both/.test(n.fill || '') && Array.isArray(keys) ? keys[keys.length - 1] : null, was = {}, style = this.style;
      const A = { currentTime: 0, onfinish: null, cancel() { clearTimeout(q); for (const k in was) { style[k] = was[k]; delete was[k]; } }, finish() { clearTimeout(q); if (end) for (const k in end) if (!/^(offset|easing)$/.test(k) && !(k in was)) { was[k] = style[k]; style[k] = end[k]; } if (A.onfinish) A.onfinish(); }, play() {}, pause() {} };
      const q = w.setTimeout(() => A.finish(), ((n.duration || 0) * (n.iterations || 1) + (n.delay || 0)) || 0); A.finished = new w.Promise(() => {}); return A;
    };
    for (const [k, v] of Object.entries(saved || {})) w.localStorage.setItem(k, v);
    for (const [k, v] of Object.entries(session || {})) w.sessionStorage.setItem(k, v);
  } });
  await later(60);
  return { w: dom.window, d: dom.window.document, errors, close: () => dom.window.close(), all: () => Object.fromEntries(Object.keys(dom.window.localStorage).map(k => [k, dom.window.localStorage.getItem(k)])) };
}
const tap = (p, el) => { assert.ok(el, 'the button is there'); el.dispatchEvent(new p.w.MouseEvent('click', { bubbles: true, cancelable: true })); };
const button = (p, re, sel = 'button') => [...p.d.querySelectorAll(sel)].find(b => re.test(b.textContent));
module.exports = { GAMES, world, skip, later, page, tap, button };
