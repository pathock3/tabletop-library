/* Advanced Counting: the stylesheet of its own screens (look.js puts it on the page). It started as version 1's; change it here.
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const AdvancedCountingLookCSS = String.raw`
:root {
  --felt: #0f5a3a; --felt-d: #08301f; --felt-dd: #041a11; --felt-l: #1c7a52;
  --cream: #f7efd8; --cream-d: #e3d6b0; --ink: #1d1a2e; --red: #c43a40;
  --indigo: #2b2f86; --indigo-d: #171a4d; --gold: #e8c46a; --gold-d: #b08a2e;
  --text: #f3ead2; --dim: #a9cdb7;
  --serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Times New Roman", serif;
  --sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif;
  /* sizes below are set from the data block at start-up (GAME_DATA.ui) */
  --btn-h: 0px; --start-h: 0px; --start-pct: 72; --flip-ms: 0ms; --shake-ms: 0ms; --results-delay: 0ms;
}
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; }
html, body { margin: 0; height: 100%; width: 100%; position: fixed; inset: 0; overflow: hidden; overscroll-behavior: none; color: var(--text); font-family: var(--sans); touch-action: manipulation;
  background: #072217; }
/* the felt: deep green with a soft vignette and a fine woven grain */
body::before { content: ""; position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(ellipse 85% 75% at 50% 42%, #1d7a50 0%, #14583a 38%, #0b3a26 72%, #05200f 100%); }
body::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .5; mix-blend-mode: soft-light;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E"); }
#app { position: absolute; inset: 0; z-index: 1; }
button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; touch-action: manipulation; }
input { font: inherit; }
.scroll { overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; touch-action: pan-y; }

/* ---------- shared: screens, buttons ---------- */
.screen { position: absolute; inset: 0; display: flex; flex-direction: column; animation: fadein .35s ease-out;
  padding: max(14px, env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(18px, env(safe-area-inset-left)); }
@keyframes fadein { 0% { opacity: 0; } 100% { opacity: 1; } }
.btn { height: var(--btn-h); width: 100%; border-radius: 16px; font-size: 20px; font-weight: 700; letter-spacing: .3px; color: var(--cream); display: flex; align-items: center; justify-content: center; gap: 8px;
  background: linear-gradient(180deg, rgba(255,255,255,.11), rgba(255,255,255,.02)), rgba(4,36,24,.62); border: 1.5px solid rgba(232,196,106,.55);
  box-shadow: 0 5px 16px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.14); transition: transform .08s, filter .1s; }
.btn:active { transform: scale(.985); filter: brightness(1.25); }
.gold { background: linear-gradient(180deg, #f8e3a0 0%, #e6bd5a 52%, #c4922f 100%); color: #173a27; border: 0; text-shadow: 0 1px 0 rgba(255,255,255,.4);
  box-shadow: 0 6px 0 #86601a, 0 14px 26px rgba(0,0,0,.5), inset 0 2px 0 rgba(255,255,255,.55); }
.gold:active { transform: translateY(5px); filter: none; box-shadow: 0 1px 0 #86601a, 0 5px 12px rgba(0,0,0,.5), inset 0 2px 0 rgba(255,255,255,.55); }

/* ---------- main menu ---------- */
.snd { position: absolute; top: max(10px, env(safe-area-inset-top)); right: max(12px, env(safe-area-inset-right)); width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; color: var(--dim); opacity: .7; z-index: 3; }
.snd:active { opacity: 1; }
.libback { position: absolute; z-index: 3; top: max(10px, env(safe-area-inset-top)); left: max(12px, env(safe-area-inset-left)); display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px 10px 12px; min-height: 44px; border-radius: 99px;
  background: rgba(8,42,28,.72); border: 2px solid #ffd36a; color: #fff6d8; font-size: 16px; font-weight: 800; text-decoration: none; box-shadow: 0 4px 0 rgba(0,0,0,.3); }
.libback span { font-size: 22px; line-height: 1; color: #ffd36a; }
.libback:active { transform: translateY(2px); }
.snd svg { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.head { flex: none; text-align: center; padding-top: 4px; }
.haslib .head { padding-top: 58px; }                 /* the way-back chip sits above the title, never over it */
.title { margin: 0; font-family: var(--serif); font-weight: 800; font-size: clamp(30px, min(9.2vw, 9vh), 76px); line-height: 1.22; padding-bottom: .06em;      /* tall enough that the tail of the g is not clipped by the gradient text */ letter-spacing: .5px; white-space: nowrap;
  background: linear-gradient(180deg, #fff1c2 8%, #f1cd7a 50%, #c9983c 100%); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 3px 0 rgba(0,0,0,.35)); }
.tag { margin: 0; font-family: var(--serif); font-style: italic; font-size: clamp(16px, 2.6vh, 22px); color: var(--dim); }
.quiet { align-self: center; min-height: 44px; padding: 8px 22px; margin-top: -2px; color: var(--dim); font-size: 16px; font-weight: 600; letter-spacing: .3px; }
.quiet:active { color: var(--text); }
.setrow { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin: 10px 4px 18px; font-size: 19px; color: var(--text); }
.seg { display: inline-flex; border-radius: 14px; overflow: hidden; border: 2px solid rgba(232,196,106,.6); }
.seg button { min-width: 84px; height: 48px; font-size: 18px; font-weight: 700; color: var(--text); background: rgba(0,0,0,.25); }
.seg button.on { background: var(--gold); color: #173a27; }
.buttons { flex: none; display: flex; flex-direction: column; gap: 12px; margin-top: clamp(12px, 3vh, 26px); width: min(100%, 420px); align-self: center; }          /* (not stretched across a whole iPad) */
.hero { flex: 1 1 0; min-height: 0; padding: 14px 0; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.fan { --cw: 60px; --ch: 90px; --gap: 12px; --rad: 6px; display: grid; grid-template-columns: repeat(2, var(--cw)); gap: var(--gap); }
.fan .card { transform: rotate(calc((var(--i) - 1.5) * 3deg)); }
.fan .inner { animation: herospin 9s ease-in-out infinite; animation-delay: calc(var(--i) * .16s); }
@keyframes herospin { 0%, 34% { transform: rotateY(0deg); } 42%, 60% { transform: rotateY(180deg); } 68%, 100% { transform: rotateY(360deg); } }
.bottom { flex: none; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.profile { position: relative; z-index: 11; }
.pbtn { height: 44px; padding: 0 18px; border-radius: 22px; display: inline-flex; align-items: center; gap: 10px; font-size: 17px; font-weight: 600; color: var(--cream); background: rgba(4,36,24,.55); border: 1.5px solid rgba(232,196,106,.4); max-width: 80vw; }
.pbtn:active { filter: brightness(1.3); }
.pbtn .pname { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 52vw; }
.pbtn .chev { color: var(--gold); font-size: 13px; }
.pbtn .who { font-size: 18px; opacity: .85; }
.scrim { position: absolute; inset: 0; z-index: 10; background: transparent; }
.pdrop { position: absolute; z-index: 12; bottom: calc(100% + 8px); left: 50%; transform: translateX(-50%); min-width: 250px; max-width: 86vw; max-height: calc(100vh - 340px); overflow-y: auto; overscroll-behavior: contain; touch-action: pan-y;
  background: linear-gradient(180deg, #0d3d28, #082a1b); border: 1.5px solid rgba(232,196,106,.55); border-radius: 16px; padding: 6px; box-shadow: 0 14px 34px rgba(0,0,0,.6); animation: dropin .16s ease-out; }
@keyframes dropin { 0% { opacity: 0; transform: translateX(-50%) translateY(8px); } 100% { opacity: 1; transform: translateX(-50%); } }
.pitem { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 46px; padding: 0 14px; border-radius: 11px; font-size: 17px; font-weight: 600; text-align: left; color: var(--cream); }
.pitem:active { background: rgba(255,255,255,.12); }
.pitem .tick { width: 18px; color: var(--gold); font-weight: 800; flex: none; }
.pitem .nm { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pitem.cur { background: rgba(232,196,106,.14); }
.pitem.add { color: var(--gold); border-top: 1px solid rgba(255,255,255,.1); border-radius: 0 0 11px 11px; margin-top: 4px; }
.pitem.quiet { min-height: 38px; font-size: 14px; font-weight: 500; color: var(--dim); opacity: .85; }
.prename { display: flex; gap: 8px; padding: 6px; }
.prename input { flex: 1; min-width: 0; height: 46px; border-radius: 11px; border: 2px solid rgba(232,196,106,.6); background: rgba(0,0,0,.35); color: var(--cream); padding: 0 12px; font-size: 17px; font-weight: 600; outline: none; user-select: text; -webkit-user-select: text; }
.prename input.bad { border-color: var(--red); animation: nope .3s; }
.prename button { width: 52px; height: 46px; border-radius: 11px; background: var(--gold); color: #173a27; font-weight: 800; font-size: 22px; }
.start { width: min(calc(var(--start-pct) * 1vw), 420px); height: var(--start-h); font-family: var(--serif); font-size: clamp(36px, 7vh, 52px); font-weight: 800; letter-spacing: 3px; border-radius: 26px; animation: breathe 3.2s ease-in-out infinite; }
@keyframes breathe { 0%, 100% { box-shadow: 0 6px 0 #86601a, 0 14px 26px rgba(0,0,0,.5), 0 0 0 rgba(232,196,106,0), inset 0 2px 0 rgba(255,255,255,.55); } 50% { box-shadow: 0 6px 0 #86601a, 0 14px 26px rgba(0,0,0,.5), 0 0 30px rgba(232,196,106,.38), inset 0 2px 0 rgba(255,255,255,.55); } }
.start:active { animation: none; }
.cont { width: min(calc(var(--start-pct) * 1vw), 420px); height: var(--continue-h); border-radius: 18px; font-family: var(--serif); font-size: 22px; font-weight: 700; letter-spacing: .5px; color: #fff0c0; background: rgba(8,42,28,.55); border: 2px solid rgba(232,196,106,.75); box-shadow: 0 4px 0 rgba(0,0,0,.3); }
.cont:active { transform: translateY(2px); box-shadow: 0 2px 0 rgba(0,0,0,.3); }
.credit { font-size: 12px; letter-spacing: .6px; color: var(--dim); opacity: .75; padding-bottom: 2px; }
@media (max-height: 560px) { .hero { display: none; } }

/* ---------- cards ---------- */
.card { position: relative; width: var(--cw); height: var(--ch); touch-action: manipulation; }
.lift { position: absolute; inset: 0; perspective: calc(var(--cw) * 6); }
.inner { position: absolute; inset: 0; transform-style: preserve-3d; -webkit-transform-style: preserve-3d; transition: transform var(--flip-ms) cubic-bezier(.35,.08,.25,1) var(--d, 0ms); }
.card.down .inner { transform: rotateY(180deg); }
.face, .back { position: absolute; inset: 0; border-radius: var(--rad); backface-visibility: hidden; -webkit-backface-visibility: hidden; box-shadow: 0 1px 0 rgba(0,0,0,.35), 0 calc(var(--cw) * .05) calc(var(--cw) * .12) rgba(0,0,0,.45); }
.face { background: linear-gradient(165deg, #fffbee 0%, #f6edd0 55%, #ebdfba 100%); border: 1px solid #cfc196; display: grid; place-items: center; }
.face::before { content: ""; position: absolute; inset: calc(var(--cw) * .05); border: 1px solid rgba(120,98,48,.32); border-radius: calc(var(--rad) * .6); pointer-events: none; }
.num { font-family: var(--serif); font-weight: 800; color: var(--ink); font-size: calc(var(--cw) * .66); line-height: 1; letter-spacing: -.02em; text-shadow: 0 1px 0 rgba(255,255,255,.7); font-variant-numeric: lining-nums; transform: translateY(calc(var(--cw) * -.02)); }
.n2 .num { font-size: calc(var(--cw) * .52); letter-spacing: -.05em; }
.back { transform: rotateY(180deg); background: #f3ead0; border: 1px solid #c9bb90; }
.back::before { content: ""; position: absolute; inset: calc(var(--cw) * .055); border-radius: calc(var(--rad) * .6); border: 1px solid rgba(232,196,106,.9);
  background-color: var(--indigo);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Cpath d='M12 1L23 12L12 23L1 12Z' fill='none' stroke='%23f2d58a' stroke-opacity='.42' stroke-width='1'/%3E%3Cpath d='M12 7L17 12L12 17L7 12Z' fill='%23f2d58a' fill-opacity='.16'/%3E%3Ccircle cx='12' cy='12' r='1.5' fill='%23f2d58a' fill-opacity='.7'/%3E%3C/svg%3E"),
    radial-gradient(ellipse at 30% 20%, #4a50b8 0%, #2b2f86 45%, #171a4d 100%);
  background-size: calc(var(--cw) * .27) calc(var(--cw) * .27), 100% 100%; background-position: center, center; box-shadow: inset 0 0 calc(var(--cw) * .12) rgba(5,6,40,.7); }
.back::after { content: ""; position: absolute; left: 50%; top: 50%; width: 46%; aspect-ratio: 1; transform: translate(-50%, -50%) rotate(45deg); border-radius: 22%;
  background: radial-gradient(circle, #f5dc94 0 14%, #25297a 15% 38%, #f2d58a 39% 46%, #1b1e5c 47% 100%); border: 1.5px solid #f2d58a; box-shadow: 0 0 calc(var(--cw) * .1) rgba(0,0,0,.5); }
.card.done .face { box-shadow: 0 0 0 2px rgba(232,196,106,.8), 0 0 calc(var(--cw) * .2) rgba(232,196,106,.55), 0 calc(var(--cw) * .05) calc(var(--cw) * .12) rgba(0,0,0,.4); }
.card.wrong .face { animation: wrongglow 1.4s ease-out forwards; }
@keyframes wrongglow { 0% { box-shadow: 0 0 0 3px var(--red), 0 0 22px rgba(255,80,80,.9); } 100% { box-shadow: 0 1px 0 rgba(0,0,0,.35), 0 3px 8px rgba(0,0,0,.45); } }
.card .lift.pop { animation: pop .34s ease-out; }
@keyframes pop { 0% { transform: scale(1); } 40% { transform: scale(1.09); } 100% { transform: scale(1); } }
.card .lift.pulse { animation: pulse .46s ease-in-out var(--d, 0ms); }
@keyframes pulse { 0% { transform: scale(1); } 45% { transform: scale(1.07); } 100% { transform: scale(1); } }
.card .lift.pulse2 { animation: pulse2 .46s ease-in-out var(--d, 0ms); }
@keyframes pulse2 { 0% { transform: scale(1); } 45% { transform: scale(1.07); } 100% { transform: scale(1); } }
.card .lift.nope { animation: nope .38s ease-out; }
@keyframes nope { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-7px) rotate(-2deg); } 45% { transform: translateX(7px) rotate(2deg); } 70% { transform: translateX(-4px); } }
.board.shake { animation: shake var(--shake-ms) ease-out; }
@keyframes shake { 0%, 100% { transform: translate(-50%, -50%); } 25% { transform: translate(calc(-50% - 5px), -50%); } 55% { transform: translate(calc(-50% + 5px), -50%); } 80% { transform: translate(calc(-50% - 2px), -50%); } }
.reduced .inner { transition: none; }
.reduced .lift, .reduced .board, .reduced .card .face, .reduced .fan .inner, .reduced .start { animation: none !important; }

/* ---------- play ---------- */
.play { position: absolute; inset: 0; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; animation: fadein .3s ease-out;
  padding: max(8px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left)); }
.top { height: 46px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; position: relative; }
.mbtn { justify-self: start; height: 44px; padding: 0 16px; border-radius: 22px; font-size: 16px; font-weight: 600; color: var(--cream); background: rgba(4,36,24,.55); border: 1.5px solid rgba(232,196,106,.35); display: inline-flex; align-items: center; gap: 8px; opacity: .92; }
.mbtn:active { filter: brightness(1.3); }
.lvl { display: flex; align-items: center; gap: 8px; font-family: var(--serif); color: var(--gold); opacity: .9; }
.lvl b { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; border: 1.5px solid rgba(232,196,106,.7); font-size: 20px; background: rgba(0,0,0,.18); }
.lvl i { font-size: 15px; font-style: italic; color: var(--dim); }
.gmenu { position: absolute; z-index: 8; top: 50px; left: 0; min-width: 190px; background: linear-gradient(180deg, #0d3d28, #082a1b); border: 1.5px solid rgba(232,196,106,.55); border-radius: 14px; padding: 6px; box-shadow: 0 14px 34px rgba(0,0,0,.6); animation: dropdown .16s ease-out; }
@keyframes dropdown { 0% { opacity: 0; transform: translateY(-8px); } 100% { opacity: 1; transform: none; } }
.gmenu button { display: block; width: 100%; min-height: 48px; padding: 0 14px; border-radius: 10px; font-size: 18px; font-weight: 600; text-align: left; color: var(--cream); }
.gmenu button:active { background: rgba(255,255,255,.12); }
.boardwrap { position: relative; min-height: 0; min-width: 0; }
.board { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); display: grid; gap: var(--gap); justify-content: center; align-content: center; }
.dock { display: flex; justify-content: center; align-items: center; padding-top: 8px; min-height: 12px; }
.flip { width: min(72%, 440px); height: 72px; border-radius: 22px; font-family: var(--serif); font-size: 32px; font-weight: 800; letter-spacing: 2px; }
.flip[hidden] { display: block; visibility: hidden; }
@media (max-width: 430px) { .flip { height: 64px; } .play { padding-left: max(6px, env(safe-area-inset-left)); padding-right: max(6px, env(safe-area-inset-right)); } }
@media (min-aspect-ratio: 11/10) {
  .play { grid-template-rows: auto minmax(0, 1fr); grid-template-columns: minmax(0, 1fr) clamp(190px, 24vw, 280px); }
  .top { grid-column: 1 / -1; }
  .dock { padding: 0 0 0 10px; }
  .flip { width: 100%; height: 120px; }
}

/* ---------- overlays: results, rules ---------- */
.over { position: absolute; inset: 0; z-index: 20; display: grid; place-items: center; padding: 16px; background: rgba(2,18,11,.62); animation: fadein .3s ease-out var(--results-delay) backwards; }
.sheet { width: min(100%, 560px); border-radius: 24px; padding: 26px 20px 22px; text-align: center; background: linear-gradient(180deg, #0f4a31, #082b1c); border: 1.5px solid rgba(232,196,106,.7); box-shadow: 0 20px 50px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.12); }
@media (max-width: 430px) { .sheet { padding: 22px 10px 20px; } }
.cols { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.col .lab { font-size: 13px; font-weight: 700; letter-spacing: 2px; color: var(--dim); }
.col .val { font-family: var(--serif); font-weight: 800; font-size: clamp(38px, 10vw, 62px); line-height: 1.1; margin-top: 6px; color: var(--cream); font-variant-numeric: tabular-nums; white-space: nowrap; }
.col .slot { height: 34px; margin-top: 8px; display: flex; align-items: center; justify-content: center; }
.best { font-size: clamp(13px, 3.6vw, 17px); font-weight: 700; letter-spacing: .3px; color: #e8c46a; opacity: .92; white-space: nowrap; }
.ok.wait { opacity: .55; }
.record { display: inline-block; padding: 5px 9px; border-radius: 99px; font-size: clamp(9px, 2.5vw, 12px); font-weight: 800; letter-spacing: .7px; color: #3a2a05; background: linear-gradient(180deg, #fff0b8, #e9b947); animation: glow 1.8s ease-in-out infinite; white-space: nowrap; }
@keyframes glow { 0%, 100% { box-shadow: 0 0 6px rgba(255,214,102,.45), 0 0 14px rgba(255,214,102,.25); } 50% { box-shadow: 0 0 14px rgba(255,226,130,.95), 0 0 30px rgba(255,214,102,.6); } }
.ok { width: min(60%, 280px); height: 72px; margin: 18px auto 0; border-radius: 22px; font-family: var(--serif); font-size: 30px; font-weight: 800; letter-spacing: 2px; }
.reduced .record { animation: none; box-shadow: 0 0 12px rgba(255,214,102,.8); }
.reduced .over, .reduced .screen, .reduced .play, .reduced .pdrop, .reduced .gmenu { animation: none; }
.over.rules { display: flex; align-items: center; justify-content: center; }
.rules .sheet { max-height: 100%; width: min(100%, 640px); display: flex; flex-direction: column; padding: 20px 18px 16px; text-align: left; }
.rules h2 { margin: 0 0 10px; font-family: var(--serif); font-size: 28px; color: var(--gold); text-align: center; }
.rules .body { flex: 1 1 auto; min-height: 0; padding: 0 4px; }
.steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 6px 0 14px; }
.step { text-align: center; }
.step .mini { --cw: 26px; --ch: 38px; --rad: 3px; display: grid; grid-template-columns: repeat(2, var(--cw)); gap: 4px; justify-content: center; margin-bottom: 8px; }
.mc { width: var(--cw); height: var(--ch); border-radius: 3px; display: grid; place-items: center; font-family: var(--serif); font-weight: 800; font-size: 15px; color: var(--ink); background: linear-gradient(165deg, #fffbee, #ebdfba); border: 1px solid #cfc196; box-shadow: 0 2px 4px rgba(0,0,0,.4); }
.mc.dn { color: transparent; background: radial-gradient(circle, #f2d58a 0 14%, transparent 16%), linear-gradient(160deg, #3a40a8, #1b1e5c); border: 2px solid #f3ead0; }
.step b { display: block; font-family: var(--serif); font-size: 18px; color: var(--cream); }
.step span { font-size: 14px; color: var(--dim); }
.rules p { margin: 8px 0; font-size: 16px; line-height: 1.4; color: var(--text); }
.rules details { margin-top: 10px; border-top: 1px solid rgba(255,255,255,.14); padding-top: 8px; }
.rules summary { font-size: 14px; color: var(--dim); cursor: pointer; padding: 8px 0; list-style: none; }
.rules summary::-webkit-details-marker { display: none; }
.rules summary::before { content: "\25B8  "; }
.rules details[open] summary::before { content: "\25BE  "; }
.rules ol { margin: 4px 0 0; padding-left: 22px; font-size: 13px; line-height: 1.45; color: #cfe2d4; }
.rules ol li { margin: 0 0 6px; }
.rules .done { margin: 12px auto 0; flex: none; width: min(60%, 260px); height: 54px; font-size: 20px; }

/* ---------- high scores ---------- */
.shead { flex: none; display: grid; grid-template-columns: 56px 1fr 56px; align-items: center; height: 52px; }
.back-btn { width: 48px; height: 48px; border-radius: 24px; font-size: 34px; line-height: 1; color: var(--cream); background: rgba(4,36,24,.5); border: 1.5px solid rgba(232,196,106,.35); display: grid; place-items: center; padding-bottom: 4px; }
.shead h2 { margin: 0; text-align: center; font-family: var(--serif); font-size: 28px; color: var(--gold); }
.sub { text-align: center; color: var(--dim); font-size: 15px; margin: 2px 0 8px; display: flex; justify-content: center; gap: 14px; }
.sub .hi { color: var(--gold); font-weight: 700; }
.rows { flex: 1 1 0; min-height: 0; display: grid; gap: 7px; grid-template-columns: 1fr; grid-template-rows: repeat(13, minmax(44px, 60px)); align-content: start; }
.row { display: grid; grid-template-columns: 52px minmax(70px, 1fr) minmax(76px, 1fr) minmax(52px, .6fr) 22px; align-items: center; gap: 6px; padding: 0 14px 0 10px; border-radius: 14px; text-align: left; font-size: 17px; font-variant-numeric: tabular-nums;
  background: rgba(4,36,24,.52); border: 1.5px solid rgba(232,196,106,.22); box-shadow: 0 3px 8px rgba(0,0,0,.25); }
.row:active { filter: brightness(1.35); }
.row .rl { font-family: var(--serif); font-size: 26px; font-weight: 800; color: var(--cream); display: flex; align-items: center; gap: 2px; }
.row .rg { color: var(--dim); font-size: 15px; }
.row .rt, .row .rm { font-weight: 700; color: var(--cream); }
.row .rt.none, .row .rm.none { color: rgba(169,205,183,.5); font-weight: 500; }
.row .ch { color: var(--gold); opacity: .7; text-align: right; font-size: 18px; }
.row.hi { border-color: rgba(232,196,106,.9); background: linear-gradient(90deg, rgba(232,196,106,.2), rgba(4,36,24,.52) 70%); }
.row.hi .rl::after { content: "\2605"; font-size: 15px; color: var(--gold); margin-left: 4px; transform: translateY(-5px); }
.colh { flex: none; display: grid; grid-template-columns: 52px minmax(70px, 1fr) minmax(76px, 1fr) minmax(52px, .6fr) 22px; gap: 6px; padding: 6px 14px 6px 10px; font-size: 13px; font-weight: 800; letter-spacing: 1px; color: var(--gold); }
/* the list is one readable column, never stretched across a wide screen, with its column headings always shown */
.scores .shead, .scores .sub, .scores .colh, .scores .rows { width: min(100%, 560px); margin-left: auto; margin-right: auto; }
`;
