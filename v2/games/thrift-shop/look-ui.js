/* Thrift Shop: the v1 screens (games/thrift-shop/index.html, its "ui" script), made by v2/tools/v1look.js with the changes in
   look-ui.patches.json. Do not edit by hand: change the patch list and run the tool. */

// Screens: menu, settings, the thrift table, build, reveal, the final standings, and the debug tools (art gallery, invite rules).
// Plays in a fixed 1180 x 820 landscape stage scaled to fit.
const ThriftShopV1UI = (HOST) => {
  const D = GAME_DATA, E = Object.assign(Object.create(Engine), { apply: (s, a) => HOST.act(a) }), B = Bots, SH = SHEET, CARDS = SH.cards, ME = 0;
  const $ = HOST.app();
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = { get(k, d) { try { const v = localStorage.getItem(HOST.ns + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(HOST.ns + k, JSON.stringify(v)); } catch (e) { /* no storage */ } } };
  const fromLibrary = () => { let came = /[?&]from=library\b/.test(location.search); try { if (came) sessionStorage.setItem('tabletop-library-from', '1'); else { const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}; if (nav.type === 'navigate') sessionStorage.removeItem('tabletop-library-from'); else came = sessionStorage.getItem('tabletop-library-from') === '1'; } } catch (e) { /* no storage */ } return /^https?:$/.test(location.protocol) && came; };
  const LIB = fromLibrary();
  const buildStamp = () => { const m = document.querySelector('meta[name=build]'), b = m ? m.content : ''; return b === '__BUILD__' ? 'local file' : b; };
  const IMP = Object.fromEntries(D.impressions.map(i => [i.id, i]));
  const TYPE_COLOR = { Head: '#8a55d0', Top: '#e0584f', Bottom: '#3f7fd0', Accessory: '#d9a21b' };
  const shade = (hex, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + 255 * k).toString(16).padStart(2, '0')).join('');
  const BACK1 = D.typeColors, BACK2 = Object.fromEntries(Object.keys(D.typeColors).map(k => [k, shade(D.typeColors[k], .22)]));
  const SLOT = Object.fromEntries(D.slots.map(s => [s.id, s]));
  const ui = { screen: 'menu', s: null, sel: [], sheet: null, paused: false, elapsed: 0, botNext: [], arrive: null, drag: false, rotateOff: false, quit: false, last: 0, galleryType: 'Head', onFigure: false, settings: E.cleanSettings(store.get('settings', {})) };
  const saveSettings = () => store.set('settings', ui.settings);
  const isSel = i => ui.sel.includes(i);

  // ---------- small pieces ----------
  const impsOf = c => D.impressions.map((im, i) => [im, c.v[i]]).filter(([, v]) => v !== 0);
  // each card picture is cropped to its own garment (measured in the browser) so it fills its frame
  const fitArt = root => (root || document).querySelectorAll('.artbox svg, .gart svg').forEach(svg => { const g = svg.querySelector('.garment'); if (!g || svg.dataset.fit) return; svg.dataset.fit = 1; try { const b = g.getBBox(), p = Math.max(b.width, b.height) * 0.07; if (b.width > 4 && b.height > 4) svg.setAttribute('viewBox', `${b.x - p} ${b.y - p} ${b.width + 2 * p} ${b.height + 2 * p}`); } catch (e) { /* not rendered yet */ } });
  const hint = t => { const st = document.getElementById('stage'); if (!st) return; const old = st.querySelector('.hint'); if (old) old.remove(); const h = document.createElement('div'); h.className = 'hint'; h.textContent = t; st.appendChild(h); setTimeout(() => h.remove(), 1500); };
  const impChips = card => impsOf(card).map(([im, v]) => `<span class="im" style="--c:${im.color}"><i>${im.icon}</i><b class="${v < 0 ? 'neg' : ''}">${v}</b></span>`).join('');
  // a hand card: stats on the left, the art on the right, the name under it (an accessory shows its ability instead of stats)
  function handCardHTML(idx, hi, o = {}) {
    const c = CARDS[idx], acc = c.type === 'Accessory';
    return `<div class="hc ${acc ? 'acc' : ''} ${o.sel ? 'sel' : ''} ${o.played ? 'played' : ''} ${o.arrive ? 'arrive' : ''} ${o.cls || ''}" style="--t:${TYPE_COLOR[c.type]}" ${hi >= 0 ? `data-hand="${hi}"` : ''} data-card="${idx}">
      <div class="hd"><em class="ty">${c.type}</em><b class="nm">${esc(c.name)}</b></div>${acc ? '' : `<div class="imps">${impChips(c)}</div>`}<div class="artbox">${Art.card(idx)}</div>
      ${acc ? `<div class="ab" style="font-size:${c.abilityText.length > 120 ? '.88em' : '.95em'}">${esc(c.abilityText)}</div>` : ''}</div>`;
  }
  function tileHTML(i, extra = '') {
    const cell = ui.s.cells[i];
    if (!cell) return `<div class="tile empty ${extra}" data-cell="${i}"></div>`;
    const ty = ui.s.cfg.typeBacks ? CARDS[cell.c].type : null, cls = `${ty ? 'typed ' : ''}${ui.settings.debug ? 'dbg ' : ''}${extra}`, attr = ty ? ` style="--tc:${BACK1[ty]};--tc2:${BACK2[ty]}" data-ic="${SLOT[ty].icon}"` : '';
    return `<div class="tile down ${cls}"${attr} data-cell="${i}">${ui.settings.debug ? `<b>${esc(CARDS[cell.c].name)}</b>` : ''}</div>`;
  }
  const inviteChips = inv => D.impressions.map(im => inv.rewards.includes(im.id) ? `<span class="ichip on" style="--c:${im.color}">${im.icon} ${im.id}</span>` : inv.penalizes.includes(im.id) ? `<span class="ichip minus" style="--c:${im.color}">− ${im.icon} ${im.id}</span>` : '').join('');
  const sandSVG = () => `<svg viewBox="0 0 40 56" width="36" height="52"><defs><clipPath id="hgT"><path d="M6 4H34L20 28Z"/></clipPath><clipPath id="hgB"><path d="M20 28L34 52H6Z"/></clipPath></defs>
    <path d="M6 4H34L20 28L34 52H6L20 28Z" fill="#ffffff14" stroke="#fff1cc" stroke-width="2.5" stroke-linejoin="round"/><rect id="sandT" x="0" y="4" width="40" height="24" fill="#f2b63a" clip-path="url(#hgT)"/><rect id="sandB" x="0" y="52" width="40" height="0" fill="#f2b63a" clip-path="url(#hgB)"/></svg>`;
  const boardRows = s => s.players.map((p, i) => `<div class="${i === ME ? 'me' : ''}"><span>${esc(p.name)}</span><b>${E.totalLikes(s, i)}</b></div>`).join('');
  const inviteCardHTML = (inv, tag) => `<div class="invitecard"><h2><small>${tag}</small>${esc(inv.name)}</h2><div class="pay">${esc(inv.payout)}</div><div class="impchips">${inviteChips(inv)}</div></div>`;
  function topBar(s, mode) {
    const inv = E.invitesOf(s), left = Math.max(0, Math.ceil(s.cfg.thriftSecs - ui.elapsed));
    return `<div class="topbar"><button class="menubtn" data-act="sheet" data-s="menu" aria-label="Menu">☰</button>${inviteCardHTML(inv[0], 'Invite A')}${inviteCardHTML(inv[1], 'Invite B')}
      ${mode === 'thrift' ? `<div class="timerbox ${left <= 10 ? 'low' : ''}" id="timerbox"><div class="rd">Round ${s.round}/${s.cfg.rounds}</div>${sandSVG()}<b id="secs">${left}</b></div>` : `<div class="timerbox"><div class="rd">Round ${s.round}/${s.cfg.rounds}</div><small>${mode === 'build' ? 'Build your look' : mode === 'swap' ? 'Key swap' : mode === 'invite' ? 'Get ready' : 'Likes'}</small></div>`}
      <div class="board" id="board">${boardRows(s)}</div></div>`;
  }

  // ---------- thrift screen ----------
  function handInner() {
    const s = ui.s, p = s.players[ME], full = E.handFull(s, p), cols = Math.max(5, s.cfg.handLimit), n = ui.sel.length;
    const cards = p.hand.map((c, i) => handCardHTML(c, i, { sel: isSel(i), arrive: ui.arrive === c })).join('');
    return `<div class="handrow ${cols >= 7 ? 'dense' : ''}" style="grid-template-columns:repeat(${cols},1fr)">${cards}</div><div class="handside"><small>Your hand</small><b>${p.hand.length}/${s.cfg.handLimit}</b>
      <button class="btn gold" data-act="putback" ${n && s.phase === 'thrift' ? '' : 'disabled'}>Put back${n ? ` (${n})` : ''}</button><small>${n ? 'Tap Put back to confirm' : full ? 'Hand full: select cards to put back' : 'Tap cards to select'}</small></div>`;
  }
  const patchHand = () => { if (ui.drag) return; const el = document.getElementById('handwrap'); if (el) { el.innerHTML = handInner(); ui.arrive = null; fitArt(el); } };
  function patchTile(i, extra) { const el = document.querySelector(`.tile[data-cell="${i}"]`); if (el) el.outerHTML = tileHTML(i, extra || ''); }
  function patchDebug() {
    const el = document.getElementById('dbg'), s = ui.s; if (!el) return;
    el.innerHTML = s.players.map((p, i) => i === ME ? '' : `<div><b>${esc(p.name)}</b>: ${p.hand.map(c => esc(CARDS[c].name)).join(', ')}</div>`).join('');
  }
  function thriftHTML() {
    const s = ui.s, inv = E.invitesOf(s), n = s.cells.length;
    const tiles = s.cells.map((_, i) => tileHTML(i)).join('');
    const panel = s.phase === 'invite' ? `<div class="invitepanel"><small style="letter-spacing:2px;font-weight:800;color:var(--dim)">ROUND ${s.round} OF ${s.cfg.rounds} · TWO INVITES, BOTH SCORE</small>
      <div class="two">${inv.map((v, k) => `<div class="one"><small>Invite ${k ? 'B' : 'A'}</small><h1>${esc(v.name)}</h1><div class="story">${esc(v.story)}</div><div class="pay">${esc(v.payout)}</div><div class="impchips">${inviteChips(v)}</div></div>`).join('')}</div>
      <div class="say" style="width:auto;padding:8px 18px">${s.cfg.startHand ? 'Look over your hand, then start' : 'Everyone starts with an empty hand. Start'} the ${s.cfg.thriftSecs}-second scramble.</div>${s.cfg.typeBacks ? `<div class="legend">${E.SLOTS.map(k => `<span style="--tc:${BACK1[k]}">${SLOT[k].icon} ${k}</span>`).join('')}<small>Card backs show the type</small></div>` : ''}<button class="btn gold" data-act="begin" style="min-width:300px">Start</button></div>` : '';
    return `${topBar(s, s.phase === 'invite' ? 'invite' : 'thrift')}<div style="position:relative;flex:1;min-height:0;display:flex"><div class="mess" id="mess" style="--cols:${D.mess.cols};grid-template-rows:repeat(${Math.ceil(n / D.mess.cols)},1fr)">${tiles}</div>${panel}</div>
      <div class="handwrap" id="handwrap">${handInner()}</div>${ui.settings.debug ? '<div class="dbgpanel" id="dbg"></div>' : ''}`;
  }

  // ---------- build screen: the figure shows the outfit as it is built ----------
  const ZONES = { Head: [14, 0, 150, 92], Top: [14, 92, 150, 124], Bottom: [14, 216, 150, 124], Accessory: [160, 140, 80, 120] };   // hit areas in the figure's 240 x 340 box
  const slotOfCard = (p, card) => E.ALLSLOTS.find(k => p.board[k] === card);
  const BONUS_LABEL = { Head: '2nd Head', Top: '2nd Top', Bottom: '2nd Bottom', Accessory: '2nd accessory' };
  // Which slot a card goes in when the player aims at `slot`: the bonus slot if the main one is taken and the bonus is open.
  function aim(p, card, slot) {
    const ty = CARDS[card].type, open = E.openBonus(p.board).has(ty);
    if (slot === ty && p.board[ty] != null && p.board[ty] !== card && open && p.board[E.BONUS[ty]] == null) return E.BONUS[ty];
    return slot;
  }
  function figureWithZones(board, interactive) {
    const sel = interactive && ui.sel.length === 1 ? CARDS[ui.s.players[ME].hand[ui.sel[0]]] : null;
    const zones = E.SLOTS.map(k => { const [x, y, w, h] = ZONES[k], target = sel && sel.type === k; return `<div class="zone ${target ? 'target' : ''}" data-slot="${k}" data-act="slot" style="left:${x / 2.4}%;top:${y / 3.4}%;width:${w / 2.4}%;height:${h / 3.4}%"><span class="lab">${k}${board[k] == null ? ' · ' + esc(SLOT[k].bare) : ''}</span></div>`; }).join('');
    return `<div class="figwrap">${Art.figure(board)}${interactive ? zones : ''}</div>`;
  }
  // The second slots that Hatbox, Safety Pins, Spare Pants Backpack and Second Handbag open: drop zones beside the totals.
  function extrasHTML(s, p) {
    const open = [...E.openBonus(p.board)]; if (!open.length) return '';
    const sel = ui.sel.length === 1 ? CARDS[p.hand[ui.sel[0]]] : null;
    return `<div class="extras">${open.map(ty => { const k = E.BONUS[ty], c = p.board[k] != null ? CARDS[p.board[k]] : null; return `<div class="zone xz ${sel && sel.type === ty ? 'target' : ''}" data-slot="${k}" data-act="slot"><span class="lab">${BONUS_LABEL[ty]}</span><b>${c ? esc(c.name) : 'Empty'}</b></div>`; }).join('')}</div>`;
  }
  // The trait picker: shown whenever a worn accessory asks the owner to choose. Always valid (the engine fills a default); tap to change.
  function pickStrip(s, p) {
    const rows = E.ACCSLOTS.filter(k => p.board[k] != null && CARDS[p.board[k]].ability && CARDS[p.board[k]].ability.pick).map(k => {
      const c = CARDS[p.board[k]], ab = c.ability, cur = p.picks[k] || [], chip = (im, i, on) => `<button class="chip ${on ? 'on' : ''}" data-act="trait" data-slot="${k}" data-i="${i}" data-imp="${im.id}" aria-label="${im.id}">${im.icon}<span>${im.id}</span></button>`;
      let body = '';
      if (ab.pick === 'pair') body = `<div class="chips">${[['Fancy', 'Wacky'], ['Cute', 'Spooky']].map((pr, i) => `<button class="chip wide ${cur.includes(pr[0]) ? 'on' : ''}" data-act="trait" data-slot="${k}" data-pair="${i}">${IMP[pr[0]].icon} ⇄ ${IMP[pr[1]].icon}<span>${pr[0]} / ${pr[1]}</span></button>`).join('')}</div>`;
      else if (ab.kind === 'mixtape') body = `<small>Add this trait…</small><div class="chips">${D.impressions.map(im => chip(im, 0, cur[0] === im.id)).join('')}</div><small>…to this one</small><div class="chips">${D.impressions.map(im => chip(im, 1, cur[1] === im.id)).join('')}</div>`;
      else body = `<div class="chips">${D.impressions.map(im => chip(im, 0, cur.includes(im.id))).join('')}</div>`;
      const ask = ab.pick === 'pair' ? 'Choose a pair to swap' : ab.pick === 2 && ab.kind !== 'mixtape' ? 'Choose two traits' : ab.kind === 'mixtape' ? 'Choose the traits' : 'Choose a trait';
      return `<div class="pick"><b>${esc(c.name)}</b><small>${ask}</small>${body}</div>`;
    }).join('');
    return rows ? `<div class="strip">${rows}</div>` : '';
  }
  function totalsPanel(s) {
    const p = s.players[ME], names = E.inviteNames(s), { totals, effects } = E.impressionTotals(p.board, E.ctxOf(s, p)), invs = E.invitesOf(s);
    const lbl = m => typeof m === 'string' ? m : Object.keys(m)[0] === 'sum' ? m.sum.join(' + ') : Object.keys(m)[0] === 'diff' ? m.diff.join(' − ') : 'lower of ' + m.min.join(' & ');
    return `<div class="totals">${D.impressions.map(im => `<div class="im" style="--c:${im.color}"><span><i>${im.icon}</i> ${im.id}</span><b class="${totals[im.id] < 0 ? 'neg' : ''}">${totals[im.id]}</b></div>`).join('')}
      ${invs.map((v, k) => { const m = SH.scoring[v.name][0].metric; return `<div class="metric">${k ? 'B' : 'A'}: ${esc(lbl(m))} <b>${E.metricValue(m, totals)}</b></div>`; }).join('')}${effects.map(f => `<div class="metric fxl">${esc(f)}</div>`).join('')}</div>`;
  }
  function buildInner() {
    const s = ui.s, p = s.players[ME], swap = s.phase === 'swap';
    const cards = p.hand.map((c, i) => handCardHTML(c, i, { sel: isSel(i), played: !!slotOfCard(p, c) })).join('');
    const used = p.mem && p.mem.swapUsed;
    const note = swap ? `<div class="swapnote"><b>🔑 Changing Room Key</b><small>${used ? 'Swapped! You can still change a trait choice.' : 'Tap a card in your hand, then the matching part of your outfit, to swap them. Or keep your outfit.'}</small></div>` : '';
    return `<div class="handrow dense" id="handrow">${cards}</div>${figureWithZones(p.board, true)}<div class="buildside">${note}${pickStrip(s, p)}${extrasHTML(s, p)}${totalsPanel(s)}<button class="btn gold" data-act="${swap ? 'keepswap' : 'done'}" style="min-height:64px;flex:none">${swap ? (used ? 'Done' : 'Keep my outfit') : 'Done'}</button></div>`;
  }
  const buildHTML = () => `${topBar(ui.s, ui.s.phase === 'swap' ? 'swap' : 'build')}<div class="build" id="build">${buildInner()}</div>`;
  const patchBuild = () => { if (ui.drag) return; const el = document.getElementById('build'); if (el) { el.innerHTML = buildInner(); fitArt(el); } };

  // ---------- reveal and final ----------
  const miniCard = (c, hit) => `<span class="mini ${hit ? 'hit' : ''}"><span class="mt">${Art.card(c)}</span><i>${esc(CARDS[c].name)}</i></span>`;
  function revealHTML() {
    const s = ui.s, R = s.results, inv = E.invitesOf(s), best = Math.max(...R.players.map(r => r.likes)), nm = i => i === ME ? 'You' : s.players[i].name;
    const notes = (R.swaps || []).map(w => `<div class="flip">🔑 <b>${esc(nm(w.seat))}</b> swapped <b>${esc(CARDS[w.out].name)}</b> for <b>${esc(CARDS[w.in].name)}</b></div>`).join('')
      + (R.flips || []).map(f => `<div class="flip">🎲 <b>${esc(nm(f.seat))}</b>'s ${esc(f.accessory)} flipped ${f.cards.map(c => miniCard(c, c === f.hit)).join('')}${f.hit == null ? ' <em>no clothing left in the mess</em>' : ''}<small>(back in the mess, face down)</small></div>`).join('');
    const cols = R.players.map((r, i) => {
      const win = r.likes === best && best > 0, also = E.SLOTS.filter(k => r.board[E.BONUS[k]] != null && k !== 'Accessory' && k !== 'Head').map(k => CARDS[r.board[E.BONUS[k]]].name);
      return `<div class="rv ${i === ME ? 'me' : ''} ${win ? 'win' : ''}" style="animation-delay:${i * 120}ms"><h4><span>${esc(s.players[i].name)}${win ? ' 🎉' : ''}</span><em>+${r.likes}</em></h4>${Art.figure(r.board)}
        <div class="tot">${D.impressions.map(im => `<span class="ichip ${r.totals[im.id] === 0 ? 'zero' : ''}" style="--c:${im.color}">${im.icon}${r.totals[im.id]}</span>`).join('')}</div>${also.length ? `<div class="fx">Also wearing: ${esc(also.join(', '))}</div>` : ''}<div class="fx">${r.effects.map(esc).join('<br>')}</div>
        ${r.byInvite.map((b, k) => `<div class="parts"><b>${k ? 'B' : 'A'} ${esc(b.name)} <span>+${b.likes}</span></b>${b.parts.map(pt => `<div>${esc(pt.text)} <span>${pt.likes ? '+' + pt.likes : '0'}</span></div>`).join('')}</div>`).join('')}</div>`;
    }).join('');
    const last = s.round >= s.cfg.rounds;
    return `${topBar(s, 'reveal')}<div class="reveal"><div class="say" style="font-size:18px"><b>${esc(inv[0].name)}</b>: ${esc(inv[0].story)}  ·  <b>${esc(inv[1].name)}</b>: ${esc(inv[1].story)}</div>${notes ? `<div class="flips">${notes}</div>` : ''}<div class="rvrow">${cols}</div><button class="btn gold" data-act="next" style="align-self:center;min-width:320px">${last ? 'See final results' : 'Next round'}</button></div>`;
  }
  function finalHTML() {
    const s = ui.s, tot = s.players.map((p, i) => E.totalLikes(s, i)), top = Math.max(...tot), order = tot.map((_, i) => i).sort((a, b) => tot[b] - tot[a]);
    const win = tot.map((t, i) => t === top ? i : -1).filter(i => i >= 0);
    return `<div class="reveal" style="padding-top:10px"><h2 style="text-align:center;font-size:40px;color:#fff1cc">👑 ${win.map(i => i === ME ? 'You' : esc(s.players[i].name)).join(' and ')} ${win.length > 1 ? 'share the crown' : win[0] === ME ? 'win' : 'wins'}!</h2>
      <div class="final">${order.map(i => `<div class="row2 ${tot[i] === top ? 'win' : ''}"><b>${i === ME ? 'You' : esc(s.players[i].name)}</b><span>${s.players[i].likes.join(' + ')}</span><em>${tot[i]}</em></div>`).join('')}</div>
      <div class="row" style="margin-top:auto"><button class="btn gold" data-act="again">Play again</button><button class="btn" data-act="log">Round log</button><button class="btn alt" data-act="menu">Menu</button></div></div>`;
  }

  // ---------- menu / settings / debug tools / sheets ----------
  const crest = () => `<svg class="crest" viewBox="0 0 300 200" role="img" aria-label="A clothes rack"><rect x="30" y="20" width="240" height="10" rx="5" fill="#e9d9a8" stroke="#0f2a2b" stroke-width="4"/><path d="M150 20 V6 q0 -8 10 -8" fill="none" stroke="#e9d9a8" stroke-width="5"/>
    <g stroke="#0f2a2b" stroke-width="4" stroke-linejoin="round"><path d="M50 36 l-18 14 12 14 14 -8 V126 H100 V56 l14 8 12 -14 -18 -14 q-18 10 -32 0Z" fill="#e0584f"/><path d="M146 40 h50 l6 100 h-26 l-5 -52 -5 52 h-26Z" fill="#3f7fd0"/><path d="M222 40 q28 4 40 14 l-10 14 -8 -4 18 84 h-60 l18 -84 -8 4 -10 -14 q12 -10 20 -14Z" fill="#4aa56a"/></g></svg>`;
  // The main menu is the shop front: awning, lit sign, a shopper in a random goofy outfit, fanned cards and the mess on the table.
  const pickType = (t, r) => { const l = CARDS.map((c, i) => i).filter(i => CARDS[i].type === t); return l[Math.floor(r() * l.length)]; };
  function menuLook() {
    const r = Math.random, board = { Head: pickType('Head', r), Top: pickType('Top', r), Bottom: pickType('Bottom', r), Accessory: pickType('Accessory', r) };
    const fan = [pickType('Head', r), pickType('Accessory', r), pickType('Top', r), pickType('Bottom', r), pickType('Accessory', r)];
    return { board, fan };
  }
  function menuHTML() {
    if (!ui.look) ui.look = menuLook(); const L = ui.look, tilt = [-18, -9, 0, 9, 18];
    const bulbs = Array.from({ length: 22 }, (_, i) => `<i style="--d:${(i % 4) * 0.25}s"></i>`).join('');
    const fan = L.fan.map((c, k) => `<div class="fc" style="--r:${tilt[k]}deg;--x:${(k - 2) * 44}px;z-index:${k < 3 ? k : 4 - k}">${handCardHTML(c, -1)}</div>`).join('');
    const mess = Array.from({ length: 36 }, (_, i) => `<span style="--i:${i}"></span>`).join('');
    return `<div class="screen menu shopfront">${LIB ? `<a class="libback" href="${D.library.href}">‹ Library</a>` : ''}
      <div class="awning"></div>
      <div class="sign"><div class="bulbs">${bulbs}</div><div class="open">OPEN</div><h1><small>Patrick’s</small>THRIFT <br>SHOP</h1><div class="slogan">Dig. Dress. Post your fit.</div></div>
      <div class="hero"><div class="fanwrap">${fan}</div><button class="shopper" data-act="relook" aria-label="Give the shopper a new look">${Art.figure(L.board)}<span class="bubble">New look!</span></button></div>
      <div class="tags"><button class="tag go" data-act="play"><span>Go thrifting</span><small>2–8 players · 15 min</small></button>
        <button class="tag" data-act="settings"><span>⚙ Settings</span></button><button class="tag" data-act="sheet" data-s="how"><span>How to play</span></button></div>
      <div class="table"><div class="mess-strip">${mess}</div><div class="credit">A game by Latrelle Bright, Emily Blim &amp; Patrick Blim-Hockberger · ${esc(buildStamp())}</div></div></div>`;
  }
  const LABELS = { bots: 'Computer shoppers', rounds: 'Rounds per game', thriftSecs: 'Thrifting timer (seconds)', startHand: 'Starting hand (cards)', handLimit: 'Hand limit', maxPlayed: 'Most cards in a look' };
  function settingsHTML() {
    const S = ui.settings, rows = Object.keys(LABELS).map(k => `<div class="ctl ${S[k] !== D.settings[k] ? 'chg' : ''}"><label>${LABELS[k]}</label><div class="step"><button data-act="num" data-k="${k}" data-d="-${D.steps[k]}" aria-label="less">−</button><b>${S[k]}</b><button data-act="num" data-k="${k}" data-d="${D.steps[k]}" aria-label="more">+</button></div></div>`).join('');
    return `<div class="screen"><div class="top"><button class="btn sm alt" data-act="menu">‹ Back</button><h2>Settings</h2><button class="btn sm alt" data-act="resetsettings">Defaults</button></div><div class="scroll"><div class="panel"><div style="color:var(--dim);font-size:15px">Changes apply to the next game. They are kept on this device.</div>${rows}
      <div class="ctl"><label>Bot speed</label><div class="row">${Object.keys(D.botSpeeds).map(k => `<button class="chip ${S.botSpeed === k ? 'on' : ''}" data-act="speed" data-k="${k}">${D.botSpeeds[k].label}</button>`).join('')}</div></div>
      <div class="ctl ${S.typeBacks !== D.settings.typeBacks ? 'chg' : ''}"><label>Colour-coded card backs: the back of every card in the mess shows its type (Head, Top, Bottom or Accessory)</label><button class="chip ${S.typeBacks ? 'on' : ''}" data-act="typebacks">${S.typeBacks ? 'On' : 'Off'}</button></div>
      <div class="ctl"><label>Debug: show every face-down card and the bots’ hands, and unlock the art gallery and invite rules</label><button class="chip ${S.debug ? 'on' : ''}" data-act="debug">${S.debug ? 'On' : 'Off'}</button></div>
      ${S.debug ? '<div class="row"><button class="btn sm" data-act="gallery">🎨 Art gallery</button><button class="btn sm" data-act="rulesview">📋 Invite rules</button></div>' : ''}</div></div>
      <button class="btn gold" style="width:min(760px,100%)" data-act="play">Play with these settings</button></div>`;
  }
  // the art gallery: every card's picture, by type, on the card or on the figure; plus the four card backs
  function galleryHTML() {
    const t = ui.galleryType, idxs = CARDS.map((c, i) => i).filter(i => CARDS[i].type === t), missing = CARDS.map((c, i) => i).filter(i => !Art.has(i)).length;
    const cells = idxs.map(i => { const c = CARDS[i]; return `<div class="gcell ${Art.has(i) ? '' : 'bad'}"><div class="gart">${ui.onFigure && c.type !== 'Accessory' ? Art.figure({ [c.type]: i }) : ui.onFigure ? Art.figure({ Accessory: i }) : Art.card(i)}</div><b>${esc(c.name)}</b>
      <small>${c.power ? esc(c.power) + ' · ' : ''}${c.type === 'Accessory' ? esc(c.abilityText) : impsOf(c).map(([im, v]) => im.icon + v).join(' ')}</small></div>`; }).join('');
    const backs = E.SLOTS.map(k => `<span class="tile down typed gback" style="--tc:${BACK1[k]};--tc2:${BACK2[k]}" data-ic="${SLOT[k].icon}"></span>`).join('');
    return `<div class="screen"><div class="top"><button class="btn sm alt" data-act="${ui.s && ui.screen === 'gallery' && ui.fromGame ? 'backgame' : 'menu'}">‹ Back</button><h2>Art gallery</h2><span style="color:${missing ? '#ff8a8a' : 'var(--gold)'};font-weight:800">${missing ? missing + ' cards have no art' : 'All 120 cards have art ✓'}</span></div>
      <div class="row" style="gap:6px">${['Head', 'Top', 'Bottom', 'Accessory'].map(k => `<button class="chip ${t === k ? 'on' : ''}" data-act="gtype" data-t="${k}">${k}</button>`).join('')}<button class="chip ${ui.onFigure ? 'on' : ''}" data-act="gfig">${ui.onFigure ? 'On the figure' : 'Card art'}</button><span class="gbacks">${backs}</span></div><div class="scroll gallery">${cells}</div></div>`;
  }
  function rulesViewHTML() {
    const rows = SH.invites.map(v => `<div class="rrow"><b>${esc(v.name)}</b> <small>${esc(v.shape)}</small><div>${esc(v.payout)}${v.notes ? ' <i>' + esc(v.notes) + '</i>' : ''}</div><code>${esc(JSON.stringify(SH.scoring[v.name]))}</code></div>`).join('');
    return `<div class="screen"><div class="top"><button class="btn sm alt" data-act="menu">‹ Back</button><h2>Invite rules (${SH.invites.length})</h2></div><div class="scroll rules">${rows}</div></div>`;
  }
  function howText() {
    const S = ui.settings;
    return `<h3>The goal</h3><p>Win the most <b>Likes</b> over ${S.rounds} rounds. Each round has <b>two Invites</b>; both score for everyone, so your round Likes are A + B. They reward the four traits: 👑 Fancy, 🤪 Wacky, 🧸 Cute and 👻 Spooky.</p>
    <h3>Thrift (${S.thriftSecs} seconds, everyone at once)</h3><ul><li>You start the game with <b>no cards</b>, so round 1 is a pure dig. After that your hand carries over.</li><li>Tap any card in the mess to take it. Every card is face down: you cannot peek${S.typeBacks ? ', but the back is colour-coded by type: 🎩 Head blue, 👕 Top red, 👖 Bottom green, 👜 Accessory gold' : ''}.</li>
    <li>Your hand holds ${S.handLimit} cards. Tap cards in your hand to select them, then press <b>Put back (N)</b>: they go back into the mess face down.</li><li>Drag cards in your hand to reorder them.</li></ul>
    <h3>Build (no timer)</h3><ul><li>Play up to ${S.maxPlayed} cards: one Head, Top, Bottom and Accessory (an accessory can allow more). Drag a card onto the figure, or tap the card and then the part of the figure. Empty slots are allowed (bald, undershirt, heart boxers, empty hand).</li>
    <li>Clothes add their traits. Accessories add bonuses; when one says “Choose a trait”, pick it in the panel on the right. Order: clothing, then other bonuses, then Mixtape and Reversible Tote, then Invisible Dog Leash, then Golden Trophy.</li></ul>
    <h3>Reveal</h3><p>Everyone’s look is shown on their figure with the totals, the accessory effects and the Likes from each Invite. A Changing Room Key lets its owner swap one worn card for one in their hand just before scoring; Mystery Grab Bag and Scratch-Off Ticket flip cards from the mess, then put them back face down.</p>
    <h3>Ties</h3><p>Tied players share a place and both get the better payout. Lucky Penny wins every tie.</p>`;
  }
  function sheetHTML() {
    const sh = ui.sheet; if (!sh) return '';
    let body = '';
    if (sh.t === 'how') body = `<div class="howto"><h3 style="font-size:28px">How to play Thrift Shop</h3>${howText()}</div><button class="btn gold" data-act="closesheet">Got it</button>`;
    else if (sh.t === 'menu') body = `<h3>Menu</h3><button class="btn" data-act="sheet" data-s="how">How to play</button><button class="btn" data-act="log">Round log</button><div class="ctl" style="border:0"><label>Debug view (show all cards)</label><button class="chip ${ui.settings.debug ? 'on' : ''}" data-act="debug">${ui.settings.debug ? 'On' : 'Off'}</button></div>${ui.settings.debug ? '<button class="btn alt" data-act="gallery">🎨 Art gallery</button><button class="btn alt" data-act="rulesview">📋 Invite rules</button>' : ''}
      <button class="btn ${ui.quit ? 'gold' : ''}" data-act="newgame">${ui.quit ? 'Tap again to abandon this game' : 'New game'}</button><button class="btn" data-act="engine">Undo, online play and more</button><button class="btn" data-act="menu">Main menu</button>${LIB ? `<a class="btn" href="${D.library.href}">‹ Library</a>` : ''}<button class="btn alt" data-act="closesheet">Back to the table</button>`;
    else if (sh.t === 'log') body = `<h3>Round log</h3><textarea class="log" id="logtext" readonly>${esc(ui.s ? E.logText(ui.s) : '')}</textarea><div class="row"><button class="btn gold" data-act="copylog">Copy</button><button class="btn alt" data-act="closesheet">Close</button></div>`;
    return `<div class="sheet-bg" data-act="bg"><div class="sheet ${sh.t === 'how' ? 'full' : ''} ${sh.t === 'log' ? 'sheetwide' : ''}">${body}</div></div>`;
  }

  // ---------- render ----------
  function fit() { const st = document.getElementById('stage'); const k = Math.min(innerWidth / 1180, innerHeight / 820); if (st) st.style.setProperty('--s', k); }
  function render() {
    let h;
    if (ui.screen === 'menu') h = menuHTML();
    else if (ui.screen === 'settings') h = settingsHTML();
    else if (ui.screen === 'gallery') h = galleryHTML();
    else if (ui.screen === 'rules') h = rulesViewHTML();
    else {
      const s = ui.s, body = s.phase === 'invite' || s.phase === 'thrift' ? thriftHTML() : s.phase === 'build' || s.phase === 'swap' ? buildHTML() : s.phase === 'reveal' ? revealHTML() : finalHTML();
      const portrait = innerHeight > innerWidth && !ui.rotateOff;
      h = `<div id="stage">${body}</div>${portrait ? '<div class="rotate"><span>Thrift Shop is built for a sideways iPad.</span><button class="btn sm" data-act="rotateoff" style="min-height:40px">Carry on</button></div>' : ''}`;
    }
    h += sheetHTML(); $.innerHTML = h; fitArt($); fit(); if (ui.screen === 'game') { patchDebug(); updateTimer(); }
  }
  function updateTimer() {
    const s = ui.s; if (!s || s.phase !== 'thrift') return; const f = Math.max(0, 1 - ui.elapsed / s.cfg.thriftSecs), left = Math.max(0, Math.ceil(s.cfg.thriftSecs - ui.elapsed));
    const t = document.getElementById('secs'); if (t) t.textContent = left; const box = document.getElementById('timerbox'); if (box) box.classList.toggle('low', left <= 10);
    const top = document.getElementById('sandT'), bot = document.getElementById('sandB'); if (top) { top.setAttribute('y', 4 + (1 - f) * 24); top.setAttribute('height', f * 24); } if (bot) { bot.setAttribute('y', 52 - (1 - f) * 24); bot.setAttribute('height', (1 - f) * 24); }
  }

  // ---------- game flow ----------
  function startGame() { if (HOST.start(ui.settings) !== 'here') return; ui.screen = 'game'; ui.sel = []; ui.sheet = null; ui.paused = false; ui.elapsed = 0; ui.botNext = []; ui.quit = false; ui.last = Date.now(); render(); }
  function beginThrift() {
    const waits = HOST.move('begin'); if (!waits) return; ui.elapsed = 0;
    ui.botNext = waits.map((w, i) => i === ME ? 0 : Date.now() + w * 1000); ui.last = Date.now(); render();
  }
  function endThrift() {
    const s = ui.s; if (s.phase !== 'thrift') return; cancelGesture(); ui.sel = []; HOST.move('endThrift'); ui.sheet = null; ui.paused = false;
    render();
  }
  function animateTake(i) { const el = document.querySelector(`.tile[data-cell="${i}"]`); if (el) el.classList.add('gone'); setTimeout(() => patchTile(i), 380); }
  function botAct(i) {
    const r = HOST.move('bot', { i }); if (!r) return 1; const a = r.a; if (!a) return r.wait;
    if (a.type === 'take') animateTake(a.cell); else if (a.type === 'putBack') r.cells.forEach(c => { patchTile(c, 'landed flash'); setTimeout(() => patchTile(c), 1200); });
    if (ui.settings.debug) patchDebug();
    return r.wait;
  }
  function tick() {
    const s = ui.s, now = Date.now(), dt = Math.min(500, now - ui.last); ui.last = now;
    if (ui.screen !== 'game' || !s || s.phase !== 'thrift' || ui.paused || ui.sheet || !HOST.drives()) return;
    ui.elapsed += dt / 1000; updateTimer();
    for (let i = 1; i < s.n; i++) if (now >= ui.botNext[i]) { ui.botNext[i] = now + botAct(i) * 1000; }
    if (ui.elapsed >= s.cfg.thriftSecs) endThrift();
  }
  setInterval(tick, 100);

  // human moves
  function takeCell(i) {
    const s = ui.s, cell = s.cells[i]; if (!cell || s.phase !== 'thrift' || ui.paused) return;
    if (E.handFull(s, s.players[ME])) { hint('Hand full. Put a card back first.'); return; }
    const r = E.apply(s, { type: 'take', seat: ME, cell: i }); if (!r.ok) return;
    animateTake(i); ui.arrive = r.card; ui.sel = []; patchHand(); if (ui.settings.debug) patchDebug();
  }
  function putBack() {
    const s = ui.s, p = s.players[ME]; if (!ui.sel.length || s.phase !== 'thrift') return; const cards = ui.sel.map(i => p.hand[i]).filter(c => c != null);
    const r = E.apply(s, { type: 'putBack', seat: ME, cards }); ui.sel = []; if (r.ok) r.cells.forEach(c => patchTile(c, 'landed')); patchHand();
  }
  function placeCard(handIdx, slot) {
    const s = ui.s, p = s.players[ME], card = p.hand[handIdx]; if (card == null) return false;
    const target = aim(p, card, slot), swap = s.phase === 'swap';
    const r = E.apply(s, swap ? { type: 'swap', seat: ME, slot: target, card } : { type: 'place', seat: ME, card, slot: target });
    if (!r.ok) {
      hint(swap ? (r.error === 'swap' && p.mem.swapUsed ? 'You already swapped.' : 'Swap it with a card of the same type.') : r.error === 'limit' ? `You can only play ${s.cfg.maxPlayed} cards (more with an accessory that allows it).` : `That part of the figure takes a ${CARDS[card].type}.`);
      patchBuild(); const el = document.querySelector(`.zone[data-slot="${slot}"]`); if (el) { el.classList.add('bad'); setTimeout(() => el.classList.remove('bad'), 350); } return false;
    }
    ui.sel = []; patchBuild(); return true;
  }

  // ---------- touch: taps and drags (Pointer Events; HTML5 drag-and-drop is unreliable on iPad Safari) ----------
  let g = null, ghost = null;
  function cancelGesture() { if (ghost) { ghost.remove(); ghost = null; } ui.drag = false; g = null; }
  const repatch = () => { if (ui.s.phase === 'build' || ui.s.phase === 'swap') patchBuild(); else patchHand(); };
  $.addEventListener('pointerdown', e => {
    if (ui.screen !== 'game' || ui.sheet || e.button > 0) return; const s = ui.s;
    if (ui.sel.length && (s.phase === 'build' || s.phase === 'swap') && !e.target.closest('.hc, .zone, [data-act]')) { ui.sel = []; repatch(); }   // not on a button: re-rendering under a button would swallow its click
    const tile = e.target.closest('.tile[data-cell]');
    if (tile && s.phase === 'thrift') { const cell = +tile.dataset.cell; if (!s.cells[cell]) return; g = { kind: 'tile', id: e.pointerId, cell, x0: e.clientX, y0: e.clientY, moved: false }; return; }
    const hc = e.target.closest('.hc[data-hand]');
    if (hc && (s.phase === 'thrift' || s.phase === 'build' || s.phase === 'swap')) { g = { kind: 'hand', id: e.pointerId, hand: +hc.dataset.hand, el: hc, x0: e.clientX, y0: e.clientY, drag: false, ox: 0, oy: 0 }; try { hc.setPointerCapture(e.pointerId); } catch (err) { /* ok */ } }
  });
  function hitAt(x, y, selfHand) { const els = document.elementsFromPoint(x, y); return { over: els.find(el => el.classList && el.classList.contains('hc') && el.dataset.hand != null && +el.dataset.hand !== selfHand), slot: els.find(el => el.dataset && el.dataset.slot) }; }
  document.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return; const moved = Math.hypot(e.clientX - g.x0, e.clientY - g.y0) > 12;
    if (g.kind === 'tile') { if (moved) g.moved = true; return; }
    if (!g.drag && moved) {
      g.drag = true; ui.drag = true; const r = g.el.getBoundingClientRect(); g.ox = g.x0 - r.left; g.oy = g.y0 - r.top;
      ghost = g.el.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px'; document.body.appendChild(ghost); g.el.classList.add('dragging');
    }
    if (g.drag && ghost) {
      ghost.style.left = (e.clientX - g.ox) + 'px'; ghost.style.top = (e.clientY - g.oy) + 'px';
      document.querySelectorAll('.hc.dropbefore, .hc.dropafter').forEach(x => x.classList.remove('dropbefore', 'dropafter'));
      const { over } = hitAt(e.clientX, e.clientY, g.hand); if (over) over.classList.add(+over.dataset.hand > g.hand ? 'dropafter' : 'dropbefore');
    }
  });
  function endGesture(e, cancel) {
    if (!g || e.pointerId !== g.id) return; const gg = g, s = ui.s; g = null;
    if (gg.kind === 'tile') { if (!cancel && !gg.moved) takeCell(gg.cell); return; }
    if (ghost) { ghost.remove(); ghost = null; } ui.drag = false;
    if (cancel) { repatch(); return; }
    if (gg.drag) {
      const { over, slot } = hitAt(e.clientX, e.clientY, gg.hand);
      if (over) { E.apply(s, { type: 'reorder', seat: ME, from: gg.hand, to: +over.dataset.hand }); ui.sel = []; }
      else if (slot && (s.phase === 'build' || s.phase === 'swap')) { ui.sel = []; placeCard(gg.hand, slot.dataset.slot); return; }
      repatch(); return;
    }
    const p = s.players[ME], card = p.hand[gg.hand];   // a tap on a hand card
    if (s.phase === 'build') {
      if (s.phase === 'build' && card != null && slotOfCard(p, card)) { E.apply(s, { type: 'unplace', seat: ME, slot: slotOfCard(p, card) }); ui.sel = []; patchBuild(); return; }
      if (card != null && slotOfCard(p, card)) return;   // key swap: a worn card cannot be tapped off
      ui.sel = isSel(gg.hand) ? [] : [gg.hand]; patchBuild(); return;
    }
    ui.sel = isSel(gg.hand) ? ui.sel.filter(i => i !== gg.hand) : ui.sel.concat(gg.hand).sort((a, b) => a - b); patchHand();   // thrifting: taps toggle a multi-selection
  }
  document.addEventListener('pointerup', e => endGesture(e, false));
  document.addEventListener('pointercancel', e => endGesture(e, true));

  // ---------- clicks ----------
  const H = {
    play() { startGame(); }, settings() { ui.screen = 'settings'; render(); }, menu() { ui.sheet = null; ui.paused = false; ui.quit = false; cancelGesture(); if (HOST.home() === 'table') return; ui.screen = 'menu'; render(); },
    num(d) { const [lo, hi] = D.limits[d.k]; ui.settings = E.cleanSettings(Object.assign({}, ui.settings, { [d.k]: Math.max(lo, Math.min(hi, ui.settings[d.k] + (+d.d))) })); saveSettings(); render(); },
    speed(d) { ui.settings.botSpeed = d.k; saveSettings(); render(); },
    debug() { ui.settings.debug = !ui.settings.debug; saveSettings(); render(); },
    resetsettings() { ui.settings = E.cleanSettings({}); saveSettings(); render(); },
    gallery() { ui.fromGame = !!(ui.s && ui.screen === 'game'); ui.sheet = null; ui.screen = 'gallery'; render(); }, rulesview() { ui.sheet = null; ui.screen = 'rules'; render(); },
    gtype(d) { ui.galleryType = d.t; render(); }, gfig() { ui.onFigure = !ui.onFigure; render(); }, backgame() { ui.screen = 'game'; ui.paused = false; ui.last = Date.now(); render(); },
    sheet(d) { ui.sheet = { t: d.s }; ui.paused = true; render(); }, closesheet() { ui.sheet = null; ui.paused = false; ui.last = Date.now(); render(); }, bg() { H.closesheet(); },
    newgame() { if (!ui.quit) { ui.quit = true; return render(); } ui.quit = false; startGame(); },
    begin() { beginThrift(); }, putback() { putBack(); },
    slot(d) {
      const s = ui.s; if (s.phase !== 'build' && s.phase !== 'swap') return; const p = s.players[ME];
      if (ui.sel.length === 1) { placeCard(ui.sel[0], d.slot); return; }
      if (s.phase === 'build' && p.board[d.slot] != null) { E.apply(s, { type: 'unplace', seat: ME, slot: d.slot }); patchBuild(); }
    },
    trait(d) {
      const s = ui.s, p = s.players[ME], c = p.board[d.slot] != null ? CARDS[p.board[d.slot]] : null; if (!c || !c.ability) return; const ab = c.ability, cur = (p.picks[d.slot] || []).slice(); let next = null;
      if (d.pair != null) next = [['Fancy', 'Wacky'], ['Cute', 'Spooky']][+d.pair];
      else if (ab.kind === 'mixtape') { next = cur.slice(); const i = +d.i, other = 1 - i; if (next[other] === d.imp) next[other] = next[i]; next[i] = d.imp; }
      else if (ab.pick === 2) next = cur.includes(d.imp) ? cur : [cur[1], d.imp];
      else next = [d.imp];
      E.apply(s, { type: 'setTraits', seat: ME, slot: d.slot, traits: next }); patchBuild();
    },
    typebacks() { ui.settings.typeBacks = !ui.settings.typeBacks; saveSettings(); render(); },
    done() { HOST.move('done'); ui.sel = []; render(); },
    keepswap() { E.apply(ui.s, { type: 'keepSwap', seat: ME }); ui.sel = []; render(); },
    next() { E.apply(ui.s, { type: 'next', seat: ME }); ui.elapsed = 0; ui.sel = []; render(); },
    again() { startGame(); }, log() { ui.sheet = { t: 'log' }; ui.paused = true; render(); },
    copylog() { const ta = document.getElementById('logtext'); if (!ta) return; ta.select(); let ok = false; try { if (navigator.clipboard) { navigator.clipboard.writeText(ta.value); ok = true; } else ok = document.execCommand('copy'); } catch (err) { /* the text stays selected */ } const b = document.querySelector('[data-act=copylog]'); if (b) b.textContent = ok ? 'Copied' : 'Selected: copy it'; },
    rotateoff() { ui.rotateOff = true; render(); }, engine() { ui.sheet = null; ui.paused = false; ui.last = Date.now(); render(); HOST.engineMenu(); },
    relook() { ui.look = menuLook(); render(); },
  };
  $.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    if (el.dataset.act === 'bg' && e.target !== el) return;
    const f = H[el.dataset.act]; if (!f) return; if (!['newgame', 'sheet'].includes(el.dataset.act)) ui.quit = false; f(el.dataset, e);
  });
  addEventListener('resize', fit);
  window.__t2 = { ui, E, B, endThrift, takeCell, tick, render, patchBuild, patchHand };
  return {
    ui, render,
    // the engine's game after every move: it takes the old game's place in the same object, as the old rules changed it in place
    setGame(s, fresh) {
      if (ui.s && !fresh) { for (const k of Object.keys(ui.s)) delete ui.s[k]; Object.assign(ui.s, s); } else ui.s = s;
      ui.screen = 'game'; if (fresh) { cancelGesture(); ui.sel = []; ui.sheet = null; ui.paused = false; ui.quit = false; ui.last = Date.now(); }
    },
    // a new game: as v1's start set up its screen
    started() { ui.sel = []; ui.sheet = null; ui.paused = false; ui.elapsed = 0; ui.botNext = []; ui.quit = false; ui.last = Date.now(); },
    front() { cancelGesture(); ui.settings = E.cleanSettings(store.get('settings', {})); ui.screen = 'menu'; ui.s = null; ui.sheet = null; ui.paused = false; ui.quit = false; render(); },
  };
};
