/* =====================================================================
   Thrift Shop: its own screens on the engine (engine/look.js). These are the v1 screens themselves (look-ui.js: v1's ui
   script with the short list of changes in look-ui.patches.json that connect it to the engine), in v1's stylesheet
   (look.css.js, byte for byte) and v1's card art (art.js): the main menu, Settings, the invites, the 90-second thrift
   through the face-down mess with its sand timer, the hand with its drags, the figure to build, the Changing Room Key,
   the reveal, the final standings, the round log and the art gallery, all on the fixed sideways stage.
   The engine runs the rest: the rules (the old game's own, in game.js), Undo, saving, online play, watching and its menu
   (Menu → Undo, online play and more). The thrift's clock and the bots are played by this screen, as in v1 (online,
   by the host's).
   ===================================================================== */
(function (root) {
  'use strict';
  const NS = 'tl2-thrift-shop-look-', OLD = 'thriftshop26-';
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable: fine */ } };
  // once: the settings chosen in the old game come along (its key is only read)
  function carryOld() { if (lsGet(NS + 'carried')) return; const v = lsGet(OLD + 'settings'); if (v !== null && lsGet(NS + 'settings') === null) lsSet(NS + 'settings', v); lsSet(NS + 'carried', '1'); }
  const drives = () => { const S = root.TL && TL.table && TL.table.state && TL.table.state.session; return !S || S.role === 'host'; };

  let api = null, tableUI = null, frontEl = null, frontUI = null, resolveFront = null, sending = 0, last = '', starting = false;
  const play = mv => { if (!api) return { ok: false, error: 'not now' }; sending++; try { return api.play(mv); } finally { sending--; } };
  const host = el => ({
    ns: NS, drives,
    app: () => el,
    // a rules action: what the old rules said comes back with it (the card taken, the spaces a card went back to)
    act: a => { const r = play({ move: 'act', args: { a } }); return r.ok ? Object.assign({}, r.out || {}, { ok: true }) : { ok: false, error: r.error }; },
    move: (name, args) => { const r = play({ move: name, args: args || {} }); return r.ok ? (r.out === undefined ? true : r.out) : null; },
    start(settings) {
      const options = { settings: JSON.parse(JSON.stringify(settings || {})) };
      if (resolveFront) { const r = resolveFront; resolveFront = null; starting = true; r({ action: 'new', players: [{ kind: 'human', name: 'You' }], options }); return 'front'; }
      starting = true; if (api) api.again(); return 'again';
    },
    home() { if (resolveFront) return 'front'; if (api) api.home(); return 'table'; },
    engineMenu() { if (api) api.menu(); },
  });

  const look = {
    css: typeof ThriftShopLookCSS === 'string' ? ThriftShopLookCSS : '',
    tips: false, sounds: false, endSounds: false,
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
