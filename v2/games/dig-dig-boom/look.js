/* =====================================================================
   Dig Dig BOOM!: its own screens on the engine (engine/look.js). These are the v1 screens themselves (look-ui.js: v1's
   icon drawings, its ui script and its solo script, with the list of changes in look-ui.patches.json that connect them to
   the engine), in v1's stylesheet (look.css.js, byte for byte): the main menu with the drill digging under the title, New
   game (the computer opponents, or two players), Teach me how to play, How to play, More (the cards, your best game,
   Playtest), the tally after a bank with the Escape Bonus die and the thermometer, the Booster Pack torn open, the cards to
   keep and the Starter Kit (tap or drag), the table (the Mine, the card you dug, your cards in play, the die, Grit, Extra
   Rolls, Health, the Bank), the little Leaderboard at the top and the big one, the Leaderboard played back after each
   round, the final round's note, the end with a tab for each round, and the two-player game: one seat on each side of the
   iPad, the Leaderboard and Pause in the middle, one Escape Bonus die for both.
   The engine runs the rest: the rules (the old game's own, in game.js), the computer opponents on their own clocks (they
   stand still while this screen does: look.paused), Undo, saving, online play and its menu (Pause → More options).
   Playtest (one Dig with any cards, from More) stays on the front screen, as in v1: it is not a game the engine keeps.
   ===================================================================== */
