/* =====================================================================
   TL LOOK: a game's own screen on the engine.  A game whose table was designed by hand (its sizes, its places, its card
   drawings, its animations) keeps that design: game.look draws the table, and the engine runs everything else (the rules,
   legal moves, computer players, time, Undo, saving, online play, watching, the menu, sounds, tips).
   The same shape as the engine's own table (tabletop.js), so TL.run uses either:
     TL.look.create(element, { game, onMove(mv), speed, textSize, toast, onMenu, onHurry }) -> { render(frame), destroy(), el, fx(list) }
   game.look = {
     css                         the game's stylesheet (added once to the page)
     mount(root, api)            build the screen once (root: an element filling the table's place)
     render(frame, api)          bring it up to date: frame = { view, viewer, seats, names, colours, active, moves, banner, bots, timer }
     fx(list, api)               optional: the effects of a move (fxFor's list), drawn the game's own way
     unmount(root)               optional
     start(root, ctx) -> Promise optional: the game's own front screen (ctx.saved, ctx.help, ctx.settings): resolves
                                 { action: 'continue' } or { action: 'new', players, options }, as the shell's start does
     end(root, text, ctx) -> Promise     optional: the game's own end screen (text: resultText's; ctx.result: G.result,
                                 ctx.names, ctx.news: what the campaign gained, ctx.level, ctx.campaign, ctx.players, ctx.sound);
                                 resolves 'again', 'home' or { action: 'new', players, level, options } (a next level, say)
     pauseBefore(mv, seat, api)  optional: true holds a computer player's move until the screen lets go (api.hold(false)),
                                 as when a finished turn stays on the table until a tap; the move is made then
     cover(root, name, ctx) -> Promise   optional: the game's own hand-over card between people at one screen
     tips: false                 the game's screen gives its own first-time notes (the engine's tips stay away)
     autoMoves: false            the screen makes the moves the engine would make by itself (ui.auto) when its films end
     endSounds: false            the screen plays its own end-of-game sounds (ctx.sound)
     sounds: false               no sound for each move (a game whose v1 screen had none)
     start's ctx also has savedGame(): the game kept for Continue, read back ({ state, players, over }), or null, so a front
       screen can say what Continue picks up (and leave it out for a finished game); and campaign (the progress: status, unlock, reset), camp (game.campaign), records and, with many saved
       games (game.saves 'many'), files: { list() (files.js), remove(id), rename(id) (asks for the name), info(f) }; continue then
       says which: { action: 'continue', file }. start may resolve a new game with its own seed ({ action: 'new', players, options, seed })
     a move marked afterEnd (moves: { keep: { run, afterEnd: true } }) can be made once the game is over (Keep playing)
     settings                    its rows on the Settings screen, in the order that suits it (settings.js): a list, or a function
                                 (ctx) => list with ctx.inGame. settingChanged(id): a row was changed, so its screen can follow
     resets                      the parts of its saved data (saves.js), for Reset game data
     sound: true                 with sounds: false: the screen plays its own sounds, and follows TL.settings.values.sound
     split: false                several people at one screen (face to face) share this one screen: the look draws each of
                                 them itself (frame.mine: the seats at this screen) and plays for each with api.play(mv, seat)
     render's frame has own: the one seat this screen is for when the others play on their own devices (online), else -1;
                                 a look with its own pass-the-iPad covers drops them then and sees as that seat
     paused(api)                 optional: true while the screen has the game standing still (its own menu, a note to read):
                                 the game's clock stops (its timers and the computer players that run on them)
   }
   api: the look's way back into the engine
     api.moves                   the legal moves of the seat at this screen (empty when it is not their turn)
     api.can(target)             is there a move on this target: a tap target (ui.tap) or a button label (ui.button)
     api.tap(target)             make that move (several on one target: a numbered pop-up asks which, by ui.label)
     api.move(mv)                make this move
     api.play(mv, seat) -> { ok, error }   make it now and say at once whether it was made (the screen redraws before this
                                 returns); seat: which of the seats at this screen makes it (split: false), else the one shown
     api.menu()                  open the engine's menu (Undo, online play, How to play, settings, new game)
     api.settings()              open the engine's Settings screen; TL.settings.open() is the same from anywhere
     api.hurry()                 finish the computer player's turn now (a tap while it plays, as the old screens did)
     api.hold(on)                hold the next computer player until the screen says go (a "tap to go on" pause)
     api.speed(), api.reduced()  the animation speed setting, and reduced motion
     api.sound(name, opts)       play one of the game's sounds
     api.again(), api.home()     a fresh game with the same players and options; back to the front screen (the game is kept)
     api.camera(view, opts)      the table camera for a screen with several places (engine/camera.js, SPEC 3.5): cam.before(place, { at }),
                                 cam.after(place), cam.memo(place, value); the front screen is above the table and the engine moves between them
     api.replay(done)            watch the whole game again (the engine's replay, playing at once), from the game's own end
                                 screen; done() when it is closed (Back to the end); false when there is nothing to replay
     api.esc(text)               HTML escaping
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function create(el, o = {}) {
    const game = o.game, L = game.look, doc = el.ownerDocument;
    if (L.css && !doc.getElementById('look-css-' + game.id)) { const st = doc.createElement('style'); st.id = 'look-css-' + game.id; st.textContent = L.css; doc.head.appendChild(st); }
    const R = doc.createElement('div'); R.className = 'tl-look'; R.dataset.game = game.id;
    R.style.cssText = 'position:absolute;inset:0;overflow:hidden;';
    el.appendChild(R);
    let frame = null, holding = false, mounted = false;
    const reducedQ = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const movesOn = target => (frame ? frame.moves : []).filter(m => m.ui && (m.ui.tap === target || m.ui.button === target || m.ui.drag === target));
    function choose(list) {
      const P = doc.createElement('div'); P.className = 'tl-look-choose';
      P.style.cssText = 'position:absolute;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45);';
      P.innerHTML = `<div style="background:#1d1730;color:#fff;border-radius:16px;padding:14px;min-width:240px;max-width:90%;font:600 17px/1.3 -apple-system,system-ui,sans-serif;display:grid;gap:8px">${list.map((m, i) => `<button data-i="${i}" style="font:inherit;padding:12px 14px;border-radius:12px;border:0;background:#3a2f63;color:#fff;text-align:left">${i + 1}. ${esc((m.ui && (m.ui.label || m.ui.button)) || m.move)}</button>`).join('')}<button data-i="-1" style="font:inherit;padding:10px;border-radius:12px;border:0;background:transparent;color:#bbb">Cancel</button></div>`;
      P.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b && e.target !== P) return; P.remove(); const i = b ? Number(b.dataset.i) : -1; if (i >= 0 && o.onMove) o.onMove(list[i]); });
      R.appendChild(P);
    }
    const api = {
      root: R, doc, game, esc,
      get moves() { return frame ? frame.moves : []; },
      get frame() { return frame; },
      can: target => movesOn(target).length > 0,
      tap(target) { const list = movesOn(target); if (!list.length) return false; if (list.length === 1) o.onMove(list[0]); else choose(list); return true; },
      move: mv => o.onMove && o.onMove(mv),
      play: (mv, seat) => (o.onPlay ? o.onPlay(mv, seat) : (o.onMove && o.onMove(mv), { ok: true })),
      menu: item => o.onMenu && o.onMenu(item),
      settings: () => o.onSettings && o.onSettings(),
      hurry: () => o.onHurry && o.onHurry(),
      hold(on) { const was = holding; holding = !!on; if (was && !holding && o.onRelease) o.onRelease(); },
      speed: () => (o.speed ? o.speed() : 1),
      reduced: () => !!(reducedQ && reducedQ.matches),
      toast: t => o.toast && o.toast(t),
      sound: (name, opts) => { try { if (TL.sound) TL.sound.play(name, opts); } catch (e) { /* sound never stops the game */ } },
      again: () => o.onAgain && o.onAgain(),
      camera: (view, opts) => (TL.camera ? TL.camera.create(view, Object.assign({ speed: () => api.speed(), reduced: () => api.reduced() }, opts || {})) : { before() {}, after() {}, memo() {}, at: () => null, reset() {}, destroy() {} }),
      replay: done => !!(o.onReplay && o.onReplay(done)),
      home: () => o.onHome && o.onHome(),
    };
    return {
      el: R,
      render(f) { frame = f; if (!mounted) { mounted = true; L.mount(R, api); } L.render(f, api); },
      fx(list) { if (L.fx) L.fx(list, api); },
      holding: () => holding,
      paused: () => { try { return !!(mounted && L.paused && L.paused(api)); } catch (e) { return false; } },
      pauseBefore(mv, seat) { if (!L.pauseBefore || !L.pauseBefore(mv, seat, api)) return false; holding = true; return true; },
      destroy() { if (L.unmount) L.unmount(R); R.remove(); },
      api,
    };
  }
  TL.look = { create };
})(typeof window !== 'undefined' ? window : globalThis);
