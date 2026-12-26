/* =====================================================================
   TL TABLETOP: the table and everything on it (SPEC 3.5).  The same for every game; a game picks a theme and a layout.
   It draws a game's view (what one seat may see) from its zones (modules/zones.js), dice, tokens, tracks and boards,
   and turns the game's legal moves into touch: each legal move carries a ui hint
     { tap: target }                 tap a piece, a zone, a board cell ('cell:<zone>:<x,y>'), a track space
                                     ('space:<zone>:<n>') or a token ('token:<holder>:<type>')
     { drag: piece, to: zone }       drag it there (cell: '<x,y>' for a board) — every drag also works as tap, then tap
     { button: 'End turn', zone? }   a big button, inside that zone when one is named
     label: 'Hearts'                 when several moves share a gesture, a numbered pop-up asks which (the labels)
     confirm: true                   a risky move asks for a second tap
     { select: [pieces], min, max, button: 'Put back', arg: 'cards' }   the player picks several pieces: the button
                                     starts picking, each listed piece taps in or out, and the button (with the count)
                                     makes the move with the chosen pieces in args[arg] (TL.fill makes one for bots)
   Your own hand can always be put in any order by dragging a card along it (that order stays on this screen only;
   game.handSort(a, b) gives a starting order).
     guard: ms                       touches are ignored for this long after the move appears (so a quick player does
                                     not tap away a boom before seeing it)
   The pure parts (scene and gestures) run in Node, so the tests check them; the drawing needs a page.

   TL.tabletop.create(element, { game, onMove(mv), theme, speed }) -> { render(frame), destroy(), el }
   frame = { view, viewer, seats, names, colours, active, moves, banner, bots, timer }
     view     the game's view for the seat at this screen (viewer); viewer -1 is a watcher
     moves    the legal moves of the viewer (empty when it is not their turn)
   Zone layout comes from the game's layout (layout.zones[name]): kind, region ('table' | 'me' | 'side' | 'top'), and for
   boards grid: { type, cols, rows | radius | cells }, board: component id (its picture under the cells); for tracks track: name.
   A board whose shape changes from game to game (a campaign level's) keeps its grid in the state: s.zones[name].grid.
   Tokens show from view.tokens, with game.tokens = { coin: { label: 'Coins', colour: '#f5c542' } } for their look.
   A zone with places: true draws the named places of modules/places.js (tap target 'place:<name>'; region: only that region's).
   Trading (modules/trade.js): the open offers to the viewer show as cards in the bar, each with the buttons of the
   moves whose ui.offer is that offer's id (Accept, Decline, Counter…); a move with ui.trade opens the offer builder.
   A zone with sheet: '<name>' draws its owner's copy of a roll-and-write sheet (modules/sheet.js): each box is a tap target
   TL.sheet.target(name, seat, section, i); crossed boxes show ✕, circled ones ○, number boxes their number.
   A place may carry state ('locked' | 'done' | 'open'), a note (a short line under its name), a colour (its edge) and a
   name (shown instead of game.placeNames), so a map shows what is open.
   A lanes zone (kind 'lanes') is a duel board: columns of two facing spaces, the far row the other side's. The view
   gives z.lanes = [[near piece | null, far piece | null], ...]; empty spaces are tap targets 'slot:<zone>:<col>:<row>'
   (row 0 near, 1 far) and the gaps between and beside the columns are 'gap:<zone>:<n>' (shown only when a move uses one).
   view.attached = { piece: [pieces] } draws pieces sitting on a piece (a die given to a card); they can be tapped and
   dragged like any piece.
   view.showing (TL.cards.show) opens a numbered pop-up of cards with the result in words; each screen closes it with OK.
   view.summary (TL.scoring.summary) opens a scoreboard: each seat's lines and total, best first; OK closes it.
   A track (view.tracks[name] = { def, at }) draws each marker on its space; a marker's who may carry a look ('2:ring', seat 2's
   other marker drawn as a ring), markers on one space stand in the order at lists them, notes { value: '♛' } mark a space, and
   legend [{ who, name, note }] says under the track who each marker is (players who are not seats: a computer opponent).
   Press and hold a pile or a zone to look through it: every card in it this seat may see, numbered, top first.
   Dice with sideFaces show their own drawings. game.stage = [width, height] scales a fixed-size (landscape) table to any screen.
   table.fx(list) plays effects with meaning over the table (TL.run passes the game's fxFor(before, after, move)):
     'shake' (the whole table jolts) · { kind: 'flash', zone, colour } (a burst of light on a zone)
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const split = n => { const i = String(n).lastIndexOf('@'); return i < 0 ? { base: n, seat: null } : { base: n.slice(0, i), seat: Number(n.slice(i + 1)) }; };
  // each seat also has its own shape, so seats never depend on colour alone
  const SHAPES = ['●', '▲', '■', '◆', '★', '✚', '♥', '♣', '♠', '⬟', '⬢', '✖', '☀', '☾', '✿', '⚑'];
  const COLOURS = { White: '#f4f4f4', Brown: '#8b5a2b', Red: '#e23b3b', Orange: '#f28c28', Yellow: '#f5d327', Green: '#3fae49', Teal: '#1fb5a8', Blue: '#2f7de1', Purple: '#8e4fd8', Pink: '#f06bb0',
    Navy: '#25407a', Pine: '#1f6b4a', Mint: '#8fe3c0', Tan: '#d2b48c', Sky: '#7cc6f2', Plum: '#7b3a6e' };

  // ---------------- pure: which zone goes where on screen ----------------
  const zoneDef = (game, name) => ((game.layout || {}).zones || {})[split(name).base] || {};
  function scene(game, view, viewer, seats) {
    const out = { table: [], side: [], me: [], hand: null, seats: {}, order: [] };
    const me = viewer < 0 ? 0 : viewer;
    for (let i = 0; i < seats; i++) if (i !== me || viewer < 0) out.seats[i] = [];
    for (const [name, z] of Object.entries((view && view.zones) || {})) {
      const d = zoneDef(game, name), region = z.region || d.region;
      if (d.hidden || z.hidden) continue;
      if (z.owner === null || z.owner === undefined) { (region === 'side' ? out.side : out.table).push(name); continue; }
      if (z.owner === me && viewer >= 0) {
        if (z.kind === 'hand' && !out.hand && region !== 'me') out.hand = name; else out.me.push(name);
      } else (out.seats[z.owner] || (out.seats[z.owner] = [])).push(name);
    }
    // seats in playing order from the viewer's left round to the right
    for (let k = 1; k <= seats; k++) { const i = (me + k) % seats; if (out.seats[i]) out.order.push(i); }
    const rank = n => { const d = zoneDef(game, n); return d.order !== undefined ? d.order : Object.keys((game.layout || {}).zones || {}).indexOf(split(n).base); };
    for (const k of ['table', 'side', 'me']) out[k].sort((a, b) => rank(a) - rank(b));
    return out;
  }
  // ---------------- pure: what each touch does ----------------
  const cellKey = (zone, cell) => 'cell:' + zone + ':' + cell;
  function gestures(moves) {
    const g = { tap: {}, drag: {}, buttons: [], selects: [], trades: [], turns: {}, draggable: new Set(), tappable: new Set() };
    for (const mv of moves || []) {
      const u = mv.ui; if (!u) continue;
      if (Array.isArray(u.select)) { g.selects.push({ label: u.button || 'Choose', mv }); continue; }
      if (u.trade) { g.trades.push({ label: u.button || 'Make an offer', mv }); continue; }
      if (u.turn !== undefined) { (g.turns[u.turn] = g.turns[u.turn] || []).push(mv); continue; }
      if (u.drag !== undefined) {
        const to = u.cell !== undefined ? cellKey(u.to, u.cell) : u.to;
        ((g.drag[u.drag] = g.drag[u.drag] || {})[to] = g.drag[u.drag][to] || []).push(mv);
        g.draggable.add(u.drag);
      } else if (u.tap !== undefined) { (g.tap[u.tap] = g.tap[u.tap] || []).push(mv); g.tappable.add(u.tap); }
      else if (u.button !== undefined) { let b = g.buttons.find(x => x.label === u.button && x.zone === u.zone); if (!b) g.buttons.push(b = { label: u.button, zone: u.zone, moves: [] }); b.moves.push(mv); }
    }
    return g;
  }
  const targetsOf = (g, piece) => Object.keys(g.drag[piece] || {});

  // ---------------- drawings ----------------
  const cache = new Map();
  // Each drawing becomes a short blob: address, made once per distinct drawing: the browser decodes it once, and the
  // table's change check compares short strings, not whole drawings (what keeps a zone of a hundred cards quick).
  // Where blob addresses are not available, a data: address does the same job.
  const urls = new Map();
  const svgURL = svg => {
    let u = urls.get(svg); if (u) return u;
    try { if (root.URL && root.URL.createObjectURL && root.Blob) u = root.URL.createObjectURL(new root.Blob([svg], { type: 'image/svg+xml' })); } catch (e) { u = null; }
    if (!u) u = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    if (urls.size > 4000) urls.clear();
    urls.set(svg, u); return u;
  };
  function compOf(game, piece) { const u = TL.components && TL.components.parseUid(piece); return u ? (game.components || []).find(c => c.id === u.id) || null : null; }
  function faceURL(game, piece, field = 'face') {
    const k = game.id + '|' + piece + '|' + field + '|' + (TL.lang ? TL.lang.code : ''); if (cache.has(k)) return cache.get(k);
    const u = TL.components.parseUid(piece), c = compOf(game, piece); let url = null;
    try { if (c && (game.faces || {})[c[field]]) url = svgURL(game.faces[c[field]](c, u.copy)); } catch (e) { url = null; }
    cache.set(k, url); return url;
  }
  function backURL(game, back) {
    const k = game.id + '|back|' + back + '|' + (TL.lang ? TL.lang.code : ''); if (cache.has(k)) return cache.get(k);
    const c = (game.components || []).find(x => x.back === back || x.deck === back);
    let url = null; try { const fn = (game.faces || {})[back] || (c && game.faces[c.back]); if (fn && c) url = svgURL(fn(c, 1)); } catch (e) { url = null; }
    cache.set(k, url); return url;
  }
  const sizeOf = c => (c ? (TL.components.sizeOf(c) || [63, 88]) : [63, 88]);
  const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]] };
  function dieSVG(d, value, colour) {
    const v = value || 1, lab = d.labels ? d.labels[v - 1] : null, fill = colour || '#fbf7ee', ink = '#1b1b1b';
    const inner = !lab && d.sides === 6 ? PIPS[v].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${ink}"/>`).join('')
      : `<text x="50" y="54" font-family="-apple-system, system-ui, sans-serif" font-weight="800" font-size="${String(lab || v).length > 2 ? 26 : 46}" text-anchor="middle" dominant-baseline="middle" fill="${ink}">${esc(lab || v)}</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="18" fill="${fill}" stroke="rgba(0,0,0,.35)" stroke-width="3"/>${inner}</svg>`;
  }

  const CSS = `
.tt { position: absolute; inset: 0; overflow: hidden; display: flex; flex-direction: column; touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;
  font: 15px/1.25 -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif; color: #f6f1e6; --card-h: 160px; --card-w: 115px; --gap: 10px; --speed: 1; }
.tt[data-theme=felt] { background: radial-gradient(ellipse at 50% 40%, #2f8a52 0%, #1c5e36 55%, #0f3a21 100%); }
.tt[data-theme=wood] { background: repeating-linear-gradient(90deg, rgba(0,0,0,.06) 0 3px, rgba(255,255,255,.02) 3px 40px), radial-gradient(ellipse at 50% 30%, #8a5a33, #4b2d16); }
.tt[data-theme=sand] { background: radial-gradient(ellipse at 50% 40%, #e7cf9a, #c9a96a 70%, #a8864a); color: #2a1d0b; }
.tt[data-theme=slate] { background: radial-gradient(ellipse at 50% 35%, #46505e, #262c35 70%, #171b21); }
.tt[data-theme=night] { background: radial-gradient(ellipse at 50% 30%, #2a2350, #141029 70%, #09071a); }
.tt-top { display: flex; gap: 8px; padding: max(10px, env(safe-area-inset-top)) 70px 6px 140px; justify-content: center; flex-wrap: wrap; min-height: 54px; }
.tt-seat { display: flex; flex-direction: column; gap: 4px; padding: 6px 10px 8px; border-radius: 14px; background: rgba(0,0,0,.28); border: 2px solid transparent; min-width: 120px; max-width: 46%; }
.tt-seat.on { border-color: var(--c); box-shadow: 0 0 0 3px rgba(255,255,255,.12), 0 0 18px var(--c); }
.tt-seat.out { opacity: .45; }
.tt-who { display: flex; align-items: center; gap: 6px; font-weight: 700; font-size: 15px; white-space: nowrap; }
.tt-dot { width: 18px; height: 18px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 2px rgba(0,0,0,.35); flex: none; display: inline-flex; align-items: center; justify-content: center; }
.tt-dot b { font-size: 11px; line-height: 1; color: #fff; text-shadow: 0 0 2px #000, 0 0 2px #000; }
.tt-think { font-weight: 500; opacity: .8; font-size: 13px; }
.tt-mini { display: flex; gap: 6px; align-items: flex-end; flex-wrap: wrap; --card-h: calc(var(--top-h, 60px)); }
.tt-table { flex: 1 1 auto; min-height: 0; display: flex; flex-wrap: wrap; align-content: center; justify-content: center; gap: var(--gap); padding: 6px 12px; position: relative; }
.tt-side { position: absolute; right: max(8px, env(safe-area-inset-right)); top: 50%; transform: translateY(-50%); display: flex; flex-direction: column; gap: 8px; z-index: 3; }
.tt-me { display: flex; flex-wrap: wrap; gap: var(--gap); justify-content: center; align-items: flex-end; padding: 0 12px; position: relative; z-index: 2; }
.tt-bar { display: flex; gap: 10px; justify-content: center; padding: 6px 12px; min-height: 0; z-index: 4; }
.tt-hand { position: relative; height: calc(var(--card-h) * .8); flex: none; z-index: 5; }
.tt-hand .tt-zone { position: absolute; inset: 0; display: block; padding: 0; background: none; border: 0; }
.tt-zone { position: relative; display: flex; gap: 6px; align-items: center; justify-content: center; padding: 6px; border-radius: 14px; background: rgba(0,0,0,.14); border: 2px dashed rgba(255,255,255,.12); min-width: calc(var(--card-w) * .6); min-height: calc(var(--card-h) * .5); }
.tt-zone[data-kind=row], .tt-zone[data-kind=area] { flex-wrap: wrap; }
.tt-zone[data-kind=pile] { width: calc(var(--card-w) + 18px); height: calc(var(--card-h) + 18px); padding: 0; }
.tt-zone[data-kind=tray] { min-width: 120px; background: rgba(0,0,0,.22); }
.tt-zone[data-kind=bag] { width: calc(var(--card-w) * .9); height: calc(var(--card-w) * .9); border-radius: 50% 50% 40% 40%; background: rgba(80,50,20,.55); border-style: solid; }
.tt-zone.tt-target { border-color: #ffe08a; border-style: solid; background: rgba(255,224,138,.16); box-shadow: 0 0 0 3px rgba(255,224,138,.35); }
.tt-zone.tt-can { border-color: rgba(255,224,138,.8); border-style: solid; }
.tt-label { position: absolute; left: 8px; top: -9px; font-size: 12px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; padding: 1px 6px; border-radius: 6px; background: rgba(0,0,0,.45); color: #f3ecdc; pointer-events: none; white-space: nowrap; z-index: 2; }
.tt-count { position: absolute; right: -6px; bottom: -6px; min-width: 30px; height: 30px; border-radius: 15px; background: #13100c; color: #fff; font-weight: 800; font-size: 16px; display: flex; align-items: center; justify-content: center; padding: 0 6px; box-shadow: 0 2px 6px rgba(0,0,0,.5); pointer-events: none; z-index: 3; }
.tt-p { position: relative; flex: none; border-radius: 8px; transition: transform calc(.14s * var(--speed)), box-shadow calc(.14s * var(--speed)); will-change: transform; }
.tt-p > img { display: block; width: 100%; height: 100%; border-radius: inherit; pointer-events: none; -webkit-user-drag: none; }
.tt-p.card { width: var(--card-w); height: var(--card-h); box-shadow: 0 3px 8px rgba(0,0,0,.45); }
.tt-p.plain { background: #fbf7ee; color: #222; display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 700; padding: 6px; }
.tt-p.back-plain { background: repeating-linear-gradient(45deg, #23417c 0 8px, #2f56a0 8px 16px); border: 3px solid #fbf7ee; }
.tt-p.die { width: calc(var(--card-w) * .55); height: calc(var(--card-w) * .55); min-width: 48px; min-height: 48px; border-radius: 18%; box-shadow: 0 3px 6px rgba(0,0,0,.45); }
.tt-p.die.kept { transform: translateY(-10px); box-shadow: 0 0 0 4px #ffd34d, 0 8px 12px rgba(0,0,0,.45); }
.tt-p.die.locked { filter: grayscale(.6) brightness(.7); }
.tt-p.token, .tt-p.piece { border-radius: 50%; box-shadow: 0 2px 5px rgba(0,0,0,.5); }
.tt-p.can { box-shadow: 0 0 0 3px #ffe08a, 0 4px 12px rgba(0,0,0,.5); cursor: pointer; }
.tt-p.sel { transform: translateY(-18px) scale(1.04); box-shadow: 0 0 0 4px #fff3b0, 0 12px 22px rgba(0,0,0,.55); z-index: 20; }
.tt-p.lift { opacity: .25; }
.tt-p.tt-target { box-shadow: 0 0 0 4px #ffe08a; }
.tt-pile-stack { position: absolute; inset: 9px; }
.tt-pile-stack .tt-p { position: absolute; left: 0; top: 0; }
.tt-pile-stack .edge { position: absolute; left: 0; top: 0; width: var(--card-w); height: var(--card-h); border-radius: 8px; background: rgba(240,235,220,.85); box-shadow: 0 1px 2px rgba(0,0,0,.4); }
.tt-empty { opacity: .35; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; pointer-events: none; }
.tt-hand .tt-p { position: absolute; bottom: calc(var(--card-h) * -.22); transform-origin: 50% 120%; }
.tt-hand .tt-p.sel { transform: translateY(calc(var(--card-h) * -.2)) scale(1.03); }
.tt-badges { position: absolute; left: 4px; right: 4px; bottom: 4px; display: flex; flex-wrap: wrap; gap: 3px; justify-content: center; pointer-events: none; }
.tt-badge { font-size: 12px; font-weight: 800; padding: 1px 6px; border-radius: 8px; background: rgba(20,10,30,.82); color: #fff; }
.tt-chips { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
.tt-chip { display: inline-flex; align-items: center; gap: 5px; min-height: 34px; padding: 2px 10px 2px 3px; border-radius: 17px; background: rgba(0,0,0,.35); font-weight: 800; font-size: 16px; }
.tt-chip i { width: 28px; height: 28px; border-radius: 50%; background: var(--c); box-shadow: inset 0 -3px 0 rgba(0,0,0,.25), 0 0 0 2px rgba(255,255,255,.35); display: inline-block; }
.tt-chip small { font-weight: 600; font-size: 12px; opacity: .8; }
.tt-chip.can { box-shadow: 0 0 0 3px #ffe08a; cursor: pointer; }
.tt-btn { min-height: 56px; min-width: 120px; padding: 0 24px; border-radius: 28px; border: 0; font: 800 19px -apple-system, system-ui, sans-serif; color: #2a1606; background: linear-gradient(#ffd977, #f3a73a); box-shadow: 0 4px 0 #a8641d, 0 8px 18px rgba(0,0,0,.4); cursor: pointer; touch-action: manipulation; }
.tt-btn:active { transform: translateY(3px); box-shadow: 0 1px 0 #a8641d, 0 4px 10px rgba(0,0,0,.4); }
.tt-btn.arm { background: linear-gradient(#ff9b8a, #e8523b); color: #fff; }
.tt-zone .tt-btn { min-height: 48px; min-width: 96px; font-size: 17px; }
.tt-board { position: relative; }
.tt-board svg.cells { position: absolute; inset: 0; overflow: visible; }
.tt-board .cell { fill: rgba(255,255,255,.06); stroke: rgba(255,255,255,.28); stroke-width: 1.5; }
.tt-board .cell.tt-target { fill: rgba(255,224,138,.35); stroke: #ffe08a; stroke-width: 3; }
.tt-board .cell.can { stroke: #ffe08a; stroke-width: 3; }
.tt-board .cell.fog { fill: rgba(8,10,20,.88); stroke: rgba(255,255,255,.08); }
.tt-view { position: relative; overflow: hidden; width: min(92vw, 760px); height: min(42vh, 520px); border-radius: 12px; background: rgba(0,0,0,.18); touch-action: none; }
.tt-view > .tt-board { position: absolute; left: 0; top: 0; }
.tt-view-btns { position: absolute; right: 6px; bottom: 6px; display: flex; gap: 6px; }
.tt-view-btns .tt-btn { min-width: 44px; min-height: 44px; padding: 0 10px; }
.tt-turn { position: absolute; right: -10px; top: -10px; width: 34px; height: 34px; border-radius: 50%; border: 2px solid #fff; background: #6b4bd8; color: #fff; font-size: 18px; line-height: 1; z-index: 3; }
.tt-turn::before { content: ''; position: absolute; inset: -6px; }
.tt-board .tt-p { position: absolute; transform: translate(-50%, -50%); }
.tt-track { display: flex; gap: 3px; flex-wrap: wrap; justify-content: center; max-width: 100%; }
.tt-space { position: relative; min-width: 40px; height: 44px; border-radius: 8px; background: rgba(255,255,255,.1); border: 2px solid rgba(255,255,255,.2); display: flex; align-items: flex-start; justify-content: center; font-weight: 800; font-size: 14px; padding-top: 2px; }
.tt-space.start { border-color: #ffd34d; }
.tt-space.tt-target, .tt-space.can { border-color: #ffe08a; background: rgba(255,224,138,.22); }
.tt-marks { position: absolute; bottom: 3px; left: 2px; right: 2px; display: flex; gap: 2px; justify-content: center; flex-wrap: wrap; }
.tt-mark { width: 18px; height: 18px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 2px rgba(0,0,0,.4); font: normal 700 11px/18px -apple-system, system-ui, sans-serif; text-align: center; color: #fff; text-shadow: 0 0 2px #000, 0 0 2px #000; }
.tt-mark.ring { background: transparent; box-shadow: inset 0 0 0 4px var(--c), 0 0 0 2px rgba(0,0,0,.4); }
.tt-space.noted { border-color: #ffd34d; }
.tt-note { position: absolute; top: -9px; right: -4px; font-size: 13px; line-height: 1; }
.tt-legend { flex-basis: 100%; display: flex; flex-wrap: wrap; gap: 4px 12px; justify-content: center; font-size: 13px; margin-top: 4px; }
.tt-legend span { display: inline-flex; align-items: center; gap: 4px; }
.tt-legend .tt-mark { width: 14px; height: 14px; font-size: 9px; line-height: 14px; }
.tt-banner { align-self: center; margin: 2px auto 0; z-index: 30; padding: 6px 16px; border-radius: 18px; background: rgba(10,8,14,.72); font-weight: 700; font-size: 16px; pointer-events: none; white-space: nowrap; max-width: 90%; overflow: hidden; text-overflow: ellipsis; }
.tt-banner:empty { display: none; }
.tt-ghost { position: fixed; z-index: 9000; pointer-events: none; transform: translate(-50%, -60%) rotate(-3deg) scale(1.06); box-shadow: 0 16px 30px rgba(0,0,0,.55); }
.tt-pick { position: absolute; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.35); }
.tt-pick .box { background: #221b2e; border-radius: 18px; padding: 14px; display: flex; flex-direction: column; gap: 8px; min-width: 240px; box-shadow: 0 12px 40px rgba(0,0,0,.5); }
.tt-pick button { min-height: 52px; border-radius: 12px; border: 0; background: #3b3150; color: #fff; font: 700 18px -apple-system, system-ui, sans-serif; text-align: left; padding: 0 16px; }
.tt-pick button b { display: inline-block; width: 30px; height: 30px; line-height: 30px; text-align: center; border-radius: 50%; background: #ffd34d; color: #2a1606; margin-right: 10px; }
.tt-zoom { position: absolute; inset: 0; z-index: 70; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.6); }
.tt-zoom img { max-width: 88%; max-height: 82%; border-radius: 16px; box-shadow: 0 20px 50px rgba(0,0,0,.6); }
.tt-timer { position: absolute; right: 16px; top: calc(max(10px, env(safe-area-inset-top)) + 58px); z-index: 30; min-width: 64px; padding: 6px 12px; border-radius: 16px; background: rgba(10,8,14,.72); font: 800 20px ui-monospace, Menlo, monospace; text-align: center; }
.tt-timer.low { background: #c0392b; }
.tt-lanes { display: flex; gap: 8px; align-items: stretch; justify-content: center; flex-wrap: nowrap; }
.tt-lane { display: flex; flex-direction: column; gap: 10px; }
.tt-slot { position: relative; width: var(--card-w); height: var(--card-h); border-radius: 10px; border: 2px dashed rgba(255,255,255,.16); display: flex; align-items: center; justify-content: center; }
.tt-slot.far { background: rgba(0,0,0,.12); }
.tt-slot.can, .tt-slot.tt-target, .tt-gap.can, .tt-gap.tt-target { border-color: #ffe08a; border-style: solid; background: rgba(255,224,138,.16); }
.tt-gap { width: 26px; align-self: stretch; border-radius: 10px; border: 2px dashed rgba(255,224,138,.5); }
.tt-att { position: absolute; left: 50%; bottom: 6%; transform: translateX(-50%); display: flex; gap: 4px; z-index: 4; }
.tt-att .tt-p.die { width: calc(var(--card-w) * .34); height: calc(var(--card-w) * .34); min-width: 34px; min-height: 34px; }
.tt-place.locked { opacity: .55; }
.tt-place.done { border-color: rgba(255,211,77,.7); }
.tt-place[style*="--pc"] { border-left: 8px solid var(--pc); }
.tt-places { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.tt-offer { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 14px; background: rgba(0,0,0,.35); border: 2px solid #ffe08a; }
.tt-offer.mine { border-color: rgba(255,255,255,.3); opacity: .85; }
.tt-offer-text { display: flex; align-items: center; gap: 6px; font-size: 16px; }
.tt-trade h4 { margin: 10px 0 4px; font-size: 13px; text-transform: uppercase; letter-spacing: .05em; color: #c6bdd8; }
.tt-step { display: flex; align-items: center; gap: 8px; margin: 4px 0; } .tt-step span { min-width: 90px; } .tt-step b { min-width: 24px; text-align: center; font-size: 18px; }
.tt-trade-pieces, .tt-trade-to { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0; }
.tt-chip { min-height: 40px; padding: 0 12px; border-radius: 20px; border: 1px solid rgba(255,255,255,.3); background: rgba(255,255,255,.08); color: inherit; font: 600 14px -apple-system, system-ui, sans-serif; }
.tt-chip.on { background: #6b4bd8; border-color: #a58cff; color: #fff; }
.tt-row { display: flex; gap: 8px; justify-content: center; margin-top: 10px; }
.tt-btn.quiet { background: #3a3150; color: #fff; box-shadow: none; }
[data-text="1.2"] .tt-banner, [data-text="1.2"] .tt-label, [data-text="1.2"] .tt-btn, [data-text="1.2"] .tt-who, [data-text="1.2"] .tt-count, [data-text="1.2"] .tt-offer-text, [data-text="1.2"] .tt-chips, [data-text="1.2"] .tt-show-box { zoom: 1.2; }
[data-text="1.4"] .tt-banner, [data-text="1.4"] .tt-label, [data-text="1.4"] .tt-btn, [data-text="1.4"] .tt-who, [data-text="1.4"] .tt-count, [data-text="1.4"] .tt-offer-text, [data-text="1.4"] .tt-chips, [data-text="1.4"] .tt-show-box { zoom: 1.4; }
.tt [data-tl-btn]:focus-visible { outline: 3px solid #ffe08a; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .tt * { animation-duration: .01s !important; transition-duration: .01s !important; } }
@keyframes tt-point { 0%, 100% { box-shadow: 0 0 0 3px #ffd23f, 0 0 0 0 rgba(255,210,63,.7); } 50% { box-shadow: 0 0 0 3px #ffd23f, 0 0 0 14px rgba(255,210,63,0); } }
.tt.tt-coach .tt-p.can, .tt.tt-coach .tt-zone.tt-can, .tt.tt-coach .tt-place.can, .tt.tt-coach .tt-box.can, .tt.tt-coach .tt-bar .tt-btn { animation: tt-point 1.2s ease-in-out infinite; border-radius: 10px; }
.tt-acts { flex-direction: column; gap: 14px; } .tt-acts img { max-height: 55vh; }
.tt-act-list { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; max-width: 92vw; }
.tt-sheet { display: flex; flex-direction: column; gap: 6px; padding: 4px; background: #f7f1e1; color: #2a2116; border-radius: 10px; box-shadow: 0 3px 10px rgba(0,0,0,.35); }
.tt-sheet-row { display: flex; align-items: center; gap: 8px; }
.tt-sheet-row > b { min-width: 64px; font-size: 14px; }
.tt-sheet-row.closed { opacity: .45; }
.tt-boxes { display: flex; flex-wrap: wrap; gap: 4px; }
.tt-box { position: relative; width: 44px; height: 44px; border: 2px solid #6d5c43; border-radius: 6px; display: flex; align-items: center; justify-content: center; font: 700 16px -apple-system, system-ui, sans-serif; background: #fffaf0; }
.tt-box small { position: absolute; top: 1px; left: 3px; font-size: 9px; opacity: .6; }
.tt-box.done span { font-size: 22px; color: #b3261e; }
.tt-box.can { border-color: #c98a00; background: #ffe9a8; cursor: pointer; }
.tt-box.tt-target { border-color: #c98a00; }
.tt-sheet.mini { padding: 2px; gap: 2px; border-radius: 6px; }
.tt-sheet.mini .tt-box { width: 12px; height: 12px; border-width: 1px; border-radius: 2px; font-size: 8px; }
.tt-sheet.mini .tt-box span { font-size: 8px; } .tt-sheet.mini .tt-box:not(.done) span { visibility: hidden; }
.tt-sheet.mini .tt-boxes { gap: 1px; } .tt-sheet.mini .tt-sheet-row { gap: 2px; }
.tt-place { position: relative; min-width: 96px; min-height: 64px; padding: 6px 10px 22px; border-radius: 12px; background: rgba(255,255,255,.1); border: 2px solid rgba(255,255,255,.22); display: flex; flex-direction: column; align-items: center; font-size: 15px; text-transform: capitalize; }
.tt-place small { opacity: .75; font-size: 12px; }
.tt-place.can, .tt-place.tt-target { border-color: #ffe08a; background: rgba(255,224,138,.2); }
.tt.staged { position: absolute; left: 50%; top: 50%; inset: auto; transform-origin: 50% 50%; }
.tt-show-box { background: #221b2e; border-radius: 20px; padding: 16px 18px; max-width: 94%; max-height: 88%; overflow: auto; text-align: center; box-shadow: 0 16px 40px rgba(0,0,0,.6); }
.tt-show-box h3 { margin: 0 0 10px; font-size: 22px; }
.tt-show-row { display: flex; flex-wrap: wrap; gap: 14px; justify-content: center; }
.tt-show-cell { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.tt-show-cell > b { width: 32px; height: 32px; line-height: 32px; border-radius: 50%; background: #ffd34d; color: #2a1606; font-size: 18px; }
.tt-show-cell > span { font-weight: 700; }
.tt-show-result { font-size: 24px; font-weight: 900; margin: 12px 0 4px; color: #ffe08a; }
.tt-show .tt-p.card, .tt-browse .tt-p.card { width: min(var(--card-w) * 1.4, 26vw); height: auto; aspect-ratio: 63 / 88; }
.tt-score { border-collapse: collapse; margin: 4px auto 8px; font-size: 18px; }
.tt-score th { font-size: 13px; text-transform: uppercase; letter-spacing: .05em; color: #c6bdd8; padding: 4px 10px; }
.tt-score td { padding: 8px 10px; border-top: 1px solid rgba(255,255,255,.08); text-align: center; font-weight: 700; }
.tt-score td.who { text-align: left; white-space: nowrap; display: flex; gap: 8px; align-items: center; }
.tt-score td.tot { font-size: 24px; font-weight: 900; color: #ffe08a; }
.tt-score tr.best td { background: rgba(255,224,138,.1); }
@keyframes tt-tumble { 0% { transform: rotate(0) translateY(0); } 25% { transform: rotate(160deg) translateY(-26px); } 55% { transform: rotate(300deg) translateY(4px); } 80% { transform: rotate(350deg) translateY(-6px); } 100% { transform: rotate(360deg) translateY(0); } }
.tt-p.die.roll { animation: tt-tumble calc(.55s * var(--speed)) cubic-bezier(.3,.7,.4,1); }
@keyframes tt-pulse { 0% { transform: scale(1); } 40% { transform: scale(1.25); } 100% { transform: scale(1); } }
.tt-chip.pulse i { animation: tt-pulse calc(.4s * var(--speed)); }
@keyframes tt-shake { 10%, 90% { transform: translate(-2px, 1px); } 20%, 80% { transform: translate(5px, -3px); } 30%, 50%, 70% { transform: translate(-9px, 4px); } 40%, 60% { transform: translate(9px, -4px); } }
.tt.shake { animation: tt-shake calc(.55s * var(--speed)) cubic-bezier(.36,.07,.19,.97); }
.tt-flash { position: absolute; z-index: 40; pointer-events: none; border-radius: 50%; background: radial-gradient(circle, var(--c, #ffb347) 0%, rgba(255,120,30,.45) 35%, transparent 70%); animation: tt-flash calc(.7s * var(--speed)) ease-out forwards; }
@keyframes tt-flash { from { opacity: 1; transform: scale(.3); } to { opacity: 0; transform: scale(1.6); } }
@media (prefers-reduced-motion: reduce) { .tt { --speed: .01; } .tt.shake { animation: none; } }
`;

  function create(el, o = {}) {
    if (o.game.table) return TL.scene.create(el, o);          // (a layout of the game's own: scene.js)
    const game = o.game, doc = el.ownerDocument;
    if (!doc.getElementById('tt-css')) { const st = doc.createElement('style'); st.id = 'tt-css'; st.textContent = CSS; doc.head.appendChild(st); }
    const R = doc.createElement('div'); R.className = 'tt'; R.dataset.theme = o.theme || game.theme || 'felt'; el.appendChild(R);
    R.innerHTML = '<div class="tt-top"></div><div class="tt-banner" role="status" aria-live="polite"></div><div class="tt-table"></div><div class="tt-side"></div><div class="tt-me"></div><div class="tt-bar"></div><div class="tt-hand"></div>';
    const $ = c => R.querySelector(c);
    let movesKey = '', movesAt = 0;
    let frame = null, G = gestures([]), selected = null, armed = null, picking = null, closedShow = 0, closedSummary = 0, lastScene = null, handOrder = {}, prevCounts = {}, prevRoll = -1, prevTokens = {}, cardH = 160, lastFitKey = '';
    const speed = () => (o.speed ? o.speed() : 1);
    const colourOf = i => COLOURS[(frame && frame.colours && frame.colours[i]) || TL.SEAT_COLOURS[i]] || '#ccc';
    const nameOf = i => (frame && frame.names && frame.names[i]) || 'Player ' + (i + 1);
    const shapeOf = i => SHAPES[(Number(i) % SHAPES.length + SHAPES.length) % SHAPES.length];
    const dotOf = i => `<span class="tt-dot" style="--c:${colourOf(i)}" aria-hidden="true"><b>${shapeOf(i)}</b></span>`;
    const label = name => { const z = frame && frame.view && (frame.view.zones || {})[name]; if (z && z.label !== undefined) return z.label; const d = zoneDef(game, name); return d.label !== undefined ? d.label : split(name).base.replace(/-/g, ' '); };          // (a zone in the view may give its own label: 'Mine · 12')

    // ---- one piece ----
    function pieceEl(piece, zname, idx, z) {
      const hidden = TL.zones && TL.zones.isHidden(piece);
      const p = doc.createElement('div');
      p.className = 'tt-p';
      p.dataset.key = hidden ? zname + '#h' + idx : piece;
      if (!hidden) p.dataset.piece = piece;
      const dice = frame.view.dice || {};
      if (!hidden && dice[piece]) {
        const d = dice[piece]; p.classList.add('die'); if (d.kept) p.classList.add('kept'); if (d.locked) p.classList.add('locked');
        const dc = compOf(game, piece), side = dc && dc.sideFaces && (game.faces || {})[dc.sideFaces[d.value - 1]];
        let src = null; if (side) { try { src = svgURL(side(dc, d.value)); } catch (e) { src = null; } }
        p.innerHTML = `<img alt="${esc(d.labels ? d.labels[d.value - 1] : d.value)}" src="${src || svgURL(dieSVG(d, d.value, (game.diceColours || {})[dc ? dc.id : '']))}">`;
        p.dataset.die = '1';
        return p;
      }
      const c = hidden ? (game.components || []).find(x => '?' + (x.back || x.deck || x.kind) === piece) : compOf(game, piece);
      const kind = c ? c.kind : 'card';
      const [w, h] = sizeOf(c);
      const scale = cardH / 88;
      if (kind === 'card') p.classList.add('card');
      else { p.classList.add(kind === 'piece' ? 'piece' : 'token'); const px = Math.max(44, w * scale * 1.15), py = Math.max(44, h * scale * 1.15); p.style.width = px + 'px'; p.style.height = py + 'px'; if (kind === 'tile' || kind === 'board') p.style.borderRadius = '6px'; }
      if (kind === 'card' && (w / h > 1.05)) { p.style.width = 'var(--card-h)'; p.style.height = 'var(--card-w)'; }
      const showBack = hidden || (z && TL.zones && (z.shown[piece] || z.face) === 'down' && !(frame.viewer >= 0 && z.seen && z.seen[piece] && z.seen[piece].includes(frame.viewer)));
      const url = hidden ? backURL(game, piece.slice(1)) : showBack ? faceURL(game, piece, 'back') : faceURL(game, piece, 'face');
      if (url) p.innerHTML = `<img alt="${esc(hidden || showBack ? 'face down' : (c && c.name) || piece)}" src="${url}">`;
      else if (hidden || showBack) p.classList.add('back-plain');
      else { p.classList.add('plain'); p.textContent = (c && c.name) || (game.pieceName ? game.pieceName(piece) : piece); if (kind === 'piece' && c && c.colour) { p.style.background = c.colour; } }
      if (!hidden && !showBack) p.dataset.up = '1';
      // a tile drawn at its turn: placed tiles (s.tiles) by their rot, loose ones by s.turned
      if (!hidden) { const deg = turnOf(piece); if (deg) p.style.rotate = deg + 'deg'; }
      if (!hidden && G.turns[piece]) p.insertAdjacentHTML('beforeend', `<button class="tt-turn" type="button" data-turn="${esc(piece)}" aria-label="Turn">&#8635;</button>`);
      const att = !hidden && (frame.view.attached || {})[piece];
      if (att && att.length) { const A = doc.createElement('div'); A.className = 'tt-att'; for (const [k, a] of att.entries()) A.appendChild(pieceEl(a, zname + ':on', k, null)); p.appendChild(A); }
      const st = (frame.view.statuses || {})[piece];
      if (st && st.length) p.insertAdjacentHTML('beforeend', `<div class="tt-badges">${st.map(x => `<span class="tt-badge">${esc(x.name)}${x.amount > 1 ? ' ' + x.amount : ''}</span>`).join('')}</div>`);
      return p;
    }
    function turnOf(piece) {
      const v = frame.view, step = game.tileTurn || 360 / (game.tileSides || 4);
      for (const t of Object.values(v.tiles || {})) if (t && t.piece === piece) return (t.rot || 0) * step;
      return v.turned && v.turned[piece] ? v.turned[piece] * step : 0;
    }
    // ---- one zone ----
    function zoneEl(name, opts = {}) {
      const z = frame.view.zones[name], d = zoneDef(game, name);
      const Z = doc.createElement('div'); Z.className = 'tt-zone'; Z.dataset.zone = name; Z.dataset.kind = z.kind; Z.dataset.target = name;
      Z.setAttribute('role', 'group'); Z.setAttribute('aria-label', (label(name) || (z.kind === 'hand' ? 'Your hand' : name)) + (z.owner !== null && z.owner !== undefined && z.owner !== frame.viewer ? ', ' + nameOf(z.owner) : '') + ', ' + z.items.length + (z.items.length === 1 ? ' piece' : ' pieces'));
      if (opts.mini) Z.classList.add('mini');
      const lab = label(name); if (lab && z.kind !== 'hand') Z.insertAdjacentHTML('beforeend', `<span class="tt-label">${esc(lab)}</span>`);
      if (z.kind === 'pile') {
        const stack = doc.createElement('div'); stack.className = 'tt-pile-stack';
        const n = z.items.length, edges = Math.min(4, Math.max(0, n - 1));
        for (let i = edges; i >= 1; i--) stack.insertAdjacentHTML('beforeend', `<div class="edge" style="transform: translate(${-i * 2}px, ${i * 2}px)"></div>`);
        if (n) { const top = z.items[n - 1], p = pieceEl(top, name, 'top', z); if (TL.zones.isHidden(top)) p.dataset.key = name + '#top'; stack.appendChild(p); }
        else stack.insertAdjacentHTML('beforeend', '<div class="tt-empty" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">empty</div>');
        Z.appendChild(stack);
        if (n > 1 || d.count) Z.insertAdjacentHTML('beforeend', `<span class="tt-count">${n}</span>`);
      } else if (z.kind === 'bag') {
        Z.insertAdjacentHTML('beforeend', `<span class="tt-count" style="position:static">${z.items.length}</span>`);
      } else if (z.kind === 'grid' && (z.grid || d.grid)) { const B = boardEl(name, z, z.grid ? Object.assign({}, d, { grid: z.grid }) : d); Z.appendChild(d.zoom && !opts.mini ? zoomWrap(name, B) : B); }
      else if (z.kind === 'track' && d.track) Z.appendChild(trackEl(name, z, d));
      else if (d.places) Z.appendChild(placesEl(d));
      else if (d.sheet) Z.appendChild(sheetEl(d.sheet, z.owner, opts.mini));
      else if (z.kind === 'lanes') Z.appendChild(lanesEl(name, z));
      else if (z.kind === 'hand' && opts.fan) fan(Z, name, z);
      else { z.items.forEach((p, i) => Z.appendChild(pieceEl(p, name, i, z))); if (!z.items.length && z.kind !== 'tray') Z.insertAdjacentHTML('beforeend', `<span class="tt-empty">${esc(d.empty || '')}</span>`); }
      for (const b of G.buttons.filter(x => x.zone === name)) Z.appendChild(buttonEl(b));
      return Z;
    }
    function ordered(name, items) {
      const order = handOrder[name] || [], base = game.handSort && !items.some(p => TL.zones.isHidden(p)) ? items.slice().sort(game.handSort) : items.slice();
      const at = p => { const i = order.indexOf(p); return i < 0 ? 1e6 + base.indexOf(p) : i; };
      return base.slice().sort((a, b) => at(a) - at(b));
    }
    function fan(Z, name, z0) {
      const z = Object.assign({}, z0, { items: ordered(name, z0.items) });
      const n = z.items.length, W = (R.clientWidth || 800) - 24, cw = cardH * 63 / 88;
      const step = n <= 1 ? 0 : Math.min(cw * 1.04, (W - cw) / (n - 1));
      const left0 = (W - (step * (n - 1) + cw)) / 2 + 12;
      z.items.forEach((p, i) => { const e = pieceEl(p, name, i, z); e.style.left = (left0 + i * step) + 'px'; const a = n > 1 ? (i - (n - 1) / 2) * Math.min(3, 18 / n) : 0; e.style.rotate = a + 'deg'; Z.appendChild(e); });
    }
    function boardEl(name, z, d) {
      const Gd = TL.grid.fromBoard(d.grid), cells = Gd.cells(), B = doc.createElement('div'); B.className = 'tt-board';
      const avail = Math.min((R.clientWidth || 800) * 0.92, (R.clientHeight || 1000) * 0.42);
      let size = 40, pts;
      if (Gd.type === 'hex') {
        const raw = cells.map(c => Gd.toPixel(c, 1)), xs = raw.map(p => p[0]), ys = raw.map(p => p[1]);
        const w = Math.max(...xs) - Math.min(...xs) + 2, h = Math.max(...ys) - Math.min(...ys) + 2; size = Math.max(22, avail / Math.max(w, h));
        const ox = -Math.min(...xs) * size + size, oy = -Math.min(...ys) * size + size;
        pts = c => { const [x, y] = Gd.toPixel(c, size); return [x + ox, y + oy]; };
        B.style.width = (w * size) + 'px'; B.style.height = (h * size) + 'px';
      } else { size = Math.max(36, avail / Math.max(Gd.w, Gd.h)); pts = c => Gd.toPixel(c, size); B.style.width = Gd.w * size + 'px'; B.style.height = Gd.h * size + 'px'; }
      if (d.board) { const u = faceURL(game, d.board + '#1'); if (u) B.style.background = `center / 100% 100% no-repeat url("${u}")`; }
      let svg = `<svg class="cells" width="100%" height="100%">`;
      for (const c of cells) {
        const key = cellKey(name, c), cls = 'cell' + (G.tappable.has(key) ? ' can' : '') + (z.fog && z.fog.includes(c) ? ' fog' : '');
        if (Gd.type === 'hex') { const [cx, cy] = pts(c); const poly = [...Array(6).keys()].map(i => { const a = Math.PI / 180 * (60 * i - (Gd.orientation === 'pointy' ? 30 : 0)); return (cx + size * 0.96 * Math.cos(a)).toFixed(1) + ',' + (cy + size * 0.96 * Math.sin(a)).toFixed(1); }).join(' '); svg += `<polygon class="${cls}" data-target="${esc(key)}" points="${poly}"/>`; }
        else { const [cx, cy] = pts(c); svg += `<rect class="${cls}" data-target="${esc(key)}" x="${cx - size / 2 + 1}" y="${cy - size / 2 + 1}" width="${size - 2}" height="${size - 2}" rx="4"/>`; }
      }
      B.innerHTML = svg + '</svg>';
      const list = z.cellList || z.items.map(p => (z.cells || {})[p]);
      z.items.forEach((p, i) => { const c = list[i]; if (c === null || c === undefined) return; const e = pieceEl(p, name, i, z); const [x, y] = pts(String(c)); e.style.left = x + 'px'; e.style.top = y + 'px'; if (!e.classList.contains('card')) { e.style.width = e.style.height = Math.max(36, size * 1.2) + 'px'; } else { e.style.height = size * 1.6 + 'px'; e.style.width = size * 1.15 + 'px'; } B.appendChild(e); });
      return B;
    }
    // A big board (zone zoom: true) sits in a window you can pinch to zoom and drag to move around, with + − and Fit buttons.
    // Where you were looking is kept per board while you play.
    const cams = {};
    function zoomWrap(name, B) {
      const W = doc.createElement('div'); W.className = 'tt-view'; W.dataset.view = name;
      const cam = cams[name] || (cams[name] = { k: 1, x: 0, y: 0 });
      B.style.transformOrigin = '0 0'; B.style.transform = `translate(${cam.x}px, ${cam.y}px) scale(${cam.k})`;
      W.appendChild(B);
      W.insertAdjacentHTML('beforeend', '<div class="tt-view-btns"><button type="button" class="tt-btn" data-cam="in" aria-label="Zoom in">+</button><button type="button" class="tt-btn" data-cam="out" aria-label="Zoom out">&minus;</button><button type="button" class="tt-btn" data-cam="fit">Fit</button></div>');
      return W;
    }
    function setCam(name, k, x, y) {
      const cam = cams[name] || (cams[name] = { k: 1, x: 0, y: 0 }), W = R.querySelector(`.tt-view[data-view="${CSS_ESC(name)}"]`);
      cam.k = Math.max(1, Math.min(4, k)); cam.x = x; cam.y = y;
      if (W) { const B = W.querySelector('.tt-board'), vw = W.clientWidth || 1, vh = W.clientHeight || 1, bw = (B.offsetWidth || vw) * cam.k, bh = (B.offsetHeight || vh) * cam.k;
        cam.x = Math.min(0, Math.max(vw - bw, cam.x)); cam.y = Math.min(0, Math.max(vh - bh, cam.y)); if (cam.k === 1) { cam.x = 0; cam.y = 0; }
        B.style.transform = `translate(${cam.x}px, ${cam.y}px) scale(${cam.k})`; }
    }
    function zoomBy(name, f, cx, cy) {
      const cam = cams[name] || (cams[name] = { k: 1, x: 0, y: 0 }), W = R.querySelector(`.tt-view[data-view="${CSS_ESC(name)}"]`); if (!W) return;
      const r = W.getBoundingClientRect(), px = cx === undefined ? r.width / 2 : cx - r.left, py = cy === undefined ? r.height / 2 : cy - r.top;
      const k = Math.max(1, Math.min(4, cam.k * f)), s2 = k / cam.k;
      setCam(name, k, px - (px - cam.x) * s2, py - (py - cam.y) * s2);
    }
    function trackEl(name, z, d) {
      const T = (frame.view.tracks || {})[d.track]; const box = doc.createElement('div'); box.className = 'tt-track';
      if (!T) return box;
      const def = T.def, lo = def.length !== undefined ? 0 : def.min || 0, hi = def.length !== undefined ? def.length : def.max;
      const at = {}; for (const [who, v] of Object.entries(T.at)) (at[v] = at[v] || []).push(who);
      const nowhere = Object.keys(T.at).length === 0;
      // a marker's who is a seat, a name, or a seat with a look ('2:ring': seat 2's second marker, drawn as a ring); on a space,
      // markers stand in the order T.at lists them (a leaderboard's spots, best first)
      const mark = w => { const [k, look] = String(w).split(':'); const seat = isNaN(k) ? null : Number(k);
        return `<i class="tt-mark${look ? ' ' + esc(look) : ''}" style="--c:${seat === null ? '#fff' : colourOf(seat)}">${seat === null ? '' : shapeOf(seat)}</i>`; };
      const notes = T.notes || {};
      for (let v = lo; v <= hi; v++) {
        const key = 'space:' + name + ':' + v;
        const marks = (at[v] || []).map(mark).join('') + (nowhere && v === def.start && d.marker ? '<i class="tt-mark" style="--c:#fff"></i>' : '');
        box.insertAdjacentHTML('beforeend', `<div class="tt-space${v === def.start ? ' start' : ''}${notes[v] ? ' noted' : ''}${G.tappable.has(key) ? ' can' : ''}" data-target="${esc(key)}">${v}${notes[v] ? `<small class="tt-note">${esc(notes[v])}</small>` : ''}<div class="tt-marks">${marks}</div></div>`);
      }
      // who the markers are, each with a short note ("banked 5", "BOOM"): T.legend = [{ who, name, note }]
      if (T.legend && T.legend.length) box.insertAdjacentHTML('beforeend', `<div class="tt-legend">${T.legend.map(l => `<span>${mark(l.who)}<b>${esc(l.name)}</b>${l.note ? ' ' + esc(l.note) : ''}</span>`).join('')}</div>`);
      return box;
    }
    // a seat's copy of a roll-and-write sheet (modules/sheet.js)
    function sheetEl(name, seat, mini) {
      const box = doc.createElement('div'); box.className = 'tt-sheet' + (mini ? ' mini' : '');
      const S = (frame.view.sheets || {})[name], mine = S && S.by[seat];
      if (!S || !mine) { box.innerHTML = '<span class="tt-empty">Hidden</span>'; return box; }
      for (const x of S.sections) {
        const m = mine[x.id] || {}, closed = S.locked.includes(x.id);
        const cells = x.boxes.map((lab, i) => { const key = 'sheet:' + name + ':' + seat + ':' + x.id + ':' + i, v = m[i];
          const shown = v === undefined ? (x.kind === 'number' ? '' : esc(lab)) : v === 'x' ? '✕' : v === 'o' ? '○' : esc(v);
          return `<div class="tt-box${v !== undefined ? ' done' : ''}${G.tappable.has(key) ? ' can' : ''}" data-target="${esc(key)}" aria-label="${esc(x.label + ' ' + lab + (v !== undefined ? ', marked' : ''))}">${x.kind === 'number' && v === undefined && !mini ? `<small>${esc(lab)}</small>` : ''}<span>${shown}</span></div>`; }).join('');
        box.insertAdjacentHTML('beforeend', `<div class="tt-sheet-row${closed ? ' closed' : ''}" data-sec="${esc(x.id)}">${mini ? '' : `<b>${esc(x.label)}</b>`}<div class="tt-boxes">${cells}</div></div>`);
      }
      return box;
    }
    // named places (modules/places.js): each a tile with its name, its limit and who is on it; tap target 'place:<name>'
    // the duel board: columns of a near space (yours) and a far space (theirs), card-sized
    function lanesEl(name, z) {
      const box = doc.createElement('div'); box.className = 'tt-lanes';
      const lanes = z.lanes || [], gapKey = n => 'gap:' + name + ':' + n, usesGap = n => G.tappable.has(gapKey(n)) || targetsOf(G, selected).includes(gapKey(n)) || Object.values(G.drag).some(t => t[gapKey(n)]);
      const gap = n => { if (!usesGap(n)) return; const e = doc.createElement('div'); e.className = 'tt-gap' + (G.tappable.has(gapKey(n)) ? ' can' : ''); e.dataset.target = gapKey(n); box.appendChild(e); };
      lanes.forEach((col, ci) => {
        gap(ci);
        const C = doc.createElement('div'); C.className = 'tt-lane';
        for (const row of [1, 0]) {
          const key = 'slot:' + name + ':' + ci + ':' + row, piece = col[row], S = doc.createElement('div');
          S.className = 'tt-slot' + (row === 1 ? ' far' : ' near') + (G.tappable.has(key) ? ' can' : ''); S.dataset.target = key;
          if (piece !== null && piece !== undefined) S.appendChild(pieceEl(piece, name, ci * 2 + row, z));
          C.appendChild(S);
        }
        box.appendChild(C);
      });
      gap(lanes.length);
      if (!lanes.length) box.insertAdjacentHTML('beforeend', `<span class="tt-empty">${esc(zoneDef(game, name).empty || '')}</span>`);
      return box;
    }
    function placesEl(d) {
      const box = doc.createElement('div'); box.className = 'tt-places';
      for (const [k, p] of Object.entries(frame.view.places || {})) {
        if (d.region && p.region !== d.region) continue;
        const key = 'place:' + k, lim = p.limit === null || p.limit === Infinity || p.limit === undefined ? '' : ' · ' + p.at.length + '/' + p.limit;
        box.insertAdjacentHTML('beforeend', `<div class="tt-place${G.tappable.has(key) ? ' can' : ''}${p.state ? ' ' + esc(p.state) : ''}" data-target="${esc(key)}"${p.colour ? ` style="--pc:${esc(p.colour)}"` : ''}><b>${p.state === 'locked' ? '🔒 ' : p.state === 'done' ? '★ ' : ''}${esc(p.name || (game.placeNames || {})[k] || k.replace(/-/g, ' '))}</b><small>${esc((p.note || '') + lim)}</small><div class="tt-marks">${p.at.map(w => `<i class="tt-mark" style="--c:${isNaN(w) ? '#fff' : colourOf(Number(w))}">${isNaN(w) ? '' : shapeOf(w)}</i>`).join('')}</div></div>`);
      }
      return box;
    }
    function chips(holder) {
      const T = (frame.view.tokens || {})[holder]; if (!T) return '';
      const looks = game.tokens || {};
      return Object.entries(T).filter(([t]) => !(looks[t] && looks[t].hidden)).map(([t, n]) => {
        const L = looks[t] || {}, key = 'token:' + holder + ':' + t, pulse = prevTokens[key] !== undefined && prevTokens[key] !== n;
        return `<span class="tt-chip${G.tappable.has(key) ? ' can' : ''}${pulse ? ' pulse' : ''}" data-target="${esc(key)}" style="--c:${esc(L.colour || '#f5c542')}"><i></i>${n}<small>${esc(L.label || t)}</small></span>`;
      }).join('');
    }
    // names for things in an offer: token types by game.tokens, pieces by their component's name
    const thingName = (x, n) => { const t = (game.tokens || {})[x]; if (t) return n === 1 && t.one ? t.one : t.label || x; const c = compOf(game, x); return (c && c.name) || (game.pieceName ? game.pieceName(x) : x); };
    // the offer builder: who to, what you give, what you want; it fills the move's args { to, give, get }
    function tradeBuilder(mv) {
      const u = mv.ui.trade, me = frame.viewer, view = frame.view, withs = u.with || [...Array(frame.seats).keys()].filter(i => i !== me);
      let to = withs.length === 1 ? withs[0] : (u.all ? 'all' : withs[0]);
      const give = { tokens: {}, pieces: [] }, get = { tokens: {}, pieces: [] };
      // a counter-offer starts from the offer it answers, the other way round, to the seat that made it
      const answering = u.counter !== undefined && view.trades ? view.trades.list.find(x => x.id === u.counter) : null;
      if (answering) { to = answering.from; Object.assign(give.tokens, answering.get.tokens); give.pieces.push(...answering.get.pieces); Object.assign(get.tokens, answering.give.tokens); get.pieces.push(...answering.give.pieces); }
      const types = u.tokens || Object.keys(game.tokens || {});
      const have = (h, t) => (view.tokens && view.tokens[h] && view.tokens[h][t]) || 0;
      const owned = h => u.pieces ? [].concat(...Object.values(view.zones || {}).filter(z => z.owner === h).map(z => z.items.filter(p => !String(p).startsWith('?')))) : [];
      const P = doc.createElement('div'); P.className = 'tt-zoom tt-trade';
      const draw = () => {
        const step = (sideName, sd, t, max) => `<div class="tt-step"><span>${esc(thingName(t, 2))}</span><button class="tt-btn" data-s="${sideName}" data-t="${esc(t)}" data-d="-1" ${!(sd.tokens[t] > 0) ? 'disabled' : ''}>−</button><b>${sd.tokens[t] || 0}</b><button class="tt-btn" data-s="${sideName}" data-t="${esc(t)}" data-d="1" ${(sd.tokens[t] || 0) >= max ? 'disabled' : ''}>+</button></div>`;
        const pieces = (sideName, sd, list) => list.length ? `<div class="tt-trade-pieces">${list.map(p => `<button class="tt-chip${sd.pieces.includes(p) ? ' on' : ''}" data-s="${sideName}" data-p="${esc(p)}">${esc(thingName(p, 1))}</button>`).join('')}</div>` : '';
        const other = to === 'all' ? null : to;
        P.innerHTML = `<div class="tt-show-box"><h3>${answering ? 'Counter ' + esc(nameOf(answering.from)) + '\u2019s offer' : 'Make an offer'}</h3>
          ${!answering && (withs.length > 1 || u.all) ? `<div class="tt-trade-to">${withs.map(i => `<button class="tt-chip${to === i ? ' on' : ''}" data-to="${i}">${esc(nameOf(i))}</button>`).join('')}${u.all ? `<button class="tt-chip${to === 'all' ? ' on' : ''}" data-to="all">Everyone</button>` : ''}</div>` : ''}
          <h4>You give</h4>${types.map(t => step('give', give, t, have(me, t))).join('')}${pieces('give', give, owned(me))}
          <h4>You want</h4>${types.map(t => step('get', get, t, other === null ? 99 : have(other, t) || 0)).join('')}${other === null ? '' : pieces('get', get, owned(other))}
          <p class="tt-show-result">${esc(TL.trade.describe({ give, get }, thingName))}</p>
          <div class="tt-row"><button class="tt-btn" data-go="1">${esc(mv.ui.button || 'Offer')}</button><button class="tt-btn quiet" data-close="1">Cancel</button></div></div>`;
      };
      P.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        if (b.dataset.close) { P.remove(); return; }
        if (b.dataset.to !== undefined) { to = b.dataset.to === 'all' ? 'all' : Number(b.dataset.to); get.pieces = []; }
        else if (b.dataset.t) { const sd = b.dataset.s === 'give' ? give : get; sd.tokens[b.dataset.t] = Math.max(0, (sd.tokens[b.dataset.t] || 0) + Number(b.dataset.d)); }
        else if (b.dataset.p) { const sd = b.dataset.s === 'give' ? give : get, i = sd.pieces.indexOf(b.dataset.p); if (i >= 0) sd.pieces.splice(i, 1); else sd.pieces.push(b.dataset.p); }
        else if (b.dataset.go) { P.remove(); o.onMove(Object.assign({}, mv, { args: Object.assign({}, mv.args, { to, give, get }, answering ? { reply: answering.id } : {}) })); return; }
        draw();
      });
      draw(); R.appendChild(P);
    }
    function buttonEl(b) { const e = doc.createElement('button'); e.className = 'tt-btn'; e.type = 'button'; e.textContent = b.label; e.dataset.button = b.label + '|' + (b.zone || ''); if (armed && armed.button === e.dataset.button) { e.classList.add('arm'); e.textContent = 'Tap again: ' + b.label; } return e; }

    // ---- the whole table ----
    // Drawing is incremental: each region (seats, table, side, me, bar, hand) is built off-screen and compared with what
    // is showing; a region that has not changed is left alone, and inside a changed one every piece that looks the same
    // keeps its element (its picture stays decoded). Only pieces in changed regions are measured for the glide.
    const REGIONS = ['top', 'table', 'side', 'me', 'bar', 'hand'];
    let regionSig = {}, drawn = { regions: 0, kept: 0 };
    function render(f) {
      const prevFrame = frame;
      frame = f; G = gestures(f.moves || []);
      R.dataset.text = String(o.textSize ? o.textSize() : 1);
      R.classList.toggle('tt-coach', !!f.coach);
      const mk = JSON.stringify((f.moves || []).map(m => [m.move, m.args])); if (mk !== movesKey) { movesKey = mk; movesAt = Date.now(); }
      if (selected && !G.draggable.has(selected)) selected = null;
      const view = f.view || {}, sc = scene(game, view, f.viewer, f.seats); lastScene = sc;
      if (picking && !G.selects.some(x => JSON.stringify(x.mv) === JSON.stringify(picking.mv))) picking = null;
      fit(sc);
      const N = {}; for (const k of REGIONS) N[k] = doc.createElement('div');
      // seats across the top
      for (const i of sc.order) {
        const S = doc.createElement('div'); S.className = 'tt-seat' + ((f.active || []).includes(i) ? ' on' : '') + (view.out && view.out.includes(i) ? ' out' : ''); S.style.setProperty('--c', colourOf(i));
        const think = f.bots && f.bots[i] !== undefined && (f.active || []).includes(i) ? '<span class="tt-think">thinking…</span>' : '';
        S.innerHTML = `<div class="tt-who">${dotOf(i)}${esc(nameOf(i))} ${think}</div><div class="tt-chips">${chips(i)}</div>`;
        const mini = doc.createElement('div'); mini.className = 'tt-mini';
        for (const zn of sc.seats[i] || []) { const zz = view.zones[zn]; if (zz.kind === 'hand') { mini.insertAdjacentHTML('beforeend', `<div class="tt-zone" data-zone="${esc(zn)}" data-target="${esc(zn)}" data-kind="pile" style="width:46px;height:62px;border:0;background:none"><div class="tt-p card back-plain" data-key="${esc(zn)}#stack" style="width:44px;height:60px"></div><span class="tt-count">${zz.items.length}</span></div>`); continue; } mini.appendChild(zoneEl(zn, { mini: true })); }
        if (mini.children.length) S.appendChild(mini);
        N.top.appendChild(S);
      }
      for (const zn of sc.table) N.table.appendChild(zoneEl(zn));
      if (view.tokens && (view.tokens.pool || game.showSupply && view.tokens.supply)) N.table.insertAdjacentHTML('beforeend', `<div class="tt-zone" data-kind="area" style="min-height:0"><span class="tt-label">Pool</span><div class="tt-chips">${chips('pool')}${game.showSupply ? chips('supply') : ''}</div></div>`);
      for (const zn of sc.side) N.side.appendChild(zoneEl(zn));
      if (f.viewer >= 0 && view.tokens && view.tokens[f.viewer]) N.me.insertAdjacentHTML('beforeend', `<div class="tt-chips" style="align-self:center">${chips(f.viewer)}</div>`);
      for (const zn of sc.me) N.me.appendChild(zoneEl(zn));
      if (picking) { const u = picking.mv.ui, n = picking.chosen.length, lo = u.min === undefined ? 1 : u.min, hi = u.max === undefined ? u.select.length : u.max;
        N.bar.insertAdjacentHTML('beforeend', `<button class="tt-btn" type="button" data-pick="go" ${n < lo || n > hi ? 'disabled style="opacity:.5"' : ''}>${esc(u.button || 'Choose')} (${n})</button><button class="tt-btn" type="button" data-pick="cancel" style="background:#3a3150;color:#fff;box-shadow:none">Cancel</button>`); }
      else {
        const onTable = new Set(); N.table.querySelectorAll('[data-zone]').forEach(e => onTable.add(e.dataset.zone)); N.side.querySelectorAll('[data-zone]').forEach(e => onTable.add(e.dataset.zone)); N.me.querySelectorAll('[data-zone]').forEach(e => onTable.add(e.dataset.zone));
        for (const b of G.buttons.filter(x => (!x.zone || !onTable.has(x.zone)) && !x.moves.some(m => m.ui.offer !== undefined && view.trades))) N.bar.appendChild(buttonEl(b));
        G.selects.forEach((x, i) => N.bar.insertAdjacentHTML('beforeend', `<button class="tt-btn" type="button" data-select="${i}">${esc(x.label)}</button>`));
        G.trades.forEach((x, i) => { if (x.mv.ui.trade.counter === undefined) N.bar.insertAdjacentHTML('beforeend', `<button class="tt-btn" type="button" data-trade="${i}">${esc(x.label)}</button>`); });
        if (view.trades && TL.trade && f.viewer >= 0) for (const of of view.trades.list.filter(x => x.status === 'open' && x.from !== f.viewer && (x.to === 'all' || x.to === f.viewer) && !(x.declined || []).includes(f.viewer))) {
          const C = doc.createElement('div'); C.className = 'tt-offer';
          C.innerHTML = `<div class="tt-offer-text">${dotOf(of.from)}<b>${esc(nameOf(of.from))}</b> offers ${esc(TL.trade.describe(of, thingName))}</div>`;
          for (const b of G.buttons.filter(x => x.moves.some(m => m.ui.offer === of.id))) C.appendChild(buttonEl(b));
          G.trades.forEach((x, i) => { if (x.mv.ui.trade.counter === of.id) C.insertAdjacentHTML('beforeend', `<button class="tt-btn" type="button" data-trade="${i}">${esc(x.mv.ui.button || 'Counter')}</button>`); });
          N.bar.prepend(C);
        }
        if (view.trades && f.viewer >= 0) for (const of of view.trades.list.filter(x => x.status === 'open' && x.from === f.viewer)) N.bar.insertAdjacentHTML('afterbegin', `<div class="tt-offer mine"><div class="tt-offer-text">You offer ${esc(TL.trade.describe(of, thingName))}${of.to === 'all' ? ' to everyone' : ' to ' + esc(nameOf(of.to))}</div></div>`);
      }
      if (sc.hand) N.hand.appendChild(zoneEl(sc.hand, { fan: true }));
      // what changed
      const sig = {}, changed = [];
      for (const k of REGIONS) { sig[k] = N[k].innerHTML; if (sig[k] !== regionSig[k]) changed.push(k); }
      const before = new Map(), zoneRects = new Map();
      if (prevFrame && changed.length) {
        for (const k of changed) $('.tt-' + k).querySelectorAll('[data-key]').forEach(e => before.set(e.dataset.key, e.getBoundingClientRect()));
        R.querySelectorAll('[data-zone]').forEach(e => zoneRects.set(e.dataset.zone, e.getBoundingClientRect()));
      }
      drawn = { regions: changed.length, kept: 0 };
      for (const k of changed) {
        const host = $('.tt-' + k), old = new Map();
        host.querySelectorAll('[data-key]').forEach(e => { if (e._sig) old.set(e.dataset.key, e); });
        N[k].querySelectorAll('[data-key]').forEach(e => {
          if (!N[k].contains(e)) return;          // inside a piece that was just kept (a die sitting on a card)
          e._sig = e.outerHTML;
          const o2 = old.get(e.dataset.key);
          if (o2 && o2._sig === e._sig) { e.replaceWith(o2); o2.classList.remove('roll'); drawn.kept++; }
        });
        host.replaceChildren(...N[k].childNodes);
        regionSig[k] = sig[k];
      }
      $('.tt-hand').style.display = sc.hand ? '' : 'none';
      $('.tt-banner').textContent = f.banner || '';
      let tm = R.querySelector('.tt-timer');
      if (f.timer) { if (!tm) { tm = doc.createElement('div'); tm.className = 'tt-timer'; R.appendChild(tm); } const sec = Math.ceil(f.timer.left / 1000); tm.textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); tm.classList.toggle('low', f.timer.left <= 5000); } else if (tm) tm.remove();
      mark();
      animate(before, zoneRects, view, changed);
      if (view.showing && view.showing.n !== closedShow && !R.querySelector('.tt-show')) showCards(view.showing);
      else if (!view.showing) { const old = R.querySelector('.tt-show'); if (old) old.remove(); }
      if (view.summary && view.summary.n !== closedSummary && !R.querySelector('.tt-summary') && !R.querySelector('.tt-show')) showSummary(view.summary);
      prevTokens = {}; for (const [h, ts] of Object.entries(view.tokens || {})) for (const [t, n] of Object.entries(ts)) prevTokens['token:' + h + ':' + t] = n;
    }
    const CSS_ESC = s => String(s).replace(/["\\]/g, '\\$&');
    // light up what may be touched
    function mark() {
      R.querySelectorAll('[data-tl-btn]').forEach(e => { e.removeAttribute('role'); e.removeAttribute('tabindex'); e.removeAttribute('data-tl-btn'); });
      R.querySelectorAll('.tt-p.can,.tt-p.sel,.tt-target,.tt-zone.tt-can').forEach(e => e.classList.remove('can', 'sel', 'tt-target', 'tt-can'));
      for (const k of new Set([...G.tappable, ...G.draggable])) {
        R.querySelectorAll(`[data-piece="${CSS_ESC(k)}"]`).forEach(e => e.classList.add('can'));
        R.querySelectorAll(`.tt-zone[data-zone="${CSS_ESC(k)}"]`).forEach(e => e.classList.add('tt-can'));
      }
      if (picking) {
        R.querySelectorAll('.tt-p.can').forEach(e => e.classList.remove('can'));
        for (const p of picking.mv.ui.select) R.querySelectorAll(`[data-piece="${CSS_ESC(p)}"]`).forEach(e => e.classList.add(picking.chosen.includes(p) ? 'sel' : 'can'));
        return;
      }
      setTimeout(buttons, 0);
      if (selected) {
        R.querySelectorAll(`[data-piece="${CSS_ESC(selected)}"]`).forEach(e => e.classList.add('sel'));
        for (const t of targetsOf(G, selected)) R.querySelectorAll(`[data-target="${CSS_ESC(t)}"]`).forEach(e => e.classList.add('tt-target'));
      }
    }
    // everything that may be touched is a button to VoiceOver and to a keyboard (Enter or Space taps it)
    function buttons() {
      R.querySelectorAll('.tt-p.can, .tt-p.sel, .tt-zone.tt-can, .tt-target, .tt-place.can, .tt-box.can, .tt-space.can, .cell.can, .tt-slot.can, .tt-gap.can').forEach(e => { if (e.tagName === 'BUTTON') return; e.setAttribute('role', 'button'); e.setAttribute('tabindex', '0'); e.dataset.tlBtn = '1'; if (!e.getAttribute('aria-label')) { const img = e.querySelector && e.querySelector('img'); const t = e.dataset.target || ''; e.setAttribute('aria-label', img ? img.alt : t.startsWith('cell:') ? 'Space ' + t.split(':').pop() : t.startsWith('space:') ? 'Space ' + t.split(':').pop() : t.startsWith('place:') ? ((e.querySelector('b') || {}).textContent || t.slice(6).replace(/-/g, ' ')) : t.startsWith('slot:') ? 'Column ' + (Number(t.split(':')[2]) + 1) + (t.endsWith(':1') ? ', their side' : ', your side') : t.startsWith('gap:') ? 'A new column' : e.textContent.trim() || t); } });
    }
    function onKey(e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const el = e.target.closest && e.target.closest('[data-tl-btn]'); if (!el || !R.contains(el)) return;
      e.preventDefault();
      const r = el.getBoundingClientRect ? el.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 }, x = r.left + r.width / 2, y = r.top + r.height / 2;
      const fake = { button: 0, target: el, clientX: x, clientY: y, pointerId: 'key' };
      onDown(fake); onUp(fake);
    }
    // size cards to the screen: the hand's cards as big as the screen allows, then the table shrinks until it fits
    function fit(sc) {
      stage();
      const W = game.stage ? game.stage[0] : R.clientWidth || 820, H = game.stage ? game.stage[1] : R.clientHeight || 1180;
      const key = W + 'x' + H + ':' + sc.table.join() + ':' + sc.me.join() + ':' + (sc.hand || '') + ':' + Object.values(frame.view.zones || {}).map(z => z.items.length).join();
      if (key === lastFitKey) return;
      lastFitKey = key;
      cardH = Math.round(Math.min(H * (sc.hand ? 0.25 : 0.3), W * 0.27 * 88 / 63, 330));
      setSize(cardH);
      R.style.setProperty('--top-h', Math.round(Math.min(64, H * 0.06)) + 'px');
    }
    // a game designed for one fixed screen (game.stage = [width, height], e.g. a landscape layout) is scaled to fit any screen
    function stage() {
      if (!game.stage) return;
      const [w, h] = game.stage, host = el.getBoundingClientRect ? el.getBoundingClientRect() : { width: w, height: h };
      const k = Math.min((host.width || w) / w, (host.height || h) / h) || 1;
      R.classList.add('staged'); R.style.width = w + 'px'; R.style.height = h + 'px'; R.style.transform = `translate(-50%, -50%) scale(${k})`;
    }
    function setSize(h) { R.style.setProperty('--card-h', h + 'px'); R.style.setProperty('--card-w', Math.round(h * 63 / 88) + 'px'); }
    function shrinkTable() {
      const T = $('.tt-table'); if (!T.clientHeight) return;
      let h = cardH;
      for (let i = 0; i < 10 && (T.scrollHeight > T.clientHeight + 2 || T.scrollWidth > T.clientWidth + 2); i++) { h = Math.round(h * 0.9); T.style.setProperty('--card-h', h + 'px'); T.style.setProperty('--card-w', Math.round(h * 63 / 88) + 'px'); }
    }
    // every piece glides from where it was; cards that come out of a face-down pile flip; dice that were rolled tumble
    function animate(before, zoneRects, view, changed) {
      if (!changed || changed.includes('table')) shrinkTable();
      const ms = 280 * speed();
      const counts = {}; for (const [n, z] of Object.entries(view.zones || {})) counts[n] = z.items.length;
      const sources = Object.keys(counts).filter(n => prevCounts[n] !== undefined && counts[n] < prevCounts[n]).map(n => ({ n, left: prevCounts[n] - counts[n] }));
      const rolled = view.lastRoll && view.lastRoll.n !== prevRoll ? new Set(view.lastRoll.pieces) : new Set();
      if (view.lastRoll) prevRoll = view.lastRoll.n;
      const firstDraw = !Object.keys(prevCounts).length;
      prevCounts = counts;
      if (rolled.size && !firstDraw) { let first = true; R.querySelectorAll('[data-key]').forEach(e => { if (!rolled.has(e.dataset.key)) return; e.classList.remove('roll'); void e.offsetWidth; e.classList.add('roll'); if (first && TL.sound) { TL.sound.play('roll'); first = false; } }); }
      if (!before.size) return;
      const els = []; for (const k of changed || REGIONS) $('.tt-' + k).querySelectorAll('[data-key]').forEach(e => els.push(e));
      els.forEach(e => {
        if (!e.animate) return;
        const r1 = e.getBoundingClientRect();
        let r0 = before.get(e.dataset.key), flip = false;
        if (!r0) {
          const zn = e.closest('[data-zone]') && e.closest('[data-zone]').dataset.zone;
          const src = sources.find(x => x.left > 0 && x.n !== zn);
          if (src && zoneRects.has(src.n)) { r0 = zoneRects.get(src.n); src.left--; const sz = view.zones[src.n]; flip = !!e.dataset.up && sz && (sz.face === 'down' || sz.kind === 'pile' && sz.face !== 'up'); }
        }
        if (!r0 || !r1.width) return;
        const dx = (r0.left + r0.width / 2) - (r1.left + r1.width / 2), dy = (r0.top + r0.height / 2) - (r1.top + r1.height / 2);
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
        const s0 = r0.width && r1.width ? Math.min(2, r0.width / r1.width) : 1;
        const frames = flip ? [{ transform: `translate(${dx}px, ${dy}px) scale(${s0}) rotateY(180deg)` }, { transform: `translate(${dx / 2}px, ${dy / 2}px) scale(${(s0 + 1) / 2}) rotateY(90deg)`, offset: 0.5 }, { transform: 'none' }]
          : [{ transform: `translate(${dx}px, ${dy}px) scale(${s0})` }, { transform: 'none' }];
        try { e.animate(frames, { duration: flip ? ms * 1.5 : ms, easing: 'cubic-bezier(.2,.8,.25,1)' }); } catch (err) { /* old browser: no animation */ }
      });
    }

    // ---------------- touch ----------------
    let press = null, ghost = null;
    const pt = e => [e.clientX, e.clientY];
    function targetAt(x, y) { const h = doc.elementFromPoint ? doc.elementFromPoint(x, y) : null; const t = h && h.closest('[data-target],[data-piece]'); return t ? (t.dataset.piece && G.drag[selected] && G.drag[selected][t.dataset.piece] ? t.dataset.piece : t.dataset.target || t.dataset.piece) : null; }
    function onDown(e) {
      if (e.button > 0) return;
      const b = e.target.closest('[data-button],[data-turn],[data-cam]'); if (b) return;
      const p = e.target.closest('[data-piece]'), t = e.target.closest('[data-target]');
      press = { x: e.clientX, y: e.clientY, piece: p ? p.dataset.piece : null, target: t ? t.dataset.target : null, el: p, moved: false, id: e.pointerId };
      const zEl = e.target.closest('[data-zone]');
      press.long = setTimeout(() => { if (!press || press.moved) return; if (press.el && (press.el.dataset.up || actionsOf(press.el.dataset.piece || '').length) && !(zEl && zEl.dataset.kind === 'pile')) zoom(press.el); else if (zEl && frame.view.zones[zEl.dataset.zone]) browse(zEl.dataset.zone); else return; press.zoomed = true; }, 480);
    }
    function onMove(e) {
      if (!press || e.pointerId !== press.id) return;
      const d = Math.hypot(e.clientX - press.x, e.clientY - press.y);
      if (!press.moved && d > 10) { press.moved = true; clearTimeout(press.long); if (press.piece && !picking && (G.draggable.has(press.piece) || inMyHand(press.piece))) startDrag(press); }
      if (ghost) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; hover(e.clientX, e.clientY); }
    }
    let hovered = null;
    function hover(x, y) { const t = targetAt(x, y); if (t === hovered) return; hovered = t; R.querySelectorAll('.tt-hover').forEach(e => e.classList.remove('tt-hover')); }
    const inMyHand = piece => !!(lastScene && lastScene.hand && frame.view.zones[lastScene.hand] && frame.view.zones[lastScene.hand].items.includes(piece));
    // dropped back on your own hand: put it where it was dropped (this screen only)
    function reorder(piece, x) {
      const name = lastScene.hand, cards = [...R.querySelectorAll('.tt-hand [data-piece]')].filter(e => e.dataset.piece !== piece);
      const list = cards.map(e => e.dataset.piece), at = cards.findIndex(e => { const r = e.getBoundingClientRect(); return o.turned ? x > r.left + r.width / 2 : x < r.left + r.width / 2; });
      list.splice(at < 0 ? list.length : at, 0, piece); handOrder[name] = list; render(frame);
    }
    function startDrag(p) {
      selected = p.piece; mark();
      ghost = p.el.cloneNode(true); ghost.classList.remove('sel', 'can'); ghost.classList.add('tt-ghost');
      const r = p.el.getBoundingClientRect(); ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px'; ghost.style.left = p.x + 'px'; ghost.style.top = p.y + 'px'; ghost.style.rotate = o.turned ? '180deg' : '';
      doc.body.appendChild(ghost); p.el.classList.add('lift');
      if (TL.sound) TL.sound.play('tap');
    }
    function onUp(e) {
      if (!press || e.pointerId !== press.id) return;
      clearTimeout(press.long);
      const p = press; press = null;
      if (p.zoomed) return;
      if (ghost) {
        ghost.style.display = 'none'; const t = targetAt(e.clientX, e.clientY); ghost.remove(); ghost = null;
        if (p.el) p.el.classList.remove('lift');
        const list = t && (G.drag[p.piece] || {})[t];
        if (list) { selected = null; perform(list, 'drag:' + p.piece + '>' + t); }
        else if (lastScene && (t === lastScene.hand || inMyHand(t)) && inMyHand(p.piece)) { selected = null; reorder(p.piece, e.clientX); }
        else { selected = null; mark(); }
        return;
      }
      if (p.moved) return;
      tap(p.piece, p.target);
    }
    function tap(piece, target) {
      if (picking) {
        if (piece && picking.mv.ui.select.includes(piece)) { const i = picking.chosen.indexOf(piece); if (i < 0) { if (picking.chosen.length < (picking.mv.ui.max === undefined ? Infinity : picking.mv.ui.max)) picking.chosen.push(piece); } else picking.chosen.splice(i, 1); if (TL.sound) TL.sound.play('tap'); render(frame); }
        return;
      }
      if (selected) {
        const t = (piece && G.drag[selected] && G.drag[selected][piece]) ? piece : target;
        const list = t && G.drag[selected][t];
        if (list) { const s = selected; selected = null; perform(list, 'drag:' + s + '>' + t); return; }
        if (piece === selected) { selected = null; mark(); return; }
      }
      const key = piece && G.tap[piece] ? piece : target && G.tap[target] ? target : null;
      if (key) { selected = null; perform(G.tap[key], 'tap:' + key); return; }
      if (piece && G.draggable.has(piece)) { selected = piece; mark(); if (TL.sound) TL.sound.play('tap'); return; }
      if (selected) { selected = null; mark(); }
      else if (piece || target) { if (o.onNothing) o.onNothing(piece || target); }
    }
    function perform(list, gesture) {
      if (list.length > 1) return choose(list);
      const mv = list[0];
      if (mv.ui && mv.ui.guard && Date.now() - movesAt < mv.ui.guard) return;
      if (mv.ui && mv.ui.confirm && !(armed && armed.gesture === gesture)) { armed = { gesture, until: Date.now() + 3000 }; if (o.toast) o.toast('Tap again to ' + (mv.ui.label || 'confirm')); return; }
      armed = null;
      o.onMove(mv);
    }
    function choose(list) {
      const P = doc.createElement('div'); P.className = 'tt-pick';
      P.innerHTML = `<div class="box">${list.map((m, i) => `<button data-i="${i}"><b>${i + 1}</b>${esc((m.ui && m.ui.label) || (game.describe ? game.describe(m) : m.move))}</button>`).join('')}<button data-i="-1" style="background:#2a2338;text-align:center">Not now</button></div>`;
      P.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b && e.target !== P) return; P.remove(); const i = b ? Number(b.dataset.i) : -1; if (i >= 0) o.onMove(list[i]); });
      R.appendChild(P);
    }
    // a numbered row of cards, big, with a line saying what happened (or a pile looked through)
    function cardsOverlay(cls, title, pieces, result, labels) {
      const P = doc.createElement('div'); P.className = 'tt-zoom ' + cls;
      P.innerHTML = `<div class="tt-show-box"><h3>${esc(title)}</h3><div class="tt-show-row"></div>${result ? `<p class="tt-show-result">${esc(result)}</p>` : ''}<button class="tt-btn" type="button" data-close="1">OK</button></div>`;
      const row = P.querySelector('.tt-show-row');
      pieces.forEach((p, i) => { const cell = doc.createElement('div'); cell.className = 'tt-show-cell'; const e = pieceEl(p, '_show', i, null); e.removeAttribute('data-key'); e.removeAttribute('data-piece'); cell.appendChild(e); cell.insertAdjacentHTML('afterbegin', `<b>${i + 1}</b>`); if (labels && labels[i]) cell.insertAdjacentHTML('beforeend', `<span>${esc(labels[i])}</span>`); row.appendChild(cell); });
      R.appendChild(P);
      return P;
    }
    function showCards(sh) {
      const P = cardsOverlay('tt-show', sh.title, sh.pieces, sh.result, sh.labels);
      if (TL.sound) TL.sound.play('flip');
      P.addEventListener('click', e => { if (e.target.closest('[data-close]')) { closedShow = sh.n; P.remove(); } });
    }
    function showSummary(sm) {
      const P = doc.createElement('div'); P.className = 'tt-zoom tt-summary';
      const labels = [...new Set([].concat(...sm.rows.map(r => r.lines.map(l => l[0]))))];
      const head = `<tr><th></th>${labels.map(l => `<th>${esc(l)}</th>`).join('')}<th>Total</th></tr>`;
      const body = sm.rows.map((r, i) => `<tr${i === 0 ? ' class="best"' : ''}><td class="who">${typeof r.seat === 'number' ? dotOf(r.seat) : ''}${esc(r.name || nameOf(r.seat))}</td>${labels.map(l => { const x = r.lines.find(y => y[0] === l); return `<td>${x ? (x[1] > 0 ? '+' : '') + x[1] : ''}</td>`; }).join('')}<td class="tot">${r.total}</td></tr>`).join('');
      P.innerHTML = `<div class="tt-show-box"><h3>${esc(sm.title)}</h3><table class="tt-score">${head}${body}</table>${sm.note ? `<p>${esc(sm.note)}</p>` : ''}<button class="tt-btn" type="button" data-close="1">OK</button></div>`;
      P.addEventListener('click', e => { if (e.target.closest('[data-close]')) { closedSummary = sm.n; P.remove(); } });
      R.appendChild(P); if (TL.sound) TL.sound.play('coin');
    }
    function browse(zname) {
      const z = frame.view.zones[zname]; if (!z) return;
      const seen = z.items.filter(p => !TL.zones.isHidden(p) && !(z.face === 'down' && !(z.shown[p] === 'up') && !(z.seen && z.seen[p] && z.seen[p].includes(frame.viewer)))).reverse();
      const hidden = z.items.length - seen.length;
      const P = cardsOverlay('tt-browse', label(zname) || 'Pile', seen, (seen.length ? '' : 'Nothing here you can see.') + (hidden ? (seen.length ? '' : ' ') + hidden + ' face down.' : ''));
      P.addEventListener('click', e => { if (e.target.closest('[data-close]') || e.target === P) P.remove(); });
    }
    // press and hold a piece: it shows big, with a button for every move it has (play it there, flip it, turn it…);
    // with nothing to do it closes when you let go
    function actionsOf(piece) {
      const out = [], zl = t => { const z = frame.view.zones[t]; return z ? (label(t) || t) : t.startsWith('cell:') ? 'there' : t.replace(/^(place|space):/, '').replace(/-/g, ' '); };
      for (const m of G.tap[piece] || []) out.push({ label: (m.ui.label || m.ui.button || G_describe(m)), list: [m], key: 'tap:' + piece });
      for (const [t, list] of Object.entries(G.drag[piece] || {})) out.push({ label: list[0].ui.label || ('Move to ' + zl(t)), list, key: 'drag:' + piece + '>' + t });
      for (const m of G.turns[piece] || []) out.push({ label: m.ui.label || 'Turn', list: [m], key: 'turn:' + piece });
      return out;
    }
    const G_describe = m => String(m.move).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, c => c.toUpperCase());
    function zoom(el) {
      const img = el.querySelector('img'), piece = el.dataset.piece, acts = piece ? actionsOf(piece) : [];
      if (!img && !acts.length) return;
      const Zm = doc.createElement('div'); Zm.className = 'tt-zoom' + (acts.length ? ' tt-acts' : '');
      Zm.innerHTML = (img ? `<img alt="" src="${img.src}">` : '') + (acts.length ? `<div class="tt-act-list">${acts.map((a, i) => `<button class="tt-btn" type="button" data-act="${i}">${esc(a.label)}</button>`).join('')}<button class="tt-btn quiet" type="button" data-act="close">Close</button></div>` : '');
      if (!acts.length) Zm.addEventListener('pointerup', () => Zm.remove());
      else {
        // the finger that held the piece lets go over this menu: only a new touch counts
        let armedUp = false; Zm.addEventListener('pointerdown', () => { armedUp = true; });
        Zm.addEventListener('click', e => { if (!armedUp) return; const b = e.target.closest('[data-act]'); if (!b) { if (e.target === Zm) Zm.remove(); return; } Zm.remove(); if (b.dataset.act !== 'close') { const a = acts[+b.dataset.act]; perform(a.list, a.key); } });
      }
      R.appendChild(Zm);
    }
    function onClick(e) {
      const cb = e.target.closest('[data-cam]');
      if (cb && R.contains(cb)) { const name = cb.closest('[data-view]').dataset.view; if (cb.dataset.cam === 'fit') setCam(name, 1, 0, 0); else zoomBy(name, cb.dataset.cam === 'in' ? 1.5 : 1 / 1.5); return; }
      const tn = e.target.closest('[data-turn]');
      if (tn && R.contains(tn)) { const list = G.turns[tn.dataset.turn]; if (list) perform(list, 'turn:' + tn.dataset.turn); return; }
      const tb = e.target.closest('[data-trade]');
      if (tb && R.contains(tb)) { const x = G.trades[+tb.dataset.trade]; if (x) tradeBuilder(x.mv); return; }
      const sb = e.target.closest('[data-select],[data-pick]');
      if (sb && R.contains(sb)) {
        if (sb.dataset.select !== undefined) { picking = { mv: G.selects[+sb.dataset.select].mv, chosen: [] }; selected = null; }
        else if (sb.dataset.pick === 'cancel') picking = null;
        else if (sb.dataset.pick === 'go' && !sb.disabled) { const mv = picking.mv, arg = mv.ui.arg || 'pieces', chosen = picking.chosen.slice(); picking = null; o.onMove(Object.assign({}, mv, { args: Object.assign({}, mv.args, { [arg]: chosen }) })); return; }
        render(frame); return;
      }
      const b = e.target.closest('[data-button]'); if (!b || !R.contains(b)) return;
      const [label0, zone] = b.dataset.button.split('|'), bt = G.buttons.find(x => x.label === label0 && (x.zone || '') === zone);
      if (!bt) return;
      if (bt.moves.length === 1 && bt.moves[0].ui.confirm && !(armed && armed.button === b.dataset.button)) { armed = { button: b.dataset.button }; render(frame); return; }
      armed = null; perform(bt.moves.map(m => Object.assign({}, m, { ui: Object.assign({}, m.ui, { confirm: false }) })), 'button:' + b.dataset.button);
    }
    // two fingers on a big board zoom it; one finger on its empty space moves it once it is zoomed in
    const fingers = new Map(); let pinch = null, panning = null;
    R.addEventListener('pointerdown', e => {
      const W = e.target.closest && e.target.closest('.tt-view'); if (!W || e.target.closest('[data-cam]')) return;
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      const name = W.dataset.view, cam = cams[name] || { k: 1, x: 0, y: 0 };
      if (fingers.size === 2) { const [a, b] = [...fingers.values()]; pinch = { name, d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, k: cam.k }; panning = null; press = null; e.stopImmediatePropagation(); }
      else if (fingers.size === 1 && cam.k > 1 && !e.target.closest('[data-piece]')) panning = { name, x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false };
    }, true);
    R.addEventListener('pointermove', e => {
      if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pinch && fingers.size >= 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), cam = cams[pinch.name]; zoomBy(pinch.name, (pinch.k * d / pinch.d) / cam.k, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); e.stopImmediatePropagation(); return; }
      if (panning) { const dx = e.clientX - panning.x, dy = e.clientY - panning.y; if (Math.hypot(dx, dy) > 8) panning.moved = true; if (panning.moved) { setCam(panning.name, cams[panning.name].k, panning.cx + dx, panning.cy + dy); press = null; e.stopImmediatePropagation(); } }
    }, true);
    const lift = e => { fingers.delete(e.pointerId); if (fingers.size < 2) pinch = null; if (panning && panning.moved) { e.stopImmediatePropagation(); press = null; } if (!fingers.size) panning = null; };
    R.addEventListener('pointerup', lift, true); R.addEventListener('pointercancel', lift, true);
    R.addEventListener('keydown', onKey);
    R.addEventListener('pointerdown', onDown);
    R.addEventListener('pointermove', onMove);
    R.addEventListener('pointerup', onUp);
    R.addEventListener('pointercancel', () => { if (ghost) { ghost.remove(); ghost = null; } if (press && press.el) press.el.classList.remove('lift'); press = null; selected = null; mark(); });
    R.addEventListener('click', onClick);
    R.addEventListener('contextmenu', e => e.preventDefault());
    const onResize = () => { lastFitKey = ''; if (frame) render(frame); };
    if (doc.defaultView) doc.defaultView.addEventListener('resize', onResize);

    // effects with meaning: 'shake', { kind: 'flash', zone, colour }
    function fx(list) {
      if (speed() < 0.05) return;
      for (const f of [].concat(list || [])) {
        const k = typeof f === 'string' ? f : f.kind;
        if (k === 'shake') { R.classList.remove('shake'); void R.offsetWidth; R.classList.add('shake'); setTimeout(() => R.classList.remove('shake'), 600 * speed()); }
        if (k === 'flash') {
          const z = f.zone && R.querySelector(`[data-zone="${CSS_ESC(f.zone)}"]`); if (!z) continue;
          const r = z.getBoundingClientRect(), b = R.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2;
          const e = doc.createElement('div'); e.className = 'tt-flash'; if (f.colour) e.style.setProperty('--c', f.colour);
          Object.assign(e.style, { width: size + 'px', height: size + 'px', left: (r.left - b.left + r.width / 2 - size / 2) + 'px', top: (r.top - b.top + r.height / 2 - size / 2) + 'px' });
          R.appendChild(e); setTimeout(() => e.remove(), 800 * speed());
        }
      }
    }
    return { el: R, render, fx, destroy() { if (doc.defaultView) doc.defaultView.removeEventListener('resize', onResize); R.remove(); }, tap, get selected() { return selected; }, get drawn() { return drawn; } };
  }

  TL.tabletop = { create, scene, gestures, targetsOf, dieSVG, COLOURS, SHAPES, cellKey };
})(typeof window !== 'undefined' ? window : globalThis);
