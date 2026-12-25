/* One More…: the stylesheet of its own screens (look.js puts it on the page). It started as version 1's; change it here.
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const OneMoreLookCSS = String.raw`
:root {
  --bg0: #05040f; --bg1: #0b0824; --bg2: #15103a;
  --violet: #7d5cff; --violet2: #a58bff; --line: rgba(150,128,255,.22);
  --text: #efeaff; --dim: #9d93c9; --faint: #6f66a3;
  --spark: #ff7a1c; --spark2: #ffb347; --teal: #3df2d0; --magenta: #ff5cc4; --amber: #ffc24a;
  --panel: rgba(24,18,66,.78);
  --cw: 100px; --ch: 140px; --sc: 44px; --pw: 56px; --ph: 78px;
}
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; }
html, body { margin: 0; height: 100%; width: 100%; position: fixed; inset: 0; overflow: hidden; overscroll-behavior: none; background: var(--bg0); color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, Segoe UI, Roboto, sans-serif; touch-action: manipulation; }
#app { position: absolute; inset: 0; overflow: hidden; }
button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; touch-action: manipulation; }
input { font: inherit; }

/* ---------- the cave ---------- */
#bg { position: absolute; inset: 0; pointer-events: none; overflow: hidden;
  background:
    radial-gradient(ellipse 90% 55% at 50% -8%, rgba(120,80,255,.34), transparent 70%),
    radial-gradient(ellipse 55% 40% at 8% 104%, rgba(61,242,208,.13), transparent 70%),
    radial-gradient(ellipse 55% 40% at 95% 100%, rgba(255,92,196,.13), transparent 70%),
    linear-gradient(#0b0825, #05040f 80%); }
#bg svg { position: absolute; left: 0; width: 100%; display: block; }
#bg .teeth { top: -2px; height: 15%; min-height: 60px; fill: #04030c; filter: drop-shadow(0 6px 14px rgba(125,92,255,.28)); }
#bg .floor { bottom: -2px; height: 11%; min-height: 40px; fill: #04030c; }
#bg .dust i { position: absolute; width: 3px; height: 3px; border-radius: 50%; background: #c9b8ff; opacity: .0; animation: dust 9s ease-in-out infinite; }
@keyframes dust { 0%,100% { opacity: 0; transform: translateY(0); } 35% { opacity: .5; } 70% { opacity: .15; transform: translateY(-34px); } }
.rm #bg .dust i, .rm * { animation: none !important; }
.rm .card, .rm .flipper { transition-duration: .01s !important; transition-delay: 0s !important; }

#world { position: absolute; inset: 0; }
#view { position: absolute; inset: 0; }
#cards { position: absolute; inset: 0; pointer-events: none; z-index: 5; }
#fx { position: absolute; inset: 0; pointer-events: none; z-index: 7; overflow: hidden; }
#overlay { position: absolute; inset: 0; z-index: 20; pointer-events: none; }
#overlay > * { pointer-events: auto; }
#world.shake { animation: shake .55s cubic-bezier(.36,.07,.19,.97); }
@keyframes shake { 10%,90% { transform: translate(-2px,1px); } 20%,80% { transform: translate(5px,-3px); } 30%,50%,70% { transform: translate(-9px,4px); } 40%,60% { transform: translate(9px,-4px); } }

/* ---------- the table ---------- */
.stage { position: absolute; inset: 0; display: grid; grid-template-rows: auto auto minmax(0,1fr); gap: 8px;
  padding: calc(env(safe-area-inset-top) + 8px) calc(env(safe-area-inset-right) + 10px) calc(env(safe-area-inset-bottom) + 10px) calc(env(safe-area-inset-left) + 10px); }
.topbar { position: relative; display: flex; align-items: center; min-height: 52px; }
.menu { width: 36px; height: 36px; border-radius: 50%; background: rgba(30,22,80,.7); border: 1px solid var(--line); color: var(--dim); font-size: 18px; line-height: 1; display: grid; place-items: center; z-index: 2; }
.seats.tight .seat { padding: 6px 7px; gap: 6px; }
.seats.tight .nm { font-size: 11px; }
.seats.tight .sub { display: none; }
.hint { position: absolute; left: 68px; right: 68px; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 14px; color: var(--dim); letter-spacing: .2px; pointer-events: none; }
.hint b { color: var(--spark2); font-weight: 600; }

.seats { display: grid; gap: 8px; grid-template-columns: repeat(var(--cols), minmax(0,1fr)); }
.seats.n2 { --cols: 2; } .seats.n3 { --cols: 3; } .seats.n4 { --cols: 4; } .seats.n5 { --cols: 5; } .seats.n6 { --cols: 6; }
@media (max-aspect-ratio: 1/1) { .seats.n4 { --cols: 2; } .seats.n5, .seats.n6 { --cols: 3; } }
.seat { position: relative; display: flex; align-items: center; gap: 10px; padding: 8px 10px; min-width: 0; border-radius: 16px;
  background: linear-gradient(160deg, rgba(36,28,92,.82), rgba(14,10,42,.9)); border: 1.5px solid rgba(150,128,255,.16);
  opacity: .78; transition: border-color .3s, box-shadow .3s, opacity .3s; }
.seat.cur { opacity: 1; border-color: var(--c); box-shadow: 0 0 0 1px var(--c), 0 0 26px -2px var(--c), inset 0 0 22px -8px var(--c); }
.pilezone { flex: none; width: var(--pw); height: var(--ph); border-radius: 10px; border: 1.5px dashed rgba(150,128,255,.2); }
.seat.can .pilezone { border-color: var(--c); border-style: solid; box-shadow: 0 0 14px -2px var(--c); animation: cue 1.6s ease-in-out infinite; }
@keyframes cue { 50% { box-shadow: 0 0 22px 0 var(--c); } }
.sinfo { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 3px; }
.nm { font-weight: 700; font-size: 14px; color: var(--c); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.1; }
.sub { font-size: 11px; color: var(--dim); line-height: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.score { font-weight: 800; font-size: var(--sc); line-height: .95; color: #fff; font-variant-numeric: tabular-nums; font-family: ui-rounded, "SF Pro Rounded", -apple-system, system-ui, sans-serif;
  text-shadow: 0 0 20px var(--c), 0 2px 0 rgba(0,0,0,.4); white-space: nowrap; }
.score small { font-size: .34em; font-weight: 700; color: var(--dim); text-shadow: none; margin-left: 3px; }
.score.bump { animation: bump .32s ease-out; }
@keyframes bump { 0% { transform: scale(1); } 40% { transform: scale(1.22); } 100% { transform: scale(1); } }

.felt { position: relative; min-height: 0; display: grid; grid-template-columns: auto minmax(0,1fr) auto; gap: 10px; padding: 12px; border-radius: 26px;
  background: radial-gradient(ellipse at 50% 45%, rgba(74,52,170,.34), rgba(10,8,34,.6) 72%); border: 1px solid var(--line);
  box-shadow: inset 0 0 70px rgba(0,0,0,.55), 0 0 44px rgba(90,60,220,.16); }
/* The draw pile is the thing you tap most, so it lives in the bottom-right corner, under the right thumb (Settings can mirror it to the left).
   The boom pile, which you only look at, sits opposite, at the top. */
.felt > .zboom { grid-column: 1; grid-row: 1; align-self: start; }
.felt > .ztable { grid-column: 2; grid-row: 1; }
.felt > .zdraw { grid-column: 3; grid-row: 1; align-self: end; }
.felt.lefty > .zboom { grid-column: 3; }
.felt.lefty > .zdraw { grid-column: 1; }
@media (max-aspect-ratio: 1/1) {
  .felt { grid-template-columns: 1fr 1fr; grid-template-rows: minmax(0,1fr) auto; }
  .felt > .ztable { grid-column: 1 / 3; grid-row: 1; }
  .felt > .zboom { grid-column: 1; grid-row: 2; justify-self: start; align-self: end; }
  .felt > .zdraw { grid-column: 2; grid-row: 2; justify-self: end; align-self: end; }
  .felt.lefty > .zboom { grid-column: 2; justify-self: end; }
  .felt.lefty > .zdraw { grid-column: 1; justify-self: start; }
}
.zone { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
.zdraw, .zboom { padding: 2px 6px; }
.zdraw { padding: 8px 12px 4px; }
.zdraw::before { content: ""; position: absolute; inset: -10px; }      /* a generous thumb target around the pile */
.zboom { min-width: calc(var(--cw) * 1.6); }
.zboom .well { margin: calc(var(--ch) * .1) 0 calc(var(--ch) * .14); }
.zdraw { min-width: calc(var(--cw) * 1.25); }
.well { position: relative; width: var(--cw); height: var(--ch); border-radius: calc(var(--cw) * .1); border: 2px dashed rgba(150,128,255,.25); }
.zdraw .well { border-color: rgba(150,128,255,.35); }
.zdraw.can .well { border-style: solid; border-color: rgba(255,179,71,.75); box-shadow: 0 0 22px -2px rgba(255,150,40,.4); }
.stackedge { position: absolute; left: 3%; right: 3%; top: calc(100% - 2px); height: var(--t, 0px); border-radius: 0 0 5px 5px;
  background: repeating-linear-gradient(180deg, #2a2070 0 1px, #120d3b 1px 2.5px); box-shadow: 0 6px 12px rgba(0,0,0,.5); transition: height .3s; }
.zdraw .zcount { margin-top: 14px; }
.zcount { font-size: 15px; color: var(--dim); font-variant-numeric: tabular-nums; white-space: nowrap; }
.zcount b { font-size: 24px; color: var(--text); font-weight: 800; }
.zboom .zcount b { color: var(--spark2); }
.pips { display: flex; gap: 5px; }
.pips i { width: 9px; height: 9px; border-radius: 50%; background: rgba(150,128,255,.18); transition: background .3s, box-shadow .3s; }
.pips i.gone { display: none; }
.pips i.on { background: var(--spark); box-shadow: 0 0 9px 1px var(--spark); }
.riffle .well { animation: riffle .6s ease-in-out; }
@keyframes riffle { 25% { transform: rotate(-3deg) scale(1.04); } 60% { transform: rotate(3deg) scale(1.04); } }
.ztable { align-self: stretch; min-height: 0; border-radius: 20px; }
.ztable.has { box-shadow: inset 0 0 40px -10px rgba(255,194,74,.28); }
.risk { position: absolute; left: 0; right: 0; bottom: 6px; text-align: center; font-size: 13px; color: var(--amber); opacity: .9; letter-spacing: .3px; pointer-events: none; }
.risk b { font-size: 17px; margin-right: 3px; }

/* ---------- cards ---------- */
.card { position: absolute; left: 0; top: 0; width: var(--cw); height: var(--ch); will-change: transform; transform-origin: 50% 50%;
  transition: transform var(--dur, .42s) cubic-bezier(.2,.85,.25,1.06) var(--delay, 0s), opacity .25s linear var(--delay, 0s); }
.notrans .card, .notrans .card .flipper { transition: none !important; }
.lift { width: 100%; height: 100%; }
.lift.hop { animation: hop .52s ease-out var(--delay, 0s) backwards; }
@keyframes hop { 0% { transform: scale(1); } 35% { transform: scale(1.16) translateY(-10px); } 70% { transform: scale(.97); } 100% { transform: scale(1); } }
.flipper { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; -webkit-transform-style: preserve-3d; transition: transform .42s ease var(--delay, 0s); transform: perspective(700px) rotateY(180deg); }
.card.up .flipper { transform: perspective(700px) rotateY(0deg); }
.face { position: absolute; inset: 0; border-radius: calc(var(--cw) * .1); overflow: hidden; backface-visibility: hidden; -webkit-backface-visibility: hidden; box-shadow: 0 2px 0 rgba(0,0,0,.45), 0 8px 16px rgba(0,0,0,.5); }
.face.back { transform: rotateY(180deg); background: linear-gradient(155deg, #30237c, #130e3c 75%); border: calc(var(--cw) * .03) solid #4a3a9e; }
.face.back::before { content: ""; position: absolute; inset: 7%; border-radius: calc(var(--cw) * .06); border: 1.5px solid rgba(165,139,255,.5);
  background: repeating-linear-gradient(45deg, rgba(255,255,255,.045) 0 5px, transparent 5px 10px), repeating-linear-gradient(-45deg, rgba(255,255,255,.045) 0 5px, transparent 5px 10px); }
.face.back svg { position: absolute; left: 22%; top: 24%; width: 56%; opacity: .9; }
.face.front { background: radial-gradient(ellipse at 50% 42%, var(--gl) 0, transparent 66%), linear-gradient(165deg, #261c60, #0e0a2d 78%); border: calc(var(--cw) * .03) solid var(--edge); }
.face.front svg.gem { position: absolute; left: 12%; top: 15%; width: 76%; filter: drop-shadow(0 0 calc(var(--cw) * .07) var(--edge)); }
.face.front .sparkle { position: absolute; left: 20%; top: 18%; width: 18%; height: 18%; background: radial-gradient(circle, #fff, transparent 70%); opacity: .0; animation: glint 4.4s ease-in-out infinite; }
@keyframes glint { 0%,70%,100% { opacity: 0; transform: scale(.4); } 82% { opacity: .95; transform: scale(1.1); } }
.c0 { --gl: rgba(61,242,208,.4); --edge: #3df2d0; }
.c1 { --gl: rgba(255,92,196,.4); --edge: #ff5cc4; }
.c2 { --gl: rgba(255,194,74,.4); --edge: #ffc24a; }
.c3 { --gl: rgba(94,170,255,.42); --edge: #5eaaff; }
.boom .face.front { background: radial-gradient(circle at 50% 46%, #ffd37a 0, #ff7a1c 34%, #8f2200 74%, #2b0700 100%); border: calc(var(--cw) * .03) solid #ffcf8a; }
.boom .face.front svg.bomb { position: absolute; left: 8%; top: 12%; width: 84%; }
.boom .face.front .lbl { position: absolute; left: 0; right: 0; bottom: 5%; text-align: center; font-weight: 900; font-size: calc(var(--cw) * .15); letter-spacing: 1.5px; color: #3a0d00; text-shadow: 0 1px 0 rgba(255,220,160,.6); }
.bomb .spark { transform-origin: 79px 10px; animation: fuse .5s ease-in-out infinite alternate; }
@keyframes fuse { from { transform: scale(.8) rotate(-12deg); opacity: .8; } to { transform: scale(1.25) rotate(14deg); opacity: 1; } }
.ash { position: absolute; inset: 0; background: rgba(12,9,32,.62); opacity: 0; transition: opacity .3s; pointer-events: none; }
.card.lost .ash { opacity: 1; }
.card.lost .face.front svg.gem { filter: grayscale(1) brightness(.7); }
.card.atrisk .face.front { box-shadow: 0 0 0 2px rgba(255,194,74,.55), 0 0 20px rgba(255,194,74,.38), 0 8px 16px rgba(0,0,0,.5); }
.card.bang .lift { animation: bang .75s cubic-bezier(.2,1.3,.4,1) backwards; }
@keyframes bang { 0% { transform: scale(.6); } 38% { transform: scale(1.38); } 100% { transform: scale(1.08); } }
.card.boom.up .face.front { box-shadow: 0 0 0 2px rgba(255,160,60,.6), 0 0 34px rgba(255,110,20,.75), 0 8px 16px rgba(0,0,0,.5); }

/* ---------- banners, effects ---------- */
#banner { position: absolute; text-align: center; pointer-events: none; display: flex; flex-direction: column; align-items: center; gap: 4px; }
#banner .big { animation-delay: .28s; font-size: clamp(40px, 10vmin, 104px); font-weight: 900; letter-spacing: 3px; line-height: 1; color: #fff3da; font-family: ui-rounded, "SF Pro Rounded", system-ui, sans-serif;
  background: linear-gradient(#fff3c4, #ffa43a 55%, #ff5a10); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 0 22px rgba(255,110,20,.8)) drop-shadow(0 4px 0 rgba(60,10,0,.6)); animation: boomtext .6s cubic-bezier(.2,1.4,.4,1) backwards; }
@keyframes boomtext { 0% { transform: scale(.3) rotate(-6deg); opacity: 0; } 100% { transform: scale(1) rotate(0); opacity: 1; } }
#banner .lostn { font-size: clamp(15px, 3vmin, 24px); font-weight: 700; color: var(--spark2); text-shadow: 0 2px 8px #000; }
#banner .saved { font-size: clamp(20px, 4.2vmin, 38px); font-weight: 800; color: var(--c); text-shadow: 0 0 18px var(--c), 0 2px 8px #000; animation: boomtext .5s cubic-bezier(.2,1.4,.4,1) backwards; }
#banner .go { font-size: 13px; color: var(--dim); text-shadow: 0 2px 8px #000; animation: breathe 1.8s ease-in-out infinite; margin-top: 6px; }
@keyframes breathe { 50% { opacity: .45; } }
@media (max-height: 520px) { #banner { flex-direction: row; flex-wrap: wrap; justify-content: center; align-items: center; gap: 4px 14px; } #banner .big { font-size: 34px; } #banner .go { margin: 0; } }
.flash { position: absolute; inset: 0; background: radial-gradient(circle at var(--fx, 50%) var(--fy, 50%), rgba(255,246,214,.95), rgba(255,140,40,.55) 28%, transparent 68%); animation: flash .65s ease-out forwards; }
@keyframes flash { from { opacity: 1; } to { opacity: 0; } }
.sp { position: absolute; width: 8px; height: 8px; margin: -4px; border-radius: 50%; background: radial-gradient(circle, #fff6c8, #ff8a1f 60%, transparent 72%); animation: spark .8s cubic-bezier(.1,.7,.3,1) forwards; }
@keyframes spark { from { transform: translate(0,0) scale(1.3); opacity: 1; } to { transform: translate(var(--dx), var(--dy)) scale(.1); opacity: 0; } }

/* ---------- screens ---------- */
.screen { position: absolute; inset: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-y; overscroll-behavior: contain;
  padding: calc(env(safe-area-inset-top) + 22px) calc(env(safe-area-inset-right) + 18px) calc(env(safe-area-inset-bottom) + 28px) calc(env(safe-area-inset-left) + 18px); }
.sheet { max-width: 680px; margin: 0 auto; }
h1 { margin: 0 0 6px; font-size: 34px; letter-spacing: .3px; }
h2 { margin: 20px 0 8px; font-size: 13px; text-transform: uppercase; letter-spacing: 1.4px; color: var(--dim); font-weight: 700; }
h3 { margin: 18px 0 4px; color: var(--spark2); font-size: 16px; }
p.lead { color: var(--dim); margin: 0 0 12px; }
.back { display: inline-block; margin: -6px 0 10px; padding: 8px 0; color: var(--dim); font-size: 14px; text-decoration: none; }
.dim { color: var(--dim); font-size: 13px; }
.seg { display: inline-flex; background: rgba(24,18,66,.8); border: 1px solid var(--line); border-radius: 12px; padding: 3px; gap: 3px; flex-wrap: wrap; }
.seg button { padding: 10px 16px; border-radius: 9px; font-weight: 700; color: var(--dim); min-width: 44px; }
.seg button.on { background: linear-gradient(135deg, #8e6cff, #c55cff); color: #fff; box-shadow: 0 0 14px -2px rgba(150,100,255,.8); }
.seg.small button { padding: 7px 11px; font-size: 14px; }
.seatrow { display: flex; gap: 10px; align-items: center; margin: 10px 0; flex-wrap: wrap; padding: 10px 12px; border-radius: 16px; background: rgba(24,18,66,.55); border: 1px solid var(--line); }
.seatrow .dot { width: 20px; height: 20px; border-radius: 50%; flex: none; background: var(--c); box-shadow: 0 0 14px var(--c); }
.seatrow input { flex: 1 1 90px; min-width: 0; font-size: 16px; padding: 10px 12px; border-radius: 10px; border: 1.5px solid var(--line); background: rgba(8,6,28,.7); color: var(--text); user-select: text; -webkit-user-select: text; }
.seatrow .kinds { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.bigbtn { display: block; width: 100%; margin-top: 22px; padding: 17px; border-radius: 16px; background: linear-gradient(135deg, #8e6cff, #d25cff 70%, #ff5cc4); color: #fff; font-weight: 800; font-size: 20px; letter-spacing: .3px;
  box-shadow: 0 0 28px -4px rgba(170,100,255,.8), 0 5px 0 rgba(30,10,80,.7); }
.bigbtn:active { transform: translateY(3px); box-shadow: 0 0 22px -4px rgba(170,100,255,.8), 0 2px 0 rgba(30,10,80,.7); }
.bigbtn.alt { background: rgba(30,22,80,.8); border: 1px solid var(--line); box-shadow: 0 5px 0 rgba(0,0,0,.35); color: var(--text); }
.bigbtn.danger { background: linear-gradient(135deg, #ff7a1c, #e0261c); }
.ghost { margin-top: 10px; padding: 12px 18px; border-radius: 13px; background: rgba(30,22,80,.7); border: 1px solid var(--line); font-weight: 700; color: var(--text); }

/* home */
.home { display: flex; align-items: center; justify-content: center; }
.hero { width: 100%; max-width: 560px; display: flex; flex-direction: column; align-items: center; text-align: center; }
.fan { position: relative; width: 300px; height: calc(var(--hh, 150px) + 30px); margin-bottom: 4px; }
.fan .hc { position: absolute; left: 50%; top: 18px; width: var(--hw, 108px); height: var(--hh, 150px); margin-left: calc(var(--hw, 108px) / -2); transform-origin: 50% 120%; transform: rotate(var(--r)) translateX(var(--x)); animation: floaty 5s ease-in-out infinite; animation-delay: var(--d); }
@keyframes floaty { 50% { translate: 0 -8px; } }
.fan .hc .face { backface-visibility: visible; -webkit-backface-visibility: visible; --cw: var(--hw, 108px); }
.logo { margin: 8px 0 0; font-size: clamp(54px, 13vmin, 110px); line-height: .95; font-weight: 900; letter-spacing: -1px; font-family: ui-rounded, "SF Pro Rounded", system-ui, sans-serif; white-space: nowrap; }
.logo .w { background: linear-gradient(95deg, #b8fff5, #b79bff 50%, #ff8ad6); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 0 24px rgba(125,92,255,.6)); }
.logo .dots { color: var(--spark); text-shadow: 0 0 18px var(--spark); animation: fusepulse 1.2s ease-in-out infinite; margin-left: 2px; }
@keyframes fusepulse { 50% { opacity: .55; text-shadow: 0 0 6px var(--spark); } }
.tag { color: var(--dim); font-size: 17px; margin: 10px 0 20px; }
.mode { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; max-width: 360px; margin-top: 12px; padding: 17px 20px; border-radius: 18px; background: rgba(30,22,80,.75); border: 1.5px solid var(--line); font-weight: 800; font-size: 22px; box-shadow: 0 5px 0 rgba(0,0,0,.4); }
.mode.primary { background: linear-gradient(135deg, #8e6cff, #d25cff 70%, #ff5cc4); border-color: transparent; box-shadow: 0 0 34px -4px rgba(170,100,255,.85), 0 5px 0 rgba(30,10,80,.7); }
.mode:active { transform: translateY(3px); }
.ghostrow { display: flex; gap: 10px; justify-content: center; margin-top: 8px; flex-wrap: wrap; }
.ver { margin-top: 18px; color: var(--faint); font-size: 12px; }
.libback { position: absolute; z-index: 3; left: calc(env(safe-area-inset-left) + 12px); top: calc(env(safe-area-inset-top) + 10px); margin: 0; display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px 10px 12px; min-height: 44px; border-radius: 99px;
  background: rgba(20,10,48,.75); border: 2px solid #7affe6; color: #f1ecff; font-size: 16px; font-weight: 800; text-decoration: none; box-shadow: 0 4px 0 rgba(0,0,0,.35); }
.libback span { font-size: 22px; line-height: 1; color: #7affe6; }
.soundtog { position: absolute; right: calc(env(safe-area-inset-right) + 14px); top: calc(env(safe-area-inset-top) + 10px); width: 40px; height: 40px; border-radius: 50%; background: rgba(30,22,80,.7); border: 1px solid var(--line); color: var(--dim); font-size: 18px; display: grid; place-items: center; }
@media (max-height: 560px) { .fan { transform: scale(.7); margin: -24px 0; } .tag { margin: 4px 0 8px; } .mode { padding: 11px 16px; font-size: 19px; } .ver { display: none; } }

.modes2 { display: flex; gap: 10px; width: 100%; max-width: 360px; margin-top: 12px; }
.modes2 .mode { margin-top: 0; flex: 1 1 0; min-width: 0; max-width: none; padding-left: 8px; padding-right: 8px; }
.mode.confirm { background: linear-gradient(135deg, #ff7a1c, #e0261c); border-color: transparent; }
.mode.two { flex-direction: column; gap: 4px; max-width: none; padding: 24px 20px; }
.mode.two b { font-size: 26px; } .mode.two span { font-size: 16px; font-weight: 600; opacity: .85; }
.lastnote_unused { position: absolute; left: 12px; right: 12px; bottom: calc(env(safe-area-inset-bottom) + 22px); text-align: center; font-size: 16px; font-weight: 700; color: var(--spark2); pointer-events: none; text-shadow: 0 2px 8px #000; }
.menu { width: 52px !important; height: 52px !important; font-size: 26px !important; }
.bankbar { position: absolute; left: 50%; bottom: calc(env(safe-area-inset-bottom) + 14px); transform: translateX(-50%); width: min(60vw, 520px); display: flex; flex-direction: column; align-items: center; gap: 10px; z-index: 5; pointer-events: none; }
.bankbtn { pointer-events: auto; min-width: 170px; min-height: 60px; padding: 8px 28px; border-radius: 18px; font-size: 26px; font-weight: 900; color: #1c1410; background: linear-gradient(180deg, #7affe6, #2fd6b8); border: 3px solid #e9fff9; box-shadow: 0 5px 0 #0e6b5c, 0 0 24px -4px rgba(61,242,208,.7); display: flex; align-items: center; justify-content: center; gap: 10px; }
.bankbtn b { font-size: 30px; }
.bankbtn:disabled { opacity: .35; box-shadow: none; filter: saturate(.4); }
.bankbtn:not(:disabled):active { transform: translateY(3px); box-shadow: 0 2px 0 #0e6b5c; }
.narr { min-height: 48px; max-width: 100%; text-align: center; font-size: 20px; font-weight: 700; line-height: 1.25; color: var(--text); text-shadow: 0 2px 8px #000; text-wrap: balance; }
/* overlays */
.scrim { position: absolute; inset: 0; background: rgba(4,3,18,.74); display: grid; place-items: center; padding: 16px; }
.scrim.clear { background: transparent; place-items: start start; }
.menupanel { margin: calc(env(safe-area-inset-top) + 52px) 0 0 calc(env(safe-area-inset-left) + 10px); min-width: 230px; padding: 8px; border-radius: 18px; background: rgba(18,13,54,.97); border: 1px solid var(--line); box-shadow: 0 14px 40px rgba(0,0,0,.6), 0 0 30px -6px rgba(125,92,255,.5); }
.menupanel button { display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 14px 14px; border-radius: 11px; font-weight: 700; font-size: 17px; text-align: left; }
.menupanel button:active { background: rgba(125,92,255,.25); }
.menupanel button span { color: var(--dim); font-size: 14px; font-weight: 600; }
.menupanel p { margin: 6px 12px 10px; font-size: 15px; }
.menupanel .row { display: flex; gap: 8px; padding: 0 4px 4px; }
.menupanel .row button { justify-content: center; background: rgba(40,30,100,.8); }
.menupanel .row button.hot { background: linear-gradient(135deg, #ff7a1c, #e0261c); }
.panel { width: 100%; max-width: 640px; max-height: 100%; overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-y; overscroll-behavior: contain; padding: 22px 22px 24px; border-radius: 24px; background: linear-gradient(170deg, rgba(34,26,96,.97), rgba(12,9,38,.98)); border: 1px solid var(--line); box-shadow: 0 20px 60px rgba(0,0,0,.7), 0 0 50px -10px rgba(125,92,255,.5); }
.how { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 10px; margin: 10px 0 6px; }
@media (max-width: 520px) { .how { grid-template-columns: 1fr; } }
.hcard { background: rgba(10,8,36,.6); border: 1px solid var(--line); border-radius: 14px; padding: 10px 12px; }
.hcard svg { width: 100%; height: 76px; display: block; }
.hcard b { display: block; margin-top: 4px; }
.hcard p { margin: 3px 0 0; font-size: 14px; color: var(--dim); line-height: 1.35; }
.panel p, .panel li { line-height: 1.45; font-size: 15px; }
.panel li { margin: 5px 0; }
details.fine { margin-top: 14px; } details.fine summary { color: var(--dim); font-size: 14px; padding: 6px 0; }

/* game over */
.over { text-align: center; }
.over h1 { font-size: clamp(30px, 6vmin, 46px); margin-bottom: 4px; }
.over .why { color: var(--dim); margin: 0 0 14px; font-size: 15px; }
.places { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin: 8px 0 4px; }
.place { position: relative; padding: 14px 10px 12px; border-radius: 16px; background: rgba(10,8,36,.65); border: 1.5px solid var(--line); display: flex; flex-direction: column; gap: 4px; align-items: center; }
.place.win { border-color: var(--c); box-shadow: 0 0 0 1px var(--c), 0 0 30px -2px var(--c); background: linear-gradient(170deg, rgba(60,44,140,.55), rgba(12,9,38,.7)); }
.place .pn { font-weight: 700; color: var(--c); font-size: 16px; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.place .ps { font-size: 54px; font-weight: 900; line-height: 1; font-variant-numeric: tabular-nums; text-shadow: 0 0 22px var(--c); font-family: ui-rounded, "SF Pro Rounded", system-ui, sans-serif; }
.place .crown { font-size: 22px; height: 24px; line-height: 24px; }
.place .pl { font-size: 12px; color: var(--dim); text-transform: uppercase; letter-spacing: 1px; }
.next { color: var(--dim); font-size: 14px; margin: 12px 0 0; }
.confetti { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.confetti i { position: absolute; top: -30px; width: 14px; height: 18px; background: var(--c); clip-path: polygon(50% 0, 100% 32%, 50% 100%, 0 32%); opacity: .9; animation: fall var(--t) linear var(--d) infinite; }
@keyframes fall { to { transform: translateY(110vh) rotate(var(--rot)); } }
/* on a phone two digits and the target fit side by side */
@media (max-width: 480px) { .score small { font-size: .24em; margin-left: 1px; } }
`;
if (typeof window !== "undefined") window.OneMoreLookCSS = OneMoreLookCSS;
