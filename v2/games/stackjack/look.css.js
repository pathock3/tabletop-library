/* Stackjack: the stylesheet of its own screens (look.js puts it on the page). It started as version 1's; change it here.
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const StackjackLookCSS = String.raw`
:root { --bg:#0c1a14; --felt:#1b4a35; --gold:#f2c14e; --text:#f4efe0; --dim:#b9c9b8; --wood:#4a2f18; }
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; }
html, body { margin: 0; height: 100%; width: 100%; position: fixed; inset: 0; overflow: hidden; overscroll-behavior: none; background: var(--bg); color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, Segoe UI, Roboto, sans-serif; touch-action: manipulation; }
#app { position: absolute; inset: 0; background: radial-gradient(ellipse 90% 70% at 50% 35%, #2a6b4d 0%, #1b4a35 45%, #0c1a14 100%); }
button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; touch-action: manipulation; }
input { font: inherit; color: inherit; }
.screen { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: calc(env(safe-area-inset-top) + 8px) 12px calc(env(safe-area-inset-bottom) + 10px); overflow: hidden; }
/* ---- menus ---- */
.home, .cover, .over { justify-content: center; gap: 18px; background:
  url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><circle cx='30' cy='30' r='3' fill='%23ffffff' fill-opacity='.07'/></svg>"),
  radial-gradient(ellipse at 50% 30%, #2f7a58, #12301f 70%, #08120d); }
.over { overflow-y: auto; justify-content: flex-start; padding-top: calc(env(safe-area-inset-top) + 50px); }
.hero { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.suits { font-size: 44px; font-weight: 900; letter-spacing: 6px; color: #f2c14e; text-shadow: 0 3px 0 #000; }
.kicker { font-size: 30px; font-weight: 900; letter-spacing: 14px; color: var(--gold); text-shadow: 0 3px 0 #000; padding-left: 14px; }
h1 { margin: -4px 0 0; font-size: 84px; line-height: 1; font-weight: 1000; font-style: italic; color: #fff7d6; -webkit-text-stroke: 3px #0a2a1a; paint-order: stroke fill; text-shadow: 0 6px 0 #0d3b25, 0 14px 22px rgba(0,0,0,.6); text-align: center; }
.cover h1, .over h1 { font-size: 56px; }
.tag { margin: 8px 0 0; color: #d6e8d2; text-align: center; font-size: 19px; max-width: 460px; text-shadow: 0 2px 0 rgba(0,0,0,.6); }
.menu { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }
.big { min-width: 280px; max-width: 92%; padding: 14px 26px; min-height: 56px; border-radius: 16px; background: linear-gradient(#2f6b4b, #1b4430); border: 3px solid #e0b052; font-size: 20px; font-weight: 800; color: #fbf3d8; box-shadow: 0 5px 0 #06140d, inset 0 2px 0 rgba(255,255,255,.2); text-shadow: 0 2px 0 rgba(0,0,0,.45); }
.big:active { transform: translateY(2px); }
.big.gold { background: linear-gradient(#ffe08a, #e0a82e); color: #3b230a; text-shadow: none; border-color: #fff1bd; }
.big.ghost { background: rgba(0,0,0,.28); box-shadow: none; } .big.warn { background: linear-gradient(#e0583a, #a02612); border-color: #ffd0c0; }
.ver { color: rgba(255,255,255,.55); font-size: 12px; margin: 0; }
.libback { position: absolute; z-index: 3; left: calc(env(safe-area-inset-left) + 12px); top: calc(env(safe-area-inset-top) + 8px); display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px 10px 12px; min-height: 44px; border-radius: 99px; background: rgba(8,20,14,.85); border: 2px solid var(--gold); color: var(--text); font-size: 16px; font-weight: 800; text-decoration: none; }
.libback span { font-size: 22px; line-height: 1; color: var(--gold); }
.topbar { width: 100%; min-height: max(46px, calc(54px * var(--u, 1))); display: flex; align-items: center; justify-content: flex-end; gap: 8px; position: relative; flex: none; }
.topbar .rnd { position: absolute; left: 50%; transform: translateX(-50%); font-weight: 800; font-size: calc(19px * var(--u, 1)); color: var(--dim); white-space: nowrap; }
.chip { min-width: 46px; height: max(46px, calc(52px * var(--u, 1))); padding: 0 18px; border-radius: 26px; background: linear-gradient(#2f6b4b, #1b4430); border: 2px solid #e0b052; font-size: calc(18px * var(--u, 1)); font-weight: 800; box-shadow: 0 3px 0 #06140d; }
/* ---- new game ---- */
.stitle { margin: 0; color: var(--gold); font-size: 30px; }
.sscroll { flex: 1; min-height: 0; width: 100%; max-width: 640px; overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; padding: 8px 2px 14px; }
.seat { display: flex; align-items: center; gap: 8px; margin: 8px 0; flex-wrap: wrap; background: rgba(0,0,0,.25); padding: 8px 10px; border-radius: 14px; }
.sdot { width: 16px; height: 16px; border-radius: 50%; display: inline-block; flex: none; }
.sname { flex: 1 1 120px; min-width: 100px; height: 44px; border-radius: 10px; border: 2px solid #3d7a5a; background: rgba(0,0,0,.35); padding: 0 12px; font-size: 18px; font-weight: 700; user-select: text; -webkit-user-select: text; }
.seg { display: inline-flex; border: 2px solid #3d7a5a; border-radius: 12px; overflow: hidden; } .seg button { min-width: 64px; height: 44px; padding: 0 12px; font-weight: 800; font-size: 15px; background: rgba(0,0,0,.25); } .seg button.on { background: var(--gold); color: #3b230a; } .ghostseg { border-color: transparent; min-width: 0; }
.x { width: 44px; height: 44px; font-size: 18px; color: var(--dim); }
.add { min-width: 0; width: 100%; max-width: none; margin: 6px 0; font-size: 17px; min-height: 48px; }
.opts { margin-top: 10px; display: flex; flex-direction: column; gap: 8px; }
.opt { display: flex; align-items: center; gap: 12px; text-align: left; min-height: 56px; padding: 8px 12px; border-radius: 14px; background: rgba(0,0,0,.25); border: 2px solid #2e6a4b; }
.opt i { width: 34px; height: 34px; border-radius: 8px; border: 3px solid #e0b052; display: flex; align-items: center; justify-content: center; font-style: normal; font-size: 24px; color: #1c1c24; flex: none; } .opt.on i { background: var(--gold); }
.opt b { display: block; font-size: 17px; } .opt small { color: var(--dim); font-size: 13px; }
.deckcap { margin: 6px 0 0; text-align: center; font-size: 14px; color: var(--dim); }
.seedrow { display: flex; align-items: center; gap: 10px; padding: 6px 12px; color: var(--dim); } .seed { flex: 1; height: 44px; border-radius: 10px; border: 2px solid #3d7a5a; background: rgba(0,0,0,.35); padding: 0 12px; user-select: text; -webkit-user-select: text; }
.start { margin-top: 6px; }
/* ---- the table ---- */
.game { gap: calc(8px * var(--u, 1)); padding-left: calc(14px * var(--u, 1)); padding-right: calc(14px * var(--u, 1)); }
.opps { width: 100%; display: grid; grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr)); gap: calc(8px * var(--u, 1)); flex: none; height: var(--oppH, auto); align-content: stretch; }
.opps .pnl { display: flex; flex-direction: column; }
.opps .pnl .line { flex: 1; align-content: center; justify-content: center; }
.merow { display: flex; gap: calc(10px * var(--u, 1)); flex: 1; min-height: 0; width: 100%; }
.merow .pnl.me { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.merow .pnl.me .line { flex: 1; align-content: center; justify-content: center; }
.score { width: 100%; display: flex; gap: calc(8px * var(--u, 1)); flex: none; }
.score .sc { flex: 1; min-width: 0; border: 3px solid var(--pc); border-radius: 12px; padding: calc(4px * var(--u, 1)) calc(10px * var(--u, 1)); background: rgba(0,0,0,.3); font-weight: 800; font-size: calc(17px * var(--u, 1)); } .score .sc small { display: block; color: var(--dim); font-weight: 600; font-size: calc(13px * var(--u, 1)); } .score .sc.now { background: var(--gold); color: #3b230a; } .score .sc.now small { color: #5a3a10; }
.score .bar { height: calc(6px * var(--u, 1)); border-radius: 4px; background: rgba(255,255,255,.18); margin-top: 3px; overflow: hidden; } .score .bar i { display: block; height: 100%; background: var(--pc); }
.steps { display: flex; flex-direction: column; gap: calc(12px * var(--u, 1)); width: 100%; } .step { display: grid; grid-template-columns: 52px 1fr; gap: 6px 12px; text-align: left; align-items: start; background: rgba(0,0,0,.22); border-radius: 16px; padding: 12px; }
.step .num { width: 46px; height: 46px; border-radius: 50%; background: var(--gold); color: #3b230a; font-weight: 1000; font-size: 28px; display: grid; place-items: center; } .step h3 { margin: 2px 0 4px; font-size: 21px; } .step p { margin: 0; font-size: 16px; line-height: 1.35; max-width: none; }
.step .vis { grid-column: 1 / -1; display: flex; gap: 8px; justify-content: center; align-items: center; flex-wrap: wrap; --cw: 56px; }
.vis .pillbtn { padding: 8px 16px; border-radius: 12px; font-weight: 900; font-size: 18px; border: 3px solid #fff3d6; } .vis .pillbtn.h { background: #c8321a; } .vis .pillbtn.p { background: #1f6fc0; } .vis .who { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 13px; font-weight: 800; } .vis .eq { font-size: 26px; font-weight: 900; color: var(--gold); } .vis .tbl { font-size: 15px; background: rgba(0,0,0,.3); padding: 6px 12px; border-radius: 10px; }
.wide-sheet { width: min(760px, 100%) !important; }
.pnl { position: relative; background: rgba(0,0,0,.28); border: 3px solid var(--pc, #888); border-radius: 14px; padding: calc(6px * var(--u, 1)) calc(10px * var(--u, 1)) calc(8px * var(--u, 1)); min-width: 0; min-height: 0; }
.pnl.me { border-width: 4px; background: rgba(0,0,0,.34); }
.pnl.tgt { box-shadow: 0 0 0 4px var(--gold), 0 0 24px 6px rgba(242,193,78,.7); animation: pulse 1s ease-in-out infinite alternate; }
@keyframes pulse { to { box-shadow: 0 0 0 4px var(--gold), 0 0 6px 1px rgba(242,193,78,.4); } }
.phead { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: calc(16px * var(--u, 1)); } .phead b { font-size: calc(20px * var(--u, 1)); } .pts { color: var(--dim); font-size: calc(15px * var(--u, 1)); font-weight: 700; }
.bdg { font-style: normal; font-size: calc(12px * var(--u, 1)); font-weight: 800; padding: 2px 8px; border-radius: 99px; background: rgba(255,255,255,.14); } .bdg.on { background: var(--gold); color: #3b230a; } .bdg.bad { background: #c0392b; }
.tot { margin-left: auto; font-size: calc(30px * var(--u, 1)); font-weight: 900; color: var(--gold); text-shadow: 0 2px 0 #000; }
.line { display: flex; flex-wrap: wrap; gap: calc(6px * var(--u, 1)); margin-top: 4px; align-items: flex-start; min-height: 40px; }
.load { display: inline-flex; align-items: center; gap: 3px; font-size: 12px; font-weight: 800; align-self: center; margin-left: 4px; color: #ffd45e; } .load i { width: 14px; height: 14px; border-radius: 50%; background: #e8a61c; border: 2px solid #fff3c0; display: inline-block; margin-left: -6px; } .load i:first-child { margin-left: 0; }
.stamp { position: absolute; right: 12px; top: 40%; transform: rotate(-12deg); border: 4px solid #ff5a4a; color: #ff5a4a; font-weight: 1000; font-size: 28px; padding: 2px 12px; border-radius: 8px; background: rgba(0,0,0,.4); letter-spacing: 3px; animation: stamp .45s cubic-bezier(.2,1.6,.4,1); pointer-events: none; }
@keyframes stamp { from { transform: scale(2.6) rotate(-12deg); opacity: 0; } }
.pnl.busted .card { opacity: .7; }
.status { text-align: center; font-weight: 800; font-size: calc(22px * var(--u, 1)); min-height: calc(46px * var(--u, 1)); flex: none; } .status small { display: block; color: var(--dim); font-weight: 500; font-size: calc(15px * var(--u, 1)); min-height: 18px; }
.actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; flex: none; min-height: calc(76px * var(--u, 1)); }
.merow .actions { flex-direction: column; flex-wrap: nowrap; width: calc(210px * var(--u, 1)); min-height: 0; justify-content: stretch; }
.merow .actions .act { flex: 1; }
.act { min-width: calc(150px * var(--u, 1)); min-height: max(60px, calc(76px * var(--u, 1))); padding: 0 22px; border-radius: 18px; font-size: calc(30px * var(--u, 1)); font-weight: 900; border: 3px solid #fff3d6; box-shadow: 0 5px 0 #06140d; }
.wait { color: var(--dim); font-weight: 700; font-size: calc(18px * var(--u, 1)); align-self: center; text-align: center; padding: 0 10px; }
.act.hit { background: linear-gradient(#ff7a5a, #c8321a); } .act.pass { background: linear-gradient(#5ab0f0, #1f6fc0); } .act.dd { background: linear-gradient(#ffd45e, #e0a21b); color: #3b230a; font-size: calc(22px * var(--u, 1)); } .act.flip { background: linear-gradient(#b48cf0, #6d45c0); font-size: calc(20px * var(--u, 1)); }
/* ---- cards ---- */
.card { --w: var(--cw, 54px); position: relative; width: var(--w); height: calc(var(--w) * 1.42); flex: none; border-radius: 7px; background: linear-gradient(#fffaf0, #eadfc4); color: #1c1c24; border: 3px solid var(--cc, #444); display: flex; flex-direction: column; align-items: center; padding: 2px 1px; box-shadow: 0 2px 0 rgba(0,0,0,.5); overflow: hidden; text-align: center; }
.card .cval { font-size: calc(var(--w) * .42); font-weight: 900; line-height: 1.05; } .card .cname { font-size: calc(var(--w) * .17); font-weight: 800; line-height: 1.05; margin-top: 1px; } .card .cval.wide { font-size: calc(var(--w) * .3); } .card.lg .cval.wide { font-size: calc(var(--w) * .24); }
.card .cname.x1 { font-size: calc(var(--w) * .145); }
.card .ccat { margin-top: auto; font-size: calc(var(--w) * .12); font-weight: 800; color: #fff; background: var(--cc); width: 100%; padding: 1px 0; text-transform: uppercase; letter-spacing: .03em; }
.card .cab { font-size: calc(var(--w) * .1); line-height: 1.12; margin: 3px 3px 2px; text-align: left; font-weight: 600; flex: 1; } .card .cab.sm { font-size: calc(var(--w) * .092); } .card .cab.tiny { font-size: calc(var(--w) * .08); }
.card.start .cval { margin: auto 0; font-size: calc(var(--w) * .62); } .card.lg { --w: var(--cw, 112px); border-width: 4px; border-radius: 10px; } .card.lg .ccat { margin-top: 0; order: -1; } .card.lg .cval { font-size: calc(var(--w) * .34); } .card.lg .cname { font-size: calc(var(--w) * .15); } .card.lg .cname.x1 { font-size: calc(var(--w) * .13); } .card.lg .cab { font-size: calc(var(--w) * .115); } .card.lg .cab.sm { font-size: calc(var(--w) * .105); } .card.lg .cab.tiny { font-size: calc(var(--w) * .092); }
.card.zoom { --w: calc(240px * var(--u, 1)); } .card .ctag { position: absolute; top: 0; left: 0; right: 0; font-size: 9px; font-weight: 900; background: #1c1c24; color: #ffd45e; text-transform: uppercase; letter-spacing: .06em; }
.card.lg .ctag { font-size: 11px; }
.card.back { background: repeating-linear-gradient(45deg, #7a1d1d, #7a1d1d 5px, #5a1212 5px, #5a1212 10px); border-color: #e8d49a; } .card.back .cback { margin: auto; font-size: calc(var(--w) * .5); color: #e8d49a; } .card.back .cback span { font-size: calc(var(--w) * .3); font-weight: 900; }
.card.side { transform: rotate(90deg) scale(.85); margin: 0 calc(var(--w) * .2); opacity: .8; } .card.glow { outline: 4px solid var(--gold); outline-offset: 2px; animation: pulse 1s ease-in-out infinite alternate; }
.sheet { position: absolute; inset: 0; z-index: 30; background: rgba(0,0,0,.66); display: grid; place-items: center; padding: 14px; overflow: auto; }
.sheet.bottom { align-items: end; background: rgba(0,0,0,.25); }
.sheetin { background: linear-gradient(#20523a, #12301f); border: 3px solid #e0b052; border-radius: 22px; padding: 18px; width: min(calc(600px * var(--u, 1) + 80px), 100%); max-height: 94%; overflow-y: auto; display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; }
.sheetin h2, .sheetin h3 { margin: 0; color: var(--gold); } .sheetin p { margin: 0; font-size: 16px; line-height: 1.4; max-width: 460px; }
.opts2 { display: flex; flex-direction: column; gap: 8px; width: 100%; align-items: center; } .opts2 .big { width: 100%; max-width: 420px; }
.pickrow { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; } .pickrow small { width: 100%; color: var(--dim); } .pickc { padding: 2px; border-radius: 10px; } .pickc .card { --w: calc(84px * var(--u, 1)); } .showrow .card { --w: calc(84px * var(--u, 1)); }
.decklist { width: 100%; max-height: 52vh; overflow-y: auto; text-align: left; } .drow { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; padding: 5px 2px; border-bottom: 1px solid rgba(255,255,255,.12); } .drow .dc { width: 10px; height: 10px; background: var(--cc); display: inline-block; border-radius: 2px; } .drow small { width: 100%; color: var(--dim); font-size: 12px; }
.logsheet .logbody { width: 100%; max-height: 56vh; overflow-y: auto; text-align: left; } .ll { padding: 3px 0; font-size: 14px; border-bottom: 1px solid rgba(255,255,255,.08); }
/* ---- draft ---- */
.draft { flex: 1; min-height: 0; width: 100%; display: flex; flex-direction: column; gap: calc(8px * var(--u, 1)); text-align: center; } .draft h2 { margin: 0; color: var(--gold); font-size: calc(30px * var(--u, 1)); } .dsub { margin: 0; color: var(--dim); font-size: calc(18px * var(--u, 1)); }
.market { flex: 1; min-height: 0; display: flex; flex-wrap: wrap; gap: calc(12px * var(--u, 1)); justify-content: center; align-content: center; } .mk { padding: 3px; border-radius: 14px; } .mk.canpick { outline: 4px dashed var(--gold); outline-offset: 2px; }
.dfoot { display: flex; gap: 10px; justify-content: center; align-items: center; flex-wrap: wrap; flex: none; } .pk { font-size: calc(14px * var(--u, 1)); background: rgba(0,0,0,.3); padding: 3px 10px; border-radius: 99px; } .dfoot .chip { height: 44px; font-size: 16px; }
/* ---- results: the big moment ---- */
.results { position: absolute; inset: 0; z-index: 20; background: rgba(8,20,14,.96); --cw: calc(66px * var(--u, 1)); padding: calc(env(safe-area-inset-top) + 8px) 14px 12px; display: flex; flex-direction: column; align-items: center; gap: 8px; overflow-y: auto; }
.results h2 { margin: 0; color: var(--gold); font-size: calc(30px * var(--u, 1)); } .rrows { width: 100%; max-width: 1100px; display: flex; flex-direction: column; gap: 8px; }
.rrow { border: 3px solid var(--pc); border-radius: 12px; padding: 6px 8px; background: rgba(255,255,255,.05); animation: slidein .5s var(--d, 0s) backwards; } .rrow.bad { border-style: dashed; }
.rtop { display: flex; align-items: baseline; gap: 10px; } .rtop b { font-size: calc(22px * var(--u, 1)); } .rt { font-size: calc(32px * var(--u, 1)); font-weight: 900; color: var(--gold); animation: pop .5s calc(var(--d, 0s) + 1.4s) backwards; } .rp { margin-left: auto; font-weight: 800; color: var(--dim); animation: slidein .5s calc(var(--d, 0s) + 1.8s) backwards; }
.rline { display: flex; gap: 4px; flex-wrap: wrap; margin-top: 4px; } .flipin { animation: flipc .7s calc(var(--d, 0s) + .5s) backwards; }
@keyframes slidein { from { opacity: 0; transform: translateY(14px); } } @keyframes pop { from { opacity: 0; transform: scale(2); } } @keyframes flipc { from { transform: rotateY(90deg); opacity: .2; } }
.results.skip *, .results.skip { animation: none !important; }
.stand { width: 100%; max-width: 1100px; }
.track { display: flex; gap: calc(14px * var(--u, 1)); justify-content: center; align-items: flex-end; flex-wrap: wrap; padding: 6px 12px 0; min-height: calc(110px * var(--u, 1)); } .space { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: calc(70px * var(--u, 1)); } .space .sn { font-weight: 900; font-size: calc(22px * var(--u, 1)); color: var(--gold); border-top: 4px solid rgba(255,255,255,.3); width: 100%; text-align: center; padding-top: 2px; }
.stack { display: flex; flex-direction: column-reverse; align-items: center; } .chp { position: relative; width: calc(52px * var(--u, 1)); height: calc(52px * var(--u, 1)); border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff 0, var(--pc) 45%, #000 140%); border: 4px dashed rgba(255,255,255,.85); box-shadow: 0 4px 0 #000; display: grid; place-items: center; margin-top: calc(-30px * var(--u, 1)); } .chp:first-child { margin-top: 0; } .chp b { font-size: calc(17px * var(--u, 1)); color: #0b0b0b; } .chp .first { position: absolute; right: -10px; top: -10px; font-style: normal; font-weight: 900; font-size: calc(12px * var(--u, 1)); background: var(--gold); color: #3b230a; border-radius: 99px; padding: 1px 6px; box-shadow: 0 2px 0 #000; }
.tiehint { margin: 0; font-size: calc(15px * var(--u, 1)); color: var(--dim); } .ractions { display: flex; gap: 10px; align-items: center; margin-top: auto; padding-top: 8px; flex-wrap: wrap; justify-content: center; }
.final { width: 100%; max-width: 420px; } .frow { display: flex; justify-content: space-between; padding: 8px 14px; margin: 4px 0; background: rgba(0,0,0,.3); border-radius: 12px; font-size: 18px; }
.hist { border-collapse: collapse; background: rgba(0,0,0,.28); border-radius: 12px; overflow: hidden; margin: 6px 0; } .hist td, .hist th { padding: 6px 12px; text-align: center; font-size: 15px; } .hist td:first-child { text-align: left; font-weight: 700; }
@media (orientation: landscape) and (max-height: 700px) { h1 { font-size: 56px; } }
@media (orientation: portrait) { .merow { flex-direction: column; } .merow .actions { flex-direction: row; width: 100%; } }
@media (max-width: 520px) { h1 { font-size: 60px; } }

/* ---- the tabletop look: felt, a wooden rail, cards and chips you could pick up ---- */
#app { background: radial-gradient(ellipse 90% 70% at 50% 38%, #2f8a5f 0%, #1b5a3d 45%, #0b2418 100%); }
#app::before { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .5; mix-blend-mode: overlay; background: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0'/></filter><rect width='160' height='160' filter='url(%23n)' opacity='.35'/></svg>"); }
#app::after { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 40; border: calc(9px * var(--u, 1)) solid transparent; border-image: linear-gradient(135deg, #8a5a2b, #5a3519 40%, #7a4b25 60%, #3d2310) 1; box-shadow: inset 0 0 0 2px rgba(0,0,0,.55), inset 0 0 70px 14px rgba(0,0,0,.55); }
.home, .cover, .over { background: none; }
.spot { position: absolute; left: 50%; top: 4%; width: min(120vw, 1100px); height: 70%; transform: translateX(-50%); pointer-events: none; background: radial-gradient(ellipse at 50% 35%, rgba(255,240,180,.38), rgba(255,240,180,0) 62%); }
.home { gap: calc(14px * var(--u, 1)); justify-content: center; }
.home > *:not(.libback):not(.spot):not(.chipstack) { position: relative; z-index: 1; } .home > .spot { z-index: 0; position: absolute; }
.fan { position: relative; width: min(94vw, calc(760px * var(--u, 1))); height: calc(310px * var(--u, 1)); flex: none; margin-bottom: calc(30px * var(--u, 1)); }
.fc { position: absolute; left: 50%; bottom: 0; --cw: calc(150px * var(--u, 1)); transform-origin: 50% 135%; transform: translateX(-50%) rotate(var(--r)); animation: dealin .7s calc(var(--k) * 90ms + .15s) cubic-bezier(.2,.9,.3,1.1) backwards; filter: drop-shadow(0 12px 10px rgba(0,0,0,.55)); }
.fc .card { transform: scale(1.0); }
@keyframes dealin { from { transform: translateX(-50%) translateY(140%) rotate(0deg) scale(.7); opacity: 0; } }
.chipstack { position: absolute; bottom: calc(26% * 1); display: flex; flex-direction: column-reverse; z-index: 2 !important; filter: drop-shadow(0 8px 6px rgba(0,0,0,.55)); }
.chipstack.l { left: max(2%, calc(50% - 560px * var(--u, 1))); } .chipstack.r { right: max(2%, calc(50% - 560px * var(--u, 1))); }
.chipstack .pchip + .pchip { margin-bottom: calc(-17px * var(--u, 1)); }
.chipstack { bottom: 34%; }
.pchip { display: block; width: calc(92px * var(--u, 1)); height: calc(34px * var(--u, 1)); border-radius: 50%; background: radial-gradient(ellipse at 50% 40%, var(--c) 0 52%, #fff 53% 60%, var(--c) 61% 100%); box-shadow: inset 0 -4px 0 rgba(0,0,0,.35), 0 4px 0 rgba(0,0,0,.5); border: 3px dashed rgba(255,255,255,.9); }
.home h1 { font-size: calc(124px * var(--u, 1)); letter-spacing: 1px; background: linear-gradient(#fffbe0 10%, #f6cf5a 55%, #d58a1c 100%); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-stroke: 0; paint-order: normal; text-shadow: none; filter: drop-shadow(0 4px 0 #6b3d08) drop-shadow(0 12px 14px rgba(0,0,0,.65)); margin: calc(-6px * var(--u, 1)) 0 0; }
.home .tag { font-size: calc(26px * var(--u, 1)); font-weight: 800; letter-spacing: 1px; color: #ffeebe; margin: 0; }
.menu { gap: calc(12px * var(--u, 1)); margin-top: calc(6px * var(--u, 1)); }
.menu .big { min-width: calc(360px * var(--u, 1)); min-height: max(60px, calc(68px * var(--u, 1))); font-size: calc(26px * var(--u, 1)); border-radius: 14px; letter-spacing: .5px; background: linear-gradient(#8a5a2b, #5a3519 55%, #46280f); border: 3px solid #e0b052; box-shadow: 0 6px 0 #1e1006, inset 0 2px 0 rgba(255,220,160,.45), inset 0 0 18px rgba(0,0,0,.35); text-shadow: 0 2px 0 rgba(0,0,0,.6); }
.menu .big.gold { background: linear-gradient(#ffe48f, #e8a92c 60%, #c68416); color: #3b230a; border-color: #fff4c4; }
.menu .big.warn { background: linear-gradient(#e0583a, #a02612); }
/* the table */
.game { }
.topbar .rnd { background: linear-gradient(#8a5a2b, #5a3519); border: 2px solid #2c1a0b; border-radius: 10px; padding: 5px 18px; color: #ffe9b0; box-shadow: inset 0 2px 0 rgba(255,220,160,.35), 0 3px 0 #1a0f06; text-shadow: 0 1px 0 rgba(0,0,0,.6); }
.chip { background: linear-gradient(#8a5a2b, #5a3519); border-color: #e0b052; box-shadow: 0 3px 0 #1a0f06, inset 0 2px 0 rgba(255,220,160,.35); }
.pnl { background: radial-gradient(ellipse at 50% 40%, rgba(0,0,0,.16), rgba(0,0,0,.38)); box-shadow: inset 0 0 0 2px rgba(0,0,0,.25), inset 0 6px 14px rgba(0,0,0,.35); outline: 2px dashed rgba(255,255,255,.12); outline-offset: -9px; }
.pnl.me { background: radial-gradient(ellipse at 50% 40%, rgba(255,255,255,.05), rgba(0,0,0,.42)); }
.pbody { display: flex; align-items: center; gap: calc(12px * var(--u, 1)); flex: 1; min-height: 0; }
.pbody .line { flex: 1; margin: 0; justify-content: center; align-content: center; align-self: stretch; }
.pile { position: relative; flex: none; width: calc(46px * var(--u, 1)); height: calc(64px * var(--u, 1)); margin-right: calc(6px * var(--u, 1)); }
.pnl.me .pile { width: calc(78px * var(--u, 1)); height: calc(110px * var(--u, 1)); }
.pile i { position: absolute; inset: 0; border-radius: 6px; background: radial-gradient(circle at 50% 50%, #9a2a2a 0 22%, transparent 23%), repeating-linear-gradient(45deg, #7a1d1d 0 4px, #5a1212 4px 8px); border: 3px solid #e8d49a; box-shadow: 0 2px 0 rgba(0,0,0,.6); }
.pile i:nth-child(1) { transform: translate(0, 0); } .pile i:nth-child(2) { transform: translate(3px, -3px); } .pile i:nth-child(3) { transform: translate(6px, -6px); }
.pile b { position: absolute; right: -10px; bottom: -8px; z-index: 2; min-width: calc(26px * var(--u, 1)); text-align: center; font-size: calc(15px * var(--u, 1)); background: #0b0b0b; color: var(--gold); border: 2px solid var(--gold); border-radius: 99px; padding: 0 5px; }
.card { box-shadow: 0 4px 0 rgba(0,0,0,.45), 0 8px 12px rgba(0,0,0,.35), inset 0 0 0 1px rgba(255,255,255,.7); background: linear-gradient(160deg, #fffdf6, #f0e4c6 70%, #e6d8b4); }
.card .cn { position: absolute; font-weight: 900; font-size: calc(var(--w) * .17); line-height: 1; } .card .cn.tl { top: 5%; left: 8%; } .card .cn.br { bottom: 5%; right: 8%; transform: rotate(180deg); }
.card.back { box-shadow: 0 4px 0 rgba(0,0,0,.5), 0 8px 12px rgba(0,0,0,.35), inset 0 0 0 3px #7a1d1d, inset 0 0 0 5px #e8d49a; background: radial-gradient(circle at 50% 50%, #8a2323 0 26%, transparent 27%), repeating-linear-gradient(45deg, #7a1d1d 0 5px, #5a1212 5px 10px); }
.card.back .cback em { font-style: normal; font-weight: 900; font-size: calc(var(--w) * .46); color: #f6cf5a; text-shadow: 0 2px 0 #000; }
.load i { width: calc(22px * var(--u, 1)); height: calc(22px * var(--u, 1)); background: radial-gradient(circle, #e0a82e 0 45%, #fff 46% 55%, #e0a82e 56%); border: 3px dashed #fff; box-shadow: 0 2px 0 rgba(0,0,0,.6); margin-left: calc(-9px * var(--u, 1)); }
.load { font-size: calc(16px * var(--u, 1)); }
.score .sc { background: linear-gradient(#5a3519, #3d2310); border-width: 3px; box-shadow: inset 0 2px 0 rgba(255,220,160,.25), 0 3px 0 #1a0f06; } .score .sc.now { background: linear-gradient(#ffe48f, #e0a82e); }
.sheetin { background: linear-gradient(#2a6a49, #123223); box-shadow: 0 0 0 4px #5a3519, 0 20px 40px rgba(0,0,0,.6); }
@media (orientation: portrait) { .chipstack { bottom: 8%; transform: scale(.85); transform-origin: 50% 100%; } }
/* ---- the leaderboard: a space for every total ---- */
.lb { width: 100%; flex: none; display: grid; grid-template-columns: repeat(21, minmax(0, 1fr)) minmax(0, 1.7fr); gap: 2px; padding: calc(4px * var(--u, 1)) calc(6px * var(--u, 1)); background: linear-gradient(#5a3519, #3d2310); border: 2px solid #2c1a0b; border-radius: 12px; box-shadow: inset 0 2px 0 rgba(255,220,160,.3), 0 4px 0 rgba(0,0,0,.4); }
.lbc { display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 0; background: rgba(0,0,0,.28); border-radius: 6px; padding-bottom: 3px; min-height: calc((26px + 40px * var(--rows, 1)) * var(--u, 1)); }
.lbc.top { background: rgba(224,168,46,.35); } .lbc.bust { background: rgba(160,38,18,.45); }
.lbn { font-weight: 900; font-size: calc(15px * var(--u, 1)); color: #ffe9b0; line-height: calc(24px * var(--u, 1)); } .lbc.bust .lbn { font-size: calc(13px * var(--u, 1)); }
.lbchip { position: relative; width: min(calc(38px * var(--u, 1)), 92%); aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff 0, var(--pc) 48%, #000 150%); border: 3px dashed rgba(255,255,255,.9); box-shadow: 0 3px 0 #000; display: grid; place-items: center; z-index: 2; }
.lbchip b { font-size: calc(15px * var(--u, 1)); color: #0b0b0b; } .lbchip.me { outline: 3px solid var(--gold); outline-offset: 1px; }
.lbchip .first { position: absolute; right: -6px; top: -9px; font-style: normal; font-weight: 900; font-size: calc(10px * var(--u, 1)); background: var(--gold); color: #3b230a; border-radius: 99px; padding: 0 4px; box-shadow: 0 2px 0 #000; }
@media (prefers-reduced-motion: reduce) { .fc { animation: none; } }
`;
