/* =====================================================================
   TL SETTINGS: one Settings screen for every game (shell.js draws it; app.js opens it: TL.settings.open()).

   Patrick's rule (2026-12-25): a new setting goes in the engine when it could make sense for another game too, and stays in one
   game only when it is truly about that game.

   Shared by every game, kept once in tl2-settings:
     sound (on, off). Animation speed and Text size are gone (Patrick, 2026-12-26): one good pace and size for everyone.
     TL.settings.values.sound · TL.settings.set('sound', false) · TL.settings.on(values => …)
   Until it is changed it is read out of what the games kept one by one before this screen existed: a choice made
   in any game counts, one never touched does not.

   A game lists its rows in the order that suits it, shared ones by name, in game.settings (or look.settings): a list, or a
   function giving one, asked again each time the screen is drawn (its argument: { inGame, play(move), state(), campaign, camp }; state(): the game on the table, or null). A shared row it leaves out is added at the end, so a new shared
   setting reaches every game; Reset game data always comes last.
     'sound'                                   the shared one
     { use: 'hints', key, note }               the prompts above the table: Auto (until one game is finished), On, Off
     'tips' 'again'                            first-time tips on or off, and every tip again, for a game with table.tip (scene.js)
     { use: 'tips', get, set }                 first-time tips on or off, kept by the game
     { use: 'again', run }                     show every tip again
     { use: 'headStart', key, note }           the second player starts with something extra (off unless switched on); the note says what
     { heading: 'The next game', note }
     { id, label, note, choices: [[value, 'Label', image], …], get, set }     get and set, or key: the store name it is kept under; ask: value => { title, text, yes, no } or null, a question before that one is picked (as a button's, below); noteOf(value) instead of note: what each choice means (nothing moves when another is picked)
     { id, label, note, toggle: true, get, set }                              On / Off
     { id, label, note, number: { min, max, step }, get, set }                − 5 +
     { id, label, note, run, done, ask: { title, text, yes, no } }            a button; ask: it asks first; done: what it says after
     game.variants: [{ id, label, note }]      other ways to play, each a rule switched on or off for playtests: the engine adds them under a heading of
                                               their own, off until switched on; setup gets o.options[id] (true or false), and t.variant(id) says it on a screen
     any row with option: 'name'               its value reaches the next game's setup as o.options.name (TL.settings.options; app.js), so a setting
                                               that changes the rules needs no code of its own. A game in progress keeps what it started with
     { id, label, go: { name: value } }                                       a button to one of the game's own screens (table.screen or front, by t.v)
   Settings that repeat across games (hints, tips, again) are rows here, so they look and read the same everywhere; their value
   stays with each game.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const KEY = 'tl2-settings', DEFAULTS = { sound: true };
  const OK = { sound: v => typeof v === 'boolean' };
  const ls = () => { try { return root.localStorage || null; } catch (e) { return null; } };
  const get = k => { try { return ls().getItem(k); } catch (e) { return null; } };
  const listeners = [], values = Object.assign({}, DEFAULTS);

  // what the games kept one by one: for each setting the changed value most of them have
  function fromGames() {
    const votes = { sound: {} }, s = ls(), out = {};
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
  const ONOFF = [[true, 'On'], [false, 'Off']];
  const shared = (id, label, choices, note) => ({ id, label, note, choices, get: () => values[id], set: v => S.set(id, v), shared: true });
  function standard(G, id, store) {
    const L = G.table || null;
    if (id === 'sound') return shared('sound', 'Sound', ONOFF);
    // first-time tips of a table laid out by the game (scene.js, `tip`)
    if ((id === 'tips' || id === 'again') && G.table && G.table.tip) return tipRow(G, id);
    if (id === 'reset') return { id: 'reset', reset: true };
    throw new Error('settings: there is no shared row "' + id + '"');
  }
  function tipRow(G, id) { const T = TL.scene.tips(G); return id === 'tips' ? Object.assign(USES.tips(), { get: T.on, set: T.set }) : Object.assign(USES.again(), { run() { T.set(true); } }); }
  const USES = {
    hints: r => ({ id: 'hints', label: 'Prompts above the table', note: 'Auto shows them until you have finished one game.', choices: [['auto', 'Auto'], ['on', 'On'], ['off', 'Off']], default: 'auto' }),
    tips: r => ({ id: 'tips', label: 'First-time tips', note: 'A short note the first time something comes up', choices: ONOFF }),
    headStart: r => ({ id: 'headStart', label: 'Head start for the second player', toggle: true, default: false, option: 'headStart' }),
    again: r => ({ id: 'again', label: 'Show every tip again', done: 'Every tip will show again' }),
  };
  const ORDER = ['sound'];
  // a game's rows, ready to draw
  function rows(G, store, ctx) {
    const own = G.settings || ((G.table || {}).settings) || (G.tips ? ['sound', { use: 'tips', get: () => store.get('tips') !== '0', set: v => store.set('tips', v ? '1' : '0') }, { use: 'again', run: () => store.del('tips-seen') }] : []);
    const list = (typeof own === 'function' ? own(ctx || {}) : own).slice(), named = new Set(list.filter(x => typeof x === 'string'));
    for (const id of ORDER) if (!named.has(id)) list.push(id);
    if (G.variants && G.variants.length) list.push({ heading: 'Variants', note: 'Other ways to play. A change counts from the next game on.' }, ...G.variants.map(v => ({ id: 'variant-' + v.id, label: v.label, note: v.note, toggle: true, default: false, key: 'variant-' + v.id, option: v.id })));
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
  // the settings that are rules of the next game: { name: value } of every row with `option`, or null when a game has none
  S.options = (G, store) => { const list = rows(G, store, {}).filter(r => r.option); return list.length ? Object.fromEntries(list.map(r => [r.option, r.get()])) : null; };
})(typeof window !== 'undefined' ? window : globalThis);
