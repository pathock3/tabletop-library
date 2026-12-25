/* Kingslayer: its screens. They started as version 1's, connected to the engine; this copy is version 2's own now, so change it here. */

// Screens: menu, setup, the table, the Rules Lab and the Simulate lab. All numbers shown come from the rules in play (GAME_DATA.rules + the lab's changes).
const KingslayerV1UI = (HOST) => {
  const D = GAME_DATA, E = Engine, B = Bots; let ME = 0;
  const $ = HOST.app();
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = { get(k, d) { try { const v = localStorage.getItem(HOST.ns + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(HOST.ns + k, JSON.stringify(v)); } catch (e) { /* no storage */ } } };
  const fromLibrary = () => { let came = /[?&]from=library\b/.test(location.search); try { if (came) sessionStorage.setItem('tabletop-library-from', '1'); else { const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}; if (nav.type === 'navigate') sessionStorage.removeItem('tabletop-library-from'); else came = sessionStorage.getItem('tabletop-library-from') === '1'; } } catch (e) { /* no storage */ } return /^https?:$/.test(location.protocol) && came; };
  const LIB = fromLibrary();
  const buildStamp = () => { const m = document.querySelector('meta[name=build]'), b = m ? m.content : ''; return b === '__BUILD__' ? 'local file' : b; };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const clone = o => JSON.parse(JSON.stringify(o));
  const narrow = () => innerWidth < 560;

  const ui = { screen: 'menu', s: null, ack: 0, sheet: null, mode: null, sel: null, mow: false, toast: '', rules: store.get('rules', {}), houses: store.get('houses', D.houseRange.default), level: store.get('level', 'normal'), teach: store.get('teach', true),
    note: store.get('note', ''), presets: store.get('presets', []), simSet: { houses: 6, level: 'normal', games: 100 }, sim: null, simBase: {}, quit: false, lcVoter: null, presetName: '' };
  const rules = () => Object.assign(clone(D.rules), clone(ui.rules));
  const saveRules = () => store.set('rules', ui.rules);
  function setRule(k, val) { if (same(val, D.rules[k])) delete ui.rules[k]; else ui.rules[k] = clone(val); saveRules(); }
  const changed = () => Object.keys(ui.rules).length;
  const kindName = k => k === 'sovereign' ? 'Sovereign' : 'Assassins';
  const rv = id => D.ravens.find(r => r.id === id);
  const toast = t => { ui.toast = t; render(); clearTimeout(toast.t); toast.t = setTimeout(() => { ui.toast = ''; render(); }, 1600); };

  // ---------- art ----------
  const crest = () => `<svg class="crest" viewBox="0 0 300 250" role="img" aria-label="Crown and dagger"><defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".6" stop-color="#e8b84a"/><stop offset="1" stop-color="#a87518"/></linearGradient></defs>
    <path d="M150 238 L136 70 L150 30 L164 70Z" fill="#cfd6df" stroke="#1a0d12" stroke-width="4" stroke-linejoin="round" transform="rotate(14 150 140)"/>
    <rect x="118" y="180" width="64" height="12" rx="5" fill="url(#gg)" stroke="#1a0d12" stroke-width="4" transform="rotate(14 150 186)"/>
    <path d="M60 170 L48 70 L98 112 L150 40 L202 112 L252 70 L240 170Z" fill="url(#gg)" stroke="#1a0d12" stroke-width="6" stroke-linejoin="round"/>
    <rect x="58" y="164" width="184" height="26" rx="6" fill="url(#gg)" stroke="#1a0d12" stroke-width="6"/>
    <circle cx="150" cy="38" r="11" fill="#c8322f" stroke="#1a0d12" stroke-width="4"/><circle cx="48" cy="66" r="9" fill="#3a74c2" stroke="#1a0d12" stroke-width="4"/><circle cx="252" cy="66" r="9" fill="#4e9a43" stroke="#1a0d12" stroke-width="4"/>
    <circle cx="150" cy="177" r="8" fill="#c8322f" stroke="#1a0d12" stroke-width="3"/><circle cx="100" cy="177" r="6" fill="#fff" stroke="#1a0d12" stroke-width="3"/><circle cx="200" cy="177" r="6" fill="#fff" stroke="#1a0d12" stroke-width="3"/></svg>`;

  // ---------- text generated from the rules ----------
  function rulesText() {
    const R = rules(), tr = R.tracker.join(', ') + (R.trackerWrap ? ', then +' + R.trackerWrap + ' each time round' : '');
    return `<h3>The goal</h3><p>Be the first house to hold <b>${R.winCoins} coins</b>. If several get there together, they all win. Everyone starts with ${R.startCoins}.</p>
    <h3>A round</h3><ul><li>A duration card says <b>Sovereign</b> or <b>Assassins</b> and how long the arguing lasts (here: a beat of ${R.beatSecs} seconds each, set by the card).</li>
    <li><b>Argue.</b> Tap a house to send it a raven (a ready-made message).${R.bribes ? ' Add coins to make it a bribe.' : ''} Computer houses answer, plot and lie. “Vote now” skips the wait.</li>
    <li><b>Vote.</b> Everyone flies the banner of one <i>other</i> house at the same moment, the sovereign too.</li></ul>
    <h3>Sovereign round</h3><ul><li>Most votes becomes sovereign. A tie with the sitting sovereign: the sovereign stays. A tie between challengers is decided by rock-paper-scissors (the app draws it).${R.sovereignBlocksByVote ? ' <b>Lab rule:</b> the sovereign voting for the top challenger blocks the coup.' : ''}</li>
    <li><b>Sovereign stays:</b> takes the next payout on the tracker (${tr}), the tracker moves on, and ${R.treasuryAddRepeat} coin${R.treasuryAddRepeat === 1 ? '' : 's'} from the bank goes into the Royal Treasury.</li>
    <li><b>New sovereign:</b> takes the whole Royal Treasury, then ${R.treasuryAddNew} from the bank is left in it and the tracker resets. Every house that voted for them takes ${R.supporterCoins} from the bank. All council cards are shuffled back.</li>
    <li>${R.councilEvery === 'round' ? 'Every round' : 'After a coup'} the sovereign names one house to the <b>small council</b>: it draws a council card.</li></ul>
    <h3>Assassins round</h3><p>Every house loses ${R.assassinLoss} coin${R.assassinLoss === 1 ? '' : 's'} for each vote it receives (down to an empty vault).</p>
    <h3>Small council cards</h3><p>${R.cards.length} cards are in the game. Each says what it does; the ones that work by themselves do so when the round is counted.</p>
    <h3>What this app is</h3><p>A playtest table, not a replacement for people. Ravens stand in for talking; there is no timer; the computer houses reason from their ravens, past votes and bribes, and some lie. The <b>Rules Lab</b> lets you change any number above and <b>Simulate</b> has the computer houses play whole games to see what the change does.</p>
    <h3>My calls where the rulebook is silent</h3><ul><li>Payout tracker numbers, starting coins and the duration cards’ lengths are my guesses; change them in the Rules Lab.</li><li>The sovereign’s own vote counts like anyone’s.</li><li>The empty-vault fee for late voters does not apply: nobody can be late here.</li></ul>`;
  }
  function labelCards() { return rules().cards.map(id => D.cards[id].title).join(', '); }

  // ---------- menu / setup ----------
  function menuHTML() {
    return `<div class="screen menu">${LIB ? `<a class="libback" href="${D.library.href}">‹ Library</a>` : ''}${crest()}<h1>Kingslayer</h1>
      <div class="sub">A negotiation game of thrones. Swear, bribe, betray, take the crown.</div>
      <div class="stack">${HOST.saved() ? '<button class="btn gold" data-act="resume">Continue</button>' : ''}<button class="btn${HOST.saved() ? '' : ' gold'}" data-act="setup">Take the throne</button>
        <button class="btn" data-act="lab">⚙ Rules Lab &amp; Simulate${changed() ? ` · ${changed()} changed` : ''}</button>
        <div style="display:flex;gap:10px;width:100%"><button class="btn alt" style="flex:1;min-width:0;width:auto" data-act="sheet" data-s="how">How to play</button><button class="btn alt" style="flex:1;min-width:0;width:auto" data-act="settings">Settings</button></div></div>
      <div class="credit">A game by Patrick Blim-Hockberger · ${esc(buildStamp())}</div></div>`;
  }
  function setupHTML() {
    const lv = [['easy', 'Easy', 'Plots clumsily'], ['normal', 'Normal', 'Remembers favours'], ['hard', 'Hard', 'Holds grudges, hunts bribes']];
    return `<div class="screen"><div class="top"><button class="btn sm alt" data-act="menu">‹ Back</button><h2>New game</h2></div>
      <div class="scroll"><div class="panel"><h3>Houses at the table</h3><div class="row">${Array.from({ length: D.houseRange.max - D.houseRange.min + 1 }, (_, i) => D.houseRange.min + i).map(n => `<button class="chip ${ui.houses === n ? 'on' : ''}" data-act="houses" data-n="${n}">${n}</button>`).join('')}</div>
        <div class="hint">You and ${ui.houses - 1} computer houses.</div></div>
      <div class="panel"><h3>Computer houses</h3><div class="row">${lv.map(([k, n]) => `<button class="chip ${ui.level === k ? 'on' : ''}" data-act="level" data-k="${k}">${n}</button>`).join('')}</div><div class="hint">${lv.find(l => l[0] === ui.level)[2]}.</div></div>
      <div class="panel"><h3>Rules</h3><div class="hint">${changed() ? `<b style="color:var(--gold)">${changed()} rule${changed() > 1 ? 's' : ''} changed</b> from the 2022 rulebook.` : 'The 2022 rulebook (with my guesses where it is silent).'}</div><button class="btn sm alt" data-act="lab">Open the Rules Lab</button></div>
      <div class="panel"><div class="ctl" style="border:0"><label>Teach me: short tips the first time something comes up</label><button class="chip ${ui.teach ? 'on' : ''}" data-act="teach">${ui.teach ? 'On' : 'Off'}</button></div></div></div>
      <button class="btn gold" style="width:min(760px,100%)" data-act="start">Begin</button></div>`;
  }

  // ---------- Rules Lab ----------
  function ctlHTML(c) {
    const R = rules(), val = R[c.key], chg = !same(val, D.rules[c.key]), k = esc(c.key);
    let right = '';
    if (c.kind === 'num') right = `<div class="step"><button data-act="num" data-k="${k}" data-d="-${c.step}" aria-label="less">−</button><b>${val}</b><button data-act="num" data-k="${k}" data-d="${c.step}" aria-label="more">+</button></div>`;
    else if (c.kind === 'toggle') right = `<button class="chip ${val ? 'on' : ''}" data-act="tog" data-k="${k}">${val ? 'On' : 'Off'}</button>`;
    else if (c.kind === 'choice') right = `<div class="wrapchips">${c.options.map(o => `<button class="chip ${val === o[0] ? 'on' : ''}" data-act="choice" data-k="${k}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`;
    else if (c.kind === 'list') right = `<div class="wrapchips">${val.map((x, i) => `<button class="chip on" data-act="listitem" data-k="${k}" data-i="${i}">${x}</button>`).join('')}<button class="chip" data-act="listadd" data-k="${k}" data-d="1">＋</button><button class="chip" data-act="listadd" data-k="${k}" data-d="-1">－</button></div>`;
    let below = '';
    if (c.kind === 'duration') below = `<div style="width:100%;display:flex;flex-direction:column;gap:6px">${val.map((d, i) => `<div class="ctl" style="border:0;padding:2px 0"><button class="chip ${d.kind === 'assassins' ? '' : 'on'}" data-act="durkind" data-i="${i}" style="min-width:130px">${kindName(d.kind)}</button><div class="step"><button data-act="dursecs" data-i="${i}" data-d="-30">−</button><b style="min-width:70px;font-size:20px">${d.secs} s</b><button data-act="dursecs" data-i="${i}" data-d="30">+</button></div></div>`).join('')}<div class="row"><button class="chip" data-act="duradd">＋ Add a card</button><button class="chip" data-act="durdel">－ Remove the last</button></div></div>`;
    if (c.kind === 'cards') below = `<div class="wrapchips" style="justify-content:flex-start">${Object.keys(D.cards).map(id => `<button class="chip ${val.includes(id) ? 'on' : ''}" data-act="cardtog" data-id="${id}">${esc(D.cards[id].title)}</button>`).join('')}</div>`;
    return `<div class="ctl ${chg ? 'chg' : ''}" style="flex-wrap:wrap"><label>${esc(c.label)}${chg ? ' · changed' : ''}</label>${right}${below}</div>`;
  }
  const fmt = {
    avgRounds: v => v.toFixed(1), p10: v => v, median: v => v, p90: v => v,
    pct: v => Math.round(v * 100) + '%', one: v => v.toFixed(1),
  };
  const METRICS = [
    ['Rounds per game (average)', 'avgRounds', fmt.avgRounds], ['Shortest 10% / median / longest 10%', null, r => r.p10 + ' / ' + r.median + ' / ' + r.p90],
    ['Sovereign rounds that were a coup', 'coupShare', fmt.pct], ['Rounds that were Assassins', 'assassinShare', fmt.pct],
    ['Winner held the throne at the end', 'winnerWasSov', fmt.pct], ['Won by a sovereign who stayed on', 'winByStaying', fmt.pct],
    ['Starting sovereign won', 'startSovWin', fmt.pct], ['Winner’s coins', 'avgWinnerCoins', fmt.one], ['Other houses’ coins at the end', 'avgOthersCoins', fmt.one], ['Games ending in a tie', 'ties', fmt.pct],
  ];
  function simHTML() {
    const S = ui.simSet, sm = ui.sim, base = sm && sm.base, mine = sm && sm.mine;
    let out = '';
    if (sm && sm.running) out = `<div class="bar"><i style="width:${Math.round(sm.progress * 100)}%"></i></div><div class="hint">The computer houses are playing… ${Math.round(sm.progress * 100)}%</div>`;
    else if (base && mine) {
      out = `<table class="cmp"><tr><th></th><th>2022 rules</th><th>Your rules</th></tr>${METRICS.map(([l, k, f]) => { const a = k ? base[k] : null, b = k ? mine[k] : null; return `<tr><td>${l}</td><td>${k ? f(base[k]) : f(base)}</td><td>${k ? f(mine[k]) : f(mine)}${k && Math.abs(b - a) > 1e-9 ? `<br><span class="d" style="font-size:13px;color:var(--gold)">${b > a ? '▲' : '▼'} ${k.includes('Share') || ['winnerWasSov', 'winByStaying', 'startSovWin', 'ties'].includes(k) ? Math.round(Math.abs(b - a) * 100) + ' pts' : Math.abs(b - a).toFixed(1)}</span>` : ''}</td></tr>`; }).join('')}
        <tr><td>Games finished</td><td>${base.finished}/${base.games}</td><td>${mine.finished}/${mine.games}</td></tr></table>
        <div class="hint">${S.games} games each, ${S.houses} computer houses at ${S.level}. Same dice and seats for both. Computer houses are not people: read the swing, not the exact number.${same(rules(), D.rules) ? ' (You have not changed any rules yet, so both columns match.)' : ''}</div>`;
    }
    return `<div class="panel"><h3>Simulate</h3><div class="hint">The computer houses play whole games on your rules and on the 2022 rules, so you can see what an idea does.</div>
      <div class="row">${[4, 6, 8, 10].map(n => `<button class="chip ${S.houses === n ? 'on' : ''}" data-act="simset" data-k="houses" data-v="${n}">${n} houses</button>`).join('')}</div>
      <div class="row">${['easy', 'normal', 'hard'].map(k => `<button class="chip ${S.level === k ? 'on' : ''}" data-act="simset" data-k="level" data-v="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>
      <div class="row">${[50, 100, 300].map(n => `<button class="chip ${S.games === n ? 'on' : ''}" data-act="simset" data-k="games" data-v="${n}">${n} games</button>`).join('')}</div>
      <button class="btn gold" data-act="simrun" ${sm && sm.running ? 'disabled' : ''}>Run the simulation</button>${out}</div>`;
  }
  function labHTML() {
    return `<div class="screen"><div class="top"><button class="btn sm alt" data-act="menu">‹ Back</button><h2>Rules Lab</h2><button class="btn sm alt" data-act="resetrules" ${changed() ? '' : 'disabled'}>Reset to 2022</button></div>
      <div class="scroll"><div class="panel"><div class="hint">Change any rule, then <b>Simulate</b> to see what it does or <b>Play</b> to feel it. Your changes are kept on this device.</div>
        <button class="btn gold" data-act="setup">Play with these rules</button></div>
      ${simHTML()}
      <div class="panel"><h3>Rules</h3>${D.lab.map(ctlHTML).join('')}</div>
      <div class="panel"><h3>Notes &amp; presets</h3><textarea id="note" rows="3" placeholder="What are you testing?">${esc(ui.note)}</textarea>
        <div class="row" style="flex-wrap:nowrap"><input type="text" id="presetname" placeholder="Preset name" value="${esc(ui.presetName)}"><button class="btn sm" data-act="savepreset">Save</button></div>
        ${ui.presets.map((p, i) => `<div class="ctl"><label><b>${esc(p.name)}</b><br><span style="font-size:13px;color:var(--dim)">${esc(p.note || '')}</span></label><button class="chip" data-act="loadpreset" data-i="${i}">Load</button><button class="chip" data-act="delpreset" data-i="${i}" aria-label="Delete">✕</button></div>`).join('')}</div></div></div>`;
  }

  // ---------- the table ----------
  const sName = (v, i) => v.houses[i].name;
  const sup = s => s.last && s.last.round > ui.ack;
  const needSummary = s => !!(s.last && ui.ack < s.last.round && (s.phase === 'name' || s.phase === 'over' || s.round > s.last.round));
  function statusHTML(s, v) {
    const k = s.dur.kind === 'sovereign' ? 'Sovereign vote' : 'Assassins';
    let sub = s.phase === 'negotiate' ? `Argue · beat ${s.beat} of ${s.maxBeat}` : s.phase === 'vote' ? 'Fly a banner' : s.phase === 'after' ? 'The banners are up' : 'Round counted';
    return `<div class="status"><b>Round ${s.round} · ${k}</b><span>${sub}</span></div>`;
  }
  function houseTile(s, v, i) {
    const h = v.houses[i], isSov = i === s.sov, mine = i === ME;
    const ravens = v.msgs.filter(m => m.round === s.round && m.from === i && m.to === ME).length;
    const coins = h.coins != null ? `🪙 ${h.coins}` : '';
    const tgt = ui.mode && !mine && ui.mode.type !== 'lc' || (s.phase === 'name' && s.sov === ME && !mine && ui.ack >= (s.last ? s.last.round : 0));
    const voted = s.phase === 'vote' && (v.voted || []).includes(i);
    const cards = h.handCount ? `📜${h.handCount}` : '';
    const lbl = mine ? 'Your house' : h.open ? h.hand.map(c => c ? D.cards[c].title : '').join(', ') : '';
    return `<button class="house ${isSov ? 'sov' : ''} ${ui.sel === i && s.phase === 'vote' ? 'sel' : ''} ${tgt ? 'target' : ''} ${voted ? 'voted' : ''}" style="--c:${h.color}" data-act="tile" data-i="${i}" ${mine ? 'disabled' : ''}>
      ${isSov ? '<span class="crown">👑</span>' : ''}<span class="shield"></span><b>${esc(h.name)}</b><small>${[mine ? 'Your house' : '', isSov ? 'Sovereign' : '', coins, cards, voted ? 'banner flown' : '', mine ? '' : lbl].filter(Boolean).join(' · ')}</small>${ravens ? `<span class="badge">✉ ${ravens}</span>` : ''}</button>`;
  }
  function inboxHTML(s, v) {
    if (s.phase === 'vote' && s.flags['late' + ME]) {
      return `<div class="inbox">${Object.keys(v.votes).map(k => `<div class="vrow" style="--c:${v.houses[k].color}"><b>${esc(sName(v, k))}</b><span class="arrow">flies</span><span class="to" style="--c2:${v.houses[v.votes[k]].color}">${esc(sName(v, v.votes[k]))}</span></div>`).join('')}</div>`;
    }
    const m = v.msgs.filter(x => x.round === s.round).slice().reverse();
    if (!m.length) return '';
    return `<div class="inbox">${m.slice(0, 6).map(x => {
      const mine = x.from === ME, o = mine ? x.to : x.from;
      return `<div class="raven" style="--c:${v.houses[o].color}">${mine ? 'You → ' + esc(sName(v, x.to)) : esc(sName(v, x.from))}: “${esc(rv(x.msg).text)}”${x.coins ? `<em>${mine ? 'you paid' : 'paid you'} ${x.coins} 🪙</em>` : ''}</div>`;
    }).join('')}</div>`;
  }
  function cardHTML(s, v, id) {
    const c = D.cards[id], ph = s.phase, me = v.houses[ME], sovR = s.dur.kind === 'sovereign';
    let btn = '';
    if (ph === 'negotiate' && !ui.mode) {
      if (c.hook === 'armed' && sovR) btn = `<button class="btn" data-act="playcard" data-id="${id}">Play it for this round</button>`;
      else if (c.hook === 'accuse' && !s.sparrowUsed.includes(ME)) btn = `<button class="btn" data-act="mode" data-m="sparrow">Accuse two houses</button>`;
      else if (c.hook === 'whispers') btn = !me.open ? `<button class="btn" data-act="reveal">Reveal and peek at the council</button>` : (s.flags['tg' + ME] ? '' : `<button class="btn" data-act="mode" data-m="tongue">Cut off a tongue</button>`);
      else if (c.hook === 'steal') btn = `<button class="btn" data-act="mode" data-m="execute">Steal a house’s cards</button>`;
    }
    if (ph === 'vote' && !(ME in s.votes)) {
      if (c.hook === 'lateVote' && !s.flags['late' + ME] && E.pending(s).length > 1) btn = `<button class="btn" data-act="late">Vote last, after seeing the others</button>`;
      if (c.hook === 'extraVotes' && sovR) btn = `<button class="btn ${ui.mow ? 'on' : ''}" data-act="mow">${ui.mow ? '✓ Revealed with my vote' : 'Reveal with my vote (+' + c.votes + ')'}</button>`;
    }
    return `<div class="ccard"><i>${esc(c.type)}</i><h4>${esc(c.title)}</h4><p>${esc(c.text)}</p>${btn}</div>`;
  }
  function sayHTML(s, v) {
    const me = v.houses[ME];
    if (ui.mode) {
      const m = ui.mode, t = { sparrow: m.a == null ? 'High Sparrow: tap the first house' : 'Now tap the second house', tongue: 'Tap the house to silence', execute: 'Tap the house whose cards you steal' }[m.type];
      return `<div class="say">${t}</div><button class="btn sm alt" data-act="cancelmode">Cancel</button>`;
    }
    if (s.phase === 'negotiate') {
      const tongued = s.tongues.includes(ME);
      return `<div class="say">${tongued ? 'Your tongue is cut off: no ravens until the vote.' : `Tap a house to send a raven${s.rules.bribes && me.coins ? ' (and coins as a bribe)' : ''}.`}</div>
        <div class="row"><button class="btn" data-act="beat">${s.beat < s.maxBeat ? 'Listen: next beat' : 'Time! To the vote'}</button><button class="btn gold" data-act="early" style="font-size:20px">Vote now</button></div>`;
    }
    if (s.phase === 'vote') {
      if (ME in s.votes) return `<div class="say">Banner flown. Waiting for the others…</div>`;
      const assn = s.dur.kind === 'assassins';
      if (ui.sel == null) return `<div class="say">${assn ? 'Tap the house that should <b>lose a coin</b>.' : 'Tap the house whose banner you fly.'}${s.flags['late' + ME] ? ' (You see how the others voted.)' : ''}</div>`;
      return `<div class="say">Tap <b>${esc(sName(v, ui.sel))}</b> again to ${assn ? 'send the assassins' : 'fly their banner'}${ui.mow ? ' (Master of War revealed)' : ''}.</div>`;
    }
    if (s.phase === 'name' && s.sov === ME) return `<div class="say">You are the sovereign: tap a house to name it to the small council.</div>`;
    return `<div class="say">…</div>`;
  }
  function gameHTML() {
    const s = ui.s, v = E.viewFor(s, ME), me = v.houses[ME], R = s.rules;
    const next = E.payoutAmount(s, s.tracker);
    const order = v.houses.map((_, i) => i).filter(i => i !== ME).concat([ME]);
    return `<div class="screen game"><div class="bar-top"><button class="menubtn" data-act="sheet" data-s="menu" aria-label="Menu">☰</button>${statusHTML(s, v)}<div class="vault" aria-label="Your vault">🪙 ${me.coins}</div></div>
      <div class="throne"><div><small>Royal Treasury</small><b>🪙 ${s.treasury}</b></div><div><small>Next payout</small><b>${next}</b></div><div class="dur ${s.dur.kind}"><small>Duration card</small><b>${kindName(s.dur.kind)} · ${s.dur.secs}s</b></div></div>
      <div class="houses" style="--cols:${narrow() ? 2 : 3}">${order.map(i => houseTile(s, v, i)).join('')}</div>
      ${inboxHTML(s, v)}
      <div class="hand">${me.hand.length ? me.hand.map(id => cardHTML(s, v, id)).join('') : '<div class="ccard empty">No council card.<br>The sovereign may name you to the small council.</div>'}</div>
      <div class="actions">${sayHTML(s, v)}</div></div>`;
  }

  // ---------- overlays ----------
  function summaryHTML(s) {
    const L = s.last, v = E.viewFor(s, ME), hs = v.houses, over = s.phase === 'over';
    const title = L.outcome === 'assassins' ? 'The assassins strike' : L.outcome === 'repeat' ? `${esc(hs[L.winner].name)} stays sovereign` : `${esc(hs[L.winner].name)} takes the throne`;
    const votes = hs.map((h, i) => `<div class="vrow" style="--c:${h.color};animation-delay:${i * 90}ms"><b>${esc(h.name)}${i === ME ? ' (you)' : ''}</b><span class="arrow">${L.kind === 'assassins' ? 'strikes' : 'flies'}</span><span class="to" style="--c2:${hs[L.votes[i]].color}">${esc(hs[L.votes[i]].name)}</span></div>`).join('');
    const mx = Math.max(1, ...L.tally);
    const tally = hs.map((h, i) => ({ i, t: L.tally[i] })).sort((a, b) => b.t - a.t).map(({ i, t }) => `<div class="tallyrow"><span class="nm">${esc(hs[i].name)}</span><div class="bar"><i style="width:${t / mx * 100}%;background:${hs[i].color}"></i></div><span class="n">${t}</span></div>`).join('');
    const mine = L.before[ME], now = hs[ME].coins;
    const win = over ? `<h2>👑 ${s.winners.map(i => esc(hs[i].name) + (i === ME ? ' (you)' : '')).join(' and ')} ${s.winners.length > 1 ? 'win' : 'wins'}!</h2><p style="text-align:center;color:var(--dim)">${s.winners.includes(ME) ? 'Your savvy and ruthlessness have broken your fellow houses.' : 'They will despise you, and you them.'} ${s.round} rounds.</p>` : '';
    return `<div class="over-bg">${win}<h2>${over ? 'Last round' : `Round ${L.round}: ${title}`}</h2>${L.rps ? '<div class="say">Challengers tied: rock-paper-scissors decided it.</div>' : ''}${votes}<div class="panel" style="padding:10px">${tally}</div>
      <div class="events">${L.events.map(e => `<div>${esc(e)}</div>`).join('')}<div><b>Your vault: ${mine} → ${now}</b></div></div>
      ${over ? `<div class="row"><button class="btn gold" data-act="start">Play again</button><button class="btn" data-act="menu">Menu</button>${changed() ? '<button class="btn alt" data-act="lab">Rules Lab</button>' : ''}</div>` : `<button class="btn gold" data-act="continue">Continue</button>`}</div>`;
  }
  function lcHTML(s) {
    const v = E.viewFor(s, ME), hs = v.houses;
    const rows = ui.lcVoter == null
      ? Object.keys(s.votes).map(Number).filter(k => k !== ME).map(k => `<button class="vrow" style="--c:${hs[k].color};width:100%;text-align:left" data-act="lcvoter" data-i="${k}"><b>${esc(hs[k].name)}</b><span class="arrow">flies</span><span class="to" style="--c2:${hs[s.votes[k]].color}">${esc(hs[s.votes[k]].name)}</span></button>`).join('')
      : hs.map((h, i) => i !== ui.lcVoter ? `<button class="vrow" style="--c:${h.color};width:100%;text-align:left" data-act="lctarget" data-i="${i}"><b>${esc(h.name)}</b></button>` : '').join('');
    return `<div class="over-bg"><h2>The banners are up</h2><div class="say">${ui.lcVoter == null ? 'You hold the Lord Commander: tap a vote to change it…' : `…and tap who ${esc(hs[ui.lcVoter].name)} will vote for instead.`}</div>${rows}<button class="btn gold" data-act="lcpass">${ui.lcVoter == null ? 'Keep every vote' : 'Back'}</button></div>`;
  }
  function sheetHTML() {
    const sh = ui.sheet; if (!sh) return '';
    let body = '';
    if (sh.t === 'raven') {
      const s = ui.s, v = E.viewFor(s, ME), me = v.houses[ME], to = v.houses[sh.to];
      body = `<h3>Raven to <span style="color:${to.color === '#222' ? '#fff' : to.color}">House ${esc(to.name)}</span></h3>
        ${s.rules.bribes ? `<div class="ctl" style="border:0"><label>Bribe</label><div class="step"><button data-act="coin" data-d="-1">−</button><b>${sh.coins}</b><button data-act="coin" data-d="1">+</button></div><span>🪙 of ${me.coins}</span></div>` : ''}
        <div class="ravens">${D.ravens.map(r => `<button class="chip" data-act="send" data-id="${r.id}">${esc(r.text)}</button>`).join('')}</div><button class="btn alt" data-act="closesheet">Never mind</button>`;
    } else if (sh.t === 'how') body = `<div class="howto"><h3 style="font-size:28px">How to play Kingslayer</h3>${rulesText()}</div><button class="btn gold" data-act="closesheet">Got it</button>`;
    else if (sh.t === 'menu') body = `<h3>Menu</h3><button class="btn" data-act="sheet" data-s="how">How to play</button><div class="hint" style="font-size:15px;color:var(--dim)">Rules in this game: ${changed() ? changed() + ' changed from the 2022 rulebook' : 'the 2022 rulebook'}. Council cards: ${esc(labelCards())}.</div>
        <button class="btn ${ui.quit ? 'gold' : ''}" data-act="newgame">${ui.quit ? 'Tap again to abandon this game' : 'New game'}</button><button class="btn" data-act="settings">Settings</button>${TL.menu.html('btn')}<button class="btn" data-act="menu">Main menu</button>${LIB ? `<a class="btn" href="${D.library.href}">‹ Library</a>` : ''}<button class="btn alt" data-act="closesheet">Back to the table</button>`;
    else if (sh.t === 'tip') body = `<h3>${esc(sh.title)}</h3><p style="font-size:19px;line-height:1.4">${esc(sh.text)}</p><button class="btn gold" data-act="closesheet">Got it</button>${sh.more ? '<button class="btn alt" data-act="sheet" data-s="how">Full rules</button>' : ''}`;
    return `<div class="sheet-bg" data-act="bg"><div class="sheet ${sh.t === 'how' ? 'full' : ''}" data-stop="1">${body}</div></div>`;
  }

  // ---------- render + drive ----------
  function render() {
    let h = ui.screen === 'menu' ? menuHTML() : ui.screen === 'setup' ? setupHTML() : ui.screen === 'lab' ? labHTML() : gameHTML();
    if (ui.screen === 'game') {
      const s = ui.s;
      if (needSummary(s)) h += summaryHTML(s);
      else if (s.phase === 'after' && E.pending(s).includes(ME)) h += lcHTML(s);
    }
    h += sheetHTML();
    if (ui.toast) h += `<div class="toast">${esc(ui.toast)}</div>`;
    const keep = $.querySelector('.scroll'), top = keep ? keep.scrollTop : 0;
    $.innerHTML = h;
    const sc = $.querySelector('.scroll'); if (sc && top) sc.scrollTop = top;
  }
  const tipsSeen = {};
  function tipOnce(key, title, text, more) { if (!ui.teach || tipsSeen[key] || store.get('tip-' + key, false)) return false; tipsSeen[key] = true; store.set('tip-' + key, true); ui.sheet = { t: 'tip', title, text, more }; return true; }
  function drive() {
    const s = ui.s; if (!s) return render();
    if (!ui.sheet && s.phase === 'negotiate' && !needSummary(s)) {
      if (s.round === 1 && tipOnce('first', 'Your first round', 'Argue first: tap a house to send it a raven, with coins if you want to bribe. When everyone is ready, you each fly one other house’s banner at the same time. A new sovereign takes the Royal Treasury, and everyone who backed them gets a coin.', true)) { /* shown */ }
      else if (s.dur.kind === 'assassins') tipOnce('assassins', 'Assassins round', 'This round nobody becomes sovereign. Each vote a house receives costs it coins, so vote for the house you want to hurt, and make friends so they do not vote for you.');
      else if (E.viewFor(s, ME).houses[ME].hand.length) tipOnce('card', 'A council card', 'The sovereign named you to the small council. The card says what it does; some work by themselves, others have a button on the card.');
    }
    render();
  }
  function startGame() {
    if (HOST.start({ houses: ui.houses, level: ui.level, rules: clone(ui.rules) }) !== 'here') return;
    ui.ack = 0; ui.sheet = null; ui.mode = null; ui.sel = null; ui.mow = false; ui.quit = false; ui.screen = 'game'; drive();
  }
  const act = a => { const r = HOST.act(a); if (!r.ok) { toast('Not allowed: ' + r.error); return r; } ui.sel = null; ui.mow = false; return r; };

  function onTile(i) {
    const s = ui.s;
    if (needSummary(s)) return;
    if (ui.mode) {
      const m = ui.mode;
      if (m.type === 'sparrow') { if (m.a == null) { m.a = i; return render(); } const r = act({ type: 'sparrow', seat: ME, a: m.a, b: i }); ui.mode = null; if (r.ok) toast(r.correct ? `Caught them! ${r.got} coins to you.` : 'Wrong: nobody paid you.'); return drive(); }
      if (m.type === 'tongue') { act({ type: 'tongue', seat: ME, target: i }); ui.mode = null; return drive(); }
      if (m.type === 'execute') { act({ type: 'execute', seat: ME, target: i }); ui.mode = null; return drive(); }
    }
    if (s.phase === 'negotiate') { if (s.tongues.includes(ME)) return toast('Your tongue is cut off.'); ui.sheet = { t: 'raven', to: i, coins: 0 }; return render(); }
    if (s.phase === 'vote' && !(ME in s.votes) && !(E.pending(s).length && !E.pending(s).includes(ME))) {
      if (ui.sel !== i) { ui.sel = i; return render(); }
      const r = HOST.act({ type: 'vote', seat: ME, target: i, mow: ui.mow }); if (!r.ok) return toast('Not allowed');
      ui.sel = null; ui.mow = false; return drive();
    }
    if (s.phase === 'name' && s.sov === ME) { act({ type: 'name', seat: ME, target: i }); return drive(); }
  }

  const H = {
    resume() { HOST.resume(); }, setup() { ui.screen = 'setup'; render(); }, menu() { ui.sheet = null; ui.quit = false; if (ui.simCancel) ui.simCancel(); if (HOST.home('menu') === 'table') return; ui.screen = 'menu'; render(); }, lab() { ui.sheet = null; if (HOST.home('lab') === 'table') return; ui.screen = 'lab'; render(); },
    houses(d) { ui.houses = +d.n; store.set('houses', ui.houses); render(); }, level(d) { ui.level = d.k; store.set('level', ui.level); render(); },
    teach() { ui.teach = !ui.teach; store.set('teach', ui.teach); if (ui.teach) for (const k of ['first', 'assassins', 'card']) { store.set('tip-' + k, false); delete tipsSeen[k]; } render(); },
    start() { startGame(); },
    sheet(d) { ui.sheet = { t: d.s }; render(); }, closesheet() { ui.sheet = null; if (ui.screen === 'game') drive(); else render(); }, bg(d, e) { if (e.target.dataset.act === 'bg') { ui.sheet = null; render(); } },
    newgame() { if (!ui.quit) { ui.quit = true; return render(); } ui.quit = false; ui.sheet = null; startGame(); },
    tile(d) { onTile(+d.i); },
    coin(d) { const me = ui.s.houses[ME]; ui.sheet.coins = Math.max(0, Math.min(me.coins, ui.sheet.coins + (+d.d))); render(); },
    send(d) { const to = ui.sheet.to, coins = ui.sheet.coins; const r = act({ type: 'raven', seat: ME, to, msg: d.id, coins }); ui.sheet = null; if (r.ok) toast('Raven sent' + (coins ? ' with ' + coins + ' 🪙' : '')); render(); },
    beat() { act({ type: 'beat', seat: ME }); drive(); }, early() { act({ type: 'early', seat: ME }); drive(); },
    playcard(d) { act({ type: 'play', seat: ME, card: d.id }); toast('Played for this round'); drive(); },
    reveal() { act({ type: 'reveal', seat: ME }); const s = ui.s; toast('Council cards: ' + s.houses.map((h, i) => i !== ME && h.hand.length ? h.name + ': ' + h.hand.map(c => D.cards[c].title).join(', ') : '').filter(Boolean).join(' · ') || 'Nobody holds a card'); drive(); },
    mode(d) { ui.mode = { type: d.m, a: null }; render(); }, settings() { HOST.settings(() => render()); }, engine(d) { ui.sheet = null; render(); HOST.engineMenu(d.item); }, cancelmode() { ui.mode = null; render(); },
    late() { act({ type: 'vote', seat: ME, late: true }); drive(); }, mow() { ui.mow = !ui.mow; render(); },
    lcvoter(d) { ui.lcVoter = +d.i; render(); }, lctarget(d) { const r = act({ type: 'lc', seat: ME, voter: ui.lcVoter, target: +d.i }); ui.lcVoter = null; drive(); },
    lcpass() { if (ui.lcVoter != null) { ui.lcVoter = null; return render(); } act({ type: 'lc', seat: ME, pass: true }); drive(); },
    continue() { HOST.read(); drive(); },
    // lab
    num(d) { const c = D.lab.find(x => x.key === d.k), R = rules(); setRule(d.k, Math.max(c.min, Math.min(c.max, R[d.k] + (+d.d)))); render(); },
    tog(d) { setRule(d.k, !rules()[d.k]); render(); }, choice(d) { setRule(d.k, d.v); render(); },
    listitem(d) { const c = D.lab.find(x => x.key === d.k), a = rules()[d.k]; a[+d.i] = a[+d.i] >= c.max ? c.min : a[+d.i] + 1; setRule(d.k, a); render(); },
    listadd(d) { const a = rules()[d.k]; if (+d.d > 0) a.push(a.length ? a[a.length - 1] + 1 : 1); else if (a.length > 1) a.pop(); setRule(d.k, a); render(); },
    durkind(d) { const a = rules().duration; a[+d.i].kind = a[+d.i].kind === 'sovereign' ? 'assassins' : 'sovereign'; if (!a.some(x => x.kind === 'sovereign')) a[+d.i].kind = 'sovereign'; setRule('duration', a); render(); },
    dursecs(d) { const a = rules().duration, x = a[+d.i]; x.secs = Math.max(30, Math.min(180, x.secs + (+d.d))); setRule('duration', a); render(); },
    duradd() { const a = rules().duration; if (a.length < 12) a.push({ kind: 'sovereign', secs: 90 }); setRule('duration', a); render(); },
    durdel() { const a = rules().duration; if (a.length > 2) a.pop(); if (!a.some(x => x.kind === 'sovereign')) a[0].kind = 'sovereign'; setRule('duration', a); render(); },
    cardtog(d) { const a = rules().cards, k = a.indexOf(d.id); if (k >= 0) a.splice(k, 1); else a.push(d.id); setRule('cards', Object.keys(D.cards).filter(id => a.includes(id))); render(); },
    resetrules() { ui.rules = {}; saveRules(); render(); },
    savepreset() { const name = (document.getElementById('presetname').value || '').trim() || 'Preset ' + (ui.presets.length + 1); ui.presets.push({ name, rules: clone(ui.rules), note: ui.note }); store.set('presets', ui.presets); ui.presetName = ''; toast('Saved “' + name + '”'); },
    loadpreset(d) { const p = ui.presets[+d.i]; ui.rules = clone(p.rules); ui.note = p.note || ''; saveRules(); store.set('note', ui.note); render(); },
    delpreset(d) { ui.presets.splice(+d.i, 1); store.set('presets', ui.presets); render(); },
    simset(d) { ui.simSet[d.k] = d.k === 'level' ? d.v : +d.v; render(); },
    simrun() {
      const S = Object.assign({}, ui.simSet), key = JSON.stringify(S);
      ui.sim = { running: true, progress: 0, base: ui.simBase[key] || null, mine: null }; render();
      const o = { houses: S.houses, level: S.level, games: S.games, seed: 7 };
      const fin = () => { ui.sim.running = false; render(); };
      const mine = () => { ui.simCancel = Sim.run(rules(), o, p => { ui.sim.progress = (ui.sim.base ? 0 : 0.5) + p * (ui.sim.base ? 1 : 0.5); if (ui.screen === 'lab') render(); }, r => { ui.sim.mine = r; fin(); }); };
      if (ui.sim.base) mine(); else ui.simCancel = Sim.run({}, o, p => { ui.sim.progress = p * 0.5; if (ui.screen === 'lab') render(); }, r => { ui.sim.base = ui.simBase[key] = r; mine(); });
    },
  };
  $.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    if (el.dataset.act === 'bg' && e.target !== el) return;
    if (el.closest('[data-stop]') && el.dataset.act === 'bg') return;
    const f = H[el.dataset.act]; if (!f) return; if (el.dataset.act !== 'newgame' && el.dataset.act !== 'sheet') ui.quit = false;
    f(el.dataset, e);
  });
  $.addEventListener('input', e => { if (e.target.id === 'note') { ui.note = e.target.value; store.set('note', ui.note); } if (e.target.id === 'presetname') ui.presetName = e.target.value; });
  addEventListener('resize', () => { if (ui.screen !== 'lab') render(); });
  window.__ks = { ui, E, B, Sim };
  const reload = () => { ui.rules = store.get('rules', {}); ui.houses = store.get('houses', D.houseRange.default); ui.level = store.get('level', 'normal'); ui.teach = store.get('teach', true); ui.note = store.get('note', ''); ui.presets = store.get('presets', []); };
  return {
    ui, render, drive,
    // the engine's game, a fresh copy after every move (with the round last read); a game from elsewhere (a new one, Undo, online play) clears the screen's picks
    setGame(g, ack, fresh, me) { if (me >= 0 && g.houses[me]) ME = me; ui.s = g; ui.ack = ack; ui.screen = 'game'; if (fresh) { reload(); ui.sheet = null; ui.mode = null; ui.sel = null; ui.mow = false; ui.quit = false; ui.lcVoter = null; } },
    tipsAgain() { for (const k of ['first', 'assassins', 'card']) { store.set('tip-' + k, false); delete tipsSeen[k]; } },
    front(screen) { reload(); ui.s = null; ui.sheet = null; ui.mode = null; ui.quit = false; ui.screen = screen === 'lab' ? 'lab' : screen === 'setup' ? 'setup' : 'menu'; render(); },
  };
};
