/* =====================================================================
   One More…: its own screen on the engine (engine/look.js). This is the v1 table, recreated: the cave, the seats along the
   top with their big scores, the draw pile, the gems dug this turn in the middle, the boom pile with its pips, the Bank bar
   and the line that says what happened, the cards that fly between them (with a hop, a cascade when you bank, a flash and
   sparks for a boom), the front screen (Continue, New game: Pass and Play or Play the AI), How to play, Settings and the end
   screen with its confetti. Its stylesheet is v1's (look.css.js, byte for byte).
   The engine runs the rest: the rules (game.js), the computer player, Undo, saving, online play, the menu (☰), sounds.
   ===================================================================== */
(function (root) {
  'use strict';
  const D = GAME_DATA, T = D.texts, P = OneMorePieces;
  const TOTAL = D.deck.gems + D.deck.booms;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp = (lo, v, hi) => Math.max(lo, Math.min(hi, v));
  const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const isBoomId = id => id >= D.deck.gems;
  const colourOf = id => id % D.deck.colours;
  const hash = (id, k) => { let h = (id * 2654435761 + k * 40503) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  // the engine names each card by its piece (gem-teal#3, boom#2); the v1 screen numbered them 0 .. 43
  const ID = new Map(Array.from({ length: TOTAL }, (_, n) => [P.uidOf(n), n]));
  const idOf = uid => ID.get(uid);

  // ---------------- the cards' pictures (v1) ----------------
  const TONES = [['#c9fff6', '#3df2d0', '#12b39c', '#08766f'], ['#ffd1f0', '#ff5cc4', '#c8179a', '#800a62'],
                 ['#fff0bd', '#ffc24a', '#e08a0f', '#94520a'], ['#d3e8ff', '#5eaaff', '#2b6fe0', '#173f9c']];
  const gemInner = c => {
    const [a, b, d, e] = TONES[c % TONES.length];
    return `<polygon points="25,20 75,20 62,42 38,42" fill="${a}"/><polygon points="25,20 38,42 5,42" fill="${b}"/><polygon points="75,20 95,42 62,42" fill="${d}"/>` +
      `<polygon points="5,42 38,42 50,92" fill="${d}"/><polygon points="38,42 62,42 50,92" fill="${b}"/><polygon points="62,42 95,42 50,92" fill="${e}"/>` +
      `<path d="M50 20 L38 42 M50 20 L62 42 M50 42 L50 92" stroke="rgba(255,255,255,.4)" stroke-width="1.2" fill="none"/>` +
      `<polygon points="25,20 75,20 95,42 50,92 5,42" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<polygon points="30,24 40,24 34,36" fill="rgba(255,255,255,.7)"/>`;
  };
  const gemSVG = (c, cls = 'gem') => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true">${gemInner(c)}</svg>`;
  const bombInner = `<circle cx="46" cy="60" r="31" fill="#171029"/><circle cx="41" cy="55" r="23" fill="#261a45"/><ellipse cx="35" cy="47" rx="9" ry="6" fill="rgba(255,255,255,.35)" transform="rotate(-30 35 47)"/>` +
    `<rect x="55" y="22" width="16" height="13" rx="3" fill="#4a3a63" transform="rotate(35 63 28)"/><path d="M68 24 Q80 20 79 10" stroke="#e8c27a" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  const bombSVG = `<svg class="bomb" viewBox="0 0 100 100" aria-hidden="true">${bombInner}` +
    `<g class="spark"><circle cx="79" cy="10" r="8" fill="#ffb347" opacity=".55"/><polygon points="79,1 82,8 90,10 82,12 79,19 76,12 68,10 76,8" fill="#fff6c8"/></g></svg>`;
  const backEmblem = `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="25,28 75,28 92,48 50,92 8,48" fill="none" stroke="#a58bff" stroke-width="3.5" stroke-linejoin="round"/><path d="M8 48 H92 M25 28 L38 48 L50 92 L62 48 L75 28" fill="none" stroke="#a58bff" stroke-width="2" stroke-linejoin="round" opacity=".7"/><circle cx="50" cy="48" r="4" fill="#ffc24a"/></svg>`;
  const frontHTML = id => isBoomId(id)
    ? `<div class="face front">${bombSVG}<div class="lbl">BOOM</div><div class="ash"></div></div>`
    : `<div class="face front">${gemSVG(colourOf(id))}<i class="sparkle"></i><div class="ash"></div></div>`;
  const cardHTML = id => `<div class="lift"><div class="flipper">${frontHTML(id)}<div class="face back">${backEmblem}</div></div></div>`;

  // ---------------- remembered on this device ----------------
  const HINTS_KEY = 'tl2-one-more-hints', DONE_KEY = 'tl2-one-more-games-finished';
  const pref = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, String(v)); } catch (e) { /* fine */ } } };
  const hintsMode = () => (['auto', 'on', 'off'].includes(pref.get(HINTS_KEY)) ? pref.get(HINTS_KEY) : 'auto');
  const hintsVisible = () => hintsMode() === 'on' || (hintsMode() === 'auto' && !(+pref.get(DONE_KEY) > 0));
  const soundOn = () => !(TL.sound && TL.sound.enabled && !TL.sound.enabled());
  function setSound(on) {
    if (TL.sound) TL.sound.on(!!on);
    try { const k = 'tl2-one-more-settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.sound = !!on; localStorage.setItem(k, JSON.stringify(s)); } catch (e) { /* fine */ }
    if (on && TL.sound) TL.sound.play('tick');
  }

  // ---------------- the screen's own state (what the v1 screen kept besides the game) ----------------
  const ui = { built: false, seats: [], st: null, prev: null, shown: [], countTimers: [], fxTimers: [], zc: 0, cardEls: [], gemBox: null, cw: 100, ch: 140, tight: false,
               note: '', hold: null, boomAt: -1e9, fxBoom: -1, boomPending: false, bannerKey: '', help: false, settings: false, api: null, frame: null, hurrying: false };
  let $root, $world, view, cardsEl, fxEl, bannerEl, overlayEl;
  const reduced = () => !!(ui.api && ui.api.reduced());

  // the game as the v1 screen read it, made from the engine's view: the seats in turn order, the cards by their old numbers
  function readState(frame) {
    const v = frame.view, z = v.zones, order = v.order || frame.active;
    const items = name => (z[name] ? z[name].items : []).filter(p => p[0] !== '?').map(idOf).filter(n => n !== undefined);
    const turnOrder = (v.order && v.order.length ? v.order : [...Array(frame.seats).keys()]);
    const table = items('dug'), boomPile = items('boom-pile'), gone = items('out');
    const safe = turnOrder.map(seat => items('saved@' + seat));
    const known = new Set([...table, ...boomPile, ...gone, ...safe.flat()]);
    const draw = []; for (let n = 0; n < TOTAL; n++) if (!known.has(n)) draw.push(n);
    const cur = turnOrder.indexOf(v.turn);
    let lastBoom = null;
    if (v.phase === 'boomed' && v.lastBoom) { const lost = v.lastBoom.lost, tail = boomPile.slice(-(lost + 1)); lastBoom = { card: tail[tail.length - 1], lost: tail.slice(0, lost) }; }
    return { order: turnOrder, draw, table: v.phase === 'boomed' ? [] : table, boomPile, gone, safe, current: cur, phase: v.over ? 'over' : v.phase, over: !!v.over, lastBoom,
      boomsInDraw: v.counts ? v.counts.boomsInDraw : null, boomTotal: v.counts ? v.counts.boomTotal : D.deck.booms, boomsOut: v.counts ? v.counts.boomsOut : 0, race: !!v.race, target: v.target, result: v.result, refreshes: v.refreshes };
  }
  const seatIndexOfEngine = (st, seat) => st.order.indexOf(seat);
  const isBot = i => !!ui.seats[i] && ui.seats[i].kind === 'computer';
  const scoresOf = st => st.safe.map(x => x.length);
  const myTurn = () => !!ui.frame && ui.frame.moves.length > 0;

  // ---------------- screens ----------------
  function stageHTML() {
    const n = ui.seats.length;
    const seats = ui.seats.map((s, i) => `<div class="seat" data-seat="${i}" style="--c:${s.colour}">
        <div class="pilezone"></div>
        <div class="sinfo"><div class="nm">${esc(s.name)}</div><div class="score"></div><div class="sub">${s.kind === 'computer' ? 'computer' : '&nbsp;'}</div></div></div>`).join('');
    const pips = Array.from({ length: D.deck.booms }, () => '<i></i>').join('');
    return `<div class="stage">
      <div class="topbar"><button class="menu" data-act="menu" aria-label="Menu">☰</button></div>
      <div class="seats n${n}">${seats}</div>
      <div class="felt">
        <div class="zone zdraw" data-act="draw" role="button" aria-label="Draw pile"><div class="well"><div class="stackedge"></div></div><div class="zcount"><b></b> <span class="cw">cards</span></div></div>
        <div class="zone ztable"></div>
        <div class="zone zboom"><div class="well"></div><div class="zcount"><b></b> / <span class="bt">${D.deck.booms}</span> booms</div><div class="pips">${pips}</div></div>
      </div><div class="bankbar"><button class="bankbtn" data-act="save" disabled>Bank <b>0</b></button><span class="boomsleft" aria-live="polite"></span><div class="narr" role="status"></div></div></div>`;
  }
  function helpHTML() {
    const pile = `<rect x="14" y="14" width="40" height="56" rx="7" fill="#2c2178" stroke="#a58bff" stroke-width="3"/><rect x="20" y="8" width="40" height="56" rx="7" fill="#30237c" stroke="#a58bff" stroke-width="3"/>`;
    const arrow = x => `<path d="M${x} 42 H${x + 20} M${x + 13} 34 L${x + 21} 42 L${x + 13} 50" fill="none" stroke="#9d93c9" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    const mini = (c, x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect width="44" height="60" rx="7" fill="#1c1450" stroke="${TONES[c][1]}" stroke-width="3"/><g transform="translate(5 10) scale(.34)">${gemInner(c)}</g></g>`;
    const card = (title, svg, line) => `<div class="hcard"><svg viewBox="0 0 200 80" aria-hidden="true">${svg}</svg><b>${title}</b><p>${line}</p></div>`;
    const bomb = `<g transform="translate(112 4) scale(.7)"><circle cx="50" cy="52" r="46" fill="#ff7a1c" opacity=".55"/>${bombInner}<polygon points="79,1 82,8 90,10 82,12 79,19 76,12 68,10 76,8" fill="#fff6c8"/></g>`;
    return `<div class="scrim" data-act="scrimhelp"><div class="panel help"><h1>How to play</h1>
      <div class="how">
        ${card('1 · Dig', pile + arrow(70) + mini(0, 110, 8), 'Tap the pile to turn over a card. A gem is yours… for now.')}
        ${card('2 · Save', mini(0, 14, 10) + mini(2, 40, 10) + mini(3, 66, 10) + arrow(118) + `<text x="172" y="50" text-anchor="middle" font-size="34" font-weight="900" fill="#3df2d0">+3</text>`, 'Tap your gems to keep them for good. Your turn ends.')}
        ${card('3 · Boom', mini(1, 12, 10) + mini(0, 38, 10) + bomb, 'Draw a boom and you lose this turn’s gems. Dig for just one more…?')}
      </div>
      <p><b>${D.players.min} players:</b> first to save ${D.rules.race.target} gems wins (${D.rules.race.target - 1}–${D.rules.race.target - 1} is a tie).<br>
         <b>${D.players.min + 1}–${D.players.max} players:</b> when all ${D.deck.gems} gems are saved, the most gems wins.</p>
      <p class="dim">There are ${D.deck.gems} gems and ${D.deck.booms} booms. When the last boom is drawn, everything nobody has saved is shuffled back in, <b>and one boom is taken out of the game</b>: the deck gets safer each time through.</p>
      <details class="fine"><summary>The fine print</summary><ul>${T.judgments.map(j => `<li>${esc(j)}</li>`).join('')}</ul></details>
      <button class="bigbtn" data-act="closehelp">Close</button></div></div>`;
  }
  function settingsHTML() {
    const seg = (key, cur, opts) => `<span class="seg">${opts.map(([v, t]) => `<button class="${cur === v ? 'on' : ''}" data-act="${key}" data-v="${v}">${t}</button>`).join('')}</span>`;
    return `<div class="scrim"><div class="panel"><h1>Settings</h1>
      <h3>Sound</h3><p>${seg('sound', soundOn() ? 'on' : 'off', [['on', 'On'], ['off', 'Off']])}</p>
      <h3>Prompts above the table</h3><p>${seg('hints', hintsMode(), [['auto', 'Auto'], ['on', 'On'], ['off', 'Off']])}</p>
      <p class="dim">Auto shows them until you have finished one game on this device.</p>
      <button class="bigbtn" data-act="closesettings">Done</button></div></div>`;
  }
  const overlayHTML = () => (ui.settings ? settingsHTML() : ui.help ? helpHTML() : '');
  function patchOverlay() { const h = overlayHTML(); if (overlayEl._h !== h) { overlayEl._h = h; overlayEl.innerHTML = h; } }

  // ---------------- patching the table ----------------
  const whoLine = (i, you, them) => { const w = ui.seats[i], me = !isBot(i) && (/^you$/i.test(w.name) || ui.seats.filter((x, k) => !isBot(k)).length === 1); return me ? you : `${w.name} ${them}`; };
  function hintHTML() {
    const st = ui.st;
    if (!hintsVisible() || !st || st.over || !myTurn() || ui.hold || st.phase !== 'turn') return '';
    return st.table.length ? T.hintMore : T.hintDig;
  }
  const narration = () => (ui.note ? ui.note + (ui.hold ? ' Tap to go on.' : '') : (hintHTML() || ''));
  function seatScoreHTML(i) { const st = ui.st; return String(ui.shown[i]) + (st.race ? `<small>/${st.target}</small>` : ''); }
  function patchScores(bumpSeat) {
    view.querySelectorAll('.seat').forEach((el, i) => {
      const sc = el.querySelector('.score');
      if (sc.dataset.v !== String(ui.shown[i])) { sc.innerHTML = seatScoreHTML(i); sc.dataset.v = String(ui.shown[i]); }
      if (bumpSeat === i) { sc.classList.remove('bump'); void sc.offsetWidth; sc.classList.add('bump'); }
    });
  }
  function patchStage() {
    const st = ui.st, can = myTurn() && !ui.hold && st.phase === 'turn';
    view.querySelectorAll('.seat').forEach((el, i) => {
      const cur = i === st.current && !st.over;
      el.classList.toggle('cur', cur);
      el.classList.toggle('can', cur && can && st.table.length > 0);
    });
    view.querySelector('.seats').classList.toggle('tight', !!ui.tight);
    patchScores();
    const zd = view.querySelector('.zdraw');
    zd.classList.toggle('can', can && ui.api.can('draw'));
    zd.querySelector('.zcount b').textContent = st.draw.length; zd.querySelector('.cw').textContent = st.draw.length === 1 ? 'card' : 'cards';
    view.querySelector('.zboom .zcount b').textContent = st.boomsOut;
    view.querySelector('.zboom .bt').textContent = st.boomTotal;
    view.querySelectorAll('.zboom .pips i').forEach((p, i) => { p.classList.toggle('on', i < st.boomsOut); p.classList.toggle('gone', i >= st.boomTotal); });
    view.querySelector('.ztable').classList.toggle('has', st.table.length > 0);
    const bb = view.querySelector('.bankbtn'); bb.querySelector('b').textContent = st.table.length; bb.disabled = !(can && st.table.length > 0);
    { const bl = view.querySelector('.boomsleft'), n = st.boomsInDraw; if (bl) { const t = n === null || n === undefined ? '' : n + (n === 1 ? ' boom left in the pile' : ' booms left in the pile'); if (bl.textContent !== t) bl.textContent = t; bl.classList.toggle('hot', !!n && st.draw.length > 0 && n / st.draw.length >= 0.34); } }          // (Patrick, Dec 22: how many booms are still in the draw pile, beside Bank)
    view.querySelector('.narr').textContent = narration();
    const bh = !st.over && st.phase === 'boomed' && st.lastBoom ? '<div class="big">BOOM!</div>' : '';
    if (bh !== ui.bannerKey) { bannerEl.innerHTML = bh; ui.bannerKey = bh; }
  }

  // ---------------- sizing (v1) ----------------
  function fit() {
    const W = $root.clientWidth || innerWidth, H = $root.clientHeight || innerHeight, land = W > H, n = ui.seats.length || 2;
    let cw = land ? Math.min(128, H / 6, W / 8) : Math.min(124, W / 6.2, H / 8.4);
    cw = Math.max(46, Math.round(cw));
    const ch = Math.round(cw * 1.4);
    const cols = land ? n : (n <= 3 ? n : n === 4 ? 2 : 3);
    const panelW = (W - 20 - (cols - 1) * 8) / cols;
    const pw = Math.round(cw * 0.56), ph = Math.round(ch * 0.56);
    const infoW = panelW - pw - 36;
    const sc = Math.round(clamp(24, infoW / 1.25, 72));
    ui.cw = cw; ui.ch = ch; ui.tight = panelW < 150;
    const s = $root.style;
    s.setProperty('--cw', cw + 'px'); s.setProperty('--ch', ch + 'px'); s.setProperty('--pw', pw + 'px'); s.setProperty('--ph', ph + 'px'); s.setProperty('--sc', sc + 'px');
    document.documentElement.classList.toggle('rm', reduced());
  }

  // ---------------- cards on the table (v1) ----------------
  function ensureCards() {
    if (ui.cardEls.length === TOTAL) return;
    cardsEl.innerHTML = '';
    for (let id = 0; id < TOTAL; id++) {
      const el = document.createElement('div');
      el.className = 'card ' + (isBoomId(id) ? 'boom' : 'c' + colourOf(id));
      el.dataset.id = id; el.innerHTML = cardHTML(id);
      el._zone = null; el._rest = 0;
      cardsEl.appendChild(el); ui.cardEls[id] = el;
    }
  }
  function rowPositions(k, zone, cw, ch) {
    const out = [];
    if (!k) return out;
    const span = Math.max(0, zone.w - cw - 14), maxSp = cw * 1.12, minSp = cw * 0.52;
    const perFor = r => Math.ceil(k / r);
    const spFor = r => { const per = perFor(r); return per <= 1 ? maxSp : Math.min(maxSp, span / (per - 1)); };
    const room = r => (r <= 1 ? Infinity : (zone.h - ch - 40) / (r - 1));
    let rows = 1;
    while (rows < 5 && spFor(rows) < minSp && room(rows + 1) >= ch * 0.42) rows++;
    const per = perFor(rows), sp = Math.max(spFor(rows), cw * 0.16), vgap = rows > 1 ? Math.min(ch * 1.04, room(rows)) : 0;
    const cy0 = zone.cy - 6;
    for (let i = 0; i < k; i++) {
      const row = Math.floor(i / per), col = i % per, cnt = Math.min(per, k - row * per), m = col - (cnt - 1) / 2;
      out.push({ x: zone.cx + m * sp, y: cy0 + (row - (rows - 1) / 2) * vgap + Math.abs(m) * 1.2, r: cnt > 1 ? m * 1.4 : 0 });
    }
    return out;
  }
  function layoutCards(fresh) {
    const st = ui.st;
    ensureCards();
    const q = sel => view.querySelector(sel);
    const wellD = q('.zdraw .well'); if (!wellD) return;
    const base = cardsEl.getBoundingClientRect();
    const Rc = el => { const r = el.getBoundingClientRect(); const x = r.left - base.left, y = r.top - base.top; return { x, y, w: r.width, h: r.height, cx: x + r.width / 2, cy: y + r.height / 2 }; };
    const zd = Rc(wellD), zb = Rc(q('.zboom .well')), zt = Rc(q('.ztable'));
    const zp = ui.seats.map((s, i) => Rc(q(`.seat[data-seat="${i}"] .pilezone`)));
    const cw = ui.cw, ch = ui.ch, u = cw / 112;
    const tableIds = st.phase === 'boomed' && st.lastBoom ? st.lastBoom.lost.concat([st.lastBoom.card]) : st.table;
    const onTable = new Set(tableIds), lostSet = new Set(st.phase === 'boomed' && st.lastBoom ? st.lastBoom.lost : []);
    const Tg = new Array(TOTAL);
    const nD = st.draw.length, thick = Math.min(22 * u, nD * 0.5 * u);
    q('.stackedge').style.setProperty('--t', thick.toFixed(1) + 'px');
    st.draw.forEach((id, i) => { const depth = nD - 1 - i; Tg[id] = { zone: 'draw', x: zd.cx, y: zd.cy + (nD > 1 ? thick * depth / (nD - 1) : 0), z: i, up: false, op: depth < 6 ? 1 : 0 }; });
    const pileBooms = st.boomPile.filter(id => isBoomId(id) && !onTable.has(id)), pileGems = st.boomPile.filter(id => !isBoomId(id) && !onTable.has(id));
    pileBooms.forEach((id, b) => { Tg[id] = { zone: 'boom', x: zb.cx + b * 0.1 * cw - 0.22 * cw, y: zb.cy + b * 0.055 * ch - 0.14 * ch, r: (b - 2) * 3.2, z: 60 + b, up: true, op: 1 }; });
    pileGems.forEach((id, j) => { Tg[id] = { zone: 'boom', x: zb.cx + (hash(id, 1) - 0.5) * 6, y: zb.cy + (hash(id, 2) - 0.5) * 6, r: (hash(id, 3) - 0.5) * 14, z: 20 + j, up: false, op: j >= pileGems.length - 3 ? 1 : 0 }; });
    st.gone.forEach(id => { Tg[id] = { zone: 'gone', x: zb.cx, y: zb.cy, r: 0, z: 1, up: true, op: 0 }; });
    const H = $root.clientHeight || innerHeight, W = $root.clientWidth || innerWidth;
    const bandH = st.phase === 'boomed' ? Math.min(zt.h * 0.45, H < 520 ? 56 : clamp(40, 0.1 * Math.min(W, H), 104) + 72) : 0;
    const pos = rowPositions(tableIds.length, { x: zt.x, w: zt.w, y: zt.y + bandH, h: zt.h - bandH, cx: zt.cx, cy: zt.y + bandH + (zt.h - bandH) / 2 }, cw, ch);
    tableIds.forEach((id, i) => { Tg[id] = { zone: 'table', x: pos[i].x, y: pos[i].y, r: pos[i].r, z: 200 + i, up: true, op: 1 }; });
    ui.gemBox = tableIds.length ? { ox: base.left, oy: base.top, l: Math.min(...pos.map(p => p.x)) - cw / 2, r: Math.max(...pos.map(p => p.x)) + cw / 2, t: Math.min(...pos.map(p => p.y)) - ch / 2, b: Math.max(...pos.map(p => p.y)) + ch / 2 } : null;
    st.safe.forEach((ids, seat) => {
      const z = zp[seat]; if (!z) return; const s = Math.min(z.w / cw, z.h / ch) * 0.8;
      ids.forEach((id, j) => { Tg[id] = { zone: 'safe' + seat, x: z.cx + (hash(id, 1) - 0.5) * z.w * 0.18, y: z.cy + (hash(id, 2) - 0.5) * z.h * 0.16, r: (hash(id, 3) - 0.5) * 26, s, z: 100 + j, up: true, op: 1 }; });
    });
    const moved = [], cnt = { save: 0, bury: 0 };
    const step = D.pace.countStep * ui.api.speed(), quick = reduced() || ui.api.speed() < 0.05;
    for (let id = 0; id < TOTAL; id++) {
      const t = Tg[id], el = ui.cardEls[id]; if (!t) continue;
      const changed = !fresh && el._zone !== null && el._zone !== t.zone;
      let delay = 0, dur = 0.34;
      if (changed) {
        if (t.zone === 'draw') { delay = hash(id, 5) * 0.32; dur = 0.7; }
        else if (t.zone.startsWith('safe')) { delay = cnt.save++ * step / 1000; dur = 0.55; }
        else if (t.zone === 'boom') { delay = cnt.bury++ * 0.035; dur = 0.5; }
        else dur = 0.42;
        if (quick) { delay = 0; dur = 0.01; }
        moved.push(el);
      }
      el.style.setProperty('--delay', delay.toFixed(3) + 's');
      el.style.setProperty('--dur', dur + 's');
      el.style.opacity = t.op;
      el.style.transform = `translate(${(t.x - cw / 2).toFixed(1)}px, ${(t.y - ch / 2).toFixed(1)}px) rotate(${(t.r || 0).toFixed(1)}deg) scale(${(t.s || 1).toFixed(3)})`;
      el._rest = t.z;
      el.style.zIndex = changed ? 500 + (++ui.zc) : t.z;
      el.classList.toggle('up', t.up);
      el.classList.toggle('lost', lostSet.has(id));
      el.classList.toggle('atrisk', t.zone === 'table' && st.phase === 'turn');
      el.classList.toggle('bang', id === ui.fxBoom && st.phase === 'boomed');
      el._zone = t.zone;
    }
    if (moved.length && !quick) {
      const lifts = moved.map(el => el.firstChild);
      lifts.forEach(l => l.classList.remove('hop'));
      void cardsEl.offsetWidth;
      lifts.forEach((l, i) => { if (moved[i]._zone !== 'draw') l.classList.add('hop'); });
      setTimeout(() => moved.forEach(el => { el.style.zIndex = el._rest; }), 1100);
    }
    bannerEl.style.left = zt.x + 'px'; bannerEl.style.top = (zt.y + 4) + 'px'; bannerEl.style.width = zt.w + 'px';
    if (ui.boomPending && Tg[ui.fxBoom]) { const t = Tg[ui.fxBoom]; ui.boomPending = false; boomFx(t.x, t.y, base); }
  }

  // ---------------- effects (v1; the sounds are the engine's, from the same recipes) ----------------
  function boomFx(x, y, base) {
    const go = () => {
      if (reduced()) return;
      $world.classList.remove('shake'); void $world.offsetWidth; $world.classList.add('shake');
      const flash = document.createElement('div');
      flash.className = 'flash'; flash.style.setProperty('--fx', (x / base.width * 100).toFixed(1) + '%'); flash.style.setProperty('--fy', (y / base.height * 100).toFixed(1) + '%');
      fxEl.appendChild(flash);
      const sparks = [];
      for (let i = 0; i < 18; i++) {
        const a = hash(i, 31) * Math.PI * 2, d = ui.cw * (0.7 + hash(i, 32) * 1.5), sp = document.createElement('i');
        sp.className = 'sp'; sp.style.left = x + 'px'; sp.style.top = y + 'px';
        sp.style.setProperty('--dx', (Math.cos(a) * d).toFixed(0) + 'px'); sp.style.setProperty('--dy', (Math.sin(a) * d).toFixed(0) + 'px');
        fxEl.appendChild(sp); sparks.push(sp);
      }
      setTimeout(() => { flash.remove(); sparks.forEach(s => s.remove()); }, 1000);
    };
    if (reduced()) go(); else ui.fxTimers.push(setTimeout(go, 250));
  }
  function riffle() { const z = view.querySelector('.zdraw'); if (z && !reduced()) { z.classList.remove('riffle'); void z.offsetWidth; z.classList.add('riffle'); } }
  function settleScores() { ui.countTimers.forEach(clearTimeout); ui.countTimers = []; if (ui.st) ui.shown = scoresOf(ui.st); }

  // what changed since the last frame: what the v1 screen did at each move (the line at the bottom, the counting-up, the flash)
  const SHUFFLED = ' The deck was shuffled back in and a BOOM was taken out.';
  function notice(prev, st) {
    if (!prev || prev.order.join() !== st.order.join()) { ui.shown = scoresOf(st); return; }
    const refreshed = st.gone.length > prev.gone.length || (prev.boomPile.length > 0 && st.boomPile.length === 0 && st.phase !== 'boomed');
    if (st.phase === 'boomed' && prev.phase !== 'boomed' && st.lastBoom) {
      const lost = st.lastBoom.lost.length;
      ui.note = `${whoLine(st.current, 'You drew', 'drew')} a BOOM and ${lost ? `lost ${lost} ${lost === 1 ? 'gem' : 'gems'}` : 'lost nothing'}.`;
      ui.boomAt = nowMs(); ui.fxBoom = st.lastBoom.card; ui.boomPending = true;
      return;
    }
    const before = scoresOf(prev), after = scoresOf(st);
    const banker = after.findIndex((v, i) => v > before[i]);
    if (banker >= 0) {
      const n = after[banker] - before[banker];
      settleScores(); ui.shown = before.slice();
      ui.note = whoLine(banker, `You banked ${n}.`, `banked ${n}.`) + (refreshed ? SHUFFLED : '');
      const step = D.pace.countStep * ui.api.speed(), land = reduced() ? 40 : 560;
      if (reduced()) ui.shown[banker] = after[banker];
      else for (let k = 1; k <= n; k++) ui.countTimers.push(setTimeout(() => { ui.shown[banker] = before[banker] + k; patchScores(banker); }, land + (k - 1) * step));
      if (isBot(banker) && !st.over) { ui.hold = { seat: banker, n }; ui.api.hold(true); }          // a computer has banked: the next player goes on after a tap
      if (refreshed) riffle();
      return;
    }
    if (prev.phase === 'boomed' && st.phase !== 'boomed') { settleScores(); ui.fxBoom = -1; if (refreshed) { ui.note = (ui.note || '') + SHUFFLED; riffle(); } return; }
    if (st.table.length > prev.table.length) { if (!isBot(st.current)) ui.note = ''; if (refreshed) { ui.note = SHUFFLED.trim(); riffle(); } }
  }

  // ---------------- taps ----------------
  // A tap on the table saves only when it lands on the gems (or just beside them), so a stray tap on the empty felt never banks a turn.
  function onGems(e) {
    if (!e.clientX && !e.clientY) return true;
    const g = ui.gemBox; if (!g) return false;
    const x = e.clientX - g.ox, y = e.clientY - g.oy, m = 18;
    return x >= g.l - m && x <= g.r + m && y >= g.t - m && y <= g.b + m;
  }
  function tableTap(kind) {
    const st = ui.st, api = ui.api; if (!st || st.over) return;
    if (isBot(st.current) && !ui.hold && st.phase === 'turn') { api.hurry(); return; }          // a tap while the computer plays skips to the end of its turn
    if (st.phase === 'boomed') { if (nowMs() - ui.boomAt >= D.pace.boomGuardMs) { settleScores(); api.tap('OK'); } return; }
    if (ui.hold) { ui.hold = null; ui.note = ui.note || ''; settleScores(); api.hold(false); render(); return; }
    if (kind === 'draw') api.tap('draw');
    else if (kind === 'save' && st.table.length) api.tap('Bank ' + st.table.length);
  }
  function onClick(e) {
    const el = e.target.closest('[data-act]');
    if (!el) { if (ui.st && !overlayOpen()) tableTap(onGems(e) ? 'save' : 'bg'); return; }
    const d = el.dataset;
    if (el.classList.contains('scrim') && e.target !== el) return;
    switch (d.act) {
      case 'draw': if (!overlayOpen()) tableTap('draw'); return;
      case 'save': if (!overlayOpen()) tableTap('save'); return;
      case 'menu': ui.api.menu(); return;
      case 'help': ui.help = true; break;
      case 'closehelp': case 'scrimhelp': ui.help = false; break;
      case 'settings': ui.settings = true; break;
      case 'closesettings': ui.settings = false; break;
      case 'sound': setSound(d.v === 'on'); break;
      case 'hints': pref.set(HINTS_KEY, d.v); break;
      default: return;
    }
    render();
  }
  const overlayOpen = () => ui.help || ui.settings;

  function render() { if (!ui.frame) return; patchOverlay(); if (!ui.built) return; patchStage(); layoutCards(false); }

  // ---------------- the look ----------------
  const look = {
    css: OneMoreLookCSS + '\n.boomsleft { pointer-events: none; font-size: 15px; font-weight: 800; letter-spacing: .02em; color: #ffd2c2; background: rgba(40, 10, 20, .72); border: 2px solid rgba(255, 110, 90, .55); border-radius: 99px; padding: 3px 12px; } .boomsleft:empty { display: none; } .boomsleft.hot { color: #fff; border-color: #ff6a55; box-shadow: 0 0 14px -2px rgba(255, 90, 70, .8); }',
    tips: false,          // (v1 has its own prompts above the table, not the engine's first-time notes)
    mount(rootEl, api) {
      ui.api = api;
      $root = rootEl;
      rootEl.innerHTML = '<div id="app"><div id="bg"></div><div id="world"><div id="view"></div><div id="cards"></div><div id="fx"><div id="banner"></div></div></div><div id="overlay"></div></div>';
      const $bg = rootEl.querySelector('#bg'); $world = rootEl.querySelector('#world'); view = rootEl.querySelector('#view');
      cardsEl = rootEl.querySelector('#cards'); fxEl = rootEl.querySelector('#fx'); bannerEl = rootEl.querySelector('#banner'); overlayEl = rootEl.querySelector('#overlay');
      $bg.innerHTML = caveHTML();
      rootEl.addEventListener('click', onClick);
      let resizeTimer = null;
      root.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (ui.built) { fit(); patchStage(); layoutCards(true); } }, 60); });
    },
    render(frame, api) {
      ui.api = api; ui.frame = frame;
      const st = readState(frame);
      const names = frame.names || [];
      const seats = st.order.map(seat => ({ seat, name: names[seat] || D.defaultNames[seat] || 'Player ' + (seat + 1), kind: frame.bots && frame.bots[seat] ? 'computer' : 'human', colour: D.seatColours[seat % D.seatColours.length] }));
      const sig = seats.map(s => s.seat + ':' + s.name + ':' + s.kind).join('|');
      const fresh = !ui.built || ui.seatSig !== sig;
      if (fresh) {
        ui.seats = seats; ui.seatSig = sig; ui.prev = null; ui.note = ''; ui.hold = null; api.hold(false);
        fit(); view.innerHTML = stageHTML(); ui.built = true; ui.bannerKey = ''; bannerEl.innerHTML = '';
        view.querySelectorAll('.seat .score').forEach(s => { s.dataset.v = ''; });
        cardsEl.classList.add('notrans'); ui.cardEls.forEach(el => { el._zone = null; });
      }
      notice(ui.prev, st);
      ui.prev = st; ui.st = st;
      if (st.over) settleScores();
      if (ui.hold && (st.phase !== 'turn' || st.over)) { ui.hold = null; api.hold(false); }
      patchOverlay(); patchStage(); layoutCards(fresh);
      if (fresh) { void cardsEl.offsetWidth; cardsEl.classList.remove('notrans'); }
    },
    fx() { /* (the shake, flash and sparks are drawn above, as v1 drew them) */ },
    // the v1 front screen: Continue, New game, How to play, Settings; then Pass and Play or Play the AI
    start(F, ctx) {
      return new Promise(resolve => {
        F.innerHTML = '<div id="app"><div id="bg"></div><div id="world"><div id="view"></div></div><div id="overlay"></div></div>';
        F.querySelector('#bg').innerHTML = caveHTML();
        const V = F.querySelector('#view'), O = F.querySelector('#overlay');
        let screen = 'home', confirmNew = false, help = false, settings = false;
        // one table, a camera (engine/camera.js): New game is to the right of the front screen, in the same cave
        const cam = root.TL && TL.camera ? TL.camera.create(V, { places: { home: { x: 0, y: 0 }, mode: { x: 1, y: 0 } }, reduced: () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) }) : null;
        const hc = (cls, inner, r, x, d) => `<div class="hc ${cls}" style="--r:${r}deg;--x:${x}px;--d:${d}s">${inner}</div>`;
        const draw = () => {
          if (cam) cam.before(screen);
          if (screen === 'home') {
            const fan = hc('c0', `<div class="face front">${gemSVG(0)}<i class="sparkle"></i></div>`, -17, -62, 0) + hc('c1', `<div class="face front">${gemSVG(1)}<i class="sparkle"></i></div>`, -3, -4, -1.2) + hc('boom', `<div class="face front">${bombSVG}<div class="lbl">BOOM</div></div>`, 13, 56, -2.4);
            const saved = ctx.saved;
            V.innerHTML = `<div class="screen home"><a class="back libback" href="../../index.html"><span aria-hidden="true">‹</span> ${esc((D.library && D.library.name) || 'Tabletop Library')}</a>
              <div class="hero"><div class="fan">${fan}</div>
                <h1 class="logo"><span class="w">One More</span><span class="dots">…</span></h1>
                <p class="tag">${esc(`Push your luck to be the first to collect ${D.rules.race.target} gems!`)}</p>
                ${saved ? '<button class="mode primary" data-act="continue">Continue</button>' : ''}
                <button class="mode ${saved ? '' : 'primary'}${confirmNew ? ' confirm' : ''}" data-act="play">${confirmNew ? 'Tap again to replace your game' : saved ? 'New game' : 'Play'}</button>
                <div class="modes2"><button class="mode" data-act="help">How to play</button><button class="mode" data-act="settings">Settings</button></div>
                <p class="ver">By Patrick Blim-Hockberger and Robert Warmka</p>
              </div></div>`;
          } else V.innerHTML = `<div class="screen"><div class="sheet">
              <button class="back" data-act="home">‹ One More…</button>
              <h1>New game</h1>
              <button class="mode primary two" data-act="start-pass"><b>Pass and Play</b><span>Two players, one device</span></button>
              <button class="mode two" data-act="start-ai"><b>Play the AI</b><span>You against the computer</span></button>
            </div></div>`;
          O.innerHTML = settings ? settingsHTML() : help ? helpHTML() : '';
          if (cam) cam.after(screen);
        };
        F.addEventListener('click', e => {
          const el = e.target.closest('[data-act]'); if (!el) return;
          if (el.classList.contains('scrim') && e.target !== el) return;
          const d = el.dataset;
          switch (d.act) {
            case 'continue': resolve({ action: 'continue' }); return;
            case 'play': if (ctx.saved && !confirmNew) { confirmNew = true; break; } confirmNew = false; screen = 'mode'; break;
            case 'home': screen = 'home'; confirmNew = false; break;
            case 'start-pass': resolve({ action: 'new', players: [{ kind: 'human', name: 'Player 1' }, { kind: 'human', name: 'Player 2' }] }); return;
            case 'start-ai': resolve({ action: 'new', players: [{ kind: 'human', name: 'You' }, { kind: 'bot', level: 'medium', name: 'Computer' }] }); return;
            case 'help': help = true; break;
            case 'closehelp': case 'scrimhelp': help = false; break;
            case 'settings': settings = true; break;
            case 'closesettings': settings = false; break;
            case 'sound': setSound(d.v === 'on'); break;
            case 'hints': pref.set(HINTS_KEY, d.v); break;
            default: return;
          }
          draw();
        });
        draw();
      });
    },
    // the v1 end screen: who won, the places, who goes first next time, confetti in the winners' colours
    end(R, text, ctx) {
      pref.set(DONE_KEY, (+pref.get(DONE_KEY) || 0) + 1);
      settleScores(); if (ui.built) patchScores();
      return new Promise(resolve => {
        const r = ctx.result || {}, names = ctx.names || [], nm = seat => names[seat] || 'Player ' + (seat + 1), col = seat => D.seatColours[seat % D.seatColours.length];
        const win = r.winners || [], n = (r.scores || []).length;
        let head, why;
        if (r.tie && n === 2) { head = 'A tie!'; why = `${r.scores[0]} gems each — every gem is saved.`; }
        else if (r.tie) { head = 'Shared win'; why = win.map(nm).join(' & ') + ' tie with ' + r.scores[win[0]] + '.'; }
        else { head = /^you$/i.test(nm(win[0])) ? 'You win!' : `${esc(nm(win[0]))} wins!`; why = r.reason === 'target' ? `First to save ${D.rules.race.target} gems.` : `All ${D.deck.gems} gems are saved.`; }
        const ordinal = p => ['', '1st', '2nd', '3rd'][p] || p + 'th';
        const places = (r.ranking || []).map(x => { const w = win.includes(x.seat); return `<div class="place${w ? ' win' : ''}" style="--c:${col(x.seat)}"><span class="crown">${w ? '👑' : ''}</span><span class="pn">${esc(nm(x.seat))}</span><span class="ps">${x.score}</span><span class="pl">${w ? (r.tie ? 'tied' : 'winner') : ordinal(x.place)}</span></div>`; }).join('');
        const first = OneMoreRules.rematchOrder(r)[0];
        const colours = win.map(col);
        const confetti = reduced() ? '' : `<div class="confetti">${Array.from({ length: 26 }, (_, k) => `<i style="left:${(hash(k, 1) * 100).toFixed(1)}%;--d:${(hash(k, 2) * 2.5).toFixed(2)}s;--t:${(3 + hash(k, 3) * 2.5).toFixed(2)}s;--rot:${Math.round(180 + hash(k, 4) * 540)}deg;--c:${colours[k % colours.length]}"></i>`).join('')}</div>`;
        const box = document.createElement('div'); box.className = 'look-end';
        box.innerHTML = `<div class="scrim">${confetti}<div class="panel over"><h1>${head}</h1><p class="why">${esc(why)}</p><div class="places">${places}</div>
          <p class="next">${/^you$/i.test(nm(first)) ? 'You go' : esc(nm(first)) + ' goes'} first next time.</p>
          <button class="bigbtn" data-act="again">Play again</button><button class="bigbtn alt" data-act="tohome">Main menu</button></div></div>`;
        (overlayEl || R).appendChild(box);
        box.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; if (b.dataset.act !== 'again' && b.dataset.act !== 'tohome') return; box.remove(); resolve(b.dataset.act === 'again' ? 'again' : 'home'); });
      });
    },
  };
  // the cave: jagged stalactites along the top, a rough floor, a little drifting dust (v1)
  function caveHTML() {
    const rnd = k => hash(k, 9);
    let x = 0, k = 0, pts = 'M0 0 ';
    while (x < 1000) { const w = 26 + rnd(k) * 46, h = 14 + rnd(k + 50) * 70; pts += `L${x.toFixed(0)} 0 L${(x + w * 0.5).toFixed(0)} ${h.toFixed(0)} `; x += w; k++; }
    pts += 'L1000 0 Z';
    let floor = 'M0 100 L0 60 ', fx0 = 0; k = 100;
    while (fx0 < 1000) { const w = 40 + rnd(k) * 80, h = 20 + rnd(k + 70) * 40; floor += `L${(fx0 + w * 0.5).toFixed(0)} ${h.toFixed(0)} L${(fx0 + w).toFixed(0)} 60 `; fx0 += w; k++; }
    floor += 'L1000 100 Z';
    const dust = Array.from({ length: 18 }, (_, i) => `<i style="left:${(hash(i, 21) * 100).toFixed(1)}%;top:${(hash(i, 22) * 100).toFixed(1)}%;animation-delay:${(hash(i, 23) * 9).toFixed(1)}s;animation-duration:${(7 + hash(i, 24) * 6).toFixed(1)}s"></i>`).join('');
    return `<svg class="teeth" viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="${pts}"/></svg><svg class="floor" viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="${floor}"/></svg><div class="dust">${dust}</div>`;
  }
  root.OneMoreLook = look;
})(typeof window !== 'undefined' ? window : globalThis);
