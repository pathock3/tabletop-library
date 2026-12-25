/* OMG Babies!: the v1 screens (games/omg-babies/index.html, its "ui" script), made by v2/tools/v1look.js with the changes in
   look-ui.patches.json. Do not edit by hand: change the patch list and run the tool. */

// Screens: menu, setup, the home board and turn (morning / afternoon / night), the recap of the computer parents' turns, the end.
const OmgBabiesV1UI = (HOST) => {
  const D = GAME_DATA, R = D.rules, E = Engine, B = Bots; let ME = 0;
  const $ = HOST.app();
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = { get(k, d) { try { const v = localStorage.getItem(HOST.ns + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(HOST.ns + k, JSON.stringify(v)); } catch (e) { /* no storage */ } } };
  const fromLibrary = () => { let came = /[?&]from=library\b/.test(location.search); try { if (came) sessionStorage.setItem('tabletop-library-from', '1'); else { const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}; if (nav.type === 'navigate') sessionStorage.removeItem('tabletop-library-from'); else came = sessionStorage.getItem('tabletop-library-from') === '1'; } } catch (e) { /* no storage */ } return /^https?:$/.test(location.protocol) && came; };
  const LIB = fromLibrary();
  const buildStamp = () => { const m = document.querySelector('meta[name=build]'), b = m ? m.content : ''; return b === '__BUILD__' ? 'local file' : b; };
  const ui = { screen: 'menu', s: null, sheet: null, hold: [], pick: null, goalPick: null, daycare: null, toast: '', recap: null, rolled: false, settings: E.cleanSettings(store.get('settings', {})), newBaby: null, quit: false };
  const saveSettings = () => store.set('settings', ui.settings);
  const F = D.faces;

  // ---------- art: a cartoon baby, different for every baby card ----------
  const SKIN = ['#f9d3b4', '#f2c19a', '#d9a07a', '#b97f5a', '#8a5a3c', '#fbe0c8'], HAIR = ['#6a3f1e', '#2b1d12', '#e0a838', '#b9501e', '#3a3a3a', '#f0c870'], SUIT = ['#ff8fb8', '#8ad4f0', '#ffd23f', '#8fe3c0', '#cdb4f0', '#ffb08a'];
  function babyFace(id, big) {
    const sk = SKIN[id % 6], hr = HAIR[(id * 5 + 1) % 6], su = SUIT[(id * 7 + 2) % 6], style = id % 4, eyes = id % 3;
    const tuft = [`<path d="M40 22Q50 6 60 22Q50 14 40 22Z" fill="${hr}"/>`, `<path d="M32 28Q50 4 68 28Q50 18 32 28Z" fill="${hr}"/>`, `<circle cx="50" cy="16" r="8" fill="${hr}"/><circle cx="40" cy="20" r="6" fill="${hr}"/><circle cx="60" cy="20" r="6" fill="${hr}"/>`, ''][style];
    const eye = [`<circle cx="38" cy="48" r="4.5" fill="#2b1d12"/><circle cx="62" cy="48" r="4.5" fill="#2b1d12"/><circle cx="39.5" cy="46.5" r="1.5" fill="#fff"/><circle cx="63.5" cy="46.5" r="1.5" fill="#fff"/>`, `<path d="M32 48Q38 42 44 48M56 48Q62 42 68 48" fill="none" stroke="#2b1d12" stroke-width="3.5" stroke-linecap="round"/>`, `<circle cx="38" cy="48" r="5.5" fill="#fff" stroke="#2b1d12" stroke-width="2.5"/><circle cx="62" cy="48" r="5.5" fill="#fff" stroke="#2b1d12" stroke-width="2.5"/><circle cx="39" cy="48.5" r="2.6" fill="#2b1d12"/><circle cx="61" cy="48.5" r="2.6" fill="#2b1d12"/>`][eyes];
    const mouth = id % 5 === 0 ? `<ellipse cx="50" cy="66" rx="6" ry="7" fill="#c0455a" stroke="#4a2f5a" stroke-width="2"/>` : `<path d="M42 64Q50 72 58 64" fill="none" stroke="#4a2f5a" stroke-width="3" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M22 100Q22 80 50 80Q78 80 78 100Z" fill="${su}" stroke="#4a2f5a" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="48" r="30" fill="${sk}" stroke="#4a2f5a" stroke-width="3"/><circle cx="20" cy="50" r="6" fill="${sk}" stroke="#4a2f5a" stroke-width="3"/><circle cx="80" cy="50" r="6" fill="${sk}" stroke="#4a2f5a" stroke-width="3"/>${tuft}${eye}<circle cx="30" cy="58" r="5" fill="#ff9aa8" opacity=".55"/><circle cx="70" cy="58" r="5" fill="#ff9aa8" opacity=".55"/>${mouth}</svg>`;
  }
  const babyEl = (b, i, o = {}) => `<button class="baby ${b.up ? '' : 'down'} ${o.pick ? 'pick' : ''} ${o.isNew ? 'new' : ''}" ${o.act ? `data-act="${o.act}" data-i="${i}"` : 'disabled'}>${babyFace(b.id)}${esc(D.babyNames[b.id])}</button>`;
  const toast = t => { ui.toast = t; render(); clearTimeout(toast.t); toast.t = setTimeout(() => { ui.toast = ''; render(); }, 1500); };
  const costChips = g => { const c = E.goalCost(g); return Object.entries(c).map(([k, n]) => `<span>${n}${F.find(f => f.id === k).icon}</span>`).join(''); };

  // ---------- menu ----------
  function menuHTML() {
    const S = ui.settings;
    return `<div class="screen menu">${LIB ? `<a class="libback" href="${D.library.href}">‹ Library</a>` : ''}<div class="logo">OMG<b>Babies!</b></div><div class="tagline">Take care of babies. Roll the dice. Clean up the poop. Collect the most Joy!</div>
      <div class="crib">${[0, 7, 14].map((id, k) => `<div class="bb" style="left:${[6, 36, 66][k]}%;top:${[18, 4, 22][k]}%;animation-delay:${k * .4}s">${babyFace(id)}</div>`).join('')}<div style="position:absolute;bottom:2%;font-size:54px">💩 ⭐ 🧸</div></div>
      <div class="stack"><div class="row" style="gap:6px">${[1, 3, 5, 7].map(n => `<button class="chip ${S.bots === n ? 'on' : ''}" data-act="bots" data-n="${n}">${n + 1} players</button>`).join('')}</div>
        <div class="row" style="gap:6px">${['easy', 'normal', 'hard'].map(k => `<button class="chip ${S.level === k ? 'on' : ''}" data-act="level" data-k="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}<button class="chip" data-act="rounds">${S.rounds} rounds ▸</button></div>
        ${HOST.canContinue() ? '<button class="btn go" data-act="resume">Continue</button>' : ''}<button class="btn ${HOST.canContinue() ? (ui.quit ? 'sun' : '') : 'go'}" data-act="newday">${HOST.canContinue() && ui.quit ? 'Tap again to start a new game' : 'Start the day!'}</button><div style="display:flex;gap:10px;width:100%"><button class="btn sky" style="flex:1;min-width:0;width:auto" data-act="sheet" data-s="how">How to play</button><button class="btn" style="flex:1;min-width:0;width:auto" data-act="settings">Settings</button></div></div>
      <div class="credit">A game by Emily &amp; Patrick Blim-Hockberger · ${esc(buildStamp())}</div></div>`;
  }

  // ---------- the game ----------
  const keyOf = (n, d) => n;
  function homeHTML(p, s) {
    const hm = E.home(p).length, mode = ui.daycare;
    const babies = p.babies.map((b, i) => babyEl(b, i, { act: mode ? 'daybaby' : null, pick: mode && mode.includes(i), isNew: ui.newBaby === i })).join('') || '<div class="say">No babies yet.</div>';
    const bolts = Array.from({ length: R.energyMax }, (_, i) => `<span class="pip ${i < p.energy ? '' : 'off'}">⚡</span>`).join('');
    return `<div class="home"><h3>Your Home <small>${hm === 1 ? '1 baby' : hm + ' babies'} at home${p.babies.length - hm ? ` · ${p.babies.length - hm} at daycare` : ''}</small></h3><div class="babies">${babies}</div>
      <div class="meters"><div class="meter"><small>Poop (−1 Joy per ${R.nightJoyPerPoops})</small>${p.poop ? Array.from({ length: Math.min(p.poop, 24) }, () => '<span class="pip">💩</span>').join('') : '<span style="opacity:.5">none!</span>'}${p.poop > 24 ? '+' + (p.poop - 24) : ''}</div><div class="meter"><small>Energy ${p.energy}</small>${bolts}</div></div>
      ${p.skills.length ? `<div class="say">Skills: ${p.skills.map(k => F.find(f => f.id === k).icon + ' +1 ' + F.find(f => f.id === k).name).join(' · ')}</div>` : ''}</div>`;
  }
  function morningHTML(s, p) {
    const e = p.energy, mode = ui.daycare;
    if (mode) return `<div class="say">Daycare: tap the babies to send to daycare (face down) or bring home (face up). <b>${mode.length}</b> picked.</div><div class="row"><button class="btn mint" data-act="daydo" ${mode.length && e >= R.daycareCost ? '' : 'disabled'}>Do it (${R.daycareCost}⚡)</button><button class="btn" data-act="daycancel">Cancel</button></div>`;
    return `<div class="say">Morning: spend Energy, or go straight to the afternoon. (You have ${e}⚡.)</div>
      <div class="tiles"><button class="tile" data-act="newbaby" ${e >= R.newBabyCost && s.babyDeck.length ? '' : 'disabled'}><b>👶 New Baby</b><small>${R.newBabyCost}⚡ · draw a baby (${s.babyDeck.length} left)</small></button>
      <button class="tile" data-act="daystart" ${e >= R.daycareCost && p.babies.length ? '' : 'disabled'}><b>🏠 Daycare</b><small>${R.daycareCost}⚡ · flip babies face down or up</small></button>
      <button class="tile" data-act="clean" ${e >= R.deepCleanCost ? '' : 'disabled'}><b>🧹 Deep Clean</b><small>${R.deepCleanCost}⚡ · lose all Poop, Joy and Energy</small></button>
      <button class="tile" data-act="toafternoon" style="background:var(--sun)"><b>☀️ To the afternoon</b><small>roll ${E.diceCount(p)} dice${p.skills.length ? ' + ' + p.skills.length + ' skill' : ''}</small></button></div>`;
  }
  function afternoonHTML(s, p) {
    const dice = p.dice.map((d, i) => { const f = F[d.f - 1]; return `<button class="die ${ui.hold.includes(i) ? 'sel' : ''} ${d.fixed ? 'fixed' : ''} ${ui.rolled ? 'roll' : ''}" style="background:${f.color}33" data-act="${d.fixed ? 'none' : 'die'}" data-i="${i}"><i>${f.icon}</i>${f.name}</button>`; }).join('') || '<div class="say">No dice left.</div>';
    const u = E.bestUse(p, p.dice), hm = E.home(p).length, goals = s.goalRow.map((gi, slot) => {
      if (gi == null) return '<div class="goal empty"></div>'; const g = D.goals[gi], ok = !!E.payment(p.dice, E.goalCost(g));
      return `<button class="goal ${ok ? 'ok' : ''} ${ui.goalPick === slot ? 'pick' : ''} ${g.type === 'Skill' ? 'skill' : ''}" data-act="goal" data-i="${slot}"><div style="display:flex;align-items:center"><span class="cost">${costChips(g)}</span>${g.type === 'Memory' ? `<span class="joyv">+${g.joy} Joy</span>` : '<span class="joyv" style="background:#bfeaff">Skill</span>'}</div><b>${esc(g.name)}</b>${g.type === 'Skill' ? `<small>forever +1 ${F.find(f => f.id === g.gives).name}</small>` : ''}${ui.goalPick === slot ? '<small><b>Tap again to buy</b></small>' : ''}</button>`;
    }).join('');
    const nh = hm, nightJoy = Math.floor((p.poop - u.poop) / R.nightJoyPerPoops);
    return `<div class="say">Afternoon: tap dice to pick the ones to reroll (${R.rerollCost}⚡ per reroll, you have ${p.energy}⚡). ⭐ is wild. Spend dice on Goals, then finish.</div><div class="dice">${dice}</div>
      <div class="row"><button class="btn sun" data-act="reroll" ${ui.hold.length && p.energy >= R.rerollCost ? '' : 'disabled'}>Reroll ${ui.hold.length || ''} (${R.rerollCost}⚡)</button><button class="btn mint" data-act="finish">Finish afternoon ▸</button></div>
      <div class="say">If you finish now: ${hm ? `<b>+${u.joy} Joy</b>` : 'no Joy (you need a baby at home)'} · 🧷 −${u.poop} poop · 😴 +${u.energy}⚡<br>Then night: −${nightJoy} Joy, +${nh} 💩, −${nh}⚡</div><h3>Goals to buy</h3><div class="goals">${goals}</div>`;
  }
  function nightHTML(s, p) {
    const m = s.summary, d = m.dice || {}, n = m.night || {}, a = m.after || {};
    return `<div class="night"><table><tr><th></th><th>Joy</th><th>Poop</th><th>Energy</th></tr><tr><td>Afternoon dice</td><td>+${d.joy || 0}</td><td>−${d.poop || 0}</td><td>+${d.energy || 0}</td></tr>${m.notes.length ? `<tr><td colspan="4">${esc(m.notes.join(' · '))}</td></tr>` : ''}
      <tr><td>Night</td><td>${n.joy || 0}</td><td>+${n.poop || 0}</td><td>${n.energy || 0}</td></tr><tr><th>Now</th><th>${a.joy}</th><th>${a.poop}</th><th>${a.energy}</th></tr></table></div><button class="btn go" data-act="next">Next ▸</button>`;
  }
  const waitHTML = s => `<div class="say"><b>${esc(s.players[s.turn].name)}</b> is taking their turn: ${{ morning: '🌅 Morning', afternoon: '☀️ Afternoon', night: '🌙 Night' }[s.phase] || ''}.</div>`;
  function gameHTML() {
    const s = ui.s, p = s.players[ME], my = s.turn === ME, over = s.phase === 'over';
    const rivals = s.players.map((q, i) => i === ME ? '' : `<div class="rival ${s.turn === i ? 'turn' : ''}"><b>${esc(q.name)}</b>${q.joy} Joy · best ${q.peak}<br>👶${E.home(q).length} 💩${q.poop} ⚡${q.energy}</div>`).join('');
    let panel = '';
    if (over) panel = finalHTML(s); else if (s.turn !== ME) panel = waitHTML(s); else if (s.phase === 'morning') panel = morningHTML(s, p); else if (s.phase === 'afternoon') panel = afternoonHTML(s, p); else panel = nightHTML(s, p);
    return `<div class="screen"><div class="bar"><button class="menubtn" data-act="sheet" data-s="menu" aria-label="Menu">☰</button><div class="round">Round ${Math.min(s.round, s.cfg.rounds)} of ${s.cfg.rounds}<small>${over ? 'Game over' : { morning: '🌅 Morning', afternoon: '☀️ Afternoon', night: '🌙 Night' }[s.phase]}</small></div><div class="joy"><b>${p.joy}</b><small>best ${p.peak}</small></div></div>
      <div class="rivals">${rivals}</div>${homeHTML(p, s)}<div class="panel" id="panel">${panel}</div></div>`;
  }
  function finalHTML(s) {
    const order = s.players.map((p, i) => i).sort((a, b) => s.players[b].peak - s.players[a].peak), win = s.winners;
    return `<div class="final"><h2 style="font-size:34px;text-align:center">🏆 ${win.map(i => i === ME ? 'You' : esc(s.players[i].name)).join(' and ')} ${win.length > 1 ? 'tie' : win[0] === ME ? 'win' : 'wins'}!</h2><p style="text-align:center;font-weight:800">The most Joy at any point wins.</p>
      ${order.map(i => `<div class="r ${win.includes(i) ? 'win' : ''}"><b>${i === ME ? 'You' : esc(s.players[i].name)}</b><span>${E.home(s.players[i]).length} babies · ${s.players[i].goals.length} goals</span><em>${s.players[i].peak}</em></div>`).join('')}</div><div class="row" style="margin-top:10px"><button class="btn go" data-act="play">Play again</button><button class="btn" data-act="menu">Menu</button></div>`;
  }
  function sheetHTML() {
    const sh = ui.sheet; if (!sh) return ''; let body = '';
    if (sh.t === 'how') body = `<div class="howto"><h3>How to play OMG Babies!</h3><p>You take care of babies. The player with the most <b>Joy at any point</b> wins. Play ${ui.settings.rounds} rounds; each turn has a Morning, an Afternoon and a Night.</p>
      <ul><li><b>Morning</b> (each costs ${R.newBabyCost}⚡): draw a <b>New Baby</b>; send babies to <b>Daycare</b> (face down: they are not in your Home) or bring them back; or <b>Deep Clean</b> (lose all Poop, Joy and Energy).</li>
      <li><b>Afternoon</b>: roll ${R.baseDice} dice plus 1 for each baby at home (at most ${R.maxDice}). Reroll any dice for ${R.rerollCost}⚡. 💡 Learn, 👟 Move, 💬 Social, 🧷 Diaper (removes up to ${R.diaperRemoves} Poop each), 😴 Rest (+${R.restGives}⚡ each), ⭐ Play (wild).</li>
      <li><b>Joy</b> (you need a baby at home): matching Learn, Move or Social dice: 2 of a kind 1 Joy, 3 → 2, 4 → 4, 5 → 6 … 10 → 15.</li>
      <li><b>Goals</b>: spend dice to buy a Memory (gain its Joy) or a Skill (a permanent extra die face).</li>
      <li><b>Night</b>: −1 Joy per ${R.nightJoyPerPoops} Poop, then +1 Poop and −1⚡ for each baby at home.</li></ul></div><button class="btn go" data-act="closesheet">Got it</button>`;
    else if (sh.t === 'menu') body = `<h3>Menu</h3><button class="btn sky" data-act="sheet" data-s="how">How to play</button><button class="btn ${ui.quit ? 'sun' : ''}" data-act="newgame">${ui.quit ? 'Tap again to abandon this game' : 'New game'}</button><button class="btn" data-act="settings">Settings</button><button class="btn" data-act="engine">Undo, online play and more</button><button class="btn" data-act="menu">Main menu</button>${LIB ? `<a class="btn" href="${D.library.href}">‹ Library</a>` : ''}<button class="btn go" data-act="closesheet">Back to the babies</button>`;
    else if (sh.t === 'recap') body = `<h3>While you slept…</h3>${ui.recap.map(r => `<div class="li"><b>${esc(r.name)}</b>: ${r.joy >= 0 ? '+' : ''}${r.joy} Joy now (${r.joy2} Joy, best ${r.peak}). ${esc(r.notes)}</div>`).join('')}<button class="btn go" data-act="closesheet">${ui.s.phase === 'over' ? 'See the winner' : 'My turn!'}</button>`;
    return `<div class="sheet-bg" data-act="bg"><div class="sheet">${body}</div></div>`;
  }
  function render() {
    let h = ui.screen === 'menu' ? menuHTML() : gameHTML(); h += sheetHTML(); if (ui.toast) h += `<div class="toast">${esc(ui.toast)}</div>`;
    const pn = $.querySelector('#panel'), top = pn ? pn.scrollTop : 0; $.innerHTML = h; const n = $.querySelector('#panel'); if (n && top) n.scrollTop = top; ui.newBaby = null; ui.rolled = false;
  }

  // ---------- flow ----------
  function start() { ui.sheet = null; ui.quit = false; HOST.start(ui.settings); }
  function afterNight() { // you tapped Next: the computer parents take their turns at once (an engine move), then the recap waits for you
    if (!HOST.act({ type: 'next' }).ok) return; const recap = HOST.recap();
    ui.recap = recap; ui.hold = []; ui.goalPick = null; ui.sheet = recap.length ? { t: 'recap' } : null; render();
  }
  const act = a => { const r = HOST.act(a); if (!r.ok) toast({ energy: 'Not enough Energy', cost: 'You cannot pay for that', deck: 'No more babies' }[r.error] || 'Not allowed'); return r; };
  const H = {
    play() { start(); }, resume() { HOST.resume(); }, newday() { if (HOST.canContinue() && !ui.quit) { ui.quit = true; return render(); } ui.quit = false; start(); }, menu() { ui.sheet = null; ui.quit = false; HOST.home(); },
    bots(d) { ui.settings.bots = +d.n; saveSettings(); render(); }, level(d) { ui.settings.level = d.k; saveSettings(); render(); },
    rounds() { const r = ui.settings.rounds + 2; ui.settings.rounds = r > 11 ? 3 : r; ui.settings = E.cleanSettings(ui.settings); saveSettings(); render(); },
    sheet(d) { ui.sheet = { t: d.s }; render(); }, closesheet() { ui.sheet = null; render(); }, bg() { H.closesheet(); },
    newgame() { if (!ui.quit) { ui.quit = true; return render(); } ui.quit = false; start(); },
    newbaby() { const r = act({ type: 'newBaby' }); if (r.ok) { ui.newBaby = ui.s.players[ME].babies.length - 1; render(); } },
    daystart() { ui.daycare = []; render(); }, daybaby(d) { const i = +d.i, m = ui.daycare, k = m.indexOf(i); if (k >= 0) m.splice(k, 1); else m.push(i); render(); },
    daydo() { const r = act({ type: 'daycare', babies: ui.daycare }); ui.daycare = null; render(); }, daycancel() { ui.daycare = null; render(); },
    clean() { if (act({ type: 'deepClean' }).ok) { toast('All clean (and tired)'); } },
    toafternoon() { ui.hold = []; ui.goalPick = null; if (act({ type: 'toAfternoon' }).ok) { ui.rolled = true; render(); } },
    die(d) { const i = +d.i, k = ui.hold.indexOf(i); if (k >= 0) ui.hold.splice(k, 1); else ui.hold.push(i); render(); },
    reroll() { const r = act({ type: 'reroll', dice: ui.hold }); if (r.ok) { ui.hold = []; ui.rolled = true; render(); } },
    goal(d) { const slot = +d.i; if (ui.goalPick !== slot) { ui.goalPick = slot; return render(); } const gi = ui.s.goalRow[slot], gname = gi == null ? '' : D.goals[gi].name; const r = act({ type: 'buy', slot }); ui.goalPick = null; ui.hold = []; if (r.ok) toast('Got it: ' + gname); else render(); },
    finish() { ui.hold = []; ui.goalPick = null; act({ type: 'finish' }); render(); }, next() { afterNight(); }, none() {}, settings() { HOST.settings(); }, engine() { ui.sheet = null; render(); HOST.engineMenu(); },
  };
  $.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el) return; if (el.dataset.act === 'bg' && e.target !== el) return; const f = H[el.dataset.act]; if (!f) return; if (!['newgame', 'sheet', 'newday'].includes(el.dataset.act)) ui.quit = false; f(el.dataset); });
  window.__ob = { ui, E, B };
  return {
    ui, render,
    // the engine's game, a fresh copy after every move; from elsewhere (Undo, online play, a reload) the screen's own picks start afresh
    showRecap(list) { ui.recap = list; ui.sheet = { t: 'recap' }; },
    setGame(s, fresh, me) { if (me !== undefined) ME = me; ui.s = s; ui.screen = 'game'; if (fresh) { ui.hold = []; ui.goalPick = null; ui.daycare = null; ui.sheet = null; ui.recap = null; ui.quit = false; } },
    front() { ui.screen = 'menu'; ui.s = null; ui.sheet = null; ui.quit = false; render(); },
  };
};
