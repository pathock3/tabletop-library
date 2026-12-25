/* This Means WAR!: the v1 screens (games/this-means-war/index.html, its "ui" script), made by v2/tools/v1look.js with the changes in
   look-ui.patches.json. Do not edit by hand: change the patch list and run the tool. */

// ---- THE SCREENS: tap a card, then tap one of your castles; tap a unit, then tap where it goes ----
const ThisMeansWarV1UI = (HOST) => {
  const D = GAME_DATA, E = Engine, CT = E.CT, app = HOST.app();
  const SAVE = HOST.ns + 'save';
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fromLibrary = () => { let came = /[?&]from=library\b/.test(location.search); try { if (came) sessionStorage.setItem('tabletop-library-from', '1'); else { const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}; if (nav.type === 'navigate') sessionStorage.removeItem('tabletop-library-from'); else came = sessionStorage.getItem('tabletop-library-from') === '1'; } } catch (e) { /* no storage */ } return /^https?:$/.test(location.protocol) && came; };
  const libraryLink = () => (D.library && fromLibrary() ? `<a class="libback" href="${esc(D.library.href)}"><span aria-hidden="true">‹</span> ${esc(D.library.name)}</a>` : '');
  const buildStamp = () => { const m = document.querySelector('meta[name=build]'); const t = m ? m.content : ''; return /^__/.test(t) ? 'local file' : t; };
  const col = p => D.sides[p].color, nm = p => D.sides[p].name;
  const facs = () => ui.tmpFac || (ui.s && ui.s.fac) || ['basic', 'basic'];
  const pw = c => E.powerOf(c, facs()), cname = c => E.nameOf(c, facs()), short = n => n.replace(/ \(.*\)$/, '');
  const facName = p => E.FAC[facs()[p]].name;

  const ui = { screen: 'home', mode: 'ai', human: 1, pick: null, s: null, sel: null, seen: null, help: false, menu: false, timer: null, revN: 0, outN: 0, announced: null, bsel: null, idol: null, askResolve: false, sheet: null, tokPos: {}, tmpFac: null, retreating: false, dsel: [], psel: [], bpow: null };
  const tryStore = fn => { try { return fn(); } catch (e) { return null; } };
  /* a game saved before version 2 (a reshuffling discard pile, no maps) cannot be carried on */
  const hasSave = () => HOST.saved();
  const save = () => {};

  function newGame(mode, factions, mapId) {
    ui.mode = mode; ui.human = 1; ui.sel = null; ui.help = false; ui.menu = false; ui.revN = 0; ui.outN = 0; ui.announced = null; ui.bsel = null; ui.idol = null; ui.sheet = null; ui.askResolve = false; ui.tokPos = {}; ui.unitN = {}; ui.capOwn = {}; ui.animOK = false;
    HOST.start({ mode, factions, map: mapId || 'small' });
  }
  function cont() {
    HOST.resume();
  }

  const battleKey = s => s.battle ? s.battle.hex + '#' + (s.outcomes || []).length + '#' + s.turns : null;
  const pendingOutcome = () => (ui.s && ui.screen === 'game' ? (ui.s.outcomes || []).find(o => o.n > ui.outN) || null : null);
  const unannounced = () => !!(ui.s && ui.s.step === 'battle' && ui.s.battle && ui.announced !== battleKey(ui.s));
  const actorNow = () => E.actor(ui.s);
  const pendingReveal = () => (ui.s && ui.screen === 'game' ? (ui.s.reveals || []).find(r => r.n > ui.revN) || null : null);
  const isBotTurn = () => { const s = ui.s; if (ui.mode !== 'ai' || s.step === 'over' || pendingReveal() || pendingOutcome() || unannounced() || ui.menu || ui.help || ui.sheet) return false; if (s.step === 'battle' && s.battle.stage === 'result') return false; return actorNow() === 1 - ui.human; };
  const viewer = () => (HOST.own() >= 0 ? HOST.own() : ui.mode === 'ai' ? ui.human : (ui.seen != null ? ui.seen : (actorNow() == null ? 0 : actorNow())));
  const needsCover = () => { const s = ui.s, a = actorNow(); return ui.mode === 'pass' && HOST.own() < 0 && a != null && ui.seen !== a && !(s.step === 'battle' && s.battle.stage === 'result' && ui.seen != null); };

  function act(a) {
    const r = HOST.act(a);
    if (!r.ok) return false;
    ui.sel = null; ui.bsel = null; ui.idol = null; ui.bpow = null; ui.psel = []; ui.askResolve = false; ui.retreating = false; save(); render(); return true;
  }

  // ---------- drawing ----------
  const SQ = Math.sqrt(3);
  function pos(k, flip) { const [q, r] = E.parse(k), flat = E.map.orientation === 'flat'; let x = flat ? 1.5 * q : SQ * (q + r / 2), y = flat ? SQ * (r + q / 2) : 1.5 * r; if (flip) { x = -x; y = -y; } return [x, y]; }
  /* you always sit at the bottom: the board turns round when your starting castles are at the top of it */
  const flipFor = (p, mapId) => { const mp = E.MAPS[mapId || E.map.id]; const prev = E.map; E.use({ map: mp.id }); const ys = mp.starts[p].map(id => pos(mp.castleHex[id], false)[1]); E.use({ map: prev.id }); return ys.reduce((a, b) => a + b, 0) / (ys.length || 1) < 0; };
  function hexPts(cx, cy, rad) { const flat = E.map.orientation === 'flat', o = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 180 * (60 * i - (flat ? 0 : 30)); o.push((cx + rad * Math.cos(a)).toFixed(2) + ',' + (cy + rad * Math.sin(a)).toFixed(2)); } return o.join(' '); }
  const GRASS = ['#a9c26d', '#9bb85f', '#b6cc7c', '#8fae58'];
  // a little stone castle. Castles are only castles: a flag is drawn on one only when it hides a flag you may see (yours, or one that has been found)
  function castleSVG(x, y, c, big, flag) {
    return `<g transform="translate(${x.toFixed(2)} ${(y - 0.1).toFixed(2)}) scale(${big || 1})" pointer-events="none"><rect x="-.52" y="-.12" width="1.04" height=".62" fill="#d8cfb8" stroke="#2f2418" stroke-width=".07"/><path d="M-.52-.12v-.24h.2v.12h.15v-.12h.34v.12h.15v-.12h.2v.24z" fill="#d8cfb8" stroke="#2f2418" stroke-width=".07" stroke-linejoin="round"/><path d="M-.52.18H.52" stroke="#2f2418" stroke-width=".03" opacity=".5"/><path d="M-.13.5v-.26a.13.13 0 0 1 .26 0v.26z" fill="#2f2418"/>${flag ? '<path d="M0-.36V-.88" stroke="#2f2418" stroke-width=".07"/><path d="M0-.88l.5.17-.5.17z" fill="#e0301e" stroke="#2f2418" stroke-width=".05" stroke-linejoin="round"/>' : ''}</g>`;
  }

  // A card: Weak (top left) and Strong (top right) are always there, blank when the card has none; the Power big in the middle, then the name, then the special ability written out.
  function cardHTML(c, o) {
    o = o || {}; const t = CT[c.type], f = E.FAC[facs()[c.owner]] || E.FAC.basic, w = t.weakness ? CT[t.weakness].name : '', sb = D.cards.find(x => x.weakness === t.id), s = sb ? sb.name : '';
    const nmx = short(cname(c)), role = nmx === t.name ? '' : t.name, ab = (f.abilities || {})[c.type];
    const abName = ab && ab[0] ? `<b>${esc(ab[0])}</b>` : '', abText = ab ? ab[1] : '', len = abText.length + (ab && ab[0] ? ab[0].length : 0);
    return `<button class="card ${o.sel ? 'sel' : ''} ${o.dim ? 'dim' : ''} ${o.small ? 'small' : ''} ${o.ab ? 'hasab' : ''} ${c.stun ? 'stunned' : ''} ${c.flip ? 'flipped' : ''}" ${o.attr || ''} style="--cc:${col(c.owner)}"><div class="ctop"><div class="cside weak"><small>Weak</small><b>${esc(w)}</b></div><div class="cpow">${pw(c)}</div><div class="cside strong"><small>Strong</small><b>${esc(s)}</b></div></div><div class="cname ${nmx.length > 16 ? 'x2' : nmx.length > 11 ? 'x1' : ''}">${esc(nmx)}</div><div class="crole">${esc(role) || '&nbsp;'}</div><div class="cab ${len > 200 ? 'a2' : len > 110 ? 'a1' : ''}">${abName}${abText ? `<span>${esc(abText)}</span>` : ''}</div></button>`;
  }
  const backCard = () => '<div class="card back"></div>';

  const flat0 = () => E.map.orientation === 'flat';
  function boardHTML(v, selUnit, reach, deployMode, canMove, clash, tun) {
    E.use({ map: v.map }); tun = tun || [];
    const flip = flipFor(v.me, v.map), mp = E.map, supply = v.supply || [];
    let rim = '', tiles = '', toks = '', lines = '', x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    E.allHexes.forEach(k => {
      const [x, y] = pos(k, flip), [q, r] = E.parse(k), cn = E.hexCastle[k], c = cn && v.castles[cn];
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      const isReach = reach.indexOf(k) >= 0, isTun = tun.indexOf(k) >= 0, isDep = deployMode && c && c.owner === v.me && supply.indexOf(cn) >= 0, cutOff = c && c.owner === v.me && supply.indexOf(cn) < 0 && v.step !== 'flag';
      rim += `<polygon points="${hexPts(x, y, 1.0)}" fill="#6a431f" stroke="#6a431f" stroke-width=".5" stroke-linejoin="round"/>`;
      let fill = GRASS[(((q * 7 + r * 13) % 4) + 4) % 4];
      if (c) fill = c.owner == null ? '#b7ad94' : (c.owner === 0 ? '#e58a74' : '#7fa9e6');
      tiles += `<g data-hex="${k}"><polygon points="${hexPts(x, y, 0.95)}" fill="${fill}" data-own="${c ? c.owner : ''}" class="hx ${isReach ? 'reach' : ''} ${isTun ? 'reach tun' : ''} ${isDep ? 'dep' : ''} ${cutOff ? 'cut' : ''} ${c ? 'cas' : ''}"/><polygon points="${hexPts(x, y - 0.04, 0.78)}" fill="#fff" opacity=".1" pointer-events="none"/>`;
      if (c) tiles += castleSVG(x, y, null, 1, c.flag);
      if (cutOff) tiles += `<text x="${x}" y="${y - 0.55}" text-anchor="middle" class="cutx" pointer-events="none">cut off</text>`;
      tiles += '</g>';
    });
    // tunnels: a dotted line between castles 2 or fewer spaces apart; gold where you hold both ends
    mp.tunnels.forEach(([a, b]) => { const [ax, ay] = pos(mp.castleHex[a], flip), [bx, by] = pos(mp.castleHex[b], flip), mine = v.castles[a].owner === v.me && v.castles[b].owner === v.me; lines += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" class="tunl ${mine ? 'mine' : ''}" pointer-events="none"/>`; });
    const byHex = {};
    v.units.forEach(u => { (byHex[u.at] = byHex[u.at] || []).push(u); });
    Object.keys(byHex).forEach(k => {
      const [x, y] = pos(k, flip), list = byHex[k];
      list.forEach((u, i) => {
        const ux = x + (i - (list.length - 1) / 2) * 0.82, uy = y + 0.46;
        let top = '?'; if (u.cards && u.cards.length) top = CT[u.cards.slice().sort((a, b) => pw(b) - pw(a))[0].type].mark; if (u.shack) top = '🛖';
        const mv = canMove && u.owner === v.me && !u.acted;
        toks += `<g data-unit="${u.id}" data-hex="${k}" data-n="${u.n != null ? u.n : (u.cards || []).length}" data-own="${u.owner}" class="tok ${selUnit === u.id ? 'selu' : ''} ${u.acted && u.owner === v.me ? 'done' : ''} ${mv ? 'movable' : ''}"><circle cx="${ux}" cy="${uy}" r="0.5" fill="transparent"/><circle cx="${ux}" cy="${uy}" r="0.44" fill="${col(u.owner)}" class="body"/><text x="${ux}" y="${uy + 0.05}" class="tm">${top}</text><circle cx="${ux + 0.34}" cy="${uy - 0.34}" r="0.24" class="bd"/><text x="${ux + 0.34}" y="${uy - 0.33}" class="bn">${u.n}</text></g>`;
      });
    });
    let cl = '';
    if (clash) { const [x, y] = pos(clash.hex, flip); cl = `<g pointer-events="none"><circle cx="${x}" cy="${y}" r="1.05" class="clashring"/><text x="${x}" y="${y + 0.12}" text-anchor="middle" class="clashx">⚔</text>${[0, 1].map(p => `<g><circle cx="${x + (p === v.me ? -0.62 : 0.62)}" cy="${y + 0.72}" r="0.36" fill="${col(p)}" stroke="#fff" stroke-width=".06"/><text x="${x + (p === v.me ? -0.62 : 0.62)}" y="${y + 0.83}" text-anchor="middle" class="clashn">${clash.counts[p]}</text></g>`).join('')}</g>`; }
    const mx = flat0() ? 1.05 : 0.95, my = flat0() ? 0.95 : 1.05;
    return `<svg class="board" viewBox="${(x0 - mx).toFixed(2)} ${(y0 - my).toFixed(2)} ${(x1 - x0 + 2 * mx).toFixed(2)} ${(y1 - y0 + 2 * my).toFixed(2)}" preserveAspectRatio="xMidYMid meet">${rim}${lines}${tiles}${toks}${cl}</svg>`;
  }

  function heroSVG() {
    return `<svg class="herosvg" viewBox="0 0 320 120" aria-hidden="true"><g transform="translate(60 62)"><path d="M0-48 40-24V16Q40 40 0 54-40 40-40 16V-24Z" fill="#c4372a" stroke="#f2c14e" stroke-width="5"/><path d="M-18 10v-22h8v8h8v-8h8v8h8v-8h8v22z" fill="#f4e6c3"/></g>
      <g transform="translate(260 62)"><path d="M0-48 40-24V16Q40 40 0 54-40 40-40 16V-24Z" fill="#2f6fd6" stroke="#f2c14e" stroke-width="5"/><path d="M-18 10v-22h8v8h8v-8h8v8h8v-8h8v22z" fill="#f4e6c3"/></g>
      <g transform="translate(160 60)"><g transform="rotate(40)"><path d="M0-56 7-44V14H-7V-44Z" fill="#eef2f6" stroke="#1c120a" stroke-width="3" stroke-linejoin="round"/><rect x="-22" y="14" width="44" height="9" rx="3" fill="#f2c14e" stroke="#1c120a" stroke-width="3"/><rect x="-5" y="23" width="10" height="24" rx="2" fill="#6b3a1b" stroke="#1c120a" stroke-width="3"/></g><g transform="rotate(-40)"><path d="M0-56 7-44V14H-7V-44Z" fill="#eef2f6" stroke="#1c120a" stroke-width="3" stroke-linejoin="round"/><rect x="-22" y="14" width="44" height="9" rx="3" fill="#f2c14e" stroke="#1c120a" stroke-width="3"/><rect x="-5" y="23" width="10" height="24" rx="2" fill="#6b3a1b" stroke="#1c120a" stroke-width="3"/></g></g></svg>`;
  }

  // ---------- choosing a side ----------
  const startPick = mode => { ui.pick = { mode, chosen: [null, null], map: (ui.pick && ui.pick.map) || 'small' }; ui.screen = 'pick'; render(); };
  function pickFaction(id, paired) {
    const p = ui.pick; if (!p) return;
    if (p.mode === 'ai') {
      const f = [null, id];          // you are Blue
      const set = D.sets.find(x => x.sides.includes(id) && x.sides.every(s => E.isComplete(E.FAC[s])));
      if (paired && set) f[0] = set.sides.find(x => x !== id);
      else { const all = E.offered.map(x => x.id).filter(x => x !== id); f[0] = all[Math.floor(Math.random() * all.length)]; }
      const mapId = p.map; ui.pick = null; newGame('ai', f, mapId); return;
    }
    if (p.chosen[0] === null) { p.chosen[0] = id; render(); return; }
    const f = [p.chosen[0], id], mapId = p.map; ui.pick = null; newGame('pass', f, mapId);
  }
  /* a tiny picture of a board: its spaces, its castles in each side's colour and the tunnels */
  function miniBoard(id) {
    const mp = E.MAPS[id], prev = E.map; E.use({ map: id }); const flip = flipFor(1, id); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, h = '', t = '';
    mp.allHexes.forEach(k => { const [x, y] = pos(k, flip); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); const cn = mp.hexCastle[k], c = cn && mp.castles.find(z => z.id === cn); h += `<polygon points="${hexPts(x, y, 0.92)}" fill="${c ? (c.startingOwner === 'red' ? '#e0482c' : c.startingOwner === 'blue' ? '#2f7fe0' : '#e6c75a') : '#8f9a96'}"/>`; });
    mp.tunnels.forEach(([a, b]) => { const [ax, ay] = pos(mp.castleHex[a], flip), [bx, by] = pos(mp.castleHex[b], flip); t += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#fff" stroke-opacity=".7" stroke-width=".12" stroke-dasharray=".22 .22"/>`; });
    const out = `<svg class="mini" viewBox="${(x0 - 1).toFixed(2)} ${(y0 - 1).toFixed(2)} ${(x1 - x0 + 2).toFixed(2)} ${(y1 - y0 + 2).toFixed(2)}">${h}${t}</svg>`; E.use({ map: prev.id }); return out;
  }
  function boardChoice(p) {
    return `<h3>Choose a board</h3><div class="boards">${D.maps.filter(m => !m.hidden).map(m => `<button class="btile ${p.map === m.id ? 'on' : ''}" data-act="board" data-m="${m.id}" aria-pressed="${p.map === m.id}">${miniBoard(m.id)}<b>${esc(m.name)}</b>${m.tag ? `<em>${esc(m.tag)}</em>` : ''}<small>${esc(m.description)}</small></button>`).join('')}</div>`;
  }
  function pickHTML() {
    const p = ui.pick, ai = p.mode === 'ai', who = ai ? '' : (p.chosen[0] === null ? nm(0) + ', ' : nm(1) + ', ');
    const tile = (f, paired) => `<div class="fwrap"><button class="ftile" data-act="pickfac" data-f="${f.id}" data-paired="${paired ? 1 : 0}" style="--fc:${f.color}"><b>${esc(f.name)}</b><small>${esc(f.universe)}</small><i>${['leader', 'general', 'warrior'].map(r => esc(short(f.names[r]))).join(' · ')}…</i></button><button class="fview" data-act="viewfac" data-f="${f.id}" aria-label="See every card of ${esc(f.name)}">See all 7 cards</button></div>`;
    const sets = ai ? `<h3>Pick a side. The computer plays the other.</h3>${D.sets.filter(s => s.sides.every(id => E.isComplete(E.FAC[id]))).map(s => { const [a, b] = s.sides.map(id => E.FAC[id]); return `<div class="fset"><div class="fsetname">${esc(s.name)}</div><div class="fpair">${tile(a, true)}<span class="vs">vs</span>${tile(b, true)}</div></div>`; }).join('')}<h3>Or pick any faction. The computer gets a random one.</h3>` : '<h3>Pick a faction</h3>';
    return `<div class="screen pick"><div class="topbar"><button class="chip" data-act="pickback">‹ Back</button></div><h2 class="picktitle" style="color:${p.chosen[0] === null && !ai ? col(0) : col(1)}">${who ? who + 'choose' : 'Choose'} your side</h2>
      <div class="pickscroll">${boardChoice(p)}${sets}<div class="fgrid">${E.offered.map(f => tile(f, false)).join('')}</div>
      </div></div>`;
  }

  function homeHTML() {
    return `<div class="screen home">${libraryLink()}
      <div class="hero">${heroSVG()}<div class="kicker">THIS MEANS</div><h1>WAR!</h1><p class="tag">${esc(D.texts.tagline)}</p></div>
      <div class="menu">
      ${hasSave() ? '<button class="big gold" data-act="continue">Continue</button>' : ''}
      ${D.texts.modes.map((m, i) => `<button class="big ${i === 0 && !hasSave() ? 'gold' : ''}" data-act="mode-${m[0]}"><b>${esc(m[1])}</b>${m[2] ? `<small>${esc(m[2])}</small>` : ''}</button>`).join('')}
      <div style="display:flex;gap:10px;width:300px"><button class="big ghost" style="flex:1;min-width:0;width:auto;padding:14px 8px" data-act="help">How to Play</button><button class="big ghost" style="flex:1;min-width:0;width:auto;padding:14px 8px" data-act="settings">Settings</button></div></div>
      <p class="ver">By Patrick Blim-Hockberger · Version ${esc(buildStamp())}</p></div>`;
  }

  const sheet = inner => `<div class="sheet" data-act="none"><div class="sheetin">${inner}</div></div>`;
  const helpHTML = () => sheet(`<h2>How to Play</h2>${D.texts.help.map(t => `<p>${esc(t)}</p>`).join('')}<button class="big gold" data-act="closehelp">Got it</button>`);
  const menuHTML = () => sheet(`<h2>Menu</h2><button class="big gold" data-act="closemenu">Back to the game</button><button class="big" data-act="myfac">Your faction's cards</button><button class="big" data-act="units">Your units</button><button class="big" data-act="help">How to Play</button><button class="big" data-act="settings">Settings</button><button class="big" data-act="engine">Undo, online play and more</button><button class="big" data-act="again">New Game</button><button class="big ghost" data-act="home">Main Menu</button>`);

  const placeName = k => { const cn = E.hexCastle[k]; return cn ? E.castleName(cn) : 'the field'; };
  function factionSheet(id, alt) {
    const f = E.FAC[id], owner = ui.s ? (ui.s.fac.indexOf(id) >= 0 ? ui.s.fac.indexOf(id) : 1) : 1;
    ui.tmpFac = [id, id];
    const cards = D.cards.map(t => `<div class="refcard">${cardHTML({ id: 'ref-' + t.id, type: t.id, owner }, { attr: 'disabled' })}<small>${t.copies} in the deck${(f.play || {})[t.id] ? ' · ability playable' : ''}</small></div>`).join('');
    ui.tmpFac = null;
    return `<div class="sheet wide"><div class="sheetin wide"><h2 style="color:${f.color}">${esc(f.name)}</h2><p>${esc(f.universe)} · every card in the faction (each side's deck has these 17 cards)</p><div class="refgrid">${cards}</div>${alt ? `<button class="big" data-act="viewfac" data-f="${alt}">Show ${esc(E.FAC[alt].name)} instead</button>` : ''}<button class="big gold" data-act="closesheet">Close</button></div></div>`;
  }
  function unitsSheet(v) {
    const mine = v.units.filter(u => u.owner === v.me);
    const rows = mine.length ? mine.map(u => `<div class="urow"><b>${esc(placeName(u.at))}</b> · ${u.cards.length} card${u.cards.length === 1 ? '' : 's'}${u.acted ? ' · moved' : ''}<div class="hand mini">${u.cards.slice().sort((x, y) => pw(y) - pw(x)).map(c => cardHTML(c, { small: true, attr: 'disabled' })).join('')}</div></div>`).join('') : '<p>You have no units on the board yet.</p>';
    return `<div class="sheet wide"><div class="sheetin wide"><h2>Your units</h2>${rows}<button class="big gold" data-act="closesheet">Close</button></div></div>`;
  }
  /* a question from an ability: pick (one or several), look, or a space on the board */
  function promptHTML(v) {
    const pr = v.prompt; if (!pr || pr.waiting || pr.kind === 'hex') return '';
    const strip = pr.cards.length ? `<div class="hand mini big">${pr.cards.map(c => cardHTML(c, { small: true, attr: 'disabled' })).join('')}</div>` : '';
    if (pr.kind === 'look') return `<div class="sheet wide"><div class="sheetin wide"><h2 class="pt">${esc(pr.title)}</h2>${strip}<button class="big gold" data-act="pans" data-v="ok">▶</button></div></div>`;
    const multi = pr.max > 1, sel = ui.psel.map(String);
    const opts = pr.options.map(o => `<button class="popt ${sel.indexOf(String(o.id)) >= 0 ? 'sel' : ''}" data-act="${multi ? 'ptog' : 'pans'}" data-v="${esc(o.id)}">${o.card ? cardHTML(o.card, { small: true, attr: 'disabled' }) : o.hidden ? '<div class="card small back"></div>' : ''}<span>${esc(o.label)}</span></button>`).join('');
    return `<div class="sheet wide"><div class="sheetin wide"><h2 class="pt">${esc(pr.title)}</h2>${strip}<div class="popts">${opts}</div>${multi ? `<button class="big go ${ui.psel.length >= pr.min ? '' : 'off'}" data-act="pok">▶ ${ui.psel.length}</button>` : ''}${pr.cancel ? '<button class="big ghost" data-act="pcancel">✕</button>' : ''}</div></div>`;
  }
  function powersSheet(v) {
    const rows = v.powers.map(x => { const c = v.hand.concat(v.units.filter(u => u.owner === v.me).flatMap(u => u.cards || [])).find(k => k.id === x.card); return `<div class="abrow">${c ? cardHTML(c, { small: true, attr: 'disabled' }) : ''}<div class="abtxt"><b>${esc(x.name)}</b><p>${esc(x.short)}</p><button class="big" data-act="usepower" data-ab="${x.ability}" data-card="${x.card}">✨ Use</button></div></div>`; }).join('');
    return `<div class="sheet wide"><div class="sheetin wide"><h2>✨ Powers</h2>${rows || '<p>None right now.</p>'}<button class="big gold" data-act="closesheet">Close</button></div></div>`;
  }
  /* over the hand limit: tap the cards to lose, then confirm */
  function discardHTML(v) {
    const need = v.hand.length - D.rules.handMax, chosen = ui.dsel.filter(id => v.hand.some(c => c.id === id));
    return `<div class="sheet"><div class="sheetin wide"><h2>Too many cards</h2><p>You may keep ${D.rules.handMax}. Tap ${need} card${need === 1 ? '' : 's'} to lose to your Fallen pile (${chosen.length} of ${need} chosen).</p><div class="hand mini big">${v.hand.slice().sort((x, y) => pw(y) - pw(x)).map(c => cardHTML(c, { small: true, sel: chosen.indexOf(c.id) >= 0, attr: `data-lose="${c.id}"` })).join('')}</div><button class="big go ${chosen.length === need ? '' : 'off'}" data-act="loseok">Lose these ${need}</button></div></div>`;
  }
  function fallenSheet(v, p) {
    const list = v.fallen[p];
    return `<div class="sheet wide"><div class="sheetin wide"><h2 style="color:${col(p)}">${p === v.me ? 'Your' : esc(nm(p)) + "'s"} Fallen pile (${list.length})</h2><p>Cards defeated or lost for good, face up for both players.</p><div class="hand mini">${list.length ? list.map(c => cardHTML(c, { small: true, attr: 'disabled' })).join('') : '<small class="hint">Nothing has fallen yet.</small>'}</div><button class="big gold" data-act="closesheet">Close</button></div></div>`;
  }
  function coverHTML() {
    const a = actorNow();
    return `<div class="screen cover"><div class="hero"><h1 style="color:${col(a)}">${nm(a)}'s turn</h1><p class="tag">Pass the device to ${nm(a)}.</p></div><button class="big gold" data-act="uncover">I'm ${nm(a)}. Tap to start</button></div>`;
  }

  function revealHTML(r) {
    const flag = r.flag, who = nm(r.by), cname = E.castleName(r.castle);
    return `<div class="reveal" data-act="revack"><div class="revtxt top">${esc(who)} took ${esc(cname)}. Is the flag here?</div>
      <div class="flipper ${flag ? 'yes' : 'no'}"><div class="face front"><svg viewBox="-1 -1.3 2 2.2">${castleSVG(0, 0.1, null, 1.5, false)}</svg><div class="q">?</div></div>
      <div class="face back"><div class="flagbig">${flag ? '🚩' : '🏳️'}</div><b>${flag ? 'THE FLAG!' : 'No flag'}</b></div></div>
      <div class="revtxt bot"><div class="res">${flag ? esc(who) + ' wins!' : 'Nothing here. The hunt goes on.'}</div><small>Tap to continue</small></div></div>`;
  }

  function battleHTML(v) {
    const b = v.battle, me = v.me, opp = v.opp, mineTurn = v.actor === me, stage = b.stage, pl = b.played, where = placeName(b.hex);
    const nmc = c => short(cname(c)) + ' (' + pw(c) + ')';
    const fate = p => stage !== 'result' ? '' : (b.dies[p] ? 'lose' : b.saved[p] ? 'saved' : (b.result === 'both' ? '' : 'win'));
    const idolChip = (who) => { const k = who === me ? b.idol.mine : b.idol.theirs; return k ? `<div class="idolchip ${k === 'idol' ? 'good' : ''}">${k === 'down' ? 'idol card (face down)' : k === 'idol' ? 'IDOL' : 'NO IDOL'}</div>` : ''; };
    const slot = (p, card, hidden) => `<div class="slot ${fate(p)}"><small style="color:${col(p)}">${p === me ? 'You' : nm(p)}${p === b.first ? ' · played first' : ''}</small><div class="slotcard">${card ? cardHTML(card) : hidden ? backCard() : '<div class="card empty"></div>'}${fate(p) === 'lose' ? '<span class="stamp lose">✕</span>' : fate(p) === 'saved' ? `<span class="stamp saved">${(b.fx && b.fx[p] || []).map(x => ({ idol: '🗿', rest: '💤', troll: '🛡', gandalf: '✨', frodo: '🕊', protector: '🛡', capture: '🪤', fury: '🔥' }[x] || '')).join('') || '🛡'}</span>` : fate(p) === 'win' ? '<span class="stamp win">✔</span>' : ''}</div>${idolChip(p)}</div>`;
    let msg = '', panel = '';
    if (stage === 'result') {
      const mine = pl.mine, theirs = pl.theirs, wp = !b.dies[me] ? me : (!b.dies[opp] ? opp : null), w = wp === me ? mine : theirs, L = wp === me ? theirs : mine;
      msg = wp == null ? `💥 ${nmc(mine)}  ✕  ${nmc(theirs)}` : `${nmc(w)}  ▶  ${nmc(L)}${pw(w) < pw(L) && !b.saved[1 - wp] ? '  ⚡' : ''}${b.saved[1 - wp] ? '  🛡' : ''}`;
      panel = '<button class="big go" data-act="bc">Continue</button>';
    } else if (stage === 'start') {
      if (mineTurn) {
        const ab = b.abil.map(a => { const c = a.card && b.mine.hand.find(x => x.id === a.card);
          const where2 = a.units ? a.units.map(id => { const u = v.units.find(x => x.id === id); return `<button class="big" data-act="useab" data-ab="${a.ability}" data-unit="${id}">Use it: from ${esc(u ? placeName(u.at) : 'a unit')}</button>`; }).join('') : `<button class="big" data-act="useab" data-ab="${a.ability}" data-card="${a.card}">Use ${esc(a.name)}</button>`;
          return `<div class="abrow">${c ? cardHTML(c, { small: true, attr: 'disabled' }) : ''}<div class="abtxt"><b>${esc(a.name)}</b><p>${esc(a.short)}</p>${where2}</div></div>`; }).join('');
        msg = 'Abilities?';
        panel = `<div class="abilpanel">${ab}</div><button class="big go" data-act="ready">${b.abil.length ? 'No more abilities: start fighting' : 'Start fighting'}</button>`;
      } else msg = `${nm(v.actor)} is getting ready…`;
    } else if (stage === 'guess') {
      if (mineTurn) { msg = `${nm(opp)} played a card face down. Which role is it?`; panel = `<div class="guessgrid">${D.cards.map(t => `<button class="big guess" data-guess="${t.id}"><b>${esc(short(E.nameOf({ type: t.id, owner: opp }, facs())))}</b><small>${esc(t.name)} · ${E.powerOf({ type: t.id, owner: opp }, facs())}</small></button>`).join('')}</div>`; }
      else msg = `${nm(v.actor)} is guessing the role of your face-down card…`;
    } else if (stage === 'swap' && b.swapKind === 'arya') {
      if (mineTurn) { const ar = b.mine.hand.find(c => E.abOf(v, c) === 'arya'); msg = ''; panel = `<div class="playrow">${ar ? cardHTML(ar, { small: true, attr: `data-swap="${ar.id}"` }) : ''}<button class="big gold" data-act="keepcard">✔</button></div>`; }
      else msg = '…';
    } else if (stage === 'swap') {
      if (mineTurn) { msg = `${nm(opp)} played ${pl.theirs ? nmc(pl.theirs) : 'a card'}. Anyone But Me: swap your exposed card for one in your hand, or keep it.`; panel = `<div class="hand" style="--n:${b.mine.hand.length}">${b.mine.hand.slice().sort((x, y) => pw(y) - pw(x)).map(c => cardHTML(c, { attr: `data-swap="${c.id}"` })).join('')}</div><button class="big gold" data-act="keepcard">Keep ${esc(short(cname(pl.mine)))}</button>`; }
      else msg = `${nm(v.actor)} may swap their exposed card…`;
    } else if (mineTurn) {
      const sel = ui.bsel && b.mine.hand.find(c => c.id === ui.bsel);
      const idolCard = k => `<button class="idolcard ${ui.idol === k ? 'sel' : ''}" data-act="idol" data-k="${k}" ${k === 'idol' && b.idol.spent ? 'disabled' : ''}><b>${k === 'idol' ? 'IDOL' : 'NO IDOL'}</b><small>${k === 'idol' && b.idol.spent ? 'already used' : k === 'idol' ? 'your card is safe' : 'a bluff'}</small></button>`;
      msg = stage === 'first' ? 'You lead' : 'Your card';
      const flagsHere = sel ? b.flags.filter(f => f.card === sel.id) : [], fxChip = f => `<button class="idolcard ${ui.bpow === f.ability ? 'sel' : ''}" data-act="bpow" data-k="${f.ability}"><b>${f.ability === 'hyper' ? '＋4' : f.ability === 'mega' ? '＋8' : '🛡'}</b><small>${esc(D.abilities[f.ability].name)}</small></button>`;
      panel = `${flagsHere.length ? `<div class="idolrow">${flagsHere.map(fxChip).join('')}</div>` : ''}${b.psychic ? '<button class="big" data-act="psychic">🔮 Go first</button>' : ''}${b.idol.ok ? `<div class="idols"><small>Idol Play (Parvati): put an idol card down with your card. Optional.</small><div class="idolrow">${idolCard('idol')}${idolCard('noidol')}</div></div>` : ''}<div class="playrow">${sel ? `<button class="big go" data-act="bplay">Play ${esc(short(cname(sel)))}${ui.bpow ? ' ' + (ui.bpow === 'hyper' ? '＋4' : ui.bpow === 'mega' ? '＋8' : '🛡') : ''}${ui.idol ? ' with ' + (ui.idol === 'idol' ? 'the Idol' : 'No Idol') : ''}</button>` : '<p class="hint">Choose a card, then tap Play.</p>'}${b.retreat.length ? '<button class="big retreat" data-act="retreat">Retreat</button>' : ''}</div>`;
    } else msg = `${nm(v.actor)} is choosing a card…`;
    const canSel = mineTurn && (stage === 'first' || stage === 'second');
    const hasAb = c => (stage === 'start' && b.abil.some(a => a.card === c.id)) || (b.idol.ok && c.type === 'sorcerer');
    return `<div class="battle"><h2>Battle at ${esc(where)}</h2>
      <div class="foe" style="color:${col(opp)}">${nm(opp)}: ${b.oppReady} ready · ${b.oppAside} aside</div>
      ${stage === 'start' ? '' : `<div class="slots">${slot(me, pl.mine, false)}${slot(opp, pl.theirs, pl.theirsHidden)}</div>`}
      <p class="msg ${stage === 'result' ? 'verdict' : ''}">${esc(msg)}</p>
      ${b.known && b.known.length ? `<div class="hand mini known">${b.known.map(c => cardHTML(c, { small: true, attr: 'disabled' })).join('')}</div>` : ''}
      ${b.notes.length ? `<div class="bnotes">${b.notes.slice(-3).map(n => `<div>${esc(n.text)}</div>`).join('')}</div>` : ''}
      ${panel}
      <div class="foe" style="color:${col(me)}">Your cards (${b.mine.aside.length} aside)</div>
      ${stage === 'swap' ? '' : `<div class="hand" style="--n:${b.mine.hand.length}">${b.mine.hand.slice().sort((x, y) => pw(y) - pw(x)).map(c => cardHTML(c, { sel: c.id === ui.bsel, dim: !canSel, ab: hasAb(c), attr: canSel ? `data-bsel="${c.id}"` : 'disabled' })).join('')}</div>`}
      ${b.mine.aside.length ? `<div class="hand asidehand">${b.mine.aside.map(c => cardHTML(c, { small: true, dim: true, attr: 'disabled' })).join('')}</div>` : ''}</div>`;
  }

  /* where a fight is about to happen: the board with a clash marker, and a button that starts it */
  /* two armies run together, one falls, the winner stands with what is left; a castle icon if it changed hands; a running man if a side retreated */
  function outcomeHTML(o, v) {
    const w = o.winner, color = w == null ? '#e0b052' : col(w), isCastle = !!E.hexCastle[o.hex], took = w != null && w === o.att && isCastle;
    const shield = p => `<div class="shield ${p === 0 ? 'l' : 'r'} ${w == null ? 'draw' : w === p ? 'win' : 'lose'}" style="--c:${col(p)}"><b>${o.sizes ? o.sizes[p] : ''}</b>${o.retreat && o.retreat.by === p ? '<i class="run">🏃</i>' : ''}</div>`;
    const left = w == null ? 0 : o.left;
    return `<div class="outcome" data-act="outack"><div class="oc" style="--oc:${color}"><div class="ocbattle">${shield(0)}<div class="ocx">⚔</div>${shield(1)}</div>
      <div class="ocwho">${w == null ? '💥' : '👑'}</div>
      <div class="ocrest">${Array.from({ length: Math.min(left, 7) }, () => `<span class="mb" style="--c:${color}"></span>`).join('')}${isCastle && w != null ? `<span class="ocastle" style="--c:${color}">🏰${took ? '<em>＋</em>' : ''}</span>` : ''}</div>
      <button class="big gold">▶</button></div></div>`;
  }

  function gameHTML() {
    const s = ui.s, me = viewer(), v = E.viewFor(s, me), a = v.actor;
    let selUnit = null, reach = [], tun = [], selIds = [];
    if (ui.sel && ui.sel.t === 'unit') { const u = v.units.find(x => x.id === ui.sel.id); if (u && u.owner === me) { selUnit = u.id; if (!u.acted && v.step === 'play' && a === me) { reach = E.reachable(v, u); tun = E.tunnelTo(v, u).concat(E.flyTo(v, u)); } } else ui.sel = null; }
    if (ui.sel && ui.sel.t === 'cards') selIds = ui.sel.ids.filter(id => v.hand.some(c => c.id === id));
    const hexPrompt = v.prompt && !v.prompt.waiting && v.prompt.kind === 'hex' ? v.prompt : null;
    if (hexPrompt) reach = hexPrompt.hexes;
    const retreatSpots = ui.retreating && v.step === 'battle' && v.battle.retreat.length ? v.battle.retreat : null; if (ui.retreating && !retreatSpots) ui.retreating = false;
    const clash = v.step === 'battle' && (unannounced() || retreatSpots) ? { hex: v.battle.hex, counts: v.battle.counts } : null;
    const myTurn = v.step === 'play' && a === me;
    const handEmpty = !v.hand.length;
    const movable = myTurn && v.units.some(u => u.owner === me && !u.acted);          // you may move with cards still in your hand: you do not have to deploy them
    let status;
    if (v.step === 'over') status = v.winner === -1 ? 'Nobody wins. Draw.' : `${nm(v.winner)} wins!`;
    else if (v.step === 'flag') status = a === me ? 'Hide your flag: tap a castle' : `${nm(a)} is hiding their flag…`;
    else if (v.step === 'discard') status = a === me ? `Your hand is over ${D.rules.handMax}: choose ${v.hand.length - D.rules.handMax} card${v.hand.length - D.rules.handMax === 1 ? '' : 's'} to lose.` : `${nm(a)} is choosing cards to lose…`;
    else if (hexPrompt) status = '▶ ' + hexPrompt.title;
    else if (retreatSpots) status = '🏃 Tap a glowing space';
    else if (v.step === 'battle') status = clash ? '⚔' : '…';
    else if (!myTurn) status = `${nm(a)}…`;
    else if (selIds.length) status = selIds.length > 1 ? `${selIds.length} cards: tap a castle` : 'Tap a castle';
    else if (selUnit) status = !(v.units.find(u => u.id === selUnit) || {}).acted ? 'Tap a glowing space (tap the unit again to cancel)' : 'Moved. Tap it again to close';
    else if (!handEmpty) status = 'Tap cards, then a castle';
    else if (movable) status = 'Tap a unit, then where it goes';
    else status = 'Tap Resolve!';
    const phase = v.step === 'battle' ? 2 : 1;
    const mySel = selUnit && v.units.find(u => u.id === selUnit);
    let low = '';
    if (v.step !== 'battle') {
      if (mySel) low = `<div class="unitinfo"><small>Cards in this unit (${mySel.cards.length})</small><div class="hand">${mySel.cards.slice().sort((x, y) => pw(y) - pw(x)).map(c => cardHTML(c, { small: true, attr: 'disabled' })).join('')}</div></div>`;
      else if (v.hand.length) low = `<div class="hand" style="--n:${v.hand.length}">${v.hand.slice().sort((x, y) => pw(y) - pw(x)).map(c => cardHTML(c, { sel: selIds.indexOf(c.id) >= 0, attr: myTurn ? `data-card="${c.id}"` : 'disabled' })).join('')}</div>`;
      else low = '<div class="hand"><small class="hint">No cards in hand</small></div>';
    }
    const deployMode = (myTurn && v.hand.length && selIds.length) || (v.step === 'flag' && a === me);
    const flagMode = v.step === 'flag' && a === me;
    return `<div class="screen game" style="--me:${col(me)}">
      <div class="topbar"><button class="chip menuchip" data-act="menu" aria-label="Menu">☰ Menu</button></div>
      <div class="main">
        ${v.step === 'play' || v.step === 'flag' ? `<div class="oppstrip" style="--fc:${col(v.opp)}" aria-label="${esc(nm(v.opp))}'s hand">${Array.from({ length: Math.min(v.oppHand, 9) }, () => '<i class="obk"></i>').join('')}</div>` : ''}
        <div class="boardwrap">${boardHTML(v, selUnit, retreatSpots ? retreatSpots : reach, deployMode, movable, clash, tun)}</div>
        <div class="side">
          <div class="phases"><span class="who" style="background:${col(v.cur)}">${nm(v.cur)}'s turn · ${esc(facName(v.cur))}</span><span class="ph ${phase === 1 ? 'on' : ''}">1 · Deploy &amp; Move</span><span class="ph ${phase === 2 ? 'on' : ''}">2 · Resolve</span></div>
          <div class="status">${esc(status)}</div>
          ${hexPrompt && hexPrompt.cancel ? '<button class="big ghost" data-act="pcancel">✕</button>' : retreatSpots ? '<button class="big" data-act="rcancel">Cancel: stay and play the card</button>' : clash ? '<button class="big go" data-act="startbattle">Start battle</button>' : low}
          ${myTurn && !clash ? `<button class="big go ${ui.askResolve ? 'warn' : ''}" data-act="endmove">${ui.askResolve ? ui.askResolve : 'Resolve!'}</button>` : ''}
          ${myTurn && !clash ? `<div class="tools">${v.canUndo ? '<button class="chip undo" data-act="undo">↶ Undo</button>' : ''}${v.powers.length ? `<button class="chip pw" data-act="powers">✨ Powers ${v.powers.length}</button>` : ''}${v.hand.length > 1 ? `<button class="chip" data-act="allcards">${selIds.length === v.hand.length ? 'None' : 'All cards'}</button>` : ''}</div>` : ''}
          ${v.step !== 'battle' && v.step !== 'over' ? '<div class="tools"><button class="chip" data-act="units">Your units</button><button class="chip" data-act="myfac">Your cards</button></div>' : ''}
          <div class="deckline"><span>You: deck ${v.deck[me]} · hand ${v.hand.length}</span><button class="fallenbtn" data-act="fallen" data-p="${me}" style="border-color:${col(me)}">Fallen ${v.fallen[me].length}</button><span>${esc(nm(v.opp))}: deck ${v.deck[v.opp]} · hand ${v.oppHand}</span><button class="fallenbtn" data-act="fallen" data-p="${v.opp}" style="border-color:${col(v.opp)}">Fallen ${v.fallen[v.opp].length}</button></div>
        </div>
      </div>
      ${v.step === 'battle' && !clash ? battleHTML(v) : ''}
      ${v.step === 'discard' && a === me && !v.prompt ? discardHTML(v) : ''}
      ${promptHTML(v)}
      ${v.step === 'over' && !pendingOutcome() && !pendingReveal() ? sheet(`<h2 style="color:${v.winner >= 0 ? col(v.winner) : 'inherit'}">${v.winner === -1 ? 'Draw' : nm(v.winner) + ' wins!'}</h2><button class="big gold" data-act="again">Play again</button><button class="big ghost" data-act="home">Main Menu</button>`) : ''}
    </div>`;
  }

  function render() {
    clearTimeout(ui.timer); if (ui.s) E.use(ui.s);
    let h;
    if (ui.screen === 'pick' && ui.pick) h = pickHTML();
    else if (ui.screen === 'home' || !ui.s) h = homeHTML();
    else if (needsCover()) h = coverHTML();
    else h = gameHTML();
    const rv = pendingReveal(), oc = !rv && pendingOutcome(), inGame = ui.screen === 'game' && ui.s && !needsCover();
    const sh = ui.sheet ? (ui.sheet.t === 'units' ? (inGame ? unitsSheet(E.viewFor(ui.s, viewer())) : '') : ui.sheet.t === 'fallen' ? (inGame ? fallenSheet(E.viewFor(ui.s, viewer()), ui.sheet.p) : '') : ui.sheet.t === 'powers' ? (inGame ? powersSheet(E.viewFor(ui.s, viewer())) : '') : factionSheet(ui.sheet.id, ui.sheet.alt)) : '';
    app.innerHTML = h + (ui.menu && ui.screen === 'game' ? menuHTML() : '') + sh + (ui.help ? helpHTML() : '') + (rv ? revealHTML(rv) : '') + (oc && inGame ? outcomeHTML(oc) : '');
    animateTokens();
    if (ui.screen === 'game' && ui.s && isBotTurn() && !needsCover() && HOST.drives()) {
      const s = ui.s, bot = 1 - ui.human, quick = s.step === 'play';
      const a = Bots.nextAction(E.viewFor(s, bot)), delay = a.type === 'endMove' ? 1200 : (quick ? (s.hands[bot].length ? D.bot.deployMs : D.bot.moveMs) : D.bot.thinkMs);          // a beat to look at the board before it resolves
      ui.timer = setTimeout(() => {
        if (ui.s !== s) return;
        const r = HOST.act(a);
        if (!r.ok) console.error('bot move refused', a, r.error);
        save(); render();
      }, delay);
    }
  }
  /* a unit that moves slides to where it went, so you can watch the computer move */
  function animateTokens() {
    const svg = app.querySelector('svg.board'), next = {}, nextN = {}, nextOwn = {};
    if (!svg) { ui.tokPos = {}; ui.unitN = {}; ui.capOwn = {}; ui.animOK = false; return; }
    const vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect(), k = Math.min(r.width / (vb.width || 12.3), r.height / (vb.height || 11.1)) || 1, me = viewer(), strip = app.querySelector('.oppstrip .obk:last-child'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    svg.querySelectorAll('g[data-unit]').forEach(el => {
      const id = el.dataset.unit, b = el.getBoundingClientRect(), n = Number(el.dataset.n), own = Number(el.dataset.own), o = ui.tokPos[id], pn = (ui.unitN || {})[id];
      next[id] = { x: b.left, y: b.top, h: el.dataset.hex }; nextN[id] = n;
      if (reduce || !el.animate) return;
      if (o && o.h !== el.dataset.hex) el.animate([{ transform: `translate(${(o.x - b.left) / k}px, ${(o.y - b.top) / k}px)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.3,.7,.3,1)' });          // a unit slides to where it went
      else if (ui.animOK && (pn === undefined || n > pn)) {          // a card was dealt onto the board: it flies from the hand to the unit, which pops
        if (own !== me && strip) { const s0 = strip.getBoundingClientRect(), fc = document.createElement('div'); fc.className = 'flycard'; fc.style.cssText = `left:${s0.left}px;top:${s0.top}px;--fc:${col(own)}`; document.body.appendChild(fc); fc.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${b.left + b.width / 2 - s0.left - 18}px, ${b.top + b.height / 2 - s0.top - 26}px) rotate(200deg) scale(.7)`, opacity: 1 }], { duration: 480, easing: 'ease-in' }).onfinish = () => fc.remove(); }
        el.animate([{ opacity: pn === undefined ? 0 : 1, transform: `scale(${pn === undefined ? .2 : 1})` }, { opacity: 1, transform: 'scale(1.45)', offset: .6 }, { opacity: 1, transform: 'scale(1)' }], { duration: 420, delay: own !== me ? 440 : 0, fill: 'backwards', easing: 'ease-out' });
      }
    });
    svg.querySelectorAll('polygon.cas[data-own]').forEach(el => { const h = el.parentNode.dataset.hex; nextOwn[h] = el.dataset.own; if (ui.animOK && (ui.capOwn || {})[h] !== undefined && ui.capOwn[h] !== el.dataset.own && !reduce) el.classList.add('capflash'); });          // a castle that changed hands flashes
    ui.tokPos = next; ui.unitN = nextN; ui.capOwn = nextOwn; ui.animOK = true;
  }

  function tapHex(k, unitId) {
    const s = ui.s, me = viewer(), v = E.viewFor(s, me), sel = ui.sel, myTurn = s.step === 'play' && actorNow() === me;
    const tu = unitId && v.units.find(x => x.id === Number(unitId));
    if (v.prompt && !v.prompt.waiting && v.prompt.kind === 'hex') { if (v.prompt.hexes.indexOf(k) >= 0) act({ type: 'answer', choice: k }); return; }
    if (s.step === 'battle') { if (ui.retreating && actorNow() === me && v.battle.retreat.indexOf(k) >= 0) act({ type: 'retreat', to: k }); return; }
    if (tu && tu.owner === me && sel && sel.t === 'unit' && sel.id === tu.id) { ui.sel = null; ui.askResolve = false; render(); return; }          // tap the unit again: cancel
    if (!myTurn) { ui.sel = tu && tu.owner === me ? { t: 'unit', id: tu.id } : null; render(); return; }          // look inside any of your units, any time
    if (sel && sel.t === 'cards') { const cn = E.hexCastle[k]; if (cn && s.castles[cn].owner === me && v.supply.indexOf(cn) >= 0 && sel.ids.length) act({ type: 'deploy', cards: sel.ids, castle: cn }); else { ui.sel = null; render(); } return; }
    if (sel && sel.t === 'unit') {
      const u = v.units.find(x => x.id === sel.id);
      if (u && !u.acted && (E.reachable(v, u).indexOf(k) >= 0 || E.tunnelTo(v, u).indexOf(k) >= 0 || E.flyTo(v, u).indexOf(k) >= 0)) { act({ type: 'move', unit: u.id, to: k }); return; }
    }
    ui.sel = tu && tu.owner === me ? { t: 'unit', id: tu.id } : null; render();
  }

  app.addEventListener('click', e => {
    const t = e.target;
    const actEl = t.closest('[data-act]'), card = t.closest('[data-card]'), unit = t.closest('[data-unit]'), hex = t.closest('[data-hex]');
    if (actEl && actEl.dataset.act !== 'none') {
      const a = actEl.dataset.act; if (a !== 'endmove') ui.askResolve = false;
      if (a === 'mode-ai') startPick('ai'); else if (a === 'mode-pass') startPick('pass');
      else if (a === 'board') { ui.pick.map = actEl.dataset.m; render(); }
      else if (a === 'pickfac') pickFaction(actEl.dataset.f, actEl.dataset.paired === '1');
      else if (a === 'pickback') { ui.pick = null; if (HOST.backToGame()) return; ui.screen = ui.s ? 'game' : 'home'; render(); }
      else if (a === 'continue') cont();
      else if (a === 'help') { ui.help = true; render(); } else if (a === 'closehelp') { ui.help = false; render(); }
      else if (a === 'menu') { ui.menu = true; render(); } else if (a === 'settings') { HOST.settings(); } else if (a === 'engine') { ui.menu = false; render(); HOST.engineMenu(); } else if (a === 'closemenu') { ui.menu = false; render(); }
      else if (a === 'home') { ui.menu = false; ui.help = false; if (HOST.home() === 'table') return; ui.screen = 'home'; render(); }
      else if (a === 'again') { ui.menu = false; if (HOST.home('pick:' + ui.mode) === 'table') return; startPick(ui.mode); }
      else if (a === 'uncover') { ui.seen = actorNow(); render(); }
      else if (a === 'endmove') {
        if (actEl.classList.contains('off')) return;
        const v = E.viewFor(ui.s, viewer()), left = v.units.filter(u => u.owner === v.me && !u.acted && E.reachable(v, u).length).length;
        const bits = [left ? 'units that can move' : '', v.hand.length ? 'cards in your hand (they stay there)' : ''].filter(Boolean);
        if (bits.length && !ui.askResolve) { ui.askResolve = 'You still have ' + bits.join(' and ') + '. Tap again to Resolve'; render(); return; }
        ui.askResolve = false; act({ type: 'endMove' });
      }
      else if (a === 'bc') act({ type: 'continue' });
      else if (a === 'undo') act({ type: 'undo' });
      else if (a === 'powers') { ui.sheet = { t: 'powers' }; render(); }
      else if (a === 'usepower') { ui.sheet = null; act({ type: 'power', ability: actEl.dataset.ab, card: actEl.dataset.card }); }
      else if (a === 'pans') { ui.psel = []; act({ type: 'answer', choice: actEl.dataset.v }); }
      else if (a === 'ptog') { const id = actEl.dataset.v; ui.psel = ui.psel.indexOf(id) >= 0 ? ui.psel.filter(x => x !== id) : ui.psel.concat(id); render(); }
      else if (a === 'pok') { const ch = ui.psel.slice(); ui.psel = []; act({ type: 'answer', choice: ch }); }
      else if (a === 'pcancel') { ui.psel = []; act({ type: 'cancel' }); }
      else if (a === 'allcards') { const v = E.viewFor(ui.s, viewer()), all = ui.sel && ui.sel.t === 'cards' && ui.sel.ids.length === v.hand.length; ui.sel = all ? null : { t: 'cards', ids: v.hand.map(c => c.id) }; render(); }
      else if (a === 'startbattle') { ui.announced = battleKey(ui.s); render(); }
      else if (a === 'outack') { const o = pendingOutcome(); if (o) ui.outN = o.n; render(); }
      else if (a === 'viewfac') { ui.sheet = { t: 'fac', id: actEl.dataset.f, alt: (ui.s && ui.screen === 'game' && ui.s.fac.indexOf(actEl.dataset.f) >= 0) ? ui.s.fac[1 - ui.s.fac.indexOf(actEl.dataset.f)] : null }; render(); }
      else if (a === 'myfac') { const me = viewer(); ui.menu = false; ui.sheet = { t: 'fac', id: ui.s.fac[me], alt: ui.s.fac[1 - me] }; render(); }
      else if (a === 'units') { ui.menu = false; ui.sheet = { t: 'units' }; render(); }
      else if (a === 'closesheet') { ui.sheet = null; render(); }
      else if (a === 'useab') { const d = actEl.dataset; act({ type: 'ability', ability: d.ab, card: d.card, unit: d.unit ? Number(d.unit) : undefined }); }
      else if (a === 'ready') act({ type: 'ready' });
      else if (a === 'idol') { ui.idol = ui.idol === actEl.dataset.k ? null : actEl.dataset.k; render(); }
      else if (a === 'bplay') { if (ui.bsel) { const fl = E.viewFor(ui.s, viewer()).battle.flags.find(f => f.card === ui.bsel && f.ability === ui.bpow); act({ type: 'play', card: ui.bsel, idol: ui.idol || undefined, power: fl ? fl.ability : undefined }); } }
      else if (a === 'bpow') { ui.bpow = ui.bpow === actEl.dataset.k ? null : actEl.dataset.k; render(); }
      else if (a === 'psychic') act({ type: 'ability', ability: 'psychic', by: viewer() });
      else if (a === 'keepcard') act({ type: 'swap', card: null });
      else if (a === 'retreat') { ui.retreating = true; render(); }
      else if (a === 'rcancel') { ui.retreating = false; render(); }
      else if (a === 'fallen') { ui.sheet = { t: 'fallen', p: Number(actEl.dataset.p) }; render(); }
      else if (a === 'loseok') { const v = E.viewFor(ui.s, viewer()); if (ui.dsel.length === v.hand.length - D.rules.handMax) { const ids = ui.dsel.slice(); ui.dsel = []; act({ type: 'discard', cards: ids }); } }
      else if (a === 'revack') { const r = pendingReveal(); if (r) ui.revN = r.n; render(); }
      return;
    }
    if (ui.help || ui.menu || ui.sheet) return;
    const lose = t.closest('[data-lose]'); if (lose) { const id = lose.dataset.lose; ui.dsel = ui.dsel.indexOf(id) >= 0 ? ui.dsel.filter(x => x !== id) : ui.dsel.concat(id); render(); return; }
    const bsel = t.closest('[data-bsel]'), swap = t.closest('[data-swap]'), guess = t.closest('[data-guess]');
    if (bsel) { ui.bsel = ui.bsel === bsel.dataset.bsel ? null : bsel.dataset.bsel; render(); return; }          // tapping a card only chooses it; Play is a button
    if (swap) { act({ type: 'swap', card: swap.dataset.swap }); return; }
    if (guess) { act({ type: 'guess', role: guess.dataset.guess }); return; }
    if (card) { const id = card.dataset.card, cur = ui.sel && ui.sel.t === 'cards' ? ui.sel.ids : []; const ids = cur.indexOf(id) >= 0 ? cur.filter(x => x !== id) : cur.concat(id); ui.sel = ids.length ? { t: 'cards', ids } : null; render(); return; }          // tap several cards, then one castle
    const s = ui.s;
    if (s && s.step === 'flag' && actorNow() === viewer() && hex) { const cn = E.hexCastle[hex.dataset.hex]; if (cn) act({ type: 'flag', castle: cn }); return; }
    if (hex || unit) { tapHex((unit || hex).dataset.hex, unit && unit.dataset.unit); }
  });

  if (typeof window !== 'undefined') window.WAR = { ui, render, newGame };
  return {
    ui, render,
    // the engine's game, a fresh copy after every move; a game from elsewhere (Continue, Undo, online play) is shown as Continue showed it
    setGame(x, fresh) {
      ui.s = x.g; ui.mode = x.mode; ui.human = x.human; ui.screen = 'game'; E.use(ui.s);
      if (fresh) { clearTimeout(ui.timer); const s = ui.s; ui.retreating = false; ui.dsel = []; ui.psel = []; ui.sel = null; ui.seen = null; ui.menu = false; ui.help = false; ui.revN = s.revealN || 0; ui.outN = (s.outcomes || []).length; ui.announced = s.battle ? battleKey(s) : null; ui.bsel = null; ui.idol = null; ui.bpow = null; ui.sheet = null; ui.askResolve = false; }
    },
    // a new game: as v1's newGame set up its screen
    started() { ui.sel = null; ui.help = false; ui.menu = false; ui.revN = 0; ui.outN = 0; ui.announced = null; ui.bsel = null; ui.idol = null; ui.sheet = null; ui.askResolve = false; ui.tokPos = {}; ui.unitN = {}; ui.capOwn = {}; ui.animOK = false; ui.retreating = false; ui.dsel = []; ui.seen = null; },
    // the main menu, or choosing sides for a New Game
    front(screen) { clearTimeout(ui.timer); ui.s = null; ui.menu = false; ui.help = false; ui.sheet = null; ui.pick = null; if (/^pick:/.test(screen || '')) startPick(screen.slice(5)); else { ui.screen = 'home'; render(); } },
    stop() { clearTimeout(ui.timer); },
  };
};
