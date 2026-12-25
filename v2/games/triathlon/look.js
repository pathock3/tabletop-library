/* =====================================================================
   Triathlon: its own screens on the engine (engine/look.js). look-ui.js draws them, look.css.js styles them; this file joins
   them to the engine, which runs the rest (rules, Undo, saving, online play, watching, Settings and its menu).
   Without the real cards the front screen shows but no game starts; the page opened with ?standins plays with stand-in cards.
   ===================================================================== */
(function (root) {
  'use strict';
  const NS = TL.store('triathlon').prefix + 'look-', STANDINS = /[?&]standins\b/.test((root.location && root.location.search) || '');
  function playersFor(settings) {
    const c = Engine.cleanSettings(settings), D = GAME_DATA, level = { easy: 'easy', normal: 'medium', hard: 'hard' }[c.level];
    return [{ kind: 'human', name: 'You' }].concat(Array.from({ length: c.bots }, (_, k) => ({ kind: 'bot', level, name: D.names[k] })));
  }
  let api = null, tableUI = null, front = null, frontCtx = null, resolveFront = null, ending = null, sending = 0, last = '';
  const host = el => ({
    ns: NS, app: () => el, standIns: STANDINS, playable: STANDINS || Engine.ready(false),
    act(a) { if (!api) return { ok: false, error: 'not now' }; sending++; try { return api.play({ move: 'act', args: { a } }); } finally { sending--; } },
    canContinue: () => { if (!resolveFront || !frontCtx || !frontCtx.savedGame) return false; const x = frontCtx.savedGame(); return !!(x && !x.over); },
    resume() { if (resolveFront) resolveFront({ action: 'continue' }); },
    start(settings) {
      const options = { settings: JSON.parse(JSON.stringify(settings)), standIns: STANDINS };
      if (resolveFront) { resolveFront({ action: 'new', players: playersFor(settings), options }); return; }
      if (ending) { const e = ending; ending = null; e({ action: 'new', options }); return; }
      if (api) api.again();
    },
    home() { if (ending) { const e = ending; ending = null; e('home'); return; } if (api) api.home(); },
    engineMenu(item) { if (api) api.menu(item); },
    settings: after => TL.settings.open(after),
  });
  root.TriathlonLook = {
    css: typeof TriathlonLookCSS === 'string' ? TriathlonLookCSS : '',
    tips: false, sounds: false, endSounds: false,
    settings: ['speed', 'text', 'lang'],
    resets: [{ id: 'game' }, { id: 'tips', keys: ['look-tips'] }, { id: 'choices', note: 'The rivals, level and circuit on the main menu', keys: ['look-settings'] }],
    mount(R, a) { api = a; R.innerHTML = '<div class="tri"></div>'; tableUI = TriathlonUI(host(R.firstChild)); },
    render(frame, a) {
      api = a; const g = frame.view && frame.view.g; if (!g) return;
      const text = JSON.stringify(g), fresh = text !== last && !sending; last = text;          // a move from elsewhere (Undo, online play, a reload): the screen's own picks start afresh
      const me = frame.viewer >= 0 ? frame.viewer : (frame.mine && frame.mine.length ? frame.mine[0] : 0);
      tableUI.setGame(JSON.parse(text), fresh, me); tableUI.render();
    },
    start(F, ctx) {
      frontCtx = ctx;
      return new Promise(resolve => {
        resolveFront = c => { resolveFront = null; resolve(c); };
        F.innerHTML = '<div class="tri"></div>'; last = ''; front = TriathlonUI(host(F.firstChild)); front.front();
      });
    },
    end() { return new Promise(resolve => { ending = resolve; if (tableUI) tableUI.render(); }); },
  };
})(typeof window !== 'undefined' ? window : globalThis);
