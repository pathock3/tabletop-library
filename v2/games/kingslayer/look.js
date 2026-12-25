/* =====================================================================
   Kingslayer: its own screens on the engine (engine/look.js). These are the v1 screens themselves (look-ui.js: v1's ui
   script with the short list of changes in look-ui.patches.json that connect it to the engine), in v1's stylesheet
   (look.css.js, byte for byte): the main menu with the crown and dagger, the new-game screen, the table of houses, the
   ravens and bribes, the banners, the council cards, the round summaries, the Rules Lab and Simulate, the tips and the menu.
   The engine runs the rest: the rules and the computer houses (the old game's own, in game.js), Undo, saving, online play,
   watching and the menu's engine rows (TL.menu). The Rules Lab's changes and presets stay on the device.
   ===================================================================== */
(function (root) {
  'use strict';
  const NS = TL.store('kingslayer').prefix + 'look-', OLD = 'kingslayer-';
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable: fine */ } };
  // once: the settings, the Rules Lab's changes, notes and presets, and the tips already seen in the old game come along (its keys are only read)
  const KEPT = ['rules', 'note', 'presets', 'houses', 'level', 'teach', 'tip-first', 'tip-assassins', 'tip-card'];
  const carryOld = () => TL.saves.carry('kingslayer', 'look-carried', KEPT.map(k => ['look-' + k, OLD + k]));
  const CSS = typeof KingslayerLookCSS === 'string' ? KingslayerLookCSS : '';
  // v1 painted its banner-hall red on the page itself (body::before); here it goes on the look's own places
  const hall = () => { const m = /body::before\s*\{[^}]*?background:\s*([^;]*);/.exec(CSS); return m ? `.tl-look[data-game="kingslayer"],.tl-look-front.ks-front{background:${m[1]};}` : ''; };

  // the engine's seats: you, then a computer player for each other house (named after its house once the game is dealt;
  // online, a friend can take one over)
  function playersFor(o) {
    const n = Math.max(GAME_DATA.houseRange.min, Math.min(GAME_DATA.houseRange.max, (o && o.houses) || GAME_DATA.houseRange.default));
    return [{ kind: 'human', name: 'You' }].concat(Array.from({ length: n - 1 }, (_, k) => ({ kind: 'bot', name: 'House ' + (k + 2), level: (o && o.level) || 'normal' })));
  }
  let api = null, tableUI = null, frontEl = null, frontUI = null, resolveFront = null, frontCtx = null, sending = 0, last = '', frontScreen = 'menu';
  const play = mv => { if (!api) return { ok: false, error: 'not now' }; sending++; try { return api.play(mv); } finally { sending--; } };
  const host = el => ({
    ns: NS,
    app: () => el,
    // your action: an engine move; what the old rules said about it comes back with it (Caught them!, and the like)
    act: a => { const r = play({ move: 'act', args: { a } }); return r.ok ? Object.assign({}, r.out || {}, { ok: true }) : { ok: false, error: r.error }; },
    read: () => play({ move: 'read' }),
    // Continue on the main menu: the game the engine kept, unless it is over
    saved: () => { const x = resolveFront && frontCtx && frontCtx.savedGame ? frontCtx.savedGame() : null; return x && !x.over ? x : null; },
    resume() { if (resolveFront) { const r = resolveFront; resolveFront = null; r({ action: 'continue' }); } },
    start(o) {
      if (resolveFront) { const r = resolveFront; resolveFront = null; r({ action: 'new', players: playersFor(o), options: o }); return 'front'; }
      if (api) api.again(); return 'again';
    },
    home(screen) { if (resolveFront) return 'front'; frontScreen = screen || 'menu'; if (api) api.home(); return 'table'; },
    engineMenu(item) { if (api) api.menu(item); },
    settings: after => TL.settings.open(after),
  });

  const uis = () => [tableUI, frontUI].filter(Boolean);

  const look = {
    css: CSS + '\n' + hall(),
    tips: false, sounds: false, endSounds: false,
    settings: [
      { use: 'tips', get: () => lsGet(NS + 'teach') !== 'false', set: v => { lsSet(NS + 'teach', JSON.stringify(v)); for (const u of uis()) { u.ui.teach = v; if (v) u.tipsAgain(); } } },
      { use: 'again', run: () => { lsSet(NS + 'teach', 'true'); for (const u of uis()) { u.ui.teach = true; u.tipsAgain(); } } }, 'speed', 'text', 'lang'],
    resets: [{ id: 'game' },
      { id: 'lab', label: 'Rules Lab', note: 'The rules you changed, your notes and your presets', keys: ['look-rules', 'look-note', 'look-presets'] },
      { id: 'tips', keys: ['look-tip-*'] }, { id: 'choices', note: 'Houses, the computer\u2019s level and Teach me', keys: ['look-houses', 'look-level', 'look-teach'] }],
    mount(R, a) {
      api = a; carryOld();
      R.innerHTML = '<div id="app"></div>';
      tableUI = KingslayerV1UI(host(R.firstChild));
    },
    render(frame, a) {
      api = a;
      const v = frame.view; if (!v || !v.g) return;
      const text = JSON.stringify(v); if (text === last) return;
      const fresh = !sending; last = text;
      const x = JSON.parse(text), me = frame.viewer >= 0 ? frame.viewer : (frame.mine && frame.mine.length ? frame.mine[0] : 0);
      tableUI.setGame(x.g, x.ack, fresh, me);          // (online, each screen is its own house)
      if (fresh) tableUI.drive();          // (the screen draws its own moves itself)
    },
    // the v1 main menu, the new-game screen, the Rules Lab and Simulate
    start(F, ctx) {
      frontCtx = ctx;
      F.classList.add('ks-front'); carryOld();
      return new Promise(resolve => {
        resolveFront = c => { resolveFront = null; resolve(c); };
        if (!frontEl) { frontEl = F.ownerDocument.createElement('div'); frontEl.id = 'app'; frontUI = KingslayerV1UI(host(frontEl)); }
        F.appendChild(frontEl); last = '';
        frontUI.front(frontScreen); frontScreen = 'menu';
      });
    },
  };
  root.KingslayerLook = look;
})(typeof window !== 'undefined' ? window : globalThis);
