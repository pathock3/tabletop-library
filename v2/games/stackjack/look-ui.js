/* Stackjack: the v1 screens (games/stackjack/index.html, its "ui" script), made by v2/tools/v1look.js with the changes in
   look-ui.patches.json. Do not edit by hand: change the patch list and run the tool. */

// ---- THE SCREENS ----
const StackjackV1UI = (HOST) => {
  const D = GAME_DATA, E = Engine, DEF = E.DEF, app = HOST.app();
  const SAVE = HOST.ns + 'save', TIPS = HOST.ns + 'tips';
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fromLibrary = () => { let came = /[?&]from=library\b/.test(location.search); try { if (came) sessionStorage.setItem('tabletop-library-from', '1'); else { const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}; if (nav.type === 'navigate') sessionStorage.removeItem('tabletop-library-from'); else came = sessionStorage.getItem('tabletop-library-from') === '1'; } } catch (e) { /* no storage */ } return /^https?:$/.test(location.protocol) && came; };
  const libraryLink = () => (D.library && fromLibrary() ? `<a class="libback" href="${esc(D.library.href)}"><span aria-hidden="true">‹</span> ${esc(D.library.name)}</a>` : '');
  const buildStamp = () => { const m = document.querySelector('meta[name=build]'); const t = m ? m.content : ''; return /^__/.test(t) ? 'local file' : t; };
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* fine */ } }, del: k => { try { localStorage.removeItem(k); } catch (e) { /* fine */ } } };
  /* the game's old name is in its old storage keys: bring a saved game and the seen tips over */
  const PTS = ['#e8c14a', '#58b6f0', '#e8744c', '#7ad08a', '#b48cf0', '#f08ab4'];

  const ui = { screen: 'home', setup: null, s: null, shown: null, sheet: null, deckOf: null, log: false, help: false, menu: false, settings: false, confirmNew: false, tipsReset: false, timer: null, due: {}, chipPos: {}, tip: null, tipQ: [], skip: false, pick: null, lastLen: 0 };
  /* a new game is always you against one Easy, one Medium and one Hard computer player */
  const QUICK_SEATS = () => [{ name: 'You', kind: 'human' }, { name: 'Easy', kind: 'ai', level: 'easy' }, { name: 'Medium', kind: 'ai', level: 'medium' }, { name: 'Hard', kind: 'ai', level: 'hard' }];
  const dims = () => { const W = innerWidth, H = innerHeight, land = W > H * 1.05, u = land ? Math.min(W / 1180, H / 820) : Math.min(W / 820, H / 1180); return { W, H, land, u: Math.max(.55, Math.min(u, 1.7)) }; };
  /* the widest a card can be so that n cards fit in a w x h box (a card is 1.42 times as tall as it is wide) */
  const fitW = (n, w, h, max) => Math.max(34, Math.floor(Math.min(max, (w - 8) / Math.max(n, 1) - 8, (h - 6) / 1.42)));
  const seen = () => { try { return JSON.parse(store.get(TIPS)) || {}; } catch (e) { return {}; } };
  /* a game saved by an older version (v1: hidden cards and turns) cannot be carried on */
  const hasSave = () => HOST.saved();
  const save = () => {};

  // ---------- who is looking ----------
  const humans = s => s.pl.map((p, i) => i).filter(i => s.pl[i].kind === 'human');
  const multi = s => humans(s).length > 1;
  // the player whose private information may be on the screen right now (null: nobody's)
  function viewer(s) {
    const hs = humans(s); if (!hs.length) return null;
    if (hs.length === 1) return hs[0];
    return ui.shown;
  }
  const needHandoff = s => { const pd = s.pending; if (!multi(s) || !pd || pd.who == null) return false; return s.pl[pd.who].kind === 'human' && ui.shown !== pd.who; };

  // ---------- drawing cards ----------
  const valText = (c) => { const v = DEF[c.id].val; return v.kind === 'fixed' ? String(v.v) : v.kind === 'flex' ? v.opts.join('/') : v.kind === 'range' ? v.min + '–' + v.max : v.kind === 'ringer' ? '1/←' : '#'; };
  function faceHTML(c, o) {
    o = o || {}; const d = DEF[c.id], col = '#59616e', ab = d.text, start = d.cat === 'Number card';          // one neutral style for every card
    const long = ab.length > 70 ? ' tiny' : ab.length > 40 ? ' sm' : '';
    return `<div class="card ${o.big ? 'lg' : ''} ${start ? 'start' : ''} ${o.cls || ''}" style="--cc:${col}" ${o.attr || ''}>${start ? `<span class="cn tl">${esc(o.val !== undefined ? o.val : valText(c))}</span><span class="cn br">${esc(o.val !== undefined ? o.val : valText(c))}</span>` : ''}<div class="cval ${String(o.val !== undefined ? o.val : valText(c)).length > 3 ? 'wide' : ''}">${esc(o.val !== undefined ? o.val : valText(c))}</div>${start ? '' : `<div class="cname ${d.name.length > 11 ? 'x1' : ''}">${esc(d.name)}</div>`}${o.big && ab ? `<div class="cab${long}">${esc(ab)}</div>` : ''}${o.tag ? `<div class="ctag">${esc(o.tag)}</div>` : ''}</div>`;
  }
  const backHTML = (o) => `<div class="card back ${o && o.cls || ''}" ${o && o.attr || ''}><div class="cback">${o && o.tag ? `<span>${esc(o.tag)}</span>` : '<em>S</em>'}</div></div>`;

  const humanOpts = (s, v) => { const me = v === null ? humans(s)[0] : v; if (me === undefined || !s.pl[me] || s.pl[me].kind !== 'human' || !E.isOpen(s) || s.pl[me].status !== 'active' || s.pl[me].locked || s.active !== me) return null; return { me, opts: E.turnOptions(s, me) }; };
  // one player's line: every card is face up for everyone
  function lineHTML(s, p, viewerIdx, big) {
    const pl = s.pl[p], vals = E.lineValuesFor(s, p, null), ho = humanOpts(s, viewerIdx), usableUs = ho && ho.me === p ? new Set(ho.opts.map(o => o.u).filter(Boolean)) : new Set();
    return pl.line.map((e, i) => {
      const m = s.mod[e.c.u] || {}, sideways = m.side ? 'side' : '', glow = usableUs.has(e.c.u) ? ' glow' : '';
      const attr = `data-act="card" data-u="${e.c.u}" data-p="${p}" data-key="c${e.c.u}"`;
      const shown = m.chosen != null ? vals[i] : (DEF[e.c.id].val.kind === 'fixed' || DEF[e.c.id].val.kind === 'headcount' ? vals[i] : valText(e.c));
      const adj = (m.fd || m.half) ? ` (${vals[i]})` : '';
      return faceHTML(e.c, { big, cls: `${sideways}${glow}`, attr, val: shown + (m.chosen == null && adj ? adj : '') });
    }).join('');
  }
  /* a player's score is public: the total their chip sits on */
  function totalText(s, p) {
    const pl = s.pl[p]; if (pl.status === 'busted') return 'BUST';
    const b = E.bestTotal(s, p); return b === null ? 'BUST' : String(b);
  }
  function badges(s, p) {
    const pl = s.pl[p], b = [];
    if (pl.status === 'busted') b.push('Busted'); else if (pl.getaway !== null) b.push('Getaway 17'); else if (pl.locked) b.push('Locked in');
    return b.map(x => `<i class="bdg ${x === 'Busted' ? 'bad' : ''}">${esc(x)}</i>`).join('');
  }
  function panelHTML(s, p, viewerIdx, big, targetOpt, cw) {
    const pl = s.pl[p], isT = targetOpt;
    const load = pl.load ? `<span class="load" aria-label="${pl.load} Load">${Array.from({ length: Math.min(pl.load, 5) }, () => '<i></i>').join('')}<b>${pl.load}</b> Load</span>` : '';
    return `<section class="pnl ${big ? 'me' : ''} ${pl.status === 'busted' ? 'busted' : ''} ${isT ? 'tgt' : ''} ${E.isOpen(s) && s.active === p && pl.status === 'active' && !pl.locked ? 'turn' : ''}" data-act="${isT ? 'target' : 'deck'}" data-p="${p}" style="--pc:${PTS[p % 6]}">
      <div class="phead"><b>${esc(pl.name)}</b><span class="pts">${pl.pts} / ${s.winAt}</span>${badges(s, p)}<span class="tot">${esc(totalText(s, p, viewerIdx))}</span></div>
      <div class="pbody" style="--cw:${cw || 54}px"><div class="pile" data-pile="${p}" aria-label="${pl.deck.length} cards in the deck"><i></i><i></i><i></i><b>${pl.deck.length}</b></div><div class="line ${big ? 'bigline' : ''}">${lineHTML(s, p, viewerIdx, big)}${load}</div></div>${pl.status === 'busted' ? '<div class="stamp">BUST</div>' : ''}</section>`;
  }

  // ---------- screens ----------
  const newBtn = (cls) => `<button class="big ${cls || ''} ${ui.confirmNew ? 'warn' : ''}" data-act="newgame">${ui.confirmNew ? 'Tap again to erase your current game' : 'New Game'}</button>`;
  /* the main menu: a table with a fan of cards, a stack of chips and a die under a spotlight */
  const chipHTML = (c, cls) => `<span class="pchip ${cls || ''}" style="--c:${c}"></span>`;
  function homeHTML() {
    const fan = [['five', -26], ['four', -13], ['three', 0], ['two', 13], ['five', 26]].map(([id, r], k) => `<div class="fc" style="--r:${r}deg;--k:${k}">${faceHTML({ id }, {})}</div>`).join('');
    const stack = (n, c) => Array.from({ length: n }, () => chipHTML(c)).join('');
    return `<div class="screen home">${libraryLink()}<div class="spot"></div>
      <div class="fan">${fan}</div>
      <div class="chipstack l">${stack(6, '#c8321a')}${stack(3, '#1f6fc0')}</div><div class="chipstack r">${stack(5, '#1c1c24')}${stack(4, '#e0a82e')}</div>
      <div class="hero"><h1>Stackjack</h1><p class="tag">${esc(D.tagline)}</p></div>
      <div class="menu">${hasSave() ? '<button class="big gold" data-act="continue">Continue</button>' : ''}${newBtn(hasSave() ? '' : 'gold')}<button class="big" data-act="help">How to Play</button><button class="big" data-act="settings">Settings</button></div>
      <p class="ver">By Patrick Blim-Hockberger · Version ${esc(buildStamp())}</p></div>`;
  }
  function gameHTML() {
    const s = ui.s, v = viewer(s), pd = s.pending;
    if (s.phase === 'over') return overHTML(s);
    if (needHandoff(s)) return handoffHTML(s);
    const me = v === null ? humans(s)[0] : v;
    const meIdx = me === undefined ? 0 : me, isMe = pd && pd.who === meIdx && s.pl[meIdx] && s.pl[meIdx].kind === 'human';
    const targetSet = pd && isMeFor(s, pd, v) && pd.kind === 'target' ? new Set(pd.opts.map(o => o.p)) : new Set();
    const order = s.pl.map((p, i) => i).filter(i => i !== meIdx).sort((a, b) => s.part.includes(b) - s.part.includes(a));
    const body = s.phase === 'draft' ? draftHTML(s, v, meIdx) : (s.phase === 'results' ? '' : tableHTML(s, v, meIdx, order, targetSet));
    return `<div class="screen game"><div class="topbar"><span class="rnd">${s.tiebreak ? 'Tiebreak round' : 'Round ' + s.round} · Land on ${s.winAt} points</span><button class="chip" data-act="menu" aria-label="Menu">☰ Menu</button></div>${body}${s.phase === 'results' ? resultsHTML(s) : ''}${sheetHTML(s, v, meIdx)}${ui.log ? logHTML(s) : ''}</div>`;
  }
  const isMeFor = (s, pd, v) => pd.who != null && s.pl[pd.who].kind === 'human' && (v === pd.who || (humans(s).length === 1));
  /* how big the cards are so that the table fills the screen: opponents on top, you below */
  function tableSizes(s, nOpp, me, occ) {
    const d = dims(), top = Math.round(56 * d.u) + 8, status = Math.round(50 * d.u), pad = 28, lb = Math.round((26 + 40 * (occ || 1)) * d.u) + 10, body = d.H - top - status - pad - lb;
    const cols = Math.max(1, Math.min(nOpp, d.land ? 3 : 2)), rows = Math.max(1, Math.ceil(nOpp / cols)), oppH = Math.round(body * (d.land ? .4 : .36));
    const head = Math.round(40 * d.u) + 14, colW = (d.W - 28 - (cols - 1) * 8) / cols - 24 - Math.round(56 * d.u), nO = Math.max(4, ...s.pl.map((p, i) => i === me ? 0 : p.line.length));
    const oppCw = fitW(nO, colW, oppH / rows - head - 8, Math.round(190 * d.u));
    const actW = d.land ? Math.round(210 * d.u) + 12 : 0, meH = body - oppH - (d.land ? 0 : Math.round(90 * d.u)) - 8, meW = d.W - 28 - actW - 28 - Math.round(92 * d.u);
    const meCw = fitW(Math.max(4, s.pl[me] ? s.pl[me].line.length : 4), meW, meH - head - 12, Math.round(300 * d.u));
    return { cols, oppH, oppCw, meCw };
  }
  /* the leaderboard: a space for every total, a chip for every player; chips on one space line up with the first to arrive at the top (and a "1st" badge) */
  function lbCols(s) {
    const cols = {}; for (let t = 1; t <= 21; t++) cols[t] = []; cols.bust = [];
    for (const i of s.part) { const pl = s.pl[i]; if (pl.status === 'busted') { cols.bust.push(i); continue; } const b = E.bestTotal(s, i); if (b === null) cols.bust.push(i); else cols[Math.max(1, Math.min(21, b))].push(i); }
    for (const k of Object.keys(cols)) cols[k].sort((a, b) => (s.pl[a].arrivedAt == null ? 1e9 : s.pl[a].arrivedAt) - (s.pl[b].arrivedAt == null ? 1e9 : s.pl[b].arrivedAt));
    return cols;
  }
  function lbHTML(s, me) {
    const cols = lbCols(s);
    const cell = (k, label) => `<div class="lbc ${k === 21 ? 'top' : ''} ${k === 'bust' ? 'bust' : ''}"><div class="lbn">${label}</div>${cols[k].map((i, n, arr) => `<span class="lbchip ${i === me ? 'me' : ''}" data-p="${i}" style="--pc:${PTS[i % 6]}" title="${esc(s.pl[i].name)}"><b>${esc(s.pl[i].name.slice(0, 1))}</b>${arr.length > 1 && n === 0 ? '<i class="first">1st</i>' : ''}</span>`).join('')}</div>`;
    return `<div class="lb" style="--rows:${Math.max(1, ...Object.values(cols).map(c => c.length))}">${Array.from({ length: 21 }, (_, k) => cell(k + 1, k + 1)).join('')}${cell('bust', 'BUST')}</div>`;
  }
  function tableHTML(s, v, me, order, targetSet) {
    const pd = s.pending, ho = humanOpts(s, v), z = tableSizes(s, order.length, me, Math.max(1, ...Object.values(lbCols(s)).map(c => c.length)));
    const opp = order.map(i => panelHTML(s, i, v, false, targetSet.has(i), z.oppCw)).join('');
    const mp = s.pl[me], pdMine = pd && isMeFor(s, pd, v);
    const turnOf = E.isOpen(s) && s.pl[s.active] && s.active !== me ? esc(s.pl[s.active].name) + "'s turn…" : '';
    const msg = ho ? 'Your turn: hit, or pass to lock in your score.' : (mp && mp.status === 'busted' ? 'You busted.' + (turnOf ? ' ' + turnOf : '') : (mp && mp.locked ? 'Your score is locked in. ' + (turnOf || 'Waiting for the others…') : (pd && pd.who != null && !pdMine ? esc(s.pl[pd.who].name) + ' is deciding…' : turnOf)));
    return `${lbHTML(s, me)}<div class="opps" style="--cols:${z.cols};--oppH:${z.oppH}px">${opp}</div><div class="status">${msg}<small>${esc(lastLog(s))}</small></div><div class="merow">${panelHTML(s, me, v, true, targetSet.has(me), z.meCw)}${actionBar(s, ho)}</div>`;
  }
  const lastLog = s => (s.log.length ? s.log[s.log.length - 1].t : '');
  function actionBar(s, ho) {
    if (!ho) return '<div class="actions"></div>';
    const o = id => ho.opts.find(x => x.id === id);
    return `<div class="actions">${o('hit') ? '<button class="act hit" data-act="act" data-v="hit">Hit</button>' : ''}<button class="act pass" data-act="act" data-v="pass">Pass</button>${o('double') ? '<button class="act dd" data-act="act" data-v="double">Double Down</button>' : ''}</div>`;
  }
  function handoffHTML(s) { const w = s.pending.who; return `<div class="screen cover"><div class="hero"><div class="suits">21</div><h1 style="color:${PTS[w % 6]}">${esc(s.pl[w].name)}</h1><p class="tag">Pass the device to ${esc(s.pl[w].name)}.</p></div><button class="big gold" data-act="handoff" data-v="${w}">I'm ${esc(s.pl[w].name)}. Tap when ready</button></div>`; }

  // a sheet for the pending decision, a tapped card or a deck list
  function mini(c) { return faceHTML(c, {}); }
  function sheetHTML(s, v, me) {
    const pd = s.pending;
    let h = '';
    if (ui.deckOf !== null && (ui.deckOf === me || s.showAll)) {
      const counts = {}; E.deckList(s, ui.deckOf).forEach(id => { counts[id] = (counts[id] || 0) + 1; });
      const ids = Object.keys(counts).sort((a, b) => (DEF[a].cat === 'Number card') - (DEF[b].cat === 'Number card') || DEF[a].name.localeCompare(DEF[b].name));
      return `<div class="sheet" data-act="closesheet"><div class="sheetin" data-act="none"><h3>${esc(s.pl[ui.deckOf].name)}'s deck (${E.deckList(s, ui.deckOf).length} cards)</h3><div class="decklist">${ids.map(id => `<div class="drow"><b>${esc(DEF[id].name)}</b>${counts[id] > 1 ? ' ×' + counts[id] : ''}<small>${esc(DEF[id].val.kind === 'fixed' ? DEF[id].val.v : valText({ id }))} · ${esc(DEF[id].text || DEF[id].cat)}</small></div>`).join('')}</div><button class="big" data-act="closesheet">Close</button></div></div>`;
    }
    if (ui.sheet !== null) {
      const c = s.cards[ui.sheet]; if (c) {
        const d = DEF[c.id], where = s.pl.findIndex(p => p.line.some(e => e.c.u === c.u)), ent = where >= 0 ? s.pl[where].line.find(e => e.c.u === c.u) : null;
        const hop = humanOpts(s, v), useOpt = hop && where === hop.me ? hop.opts.find(o => o.u === c.u) : null, flip = null;
        return `<div class="sheet" data-act="closesheet"><div class="sheetin" data-act="none">${faceHTML(c, { big: true, cls: 'zoom' })}<h3>${esc(d.name)}</h3><p><b>${esc(d.cat)}</b> · value ${esc(valText(c))}${ent ? ' · in ' + esc(s.pl[where].name) + "'s line" : ''}${c.o >= 0 && c.o !== where ? ' · owned by ' + esc(s.pl[c.o].name) : ''}</p><p>${esc(d.text || 'No ability.')}</p>${useOpt ? `<button class="big gold" data-act="act" data-v="${esc(useOpt.id)}">Use ${esc(d.name)}</button>` : ''}<button class="big ghost" data-act="closesheet">Close</button></div></div>`;
      }
    }
    if (!pd || pd.kind === 'results' || !isMeFor(s, pd, v)) return h;
    if (pd.kind === 'target') return `<div class="sheet bottom"><div class="sheetin"><h3>${esc(pd.prompt)}</h3><div class="opts2">${pd.opts.map(o => `<button class="big" data-act="ans" data-v="${esc(o.id)}"><span class="sdot" style="background:${PTS[o.p % 6]}"></span> ${esc(o.label)}</button>`).join('')}</div></div></div>`;
    if (pd.kind === 'pick') return '';
    const show = (pd.show || []).map(u => s.cards[u]).filter(Boolean);
    if (pd.kind === 'card') return `<div class="sheet"><div class="sheetin"><h3>${esc(pd.prompt)}</h3><div class="pickrow">${pd.opts.map(o => { const c = s.cards[o.u]; const i = s.pl.findIndex(p => p.line.some(e => e.c.u === o.u)); const e = i >= 0 ? s.pl[i].line.find(x => x.c.u === o.u) : null; return `<button class="pickc" data-act="ans" data-v="${esc(o.id)}">${e && e.down ? faceHTML(c, { tag: 'hidden' }) : faceHTML(c, {})}</button>`; }).join('')}</div></div></div>`;
    return `<div class="sheet"><div class="sheetin"><h3>${esc(pd.prompt)}</h3>${show.length ? `<div class="pickrow showrow">${pd.showLabel ? `<small>${esc(pd.showLabel)}</small>` : ''}${show.map(c => mini(c)).join('')}</div>` : ''}<div class="opts2">${pd.opts.map(o => `<button class="big ${pd.kind === 'window' && o.id === 'decline' ? 'ghost' : ''}" data-act="ans" data-v="${esc(o.id)}">${esc(o.label)}</button>`).join('')}</div></div></div>`;
  }
  const scoreHTML = (s, who) => `<div class="score">${s.pl.map((p, i) => `<div class="sc ${who === i ? 'now' : ''}" style="--pc:${PTS[i % 6]}">${esc(p.name)}<small>${p.pts} / ${s.winAt} points</small><div class="bar"><i style="width:${Math.min(100, Math.round(p.pts / s.winAt * 100))}%"></i></div></div>`).join('')}</div>`;
  function draftHTML(s, v, me) {
    const dr = s.draft, pd = s.pending, mine = pd && pd.kind === 'pick' && isMeFor(s, pd, v);
    const who = dr && dr.k < dr.order.length ? dr.order[dr.k] : null;
    const picks = dr ? dr.picks.map(x => `<span class="pk">${esc(s.pl[x.p].name)}: ${esc(DEF[s.cards[x.u].id].name)}</span>`).join('') : '';
    const d = dims(), n = Math.max(1, s.market.length), W = d.W - 36, Hh = d.H - Math.round(56 * d.u) - 8 - Math.round(64 * d.u) - Math.round(84 * d.u) - Math.round(58 * d.u) - 44;
    let cw = 40; for (let c = 1; c <= n; c++) { const rows = Math.ceil(n / c); cw = Math.max(cw, Math.floor(Math.min((W - (c - 1) * 14) / c - 8, (Hh - (rows - 1) * 14) / rows / 1.42 - 6, 320))); }
    return `<div class="draft">${scoreHTML(s, who)}<h2>Draft wildcards</h2><p class="dsub">${who != null ? (mine ? 'Pick a wildcard! Tap a card.' : esc(s.pl[who].name) + ' is picking…') : ''} Row ${dr && dr.row || 1} of ${D.rules.picksPerPlayer}: one pick each, fewest points first${dr && dr.tie ? ' (ties broken at random)' : ''}.</p>
      <div class="market" style="--cw:${cw}px">${s.market.map(c => `<button class="mk ${mine ? 'canpick' : ''}" data-act="${mine ? 'ans' : 'card'}" data-v="c${c.u}" data-u="${c.u}" data-p="-1">${faceHTML(c, { big: true })}</button>`).join('')}</div>
      <div class="dfoot"><button class="chip" data-act="deck" data-p="${me}">Your deck</button>${picks}</div></div>`;
  }
  /* the totals as spaces on a track: chips that share a space line up in the order they arrived, the first one in front with a "1st" badge */
  function trackHTML(s, r) {
    const live = r.rows.filter(x => !x.busted), spaces = [...new Set(live.map(x => x.total))].sort((a, b) => b - a);
    if (!spaces.length) return '';
    return `<div class="track">${spaces.map(t => { const here = live.filter(x => x.total === t).sort((a, b) => (a.arrived == null ? 1e9 : a.arrived) - (b.arrived == null ? 1e9 : b.arrived)); return `<div class="space"><div class="stack">${here.slice().reverse().map((x, k, arr) => `<span class="chp" style="--pc:${PTS[x.p % 6]};z-index:${k + 1}" title="${esc(s.pl[x.p].name)}"><b>${esc(s.pl[x.p].name.slice(0, 2))}</b>${here.length > 1 && k === arr.length - 1 ? '<i class="first">1st</i>' : ''}</span>`).join('')}</div><div class="sn">${t}</div></div>`; }).join('')}</div><p class="tiehint">Tied totals? Whoever got there first wins the tie.</p>`;
  }
  function resultsHTML(s) {
    const r = s.result, sk = ui.skip ? ' skip' : ''; if (!r) return '';
    const rows = r.rows.slice().sort((a, b) => (b.pts - a.pts) || ((a.place || 99) - (b.place || 99)));
    const live = r.rows.filter(x => !x.busted), shared = live.some((x, k) => live.some((y, m) => m !== k && y.total === x.total));
    return `<div class="results${sk}"><h2>${s.tiebreak ? 'Tiebreak round' : 'Round ' + r.round} results</h2>${trackHTML(s, r)}<div class="rrows">${rows.map((x, k) => `<div class="rrow ${x.busted ? 'bad' : ''}" style="--d:${.5 + k * .6}s;--pc:${PTS[x.p % 6]}"><div class="rtop"><b>${esc(s.pl[x.p].name)}</b><span class="rt">${x.busted ? 'BUST' : x.total}</span><span class="rp">${x.busted ? 'last place' : 'place ' + x.place} · +${x.pts}${x.over ? ' (+' + x.over + ' would pass ' + s.winAt + ')' : ''}</span></div><div class="rline">${x.line.map(l => { const c = s.cards[l.u]; return faceHTML(c, { cls: 'flipin', val: valText(c) }); }).join('')}${x.load ? `<span class="load"><b>${x.load}</b> Load</span>` : ''}</div></div>`).join('')}</div>
      ${scoreHTML(s, null)}
      <div class="ractions"><button class="chip" data-act="skip">Skip</button><button class="big gold" data-act="ans" data-v="continue">${s.tiebreak ? 'Continue' : Math.max(...s.pl.map(p => p.pts)) >= s.winAt ? 'Finish' : 'Continue to the draft'}</button></div></div>`;
  }
  function overHTML(s) {
    const order = s.pl.map((p, i) => i).sort((a, b) => s.pl[b].pts - s.pl[a].pts);
    const hist = s.history;
    return `<div class="screen over">${libraryLink()}<div class="hero"><div class="suits">21</div><h1>${esc(s.pl[s.winner].name)} wins!</h1></div>
      <div class="final">${order.map((i, k) => `<div class="frow"><b>${k + 1}. ${esc(s.pl[i].name)}</b><span>${s.pl[i].pts} / ${s.winAt} pts</span></div>`).join('')}</div>
      <table class="hist"><tr><th></th>${hist.map(h => `<th>R${h.round}${h.tiebreak ? 'T' : ''}</th>`).join('')}</tr>${order.map(i => `<tr><td>${esc(s.pl[i].name)}</td>${hist.map(h => `<td>${h.pts[i] != null ? h.pts[i] : '–'}</td>`).join('')}</tr>`).join('')}</table>
      <button class="big gold" data-act="newgame">Play again</button><button class="big ghost" data-act="home">Main Menu</button></div>`;
  }
  const logHTML = s => `<div class="sheet" data-act="log"><div class="sheetin logsheet" data-act="none"><h3>Log</h3><div class="logbody">${s.log.slice(-60).reverse().map(l => `<div class="ll">${esc(l.t)}</div>`).join('')}</div><button class="big" data-act="log">Close</button></div></div>`;
  const sheetBox = inner => `<div class="sheet" data-act="none"><div class="sheetin">${inner}</div></div>`;
  const stepVis = i => {
    const f = id => faceHTML({ id }, {});
    if (i === 0) return `${f('five')}<span class="eq">+</span>${f('four')}<span class="eq">+</span>${f('five')}<span class="eq">+</span>${f('three')}<span class="eq">+</span>${f('three')}<span class="eq">= 20</span><span class="eq">+</span>${f('four')}<span class="eq" style="color:#ff7a5a">= 24 BUST</span>`;
    if (i === 1) return `<div class="who">You<span class="pillbtn h">Hit</span></div><div class="who">Ava<span class="pillbtn p">Pass</span></div><div class="who">Ben<span class="pillbtn p">Pass</span></div><span class="eq">→ in turn</span>`;
    const t = D.rules.POINTS_BY_PLACE[3];
    return `<span class="tbl">3 players: 1st <b>${t[0]}</b> · 2nd <b>${t[1]}</b> · 3rd <b>${t[2]}</b></span>${f('hi-lo')}${f('squeeze')}<span class="tbl"><b>14 / ${D.rules.WIN_POINTS}</b> points</span>`;
  };
  const helpHTML = () => `<div class="sheet" data-act="none"><div class="sheetin wide-sheet"><h2>How to Play</h2><div class="steps">${D.texts.steps.map((st, i) => `<div class="step"><div class="num">${i + 1}</div><div><h3>${esc(st.title)}</h3><p>${esc(st.text)}</p></div><div class="vis">${stepVis(i)}</div></div>`).join('')}</div><button class="big gold" data-act="closehelp">Got it</button></div></div>`;
  const menuHTML = () => sheetBox(`<h2>Menu</h2><button class="big gold" data-act="closemenu">Back to the game</button><button class="big" data-act="help">How to Play</button><button class="big" data-act="engine">Undo, online play and more</button><button class="big" data-act="log">Log</button><button class="big" data-act="settings">Settings</button><button class="big ghost" data-act="home">Main Menu</button>`);
  const settingsHTML = () => sheetBox(`<h2>Settings</h2><button class="big" data-act="resettips">${ui.tipsReset ? 'Tips reset ✓ They will show again' : 'Reset tips'}</button><p>Show every first-time tip again, as if it were your first game.</p><button class="big gold" data-act="closesettings">Done</button>`);
  const tipHTML = () => { const t = D.texts.tips[ui.tip]; return t ? sheetBox(`<h2>${esc(t[0])}</h2><p>${esc(t[1])}</p><button class="big gold" data-act="tipok">Got it</button>`) : ''; };

  // ---------- first-time tips: each once, the first time it comes up (the game waits while one is open) ----------
  function tipCheck() {
    const s = ui.s; if (!s || ui.tip || ui.menu || ui.settings || ui.help || ui.screen !== 'game' || humans(s).length === 0) return;
    const sn = seen(), pd = s.pending, v = viewer(s), want = [];
    const add = k => { if (!sn[k] && !ui.tipQ.includes(k)) want.push(k); };
    if (s.phase === 'play') { add('welcome'); }
    if (humanOpts(s, v)) add('turn');
    if (v !== null && s.pl[v] && s.pl[v].load > 0) add('load');
    if (pd && pd.kind === 'window' && isMeFor(s, pd, v)) add('window');
    if (v !== null && s.pl[v] && s.pl[v].status === 'busted') add('bust');
    if (s.phase === 'results') { add('reveal'); if (s.result && s.result.rows.some((x, k, a) => !x.busted && a.some((y, m) => m !== k && !y.busted && y.total === x.total))) add('tied'); }
    if (s.phase === 'draft') add('draft');
    ui.tipQ.push(...want);
    if (ui.tipQ.length) { ui.tip = ui.tipQ.shift(); const x = seen(); x[ui.tip] = 1; store.set(TIPS, JSON.stringify(x)); }
  }

  // ---------- running the game ----------
  function newGame(opts) {
    opts = opts || {};
    const seed = opts.seed != null ? opts.seed : (Math.random() * 2 ** 31) | 0;
    if (HOST.start({ seats: opts.seats || QUICK_SEATS(), quick: opts.quick, friendly: opts.friendly, showAll: opts.showAll }, seed) !== 'here') return;
    ui.shown = null; ui.sheet = null; ui.deckOf = null; ui.skip = false; ui.screen = 'game'; ui.menu = false; ui.help = false; ui.settings = false; ui.confirmNew = false; ui.tip = null; ui.tipQ = []; save(); render();
  }
  function answerNow(id) { const r = HOST.answer(id); if (r.ok) { ui.sheet = null; ui.skip = false; save(); } render(); }

  function render() {
    clearTimeout(ui.timer);
    let h;
    if (ui.screen === 'game' && ui.s) { tipCheck(); h = gameHTML(); }
    else h = homeHTML();
    app.style.setProperty('--u', dims().u.toFixed(3));
    const was = typeof TL !== 'undefined' && TL.motion ? TL.motion.snap(app) : null;
    app.innerHTML = h + (ui.menu && ui.screen === 'game' ? menuHTML() : '') + (ui.settings ? settingsHTML() : '') + (ui.help ? helpHTML() : '') + (ui.tip ? tipHTML() : '');
    if (was) TL.motion.play(app, was, { from: el => app.querySelector('.pile[data-pile="' + el.dataset.p + '"]'), ms: 420 });
    animateChips(); drive();
  }
  /* a chip that moves slides to its new space instead of jumping */
  function animateChips() {
    const next = {};
    app.querySelectorAll('.lbchip').forEach(el => {
      const p = el.dataset.p, r = el.getBoundingClientRect(); next[p] = { x: r.left, y: r.top };
      const o = ui.chipPos[p]; if (o && el.animate && (Math.abs(o.x - r.left) > 2 || Math.abs(o.y - r.top) > 2)) el.animate([{ transform: `translate(${o.x - r.left}px, ${o.y - r.top}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' });
    });
    ui.chipPos = next;
  }
  function drive() {
    const s = ui.s; if (ui.screen !== 'game' || !s || s.phase === 'over' || ui.menu || ui.help || ui.tip || ui.settings || !HOST.drives()) { ui.due = {}; return; }
    const pd = s.pending;
    if (!pd) {                              // turns go around the table: a computer player decides at once on its turn
      const open = E.openPlayers(s); if (!open || !open.length) return;
      const p = open[0]; if (s.pl[p].kind !== 'ai') return;
      ui.timer = setTimeout(() => { if (ui.s !== s || s.pending || !E.isOpen(s) || s.active !== p) return; const id = AI.answer(s, p); if (id) HOST.act(p, id); save(); render(); }, D.rules.aiTurnMs * (humans(s).length ? 1 : .35));
      return;
    }
    if (pd.kind === 'results') { if (humans(s).length === 0) ui.timer = setTimeout(() => answerNow('continue'), 3500); return; }
    if (pd.who == null) return;
    const pl = s.pl[pd.who];
    if (pl.kind === 'human') return;
    const delay = pd.kind === 'ack' ? 250 : D.rules.passDelayMs * (humans(s).length ? 1 : .35);
    ui.timer = setTimeout(() => { if (ui.s !== s || s.pending !== pd) return; const id = AI.answer(s, pd.who); const r = HOST.answer(id); if (!r.ok) console.error('AI answer refused', id, pd.prompt); save(); render(); }, delay);
  }

  app.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const a = el.dataset.act, s = ui.s; if (a === 'none') return;
    if (a !== 'newgame') ui.confirmNew = false;
    if (a === 'newgame') { if ((hasSave() || (ui.s && ui.s.phase !== 'over' && ui.screen === 'game')) && !ui.confirmNew) { ui.confirmNew = true; render(); } else newGame(); }
    else if (a === 'continue') { HOST.resume(); }
    else if (a === 'home') { ui.menu = false; ui.help = false; if (HOST.home() === 'table') return; ui.screen = 'home'; render(); }
    else if (a === 'help') { ui.help = true; render(); } else if (a === 'closehelp') { ui.help = false; render(); }
    else if (a === 'menu') { ui.menu = true; render(); } else if (a === 'engine') { ui.menu = false; render(); HOST.engineMenu(); } else if (a === 'closemenu') { ui.menu = false; render(); }
    else if (a === 'settings') { ui.settings = true; render(); } else if (a === 'closesettings') { ui.settings = false; ui.tipsReset = false; render(); }
    else if (a === 'resettips') { store.del(TIPS); ui.tipsReset = true; render(); }
    else if (a === 'tipok') { ui.tip = ui.tipQ.length ? ui.tipQ.shift() : null; if (ui.tip) { const x = seen(); x[ui.tip] = 1; store.set(TIPS, JSON.stringify(x)); } render(); }
    else if (a === 'handoff') { ui.shown = Number(el.dataset.v); render(); }
    else if (a === 'closesheet') { ui.sheet = null; ui.deckOf = null; render(); }
    else if (a === 'log') { ui.log = !ui.log; ui.menu = false; render(); }
    else if (a === 'skip') { ui.skip = true; render(); }
    else if (a === 'card') { ui.sheet = Number(el.dataset.u); render(); }
    else if (a === 'deck') { const p = Number(el.dataset.p); if (s && (p === viewer(s) || (viewer(s) === null && p === humans(s)[0]) || s.showAll)) { ui.deckOf = p; render(); } }
    else if (a === 'target') { const pd = s && s.pending; if (pd && pd.kind === 'target' && isMeFor(s, pd, viewer(s))) { const o = pd.opts.find(x => x.p === Number(el.dataset.p)); if (o) { answerNow(o.id); return; } } }
    else if (a === 'ans') { if (s && s.pending) answerNow(el.dataset.v); }
    else if (a === 'act') { const ho = s && humanOpts(s, viewer(s)); if (ho && HOST.act(ho.me, el.dataset.v).ok) { ui.sheet = null; ui.skip = false; save(); render(); } }
  });
  if (typeof window !== 'undefined') window.LB = { ui, render, newGame };
  let rz = 0; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(render); });
  return {
    ui, render,
    // the engine's game, a fresh copy after every move; a game from elsewhere (a new one, Undo, online play) clears the screen's own picks
    setGame(s, fresh) { ui.s = s; ui.screen = 'game'; if (fresh) { clearTimeout(ui.timer); ui.due = {}; ui.shown = null; ui.sheet = null; ui.deckOf = null; ui.skip = false; ui.menu = false; ui.help = false; ui.settings = false; ui.confirmNew = false; } },
    started() { ui.tip = null; ui.tipQ = []; },
    front() { clearTimeout(ui.timer); ui.due = {}; ui.screen = 'home'; ui.s = null; ui.menu = false; ui.help = false; ui.settings = false; ui.confirmNew = false; ui.tip = null; render(); },
    stop() { clearTimeout(ui.timer); ui.due = {}; },
  };
};
