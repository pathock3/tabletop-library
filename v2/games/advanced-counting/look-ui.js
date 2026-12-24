/* Advanced Counting: the v1 screens (games/advanced-counting/index.html, its "ui" script), made by v2/tools/v1look.js with the changes in
   look-ui.patches.json. Do not edit by hand: change the patch list and run the tool. */

const AdvancedCountingV1UI = (HOST) => {
  'use strict';
  const D = GAME_DATA, T = D.texts, E = Engine, P = Engine.Profiles;
  const root = HOST.app();
  const BUILD = (() => { const m = document.querySelector('meta[name=build]'); const v = m ? m.content : ''; return !v || v.startsWith('__') ? 'local file' : v; })();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------------- remembered on this device (if the browser allows) ----------------
  const NS = HOST.ns;
  const STORE_KEY = NS + 'profiles', SOUND_KEY = NS + 'sound';
  const pref = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, String(v)); } catch (e) { /* storage unavailable: fine */ } },
  };

  const seedParam = (/[?&]seed=(\d+)/.exec(location.search) || [])[1];      // ?seed=7 makes every deal repeatable (for testing)
  let dealNo = 0;
  const nextSeed = () => (seedParam !== undefined ? (Number(seedParam) + dealNo++) >>> 0 : Math.floor(Math.random() * 4294967296));

  const ui = {
    screen: 'menu',              // 'menu' | 'scores' | 'play'
    store: P.restore(pref.get(STORE_KEY)),
    sound: pref.get(SOUND_KEY) !== 'off',
    profileMenu: null,           // null | 'list' | 'rename'
    rules: false, gameMenu: false,
    mode: 'climb',               // 'climb' | 'practice'
    settings: false,             // the Settings panel (main menu) is open
    lockMs: D.ui.resultsLockMs, okReadyAt: 0,   // see resultsLockMs
    round: null, results: null, built: null,
    now: () => performance.now(),            // tests may replace this clock
    build: BUILD,
  };
  const audio = Sound.create({ data: D.sound, AudioContext: window.AudioContext || window.webkitAudioContext });
  audio.setEnabled(ui.sound);
  const sfx = (name, pitch = 1, afterMs = 0) => { const go = () => { try { audio.play(name, pitch); } catch (e) { /* sound never breaks the game */ } }; if (afterMs) setTimeout(go, afterMs); else go(); };
  const reduced = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const saveStore = () => pref.set(STORE_KEY, P.serialize(ui.store));
  const profile = () => P.current(ui.store);

  // sizes from the data block
  function applyMetrics() {
    const U = D.ui, s = document.documentElement.style;
    const small = window.innerWidth <= U.smallPhoneMaxWidth || window.innerHeight <= U.smallPhoneMaxHeight;
    s.setProperty('--btn-h', U.menuButtonHeight + 'px');
    s.setProperty('--continue-h', U.continueHeight + 'px');
    s.setProperty('--start-h', (small ? U.startHeightSmall : U.startHeight) + 'px');
    s.setProperty('--start-pct', U.startWidthPct);
    s.setProperty('--flip-ms', U.flipMs + 'ms');
    s.setProperty('--shake-ms', U.shakeMs + 'ms');
    s.setProperty('--results-delay', U.resultsDelayMs + 'ms');
    document.documentElement.classList.toggle('reduced', reduced());
  }

  // ---------------- game flow ----------------
  function dealRound(levelIndex, practice) {
    ui.mode = practice ? 'practice' : 'climb';
    if (HOST.deal(levelIndex, practice, nextSeed(), ui.now()) !== 'table') return;
    ui.results = null; ui.gameMenu = false; ui.rules = false; ui.screen = 'play'; ui.built = null;
    render();
    sfx('riffle');
  }
  const startClimb = (levelIndex = 0) => dealRound(levelIndex, false);       // Start: level A.  Continue: the first level not yet beaten.
  const goMenu = () => { ui.screen = 'menu'; ui.round = null; ui.results = null; ui.built = null; ui.gameMenu = false; ui.rules = false; ui.profileMenu = null; render(); };
  const goScores = () => { ui.screen = 'scores'; ui.round = null; ui.results = null; ui.built = null; ui.profileMenu = null; render(); };

  function setRules(open) {
    if (ui.rules === open) return;
    ui.rules = open; ui.gameMenu = false;
    const r = ui.round;
    if (r) { if (open) HOST.pause(ui.now()); else if (!document.hidden) HOST.resume(ui.now()); }
    render();
  }
  document.addEventListener('visibilitychange', () => {
    const r = ui.round; if (!r) return;
    if (document.hidden) { audio.suspend(); HOST.pause(ui.now()); } else if (!ui.rules) HOST.resume(ui.now());
  });

  function finishRound(res) {
    const p = profile(), prevRec = P.recordsFor(p, res.levelIndex), prevHi = P.highestIndex(p);       // what the records were BEFORE this round
    let badges = { level: false, mistakes: false, time: false };
    if (!res.practice) { badges = P.applyResult(p, res).badges; saveStore(); }
    // beside every stat that did not set a record, the record it was up against ("how close was I?")
    const best = {
      level: prevHi >= 0 && !badges.level ? E.levels[prevHi].id : null,
      mistakes: prevRec && !badges.mistakes ? String(prevRec.mistakes) : null,
      time: prevRec && !badges.time ? E.formatTime(prevRec.timeMs) : null,
    };
    ui.results = { level: res.levelId, mistakes: res.mistakes, time: E.formatTime(res.timeMs), badges, best, practice: res.practice };
    ui.okReadyAt = ui.lockMs ? performance.now() + D.ui.resultsDelayMs + ui.lockMs : 0;
    if (ui.lockMs) setTimeout(() => { const b = root.querySelector('.results .ok'); if (b) b.classList.remove('wait'); }, D.ui.resultsDelayMs + ui.lockMs + 20);
  }
  function okTap() {
    const r = ui.round;
    if (!r || !ui.results) return;
    if (performance.now() < ui.okReadyAt) return;                  // the results always get seen first
    if (r.practice) { HOST.home('scores'); return; }
    if (r.levelIndex + 1 < E.levelCount()) dealRound(r.levelIndex + 1, false); else HOST.home('menu');
  }

  // ---------------- the board ----------------
  let boardEl = null;
  const cardEls = () => (boardEl ? Array.from(boardEl.children) : []);
  const cardInner = n => `<div class="lift"><div class="inner"><div class="face"><b class="num">${n}</b></div><div class="back"></div></div></div>`;
  const cardHTML = (n, i) => `<div class="card${n > 9 ? ' n2' : ''}" data-pos="${i}">${cardInner(n)}</div>`;
  function fitHero() {
    const hero = root.querySelector('.hero'), fan = root.querySelector('.fan');
    if (!hero || !fan) return;
    const f = E.fitCards(2, 2, hero.clientWidth - 30, hero.clientHeight - 48);
    fan.style.setProperty('--cw', Math.min(f.w, 150) + 'px'); fan.style.setProperty('--ch', Math.min(f.h, 150 / D.layout.aspectTall) + 'px'); fan.style.setProperty('--gap', f.gap + 'px'); fan.style.setProperty('--rad', Math.round(f.w * 0.09) + 'px');
    fan.classList.add('big');
  }
  function fitBoard() {
    fitHero();
    if (!boardEl) return;
    const wrap = boardEl.parentElement, r = ui.round, pad = D.ui.boardPadding;
    const W = wrap.clientWidth - 2 * pad, H = wrap.clientHeight - 2 * pad;
    if (W <= 0 || H <= 0) return;
    const f = E.fitCards(r.def.rows, r.def.cols, W, H);
    boardEl.style.setProperty('--cw', f.w + 'px'); boardEl.style.setProperty('--ch', f.h + 'px'); boardEl.style.setProperty('--gap', f.gap + 'px'); boardEl.style.setProperty('--rad', Math.round(f.w * 0.09) + 'px');
    boardEl.style.gridTemplateColumns = `repeat(${r.def.cols}, ${f.w}px)`;
    boardEl.classList.toggle('big', f.big);
  }
  // Turn card el over (down = face down) after delay ms, with a little lift.
  function turn(el, down, delay) {
    const lift = el.firstElementChild;
    el.style.setProperty('--d', (reduced() ? 0 : delay) + 'ms');
    el.classList.toggle('down', down);
    if (!reduced()) {
      lift.style.setProperty('--d', delay + 'ms');
      const useB = lift.classList.contains('pulse');
      lift.classList.remove('pulse', 'pulse2', 'pop', 'nope'); void lift.offsetWidth; lift.classList.add(useB ? 'pulse2' : 'pulse');
    }
  }
  // Make the cards on the table match the round.  delays (per card) stagger the turning.
  function syncCards(delays) {
    const r = ui.round, els = cardEls();
    els.forEach((el, i) => {
      const wantDown = !r.faceUp[i];
      if (el.classList.contains('down') !== wantDown) turn(el, wantDown, delays ? delays[i] : 0);
      el.classList.toggle('done', r.faceUp[i] && (r.phase === 'recall' || r.phase === 'done'));
    });
  }
  function syncDock() {
    const r = ui.round, btn = root.querySelector('.flip'); if (!btn) return;
    const label = E.primaryLabel(r);
    btn.textContent = label || T.flip;
    btn.hidden = !label || !!ui.results;
  }

  // ---------------- screens ----------------
  function profileHTML() {
    const cur = profile(), open = ui.profileMenu;
    let drop = '';
    if (open === 'list') {
      drop = `<div class="pdrop" role="menu">${ui.store.profiles.map(p => `<button class="pitem${p.id === cur.id ? ' cur' : ''}" data-act="pick" data-id="${esc(p.id)}"><span class="tick">${p.id === cur.id ? '✓' : ''}</span><span class="nm">${esc(p.name)}</span></button>`).join('')}${ui.store.profiles.length < D.profiles.max ? `<button class="pitem add" data-act="newprofile">${T.newProfile}</button>` : ''}<button class="pitem quiet" data-act="rename">${T.rename}</button></div>`;
    } else if (open === 'rename') {
      drop = `<form class="pdrop prename" data-form="rename"><input id="rename" type="text" maxlength="${D.profiles.maxNameLength}" value="${esc(cur.name)}" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Profile name"><button type="submit" aria-label="Save name">✓</button></form>`;
    }
    return `${open ? '<div class="scrim" data-act="closeprofile"></div>' : ''}<div class="profile"><button class="pbtn" data-act="profile" aria-label="Profile"><span class="who">☺</span><span class="pname">${esc(cur.name)}</span><span class="chev">▴</span></button>${drop}</div>`;
  }
  // The way back to the library is only for somebody who came from it: the shelf links here with ?from=library (a reload remembers it; a link typed or pasted in is a fresh visit and does not), a link you share goes straight to this game with nothing of the library in it.
  const fromLibrary = () => { let came = /[?&]from=library\b/.test(location.search); try { if (came) sessionStorage.setItem('tabletop-library-from', '1'); else { const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}; if (nav.type === 'navigate') sessionStorage.removeItem('tabletop-library-from'); else came = sessionStorage.getItem('tabletop-library-from') === '1'; } } catch (e) { /* no storage: only a page opened from the shelf shows it */ } return /^https?:$/.test(location.protocol) && came; };
  const libraryLink = () => (D.library && fromLibrary() ? `<a class="libback" href="${esc(D.library.href)}"><span aria-hidden="true">‹</span> ${esc(D.library.name)}</a>` : '');
  function continueHTML() {
    const ci = P.continueIndex(profile());
    const back = HOST.resumeLabel();
    return (back ? `<button class="cont" data-act="resume">${esc(back)}</button>` : '') + (ci === null ? '' : `<button class="cont" data-act="continue" data-i="${ci}">${esc(T.continueAt.replace('{L}', E.levels[ci].id))}</button>`);
  }
  function menuHTML() {
    const fan = [3, 1, 4, 2].map((n, i) => `<div class="card" style="--i:${i}">${cardInner(n)}</div>`).join('');
    const lib = libraryLink();
    return `<div class="screen menu${lib ? ' haslib' : ''}">
      ${lib}
      <header class="head"><h1 class="title">${esc(D.title)}</h1><p class="tag">${esc(T.tagline)}</p></header>
      <div class="buttons"><button class="btn" data-act="scores">${esc(T.highScores)}</button><button class="btn" data-act="howto">${esc(T.howToPlay)}</button><button class="quiet" data-act="settings">${esc(T.settings)}</button></div>
      <div class="hero"><div class="fan" aria-hidden="true">${fan}</div></div>
      <footer class="bottom">${profileHTML()}<button class="gold start" data-act="start">${esc(T.start)}</button>${continueHTML()}</footer>
      <p class="credit by">By Patrick Blim-Hockberger · Version ${esc(BUILD)}</p>
    </div>`;
  }
  function scoresHTML() {
    const p = profile(), hi = P.highestIndex(p);
    const rows = E.levels.map(L => {
      const rec = P.recordsFor(p, L.index);
      return `<button class="row${L.index === hi ? ' hi' : ''}" data-act="practice" data-i="${L.index}"><span class="rl">${L.id}</span><span class="rg">${L.rows}×${L.cols}</span>`
        + `<span class="rt${rec ? '' : ' none'}">${rec ? E.formatTime(rec.timeMs) : T.noRecord}</span><span class="rm${rec ? '' : ' none'}">${rec ? rec.mistakes : T.noRecord}</span><span class="ch">▸</span></button>`;
    }).join('');
    return `<div class="screen scores">
      <div class="shead"><button class="back-btn" data-act="back" aria-label="Back">‹</button><h2>${esc(T.highScoresTitle)}</h2><span></span></div>
      <div class="sub"><span>${esc(p.name)}</span>${hi >= 0 ? `<span class="hi">★ ${E.levels[hi].id}</span>` : ''}</div>
      <div class="colh"><span>${T.scoreColumns[0]}</span><span>${T.scoreColumns[1]}</span><span>${T.scoreColumns[2]}</span><span>${T.scoreColumns[3]}</span><span></span></div>
      <div class="rows scroll">${rows}</div>
    </div>`;
  }
  function rulesHTML() {
    const steps = T.steps.map(s => `<div class="step"><div class="mini">${s.cards.map((n, i) => `<div class="mc${s.down.includes(i) ? ' dn' : ''}">${n}</div>`).join('')}</div><b>${esc(s.title)}</b><span>${esc(s.note)}</span></div>`).join('');
    return `<div class="over rules" data-act="noop"><div class="sheet"><h2>${esc(T.rulesTitle)}</h2><div class="body scroll"><div class="steps">${steps}</div>${T.rulesLines.map(l => `<p>${esc(l)}</p>`).join('')}
      <details><summary>${esc(T.finePrintTitle)}</summary><ol class="fine">${T.finePrint.map(l => `<li>${esc(l)}</li>`).join('')}</ol><p class="credit" style="font-size:11px">${esc(BUILD)}</p></details></div>
      <button class="btn gold done" data-act="closerules">${esc(T.done)}</button></div></div>`;
  }
  function settingsHTML() {
    const seg = `<span class="seg">${[['on', 'On'], ['off', 'Off']].map(([v, t]) => `<button class="${(ui.sound ? 'on' : 'off') === v ? 'on' : ''}" data-act="sound" data-v="${v}">${t}</button>`).join('')}</span>`;
    return `<div class="over rules settings" data-act="noop"><div class="sheet"><h2>${esc(T.settings)}</h2><div class="setrow"><span>${esc(T.soundLabel)}</span>${seg}</div>
      <button class="btn gold done" data-act="closesettings">${esc(T.done)}</button></div></div>`;
  }
  function resultsHTML() {
    const R = ui.results, vals = [R.level, R.mistakes, R.time], keys = ['level', 'mistakes', 'time'];
    return `<div class="over results" data-act="noop"><div class="sheet"><div class="cols">${vals.map((v, i) => `<div class="col"><div class="lab">${T.columns[i]}</div><div class="val">${esc(v)}</div><div class="slot">${R.badges[keys[i]] ? `<span class="record">${T.newRecord}</span>` : R.best[keys[i]] !== null ? `<span class="best">${T.best} ${esc(R.best[keys[i]])}</span>` : ''}</div></div>`).join('')}</div>
      <button class="btn gold ok${performance.now() < ui.okReadyAt ? ' wait' : ''}" data-act="ok">${esc(R.practice ? T.done : R.level === E.levels[E.levels.length - 1].id ? T.mainMenu : T.nextLevel)}</button></div></div>`;
  }
  function playSkeleton() {
    const r = ui.round;
    return `<div class="play">
      <div class="top"><button class="mbtn" data-act="gamemenu" aria-label="Menu">☰ ${T.menu}</button><div class="lvl"><b>${r.def.id}</b>${r.practice ? `<i>${T.practice}</i>` : ''}</div><span></span></div>
      <div class="boardwrap"><div class="board" style="--rad:6px">${r.layout.map((n, i) => cardHTML(n, i)).join('')}</div></div>
      <div class="dock"><button class="btn gold flip" data-act="flip">${T.flip}</button></div>
      <div id="over"></div></div>`;
  }
  function syncOver() {
    const el = root.querySelector('#over'); if (!el) return;
    let html = '';
    if (ui.results) html += resultsHTML();
    if (ui.gameMenu) html += `<div class="scrim" style="z-index:7" data-act="closegamemenu"></div>`;
    if (ui.rules) html += rulesHTML();
    el.innerHTML = html;
    const top = root.querySelector('.top');
    const old = top.querySelector('.gmenu'); if (old) old.remove();
    if (ui.gameMenu) top.insertAdjacentHTML('beforeend', `<div class="gmenu" role="menu"><button data-act="rules">${T.menuItems[0]}</button><button data-act="mainmenu">${T.menuItems[1]}</button><button data-act="engine">Undo, online play and more</button></div>`);
  }

  function render() {
    applyMetrics();
    if (ui.screen === 'play') {
      ui.shownScreen = 'play';
      if (ui.built !== HOST.key(ui.round)) {
        root.innerHTML = playSkeleton();
        boardEl = root.querySelector('.board');
        fitBoard();
        ui.built = HOST.key(ui.round);
        const els = cardEls();
        if (reduced()) { /* dealt face up at once */ }
        else {                                       // dealt face down, then turned up in a wave
          els.forEach(el => { el.style.setProperty('--d', '0ms'); el.classList.add('down'); });
          void boardEl.offsetWidth;
          const del = E.waveDelays(ui.round.def.rows, ui.round.def.cols, 0);
          els.forEach((el, i) => turn(el, false, del[i]));
        }
        root.querySelector('.play').classList.toggle('practice', ui.round.practice);
      }
      syncDock(); syncOver();
      return;
    }
    boardEl = null;
    root.innerHTML = (ui.screen === 'menu' ? menuHTML() : scoresHTML()) + (ui.rules ? rulesHTML() : '') + (ui.settings && ui.screen === 'menu' ? settingsHTML() : '');
    if (ui.shownScreen === ui.screen) root.querySelectorAll('.screen').forEach(el => { el.style.animation = 'none'; });          // a redraw of the same screen (opening How to play or Settings on it) does not fade it in again
    ui.shownScreen = ui.screen;
    fitHero();
    if (ui.profileMenu === 'rename') { const i = root.querySelector('#rename'); if (i) { i.focus(); i.select(); } }
  }

  // ---------------- taps ----------------
  function cardTap(pos) {
    const r = ui.round;
    if (!r || ui.rules) return;
    if (ui.gameMenu) { ui.gameMenu = false; syncOver(); return; }              // a tap outside the menu only closes it
    const res = HOST.tap(pos, ui.now()); if (!res) return;
    const els = cardEls(), el = els[pos];
    switch (res.type) {
      case 'toggle': syncCards(); sfx('flip'); syncDock(); break;
      case 'correct': syncCards(); syncDock(); sfx('chime', Math.pow(2, E.chimeSemitones(res.number, r.def.count) / 12)); if (!reduced()) { const l = el.firstElementChild; l.classList.remove('pulse', 'pulse2', 'pop'); void l.offsetWidth; l.classList.add('pop'); } break;
      case 'complete':
        syncCards(E.waveDelays(r.def.rows, r.def.cols, pos, 40, 400));
        sfx('chime', Math.pow(2, E.chimeSemitones(res.number, r.def.count) / 12));
        finishRound(res.result);
        syncDock(); syncOver();
        sfx('fanfare', 1, 260);
        if (ui.results.badges.level || ui.results.badges.mistakes || ui.results.badges.time) sfx('sparkle', 1, 1100);
        break;
      case 'wrong': {
        sfx('miss'); sfx('riffle', 1, 140);
        el.classList.add('wrong');
        syncCards(E.waveDelays(r.def.rows, r.def.cols, pos));          // (turning the tapped card clears its animation classes, so the shake goes on after)
        if (!reduced()) {
          const l = el.firstElementChild; l.classList.remove('pulse', 'pulse2', 'pop'); void l.offsetWidth; l.classList.add('nope');
          boardEl.classList.remove('shake'); void boardEl.offsetWidth; boardEl.classList.add('shake');
        }
        syncDock();
        break;
      }
      default: break;
    }
  }

  function onClick(e) {
    audio.unlock();                                    // sound can only start from inside a tap
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const d = el.dataset, r = ui.round;
    switch (d.act) {
      case 'noop': return;
      case 'settings': ui.settings = true; break;
      case 'closesettings': ui.settings = false; break;
      case 'sound': ui.sound = d.v ? d.v === 'on' : !ui.sound; pref.set(SOUND_KEY, ui.sound ? 'on' : 'off'); audio.setEnabled(ui.sound); sfx('tick'); break;
      case 'start': sfx('tick'); startClimb(0); return;
      case 'continue': sfx('tick'); startClimb(+d.i); return;
      case 'resume': sfx('tick'); HOST.resume(); return;
      case 'scores': sfx('tick'); goScores(); return;
      case 'back': sfx('tick'); goMenu(); return;
      case 'howto': ui.rules = true; break;
      case 'closerules': if (r) { setRules(false); return; } ui.rules = false; break;
      case 'profile': ui.profileMenu = ui.profileMenu ? null : 'list'; break;
      case 'closeprofile': ui.profileMenu = null; break;
      case 'pick': P.select(ui.store, d.id); saveStore(); ui.profileMenu = null; break;
      case 'newprofile': if (P.add(ui.store)) saveStore(); ui.profileMenu = null; break;
      case 'rename': ui.profileMenu = 'rename'; break;
      case 'practice': sfx('tick'); dealRound(+d.i, true); return;
      case 'flip':
        if (r && HOST.flip(ui.now())) {
          ui.gameMenu = false;
          boardEl.querySelectorAll('.wrong').forEach(c => c.classList.remove('wrong'));
          syncCards(E.waveDelays(r.def.rows, r.def.cols, 0));
          sfx('riffle'); syncDock(); syncOver();
        }
        return;
      case 'gamemenu': ui.gameMenu = !ui.gameMenu; syncOver(); return;
      case 'closegamemenu': ui.gameMenu = false; syncOver(); return;
      case 'engine': ui.gameMenu = false; syncOver(); HOST.engineMenu(); return;
      case 'rules': setRules(true); return;
      case 'mainmenu': HOST.home('menu'); return;
      case 'ok': sfx('tick'); okTap(); return;
      default: return;
    }
    render();
  }
  function onSubmit(e) {
    const form = e.target.closest('[data-form=rename]'); if (!form) return;
    e.preventDefault();
    const input = form.querySelector('input'), res = P.rename(ui.store, profile().id, input.value);
    if (!res.ok) { input.classList.remove('bad'); void input.offsetWidth; input.classList.add('bad'); input.focus(); return; }     // blank: refused, nothing changes
    saveStore(); ui.profileMenu = null; render();
  }
  root.addEventListener('click', onClick);
  root.addEventListener('submit', onSubmit);
  // Cards answer the instant a finger lands (no waiting for the finger to lift).
  root.addEventListener('pointerdown', e => {
    audio.unlock();
    if (e.button > 0) return;
    const card = e.target.closest('.card[data-pos]');
    if (card && ui.screen === 'play') cardTap(+card.dataset.pos);
  });
  // The page is locked: nothing scrolls or bounces except the panels that say so, and pinch/double-tap zoom is off.
  document.addEventListener('touchmove', e => { if (!e.target.closest || !e.target.closest('.scroll, .pdrop')) e.preventDefault(); }, { passive: false });
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault()));
  document.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('resize', () => { applyMetrics(); fitBoard(); });
  window.addEventListener('orientationchange', () => setTimeout(() => { applyMetrics(); fitBoard(); }, 60));

  window.AdvancedCountingUI = { ui, render, onClick, audio, fitBoard, startClimb, dealRound, goMenu, goScores, okTap };
  return {
    ui, render, sfx,
    // the engine's round, a fresh copy after every move; a round from elsewhere (Undo, online play) closes the results and menus
    setRound(r, fresh) { const was = ui.round; ui.round = r; ui.screen = 'play'; if (fresh) { ui.results = null; ui.gameMenu = false; ui.rules = false; ui.profileMenu = null; if (!was || HOST.key(was) !== HOST.key(r)) ui.built = null; } },
    // the main menu or the scores (the profiles read again: the table may have set records)
    front(screen) { ui.store = P.restore(pref.get(STORE_KEY)); ui.sound = pref.get(SOUND_KEY) !== 'off'; audio.setEnabled(ui.sound); ui.round = null; ui.results = null; ui.built = null; ui.rules = false; ui.settings = false; ui.gameMenu = false; ui.profileMenu = null; ui.screen = screen === 'scores' ? 'scores' : 'menu'; render(); },
    // a game started from the main menu: the profile chosen there, and the riffle of the deal
    dealt() { ui.store = P.restore(pref.get(STORE_KEY)); ui.sound = pref.get(SOUND_KEY) !== 'off'; audio.setEnabled(ui.sound); sfx('riffle'); },
  };
};
