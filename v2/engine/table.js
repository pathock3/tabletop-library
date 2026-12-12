/* =====================================================================
   TL TABLE: what every v2 game gets on screen without writing it.
   - Undo (and Redo in Playtest mode), from snapshots of the game's own auto-saves
   - a small menu: the undo rule, Play online, Let someone watch, Send this game as a link
   - online play: the other player's turns arrive on your screen; you can only tap on your own turn
   - watching: a read-only copy of the game that follows every move
   A game connects with TL.attach(hooks). The hooks are a few small functions that know the game's own save:
     id, title           which game (the id is the folder name)
     isSave(key)         is this storage key where the game keeps the game in progress?
     read()              the game in progress as saved text (also a finished game), or null on a menu
     load(text)          put this saved game on the table and redraw (as if it had just been resumed)
     info(text)          { game, turn, humans, names, over }: game = changes when a new game starts; turn = the seat
                         whose decision it is (-1 if nobody's); humans = seats people play; names = seat names
     same(a, b)          true when two saves differ only in screen details (optional)
     reveals(a, b)       true when going from a to b showed something hidden: a draw, a roll, a flip (optional)
     inGame()            a game is on the table (the buttons show only then)
     passive(on)         on: this screen only follows (computer players do not move here; someone else's device runs them)
     home()              go to the game's own menu
     online              true: two people can play it on two devices
     privateTurns        true: what the player whose turn it is sees is private (a memory game's peek)
     hidePrivate(on)     on: draw this screen without the current player's private details (optional; without it a curtain covers the
                         screen while someone else takes a private turn)
     dock                where the buttons sit: { x: 'left' | 'right', y: 'top' | 'bottom' }, or a function giving that (asked again at each redraw,
                         so the buttons can move off whatever this screen needs)
     undo                the game's own Undo, used instead of the toolkit's when nobody is connected (optional):
                         { can(mode), run(mode), why(mode), fairText, playtestText }; mode is 'fair' or 'playtest'.
                         fairText / playtestText replace the menu's descriptions of the two modes.
     historyMax          how many snapshots Undo keeps (optional; default 400)
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const REPLY_KEY = 'tl2-net-reply';

  const CSS = `
.tl-dock { position: fixed; z-index: 9995; display: flex; gap: 6px; pointer-events: none; }
.tl-dock[data-x=left] { left: max(8px, env(safe-area-inset-left)); } .tl-dock[data-x=right] { right: max(8px, env(safe-area-inset-right)); flex-direction: row-reverse; }
.tl-dock[data-y=bottom] { bottom: max(8px, env(safe-area-inset-bottom)); } .tl-dock[data-y=top] { top: max(8px, env(safe-area-inset-top)); }
.tl-dock[hidden] { display: none; }
.tl-b { pointer-events: auto; min-width: 44px; height: 44px; padding: 0 12px; border-radius: 22px; border: 1px solid rgba(255,255,255,.28); background: rgba(20,16,30,.72); color: #fff;
  font: 600 15px/1 -apple-system, BlinkMacSystemFont, system-ui, sans-serif; display: inline-flex; align-items: center; gap: 6px; cursor: pointer; touch-action: manipulation;
  -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); box-shadow: 0 2px 8px rgba(0,0,0,.35); -webkit-user-select: none; user-select: none; }
.tl-b[hidden] { display: none; }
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
    const hist = new TL.History({ info, same: (a, b) => (h.same ? h.same(a, b) : a === b), reveals: (a, b) => { try { return !!(h.reveals && h.reveals(a, b)); } catch (e) { return false; } }, max: h.historyMax });
    const S = {
      mode: st.get('undo') === 'playtest' ? 'playtest' : 'fair',
      session: null,          // { role: 'host' | 'guest' | 'watcher', conns: [], seats: [my seats], guestSeats: [...], peerName, share }
      remote: 0,              // > 0 while a game that came from the other device is being put on the table
      panel: null, toastT: null,
    };
    // May this screen show what only `seat` should see (a memory game's peek)? Yes when playing alone at one device, or on your own turn.
    TL.seesPrivate = seat => { const s = S.session; return !s || (s.role === 'watcher' ? !!s.share : s.seats.includes(seat)); };
    const api = { hooks: h, history: hist, state: S, undo: () => doUndo(), redo: () => doRedo(), refresh: () => refresh() };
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
      if ((r === 'new' || r === 'reset') && S.session && !S.remote && S.session.role !== 'watcher') send({ t: 'state', text });
      refresh();
    }
    let pending = false;
    TL.watchStorage(k => { if (!h.isSave(k) || pending) return; pending = true; Promise.resolve().then(() => { pending = false; onSaved(); }); });
    // a game that was resumed (or put up by its own menu) is not saved until its first move, so before every tap the
    // table looks at the game as it stands: the move that tap makes can then be undone back to it
    const look = e => { if (S.panel || dock.contains(e.target) || block.contains(e.target)) return; onSaved(); };
    function put(text, fromRemote) {
      if (fromRemote) S.remote++;
      try { h.load(text); } finally { if (fromRemote) Promise.resolve().then(() => { S.remote--; }); }
      onSaved();
    }

    // ---------------- the buttons ----------------
    const style = doc.createElement('style'); style.textContent = CSS; doc.head.appendChild(style);
    const dock = doc.createElement('div'); dock.className = 'tl-dock'; dock.dataset.x = (h.dock && h.dock.x) || 'left'; dock.dataset.y = (h.dock && h.dock.y) || 'bottom';
    dock.innerHTML = `<button class="tl-b tl-undo" aria-label="Undo">${ICON.undo}<span>Undo</span></button><button class="tl-b tl-redo" aria-label="Redo" hidden>${ICON.redo}</button><button class="tl-b tl-more" aria-label="New engine menu: undo, online play, watching">${ICON.more}</button>`;
    const block = doc.createElement('div'); block.className = 'tl-block'; block.hidden = true; block.innerHTML = '<div class="tl-pill"></div>';
    ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend', 'mousedown', 'mouseup'].forEach(t => block.addEventListener(t, e => { e.stopPropagation(); if (t !== 'touchstart' && t !== 'pointerdown') e.preventDefault(); }, true));
    const mount = () => { doc.body.appendChild(block); doc.body.appendChild(dock); };
    if (doc.body) mount(); else doc.addEventListener('DOMContentLoaded', mount);
    doc.addEventListener('pointerdown', look, true); doc.addEventListener('keydown', look, true);
    const $ = sel => dock.querySelector(sel);
    const tap = (el, f) => el.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); f(); });
    tap($('.tl-undo'), () => doUndo());
    tap($('.tl-redo'), () => doRedo());
    tap($('.tl-more'), () => openPanel('menu'));
    // the game's own tap handlers must not see taps on these buttons
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(t => dock.addEventListener(t, e => e.stopPropagation()));
    root.addEventListener('keydown', e => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z' || S.panel) return;
      if (/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) return;
      e.preventDefault(); if (e.shiftKey) doRedo(); else doUndo();
    });

    function refresh() {
      const inGame = (() => { try { return !!h.inGame(); } catch (e) { return false; } })();
      const s = S.session, inf = curInfo();
      dock.hidden = !(inGame || s);
      if (typeof h.dock === 'function') { let d = null; try { d = h.dock(); } catch (e) { d = null; } d = d || {}; dock.dataset.x = d.x || 'left'; dock.dataset.y = d.y || 'bottom'; }          // (a game whose free corner moves from screen to screen)
      const u = $('.tl-undo'), r = $('.tl-redo');
      const can = own() ? ownCan() : hist.undoTarget(S.mode, mine) >= 0;
      u.classList.toggle('off', !can); u.hidden = !!(s && s.role === 'watcher');
      r.hidden = !(S.mode === 'playtest' && !s && !own() && hist.canRedo());
      $('.tl-more').classList.toggle('live', !!s);
      // who may touch the screen
      let msg = '', curtain = false;
      if (s && inf) {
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
    const own = () => !!(h.undo && !S.session);
    const ownCan = () => { try { return !!h.undo.can(S.mode); } catch (e) { return false; } };
    function doUndo() {
      const s = S.session;
      if (s && s.role === 'watcher') return;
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
      if (s) send({ t: 'state', text });
    }
    function doRedo() {
      if (S.session || S.mode !== 'playtest') return;
      const text = hist.redoTo(mine);
      if (text !== null) put(text, false);
    }

    // ---------------- panels ----------------
    let scrim = null;
    function closePanel() { if (scrim) scrim.remove(); scrim = null; S.panel = null; refresh(); }
    function openPanel(kind, data) {
      if (scrim) scrim.remove();
      S.panel = kind;
      scrim = doc.createElement('div'); scrim.className = 'tl-scrim';
      scrim.innerHTML = `<div class="tl-card" role="dialog">${panelHTML(kind, data || {})}</div>`;
      scrim.addEventListener('click', e => { if (e.target === scrim && !['joining', 'invite'].includes(kind)) closePanel(); });
      ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click'].forEach(t => scrim.addEventListener(t, e => e.stopPropagation()));
      scrim.addEventListener('click', e => { const b = e.target.closest('[data-tl]'); if (b) { e.preventDefault(); act(b.dataset.tl, b, data || {}); } });
      scrim.addEventListener('change', e => { if (e.target.name === 'tl-mode') { S.mode = e.target.value; st.set('undo', S.mode); refresh(); } });
      doc.body.appendChild(scrim);
    }
    api.openPanel = openPanel; api.closePanel = closePanel;
    const linkBox = (link, what) => `<textarea readonly class="tl-link" aria-label="${esc(what)}">${esc(link)}</textarea>
      <div class="tl-row"><button class="tl-go" data-tl="share">Share…</button><button data-tl="copy">Copy</button></div>`;
    function panelHTML(kind, d) {
      const s = S.session, inf = curInfo(), inGame = (() => { try { return !!h.inGame(); } catch (e) { return false; } })();
      const humans = inf ? inf.humans || [] : [];
      const name = i => (inf && inf.names && inf.names[i]) || 'Player ' + (i + 1);
      if (kind === 'menu') {
        const undoOpts = s && s.role === 'watcher' ? '' : `<h3>Undo</h3>
          <label class="tl-opt"><input type="radio" name="tl-mode" value="fair" ${S.mode === 'fair' ? 'checked' : ''}><div><b>Fair play</b><span>${esc((h.undo && h.undo.fairText) || 'Take back your own moves in your turn, as long as nothing hidden was shown and nobody has played since.')}</span></div></label>
          <label class="tl-opt"><input type="radio" name="tl-mode" value="playtest" ${S.mode === 'playtest' ? 'checked' : ''}><div><b>Playtest</b><span>${esc((h.undo && h.undo.playtestText) || 'Undo and redo anything, back through the whole game. Dice and cards come out the same again.')}</span></div></label>`;
        const online = s ? `<h3>${s.role === 'watcher' ? 'Watching' : s.role === 'host' && s.watchOnly ? 'Being watched' : 'Online'}</h3>
          <p>${s.role === 'watcher' ? 'You are watching ' + esc(s.peerName || 'someone') + ' play.' : s.role === 'guest' ? 'You are playing ' + esc(s.peerName || 'someone') + ' online.' : esc(s.conns.length + ' connected: ' + s.conns.map(c => c.peerName || 'someone').join(', '))}</p>
          <button data-tl="stop">${s.role === 'host' ? 'Stop sharing this game' : 'Leave'}</button>
          ${s.role === 'host' ? `<button data-tl="watch">Let someone else watch too</button>` : ''}`
          : inGame ? `<h3>Play with others</h3>
          ${h.online && humans.length >= 2 ? '<button class="tl-go" data-tl="online">Play online…</button>' : ''}
          <button data-tl="watch">Let someone watch…</button>
          <button data-tl="sendgame">Send this game as a link…</button>
          <p class="tl-sub">${h.online ? (humans.length >= 2 ? 'Online play: one device each, no accounts, nothing to pay.' : 'To play online, start a game with two people in it, then come back here.') : 'This game is for one player, so others can watch.'}</p>` : '';
        return `<h2>New engine (beta)</h2><p class="tl-sub">${esc(h.title || '')}</p>${undoOpts}${online}
          <h3>More</h3><a class="tl-btn" href="../../index.html">Back to the new shelf</a><button data-tl="close">Close</button>`;
      }
      if (kind === 'online') {
        if (humans.length < 2) return '<h2>Play online</h2><p>Start a game with two people in it first, then come back here.</p><button data-tl="close">Close</button>';
        const def = humans[humans.length - 1];
        return `<h2>Play online</h2><p>Which seat does the other person play? You play the rest on this device.</p>
          ${humans.map(i => `<label class="tl-opt"><input type="radio" name="tl-seat" value="${i}" ${i === def ? 'checked' : ''}><div><b>${esc(name(i))}</b></div></label>`).join('')}
          <button class="tl-go" data-tl="mkinvite" data-role="player">Make the invite link</button><button data-tl="close">Cancel</button>`;
      }
      if (kind === 'watch') {
        return `<h2>Let someone watch</h2><p>They see each move as you make it, but cannot touch anything.</p>
          ${h.privateTurns ? `<label class="tl-opt"><input type="checkbox" name="tl-share"><div><b>Show them what only I can see</b><span>Off: they see what the whole table sees.</span></div></label>` : ''}
          <button class="tl-go" data-tl="mkinvite" data-role="watcher">Make the watch link</button><button data-tl="close">Cancel</button>`;
      }
      if (kind === 'making') return `<h2>${d.role === 'watcher' ? 'Watch link' : 'Invite link'}</h2><p>Making the link…</p>`;
      if (kind === 'invite') {
        return `<h2>${d.role === 'watcher' ? 'Watch link' : 'Invite link'}</h2>
          <p><b>1.</b> Send this link to the ${d.role === 'watcher' ? 'person who wants to watch' : 'other player'} (Messages, email, anything).</p>${linkBox(d.link, 'Invite link')}
          <p><b>2.</b> They send you a reply link. Open it on this device, or paste it here:</p>
          <textarea class="tl-paste" placeholder="Paste the reply link"></textarea>
          <button class="tl-go" data-tl="accept">Connect</button><button data-tl="cancelinvite">Cancel</button>
          <p class="tl-sub">Keep this page open until you are connected.</p>`;
      }
      if (kind === 'join') {
        const m = d.meta || {};
        return `<h2>${m.role === 'watcher' ? 'Watch ' + esc(m.by || 'a game') : esc(m.by || 'Someone') + ' invited you'}</h2>
          <p>${m.role === 'watcher' ? esc(m.by || 'Someone') + ' wants you to watch them play ' + esc(m.title || h.title || 'this game') + '. You will see each move, but cannot touch anything.' : 'Play ' + esc(m.title || h.title || 'this game') + ' online with ' + esc(m.by || 'them') + '.'}</p>
          <p class="tl-sub">Your own game on this device is kept and comes back when you leave.</p>
          <button class="tl-go" data-tl="join">${m.role === 'watcher' ? 'Watch' : 'Join'}</button><button data-tl="nojoin">Not now</button>`;
      }
      if (kind === 'joining') {
        return `<h2>Almost there</h2><p>Send this reply link back to <b>${esc((d.meta && d.meta.by) || 'them')}</b>. You will be connected as soon as they open it.</p>${linkBox(d.link, 'Reply link')}
          <p class="tl-sub">${esc(d.status || 'Waiting…')}</p><button data-tl="nojoin">Cancel</button>`;
      }
      if (kind === 'reply') return `<h2>Got the reply</h2><p>Go back to the tab with your game: it connects by itself. You can close this tab.</p><button data-tl="close">OK</button>`;
      if (kind === 'sendgame') {
        if (d.tooBig) return `<h2>Send this game</h2><p>This game is too big to fit in a link.</p><button data-tl="close">Close</button>`;
        return `<h2>Send this game as a link</h2><p>Whoever opens it gets this game exactly as it is now and can carry on from here. After their turn, they can send you a link back.</p>${linkBox(d.link, 'Game link')}<button data-tl="close">Done</button>`;
      }
      if (kind === 'opengame') return `<h2>Open this game?</h2><p>${esc((d.meta && d.meta.by) || 'Someone')} sent you a game of ${esc(h.title || 'this game')}. Opening it replaces the game in progress on this device.</p><button class="tl-go" data-tl="opengame">Open it</button><button data-tl="close">Not now</button>`;
      if (kind === 'undoask') return `<h2>Take back a move?</h2><p>${esc(d.from || 'The other player')} wants to undo. Is that OK?</p><div class="tl-row"><button class="tl-go" data-tl="undoyes">Yes</button><button data-tl="undono">No</button></div>`;
      if (kind === 'ended') return `<h2>The connection ended</h2><p>${esc(d.why || '')}</p><button data-tl="close">OK</button>`;
      if (kind === 'error') return `<h2>Something went wrong</h2><p>${esc(d.why || '')}</p><button data-tl="close">OK</button>`;
      return '';
    }
    async function act(what, el, d) {
      const box = () => scrim && scrim.querySelector('.tl-link');
      try {
        if (what === 'close') return closePanel();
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
        if (what === 'mkinvite') return makeInvite(el.dataset.role);
        if (what === 'accept') { const t = scrim.querySelector('.tl-paste').value; return acceptReply(t); }
        if (what === 'cancelinvite') { if (S.inviting) S.inviting.close(); S.inviting = null; return closePanel(); }
        if (what === 'join') return doJoin(d);
        if (what === 'nojoin') { if (S.joining) S.joining.close(); S.joining = null; clearHash(); return closePanel(); }
        if (what === 'opengame') { clearHash(); closePanel(); put(d.text, false); toast('Here is the game ' + ((d.meta && d.meta.by) || 'you were sent') + '.'); return; }
        if (what === 'stop') { endSession(S.session && S.session.role === 'host' ? 'You stopped sharing.' : 'You left.', true); return closePanel(); }
        if (what === 'undoyes') { send({ t: 'undoYes' }); return closePanel(); }
        if (what === 'undono') { send({ t: 'undoNo' }); return closePanel(); }
      } catch (e) {
        openPanel('error', { why: e && e.message ? e.message : String(e) });
      }
    }
    const here = () => root.location.origin + root.location.pathname;
    const clearHash = () => { try { root.history.replaceState(null, '', root.location.pathname + root.location.search); } catch (e) { /* fine */ } };

    // ---------------- online: the host ----------------
    async function makeInvite(role) {
      const inf = curInfo();
      let guestSeats = [];
      if (role === 'player') {
        const pick = scrim.querySelector('input[name=tl-seat]:checked');
        guestSeats = [pick ? +pick.value : inf.humans[inf.humans.length - 1]];
      }
      const share = !!(scrim.querySelector('input[name=tl-share]') || {}).checked;
      const myName = inf && inf.names ? (inf.humans.filter(i => !guestSeats.includes(i)).map(i => inf.names[i])[0] || '') : '';
      openPanel('making', { role });
      const conn = await TL.net.invite({ role, by: myName, title: h.title, game: h.id });
      S.inviting = conn; conn.role = role; conn.guestSeats = guestSeats; conn.share = share; conn.myName = myName;
      openPanel('invite', { role, link: here() + '#tl-join=' + conn.code });
      try { root.localStorage.removeItem(REPLY_KEY); } catch (e) { /* fine */ }
    }
    async function acceptReply(text) {
      const conn = S.inviting; if (!conn) return;
      const code = TL.net.codeFrom(text, 'tl-reply');
      if (!code) { toast('That does not look like a reply link.'); return; }
      const peer = await conn.accept(code);
      S.inviting = null;
      openPanel('making', { role: conn.role });
      scrim.querySelector('p').textContent = 'Connecting to ' + (peer.name || 'them') + '…';
      const t = setTimeout(() => { if (conn.state !== 'open') { conn.close(); openPanel('error', { why: 'Your two devices could not reach each other directly (some phone and work networks block that). You can still play by sending the game back and forth: Menu, then Send this game as a link.' }); } }, 25000);
      conn.on('open', () => {
        clearTimeout(t);
        const inf = curInfo();
        let s = S.session;
        if (!s) {
          const seats = conn.role === 'player' ? inf.humans.filter(i => !conn.guestSeats.includes(i)) : inf.humans.slice();
          s = S.session = { role: 'host', conns: [], seats, guestSeats: [], myName: conn.myName, share: conn.share, watchOnly: conn.role === 'watcher' };
        }
        if (conn.role === 'player') { s.guestSeats = s.guestSeats.concat(conn.guestSeats); s.watchOnly = false; }
        conn.peerName = peer.name || (conn.role === 'player' ? (inf.names && inf.names[conn.guestSeats[0]]) : 'a watcher');
        s.peerName = s.peerName || conn.peerName;
        s.conns.push(conn);
        conn.send({ t: 'hello', role: conn.role, seats: conn.guestSeats, by: conn.myName, text: current(), share: s.share || conn.share });
        conn.on('message', m => onMessage(conn, m));
        conn.on('close', () => { s.conns = s.conns.filter(c => c !== conn); if (conn.role === 'player') s.guestSeats = s.guestSeats.filter(i => !conn.guestSeats.includes(i)); toast((conn.peerName || 'Someone') + ' left.'); if (!s.conns.length) endSession('', false); refresh(); });
        closePanel();
        toast(conn.role === 'watcher' ? (conn.peerName || 'Someone') + ' is watching.' : 'Connected to ' + (conn.peerName || 'them') + '. Have fun!');
        refresh();
      });
    }
    // a reply link opened in another tab of this browser
    root.addEventListener('storage', e => { if (e.key === REPLY_KEY && e.newValue && S.inviting) pickReply(); });
    doc.addEventListener('visibilitychange', () => { if (!doc.hidden && S.inviting) pickReply(); });
    function pickReply() {
      let v = null; try { v = root.localStorage.getItem(REPLY_KEY); root.localStorage.removeItem(REPLY_KEY); } catch (e) { return; }
      if (v) acceptReply(v.split('|')[0]).catch(e => openPanel('error', { why: e.message }));
    }

    // ---------------- online: the guest or watcher ----------------
    async function doJoin(d) {
      openPanel('making', { role: d.meta && d.meta.role });
      scrim.querySelector('p').textContent = 'Making your reply link…';
      const conn = await TL.net.join(d.code, { name: '' });
      S.joining = conn;
      openPanel('joining', { meta: d.meta, link: here() + '#tl-reply=' + conn.code });
      conn.on('message', m => onMessage(conn, m));
      conn.on('close', () => { if (S.session) endSession('The other device went away.', false); else if (S.joining === conn) { S.joining = null; openPanel('ended', { why: 'The invite was cancelled.' }); } });
    }
    function startAsGuest(conn, m) {
      S.joining = null; clearHash();
      if (st.get('stash') === null) {          // your own games, kept while you play or watch theirs: the one on screen, and every save slot as it was
        const keys = {};
        try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (h.isSave(k)) keys[k] = localStorage.getItem(k); } } catch (e) { /* storage unavailable */ }
        st.setJSON('stash', { text: current(), keys });
      }
      S.session = { role: m.role === 'watcher' ? 'watcher' : 'guest', conns: [conn], seats: m.role === 'watcher' ? [] : m.seats || [], guestSeats: [], peerName: m.by, share: !!m.share };
      try { h.passive(true); } catch (e) { /* a game without computer players */ }
      hist.clear();
      closePanel();
      put(m.text, true);
      toast(m.role === 'watcher' ? 'Watching ' + (m.by || 'the game') + '.' : 'Connected. Have fun!');
    }
    function endSession(why, byMe) {
      const s = S.session; if (!s) return;
      S.session = null;
      s.conns.forEach(c => { try { c.send({ t: 'bye' }); } catch (e) { /* gone */ } setTimeout(() => c.close(), 300); });
      if (s.role !== 'host') {
        try { h.passive(false); } catch (e) { /* fine */ }
        const back = st.json('stash') || {}; st.del('stash');
        hist.clear();
        if (back.text) put(back.text, false); else { try { h.home(); } catch (e) { /* fine */ } }
        try {          // the save slots go back to how they were before the online game (theirs is not kept here)
          const keys = back.keys || {};
          for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (h.isSave(k) && !(k in keys)) localStorage.removeItem(k); }
          for (const k in keys) if (keys[k] !== null) localStorage.setItem(k, keys[k]);
        } catch (e) { /* storage unavailable */ }
      }
      if (why && !byMe) openPanel('ended', { why });
      refresh();
    }
    function onMessage(conn, m) {
      const s = S.session;
      if (m.t === 'hello' && !s) return startAsGuest(conn, m);
      if (!s) return;
      if (m.t === 'state' && typeof m.text === 'string') {
        if (s.role === 'host' && conn.role === 'watcher') return;          // a watcher cannot move
        put(m.text, true);
        if (s.role === 'host') s.conns.forEach(c => { if (c !== conn) c.send({ t: 'state', text: m.text }); });          // the host passes it on to the watchers
      }
      if (m.t === 'undoAsk') openPanel('undoask', { from: m.from || s.peerName });
      if (m.t === 'undoYes' && S.askUndo) { S.askUndo = false; const text = hist.undo(S.mode, mine); if (text !== null) { put(text, false); send({ t: 'state', text }); } }
      if (m.t === 'undoNo' && S.askUndo) { S.askUndo = false; toast((s.peerName || 'They') + ' said no.'); }
      if (m.t === 'bye') { if (s.role === 'host') { conn.close(); } else endSession((s.peerName || 'The host') + ' ended the game.', false); }
    }
    function send(msg) { const s = S.session; if (!s) return; s.conns.forEach(c => c.send(msg)); }

    // ---------------- links opened on this page ----------------
    async function readHash() {
      const hash = root.location.hash || '';
      const join = TL.net.codeFrom(hash, 'tl-join'), reply = TL.net.codeFrom(hash, 'tl-reply'), game = TL.net.codeFrom(hash, 'tl-game');
      try {
        if (join) { const meta = await TL.net.peek(join); openPanel('join', { code: join, meta }); }
        else if (reply) { try { root.localStorage.setItem(REPLY_KEY, reply + '|' + Date.now()); } catch (e) { /* fine */ } clearHash(); openPanel('reply'); }
        else if (game) {
          const x = await TL.net.unpack(game);
          if (!x || x.game !== h.id || typeof x.text !== 'string') throw new Error('That link is for a different game.');
          openPanel('opengame', { text: x.text, meta: { by: x.by } });
        }
      } catch (e) { clearHash(); openPanel('error', { why: 'That link could not be opened: ' + e.message }); }
    }

    // start: what is on the table now is the first snapshot
    const start = () => { onSaved(); readHash(); };
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else setTimeout(start, 0);
    return api;
  }

  TL.attach = attach;
})(typeof window !== 'undefined' ? window : globalThis);
