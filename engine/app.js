/* =====================================================================
   TL APP: TL.run(Game, options) is the whole page for a game built on the engine (SPEC 3.5):
   the new-game screen, the table, the one menu, computer players, timers, the pass-the-iPad screen, tips, the end
   screen, auto-save after every move (resumed on load), and Undo, online play and watching through TL.attach
   (table.js), so a game gets all of them by being defined.
     TL.run(Game, { el: document.body, home: '../index.html', theme })
   What a game may add to its definition for the screen (all optional):
     title, tagline, art (an SVG string), theme, help, tips: { id: text }, tokens: { type: { label, colour } }
     tipsFor(s, mv, seat) -> [tip ids]       the first-time tips this move brings up
     banner(view, seat, info) -> text        the line at the top ("Your turn: draw a card")
     resultText(s, names) -> { title, lines } the end screen
     sounds: { move: 'draw' }                the sound a move makes (otherwise mv.ui.sound, then 'place'); spec/sound.md
     realtime: true                          time runs (TL.advance every tick); showTimer: 'name' shows a timer
     undo: { move(s, seat) -> move | null, why(s, seat) }
                                             the game's own Undo (one player's step back, the rest of the game going on): move gives
                                             the game's undo move (anytime), or null when there is nothing to take back; seat null
                                             means several people at one screen (take back the last step made here)
     hidden: false                           nothing is secret, so no pass-the-iPad screen between people
     soundBook: m => ({ name: sound })       the game's own sounds, made of the engine's materials (engine/sound.js), added when the page starts
     soundFor(before, after, mv, seat)       the sounds a move makes from what it did: a name, { name, rate, after ms, far },
                                             a list of them, or null for none
     fxFor(before, after, mv, seat)          effects over the table (tabletop.fx): ['shake', { kind: 'flash', zone }]
     levels: [{ id, name, blurb }]           the game's own names for its computer levels (shell.js)
     settings: [rows]                        its rows on the Settings screen, in its own order (settings.js)
     resets: [parts]                         what Reset game data can delete, in plain words (saves.js)
     reload: 'table'                         a page that was loaded again while its game was on the table (iPad Safari does that by itself to a page
                                             left in the background) goes straight back to the table; opened afresh it shows the main menu,
                                             where Continue waits. Without it, always the main menu
     undoRow: false                          the menu's rows have no Undo (the game has none, or has its own there)
     undo: false                             no Undo at all in this game: no row, and no Ctrl+Z either
     saves: 'many'                           as many saved games as its player likes (files.js); without it, one game in progress.
                                             saveInfo(state, players) -> { title, note, picture (an <svg> or an image address) } for the
                                             list the engine draws; slotsWere: { n, at(k) }: the save slots it had before (files.js)
     importSave: { key, convert(text) }      a save this game kept before it was built on the engine (store key `key`, or
                                             a list of keys: the first one found):
                                             convert gives { players, state }; it is carried over once, the first time
                                             the page opens with no engine save. With many saves, every key
                                             of the list is one, and each comes over
   A legal move with ui.auto (milliseconds) is made by the table itself after that pause, unless something else happened
   first (a boom that clears itself); with ui.guard, a touch in the first moments after it appears is ignored (tabletop.js).
   botWait(state, seat, level) -> ms       how long a computer player takes over its next move (without it: modules/bots.js decides); botLeast(state, seat, level, fast) -> ms:
                                           no touch makes it move sooner than this, for what has to be seen first (fast: 1, or how many times as fast its
                                           turn already goes, and so what flies on the table: scene.js, rush)
   endWait(state) -> ms                    from the last move to the end screen (700), for a game whose pieces are still on their way
   Play again hands the finished game's result to the next game's setup as o.previous (a rematch's seating order).
     rematch: true                           a new game from the main menu gets o.previous too, when it is played by the same players in
                                             the same seats as the last game that was finished (a computer at another level is still the
                                             same one). Kept on the device under `last`
   variants: [{ id, label, note }]: other ways to play, switched on and off on the Settings screen (settings.js); reaches setup as o.options[id].
   A row on the Settings screen marked option: 'name' reaches setup as o.options.name, read afresh for every new game (settings.js).
   A move can ask for typed input first: ui: { button: 'Answer', prompt: { kind: 'text', title }, arg: 'answer' }.
     logText(mv, seat, names, before, after) -> text   the game log's line for a move (default: the player's name and
                                             the move's label); a move's own { say } is used when it gives one
   Every save keeps the game's record (seed, options and steps), so the menu has a bug report: the record and the
   build, to copy and send.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const TICK = 100;

  // did going from state a to state b show a player something hidden from them? (then fair-play Undo stops there, unless the game says otherwise: undoStops)
  function revealed(a, b, seats) {
    if (!a || !b) return false;
    if ((a.lastRoll && a.lastRoll.n) !== (b.lastRoll && b.lastRoll.n)) return true;
    if ((a.showing && a.showing.n) !== (b.showing && b.showing.n) && b.showing) return true;        // cards were shown
    if (!b.zones || !TL.zones) return false;
    for (const z of Object.values(b.zones)) for (const p of z.items) {
      for (let k = 0; k < seats; k++) if (TL.zones.visible(b, p, k) && !(a.zones && TL.zones.where(a, p) && TL.zones.visible(a, p, k))) return true;
    }
    return false;
  }

  function run(G, o = {}) {
    const doc = root.document, el = o.el || doc.body;
    const store = o.store || TL.store(G.id);
    TL.running = TL.profiles.space(G.id); TL.home = o.home === undefined ? '../index.html' : o.home;          // (the game this page is, and whose: a reset made on another device stops it, saves.js)
    const build = (doc.querySelector('meta[name=build]') || {}).content || '';
    el.style.position = el.style.position || 'fixed'; if (el === doc.body) { el.style.inset = '0'; el.style.margin = '0'; el.style.overflow = 'hidden'; el.style.background = '#0d0a14'; if (TL.full) TL.full.watch(el); }
    // where this game's saves are: one entry ('game'), or a file each (G.saves 'many': files.js). fileId: the one on the table
    const files = G.saves === 'many' ? TL.files(G, store) : null; let fileId = null;
    const visiting = () => { const S = TL.table && TL.table.state && TL.table.state.session; return !!S && S.role !== 'host'; };
    let theirs = false;          // the game on the table is someone else's, played online: it never goes over one of yours
    const saveName = () => (theirs ? 'visit' : files ? (fileId ? files.key(fileId) : null) : 'game');
    const openFile = id => { fileId = id; TL.openFile = id; };
    store.del('visit');
    { const x = store.json('stash'); if (x && x.keys) { const own = x.keys[store.key('game')] || x.text; if (own) store.set('game', own); else store.del('game'); } store.del('stash'); }          // (until 2026-12-25 a guest's own game waited here while theirs stood in its place)
    TL.elsewhere = n => { const m = /^file:([^:]+):/.exec(n); return !!m && m[1] !== fileId; };          // (sync/client.js: what need not wait for a reload)
    const savedText = id => (files ? files.text(id || (files.latest() || {}).id) : store.get('game'));
    let save = null, state = null, screen = 'start', passive = false, shownEnd = null, lastSaved = 0, coverFor = null;
    const drivers = {};
    const players = () => (save ? save.players : []);
    const nSeats = () => players().length;
    const humans = () => players().map((p, i) => (p.kind === 'human' ? i : -1)).filter(i => i >= 0);
    const names = () => players().map(p => p.name);
    const atOnce = () => (typeof G.atOnce === 'function' ? !!state && !!G.atOnce(state) : !!G.atOnce);          // (several people act at the same moment: core.js)
    const rng = TL.random({ rng: TL.seedFrom(Date.now()) });

    if (G.soundBook && TL.sound) TL.sound.book(G.soundBook);
    const shell = TL.shell.create(el, { game: G, store, home: o.home === undefined ? '../index.html' : o.home, build, onMenu: () => openMenu() });
    // the table is the engine's (tabletop.js), in its own layout or in the game's (G.table, scene.js). OWN: what that layout says about itself.
    const Table = TL.tabletop, OWN = G.table || null;
    const ownOpts = () => (OWN ? { busy: () => shell.busy(), onMenu: id => openMenu(typeof id === 'string' ? id : undefined), onSettings: () => openSettings(), onHurry: () => hurry(), onUrge: () => urge(), onFast: x => { haste = x; if (x > 1) for (const d of Object.values(drivers)) d.faster(x); }, onRelease: () => tick(), onAgain: a => newGame(players(), { options: (splitOn() && a && a.options) || (save && save.opts && save.opts.options), level: save && save.opts && save.opts.level, split: save && save.split }), onHome: () => toStart(), onPlay: (mv, seat) => playNow(mv, seat) } : {});
    // a move made at once, its answer straight back (a game's own screen that goes on with what the move did: api.play)
    function playNow(mv, from) {
      if (!state || !mayMove() || coverFor !== null || screen !== 'table') return { ok: false, error: 'not now' };
      if (from !== undefined && from !== null && !mineSeats().includes(from)) return { ok: false, error: 'not your seat' };          // (a screen plays only for the seats at it)
      const seat = from !== undefined && from !== null ? from : viewer();
      if ((G.realtime || G.atOnce) && TL.relay) TL.relay({ seat, mv: TL.recordMove(mv) });
      const r = TL.apply(G, state, seat, mv);
      if (!r.ok) return { ok: false, error: r.error };
      commit(r, mv, seat);
      return { ok: true, out: r.out };
    }
    const ownTips = !!(OWN && OWN.tips === false);          // (a game's own screen gives its own first-time notes)
    const table = Table.create(el, Object.assign({ game: G, theme: o.theme, onMove: tryMove, toast: t => shell.toast(t) }, ownOpts()));
    // Face to face: two to four people share one iPad, each with their own side of the screen (the far side turned to
    // face them), all able to act at once. Chosen on the new-game screen (save.split); no pass-the-iPad covers.
    let panes = [];
    const splitBox = doc.createElement('div'); splitBox.className = 'tl-split'; splitBox.style.display = 'none'; el.appendChild(splitBox);
    if (!doc.getElementById('tl-split-css')) { const c = doc.createElement('style'); c.id = 'tl-split-css'; c.textContent = '.tl-split { position: absolute; inset: 0; display: grid; gap: 4px; background: #000; } .tl-split[data-n="2"] { grid-template-rows: 1fr 1fr; } .tl-split[data-n="3"], .tl-split[data-n="4"] { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; } .tl-pane { position: relative; overflow: hidden; } .tl-pane.turned { transform: rotate(180deg); }'; doc.head.appendChild(c); }
    // face to face also works online: this device's own seats share its screen
    const splitOn = () => !!(save && save.split && mineSeats().length >= 2) && !(OWN && OWN.split === false);          // (a game's own screen may draw everyone at it itself)
    function buildPanes() {
      for (const p of panes) p.table.destroy(); panes = []; splitBox.innerHTML = '';
      if (!splitOn()) { splitBox.style.display = 'none'; shell.setSplit(false); return; }
      const seats = mineSeats(); splitBox.dataset.n = seats.length; shell.setSplit(true);
      // the far half (or the top row) is turned to face the people across the table
      const turned = i => (seats.length === 2 ? i === 0 : i < 2);
      seats.forEach((seat, i) => {
        const P = doc.createElement('div'); P.className = 'tl-pane' + (turned(i) ? ' turned' : ''); splitBox.appendChild(P);
        panes.push({ seat, el: P, table: Table.create(P, Object.assign({ game: G, theme: o.theme, turned: turned(i), onMove: mv => tryMove(mv, seat), toast: t => shell.toast(t) }, ownOpts(), OWN ? { onPlay: (mv, s) => playNow(mv, s !== undefined && s !== null ? s : seat) } : {})) });
      });
    }
    el.appendChild(shell.el);                // the shell sits over the table
    // other languages (engine/lang.js), always the device's own, with no setting (Patrick, 2026-12-26): the game's own words, then the whole page kept translated as it changes
    if (TL.lang) { for (const [c, words] of Object.entries(G.strings || {})) TL.lang.add(c, words); TL.lang.use('auto'); TL.lang.watch(el); }
    table.el.style.display = 'none';

    // ---- which seat this screen shows ----
    function mineSeats() {
      const S = TL.table && TL.table.state && TL.table.state.session;
      if (S) return S.role === 'watcher' ? [] : S.seats.slice();
      return humans();
    }
    // a guest playing together online follows the host's game (passive: no computer players, clock or moves the table
    // makes by itself run here) but still makes their own seats' moves
    const guest = () => { const S = TL.table && TL.table.state && TL.table.state.session; return !!(S && S.role === 'guest'); };
    const mayMove = () => !passive || guest();
    // whose Undo this screen's is: the seat at the screen, or (several people at one screen, face to face) null: the game takes back the last step taken here
    const undoSeat = () => (splitOn() ? null : viewer());
    function viewer() {
      if (!state) return -1;
      const S = TL.table && TL.table.state && TL.table.state.session;
      if (S && S.role === 'watcher') return S.share && S.seats && S.seats.length ? S.seats[0] : -1;
      const mine = mineSeats(), act = TL.active(G, state);
      const now = act.filter(i => mine.includes(i));
      if (now.length) return now[0];
      if (save && save.seen !== undefined && mine.includes(save.seen)) return save.seen;
      return mine.length ? mine[0] : -1;
    }
    const needsCover = v => !splitOn() && G.hidden !== false && !(TL.table && TL.table.state && TL.table.state.session) && humans().length > 1 && v >= 0 && save.seen !== v && !G.isOver(state);

    // ---- saving ----
    function write(force) {
      if (!save) return;
      save.state = G.encode(state);
      const now = Date.now();
      if (!force && G.realtime && now - lastSaved < 1000) return;
      lastSaved = now; save.at = now;
      const name = saveName(); if (name) store.set(name, JSON.stringify(TL.pack.steps(save)));
    }
    // Can this saved game be played with the rules as they are now? { ok, x (the save), state }, or { broken: 'rules' | 'newer' }.
    // A rule change that leaves a save working says nothing; the player is told only when it can't go on (Patrick, 2026-12-25).
    // Broken means: made under another `version` of the game, or it no longer opens (its view, whose turn, their moves).
    function readSave(text) {
      let x = null; try { x = JSON.parse(text); } catch (e) { return {}; }
      if (!x || x.app !== 1 || !x.players) return {};
      if (x.version !== G.version) return { x, broken: x.version > G.version ? 'newer' : 'rules' };
      try {
        const st = G.decode(JSON.parse(JSON.stringify(x.state)));
        if (!G.isOver(st)) for (const i of TL.active(G, st)) { TL.view(G, st, i); TL.legalMoves(G, st, i); }
        return { ok: true, x, state: st };
      } catch (e) { return { x, broken: 'rules', why: e }; }
    }
    if (files) files.reader = readSave;
    function load(text) { const r = readSave(text); if (!r.ok) return false; save = r.x; state = r.state; theirs = visiting(); if (files && !theirs) openFile(files.idOf(save)); return true; }
    // a saved game that can't go on: say so, once each time the page is opened, until a new game takes its place
    const toldOf = {};
    function tellBroken(id) {
      const text = files ? (id ? files.text(id) : null) : store.get('game'); if (!text) return; const r = readSave(text); if (!r.broken || toldOf[r.x.game]) return; toldOf[r.x.game] = true;
      if (r.broken === 'newer') trouble.card({ title: 'This game needs the newest version', text: 'It was played on a device with a newer version of ' + (G.title || 'the game') + '. Connect to the internet and reload to go on with it.', buttons: [{ label: 'Reload', go: true, run: () => root.location.reload() }, { label: 'Not now' }] });
      else trouble.card({ title: 'The rules changed', text: (G.title || 'This game') + ' was updated since you started your saved game, and that game can\u2019t go on under the new rules. Start a new game.', buttons: [{ label: 'OK', go: true }] });
    }
    // did the rules change under the game in progress? Its own moves, played again from the start, don't lead to it any more.
    function rulesChanged() {
      if (!save || !save.steps || (save.build && save.build === build)) return false;
      try { return JSON.stringify(G.encode(TL.replay(G, record()))) !== JSON.stringify(G.encode(state)); } catch (e) { return true; }
    }
    const report = e => (e ? 'ERROR ' + TL.trouble.describe(e) + '\n\n' : '') + JSON.stringify({ game: G.id, version: G.version, build, started: (save && save.build) || '', screen: (root.innerWidth || 0) + 'x' + (root.innerHeight || 0), device: (root.navigator && root.navigator.userAgent) || '', at: new Date().toISOString(), players: players().map(p => ({ kind: p.kind, level: p.level })), record: save && save.steps ? record() : null });
    const trouble = TL.trouble ? TL.trouble.watch({ name: G.title, report, copy: (a, b, c) => shell.copyBox(a, b, c).then(resume), changed: rulesChanged, onNew: () => toStart(), reload: () => root.location.reload() }) : { card() {}, show() {}, close() {} };

    // ---- drawing ----
    function frame(only) {
      const v = only !== undefined ? only : viewer(), act = TL.active(G, state), covered = coverFor !== null;
      const seeAs = covered ? -1 : v;
      const mayAct = mayMove() && !covered && seeAs >= 0 && (act.includes(seeAs) || G.anytimeUI);
      let moves = mayAct ? TL.legalMoves(G, state, seeAs) : [];
      if (lesson && humans().includes(seeAs)) moves = moves.filter(m => lessonAllows(m));
      const bots = {}; players().forEach((p, i) => { if (p.kind === 'bot') bots[i] = p.level; });
      const view = TL.view(G, state, seeAs);
      let banner = '';
      if (G.banner) banner = G.banner(view, seeAs, { names: names(), active: act });
      else if (G.isOver(state)) banner = 'Game over';
      else if (nSeats() > 1) banner = act.includes(seeAs) ? (humans().length > 1 ? names()[seeAs] + ': your turn' : 'Your turn') : act.length === 1 ? names()[act[0]] + (bots[act[0]] ? ' is thinking…' : '\u2019s turn') : '';
      const timer = G.showTimer && TL.timeLeft(state, G.showTimer) !== null ? { left: TL.timeLeft(state, G.showTimer) } : null;
      // own: the one seat this screen is for, when the other people play on their own devices (online), else -1. A look that
      // has its own pass-the-iPad covers and hand-offs drops them then: this device is one player's, and sees as that player.
      const S = TL.table && TL.table.state && TL.table.state.session, mineNow = mineSeats(), own = S && S.role !== 'watcher' && mineNow.length === 1 && nSeats() > 1 ? mineNow[0] : -1;
      return { coach: !!lesson && moves.length > 0, view, viewer: seeAs, mine: mineNow, own, seats: nSeats(), names: names(), colours: G.seats.colours, active: act, over: G.isOver(state), moves, banner, bots, timer, playing: save ? save.game : undefined, n: save ? ((save.past || []).length * (TL.pack ? TL.pack.BLOCK : 0)) + (save.steps || []).length : 0 };
    }
    function render() {
      if (medals) medals.look();
      if (screen !== 'table' || !state) return;
      if (splitOn()) { if (panes.length !== mineSeats().length) buildPanes(); table.el.style.display = 'none'; splitBox.style.display = ''; for (const p of panes) p.table.render(frame(p.seat)); return; }
      if (panes.length) buildPanes();
      splitBox.style.display = 'none';
      table.render(frame());
    }
    // ---- bug reports ----
    const record = () => ({ seed: save.seed, seats: nSeats(), opts: save.opts, steps: allSteps() });
    const allSteps = () => TL.pack.whole(save).steps;          // (the oldest are packed: pack.js)
    function bugReport() {
      shell.copyBox('Report a problem', report(trouble.last), 'This holds the game from the start (its seed and every move), so the problem can be played again exactly. Copy it and send it with a sentence about what went wrong.').then(resume);
    }

    // ---- achievements (achievements.js: which; medals.js: how they are shown) ----
    let ending = false;          // (the engine's own end screen is open)
    const showGoals = ids => { for (const d of Object.values(drivers)) d.pause(); return shell.achievements(ids).then(resume); };
    const medals = TL.medals && TL.achievements ? TL.medals.create(el, { game: G, home: TL.home || '../../index.html', open: showGoals,
      where: () => (screen !== 'table' ? 'front' : state && (G.isOver(state) || (table.ended && table.ended())) ? 'end' : 'table'),
      busy: () => (shell.busy() && !ending) || coverFor !== null || (screen === 'table' && !!table.telling && (table.telling() || (!!state && G.isOver(state) && !!OWN && !!OWN.won && !table.won()))) }) : null;          // (over, and its table has not said yet who won)
    const during = () => { if (!camp || !camp.during || passive) return; const r = camp.during(state); if (r && r.beat) { if (!C) openCampaign(); C.apply(r, camp); } };
    function goals() {
      during();
      if (!medals || !state) return; const seats = mineSeats(); if (!seats.length) return;
      const over = G.isOver(state), r = (over && G.result(state)) || {};
      medals.add(TL.achievements.check(G.id, state, { seats, over, result: r, winners: [].concat(r.winner !== undefined ? r.winner : r.winners || []), level: save.opts && save.opts.level, options: (save.opts && save.opts.options) || {}, players: players(), progress: C ? C.data : null, memo: save.memo }));
    }
    // the notes a game's achievements take of the game so far (achievements.js, watch): in the save, so Undo and online play have them as they were
    function noted(before, mv, seat) { if (medals && TL.achievements.watching(G.id)) save.memo = TL.achievements.watch(G.id, save.memo || { late: true }, state, before, { move: mv.move, args: mv.args || {}, seat, level: save.opts && save.opts.level, options: (save.opts && save.opts.options) || {}, players: players() }); }
    // what counts over all games (a goal with only a `before`) is often written down by the table after the move, once its film is over: asked again then
    let asking = false; const counts = !!medals && TL.achievements.counts(G.id);
    if (counts && TL.watchStorage) TL.watchStorage(k => { if (asking || k.indexOf(store.prefix) !== 0) return; asking = true; setTimeout(() => { asking = false; if (state && screen === 'table') goals(); }, 50); });
    // what this profile had reached before there were achievements for it: told on the main menu
    function goalsBefore() { if (medals && !visiting() && TL.achievements.settled()) medals.add(TL.achievements.before(G.id, store)); }
    if (medals && root.TLSync && root.TLSync.onChange) root.TLSync.onChange(() => { if (screen !== 'table') goalsBefore(); });          // (the other devices' have come in)

    // ---- moves ----
    async function tryMove(mv, from) {
      if (!mayMove() || coverFor !== null) return;
      const seat = from !== undefined ? from : viewer();
      if ((G.realtime || G.atOnce) && TL.relay) TL.relay({ seat, mv: TL.recordMove(mv) });          // a guest's move in a game on its own clock goes to the host's game too (done there on the game as it stands)
      if (mv.ui && mv.ui.prompt) {
        const pane = panes.find(p => p.seat === seat); shell.facing(!!(pane && pane.el.classList.contains('turned')));
        const ans = await shell.prompt(mv.ui.prompt); shell.facing(false); if (ans === null || ans === undefined) return;
        mv = Object.assign({}, mv, { args: Object.assign({}, mv.args, { [mv.ui.arg || 'value']: ans }) });
      }
      const r = TL.apply(G, state, seat, mv);
      if (!r.ok) { shell.toast(r.error); if (TL.sound) TL.sound.play('error'); return; }
      commit(r, mv, seat);
    }
    function logLine(mv, seat, before, after, out) {
      if (out && typeof out === 'object' && out.say) return out.say;
      if (G.logText) { try { const t = G.logText(mv, seat, names(), before, after); if (t) return t; } catch (e) { /* a log line never stops play */ } }
      const what = String((mv.ui && mv.ui.label) || (mv.ui && mv.ui.button) || G.describe(mv)).replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
      return (names()[seat] || 'Player') + ': ' + what.charAt(0).toUpperCase() + what.slice(1);
    }
    // what a move sounds like: from across the table when somebody else made it, and one note when that made it your turn
    function heard(before, mv, seat) {
      if (!TL.sound || !TL.sound.enabled()) return;
      const mine = mineSeats(), far = mine.length > 0 && !mine.includes(seat), up = s => TL.active(G, s).some(i => mine.includes(i));
      if (!(OWN && OWN.sounds === false)) {          // (its table makes the sounds of its moves itself)
        const snd = G.soundFor ? G.soundFor(before, state, mv, seat) : undefined;
        for (const x of [].concat(snd === undefined ? (mv.ui && mv.ui.sound) || (G.sounds || {})[mv.move] || 'place' : snd || [])) { const one = typeof x === 'string' ? { name: x } : x; TL.sound.play(one.name, Object.assign({ far }, one)); }
      }
      if (far && nSeats() > 1 && !atOnce() && !G.realtime && !(OWN && OWN.turnSound === false) && !G.isOver(state) && up(state) && !up(before)) TL.sound.play('turn', { after: 260 });
    }
    function commit(r, mv, seat) {
      const before = state;
      state = r.state; save.seen = humans().includes(seat) ? seat : save.seen; noted(before, mv, seat);
      if (save.steps) { save.steps.push({ seat, move: TL.recordMove(mv) }); save.log.push(logLine(mv, seat, before, state, r.out)); }
      heard(before, mv, seat);
      if (G.fxFor) { const f = G.fxFor(before, state, mv, seat); if (f && (!Array.isArray(f) || f.length)) setTimeout(() => { if (panes.length) panes.forEach(p => p.table.fx(f)); else table.fx(f); }, 0); }
      if (r.out && typeof r.out === 'object' && r.out.say) shell.toast(r.out.say);
      if (G.tipsFor && !ownTips) for (const id of G.tipsFor(state, mv, seat) || []) if (shell.tip(id)) break;
      if (lesson && humans().includes(seat) && lessonStep() && lessonStep().move && lessonAllows(mv)) { lesson.i++; setTimeout(showLesson, 300); }
      write(true);
      after(); goals();
    }
    function after() {
      if (screen !== 'table') return;
      const v = viewer();
      if (needsCover(v) && coverFor !== v) {
        coverFor = v; render();
        (table.cover ? table.cover(names()[v], v) : shell.cover(names()[v], G.coverText)).then(() => { coverFor = null; save.seen = v; write(true); render(); tick(); });
        return;
      }
      render();
      if (G.isOver(state)) return finish();
      tick();
      autoMoves();
    }
    // a move the table makes by itself after a short pause (ui.auto), unless something else happens first
    let autoT = null;
    function autoMoves() {
      clearTimeout(autoT); autoT = null;
      if (screen !== 'table' || passive || !state || G.isOver(state) || coverFor !== null) return;
      if (OWN && OWN.autoMoves === false) return;          // (the game's own screen makes them when its films end)
      for (const i of TL.active(G, state)) {
        const mv = TL.legalMoves(G, state, i).find(m => m.ui && m.ui.auto);
        if (!mv) continue;
        const was = state;
        autoT = setTimeout(() => {
          autoT = null;
          if (state !== was || passive || screen !== 'table') return;
          if (shell.busy() || (table.reading && table.reading())) { autoMoves(); return; }
          const r = TL.apply(G, state, i, mv); if (r.ok) commit(r, mv, i);
        }, mv.ui.auto);
        return;
      }
    }
    // your record against each rival (modules/rivals.js): only one person here against the computer, in a game of their own
    // (a game that was already left, its rival's seat handed to a person, stays the loss it was: save.left)
    const against = (sv = save, st = state) => { const P = sv ? sv.players : [], H = P.map((p, i) => (p.kind === 'human' ? i : -1)).filter(i => i >= 0), bots = {}; P.forEach((p, i) => { if (p.kind === 'bot') bots[i] = p.level; }); return G.rivals && st && !sv.left && !passive && !visiting() && H.length === 1 && P.length > 1 && Object.keys(bots).length === P.length - 1 ? { seat: H[0], bots, names: P.map(p => p.name) } : null; };
    const keepRecord = () => { const A = against(), r = A && (G.result(state) || {}); if (A) G.rivals.keep(store, state, Object.assign({ game: save.game, winners: [].concat(r.winner !== undefined ? r.winner : r.winners || []).filter(i => i !== null), view: TL.view(G, state, A.seat) }, A)); };
    // the game against a rival that is not finished, at the table or kept from before, where leaving one is a loss (a game's rivals say so: forfeit). "Any way to bypass finishing and potentially losing
    // a game counts, and should give the player a warning that it will count" (Patrick, January 2, 2027): whatever puts another game in its place, or takes the rival out of it, asks with leaving() and then counts it with leave()
    const unfinished = () => {
      if (!G.rivals || !G.rivals.forfeit || files || visiting()) return null;
      const r = screen === 'table' && !theirs && save && state ? { x: save, state } : readSave(store.get('game')), A = r.state && !G.isOver(r.state) ? against(r.x, r.state) : null;
      return A ? { x: r.x, state: r.state, A } : null;
    };
    const leave = () => { const L = unfinished(); if (L) G.rivals.leave(store, L.state, Object.assign({ game: L.x.game, view: TL.view(G, L.state, L.A.seat) }, L.A)); return !!L; };
    const leaving = (q = {}) => {
      const L = unfinished(); if (!L) return Promise.resolve(true);
      const who = L.A.names.filter((_, i) => i !== L.A.seat).join(' and '), streak = G.rivals.running(store, L.state, L.A.bots, L.A.names) > 0;
      return shell.ask({ title: 'Are you sure?', text: (q.now ? '' : `Your game against ${who} isn\u2019t finished. `) + (streak ? 'This will end your streak.' : 'This will count as a loss.'), yes: q.yes || 'Start a new game', no: 'Keep playing' });
    };
    function finish() {
      const key = save.game + ':' + JSON.stringify(G.result(state));
      if (shownEnd === key || passive) return;
      shownEnd = key;
      for (const d of Object.values(drivers)) d.cancel();
      keepRecord();
      const R = G.resultText ? G.resultText(state, names()) : defaultResult();
      const ownEnd = !!(OWN && (OWN.endSounds === false || OWN.won));          // (a table that holds the party has its sound with it: scene.js)
      if (C && G.campaignResult) { const news = C.apply(G.campaignResult(state, { level: save.opts && save.opts.level, progress: save.opts && save.opts.progress }) || {}, camp); if (news.length) { R.lines = (R.lines || []).concat(news); R.news = news; if (TL.sound && !ownEnd) setTimeout(() => TL.sound.play('win'), 900); } }
      if (!R.scores && state.summary) R.scores = { rows: state.summary.rows.map(r => ({ name: names()[r.seat] || 'Player ' + (r.seat + 1), lines: r.lines, total: r.total })) };
      const openSum = el.querySelector('.tt-summary'); if (openSum) openSum.remove();
      const mineWon = (() => { const res = G.result(state) || {}; const w = [].concat(res.winner !== undefined ? res.winner : res.winners || []); return w.some(i => humans().includes(i)); })();
      if (TL.sound && !ownEnd) TL.sound.play(mineWon || humans().length !== 1 ? 'win' : 'lose');
      const previous = G.result(state);
      if (G.rematch && !visiting()) store.setJSON('last', { who: sameSeats(players()), previous });
      const lvDone = camp && save.opts && save.opts.level ? (camp.levels || []).find(l => l.id === save.opts.level) : null, beat = R.news && R.news.some(x => / beaten$/.test(x)) && lvDone && lvDone.story && lvDone.story.after;
      setTimeout(() => (beat ? shell.story(lvDone.story.after, { title: lvDone.name, art: lvDone.story.art, last: 'OK' }) : Promise.resolve()).then(() => (table.end && G.table.end !== false ? (r, x) => table.end(R, x) : () => { ending = true; return shell.end(R).then(a => { ending = false; return a; }); })(R, { result: G.result(state), names: names(), news: R.news || [], level: save.opts && save.opts.level, options: save.opts && save.opts.options, campaign: C, camp, players: players(), sound: (n, x) => TL.sound && TL.sound.play(n, x) })).then(a => { if (a === 'again') newGame(players(), { previous, options: save.opts && save.opts.options, level: save.opts && save.opts.level, split: save.split }); else if (a === 'home') toStart(); else if (a && a.action === 'new') newGame(a.players || players(), { previous, options: a.options, level: a.level, split: save.split }); }), G.endWait ? G.endWait(state) : 700);
    }
    function defaultResult() {
      const r = G.result(state) || {}, w = [].concat(r.winner !== undefined ? r.winner : r.winners || []);
      if (!w.length) return { title: 'Game over', lines: r.text ? [r.text] : [] };
      return { title: w.length === 1 ? (humans().length === 1 && w[0] === humans()[0] ? 'You win!' : names()[w[0]] + ' wins!') : 'A tie: ' + w.map(i => names()[i]).join(' and '), lines: r.text ? [r.text] : [] };
    }

    // ---- computer players ----
    let haste = 1;          // (a touch made another player's turn go faster: scene.js, rush)
    let held = null;          // a computer player's move that a game's own screen holds until a tap (pauseBefore)
    function tick() {
      if (screen !== 'table' || passive || !state || G.isOver(state) || coverFor !== null) return;
      if (table.holding && table.holding()) return;          // (a game's own screen holds the next computer player until a tap)
      if (held) { const h = held; held = null; if (h.state === state && TL.active(G, state).includes(h.seat)) { const r = TL.apply(G, state, h.seat, h.mv); if (r.ok) { commit(r, h.mv, h.seat); return; } } }          // the move it held, made now
      const act = TL.active(G, state);
      const botSeats = act.filter(i => players()[i] && players()[i].kind === 'bot');
      for (const i of botSeats) {
        const d = drivers[i] || (drivers[i] = new TL.bots.Driver());
        if (d.busy) continue;
        const aloud = G.botSays && G.botSays(state, i, players()[i].level); if (aloud && table.muse) table.muse(i, aloud);          // (what a rival says while it thinks: says.think)
        d.schedule(() => {
          if (shell.busy() || (table.reading && table.reading())) { setTimeout(tick, 400); return; }
          if (screen !== 'table' || passive || G.isOver(state) || !TL.active(G, state).includes(i)) { tick(); return; }
          const mv = TL.bots.choose(G, state, i, players()[i].level, rng);
          if (!mv) return;
          if (table.pauseBefore && table.pauseBefore(mv, i)) { held = { seat: i, mv, state }; render(); return; }          // the screen holds this move until a tap
          const r = TL.apply(G, state, i, mv);
          if (r.ok) commit(r, mv, i);
        }, players()[i].level, G.botWait ? G.botWait(state, i, players()[i].level) : undefined, G.botLeast ? G.botLeast(state, i, players()[i].level, haste) : 300, haste);
        if (!G.realtime) break;                   // one computer at a time in a turn-based game
      }
    }
    // a tap while a computer player is moving finishes its turn at once (a game's own screen asks for it: api.hurry)
    function hurry() {
      if (screen !== 'table' || passive || !state) return;
      const first = TL.active(G, state).find(i => players()[i] && players()[i].kind === 'bot'); if (first === undefined) return;
      for (const d of Object.values(drivers)) d.cancel();
      for (let n = 0; n < 500 && !G.isOver(state); n++) {
        if (!TL.active(G, state).includes(first)) break;
        const mv = TL.bots.choose(G, state, first, players()[first].level, rng); if (!mv) break;
        if (table.pauseBefore && table.pauseBefore(mv, first)) { held = { seat: first, mv, state }; break; }          // (as far as the screen lets it go)
        const r = TL.apply(G, state, first, mv); if (!r.ok) break;
        const before = state; state = r.state; noted(before, mv, first);
        if (save.steps) { save.steps.push({ seat: first, move: TL.recordMove(mv) }); save.log.push(logLine(mv, first, before, state, r.out)); }
      }
      write(true); after(); goals();
    }
    // a tap on nothing while only computer players have something to do: the one that is thinking moves now
    function urge() {
      if (screen !== 'table' || passive || !state || G.realtime || coverFor !== null || shell.busy()) return;
      const act = TL.active(G, state); if (act.some(i => !players()[i] || players()[i].kind !== 'bot')) return;
      for (const i of act) if (drivers[i] && drivers[i].now()) return;
    }
    // ---- time ----
    let clock = null, lastT = 0;
    function startClock() {
      if (!G.realtime && !G.timers) return;
      stopClock(); lastT = Date.now();
      clock = setInterval(() => {
        const t = Date.now(), dt = t - lastT; lastT = t;
        if (screen !== 'table' || shell.busy() || passive || coverFor !== null || G.isOver(state)) return;
        if (table.paused && table.paused()) return;          // (a game's own screen has the game standing still: paused)
        if (!G.realtime && !Object.keys(state.timers || {}).length) return;
        const before = JSON.stringify(state.timers || {});
        state = TL.advance(G, state, dt);
        if (save.steps) { const last = save.steps[save.steps.length - 1]; if (last && last.time !== undefined) last.time += dt; else save.steps.push({ time: dt }); }
        write(false);
        if (G.realtime || JSON.stringify(state.timers || {}) !== before || G.showTimer) { render(); if (G.isOver(state)) finish(); else tick(); }
      }, TICK);
    }
    function stopClock() { if (clock) clearInterval(clock); clock = null; }

    // ---- screens ----
    // ---- Learn by playing (game.tutorial): a guided first game ----
    //   game.tutorial = { players: [{ kind, level, name }], seed, steps: [{ say, move?: 'name', args?: { … }, when?(s) }] }
    //   A step with a move lets only that move be made (the table lights it), then the next step shows; a step with
    //   only words waits for Next. The other seats play as computers. When the steps run out the game goes on freely.
    let lesson = null;
    const lessonStep = () => (lesson ? G.tutorial.steps[lesson.i] : null);
    function lessonAllows(m) {
      const st = lessonStep(); if (!st) return true;
      if (!st.move) return false;
      if ((Array.isArray(st.move) ? !st.move.includes(m.move) : st.move !== m.move)) return false;
      return !st.args || Object.entries(st.args).every(([k, v]) => JSON.stringify((m.args || {})[k]) === JSON.stringify(v));
    }
    function showLesson() {
      if (!lesson) return;
      const st = lessonStep();
      if (!st) { lesson = null; shell.coach(G.tutorial.done || 'That\u2019s the game. Play on as you like, or start a new game from the menu.', { next: 'Play on' }).then(() => shell.coach(null)); render(); tick(); return; }
      shell.coach(st.say, { next: !st.move, title: 'Step ' + (lesson.i + 1) + ' of ' + G.tutorial.steps.length }).then(a => {
        if (a === 'stop') { lesson = null; render(); tick(); return; }
        if (a === 'next' && !lessonStep().move) { lesson.i++; showLesson(); }
      });
      render();
    }
    function startLesson() {
      const T = G.tutorial, list = T.players || [{ kind: 'human', level: 'medium', name: 'You' }].concat([...Array(Math.max(0, (G.seats.min || 1) - 1))].map((_, i) => ({ kind: 'bot', level: 'easy', name: 'Computer ' + (i + 2) })));
      newGame(list, { seed: T.seed });
      lesson = { i: 0 }; showLesson();
    }
    // rematch: who sat where, and what the last game between these same players came to
    const sameSeats = list => list.map(p => (p.kind === 'bot' ? 'bot' : 'human') + ':' + (p.name || '')).join('|');
    const lastResult = list => { const x = G.rematch ? store.json('last') : null; return x && x.who === sameSeats(list) ? x.previous : null; };
    function newGame(list, extra = {}) {
      lesson = null; shell.coach(null); leave();
      const previous = extra.previous || (extra.seed ? null : lastResult(list)), fromSettings = TL.settings.options(G, store);
      const seed = extra.seed || Math.floor(rng.next() * 2147483646) + 1;
      const opts = Object.assign({ names: list.map(p => p.name), players: list }, previous ? { previous } : {});
      if (extra.options || fromSettings) opts.options = Object.assign({}, extra.options, fromSettings);
      if (extra.level) opts.level = extra.level;
      const split = !!extra.split && list.filter(p => p.kind === 'human').length >= 2;
      if (C) opts.progress = JSON.parse(JSON.stringify(C.data));
      save = { app: 1, version: G.version, game: G.id + '-' + Date.now().toString(36) + '-' + seed.toString(36), players: list, seen: undefined, state: null, seed, opts, steps: [], log: [], split, build, memo: {} };
      state = TL.newGame(G, Object.assign({ seats: list.length, seed }, opts));
      // a game that names its seats only once it is dealt (Kingslayer's houses) names its computer players after them (G.seatNames)
      if (G.seatNames) { try { const nm = G.seatNames(state) || []; save.players = list.map((p, i) => (p.kind === 'bot' && nm[i] ? Object.assign({}, p, { name: String(nm[i]) }) : p)); } catch (e) { /* the names given stand */ } }
      theirs = visiting(); if (files && !theirs) openFile(files.idOf(save));
      shownEnd = null; coverFor = null;
      toTable(); write(true);
      if (G.tips && G.tips.start && !ownTips) shell.tip('start');
      after();
    }
    function toTable() { const A = against(); if (A && state) G.rivals.meet(store, state, A.bots, A.names); screen = 'table'; wasAt(!theirs); buildPanes(); if (!splitOn()) table.el.style.display = ''; shell.showMenuButton(!OWN); startClock(); }          // (a game's own screen has its own menu button: api.menu)
    // a game kept before the game moved onto the engine is carried over once (G.importSave), and save slots become files (files.js)
    function importOld() {
      if (files) files.adopt();
      if (!G.importSave || store.get('imported') === '1' || TL.saves.at(TL.saves.marks(G.id), 'game') || (!files && store.get('game'))) return;
      const keys = [].concat(G.importSave.key);
      const carry = (text, k) => { try {
        const x = G.importSave.convert(text); if (!x || !x.state || !x.players) return;
        const s2 = { app: 1, version: G.version, game: G.id + '-carried-' + (files ? k.replace(/\W/g, '') + '-' + (parseInt(TL.seedFrom(text), 10) || 1).toString(36) : Date.now().toString(36)), players: x.players, seen: undefined, state: G.encode(x.state) };
        if (files) { const id = files.idOf(s2); if (files.text(id) === null && !TL.saves.at(TL.saves.marks(G.id), files.key(id))) TL.oldNews(store.key(files.key(id)), JSON.stringify(s2)); } else store.set('game', JSON.stringify(s2));
      } catch (e) { /* an old save that no longer makes sense is left where it is */ } };
      if (files) keys.forEach(k => { const text = store.get(k); if (text) carry(text, k); });          // (each old key is a saved game)
      else { const key = keys.find(k => store.get(k)); if (key) carry(store.get(key), key); }          // (key may be a list: the first one found)
      store.set('imported', '1');
    }
    // ---- campaign, saved games and records (G.campaign, G.saves, G.campaignResult) ----
    const camp = G.campaign || null;
    let C = null;
    const openCampaign = () => (!camp || !TL.campaign ? null : (C = TL.campaign.open(store, { levels: camp.levelCount }), camp.before && [].concat(camp.before(store) || []).forEach(C.beat), C));
    const recordsList = () => (C ? Object.entries(C.data.records).map(([k, v]) => [k.startsWith('level:') ? (((camp.levels || []).find(l => 'level:' + l.id === k) || {}).name || k.slice(6)) : k, v]) : []);
    const savedOk = () => { if (files) return !!files.latest(); const r = readSave(store.get('game')); return !!r.ok && !G.isOver(r.state); };
    // the saved games of a game with many, for a front screen: the list (files.js), deleting one, and naming one (asked here)
    const filesFor = () => ({
      list: () => files.list(), remove: id => files.remove(id),
      info: f => { let i = null; try { i = f.state && G.saveInfo ? G.saveInfo(f.state, f.save.players) : null; } catch (e) { /* named by its date */ } return Object.assign({ title: 'Saved game', note: '' }, i); },
      rename: id => { const f = files.item(id); return shell.prompt({ title: 'Name this saved game', kind: 'text', value: (f && f.name) || '', maxLength: 30, required: false, ok: 'Save the name' }).then(n => { if (n !== null && n !== undefined) files.rename(id, n); return n; }); },
    });
    function startOpts() {
      openCampaign();
      const o2 = { saved: savedOk(), online: TL.table && TL.table.versus ? c => { chosen = c; TL.table.versus(); } : null };
      if (C && camp.levels && camp.levels.length) o2.campaign = { levels: C.status(camp) };
      if (C) o2.records = recordsList();
      if (files) o2.files = filesFor();
      return o2;
    }
    // where this page was, for when it is loaded again (reload: 'table'): remembered by the page itself, so a fresh visit knows nothing of it
    const AT = 'tl2-at-table', session1 = f => { try { return f(root.sessionStorage); } catch (e) { return null; } };
    const wasAt = on => { if (G.reload === 'table') session1(s => (on ? s.setItem(AT, TL.running) : s.removeItem(AT))); };
    function backToTable() {
      const way = root.performance && root.performance.getEntriesByType && root.performance.getEntriesByType('navigation')[0];
      if (G.reload !== 'table' || (way && way.type === 'navigate') || session1(s => s.getItem(AT)) !== TL.running || /#tl-/.test(root.location.hash || '')) return false;
      const text = savedText(); if (!text || !savedOk() || !load(text)) return false;
      openCampaign(); toTable(); after(); if (TL.table) TL.table.refresh(); return true;
    }
    function toStart() {
      dropFront(); if (files) openFile(null); if (!visiting()) { theirs = false; store.del('visit'); }
      importOld();
      const screen0 = screen; wasAt(false);
      screen = 'start'; stopClock(); clearTimeout(autoT); for (const d of Object.values(drivers)) d.cancel();
      const up = ownFront && screen0 === 'table' && isAbove() && !splitOn(); if (up) table.redraw();          // (without the menu that was open)
      const upMs = up ? table.above('rise') : 0;
      const near = ownFront && screen0 === 'table' && !up && nearTo(table.el); if (ownFront && screen0 === 'table' && TL.camera && !up) TL.camera.move(splitOn() ? splitBox : table.el, () => curFront, { how: near ? 'near' : 'pan', on: OWN.frontMove && OWN.frontMove.on, dx: 0, dy: -1 }, camOpts);          // (the front screen is above the table: the camera goes up to it)
      if (!upMs) table.el.style.display = 'none'; splitBox.style.display = 'none'; shell.showMenuButton(false);
      const front = ownFront ? ownStart(near) : shell.start(startOpts());
      if (upMs) {          // the front screen is the table from above: the camera goes up until the whole table is in view, and it comes over that
        const F = curFront; if (F && F.animate) F.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: upMs, easing: 'linear' });
        setTimeout(() => { if (screen === 'start') table.el.style.display = 'none'; }, upMs);
      }
      tellBroken(); goalsBefore();
      const no = ++frontNo;
      front.then(c => {
        if (no !== frontNo) return;          // (dropFront)
        const text = c.action === 'continue' ? savedText(c.file) : null, r = text === null ? {} : readSave(text);
        if (c.action === 'continue' && !r.ok) { delete toldOf[(r.x || {}).game]; toStart(); tellBroken(c.file); }          // (a front screen offered a save that can't go on: say why)
        else if (c.action === 'continue' && load(text)) { shownEnd = null; toTable(); after(); if (TL.table) TL.table.refresh(); }
        else if (c.action === 'learn') startLesson();
        else { const lv = camp && c.level ? (camp.levels || []).find(l => l.id === c.level) : null; shell.story(lv && lv.story && lv.story.before, { title: lv && lv.name, art: lv && lv.story && lv.story.art }).then(() => newGame(c.players || players(), { options: c.options, level: c.level, split: c.split, seed: c.seed })); }
      });
    }
    // a game's own main menu (G.table.front): Continue, or a new game with its players and options
    const ownFront = !!(G.table && G.table.front);
    let curFront = null, frontNo = 0;
    // a game that arrives while the front screen is up (joining someone online): the front screen goes
    function dropFront() { frontNo++; if (curFront) curFront.remove(); curFront = null; shell.dropStart(); }
    // Play online, from the main menu: a new game for people on their own devices (the table's versus says who and how)
    // (the engine's own New game screen has the button too: chosen, the seats and choices made there)
    let frontTable = null, chosen = null;
    function startVersus(names) {
      if (!ownFront) { dropFront(); newGame(chosen.players, { options: chosen.options, level: chosen.level }); return; }
      const g = frontTable.versus(names); dropFront(); newGame(g.players, g);
    }
    const isAbove = () => !!(OWN && OWN.camera && OWN.camera.above && table.above);
    const camOpts = { reduced: () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) };
    // a thing the front screen and the table both show (frontMove: { on: its key }, such as a map): the camera comes closer to it, and draws back, instead of going from one screen to the other
    const nearTo = e => (TL.camera && e.animate && !splitOn() && !camOpts.reduced() && OWN.frontMove && OWN.frontMove.on && e.querySelector(`[data-key="${OWN.frontMove.on}"]`) ? TL.camera.NEAR_MS : 0);
    function ownStart(near) {
      const F = doc.createElement('div'); F.className = 'tl-front'; F.style.cssText = 'position:absolute;inset:0;z-index:50;'; el.appendChild(F);
      openCampaign();
      curFront = F;
      // the saved game, read for a front screen's Continue (its state as the game keeps it, its players), or null
      const savedGame = () => { const r = readSave(savedText()); return r.ok ? { state: r.state, players: r.x.players, over: G.isOver(r.state) } : null; };
      const ctx = { saved: savedOk(), savedGame, store, help: () => shell.help(), menu: () => openMenu(), settings: () => openSettings(), campaign: C, camp, records: C ? recordsList() : [], files: files ? filesFor() : null, counts: () => !!unfinished(), leaving };
      const asked = new Promise(resolve => { frontTable = TL.scene.create(F, { game: G, front: ctx, resolve, comes: near, onMenu: id => openMenu(id) }); });
      return asked.then(c => {
        if (isAbove() && !c.split) { TL.camera.move(F, () => (screen === 'table' ? (table.above('land', c.action !== 'continue'), table.el) : null), { how: 'fade' }, camOpts); F.remove(); curFront = null; return c; }          // (down from above to where you are)
        const ms = c && c.camera ? 0 : nearTo(F); if (ms) table.coming(ms);
        if (TL.camera && OWN.frontMove !== false) TL.camera.move(F, () => (screen === 'table' ? (splitOn() ? splitBox : table.el) : null), (c && c.camera) || { how: ms ? 'near' : 'pan', on: OWN.frontMove && OWN.frontMove.on, dx: 0, dy: 1 }, Object.assign({ lost: () => table.coming(0) }, camOpts)); F.remove(); curFront = null; return c; });          // (down from the front screen to the table)
    }
    // ---- the menu ----
    // One menu, the same in every game: these rows, in this order and these words (Patrick, 2027-01-02: "we want that menu to be as consistent as possible between
    // games, which is where the engine comes in"; spec/menu.md). Back to the game stands above them. scene.js lays them out (menuSheet), shell.js for a game without a table of parts.
    //   undo       Undo: nowhere else (Patrick, 2026-12-27: never a button on the table)
    //   restart    the same game from its beginning, freshly dealt (Patrick, 2027-01-01: "if it's not going well, you can just start over, try again")
    //   own        a game's own rows, in their one place: table.menu.rows
    //   online     Play with others: playing together, watching (table.js)
    //   achievements, settings, report (Report a problem), home (Main menu)
    // own: the game's rows; undo: its own Undo rows, if it takes moves back itself
    function menuItems({ own = [], undo = [] } = {}) {
      const S = session(), n = S && S.role === 'host' ? S.conns.length : 1, items = [].concat(undo), here = screen === 'table';
      const U = here && !(state && G.isOver(state)) && TL.table && TL.table.can ? TL.table.can() : null;
      if (U && U.shown && !undo.length) items.push({ id: 'undo', label: 'Undo', off: U.undo ? '' : TL.table.why(), run: () => { TL.table.undo(); resume(); } });
      if (here && state && !visiting() && (!S || S.role === 'host')) items.push({ id: 'restart', label: 'Restart', ...(unfinished() ? { run: () => { leaving({ now: true, yes: 'Restart' }).then(yes => { if (yes) restart(); resume(); }); } } : { confirm: files ? 'Tap again to start over. This game stays saved' : 'Tap again to start over', run: () => { restart(); resume(); } }) });
      items.push(...own);
      if (state && state.scoreHistory && state.scoreHistory.length) items.push({ id: 'scores', label: 'Scores', run: () => { const t = TL.scoring.totals(state); shell.sheet('Scores', state.scoreHistory.map(r => r.label + ': ' + Object.entries(r.scores).map(([k, v]) => (names()[k] || k) + ' ' + v).join(' · ')).concat(['Total: ' + Object.entries(t).map(([k, v]) => (names()[k] || k) + ' ' + v).join(' · ')])).then(resume); } });
      if (TL.csv && TL.csv.links && Object.keys(TL.csv.links()).length) items.push({ id: 'sheets', label: 'Reload the sheets from Google Sheets', off: root.navigator && root.navigator.onLine === false ? 'Needs the internet' : '', run: () => { if (root.navigator && root.navigator.onLine === false) { shell.toast('Reloading the sheets needs the internet. The sheets built into the game still work.'); return resume(); } shell.toast('Fetching the sheets\u2026'); TL.csv.reload().then(r => { shell.sheet('Sheets', r.concat(['The page starts again to use them.'])).then(() => root.location.reload()); }).catch(e => { shell.toast('The sheets did not load: ' + (e && e.message || e)); resume(); }); } });
      if (TL.csv && TL.csv.overridden && TL.csv.overridden().length) items.push({ id: 'sheets-built', label: 'Use the sheets built into the page', run: () => { TL.csv.useBuilt(); root.location.reload(); } });
      if (here && TL.table && TL.table.openPanel) items.push({ id: 'online', label: !S ? 'Play with others' : S.role === 'watcher' ? 'Watching ' + (S.peerName || 'a game') : S.role === 'host' ? 'Playing with others (' + n + ')' : 'Playing with ' + (S.peerName || 'the host'), run: () => { TL.table.openPanel('menu'); resume(); } });
      if (TL.achievements && !TL.achievements.none(G.id)) items.push({ id: 'achievements', icon: TL.achievements.icon, label: 'Achievements', run: () => { showGoals(); } });
      items.push({ id: 'settings', label: 'Settings', run: () => openSettings() });
      if (here && save && save.steps) items.push({ id: 'report', label: 'Report a problem', run: bugReport });
      items.push({ id: 'home', label: 'Main menu', run: () => { resume(); toStart(); } });
      return items;
    }
    // the same players, level and choices; what the game itself drew for it (a random opponent) stays too, when the game says what that was: sameAgain(state, options)
    // (a game left this way was never finished, so it counts nowhere: not as a loss, in a record or for an achievement; but for rivals with `forfeit` it is a loss. One just over, its end not shown yet, counts as it ended)
    function restart() {
      if (G.rivals && G.rivals.forfeit && G.isOver(state)) keepRecord();          // (one still going: newGame counts it)
      const o1 = (save.opts && save.opts.options) || undefined;
      newGame(players(), { options: G.sameAgain ? Object.assign({}, o1, G.sameAgain(state, o1 || {})) : o1, level: save.opts && save.opts.level, split: save.split });
    }
    function openMenu(id) {
      for (const d of Object.values(drivers)) d.pause();
      if (id) { const it = menuItems().find(x => x.id === id); if (it && !it.off) it.run(); else resume(); return; }
      shell.menu({ items: menuItems(), onClose: resume, onSettings: back => openSettings(back) });
    }
    TL.menu = {
      items: menuItems, open: openMenu,
    };
    // ---- Settings, and Reset game data in it (settings.js, saves.js) ----
    // back: what Done goes to (the engine's menu); without it, whatever the game's own screen had open under it
    function openSettings(back) {
      for (const d of Object.values(drivers)) d.pause();
      const done = typeof back === 'function' ? back : resume;
      shell.settingsScreen({
        rows: () => TL.settings.rows(G, store, { inGame: screen === 'table', play: mv => playNow(mv), state: () => (screen === 'table' ? state : null), store, campaign: C, camp }),
        onChange: r => { if (r.id === 'again') shell.forgetTips(); if (r.id === 'sound' && shell.settings.sound && TL.sound) TL.sound.play('tick'); if (OWN && OWN.settingChanged) OWN.settingChanged(r.id); if (screen === 'table') render(); },
        onReset: () => openReset(() => openSettings(back)),
        onClose: done,
      });
    }
    TL.settings.open = after => openSettings(typeof after === 'function' ? () => { resume(); after(); } : undefined);          // (after: what a game's own screen does once it closes)
    const session = () => (TL.table && TL.table.state && TL.table.state.session) || null;
    async function openReset(back) {
      const Y = root.TLSync && root.TLSync.status(), off = root.navigator && root.navigator.onLine === false, S = session(), notes = [];
      if (S) notes.push(S.role === 'host' ? 'You are playing online: this ends the game for everyone connected.' : 'You are in someone else\u2019s online game: you leave it first. Their game goes on.');
      if (Y && Y.linked) notes.push('Your saves sync, so this also deletes them on your other devices' + (off ? ', once this one is back online' : '') + '. Until you play it again, the last synced copy can be brought back in the library: Menu, then Restore an earlier save.');
      else notes.push('This can\u2019t be undone.');
      notes.push('Other games and the settings every game shares keep what they have.');
      const ids = await shell.resetScreen({ parts: TL.saves.parts(G), notes });
      if (!ids) { back(); return; }
      if (ids.includes('game') && !ids.includes('rivals')) { if (!await leaving({ yes: 'Delete the game' })) { back(); return; } leave(); }          // (the record stays, so the game counts in it)
      if (session() && TL.table.leave) { TL.table.leave(); await new Promise(r => setTimeout(r, 400)); }          // (the others hear goodbye; a guest's own game comes back before anything is deleted)
      stopClock(); clearTimeout(autoT); for (const d of Object.values(drivers)) d.cancel();
      TL.saves.reset(G, ids);
      try { root.sessionStorage.setItem('tl2-reset-done', G.id); } catch (e) { /* only a note */ }
      // the other devices hear about it now, if they can; otherwise it goes up the next time this one syncs
      if (Y && Y.linked && !off) { shell.toast('Resetting\u2026'); await Promise.race([root.TLSync.sync().catch(() => {}), new Promise(r => setTimeout(r, 5000))]); }
      (o.reload || (() => root.location.reload()))();          // the page starts again with nothing of the old game in memory
    }
    // a computer player's seat handed to a person online, or back to the computer (table.js offers it). Every game gets it:
    // the engine's own computer players just change hands; a game whose computer players live in its own rules says how with
    // G.handOver (the move _seat)
    function handOver(seat, person, name) {
      if (!state || !save || G.isOver(state)) return false;
      const p = save.players[seat]; if (!p || (person ? p.kind !== 'bot' : p.kind !== 'human' || !p.computer)) return false;
      if (person && leave()) save.left = true;
      const by = (TL.table && TL.table.state && TL.table.state.room && TL.table.state.room.name) || 'Player 1';          // (on somebody else's screen the host is not 'You')
      const swap = () => { save.players = save.players.slice(); save.players[seat] = person ? { kind: 'human', name: name || p.name, computer: { name: p.name, level: p.level } } : { kind: 'bot', name: p.computer.name, level: p.computer.level }; if (person) save.players = save.players.map((q, i) => (i !== seat && q.kind === 'human' && q.name === 'You' ? Object.assign({}, q, { name: by }) : q)); };
      // a game whose computer players are the engine's own (TL.bots): the seat simply changes hands, with no game code at all
      if (!G.handOver) { for (const d of Object.values(drivers)) d.cancel(); swap(); write(true); render(); tick(); return true; }
      const mv = { move: '_seat', args: person ? { seat, person: true, name: name || p.name, by } : { seat, person: false } };
      const r = TL.apply(G, state, seat, mv); if (!r.ok) return false;
      const seen = save.seen;
      swap();
      commit(r, mv, seat); save.seen = seen; write(true);
      if (!person) tick();
      return true;
    }
    function resume() { for (const d of Object.values(drivers)) d.resume(); lastT = Date.now(); tick(); }

    // ---- Undo, online play and watching (table.js) ----
    if (TL.attach) {
      if (!doc.getElementById('tl-run-css')) { const s = doc.createElement('style'); s.id = 'tl-run-css'; s.textContent = '* { box-sizing: border-box; } :where(button) { padding: 0; } body { -webkit-tap-highlight-color: transparent; }'; doc.head.appendChild(s); }
      TL.attach({
        id: G.id, title: G.title || G.id,
        isSave: k => k === store.key('visit') || (!!saveName() && k === store.key(saveName())),
        read: () => (screen === 'table' && save && saveName() ? store.get(saveName()) : null),
        saved: () => { const text = savedText(); return readSave(text).ok ? text : null; },
        load: text => { const was = state, had = save && save.game, told = save && save.steps && TL.pack.whole(save).steps.length; if (!load(text)) return false; store.set(saveName(), text);          // (kept, so a reload, Undo and whose turn it is go by it; someone else's game apart from yours)
          if (passive && was && screen === 'table' && had === save.game && save.steps) { const all = TL.pack.whole(save).steps, last = all[all.length - 1]; if (all.length > told && last.move && !mineSeats().includes(last.seat)) heard(was, last.move, last.seat); }          // (online: what the others do is heard here too)
          dropFront(); shownEnd = null; if (screen !== 'table') toTable(); for (const d of Object.values(drivers)) d.cancel(); render(); if (G.isOver(state)) finish(); else { tick(); autoMoves(); } if (passive) goals(); return true; },
        info: text => { try { const x = JSON.parse(text), s = G.decode(x.state), act = TL.active(G, s), hs = x.players.map((p, i) => (p.kind === 'human' ? i : -1)).filter(i => i >= 0); let goes;          // (itself: worked out when Undo asks, once)
          return { get itself() { if (goes === undefined) { try { goes = act.some(i => TL.legalMoves(G, s, i).some(m => m.ui && m.ui.auto)); } catch (e) { goes = false; } } return goes; }, game: x.game, turn: act.length === 1 ? act[0] : (act.find(i => hs.includes(i)) !== undefined ? act.find(i => hs.includes(i)) : -1), turns: act, humans: hs, names: x.players.map(p => p.name), over: G.isOver(s), bots: x.players.map((p, i) => (p.kind === 'bot' ? i : -1)).filter(i => i >= 0) }; } catch (e) { return null; } },
        same: (a, b) => { try { const x = JSON.parse(a), y = JSON.parse(b); delete x.seen; delete y.seen; delete x.at; delete y.at; return JSON.stringify(x) === JSON.stringify(y); } catch (e) { return a === b; } },
        stops: (a, b) => { const x = JSON.parse(a), y = JSON.parse(b), p = G.decode(x.state), q = G.decode(y.state); return G.undoStops(p, q, () => revealed(p, q, y.players.length)); },
        inGame: () => screen === 'table',
        redraw: () => render(),
        passive: on => { passive = !!on; if (passive) for (const d of Object.values(drivers)) d.cancel(); render(); tick(); },
        home: () => toStart(),
        online: G.seats.max > 1,
        together: true,
        // a game on its own clock: a guest's moves are done on the host's game as it stands (TL.relay), not by sending a whole save
        relay: G.realtime || G.atOnce ? { on: () => !!G.realtime || atOnce(), wants: x => !!(x && x.mv) && (!!G.realtime || atOnce()), run: x => { if (!state || G.isOver(state)) return; const r = TL.apply(G, state, x.seat, x.mv); if (r.ok) commit(r, x.mv, x.seat); } } : undefined,
        // a game's own Undo (G.undo): a game that runs on its own clock takes back one player's step without taking back the
        // computer players' (Dig Dig BOOM!); the step back is the game's own move, so it saves and goes online like any other
        undo: G.undo ? {
          seat: () => undoSeat(),
          can: seat => !!state && !G.isOver(state) && !!G.undo.move(state, seat !== undefined ? seat : undoSeat()),
          why: seat => (state && G.undo.why ? G.undo.why(state, seat !== undefined ? seat : undoSeat()) : ''),
          run: seat => {
            const who = seat !== undefined ? seat : undoSeat(), mv = state && G.undo.move(state, who); if (!mv) return;
            const r = TL.apply(G, state, who === null ? (humans()[0] || 0) : who, mv); if (r.ok) commit(r, mv, who === null ? (humans()[0] || 0) : who);
          },
        } : undefined,
        privateTurns: !!G.privateTurns,
        seat: { take: (seat, name) => handOver(seat, true, name), give: seat => handOver(seat, false), leaving: () => leaving({ now: true, yes: 'Give them the seat' }) },
        undoRow: G.undoRow, noUndo: G.undo === false,
        versus: OWN && OWN.versus ? { names: !!OWN.versus.names, now: !!OWN.versus.now, start: startVersus } : !ownFront && G.seats.max > 1 ? { now: true, start: startVersus } : undefined,
      });
    }
    if (G.rivals && !visiting()) G.rivals.recall(store);
    if (!backToTable()) toStart();
    TL.store.onFull(() => shell.ask({ title: 'No room left for saves', text: 'This browser gives the library about 5 MB, and it is full. You can play on, but what you do from now on is not saved. What was saved before is still there. To make room, delete saves or a profile you don\u2019t need any more.', no: 'OK', only: true }));
    try { if (root.sessionStorage.getItem('tl2-reset-done') === G.id) { root.sessionStorage.removeItem('tl2-reset-done'); shell.toast('Done. The game data was reset.'); } } catch (e) { /* no session storage */ }
    return { openSettings, openReset, get state() { return state; }, get save() { return save; }, render, newGame, toStart, handOver, shell, table };
  }

  TL.run = run;
  TL.app = { run, revealed };
})(typeof window !== 'undefined' ? window : globalThis);
