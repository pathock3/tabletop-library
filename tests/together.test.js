// Playing together online (SPEC 4.1): a host and several guests, each on their own page, connected by the real toolkit (table.js
// and net.js) through the real room (sync/room.js, on a stand-in for Cloudflare: room-net.js). The pages are jsdom windows, so
// without jsdom this file skips itself (set TL_NODE_DEPS to a folder whose node_modules has it).
// The game is a toy counter: one seat, a move adds one. That is exactly a game for one played together.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { roomNet } = require('./room-net');

const ROOT = path.join(__dirname, '..');
let jsdom = null;
for (const d of [process.env.TL_NODE_DEPS && path.join(process.env.TL_NODE_DEPS, 'node_modules', 'jsdom'), 'jsdom'].filter(Boolean)) { try { jsdom = require(d); break; } catch (e) { /* next */ } }
const skip = !jsdom && 'jsdom is not available';
const ENGINE = ['core', 'menubutton', 'button', 'store', 'net', 'table'].map(f => fs.readFileSync(path.join(ROOT, `engine/${f}.js`), 'utf8'));
let NET = null;
test.before(async () => { if (jsdom) NET = await roomNet(); });
const online = w => Object.assign(w, { WebSocket: NET.WebSocket(w), fetch: NET.fetch, TextEncoder, TextDecoder });

const TOY = `
  window.toy = { n: 0 };
  const KEY = () => { const s = TL.table && TL.table.state.session; return s && s.role !== 'host' ? 'toy-visit' : 'toy-save'; };
  window.move = () => { toy.n++; localStorage.setItem(KEY(), JSON.stringify({ g: 1, n: toy.n })); };
  TL.attach({
    id: 'toy', title: 'Toy', online: false,
    isSave: k => k === KEY(),
    inGame: () => true,
    read: () => localStorage.getItem(KEY()) || JSON.stringify({ g: 1, n: toy.n }),
    load(text) { toy.n = JSON.parse(text).n; localStorage.setItem(KEY(), text); },
    info: () => ({ game: 'g1', turn: 0, humans: [0], names: ['You'], over: false }),
    passive() {}, home() {},
  });`;

const pages = [];
function page(origin, hash, game, storage) {
  const dom = new jsdom.JSDOM('<!doctype html><html><head></head><body></body></html>', { url: origin + '/games/toy/index.html' + (hash || ''), runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  online(w); for (const k in storage || {}) w.localStorage.setItem(k, storage[k]);
  ENGINE.forEach(code => w.eval(code));
  w.eval(game || TOY);
  pages.push(w);
  return w;
}
const wait = async (f, what, ms = 20000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timed out waiting for ' + what); await new Promise(r => setTimeout(r, 25)); } };
const click = (w, sel) => { const b = w.document.querySelector(sel); assert.ok(b, 'no ' + sel); b.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); };
const n = w => w.toy.n;

// the host makes a link (role 'with' or 'watcher'); the guest opens it and taps Join
async function linkOf(host, role) {
  host.TL.table.openPanel(host.TL.table.state.session ? 'add' : role === 'with' ? 'together' : 'watch');
  click(host, `[data-tl=mkinvite][data-role=${role}]`);
  await wait(() => host.document.querySelector('.tl-link'), 'the link');
  const link = host.document.querySelector('.tl-link').value;
  return link.slice(link.indexOf('#'));
}
async function connect(host, origin, role, name, game) {
  const hash = await linkOf(host, role), before = host.TL.table.state.session ? host.TL.table.state.session.conns.length : 0;
  const g = typeof game === 'function' ? game(origin, hash) : page(origin, hash, game);
  await wait(() => g.document.querySelector('[data-tl=join]'), 'the join panel');
  g.document.querySelector('input[name=tl-myname]').value = name;
  click(g, '[data-tl=join]');
  await wait(() => g.TL.table.state.session && host.TL.table.state.session && host.TL.table.state.session.conns.length === before + 1, 'connecting ' + name);
  return g;
}
const kept = w => { const o = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); o[k] = w.localStorage.getItem(k); } return o; };
const shutPage = w => { NET.cut(w); w.TLoffline = true; w.close(); };
test.after(() => pages.forEach(w => { try { w.TLoffline = true; w.close(); } catch (e) { /* closed */ } }));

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
  assert.ok(!ann.TL.table.can().shown, 'a watcher has no Undo');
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

