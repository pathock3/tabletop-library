// One-off: the move from /v2/ to the main address, in a real browser against the site's real Worker (wrangler, local):
// the site before and after, the same devices. node switch-check.js <old folder> <new folder> <pictures> [webkit|chromium]
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), assert = require('assert');
const pw = require('playwright'), [OLD, NEW, SHOTS, ENGINE = 'webkit'] = process.argv.slice(2);
const PORT = ENGINE === 'webkit' ? 8787 : 8797, SITE = `http://localhost:${PORT}/`, wait = ms => new Promise(r => setTimeout(r, ms));
const persist = path.resolve(SHOTS, '..', 'persist-' + ENGINE); fs.mkdirSync(SHOTS, { recursive: true });
const ok = (x, what) => { console.log((x ? '✓ ' : '✗ ') + what); if (!x) process.exitCode = 1; return x; };
const eq = (a, b, what) => ok(JSON.stringify(a) === JSON.stringify(b), what + (JSON.stringify(a) === JSON.stringify(b) ? '' : '\n    got  ' + JSON.stringify(a).slice(0, 600) + '\n    want ' + JSON.stringify(b).slice(0, 600)));
let srv = null;
async function up(dir) { srv = spawn('wrangler', ['dev', '--local', '--port', String(PORT), '--inspector-port', String(PORT + 500), '--persist-to', persist], { cwd: dir, detached: true, stdio: ['ignore', fs.openSync(path.join(SHOTS, 'wrangler.log'), 'a'), fs.openSync(path.join(SHOTS, 'wrangler.log'), 'a')], env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' } });
  for (let i = 0; i < 80; i++) { try { if ((await fetch(SITE + 'sw.js')).ok) return; } catch (e) { /* not yet */ } await wait(500); } throw new Error('no server'); }
async function down() { try { process.kill(-srv.pid, 'SIGKILL'); } catch (e) { /* gone */ } for (let i = 0; i < 40; i++) { try { await fetch(SITE + 'sw.js'); } catch (e) { return; } await wait(250); } }
const games = fs.readdirSync(path.join(NEW, 'v2/games')).filter(g => fs.existsSync(path.join(NEW, 'v2/games', g, 'tests/golden.json')));
const errors = [];
(async () => {
  const b = await pw[ENGINE].launch();
  const device = async name => { const c = await b.newContext({ viewport: { width: 820, height: 1180 } }), p = await c.newPage(); p.setDefaultTimeout(20000); p.on('pageerror', e => errors.push(name + ': ' + e.message)); return { c, p, name }; };
  const pic = (d, n) => d.p.screenshot({ path: `${SHOTS}/${ENGINE}-${n}.jpg`, type: 'jpeg', quality: 55 }).catch(() => {});
  const at = d => new URL(d.p.url()).pathname;
  const go = async (d, u) => { try { await d.p.goto(SITE + u, { waitUntil: 'load' }); } catch (e) { if (!/interrupted|ERR_ABORTED|cancel/i.test(e.message)) throw e; } await wait(900); await d.p.waitForLoadState('load'); };
  const dump = d => d.p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!/^tl-sync|^tl-file/.test(k)) o[k] = localStorage.getItem(k); } return Object.fromEntries(Object.entries(o).sort()); });
  const saved = d => d.p.evaluate(async () => { const r = await navigator.serviceWorker.ready, ch = new MessageChannel(), got = new Promise(ok => { ch.port1.onmessage = e => ok(e.data); }); r.active.postMessage({ t: 'tl-offline-status' }, [ch.port2]); const s = await got; return { version: s.version, all: s.coreSaved && s.games.every(g => g.saved), keys: s.games.map(g => g.key) }; });
  const settled = async (d, not) => { let s = null; for (let i = 0; i < 90; i++) { try { s = await saved(d); } catch (e) { s = null; } if (s && s.all && s.version !== not) return s; await wait(1000); } return s; };
  const shelf = async (d, what) => { await d.p.waitForSelector('a.box'); return ok(await d.p.locator('a.box').count() === 20, what + ': the shelf, 20 games, at ' + at(d)); };
  const cont = d => d.p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(b => /^\s*(Continue|Resume)|In progress$/.test(b.textContent)); return x ? x.textContent.trim().slice(0, 40) : null; });
  const stateOf = d => d.p.evaluate(() => { const c = TL.table && TL.table.history && TL.table.history.current; return c ? JSON.stringify(JSON.parse(c.text).state) : null; });

  // ================= before =================
  await up(OLD);
  const A = await device('icon'); await go(A, ''); eq(at(A), '/v2/', 'before: the icon\u2019s address (the main one) is forwarded to /v2/');
  const v1 = await settled(A); ok(v1 && v1.all, 'before: everything is saved for offline');
  await A.p.evaluate(gs => { for (const [id, s] of gs) localStorage.setItem('tl2-' + id + '-game', JSON.stringify({ app: 1, version: s.version, game: id + '-' + (1.8e12).toString(36) + '-a', players: [{ kind: 'human', name: 'Patrick' }, { kind: 'bot', name: 'Ana', level: 'medium' }], state: s.state, steps: [], log: [] }));
    TL.profiles.add('Emily'); localStorage.setItem('tl2-settings', '{"sound":false}'); localStorage.setItem('pokemon-roll-dex', '{"25":1}'); }, games.map(id => [id, JSON.parse(fs.readFileSync(path.join(NEW, 'v2/games', id, 'tests/golden.json'))).save]));
  // a game really played
  await go(A, 'v2/games/stackjack/?from=library'); await A.p.evaluate(() => localStorage.removeItem('tl2-stackjack-game')); await A.p.reload(); await A.p.getByRole('button', { name: 'New game' }).click(); await wait(5000);
  const played = await stateOf(A); ok(played, 'before: a game of Stackjack is under way');
  const had = []; for (const id of games) { await go(A, 'v2/games/' + id + '/?from=library'); if (await cont(A)) had.push(id); }
  console.log('  offers Continue before: ' + had.join(', '));
  await go(A, 'v2/'); const link = await A.p.evaluate(async () => { await TLSync.start(); return TLSync.status().link; }); ok(/\/v2\/index\.html#sync=/.test(link), 'before: syncing is on, with an old-address link');
  const D0 = await dump(A);
  // a second device, linked before
  const B = await device('second iPad'); await go(B, 'v2/'); await B.p.evaluate(l => TLSync.link(l.split('#sync=')[1]), link); eq(Object.keys(await dump(B)).filter(k => /-game$/.test(k)).length > 10, true, 'before: a second device has the saves');
  // one that is offline while it changes
  const O = await device('offline iPad'); await go(O, ''); await O.p.evaluate(() => localStorage.setItem('tl2-one-more-game', 'kept')); await settled(O);
  // an old address kept as a permanent redirect
  const R = await device('old redirect'); await go(R, 'games/one-more/'); eq(at(R), '/v2/games/one-more/', 'before: games/one-more/ is sent to /v2/'); const Rs = []; for (const n of [1, 2, 3, 4, 5, 6]) { const r = await device('redirect ' + n); await go(r, n % 2 ? 'games/one-more/' : 'v2/games/kingslayer/'); if (n > 2) await settled(r); Rs.push(r); }
  // someone hosting an online game, and a page left open in a game
  const H = await device('host'); await go(H, 'v2/games/stackjack/'); await H.p.getByRole('button', { name: 'New game' }).click(); await wait(4000);
  await H.p.evaluate(() => TL.table.openPanel('together')); await H.p.fill('[name=tl-myname]', 'Host'); await H.p.click('[data-tl=mkinvite]'); const invite = await H.p.locator('.tl-link').inputValue(); ok(/\/v2\/games\/stackjack\/.*#tl-room=/.test(invite), 'before: an online game\u2019s link');
  const P = await device('left open'); await go(P, 'v2/games/one-more/?from=library'); await settled(P);

  // ================= offline, still the old copy =================
  await down();
  await go(O, ''); await shelf(O, 'offline, not updated yet'); await go(O, 'v2/games/one-more/'); ok(await O.p.evaluate(() => !!window.TL && !!TL.table), 'offline, not updated yet: a game opens');

  // ================= after =================
  await up(NEW);
  await go(A, ''); eq(at(A), '/', 'after: the icon opens the library at the main address, no forward'); await shelf(A, 'after'); await pic(A, '1-icon');
  eq(await dump(A), D0, 'after: every save, profile and setting is exactly as it was');
  eq(await A.p.evaluate(() => TL.profiles.list().map(p => p.name)), ['Player 1', 'Emily'], 'after: the profiles');
  const v2 = await settled(A, v1.version); ok(v2 && v2.all && v2.version !== v1.version && v2.keys.every(k => k.startsWith('games/')), 'after: the offline copy is the new one');
  await wait(6000); eq(await A.p.evaluate(async () => { const out = []; for (const n of await caches.keys()) for (const r of await (await caches.open(n)).keys()) if (/\/v2\//.test(r.url)) out.push(r.url); return out; }), [], 'after: nothing of the old address is left in it');
  await A.p.locator('a.box[data-id=stackjack], a.box[href*=stackjack]').first().click(); await A.p.waitForFunction(() => /\/games\/stackjack\/$/.test(location.pathname)); await wait(1500); eq(at(A), '/games/stackjack/', 'after: a tap on a box opens its game');
  await A.p.getByRole('button', { name: /^Continue/ }).first().click(); let now = null; for (let i = 0; i < 40 && !now; i++) { await wait(500); now = await stateOf(A); } await pic(A, '1b-continue'); const seed = s => s && JSON.parse(s).g.seed; ok(now && seed(now) === seed(played), 'after: Continue goes on with the same game ' + seed(now) + ' ' + seed(played));
  const have = []; for (const id of games) { await go(A, 'games/' + id + '/?from=library'); if (await cont(A)) have.push(id); } eq(have, had, 'after: every game offers Continue that did before');
  await go(A, 'games/one-more/?from=library'); await A.p.locator('a', { hasText: 'Library' }).first().click(); await wait(2500); eq(at(A), '/', 'after: ‹ Library goes back to the main address');
  const s2 = await A.p.evaluate(async () => { localStorage.setItem('tl2-one-more-look-x', 'new'); const s = await TLSync.sync(); return { linked: s.linked, err: s.err, link: s.link }; }); ok(s2.linked && !s2.err && new RegExp('^' + SITE + '#sync=').test(s2.link), 'after: syncing goes on, its link is at the main address ' + JSON.stringify({ ...s2, link: s2.link && s2.link.split('=')[0] }));
  await go(B, 'v2/'); eq(at(B), '/', 'after: a second device at the old address lands at the main one'); eq(await B.p.evaluate(async () => { await TLSync.sync(); return localStorage.getItem('tl2-one-more-look-x'); }), 'new', 'after: and gets what the first one changed');
  const C = await device('new device'); await go(C, link.slice(SITE.length)); ok(/Link this device/.test(await C.p.locator('body').innerText()), 'after: an old sync link still asks to link'); eq(at(C), '/', 'after: at the main address'); await pic(C, '2-old-sync-link');
  await go(R, 'games/one-more/'); eq(at(R), '/games/one-more/', 'after: a browser that had the old redirect opens the game, no loop'); for (const [i, r] of Rs.entries()) { const to = i % 2 ? '/games/kingslayer/' : '/games/one-more/'; await go(r, to.slice(1)); await go(r, i % 2 ? 'v2/games/one-more/' : 'v2/games/kingslayer/'); await wait(6000); ok(await r.p.evaluate(() => !!window.TL && !!TL.table && !!document.querySelector('button')), 'after: ' + r.name + ' has its game running at ' + at(r)); }
  await go(R, 'games/loaded-blackjack/'); eq(at(R), '/games/stackjack/', 'after: Loaded Blackjack still leads to Stackjack');
  const G = await device('guest'); await go(G, invite.slice(SITE.length)); await G.p.locator('[data-tl=join]').waitFor(); await G.p.fill('[name=tl-myname]', 'Guest'); await G.p.click('[data-tl=join]'); await G.p.waitForFunction(() => TL.table.state.session, null, { timeout: 40000 }); await wait(1500);
  eq(at(G), '/games/stackjack/', 'after: an old invite opens the game at its new address'); eq(await stateOf(G), await stateOf(H), 'after: the guest is in the game of a host whose page was open all along'); await pic(G, '3-old-invite');
  await H.p.reload(); await wait(1500); await H.p.waitForFunction(() => TL.table && TL.table.state.session && TL.table.state.session.conns.some(c => c.state === 'open'), null, { timeout: 40000 }); eq(at(H), '/games/stackjack/', 'after: the host reloads, lands at the new address, and the guest is still there');
  await P.p.locator('a', { hasText: 'Library' }).first().click(); await wait(3000); console.log('  a page left open went back to ' + at(P)); await shelf(P, 'after, from a page left open'); await settled(P, v1.version); await P.p.locator('a.box[data-id=stackjack]').first().click(); await wait(4000); eq(at(P), '/games/stackjack/', 'after: and a game opens at its new address'); await P.p.locator('a', { hasText: 'Library' }).first().click(); await wait(3000); eq(at(P), '/', 'after: and back from it, the main address');
  await go(O, ''); eq(at(O), '/', 'back online: the device that missed it opens the main address'); await shelf(O, 'back online'); const o2 = await settled(O, v1.version); ok(o2 && o2.version === v2.version, 'back online: its offline copy is replaced'); eq(await O.p.evaluate(() => localStorage.getItem('tl2-one-more-game')), 'kept', 'back online: its save is there');

  // ================= offline again =================
  await down();
  for (const d of [A, O]) { await go(d, ''); eq(at(d), '/', d.name + ' offline: the main address'); await shelf(d, d.name + ' offline');
    for (const [u, to] of [['games/stackjack/?from=library', '/games/stackjack/'], ['v2/', '/'], ['v2/index.html', '/'], ['v2/games/thrift-shop/?from=library', '/games/thrift-shop/']]) { await go(d, u); eq(at(d).replace('index.html', ''), to, d.name + ' offline: ' + u); } ok(await d.p.evaluate(() => !!window.TL && !!TL.table), d.name + ' offline: the game runs'); }
  await pic(A, '4-offline');

  // ================= undone, and done again =================
  await up(OLD); await go(A, ''); await shelf(A, 'undone'); await go(A, 'v2/'); const back = await settled(A, v2.version); ok(back && back.version === v1.version, 'undone: the offline copy is the old one again'); await go(A, ''); eq(at(A), '/v2/', 'undone: as before'); const K = await dump(A); ok(Object.keys(D0).every(k => k in K), 'undone: every save is there');
  await down(); await up(NEW); await go(A, ''); await shelf(A, 'done again'); const re = await settled(A, v1.version); ok(re && re.version === v2.version, 'done again: the offline copy follows'); eq(at(A), '/', 'done again');
  await down(); await b.close();
  eq([...new Set(errors)], [], 'no page threw an error');
})().catch(async e => { console.log('✗ stopped: ' + e.stack + '\nerrors: ' + errors.join('\n')); await down(); process.exit(1); }).then(() => process.exit());
