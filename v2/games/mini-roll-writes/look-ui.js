/* Mini Roll & Writes: its screens. They started as version 1's, connected to the engine; this copy is version 2's own now, so change it here. */

const MiniRollWritesV1UI = (HOST) => {
  const D = GAME_DATA, G = D.games, E = Engine, $app = HOST.app();
  const NS = HOST.ns;
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(NS + k)); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { /* private window */ } };
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const prefs = { level: lsGet('level') || 'normal', sound: HOST.sound(), teach: lsGet('teach') !== false, tips: lsGet('tips') || {} };
  Sound.set(prefs.sound);
  const ui = { screen: 'menu', kind: null, cfg: { vs: 'cpu', level: prefs.level, rounds: 3, goal: 0, match: 3 }, s: null, hold: null, rolling: 0, menu: false, help: null, tip: null, viewer: null, dt: 0, tick: 0, pick: null, nums: [], keep: [], toast: null };
  // The way back to the library is only for somebody who came from it (the shelf links here with ?from=library); a link shared straight to this game shows nothing of the library.
  const fromLibrary = () => { let came = /[?&]from=library\b/.test(location.search); try { if (came) sessionStorage.setItem('tabletop-library-from', '1'); else { const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}; if (nav.type === 'navigate') sessionStorage.removeItem('tabletop-library-from'); else came = sessionStorage.getItem('tabletop-library-from') === '1'; } } catch (e) { /* no storage */ } return /^https?:$/.test(location.protocol) && came; };
  const LIB = fromLibrary();
  const other = E.other;
  const buildStamp = () => { const m = document.querySelector('meta[name=build]'), b = m ? m.content : ''; return b === '__BUILD__' ? 'local file' : b; };

  // ---------------------------------------------------------------- names, dice
  const name = seat => ui.s.vs === 'cpu' ? (seat === 0 ? 'You' : 'Computer') : 'Player ' + (seat + 1);
  const rv = n => 1 + Math.floor(Math.random() * n);
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function die(v, sides, o) {
    o = o || {}; const rolling = ui.rolling && o.roll !== false, val = rolling ? rv(sides) : v, cls = `die d${sides}${rolling ? ' tumble' : ''}${o.keep ? ' keep' : ''}${o.tap ? ' tap' : ''}`, st = `--ds:${o.size || 96}px`;
    const attrs = o.attr ? ' ' + o.attr : '';
    if (sides === 6) return `<div class="${cls}" style="${st}"${attrs}><div class="pips">${Array.from({ length: 9 }, (_, i) => `<i class="${(PIPS[val] || []).indexOf(i) >= 0 ? 'on' : ''}"></i>`).join('')}</div></div>`;
    return `<div class="${cls}" style="${st}"${attrs}>${val == null ? '?' : val}</div>`;
  }

  // ---------------------------------------------------------------- the screens
  function menuScreen() {
    return `<div class="screen menu">${LIB ? `<a class="libback" href="${D.library.href}">‹ Library</a>` : ''}<button class="snd" data-act="settings" aria-label="Settings">⚙️</button>
      <svg class="banner" viewBox="0 0 560 150" role="img" aria-label="A wizard hat among the stars"><g fill="#ffe9a8"><path d="M60 40l6 14 14 6-14 6-6 14-6-14-14-6 14-6z"/><path d="M500 30l5 11 11 5-11 5-5 11-5-11-11-5 11-5z"/><path d="M450 110l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/><path d="M110 112l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/></g>
        <g transform="translate(280 78)"><ellipse cx="0" cy="48" rx="120" ry="22" fill="#2b1f72" stroke="#f2c14e" stroke-width="5"/><path d="M-70 44 Q-30 -10 -8 -64 Q20 -30 18 -14 Q60 -4 70 44 Z" fill="#4a36ad" stroke="#f2c14e" stroke-width="5" stroke-linejoin="round"/><path d="M-66 30 Q0 50 66 30" fill="none" stroke="#f2c14e" stroke-width="9"/><g fill="#ffe9a8"><path d="M-14 8l4 8 8 4-8 4-4 8-4-8-8-4 8-4z"/><circle cx="26" cy="22" r="4"/></g></g></svg>
      <h1>${D.title}</h1><div class="sub">Four tiny dice games for two wizards</div>
      ${(() => { const x = HOST.saved(), k = x && x.state.g && x.state.g.kind; return x ? `<button class="btn gold" data-act="resume">Continue${G[k] ? ' ' + esc(G[k].title) : ''}</button>` : ''; })()}
      <div class="tiles">${Object.keys(G).map(k => `<button class="tile" data-act="pick" data-k="${k}"><i>2 players</i><div class="ic">${G[k].icon}</div><div><b>${esc(G[k].title)}</b><span>${esc(G[k].tag)}</span></div></button>`).join('')}</div>
      <div class="credit">A game by Patrick Blim-Hockberger · ${esc(buildStamp())}</div></div>`;
  }
  const chips = (key, items, cur) => items.map(([v, l]) => `<button class="chip${cur === v ? ' on' : ''}" data-act="cfg" data-k="${key}" data-v="${v}">${l}</button>`).join('');
  function setupScreen() {
    const k = ui.kind, c = G[k], cfg = ui.cfg;
    const opp = `<h3>Who do you play?</h3><div class="row">${D.levels.map(([v, l]) => `<button class="chip${cfg.vs === 'cpu' && cfg.level === v ? ' on' : ''}" data-act="opp" data-v="${v}">🤖 ${l}</button>`).join('')}<button class="chip${cfg.vs === 'pass' ? ' on' : ''}" data-act="opp" data-v="pass">👥 Pass &amp; Play</button></div>`;
    let more = '';
    if (k === 'darts') more = `<h3 style="margin-top:12px">How long?</h3><div class="row">${[[3, '3 rounds'], [4, '4 rounds'], [21, 'First to 21'], [25, 'First to 25']].map(([v, l]) => { const on = v <= 4 ? (!cfg.goal && cfg.rounds === v) : cfg.goal === v; return `<button class="chip${on ? ' on' : ''}" data-act="len" data-v="${v}">${l}</button>`; }).join('')}</div><h3 style="margin-top:12px">Match</h3><div class="row">${chips('match', [[3, 'Best of 3 games'], [1, 'One game']], cfg.match)}</div>`;
    if (k === 'ship') more = `<h3 style="margin-top:12px">Match</h3><div class="row">${chips('match', [[3, 'Best of 3 games'], [1, 'One game']], cfg.match)}</div>`;
    return `<div class="screen setup"><button class="libback" data-act="menu0">‹ Games</button><h1>${c.icon} ${esc(c.title)}</h1><div class="tag">${esc(c.tag)}</div>
      <div class="panel">${opp}${more}<h3 style="margin-top:12px">Help</h3><div class="row"><button class="chip${prefs.teach ? ' on' : ''}" data-act="teach">${prefs.teach ? '✓ ' : ''}Teach me as I play</button><button class="chip" data-act="help" data-k="${k}">📖 How to play</button></div></div>
      <button class="btn gold" data-act="start" style="min-width:260px">Play!</button></div>`;
  }

  function topbar(extra) { return `<div class="top"><button class="mbtn" data-act="menu" aria-label="Menu">☰</button><div class="ttl">${G[ui.kind].icon} ${esc(G[ui.kind].title)}${extra || ''}</div><div style="width:52px"></div></div>`; }
  function who(seat, big, small, act) { return `<div class="who${act ? ' act' : ''}"><small>${esc(name(seat))}${small ? ' · ' + small : ''}</small><b>${big}</b></div>`; }
  const matchLine = s => s.opts.match > 1 ? ` · game ${s.gameNo} · wins ${s.wins[0]}–${s.wins[1]}` : '';

  // ---- Wizard Darts
  const WALL_COL = ['#2fa37a', '#2fa37a', '#3a8fd1', '#3a8fd1', '#6a5be0', '#6a5be0', '#b05bd0', '#c44b95', '#d9593f', '#e0332f'];
  function dartsBoard(s) {
    const mine = pendingIsMine(s), c = G.darts;
    const rows = Array.from({ length: Math.max(s.pad.length, s.opts.goal ? 3 : s.opts.rounds) }, (_, i) => { const r = s.pad[i]; const cell = (p, seat) => r && r[seat] != null ? (p ? `<span class="hit">+${p}</span>` : `<span class="miss">0</span>`) : '·'; return `<tr><td>${i + 1}</td><td>${cell(r && r[0], 0)}</td><td>${cell(r && r[1], 1)}</td></tr>`; }).join('');
    const pad = `<div class="pad"><table><tr><th></th><th>${esc(name(0))}</th><th>${esc(name(1))}</th></tr>${rows}<tr class="tot"><td>Σ</td><td>${s.score[0]}</td><td>${s.score[1]}</td></tr></table></div>`;
    const goal = s.opts.goal ? `First to ${s.opts.goal}` : `Round ${Math.min(s.round, s.opts.rounds + 99)} of ${s.opts.rounds}${s.round > s.opts.rounds ? ' (extra)' : ''}`;
    let mid;
    if (s.phase === 'declare') mid = `<div class="hint">${mine ? `${esc(name(s.turn))}: set the wall — harder shots score more` : `${esc(name(s.turn))} is aiming…`}</div><div class="wall">${Array.from({ length: 10 }, (_, i) => i + 1).map(n => `<button class="wallb${mine ? '' : ' off'}" style="background:${WALL_COL[n - 1]}" data-act="wall" data-n="${n}"><b>${n}</b><small>${(11 - n) * 10}% · +${n}</small></button>`).join('')}</div>`;
    else if (s.phase === 'throw' || s.phase === 'gameover' || s.phase === 'matchover') {
      const lastHere = s.last && (s.phase !== 'throw');
      mid = `<div class="hint">${s.phase === 'throw' ? `${esc(name(s.turn))}: aim for ${s.n} or higher` : ''}</div>${die(s.phase === 'throw' ? (ui.rolling ? null : null) : (s.last ? s.last.roll : null), 10, { size: 130, tap: s.phase === 'throw' && mine, attr: 'data-act="throw"', roll: true })}<div class="hint">${s.phase === 'throw' ? (mine ? 'Tap the die to throw' : 'Throwing…') : ''}</div>`;
      if (s.phase === 'throw') mid = `<div class="hint">${esc(name(s.turn))} aims for <b>${s.n}</b> or higher (${(11 - s.n) * 10}%)</div>${die(null, 10, { size: 130, tap: mine, attr: 'data-act="throw"' })}<div class="hint">${mine ? 'Tap the die to throw' : 'Throwing…'}</div>`;
    }
    if (s.phase !== 'declare' && s.phase !== 'throw') mid = `<div class="hint">&nbsp;</div>` + die(s.last ? s.last.roll : null, 10, { size: 110, roll: false });
    return `<div class="scorebar">${who(0, s.score[0], '', s.phase !== 'gameover' && s.turn === 0)}${who(1, s.score[1], '', s.phase !== 'gameover' && s.turn === 1)}</div><div class="hint">${goal}${matchLine(s)}${s.adv != null ? ` · advantage: ${esc(name(s.adv))}` : ''}</div>${pad}${mid}`;
  }
  // ---- Target Practice
  function tpBoard(s) {
    const c = G.tp, foe = other(s.turn), mine = pendingIsMine(s), me = ui.s.vs === 'cpu' ? 0 : HOST.own() >= 0 ? HOST.own() : s.turn, hitI = s.phase === 'decide' ? E.tpHitIndex(s) : -1;
    const row = (seat, tapHit) => `<div class="cards">${c.cards.map((cd, i) => { const down = s.flipped[seat][i], glow = tapHit && hitI === i && !down; return `<div class="tcard${down ? ' down' : ''}${glow ? ' glow' : ''}" ${glow && mine ? 'data-act="take"' : ''}>${cd.join('/')}</div>`; }).join('')}</div>`;
    const topSeat = ui.s.vs === 'cpu' ? 1 : other(me), botSeat = ui.s.vs === 'cpu' ? 0 : me;
    let mid = '';
    if (s.phase === 'roll') mid = `<div class="hint">${mine ? 'Tap the dice to roll' : esc(name(s.turn)) + ' is rolling…'}</div><div class="row">${die(1, 6, { tap: mine, attr: 'data-act="troll"', size: 100, roll: false })}${die(2, 6, { tap: mine, attr: 'data-act="troll"', size: 100, roll: false })}</div>`;
    else if (s.phase === 'decide' || s.last) {
      const d = s.dice || (s.last && s.last.dice), sum = d ? d[0] + d[1] : 0;
      mid = `<div class="hint">${s.phase === 'decide' ? `${esc(name(s.turn))} rolled <b>${sum}</b>${hitI >= 0 ? ' — it hits!' : ''}` : ''}</div><div class="row">${d ? d.map((v, i) => die(v, 6, { size: 100, keep: s.phase === 'decide' && ui.keep.indexOf(i) >= 0, tap: mine && s.phase === 'decide' && s.left > 0, attr: `data-act="keepdie" data-i="${i}"` })).join('') : ''}</div>`;
      if (s.phase === 'decide' && mine) mid += `<div class="row">${s.left > 0 ? `<button class="btn gold" data-act="reroll" style="min-height:60px;font-size:21px">🎲 ${ui.keep.length ? 'Keep 1, roll the other' : 'Roll both again'}${s.left > 1 ? ' (' + s.left + ' left)' : ''}</button>` : ''}<button class="btn alt" data-act="endturn">${hitI >= 0 ? '' : 'End turn'}</button></div>`.replace('<button class="btn alt" data-act="endturn"></button>', '');
    }
    return `<div class="scorebar">${who(topSeat, E.tpLeft(s, botSeat === 0 ? 0 : botSeat), 'targets left', s.turn === topSeat)}${who(botSeat, E.tpLeft(s, topSeat), 'targets left', s.turn === botSeat)}</div>
      <div class="lbl">${esc(name(topSeat))}'s targets ← ${esc(name(botSeat))} is aiming here</div>${row(topSeat, s.turn === botSeat)}${mid}<div class="lbl">${esc(name(botSeat))}'s targets</div>${row(botSeat, s.turn === topSeat)}`
      .replace(`<div class="lbl">${esc(name(topSeat))}'s targets ← ${esc(name(botSeat))} is aiming here</div>`, `<div class="lbl">${esc(name(topSeat))}'s targets</div>`);
  }
  // ---- Where's the Lie?
  function lieBoard(s) {
    const c = G.lie, mine = pendingIsMine(s), roller = s.turn;
    const bar = seat => `<div class="who${s.turn === seat && s.phase !== 'gameover' ? ' act' : ''}"><small>${esc(name(seat))}</small><b>${s.score[seat]}</b><div class="prog"><i style="width:${Math.min(100, s.score[seat] / s.opts.goal * 100)}%"></i></div></div>`;
    let mid = '';
    const viewerSeat = ui.s.vs === 'cpu' ? 0 : HOST.own() >= 0 ? HOST.own() : ui.viewer;
    if (s.phase === 'roll') mid = `<div class="hint">${mine ? `${esc(name(roller))}: roll in secret` : esc(name(roller)) + ' is rolling…'}</div><div class="cup tapcup" style="--ds:150px" ${mine ? 'data-act="lroll"' : ''}>🥤</div><div class="hint">${mine ? 'Tap the cup' : ''}</div>`;
    else if (s.phase === 'claim') mid = `<div class="hint">${mine ? 'Your die (only you can see it):' : esc(name(roller)) + ' is looking at their die…'}</div>${mine ? die(s.secret, 10, { size: 120, roll: true }) : `<div class="cup" style="--ds:120px">🥤</div>`}${mine ? `<div class="hint">Say what you rolled — truth or lie:</div><div class="claimpad">${Array.from({ length: 10 }, (_, i) => `<button class="btn gold" data-act="claim" data-n="${i + 1}">${i + 1}</button>`).join('')}</div>` : ''}`;
    else if (s.phase === 'accuse') mid = `<div class="hint">${esc(name(roller))} says they rolled</div><div class="bigsay">${s.claim}</div>${mine ? `<div class="row"><button class="btn gold" data-act="accuse" data-y="1" style="background:linear-gradient(#ff8a98,#e0485a);color:#fff">🤥 Liar!</button><button class="btn gold" data-act="accuse" data-y="0">👍 I believe you</button></div>` : `<div class="hint">${esc(name(other(roller)))} is deciding…</div>`}`;
    else if (s.phase === 'brag') mid = `<div class="hint">${esc(name(roller))} said</div><div class="bigsay">${s.claim}</div>${mine ? `<div class="hint">You lied and got away with it! Reveal your die (${s.secret}) for +${c.bonus} point?</div><div class="row"><button class="btn gold" data-act="brag" data-y="1">Reveal +${c.bonus}</button><button class="btn alt" data-act="brag" data-y="0">Keep it secret</button></div>` : `<div class="hint">…</div>`}`;
    else if (s.last) { const l = s.last; mid = `<div class="hint">${esc(name(l.seat))} said</div><div class="bigsay">${l.claim}</div>${l.secret != null ? `<div class="hint">and rolled</div>${die(l.secret, 10, { size: 100, roll: false })}` : ''}`; }
    return `<div class="scorebar">${bar(0)}${bar(1)}</div><div class="hint">First to ${s.opts.goal}</div>${mid}`;
  }
  // ---- Wizard Battleship
  function shipBoard(s) {
    const c = G.ship, me = ui.s.vs === 'cpu' ? 0 : HOST.own() >= 0 ? HOST.own() : s.turn, foe = other(me), mine = pendingIsMine(s);
    const myLog = s.log.filter(e => e.seat === me), foeLog = s.log.filter(e => e.seat !== me);
    const radarTxt = (e, who2) => `${who2} 📡 around <b>${e.c}</b> (±${e.w}): ${e.yes ? '<b style="color:#6df0a8">something is near!</b>' : 'nothing there'}`;
    const logHtml = s.log.slice(-8).map(e => e.k === 'radar' ? `<div>${radarTxt(e, esc(name(e.seat)))}</div>` : `<div>${esc(name(e.seat))} 💥 attacked <b>${e.n}</b>: ${e.hit ? '<b style="color:#ff9a7a">destroyed!</b>' : 'miss'}</div>`).join('') || '<div style="opacity:.6">Nothing has happened yet.</div>';
    const attacked = {}; myLog.forEach(e => { if (e.k === 'attack') attacked[e.n] = e.hit ? 'hit' : 'miss'; });
    const pingN = {}; myLog.forEach(e => { if (e.k === 'radar' && e.yes) pingN[e.c] = 1; });
    const canAttack = s.phase === 'choose' && mine && ui.pick === 'attack';
    const grid = `<div class="sea">${Array.from({ length: c.range }, (_, i) => i + 1).map(n => `<button class="cell${attacked[n] ? ' ' + attacked[n] : ''}${canAttack ? '' : ' off'}" ${canAttack && !attacked[n] ? `data-act="attack" data-n="${n}"` : 'tabindex="-1"'}>${n}</button>`).join('')}</div>`;
    const myT = s.targets[me] ? `<div class="mymini">Your hidden numbers: ${s.targets[me].map((t, i) => `<span class="mn${s.dead[me][i] ? ' dead' : ''}">${t}</span>`).join('')}</div>` : '';
    let mid = '';
    if (s.phase === 'choose' && mine) mid = ui.pick === 'attack' ? `<div class="hint">Tap a number to attack it</div>` : `<div class="hint">${esc(name(s.turn))}: radar or attack?</div><div class="row"><button class="btn gold" data-act="mode" data-m="radar" style="min-height:64px">📡 Radar</button><button class="btn gold" data-act="mode" data-m="attack" style="min-height:64px;background:linear-gradient(#ff9a7a,#e0485a);color:#fff">💥 Attack</button></div>`;
    else if (s.phase === 'radarpick') mid = `<div class="hint">${mine ? 'Pick a die and how wide to look' : esc(name(s.turn)) + ' is using radar…'}</div><div class="row">${s.dice.map((v, i) => `<div style="text-align:center">${die(v, 20, { size: 104 })}${mine ? `<div class="row" style="margin-top:8px"><button class="btn" data-act="radarpick" data-p="${i}" data-w="0" style="min-height:48px;padding:0 14px">±${c.narrow}</button><button class="btn" data-act="radarpick" data-p="${i}" data-w="1" style="min-height:48px;padding:0 14px">±${c.wide}</button></div>` : ''}</div>`).join('')}</div>`;
    else mid = `<div class="hint">${s.phase === 'gameover' || s.phase === 'matchover' ? '' : esc(name(s.turn)) + ' is thinking…'}</div>`;
    return `<div class="scorebar">${who(me, s.dead[foe].filter(Boolean).length + '/' + c.targets, 'destroyed', s.turn === me)}${who(foe, s.dead[me].filter(Boolean).length + '/' + c.targets, 'destroyed', s.turn === foe)}</div>
      <div class="lbl">${esc(name(foe))}'s numbers — ${ui.pick === 'attack' && canAttack ? 'attack one' : 'attacked ✕ / destroyed 💥'}</div>${grid}${mid}<div class="log">${logHtml}</div>${myT}`;
  }
  function setupShip(s) {
    const c = G.ship, seat = E.pending(s).seat, n = ui.nums;
    return `<div class="top"><button class="mbtn" data-act="menu">☰</button><div class="ttl">${G.ship.icon} Hide your numbers</div><div style="width:52px"></div></div>
      <div class="hint">${esc(name(seat))}: tap two different numbers to hide</div><div class="sea">${Array.from({ length: c.range }, (_, i) => i + 1).map(x => `<button class="cell${n.indexOf(x) >= 0 ? ' mine' : ''}" data-act="setnum" data-n="${x}">${x}</button>`).join('')}</div>
      <div class="hint">${n.length} of ${c.targets} chosen</div><button class="btn gold" data-act="hide" ${n.length === c.targets ? '' : 'disabled'}>Hide them!</button>`;
  }

  const pendingIsMine = s => { const p = E.pending(s); if (!p || ui.hold || ui.rolling) return false; return s.vs === 'pass' ? (HOST.own() < 0 || p.seat === HOST.own()) : p.seat === 0; };
  function needViewer(s) {
    if (s.vs !== 'pass' || HOST.own() >= 0) return null; const p = E.pending(s); if (!p) return null;
    if (s.kind === 'lie') return ['roll', 'claim', 'brag'].indexOf(s.phase) >= 0 ? s.turn : s.phase === 'accuse' ? other(s.turn) : null;
    if (s.kind === 'ship' && s.phase === 'setup') return p.seat; return null;
  }

  function overPanel(s) {
    const w = s.winner, match = s.phase === 'matchover', you = s.vs === 'cpu' ? (w === 0 ? 'You win' : 'Computer wins') : name(w) + ' wins';
    const detail = s.kind === 'darts' ? `${s.score[0]} – ${s.score[1]}` : s.kind === 'lie' ? `${s.score[0]} – ${s.score[1]}` : '';
    return `<div class="sheet"><div class="box"><h2>${w === 0 && s.vs === 'cpu' ? '🏆 ' : ''}${you}${match ? ' the match!' : ' the game!'}</h2>${detail ? `<p>Final score ${detail}</p>` : ''}${s.opts.match > 1 ? `<p>Games won: ${name(0)} ${s.wins[0]} – ${s.wins[1]} ${name(1)}</p>` : ''}
      ${match || s.kind === 'lie' || (s.kind === 'tp') ? `<button class="btn gold" data-act="again">Play again</button>` : `<button class="btn gold" data-act="nextgame">Next game${s.kind === 'darts' || s.kind === 'ship' ? ` (${name(other(w))} has the ${s.kind === 'darts' ? 'advantage' : 'first move'})` : ''}</button>`}<button class="btn" data-act="menu0">Other games</button></div></div>`;
  }
  function holdBanner(h) { return `<div class="result ${h.tone || ''}" data-act="ack"><b>${h.title}</b>${h.body ? `<small>${h.body}</small>` : ''}<small style="color:#9a8bb5">Tap to continue</small></div>`; }
  function describe(s, prev, a) {
    const nm = seat => name(seat);
    if (s.kind === 'darts' && a.t === 'throw' && s.last) { const l = s.last; return { tone: l.hit ? 'good' : 'bad', title: l.hit ? `🎯 ${nm(l.seat)} hit! +${l.pts}` : `${nm(l.seat)} missed`, body: `Needed ${l.n} or more — rolled ${l.roll}` }; }
    if (s.kind === 'tp' && s.last && s.last !== prev.last) { const l = s.last, ph = s.phase; return { tone: l.hit >= 0 ? 'good' : 'bad', title: l.hit >= 0 ? `🎯 ${nm(l.seat)} hit the ${G.tp.cards[l.hit].join('/')}!` : `${nm(l.seat)} missed`, body: `Final total ${l.sum}${l.rerolled ? ' after ' + l.rerolled + ' re-roll' + (l.rerolled > 1 ? 's' : '') : ''}` }; }
    if (s.kind === 'lie' && s.phase === 'result') { const l = s.last, who2 = nm(l.seat), foe = nm(other(l.seat)); let t, b, tone;
      if (l.accused && l.lied) { t = `🕵️ Caught! ${nm(l.gain.seat)} scores ${l.gain.pts}`; b = `${who2} said ${l.claim} but rolled ${l.secret}`; tone = l.seat === 0 && s.vs === 'cpu' ? 'bad' : 'good'; }
      else if (l.accused) { t = `${foe} accused wrongly!`; b = `${who2} really rolled ${l.claim}: +${l.gain.pts} and another turn`; tone = 'good'; }
      else if (!l.lied) { t = `${who2} scores ${l.gain.pts}`; b = 'Nobody accused — and it was true'; tone = 'good'; }
      else { t = `${who2} scores ${l.gain.pts}`; b = l.revealed ? `It was a lie! Revealed (rolled ${l.secret}) for the bonus point` : 'Nobody accused'; tone = 'good'; }
      return { tone, title: t, body: b }; }
    if (s.kind === 'ship' && s.log.length > prev.logLen) { const e = s.log[s.log.length - 1]; return e.k === 'radar' ? { tone: e.yes ? 'good' : '', title: `📡 ${nm(e.seat)}: around ${e.c} (±${e.w})`, body: e.yes ? 'Something is within range!' : 'Nothing in range.' } : { tone: e.hit ? 'good' : 'bad', title: e.hit ? `💥 ${nm(e.seat)} destroyed ${e.n}!` : `${nm(e.seat)} attacked ${e.n}: miss`, body: '' }; }
    return null;
  }

  // ---------------------------------------------------------------- render
  function gameScreen() {
    const s = ui.s; let h;
    const nv = needViewer(s);
    if (nv != null && ui.viewer !== nv) return `<div class="handoff"><h2>Pass to ${esc(name(nv))}</h2><p>${s.kind === 'ship' ? 'Hide your numbers where the other wizard cannot see.' : s.kind === 'lie' ? 'Make sure nobody else is looking at the screen.' : ''}</p><button class="btn gold" data-act="seen">I'm ready</button></div>`;
    if (s.kind === 'ship' && s.phase === 'setup') h = setupShip(s);
    else h = topbar(s.opts.match > 1 && s.kind !== 'darts' ? '' : '') + '<div class="board">' + ({ darts: dartsBoard, tp: tpBoard, lie: lieBoard, ship: shipBoard }[s.kind])(s) + '</div>';
    return `<div class="screen">${h}</div>${ui.hold ? holdBanner(ui.hold) : ''}${(s.phase === 'gameover' || s.phase === 'matchover') && !ui.hold ? overPanel(s) : ''}`;
  }
  function sheets() {
    let h = '';
    if (ui.menu) h += `<div class="sheet" data-act="closemenu"><div class="box" data-stop="1"><h2>Menu</h2>${ui.kind ? `<button class="btn" data-act="help" data-k="${ui.kind}">📖 How to play ${esc(G[ui.kind].title)}</button>` : ''}<button class="btn" data-act="settings">⚙️ Settings</button>${ui.s ? TL.menu.html('btn', { icons: true }) : ''}<button class="btn" data-act="restart" ${ui.s ? '' : 'disabled'}>🔄 New game</button><button class="btn" data-act="menu0">🎲 Other games</button>${LIB ? `<a class="btn" href="${D.library.href}" style="text-decoration:none">‹ Back to the library</a>` : ''}<button class="btn gold" data-act="closemenu">Keep playing</button></div></div>`;
    if (ui.help) { const k = ui.help; h += `<div class="sheet" data-act="closehelp"><div class="box" data-stop="1"><h2>${esc(G[k].title)}</h2>${D.help[k].map(p => `<p>${esc(p)}</p>`).join('')}<h2 style="font-size:20px;margin-top:6px">Judgment calls</h2>${D.judgments.filter(j => j.indexOf(G[k].title) === 0 || (k === 'lie' && j.indexOf('Where') === 0)).map(p => `<p style="font-size:16px">${esc(p)}</p>`).join('')}<button class="btn gold" data-act="closehelp">Got it</button></div></div>`; }
    if (ui.tip) h += `<div class="sheet"><div class="box"><h2>💡 Tip</h2><p>${esc(ui.tip)}</p><button class="btn gold" data-act="tipok">OK</button></div></div>`;
    return h;
  }
  function render() {
    let h = ui.screen === 'menu' ? menuScreen() : ui.screen === 'setup' ? setupScreen() : gameScreen();
    $app.innerHTML = h + sheets();
  }

  // ---------------------------------------------------------------- doing things
  const isRoll = (s, a) => (s.kind === 'darts' && a.t === 'throw') || (s.kind === 'tp' && (a.t === 'roll' || a.t === 'reroll')) || (s.kind === 'lie' && a.t === 'roll') || (s.kind === 'ship' && a.t === 'radar');
  function act(a) {
    const s0 = ui.s; const prev = { last: s0.last, logLen: s0.log ? s0.log.length : 0 }, roll = isRoll(s0, a), r = HOST.act(a); const s = ui.s;
    if (!r.ok) { ui.toast = r.error; render(); return false; }
    ui.keep = []; ui.pick = (s.kind === 'ship' && s.phase === 'choose') ? ui.pick : null; if (s.kind === 'ship' && a.t !== 'attack') { /* keep mode until the attack is made */ }
    if (s.kind === 'ship' && (a.t === 'attack' || a.t === 'radarpick')) ui.pick = null;
    const done = () => { ui.rolling = 0; clearInterval(ui.tick); const hd = describe(s, prev, a); if (hd) { ui.hold = hd; Sound.play(hd.tone === 'good' ? 'hit' : hd.tone === 'bad' ? 'miss' : 'tap'); } if (s.phase === 'gameover' || s.phase === 'matchover') Sound.play('win'); render(); drive(); };
    if (roll) { ui.rolling = Date.now() + 650; Sound.play('roll'); clearInterval(ui.tick); ui.tick = setInterval(render, 90); render(); setTimeout(done, 700); } else done();
    return true;
  }
  function drive() {
    clearTimeout(ui.dt); const s = ui.s; if (!s || ui.screen !== 'game' || ui.hold || ui.rolling || ui.menu || ui.help || ui.tip || s.vs !== 'cpu' || !HOST.drives()) return;
    if (s.phase === 'gameover' || s.phase === 'matchover' || s.phase === 'result') return;
    const a = Bots.step(s); if (!a) return;
    ui.dt = setTimeout(() => { if (ui.s !== s || ui.hold || ui.rolling) return; act(a); }, D.ai.delay);
  }
  function tipFor(kind) { if (!prefs.teach || prefs.tips[kind]) return; prefs.tips[kind] = 1; lsSet('tips', prefs.tips); ui.tip = D.tips[kind]; }
  function startGame() {
    const cfg = ui.cfg, k = ui.kind;
    if (HOST.start(k, { vs: cfg.vs, level: cfg.level, rounds: cfg.rounds, goal: cfg.goal, match: cfg.match }) !== 'here') return; ui.screen = 'game'; ui.hold = null; ui.rolling = 0; ui.viewer = null; ui.nums = []; ui.keep = []; ui.pick = null;
    tipFor(k); render(); drive();
  }

  const A = {
    pick(el) { ui.kind = el.dataset.k; ui.screen = 'setup'; render(); },
    resume() { HOST.resume(); },
    menu0() { clearTimeout(ui.dt); ui.menu = false; ui.help = null; if (HOST.home() === 'table') return; ui.screen = 'menu'; ui.s = null; render(); },
    opp(el) { const v = el.dataset.v; if (v === 'pass') ui.cfg.vs = 'pass'; else { ui.cfg.vs = 'cpu'; ui.cfg.level = v; prefs.level = v; lsSet('level', v); } render(); },
    cfg(el) { ui.cfg[el.dataset.k] = +el.dataset.v; render(); },
    len(el) { const v = +el.dataset.v; if (v <= 4) { ui.cfg.rounds = v; ui.cfg.goal = 0; } else ui.cfg.goal = v; render(); },
    teach() { prefs.teach = !prefs.teach; lsSet('teach', prefs.teach); render(); },
    start() { startGame(); }, restart() { ui.menu = false; startGame(); }, again() { startGame(); },
    settings() { HOST.settings(() => render()); },
    menu() { ui.menu = true; render(); }, engine(t) { ui.menu = false; render(); HOST.engineMenu(t.dataset.item); }, closemenu() { ui.menu = false; render(); drive(); },
    help(el) { ui.menu = false; ui.help = el.dataset.k; render(); }, closehelp() { ui.help = null; render(); drive(); },
    tipok() { ui.tip = null; render(); drive(); },
    seen() { const nv = needViewer(ui.s); ui.viewer = nv; render(); },
    ack() { ui.hold = null; const s = ui.s; if (s.kind === 'lie' && s.phase === 'result') act({ t: 'continue' }); else { render(); drive(); } },
    nextgame() { act({ t: 'nextgame' }); },
    // darts
    wall(el) { if (!pendingIsMine(ui.s)) return; act({ t: 'declare', n: +el.dataset.n }); }, throw() { if (pendingIsMine(ui.s)) act({ t: 'throw' }); },
    // target practice
    troll() { if (pendingIsMine(ui.s)) act({ t: 'roll' }); },
    keepdie(el) { const i = +el.dataset.i, k = ui.keep.indexOf(i); if (k >= 0) ui.keep.splice(k, 1); else ui.keep = [i]; render(); },
    reroll() { const keep = ui.keep.slice(); act({ t: 'reroll', keep }); }, take() { if (pendingIsMine(ui.s)) act({ t: 'take' }); }, endturn() { act({ t: 'end' }); },
    // lie
    lroll() { if (pendingIsMine(ui.s)) act({ t: 'roll' }); }, claim(el) { act({ t: 'claim', n: +el.dataset.n }); },
    accuse(el) { act({ t: 'accuse', yes: el.dataset.y === '1' }); }, brag(el) { act({ t: 'brag', yes: el.dataset.y === '1' }); },
    // ship
    setnum(el) { const n = +el.dataset.n, i = ui.nums.indexOf(n); if (i >= 0) ui.nums.splice(i, 1); else if (ui.nums.length < G.ship.targets) ui.nums.push(n); render(); },
    hide() { const seat = E.pending(ui.s).seat; if (act({ t: 'setup', seat, nums: ui.nums.slice() })) { ui.nums = []; if (ui.s.vs === 'pass') ui.viewer = null; render(); } },
    mode(el) { if (el.dataset.m === 'radar') act({ t: 'radar' }); else { ui.pick = 'attack'; render(); } },
    attack(el) { act({ t: 'attack', n: +el.dataset.n }); },
    radarpick(el) { act({ t: 'radarpick', pick: +el.dataset.p, wide: el.dataset.w === '1' }); },
  };
  $app.addEventListener('click', ev => {
    const stop = ev.target.closest('[data-stop]'); const t = ev.target.closest('[data-act]');
    if (!t) return; if (stop && t !== stop && !stop.contains(t)) return;
    if (stop && t.dataset.act === 'closemenu' && ev.target.closest('[data-stop]') && !ev.target.closest('.btn')) return;
    const f = A[t.dataset.act]; if (f) { ev.stopPropagation(); f(t); }
  });
  window.__mrw = { ui, A, act, render, E };
  const loadPrefs = () => { prefs.level = lsGet('level') || 'normal'; prefs.sound = HOST.sound(); prefs.teach = lsGet('teach') !== false; prefs.tips = lsGet('tips') || {}; Sound.set(prefs.sound); };
  return {
    ui, render, drive, loadPrefs,
    // the engine's game, a fresh copy after every move; a game from elsewhere (Undo, online play, a reload) clears the screen's own picks
    setGame(s, fresh) { ui.s = s; ui.screen = 'game'; ui.kind = s.kind; ui.cfg = { vs: s.vs, level: s.level, rounds: s.opts.rounds, goal: s.opts.goal, match: s.opts.match }; if (fresh) { clearTimeout(ui.dt); clearInterval(ui.tick); ui.rolling = 0; ui.hold = null; ui.nums = []; ui.keep = []; ui.pick = null; ui.toast = null; } },
    // a new game has begun (from the setup screen, New game or Play again): as v1's start did
    started() { loadPrefs(); clearTimeout(ui.dt); ui.hold = null; ui.rolling = 0; ui.viewer = null; ui.nums = []; ui.keep = []; ui.pick = null; ui.menu = false; ui.help = null; tipFor(ui.kind); },
    front() { loadPrefs(); clearTimeout(ui.dt); clearInterval(ui.tick); ui.screen = 'menu'; ui.s = null; ui.menu = false; ui.help = null; ui.tip = null; ui.hold = null; ui.rolling = 0; render(); },
    stop() { clearTimeout(ui.dt); clearInterval(ui.tick); },
  };
};
