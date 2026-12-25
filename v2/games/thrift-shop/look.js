/* =====================================================================
   Thrift Shop: its own screens on the engine (engine/look.js). These are the v1 screens themselves (look-ui.js: v1's ui
   script with the short list of changes in look-ui.patches.json that connect it to the engine), in v1's stylesheet
   (look.css.js, byte for byte) and v1's card art (art.js): the main menu, Settings, the invites, the 90-second thrift
   through the face-down mess with its sand timer, the hand with its drags, the figure to build, the Changing Room Key,
   the reveal, the final standings, the round log and the art gallery, all on the fixed sideways stage.
   The engine runs the rest: the rules (the old game's own, in game.js), Undo, saving, online play, watching and its menu
   (TL.menu's rows are in this game's own menu). The thrift's clock and the bots are played by this screen, as in v1 (online,
   by the host's).
   ===================================================================== */
(function (root) {
  'use strict';
  const NS = TL.store('thrift-shop').prefix + 'look-', OLD = 'thriftshop26-';
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable: fine */ } };
  // once: the settings chosen in the old game come along (its key is only read)
  const carryOld = () => TL.saves.carry('thrift-shop', 'look-carried', [['look-settings', OLD + 'settings']]);
  const drives = () => { const S = root.TL && TL.table && TL.table.state && TL.table.state.session; return !S || S.role === 'host'; };

  let api = null, tableUI = null, frontEl = null, frontUI = null, resolveFront = null, frontCtx = null, sending = 0, last = '', starting = false;
  const play = mv => { if (!api) return { ok: false, error: 'not now' }; sending++; try { return api.play(mv); } finally { sending--; } };
  const host = el => ({
    ns: NS, drives,
    app: () => el,
    // a rules action: what the old rules said comes back with it (the card taken, the spaces a card went back to)
    act: a => { const r = play({ move: 'act', args: { a } }); return r.ok ? Object.assign({}, r.out || {}, { ok: true }) : { ok: false, error: r.error }; },
    move: (name, args) => { const r = play({ move: name, args: args || {} }); return r.ok ? (r.out === undefined ? true : r.out) : null; },
    // Continue on the main menu: the game the engine kept, unless it is over
    saved: () => { const x = resolveFront && frontCtx && frontCtx.savedGame ? frontCtx.savedGame() : null; return x && !x.over ? x : null; },
    resume() { if (resolveFront) { const r = resolveFront; resolveFront = null; r({ action: 'continue' }); } },
    start(settings) {
      const options = { settings: JSON.parse(JSON.stringify(settings || {})) };
      if (resolveFront) { const r = resolveFront; resolveFront = null; starting = true; r({ action: 'new', players: [{ kind: 'human', name: 'You' }], options }); return 'front'; }
      starting = true; if (api) api.again(); return 'again';
    },
    home() { if (resolveFront) return 'front'; if (api) api.home(); return 'table'; },
    engineMenu(item) { if (api) api.menu(item); },
    settings: after => TL.settings.open(after),
  });

  // the Settings screen's rows: the numbers a new game starts with, and Debug (v1's own Settings, on the engine's screen)
  const now = () => { let x = {}; try { x = JSON.parse(lsGet(NS + 'settings') || '{}') || {}; } catch (e) { /* as it comes */ } return Engine.cleanSettings(x); };
  const put = more => { lsSet(NS + 'settings', JSON.stringify(Engine.cleanSettings(Object.assign({}, now(), more)))); for (const u of [tableUI, frontUI]) if (u) u.ui.settings = now(); };
  const row = (id, label, more) => Object.assign({ id, label, get: () => now()[id], set: v => put({ [id]: v }) }, more);
  const tool = (id, label, name, inGame) => ({ id, label, leave: true, run: () => { const u = inGame ? tableUI : frontUI; if (u) u.tool(name); } });
  function settings(ctx) {
    const D = GAME_DATA, L = (tableUI || frontUI || {}).LABELS || {}, S = now();
    return [
      { heading: 'The next game' },
      ...Object.keys(L).map(k => row(k, L[k], { number: { min: D.limits[k][0], max: D.limits[k][1], step: D.steps[k] } })),
      row('botSpeed', 'Computer shoppers\u2019 speed', { choices: Object.keys(D.botSpeeds).map(k => [k, D.botSpeeds[k].label]) }),
      row('typeBacks', 'Colour-coded card backs', { note: 'Each back in the mess shows its type: Head, Top, Bottom or Accessory', toggle: true }),
      { id: 'defaults', label: 'Back to the usual numbers', done: 'Back to the usual numbers \u2713', run: () => put(Object.assign({}, D.settings, { debug: now().debug })) },
      { heading: 'Everything else' }, 'speed', 'text', 'lang',
      row('debug', 'Debug', { note: 'Shows every face-down card and the computer shoppers\u2019 hands, and opens the art gallery and the invite rules', toggle: true }),
      ...(S.debug ? [tool('gallery', '\ud83c\udfa8 Art gallery', 'gallery', ctx.inGame), tool('rulesview', '\ud83d\udccb Invite rules', 'rulesview', ctx.inGame)] : []),
    ];
  }

  const look = {
    css: typeof ThriftShopLookCSS === 'string' ? ThriftShopLookCSS : '',
    tips: false, sounds: false, endSounds: false, settings,
    resets: [{ id: 'game' }, { id: 'choices', note: 'The numbers for the next game, and Debug', keys: ['look-settings'] }],
    mount(R, a) {
      api = a; carryOld();
      R.innerHTML = '<div id="app"></div>';
      tableUI = ThriftShopV1UI(host(R.firstChild));
    },
    render(frame, a) {
      api = a;
      const g = frame.view && frame.view.g; if (!g) return;
      const text = JSON.stringify(g); if (text === last) return;
      const fresh = !sending; last = text;
      tableUI.setGame(JSON.parse(text), fresh);
      if (fresh) { if (starting) { starting = false; tableUI.started(); } tableUI.render(); }          // (the screen draws its own moves itself, with their animations)
    },
    // paused while one of v1's sheets is open or the screen is elsewhere (the gallery): the engine's clock waits too
    paused: () => !!(tableUI && (tableUI.ui.paused || tableUI.ui.sheet)),
    // the v1 main menu and Settings
    start(F, ctx) {
      frontCtx = ctx;
      carryOld();
      return new Promise(resolve => {
        resolveFront = c => { resolveFront = null; resolve(c); };
        if (!frontEl) { frontEl = F.ownerDocument.createElement('div'); frontEl.id = 'app'; frontUI = ThriftShopV1UI(host(frontEl)); }
        F.appendChild(frontEl); last = '';
        frontUI.front();
      });
    },
  };
  root.ThriftShopLook = look;
})(typeof window !== 'undefined' ? window : globalThis);
