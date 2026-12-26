/* =====================================================================
   TL TABLE: what every v2 game gets on screen without writing it.
   - Undo (and Redo in Playtest mode), from snapshots of the game's own auto-saves
   - Play with others: Play together online, Play online (one seat each), Let someone watch, Send this game as a link
   - online play: the other player's turns arrive on your screen; you can only tap on your own turn
   - playing together: guests play the host's own seats with the host (even in a game for one), and every move shows on every screen
   - watching: a read-only copy of the game that follows every move
   Joining takes one link (net.js, sync/room.js): the host sends it, whoever opens it is in. Anyone who drops out (a locked iPad, a
   reloaded page, the host too) comes back to their own place by themselves: store.room (host) and store.joined (guest) say where.
   The host can have up to MAX_GUESTS guests at once, and switches
   each one between watching and playing at any time from the menu. The host's device is in charge: a guest's move is a whole
   save sent to the host with the number of the last move it was made on; if someone else moved first, the host keeps that one
   and sends the game back, so every screen always shows the same game.
   A game connects with TL.attach(hooks). The hooks are a few small functions that know the game's own save:
     id, title           which game (the id is the folder name)
     isSave(key)         is this storage key where the game keeps the game in progress?
     read()              the game in progress as saved text (also a finished game), or null on a menu
     load(text)          put this saved game on the table and redraw (as if it had just been resumed). While this device is a guest
                         (state.session.role is not 'host') the game is someone else's: save it apart, never over their own
     info(text)          { game, turn, humans, names, over, itself }: game = changes when a new game starts; turn = the seat
                         whose decision it is (-1 if nobody's); humans = seats people play; names = seat names; itself (optional) = the
                         table makes the next move by itself, so Undo goes back past it
     same(a, b)          true when two saves differ only in screen details (optional)
     stops(a, b)         what keeps Undo from taking back the step from a to b in fair play: true or 'shown' (a draw, a roll, a flip),
                         'played' (somebody else made it) or words that say why (optional)
     inGame()            a game is on the table (the buttons show only then)
     passive(on)         on: this screen only follows (computer players do not move here; someone else's device runs them)
     home()              go to the game's own menu
     saved()             the game in progress as saved, also while a menu is on screen, or null (optional: a host's page that was
                         reloaded goes straight back to the game being played online)
     online              true: two people can play it on two devices, one seat each
     together            false: guests cannot play together with the host, only watch. Default true.
     relay               for a game that moves on its own clock (computer players that act in real time, timers): a guest's taps are sent
                         to the host's game and done there, on the game as it stands at that moment, instead of the guest's whole save
                         (which would arrive after the game had moved on). { wants(action), run(action) }: wants says whether a tap changes
                         the game (taps that only change this screen, like a zoom or a menu, stay on the guest's screen); run does it on the
                         host. The game calls TL.relay(action) at the top of its tap handler, with an action it can run again (plain data);
                         the guest's own screen still does the tap straight away, and the host's game, sent back, then has the last word.
                         With relay, Undo is the game's own (h.undo) also online: a guest's Undo is done on the host.
     load(text, how)     how.remote: the game came from another device; how.first: the first one, as this device joins (optional second argument)
     privateTurns        true: what the player whose turn it is sees is private (a memory game's peek)
     seat                computer players' seats handed to people and back (every game; G.handOver where its computer players live in its
                         own rules): { take(seat, name), give(seat) }.
                         info then also gives bots (the computer seats). The host may let a guest play a computer's seat: the seat
                         becomes theirs (take), and goes back to the computer when they stop playing it, leave or are disconnected (give).
     hidePrivate(on)     on: draw this screen without the current player's private details (optional; without it a curtain covers the
                         screen while someone else takes a private turn)
     dock                where the buttons sit: { x: 'left' | 'right', y: 'top' | 'bottom', dx, dy (pixels in from that corner) }, or a function giving that (asked again at each redraw,
                         so the buttons can move off whatever this screen needs; it may also answer 'table' or false); within: px, for a table that is at most so wide and in the middle of the screen: the corner is the table's; narrow: { x, y, dx, dy, upTo }: another place on a narrow screen (upTo: 480 px wide, or as it says); false: no buttons (a game's own screen has Undo and the menu in its own menu);
                         'table': Undo is a part of the game's own table instead (t.undo(), scene.js)
     undo                the game's own Undo, used instead of the toolkit's when nobody is connected (optional):
                         { can(mode, seat), run(mode, seat), why(mode, seat), seat(), fairText, playtestText }; mode is 'fair' or 'playtest'.
                         seat() says whose Undo this screen's is: a guest's is done on the host for that seat (seat is then given).
                         fairText / playtestText replace the menu's descriptions of the two modes.
     historyMax          how many snapshots Undo keeps (optional; default 400)
   TL.together is true on the host while someone else is playing (not only watching): a game can then keep its clock running while the
   host reads a tip or How to play, since that screen is only theirs (Dig Dig BOOM!'s opponents do).
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KEEP = 12 * 60 * 60 * 1000;          // an online game is gone back to by itself for this long (the room itself is kept a day)
  const MAX_GUESTS = 9;          // guests at once, besides the host (10 people in all)

  const CSS = `
.tl-dock { position: fixed; z-index: 9995; display: flex; gap: 6px; pointer-events: none; }
.tl-dock[data-x=left] { left: max(8px, env(safe-area-inset-left)); } .tl-dock[data-x=right] { right: max(8px, env(safe-area-inset-right)); flex-direction: row-reverse; }
.tl-dock[data-y=bottom] { bottom: max(8px, env(safe-area-inset-bottom)); } .tl-dock[data-y=top] { top: max(8px, env(safe-area-inset-top)); }
.tl-dock[hidden] { display: none; }
.tl-online { position: fixed; z-index: 9995; left: 50%; top: max(6px, env(safe-area-inset-top)); transform: translateX(-50%); display: inline-flex; align-items: center; gap: 6px; padding: 4px 11px 4px 9px; border-radius: 99px; border: 0; background: rgba(20, 16, 30, .82); color: #fff; font: 700 13px/1.2 -apple-system, system-ui, sans-serif; box-shadow: 0 2px 8px rgba(0,0,0,.35); cursor: pointer; }
.tl-online i { width: 9px; height: 9px; border-radius: 50%; background: #4ade80; box-shadow: 0 0 6px #4ade80; }
.tl-online i.tl-wait { background: #fbbf24; box-shadow: 0 0 6px #fbbf24; }
.tl-online.mini { padding: 4px 8px; } .tl-online.mini span { display: none; }
.tl-online[hidden] { display: none; }
.tl-b { pointer-events: auto; min-width: 44px; height: 44px; padding: 0 12px; border-radius: 22px; border: 1px solid rgba(255,255,255,.28); background: rgba(20,16,30,.72); color: #fff;
  font: 600 15px/1 -apple-system, BlinkMacSystemFont, system-ui, sans-serif; display: inline-flex; align-items: center; gap: 6px; cursor: pointer; touch-action: manipulation;
  -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); box-shadow: 0 2px 8px rgba(0,0,0,.35); -webkit-user-select: none; user-select: none; }
.tl-b[hidden] { display: none; }
@media (max-width: 480px) { .tl-undo span { display: none; } }
.tl-b.off { opacity: .45; }
.tl-b svg { width: 20px; height: 20px; }
.tl-b.live::after { content: ""; width: 8px; height: 8px; border-radius: 50%; background: #3ecf8e; box-shadow: 0 0 0 2px rgba(62,207,142,.35); }
.tl-scrim { position: fixed; inset: 0; z-index: 9998; background: rgba(0,0,0,.55); display: flex; align-items: center; justify-content: center; padding: 16px; }
.tl-card { width: min(460px, 100%); max-height: calc(100% - 20px); overflow: auto; background: #1d1a26; color: #f3f0fa; border-radius: 18px; padding: 20px 20px 16px; box-shadow: 0 12px 40px rgba(0,0,0,.5);
  font: 16px/1.4 -apple-system, BlinkMacSystemFont, system-ui, sans-serif; border: 1px solid rgba(255,255,255,.12); }
.tl-card h2 { margin: 0 0 4px; font-size: 20px; } .tl-card h3 { margin: 16px 0 6px; font-size: 15px; color: #c9c2dd; text-transform: uppercase; letter-spacing: .06em; }
.tl-card p { margin: 6px 0; color: #ddd7ea; } .tl-card .tl-sub { color: #a9a2bd; font-size: 14px; }
.tl-card button, .tl-card a.tl-btn { display: block; width: 100%; min-height: 46px; margin: 8px 0 0; border-radius: 12px; border: 0; background: #3a3450; color: #fff; font: 600 16px -apple-system, system-ui, sans-serif; cursor: pointer; text-align: center; text-decoration: none; line-height: 46px; padding: 0 12px; }
.tl-card button.tl-go { background: #6b4bd8; } .tl-card button:disabled { opacity: .45; }
.tl-card label.tl-opt { display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; margin: 6px 0 0; border-radius: 12px; background: #2a2538; cursor: pointer; }
.tl-card label.tl-opt input { margin-top: 3px; width: 20px; height: 20px; flex: none; }
.tl-card label.tl-opt b { display: block; } .tl-card label.tl-opt span { color: #b9b2cc; font-size: 14px; }
.tl-card textarea { width: 100%; box-sizing: border-box; min-height: 64px; margin-top: 8px; border-radius: 10px; border: 1px solid #4a4360; background: #14111c; color: #fff; font: 13px/1.3 ui-monospace, Menlo, monospace; padding: 8px; word-break: break-all; }
.tl-row { display: flex; gap: 8px; } .tl-row > * { flex: 1; }
.tl-card input.tl-name { width: 100%; box-sizing: border-box; min-height: 46px; margin-top: 8px; border-radius: 10px; border: 1px solid #4a4360; background: #14111c; color: #fff; font: 16px -apple-system, system-ui, sans-serif; padding: 0 12px; }
.tl-guest { margin: 10px 0 0; padding: 10px 12px; border-radius: 12px; background: #2a2538; }
.tl-guest > b { display: block; }
.tl-seg { display: flex; flex-wrap: wrap; gap: 6px; }
.tl-card .tl-seg button { flex: 1 1 auto; width: auto; min-width: 88px; min-height: 44px; line-height: 44px; margin: 6px 0 0; }
.tl-card .tl-seg button.on { background: #6b4bd8; }
.tl-card .tl-seg button.tl-x { flex: 0 0 auto; min-width: 44px; background: transparent; border: 1px solid #4a4360; color: #c9c2dd; }
.tl-block { position: fixed; inset: 0; z-index: 9990; background: transparent; display: flex; align-items: flex-start; justify-content: center; touch-action: none; }
.tl-block[hidden] { display: none; }
.tl-block.curtain { background: rgba(10,8,16,.94); align-items: center; }
.tl-pill { margin-top: max(10px, env(safe-area-inset-top)); padding: 8px 16px; border-radius: 20px; background: rgba(20,16,30,.82); color: #fff; font: 600 15px -apple-system, system-ui, sans-serif; box-shadow: 0 2px 10px rgba(0,0,0,.4); }
.tl-block.curtain .tl-pill { margin: 0; font-size: 20px; padding: 16px 24px; }
.tl-toast { position: fixed; left: 50%; bottom: max(64px, calc(env(safe-area-inset-bottom) + 64px)); transform: translateX(-50%); z-index: 9999; max-width: min(520px, 92vw); padding: 10px 16px; border-radius: 14px;
  background: rgba(20,16,30,.92); color: #fff; font: 15px/1.35 -apple-system, system-ui, sans-serif; box-shadow: 0 4px 16px rgba(0,0,0,.45); text-align: center; pointer-events: none; }
`;
  const ICON = {
    undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
    redo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>',
  };

  function attach(h) {
    if (!h || !h.id) throw new Error('TL.attach needs the game hooks');
    const doc = root.document;
    const st = TL.store(h.id);
    const info = text => { try { return h.info(text); } catch (e) { return null; } };
    const hist = new TL.History({ info, same: (a, b) => (h.same ? h.same(a, b) : a === b), stops: (a, b) => { try { return (h.stops && h.stops(a, b)) || false; } catch (e) { return false; } }, max: h.historyMax });
    const S = {
      mode: st.get('undo') === 'playtest' ? 'playtest' : 'fair',
      room: null,             // the host's open link: { net, code, key, name, invites: { id: { role, seat, share } } }; it stays open when everyone has left
      session: null,          // { role: 'host' | 'guest' | 'watcher', conns: [], seats: [my seats], guestSeats: [...], peerName, share }
      remote: 0,              // > 0 while a game that came from the other device is being put on the table
      panel: null, toastT: null,
    };
    // May this screen show what only `seat` should see (a memory game's peek)? Yes when playing alone at one device, or on your own turn.
    TL.seesPrivate = seat => { const s = S.session; return !s || (s.role === 'watcher' ? !!s.share : s.seats.includes(seat)); };
    // a tap on a guest's screen in a game with relay: it goes to the host's game too (the host does it on the game as it stands)
    TL.relay = action => {
      const s = S.session; if (!s || s.role !== 'guest' || !h.relay || S.remote) return;
      let want = false; try { want = !!h.relay.wants(action); } catch (e) { want = false; }
      if (want) s.conns.forEach(c => c.send({ t: 'act', action: JSON.parse(JSON.stringify(action)) }));
    };
    const api = { hooks: h, history: hist, state: S, undo: () => doUndo(), redo: () => doRedo(), can: () => able(), docked: () => docked(), refresh: () => refresh(), leave: () => { endSession('', true); closeRoom(); },
      // the undo rule: 'fair' or 'playtest' (a row on the Settings screen, settings.js)
      setMode: v => { S.mode = v === 'playtest' ? 'playtest' : 'fair'; refresh(); } };
    TL.table = api;

    // ---------------- following the game's saves ----------------
    const current = () => { try { return h.read(); } catch (e) { return null; } };
    const curInfo = () => (hist.current ? hist.current.info : null);
    // which seats does the person holding this device play?
    const mine = seat => {
      const s = S.session, inf = curInfo();
      if (s) return s.role === 'watcher' ? false : s.seats.includes(seat);
      return !!(inf && inf.humans && inf.humans.includes(seat));
    };
    function onSaved() {
      const text = current();
      if (text === null) { refresh(); return; }
      const r = hist.observe(text);
      if ((r === 'new' || r === 'reset') && S.session && !S.remote && S.session.role !== 'watcher') pushState(text);
      if (S.waiting && S.room) { const w = S.waiting; S.waiting = null; w.forEach(x => joined(x.c, x.m)); }          // (someone opened the link before there was a game)
      refresh();
    }
    let pending = false;
    TL.watchStorage(k => { if (!h.isSave(k) || pending) return; pending = true; Promise.resolve().then(() => { pending = false; onSaved(); }); });
    // a game that was resumed (or put up by its own menu) is not saved until its first move, so before every tap the
    // table looks at the game as it stands: the move that tap makes can then be undone back to it
    const look = e => { if (S.panel || dock.contains(e.target) || block.contains(e.target)) return; onSaved(); };
    function put(text, fromRemote, first) {
      if (fromRemote) S.remote++;
      let ok; try { ok = h.load(text, { remote: !!fromRemote, first: !!first }); } finally { if (fromRemote) Promise.resolve().then(() => { S.remote--; }); }
      onSaved();
      return ok;
    }

    // ---------------- the buttons ----------------
    const style = doc.createElement('style'); style.textContent = CSS; doc.head.appendChild(style);
    const dock = doc.createElement('div'); dock.className = 'tl-dock';
    // where the buttons sit; dx / dy (pixels) move them in from that corner, beside a game's own button there
    // narrow: { x, y, dx, dy, upTo }: another place for them on a phone (480 px wide or less, or upTo), where Undo is also only its arrow
    const small = d => (root.innerWidth || 1000) <= (d.narrow.upTo || 480);
    const placeDock = d => { d = d || {}; if (d.narrow && small(d)) d = d.narrow; dock.dataset.x = d.x || 'left'; dock.dataset.y = d.y || 'bottom'; const mid = d.within ? Math.max(0, Math.round(((root.innerWidth || 0) - d.within) / 2)) : 0, edge = (side, n) => (n ? `calc(max(8px, env(safe-area-inset-${side})) + ${Number(n) || 0}px)` : ''); dock.style.left = dock.dataset.x === 'left' ? edge('left', (d.dx || 0) + mid) : ''; dock.style.right = dock.dataset.x === 'right' ? edge('right', (d.dx || 0) + mid) : ''; dock.style.top = dock.dataset.y === 'top' ? edge('top', d.dy) : ''; dock.style.bottom = dock.dataset.y === 'bottom' ? edge('bottom', d.dy) : ''; };
    const docked = () => { if (typeof h.dock !== 'function') return h.dock; try { return h.dock(); } catch (e) { return null; } };
    const putDock = () => { const d = docked(); if (d && d !== 'table') placeDock(d); }; placeDock(typeof h.dock === 'object' ? h.dock : null);
    if (root.addEventListener) root.addEventListener('resize', () => { putDock(); refresh(); });
    dock.innerHTML = `<button class="tl-b tl-undo" aria-label="Undo">${ICON.undo}<span>Undo</span></button><button class="tl-b tl-redo" aria-label="Redo" hidden>${ICON.redo}</button><button class="tl-b tl-more" aria-label="New engine menu: undo, online play, watching">${ICON.more}</button>`;
    const block = doc.createElement('div'); block.className = 'tl-block'; block.hidden = true; block.innerHTML = '<div class="tl-pill"></div>';
    ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend', 'mousedown', 'mouseup'].forEach(t => block.addEventListener(t, e => { e.stopPropagation(); if (t !== 'touchstart' && t !== 'pointerdown') e.preventDefault(); }, true));
    // a small sign on the table while you play together online: who is connected; a tap opens the online menu
    const online = doc.createElement('button'); online.className = 'tl-online'; online.hidden = true; online.setAttribute('aria-label', 'Playing online: open the online menu');          // (words for a few seconds, then a dot)
    const mount = () => { doc.body.appendChild(block); doc.body.appendChild(dock); doc.body.appendChild(online); };
    if (doc.body) mount(); else doc.addEventListener('DOMContentLoaded', mount);
    doc.addEventListener('pointerdown', look, true); doc.addEventListener('keydown', look, true);
    const $ = sel => dock.querySelector(sel);
    const tap = (el, f) => el.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); f(); });
    tap($('.tl-undo'), () => doUndo());
    tap($('.tl-redo'), () => doRedo());
    tap($('.tl-more'), () => openPanel('menu'));
    online.addEventListener('click', () => openPanel('menu'));
    // the game's own tap handlers must not see taps on these buttons
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(t => dock.addEventListener(t, e => e.stopPropagation()));
    root.addEventListener('keydown', e => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z' || S.panel) return;
      if (/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) return;
      e.preventDefault(); if (e.shiftKey) doRedo(); else doUndo();
    });

    const awayText = s => (s.away === 'host' ? 'Waiting for ' + (s.peerName || 'the host') + ' to come back\u2026' : 'Reconnecting\u2026');
    // what the buttons can do now: shown (a watcher has none), undo (else it is dimmed and says why not), redo; both: there is a Redo at all
    const able = () => { const s = S.session; return { shown: !(s && s.role === 'watcher'), undo: own() ? (s && s.role === 'guest' ? true : ownCan()) : hist.undoTarget(S.mode, mine) >= 0, both: S.mode === 'playtest' && !s && !own(), redo: S.mode === 'playtest' && !s && !own() && hist.canRedo() }; };
    function refresh() {
      const inGame = (() => { try { return !!h.inGame(); } catch (e) { return false; } })();
      const s = S.session, inf = curInfo();
      if (s && s.role === 'host' && inf && inf.humans && String(inf.humans) !== String(s.humans)) { s.humans = inf.humans.slice(); return syncRoles(); }          // (a new game with other people's seats in it)
      const at = docked(); dock.hidden = at === false || at === 'table' || !(inGame || s);          // ('table': they are parts of the game's own table, t.undo())
      online.hidden = !(s || S.room);
      if (s || S.room) {
        let who, wait = false;
        if (!s) { who = 'Waiting for someone to join'; wait = true; }
        else if (s.role === 'host') { const n = s.conns.filter(c => c.state === 'open').length, gone = s.conns.filter(c => c.state !== 'open'); wait = !n || S.room.net.state !== 'open'; who = S.room.net.state !== 'open' ? 'Reconnecting\u2026' : !n ? 'Waiting for ' + (gone[0].peerName || 'them') + ' to come back' : n === 1 ? '1 other device connected' : n + ' other devices connected'; }
        else { wait = !!s.away; who = s.away ? awayText(s) : s.role === 'watcher' ? 'Watching ' + (s.peerName || 'the game') : 'Playing with ' + (s.peerName || 'the host'); }
        const t = '<i' + (wait ? ' class="tl-wait"' : '') + '></i>' + (s && s.role === 'host' && s.conns.length > 1 ? s.conns.filter(c => c.state === 'open').length : '') + '<span>' + esc(who) + '</span>';
        if (online.dataset.t !== t) { online.dataset.t = t; online.innerHTML = t; online.classList.remove('mini'); clearTimeout(S.miniT); S.miniT = setTimeout(() => online.classList.add('mini'), 6000); }          // (news in words, then only its dot, so it does not sit on the game's title)
      }
      if (typeof h.dock === 'function' && !dock.hidden) placeDock(at);          // (a game whose free corner moves from screen to screen)
      const u = $('.tl-undo'), r = $('.tl-redo');
      const can = able();
      u.classList.toggle('off', !can.undo); u.hidden = !can.shown;
      r.hidden = !can.redo;
      for (const e of doc.querySelectorAll('.t-undo')) e.classList.toggle('dim', !can[e.dataset.does]);
      $('.tl-more').classList.toggle('live', !!(s || S.room));
      // who may touch the screen
      let msg = '', curtain = false;
      if (s && s.away) msg = awayText(s);          // (a move made now would be lost)
      else if (s && inf) {
        const name = i => (inf.names && inf.names[i]) || 'the other player';
        if (s.role === 'watcher') { msg = inf.over ? 'Watching: the game is over' : inf.turn >= 0 ? 'Watching ' + name(inf.turn) : 'Watching'; curtain = !!(h.privateTurns && !s.share && !inf.over && inf.turn >= 0 && inf.humans.includes(inf.turn)); if (curtain) msg = name(inf.turn) + ' is taking a turn'; }
        else if (inf.over) { if (s.role === 'guest') msg = 'Game over. ' + (s.peerName || 'The host') + ' can start a rematch.'; }
        else if (inf.turn >= 0 && !s.seats.includes(inf.turn)) {
          const theirs = s.role === 'host' ? s.guestSeats.includes(inf.turn) : true;
          if (theirs) { msg = 'Waiting for ' + name(inf.turn) + '…'; curtain = !!(h.privateTurns && inf.humans.includes(inf.turn)); }
        }
      }
      const blocked = !!msg && !(s && s.role === 'host' && inf && inf.over);
      // A game that can hide its own private details (hidePrivate) keeps the board in view; otherwise a curtain covers it.
      if (typeof h.hidePrivate === 'function') { if (S.hidden !== curtain) { S.hidden = curtain; try { h.hidePrivate(curtain); } catch (e) { /* the curtain is a courtesy */ } } curtain = false; }
      block.hidden = !blocked; block.classList.toggle('curtain', curtain);
      block.firstChild.textContent = msg;
    }
    setInterval(refresh, 800);

    function toast(text, ms = 3200) {
      let t = doc.querySelector('.tl-toast');
      if (!t) { t = doc.createElement('div'); t.className = 'tl-toast'; doc.body.appendChild(t); }
      t.textContent = text; t.hidden = false;
      clearTimeout(S.toastT); S.toastT = setTimeout(() => { t.hidden = true; }, ms);
    }
    api.toast = toast;

    // ---------------- undo / redo ----------------
    // A game with an Undo of its own (h.undo: { can(mode), run(mode), why(mode) }) keeps it: the button asks the game.
    // (Dig Dig BOOM!: its opponents dig at the same time as you, so taking back your step must not take back theirs.)
    const own = () => !!(h.undo && (!S.session || h.relay));
    const ownCan = () => { try { return !!h.undo.can(S.mode); } catch (e) { return false; } };
    function doUndo() {
      const s = S.session;
      if (s && s.role === 'watcher') return;
      if (own() && s && s.role === 'guest') { let seat; try { seat = h.undo.seat ? h.undo.seat() : undefined; } catch (e) { seat = undefined; } send({ t: 'undoAct', mode: S.mode, seat }); return; }          // (done on the host's game, for the guest's own seat)
      if (own()) {
        if (!ownCan()) { let w = ''; try { w = h.undo.why ? h.undo.why(S.mode) : ''; } catch (e) { w = ''; } toast(w || 'Nothing to undo.'); return; }
        try { h.undo.run(S.mode); } catch (e) { toast('Undo did not work there.'); }
        onSaved(); return;
      }
      const j = hist.undoTarget(S.mode, mine);
      if (j < 0) { toast(hist.why(S.mode, mine) || 'Nothing to undo.'); return; }
      if (s && S.mode === 'playtest') {                        // online, taking back more than your own last step: the other player is asked
        S.askUndo = true; send({ t: 'undoAsk', from: s.myName });
        toast('Asking ' + (s.peerName || 'the other player') + '…'); return;
      }
      const text = hist.undo(S.mode, mine);
      put(text, false);
      if (s) pushState(text);
    }
    function doRedo() {
      if (S.session || S.mode !== 'playtest') return;
      const text = hist.redoTo(mine);
      if (text !== null) put(text, false);
    }

    // ---------------- panels ----------------
    let scrim = null;
    function closePanel() { if (scrim) scrim.remove(); scrim = null; S.panel = null; refresh(); }
    // online play needs the internet: offline (airplane mode), its panels say so instead, and the game goes on
    const offline = () => !!(root.navigator && root.navigator.onLine === false);
    function openPanel(kind, data) {
      if (['online', 'together', 'watch', 'add'].includes(kind) && offline()) { kind = 'offline'; data = {}; }
      if (scrim) scrim.remove();
      S.panel = kind;
      scrim = doc.createElement('div'); scrim.className = 'tl-scrim';
      scrim.innerHTML = `<div class="tl-card" role="dialog">${panelHTML(kind, data || {})}</div>`;
      scrim.addEventListener('click', e => { if (e.target === scrim && !['joining', 'join'].includes(kind)) closePanel(); });
      ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click'].forEach(t => scrim.addEventListener(t, e => e.stopPropagation()));
      scrim.addEventListener('click', e => { const b = e.target.closest('[data-tl]'); if (b) { e.preventDefault(); act(b.dataset.tl, b, data || {}); } });
            doc.body.appendChild(scrim);
    }
    api.openPanel = openPanel; api.closePanel = closePanel;
    // going on or offline while the menu is open: draw it again, so what needs the internet is greyed out (or back)
    ['online', 'offline'].forEach(t => root.addEventListener && root.addEventListener(t, () => { if (S.panel === 'menu') openPanel('menu'); }));
    const linkBox = (link, what) => `<textarea readonly class="tl-link" aria-label="${esc(what)}">${esc(link)}</textarea>
      <div class="tl-row"><button class="tl-go" data-tl="share">Share…</button><button data-tl="copy">Copy</button></div>`;
