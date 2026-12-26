/* =====================================================================
   TL SETTINGS: one Settings screen for every game (shell.js draws it; app.js opens it: TL.settings.open()).

   Patrick's rule (2026-12-25): a new setting goes in the engine when it could make sense for another game too, and stays in one
   game only when it is truly about that game.

   Shared by every game, kept once in tl2-settings:
     sound (on, off), speed (animation: 1, 0.5, 0.01), text (size: 1, 1.2, 1.4), lang ('auto' or a language)
     TL.settings.values.sound · TL.settings.set('sound', false) · TL.settings.on(values => …)
   Until one of them is changed they are read out of what the games kept one by one before this screen existed: a choice made
   in any game counts, one never touched does not.

   A game lists its rows in the order that suits it, shared ones by name, in game.settings (or look.settings): a list, or a
   function giving one, asked again each time the screen is drawn (its argument: { inGame, play(move), campaign, camp }). A shared row it leaves out is added at the end, so a new shared
   setting reaches every game; Reset game data always comes last.
     'sound' 'speed' 'text' 'lang'             the shared ones
     'undo'                                    the undo rule, Fair play or Playtest (kept with each game; table.js obeys it)
     { use: 'hints', key, note }               the prompts above the table: Auto (until one game is finished), On, Off
     'tips' 'again'                            first-time tips on or off, and every tip again, for a game with table.tip (scene.js)
     { use: 'tips', get, set }                 first-time tips on or off, kept by the game
     { use: 'again', run }                     show every tip again
     { heading: 'The next game', note }
     { id, label, note, choices: [[value, 'Label', image], …], get, set }     get and set, or key: the store name it is kept under
     { id, label, note, toggle: true, get, set }                              On / Off
     { id, label, note, number: { min, max, step }, get, set }                − 5 +
     { id, label, note, run, done, ask: { title, text, yes, no } }            a button; ask: it asks first; done: what it says after
     { id, label, go: { name: value } }                                       a button to one of the game's own screens (table.screen or front, by t.v)
   Settings that repeat across games (hints, tips, again) are rows here, so they look and read the same everywhere; their value
   stays with each game.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const KEY = 'tl2-settings', DEFAULTS = { sound: true, speed: 1, text: 1, lang: 'auto' };
  const OK = { sound: v => typeof v === 'boolean', speed: v => [1, 0.5, 0.01].includes(v), text: v => [1, 1.2, 1.4].includes(v), lang: v => typeof v === 'string' && /^(auto|[a-z]{2})$/.test(v) };
  const ls = () => { try { return root.localStorage || null; } catch (e) { return null; } };
  const get = k => { try { return ls().getItem(k); } catch (e) { return null; } };
  const listeners = [], values = Object.assign({}, DEFAULTS);

  // what the games kept one by one: for each setting the changed value most of them have
  function fromGames() {
    const votes = { sound: {}, speed: {}, text: {}, lang: {} }, s = ls(), out = {};
    const vote = (k, v) => { if (OK[k](v) && v !== DEFAULTS[k]) { const j = JSON.stringify(v); votes[k][j] = (votes[k][j] || 0) + 1; } };
    if (s) for (let i = 0; i < s.length; i++) {
      const k = s.key(i) || '';
      if (/^tl2-.+-settings$/.test(k)) { let x = null; try { x = JSON.parse(get(k)); } catch (e) { /* not settings */ } if (x && typeof x === 'object') for (const n of Object.keys(votes)) vote(n, x[n]); }
      else if (/^tl2-.+-look-sound$/.test(k)) { if (['off', 'false'].includes(get(k))) vote('sound', false); }
    }
    for (const k of Object.keys(votes)) { const best = Object.entries(votes[k]).sort((a, b) => b[1] - a[1])[0]; if (best) out[k] = JSON.parse(best[0]); }
    return out;
  }
  function read() {
    let x = null; try { x = JSON.parse(get(KEY) || 'null'); } catch (e) { /* damaged: as if there were none */ }
    const from = x && typeof x === 'object' ? x : fromGames();
    for (const k of Object.keys(DEFAULTS)) values[k] = OK[k](from[k]) ? from[k] : DEFAULTS[k];
    return values;
  }
  const write = () => { try { ls().setItem(KEY, JSON.stringify(values)); } catch (e) { /* storage unavailable: they hold until the page closes */ } };
  const tell = () => { for (const f of listeners.slice()) { try { f(values); } catch (e) { if (root.console) console.error(e); } } };
  const S = TL.settings = {
    KEY, DEFAULTS, values,
    set(k, v) { if (!OK[k] || !OK[k](v)) return; values[k] = v; write(); tell(); },
    on(f) { listeners.push(f); return f; },
    keep() { if (get(KEY) === null) write(); },          // (before a game's own entries are deleted: the shared settings may still live there)
    refresh() { read(); tell(); },                       // changed by another device or window
    open() { /* app.js: the running game's Settings screen */ },
  };
  read();
  if (root.addEventListener && root.document) root.addEventListener('storage', e => { if (e.key === KEY) S.refresh(); });

  // ---- the rows ----
  const SPEEDS = [[1, 'Normal'], [0.5, 'Fast'], [0.01, 'Off']], TEXTS = [[1, 'Normal'], [1.2, 'Large'], [1.4, 'Largest']], ONOFF = [[true, 'On'], [false, 'Off']];
  const shared = (id, label, choices, note) => ({ id, label, note, choices, get: () => values[id], set: v => S.set(id, v), shared: true });
  function standard(G, id, store) {
    const L = G.table || G.look || null;
    if (id === 'sound') return L && L.sounds === false && !L.sound ? null : shared('sound', 'Sound', ONOFF);          // (a game with no sounds does not offer to turn them off)
    if (id === 'speed') return shared('speed', 'Animation', SPEEDS);
    if (id === 'text') return shared('text', 'Text size', TEXTS, L ? 'In the menus. The table keeps its own size.' : '');
    if (id === 'lang') return TL.lang && Object.keys(TL.lang.names).length > 1 ? shared('lang', 'Language', [['auto', 'Device']].concat(Object.entries(TL.lang.names))) : null;
    // the undo rule: a game with an Undo of its own words it itself (G.undo.fairText, playtestText)
    if (id === 'undo') return { id: 'undo', label: 'Undo', shared: true, choices: [['fair', 'Fair play'], ['playtest', 'Playtest']], get: () => (store.get('undo') === 'playtest' ? 'playtest' : 'fair'),
      note: () => { const u = G.undo || {}; return store.get('undo') === 'playtest' ? u.playtestText || 'Undo and redo anything, back through the whole game. Dice and cards come out the same again.' : u.fairText || 'Take back your own moves in your turn, as long as nothing hidden was shown and nobody has played since.'; },
      set: v => { store.set('undo', v); if (TL.table && TL.table.setMode) TL.table.setMode(v); } };
    // first-time tips of a table laid out by the game (scene.js, `tip`)
    if ((id === 'tips' || id === 'again') && G.table && G.table.tip) return tipRow(G, id);
    if (id === 'reset') return { id: 'reset', reset: true };
    throw new Error('settings: there is no shared row "' + id + '"');
  }
  function tipRow(G, id) { const T = TL.scene.tips(G); return id === 'tips' ? Object.assign(USES.tips(), { get: T.on, set: T.set }) : Object.assign(USES.again(), { run() { T.set(true); } }); }
  const USES = {
    hints: r => ({ id: 'hints', label: 'Prompts above the table', note: 'Auto shows them until you have finished one game.', choices: [['auto', 'Auto'], ['on', 'On'], ['off', 'Off']], default: 'auto' }),
    tips: r => ({ id: 'tips', label: 'First-time tips', note: 'A short note the first time something comes up', choices: ONOFF }),
    again: r => ({ id: 'again', label: 'Show every tip again', done: 'Every tip will show again' }),
  };
  const ORDER = ['sound', 'speed', 'text', 'undo', 'lang'];
  // a game's rows, ready to draw
  function rows(G, store, ctx) {
    const own = G.settings || ((G.table || G.look || {}).settings) || (G.tips ? ['sound', { use: 'tips', get: () => store.get('tips') !== '0', set: v => store.set('tips', v ? '1' : '0') }, { use: 'again', run: () => store.del('tips-seen') }] : []);
    const list = (typeof own === 'function' ? own(ctx || {}) : own).slice(), named = new Set(list.filter(x => typeof x === 'string'));
    for (const id of ORDER) if (!named.has(id)) list.push(id);
    const out = [];
    for (const x of list.filter(x => x !== 'reset').concat('reset')) {
      let r = typeof x === 'string' ? standard(G, x, store) : x.use ? Object.assign((G.table && G.table.tip && x.use !== 'hints' && tipRow(G, x.use)) || USES[x.use](x), x) : Object.assign({}, x);
      if (!r) continue;
      if (r.toggle) r.choices = ONOFF;
      if (r.go) { const to = r.go; r.leave = true; r.run = () => TL.scene.go(to); }
      if (r.key && !r.get) {          // kept under its own name in the game's store
        const key = r.key, d = r.default;
        const ok = v => r.choices.some(c => String(c[0]) === String(v)), was = r.set;
        r.get = () => { const v = store.get(key); return ok(v) ? r.choices.find(c => String(c[0]) === String(v))[0] : d; };
        r.set = v => { store.set(key, v); if (was) was(v); };
      }
      if (typeof r.note === 'function') r.note = r.note();          // (asked again each time the screen is drawn)
      out.push(r);
    }
    return out;
  }
  S.rows = rows;
})(typeof window !== 'undefined' ? window : globalThis);
