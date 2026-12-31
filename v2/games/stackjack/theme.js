/* Stackjack: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where; --u is worked out there).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const StackjackTheme = String.raw`
.t-root { --gold:#f2c14e; --text:#f4efe0; --dim:#b9c9b8; color: var(--text); font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, Segoe UI, Roboto, sans-serif; background: radial-gradient(ellipse 90% 70% at 50% 38%, #2f8a5f 0%, #1b5a3d 45%, #0b2418 100%); }
/* what the old page's own tags did by themselves */
.t-title { font-size: 24px; font-weight: 700; } .h3 { font-size: 18.72px; } .who, .pile .n, .lbchip .n, .chp .n { font-weight: 700; } .small { font-size: 13.33px; } .vis .eq.red { color: #ff7a5a; } .hist th { font-weight: 700; }

.t-screen { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: calc(env(safe-area-inset-top) + 8px) 12px calc(env(safe-area-inset-bottom) + 10px); overflow: hidden; }
/* ---- menus ---- */
.home, .over { justify-content: center; gap: 18px; }
.over { overflow-y: auto; justify-content: flex-start; padding-top: calc(env(safe-area-inset-top) + 50px); }
.hero { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.suits { font-size: 44px; font-weight: 900; letter-spacing: 6px; color: #f2c14e; text-shadow: 0 3px 0 #000; }

.h1 { margin: -4px 0 0; font-size: 84px; line-height: 1; font-weight: 1000; font-style: italic; color: #fff7d6; -webkit-text-stroke: 3px #0a2a1a; paint-order: stroke fill; text-shadow: 0 6px 0 #0d3b25, 0 14px 22px rgba(0,0,0,.6); text-align: center; }
.over .h1 { font-size: 56px; }
.tag { margin: 8px 0 0; color: #d6e8d2; text-align: center; font-size: 19px; max-width: 460px; text-shadow: 0 2px 0 rgba(0,0,0,.6); }
.choices { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }
.big { min-width: 280px; max-width: 92%; padding: 14px 26px; min-height: 56px; border-radius: 16px; background: linear-gradient(#2f6b4b, #1b4430); border: 3px solid #e0b052; font-size: 20px; font-weight: 800; color: #fbf3d8; box-shadow: 0 5px 0 #06140d, inset 0 2px 0 rgba(255,255,255,.2); }
.big:active { transform: translateY(2px); }
.big.gold { background: linear-gradient(#ffe08a, #e0a82e); color: #3b230a; border-color: #fff1bd; }
.big.ghost { background: rgba(0,0,0,.28); box-shadow: none; } .big.armed { background: linear-gradient(#e0583a, #a02612); border-color: #ffd0c0; }

.libback { background: rgba(8,20,14,.85); border-color: var(--gold); color: var(--text); }
.topbar { width: 100%; min-height: max(46px, calc(54px * var(--u, 1))); display: flex; align-items: center; justify-content: flex-end; gap: 8px; position: relative; flex: none; }
.topbar .rnd { position: absolute; left: 50%; transform: translateX(-50%); font-weight: 800; font-size: calc(19px * var(--u, 1)); color: var(--dim); white-space: nowrap; }
.chip { min-width: 46px; height: max(46px, calc(52px * var(--u, 1))); padding: 0 18px; border-radius: 26px; background: linear-gradient(#2f6b4b, #1b4430); border: 2px solid #e0b052; font-size: calc(18px * var(--u, 1)); font-weight: 800; box-shadow: 0 3px 0 #06140d; }
.sdot { width: 16px; height: 16px; border-radius: 50%; display: inline-block; flex: none; }
/* ---- the table ---- */
.game { gap: calc(8px * var(--u, 1)); padding-left: calc(14px * var(--u, 1)); padding-right: calc(14px * var(--u, 1)); }
.opps { width: 100%; display: grid; grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr)); gap: calc(8px * var(--u, 1)); flex: none; height: var(--oppH, auto); align-content: stretch; }
.opps .pnl { display: flex; flex-direction: column; }
.opps .pnl .line { flex: 1; align-content: center; justify-content: center; }
.merow { display: flex; gap: calc(10px * var(--u, 1)); flex: 1; min-height: 0; width: 100%; }
.merow .pnl.me { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.merow .pnl.me .line { flex: 1; align-content: center; justify-content: center; }
.score { width: 100%; display: flex; gap: calc(8px * var(--u, 1)); flex: none; }
.score .sc { flex: 1; min-width: 0; border: 3px solid var(--pc); border-radius: 12px; padding: calc(4px * var(--u, 1)) calc(10px * var(--u, 1)); background: rgba(0,0,0,.3); font-weight: 800; font-size: calc(17px * var(--u, 1)); } .score .sc .small { display: block; color: var(--dim); font-weight: 600; font-size: max(11px, calc(13px * var(--u, 1))); } .score .sc.now { background: var(--gold); color: #3b230a; } .score .sc.now .small { color: #5a3a10; }
.score .bar { height: calc(6px * var(--u, 1)); border-radius: 4px; background: rgba(255,255,255,.18); margin-top: 3px; overflow: hidden; } .score .bar i { display: block; height: 100%; background: var(--pc); }
.steps { display: flex; flex-direction: column; gap: calc(12px * var(--u, 1)); width: 100%; } .step { display: grid; grid-template-columns: 52px 1fr; gap: 6px 12px; text-align: left; align-items: start; background: rgba(0,0,0,.22); border-radius: 16px; padding: 12px; }
.step .num { width: 46px; height: 46px; border-radius: 50%; background: var(--gold); color: #3b230a; font-weight: 1000; font-size: 28px; display: grid; place-items: center; } .step .h3 { margin: 2px 0 4px; font-size: 21px; } .step .p { margin: 0; font-size: 16px; line-height: 1.35; max-width: none; }
.step .vis { grid-column: 1 / -1; display: flex; gap: 8px; justify-content: center; align-items: center; flex-wrap: wrap; --cw: 56px; }
.vis .pillbtn { padding: 8px 16px; border-radius: 12px; font-weight: 900; font-size: 18px; border: 3px solid #fff3d6; } .vis .pillbtn.h { background: #c8321a; } .vis .pillbtn.ps { background: #1f6fc0; } .said { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 13px; font-weight: 800; } .vis .eq { font-size: 26px; font-weight: 900; color: var(--gold); } .vis .tbl { font-size: 15px; background: rgba(0,0,0,.3); padding: 6px 12px; border-radius: 10px; }
.t-sheet.wide-sheet { width: min(760px, 100%); }
.pnl { position: relative; background: rgba(0,0,0,.28); border: 3px solid var(--pc, #888); border-radius: 14px; padding: calc(6px * var(--u, 1)) calc(10px * var(--u, 1)) calc(8px * var(--u, 1)); min-width: 0; min-height: 0; }
.pnl.me { border-width: 4px; background: rgba(0,0,0,.34); }
.pnl.tgt { box-shadow: 0 0 0 4px var(--gold), 0 0 24px 6px rgba(242,193,78,.7); animation: pulse 1s ease-in-out infinite alternate; }
@keyframes pulse { to { box-shadow: 0 0 0 4px var(--gold), 0 0 6px 1px rgba(242,193,78,.4); } }
.phead { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: calc(16px * var(--u, 1)); } .phead .who { font-size: calc(20px * var(--u, 1)); } .pts { color: var(--dim); font-size: max(9.5px, calc(15px * var(--u, 1))); font-weight: 700; }
.bdg { font-size: max(9px, calc(12px * var(--u, 1))); font-weight: 800; padding: 2px calc(8px * var(--u, 1)); border-radius: 99px; background: rgba(255,255,255,.14); } .bdg.on { background: var(--gold); color: #3b230a; } .bdg.bad { background: #c0392b; }
.tot { margin-left: auto; font-size: calc(30px * var(--u, 1)); font-weight: 900; color: var(--gold); text-shadow: 0 2px 0 #000; }
.line { display: flex; flex-wrap: wrap; gap: calc(6px * var(--u, 1)); margin-top: 4px; align-items: flex-start; min-height: 40px; }
.load { display: inline-flex; align-items: center; gap: 3px; font-size: 12px; font-weight: 800; align-self: center; margin-left: 4px; color: #ffd45e; } .load .dot { width: 14px; height: 14px; border-radius: 50%; background: #e8a61c; border: 2px solid #fff3c0; display: inline-block; margin-left: -6px; } .load .dot:first-child { margin-left: 0; }
.stamp { position: absolute; right: 12px; top: 40%; transform: rotate(-12deg); border: 4px solid #ff5a4a; color: #ff5a4a; font-weight: 1000; font-size: 28px; padding: 2px 12px; border-radius: 8px; background: rgba(0,0,0,.4); letter-spacing: 3px; animation: stamp .45s cubic-bezier(.2,1.6,.4,1); pointer-events: none; }
@keyframes stamp { from { transform: scale(2.6) rotate(-12deg); opacity: 0; } }
.pnl.busted .t-card { opacity: .7; }
.status { text-align: center; font-weight: 800; font-size: calc(22px * var(--u, 1)); min-height: calc(46px * var(--u, 1)); flex: none; } .status .small { display: block; color: var(--dim); font-weight: 500; font-size: max(12px, calc(15px * var(--u, 1))); min-height: 18px; }
.actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; flex: none; min-height: calc(76px * var(--u, 1)); }
.merow .actions { flex-direction: column; flex-wrap: nowrap; width: calc(210px * var(--u, 1)); min-height: 0; justify-content: stretch; }
.merow .actions .act { flex: 1; }
.act { min-width: calc(150px * var(--u, 1)); min-height: max(60px, calc(76px * var(--u, 1))); padding: 0 22px; border-radius: 18px; font-size: calc(30px * var(--u, 1)); font-weight: 900; border: 3px solid #fff3d6; box-shadow: 0 5px 0 #06140d; }
.wait { color: var(--dim); font-weight: 700; font-size: calc(18px * var(--u, 1)); align-self: center; text-align: center; padding: 0 10px; }
.act.hit { background: linear-gradient(#ff7a5a, #c8321a); } .act.pass { background: linear-gradient(#5ab0f0, #1f6fc0); } .act.dd { background: linear-gradient(#ffd45e, #e0a21b); color: #3b230a; font-size: calc(22px * var(--u, 1)); } .act.flip { background: linear-gradient(#b48cf0, #6d45c0); font-size: calc(20px * var(--u, 1)); }
/* ---- cards ---- */
.t-card { --w: var(--cw, 54px); position: relative; width: var(--w); height: calc(var(--w) * 1.42); flex: none; border-radius: 7px; background: linear-gradient(#fffaf0, #eadfc4); color: #1c1c24; border: 3px solid #59616e; display: flex; flex-direction: column; align-items: center; padding: 2px 1px; box-shadow: 0 2px 0 rgba(0,0,0,.5); overflow: hidden; text-align: center; }
.t-card .cval { font-size: calc(var(--w) * .42); font-weight: 900; line-height: 1.05; } .t-card .cname { font-size: calc(var(--w) * .17); font-weight: 800; line-height: 1.05; margin-top: 1px; } .t-card .cval.wide { font-size: calc(var(--w) * .3); } .t-card.lg .cval.wide { font-size: calc(var(--w) * .24); }
.t-card .cname.x1 { font-size: calc(var(--w) * .145); }

.t-card .cab { font-size: calc(var(--w) * .1); line-height: 1.12; margin: 3px 3px 2px; text-align: left; font-weight: 600; flex: 1; } .t-card .cab.sm { font-size: calc(var(--w) * .092); } .t-card .cab.tiny { font-size: calc(var(--w) * .08); }
.t-card.start .cval { margin: auto 0; font-size: calc(var(--w) * .62); } .t-card.lg { --w: var(--cw, 112px); border-width: 4px; border-radius: 10px; } .t-card.lg .cval { font-size: calc(var(--w) * .34); } .t-card.lg .cname { font-size: calc(var(--w) * .15); } .t-card.lg .cname.x1 { font-size: calc(var(--w) * .13); } .t-card.lg .cab { font-size: calc(var(--w) * .115); } .t-card.lg .cab.sm { font-size: calc(var(--w) * .105); } .t-card.lg .cab.tiny { font-size: calc(var(--w) * .092); }
.t-card.zoom { --w: calc(240px * var(--u, 1)); } 


.t-card.side { transform: rotate(90deg) scale(.85); margin: 0 calc(var(--w) * .2); opacity: .8; } .t-card.glow { outline: 4px solid var(--gold); outline-offset: 2px; animation: pulse 1s ease-in-out infinite alternate; }
.t-shade, .sheet { position: absolute; inset: 0; z-index: 30; background: rgba(0,0,0,.66); display: grid; justify-content: normal; place-items: center; padding: 14px; overflow: auto; }
.sheet.bottom { align-items: end; background: rgba(0,0,0,.25); }
.t-sheet, .sheetin { background: linear-gradient(#20523a, #12301f); border: 3px solid #e0b052; border-radius: 22px; padding: 18px; width: min(calc(600px * var(--u, 1) + 80px), 100%); max-height: 94%; overflow-y: auto; display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; }
.t-sheet .t-title, .sheetin .t-title { margin: 0; color: var(--gold); } .t-sheet .p { margin: 0; font-size: 16px; line-height: 1.4; max-width: 460px; }
.opts2 { display: flex; flex-direction: column; gap: 8px; width: 100%; align-items: center; } .opts2 .big { width: 100%; max-width: 420px; }
.pickrow { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; } .pickrow .small { width: 100%; color: var(--dim); } .pickc { padding: 2px; border-radius: 10px; } .pickc .t-card { --w: calc(84px * var(--u, 1)); } .showrow .t-card { --w: calc(84px * var(--u, 1)); }
.decklist { width: 100%; max-height: 52vh; overflow-y: auto; text-align: left; } .drow { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; padding: 5px 2px; border-bottom: 1px solid rgba(255,255,255,.12); } .drow .small { width: 100%; color: var(--dim); font-size: 12px; }
/* ---- draft ---- */
.draft { flex: 1; min-height: 0; width: 100%; display: flex; flex-direction: column; gap: calc(8px * var(--u, 1)); text-align: center; } .draft .t-title { margin: 0; color: var(--gold); font-size: calc(30px * var(--u, 1)); } .dsub { margin: 0; color: var(--dim); font-size: calc(18px * var(--u, 1)); }
.market { flex: 1; min-height: 0; display: flex; flex-wrap: wrap; gap: calc(12px * var(--u, 1)); justify-content: center; align-content: center; } .mk { padding: 3px; border-radius: 14px; } .mk.canpick { outline: 4px dashed var(--gold); outline-offset: 2px; }
.dfoot { display: flex; gap: 10px; justify-content: center; align-items: center; flex-wrap: wrap; flex: none; } .pk { font-size: max(11px, calc(14px * var(--u, 1))); background: rgba(0,0,0,.3); padding: 3px 10px; border-radius: 99px; } .dfoot .chip { height: 44px; font-size: 16px; }
/* ---- results: the big moment ---- */
.results { position: absolute; inset: 0; z-index: 20; background: rgba(8,20,14,.96); --cw: calc(66px * var(--u, 1)); padding: calc(env(safe-area-inset-top) + 8px) 14px 12px; display: flex; flex-direction: column; align-items: center; gap: 8px; overflow-y: auto; }
.results .t-title { margin: 0; color: var(--gold); font-size: calc(30px * var(--u, 1)); } .rrows { width: 100%; max-width: 1100px; display: flex; flex-direction: column; gap: 8px; }
.rrow { border: 3px solid var(--pc); border-radius: 12px; padding: 6px 8px; background: rgba(255,255,255,.05); animation: slidein .5s var(--d, 0s) backwards; } .rrow.bad { border-style: dashed; }
.rtop { display: flex; align-items: baseline; gap: 10px; } .rtop .who { font-size: calc(22px * var(--u, 1)); } .rt { font-size: calc(32px * var(--u, 1)); font-weight: 900; color: var(--gold); animation: pop .5s calc(var(--d, 0s) + 1.4s) backwards; } .rp { margin-left: auto; font-weight: 800; color: var(--dim); animation: slidein .5s calc(var(--d, 0s) + 1.8s) backwards; }
.rline { display: flex; gap: 4px; flex-wrap: wrap; margin-top: 4px; }
@media (min-aspect-ratio: 21/20) { .rrows { display: grid; grid-template-columns: 1fr 1fr; align-items: start; } }          /* (an iPad on its side: two and two, so the button below stays on the screen) */
@keyframes slidein { from { opacity: 0; transform: translateY(14px); } } @keyframes pop { from { opacity: 0; transform: scale(2); } }
.cardbk { display: flex; align-items: center; justify-content: center; border-radius: 7px; background: #1b4a35; border: 3px solid #0c1a14; box-shadow: inset 0 0 0 2px #e8c14a, 0 4px 0 rgba(0,0,0,.45); color: #e8c14a; font-weight: 900; font-size: calc(var(--cw) * .36); } .cardbk.wild { background: repeating-linear-gradient(45deg, #0c1a14 0 8px, #1c3329 8px 16px); border-color: #c8321a; font-size: calc(var(--cw) * .26); }
.results.skip *, .results.skip { animation: none !important; }

.track { display: flex; gap: calc(14px * var(--u, 1)); justify-content: center; align-items: flex-end; flex-wrap: wrap; padding: 6px 12px 0; min-height: calc(110px * var(--u, 1)); } .space { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: calc(70px * var(--u, 1)); } .space .sn { font-weight: 900; font-size: calc(22px * var(--u, 1)); color: var(--gold); border-top: 4px solid rgba(255,255,255,.3); width: 100%; text-align: center; padding-top: 2px; }
.stack { display: flex; flex-direction: column-reverse; align-items: center; padding-top: calc(30px * var(--u, 1)); } .chp { position: relative; width: calc(52px * var(--u, 1)); height: calc(52px * var(--u, 1)); border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff 0, var(--pc) 45%, #000 140%); border: 4px dashed rgba(255,255,255,.85); box-shadow: 0 4px 0 #000; display: grid; place-items: center; margin-top: calc(-30px * var(--u, 1)); } .chp:first-child { margin-top: 0; } .chp .n { font-size: calc(17px * var(--u, 1)); color: #0b0b0b; } .chp .first { position: absolute; right: -10px; top: -10px; font-weight: 900; font-size: calc(12px * var(--u, 1)); background: var(--gold); color: #3b230a; border-radius: 99px; padding: 1px 6px; box-shadow: 0 2px 0 #000; }
.tiehint { margin: 0; font-size: max(12px, calc(15px * var(--u, 1))); color: var(--dim); } .ractions { display: flex; gap: 10px; align-items: center; margin-top: auto; padding-top: 8px; flex-wrap: wrap; justify-content: center; }
.final { width: 100%; max-width: 420px; } .frow { display: flex; justify-content: space-between; padding: 8px 14px; margin: 4px 0; background: rgba(0,0,0,.3); border-radius: 12px; font-size: 18px; }
.hist { border-collapse: collapse; background: rgba(0,0,0,.28); border-radius: 12px; overflow: hidden; margin: 6px 0; } .hist td, .hist th { padding: 6px 12px; text-align: center; font-size: 15px; } .hist td:first-child { text-align: left; font-weight: 700; }
@media (max-width: 500px) { .hist td, .hist th { padding: 6px 2px; min-width: 21px; font-size: 13px; } .hist th { font-size: 11px; } .hist td:first-child { padding: 6px 4px 6px 8px; } }          /* (a phone: 14 rounds side by side) */
@media (orientation: landscape) and (max-height: 700px) { .h1 { font-size: 56px; } }
@media (orientation: portrait) { .merow { flex-direction: column; } .merow .actions { flex-direction: row; width: 100%; } }
@media (max-width: 520px) { .h1 { font-size: 60px; } }

/* ---- the tabletop look: felt, a wooden rail, cards and chips you could pick up ---- */

.t-root::before { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .5; mix-blend-mode: overlay; background: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0'/></filter><rect width='160' height='160' filter='url(%23n)' opacity='.35'/></svg>"); }
.t-root::after { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 45; border: calc(9px * var(--u, 1)) solid transparent; border-image: linear-gradient(135deg, #8a5a2b, #5a3519 40%, #7a4b25 60%, #3d2310) 1; box-shadow: inset 0 0 0 2px rgba(0,0,0,.55), inset 0 0 70px 14px rgba(0,0,0,.55); }
.spot { position: absolute; left: 50%; top: 4%; width: min(120vw, 1100px); height: 70%; transform: translateX(-50%); pointer-events: none; background: radial-gradient(ellipse at 50% 35%, rgba(255,240,180,.38), rgba(255,240,180,0) 62%); }
.home { gap: calc(14px * var(--u, 1)); justify-content: center; }
.home > *:not(.libback):not(.spot):not(.chipstack):not(.t-credits) { position: relative; z-index: 1; } .home > .spot { z-index: 0; position: absolute; }
.fan { position: relative; width: min(94vw, calc(760px * var(--u, 1))); height: calc(310px * var(--u, 1)); flex: none; margin-bottom: calc(30px * var(--u, 1)); }
.fc { position: absolute; left: 50%; bottom: 0; --cw: calc(150px * var(--u, 1)); transform-origin: 50% 135%; transform: translateX(-50%) rotate(var(--r)); animation: dealin .7s calc(var(--k) * 90ms + .15s) cubic-bezier(.2,.9,.3,1.1) backwards; filter: drop-shadow(0 12px 10px rgba(0,0,0,.55)); }
.fc .t-card { transform: scale(1.0); }
@keyframes dealin { from { transform: translateX(-50%) translateY(140%) rotate(0deg) scale(.7); opacity: 0; } }
.chipstack { position: absolute; bottom: calc(26% * 1); display: flex; flex-direction: column-reverse; z-index: 2 !important; filter: drop-shadow(0 8px 6px rgba(0,0,0,.55)); }
.chipstack.l { left: max(2%, calc(50% - 560px * var(--u, 1))); } .chipstack.r { right: max(2%, calc(50% - 560px * var(--u, 1))); }
.chipstack .pchip + .pchip { margin-bottom: calc(-17px * var(--u, 1)); }
.chipstack { bottom: 34%; }
.pchip { display: block; width: calc(92px * var(--u, 1)); height: calc(34px * var(--u, 1)); border-radius: 50%; background: radial-gradient(ellipse at 50% 40%, var(--c) 0 52%, #fff 53% 60%, var(--c) 61% 100%); box-shadow: inset 0 -4px 0 rgba(0,0,0,.35), 0 4px 0 rgba(0,0,0,.5); border: 3px dashed rgba(255,255,255,.9); }
.home .h1 { font-size: calc(124px * var(--u, 1)); letter-spacing: 1px; background: linear-gradient(#fffbe0 10%, #f6cf5a 55%, #d58a1c 100%); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-stroke: 0; paint-order: normal; text-shadow: none; filter: drop-shadow(0 4px 0 #6b3d08) drop-shadow(0 12px 14px rgba(0,0,0,.65)); margin: calc(-6px * var(--u, 1)) 0 0; }
.home > .t-credits.t-credits { bottom: calc(max(4px, env(safe-area-inset-bottom)) + 9px * var(--u, 1)); z-index: 46; }
.home .tag { font-size: calc(26px * var(--u, 1)); font-weight: 800; letter-spacing: 1px; color: #ffeebe; margin: 0; }
.choices { gap: calc(12px * var(--u, 1)); margin-top: calc(6px * var(--u, 1)); }
.choices .big { min-width: calc(360px * var(--u, 1)); min-height: max(60px, calc(68px * var(--u, 1))); font-size: calc(26px * var(--u, 1)); border-radius: 14px; letter-spacing: .5px; background: linear-gradient(#8a5a2b, #5a3519 55%, #46280f); border: 3px solid #e0b052; box-shadow: 0 6px 0 #1e1006, inset 0 2px 0 rgba(255,220,160,.45), inset 0 0 18px rgba(0,0,0,.35); }
.choices .big.gold { background: linear-gradient(#ffe48f, #e8a92c 60%, #c68416); color: #3b230a; border-color: #fff4c4; }
.choices .big.armed { background: linear-gradient(#e0583a, #a02612); }
/* the table */
.topbar .rnd { background: linear-gradient(#8a5a2b, #5a3519); border: 2px solid #2c1a0b; border-radius: 10px; padding: 5px 18px; color: #ffe9b0; box-shadow: inset 0 2px 0 rgba(255,220,160,.35), 0 3px 0 #1a0f06; text-shadow: 0 1px 0 rgba(0,0,0,.6); }
.chip { background: linear-gradient(#8a5a2b, #5a3519); border-color: #e0b052; box-shadow: 0 3px 0 #1a0f06, inset 0 2px 0 rgba(255,220,160,.35); }
.pnl { background: radial-gradient(ellipse at 50% 40%, rgba(0,0,0,.16), rgba(0,0,0,.38)); box-shadow: inset 0 0 0 2px rgba(0,0,0,.25), inset 0 6px 14px rgba(0,0,0,.35); outline: 2px dashed rgba(255,255,255,.12); outline-offset: -9px; }
.pnl.me { background: radial-gradient(ellipse at 50% 40%, rgba(255,255,255,.05), rgba(0,0,0,.42)); }
.pbody { display: flex; align-items: center; gap: calc(12px * var(--u, 1)); flex: 1; min-height: 0; }
.pbody .line { flex: 1; margin: 0; justify-content: center; align-content: center; align-self: stretch; }
.pile { position: relative; flex: none; width: calc(46px * var(--u, 1)); height: calc(64px * var(--u, 1)); margin-right: calc(6px * var(--u, 1)); }
.pnl.me .pile { width: calc(78px * var(--u, 1)); height: calc(110px * var(--u, 1)); }
.pile .bk { position: absolute; inset: 0; border-radius: 6px; background: radial-gradient(circle at 50% 50%, #9a2a2a 0 22%, transparent 23%), repeating-linear-gradient(45deg, #7a1d1d 0 4px, #5a1212 4px 8px); border: 3px solid #e8d49a; box-shadow: 0 2px 0 rgba(0,0,0,.6); }
.pile .bk:nth-child(1) { transform: translate(0, 0); } .pile .bk:nth-child(2) { transform: translate(3px, -3px); } .pile .bk:nth-child(3) { transform: translate(6px, -6px); }
.pile .n { position: absolute; right: -10px; bottom: -8px; z-index: 2; min-width: calc(26px * var(--u, 1)); text-align: center; font-size: calc(15px * var(--u, 1)); background: #0b0b0b; color: var(--gold); border: 2px solid var(--gold); border-radius: 99px; padding: 0 5px; }
.t-card { box-shadow: 0 4px 0 rgba(0,0,0,.45), 0 8px 12px rgba(0,0,0,.35), inset 0 0 0 1px rgba(255,255,255,.7); background: linear-gradient(160deg, #fffdf6, #f0e4c6 70%, #e6d8b4); }
.t-card .cn { position: absolute; font-weight: 900; font-size: calc(var(--w) * .17); line-height: 1; } .t-card .cn.tl { top: 5%; left: 8%; } .t-card .cn.br { bottom: 5%; right: 8%; transform: rotate(180deg); }


.load .dot { width: calc(22px * var(--u, 1)); height: calc(22px * var(--u, 1)); background: radial-gradient(circle, #e0a82e 0 45%, #fff 46% 55%, #e0a82e 56%); border: 3px dashed #fff; box-shadow: 0 2px 0 rgba(0,0,0,.6); margin-left: calc(-9px * var(--u, 1)); }
.load { font-size: max(11px, calc(16px * var(--u, 1))); }
.score .sc { background: linear-gradient(#5a3519, #3d2310); border-width: 3px; box-shadow: inset 0 2px 0 rgba(255,220,160,.25), 0 3px 0 #1a0f06; } .score .sc.now { background: linear-gradient(#ffe48f, #e0a82e); }
.t-sheet, .sheetin { background: linear-gradient(#2a6a49, #123223); box-shadow: 0 0 0 4px #5a3519, 0 20px 40px rgba(0,0,0,.6); }
@media (orientation: portrait) { .chipstack { bottom: 8%; transform: scale(.85); transform-origin: 50% 100%; } }
/* ---- the leaderboard: a space for every total ---- */
.lb { width: 100%; flex: none; display: grid; grid-template-columns: repeat(21, minmax(0, 1fr)) minmax(0, 1.7fr); gap: 2px; padding: calc(4px * var(--u, 1)) calc(6px * var(--u, 1)); background: linear-gradient(#5a3519, #3d2310); border: 2px solid #2c1a0b; border-radius: 12px; box-shadow: inset 0 2px 0 rgba(255,220,160,.3), 0 4px 0 rgba(0,0,0,.4); }
.lbc { display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 0; background: rgba(0,0,0,.28); border-radius: 6px; padding-bottom: 3px; min-height: calc((26px + 40px * var(--rows, 1)) * var(--u, 1)); }
.lbc.top { background: rgba(224,168,46,.35); } .lbc.bust { background: rgba(160,38,18,.45); }
.lbn { font-weight: 900; font-size: max(10px, calc(15px * var(--u, 1))); color: #ffe9b0; line-height: calc(24px * var(--u, 1)); } .lbc.bust .lbn { font-size: calc(13px * var(--u, 1)); }
.lbchip { position: relative; width: min(calc(38px * var(--u, 1)), 92%); aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff 0, var(--pc) 48%, #000 150%); border: 3px dashed rgba(255,255,255,.9); box-shadow: 0 3px 0 #000; display: grid; place-items: center; z-index: 2; }
.lbchip .n { font-size: calc(15px * var(--u, 1)); color: #0b0b0b; } .lbchip.me { outline: 3px solid var(--gold); outline-offset: 1px; }
.lbchip .first { position: absolute; right: -6px; top: -9px; font-weight: 900; font-size: calc(10px * var(--u, 1)); background: var(--gold); color: #3b230a; border-radius: 99px; padding: 0 4px; box-shadow: 0 2px 0 #000; }
@media (prefers-reduced-motion: reduce) { .fc { animation: none; } }
.pnl.turn { background: rgba(255,255,255,.07); box-shadow: 0 0 0 2px var(--pc, #888), 0 0 22px 4px color-mix(in srgb, var(--pc, #888) 55%, transparent); }
.pnl.turn .phead .who::after { content: " · turn"; font-weight: 600; opacity: .8; }
.topbar .chip { font-size: 24px; padding: 0; min-width: 54px; }
/* the main menu's buttons: flat, dark and plain, so the words are easy to read */
.choices .big { min-height: max(50px, calc(66px * var(--u, 1))); font-size: max(19px, calc(25px * var(--u, 1))); font-weight: 700; letter-spacing: 0; color: #fff; background: #43260f; box-shadow: 0 5px 0 #1e1006; padding: 6px 18px; }
.choices .big.gold { background: #f4c04a; color: #241300; }
.choices .big.armed { background: #a02612; color: #fff; }
.choices .two { display: flex; gap: 12px; width: calc(100% - 8px); max-width: max(320px, calc(420px * var(--u, 1))); } .choices .two .big { flex: 1; min-width: 0; max-width: none; } .choices > .big { width: calc(100% - 8px); min-width: 0; max-width: max(320px, calc(420px * var(--u, 1))); }
.asked { font-size: 24px; font-weight: 900; }
/* Pass & Play */
.people { gap: 14px; } .people .big.armed { color: #fff; } .people .t-choice { display: flex; gap: 10px; justify-content: center; width: 100%; } .people .chip { flex: 1; max-width: 150px; min-height: 52px; height: auto; padding: 0 6px; font-size: 18px; color: #fff; } .people .chip.on { background: linear-gradient(#ffe08a, #e0a82e); color: #3b230a; border-color: #fff1bd; }
.persons { display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 420px; } .person { display: flex; align-items: center; gap: 12px; } .person .sdot { width: 24px; height: 24px; }
.person .t-field { flex: 1; min-width: 0; height: 52px; padding: 0 16px; border-radius: 12px; border: 2px solid #e0b052; background: rgba(0,0,0,.35); color: var(--text); font: inherit; font-size: 20px; font-weight: 700; } .person .t-field::placeholder { color: var(--dim); opacity: 1; }
`;