const nameBox = () => `<input class="tl-name" name="tl-myname" maxlength="24" autocomplete="nickname" placeholder="Your name (so they know who it is)" value="${esc(myName())}">`;
    function panelHTML(kind, d) {
      const s = S.session, inf = curInfo(), inGame = (() => { try { return !!h.inGame(); } catch (e) { return false; } })();
      const humans = inf ? inf.humans || [] : [];
      const name = i => (inf && inf.names && inf.names[i]) || 'Player ' + (i + 1);
      if (kind === 'menu') {
        const bots = h.seat && inf ? inf.bots || [] : [], seatPlay = !!(h.online && (humans.length >= 2 || (bots.length && humans.length >= 1)));
        const together = h.together !== false, seatsToOffer = c => humans.concat(bots).filter((j, k, a) => a.indexOf(j) === k && (!(s && s.role === 'host') || !s.conns.some(o => o !== c && o.mode === 'seat' && o.seats.includes(j)))).sort((a, b) => a - b);
        let online = '';
        if (s && s.role === 'host') {
          const watchOnly = s.conns.every(c => c.mode === 'watch');
          online = `<h3>${watchOnly ? 'Being watched' : 'Playing together'}</h3>
          <p class="tl-sub">You are in charge: switch anyone between watching and playing whenever you like.</p>
          ${s.conns.map((c, i) => `<div class="tl-guest"><b>${esc(c.peerName || 'Guest')}${c.state === 'open' ? '' : ' (away, will come back by themselves)'}</b><div class="tl-seg">
            <button data-tl="mode" data-i="${i}" data-mode="watch" class="${c.mode === 'watch' ? 'on' : ''}">Watch</button>
            ${together ? `<button data-tl="mode" data-i="${i}" data-mode="with" class="${c.mode === 'with' ? 'on' : ''}">Play with me</button>` : ''}
            ${seatPlay ? seatsToOffer(c).map(j => `<button data-tl="mode" data-i="${i}" data-mode="seat:${j}" class="${c.mode === 'seat' && c.seats.includes(j) ? 'on' : ''}">Play ${esc(c.tookSeats && c.tookSeats.includes(j) && c.computerName ? c.computerName : name(j))}</button>`).join('') : ''}
            <button class="tl-x" data-tl="kick" data-i="${i}" aria-label="Disconnect ${esc(c.peerName || 'them')}">✕</button></div></div>`).join('')}
          ${s.conns.length < MAX_GUESTS ? '<button class="tl-go" data-tl="add">Invite someone else…</button>' : `<p class="tl-sub">That is as many people as can join at once (${MAX_GUESTS}).</p>`}
          <button data-tl="stop">Stop sharing this game</button>`;
        } else if (s) {
          online = `<h3>${s.role === 'watcher' ? 'Watching' : 'Playing together'}</h3>
          <p>${s.role === 'watcher' ? 'You are watching ' + esc(s.peerName || 'someone') + ' play.' : s.seats.length > 1 || (inf && s.seats.length === (inf.humans || []).length) ? 'You are playing together with ' + esc(s.peerName || 'the host') + ': either of you can make a move.' : 'You are playing ' + esc(s.peerName || 'someone') + ' online.'}</p>
          <p class="tl-sub">${esc(s.peerName || 'The host')} can switch you between watching and playing.</p>
          <button data-tl="stop">Leave</button>`;
        } else if (S.room) {
          online = `<h3>Your link is ready</h3><p>Nobody has opened it yet, or everyone has left. It still works.</p>
          <button class="tl-go" data-tl="add">Show a link…</button><button data-tl="stop">Stop sharing this game</button>`;
        } else if (inGame) {
          const off = offline() ? ' disabled' : '';
          online = `${off ? '<p class="tl-sub tl-offnote">You\u2019re offline. Playing online and watching need the internet; Send this game as a link still works.</p>' : ''}
          ${together ? `<button class="tl-go" data-tl="together"${off}>Play together online…</button>` : ''}
          ${seatPlay ? `<button ${together ? '' : 'class="tl-go"'} data-tl="online"${off}>Play online, one seat each…</button>` : ''}
          <button data-tl="watch"${off}>Let someone watch…</button>
          <button data-tl="sendgame">Send this game as a link…</button>
          <p class="tl-sub">One device each, no accounts, nothing to pay.${together ? '' : ' This game can be watched, but not played together.'}${h.online && !seatPlay ? ' One seat each needs a game with two people in it.' : ''}${bots.length ? ' Someone online can take over a computer player\'s seat.' : ''}</p>`;
        }
        return `<h2>Play with others</h2>${online}<button data-tl="close">Close</button>`;
      }
      if (kind === 'online') {
        const bots = h.seat && inf ? inf.bots || [] : [], offer = humans.concat(bots).sort((a, b) => a - b);
        if (humans.length < 2 && !(bots.length && humans.length)) return '<h2>Play online</h2><p>Start a game with two people in it first, then come back here.</p><button data-tl="close">Close</button>';
        const def = humans.length >= 2 ? humans[humans.length - 1] : bots[0];
        return `<h2>Play online</h2><p>Which seat does the other person play? You play the rest on this device.${bots.length ? ' A computer player\'s seat becomes theirs while they play it, and goes back to the computer when they leave.' : ''}</p>
          ${offer.filter(i => !(humans.length === 1 && humans.includes(i))).map(i => `<label class="tl-opt"><input type="radio" name="tl-seat" value="${i}" ${i === def ? 'checked' : ''}><div><b>${esc(name(i))}</b>${bots.includes(i) ? '<span>Now a computer player</span>' : ''}</div></label>`).join('')}
          ${nameBox()}<button class="tl-go" data-tl="mkinvite" data-role="player">Make the link</button><button data-tl="close">Cancel</button>`;
      }
      if (kind === 'together') {
        return `<h2>Play together online</h2><p>Send someone a link. Once you are connected, either of you can make a move, and every move shows up on both screens straight away.</p>
          <p class="tl-sub">It stays your game: up to ${MAX_GUESTS} people can open the same link, and you can switch anyone to watching at any time.</p>
          ${nameBox()}<button class="tl-go" data-tl="mkinvite" data-role="with">Make the link</button><button data-tl="close">Cancel</button>`;
      }
      if (kind === 'add') {
        return `<h2>Invite someone else</h2><p>You can switch anyone between watching and playing later.</p>
          ${h.together !== false ? '<button class="tl-go" data-tl="mkinvite" data-role="with">A link to play with me</button>' : ''}
          ${h.privateTurns ? `<label class="tl-opt"><input type="checkbox" name="tl-share"><div><b>If they watch, show them what only I can see</b><span>Off: they see what the whole table sees.</span></div></label>` : ''}
          <button data-tl="mkinvite" data-role="watcher">A link to watch</button><button data-tl="close">Cancel</button>`;
      }
      if (kind === 'watch') {
        return `<h2>Let someone watch</h2><p>They see each move as you make it, but cannot touch anything.</p>
          ${h.privateTurns ? `<label class="tl-opt"><input type="checkbox" name="tl-share"><div><b>Show them what only I can see</b><span>Off: they see what the whole table sees.</span></div></label>` : ''}
          ${nameBox()}<button class="tl-go" data-tl="mkinvite" data-role="watcher">Make the link</button><button data-tl="close">Cancel</button>`;
      }
      if (kind === 'making') return `<h2>${d.role === 'watcher' ? 'Watch link' : 'Invite link'}</h2><p>Making the link…</p>`;
      if (kind === 'full') return `<h2>Nobody else can join</h2><p>${MAX_GUESTS} people are already connected, which is as many as can join at once.</p><button data-tl="close">OK</button>`;
      if (kind === 'invite') {
        return `<h2>${d.role === 'watcher' ? 'Watch link' : 'Your link'}</h2>
          <p>Send this link to ${d.role === 'watcher' ? 'whoever wants to watch' : d.role === 'with' ? 'whoever you want to play with' : 'the person who plays that seat'} (Messages, email, anything). They open it and tap Join, and that\u2019s it.</p>${linkBox(d.link, 'Link')}
          <p class="tl-sub">Keep this game open while you play together. If anyone\u2019s connection drops, it comes back by itself.</p><button data-tl="close">Done</button>`;
      }
      if (kind === 'join') {
        const by = d.by || 'Someone';
        return `<h2>${esc(by)} invited you</h2><p>Join ${esc(d.by ? d.by + '\u2019s game' : 'their game')} of ${esc(h.title || 'this game')}. Every move shows on both screens.</p>
          ${nameBox()}
          <p class="tl-sub">Your own game on this device is kept and comes back when you leave.</p>
          <button class="tl-go" data-tl="join">Join</button><button data-tl="nojoin">Not now</button>`;
      }
      if (kind === 'joining') return `<h2>${d.wait ? 'Almost there' : 'Joining\u2026'}</h2><p>${d.wait ? esc(d.by || 'The other person') + ' doesn\u2019t have the game open right now. You\u2019ll join as soon as they\u2019re back.' : 'Connecting to ' + esc(d.by || 'the game') + '\u2026'}</p><button data-tl="nojoin">Cancel</button>`;
      if (kind === 'sendgame') {
        if (d.tooBig) return `<h2>Send this game</h2><p>This game is too big to fit in a link.</p><button data-tl="close">Close</button>`;
        return `<h2>Send this game as a link</h2><p>Whoever opens it gets this game exactly as it is now and can carry on from here. After their turn, they can send you a link back.</p>${linkBox(d.link, 'Game link')}<button data-tl="close">Done</button>`;
      }
      if (kind === 'opengame') return `<h2>Open this game?</h2><p>${esc((d.meta && d.meta.by) || 'Someone')} sent you a game of ${esc(h.title || 'this game')}. Opening it replaces the game in progress on this device.</p><button class="tl-go" data-tl="opengame">Open it</button><button data-tl="close">Not now</button>`;
      if (kind === 'undoask') return `<h2>Take back a move?</h2><p>${esc(d.from || 'The other player')} wants to undo. Is that OK?</p><div class="tl-row"><button class="tl-go" data-tl="undoyes">Yes</button><button data-tl="undono">No</button></div>`;
      if (kind === 'offline') return `<h2>You\u2019re offline</h2><p>Playing online needs the internet. Everything else works without it, so you can keep playing on this device, and send this game as a link once you\u2019re connected again.</p><button data-tl="close">OK</button>`;
      if (kind === 'ended') return `<h2>${esc(d.title || 'The connection ended')}</h2><p>${esc(d.why || '')}</p><button data-tl="close">OK</button>`;
      if (kind === 'error') return `<h2>Something went wrong</h2><p>${esc(d.why || '')}</p><button data-tl="close">OK</button>`;
      return '';
    }
    async function act(what, el, d) {
      const box = () => scrim && scrim.querySelector('.tl-link');
      try {
        if (what === 'close') return closePanel();
        if (what === 'together' || what === 'add') return openPanel(what);
        if (what === 'mode') return setMode(+el.dataset.i, el.dataset.mode);
        if (what === 'kick') { const s = S.session, c = s && s.role === 'host' && s.conns[+el.dataset.i]; if (c) { try { c.send({ t: 'bye', removed: true }); } catch (e) { /* gone */ } setTimeout(() => c.close(), 300); } return; }
        if (what === 'online' || what === 'watch' || what === 'sendgame') {
          if (what !== 'sendgame') return openPanel(what);
          const text = current(); if (text === null) return closePanel();
          const inf = curInfo();
          const code = await TL.net.pack({ v: 1, game: h.id, by: inf && inf.names ? inf.names.find((n, i) => mine(i)) : '', text });
          return openPanel('sendgame', code.length > 60000 ? { tooBig: true } : { link: here() + '#tl-game=' + code });
        }
        if (what === 'share' || what === 'copy') {
          const link = box() ? box().value : '';
          if (what === 'share' && root.navigator && navigator.share) { try { await navigator.share({ url: link }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
          try { await navigator.clipboard.writeText(link); toast('Copied'); } catch (e) { const b = box(); if (b) { b.focus(); b.select(); } toast('Select the link and copy it'); }
          return;
        }
        if (what === 'mkinvite') return await makeInvite(el.dataset.role);          // (awaited: a server that can't be reached is told in the panel)
        if (what === 'join') return doJoin(d);
        if (what === 'nojoin') { if (S.joining) S.joining.close(); S.joining = null; ownBack(!!S.own); return closePanel(); }
        if (what === 'opengame') { clearHash(); closePanel(); put(d.text, false); toast('Here is the game ' + ((d.meta && d.meta.by) || 'you were sent') + '.'); return; }
        if (what === 'stop') { endSession('', true); closeRoom(); return closePanel(); }
        if (what === 'undoyes') { send({ t: 'undoYes' }); return closePanel(); }
        if (what === 'undono') { send({ t: 'undoNo' }); return closePanel(); }
      } catch (e) {
        openPanel('error', { why: e && e.message ? e.message : String(e) });
      }
    }
    const here = () => root.location.origin + root.location.pathname;
    const clearHash = () => { try { root.history.replaceState(null, '', root.location.pathname + root.location.search); } catch (e) { /* fine */ } };

    // ---------------- online: the host ----------------
    // Each guest has a mode the host can change at any time: 'watch', 'with' (plays the host's own seats, together with the host)
    // or 'seat' (plays seats of their own: c.seats). The host plays every person's seat that no 'seat' guest has taken.
    const NAME_KEY = 'tl2-name';          // the name this person gives when they invite or join (shared by every v2 game)
    const myName = () => { try { const who = TL.profiles ? TL.profiles.name(TL.profiles.now()) : ''; return root.localStorage.getItem(NAME_KEY) || (TL.profiles && who === TL.profiles.FIRST ? '' : who) || ''; } catch (e) { return ''; } };          // (or the name of the profile playing)
    function takeName() {
      const box = scrim && scrim.querySelector('input[name=tl-myname]'); if (!box) return myName();
      const v = box.value.trim().slice(0, 24);
      try { if (v) root.localStorage.setItem(NAME_KEY, v); else root.localStorage.removeItem(NAME_KEY); } catch (e) { /* fine */ }
      return v;
    }
    function recompute(s) {
      const taken = [];
      s.conns.forEach(c => { if (c.mode === 'seat') c.seats.forEach(i => { if (!taken.includes(i)) taken.push(i); }); });
      s.seats = (s.humans || []).filter(i => !taken.includes(i));
      s.guestSeats = taken;
      TL.together = s.conns.some(c => c.mode !== 'watch');          // (someone else is playing this game with you: a game need not stop its clock for a screen only you are reading)
    }
    const roleOf = (s, c) => {
      const role = c.mode === 'watch' ? 'watcher' : 'guest', seats = c.mode === 'watch' ? [] : c.mode === 'seat' ? c.seats.slice() : s.seats.slice();
      return { role, seats, share: c.mode !== 'watch' || !!c.share, key: role + ':' + seats.join(',') + ':' + (c.mode !== 'watch' || !!c.share) };
    };
    // tell every guest what they may do now (only those whose part changed hear about it)
    function syncRoles() {
      const s = S.session; if (!s || s.role !== 'host') return;
      recompute(s);
      s.conns.forEach(c => { const r = roleOf(s, c); if (c.sentRole !== r.key) { c.sentRole = r.key; c.send({ t: 'role', role: r.role, seats: r.seats, share: r.share }); } });
      saveRoom();
      if (S.panel === 'menu') openPanel('menu');
      refresh();
    }
    // a computer player's seat that a guest plays (h.seat): taken when they start playing it, given back when they stop
    function giveBack(c, keep) {
      if (!h.seat || !c.tookSeats) return;
      for (const j of c.tookSeats.filter(j => !(keep || []).includes(j))) { try { h.seat.give(j); } catch (e) { /* the game refused: it stays a person's */ } }
      c.tookSeats = c.tookSeats.filter(j => (keep || []).includes(j)); onSaved();
    }
    function takeFor(c, j) {
      const inf = curInfo(); if (!h.seat || !inf || !(inf.bots || []).includes(j)) return;
      c.computerName = (inf.names || [])[j];
      let ok = false; try { ok = h.seat.take(j, c.peerName || 'Guest') !== false; } catch (e) { ok = false; }
      if (ok) { c.tookSeats = (c.tookSeats || []).concat(j); onSaved(); }
    }
    function setMode(i, mode) {
      const s = S.session, c = s && s.role === 'host' ? s.conns[i] : null; if (!c) return;
      if (mode === 'watch' || mode === 'with') { giveBack(c); c.mode = mode; c.seats = []; }
      else if (/^seat:\d+$/.test(mode)) { const j = +mode.slice(5); giveBack(c, [j]); c.mode = 'seat'; c.seats = [j]; if (!(c.tookSeats || []).includes(j)) takeFor(c, j); }
      syncRoles();
    }
    // the host's room: opened with the first link, kept until Stop sharing. What is needed to open it again after a reload is stored.
    function saveRoom() {
      const r = S.room, s = S.session; if (!r) return;
      r.at = Date.now();
      st.setJSON('room', { code: r.code, key: r.key, name: r.name, invites: r.invites, at: r.at,
        guests: s && s.role === 'host' ? s.conns.map(c => ({ id: c.id, peerName: c.peerName, mode: c.mode, seats: c.seats, share: c.share, tookSeats: c.tookSeats, computerName: c.computerName })) : [] });
    }
    function closeRoom() { if (!S.room) return; S.room.net.end(); S.room = null; S.waiting = null; st.del('room'); refresh(); }
    function useRoom(x) {
      const net = TL.net.host({ code: x.code, key: x.key });
      S.room = { net, code: x.code, key: x.key, name: x.name || '', invites: x.invites || {}, at: Date.now() };
      net.on('guest', bindGuest).on('open', () => refresh()).on('away', () => refresh());
      net.by(S.room.name);
      net.on('close', why => {          // the room is gone (a day unused), or this game was opened on another page of this device, which is in charge now
        const other = why === 'again'; S.room = null; if (!other) st.del('room');
        if (S.session && S.session.role === 'host') endSession(other ? 'This game is open on another page now, and that one is in charge.' : 'The link has run out. Make a new one to go on together.', false); else refresh();
      });
      return net;
    }
    function openRoom(name) {
      if (S.room) return Promise.resolve();
      if (!TL.net.supported()) return Promise.reject(new Error('Playing online works only on the library\u2019s own web page.'));
      return new Promise((ok, no) => {
        const net = useRoom({ code: TL.net.newId(12), key: TL.net.newId(18), name });
        let done = false; const fail = () => { if (done) return; done = true; net.stop(); S.room = null; st.del('room'); no(new Error('The game server could not be reached. You can still play by sending the game back and forth: Play with others, then Send this game as a link.')); };
        const t = setTimeout(fail, 12000);
        net.on('open', () => { if (done) return; done = true; clearTimeout(t); saveRoom(); ok(); }).on('failed', n => { if (n >= 3) fail(); }).on('close', fail);
      });
    }
    async function makeInvite(role) {
      if (offline()) return openPanel('offline');
      const inf = curInfo(), s = S.session;
      if (s && s.conns.length >= MAX_GUESTS) return openPanel('full');
      const pick = scrim.querySelector('input[name=tl-seat]:checked'), seat = role === 'player' ? (pick ? +pick.value : inf.humans[inf.humans.length - 1]) : null;
      const share = role === 'with' || !!(scrim.querySelector('input[name=tl-share]') || {}).checked;          // (someone you play with sees what you see, also when you switch them to watching)
      const name = takeName();
      openPanel('making', { role });
      await openRoom(name);
      const inv = S.room.invites; let id = Object.keys(inv).find(k => inv[k].role === role && inv[k].seat === seat && inv[k].share === share);
      if (!id) { id = TL.net.newId(3); inv[id] = { role, seat, share }; saveRoom(); }
      openPanel('invite', { role, link: here() + '#tl-room=' + S.room.code + '.' + id });
    }
    function bindGuest(c) {
      c.epoch = 0; c.seats = []; c.mode = 'watch';
      const inSession = () => !!(S.session && S.session.role === 'host' && S.session.conns.includes(c));
      c.on('message', m => (m.t === 'join' ? joined(c, m) : onMessage(c, m)));
      c.on('away', () => { refresh(); if (S.panel === 'menu') openPanel('menu'); c.awayT = setTimeout(() => { if (c.state === 'away' && inSession()) { c.missed = true; toast((c.peerName || 'Someone') + ' lost the connection. They come back by themselves.'); } }, 6000); });
      c.on('open', () => { clearTimeout(c.awayT); refresh(); });
      c.on('close', () => {
        clearTimeout(c.awayT); if (!inSession()) return;
        const s = S.session; s.conns = s.conns.filter(x => x !== c); giveBack(c); toast((c.peerName || 'Someone') + ' left.');
        if (!s.conns.length) { endSession('', false); saveRoom(); } else syncRoles();
      });
    }
    const greet = c => { const s = S.session, r = roleOf(s, c); c.sentRole = r.key; c.send({ t: 'hello', role: r.role, seats: r.seats, by: s.myName, text: current() || (hist.current && hist.current.text), share: r.share, seq: s.seq, epoch: c.epoch }); };
    // a guest is here: for the first time, or again after their connection (or this page) was gone
    function joined(c, m) {
      let s = S.session; if (!S.room) return;
      if (!(current() || hist.current)) { (S.waiting = (S.waiting || []).filter(x => x.c !== c)).push({ c, m }); return; }
      if (s && s.conns.includes(c)) { if (c.missed) { c.missed = false; toast(c.peerName + ' is back.'); } greet(c); refresh(); return; }
      const inv = S.room.invites[m.inv]; if (!inv) { c.send({ t: 'bye' }); setTimeout(() => c.close(), 300); return; }
      if (s && s.conns.length >= MAX_GUESTS) { c.send({ t: 'full' }); setTimeout(() => c.close(), 300); return; }
      const inf = curInfo();
      if (!s) s = S.session = { role: 'host', conns: [], humans: ((inf && inf.humans) || []).slice(), seats: [], guestSeats: [], myName: S.room.name, seq: 0 };
      S.guests = (S.guests || 0) + 1;
      c.peerName = String(m.name || '').slice(0, 24) || 'Guest ' + S.guests;
      c.share = inv.share; c.mode = inv.role === 'watcher' ? 'watch' : inv.role === 'with' ? 'with' : 'seat'; c.seats = [];
      if (c.mode === 'seat') {          // the seat the link is for; if someone has it already, they watch until the host gives them another
        if (s.conns.some(o => o.mode === 'seat' && o.seats.includes(inv.seat))) c.mode = 'watch'; else c.seats = [inv.seat];
      }
      s.peerName = s.peerName || c.peerName;
      s.conns.push(c);
      for (const j of c.seats) takeFor(c, j);          // (a computer player's seat becomes theirs)
      recompute(s); greet(c);
      if (S.panel === 'invite') closePanel();
      toast(c.mode === 'watch' ? c.peerName + ' is watching.' : c.peerName + ' joined. Have fun!');
      syncRoles();
    }
    // this page was reloaded (or closed for a while) with an online game going: open the room again, with everyone in their place
    function resumeRoom() {
      const x = st.json('room'); if (!x || !x.code) return;
      if (Date.now() - x.at > KEEP || !TL.net.supported()) { st.del('room'); return; }
      const net = useRoom(x), guests = x.guests || []; if (!guests.length) return;
      if (current() === null && h.saved) { const text = h.saved(); if (text) put(text, false); }
      const inf = curInfo();
      const s = S.session = { role: 'host', conns: [], humans: ((inf && inf.humans) || []).slice(), seats: [], guestSeats: [], myName: x.name || '', seq: Date.now() % 1e9, peerName: guests[0].peerName };
      for (const g of guests) s.conns.push(Object.assign(net.conn(g.id), { peerName: g.peerName, mode: g.mode, seats: g.seats || [], share: g.share, tookSeats: g.tookSeats, computerName: g.computerName }));
      recompute(s); refresh();
    }

    // ---------------- online: the guest or watcher ----------------
    function doJoin(d) {
      if (offline()) return openPanel('offline');
      closeRoom();          // (a link of your own for this game: you play in theirs now)
      const was = st.json('joined'), back = was && was.code === d.code ? was : null;
      const name = back && !(scrim && scrim.querySelector('input[name=tl-myname]')) ? back.name : takeName();
      const id = back ? back.id : TL.net.newId(12), by = d.by || (back && back.by) || '';
      st.setJSON('joined', { code: d.code, inv: d.inv, id, name, by, at: Date.now() });
      openPanel('joining', { by });
      const conn = S.joining = TL.net.guest({ code: d.code, id });
      const mineNow = () => S.session && S.session.conns.includes(conn);
      conn.on('host', on => {
        if (on) { conn.send({ t: 'join', name, inv: d.inv }); return; }          // (each time: after a break it is how the host knows to send the game again)
        if (mineNow()) { S.session.away = 'host'; refresh(); } else if (S.joining === conn) openPanel('joining', { by, wait: true });
      });
      conn.on('away', () => { if (mineNow()) { S.session.away = 'me'; refresh(); } });
      conn.on('message', m => onMessage(conn, m));
      conn.on('close', why => {
        const text = why === 'removed' ? (by || 'The host') + ' disconnected you.' : why === 'full' ? 'The game is full: as many people as can join are already connected.' : why === 'again' ? 'You opened this game on another page, and play goes on there.' : 'That game has ended.';
        if (mineNow()) endSession(text, false); else if (S.joining === conn) { S.joining = null; ownBack(!!S.own); openPanel('ended', { why: text }); }
      });
    }
    function startAsGuest(conn, m) {
      S.joining = null;          // (the link stays in the address: a reloaded page joins again by itself)
      if (!S.own) S.own = { text: current() };          // the game of yours that was on the table (your saves stay as they are: theirs is kept apart, see load above)
      S.session = { role: m.role === 'watcher' ? 'watcher' : 'guest', conns: [conn], seats: m.role === 'watcher' ? [] : m.seats || [], guestSeats: [], peerName: m.by, share: !!m.share, seq: m.seq || 0, epoch: m.epoch || 0 };
      try { h.passive(true); } catch (e) { /* a game without computer players */ }
      hist.clear();
      closePanel();
      if (put(m.text, true, true) === false) { endSession('Your device and theirs have different versions of the game. Reload the game on both, then open the link again.', false); return; }
      toast(m.role === 'watcher' ? 'Watching ' + (m.by || 'the game') + '.' : 'Connected. Have fun!');
    }
    // done being a guest: the game of yours that was on the table goes back on it, or the start screen is shown
    function ownBack(show) {
      const own = S.own; S.own = null; st.del('stash'); st.del('joined'); clearHash();
      if (!show) return;
      if (own && own.text) put(own.text, false); else { try { h.home(); } catch (e) { /* fine */ } }
    }
    function endSession(why, byMe) {
      const s = S.session; if (!s) return;
      if (s.role === 'host') s.conns.forEach(c => giveBack(c));          // (computer players' seats go back to the computer)
      S.session = null; TL.together = false;
      s.conns.forEach(c => { try { c.send({ t: 'bye' }); } catch (e) { /* gone */ } setTimeout(() => c.close(), 300); });
      if (s.role !== 'host') {
        try { h.passive(false); } catch (e) { /* fine */ }
        hist.clear();
        ownBack(true);
      }
      if (why && !byMe) openPanel('ended', { why });
      refresh();
    }
    function onMessage(conn, m) {
      const s = S.session;
      if (m.t === 'hello' && !s) return startAsGuest(conn, m);
      if (m.t === 'hello' && s.role !== 'host') {          // back after a break: the host's game as it stands now
        s.away = null; s.role = m.role === 'watcher' ? 'watcher' : 'guest'; s.seats = s.role === 'watcher' ? [] : m.seats || []; s.share = !!m.share; s.seq = m.seq || 0; s.epoch = m.epoch || 0; s.peerName = m.by || s.peerName;
        put(m.text, true); refresh(); return;
      }
      if (m.t === 'full' && !s) { S.joining = null; conn.close(); ownBack(!!S.own); return openPanel('ended', { why: 'The game is full: as many people as can join are already connected.' }); }
      if (m.t === 'bye' && !s) { S.joining = null; conn.close(); ownBack(!!S.own); return openPanel('ended', { why: 'That game has ended.' }); }
      if (!s || (s.role === 'host' && !s.conns.includes(conn))) return;
      if (m.t === 'state' && typeof m.text === 'string') {
        if (s.role === 'host') {
          if (m.epoch !== conn.epoch) return;          // sent before this guest heard that their game was put back; that is on its way
          if (conn.mode === 'watch' || m.base !== s.seq) {          // someone moved first (or they are watching now): their screen is put back to the game
            conn.epoch++;
            conn.send({ t: 'state', text: current() || (hist.current && hist.current.text), seq: s.seq, epoch: conn.epoch, clash: conn.mode === 'watch' ? 'watch' : 'moved' });
            return;
          }
          put(m.text, true);
          s.seq++;
          conn.send({ t: 'ack', seq: s.seq });
          s.conns.forEach(c => { if (c !== conn) c.send({ t: 'state', text: m.text, seq: s.seq }); });          // and on to everyone else
          return;
        }
        put(m.text, true);
        if (typeof m.seq === 'number') s.seq = m.seq;
        if (m.clash) { s.epoch = m.epoch; if (m.clash === 'moved') toast('Someone else moved at the same moment, so their move stands.'); }
      }
      if ((m.t === 'act' || m.t === 'undoAct') && s.role === 'host' && h.relay) {          // a guest's tap, done here on the game as it stands now
        if (conn.mode === 'watch') { conn.send({ t: 'state', text: current() || (hist.current && hist.current.text), seq: s.seq }); return; }
        onSaved();          // (so Undo keeps the game as it was before their tap)
        try {
          if (m.t === 'act') h.relay.run(m.action);
          else if (h.undo && h.undo.can(m.mode, m.seat)) h.undo.run(m.mode, m.seat);
          else { let w = ''; try { w = h.undo && h.undo.why ? h.undo.why(m.mode, m.seat) : ''; } catch (e) { w = ''; } conn.send({ t: 'toast', text: w || 'Nothing to undo.' }); }
        } catch (e) { if (root.console) console.error(e); }
        onSaved();
        return;
      }
      if (m.t === 'toast' && s.role !== 'host' && typeof m.text === 'string') toast(m.text);
      if (m.t === 'ack' && typeof m.seq === 'number' && s.role !== 'host') s.seq = m.seq;
      if (m.t === 'role' && s.role !== 'host') {
        const was = s.role;
        s.role = m.role === 'watcher' ? 'watcher' : 'guest'; s.seats = s.role === 'watcher' ? [] : m.seats || []; s.share = !!m.share;
        if (was !== s.role) toast(s.role === 'watcher' ? (s.peerName || 'The host') + ' switched you to watching.' : (s.peerName || 'The host') + ' let you play. Your moves show up on every screen.');
        if (S.panel === 'menu') openPanel('menu');
        refresh();
      }
      if (m.t === 'undoAsk') openPanel('undoask', { from: m.from || (s.role === 'host' ? conn.peerName : s.peerName) });
      if (m.t === 'undoYes' && S.askUndo) { S.askUndo = false; const text = hist.undo(S.mode, mine); if (text !== null) { put(text, false); pushState(text); } }
      if (m.t === 'undoNo' && S.askUndo) { S.askUndo = false; toast(((s.role === 'host' ? conn.peerName : s.peerName) || 'They') + ' said no.'); }
      if (m.t === 'bye') { if (s.role === 'host') { conn.close(); } else endSession((s.peerName || 'The host') + (m.removed ? ' disconnected you.' : ' ended the game.'), false); }
    }
    function send(msg) { const s = S.session; if (!s) return; s.conns.forEach(c => c.send(msg)); }
    // a move made on this screen goes to everyone: the host numbers it; a guest says which move it was made on, so the host can tell
    // whether someone else moved first
    function pushState(text) {
      const s = S.session; if (!s || s.role === 'watcher') return;
      if (s.role === 'host') { s.seq++; if (S.room && Date.now() - S.room.at > 600000) saveRoom(); s.conns.forEach(c => c.send({ t: 'state', text, seq: s.seq })); return; }
      if (h.relay) return;          // (their taps went to the host already: see TL.relay)
      s.conns.forEach(c => c.send({ t: 'state', text, base: s.seq, epoch: s.epoch }));
      s.seq++;
    }

    // ---------------- links opened on this page ----------------
    async function readHash() {
      const hash = root.location.hash || '';
      const room = /#tl-room=([A-Za-z0-9_-]{12,40})\.([A-Za-z0-9_-]+)/.exec(hash), game = TL.net.codeFrom(hash, 'tl-game');
      try {
        if (room) {
          const d = { code: room[1], inv: room[2] }, was = st.json('joined');
          if (S.session && S.session.role !== 'host') return;
          if (S.room && S.room.code === d.code) { clearHash(); return openPanel('ended', { title: 'This is your own link', why: 'Send it to the person you want to play with. They open it on their device.' }); }
          if (offline()) return openPanel('offline');
          if (was && was.code === d.code && Date.now() - was.at < KEEP) return doJoin(d);          // (a reloaded page: straight back in)
          const x = await TL.net.ask(d.code);
          if (!x.open) { clearHash(); return openPanel('ended', { why: 'That game has ended. Ask for a new link.' }); }
          openPanel('join', Object.assign(d, { by: x.by }));
        } else if (/#tl-(join|reply)=/.test(hash)) { clearHash(); openPanel('ended', { title: 'That is an old link', why: 'Joining takes just one link now. Ask for a new one.' }); }
        else if (game) {
          const x = await TL.net.unpack(game);
          if (!x || x.game !== h.id || typeof x.text !== 'string') throw new Error('That link is for a different game.');
          openPanel('opengame', { text: x.text, meta: { by: x.by } });
        }
      } catch (e) { clearHash(); openPanel('error', { why: 'That link could not be opened: ' + e.message }); }
    }

    // start: what is on the table now is the first snapshot
    const start = () => { onSaved(); resumeRoom(); readHash(); };
    root.addEventListener('hashchange', () => { if (/#tl-(room|game|join|reply)=/.test(root.location.hash)) readHash(); });
    if (st.get('joined') !== null && !/#tl-room=/.test(root.location.hash || '')) ownBack(false);          // (this page was a guest's and is now opened without the link)
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else setTimeout(start, 0);
    return api;
  }

  attach.ICON = ICON;          // (the pictures of the buttons, for t.undo(): scene.js)
  TL.attach = attach;
})(typeof window !== 'undefined' ? window : globalThis);
