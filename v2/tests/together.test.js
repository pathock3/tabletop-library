// Playing together online (SPEC 4.1): a host and several guests, each on their own page, connected by the real toolkit (table.js
// and net.js) over real WebRTC. The pages are jsdom windows and WebRTC is node-datachannel's; both are optional, so without them
// this file skips itself (set TL_NODE_DEPS to a folder whose node_modules has jsdom and node-datachannel).
// The game is a toy counter: one seat, a move adds one. That is exactly a game for one played together.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
function find(name) {
  const dirs = [process.env.TL_NODE_DEPS];
  try { dirs.push(execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()); } catch (e) { /* no npm */ }
  try { return require(name); } catch (e) { /* next */ }
  for (const d of dirs.filter(Boolean)) { try { return require(require.resolve(name, { paths: [d] })); } catch (e) { /* next */ } }
  return null;
}
const jsdom = find('jsdom'), rtc = find('node-datachannel/polyfill'), ndc = rtc && find('node-datachannel');
const skip = !(jsdom && rtc) && 'jsdom and node-datachannel are not available';
const ENGINE = ['core', 'store', 'net', 'table'].map(f => fs.readFileSync(path.join(ROOT, `v2/engine/${f}.js`), 'utf8'));

const TOY = `
  window.toy = { n: 0 };
  const KEY = 'toy-save';
  window.move = () => { toy.n++; localStorage.setItem(KEY, JSON.stringify({ g: 1, n: toy.n })); };
  TL.attach({
    id: 'toy', title: 'Toy', online: false,
    isSave: k => k === KEY,
    inGame: () => true,
    read: () => localStorage.getItem(KEY) || JSON.stringify({ g: 1, n: toy.n }),
    load(text) { toy.n = JSON.parse(text).n; localStorage.setItem(KEY, text); },
    info: () => ({ game: 'g1', turn: 0, humans: [0], names: ['You'], over: false }),
    passive() {}, home() {},
  });`;

