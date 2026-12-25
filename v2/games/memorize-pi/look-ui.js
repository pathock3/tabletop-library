/* Memorize Pi: the three screens (the grid, one row, the Gauntlet), the menu sheet and the celebrations. */
let MemorizePiFrom = null;          // where a row's cards stood on the grid when it was tapped: they fly from there
const MemorizePiUI = (HOST, $) => {
  const D = GAME_DATA, E = Engine, PER = E.PER;
  const fromLibrary = () => { let came = /[?&]from=library\b/.test(location.search); try { if (came) sessionStorage.setItem('tabletop-library-from', '1'); else { const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}; if (nav.type === 'navigate') sessionStorage.removeItem('tabletop-library-from'); else came = sessionStorage.getItem('tabletop-library-from') === '1'; } } catch (e) { /* no storage */ } return /^https?:$/.test(location.protocol) && came; };
  let s = null, built = '', timer = null, sheet = '';
  const q = x => $.querySelector(x), all = x => [...$.querySelectorAll(x)];
  const digits = n => n + (n === 1 ? ' digit' : ' digits'), best = p => (p.best === null ? 'No runs yet' : 'Best: ' + digits(p.best));

  // ---------------- cards: nothing on them ever changes but which side is up ----------------
  const THREE = '<span class="c three" role="img" aria-label="3 point"><span class="f"><b>3.</b></span></span>';
  function card(i, up, tag = 'span') {
    const k = D.rows[Math.floor(i / PER)];
    return `<${tag} class="c${up ? ' up' : ''}" data-i="${i}" style="--c:${k.c};--k:${k.k};--t:${k.t}"><span class="in" aria-hidden="true"><span class="f"><i>${i + 1}</i><b>${D.digits[i]}</b></span><span class="b"><i>${i + 1}</i></span></span></${tag}>`;
  }
  const say = (el, i, up) => el.setAttribute('aria-label', 'Card ' + (i + 1) + (up ? ': ' + D.digits[i] : ', face down'));
  const rowsHTML = (isUp, tag, mark) => D.rows.map((k, r) => `<${tag} class="row" data-row="${r}" style="--c:${k.c}"${tag === 'button' ? ` aria-label="Row ${r + 1}${mark[r] ? ', cleared' : ''}"` : ''}>${r ? '<span class="gap"></span>' : THREE}${Array.from({ length: PER }, (_, i) => card(r * PER + i, isUp(r * PER + i))).join('')}</${tag}>`).join('');

  // the biggest cards that fit: they keep the shape of a printed card
  function fit() {
    const B = q('.board'); if (!B) return;
    const tall = $.clientHeight >= $.clientWidth, row = B.classList.contains('one'), first = row && s.row === 0 ? 1 : 0;
    const lines = row ? (tall ? 2 : 1) : D.rows.length, cols = row ? PER / lines + first : PER + 1;
    const gap = row ? Math.max(6, $.clientWidth * .012) : Math.max(2, Math.min($.clientWidth, $.clientHeight) * .006);
    const w = Math.floor(Math.min((B.clientWidth - gap * (cols - 1)) / cols, (B.clientHeight - gap * (lines - 1)) / lines / 1.4) * 10) / 10;
    B.style.setProperty('--w', Math.max(10, w) + 'px'); if (first) B.querySelector('.three').classList.toggle('top', lines === 2); B.style.setProperty('--g', gap + 'px'); B.style.setProperty('--cols', PER / lines);
  }

  // ---------------- screen 1: the grid ----------------
  function gridHTML() {
    const p = HOST.progress.get(), n = E.cleared(p);
    return `<div class="screen side"><header>${fromLibrary() ? '<a class="lib" href="../../index.html">‹ Library</a>' : '<span class="lib"></span>'}<h1>Memorize Pi</h1><button class="round" data-act="sheet" data-s="menu" aria-label="Menu">☰</button></header>
      <div class="board all">${rowsHTML(i => p.rows[Math.floor(i / PER)], 'button', p.rows)}</div>
      <div class="panel"><p class="say">Tap a row to practice it.</p><div class="two"><button class="btn go" data-act="points"><b>Checkpoints</b><small>${n} of ${E.ROWS}</small></button><button class="btn dare" data-act="gauntlet"><b>Gauntlet</b><small>${best(p)}</small></button></div></div></div>${sheetHTML()}`;
  }
  const SHEETS = {
    menu: () => `<h2>Menu</h2><button class="btn" data-act="sheet" data-s="how">How to play</button><button class="btn" data-act="settings">Settings</button><button class="btn" data-act="sheet" data-s="wipe">Reset progress</button>${fromLibrary() ? '<a class="btn" href="../../index.html">‹ Library</a>' : ''}<button class="btn go" data-act="close">Close</button><small class="credit">By Patrick Blim-Hockberger</small>`,
    how: () => '<h2>How to play</h2><p><b>Checkpoints.</b> Say each digit. Then flip its card to check. Flip all ten with no mistakes to clear the row.</p><p><b>Gauntlet.</b> Start at 3. and flip the cards in order. How far can you go?</p><p><b>Made a mistake?</b> Tap “I messed up” and try again.</p><button class="btn go" data-act="close">Got it</button>',
    wipe: () => '<h2>Reset progress?</h2><p>This erases your cleared rows and your best Gauntlet.</p><button class="btn go" data-act="close">Keep my progress</button><button class="btn miss" data-act="wipe">Yes, reset it</button>',
  };
  const sheetHTML = () => (sheet ? `<div class="shade" data-act="shade"><div class="sheet" role="dialog">${SHEETS[sheet]()}</div></div>` : '');
  function grid() { s = null; built = 'grid'; $.innerHTML = gridHTML(); fit(); }

  // ---------------- screen 2: one row, and screen 3: the Gauntlet ----------------
  const bar = title => `<header><button class="btn back" data-act="home">‹ Back to grid</button><h1>${title}</h1></header>`;
  function rowHTML() {
    const a = s.row * PER;
    return `<div class="screen" style="--row:${D.rows[s.row].c}">${bar(`Row ${s.row + 1} <small>${a + 1} to ${a + PER}</small>`)}
      <div class="board one">${s.row ? '' : THREE}<div class="ten">${s.up.map((u, i) => card(a + i, u, 'button')).join('')}</div></div>
      <div class="panel"><p class="say" aria-live="polite"></p><div class="two"><button class="btn" data-act="up">Flip all up</button><button class="btn go" data-act="down">Flip all down</button></div><button class="btn miss" data-act="miss">I messed up</button></div></div>`;
  }
  const gauntletHTML = () => `<div class="screen side"><header><h1>Gauntlet</h1></header><div class="board all tap" role="button" tabindex="0" aria-label="Flip the next card">${rowsHTML(i => i < s.n, 'div')}</div>
      <div class="panel"><p class="say" aria-live="polite"></p><div class="run"><button class="btn" data-act="stop">Stop</button><button class="btn miss" data-act="miss">I messed up</button></div>
        <div class="over"><div class="result"><b></b><span></span></div><div class="two"><button class="btn go" data-act="again">Try again</button><button class="btn" data-act="home">Back to grid</button></div></div></div></div>`;

  // bring the screen up to date. The buttons and cards themselves stay, so a tap that is under way is never lost
  function show(next) {
    s = next; const key = s.mode + (s.mode === 'row' ? s.row : ''), fresh = key !== built;
    if (fresh) { const was = built; built = key; stop(); $.innerHTML = s.mode === 'row' ? rowHTML() : gauntletHTML(); fit(); if (s.mode === 'row') arrive(was); }
    if (s.mode === 'row') {
      all('.ten .c').forEach((el, i) => { el.classList.toggle('up', !!s.up[i]); say(el, s.row * PER + i, s.up[i]); });
      const done = s.phase === 'cleared';
      q('.say').textContent = done ? `Row ${s.row + 1} cleared!` : s.live ? 'Say each digit. Then flip to check.' : 'Practice time! Flip all down to try again.';
      q('[data-act=up]').disabled = q('[data-act=down]').disabled = done; q('[data-act=miss]').disabled = !s.live;
      if (done && !timer) party(D.party.row, 36, () => (s.row + 1 < E.ROWS ? HOST.play('next') : HOST.home())); else if (!done) stop();
    } else {
      const over = s.phase === 'over';
      all('.board .c[data-i]').forEach((el, i) => { el.classList.toggle('up', i < s.n); el.classList.toggle('next', s.phase === 'run' && i === s.n); el.classList.toggle('missed', over && s.result === s.n - 1 && i === s.n - 1); });
      q('.say').textContent = s.phase === 'party' ? 'All 100 digits!' : over ? '' : s.n ? digits(s.n) : 'Say a digit. Then tap to check.';
      q('.panel').classList.toggle('done', over); q('[data-act=stop]').disabled = s.phase !== 'run'; q('[data-act=miss]').disabled = !s.n;
      if (over) { q('.result b').textContent = digits(s.result); q('.result span').textContent = s.result > (s.before === null ? 0 : s.before) ? 'New best!' : best(s.progress); }
      if (s.phase === 'party' && !timer) party(D.party.all, 140, () => HOST.play('finish')); else if (s.phase !== 'party') stop();
    }
  }

  // ---------------- movement ----------------
  // a row opens by zooming in from its place on the grid; the next row slides in
  function arrive(was) {
    const from = MemorizePiFrom; MemorizePiFrom = null; if (HOST.still()) return;
    const cards = all('.board .c'), T = { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' };
    if (from && from.length === cards.length) cards.forEach((el, i) => { const a = from[i], b = el.getBoundingClientRect(); el.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})` }, { transformOrigin: '0 0', transform: getComputedStyle(el).transform }], T); });
    else if (/^row/.test(was)) cards.forEach((el, i) => el.animate([{ transform: 'translateX(60vw)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: i * 18, fill: 'backwards', easing: T.easing }));
  }
  function leaveGrid(row) { const el = q(`.row[data-row="${row}"]`); MemorizePiFrom = el ? [...el.querySelectorAll('.c')].map(c => c.getBoundingClientRect()) : null; }
  function party(ms, bits, then) {
    timer = setTimeout(() => { stop(); then(); }, ms); q('.screen').classList.add('party'); if (HOST.still()) return;
    all('.board .c[data-i]').forEach((el, i) => el.animate([{ transform: 'none' }, { transform: 'translateY(-14%) scale(1.08)' }, { transform: 'none' }], { duration: 420, delay: i * (bits > 100 ? 16 : 45), iterations: bits > 100 ? 2 : 1 }));
    const box = document.createElement('div'); box.className = 'bits'; $.appendChild(box); const W = $.clientWidth, H = $.clientHeight;
    for (let i = 0; i < bits; i++) { const b = document.createElement('i'), x = Math.random() * W; b.style.background = D.rows[i % D.rows.length].c; b.style.left = x + 'px'; box.appendChild(b);
      b.animate([{ transform: 'translateY(-30px) rotate(0)' }, { transform: `translate(${(Math.random() - .5) * 160}px,${H + 40}px) rotate(${Math.random() * 1440 - 720}deg)` }], { duration: ms * (.55 + Math.random() * .4), delay: Math.random() * ms * .3, fill: 'both', easing: 'cubic-bezier(.3,.2,.7,1)' }); }
  }
  function stop() { clearTimeout(timer); timer = null; const b = q('.bits'), x = q('.screen.party'); if (b) b.remove(); if (x) x.classList.remove('party'); }

  // ---------------- taps ----------------
  // cards turn as the finger lands, every finger by itself; a key press comes as a click with no detail
  const flip = t => { if (!s) return false; if (s.mode === 'gauntlet') { if (!t.closest('.board.tap')) return false; HOST.play('flip'); return true; } const c = t.closest('.ten .c'); if (!c) return false; HOST.play('flip', +c.dataset.i - s.row * PER); return true; };
  $.addEventListener('pointerdown', e => { if (e.button) return; if (flip(e.target)) e.preventDefault(); });
  $.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && e.target.classList.contains('tap')) { e.preventDefault(); if (!e.repeat) flip(e.target); } });
  const H = {
    points() { const r = E.firstOpen(HOST.progress.get()); leaveGrid(r); HOST.open({ mode: 'row', row: r }); }, gauntlet() { HOST.open({ mode: 'gauntlet' }); },
    home() { HOST.home(); }, settings() { sheet = ''; grid(); HOST.settings(); },
    sheet(d) { sheet = d.s; grid(); }, close() { sheet = ''; grid(); }, shade() { H.close(); }, wipe() { HOST.progress.wipe(); H.close(); },
  };
  H.stop = () => (s.n ? HOST.play('stop') : HOST.home());          // (nothing flipped yet: no run to keep)
  for (const m of ['up', 'down', 'miss', 'again']) H[m] = () => HOST.play(m);
  $.addEventListener('click', e => {
    if (e.detail === 0 && flip(e.target)) return;
    const el = e.target.closest('[data-act]'); if (el) { if (el.disabled || (el.dataset.act === 'shade' && e.target !== el)) return; H[el.dataset.act](el.dataset); return; }
    const r = !s && e.target.closest('button.row'); if (r) { leaveGrid(+r.dataset.row); HOST.open({ mode: 'row', row: +r.dataset.row }); }
  });
  addEventListener('resize', () => { if ($.isConnected) fit(); });
  return { grid, show, leave() { stop(); built = ''; } };
};
