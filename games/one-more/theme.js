/* One More…: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const OneMoreTheme = String.raw`
.t-root { color: var(--text); background: var(--bg0); touch-action: manipulation; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, Segoe UI, Roboto, sans-serif; }
.view { position: absolute; inset: 0; } .cards { z-index: 5; } .h1 { font-size: 34px; font-weight: 700; letter-spacing: .3px; margin: 0 0 6px; } .n { font-weight: 700; }
.calm .t-in, .calm .t-loose > * { transition-duration: .01s; transition-delay: 0s; } .calm, .calm * { animation: none; }
.t-root { --bg0: #05040f; --bg1: #0b0824; --bg2: #15103a; --violet: #7d5cff; --violet2: #a58bff; --line: rgba(150,128,255,.22); --text: #efeaff; --dim: #9d93c9; --faint: #6f66a3; --spark: #ff7a1c; --spark2: #ffb347; --teal: #3df2d0; --magenta: #ff5cc4; --amber: #ffc24a; --panel: rgba(24,18,66,.78); --cw: 100px; --ch: 140px; --sc: 44px; --pw: 56px; --ph: 78px; }
.cave { position: absolute; inset: 0; pointer-events: none; overflow: hidden; background: radial-gradient(ellipse 90% 55% at 50% -8%, rgba(120,80,255,.34), transparent 70%), radial-gradient(ellipse 55% 40% at 8% 104%, rgba(61,242,208,.13), transparent 70%), radial-gradient(ellipse 55% 40% at 95% 100%, rgba(255,92,196,.13), transparent 70%), linear-gradient(#0b0825, #05040f 80%); }
.cave svg { position: absolute; left: 0; width: 100%; display: block; }
.teeth > svg { top: -2px; height: 15%; min-height: 60px; fill: #04030c; filter: drop-shadow(0 6px 14px rgba(125,92,255,.28)); }
.floor > svg { bottom: -2px; height: 11%; min-height: 40px; fill: #04030c; }
.mote { position: absolute; width: 3px; height: 3px; border-radius: 50%; background: #c9b8ff; opacity: .0; animation: dust 9s ease-in-out infinite; }
@keyframes dust { 0%,100% { opacity: 0; transform: translateY(0); } 35% { opacity: .5; } 70% { opacity: .15; transform: translateY(-34px); } }
.stage { position: absolute; inset: 0; display: grid; grid-template-rows: auto minmax(0,1fr); gap: 8px; padding: calc(env(safe-area-inset-top) + 8px) calc(env(safe-area-inset-right) + 10px) calc(env(safe-area-inset-bottom) + 10px) calc(env(safe-area-inset-left) + 10px); }
.topbar { display: flex; align-items: flex-start; gap: 10px; } .topbar > .mbtn { margin-top: calc((var(--bar) - var(--menu)) / 2); } .topbar > .seats { flex: 1 1 0; min-width: 0; grid-auto-rows: var(--bar); }
.mbtn { border-radius: 50%; background: rgba(30,22,80,.7); border: 1px solid var(--line); color: var(--dim); line-height: 1; display: grid; place-items: center; z-index: 2; }
.seats.tight .seat { padding: 6px 7px; gap: 6px; }
.seats.tight .nm { font-size: 11px; }
.seats.tight .sub { display: none; }
.seats { display: grid; gap: 8px; grid-template-columns: repeat(var(--cols), minmax(0,1fr)); }
.seats.n2 { --cols: 2; }
.seats.n3 { --cols: 3; }
.seats.n4 { --cols: 4; }
.seats.n5 { --cols: 5; }
.seats.n6 { --cols: 6; }
@media (max-aspect-ratio: 1/1) { .seats.n4 { --cols: 2; } .seats.n5, .seats.n6 { --cols: 3; } }
.seat { position: relative; display: flex; align-items: center; gap: 10px; padding: 6px 10px; min-width: 0; border-radius: 16px; background: linear-gradient(160deg, rgba(36,28,92,.82), rgba(14,10,42,.9)); border: 1.5px solid rgba(150,128,255,.16); opacity: .78; transition: border-color .3s, box-shadow .3s, opacity .3s; }
.seat.cur { opacity: 1; border-color: var(--c); box-shadow: 0 0 0 1px var(--c), 0 0 26px -2px var(--c), inset 0 0 22px -8px var(--c); }
.pilezone { flex: none; width: var(--pw); height: var(--ph); border-radius: 10px; border: 1.5px dashed rgba(150,128,255,.2); }
.seat.can .pilezone { border-color: var(--c); border-style: solid; box-shadow: 0 0 14px -2px var(--c); animation: cue 1.6s ease-in-out infinite; }
@keyframes cue { 50% { box-shadow: 0 0 22px 0 var(--c); } }
.sinfo { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 3px; }
.called { display: flex; align-items: baseline; gap: 8px; min-width: 0; } @media (max-width: 599px), (max-height: 599px) { .called { flex-direction: column; align-items: flex-start; gap: 1px; } .called > * { max-width: 100%; } } .nm { flex: 0 0 auto; max-width: 100%; font-weight: 700; font-size: 15px; color: var(--c); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.1; }
.sub { font-size: 12px; color: var(--dim); line-height: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.score { font-weight: 800; font-size: var(--sc); line-height: .95; color: #fff; font-variant-numeric: tabular-nums; font-family: ui-rounded, "SF Pro Rounded", -apple-system, system-ui, sans-serif; text-shadow: 0 0 20px var(--c), 0 2px 0 rgba(0,0,0,.4); white-space: nowrap; }
.score small { font-size: .34em; font-weight: 700; color: var(--dim); text-shadow: none; margin-left: 3px; }
.score.bump { animation: bump .32s ease-out; }
@keyframes bump { 0% { transform: scale(1); } 40% { transform: scale(1.22); } 100% { transform: scale(1); } }
.felt { position: relative; min-height: 0; display: grid; grid-template-columns: minmax(0,1fr) auto; gap: 10px; padding: 12px; border-radius: 26px; background: radial-gradient(ellipse at 40% 45%, rgba(74,52,170,.34), rgba(10,8,34,.6) 72%); border: 1px solid var(--line); box-shadow: inset 0 0 70px rgba(0,0,0,.55), 0 0 44px rgba(90,60,220,.16); }
/* the left side is the gems dug, with Bank under them; the right side both piles, one above the other (Patrick, January 1, 2027) */
.dugside { display: flex; flex-direction: column; gap: 8px; min-width: 0; min-height: 0; } .piles { position: relative; display: flex; flex-direction: column; justify-content: flex-end; align-items: stretch; gap: 24px; min-height: 0; width: calc(var(--cw) + 24px); }
.zone { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
.zdraw .well { border-color: rgba(150,128,255,.35); } .zdraw .well.held { border-color: transparent; }
/* the deck: the top card lies on whole cards, each a step lower, so their lower ends show as a stack (Patrick, January 1, 2027, of the thin lines there were: "a weird drawing glitch"). What lights up is the whole stack */
.stack { position: absolute; left: -2px; right: -2px; top: -2px; border-radius: calc(var(--cw) * .1); box-shadow: 0 10px 20px rgba(0,0,0,.5); } .under { position: absolute; left: 0; width: var(--cw); height: var(--ch); border-radius: calc(var(--cw) * .1); background: #4a3a9e; box-shadow: inset 0 -1px 0 #7a68d8, 0 1px 0 1px #0a0722; }
.zdraw.can .stack { box-shadow: 0 0 26px 2px rgba(255,150,40,.5); }
.zdraw.first .stack { animation: yours 1.1s ease-in-out infinite alternate; } .zdraw.first .zcount, .zdraw.first .zcount b { color: var(--c); }
@keyframes yours { from { box-shadow: 0 0 0 3px var(--c), 0 0 18px 2px var(--c); } to { box-shadow: 0 0 0 6px var(--c), 0 0 46px 12px var(--c); } }
.well { position: relative; flex: none; width: var(--cw); height: var(--ch); border-radius: calc(var(--cw) * .1); border: 2px dashed rgba(150,128,255,.25); }
.zdraw { align-items: stretch; justify-content: flex-end; gap: 0; padding: 0 12px; } .zdraw::before { content: ""; position: absolute; inset: -14px -12px -12px -22px; }
.zboom { flex-direction: row; align-items: center; justify-content: flex-start; gap: 17px; padding: 4px 4px 0 12px; } .zboom .well { width: calc(var(--cw) * var(--mini)); height: calc(var(--ch) * var(--mini)); }
.dsays { display: flex; flex-direction: column; gap: 2px; min-width: 0; color: var(--dim); } .zname { font-size: 13px; font-weight: 700; white-space: nowrap; } .dline { display: flex; align-items: baseline; gap: 5px; } .dn, .dsays .zcount b { font-size: 22px; line-height: 1.1; color: var(--text); font-weight: 800; font-variant-numeric: tabular-nums; } .dw, .zcount { font-size: 15px; white-space: nowrap; }
.pips { display: flex; gap: 4px; margin-top: 4px; }
.indeck .t-face { box-shadow: 0 1px 0 1px #0a0722; }
/* the line on the deck: after the scores the biggest numbers there are */
.odds { position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; height: var(--odds); margin-top: 12px; border-radius: 16px; background: linear-gradient(180deg, #2a2070, #17104a); border: 2px solid rgba(165,139,255,.55); overflow: hidden; box-shadow: 0 8px 18px rgba(0,0,0,.45); }
.odd { display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 0; } .odd + .odd { border-left: 1px solid rgba(165,139,255,.3); } .pair { display: flex; align-items: center; gap: 5px; } .pair > .t-art, .pair > .t-art svg { display: block; width: calc(var(--on) * .72); height: calc(var(--on) * .72); }
.num { font-size: var(--on); line-height: 1; font-weight: 900; color: #fff; font-variant-numeric: tabular-nums; font-family: ui-rounded, "SF Pro Rounded", -apple-system, system-ui, sans-serif; text-shadow: 0 2px 0 rgba(0,0,0,.4); } .word { font-size: 15px; font-weight: 700; line-height: 1.15; color: var(--dim); }
.risk .num, .risk .word { color: var(--w); transition: color .35s; } .risk.hot { background: rgba(255,60,40,.2); } .risk.hot .num { text-shadow: 0 0 16px rgba(255,90,60,.9); }
.riffle .odds { animation: anew .6s ease-out; } @keyframes anew { 30% { transform: scale(1.1); filter: brightness(1.7); } }
.ztable { flex: 1 1 0; min-height: 0; border-radius: 20px; }
.bankbar { flex: none; display: flex; flex-direction: column; align-items: center; gap: 8px; pointer-events: none; }
.narr { min-height: 50px; max-width: 100%; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 20px; font-weight: 700; line-height: 1.25; color: var(--text); text-shadow: 0 2px 8px #000; text-wrap: balance; }
.pip { width: 9px; height: 9px; border-radius: 50%; background: rgba(150,128,255,.18); transition: background .3s, box-shadow .3s; }
.pip.lit { background: var(--spark); box-shadow: 0 0 9px 1px var(--spark); }
.riffle .well { animation: riffle .6s ease-in-out; }
@keyframes riffle { 25% { transform: rotate(-3deg) scale(1.04); } 60% { transform: rotate(3deg) scale(1.04); } }
.ztable.has { box-shadow: inset 0 0 40px -10px rgba(255,194,74,.28); }
.t-face, .facecard { position: absolute; inset: 0; border-radius: calc(var(--cw) * .1); overflow: hidden; backface-visibility: hidden; -webkit-backface-visibility: hidden; box-shadow: 0 2px 0 rgba(0,0,0,.45), 0 8px 16px rgba(0,0,0,.5); }
.t-face.back { transform: rotateY(180deg); background: linear-gradient(155deg, #30237c, #130e3c 75%); border: calc(var(--cw) * .03) solid #4a3a9e; }
.t-face.back::before { content: ""; position: absolute; inset: 7%; border-radius: calc(var(--cw) * .06); border: 1.5px solid rgba(165,139,255,.5); background: repeating-linear-gradient(45deg, rgba(255,255,255,.045) 0 5px, transparent 5px 10px), repeating-linear-gradient(-45deg, rgba(255,255,255,.045) 0 5px, transparent 5px 10px); }
.t-face.back svg { position: absolute; left: 22%; top: 24%; width: 56%; opacity: .9; }
.t-face.front, .facecard { background: radial-gradient(ellipse at 50% 42%, var(--gl) 0, transparent 66%), linear-gradient(165deg, #261c60, #0e0a2d 78%); border: calc(var(--cw) * .03) solid var(--edge); }
.s-gem { position: absolute; left: 12%; top: 15%; width: 76%; filter: drop-shadow(0 0 calc(var(--cw) * .07) var(--edge)); }
.s-sparkle { position: absolute; left: 20%; top: 18%; width: 18%; height: 18%; background: radial-gradient(circle, #fff, transparent 70%); opacity: .0; animation: glint 4.4s ease-in-out infinite; }
@keyframes glint { 0%,70%,100% { opacity: 0; transform: scale(.4); } 82% { opacity: .95; transform: scale(1.1); } }
.c0 { --gl: rgba(61,242,208,.4); --edge: #3df2d0; }
.c1 { --gl: rgba(255,92,196,.4); --edge: #ff5cc4; }
.c2 { --gl: rgba(255,194,74,.4); --edge: #ffc24a; }
.c3 { --gl: rgba(94,170,255,.42); --edge: #5eaaff; }
.boom .front, .boom .facecard { background: radial-gradient(circle at 50% 46%, #ffd37a 0, #ff7a1c 34%, #8f2200 74%, #2b0700 100%); border: calc(var(--cw) * .03) solid #ffcf8a; }
.boom .s-bomb { position: absolute; left: 8%; top: 12%; width: 84%; }
.boom .s-lbl { position: absolute; left: 0; right: 0; bottom: 5%; text-align: center; font-weight: 900; font-size: calc(var(--cw) * .15); letter-spacing: 1.5px; color: #3a0d00; text-shadow: 0 1px 0 rgba(255,220,160,.6); }
.fuse { transform-origin: 79px 10px; animation: fuse .5s ease-in-out infinite alternate; }
@keyframes fuse { from { transform: scale(.8) rotate(-12deg); opacity: .8; } to { transform: scale(1.25) rotate(14deg); opacity: 1; } }
.s-ash { position: absolute; inset: 0; background: rgba(12,9,32,.62); opacity: 0; transition: opacity .3s; pointer-events: none; }
.lost .s-ash { opacity: 1; }
.lost .s-gem { filter: grayscale(1) brightness(.7); }
.atrisk .front { box-shadow: 0 0 0 2px rgba(255,194,74,.55), 0 0 20px rgba(255,194,74,.38), 0 8px 16px rgba(0,0,0,.5); }
.bang > .t-in { animation: bang .75s cubic-bezier(.2,1.3,.4,1) backwards; }
@keyframes bang { 0% { scale: .6; } 38% { scale: 1.38; } 100% { scale: 1.08; } }
.boom.up .front { box-shadow: 0 0 0 2px rgba(255,160,60,.6), 0 0 34px rgba(255,110,20,.75), 0 8px 16px rgba(0,0,0,.5); }
.banner { position: absolute; top: 4px; left: 0; width: 100%; z-index: 7; text-align: center; pointer-events: none; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.banner .big { animation-delay: .28s; font-size: clamp(40px, 10vmin, 104px); font-weight: 900; letter-spacing: 3px; line-height: 1; color: #fff3da; font-family: ui-rounded, "SF Pro Rounded", system-ui, sans-serif; background: linear-gradient(#fff3c4, #ffa43a 55%, #ff5a10); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 0 22px rgba(255,110,20,.8)) drop-shadow(0 4px 0 rgba(60,10,0,.6)); animation: boomtext .6s cubic-bezier(.2,1.4,.4,1) backwards; }
@keyframes boomtext { 0% { transform: scale(.3) rotate(-6deg); opacity: 0; } 100% { transform: scale(1) rotate(0); opacity: 1; } }
@media (max-height: 520px) { .banner { flex-direction: row; flex-wrap: wrap; justify-content: center; align-items: center; gap: 4px 14px; } .banner .big { font-size: 34px; } }
.flash { position: absolute; inset: 0; background: radial-gradient(circle at var(--fx, 50%) var(--fy, 50%), rgba(255,246,214,.95), rgba(255,140,40,.55) 28%, transparent 68%); animation: flash .65s ease-out forwards; }
@keyframes flash { from { opacity: 1; } to { opacity: 0; } }
.spark { width: 8px; height: 8px; margin: -4px; border-radius: 50%; background: radial-gradient(circle, #fff6c8, #ff8a1f 60%, transparent 72%); animation: spark .8s cubic-bezier(.1,.7,.3,1) forwards; }
@keyframes spark { from { transform: translate(0,0) scale(1.3); opacity: 1; } to { transform: translate(var(--dx), var(--dy)) scale(.1); opacity: 0; } }
.page { position: absolute; inset: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-y; overscroll-behavior: contain; padding: calc(env(safe-area-inset-top) + 22px) calc(env(safe-area-inset-right) + 18px) calc(env(safe-area-inset-bottom) + 28px) calc(env(safe-area-inset-left) + 18px); }
.inner { max-width: 680px; margin: 0 auto; }
.back { display: inline-block; margin: -6px 0 10px; padding: 8px 0; color: var(--dim); font-size: 14px; text-decoration: none; }
.dim { color: var(--dim); font-size: 13px; }
.bigbtn { display: block; width: 100%; margin-top: 22px; padding: 17px; border-radius: 16px; background: linear-gradient(135deg, #8e6cff, #d25cff 70%, #ff5cc4); color: #fff; font-weight: 800; font-size: 20px; letter-spacing: .3px; box-shadow: 0 0 28px -4px rgba(170,100,255,.8), 0 5px 0 rgba(30,10,80,.7); }
.bigbtn:active { transform: translateY(3px); box-shadow: 0 0 22px -4px rgba(170,100,255,.8), 0 2px 0 rgba(30,10,80,.7); }
.bigbtn.alt { background: rgba(30,22,80,.8); border: 1px solid var(--line); box-shadow: 0 5px 0 rgba(0,0,0,.35); color: var(--text); }
.home { display: flex; align-items: center; justify-content: center; }
.hero { width: 100%; max-width: 560px; display: flex; flex-direction: column; align-items: center; text-align: center; }
.fan { position: relative; width: 300px; height: calc(var(--hh, 150px) + 30px); margin-bottom: 4px; }
.fan .hc { position: absolute; left: 50%; top: 18px; width: var(--hw, 108px); height: var(--hh, 150px); margin-left: calc(var(--hw, 108px) / -2); transform-origin: 50% 120%; transform: rotate(var(--r)) translateX(var(--x)); animation: floaty 5s ease-in-out infinite; animation-delay: var(--d); }
@keyframes floaty { 50% { translate: 0 -8px; } }
.fan .facecard { backface-visibility: visible; -webkit-backface-visibility: visible; --cw: var(--hw, 108px); }
.logo { margin: 8px 0 0; font-size: clamp(54px, 13vmin, 110px); line-height: .95; font-weight: 900; letter-spacing: -1px; font-family: ui-rounded, "SF Pro Rounded", system-ui, sans-serif; white-space: nowrap; }
.logo .w { background: linear-gradient(95deg, #b8fff5, #b79bff 50%, #ff8ad6); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 0 24px rgba(125,92,255,.6)); }
.logo .dots { color: var(--spark); text-shadow: 0 0 18px var(--spark); animation: fusepulse 1.2s ease-in-out infinite; margin-left: 2px; }
@keyframes fusepulse { 50% { opacity: .55; text-shadow: 0 0 6px var(--spark); } }
.tag { color: var(--dim); font-size: 17px; margin: 10px 0 20px; }
.mode { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; max-width: 360px; margin-top: 12px; padding: 17px 20px; border-radius: 18px; background: rgba(30,22,80,.75); border: 1.5px solid var(--line); font-weight: 800; font-size: 22px; box-shadow: 0 5px 0 rgba(0,0,0,.4); }
.mode.primary { background: linear-gradient(135deg, #8e6cff, #d25cff 70%, #ff5cc4); border-color: transparent; box-shadow: 0 0 34px -4px rgba(170,100,255,.85), 0 5px 0 rgba(30,10,80,.7); }
.mode:active { transform: translateY(3px); }

.libback { background: rgba(20,10,48,.75); border-color: #7affe6; color: #f1ecff; }
@media (max-height: 560px) { .fan { transform: scale(.7); margin: -24px 0; } .tag { margin: 4px 0 8px; } .mode { padding: 11px 16px; font-size: 19px; } }
.modes2 { display: flex; gap: 10px; width: 100%; max-width: 360px; margin-top: 12px; }
.modes2 .mode { margin-top: 0; flex: 1 1 0; min-width: 0; max-width: none; padding-left: 8px; padding-right: 8px; }
.mode.armed { background: linear-gradient(135deg, #ff7a1c, #e0261c); border-color: transparent; }
.mode.two { flex-direction: column; gap: 4px; max-width: none; padding: 24px 20px; }
.mode.two b { font-size: 26px; }
.mode.two small { font-size: 16px; font-weight: 600; opacity: .85; }
.mode.vs { gap: 12px; } .mode.vs:active { transform: none; } .vs .lead { font-size: 26px; }
.t-pick > .t-button { font-weight: 700; color: var(--text); background: rgba(96,76,214,.28); border: 1.5px solid rgba(165,139,255,.35); } .t-pick > .t-button.on { background: linear-gradient(120deg, #7d5cff, #b45cff); border-color: #e3d6ff; box-shadow: 0 0 14px rgba(165,139,255,.55); } .t-ask { background: rgba(16,12,48,.82); border-color: var(--line); }
@media (max-width: 480px) { .mode.vs { padding-left: 12px; padding-right: 12px; } }
.pic { --face: clamp(40px, var(--ph), 64px); } @media (max-width: 480px) { .seat > .pic { position: absolute; bottom: -4px; right: -2px; --face: 32px; } .seat { padding: 6px 7px; gap: 7px; } .nm { font-size: 14px; } .sub { font-size: 10.5px; } } .panel.t-rival { max-width: 380px; }
.bankbtn { pointer-events: auto; min-width: 170px; min-height: 60px; padding: 8px 28px; border-radius: 18px; font-size: 26px; font-weight: 900; color: #1c1410; background: linear-gradient(180deg, #7affe6, #2fd6b8); border: 3px solid #e9fff9; box-shadow: 0 5px 0 #0e6b5c, 0 0 24px -4px rgba(61,242,208,.7); display: flex; align-items: center; justify-content: center; gap: 10px; }
.bankbtn b { font-size: 30px; }
.bankbtn:disabled { opacity: .35; box-shadow: none; filter: saturate(.4); }
.bankbtn:not(:disabled):active { transform: translateY(3px); box-shadow: 0 2px 0 #0e6b5c; }
.scrim { position: absolute; inset: 0; background: rgba(4,3,18,.74); display: grid; place-items: center; padding: 16px; }
.panel { width: 100%; max-width: 640px; max-height: 100%; overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-y; overscroll-behavior: contain; padding: 22px 22px 24px; border-radius: 24px; background: linear-gradient(170deg, rgba(34,26,96,.97), rgba(12,9,38,.98)); border: 1px solid var(--line); box-shadow: 0 20px 60px rgba(0,0,0,.7), 0 0 50px -10px rgba(125,92,255,.5); }
.how { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 10px; margin: 10px 0 6px; }
@media (max-width: 520px) { .how { grid-template-columns: 1fr; } }
.hcard { background: rgba(10,8,36,.6); border: 1px solid var(--line); border-radius: 14px; padding: 10px 12px; }
.hcard svg { width: 100%; height: 76px; display: block; }
.hcard .n { display: block; margin-top: 4px; }
.hcard .line { margin: 3px 0 0; font-size: 14px; color: var(--dim); line-height: 1.35; }
.panel p, .panel li { line-height: 1.45; font-size: 15px; }
.panel li { margin: 5px 0; }
.fine { margin-top: 14px; }
.fine summary { color: var(--dim); font-size: 14px; padding: 6px 0; }
.over { text-align: center; }
.over .h1 { font-size: clamp(30px, 6vmin, 46px); margin-bottom: 4px; }
.over .why { color: var(--dim); margin: 0 0 14px; font-size: 15px; }
.over .why.alone { color: var(--text); font-size: 22px; font-weight: 700; }
.places { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin: 8px 0 4px; }
.place { position: relative; padding: 14px 10px 12px; border-radius: 16px; background: rgba(10,8,36,.65); border: 1.5px solid var(--line); display: flex; flex-direction: column; gap: 4px; align-items: center; }
.place.win { border-color: var(--c); box-shadow: 0 0 0 1px var(--c), 0 0 30px -2px var(--c); background: linear-gradient(170deg, rgba(60,44,140,.55), rgba(12,9,38,.7)); }
.place .pn { font-weight: 700; color: var(--c); font-size: 16px; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.place .ps { font-size: 54px; font-weight: 900; line-height: 1; font-variant-numeric: tabular-nums; text-shadow: 0 0 22px var(--c); font-family: ui-rounded, "SF Pro Rounded", system-ui, sans-serif; }
@media (max-height: 520px) { .panel.over { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 12px; padding: 12px 18px; } .panel.over > * { flex: 1 1 100%; margin: 0; } .panel.over > .bigbtn { flex: 1 1 30%; min-height: 50px; padding: 8px 12px; } .over .place { padding: 6px 10px; gap: 0; } .over .place .crown { position: absolute; left: 16px; top: 50%; margin-top: -12px; } .over .high { font-size: 16px; } }
.place .crown { font-size: 22px; height: 24px; line-height: 24px; } .place .there { position: absolute; right: 8px; top: 8px; --face: 50px; } @media (max-width: 480px), (max-height: 520px) { .place .there { right: 2px; top: 2px; --face: 36px; } }
.place .pl { font-size: 12px; color: var(--dim); text-transform: uppercase; letter-spacing: 1px; }
.next { color: var(--dim); font-size: 14px; margin: 12px 0 0; }
.over .high { color: #ffd45e; font-size: 17px; font-weight: 700; line-height: 1.35; margin: 12px 0 0; }
.confetti { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.bit { position: absolute; top: -30px; width: 14px; height: 18px; background: var(--c); clip-path: polygon(50% 0, 100% 32%, 50% 100%, 0 32%); opacity: .9; animation: fall var(--t) linear var(--d) infinite; }
@keyframes fall { to { transform: translateY(110vh) rotate(var(--rot)); } }
@media (max-width: 480px) { .score small { font-size: .24em; margin-left: 1px; } }
/* the parts of the table that the old page wrote by hand */
.scrim { z-index: 20; } .t-shade.scrim { background: rgba(4,3,18,.74); z-index: 40; } .t-sheet.panel { display: block; max-height: 100%; }
.back .arrow { display: inline; } .logo > .t-text { display: inline; } .fan .hc { z-index: 0; } .para, .hcard .line { font-size: 15px; line-height: 1.45; } .para { margin: 1em 0; } .panel .t-page ul { margin: 1em 0; }
.why, .next { font-size: 15px; line-height: 1.45; } .cards > .t-card { width: var(--cw); height: var(--ch); }
.t-face .t-art, .facecard .t-art { display: contents; } .mbtn { flex: none; }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
.mode { min-height: 68px; font-size: 21px; } .bigbtn { display: block; width: 100%; max-width: 380px; margin-left: auto; margin-right: auto; min-height: 66px; } .back:not(.libback) { display: inline-flex; align-items: center; min-height: 52px; padding: 0 18px; margin: 0 0 12px; font-size: 18px; }
@media (min-width: 700px) { .inner { min-height: 100%; display: flex; flex-direction: column; justify-content: center; } .inner > .back { align-self: flex-start; } .inner > .mode.two { min-height: 120px; font-size: 26px; } }
.mode:not(.t-camp):not(.two):not(.vs) { flex-direction: column; gap: 2px; } .mode > small { font-size: 14px; font-weight: 600; opacity: .85; }
.inner .tagline { text-align: center; color: var(--dim); font-size: 18px; margin: 8px 0 14px; } .t-head .t-where { font-weight: 800; } .t-head > .mode { margin: 0; padding: 0 12px; min-height: 52px; font-size: 18px; } .inner > .t-head { width: 100%; margin-bottom: 12px; }
.t-level { border-radius: 18px; background: rgba(30,22,80,.75); border: 1.5px solid var(--line); color: var(--text); font-size: 21px; } .t-level.next { border-color: var(--violet2); background: rgba(74,54,170,.8); box-shadow: 0 0 24px -4px rgba(170,100,255,.7); } .t-level-art svg { width: 100%; height: 100%; }
.inner.t-paged .t-ladder { width: 100%; } @media (min-width: 700px) and (min-height: 900px) { .inner.t-paged .t-ladder { gap: 16px; } .inner.t-paged .t-ladder > .t-level { min-height: 140px; font-size: 30px; gap: 22px; padding: 10px 28px 10px 18px; } }
@media (max-width: 480px) { .felt { padding: 8px; gap: 6px; } .piles { width: calc(var(--cw) + 12px); } .zdraw { padding: 0 6px; } .zdraw::before { inset: -14px -10px -12px -12px; } .zboom { padding: 2px 0 0 4px; gap: 7px; } .zname { font-size: 12px; } .dn, .dsays .zcount b { font-size: 18px; } .dw, .zcount { font-size: 13px; } .pips { gap: 3px; } .pip { width: 7px; height: 7px; } .narr { order: -1; min-height: 60px; font-size: 16px; } .bankbtn { min-width: 0; width: 100%; max-width: 190px; padding: 8px 10px; } .word { font-size: 13px; } }
@media (min-aspect-ratio: 1/1) { .n5 .pic, .n6 .pic { position: absolute; top: 0; right: 0; --face: 32px; } }
@media (min-width: 600px) and (min-height: 600px) { .zname { font-size: 15px; } .dn, .dsays .zcount b { font-size: 28px; } .dw, .zcount { font-size: 17px; } .pip { width: 11px; height: 11px; } .pips { gap: 5px; } .word { font-size: 17px; } }
/* an iPhone held sideways: what happened stands beside Bank */
@media (max-height: 520px) { .stage { gap: 6px; } .odds { margin-top: 6px; border-radius: 12px; } .felt { padding: 8px 12px; } .piles { gap: 8px; width: 132px; } .zdraw { padding: 0 6px; } .zdraw > .well { align-self: center; } .odd .pair > .t-art { display: none; } .zname, .pips { display: none; } .zboom { padding-top: 0; } .bankbar { flex-direction: row; justify-content: center; } .narr { order: -1; min-height: 0; flex: 1 1 0; font-size: 16px; } .bankbtn { min-height: 52px; } .pair { gap: 3px; } .word { font-size: 12px; line-height: 1; } .dsays .zcount b, .dn { font-size: 18px; } .dw, .zcount { font-size: 13px; } .zboom { gap: 8px; padding-left: 6px; } }
`;
