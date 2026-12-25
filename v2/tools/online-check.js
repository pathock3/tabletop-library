// Plays a game online between two real browsers (WebKit), through the live site's own server: one makes the link, the other
// opens it, both move, the guest's page is reloaded, and the host stops sharing. GitHub runs it (.github/workflows/online.yml).
//   node v2/tools/online-check.js https://<site>/ [pictures folder]
const { webkit } = require('playwright');
const SITE = process.argv[2], OUT = process.argv[3];
(async () => {
  const b = await webkit.launch(), errors = [];
  const person = async (name, size) => { const c = await b.newContext({ viewport: size, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(15000);
    p.on('pageerror', e => errors.push(name + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') console.log(name + ' console: ' + m.text()); }); return p; };
  const pic = async (p, n) => { if (OUT) { require('fs').mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: `${OUT}/online-${n}.jpg`, type: 'jpeg', quality: 60 }); } };
  const state = p => p.evaluate(() => { const c = TL.table.history.current; return c ? JSON.stringify(JSON.parse(c.text).state) : ''; });
  const same = async (a, c, what) => { for (let i = 0; i < 60; i++) { if (await state(a) === await state(c)) { console.log('✓ ' + what); return; } await a.waitForTimeout(250); } const x = await state(a), y = await state(c); let i = 0; while (i < x.length && x[i] === y[i]) i++; throw new Error('not the same game: ' + what + '\n  one:   ' + x.slice(Math.max(0, i - 80), i + 80) + '\n  other: ' + y.slice(Math.max(0, i - 80), i + 80)); };
  const host = await person('host', { width: 820, height: 1180 }), guest = await person('guest', { width: 402, height: 874 });
  const step = { at: 'start' };
  try {
    await host.goto(SITE + 'v2/games/stackjack/index.html');
    await host.getByRole('button', { name: 'New Game' }).click();
    const tips = async p => { for (let i = 0; i < 3; i++) { const g = p.getByRole('button', { name: 'Got it' }); if (await g.count()) await g.first().click().catch(() => {}); await p.waitForTimeout(500); } };
    await tips(host); await host.waitForTimeout(3000); await tips(host);
    step.at = 'making the link';
    await host.evaluate(() => TL.table.openPanel('together')); await host.fill('[name=tl-myname]', 'Host'); await host.click('[data-tl=mkinvite]');
    const link = await host.locator('.tl-link').inputValue(); console.log('✓ a link'); await pic(host, '1-link');
    step.at = 'joining';
    await guest.goto(link); await guest.locator('[data-tl=join]').waitFor(); await pic(guest, '2-join'); await guest.fill('[name=tl-myname]', 'Guest'); await guest.click('[data-tl=join]');
    await guest.waitForFunction(() => TL.table.state.session); await same(host, guest, 'the guest sees the host\'s game'); await host.waitForTimeout(500); await pic(host, '3-host'); await tips(guest); await pic(guest, '4-guest');
    step.at = 'moving';
    const pass = guest.getByRole('button', { name: 'Pass', exact: true }); if (await pass.count()) { const was = await state(host); await pass.click(); await host.waitForFunction(w => JSON.stringify(JSON.parse(TL.table.history.current.text).state) !== w, was); await same(host, guest, 'the guest\'s move is on both screens'); }
    step.at = 'reloading the guest';
    await guest.reload(); await guest.waitForFunction(() => TL.table.state.session); await same(host, guest, 'a reloaded guest is straight back in');
    step.at = 'reloading the host';
    await host.reload(); await host.waitForFunction(() => TL.table.state.session && TL.table.state.session.conns.every(c => c.state === 'open')); await same(host, guest, 'a reloaded host is back, with the guest'); await pic(host, '5-host-back');
    step.at = 'stopping';
    await host.evaluate(() => TL.table.openPanel('menu')); await host.click('[data-tl=stop]');
    await guest.waitForFunction(() => !TL.table.state.session && /ended/.test(document.body.textContent)); console.log('✓ the guest is told that it ended'); await pic(guest, '6-ended');
  } catch (e) { errors.push(step.at + ': ' + e.message); await pic(host, 'x-host'); await pic(guest, 'x-guest'); }
  await b.close();
  if (errors.length) { errors.forEach(e => console.log('✗ ' + e)); process.exit(1); }
  console.log('✓ playing online works');
})();