// (One More…: a rival's seat given to someone watching is a way out of that game, so the host is asked first; Patrick, January 2, 2027)
test('a computer player\u2019s seat given to a guest asks the host first where that counts as a loss: no leaves it, yes gives it', { skip }, async () => {
  const game = TOY.replace("passive() {}, home() {},", "passive() {}, home() {}, seat: { take: j => { toy.took = j; return true; }, give() {}, leaving: () => { toy.asked = (toy.asked || 0) + 1; return Promise.resolve(toy.yes); } },").replace('online: false', 'online: true').replace("names: ['You']", "bots: [1], names: ['You', 'Flint']"); assert.match(game, /leaving/); assert.match(game, /Flint/);
  const host = page('https://give.test', '', game); host.move(); await connect(host, 'https://give-ann.test', 'watcher', 'Ann'); host.TL.table.openPanel('menu');
  const give = async yes => { host.toy.yes = yes; click(host, '[data-mode="seat:1"]'); await new Promise(r => setTimeout(r, 60)); };
  click(host, '[data-mode="seat:0"]'); await new Promise(r => setTimeout(r, 60)); assert.equal(host.toy.asked, undefined, 'the host\u2019s own seat: nothing to ask'); click(host, '[data-mode=watch]');
  await give(false); assert.equal(host.toy.asked, 1); assert.equal(host.toy.took, undefined); assert.equal(host.TL.table.state.session.conns[0].mode, 'watch'); assert.notEqual(host.document.querySelector('.tl-scrim').style.display, 'none', 'the panel is back');
  await give(true); assert.equal(host.toy.took, 1); assert.equal(host.TL.table.state.session.conns[0].mode, 'seat');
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

test('play with others: every step goes back to the choices, also once the link is made; Done closes; no sending a game as a link', { skip }, async () => {
  const host = page('https://backs.test'), T = host.TL.table, card = () => host.document.querySelector('.tl-card'), choices = () => !!card() && !!card().querySelector('[data-tl=together]') && !!card().querySelector('[data-tl=watch]'); host.move();
  T.openPanel('menu'); assert.ok(choices()); assert.doesNotMatch(card().textContent, /as a link/); assert.ok(!card().querySelector('[data-tl=stop]'), 'nothing is shared yet');
  for (const k of ['together', 'watch']) { click(host, `[data-tl=${k}]`); assert.ok(!choices() && !/Cancel/.test(card().textContent)); click(host, '.tl-back'); assert.ok(choices(), k + ': back'); }
  click(host, '[data-tl=together]'); click(host, '[data-tl=mkinvite]'); await wait(() => host.document.querySelector('.tl-link'), 'the link'); const link = host.document.querySelector('.tl-link').value;
  click(host, '.tl-back'); assert.ok(choices(), 'back from the link'); assert.ok(card().querySelector('[data-tl=stop]'), 'and it can be stopped'); assert.ok(T.state.room, 'the link goes on working');
  click(host, '[data-tl=together]'); click(host, '[data-tl=mkinvite]'); await wait(() => host.document.querySelector('.tl-link'), 'the link again'); assert.equal(host.document.querySelector('.tl-link').value, link, 'the same one');
  click(host, '[data-tl=close]'); assert.ok(!card()); T.openPanel('menu'); click(host, '[data-tl=stop]'); assert.equal(T.state.room, null);
});

test('playing together: one link lets several people in; a dropped connection and a reloaded page come back to their own place', { skip, timeout: 60000 }, async () => {
  const host = page('https://hostr.test'); host.move();
  const ann = await connect(host, 'https://annr.test', 'with', 'Ann'), hash = ann.location.hash;
  assert.match(hash, /^#tl-room=/, 'the link stays in the address, for a reload');
  assert.equal(await linkOf(host, 'with'), hash, 'the same link again');
  const bo = page('https://bor.test', hash, TOY.replace('{ n: 0 }', '{ n: 42 }'), { 'toy-save': '{"g":1,"n":42}' }); await wait(() => bo.document.querySelector('[data-tl=join]'), 'the join panel');
  assert.match(bo.document.querySelector('.tl-card').textContent, /invited you/); click(bo, '[data-tl=join]');
  const S = host.TL.table.state; await wait(() => S.session.conns.length === 2 && bo.TL.table.state.session, 'Bo joining with the same link');

  // Ann's connection drops: her screen says so and takes no taps; the host plays on; she is back by herself, on the game as it stands
  ann.TLoffline = true; NET.cut(ann);
  await wait(() => ann.document.querySelector('.tl-pill').textContent.startsWith('Reconnecting') && !ann.document.querySelector('.tl-block').hidden, 'Ann told');
  await wait(() => S.session.conns[0].state === 'away', 'the host knowing'); host.move();
  await wait(() => n(bo) === 2, 'the game going on'); ann.TLoffline = false;
  await wait(() => n(ann) === 2 && !ann.TL.table.state.session.away && ann.document.querySelector('.tl-block').hidden, 'Ann back');
  assert.equal(S.session.conns.length, 2, 'the same guest, not a third');
  ann.move(); await wait(() => n(host) === 3 && n(bo) === 3, 'her next move');

  // Ann's page is reloaded: straight back in, with nothing to tap
  const mem = kept(ann); shutPage(ann); const ann2 = page('https://annr.test', hash, TOY, mem);
  await wait(() => ann2.TL.table.state.session && n(ann2) === 3 && S.session.conns.every(c => c.state === 'open'), 'Ann back after a reload');
  assert.equal(S.session.conns.length, 2);

  // the host's page is reloaded: the guests wait, then go on
  const hm = kept(host); shutPage(host);
  await wait(() => /come back/.test(bo.document.querySelector('.tl-pill').textContent), 'the guests waiting for the host');
  const host2 = page('https://hostr.test', '', TOY.replace('window.toy = { n: 0 }', 'window.toy = { n: 3 }'), hm);
  await wait(() => host2.TL.table.state.session && host2.TL.table.state.session.conns.length === 2 && host2.TL.table.state.session.conns.every(c => c.state === 'open') && !bo.TL.table.state.session.away, 'everyone back');
  bo.move(); await wait(() => n(host2) === 4 && n(ann2) === 4, 'a move after it');

  // Bo leaves: their own game is back; Stop sharing closes the link for good
  bo.TL.table.openPanel('menu'); click(bo, '[data-tl=stop]');
  await wait(() => host2.TL.table.state.session.conns.length === 1, 'Bo gone'); assert.equal(bo.location.hash, ''); assert.equal(n(bo), 42, 'their own game is back'); assert.equal(bo.localStorage.getItem('toy-save'), '{"g":1,"n":42}');
  host2.TL.table.openPanel('menu'); click(host2, '[data-tl=stop]');
  await wait(() => !ann2.TL.table.state.session && /ended/.test(ann2.document.querySelector('.tl-card').textContent), 'Ann told it ended');
  assert.equal(host2.localStorage.getItem('tl2-toy-room'), null);
  const late = page('https://late.test', hash); await wait(() => late.document.querySelector('.tl-card'), 'an answer'); assert.match(late.document.querySelector('.tl-card').textContent, /has ended/);
});

// A game that moves on its own clock (like Dig Dig BOOM!'s opponents): the host's computer player moves every 20 ms, so a guest's
// whole save would always arrive too late. With relay, the guest's taps are done on the host's game as it stands, and none is lost.
const CLOCK = `
  window.toy = { n: 0, ai: 0 };
  const KEY = () => { const s = TL.table && TL.table.state.session; return s && s.role !== 'host' ? 'toy-visit' : 'toy-save'; };
  const save = () => localStorage.setItem(KEY(), JSON.stringify({ g: 1, n: toy.n, ai: toy.ai }));
  window.move = () => { TL.relay({ a: 'inc' }); toy.n++; save(); };
  setInterval(() => { if (!TL.following) { toy.ai++; save(); } }, 20);
  TL.attach({
    id: 'toy', title: 'Toy', online: false,
    relay: { wants: x => x.a === 'inc', run: x => { if (x.a === 'inc') { toy.n++; save(); } } },
    isSave: k => k === KEY(),
    inGame: () => true,
    read: () => JSON.stringify({ g: 1, n: toy.n, ai: toy.ai }),
    load(text) { const d = JSON.parse(text); toy.n = d.n; toy.ai = d.ai; localStorage.setItem(KEY(), text); },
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
const APP = ['core', 'menubutton', 'button', 'profiles', 'store', 'saves', 'pack', 'files', 'settings', 'net', 'table', 'components', 'parts', 'bots', 'sound', 'tabletop', 'shell', 'app'].map(f => fs.readFileSync(path.join(ROOT, `engine/${f}.js`), 'utf8'));
const ENGINE_TOY = realtime => `
  window.EngineToy = TL.defineGame({
    id: 'engine-toy${realtime ? '-clock' : ''}', title: 'Engine toy', seats: { min: 1, max: 1 }, ${realtime === 'once' ? 'atOnce: s => s.n < 90,' : realtime ? 'realtime: true,' : ''}
    setup: () => ({ n: 0 }),
    moves: { add(s) { s.n++; } },
    legalMoves: (s, seat) => s.n < 99 ? [{ move: 'add', ui: { button: 'Add one' } }] : [],
    viewFor: (s, seat) => ({ zones: {}, n: s.n }), banner: v => 'Count ' + v.n,
    isOver: s => s.n >= 99, result: s => ({ winners: [0] }),
  });
  TL.run(EngineToy);`;
function enginePage(origin, hash, realtime) {
  const dom = new jsdom.JSDOM('<!doctype html><html><head></head><body></body></html>', { url: origin + '/games/toy/index.html' + (hash || ''), runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  online(w);
  w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  w.HTMLElement.prototype.animate = function () { return { cancel() {}, finished: Promise.resolve() }; };
  APP.forEach(code => w.eval(code));
  w.eval(ENGINE_TOY(realtime));
  pages.push(w);
  return w;
}
const count = w => { const b = w.document.querySelector('.tt-banner'); const m = b && /Count (\d+)/.exec(b.textContent); return m ? +m[1] : -1; };
const add = w => { const b = w.document.querySelector('[data-button^="Add one"]'); assert.ok(b, 'no Add one button on ' + w.location.host); b.click(); };
for (const realtime of [false, true, 'once']) {
  test(`playing together an engine game${realtime === 'once' ? ' in which people act at once' : realtime ? ' on its own clock (relay)' : ''}: the guest sees the host's game and makes moves on it`, { skip, timeout: 60000 }, async () => {
    const tag = realtime ? realtime === 'once' ? 'once-' : 'clock-' : '';
    const host = enginePage(`https://${tag}engine.test`, '', realtime);
    await wait(() => host.document.querySelector('[data-a=new]'), 'the start screen');
    click(host, '[data-a=new]');
    await wait(() => count(host) === 0, 'a game on the host');
    add(host); await wait(() => count(host) === 1, 'the host\'s move');
    const g = await connect(host, `https://${tag}engine-ann.test`, 'with', 'Ann', (o, h) => enginePage(o, h, realtime));
    await wait(() => count(g) === 1, 'the guest seeing the host\'s game');
    assert.ok(!g.document.querySelector('.sh-start'), 'the guest\'s own start screen is out of the way');
    const stored = (w, n = 'game') => JSON.parse(w.localStorage.getItem(`tl2-engine-toy${realtime ? '-clock' : ''}-${n}`) || '{"state":{}}').state.n;
    assert.equal(stored(g, 'visit'), 1, 'and keeps it, so Undo and whose turn it is go by the right game');
    add(g); await wait(() => count(host) === 2, 'the guest\'s move on the host');
    await wait(() => stored(host) === 2, 'the host keeping the guest\'s move, for a reload or a guest who comes back');
    add(host); await wait(() => count(g) === 3 && count(host) === 3, 'the host\'s next move on the guest');
    add(g); add(g); await wait(() => count(host) === 5 && count(g) === 5, 'two more guest moves on both screens');
    if (realtime) { add(host); add(g); await wait(() => count(host) === 7 && count(g) === 7, 'both at the same moment: neither move is lost'); add(g); add(host); await wait(() => count(host) === 9 && count(g) === 9, 'and again'); }
    if (realtime === 'once') { assert.equal(host.TL.table.can().undo, false); assert.match(host.TL.table.why(), /same time/); }
    // the guest's own saves are never touched by someone else's game, and theirs is gone once they leave
    const own = g.TL.store('engine-toy' + (realtime ? '-clock' : ''));
    assert.equal(own.get('game'), null); assert.ok(own.get('visit'));
    g.TL.table.openPanel('menu'); click(g, '[data-tl=stop]');
    await wait(() => g.document.querySelector('[data-a=new]'), 'the guest back on their own start screen');
    assert.equal(own.get('game'), null); assert.equal(own.get('visit'), null); assert.equal(count(host), realtime ? 9 : 5);
  });
}

