// Recorded games: whole games played the same way every time, and what came of them kept in the game's tests/golden.json.
// They answer two questions after any change:
//   1. does the game still play exactly as it did? (a change you did not mean to make shows up here)
//   2. does a game someone is in the middle of still open and play on? (a save kept from the day it was recorded)
//
//   golden('kingslayer', G, { 'random taps': { seeds: 8, play(seed, note) { ... note(state) after every step ... } } });
//
// play must do the same thing for the same seed every time (TL.random, never the clock; Math.random is seeded while it plays). note(state) counts the
// whole saved game; note(state, x) counts only x (for a state that also holds things for the screen).
//
// After a rule change Patrick asked for:   node v2/tools/golden.js <game id>   records the games again. The kept save stays the
// old one on purpose. If it no longer opens, raise `version` in the game's game.js: people with a game from before are then
// told that the rules changed and asked to start a new one. Record again after that, and a fresh save is kept.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { ROOT } = require('./helpers');
const KEEP_AT = 40;          // how far into the first game its save is kept (or as far as it goes)

function golden(id, G, games) {
  const TL = globalThis.TL, file = path.join(ROOT, 'v2', 'games', id, 'tests', 'golden.json'), writing = process.env.GOLDEN === 'write';
  const was = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { games: {} }, now = { games: {}, save: was.save };
  const put = () => fs.writeFileSync(file, JSON.stringify(now, null, 1).replace(/"state":[\s\S]*$/, () => '"state": ' + JSON.stringify(now.save.state) + '\n }\n}') + '\n');
  let first = true; const ends = [];          // (how each game stood at its end)
  for (const [name, g] of Object.entries(games)) {
    const keep = first; first = false;
    test('recorded games, ' + name + ': ' + g.seeds + ' whole games play out exactly as recorded', () => {
      const out = [];
      for (let seed = 1; seed <= g.seeds; seed++) {
        const h = crypto.createHash('sha256'), chance = Math.random, dice = TL.random({ rng: TL.seedFrom('chance' + seed) }); let n = 0, end = null;
        Math.random = () => dice.next();          // (some computer players use it: the same every time here)
        try { g.play(seed, (s, x) => {
          h.update(JSON.stringify(x === undefined ? G.encode(s) : x)); n++; end = s;
          if (writing && keep && seed === 1 && n <= KEEP_AT && !G.isOver(s) && !(was.save && was.save.version === G.version)) now.save = { version: G.version, state: JSON.parse(JSON.stringify(G.encode(s))) };
        }); } finally { Math.random = chance; }
        ends.push(end);
        out.push(n + ' steps ' + h.digest('hex').slice(0, 16));
      }
      if (writing) { now.games[name] = out; if (now.save) put(); return; }
      assert.ok(was.games[name], `not recorded yet: node v2/tools/golden.js ${id}`);
      const bad = out.findIndex((x, i) => x !== was.games[name][i]);
      assert.ok(bad < 0 && out.length === was.games[name].length, `game ${bad + 1} went differently than recorded (${out[bad]}, recorded ${was.games[name][bad]}). If Patrick asked for this rule change, record again: node v2/tools/golden.js ${id}. If not, something changed by accident.`);
    });
  }
  // Patrick, December 27, 2026: every game celebrates a win (engine/scene-win.js). Two have a party of their own
  test('a win is celebrated', () => {
    const T = G.table; if (['memorize-pi', 'mini-roll-writes'].includes(id)) { assert.match(fs.readFileSync(path.join(ROOT, 'v2', 'games', id, 'table.js'), 'utf8'), /kind: 'confetti'/); return; }
    if (!T) return;          // (a game on the engine's plain table ends with the engine's own screen)
    assert.ok(T.won, id + ': won(t) in its table');
    const told = ends.map(s => { const v = Object.assign({}, typeof T.vars === 'function' ? T.vars() : T.vars, { seen: true, outN: 1e9, revN: 1e9 }); let result = null; try { result = G.result(s); } catch (e) { /* its own end */ }
      return T.won({ view: G.viewFor(s, 0), v, me: 0, own: -1, mine: [0, 1], names: ['You', 'Ana', 'Ben', 'Cy'], W: 1180, H: 820, safe: { top: 0, bottom: 0 }, measure: () => null, keep: (k, x) => x, ending: result && result.winners ? { result, names: ['You', 'Ana', 'Ben', 'Cy'] } : null }); });
    for (const w of told) assert.ok(w && w.key !== undefined && (w.lost || w.small || (w.words && !/undefined|null/.test(w.words))), id + ': ' + JSON.stringify(w));
  });
  test('a game in progress from before still opens and plays on (or its version was raised, so the player is told)', () => {
    if (writing) return;
    assert.ok(was.save, `no save kept: node v2/tools/golden.js ${id}`);
    assert.equal(was.save.version, G.version, `the version was raised: record again, node v2/tools/golden.js ${id}`);
    const why = 'a change broke games in progress: raise `version` in game.js so players are told, then node v2/tools/golden.js ' + id;
    let s; try { s = G.decode(JSON.parse(JSON.stringify(was.save.state))); } catch (e) { assert.fail(why + ' (' + e.stack + ')'); }
    const pick = TL.random({ rng: TL.seedFrom('old save') });
    try {
      for (let k = 0; k < 60 && !G.isOver(s); k++) {
        const act = TL.active(G, s); for (const i of [-1, ...act]) G.viewFor(s, i);
        if (G.realtime) s = TL.advance(G, s, 500);
        const all = act.flatMap(i => TL.legalMoves(G, s, i).map(m => [i, m])); if (!all.length) break;
        let [i, m] = all[pick.int(0, all.length - 1)]; if (m.ui && m.ui.select) m = TL.fill(m, pick);
        const r = TL.apply(G, s, i, m); if (r.ok) s = r.state;
      }
    } catch (e) { assert.fail(why + ' (' + e.stack + ')'); }
  });
}
module.exports = { golden };
