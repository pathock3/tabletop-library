// how often does Continue go on, on each site?   node continue-check.js <folder> <engine> <port>
const { spawn } = require('child_process'), pw = require('playwright'), [DIR, ENGINE, PORT] = process.argv.slice(2), SITE = `http://localhost:${PORT}/`, wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const srv = spawn('wrangler', ['dev', '--local', '--port', PORT, '--inspector-port', String(+PORT + 500)], { cwd: DIR, detached: true, stdio: 'ignore', env: { ...process.env, CI: '1' } });
  for (let i = 0; i < 80; i++) { try { if ((await fetch(SITE + 'sw.js')).ok) break; } catch (e) { /* not yet */ } await wait(500); }
  const b = await pw[ENGINE].launch(); let good = 0; const N = 12;
  const one = async n => {
    const c = await b.newContext({ viewport: { width: 820, height: 1180 } }), p = await c.newPage(), log = []; p.on('pageerror', e => log.push('error ' + e.message)); p.on('framenavigated', f => log.push('nav ' + f.url().replace(SITE, '/')));
    const state = () => p.evaluate(() => { const c = window.TL && TL.table && TL.table.history && TL.table.history.current; return c ? JSON.parse(c.text).state.g.seed : null; }).catch(e => 'x ' + e.message.slice(0, 60));
    await p.goto(SITE); await p.waitForSelector('a.box'); await wait(1500); await p.locator('a.box[data-id=stackjack]').click(); await p.waitForFunction(() => /stackjack/.test(location.pathname)); await wait(1500);
    await p.getByRole('button', { name: 'New game' }).click(); await wait(5000); const was = await state();
    const home = SITE + (DIR.includes('old') ? 'v2/' : ''); await p.goto(home); await wait(1500); await p.locator('a.box[data-id=stackjack]').click(); await p.waitForFunction(() => /stackjack/.test(location.pathname)); await wait(1500);
    const before = await p.evaluate(() => (localStorage.getItem('tl2-stackjack-game') || '').length), btn = p.getByRole('button', { name: /^Continue/ }).first();
    const said = await btn.textContent().catch(() => 'none'); const mark = log.length; await btn.click({ timeout: 8000 }).catch(e => log.push('click ' + e.message.slice(0, 200)));
    let now = null; for (let i = 0; i < 24 && !(typeof now === 'number'); i++) { await wait(500); now = await state(); }
    const ok = now === was && typeof was === 'number'; if (ok) good++;
    console.log((ok ? '✓' : '✗') + ` ${n} was ${was} now ${now} save ${before} button "${said}"` + (ok ? '' : ' url ' + p.url() + ' log ' + JSON.stringify(log.slice(mark - 2)) + ' text ' + JSON.stringify((await p.evaluate(() => document.body.innerText).catch(() => '?')).slice(0, 300)) + ' saveNow ' + (await p.evaluate(() => (localStorage.getItem('tl2-stackjack-game') || '').length).catch(() => '?'))));
    await c.close();
  };
  for (let k = 0; k < N; k += 3) await Promise.all([0, 1, 2].map(i => one(k + i).catch(e => console.log('✗ ' + (k + i) + ' ' + e.message.slice(0, 200)))));
  console.log(`= ${DIR.includes('old') ? 'before' : 'after'} the move, ${ENGINE}: ${good} of ${N}`);
  await b.close(); process.kill(-srv.pid, 'SIGKILL'); process.exit();
})();