// Patrick, December 27, 2026: "I see an option to create a link to play collaboratively. I don't see an option to create a link to play a competitive game together. I want that."
test('Play online: a main menu starts a game for two and makes its link in one go; both act at once, and each screen is drawn again as its own seat', { skip, timeout: 60000 }, async () => {
  const TWO = TOY.replace("title: 'Toy', online: false", "title: 'Toy', online: true").replace('inGame: () => true', 'inGame: () => !!window.on, redraw() { window.drawn = (window.drawn || 0) + 1; }, versus: { names: true, start(names) { window.on = true; window.names = names; window.move(); } }')
    .replace("turn: 0, humans: [0], names: ['You']", "turn: 0, turns: [0, 1], humans: [0, 1], names: ['Pat', 'Emily']");
  const origin = 'https://library.test', host = page(origin, '', TWO); host.TL.table.versus(); await wait(() => host.document.querySelector('[data-tl=mkversus]'), 'the panel');
  host.document.querySelector('[name=tl-myname]').value = 'Pat'; host.document.querySelector('[name=tl-theirname]').value = 'Emily'; click(host, '[data-tl=mkversus]'); await wait(() => host.document.querySelector('.tl-link'), 'the link');
  assert.deepEqual([...host.names], ['Pat', 'Emily']); const link = host.document.querySelector('.tl-link').value, guest = page(origin, link.slice(link.indexOf('#')), TWO);
  await wait(() => guest.document.querySelector('[data-tl=join]'), 'the join panel'); click(guest, '[data-tl=join]'); await wait(() => guest.TL.table.state.session && host.TL.table.state.session && host.TL.table.state.session.conns.length, 'both in');
  await wait(() => host.drawn && host.TL.table.state.session.seats.join() === '0', 'the host drawn again as seat 0'); assert.deepEqual([...guest.TL.table.state.session.seats], [1]);
  await new Promise(r => setTimeout(r, 900)); const block = w => [...w.document.querySelectorAll('.tl-block')].filter(e => !e.hidden).length;
  assert.equal(block(guest), 0, 'the guest is not kept waiting'); assert.equal(block(host), 0);
});
test('Play online is on the engine\'s own New game screen, for every game with two seats or more: it starts what is chosen there, and asks which seat is theirs', { skip, timeout: 60000 }, async () => {
  const dom = new jsdom.JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'https://first.test/games/toy/index.html', runScripts: 'outside-only', pretendToBeVisual: true }), w = dom.window; pages.push(w); online(w);
  w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.HTMLElement.prototype.animate = function () { return { cancel() {}, finished: Promise.resolve() }; };
  APP.forEach(code => w.eval(code)); w.eval(ENGINE_TOY(false).replace('seats: { min: 1, max: 1 }', 'seats: { min: 1, max: 3 }'));
  await wait(() => w.document.querySelector('[data-k=first]'), 'the computer or people'); assert.ok(!w.document.querySelector('[data-a=online], [data-k=where], [data-k=kind]'), 'only what fits the answer'); click(w, '[data-k=first] [data-v=people]');
  click(w, '[data-k=n] [data-v="3"]'); assert.equal(w.document.querySelectorAll('[data-k=kind]').length, 1, 'with three, the last may be a person or a computer'); click(w, '[data-k=where] [data-v=online]'); assert.ok(!w.document.querySelector('[data-k=kind], [data-a=new]')); click(w, '[data-a=online]');
  await wait(() => w.document.querySelector('[name=tl-seat]'), 'which seat is theirs'); assert.ok(!w.document.querySelector('.sh-start')); assert.equal(count(w), 0); click(w, '[data-tl=mkinvite]'); await wait(() => w.document.querySelector('.tl-link'), 'the link');
});
test('Play online is on the main menu of every game with a seat for somebody else, and what it starts has one', () => {
  const { GAMES, world } = require('./pages');
  for (const id of GAMES) { const { G } = world(id); if (G.seats.max < 2) { assert.ok(!(G.table && G.table.versus), id); continue; }
    if (!(G.table && G.table.front)) continue;          // (the engine's own New game screen: above)
    assert.ok(G.table && G.table.versus && typeof G.table.versus.start === 'function', id + ': versus in its table'); assert.match(fs.readFileSync(path.join(ROOT, 'games', id, 'table.js'), 'utf8'), /do: 'versus'|online: true|TL\.table\.versus\(\)/, id); }
});
