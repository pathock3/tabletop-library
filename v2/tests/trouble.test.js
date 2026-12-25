// When something breaks (engine/trouble.js, app.js): the player is told, a report holds what is needed to play it again, and a
// saved game that a rule change broke is explained, while one that still works opens without a word. Needs jsdom (TL_NODE_DEPS).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { read, engineFiles, loadToolkit } = require('./helpers');
let JSDOM = null, VirtualConsole = null;
for (const d of [process.env.TL_NODE_DEPS && path.join(process.env.TL_NODE_DEPS, 'node_modules', 'jsdom'), 'jsdom'].filter(Boolean)) { try { ({ JSDOM, VirtualConsole } = require(d)); break; } catch (e) { /* next */ } }
const skip = !JSDOM && 'needs jsdom';

const TINY = `const Tiny = TL.defineGame({ id: 'tiny', title: 'Tiny', version: 1, seats: { min: 1, max: 1 }, setup: () => ({ n: 0 }),
  moves: { add(s, a) { if (a.by > MOST) return 'too much'; s.n += a.by; }, crash() { null.x; } }, active: s => [0], isOver: s => s.n >= 9, result: () => ({ winner: 0 }),
  legalMoves: s => { if (s.old) throw new Error('no such shape'); return [1, 2].filter(n => n <= MOST).map(by => ({ move: 'add', args: { by }, ui: { button: 'Add ' + by } })).concat({ move: 'crash', ui: { button: 'Crash' } }); } });`;
function open({ most = 2, version = 1, saved, build = 'b1' } = {}) {
  const vc = new VirtualConsole();          // (the errors are the point: not printed)
  const html = `<!doctype html><html><head><meta name="build" content="${build}"></head><body>${engineFiles().map(f => '<script>' + read(`v2/engine/${f}.js`) + '</script>').join('')}<script>const MOST = ${most};${TINY.replace('version: 1', 'version: ' + version)}</script><script>var app = TL.run(Tiny, { home: null });</script></body></html>`;
  const dom = new JSDOM(html, { url: 'https://library.test/v2/games/tiny/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) { w.matchMedia = () => ({ matches: false, addEventListener() {} }); if (saved) w.localStorage.setItem('tl2-tiny-game', saved); } });
  const w = dom.window, d = w.document, wait = (ms = 30) => new Promise(r => setTimeout(r, ms));
  return { w, d, wait, app: w.eval('app'), card: () => (d.querySelector('.tl-trouble') || {}).textContent || '', saved: () => w.localStorage.getItem('tl2-tiny-game'), close: () => w.close(),
    play: mv => { try { w.eval('app').table.api; } catch (e) { /* the engine's own table */ } const b = [...d.querySelectorAll('button')].find(x => x.textContent.trim() === mv); if (!b) throw new Error('no button ' + mv); b.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); } };
}

test('trouble: an error nothing caught shows a card once, the game is kept, and the report holds the error and the moves', { skip }, async () => {
  const p = open(); await p.wait();
  p.app.newGame([{ kind: 'human', name: 'You' }]); await p.wait();
  assert.equal(p.card(), '');
  p.w.setTimeout(() => { throw new p.w.TypeError('boom happened'); }, 0); await p.wait();
  assert.match(p.card(), /Something went wrong/); assert.match(p.card(), /kept as it was/);
  [...p.d.querySelectorAll('.tl-trouble button')].find(b => /report/.test(b.textContent)).click(); await p.wait();
  const text = p.d.querySelector('textarea').value;
  assert.match(text, /^ERROR TypeError: boom happened/); assert.match(text, /"record":\{"seed":/); assert.match(text, /"build":"b1"/);
  p.w.setTimeout(() => { throw new p.w.TypeError('boom happened'); }, 0); await p.wait(); assert.equal(p.card(), '', 'the same error is told once');
  p.w.TL.trouble.watch; p.w.dispatchEvent(new p.w.ErrorEvent('error', { message: 'ResizeObserver loop completed with undelivered notifications.' })); assert.equal(p.card(), '', 'not a fault');
  p.close();
});

test('trouble: a saved game that still works opens without a word after a rule change; one that can\'t go on is explained', { skip }, async () => {
  const p = open(); await p.wait(); p.app.newGame([{ kind: 'human', name: 'You' }]); await p.wait(); const save = p.saved(); assert.ok(save); p.close();
  let q = open({ saved: save, most: 1, build: 'b2' }); await q.wait(); assert.equal(q.card(), '', 'the rules changed, the save works: nothing is said'); q.close();
  const x = JSON.parse(save); x.state.old = 1;
  q = open({ saved: JSON.stringify(x), build: 'b2' }); await q.wait(); assert.match(q.card(), /The rules changed/); assert.match(q.card(), /Start a new game/); assert.equal(q.saved(), JSON.stringify(x), 'nothing is deleted'); q.close();
  q = open({ saved: save, version: 2 }); await q.wait(); assert.match(q.card(), /The rules changed/); q.close();
  q = open({ saved: save.replace('"version":1', '"version":3') }); await q.wait(); assert.match(q.card(), /needs the newest version/); q.close();
});

test('trouble: an error in a game whose own moves no longer play out the same says the rules changed, not that something broke', { skip }, async () => {
  const p = open(); await p.wait(); p.app.newGame([{ kind: 'human', name: 'You' }]); await p.wait();
  const x = JSON.parse(p.saved()); p.close();
  x.steps = [{ seat: 0, move: { move: 'add', args: { by: 2 } } }]; x.state = { n: 2 }; x.log = ['']; 
  const q = open({ saved: JSON.stringify(x), most: 1, build: 'b2' }); await q.wait(); assert.equal(q.card(), '');
  q.d.querySelectorAll('button').forEach(b => { if (/^Continue/.test(b.textContent)) b.click(); }); await q.wait();
  assert.ok(q.app.state, 'it opened'); q.w.setTimeout(() => { throw new q.w.Error('later'); }, 0); await q.wait();
  assert.match(q.card(), /The rules changed/); assert.match(q.card(), /New game/); q.close();
});
