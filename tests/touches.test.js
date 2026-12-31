// Quick touches all over a new game of every kind, on its real page, while the camera still moves and films still run: the way a page breaks that is
// drawn again in the middle of something. It fails on any error the page throws. TOUCHES=<number> makes other touches.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GAMES, page, skip, later } = require('./pages');

const TOUCHES = 50, MOST = 160;          // MOST: the longest wait between two touches, in ms
// what leaves the game, or changes more than the game
const LEAVE = /library|reset|delete|erase|settings|update|online|others|copy|share|report|menu|flee|leave|give up|quit|start over|new game/i;
const options = { 'pokemon-roll': { ai: 'easy', starter: 'charmander' }, kingslayer: { houses: 4, level: 'normal' }, stackjack: { seats: ['human', 'medium'] } };
const rng = n => { let a = n * 7919; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

async function touches(id, seed) {
  const p = await page(id, {}), { w, d } = p, rand = rng(seed), told = [], G = w.GAME, n = id === 'kingslayer' ? 4 : Math.max(G.seats.min, 1);
  const send = (e, type) => e.dispatchEvent(new w.MouseEvent(type, { bubbles: true, cancelable: true }));
  try {
    w.APP.newGame(w.eval(`Array.from({ length: ${n} }, (_, i) => ({ kind: i ? 'bot' : 'human', level: 'easy', name: 'P' + i }))`), w.eval('(' + JSON.stringify({ seed, options: options[id] }) + ')')); await later(60);
    for (let k = 0; k < TOUCHES && !p.errors.length; k++) {
      const over = [...d.querySelectorAll('.is-table .t-shade')].pop(), all = [...(over || d).querySelectorAll(over ? '[data-n]' : '.is-table [data-n]')].filter(e => !e.disabled && !e.closest('[data-fx]') && !LEAVE.test(e.getAttribute('aria-label') || e.textContent));
      const e = rand() < .15 || !all.length ? d.querySelector('.is-table') : all[Math.floor(rand() * all.length)]; if (!e) break;
      told.push((e.dataset.key || '') + '|' + (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 20)); for (const type of ['pointerdown', 'pointerup', 'click']) if (e.isConnected) send(e, type);
      await later(rand() * rand() * MOST);
    }
    assert.deepEqual(p.errors, [], id + ', after touching ' + told.slice(-12).join(' > ')); assert.ok(told.length > 10, id + ': there was something to touch');
  } finally { p.close(); }
}
test('touches: every game takes quick touches all over while it moves', { skip, concurrency: 5 }, async t => { await Promise.all(GAMES.map(id => t.test(id, () => touches(id, +process.env.TOUCHES || 3)))); });
