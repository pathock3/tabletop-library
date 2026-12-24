/* =====================================================================
   Torn Treasure: its own screen on the engine (engine/look.js). This is the v1 table, recreated: the scoreboard along the
   top with the big scores and each player's found maps under them (tap one to dig it), the line that says what happened,
   the sand board with its torn treasure-map faces, the dashed ring of a peek, End turn, the menu in the corner, the card
   that says whose turn it is, the two films (a map flying together, a chest being dug up), the rules reminders and the
   gem picture, the front screen (Campaign with its pips, Pass & Play with names, board size and reminders, the campaign's
   five opponents), How to play, Tiles, Settings and the end screen with its confetti. Its stylesheet is v1's
   (look.css.js, byte for byte); its drawings and words are v1's ui.js.
   The engine runs the rest: the rules (game.js), the computer opponents, Undo, saving, online play, sounds. A computer's
   turn is played one move at a time at the v1 pace and then stays on the table until you tap (look.pauseBefore), as in v1.
   ===================================================================== */
(function (root) {
  'use strict';
  const D = GAME_DATA, LV = D.campaign.levels;
  // the five opponents are characters (characters.js, Patrick Dec 24): Pip on the Beginner board, and so on
  const CH = typeof TornTreasureCharacters !== 'undefined' ? TornTreasureCharacters : {};
  const charOf = i => CH[(LV[i] || {}).id] || null, lvName = i => (charOf(i) || LV[i] || {}).name || '';
  const Cap = t => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);          // (the Sand Sphinx, at the start of a sentence)
  const COLORS = ['#4f8cff', '#ff5a5f', '#3ecf8e', '#f5a524'];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TT = () => root.TornTreasure;                  // game.js (loaded after this file): the board shapes
  const UNLOCK_ALL = typeof location !== 'undefined' && /[?&]unlock\b/.test(location.search);
  const levelIndexOf = id => LV.findIndex(l => l.id === id);
  const BOT_LEVEL = i => (i === 0 ? 'easy' : i === LV.length - 1 ? 'hard' : 'medium');          // the engine's level names for the campaign's opponents (each plays as its own level)

  // the page's shared drawings (v1 body.html)
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
  <radialGradient id="gSand" cx="40%" cy="35%" r="80%"><stop offset="0" stop-color="#c49d64"/><stop offset="1" stop-color="#8a6738"/></radialGradient>
  <pattern id="pSpeck" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r="1" fill="rgba(58,36,14,.5)"/><circle cx="10.5" cy="9" r="1.2" fill="rgba(58,36,14,.42)"/><circle cx="6" cy="13" r=".8" fill="rgba(58,36,14,.5)"/><circle cx="12" cy="2" r=".8" fill="rgba(255,232,176,.4)"/><circle cx="1.5" cy="10" r=".7" fill="rgba(255,232,176,.35)"/></pattern>
  <linearGradient id="gPlain" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9d7a8"/><stop offset="1" stop-color="#cdb27a"/></linearGradient>
  <linearGradient id="gAged" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1dfb0"/><stop offset="1" stop-color="#d5ba80"/></linearGradient>
  <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fae9b0"/><stop offset="1" stop-color="#e3be64"/></linearGradient>
  <linearGradient id="gGem" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#55435f"/><stop offset="1" stop-color="#271f31"/></linearGradient>
  <radialGradient id="gGlow"><stop offset="0" stop-color="#fff2b0" stop-opacity=".95"/><stop offset=".55" stop-color="#ffc83a" stop-opacity=".5"/><stop offset="1" stop-color="#ffc83a" stop-opacity="0"/></radialGradient>
  <linearGradient id="gJewel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8ff5e6"/><stop offset="1" stop-color="#1b9fb5"/></linearGradient>
</defs></svg>`;

  // ---------------- remembered on this device (v2's own keys: the old game's saves are never touched) ----------------
  const NS = 'tl2-fossil-frenzy-';
  const RECALL_KEY = NS + 'look-recall';          // (Pass & Play's rings, kept through a reload: the flips each player has not seen yet)
  const PASS_KEY = NS + 'look-passplay', TIPS_KEY = NS + 'look-tips', HINTS_KEY = NS + 'look-hints', DONE_KEY = NS + 'look-games-finished';
  const pref = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, String(v)); } catch (e) { /* storage unavailable: fine */ } },
    del: k => { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
    json: k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
  };
  function loadPass() {
    const cfg = { n: D.players.min, size: null, reminders: true, names: Array.from({ length: D.players.max }, (_, i) => 'Player ' + (i + 1)) };
    const s = pref.json(PASS_KEY);
    if (s && s.reminders === false) cfg.reminders = false;
    if (s && D.passBoards.some(b => b.id === s.size)) cfg.size = s.size;
    if (s && s.n >= D.players.min && s.n <= D.players.max) { cfg.n = s.n; (s.names || []).forEach((x, i) => { if (i < D.players.max && x) cfg.names[i] = String(x).slice(0, 14); }); }
    return cfg;
  }
  const hintsMode = () => (['auto', 'on', 'off'].includes(pref.get(HINTS_KEY)) ? pref.get(HINTS_KEY) : 'auto');
  const hintsVisible = () => hintsMode() === 'on' || (hintsMode() === 'auto' && !(+pref.get(DONE_KEY) > 0));
  const soundOn = () => !(root.TL && TL.sound && TL.sound.enabled && !TL.sound.enabled());
  function setSound(on) {
    if (TL.sound) TL.sound.on(!!on);
    try { const k = NS + 'settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.sound = !!on; localStorage.setItem(k, JSON.stringify(s)); } catch (e) { /* fine */ }
    if (on && TL.sound) TL.sound.play('tick');
  }
  const sfx = (name, afterMs = 0) => { const go = () => { try { if (TL.sound) TL.sound.play(name); } catch (e) { /* sound never breaks the game */ } }; if (afterMs) setTimeout(go, afterMs); else go(); };

  // ---------------- the screen's own state (what the v1 screen kept besides the game) ----------------
  const ui = { help: false, fossils: false, settings: null, menu: null, prevUp: new Set(), popTurn: -1, liftKey: '', prevPts: null, filmedTurn: -1,
               tip: null, what: null, fx: null, recall: [], tipsSeen: new Set(), lastEvent: '', say: '', slipBase: [], turnCard: false, cardDone: null,
               newGame: false, waiting: false, waitKey: '', holds: new Set(), ending: null, overSeen: false, outcome: null, endSounded: false, gameKey: '', pass: loadPass() };
  let api = null, F = null, st = null, $app = null, $fx = null, $live = null;

  // ---------------- the game as the v1 screen knew it, from what the engine shows this seat ----------------
  // (v1 read its own engine's state; here the same shape is built from the engine's view: a tile's number is known only when it is face up for this seat)
  function mirror(f) {
    const v = f.view, o = v.old, L = LV[v.level], known = new Map();
    for (const r of o.revealed) known.set(r.tid, { value: r.value, gem: r.gem });
    if (o.peeked) known.set(o.peeked.tid, { value: o.peeked.value, gem: o.peeked.gem });
    const tokens = o.tokens.map(t => Object.assign({ id: t.id, cell: t.cell, matched: t.matched, value: null, gem: false }, known.get(t.id) || {}));
    const tokenAt = o.cells.map(() => -1); for (const t of tokens) if (!t.matched) tokenAt[t.cell] = t.id;
    return {
      n: o.n, current: v.turn, phase: v.phase, over: !!v.over, result: v.result, turnNo: v.turnCount | 0, rules: v.rules,
      data: { tokens: L.tokens, matching: D.matching }, cells: o.cells, tokens, tokenAt, level: v.level, campaign: v.campaign,
      players: v.players.map((p, i) => ({ idx: i, sets: p.sets, banked: p.banked, points: p.points, poppedSets: p.poppedSets, roll: p.roll })),
      turn: { T: v.t.T, F: v.t.F, F2: v.t.F2, revealed: v.t.revealed.slice(), peeked: v.peekAt, matched: v.t.matched, banked: !!v.t.banked },
      lastBank: v.lastBank, matchedCount: v.matchedCount, slips: v.slips || [], gemPiece: v.gemPiece || {}, viewer: f.viewer,
    };
  }
  const isBot = i => !!(F && F.bots && F.bots[i] !== undefined);
  const seatName = i => (F && F.names && F.names[i]) || 'Player ' + (i + 1);
  const campaignMode = () => !!st && st.campaign !== null && st.campaign !== undefined;
  const hiddenOthers = s => s.tokens.filter(t => !t.matched && !s.turn.revealed.includes(t.id) && t.id !== s.turn.T);
  const status = s => ({ canBank: s.phase === 'action' && s.players[s.current].sets.length > 0,
    canEnd: !s.over && ['flipped', 'gemThird', 'resolved'].includes(s.phase), canFlipSecond: s.phase === 'gemThird' && hiddenOthers(s).length > 0 });
  const mine = () => !!st && !st.over && !isBot(st.current) && st.viewer === st.current && !ui.waiting;          // is it the turn of the person at this screen?
  const legal = (name, args) => (F ? F.moves : []).find(m => m.move === name && (!args || Object.keys(args).every(k => m.args && m.args[k] === args[k])));
  // Pass & Play: your peeked tile hides again once your second tile is no match (two gems: it stays, for the third tile)
  function pnpHides() {
    const T0 = st.turn.peeked !== null && st.turn.peeked !== undefined ? st.tokens[st.turn.peeked] : null, F0 = st.turn.F !== null && st.turn.F !== undefined ? st.tokens[st.turn.F] : null;
    return !campaignMode() && st.phase === 'flipped' && !!T0 && !!F0 && !(T0.gem && F0.gem);
  }
  // is a tile only the player whose turn it is may see still on the screen? (when not, the next player needs no hand-over card)
  const privateShowing = () => !!st && st.turn.peeked !== null && st.turn.peeked !== undefined && !st.turn.revealed.includes(st.turn.peeked) && !pnpHides() && !st.turn.banked;
  function play(name, args) { const m = legal(name, args); if (!m) return false; if (name === 'endTurn' && !campaignMode()) ui.skipCover = privateShowing() ? null : st.turnNo; api.move(m); return true; }

  // ---------------- holding the engine's computer player (a card, a reminder, a finished turn on the table) ----------------
  const syncHold = () => { if (api) api.hold(ui.holds.size > 0); };
  const stateKey = s => [s.turnNo, s.phase, s.turn.revealed.join('.'), s.matchedCount, s.over].join('|');
  function releaseWait() {
    if (!ui.waiting) return;
    ui.waiting = false; ui.holds.delete('wait'); syncHold();          // the computer's End turn is made now: a new frame comes in
  }

  // ---------------- rules reminders (v1: campaign once per device and only on the levels it names; Pass & Play once per game) ----------------
  function tipAllowed(id) {
    const c = D.coach[id];
    if (!c || !st) return false;
    if (campaignMode()) {
      if (c.levels && !c.levels.includes(LV[st.campaign].id)) return false;
      const seen = new Set(pref.json(TIPS_KEY) || []);
      if (seen.has(id)) return false;
      seen.add(id); pref.set(TIPS_KEY, JSON.stringify([...seen]));
      return true;
    }
    if (!ui.pass.reminders || ui.tipsSeen.has(id)) return false;
    ui.tipsSeen.add(id);
    return true;
  }
  function showTip(id, endsTurn = false) {
    if (ui.tip || !tipAllowed(id)) return false;
    ui.tip = { id, endsTurn }; ui.holds.add('tip'); syncHold();
    return true;
  }
  function askAboutGem(tid) {
    if (ui.what || ui.tip || !tipAllowed('gem')) return;
    ui.what = { tid };
  }
  // Pass & Play: the public flips of the other players since my last turn, so I can see them as if I had been watching (kept with their numbers)
  function noteFlips(p, s) {
    ui.recall = ui.recall.map(e => ({ ...e, to: e.to.filter(x => x !== p) })).filter(e => e.to.length);
    for (const tid of s.turn.revealed) if (!s.tokens[tid].matched && s.tokens[tid].value !== null) ui.recall.push({ tid, by: p, value: s.tokens[tid].value, gem: s.tokens[tid].gem, piece: s.gemPiece[tid], to: Array.from({ length: s.n }, (_, i) => i).filter(i => i !== p) });
    pref.set(RECALL_KEY, JSON.stringify({ key: ui.gameKey, turn: s.turnNo, recall: ui.recall }));
  }
  const recallFor = p => { const m = new Map(); for (const e of ui.recall) if (e.to.includes(p) && !st.tokens[e.tid].matched) m.set(e.tid, e); return m; };

  // ---------------- what a new frame from the engine means for the screen ----------------
  const animating = () => !!st && !st.over && isBot(st.current) && !ui.waiting && !ui.turnCard;          // a computer's turn being played, one move at a time
  const reducedMotion = () => (api ? api.reduced() : false);
  const gameKeyOf = s => [s.level, s.campaign, s.n, s.cells.length, s.players.map(p => p.roll).join('.'), (F.names || []).join('.')].join('|');
  function newGameReset() {
    endFx(false);
    Object.assign(ui, { prevUp: new Set(), popTurn: -1, liftKey: '', prevPts: null, filmedTurn: -1, tip: null, what: null, recall: [], tipsSeen: new Set(), lastEvent: '', say: '',
                        waiting: false, waitKey: '', ending: null, overSeen: false, outcome: null, endSounded: false, menu: null, help: false, fossils: false, settings: null });
    ui.holds.delete('wait'); ui.holds.delete('tip'); ui.holds.delete('card'); ui.turnCard = false;
    ui.slipBase = st.slips.slice();
    if (ui.newGame && st.turnNo === 0 && !ui.cardDone) { ui.turnCard = true; if (isBot(st.current)) ui.holds.add('card'); }          // the card that says who goes first (in Pass & Play the engine asks for it as the hand-over card)
    // a game picked up again (a reload, or Continue): the rings come back; a new game starts with none
    if (ui.newGame) pref.del(RECALL_KEY); else { const kept = pref.json(RECALL_KEY); if (kept && kept.key === ui.gameKey && Array.isArray(kept.recall) && kept.turn <= st.turnNo) ui.recall = kept.recall.filter(e => st.tokens[e.tid] && !st.tokens[e.tid].matched); }
    ui.newGame = false;
    syncHold();
  }
  function onFrame(prev, s) {
    // a finished computer turn that waited on the table is gone (its End turn was made, or the game moved under it: Undo)
    if (ui.waiting && stateKey(s) !== ui.waitKey) { ui.waiting = false; ui.holds.delete('wait'); syncHold(); }
    if (!prev) return false;
    let drew = false;
    if (s.turnNo !== prev.turnNo) {
      if (!campaignMode() && !prev.over) noteFlips(prev.current, prev);
      ui.what = null; ui.say = ''; ui.slipBase = s.slips.slice();
    }
    const sameTurn = s.turnNo === prev.turnNo, who = s.current, human = !isBot(who);
    // a map dug up: the chest opens and the points count up, then (mine) the turn ends
    if (sameTurn && s.turn.banked && !prev.turn.banked) {
      const ps = prev.players[who].sets, ns = s.players[who].sets;
      let k = ps.findIndex((x, i) => !ns[i] || ns[i].value !== x.value || ns[i].gem !== x.gem); if (k < 0) k = ps.length - 1;
      const set = ps[k], rect = tileRect(`.chip[data-p="${who}"] .setbtn[data-i="${k}"]`);
      if (human) ui.lastEvent = `${seatName(who)} dug up treasure: +${s.lastBank ? s.lastBank.base : ''}`;
      // the opponent reacts (Patrick Dec 24): its own line when it digs, another when you do; it fades by itself
      const ch = s.campaign !== null && s.campaign !== undefined ? charOf(s.campaign) : null;
      if (ch && TL.say && $app) TL.say($app.parentNode || $app, isBot(who) ? ch.mine : ch.yours, { who: Cap(ch.name), face: ch.face, colour: ch.colour });
      const done = human ? () => endTurnNow(s) : null;
      if (rect && set && canFx() && !s.over) { startDigFx(who, { value: set.value, gem: set.gem }, prev.players[who].points, s.players[who].points, rect, done); drew = true; }
      else { if (!human) { /* (its digging stays on the table, said in the line above the board) */ } else Promise.resolve().then(done); }
    }
    // a map found: both halves fly together and the map flies up to its player's maps; mine ends my turn when it lands
    else if (s.matchedCount > prev.matchedCount && s.turn.matched) {
      const film = canFx();
      const then = human && !s.over ? () => { if (!showTip('match', true)) endTurnNow(s); else draw(); } : null;
      if (film) { startMatchFx(s.turn.matched.slice(), who, { then }); drew = true; }
      else if (human && !s.over) showTip('match');
    }
    // a gem turned up: a small "What's that?" button (only if you tap it does a picture explain gems)
    if (s.matchedCount === prev.matchedCount) {
      const was = new Set(prev.turnNo === s.turnNo ? prev.turn.revealed.concat(prev.viewer === prev.current && prev.turn.T !== null ? [prev.turn.T] : []) : []);
      const now = s.turn.revealed.concat(s.viewer === s.current && s.turn.T !== null ? [s.turn.T] : []);
      for (const tid of now) if (!was.has(tid) && s.tokens[tid].gem) { askAboutGem(tid); break; }
    }
    return drew;
  }
  // my turn ends (after its film): only if the game is still where the film started
  function endTurnNow(at) {
    if (!st || st.over || stateKey(st) !== stateKey(at) || !mine()) return;
    ui.lastEvent = ui.lastEvent || '';
    play('endTurn');
  }

  // ---------------- the two little films (v1): a match, and digging a map up ----------------
  const BOARD_S = 34;
  const canFx = () => !reducedMotion() && typeof Element !== 'undefined' && !!Element.prototype.animate && !!$fx;
  const rectOf = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  const EASE = { in: 'cubic-bezier(.55,0,.9,.5)', out: 'cubic-bezier(.15,.7,.3,1)', io: 'cubic-bezier(.45,0,.2,1)', pop: 'cubic-bezier(.2,1.5,.4,1)' };
  const fxEl = (cls, c, w, h, html = '') => { const e = document.createElement('div'); e.className = cls; e.style.cssText = `left:${(c.x - w / 2).toFixed(1)}px;top:${(c.y - (h || w) / 2).toFixed(1)}px;width:${w.toFixed(1)}px;height:${(h || w).toFixed(1)}px`; e.innerHTML = html; $fx.appendChild(e); return e; };
  const go = (fx, el, keys, opts) => { const a = el.animate(keys, { fill: 'both', ...opts }); fx.anims.push(a); return a; };
  const at = (fx, ms, fn) => fx.timers.push(setTimeout(fn, ms));
  const squareHTML = (x, size) => { const tier = tierOf(x); return { tier, html: `${squareArt(tier)}<b class="v">${setLabel(x)}</b>`, cls: `setbtn flysq ${tier}`, size }; };
  const tileRect = sel => { const el = $app && $app.querySelector(sel); return el ? rectOf(el) : null; };

  function endFx(redraw = true) {
    const fx = ui.fx;
    if (!fx) return;
    fx.anims.forEach(a => { try { a.cancel(); } catch (e) { /* already finished */ } });
    fx.timers.forEach(clearTimeout);
    if (fx.raf) cancelAnimationFrame(fx.raf);
    if ($fx) $fx.innerHTML = '';
    ui.fx = null;
    if (fx.kind === 'dig') ui.prevPts = Object.assign({}, ui.prevPts, { [fx.player]: fx.to });
    if (fx.then && redraw) fx.then();
    if (!redraw) return;
    draw();
    if (fx.kind === 'dig') { const el = $app.querySelector(`.chip[data-p="${fx.player}"] .pts`); if (el) el.classList.add('bump'); }
  }

  function startMatchFx(tids, player, o = {}) {
    const A = D.anim.match;
    ui.filmedTurn = st.turnNo;
    ui.fx = { kind: 'match', player, hideSet: true, anims: [], timers: [], then: o.then || null };
    draw();
    const cells = tids.map(t => $app.querySelector(`.cell[data-id="${st.tokens[t].cell}"]`)), target = $app.querySelector('.setbtn.landing');
    if (!canFx() || cells.some(c => !c) || !target) { endFx(); return; }
    const fx = ui.fx, R = cells.map(rectOf).map(r => ({ ...r })), H = R[0].h, hexW = Math.sqrt(3) * 0.8 * (H / 2), n = tids.length, gem = n > 2;
    const order = R.map((r, i) => i).sort((a, b) => R[a].x - R[b].x), M = { x: R.reduce((a, r) => a + r.x, 0) / n, y: R.reduce((a, r) => a + r.y, 0) / n };
    const T = target ? rectOf(target) : M, tok = st.tokens[tids[0]], sq = squareHTML(tok, Math.max(hexW * (gem ? 1.7 : 1.4), 60));
    const tMeet = A.hold + A.lift + A.slide, tFly = tMeet + A.morph + A.pause, tEnd = tFly + A.fly, lift = 1.12;
    const col = COLORS[player];
    tids.forEach((tid, i) => {
      const pos = order.indexOf(i), r = R[i];
      let side, sign = 1, dest;
      if (!gem) { side = pos === 0 ? 0 : 3; sign = pos === 0 ? 1 : -1; dest = { x: M.x + (pos === 0 ? -1 : 1) * (hexW * lift) / 2, y: M.y }; }
      else { const ang = Math.atan2(M.y - r.y, M.x - r.x) * 180 / Math.PI; side = ((Math.round(ang / 60) % 6) + 6) % 6; const d = Math.hypot(M.x - r.x, M.y - r.y) || 1; dest = { x: M.x + (r.x - M.x) / d * hexW * 0.5, y: M.y + (r.y - M.y) / d * hexW * 0.5 }; }
      const vb = `viewBox="${-BOARD_S} ${-BOARD_S} ${2 * BOARD_S} ${2 * BOARD_S}" width="100%" height="100%"`;
      const el = fxEl('flyer', r, H, H, `<svg class="fl-plain" ${vb}><g class="tile">${mapFaceArt(0, 0, BOARD_S, st.tokens[tid], tid)}</g></svg><svg class="fl-torn" ${vb}><g class="tile">${mapFaceArt(0, 0, BOARD_S, st.tokens[tid], tid, { side, sign, seed: tids[0] })}</g></svg>`);
      go(fx, el.querySelector('.fl-plain'), [{ opacity: 1 }, { opacity: 0 }], { delay: A.hold, duration: A.lift });
      go(fx, el.querySelector('.fl-torn'), [{ opacity: 0 }, { opacity: 1 }], { delay: A.hold, duration: A.lift });
      const dx = dest.x - r.x, dy = dest.y - r.y;
      go(fx, el, [{ transform: 'none' }, { transform: `translateY(-8px) scale(${lift})` }], { delay: A.hold, duration: A.lift, easing: EASE.out });
      go(fx, el, [{ transform: `translateY(-8px) scale(${lift})` }, { transform: `translate(${dx}px,${dy - 8}px) scale(${lift})` }], { delay: A.hold + A.lift, duration: A.slide, easing: EASE.in });
      go(fx, el, [{ opacity: 1 }, { opacity: 0 }], { delay: tMeet + 40, duration: A.morph * 0.5 });
      el.style.opacity = '1';
    });
    const sqEl = fxEl(sq.cls, M, sq.size, sq.size, sq.html); sqEl.style.setProperty('--set', sq.size + 'px');
    const dx = T.x - M.x, dy = T.y - M.y, sc = T.w / sq.size;
    go(fx, sqEl, [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1.2)', offset: .6 }, { opacity: 1, transform: 'scale(1)' }], { delay: tMeet, duration: A.morph, easing: EASE.out });
    go(fx, sqEl, [{ transform: 'translate(0,0) scale(1) rotate(0deg)' }, { transform: `translate(${dx * .5}px,${dy * .5 - 60}px) scale(${(1 + sc) / 2 * 1.1}) rotate(-8deg)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(${sc}) rotate(0deg)` }], { delay: tFly, duration: A.fly, easing: EASE.io, composite: 'replace' });
    const ring = fxEl('shock', M, hexW * 1.3, hexW * 1.3); ring.style.borderColor = col;
    go(fx, ring, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: .9, transform: 'scale(.9)', offset: .25 }, { opacity: 0, transform: 'scale(2.1)' }], { delay: tMeet, duration: 420, easing: EASE.out });
    const board = $app.querySelector('.boardwrap');
    if (board) go(fx, board, [{ transform: 'none' }, { transform: 'translateY(4px)' }, { transform: 'none' }], { delay: tMeet, duration: 150, fill: 'none' });
    at(fx, tEnd, () => { if (ui.fx !== fx) return; fx.hideSet = false; if ($fx) $fx.innerHTML = ''; draw(); at(fx, A.settle, () => { if (ui.fx === fx) endFx(); }); });
  }

  function chestHTML() {
    return `<svg viewBox="0 0 100 100" width="100%" height="100%"><ellipse class="glow" cx="50" cy="46" rx="48" ry="36" fill="url(#gGlow)"/>
      <g class="coins"><ellipse cx="50" cy="52" rx="30" ry="10" fill="#f5c542" stroke="#a67513" stroke-width="2"/><circle cx="38" cy="47" r="6" fill="#ffd966" stroke="#a67513" stroke-width="1.6"/><circle cx="52" cy="44" r="6.5" fill="#ffe27a" stroke="#a67513" stroke-width="1.6"/><circle cx="63" cy="48" r="5.5" fill="#ffd966" stroke="#a67513" stroke-width="1.6"/></g>
      <rect x="16" y="52" width="68" height="34" rx="5" fill="#8a5a2b" stroke="#47290f" stroke-width="3"/><rect x="16" y="62" width="68" height="6" fill="#d9a33a"/><rect x="45" y="58" width="10" height="14" rx="2" fill="#f2c14e" stroke="#47290f" stroke-width="2"/>
      <g class="lid"><path d="M16,52 L16,40 Q16,26 50,26 Q84,26 84,40 L84,52Z" fill="#9c6633" stroke="#47290f" stroke-width="3"/><rect x="16" y="42" width="68" height="6" fill="#d9a33a"/></g></svg>`;
  }
  function startDigFx(player, x, from, to, rect, then) {
    const A = D.anim.dig;
    ui.fx = { kind: 'dig', player, shown: from, to, anims: [], timers: [], then: then || null, raf: 0 };
    draw();
    const pts = $app.querySelector(`.chip[data-p="${player}"] .pts`), board = $app.querySelector('.boardwrap');
    if (!canFx() || !pts || !board) { endFx(); return; }
    const fx = ui.fx, P = rectOf(pts), B = rectOf(board), N = to - from;
    const K = Math.max(140, Math.min(260, 0.4 * Math.min(B.w, B.h))), C = { x: B.x, y: B.y };
    const tRain = A.open + A.hold, tCount = tRain + A.rain * 0.5, tEnd = Math.max(tCount + A.count, tRain + A.rain + A.end);
    const chest = fxEl('chest', C, K, K, chestHTML()); chest.style.opacity = '0';
    go(fx, chest, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.12)', offset: .6 }, { opacity: 1, transform: 'scale(1)' }], { duration: A.open, easing: EASE.pop });
    const lid = chest.querySelector('.lid'), glow = chest.querySelector('.glow'), coins = chest.querySelector('.coins');
    if (lid) go(fx, lid, [{ transform: 'none' }, { transform: 'translate(8px,-14px) rotate(-52deg)' }], { delay: 30, duration: A.open * 0.9, easing: EASE.pop });
    if (glow) go(fx, glow, [{ opacity: 0 }, { opacity: 1 }], { delay: 40, duration: A.open * 0.8 });
    if (coins) go(fx, coins, [{ transform: 'translateY(10px)' }, { transform: 'none' }], { delay: 30, duration: A.open, easing: EASE.pop });
    go(fx, chest, [{ opacity: 1 }, { opacity: 0 }], { delay: tRain, duration: A.end, composite: 'replace' });
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + 0.3, R = K * (0.5 + (i % 3) * 0.14), coin = fxEl('coin', { x: C.x, y: C.y - K * 0.05 }, 16, 16);
      go(fx, coin, [{ opacity: 0, transform: 'translate(0,0) scale(.5)' }, { opacity: 1, transform: `translate(${Math.cos(ang) * R * .6}px,${Math.sin(ang) * R * .6 - 20}px) scale(1)`, offset: .4 }, { opacity: 0, transform: `translate(${Math.cos(ang) * R}px,${Math.sin(ang) * R + 14}px) scale(.6)` }], { delay: 40 + (i % 3) * 25, duration: 480, easing: EASE.out });
    }
    const plus = fxEl('plus', { x: C.x, y: C.y - K * 0.1 }, 120, 64, `+${N}`), dx = P.x - C.x, dy = P.y - (C.y - K * 0.1);
    go(fx, plus, [{ opacity: 0, transform: 'translate(0,10px) scale(.6)' }, { opacity: 1, transform: 'translate(0,-8px) scale(1.2)', offset: .25 }, { opacity: 1, transform: `translate(${dx * .6}px,${dy * .6}px) scale(1)`, offset: .75 }, { opacity: 0, transform: `translate(${dx}px,${dy}px) scale(.7)` }], { delay: 60, duration: A.open + A.hold + A.rain - 60, easing: EASE.io });
    if ($live) $live.textContent = `${seatName(player)} dug up treasure: +${N}`;
    const start = performance.now() + tCount;
    const tick = now => {
      if (ui.fx !== fx) return;
      const u = Math.min(1, Math.max(0, (now - start) / A.count)), v = Math.round(from + (to - from) * (1 - Math.pow(1 - u, 3)));
      if (v !== fx.shown) { fx.shown = v; const el = $app.querySelector(`.chip[data-p="${player}"] .pts`); if (el) el.textContent = v; }
      if (u < 1) fx.raf = requestAnimationFrame(tick);
    };
    fx.raf = requestAnimationFrame(tick);
    at(fx, tEnd, () => { if (ui.fx === fx) endFx(); });
  }

  // ---------------- taps ----------------
  function cellTap(id) {
    if (animating()) { api.hurry(); return; }                                       // a tap skips ahead through an opponent's moves
    if (st.over || ui.turnCard || ui.tip) return;
    releaseWait();                                                                   // a computer's finished turn on the table: my tap ends it and starts my own
    if (st.over || ui.waiting || !mine()) { draw(); return; }
    ui.lastEvent = '';
    const tid = st.tokenAt[id], T = st.turn.T, Fp = st.turn.F;
    if (st.phase === 'peeked' && tid === T) return;                                 // the tile I peeked at: tapping it does nothing
    if (st.phase === 'action') { if (tid >= 0) play('peek', { tid }); }
    else if (st.phase === 'peeked') { if (tid >= 0) play('flip', { tid }); }
    else if (st.phase === 'flipped') {
      const A = st.tokens[T], B = st.tokens[Fp];
      if (tid >= 0 && tid !== T && tid !== Fp && A.gem && B.gem && play('third', { tid })) return;          // two gems: tapping a third IS the consent to reveal mine
      play('endTurn');                                                               // anything else, once I have flipped: tap anywhere ends the turn
    } else if (st.phase === 'gemThird') {
      if (tid >= 0 && tid !== T && tid !== Fp && play('flipSecond', { tid })) return;
      play('endTurn');
    } else if (st.phase === 'resolved') play('endTurn');
    draw();
  }
  function setTap(i) {
    if (animating()) { api.hurry(); return; }
    if (st.over || ui.turnCard || ui.tip) return;
    releaseWait();
    if (st.over || ui.waiting || !mine()) { draw(); return; }
    play('bank', { set: i });          // digging is the whole turn: its film plays, then the turn ends (onFrame)
  }
  const tapEndsTurn = () => !!st && !st.over && !ui.turnCard && !ui.tip && !ui.fx && !ui.waiting && !animating() && mine() && status(st).canEnd;
  function onClick(e) {
    if (ui.fx) { endFx(); return; }
    if (st && st.over && ui.ending && !ui.overSeen && !animating() && !(e.target.closest && e.target.closest('[data-act=menu], [data-act=menu-close]'))) { ui.overSeen = true; endSound(); draw(); return; }          // the board has been seen: now the results
    const el = e.target.closest('[data-act]');
    if (!el) {
      if (ui.menu || ui.help || ui.fossils || ui.settings || ui.tip) return;
      if (animating()) { api.hurry(); return; }
      if (tapEndsTurn()) { play('endTurn'); draw(); }
      return;
    }
    const d = el.dataset;
    switch (d.act) {
      case 'results': ui.overSeen = true; endSound(); break;
      case 'begin': {
        ui.turnCard = false; ui.holds.delete('card'); ui.lastEvent = '';
        const done = ui.cardDone; ui.cardDone = null;
        if (done) done();
        if (!campaignMode() && st) for (const [tid, e2] of recallFor(st.current)) if (e2.gem) { askAboutGem(tid); break; }          // someone showed a gem: say how gems work
        syncHold(); break;
      }
      case 'what': ui.tip = { id: 'gem', visual: true, endsTurn: false }; ui.what = null; ui.holds.add('tip'); syncHold(); break;
      case 'tip-ok': { const t = ui.tip; ui.tip = null; ui.holds.delete('tip'); syncHold(); if (t && t.endsTurn) endTurnNow(st); break; }
      case 'cell': return cellTap(+d.id);
      case 'set': return setTap(+d.i);
      case 'end':
        if (animating()) { api.hurry(); return; }
        if (st.over || ui.turnCard || ui.tip) break;
        if (ui.waiting) releaseWait(); else if (status(st).canEnd && mine()) play('endTurn');
        break;
      case 'hints': pref.set(HINTS_KEY, d.v); break;
      case 'sound': setSound(d.v ? d.v === 'on' : !soundOn()); break;
      case 'help': ui.help = true; ui.menu = null; break;
      case 'settings': ui.settings = 'open'; ui.menu = null; break;
      case 'closesettings': ui.settings = null; break;
      case 'unlock-ask': ui.settings = 'unlock'; break;
      case 'unlock-no': ui.settings = 'open'; break;
      case 'unlock-yes': unlockAll(ui.ctx); ui.settings = 'open'; break;
      case 'reset-ask': ui.settings = 'reset'; break;
      case 'reset-yes': resetCampaign(ui.ctx); ui.settings = 'open'; break;
      case 'reset-no': ui.settings = 'open'; break;
      case 'closehelp': ui.help = false; break;
      case 'fossils': ui.fossils = true; ui.menu = null; break;
      case 'closefossils': ui.fossils = false; break;
      case 'menu': ui.menu = ui.menu ? null : 'open'; break;
      case 'menu-close': ui.menu = null; break;
      case 'menu-ask': ui.menu = d.v; break;
      case 'more': ui.menu = null; draw(); api.menu(); return;          // the engine's menu: Undo, online play, the game log, printing, Tabletop Simulator
      case 'retry': ui.menu = null; ui.newGame = true; api.again(); return;
      case 'quit': ui.menu = null; ui.help = false; ui.fossils = false; ui.settings = null; ui.tip = null; ui.gameKey = ''; api.home(); return;          // (whatever comes back to the table next starts the screen afresh)          // leaving keeps the game: Continue is on the Main Menu
      case 'replay': if (api && ui.ending) { ui.replaying = true; draw(); if (!api.replay(() => { ui.replaying = false; ui.quiet = true; draw(); })) { ui.replaying = false; draw(); } } return;          // the whole game again (the engine's replay); then back to these results
      case 'again': case 'home': case 'next': { const E = ui.ending; if (!E) return; ui.ending = null; ui.newGame = d.act !== 'home'; E.resolve(d.act === 'next' ? E.next : d.act); return; }
      default: return;
    }
    draw();
  }

  // ---------------- drawing (v1 ui.js) ----------------
  const hexPts = (cx, cy, r) => Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 180) * (60 * i - 30); return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1); }).join(' ');
  const dashStyle = r => { const p = r / 3, dash = p * 0.6, gap = p - dash; return `stroke-dasharray:${dash.toFixed(2)} ${gap.toFixed(2)};stroke-dashoffset:${(dash + gap / 2).toFixed(2)}`; };
  const setLabel = s => (s.gem ? `💎<small class="gw">${s.value}</small>` : s.value);
  const THEME = D.theme, TIERS = THEME.tiers;
  const tierOf = t => (t.gem ? 'gem' : TIERS.find(x => t.value <= x.upTo).id);
  const rad = deg => (deg * Math.PI) / 180;
  const f1 = n => n.toFixed(1);
  const gemPiece = (tid, t) => (t && t.piece !== undefined ? t.piece : st && st.gemPiece[tid] !== undefined ? st.gemPiece[tid] : tid % 3);
  const TEAR = [[1, -.8, .9, -1], [-1, .9, -.7, 1], [.8, -1, .8, -.9]];
  function tornHex(cx, cy, r, side, sign = 1, seed = 0) {
    const v = Array.from({ length: 6 }, (_, k) => [cx + r * Math.cos(rad(60 * k - 30)), cy + r * Math.sin(rad(60 * k - 30))]);
    let d = `M${f1(v[0][0])},${f1(v[0][1])}`;
    for (let k = 0; k < 6; k++) {
      const a = v[k], b = v[(k + 1) % 6];
      if (k === side) for (let m = 1; m <= 4; m++) {
        const u = m / 5, o = sign * r * 0.09 * (sign < 0 ? TEAR[seed % 3].slice().reverse() : TEAR[seed % 3])[m - 1];
        d += ` L${f1(a[0] + (b[0] - a[0]) * u + o * Math.cos(rad(60 * k)))},${f1(a[1] + (b[1] - a[1]) * u + o * Math.sin(rad(60 * k)))}`;
      }
      d += ` L${f1(b[0])},${f1(b[1])}`;
    }
    return d + 'Z';
  }
  function sandArt(x, y, S, tid) {
    const r = S * 0.8, w = (tid % 3) * 0.06;
    return `<polygon class="sand" points="${hexPts(x, y, r)}"/><polygon class="speck" points="${hexPts(x, y, r)}"/>
      <path class="ripple" d="M${f1(x - r * (.5 - w))},${f1(y + r * .18)} q${f1(r * .2)},${f1(-r * .14)} ${f1(r * .4)},0 t${f1(r * .4)},0"/>
      <path class="ripple" d="M${f1(x - r * .2)},${f1(y - r * .38)} q${f1(r * .18)},${f1(-r * .12)} ${f1(r * .36)},0 t${f1(r * .36)},0"/>
      <ellipse cx="${f1(x + r * (.4 - w))}" cy="${f1(y + r * .52)}" rx="${f1(r * .09)}" ry="${f1(r * .06)}" fill="rgba(58,36,14,.55)"/>`;
  }
  const jewel = (x, y, u) => { const P = pts => pts.map(([a, b]) => `${f1(x + a * u)},${f1(y + b * u)}`).join(' ');
    return `<polygon points="${P([[-.5, -.18], [-.3, -.5], [.3, -.5], [.5, -.18], [0, .55]])}" fill="url(#gJewel)" stroke="#e9fffb" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M${P([[-.5, -.18]])} L${P([[.5, -.18]])} M${P([[-.3, -.5]])} L${P([[-.14, -.18]])} L${P([[0, .55]])} M${P([[.3, -.5]])} L${P([[.14, -.18]])} L${P([[0, .55]])}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1.1"/>`; };
  function mapFaceArt(x, y, S, t, tid, o = {}) {
    const r = S * 0.8, tier = tierOf(t), piece = t.gem ? gemPiece(tid, t) : 0;
    const side = o.side !== undefined ? o.side : -1, seed = o.seed !== undefined ? o.seed : tid;
    const rot = t.gem ? piece * 40 : (tid * 47) % 360;
    const X = (a, b) => `${f1(x + r * a)},${f1(y + r * b)}`;
    let g = `<path class="parch ${tier}" d="${tornHex(x, y, r, side, o.sign || 1, seed)}"/>`;
    g += `<g transform="rotate(${rot} ${x} ${y})" opacity="${t.gem ? .8 : .42}"><path class="det ${tier}" stroke-width="2" d="M${X(-.62, .34)} Q${X(-.3, .08)} ${X(0, .3)} T${X(.62, .16)}"/>
      <path class="det dot ${tier}" d="M${X(-.6, -.42)} Q${X(-.1, -.2)} ${X(.34, -.46)}"/>
      <path class="det xmark" d="M${X(.28, .5)} L${X(.5, .72)} M${X(.5, .5)} L${X(.36, .64)}"/></g>`;
    if (tier === 'aged') g += `<g class="det aged" opacity=".8" transform="translate(${f1(x - r * .55)} ${f1(y - r * .5)})"><path d="M0,${f1(-r * .2)} L${f1(r * .05)},${f1(-r * .05)} L${f1(r * .2)},0 L${f1(r * .05)},${f1(r * .05)} L0,${f1(r * .2)} L${f1(-r * .05)},${f1(r * .05)} L${f1(-r * .2)},0 L${f1(-r * .05)},${f1(-r * .05)}Z" stroke-width="1.6" fill="rgba(29,63,134,.25)"/></g>`;
    if (tier === 'gold') g += `<polygon class="det border" points="${hexPts(x, y, r * 0.84)}" stroke-dasharray="none"/><polygon class="det border" points="${hexPts(x, y, r * 0.74)}" opacity=".5"/>`;
    if (t.gem) g += `${jewel(x, y - r * .12, r * .78)}<text class="num gem" x="${f1(x)}" y="${f1(y + r * .66)}">${t.value}</text>`;
    else g += `<text class="num ${tier}" x="${f1(x)}" y="${f1(y + 1)}">${t.value}</text>`;
    return g;
  }
  function squareArt(tier) {
    const ornate = tier === 'gem';
    return `<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="2" y="2" width="56" height="56" rx="7" class="parch ${tier}" stroke-width="3"/>
      ${tier === 'gold' || ornate ? `<rect x="6.5" y="6.5" width="47" height="47" rx="4" class="det border" fill="none"/>` : ''}${ornate ? `<rect x="10" y="10" width="40" height="40" rx="3" class="det border" fill="none" opacity=".5"/>` : ''}
      <path class="det dot ${tier}" opacity=".6" d="M9,50 Q20,36 30,42 T49,14" stroke-width="2.6"/>
      <path class="det xmark" opacity=".95" d="M38,38 L52,52 M52,38 L38,52" stroke-width="5"/></svg>`;
  }
  const mapBtn = (x, i, { tag = 'span', cls = '', act = false } = {}) => {
    const tier = tierOf(x), v = setLabel(x);
    return `<${tag} class="setbtn ${tier}${cls ? ' ' + cls : ''}${act ? ' act' : ''}" data-i="${i}"${act ? ` data-act="set" aria-label="Dig this map (${x.gem ? 'gem map, ' : ''}${x.value})"` : ''}>${squareArt(tier)}<b class="v">${v}</b></${tag}>`;
  };

  function boardSVG() {
    const S = 34, W = Math.sqrt(3) * S, color = COLORS[st.current];
    const pos = c => ({ x: W * (c.q + c.r / 2), y: 1.5 * S * c.r });
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const c of st.cells) { const p = pos(c); x0 = Math.min(x0, p.x - W / 2); x1 = Math.max(x1, p.x + W / 2); y0 = Math.min(y0, p.y - S); y1 = Math.max(y1, p.y + S); }
    const human = !isBot(st.current) && !ui.waiting;
    const revealed = new Set(st.turn.revealed), peekTid = st.turn.peeked;
    // a computer's peek: the tile lifts (the number stays hidden), once, as it happens
    const key = st.turnNo + ':' + peekTid;
    const lift = animating() && st.phase === 'peeked' && peekTid !== null && ui.liftKey !== key;
    if (animating() && st.phase === 'peeked') ui.liftKey = key;
    // Pass & Play (Patrick Dec 24): the tile you peeked at is for you; once your second tile is no match, it hides again,
    // so you can show the screen to the next player (and they need no hand-over card). Two gems: it stays, for the third tile.
    const peekShown = peekTid !== null && human && st.viewer === st.current && st.tokens[peekTid] && st.tokens[peekTid].value !== null && !pnpHides();          // my own peeked number stays showing until my turn ends
    const recall = !campaignMode() && human && !ui.turnCard && !st.over ? recallFor(st.current) : new Map();
    const nowUp = new Set([...revealed, ...recall.keys(), ...(peekShown ? [peekTid] : [])]);
    const flipped = tid => nowUp.has(tid) !== ui.prevUp.has(tid);
    const tearOf = tid => {
      const m = st.turn.matched || [];
      if (!m.includes(tid)) return {};
      const me = pos(st.cells[st.tokens[tid].cell]), others = m.filter(i => i !== tid).map(i => pos(st.cells[st.tokens[i].cell]));
      const ox = others.reduce((a, q) => a + q.x, 0) / others.length, oy = others.reduce((a, q) => a + q.y, 0) / others.length;
      const ang = Math.atan2(oy - me.y, ox - me.x) * 180 / Math.PI;
      return { side: ((Math.round(ang / 60) % 6) + 6) % 6, sign: m.length === 2 && tid === Math.max(...m) ? -1 : 1, seed: m[0] };
    };
    let out = '';
    for (const c of st.cells) {
      const { x, y } = pos(c);
      let tid = st.tokenAt[c.id];
      if (tid < 0 && !ui.fx && !(ui.tip && ui.tip.endsTurn) && ui.filmedTurn !== st.turnNo) { const m = (st.turn.matched || []).find(i => st.tokens[i].cell === c.id); if (m !== undefined) tid = m; }
      let g = `<g class="cell" data-act="cell" data-id="${c.id}"><polygon class="bg" points="${hexPts(x, y, S)}"/>`;
      if (tid < 0 && (st.turn.matched || []).some(i => st.tokens[i].cell === c.id)) g += `<polygon class="gone" style="stroke:${color}" points="${hexPts(x, y, S * 0.8)}"/>`;
      if (tid >= 0) {
        const seen = recall.get(tid), t = seen && !revealed.has(tid) ? Object.assign({}, st.tokens[tid], { value: seen.value, gem: seen.gem, piece: seen.piece }) : st.tokens[tid];
        const up = revealed.has(tid) && t.value !== null, peeking = peekShown && tid === peekTid, seenBy = seen ? seen.by : undefined;
        const shown = up || peeking || seenBy !== undefined;
        const lifting = lift && tid === peekTid;
        g += `<g class="tile${up || seenBy !== undefined ? ' up' : ''}${seenBy !== undefined ? ' seen' : ''}${peeking ? ' peek' : ''}${flipped(tid) ? ' flipin' : ''}${lifting ? ' lift' : ''}">`;
        g += shown ? mapFaceArt(x, y, S, t, tid, tearOf(tid)) : sandArt(x, y, S, tid);
        g += '</g>';
        if (up) g += `<polygon class="ring" style="stroke:${color}" points="${hexPts(x, y, S * 0.9)}"/>`;
        else if (seenBy !== undefined) g += `<polygon class="ring" style="stroke:${COLORS[seenBy]}" points="${hexPts(x, y, S * 0.9)}"/>`;
        else if (tid === peekTid) g += `<polygon class="ring peekring${lifting ? ' pulse' : ''}" style="stroke:${color};${dashStyle(S * 0.9)}" points="${hexPts(x, y, S * 0.9)}"/>` + (lifting ? `<text class="eye" x="${x}" y="${y - S * 0.95}">👁</text>` : '');
      }
      out += g + '</g>';
    }
    ui.prevUp = nowUp;
    const pad = 4;
    return `<svg class="board" viewBox="${(x0 - pad).toFixed(1)} ${(y0 - pad).toFixed(1)} ${(x1 - x0 + 2 * pad).toFixed(1)} ${(y1 - y0 + 2 * pad).toFixed(1)}" preserveAspectRatio="xMidYMid meet">${out}</svg>`;
  }

  // who acts next: whoever's turn it is, or, while an opponent's finished turn is still on the board, the player after it
  const actor = () => (ui.waiting ? (st.current + 1) % st.n : st.current);
  const seatOrder = () => { const idx = st.players.map(p => p.idx); const h = campaignMode() ? idx.find(i => !isBot(i)) : undefined; return h === undefined ? idx : [h, ...idx.filter(i => i !== h)]; };
  function chipsHTML() {
    const was = ui.prevPts, now = {}, fx = ui.fx;
    const who = actor();
    const tappable = !fx && !ui.tip && !animating() && !ui.turnCard && !st.over && !isBot(who) && (ui.waiting || status(st).canBank) && (ui.waiting || st.viewer === who);
    const html = seatOrder().map(i => st.players[i]).map(p => {
      const v = p, points = fx && fx.kind === 'dig' && fx.player === p.idx ? fx.shown : v.points;
      now[p.idx] = points;
      const bump = was && was[p.idx] !== undefined && was[p.idx] !== points && !fx;
      const hiding = !!fx && fx.kind === 'match' && fx.hideSet && fx.player === p.idx;
      const matchedShown = p.idx === st.current && !!st.turn.matched;
      const bankable = tappable && p.idx === who && v.sets.length > 0, last = v.sets.length - 1;
      const sets = (v.sets.length ? v.sets.map((x, i) => ({ x, i })).sort((a, b) => b.x.value - a.x.value || a.i - b.i).map(({ x, i }) => {
        const cls = [ui.popTurn !== st.turnNo && matchedShown && !hiding && i === last ? 'pop' : '', hiding && i === last ? 'landing' : '', ui.tip && ui.tip.id === 'match' && p.idx === st.current && i === last ? 'spot' : ''].filter(Boolean).join(' ');
        const act = tappable && p.idx === who;
        return mapBtn(x, i, { tag: act ? 'button' : 'span', cls, act });
      }).join('') : '<span class="slot"></span>');
      if (p.idx === st.current && matchedShown && !hiding) ui.popTurn = st.turnNo;
      return `<div class="chip${p.idx === st.current ? ' cur' : ''}" data-p="${p.idx}" style="--c:${COLORS[p.idx]}"><div class="nm"><span class="dot"></span>${esc(seatName(p.idx))}${isBot(p.idx) ? ' 🤖' : ''}</div>${ui.say && p.idx === st.current && ui.waiting ? `<span class="say">${esc(ui.say)}</span>` : ''}<div class="pts${bump ? ' bump' : ''}" aria-label="${points} points">${points}</div><div class="sets" style="--n:${Math.max(v.sets.length, 1)}">${sets}</div>${bankable ? '<span class="bankcap">Tap to dig</span>' : ''}</div>`;
    }).join('');
    ui.prevPts = now;
    return html;
  }

  function hint() {
    if (st.over && !animating()) return '';
    if (ui.tip && ui.tip.endsTurn) return '';
    if (ui.fx && ui.fx.kind === 'match') return 'A match! The map goes up to your maps.';
    if (ui.fx && ui.fx.kind === 'dig') return '';
    if (animating()) {
      const name = seatName(st.current), t = st.turn;
      const k = st.phase === 'peeked' ? 'peek' : st.phase === 'flipped' ? 'flipOther' : st.phase === 'gemThird' ? 'flipOwn' : st.phase === 'resolved' ? (t.banked ? 'bank' : t.F2 !== null && t.F2 !== undefined ? 'flipSecond' : 'flipOwn') : null;
      return { null: '', peek: `${name} peeks at a tile (the number stays hidden).`, flipOther: `${name} flips another tile.`,
               flipOwn: `${name} flips the tile it peeked at.`, flipSecond: `${name} flips a third tile.`, bank: `${name} digs a map.` }[k] || '';
    }
    if (ui.waiting) {
      const t = st.turn;
      if (t.banked) return 'Tap a tile to start your turn.';
      return t.peeked !== null ? 'It peeked at the dashed ring and flipped the other. Tap a tile to start your turn.' : 'Tap a tile to start your turn.';
    }
    if (ui.turnCard || !mine()) return '';
    const s = status(st);
    switch (st.phase) {
      case 'action': return (s.canBank ? 'Tap a tile to peek — or tap one of your maps at the top to dig it (that ends your turn).' : 'Tap a tile to peek.') + (!campaignMode() && recallFor(st.current).size ? ' Ringed tiles: flipped since your last turn.' : '');
      case 'peeked': return 'Tap another tile to flip it.';
      case 'flipped': return st.tokens[st.turn.F].gem ? 'A gem piece! If yours is one too, tap a third tile to go for the gem map — or tap anywhere else to end your turn.' : !campaignMode() ? 'No match — your tile is hidden again. Tap anywhere to end your turn, then show the screen to the next player.' : 'No match — tap anywhere to end your turn.';
      case 'gemThird': return 'Flip a third tile.';
      case 'resolved': return st.turn.matched ? 'Match! Your map is at the top. Tap anywhere to end your turn.' : 'Tap anywhere to end your turn.';
      default: return '';
    }
  }
  function endButtonHTML() {
    if (st.over || ui.turnCard || ui.waiting || ui.fx || ui.tip || animating() || !mine() || !status(st).canEnd) return '';
    return `<button class="end${['flipped', 'resolved'].includes(st.phase) ? ' go' : ''}" data-act="end">End turn</button>`;
  }
  const happened = () => {
    const b = st.lastBank;
    if (ui.lastEvent) return ui.lastEvent;
    return ui.waiting && st.turn.banked && b ? `${seatName(b.player)} dug up treasure: +${b.base}` : '';
  };
  function gameHTML() {
    return `<div class="game">
      <div class="bar"><div class="chips n${st.n}">${chipsHTML()}</div></div>
      <div class="legend">${happened() && !ui.turnCard && !ui.fx ? `<span class="event">${esc(happened())}</span>` : ''}<span class="hint">${esc(hintsVisible() ? hint() : '')}</span></div>
      <div class="main"><div class="boardwrap">${boardSVG()}</div>${endButtonHTML()}${ui.what && !ui.tip && !st.over ? `<button class="whatbtn" data-act="what">${esc(D.coach.gem.ask)}</button>` : ''}${ui.turnCard && !st.over ? turnCardHTML() : ''}${st.over && !animating() ? '' : '<button class="q" data-act="menu" aria-label="Menu">☰</button><button class="q tiles-btn" data-act="fossils" aria-label="Every tile in this game">Tiles</button>'}</div>
    </div>${st.over && !animating() && !ui.fx && ui.ending && !ui.overSeen ? resultsButtonHTML() : ''}${st.over && ui.ending && ui.overSeen && !ui.replaying ? overHTML() : ''}${ui.menu ? menuHTML() : ''}${ui.tip && !st.over ? tipHTML() : ''}`;
  }
  const resultsButtonHTML = () => '<button class="resultsbtn" data-act="results">See the results</button>';
  function turnCardHTML() {
    const i = st.current, name = seatName(i), you = name === 'You';
    const title = st.turnNo === 0 ? `${name} ${you ? 'go' : 'goes'} first` : you ? 'Your turn' : `${name}'s turn`;
    return `<button class="turncard" data-act="begin" style="--c:${COLORS[i]}"><span class="tc-who">${esc(title)}</span>
      ${ui.lastEvent ? `<span class="tc-last">${esc(ui.lastEvent)}</span>` : ''}<span class="tc-tap">${isBot(i) ? 'Tap to watch' : 'Tap to start your turn'}</span></button>`;
  }
  const gameData = () => (st ? st.data : D);
  const gemValue = () => (gameData().tokens.find(t => t.gem) || {}).value;
  function gemPicture() {
    const g = { gem: true, value: gemValue() }, tile = (x, n, cap) => `<g class="tile">${mapFaceArt(x, 50, 34, Object.assign({ piece: n }, g), n)}</g><text x="${x}" y="108" text-anchor="middle" class="cap">${cap}</text>`;
    const map = squareArt('gem').replace('<svg ', '<svg x="268" y="14" width="76" height="76" ');
    return `<svg class="gempic" viewBox="0 0 360 120" role="img" aria-label="Peek a gem, flip a gem, tap a third: three gems make a gem map worth ${esc(String(gemValue()))}">
      ${tile(44, 0, 'Peek')}${tile(124, 1, 'Flip')}${tile(204, 2, 'Tap a third')}
      <text x="84" y="56" text-anchor="middle" class="sym">+</text><text x="164" y="56" text-anchor="middle" class="sym">+</text><text x="245" y="58" text-anchor="middle" class="sym">=</text>
      ${map}<text x="306" y="64" text-anchor="middle" class="val">${esc(String(gemValue()))}</text><text x="306" y="108" text-anchor="middle" class="cap">Gem map</text></svg>`;
  }
  function tipHTML() {
    const c = D.coach[ui.tip.id], body = c.body.replace(/\{value\}/g, gemValue());
    return `<div class="tipback"><div class="tip" role="alertdialog" aria-label="${esc(c.title)}"><h2>${esc(c.title)}</h2>${ui.tip.visual ? gemPicture() : ''}<p>${esc(ui.tip.visual ? c.short.replace(/\{value\}/g, gemValue()) : body)}</p><button class="big" data-act="tip-ok">Got it</button></div></div>`;
  }
  function menuHTML() {
    const m = ui.menu, sure = (q, yes, act) => `<p class="mq">${q}</p><button class="danger" data-act="${act}">${yes}</button><button data-act="menu-close">No, keep playing</button>`;
    const body = m === 'retry' ? sure('Start this game over with a fresh deal? The current game will be lost.', 'Yes, start over', 'retry')
      : `<button data-act="menu-ask" data-v="retry">Retry</button><button data-act="help">How to play</button><button data-act="fossils">Tiles</button><button data-act="settings">Settings</button><button data-act="more">Undo, online play and more</button><button data-act="quit">Main Menu</button>`;
    return `<div class="backdrop" data-act="menu-close"></div><div class="menu" role="menu">${body}</div>`;
  }

  // ---------------- the front screens (v1) ----------------
  function heroSVG() {
    const S = 34, W = Math.sqrt(3) * S, cells = TT().buildBoard(D.board.shape);
    const pos = c => ({ x: W * (c.q + c.r / 2), y: 1.5 * S * c.r });
    const vals = [];
    D.tokens.forEach(t => { for (let i = 0; i < t.count; i++) vals.push({ value: t.value, gem: !!t.gem }); });
    for (let i = vals.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [vals[i], vals[j]] = [vals[j], vals[i]]; }
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    cells.forEach(c => { const q = pos(c); x0 = Math.min(x0, q.x - W / 2); x1 = Math.max(x1, q.x + W / 2); y0 = Math.min(y0, q.y - S); y1 = Math.max(y1, q.y + S); });
    const flippers = new Map([[3, 0], [8, 3], [12, 5], [15, 1], [19, 6], [23, 2], [27, 4]]);
    let out = '';
    cells.forEach((c, k) => {
      const { x, y } = pos(c), v = vals[k], fl = flippers.has(k);
      out += `<g class="h-cell" style="--i:${k}"><polygon class="bg" points="${hexPts(x, y, S)}"/>
        <g class="h-back${fl ? ' h-flipper' : ''}"${fl ? ` style="--d:-${flippers.get(k)}s"` : ''}>${sandArt(x, y, S, k)}</g>`;
      if (fl) out += `<g class="h-front tile" style="--d:-${flippers.get(k)}s">${mapFaceArt(x, y, S, Object.assign({ piece: k % 3 }, v), k)}<polygon class="ring" style="stroke:#f5a524" points="${hexPts(x, y, S * 0.9)}"/></g>`;
      out += '</g>';
    });
    const pad = 6;
    return `<svg class="hero-board" viewBox="${(x0 - pad).toFixed(1)} ${(y0 - pad).toFixed(1)} ${(x1 - x0 + 2 * pad).toFixed(1)} ${(y1 - y0 + 2 * pad).toFixed(1)}" aria-hidden="true">${out}</svg>`;
  }
  function miniBoard(level) {
    const S = 9, W = Math.sqrt(3) * S, cells = TT().buildBoard(level.shape), pos = c => ({ x: W * (c.q + c.r / 2), y: 1.5 * S * c.r });
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    cells.forEach(c => { const q = pos(c); x0 = Math.min(x0, q.x - W / 2); x1 = Math.max(x1, q.x + W / 2); y0 = Math.min(y0, q.y - S); y1 = Math.max(y1, q.y + S); });
    return `<svg class="mini-board" viewBox="${f1(x0 - 2)} ${f1(y0 - 2)} ${f1(x1 - x0 + 4)} ${f1(y1 - y0 + 4)}" aria-hidden="true">${cells.map(c => { const q = pos(c); return `<polygon points="${hexPts(q.x, q.y, S * 0.9)}"/>`; }).join('')}</svg>`;
  }
  // the campaign's progress is the engine's (its campaign store); v1's "unlock everything" opens every level there
  const levelStates = ctx => (ctx && ctx.campaign && ctx.camp ? ctx.campaign.status(ctx.camp) : LV.map((l, i) => ({ id: l.id, state: i === 0 ? 'open' : 'locked' })));
  const isBeaten = (ctx, i) => levelStates(ctx)[i].state === 'beaten';
  const allUnlocked = ctx => !!(ctx && ctx.campaign && LV.every(l => ctx.campaign.unlocked(l.id) || ctx.campaign.beaten(l.id)));
  const unlocked = (ctx, i) => UNLOCK_ALL || levelStates(ctx)[i].state !== 'locked';
  function unlockAll(ctx) { if (ctx && ctx.campaign) LV.forEach(l => ctx.campaign.unlock(l.id)); }
  function resetCampaign(ctx) { if (ctx && ctx.campaign) ctx.campaign.reset(); pref.del(TIPS_KEY); }
  const passBoard = () => D.passBoards.find(b => b.id === (ui.pass.size || D.passBoardByPlayers[ui.pass.n])) || D.passBoards[0];

  // a game kept by the engine: which kind it is and what Continue says about it
  function savedInfo(ctx) {
    if (!ctx || !ctx.saved || !ctx.store) return null;
    try {
      const x = JSON.parse(ctx.store.get('game')), s = x.state, names = x.players.map((p, i) => p.name || 'Player ' + (i + 1));
      const camp = s.campaign !== null && s.campaign !== undefined;
      const summary = camp ? `${Cap(lvName(s.campaign))} · you ${s.players[0].points}, ${lvName(s.campaign)} ${s.players[1].points}` : `${s.players.map((p, i) => `${names[i]} ${p.points}`).join(' · ')} · ${s.cells.length} tiles`;
      return { mode: camp ? 'campaign' : 'pass', summary };
    } catch (e) { return null; }
  }
  function resumeHTML(fs, ctx) {
    const m = fs.mode, sv = savedInfo(ctx);
    const other = sv && sv.mode !== m ? (sv.mode === 'campaign' ? 'Campaign' : 'Pass & Play') : '';
    return `<div class="screen resume-screen"><div class="sheet wide">
      <button class="back" data-act="home">‹ Torn Treasure</button>
      <h1>${m === 'campaign' ? 'Campaign' : 'Pass &amp; Play'}</h1>
      <p class="sub">You have a ${other ? esc(other) + ' ' : ''}game in progress.</p>
      <button class="mode resume" data-act="continue"><b>Continue this game</b><span>${esc((sv && sv.summary) || '')}</span></button>
      <button class="mode" data-act="newgame"><b>Start a new game</b><span>It replaces the game in progress.</span></button>
    </div></div>`;
  }
  function homeHTML(fs, ctx) {
    const beaten = LV.filter((l, i) => isBeaten(ctx, i)).length;
    const pips = LV.map((l, i) => `<i class="${isBeaten(ctx, i) ? 'on' : ''}"></i>`).join('');
    return `<div class="screen home"><a class="back libback" href="${esc(D.library.href)}"><span aria-hidden="true">‹</span> ${esc(D.library.name)}</a><div class="sheet hero">
      <div class="hero-art">${heroSVG()}</div>
      <div class="hero-menu">
        <h1 class="logo">Torn<br>Treasure</h1>
        <p class="sub">Peek. Flip. Match. Dig.</p>
        <svg class="trail" viewBox="0 0 330 26" aria-hidden="true"><path d="M4 18 Q40 2 78 14 T150 12 T222 14 T286 12" fill="none" stroke="#e6c677" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 9" opacity=".8"/><path d="M296 4 l20 20 m0 -20 l-20 20" stroke="#d4402f" stroke-width="5" stroke-linecap="round"/></svg>
        <button class="mode primary row" data-act="mode" data-v="campaign"><b>Campaign</b><span class="pips" role="img" aria-label="${beaten} of ${LV.length} opponents beaten">${pips}</span></button>
        <button class="mode" data-act="mode" data-v="pass"><b>Pass &amp; Play</b></button>
        <div class="ghostrow"><button class="ghost" data-act="help">How to play</button><button class="ghost" data-act="settings">Settings</button></div>
        <p class="dim ver">By Patrick Blim-Hockberger</p>
      </div>
    </div></div>`;
  }
  function passHTML() {
    const p = ui.pass;
    const seats = Array.from({ length: p.n }, (_, i) => `<div class="seatrow"><span class="dot" style="background:${COLORS[i]}"></span>
        <input value="${esc(p.names[i])}" maxlength="14" data-act="name" data-i="${i}" aria-label="Name of player ${i + 1}"></div>`).join('');
    return `<div class="screen"><div class="sheet wide">
      <button class="back" data-act="home">‹ Torn Treasure</button>
      <h1>Pass &amp; Play</h1><p class="sub">Pass the device around the table.</p>
      <h2>Players</h2><span class="seg">${Array.from({ length: D.players.max - D.players.min + 1 }, (_, k) => k + D.players.min).map(n => `<button class="${p.n === n ? 'on' : ''}" data-act="n" data-v="${n}">${n}</button>`).join('')}</span>
      ${seats}
      <h2>Board size</h2><span class="seg sizes">${D.passBoards.map(b => { const lv = LV[levelIndexOf(b.level)], n = lv.tokens.reduce((a, t) => a + t.count, 0); return `<button class="${passBoard().id === b.id ? 'on' : ''}" data-act="size" data-v="${b.id}"><b>${esc(b.name)}</b><small>${n} tiles</small></button>`; }).join('')}</span>
      <p class="dim pass-note">${p.size ? 'The size you chose.' : `Picked for ${p.n} players.`} Bigger boards have more tiles to remember${LV[levelIndexOf(passBoard().level)].tokens.some(t => t.gem) ? ', and gem maps' : ' (and no gem maps)'}.</p>
      <h2>Rules reminders</h2><span class="seg">${[['on', 'On'], ['off', 'Off']].map(([v, t]) => `<button class="${(p.reminders ? 'on' : 'off') === v ? 'on' : ''}" data-act="reminders" data-v="${v}">${t}</button>`).join('')}</span>
      <p class="dim pass-note">A short note the first time a match or a gem comes up. Turn it off once everyone knows the rules.</p>
      <button class="big" data-act="deal">Deal the tiles</button>
    </div></div>`;
  }
  function campaignHTML(fs, ctx) {
    const done = LV.filter((l, i) => isBeaten(ctx, i)).length;
    const nextIdx = LV.findIndex((l, i) => unlocked(ctx, i) && !isBeaten(ctx, i));
    const rows = LV.map((l, i) => {
      const open = unlocked(ctx, i), won = isBeaten(ctx, i);
      const state = won ? '<span class="pill ok">✓ Beaten</span>' : open ? '' : '<span class="lockmsg" role="img" aria-label="Locked">🔒</span>';
      return `<button class="lvl${open ? '' : ' locked'}${won ? ' done' : ''}${i === nextIdx ? ' next' : ''}" data-act="level" data-i="${i}"${open ? '' : ' aria-disabled="true"'}>
        ${miniBoard(l)}<span class="lv-text"><b>${esc(Cap(lvName(i)))}</b><small class="lv-rank">${esc(l.name)}${charOf(i) ? ' · ' + esc(charOf(i).what) : ''}</small>${topsHTML(ctx, i)}</span><span class="state">${state}</span></button>`;
    }).join('');
    const all = done === LV.length;
    return `<div class="screen"><div class="sheet wide">
      <button class="back" data-act="home">‹ Torn Treasure</button>
      <div class="camp-head"><h1>Campaign</h1></div>
      <div class="levels">${rows}</div>
      ${all ? '<p class="sub" style="margin-top:16px">🏆 You have beaten every opponent.</p>' : ''}
    </div></div>`;
  }
  const campaignPlayers = i => [{ kind: 'human', name: 'You' }, { kind: 'bot', level: BOT_LEVEL(i), name: Cap(lvName(i)) }];
  // your top three results against each opponent (Patrick Dec 24): by how much you won (or lost), then the most points you
  // scored, then whichever came first; each shows the actual score (the engine's campaign leaderboards, C.top)
  const signed = n => (n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0');
  function topsHTML(ctx, i) {
    const list = ctx && ctx.campaign && ctx.campaign.tops ? ctx.campaign.tops('level:' + LV[i].id) : [];
    return list.length ? `<span class="lv-tops">${list.map((x, k) => `<span class="lv-top"><b>${k + 1}.</b> ${signed(x.diff)} <i>(${x.me}–${x.them})</i></span>`).join('')}</span>` : '';
  }

  // ---------------- the end screen (v1) ----------------
  const WHY = { score: 'highest score', sets: 'most maps found', finalPair: 'found the final map' };
  function overHTML() {
    const r = st.result, keys = st.rules.tiebreaks, campaign = campaignMode(), o = ui.outcome, li = st.campaign, ctx = ui.ending && ui.ending.ctx;
    let why = '';
    if (r.winners.length > 1) why = r.winners.length === st.n ? 'Dead heat.' : 'Shared win — every tie-break is level.';
    else if (r.ranking.length > 1) { const a = r.ranking[0], b = r.ranking[1]; const k = keys.find(k2 => a[k2] !== b[k2]); why = k === 'score' ? '' : `Tied on score — won on ${WHY[k]}.`; }
    let title = r.winners.length > 1 ? 'Shared win!' : esc(seatName(r.winners[0])) + ' wins!';
    if (campaign && o) title = o.won ? (o.completed ? 'Campaign complete!' : `You beat ${esc(lvName(li))}!`) : r.winners.length > 1 ? 'A draw — not a win.' : `${esc(Cap(lvName(li)))} wins`;
    const extra = campaign && o && !o.won ? 'Win outright to unlock the next level.' : '';
    const top = campaign && o && o.top ? `<p class="sub top3">${esc(o.top)}</p>` : '';
    const tileHTML = (x, cls = '') => `<span class="mini ${cls}">${setLabel(x)}</span>`;
    const places = seatOrder().map(i => r.ranking.find(x => x.idx === i)).filter(Boolean).map(x => {
      const p = st.players[x.idx], win = r.winners.includes(x.idx);
      return `<div class="place${win ? ' win' : ''}" style="--c:${COLORS[x.idx]}">
        <div class="pn"><span class="dot"></span>${win ? '🏆 ' : ''}${esc(seatName(x.idx))}</div>
        <div class="score">${x.score}</div>
        <div class="rowlab">Dug</div>
        <div class="tiles">${p.banked.map(b => tileHTML(b)).join('') || '<span class="dim">none</span>'}</div>
        <div class="rowlab">Found, not dug</div>
        <div class="tiles lostrow">${p.sets.slice().sort((a, b) => b.value - a.value).map(s => tileHTML(s, 'lost')).join('') || '<span class="dim">none</span>'}</div>
      </div>`;
    }).join('');
    const celebrate = campaign && o && (o.completed || (o.newlyUnlocked && !(UNLOCK_ALL || allUnlocked(ctx))))
      ? `<p class="unlock">${o.completed ? '🏆 Every opponent beaten' : `🔓 ${esc(o.newlyUnlocked)} unlocked`}</p>${confettiHTML()}` : '';
    const nextBtn = campaign && o && o.won && li + 1 < LV.length && unlocked(ctx, li + 1);
    const againText = campaign ? `Play ${esc(lvName(li))} again` : 'Play again';
    const main = nextBtn ? `<button class="big" data-act="next">Next: ${esc(Cap(lvName(li + 1)))}</button>` : '';
    const again = `<button class="big${main ? ' alt' : ''}" data-act="again">${againText}</button>`;
    return `<div class="screen over"><div class="sheet over-sheet"><h1>${title}</h1>
      ${[why, extra].filter(Boolean).length ? `<p class="sub">${[why, extra].filter(Boolean).join(' ')}</p>` : ''}${celebrate}${top}<div class="results">${places}</div>
      <div class="over-buttons">${main}${again}<button class="big alt" data-act="replay">Watch it again</button><button class="big alt" data-act="home">Main menu</button></div></div></div>`;
  }
  function confettiHTML() {
    const cols = ['#f5a524', '#3ecf8e', '#4f8cff', '#ff5a5f', '#f6e7b8'];
    return `<div class="confetti" aria-hidden="true">${Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${cols[i % cols.length]};animation-delay:${((i * 53) % 90) / 100}s;animation-duration:${2.2 + (i % 5) * 0.35}s;--dx:${((i * 29) % 80) - 40}px"></i>`).join('')}</div>`;
  }
  function endSound() {
    if (ui.endSounded) return; ui.endSounded = true;
    const o = ui.outcome, ctx = ui.ending && ui.ending.ctx, snd = campaignMode() && o ? (o.won ? (o.completed || (o.newlyUnlocked && !(UNLOCK_ALL || allUnlocked(ctx))) ? 'unlock' : 'win') : 'lose') : 'win';
    sfx(snd, 200);
  }

  // ---------------- How to play, Tiles, Settings (v1) ----------------
  const judgments = () => [
    `The board has ${gameData().tokens.reduce((n, t) => n + t.count, 0)} spaces, one tile on each. There are no pieces and no movement: you can peek at any tile.`,
    'Your first tap is a private peek (the board shows you the number — hold the device toward yourself); your second tap is a public flip. Tiles that do not match flip back at the end of your turn.',
    'After a peek you must flip another tile: you cannot dig a map once you have peeked.',
    `Matches are pairs${gemValue() ? ' (a gem map is torn in three pieces, so it takes three)' : ''}. Only the tile you peeked can be matched, against the one you flipped. A match puts a map back together: it flies to your maps by itself and your turn ends.`,
    `A map is worth nothing until it is dug. Digging takes one map of your choice, worth the number on it${gemValue() ? ` (a gem map is ${gemValue()})` : ''}. Maps you never dig are worth nothing.`,
    'Digging is your whole turn, so it ends the moment the points are counted — there is no End turn tap afterwards.',
    'Who goes first is decided at random, without a screen for it; a card names whose turn it is before they tap (in Pass & Play, every turn).',
    'After you peek a gem piece and flip a gem piece, tapping a third tile is your consent to reveal your peeked piece too.',
    'An opponent\'s turn is shown one move at a time: a peek (the tile lifts, the number stays hidden), then the flip, right away. Its turn stays on the board until you tap a tile — that tap starts your turn, so there is no Continue. When it digs a map, a banner says what it scored and its new total.',
    'Your found maps live in the scoreboard at the top, under your score — that is also where you tap one to dig it.',
    'Pass & Play: when it is your turn, the tiles the other players flipped publicly since your last turn show face up with a ring in their colour (never the tile they only peeked at).',
    'Rules reminders: the first time a match or a gem comes up, a short note says how it works. In Pass & Play they come once per game and can be switched off on the setup screen; in the Campaign each shows once on a device.',
    'Leaving a game keeps it: Continue on the Main Menu (or on the Campaign / Pass & Play screen) picks it up. Starting a new game replaces it.',
    'Ties go to the most maps found, then whoever found the final map.',
    'Campaign: you beat a level by winning outright (a shared win does not count). Opponents differ in how well they remember tiles (their memory fades as turns pass, and now and then they tap the wrong spot), and in how well they judge the game: which maps are worth digging, how close the end is, whether they are winning.',
  ];
  function fossilsHTML() {
    const data = gameData(), tokens = data.tokens.slice().sort((a, b) => (a.gem ? 1 : 0) - (b.gem ? 1 : 0) || a.value - b.value);
    const total = tokens.reduce((n, t) => n + t.count, 0), M = data.matching;
    const rows = tokens.map(t => `<div class="frow"><span class="mini">${t.gem ? '💎' : t.value}</span><b>× ${t.count}</b><span class="what">${t.gem ? `${t.count / M.gemSetSize === 1 ? 'one gem map' : t.count / M.gemSetSize + ' gem maps'} (${M.gemSetSize} pieces each), worth ${t.value}` : `${t.count / M.pairSize === 1 ? 'one pair' : t.count / M.pairSize + ' pairs'}`}</span></div>`).join('');
    return `<div class="screen help fossils" style="z-index:5"><div class="sheet"><h1>Tiles in this game</h1>
      <p class="dim">How many of each there are — not which are still hidden.</p>
      ${rows}<p class="total">${total} tiles in all</p>
      <button class="big" data-act="closefossils">Close</button></div></div>`;
  }
  const howTile = (x, y, { text = '', ring = '', dash = false, back = false, top = '' } = {}) => {
    const R = 24, pts = r => hexPts(x, y, r);
    return `<polygon points="${pts(R)}" fill="#2a1d14" stroke="#3d2b1d" stroke-width="2"/>` + (back
      ? `<polygon points="${pts(R * 0.8)}" fill="url(#gSand)" stroke="#5e4527" stroke-width="2.5"/><polygon points="${pts(R * 0.8)}" fill="url(#pSpeck)"/>`
      : `<polygon points="${pts(R * 0.8)}" fill="url(#gPlain)" stroke="#a58a58" stroke-width="2.5"/><text x="${x}" y="${y + 1}" text-anchor="middle" dominant-baseline="central" font-size="${text.length > 1 ? 17 : 22}" font-weight="900" fill="#3b2410">${text}</text>`)
      + (ring ? `<polygon points="${pts(R * 0.92)}" fill="none" stroke="${ring}" stroke-width="4"${dash ? ` style="${dashStyle(R * 0.92)}"` : ''}/>` : '')
      + (top ? `<text x="${x}" y="${y - 30}" text-anchor="middle" font-size="20">${top}</text>` : '');
  };
  const howArrow = x => `<path d="M${x - 12} 40 H${x + 8} M${x + 1} 32 L${x + 9} 40 L${x + 1} 48" fill="none" stroke="#a8957a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  function helpHTML(inGame) {
    const B = COLORS[0];
    const card = (title, svg, line) => `<div class="hcard"><svg viewBox="0 0 200 84" aria-hidden="true">${svg}</svg><b>${title}</b><p>${line}</p></div>`;
    const bankChip = `<rect x="14" y="16" width="52" height="52" rx="8" fill="url(#gAged)" stroke="#3ecf8e" stroke-width="4"/><path d="M46,46 L58,58 M58,46 L46,58" stroke="#b3261e" stroke-width="4.5" stroke-linecap="round" opacity=".85"/><text x="35" y="38" text-anchor="middle" dominant-baseline="central" font-size="28" font-weight="900" fill="#12306b">7</text>`;
    return `<div class="screen help" style="z-index:5"><div class="sheet"><h1>How to play</h1>
      <div class="how">
        ${card('1 · Peek', howTile(52, 48, { back: true, ring: B, dash: true, top: '👆' }) + howArrow(100) + howTile(148, 48, { text: '7', ring: B, dash: true, top: '👁' }), 'Tap a tile. Only you see it.')}
        ${card('2 · Flip', howTile(52, 48, { text: '7', ring: B, dash: true }) + howTile(148, 48, { text: '5', ring: B }), 'Tap another. Everyone sees it.')}
        ${card('3 · Match', howTile(52, 48, { text: '7', ring: B }) + `<text x="100" y="49" text-anchor="middle" dominant-baseline="central" font-size="34" font-weight="800" fill="#3ecf8e">=</text>` + howTile(148, 48, { text: '7', ring: B }), 'Same number? The two halves make a map. If not, they flip back — remember them!')}
        ${card('Or dig', bankChip + howArrow(100) + `<text x="152" y="46" text-anchor="middle" dominant-baseline="central" font-size="40" font-weight="900" fill="#f5a524">+7</text>`, 'A map scores nothing until it is dug. Instead of peeking, tap one of your maps to score its number.')}
      </div>
      ${gemValue() ? `<p class="hline"><b>💎 Gem maps</b> are torn in three pieces: match all three. Worth ${gemValue()}.</p>` : ''}
      <p class="hline"><b>🏆 Most points wins</b> once every tile is matched. Maps you never dig score nothing.</p>
      ${inGame ? '<button class="ghost" data-act="fossils">How many tiles of each number?</button>' : ''}
      <details class="fine"><summary>The fine print</summary><ul>${judgments().filter(j => gemValue() || !/^After you peek a gem/.test(j)).map(j => `<li>${esc(j)}</li>`).join('')}</ul></details>
      <button class="big" data-act="closehelp">Close</button></div></div>`;
  }
  function settingsHTML(ctx, which) {
    const hm = hintsMode();
    const seg = `<span class="seg">${['auto', 'on', 'off'].map(v => `<button class="${hm === v ? 'on' : ''}" data-act="hints" data-v="${v}">${v[0].toUpperCase() + v.slice(1)}</button>`).join('')}</span>`;
    const ask = which === 'unlock'
      ? `<div class="tip warn" role="alertdialog"><h2>Unlock all opponents?</h2><p>Every level opens right away. Playing through the campaign, beating each opponent to unlock the next, is the intended way to learn the game. You can lock them again here at any time.</p>
           <button class="big" data-act="unlock-yes">Unlock all</button><button class="big alt" data-act="unlock-no">Keep the campaign as is</button></div>`
      : which === 'reset'
        ? `<div class="tip warn" role="alertdialog"><h2>Reset the campaign?</h2><p>Every opponent you have beaten goes back to locked, except Beginner, and unlocking all opponents is switched off. Games in progress are not affected.</p>
             <button class="big danger" data-act="reset-yes">Reset campaign</button><button class="big alt" data-act="reset-no">Keep my progress</button></div>` : '';
    const campaignRows = `${allUnlocked(ctx) ? '<p class="ok">✓ All opponents are unlocked.</p>' : '<button class="ghost" data-act="unlock-ask">Unlock all opponents…</button>'}<button class="ghost" data-act="reset-ask">Reset campaign…</button>`;
    const on = soundOn(), soundSeg = `<span class="seg">${[['on', 'On'], ['off', 'Off']].map(([v, t]) => `<button class="${(on ? 'on' : 'off') === v ? 'on' : ''}" data-act="sound" data-v="${v}">${t}</button>`).join('')}</span>`;
    return `<div class="screen help settings" style="z-index:6"><div class="sheet"><h1>Settings</h1>
      <h3>Sound effects</h3><p>${soundSeg}</p>
      <h3>Prompts above the board</h3><p>${seg}</p><p class="dim">Auto shows them until you have finished one game on this device.</p>
      ${ctx && ctx.campaign ? `<h3>Campaign</h3>${campaignRows}` : ''}
      <button class="big" data-act="closesettings">Done</button></div>${ask ? `<div class="tipback mid">${ask}</div>` : ''}</div>`;
  }

  // a reminder about tiles on the table must never hide them: the "What's that?" button moves up, the found-map note points at the map (v1)
  function syncTip() {
    const wb = $app.querySelector('.whatbtn');
    if (wb && ui.what) { const cell = $app.querySelector(`.cell[data-id="${st.tokens[ui.what.tid].cell}"]`), main = $app.querySelector('.main'); if (cell && main) { const g = rectOf(cell), m = main.getBoundingClientRect(); if (g.y > m.top + m.height * 0.55) wb.classList.add('top'); } }
    if ($fx) $fx.querySelectorAll('.spotclone').forEach(e => e.remove());
    if (ui.tip && ui.tip.id === 'match') {
      const sb = $app.querySelector('.chip.cur .setbtn') || $app.querySelector('.setbtn'), back0 = $app.querySelector('.tipback');
      if (sb && back0) {
        const r = sb.getBoundingClientRect();
        back0.classList.add('top', 'pointing'); back0.style.paddingTop = Math.round(r.bottom + 34) + 'px';
        const a = document.createElement('div'); a.className = 'tiparrow'; a.setAttribute('aria-hidden', 'true'); a.textContent = '▲'; a.style.left = Math.round(r.left + r.width / 2) + 'px'; a.style.top = Math.round(r.bottom + 2) + 'px'; back0.appendChild(a);
        if ($fx) fxEl('spotclone', rectOf(sb), r.width, r.height, sb.innerHTML.replace(/ data-act="[^"]*"/g, '')).className = 'spotclone ' + sb.className.replace(/\bact\b/, '');
      }
    }
  }

  function draw() {
    if (!$app || !st) return;
    $app.innerHTML = gameHTML() + (ui.help ? helpHTML(true) : '') + (ui.fossils ? fossilsHTML() : '') + (ui.settings ? settingsHTML(ui.ctx, ui.settings) : '');
    syncTip();
  }

  // ---------------- the look ----------------
  const look = {
    // (plus: the Tiles button beside the menu, the characters on the Campaign screen, the top three under each)
    css: root.TornTreasureLookCSS + '\n.q.tiles-btn { left: 96px; font-size: 19px; letter-spacing: .02em; }\n.lvl .lv-rank { font-size: 14px; opacity: .75; }\n.lvl .lv-tops { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: 14px; margin-top: 2px; }\n.lvl .lv-top b { font-size: 14px; }\n.lvl .lv-top i { font-style: normal; opacity: .7; }\n.over-sheet .top3 { color: #f2c94c; font-weight: 700; }',
    tips: false, autoMoves: false, endSounds: false,
    mount(R, a) {
      api = a;
      R.innerHTML = DEFS + '<div id="app"></div><div id="fx" aria-hidden="true"></div><div id="live" class="sr" role="status" aria-live="polite"></div>';
      $app = R.querySelector('#app'); $fx = R.querySelector('#fx'); $live = R.querySelector('#live');
      R.addEventListener('click', onClick);
      R.addEventListener('input', e => { const el = e.target; if (el.dataset && el.dataset.act === 'name') { ui.pass.names[+el.dataset.i] = el.value.slice(0, 14); pref.set(PASS_KEY, JSON.stringify(ui.pass)); } });
    },
    render(frame, a) {
      api = a; F = frame;
      const next = mirror(frame), prev = st;
      st = next;
      if (ui.replaying || ui.quiet) { ui.quiet = false; draw(); return; }          // (the replay plays the game on the table as it was, with no films or notes; then the results again)
      const key = gameKeyOf(next), fresh = !prev || ui.gameKey !== key || ui.newGame;
      if (fresh) { ui.gameKey = key; newGameReset(); }
      const drew = onFrame(fresh ? null : prev, next);
      if (!drew) draw();
    },
    // a computer's End turn: its finished turn stays on the table until a tap (v1)
    pauseBefore(mv, seat) {
      if (!mv || mv.move !== 'endTurn' || !st || st.over || !isBot(seat)) return false;
      ui.waiting = true; ui.waitKey = stateKey(st); ui.holds.add('wait');
      ui.say = st.slips[seat] > (ui.slipBase[seat] | 0) ? D.ai.slipSays[st.turnNo % D.ai.slipSays.length] : '';          // a visible tell: it slipped
      if (ui.say) sfx('slip', 150);
      draw();
      return true;
    },
    // the hand-over between people at one screen: the v1 card that says whose turn it is
    cover(R, name, ctx) {
      // Pass & Play: when the last turn left nothing private on the screen, the next player just taps (Patrick Dec 24);
      // the card still says who goes first, and comes whenever a peeked tile could still be seen
      if (st && !campaignMode() && ui.skipCover !== null && ui.skipCover !== undefined && (st.turnNo === ui.skipCover + 1 || st.turnNo === ui.skipCover)) return Promise.resolve();
      return new Promise(resolve => { ui.turnCard = true; ui.cardDone = resolve; draw(); });
    },
    start(Fr, ctx) {
      ui.ctx = ctx; ui.pass = loadPass(); ui.gameKey = '';
      return new Promise(resolve => {
        Fr.innerHTML = DEFS + '<div id="app"></div>';
        const A = Fr.querySelector('#app');
        const fs = { screen: 'home', mode: 'campaign', help: false, settings: null };
        // one table, a camera (engine/camera.js): the Campaign is to the right of the front screen, Pass & Play to the left, Continue-or-new below
        const cam = root.TL && TL.camera ? TL.camera.create(A, { places: { home: { x: 0, y: 0 }, campaign: { x: 1, y: 0 }, pass: { x: -1, y: 0 }, resume: { x: 0, y: 1 } }, reduced: () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) }) : null;
        const begin = c => { ui.newGame = true; ui.cardDone = null; resolve(c); };
        const drawFront = () => {
          const html = fs.screen === 'resume' ? resumeHTML(fs, ctx) : fs.screen === 'pass' ? passHTML() : fs.screen === 'campaign' ? campaignHTML(fs, ctx) : homeHTML(fs, ctx);
          if (cam) cam.before(fs.screen);
          A.innerHTML = html + (fs.help ? helpHTML(false) : '') + (fs.settings ? settingsHTML(ctx, fs.settings) : '');
          if (cam) cam.after(fs.screen);
        };
        Fr.addEventListener('input', e => { const el = e.target; if (el.dataset && el.dataset.act === 'name') { ui.pass.names[+el.dataset.i] = el.value.slice(0, 14); pref.set(PASS_KEY, JSON.stringify(ui.pass)); } });
        Fr.addEventListener('click', e => {
          const el = e.target.closest('[data-act]'); if (!el) return;
          const d = el.dataset;
          switch (d.act) {
            case 'mode': fs.mode = d.v; fs.screen = savedInfo(ctx) ? 'resume' : d.v; break;          // a game in progress: ask first (continue it, or start a new one that replaces it)
            case 'newgame': fs.screen = fs.mode; break;
            case 'continue': ui.newGame = false; resolve({ action: 'continue' }); return;
            case 'home': fs.screen = 'home'; break;
            case 'n': ui.pass.n = +d.v; pref.set(PASS_KEY, JSON.stringify(ui.pass)); break;
            case 'size': ui.pass.size = d.v; pref.set(PASS_KEY, JSON.stringify(ui.pass)); break;
            case 'reminders': ui.pass.reminders = d.v === 'on'; pref.set(PASS_KEY, JSON.stringify(ui.pass)); break;
            case 'deal': begin({ action: 'new', players: ui.pass.names.slice(0, ui.pass.n).map(n => ({ kind: 'human', name: n })), options: { board: levelIndexOf(passBoard().level) } }); return;
            case 'level': if (unlocked(ctx, +d.i)) { begin({ action: 'new', players: campaignPlayers(+d.i), level: LV[+d.i].id }); return; } break;
            case 'help': fs.help = true; break;
            case 'closehelp': fs.help = false; break;
            case 'settings': fs.settings = 'open'; break;
            case 'closesettings': fs.settings = null; break;
            case 'unlock-ask': fs.settings = 'unlock'; break;
            case 'unlock-no': case 'reset-no': fs.settings = 'open'; break;
            case 'unlock-yes': unlockAll(ctx); fs.settings = 'open'; break;
            case 'reset-ask': fs.settings = 'reset'; break;
            case 'reset-yes': resetCampaign(ctx); fs.settings = 'open'; break;
            case 'hints': pref.set(HINTS_KEY, d.v); break;
            case 'sound': setSound(d.v === 'on'); break;
            default: return;
          }
          drawFront();
        });
        drawFront();
      });
    },
    // the v1 end: the board stays on the table until a tap, then the results (and in the campaign, the next opponent)
    end(R, text, ctx) {
      pref.set(DONE_KEY, (+pref.get(DONE_KEY) || 0) + 1);
      return new Promise(resolve => {
        if (!st) { resolve('home'); return; }
        const r = ctx.result || st.result, news = ctx.news || [], li = st.campaign;
        if (campaignMode()) {
          const won = r.winners.length === 1 && r.winners[0] === 0;
          const opened = news.map(x => (/^Now open: (.*)$/.exec(x) || [])[1]).find(Boolean) || null;
          const statusNow = ctx.campaign && ctx.camp ? ctx.campaign.status(ctx.camp) : [];
          const topNews = news.find(x => /^Your (best yet|top three)/.test(x)) || null;
          ui.outcome = { top: topNews ? topNews.replace(/ on .*$/, '') + ' against ' + lvName(li) + '.' : null, won, newlyUnlocked: opened, completed: won && statusNow.length > 0 && statusNow.every(x => x.state === 'beaten') && news.some(x => / beaten$/.test(x)) };
        } else ui.outcome = null;
        const nextI = li !== null && li !== undefined ? li + 1 : -1;
        ui.ending = { resolve: a => { ui.outcome = null; resolve(a); }, ctx: Object.assign({}, ui.ctx || {}, ctx), next: nextI > 0 && nextI < LV.length ? { action: 'new', players: campaignPlayers(nextI), level: LV[nextI].id } : 'again' };
        ui.overSeen = false; ui.endSounded = false;
        draw();
      });
    },
  };
  root.TornTreasureLook = look;
})(typeof window !== 'undefined' ? window : globalThis);
