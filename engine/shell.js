/* =====================================================================
   TL SHELL: the page around the table (SPEC 3.5).  The same for every game.
     const S = TL.shell.create(element, { game, store, home: '../index.html', onMenu })
     S.start({ saved }) -> Promise of { action: 'new', players: [{ kind: 'human' | 'bot', level, name }], teach, options, level } or { action: 'continue' }
     S.menu({ items })   the one in-game menu (spec/menu.md): the engine's rows (Undo, Restart, Play with others, …), Settings, Main menu
     S.toast(text)       short news
     S.tip(id, text)     a first-time tip: once per device, on the right; with "Teach me how to play" every tip shows again
     S.cover(name, why)  the pass-the-iPad screen -> Promise when that person taps Ready
     S.prompt({ title, kind: 'text' | 'number' | 'pick', options, min, max }) -> Promise of the answer (null = cancelled)
     S.end({ title, lines }) -> Promise of 'again' | 'home'
     S.busy()            a cover, prompt or menu is open (computer players wait)
     S.settings          the settings every game shares: { sound } (TL.settings.values)
     S.settingsScreen({ rows: () => rows, who, onReset, onChange, onClose })   the Settings screen, drawn from TL.settings.rows (settings.js)
     S.resetScreen({ parts, notes, who }) -> Promise of the ids of the parts to reset, or null (saves.js)
     S.achievements(ids) the game's achievements over the whole screen (achievements.js, page), at these ones and marked -> Promise once it is closed
     S.ask({ title, text, yes, no }) -> Promise of true or false; the safe answer is the big one (only: true: just that one, a notice)
   game.credits: a line under the new-game screen (who made the game). With no game.art, the screen shows box art made
   from the game itself (TL.parts.boxArt: title, tagline, player count, a fan of its own cards); game.boxArt = false turns it off.
   Face to face (two to four people on one iPad, each with their own side of the screen) is offered whenever two or
   more people play; game.faceToFace = false turns the offer off, 'always' makes it the only way (no checkbox).
   game.options = [{ id, label, choices: [[value, 'Label'], …], default }]: setup choices on the new-game screen; the
     picks reach setup as o.options and are kept for next time. default may be (players) => value, which follows the number
     of players until someone picks; note: text or (value, players) => text under the choice; when(players) -> bool shows a
     choice only for some seatings (game.campaign.when too: the level list only for, say, one person against the computer).
   A game with many saved games (game.saves 'many'): Continue picks up the latest, and Saved games opens the list
     S.savedGames(files) -> Promise of the id to go on with, or null: each with what it is, when it was played, rename and
                         delete (which asks). files is app.js's: list(), info(f), rename(id), remove(id)
   Campaign screens (TL.run fills them from game.campaign and TL.campaign): the level list or map (game.campaign.map is an SVG string, each level's at: [x%, y%] its spot); a level's story = { before, after, art }
   (a page of words or a list of pages) shows before it starts and once it is beaten; locked levels show
   a lock, beaten ones a star and the best result. The pick reaches setup as o.level, and o.progress is the campaign.
     S.start({ saved, campaign: { levels, level }, files, records: [[label, value]] })
   game.levels = [{ id: 'easy', name: 'Careful', blurb }]: its own names for the computer levels; game.defaultLevel. A game on the five levels (modules/rivals.js) gets both from there.
   The game gives its title, art (an SVG string for the new-game screen), theme, help (How to play, plain text with blank
   lines between paragraphs) and tips ({ id: text }).
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const oneOf = (texts, on) => `<span class="sh-oneof">${texts.map((x, i) => `<span${i === on ? '' : ' class="not" aria-hidden="true"'}>${esc(x)}</span>`).join('')}</span>`;
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CSS = `
.sh { position: absolute; inset: 0; pointer-events: none; z-index: 100; font: 16px/1.4 -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif; color: #f6f1e6; }
.sh > * { pointer-events: auto; }
:root { --menu: clamp(56px, 8.8vmin, 76px); }          /* how big ☰ is, here and on every game's own table (scene.js): 56 on a phone, 72 on an iPad */
.sh-menu-btn { position: absolute; right: max(10px, env(safe-area-inset-right)); top: max(10px, env(safe-area-inset-top)); width: var(--menu); height: var(--menu); border-radius: 50%; border: 1px solid rgba(255,255,255,.3); background: rgba(18,14,26,.72); color: #fff; font-size: calc(var(--menu) * .46); line-height: 1; display: flex; align-items: center; justify-content: center; cursor: pointer; -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); box-shadow: 0 2px 8px rgba(0,0,0,.4); }
.sh-menu-btn[hidden] { display: none; } .sh-menu-btn::after { content: ''; position: absolute; inset: -8px; }
.sh-scrim { position: absolute; inset: 0; background: rgba(5,3,10,.62); display: flex; align-items: center; justify-content: center; padding: max(16px, env(safe-area-inset-top)) 16px max(16px, env(safe-area-inset-bottom)); }
.sh-card { width: min(520px, 100%); max-height: 100%; overflow: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; background: #1f1a2a; border-radius: 22px; padding: 22px; box-shadow: 0 18px 50px rgba(0,0,0,.6); border: 1px solid rgba(255,255,255,.1); }
.sh-card h2 { margin: 0 0 8px; font-size: 24px; } .sh-card h3 { margin: 18px 0 6px; font-size: 14px; letter-spacing: .08em; text-transform: uppercase; color: #c6bdd8; }
.sh-card p { margin: 8px 0; color: #e7e0f2; }
.sh-b { display: block; width: 100%; min-height: 54px; margin-top: 10px; border: 0; border-radius: 14px; background: #3a3150; color: #fff; font: 700 18px -apple-system, system-ui, sans-serif; cursor: pointer; text-align: center; text-decoration: none; line-height: 54px; }
.sh-tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(max(190px, 34%), 1fr)); gap: 12px; margin-bottom: 14px; } .sh-tiles .sh-b { margin: 0; min-height: clamp(54px, 8.4vh, 76px); line-height: 1.2; } .sh-tiles .sh-b:last-child:nth-child(odd) { grid-column: 1 / -1; } .sh-tiles .sh-off { display: block; }
.sh-b.go { background: linear-gradient(#ffd977, #f3a73a); color: #2a1606; box-shadow: 0 4px 0 #a8641d; }
.sh-b:disabled { opacity: .45; cursor: default; } .sh-b .sh-off { font-size: 13px; font-weight: 600; }
.sh-b.danger { background: #8f2430; color: #fff; } .sh-reset { margin-top: 22px; color: #ff9f9f; }
.sh-set { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 14px; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,.07); } .sh-set.wide, .sh-set.one { display: block; } .sh-set.wide .sh-seg { margin-top: 8px; }
.sh-set-t { flex: 1 1 80px; min-width: 0; } .sh-set-t.n { flex-basis: 170px; } @media (max-width: 430px) { .sh-set.wide .sh-seg button { font-size: 13px; padding: 0 3px; } } .sh-set-t b { font-size: 17px; } .sh-set small, .sh-check small { display: block; color: #a99fc0; font-size: 14px; font-weight: 500; line-height: 1.3; }
.sh-set .sh-b { margin-top: 0; } .sh-set.one small { margin-top: 6px; } .sh-set .sh-seg { flex: 0 0 auto; } .sh-set .sh-seg button { flex: 1 0 auto; padding: 0 12px; } .sh-set.wide .sh-seg button { flex: 1 1 auto; padding: 0 6px; } .sh-seg img { height: 34px; vertical-align: middle; margin-right: 6px; image-rendering: pixelated; }
.sh-step { display: flex; align-items: center; gap: 4px; } .sh-step button { width: 54px; height: 50px; border: 0; border-radius: 12px; background: #3a3150; color: #fff; font: 700 22px -apple-system, system-ui, sans-serif; cursor: pointer; } .sh-step button:disabled { opacity: .35; } .sh-step b { min-width: 44px; text-align: center; font-size: 19px; }
.sh-parts { margin: 6px 0; } .sh-parts .sh-check { align-items: flex-start; padding: 8px 0; margin: 0; border-bottom: 1px solid rgba(255,255,255,.07); } .sh-parts input { flex: none; margin: 0; } .sh-parts input:disabled { opacity: .5; }
.sh-b.quiet { background: transparent; color: #c6bdd8; font-weight: 600; min-height: 50px; line-height: 50px; }
.sh-file { display: flex; gap: 8px; } .sh-file .sh-b { flex: none; width: 54px; line-height: 1.25; } .sh-file .sh-b[data-open] { flex: 1; min-width: 0; min-height: 64px; display: flex; align-items: center; gap: 12px; padding: 8px 12px; text-align: left; } .sh-file small { display: block; font-size: 14px; font-weight: 500; color: #c6bdd8; } .sh-file img, .sh-file svg { flex: none; width: 48px; height: 48px; object-fit: contain; }
.sh-row { display: flex; gap: 8px; align-items: center; }
.sh-seg { display: flex; border-radius: 12px; overflow: hidden; border: 1px solid #4b4163; }
.sh-seg button { flex: 1; min-height: 50px; min-width: 50px; padding: 0 10px; border: 0; background: #2a2338; color: #d8d0e8; font: 600 16px -apple-system, system-ui, sans-serif; cursor: pointer; }
.sh-seg button.on { background: #6b4bd8; color: #fff; }
.sh-player { display: flex; gap: 8px; align-items: center; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,.07); flex-wrap: wrap; }
.sh-player .dot { width: 18px; height: 18px; border-radius: 50%; flex: none; box-shadow: 0 0 0 2px rgba(0,0,0,.4); }
.sh-player input { flex: 1 1 120px; min-width: 0; min-height: 44px; border-radius: 10px; border: 1px solid #4b4163; background: #15111d; color: #fff; font: 16px -apple-system, system-ui, sans-serif; padding: 0 10px; }
.sh-start { position: absolute; inset: 0; overflow: auto; display: flex; flex-direction: column; align-items: center; padding: max(24px, env(safe-area-inset-top)) 18px max(24px, env(safe-area-inset-bottom)); background: radial-gradient(ellipse at 50% 0%, #3b2a5c, #140f1f 70%); }
.sh-art { width: min(440px, 80vw); margin: 10px auto 6px; filter: drop-shadow(0 16px 28px rgba(0,0,0,.6)); }
.sh-art svg { width: 100%; height: auto; display: block; border-radius: 14px; }
.sh-title { font-size: clamp(34px, 7vw, 56px); font-weight: 900; text-align: center; margin: 8px 0 2px; letter-spacing: .5px; text-shadow: 0 4px 18px rgba(0,0,0,.6); }
.sh-sub { color: #c6bdd8; text-align: center; margin-bottom: 14px; }
.sh-start .sh-card { margin-top: 10px; }
.sh-player .dot { display: inline-flex; align-items: center; justify-content: center; color: #fff; font-size: 12px; text-shadow: 0 0 2px #000, 0 0 2px #000; }
.sh-check { display: flex; gap: 10px; align-items: center; min-height: 48px; margin-top: 8px; font-weight: 600; cursor: pointer; }
.sh-check input { width: 24px; height: 24px; }
.sh-tip { position: absolute; right: max(12px, env(safe-area-inset-right)); top: 30%; width: min(300px, 70vw); background: #fff6d8; color: #2a1d0b; border-radius: 16px; padding: 14px 16px 10px; box-shadow: 0 12px 30px rgba(0,0,0,.45); font-size: 16px; animation: sh-in .25s ease-out; }
.sh-tip b { display: block; font-size: 13px; letter-spacing: .06em; text-transform: uppercase; color: #8a5a14; margin-bottom: 4px; }
.sh-tip button { margin-top: 8px; min-height: 44px; width: 100%; border: 0; border-radius: 10px; background: #2a1d0b; color: #fff6d8; font: 700 16px -apple-system, system-ui, sans-serif; }
.sh-toast { position: absolute; left: 50%; bottom: calc(max(16px, env(safe-area-inset-bottom)) + 30%); transform: translateX(-50%); background: rgba(10,8,14,.86); color: #fff; padding: 10px 18px; border-radius: 22px; font-weight: 700; pointer-events: none; animation: sh-in .2s ease-out; max-width: 86%; text-align: center; }
.sh-cover { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 30%, #2b2140, #0d0a14); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 24px; text-align: center; }
.sh-cover .who { font-size: clamp(30px, 6vw, 48px); font-weight: 900; }
.sh-cover .sh-b { max-width: 360px; }
.sh-help { white-space: pre-wrap; }
.sh-log { margin: 6px 0 0; padding-left: 34px; max-height: 60vh; overflow: auto; } .sh-log li { padding: 5px 0; border-bottom: 1px solid rgba(255,255,255,.06); color: #e7e0f2; }
.sh-field { width: 100%; min-height: 52px; border-radius: 12px; border: 1px solid #4b4163; background: #15111d; color: #fff; font: 20px -apple-system, system-ui, sans-serif; padding: 0 12px; box-sizing: border-box; }
.sh-end-lines p { font-size: 18px; }
.sh-end-lines .sh-news { display: inline-block; margin: 4px; padding: 6px 14px; border-radius: 20px; background: #ffd23f; color: #2a2116; font-weight: 800; animation: sh-pop .6s cubic-bezier(.2,1.6,.4,1) both; }
.sh-end-lines .sh-news:nth-child(2) { animation-delay: .15s; } .sh-end-lines .sh-news:nth-child(3) { animation-delay: .3s; }
@keyframes sh-pop { from { transform: scale(.3); opacity: 0; } to { transform: none; opacity: 1; } }
.sh-story-art svg { width: 100%; height: auto; border-radius: 12px; } .sh-story-text { font-size: 19px; line-height: 1.45; white-space: pre-line; }
.sh-coach { position: absolute; left: 50%; bottom: 22%; transform: translateX(-50%); width: min(560px, 92vw); z-index: 40; pointer-events: none; }
.sh-coach-box { pointer-events: auto; background: #fffbe8; color: #2a2116; border-radius: 16px; padding: 12px 16px; box-shadow: 0 10px 30px rgba(0,0,0,.45); border: 3px solid #ffd23f; }
.sh-coach-box p { margin: 6px 0 10px; font-size: 18px; } .sh-coach-box .sh-b { margin-top: 6px; }
.sh-turned > .sh-card, .sh-turned > .tla-page, .sh-far { rotate: 180deg; } .sh-full { position: absolute; inset: 0; }
.sh-both { flex-direction: column; gap: 12px; } .sh-both .sh-card { max-height: 46vh; }
.sh[data-split] .sh-menu-btn { top: auto; bottom: max(10px, env(safe-area-inset-bottom)); }
.sh[data-split] .sh-menu-btn.sh-menu-far { bottom: auto; right: auto; top: max(10px, env(safe-area-inset-top)); left: max(10px, env(safe-area-inset-left)); rotate: 180deg; }
.sh-levels { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
.sh-level { min-height: 56px; border-radius: 12px; border: 1px solid #4b4163; background: #2a2338; color: #f1ecfa; font: 600 15px -apple-system, system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; cursor: pointer; padding: 6px; }
.sh-level small { font-weight: 500; opacity: .75; font-size: 12px; }
.sh-level.on { background: #6b4bd8; border-color: #a58cff; }
.sh-level.beaten b { color: #ffe08a; } .sh-level.on.beaten b { color: #fff; }
.sh-level.locked { opacity: .45; cursor: default; }
.sh-map { position: relative; border-radius: 14px; overflow: hidden; background: #1d1828; }
.sh-map > svg { display: block; width: 100%; height: auto; }
.sh-map .sh-level { position: absolute; transform: translate(-50%, -50%); min-height: 44px; min-width: 64px; box-shadow: 0 3px 10px rgba(0,0,0,.4); }
.sh-oneof { display: grid; } .sh-oneof > span { grid-area: 1 / 1; } .sh-oneof > .not { visibility: hidden; }
.sh-blurb { color: #c6bdd8; margin: 8px 2px 0; }
.sh-score { border-collapse: collapse; margin: 6px auto 14px; font-size: 17px; }
.sh-score th { font-size: 12px; text-transform: uppercase; letter-spacing: .05em; opacity: .7; padding: 4px 8px; }
.sh-score td { padding: 7px 8px; border-top: 1px solid rgba(127,127,127,.25); font-weight: 700; }
.sh-score td.who { text-align: left; } .sh-score td.tot { font-size: 22px; font-weight: 900; } .sh-score tr.best td { background: rgba(255,200,80,.15); }
@keyframes sh-in { from { opacity: 0; transform: translateY(8px) translateX(var(--tx, 0)); } to { opacity: 1; } }
`;
  function create(el, o = {}) {
    const doc = el.ownerDocument, game = o.game || {}, st = o.store;
    if (!doc.getElementById('sh-css')) { const s = doc.createElement('style'); s.id = 'sh-css'; s.textContent = CSS; doc.head.appendChild(s); }
    const R = doc.createElement('div'); R.className = 'sh'; el.appendChild(R);
    const settings = TL.settings.values;          // shared by every game (settings.js)
    const useSettings = () => { if (TL.sound) TL.sound.on(settings.sound); };
    TL.settings.on(useSettings); useSettings();
    let open = 0, teach = !!(st && st.get('teach') === '1'), tipShown = null, toastT = null;
    const seen = new Set((st && st.json('tips-seen')) || []);
    const menuBtn = doc.createElement('button'); menuBtn.className = 'sh-menu-btn'; menuBtn.setAttribute('aria-label', 'Menu'); menuBtn.innerHTML = '☰'; menuBtn.hidden = true; R.appendChild(menuBtn);
    // a button of the engine's own screens gives a tap, unless what it did made a sound (a game's own parts: scene.js)
    if (TL.sound) doc.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (!b || b.closest('.t-root')) return; const made = TL.sound.made(); setTimeout(() => { if (TL.sound.made() === made) TL.sound.play('tap'); }, 0); }, true);
    menuBtn.addEventListener('click', () => { if (o.onMenu) o.onMenu(); });
    // face to face: what opens next faces the person across the table (facing(true)), or both people at the end
    let facing = false, split = false;
    const menuBtn2 = doc.createElement('button'); menuBtn2.className = 'sh-menu-btn sh-menu-far'; menuBtn2.setAttribute('aria-label', 'Menu'); menuBtn2.innerHTML = '☰'; menuBtn2.hidden = true; R.appendChild(menuBtn2);
    menuBtn2.addEventListener('click', () => { facing = true; if (o.onMenu) o.onMenu(); });
    menuBtn.addEventListener('click', () => { facing = false; });
    const layer = (cls, html) => { const d = doc.createElement('div'); d.className = cls + (facing ? ' sh-turned' : ''); d.innerHTML = html; R.appendChild(d); open++; d.addEventListener('touchmove', e => e.stopPropagation(), { passive: true }); return { el: d, close() { if (d.parentNode) { d.remove(); open--; } } }; };
    // the computer players' levels: easy, medium and hard, which a game may name ([{ id, name, blurb }], ids from those three)
    const LEVELS = game.levels || [{ id: 'easy', name: 'Easy' }, { id: 'medium', name: 'Medium' }, { id: 'hard', name: 'Hard' }];
    const colour = i => (TL.tabletop ? TL.tabletop.COLOURS[(game.seats && game.seats.colours ? game.seats.colours[i] : TL.SEAT_COLOURS[i])] : '#ccc');

    let startLayer = null;
    // the start screen goes without a choice made on it: a game arrived by itself (someone else's, online or from a link)
    function dropStart() { if (startLayer && startLayer.el.parentNode) startLayer.close(); startLayer = null; }
    function start(opts = {}) {
      return new Promise(resolve => {
        const min = (game.seats && game.seats.min) || 1, max = (game.seats && game.seats.max) || 1;
        const last = (st && st.json('players')) || null;
        let n = Math.max(min, Math.min(max, last ? last.length : Math.max(min, Math.min(max, game.defaultSeats || (max > 1 ? 2 : 1)))));
        const players = [...Array(max).keys()].map(i => (last && last[i] && (game.rivals ? Object.assign({}, last[i], { level: game.rivals.level(last[i].level) }) : last[i])) || { kind: i === 0 ? 'human' : (game.bots === false ? 'human' : 'bot'), level: game.defaultLevel || 'medium', name: i === 0 ? 'You' : 'Player ' + (i + 1) });
        // who plays comes first (spec/setup-page.md): the computer or people, and people at this screen or online. Then the second seat is a person's, and the others are what you choose
        const bots = game.bots !== false, net = max > 1 && !!opts.online; let first = bots && !(last && last.filter(p => p.kind === 'human').length > 1) ? 'bot' : 'people', where = 'here';
        const kindOf = i => (!i || !bots ? 'human' : first === 'bot' || where === 'online' ? 'bot' : i === 1 ? 'human' : players[i].kind), lot = () => (first === 'people' ? Math.max(2, n) : n);
        const ask = (k, now, list) => `<div class="sh-seg" data-k="${k}" style="margin-bottom:8px">${list.map(([v, l]) => `<button data-v="${v}" class="${now === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
        const L = layer('sh-start', ''); startLayer = L;
        const always = game.faceToFace === 'always';          // (a game for several people on one iPad that only works with each at their own side)
        let split = always || !!(st && st.get('split') === '1');
        const picks = Object.assign({}, ...(game.options || []).filter(x => typeof x.default !== 'function').map(x => ({ [x.id]: x.default !== undefined ? x.default : x.choices[0][0] })), (st && st.json('options')) || {});
        const seated = () => players.slice(0, lot()).map((p, i) => Object.assign({}, p, { kind: kindOf(i) }));
        const shows = x => !x.when || x.when(seated());          // a choice (or the campaign) shown only for some seatings
        const pv = x => (x.id in picks ? picks[x.id] : typeof x.default === 'function' ? x.default(n) : x.choices[0][0]);          // a default may follow the number of players until someone picks
        let level = (opts.campaign && (opts.campaign.level || ((opts.campaign.levels.filter(l => l.state === 'open')[0] || opts.campaign.levels.filter(l => l.state !== 'locked').slice(-1)[0] || {}).id))) || null;
        const lvBtn = (l, style) => `<button class="sh-level ${l.state}${l.id === level ? ' on' : ''}" data-level="${esc(l.id)}" ${l.state === 'locked' ? 'disabled aria-label="' + esc(l.name) + ', locked"' : ''} ${style || ''} title="${esc(l.blurb)}"><b>${l.state === 'locked' ? '&#128274; ' : l.state === 'beaten' ? '&#9733; ' : ''}${esc(l.name)}</b>${l.best !== undefined ? `<small>Best: ${esc(l.best)}</small>` : ''}</button>`;
        const campaignHtml = () => {
          const c = opts.campaign; if (!c || !c.levels.length || !shows(game.campaign || {})) return '';
          const cam = game.campaign || {}, sel = c.levels.find(l => l.id === level);
          const body = cam.map
            ? `<div class="sh-map">${cam.map}${c.levels.map(l => lvBtn(l, `style="left:${(l.at || [50, 50])[0]}%;top:${(l.at || [50, 50])[1]}%"`)).join('')}</div>`
            : `<div class="sh-levels">${c.levels.map(l => lvBtn(l)).join('')}</div>`;
          return `<h3>${esc(cam.title || 'Level')}</h3>${body}${c.levels.some(l => l.blurb) ? `<div class="sh-blurb">${oneOf(c.levels.map(l => l.blurb || ''), c.levels.indexOf(sel))}</div>` : ''}`;
        };
        // (what the choice means: every one of them lies in the same place, as tall as the tallest, so nothing moves when another is picked)
        const optionsHtml = () => (game.options || []).filter(shows).map(x => `<h3>${esc(x.label)}</h3><div class="sh-seg" data-k="opt" data-id="${esc(x.id)}">${x.choices.map(([v, l]) => `<button data-v="${esc(JSON.stringify(v))}" class="${JSON.stringify(pv(x)) === JSON.stringify(v) ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>${typeof x.note === 'function' ? `<div class="sh-blurb">${oneOf(x.choices.map(([v]) => x.note(v, n)), x.choices.findIndex(([v]) => JSON.stringify(v) === JSON.stringify(pv(x))))}</div>` : x.note ? `<p class="sh-blurb">${esc(x.note)}</p>` : ''}`).join('');
        const draw = () => {
          const at = seated(), here = first === 'people' && where === 'here', rows = at.map((p, i) => `<div class="sh-player" data-i="${i}"><span class="dot" style="background:${colour(i)}" aria-hidden="true">${TL.tabletop && TL.tabletop.SHAPES ? TL.tabletop.SHAPES[i % TL.tabletop.SHAPES.length] : ''}</span><input value="${esc(p.name)}" maxlength="18" aria-label="Name">${here && bots && i > 1 ? `<div class="sh-seg" data-k="kind"><button data-v="human" class="${p.kind === 'human' ? 'on' : ''}">Person</button><button data-v="bot" class="${p.kind === 'bot' ? 'on' : ''}">Computer</button></div>` : ''}${p.kind === 'bot' ? `<div class="sh-seg" data-k="level">${LEVELS.map(l => `<button data-v="${l.id}" class="${p.level === l.id ? 'on' : ''}" title="${esc(l.blurb || '')}">${esc(l.name)}</button>`).join('')}</div>` : ''}</div>`).join('');
          L.el.innerHTML = `<div class="sh-art">${game.art || (game.boxArt !== false && TL.parts && TL.parts.boxArt && game.components ? TL.parts.boxArt(game) : '')}</div><div class="sh-title">${esc(game.title || game.id)}</div>${game.tagline ? `<div class="sh-sub">${esc(game.tagline)}</div>` : ''}
            <div class="sh-card">${opts.saved ? '<button class="sh-b go" data-a="continue">Continue the game</button>' : ''}${opts.files && opts.files.list().length ? `<button class="sh-b" data-a="files">Saved games (${opts.files.list().length})</button>` : ''}
            ${campaignHtml()}${optionsHtml()}
            ${max > 1 ? `${bots ? `<h3>Who do you play?</h3>${ask('first', first, [['bot', 'The computer'], ['people', max > 2 ? 'People' : 'A person']])}` : ''}${first === 'people' && net ? ask('where', where, [['here', 'Pass and Play'], ['online', 'Online']]) : ''}${first === 'people' && where === 'online' ? `<p class="sh-blurb">Each on your own device. You send a link${bots && lot() > 2 ? ', and friends take the computer\u2019s places' : ''}.</p>` : ''}<h3>Players</h3><div class="sh-row" style="margin-bottom:6px"><div class="sh-seg" data-k="n" style="flex:1">${[...Array(max - min + 1).keys()].map(k => min + k).filter(k => k > 1 || first === 'bot').map(k => `<button data-v="${k}" class="${lot() === k ? 'on' : ''}">${k}</button>`).join('')}</div></div>${rows}` : ''}
            ${!always && where === 'here' && game.faceToFace !== false && at.filter(p => p.kind === 'human').length >= 2 && at.filter(p => p.kind === 'human').length <= 4 ? `<label class="sh-check"><input type="checkbox" data-a="split" ${split ? 'checked' : ''}> Face to face: each person gets their own side of the screen</label>` : ''}
            ${game.help ? `<label class="sh-check"><input type="checkbox" data-a="teach" ${teach ? 'checked' : ''}> Teach me how to play</label>` : ''}
            <button class="sh-b ${opts.saved ? '' : 'go'}" data-a="${first === 'people' && where === 'online' ? 'online">Play online' : 'new">' + (opts.saved ? 'New game' : 'Start')}</button>
            ${game.help ? '<button class="sh-b quiet" data-a="help">How to play</button>' : ''}
            ${game.tutorial ? '<button class="sh-b" data-a="learn">Learn by playing</button>' : ''}
            ${opts.records && opts.records.length ? '<button class="sh-b quiet" data-a="records">Records</button>' : ''}
            ${o.home ? `<a class="sh-b quiet" href="${esc(o.home)}">‹ Library</a>` : ''}</div>
            ${game.credits ? `<div class="sh-sub" style="font-size:13px;margin-top:14px">${esc(game.credits)}</div>` : ''}`;
        };
        draw();
        L.el.addEventListener('input', e => { const r = e.target.closest('[data-i]'); if (r && e.target.tagName === 'INPUT') players[+r.dataset.i].name = e.target.value; });
        L.el.addEventListener('change', e => { if (e.target.dataset.a === 'teach') teach = e.target.checked; if (e.target.dataset.a === 'split') { split = e.target.checked; if (st) st.set('split', split ? '1' : '0'); } });
        L.el.addEventListener('click', e => {
          const seg = e.target.closest('.sh-seg button'), a = e.target.closest('[data-a]');
          const lv = e.target.closest('[data-level]');
          if (lv && !lv.disabled) { level = lv.dataset.level; draw(); return; }
          if (seg) {
            const k = seg.parentNode.dataset.k, v = seg.dataset.v, r = seg.closest('[data-i]');
            if (k === 'opt') { picks[seg.parentNode.dataset.id] = JSON.parse(v); if (st) st.setJSON('options', picks); }
            else if (k === 'n') n = +v; else if (k === 'first') { first = v; if (v === 'bot') where = 'here'; } else if (k === 'where') where = v; else players[+r.dataset.i][k] = v;
            draw(); return;
          }
          if (!a || a.tagName === 'INPUT') return;
          if (a.dataset.a === 'help') { help(); return; }
          if (a.dataset.a === 'records') { sheet('Records', opts.records.map(([k, v]) => k + ': ' + v)); return; }
          if (a.dataset.a === 'files') { savedGames(opts.files).then(id => { if (id) { L.close(); menuBtn.hidden = false; resolve({ action: 'continue', file: id }); } else { opts.saved = opts.files.list().some(f => !f.broken && !f.over); draw(); } }); return; }
          if (a.dataset.a === 'learn') { L.close(); menuBtn.hidden = false; resolve({ action: 'learn' }); return; }
          if (a.dataset.a === 'continue') { L.close(); menuBtn.hidden = false; resolve({ action: 'continue' }); }
          if (a.dataset.a === 'new' || a.dataset.a === 'online') {
            const online = a.dataset.a === 'online';          // (a seat for the friend: a computer player's, or the second person's)
            const list = seated().map((p, i) => ({ kind: p.kind, level: p.level, name: (p.name || '').trim() || (p.kind === 'bot' ? 'Computer ' + (i + 1) : 'Player ' + (i + 1)) }));
            // 'You' only makes sense when one person plays
            if (list.filter(p => p.kind === 'human').length > 1) list.forEach((p, i) => { if (p.kind === 'human' && p.name === 'You') p.name = 'Player ' + (i + 1); });
            if (st) { st.setJSON('players', list); st.set('teach', teach ? '1' : '0'); }
            if (teach) { seen.clear(); if (st) st.setJSON('tips-seen', []); }
            const choice = { action: 'new', players: list, teach, split: !online && split && list.filter(p => p.kind === 'human').length >= 2, options: game.options ? Object.assign({}, ...game.options.map(x => ({ [x.id]: pv(x) }))) : undefined, level: (shows(game.campaign || {}) && level) || undefined };
            if (online) { opts.online(choice); return; }          // (the app starts it and makes the link; offline it says so, and this screen stays)
            L.close(); menuBtn.hidden = false; resolve(choice);
          }
        });
      });
    }
    function menu(m = {}) {
      const items = m.items || [];
      const L = layer('sh-scrim', `<div class="sh-card" role="dialog"><h2>${esc(game.title || 'Menu')}</h2><div class="sh-tiles">
        ${items.map((it, i) => `<button class="sh-b" data-i="${i}"${it.off ? ' disabled' : ''}>${esc(it.label)}${it.off ? `<small class="sh-off"> \u00b7 ${esc(it.off)}</small>` : ''}</button>`).join('')}
        ${m.onSettings ? '<button class="sh-b" data-a="settings">Settings</button>' : ''}
        <button class="sh-b" data-a="new">Main menu</button></div>
        <button class="sh-b go" data-a="close">Back to the game</button></div>`);
      L.el.addEventListener('click', e => {
        if (e.target === L.el) { L.close(); if (m.onClose) m.onClose(); return; }
        const b = e.target.closest('[data-a],[data-i]'); if (!b) return;
        if (b.dataset.i !== undefined) { if (b.disabled) return; const it = items[+b.dataset.i]; if (it.confirm && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = it.confirm; return; } L.close(); it.run(); return; }
        if (b.dataset.a === 'settings') { L.close(); m.onSettings(() => menu(m)); return; }          // (Done comes back to this menu)
        if (b.dataset.a === 'new') { L.close(); if (m.onNew) m.onNew(); return; }
        if (b.dataset.a === 'close') { L.close(); if (m.onClose) m.onClose(); }
      });
      return L;
    }
    // ---- Settings (settings.js says which rows and in what order; every game's screen is this one) ----
    function settingsScreen(m = {}) {
      const L = layer('sh-scrim', '<div class="sh-card" role="dialog" aria-label="Settings"></div>'), box = L.el.firstChild;
      const said = {};
      let rows = [];
      const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      const html = (r, i) => {
        if (r.heading) return `<h3>${esc(r.heading)}</h3>${r.note ? `<p class="sh-blurb">${esc(r.note)}</p>` : ''}`;
        if (r.reset) return `<button class="sh-b quiet sh-reset" data-a="reset">Reset game data\u2026</button>`;
        const note = r.noteOf ? `<small>${oneOf(r.choices.map(c => r.noteOf(c[0])), r.choices.findIndex(c => same(c[0], r.get())))}</small>` : r.note ? `<small>${esc(r.note)}</small>` : '';
        if (r.run) return `<div class="sh-set one"><button class="sh-b" data-run="${i}"${r.off ? ' disabled' : ''}>${esc(said[r.id] || r.label)}</button>${note}</div>`;
        const label = `<div class="sh-set-t${r.note || r.noteOf ? ' n' : ''}"><b>${esc(r.label)}</b>${note}</div>`, v = r.get();
        if (r.number) return `<div class="sh-set">${label}<div class="sh-step"><button data-num="${i}" data-d="-1" aria-label="${esc(r.label)}: less"${v <= r.number.min ? ' disabled' : ''}>\u2212</button><b>${esc(v)}</b><button data-num="${i}" data-d="1" aria-label="${esc(r.label)}: more"${v >= r.number.max ? ' disabled' : ''}>+</button></div></div>`;
        return `<div class="sh-set${r.choices.length > 3 || r.choices.some(c => c[2]) ? ' wide' : ''}">${label}<div class="sh-seg" role="group" aria-label="${esc(r.label)}">${r.choices.map((c, k) => `<button data-row="${i}" data-c="${k}" aria-pressed="${same(c[0], v)}" class="${same(c[0], v) ? 'on' : ''}">${c[2] ? `<img src="${esc(c[2])}" alt="">` : ''}${esc(c[1])}</button>`).join('')}</div></div>`;
      };
      const draw = () => { const top = box.scrollTop; rows = m.rows(); box.innerHTML = `<h2>Settings</h2><p class="sh-blurb">${esc(game.title || '')}</p>${rows.map(html).join('')}<button class="sh-b go" data-a="done">Done</button>`; box.scrollTop = top; };
      const close = then => { L.close(); if (then) then(); else if (m.onClose) m.onClose(); };
      const changed = r => { if (m.onChange) m.onChange(r); if (L.el.parentNode) draw(); };
      draw();
      L.el.addEventListener('click', e => {
        if (e.target === L.el) return close();
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        if (b.dataset.a === 'done') return close();
        if (b.dataset.a === 'reset') return close(m.onReset);
        if (b.dataset.row !== undefined) { const r = rows[+b.dataset.row], v = r.choices[+b.dataset.c][0], q = r.ask && !same(v, r.get()) ? r.ask(v) : null, go = () => { r.set(v); changed(r); }; if (q) ask(q).then(yes => { if (yes) go(); }); else go(); return; }
        if (b.dataset.num !== undefined) { const r = rows[+b.dataset.num], n = r.number; r.set(Math.max(n.min, Math.min(n.max, r.get() + Number(b.dataset.d) * (n.step || 1)))); return changed(r); }
        if (b.dataset.run !== undefined) {
          const r = rows[+b.dataset.run], go = () => { if (r.leave) return close(() => { if (m.onClose) m.onClose(); r.run(); }); r.run(); if (r.done) said[r.id] = r.done; changed(r); };          // (leave: it goes to a screen of the game's own)
          if (r.ask) ask(r.ask).then(yes => { if (yes) go(); }); else go();
        }
      });
      return L;
    }
    function ask(q = {}) {
      return new Promise(res => {
        const L = layer('sh-scrim', `<div class="sh-card" role="alertdialog"><h2>${esc(q.title || 'Are you sure?')}</h2>${q.text ? `<p>${esc(q.text)}</p>` : ''}<button class="sh-b go" data-a="no">${esc(q.no || 'No, keep it')}</button>${q.only ? '' : `<button class="sh-b${q.risky === false ? '' : ' danger'}" data-a="yes">${esc(q.yes || 'Yes')}</button>`}</div>`);
        L.el.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b && e.target !== L.el) return; L.close(); res(!!b && b.dataset.a === 'yes'); });
      });
    }
    // Reset game data (saves.js): every part ticked, so one tap resets the whole game; unticking keeps a part
    function resetScreen(q = {}) {
      return new Promise(res => {
        const list = q.parts, on = new Set(list.map(p => p.id)), many = list.length > 1;
        const L = layer('sh-scrim', '<div class="sh-card" role="alertdialog" aria-label="Reset game data"></div>'), box = L.el.firstChild;
        const draw = () => {
          const top = box.scrollTop, go = TL.saves.closure(list, [...on]), all = go.length === list.length, forced = p => go.includes(p.id) && list.some(x => x.id !== p.id && go.includes(x.id) && x.with.includes(p.id));
          box.innerHTML = `<h2>Reset ${esc(game.title || 'this game')}${/[!?]$/.test(game.title || '') ? '' : '?'}</h2><p>${many ? 'Everything ticked is deleted, and it starts as if you had never played it. Untick anything you want to keep.' : 'This deletes what the game keeps on this device: ' + esc(list[0].label.charAt(0).toLowerCase() + list[0].label.slice(1)) + '.'}</p>
            ${many ? `<div class="sh-parts">${list.map(p => `<label class="sh-check"><input type="checkbox" data-p="${esc(p.id)}" ${go.includes(p.id) ? 'checked' : ''} ${forced(p) ? 'disabled' : ''}><span>${esc(p.label)}${p.note || forced(p) ? `<small>${esc(forced(p) ? 'Goes with ' + list.filter(x => go.includes(x.id) && x.with.includes(p.id)).map(x => x.label.charAt(0).toLowerCase() + x.label.slice(1)).join(' and ') : p.note)}</small>` : ''}</span></label>`).join('')}</div>` : ''}
            ${(q.notes || []).map(n => `<p class="sh-blurb">${esc(n)}</p>`).join('')}
            <button class="sh-b go" data-a="no">Keep my data</button><button class="sh-b danger" data-a="yes"${go.length ? '' : ' disabled'}>${all ? 'Reset the whole game' : go.length ? 'Reset what is ticked' : 'Nothing is ticked'}</button>`;
          box.scrollTop = top;
        };
        draw();
        box.addEventListener('change', e => { const id = e.target.dataset.p; if (!id) return; if (e.target.checked) on.add(id); else on.delete(id); draw(); });
        L.el.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b && e.target !== L.el) return; if (b && b.disabled) return; L.close(); res(b && b.dataset.a === 'yes' ? TL.saves.closure(list, [...on]) : null); });
      });
    }
    function help() {
      return new Promise(res => { const L = layer('sh-scrim', `<div class="sh-card"><h2>How to play</h2><div class="sh-help">${esc(game.help || '')}</div><button class="sh-b go" data-a="ok">Got it</button></div>`); L.el.addEventListener('click', e => { if (e.target.closest('[data-a]') || e.target === L.el) { L.close(); res(); } }); });
    }
    // the game's achievements: the ones this profile has, and the ones still to get (achievements.js)
    function achievements(ids) {
      return new Promise(res => { const A = TL.achievements, L = layer('sh-full', A.page(game.id, { title: game.title })); A.mark(L.el.firstChild, ids); L.el.firstChild.focus({ preventScroll: true }); L.el.addEventListener('click', e => { if (e.target.closest('[data-a]')) { L.close(); res(); } }); });
    }
    // a scrolling list (the game log): newest first
    function sheet(title, lines, o = {}) {
      return new Promise(res => {
        const L = layer('sh-scrim', `<div class="sh-card"><h2>${esc(title)}</h2>${lines.length ? `<ol class="sh-log" reversed>${lines.slice().reverse().map(l => `<li>${esc(l)}</li>`).join('')}</ol>` : `<p>${esc(o.empty || 'Nothing yet.')}</p>`}${(o.buttons || []).map((b, i) => `<button class="sh-b" data-i="${i}">${esc(b.label)}</button>`).join('')}<button class="sh-b go" data-a="ok">Back to the game</button></div>`);
        L.el.addEventListener('click', e => { const b = e.target.closest('[data-i],[data-a]'); if (e.target === L.el || (b && b.dataset.a)) { L.close(); res(null); return; } if (b) { L.close(); res(o.buttons[+b.dataset.i].value); } });
      });
    }
    // text the player can copy (a bug report): selected, with a Copy button where the browser allows it
    function copyBox(title, text, why) {
      return new Promise(res => {
        const L = layer('sh-scrim', `<div class="sh-card"><h2>${esc(title)}</h2>${why ? `<p>${esc(why)}</p>` : ''}<textarea class="sh-field" readonly style="min-height:140px;font:12px ui-monospace,Menlo,monospace;padding:8px">${esc(text)}</textarea><button class="sh-b go" data-a="copy">Copy</button><button class="sh-b quiet" data-a="ok">Close</button></div>`);
        const ta = L.el.querySelector('textarea');
        L.el.addEventListener('click', async e => { const b = e.target.closest('[data-a]'); if (!b) return;
          if (b.dataset.a === 'copy') { let ok = false; try { await root.navigator.clipboard.writeText(text); ok = true; } catch (err) { ta.select(); try { ok = doc.execCommand('copy'); } catch (e2) { ok = false; } } b.textContent = ok ? 'Copied' : 'Select the text and copy it'; return; }
          L.close(); res(); });
      });
    }
    function toast(text, ms = 1800) {
      const old = R.querySelector('.sh-toast'); if (old) old.remove(); clearTimeout(toastT);
      const t = doc.createElement('div'); t.className = 'sh-toast'; t.textContent = text; R.appendChild(t);
      toastT = setTimeout(() => t.remove(), ms);
    }
    // a campaign's story: pages of words (and a picture) before a level and after it is beaten; Next goes on
    function story(pages, o2 = {}) {
      const list = [].concat(pages || []).map(p => (typeof p === 'string' ? { text: p } : p)).filter(p => p && (p.text || p.art));
      if (!list.length) return Promise.resolve();
      return new Promise(res => {
        let i = 0;
        const L = layer('sh-scrim sh-story', '');
        const draw = () => { const p = list[i]; L.el.innerHTML = `<div class="sh-card" style="text-align:center">${o2.title ? `<h3>${esc(o2.title)}</h3>` : ''}${p.art || o2.art ? `<div class="sh-story-art">${p.art || o2.art}</div>` : ''}${p.title ? `<h2>${esc(p.title)}</h2>` : ''}<p class="sh-story-text">${esc(p.text || '')}</p><button class="sh-b go" data-a="next">${i < list.length - 1 ? 'Next' : esc(o2.last || 'Play')}</button>${list.length > 1 ? `<p class="sh-sub" style="font-size:13px">${i + 1} / ${list.length}</p>` : ''}</div>`; };
        draw();
        L.el.addEventListener('click', e => { if (!e.target.closest('[data-a=next]')) return; if (++i >= list.length) { L.close(); res(); } else draw(); });
      });
    }
    // the coach of a guided first game: one line at a time, over the table, with Next when there is nothing to tap
    let coachL = null;
    function coach(text, o2 = {}) {
      if (coachL) { coachL.el.remove(); coachL = null; }
      if (!text) return Promise.resolve();
      return new Promise(res => {
        coachL = layer('sh-coach', `<div class="sh-coach-box"><b>${esc(o2.title || 'Learn by playing')}</b><p>${esc(text)}</p>${o2.next ? `<button class="sh-b go" data-a="next">${esc(o2.next === true ? 'Next' : o2.next)}</button>` : ''}<button class="sh-b quiet" data-a="stop">Stop the lesson</button></div>`); open--;   // the coach does not stop the game
        coachL.el.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'stop') { coachL.el.remove(); coachL = null; res('stop'); } else if (b.dataset.a === 'next') res('next'); });
      });
    }
    function tip(id, text) {
      text = text || (game.tips || {})[id];
      if (!text || seen.has(id) || tipShown || (st && st.get('tips') === '0')) return false;
      seen.add(id); if (st) st.setJSON('tips-seen', [...seen]);
      const L = layer('sh-tip', `<b>Tip</b>${esc(text)}<button>OK</button>`); tipShown = L; open--;      // a tip does not stop the game
      L.el.querySelector('button').addEventListener('click', () => { L.el.remove(); tipShown = null; });
      return true;
    }
    function cover(name, why) {
      return new Promise(res => {
        const L = layer('sh-cover', `<div style="opacity:.8">Pass the device to</div><div class="who">${esc(name)}</div>${why ? `<p style="color:#c6bdd8;max-width:420px">${esc(why)}</p>` : ''}<button class="sh-b go">I'm ${esc(name)}: show me</button>`);
        L.el.querySelector('button').addEventListener('click', () => { L.close(); res(); });
      });
    }
    function prompt(p = {}) {
      return new Promise(res => {
        const kind = p.kind || 'text';
        const body = kind === 'pick' ? (p.options || []).map((x, i) => `<button class="sh-b" data-v="${i}">${i + 1}. ${esc(typeof x === 'object' ? x.label : x)}</button>`).join('')
          : `<input class="sh-field" ${kind === 'number' ? `type="number" inputmode="numeric" min="${p.min === undefined ? '' : p.min}" max="${p.max === undefined ? '' : p.max}"` : 'type="text" maxlength="' + (p.maxLength || 80) + '"'} value="${esc(p.value === undefined ? '' : p.value)}" placeholder="${esc(p.placeholder || '')}"><button class="sh-b go" data-a="ok">${esc(p.ok || 'OK')}</button>`;
        const L = layer('sh-scrim', `<div class="sh-card"><h2>${esc(p.title || '')}</h2>${p.text ? `<p>${esc(p.text)}</p>` : ''}${body}${p.cancel === false ? '' : '<button class="sh-b quiet" data-a="cancel">Not now</button>'}</div>`);
        const input = L.el.querySelector('input'); if (input) setTimeout(() => input.focus(), 50);
        const done = v => { L.close(); res(v); };
        L.el.addEventListener('click', e => {
          const b = e.target.closest('[data-v],[data-a]'); if (!b) return;
          if (b.dataset.v !== undefined) return done((p.options || [])[+b.dataset.v]);
          if (b.dataset.a === 'cancel') return done(null);
          if (b.dataset.a === 'ok') { let v = input.value; if (kind === 'number') { v = Number(v); if (!Number.isFinite(v) || (p.min !== undefined && v < p.min) || (p.max !== undefined && v > p.max)) { input.focus(); return; } } else if (!String(v).trim() && p.required !== false) { input.focus(); return; } done(v); }
        });
        if (input) input.addEventListener('keydown', e => { if (e.key === 'Enter') L.el.querySelector('[data-a=ok]').click(); });
      });
    }
    // the saved games of a game with many (files.js)
    const ago = t => { if (!t) return ''; const m = Math.round((Date.now() - t) / 60000); return m < 2 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : m < 43200 ? Math.round(m / 1440) + (Math.round(m / 1440) === 1 ? ' day ago' : ' days ago') : new Date(t).toLocaleDateString(); };
    function savedGames(files) {
      return new Promise(res => {
        const L = layer('sh-scrim', '<div class="sh-card" role="dialog" aria-label="Saved games"></div>'), box = L.el.firstChild; let list = [];
        const draw = () => { const top = box.scrollTop; list = files.list();
          box.innerHTML = `<h2>Saved games</h2>${list.length ? '' : '<p>No saved games yet.</p>'}${list.map((f, i) => { const x = files.info(f); return `<div class="sh-file"><button class="sh-b" data-open="${i}">${x.picture ? (/^\s*</.test(x.picture) ? x.picture : `<img src="${esc(x.picture)}" alt="">`) : ''}<span>${esc(f.name || x.title)}<small>${esc([f.name ? x.title : '', x.note, f.broken === 'newer' ? 'needs the newest version: connect and reload' : f.broken ? 'from before the rules changed' : f.over ? 'finished' : '', ago(f.at)].filter(Boolean).join(' \u00b7 '))}</small></span></button><button class="sh-b" data-name="${i}" aria-label="Rename ${esc(f.name || x.title)}">\u270e</button><button class="sh-b" data-del="${i}" aria-label="Delete ${esc(f.name || x.title)}">\u2715</button></div>`; }).join('')}<button class="sh-b go" data-a="ok">Close</button>`; box.scrollTop = top; };
        draw();
        L.el.addEventListener('click', e => { const b = e.target.closest('button'); if (e.target === L.el || (b && b.dataset.a)) { L.close(); return res(null); } if (!b) return;
          if (b.dataset.open !== undefined) { L.close(); return res(list[+b.dataset.open].id); }
          const f = list[+(b.dataset.name || b.dataset.del)];
          if (b.dataset.name !== undefined) return files.rename(f.id).then(draw);
          ask({ title: 'Delete ' + (f.name || files.info(f).title) + '?', text: 'This saved game is deleted' + (root.TLSync && root.TLSync.status().linked ? ', on your other devices too' : '') + '.', yes: 'Delete it' }).then(yes => { if (yes) files.remove(f.id); draw(); });
        });
      });
    }
    // r.scores (optional): { labels, rows: [{ name, lines: [[label, points]], total }] }, the final breakdown, best first.
    function scoreTable(sc) {
      if (!sc || !sc.rows || !sc.rows.length) return '';
      const labels = sc.labels || [...new Set([].concat(...sc.rows.map(r => (r.lines || []).map(l => l[0]))))];
      return `<table class="sh-score"><tr><th></th>${labels.map(l => `<th>${esc(l)}</th>`).join('')}<th>Total</th></tr>${sc.rows.map((r, i) => `<tr${i === 0 ? ' class="best"' : ''}><td class="who">${esc(r.name)}</td>${labels.map(l => { const x = (r.lines || []).find(y => y[0] === l); return `<td>${x ? x[1] : ''}</td>`; }).join('')}<td class="tot">${esc(r.total)}</td></tr>`).join('')}</table>`;
    }
    function end(r = {}) {
      return new Promise(res => {
        const card = `<div class="sh-card" style="text-align:center"><h2 style="font-size:30px">${esc(r.title || 'Game over')}</h2><div class="sh-end-lines">${(r.lines || []).map(x => `<p${(r.news || []).includes(x) ? ' class="sh-news"' : ''}>${esc(x)}</p>`).join('')}</div>${scoreTable(r.scores)}<button class="sh-b go" data-a="again">Play again</button><button class="sh-b" data-a="look">Look at the table</button><button class="sh-b quiet" data-a="home">New game screen</button></div>`;
        const was = facing; facing = false;
        const L = layer('sh-scrim' + (split ? ' sh-both' : ''), split ? '<div class="sh-far">' + card + '</div>' + card : card); facing = was;
        L.el.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; L.close(); res(b.dataset.a); });
      });
    }
    const forgetTips = () => { seen.clear(); };
    return { el: R, start, dropStart, menu, help, achievements, settingsScreen, resetScreen, ask, forgetTips, sheet, copyBox, savedGames, toast, tip, coach, story, cover, prompt, end, settings, busy: () => open > 0, showMenuButton: on => { menuBtn.hidden = !on; menuBtn2.hidden = !on || !split; }, setSplit: on => { split = !!on; if (split) R.dataset.split = '1'; else delete R.dataset.split; menuBtn2.hidden = menuBtn.hidden || !split; if (!split) facing = false; }, facing: on => { facing = !!on && split; }, get teach() { return teach; } };
  }
  TL.shell = { create };
})(typeof window !== 'undefined' ? window : globalThis);