(function (root) {
  'use strict';
  const NS = TL.store('dig-dig-boom').prefix + 'look-';
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable: fine */ } };
  const def = (o, k, v) => Object.defineProperty(o, k, { value: v, configurable: true, enumerable: false, writable: true });

  // once: what this device kept for the old game comes along (your best game, your personal bests, the two players'
  // names, the tips you have seen, Teach me how to play); the old game's keys are only read
  const KEPT = ['ddb.solo.best', 'ddb.bestgame.v1', 'ddb.duel.names', 'ddb.tips.seen', 'ddb.teach', 'ddb.played'];
  const carryOld = () => TL.saves.carry('dig-dig-boom', 'look-carried', KEPT.map(k => ['look-' + k, k]));
  // once: the icon drawings v1 had at the top of its page, the cards page's place, and the page's mode (play or cards)
  function setup() {
    const d = root.document;
    if (!d.getElementById('ddb-look-svg')) { const w = d.createElement('div'); w.id = 'ddb-look-svg'; w.innerHTML = root.DigDigBoomLookSVG || ''; d.body.insertBefore(w, d.body.firstChild); }
    if (!d.getElementById('app')) { const a = d.createElement('div'); a.id = 'app'; a.style.cssText = 'position:fixed;inset:0;z-index:9996;overflow:auto;-webkit-overflow-scrolling:touch;background:#1c1410;padding:max(14px, env(safe-area-inset-top)) max(14px, env(safe-area-inset-right)) 40px max(14px, env(safe-area-inset-left));'; d.body.appendChild(a); }
    if (d.body.dataset.mode !== 'cards') d.body.dataset.mode = 'play';
  }
  // v1 painted its mine-shaft background on the page itself; here it also goes on the look's own places
  const shaftCSS = () => { const m = /body\[data-mode=play\] \{ (background: radial-gradient[^}]*?) fixed; \}/.exec(root.DigDigBoomLookCSS || ''); return m ? `.tl-look[data-game="dig-dig-boom"],.tl-look-front.ddb-front{${m[1]};}` : ''; };

  const cards = () => root.DigDigBoomUI.state.all;
  const loadGame = old => (old.mode === 'duel' ? Duel.load(cards(), old.m) : Match.load(cards(), old.m));
  // a run, its Dig and its fight keep a key, so the screens know them again after the game is read again from the engine
  function stamp(m) {
    for (const run of Object.values(m.runs)) {
      def(run, '__k', run.me);
      const st = run.dig; if (!st) continue;
      def(st, '__k', run.me + ':' + run.round + ':' + st.seed);
      if (st.fight) def(st.fight, '__k', st.__k + ':' + st.digs);
    }
  }
  const sigOfRun = (old, id) => JSON.stringify(old.m.runs[id], (k, v) => (k === 'board' ? undefined : v));          // (an opponent's step moves the Board, not your own run)

  let T = null, pendingEnd = null, frontPanel = null;

  // ---------------- one table, a camera (engine/camera.js) ----------------
  // Your Mine is the middle of the table; the Booster Deck (Prep: the tally, the pack, the cards to keep, the Starter Kit) is just
  // to the right of it; the Leaderboard is above it (the little one at the top of your Dig is its edge), and the end is the camera
  // pulled back from it. On the front screen, New game is to the right of the main menu, More to the left, Playtest beyond it.
  const PLACES = {
    dig: { x: 0, y: 0 }, prep: { x: 1, y: 0 }, board: { x: 0, y: -1 }, done: { x: 0, y: -1 },
    menu: { x: 0, y: -2 }, mode: { x: 1, y: -2 }, duelnames: { x: 2, y: -2 }, more: { x: -1, y: -2 }, setup: { x: -2, y: -2 },
  };
  const MOVES = { 'board>done': 'zoom', 'done>board': 'zoom', 'setup>dig': 'zoom', 'dig>setup': 'zoom', 'dig>menu': 'pan', 'prep>done': 'zoom' };
  const placeOf = S => (S.panel === 'dig' && !S.st ? 'setup' : S.panel);
  function camFor(view, api) {
    const o = { places: PLACES, moves: MOVES, surface: () => surfaceOf() };
    const cam = api ? api.camera(view, o) : (root.TL && TL.camera ? TL.camera.create(view, Object.assign({ reduced: () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) }, o)) : null);
    return cam ? { cam, before: S => cam.before(placeOf(S)), after: S => cam.after(placeOf(S)) } : null;
  }
  const surfaceOf = () => { const m = /body\[data-mode=play\] \{ background: (radial-gradient[^}]*?) fixed; \}/.exec(root.DigDigBoomLookCSS || ''); return m ? m[1] : '#1c1410'; };

  // ---------------- the engine, for one seat ----------------
  function makeEng(seat) {
    const eng = {
      seat, id: null, sd: null,
      play(move, args) {
        if (!T || !T.api) return false;
        T.sending++;
        let r;
        try { r = T.api.play({ move, args: args || {} }, T.mineAll ? seat : undefined); if (r && r.ok && T.api.frame) take(T.api.frame); } finally { T.sending--; }
        return !!(r && r.ok);
      },
      undo: () => eng.play('undo', { seat, mode: 'fair' }),
      undoReady: () => !!(T && T.old && T.old.x.undo && T.old.x.undo[seat]),
      exit,
      menu: item => { if (T && T.api) T.api.menu(item); },
      // the tally after a bank: the engine rolled the Escape Bonus as the round ended; the screen shows it when its die lands
      masked(round) {
        const S = eng.sd.S, pr = S.run && S.run.prep;
        if (T.mode === 'duel' || S.tallyFresh !== round || !pr || !pr.banked || pr.escape === null) return false;
        T.mask = { id: eng.id, round }; mask(S.run); return true;
      },
      unmask() { T.mask = null; if (T.old) reload(T.old); },
    };
    return eng;
  }
  function mask(run) { const pr = run.prep; if (!pr || !pr.banked || pr.escape === null) return; pr.step = 'escape'; pr.escape = null; pr.gems = null; pr.pack = null; }
  // leaving the game: the engine's front screen (the game is kept: Continue); from the end, the front screen opens at New game
  function exit(a) {
    frontPanel = a === 'startrun' ? 'mode' : null;
    if (pendingEnd) { const r = pendingEnd; pendingEnd = null; r('home'); return; }
    if (T && T.api) T.api.home();
  }

  // ---------------- reading the game from the engine ----------------
  function reload(old) {
    const m = loadGame(old); stamp(m);
    for (const x of T.list) {
      const S = x.sd.S; S.match = m; S.run = m.runs[x.id];
      if (S.st && S.run.dig && x.sd.same(S.st, S.run.dig)) S.st = S.run.dig;          // (the Dig on the table; one that is over stays there until the screen moves on, as before)
      if (T.mask && T.mask.id === x.id && S.run.prep && S.run.round === T.mask.round) mask(S.run);
    }
  }
  // a frame from the engine: read the game again if it changed; a step made here draws itself (the step goes on), anything else
  // (an opponent's step, the other player's, Undo from the engine's menu, someone online) is drawn the way v1 drew it
  function take(frame) {
    const old = frame.view && frame.view.old; if (!old) return;
    T.frame = frame;
    const key = JSON.stringify(old);
    if (key === T.key) return;
    T.key = key; T.old = old;
    const before = {}; for (const x of T.list) before[x.id] = T.sig[x.id];
    reload(old);
    for (const x of T.list) T.sig[x.id] = sigOfRun(old, x.id);
    if (T.sending) return;
    if (T.mode === 'duel') { for (const x of T.list) if (before[x.id] !== T.sig[x.id]) changedHere(x); T.duel.sync(); return; }
    const x = T.list[0];
    if (before[x.id] !== T.sig[x.id]) { changedHere(x); x.sd.render(); } else x.sd.engTick();
  }
  function changedHere(x) { const S = x.sd.S; S.fx = x.sd.fxOf(S.st); S.confirmFace = false; S.confirmSkip = null; S.pick = null; }

  // ---------------- putting the screens on the table ----------------
  function teardown() {
    if (!T) return;
    if (T.duel) T.duel.stop();
    for (const x of T.list || []) x.sd.dispose();
    T.list = []; T.duel = null;
    if (T.box) T.box.remove(); T.box = null;
  }
  // where a seat's screen starts: the step its run is at (as v1 picked up a saved game)
  function placeSeat(x) {
    const S = x.sd.S, run = S.run;
    S.opp = true;
    if (run.phase === 'dig' && run.dig) x.sd.enterDig();
    else if (run.phase === 'done') { S.st = run.dig || null; S.panel = 'done'; }
    else S.panel = 'prep';
  }
  function build(frame, old) {
    teardown();
    const d = root.document, mine = (frame.mine || []).filter(i => i === 0 || i === 1);
    T.mode = old.mode; T.gameKey = old.mode + ':' + old.m.seed; T.mineKey = (frame.mine || []).join(); T.mask = null; T.sig = {}; T.list = []; T.frame = frame; T.old = old; T.key = JSON.stringify(old);
    pendingEnd = null;
    const IDS = old.mode === 'duel' ? Duel.IDS : [Match.HUMAN];
    T.mineAll = old.mode === 'duel' && mine.length >= 2;
    if (old.mode === 'duel' && T.mineAll) { T.duel = DuelLook(T.R, IDS); T.list = T.duel.seats; }
    else {
      const seat = old.mode === 'duel' ? (mine.length ? mine[0] : 0) : 0, id = IDS[seat];
      const box = T.box = d.createElement('div'); box.id = 'play'; T.R.appendChild(box);
      const eng = makeEng(seat); eng.id = id;
      const cfg = { host: T.R, eng, cam: camFor(box, T.api) };
      if (old.mode === 'duel') Object.assign(cfg, { duel: { id }, onExit: a => exit(a) });
      const sd = eng.sd = DDBSeat(box, cfg);
      T.list = [{ id, seat, sd }];
    }
    reload(old);
    for (const x of T.list) { T.sig[x.id] = sigOfRun(old, x.id); placeSeat(x); }
    if (T.duel) T.duel.start(); else T.list[0].sd.render();
  }

  // ---------------- the two-player game: one seat on each side, the Leaderboard and Pause in the middle (v1's DuelHost) ----------------
  function DuelLook(R, IDS) {
    const d = root.document, TOP = ['p2', 'p1'];          // top to bottom: Player 2 sits across from Player 1, and the top seat is turned the other way round
    let host = null, rolling = false, sig = {}, menu = false, ask = false, mode = '', timers = [], lastStage = null, side = false;
    // a sideways iPad: the two seats side by side, each turned to face its own short end, the middle between them (v1 asked to turn it upright)
    if (!d.getElementById('ddb-side-css')) { const st = d.createElement('style'); st.id = 'ddb-side-css'; st.textContent = '.duel.side { flex-direction: row; padding-top: 0; } .duel.side .seatbox.top { transform: none; } .duel.side .duelturn { display: none !important; } .duel.side .duelseat { inset: auto; left: 50%; top: 50%; width: var(--sh); height: var(--sw); transform: translate(-50%, -50%) rotate(90deg); } .duel.side .seatbox.bottom .duelseat { transform: translate(-50%, -50%) rotate(-90deg); } .duel.side #play.duelband { width: 88px; border: 0; border-left: 3px solid #6b4a27; border-right: 3px solid #6b4a27; position: relative; overflow: hidden; } .duel.side #play.duelband .pbar { position: absolute; left: 50%; top: 50%; width: calc(var(--vh-all) - 16px); transform: translate(-50%, -50%) rotate(90deg); }'; d.head.appendChild(st); }
    host = d.createElement('div'); host.className = 'duel';
    host.innerHTML = `<div class="seatbox top"><div id="play" class="duelseat"></div></div><div class="duelband" id="play"></div><div class="seatbox bottom"><div id="play" class="duelseat"></div></div><div class="duelturn"><b>Turn the iPad upright</b><span>Two players sit across from each other with the iPad in portrait. Your game is waiting.</span></div>`;
    R.appendChild(host);
    const band = () => host.querySelector('.duelband');
    const boxes = host.querySelectorAll('.seatbox'), seats = [], by = {};
    TOP.forEach((id, i) => {
      const seat = IDS.indexOf(id), box = boxes[i], eng = makeEng(seat); eng.id = id;
      const room = { get clientWidth() { return side ? box.clientHeight : box.clientWidth; }, get clientHeight() { return side ? box.clientWidth : box.clientHeight; } };          // (a seat turned on its side has the box's height as its width)
      const sd = eng.sd = DDBSeat(box.querySelector('.duelseat'), { host: room, duel: { id }, eng, cam: camFor(box.querySelector('.duelseat'), T.api), onAct: () => sync(), onExit: a => { if (a === 'startrun') exit('startrun'); else { menu = true; ask = false; drawMenu(); } } });
      const x = { id, seat, sd }; seats.push(x); by[id] = x;
    });
    const dd = () => by.p1.sd.S.match;
    // the Leaderboard is only in the middle while you dig; the rest of the time the middle is just the Pause button, and the cards get the room
    const bandMode = () => (dd().stage === 'dig' ? 'full' : 'slim');
    const bandHTML = () => (bandMode() === 'full' ? `<div class="pbar">${by.p1.sd.bandHTML()}<button class="chip" data-p="gmenu">Pause</button></div>` : `<div class="pbar mid"><button class="chip" data-p="gmenu">Pause</button></div>`);
    const sigOf = id => { const g = dd(); return [g.stage, g.ready.p1, g.ready.p2, g.moved.p1, g.moved.p2, Duel.bothOver(g), g.runs[id].phase].join('|'); };
    function layout() {
      if (!host) return;
      side = root.innerWidth > root.innerHeight;
      host.classList.toggle('side', side); host.classList.remove('turn');
      host.style.setProperty('--vh-all', host.clientHeight + 'px');
      for (const b of boxes) { b.style.setProperty('--sw', b.clientWidth + 'px'); b.style.setProperty('--sh', b.clientHeight + 'px'); }
      for (const x of seats) { x.sd.applyScale(); sig[x.id] = null; }
      sync();
    }
    function sync() {
      if (!host) return;
      const g = dd();
      for (const x of seats) { const S = x.sd.S, run = g.runs[x.id];
        if (g.stage === 'dig' && run.dig && S.panel !== 'dig' && !x.sd.same(S.st, run.dig)) x.sd.enterDig();          // both are Ready: the Dig begins for both
      }
      // both have gone on: the engine ended the round (and rolled the Escape Bonus); the die in the middle, then each to their own Leaderboard
      const ended = g.stage !== 'dig' && seats.some(x => x.sd.S.panel === 'dig');
      if (ended && !rolling) { if (g.escape !== null && g.escape !== undefined && lastStage === 'dig') roll(); else for (const x of seats) if (x.sd.S.panel === 'dig') x.sd.enterBoard(); }
      lastStage = g.stage;
      const m = bandMode(), changed = m !== mode;
      mode = m; band().className = 'duelband ' + m; band().innerHTML = bandHTML();
      if (changed) for (const x of seats) { x.sd.applyScale(); sig[x.id] = null; }
      for (const x of seats) { const k = sigOf(x.id) + '|' + x.sd.S.panel; if (sig[x.id] !== k) { sig[x.id] = k; x.sd.render(); } }
    }
    // the Escape Bonus: ONE roll of the die in the middle of the iPad, the same number for both
    function roll() {
      rolling = true;
      const g = dd(), el = d.createElement('div'); el.id = 'play'; el.className = 'duelroll';
      el.innerHTML = `${by.p1.sd.d10('', 'fx-tumble', g.escape)}<div class="rolltxt">Escape Bonus: <b>${g.escape}</b> gems for everyone who banked</div>`;
      host.appendChild(el);
      const num = el.querySelector('.dnum'); let n = 0;
      const iv = setInterval(() => { n++; if (n >= 12 || !el.isConnected) { clearInterval(iv); if (num) num.textContent = g.escape; return; } if (num) num.textContent = 1 + Math.floor(Math.random() * 10); }, 70);
      setTimeout(() => { if (!host) return; el.remove(); rolling = false; for (const x of seats) if (x.sd.S.panel === 'dig') x.sd.enterBoard(); sync(); }, root.DDB_DUEL_ROLL_MS !== undefined ? root.DDB_DUEL_ROLL_MS : 2600);
    }
    const menuHTML = () => `<div class="duelmenuback" data-p="menuclose"></div><div class="duelmenu" role="menu"><button data-p="menuclose">Back to the game</button><button data-p="settings">Settings</button>${TL.menu.html('', { attr: 'data-p="engine"' })}<button data-p="leave" class="${ask ? 'confirm' : ''}">${ask ? 'Tap again to leave the game' : 'Main menu'}</button><small>Your game is kept: Continue brings you back.</small></div>`;
    function drawMenu() { let m = host.querySelector('.duelmenuwrap'); if (!m) { m = d.createElement('div'); m.id = 'play'; m.className = 'duelmenuwrap'; host.appendChild(m); } m.innerHTML = menu ? menuHTML() : ''; m.style.display = menu ? '' : 'none'; }
    band().addEventListener('click', e => { const b = e.target.closest('[data-p=gmenu]'); if (b) { menu = true; ask = false; drawMenu(); } });
    host.addEventListener('click', e => { const b = e.target.closest('.duelmenuwrap [data-p]'); if (!b) return; const p = b.dataset.p;
      if (p === 'menuclose') { menu = false; ask = false; drawMenu(); }
      else if (p === 'settings') TL.settings.open();
      else if (p === 'engine') { menu = false; drawMenu(); if (T && T.api) T.api.menu(b.dataset.item); }
      else if (p === 'leave') { if (!ask) { ask = true; drawMenu(); } else { menu = false; exit('menu'); } } });
    const relayout = () => { if (!host) return; for (const t of timers) clearTimeout(t); timers = [60, 350, 900].map(t => setTimeout(layout, t)); };          // (turning the iPad: the size settles a moment after the turn)
    root.addEventListener('resize', relayout); root.addEventListener('orientationchange', relayout);
    return {
      seats, sync,
      paused: () => menu,
      start() { lastStage = dd().stage; band().innerHTML = bandHTML(); mode = bandMode(); band().className = 'duelband ' + mode; layout(); for (const x of seats) { x.sd.applyScale(); x.sd.render(); } sync(); },
      stop() { root.removeEventListener('resize', relayout); root.removeEventListener('orientationchange', relayout); for (const t of timers) clearTimeout(t); if (host) host.remove(); host = null; },
    };
  }

  // ---------------- the look ----------------
  const Look = {
    get css() { return (root.DigDigBoomLookCSS || '') + '\n' + shaftCSS(); },
    tips: false, autoMoves: false, endSounds: false, sounds: false, split: false,
    settings: [{ use: 'again', note: 'And Teach me how to play is ticked for the next game', run: () => { lsSet(NS + 'ddb.tips.seen', '{}'); lsSet(NS + 'ddb.teach', '1'); try { localStorage.removeItem(NS + 'ddb.played'); } catch (e) { /* fine */ } } }, 'speed', 'text', 'lang'],
    resets: [
      { id: 'game', note: 'And a Playtest you left', keys: ['look-ddb.solo.save.v1', 'look-ddb.duel.save.v1'] },
      { id: 'best', label: 'Your best game', note: 'And your best Playtest', keys: ['look-ddb.solo.best', 'look-ddb.bestgame.v1'] },
      { id: 'tips', keys: ['look-ddb.tips.seen', 'look-ddb.teach', 'look-ddb.played'] },
      { id: 'choices', label: 'Player names', note: 'For the two-player game', keys: ['look-ddb.duel.names'] }],
    mount(R, api) { setup(); carryOld(); T = { api, R, box: null, list: [], sig: {}, key: '', gameKey: '', mineKey: '', sending: 0, mode: null, duel: null }; },
    render(frame, api) {
      if (!T) return;
      T.api = api;
      const old = frame.view && frame.view.old; if (!old) return;
      if (!T.list.length || T.gameKey !== old.mode + ':' + old.m.seed || T.mineKey !== (frame.mine || []).join()) { build(frame, old); return; }
      take(frame);
    },
    // the game stands still while this screen does (Pause, How to play, a tip, a note that waits for you), as v1's opponents did
    paused() { return !!(T && ((T.duel && T.duel.paused()) || T.list.some(x => x.sd.paused()))); },
    // the end: the Leaderboard played back, then the end with its tabs (v1's own), which leaves by Main menu or New game
    end() { return new Promise(res => { pendingEnd = res; }); },
    start(F, ctx) {
      setup(); carryOld();
      F.classList.add('ddb-front');
      return new Promise(res => {
        const box = root.document.createElement('div'); box.id = 'play'; F.appendChild(box);
        let saved = null, run = null;
        if (ctx.saved) {
          saved = 'solo';
          try { const g = JSON.parse(ctx.store.get('game')), x = g.state; if (x.mode === 'duel') saved = 'duel'; else { const r = Match.human(Match.load(cards(), x.m)); run = { round: r.round, rounds: r.rounds }; } } catch (e) { /* Continue still works */ }
        }
        let done = false;
        const front = {
          saved, run,
          go: c => { if (done) return; done = true; if (c.action === 'new') lsSet(NS + 'ddb.solo.save.v1', ''); sd.dispose(); res(c); },          // (a new game replaces a Playtest Dig you left, as in v1)
          drop: () => { try { ctx.store.del('game'); } catch (e) { /* nothing saved */ } front.saved = null; front.run = null; },          // (a Playtest replaces your game in progress, as its button says)
        };
        const sd = DDBSeat(box, { host: F, cam: camFor(box, null), front });
        sd.S.panel = frontPanel || 'menu';
        // a Playtest Dig you left comes back (a reload puts you straight back in it, as in v1; a fresh visit shows Continue)
        if (!saved && !frontPanel && lsGet(NS + 'ddb.solo.save.v1')) { try { const d = JSON.parse(lsGet(NS + 'ddb.solo.save.v1')); if (d && !d.match && !d.run && d.st) sd.restore(); } catch (e) { /* not one to continue */ } }
        frontPanel = null;
        sd.render();
      });
    },
    unmount() { teardown(); T = null; },
  };
  root.DigDigBoomLook = Look;
})(typeof window !== 'undefined' ? window : globalThis);