const pages = [], pcs = [];
function page(origin, hash, game) {
  const dom = new jsdom.JSDOM('<!doctype html><html><head></head><body></body></html>', { url: origin + '/v2/games/toy/index.html' + (hash || ''), runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  Object.assign(w, { RTCPeerConnection: class extends rtc.RTCPeerConnection { constructor(c) { super(c); pcs.push(this); } }, TextEncoder, TextDecoder });
  ENGINE.forEach(code => w.eval(code));
  w.TL.net.ICE.length = 0;          // (no STUN server: these pages are on one machine)
  w.eval(game || TOY);
  pages.push(w);
  return w;
}
const wait = async (f, what, ms = 20000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timed out waiting for ' + what); await new Promise(r => setTimeout(r, 25)); } };
const click = (w, sel) => { const b = w.document.querySelector(sel); assert.ok(b, 'no ' + sel); b.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); };
const n = w => w.toy.n;

// the host invites one more person (role 'with' or 'watcher'); the guest opens the link and sends the reply back
async function connect(host, origin, role, name, game) {
  host.TL.table.openPanel(host.TL.table.state.session ? 'add' : role === 'with' ? 'together' : 'watch');
  click(host, `[data-tl=mkinvite][data-role=${role}]`);
  await wait(() => host.document.querySelector('.tl-link'), 'the invite link');
  const link = host.document.querySelector('.tl-link').value;
  const before = host.TL.table.state.session ? host.TL.table.state.session.conns.length : 0;
  const g = typeof game === 'function' ? game(origin, link.slice(link.indexOf('#'))) : page(origin, link.slice(link.indexOf('#')), game);
  await wait(() => g.document.querySelector('[data-tl=join]'), 'the join panel');
  g.document.querySelector('input[name=tl-myname]').value = name;
  click(g, '[data-tl=join]');
  await wait(() => g.document.querySelector('.tl-link'), 'the reply link');
  host.document.querySelector('.tl-paste').value = g.document.querySelector('.tl-link').value;
  click(host, '[data-tl=accept]');
  await wait(() => g.TL.table.state.session && host.TL.table.state.session && host.TL.table.state.session.conns.length === before + 1, 'connecting ' + name);
  return g;
}

test.after(() => { pages.forEach(w => { try { const s = w.TL.table.state.session; if (s) s.conns.forEach(c => c.close()); } catch (e) { /* gone */ } w.close(); }); pcs.forEach(pc => { try { pc.close(); } catch (e) { /* closed */ } }); return new Promise(r => setTimeout(r, 300)).then(() => { try { ndc.cleanup(); } catch (e) { /* fine */ } }); });          // (node-datachannel's threads would keep the test running)

test('playing together: a host and three guests; the host switches each between watching and playing; every move shows everywhere', { skip, timeout: 120000 }, async () => {
  const host = page('https://host.test');
  host.move(); host.move();
  await wait(() => host.TL.table.history.current && host.TL.table.history.current.text.includes('"n":2'), 'the host seeing its own moves');

  const ann = await connect(host, 'https://ann.test', 'with', 'Ann');
  assert.equal(n(ann), 2, 'Ann sees the game as it stands');
  const S = host.TL.table.state.session;
  assert.equal(S.conns[0].peerName, 'Ann');
  assert.equal(ann.TL.table.state.session.role, 'guest');
  assert.deepEqual([...ann.TL.table.state.session.seats], [0], 'Ann plays the one seat, together with the host');

  ann.move();                                                 // a guest's move reaches the host
  await wait(() => n(host) === 3, "Ann's move on the host");
  host.move();                                                // and the host's reaches the guest
  await wait(() => n(ann) === 4, "the host's move on Ann's screen");

  const bo = await connect(host, 'https://bo.test', 'watcher', 'Bo');
  const cy = await connect(host, 'https://cy.test', 'with', 'Cy');
  assert.equal(bo.TL.table.state.session.role, 'watcher');
  ann.move();
  await wait(() => n(host) === 5 && n(bo) === 5 && n(cy) === 5, "Ann's move on every screen");

  // a watcher's move is not taken: their screen is put back
  bo.TL.table.state.session.role = 'guest';                  // (as if a watcher's screen tried to move anyway)
  bo.move();
  await wait(() => n(bo) === 5, 'the watcher put back');
  assert.equal(n(host), 5);
  bo.TL.table.state.session.role = 'watcher';

  // the host lets Bo play, and switches Ann to watching, from the menu
  host.TL.table.openPanel('menu');
  click(host, '[data-tl=mode][data-i="1"][data-mode=with]');
  click(host, '[data-tl=mode][data-i="0"][data-mode=watch]');
  await wait(() => bo.TL.table.state.session.role === 'guest' && ann.TL.table.state.session.role === 'watcher', 'the switches reaching Bo and Ann');
  assert.ok(ann.document.querySelector('.tl-undo').hidden, 'a watcher has no Undo');
  bo.move();
  await wait(() => n(host) === 6 && n(ann) === 6 && n(cy) === 6, "Bo's move on every screen");

  // two people move at the same moment: one move stands, and every screen ends on the same game
  bo.move(); cy.move();
  await wait(() => [host, ann, bo, cy].every(w => n(w) === n(host)) && n(host) === 7, 'every screen agreeing after a clash', 10000);
  await new Promise(r => setTimeout(r, 300));
  assert.ok([host, ann, bo, cy].every(w => n(w) === 7), 'still the same game everywhere');

  // and play goes on after it
  cy.move();
  await wait(() => [host, ann, bo].every(w => n(w) === 8), 'the next move after the clash');

  // the host disconnects Cy
  host.TL.table.openPanel('menu');
  click(host, '[data-tl=kick][data-i="2"]');
  await wait(() => S.conns.length === 2 && !cy.TL.table.state.session, 'Cy disconnected');
});

test('playing together: up to 9 guests at once (10 people), and every one of them sees each move', { skip, timeout: 120000 }, async () => {
  const host = page('https://host9.test');
  host.move();
  const guests = [];
  for (let i = 1; i <= 9; i++) guests.push(await connect(host, `https://p${i}.test`, i % 2 ? 'with' : 'watcher', 'P' + i));
  host.TL.table.openPanel('menu');
  assert.equal(host.document.querySelectorAll('.tl-guest').length, 9);
  assert.ok(!host.document.querySelector('[data-tl=add]'), 'no Invite someone else once 9 are connected');
  guests[8].move();
  await wait(() => [host].concat(guests).every(w => n(w) === 2), 'the ninth guest\'s move on all ten screens');
});

// A game that moves on its own clock (like Dig Dig BOOM!'s opponents): the host's computer player moves every 20 ms, so a guest's
// whole save would always arrive too late. With relay, the guest's taps are done on the host's game as it stands, and none is lost.
const CLOCK = `
  window.toy = { n: 0, ai: 0 };
  const KEY = 'toy-save';
  const save = () => localStorage.setItem(KEY, JSON.stringify({ g: 1, n: toy.n, ai: toy.ai }));
  window.move = () => { TL.relay({ a: 'inc' }); toy.n++; save(); };
  setInterval(() => { if (!TL.following) { toy.ai++; save(); } }, 20);
  TL.attach({
    id: 'toy', title: 'Toy', online: false,
    relay: { wants: x => x.a === 'inc', run: x => { if (x.a === 'inc') { toy.n++; save(); } } },
    isSave: k => k === KEY,
    inGame: () => true,
    read: () => JSON.stringify({ g: 1, n: toy.n, ai: toy.ai }),
    load(text) { const d = JSON.parse(text); toy.n = d.n; toy.ai = d.ai; localStorage.setItem(KEY, text); },
    same: (a, b) => a === b,
    info: () => ({ game: 'g1', turn: 0, humans: [0], names: ['You'], over: false }),
    passive(on) { TL.following = !!on; }, home() {},
  });`;
test('playing together a game on its own clock (relay): every tap a guest makes lands on the host\'s game while its computer keeps moving', { skip, timeout: 60000 }, async () => {
  const host = page('https://clock.test', '', CLOCK);
  const ann = await connect(host, 'https://clock-ann.test', 'with', 'Ann', CLOCK);
  const bo = await connect(host, 'https://clock-bo.test', 'with', 'Bo', CLOCK);
  for (let i = 0; i < 10; i++) { ann.move(); bo.move(); host.move(); await new Promise(r => setTimeout(r, 15)); }
  await wait(() => n(host) === 30, 'all 30 taps on the host');
  const before = host.toy.ai;
  await wait(() => host.toy.ai > before + 3 && n(ann) === 30 && n(bo) === 30 && ann.toy.ai >= before, 'the guests following the host, its computer still moving');
  // a watcher's taps are not done
  host.TL.table.openPanel('menu');
  click(host, '[data-tl=mode][data-i="1"][data-mode=watch]');
  await wait(() => bo.TL.table.state.session.role === 'watcher', 'Bo watching');
  bo.move();
  await new Promise(r => setTimeout(r, 300));
  assert.equal(n(host), 30, "a watcher's tap does nothing on the host");
  await wait(() => n(bo) === 30, "the watcher's screen put back");
});

// An engine game (TL.defineGame + TL.run) played together: the guest's screen follows the host's game, and the guest makes moves
// too (in a turn-based game by sending the game as it stands; in a game on its own clock, by relay).
const APP = ['core', 'profiles', 'store', 'saves', 'settings', 'net', 'table', 'components', 'parts', 'bots', 'sound', 'tabletop', 'shell', 'app'].map(f => fs.readFileSync(path.join(ROOT, `v2/engine/${f}.js`), 'utf8'));
const ENGINE_TOY = realtime => `
  window.EngineToy = TL.defineGame({
    id: 'engine-toy${realtime ? '-clock' : ''}', title: 'Engine toy', seats: { min: 1, max: 1 }, ${realtime ? 'realtime: true,' : ''}
    setup: () => ({ n: 0 }),
    moves: { add(s) { s.n++; } },
    legalMoves: (s, seat) => s.n < 99 ? [{ move: 'add', ui: { button: 'Add one' } }] : [],
    viewFor: (s, seat) => ({ zones: {}, n: s.n }), banner: v => 'Count ' + v.n,
    isOver: s => s.n >= 99, result: s => ({ winners: [0] }),
  });
  TL.run(EngineToy);`;
function enginePage(origin, hash, realtime) {
  const dom = new jsdom.JSDOM('<!doctype html><html><head></head><body></body></html>', { url: origin + '/v2/games/toy/index.html' + (hash || ''), runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  Object.assign(w, { RTCPeerConnection: class extends rtc.RTCPeerConnection { constructor(c) { super(c); pcs.push(this); } }, TextEncoder, TextDecoder });
  w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  w.HTMLElement.prototype.animate = function () { return { cancel() {}, finished: Promise.resolve() }; };
  APP.forEach(code => w.eval(code));
  w.TL.net.ICE.length = 0;
  w.eval(ENGINE_TOY(realtime));
  pages.push(w);
  return w;
}
const count = w => { const b = w.document.querySelector('.tt-banner'); const m = b && /Count (\d+)/.exec(b.textContent); return m ? +m[1] : -1; };
const add = w => { const b = w.document.querySelector('[data-button^="Add one"]'); assert.ok(b, 'no Add one button on ' + w.location.host); b.click(); };
for (const realtime of [false, true]) {
  test(`playing together an engine game${realtime ? ' on its own clock (relay)' : ''}: the guest sees the host's game and makes moves on it`, { skip, timeout: 60000 }, async () => {
    const tag = realtime ? 'clock-' : '';
    const host = enginePage(`https://${tag}engine.test`, '', realtime);
    await wait(() => host.document.querySelector('[data-a=new]'), 'the start screen');
    click(host, '[data-a=new]');
    await wait(() => count(host) === 0, 'a game on the host');
    add(host); await wait(() => count(host) === 1, 'the host\'s move');
    const g = await connect(host, `https://${tag}engine-ann.test`, 'with', 'Ann', (o, h) => enginePage(o, h, realtime));
    await wait(() => count(g) === 1, 'the guest seeing the host\'s game');
    add(g); await wait(() => count(host) === 2, 'the guest\'s move on the host');
    add(host); await wait(() => count(g) === 3 && count(host) === 3, 'the host\'s next move on the guest');
    add(g); add(g); await wait(() => count(host) === 5 && count(g) === 5, 'two more guest moves on both screens');
  });
}
