/* This Means WAR!: the stylesheet of its own screens (look.js puts it on the page). It started as version 1's; change it here.
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const ThisMeansWarLookCSS = String.raw`:root { --bg:#14100c; --panel:#2b1d12; --gold:#f2c14e; --text:#f6ead2; --dim:#c9b690; --wood:#5b3a1e; }
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; }
html, body { margin: 0; height: 100%; width: 100%; position: fixed; inset: 0; overflow: hidden; overscroll-behavior: none; background: var(--bg); color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, Segoe UI, Roboto, sans-serif; touch-action: manipulation; }
#app { position: absolute; inset: 0; background: radial-gradient(ellipse 90% 70% at 50% 40%, #24483a 0%, #14281f 60%, #0a1510 100%); }
button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; touch-action: manipulation; }
.screen { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: calc(env(safe-area-inset-top) + 8px) 12px calc(env(safe-area-inset-bottom) + 10px); }
/* ---- main menu: two kingdoms facing each other across a hex map ---- */
.home, .cover { justify-content: center; gap: 22px; background:
  url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='104' height='180'><g fill='none' stroke='%23ffffff' stroke-opacity='.07' stroke-width='2'><path d='M52 2 100 30V86L52 114 4 86V30Z'/><path d='M52 114V150M4 86 -44 114M100 86 148 114'/></g></svg>"),
  linear-gradient(172deg, #a8271c 0%, #5e1712 36%, #141b33 56%, #1f4d9e 100%); }
.hero { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.herosvg { width: min(86vw, 420px); height: auto; filter: drop-shadow(0 6px 10px rgba(0,0,0,.6)); }
.kicker { font-size: 26px; font-weight: 900; letter-spacing: 10px; color: var(--gold); text-shadow: 0 3px 0 #000; margin-top: 6px; padding-left: 10px; }
h1 { margin: -6px 0 0; font-size: 104px; line-height: .95; font-weight: 1000; font-style: italic; color: #fff3c9; letter-spacing: 3px; -webkit-text-stroke: 3px #3b0d08; paint-order: stroke fill; text-shadow: 0 6px 0 #7a1d12, 0 14px 22px rgba(0,0,0,.6); text-align: center; }
.cover h1 { font-size: 64px; }
.tag { margin: 6px 0 0; color: #f1dcc0; text-align: center; font-size: 19px; max-width: 460px; text-shadow: 0 2px 0 rgba(0,0,0,.6); }
.menu { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }
.big { min-width: 300px; max-width: 92%; padding: 14px 28px; min-height: 58px; border-radius: 16px; background: linear-gradient(#7a4e28, #4d2f16); border: 3px solid #e0b052; font-size: 21px; font-weight: 800; color: #fbefd0; box-shadow: 0 5px 0 #20110a, inset 0 2px 0 rgba(255,255,255,.2); text-shadow: 0 2px 0 rgba(0,0,0,.45); }
.big:active { transform: translateY(2px); box-shadow: 0 3px 0 #20110a; }
.big b { display: block; } .big small { display: block; font-weight: 600; font-size: 14px; color: #e9d2a6; margin-top: 2px; }
.big.gold { background: linear-gradient(#ffe08a, #e0a82e); color: #3b230a; text-shadow: none; border-color: #fff1bd; }
.big.go { background: linear-gradient(#e2503a, #a82114); border-color: #ffb09c; font-size: 24px; min-height: 64px; } .big.go.off { opacity: .35; }
.big.ghost { background: rgba(0,0,0,.28); box-shadow: none; }
.ver { color: rgba(255,255,255,.55); font-size: 12px; margin: 0; }
.libback { position: absolute; z-index: 3; left: calc(env(safe-area-inset-left) + 12px); top: calc(env(safe-area-inset-top) + 8px); display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px 10px 12px; min-height: 44px; border-radius: 99px; background: rgba(20,12,6,.8); border: 2px solid var(--gold); color: var(--text); font-size: 16px; font-weight: 800; text-decoration: none; }
.libback span { font-size: 22px; line-height: 1; color: var(--gold); }
/* ---- the table ---- */
.topbar { width: 100%; min-height: 46px; display: flex; align-items: center; justify-content: flex-end; position: relative; flex: none; }
.chip { min-width: 46px; height: 46px; padding: 0 16px; border-radius: 23px; background: linear-gradient(#7a4e28, #4d2f16); border: 2px solid #e0b052; font-size: 17px; font-weight: 800; box-shadow: 0 3px 0 #20110a; }
.main { flex: 1; min-height: 0; width: 100%; display: flex; flex-direction: column; gap: 6px; }
.boardwrap { flex: 1 1 0; min-height: 0; display: flex; align-items: center; justify-content: center; }
.board { width: 100%; height: 100%; filter: drop-shadow(0 10px 14px rgba(0,0,0,.6)); }
.side { flex: none; display: flex; flex-direction: column; align-items: center; gap: 8px; width: 100%; }
@media (orientation: landscape) and (min-width: 700px) {
  .main { flex-direction: row; gap: 14px; }
  .side { width: 340px; justify-content: center; }
}
.phases { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
.phases .who { padding: 4px 12px; border-radius: 99px; font-weight: 900; font-size: 15px; text-shadow: 0 1px 0 rgba(0,0,0,.5); border: 2px solid rgba(255,255,255,.55); }
.ph { padding: 4px 12px; border-radius: 99px; font-weight: 800; font-size: 15px; background: rgba(0,0,0,.35); color: var(--dim); border: 2px solid transparent; }
.ph.on { background: #f2c14e; color: #3b230a; border-color: #fff1bd; }
.status { font-size: 19px; font-weight: 800; text-align: center; min-height: 26px; max-width: 520px; text-shadow: 0 2px 0 rgba(0,0,0,.6); }
.notice { font-size: 14px; color: var(--gold); text-align: center; }
.hx { stroke: #4f6a2c; stroke-width: .05; } .hx.cas { stroke: #2a1a0e; stroke-width: .12; }
.hx.reach { fill: #fff0a0; stroke: #ffc928; stroke-width: .18; animation: glow 1.1s ease-in-out infinite alternate; } .hx.dep { stroke: #ffd24a; stroke-width: .22; animation: glow 1.1s ease-in-out infinite alternate; }
@keyframes glow { to { stroke-opacity: .35; } }
.flagmark { font-size: .6px; text-anchor: middle; pointer-events: none; }
.tok { cursor: pointer; } .tok .body { stroke: #fff; stroke-width: .08; filter: drop-shadow(0 .06px .05px rgba(0,0,0,.7)); } .tok.selu .body { stroke: var(--gold); stroke-width: .18; } .tok.done { opacity: .6; }
.tok.movable .body { stroke: #ffe36e; stroke-width: .14; animation: ring 1s ease-in-out infinite alternate; }
@keyframes ring { to { stroke-width: .03; } }
.tm { font-size: .55px; fill: #fff; text-anchor: middle; dominant-baseline: central; pointer-events: none; } .bd { fill: #111; stroke: #fff; stroke-width: .04; }
.bn { font-size: .32px; fill: #fff; font-weight: 800; text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.hand { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; min-height: 40px; align-items: center; }
.hint { color: var(--dim); } .deckline { font-size: 12px; color: var(--dim); }
.card.sel { transform: translateY(-10px); outline: 4px solid var(--gold); } .card.dim { opacity: .5; } .card.back { background: repeating-linear-gradient(45deg, #5a3a22, #5a3a22 6px, #3a2414 6px, #3a2414 12px); } .card.empty { background: transparent; border-style: dashed; box-shadow: none; }
.battle { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 30%, #3a2616, #140d08 80%); display: flex; flex-direction: column; align-items: center; gap: 10px; padding: calc(env(safe-area-inset-top) + 16px) 16px 16px; z-index: 10; overflow: hidden; }
.battle h2 { margin: 6px 0 0; color: var(--gold); }
.slots { display: flex; gap: 28px; } .slot { display: flex; flex-direction: column; align-items: center; gap: 6px; } .slot .card { --w: min(46vw, 190px); }
.msg { min-height: 44px; margin: 0; text-align: center; font-size: 18px; font-weight: 700; max-width: 520px; } .foe { font-weight: 800; }
.sheet { position: absolute; inset: 0; background: rgba(0,0,0,.72); display: grid; place-items: center; z-index: 30; padding: 16px; }
.sheetin { background: linear-gradient(#35230f, #22160b); border: 3px solid #e0b052; border-radius: 22px; padding: 22px; max-width: 560px; max-height: 88%; overflow-y: auto; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: left; }
.sheetin h2 { margin: 0; color: var(--gold); } .sheetin p { margin: 0; font-size: 16px; line-height: 1.4; }
/* ---- turning over a castle: is the flag here? ---- */
.reveal { position: absolute; inset: 0; z-index: 50; background: rgba(8,5,3,.88); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; padding: 20px; }
.revtxt.top { font-size: 22px; font-weight: 800; text-align: center; max-width: 480px; }
.revtxt.bot { text-align: center; opacity: 0; animation: fadein .5s 2.1s forwards; } .revtxt .res { font-size: 34px; font-weight: 900; color: var(--gold); } .revtxt small { color: var(--dim); font-size: 15px; }
.flipper { position: relative; width: 230px; height: 290px; perspective: 900px; transform-style: preserve-3d; animation: shake .5s .5s 2, flip 1.1s 1.2s forwards cubic-bezier(.3,1.4,.5,1); }
.face { position: absolute; inset: 0; border-radius: 22px; backface-visibility: hidden; -webkit-backface-visibility: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 6px solid #e0b052; box-shadow: 0 14px 30px rgba(0,0,0,.7); }
.face.front { background: linear-gradient(#cdbf99, #8d8061); } .face.front svg { width: 80%; } .face.front .q { position: absolute; bottom: 14px; font-size: 56px; font-weight: 900; color: #2f2418; opacity: .8; }
.face.back { transform: rotateY(180deg); background: radial-gradient(circle at 50% 40%, #fff6cf, #e9c35c); color: #3b230a; gap: 6px; } .no .face.back { background: linear-gradient(#cfd3d8, #8f969e); } .face.back b { font-size: 32px; } .flagbig { font-size: 110px; line-height: 1; }
.yes .face.back { box-shadow: 0 0 40px 10px rgba(255,214,90,.85); }
@keyframes flip { to { transform: rotateY(180deg); } } @keyframes shake { 25% { transform: rotate(-4deg); } 75% { transform: rotate(4deg); } } @keyframes fadein { to { opacity: 1; } }

.pick { background: radial-gradient(ellipse at 50% 0, #3a2616, #140d08 80%); justify-content: flex-start; }
.pick .topbar { margin-bottom: 0; }
.picktitle { margin: 0 0 6px; font-size: 30px; text-shadow: 0 2px 0 #000; text-align: center; }
.pickscroll { flex: 1; min-height: 0; width: 100%; max-width: 820px; overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; padding: 0 4px 24px; }
.pickscroll h3 { margin: 18px 0 8px; font-size: 17px; color: var(--gold); text-align: center; }
.fset { margin-bottom: 10px; } .fsetname { font-weight: 800; color: var(--dim); font-size: 14px; margin: 0 0 4px 6px; }
.fpair { display: flex; align-items: stretch; gap: 8px; } .fpair .ftile { flex: 1; } .vs { align-self: center; font-weight: 900; color: var(--dim); }
.fgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 10px; }
.ftile { text-align: left; padding: 12px 14px; min-height: 84px; border-radius: 14px; background: linear-gradient(#3a2814, #26180b); border: 3px solid var(--fc); box-shadow: 0 4px 0 #000; display: flex; flex-direction: column; gap: 2px; }
.ftile b { font-size: 19px; } .ftile small { color: var(--dim); font-size: 13px; } .ftile i { font-style: normal; font-size: 12px; color: #d8c49a; }
.ftile:active { transform: translateY(2px); }
.fnote { text-align: center; color: var(--dim); font-size: 13px; }
/* ---- a card ---- */
.hand { container-type: inline-size; width: 100%; --cw: 148px; }
.card { --w: var(--cw, 148px); width: var(--w); aspect-ratio: 5 / 7; flex: none; border-radius: 10px; background: linear-gradient(#fbf1d8, #e8d4a6); color: #2b1d12; border: 4px solid var(--cc, #7c5a38); display: flex; flex-direction: column; align-items: stretch; padding: calc(var(--w) * 0.035) calc(var(--w) * 0.04) calc(var(--w) * 0.04); box-shadow: 0 3px 0 #000; text-align: center; overflow: hidden; }
.hand .card { --w: clamp(92px, calc(100cqw / var(--n, 4) - 8px), 150px); }
.card.small { --w: 104px; } .asidehand .card { --w: 80px; }
.ctop { display: flex; align-items: flex-start; justify-content: space-between; gap: calc(var(--w) * 0.01); }
.cside { flex: 0 0 calc(var(--w) * 0.29); min-height: calc(var(--w) * 0.17); border: .calc(var(--w) * 0.06) solid #8a6c3c; border-radius: calc(var(--w) * 0.018); padding: .calc(var(--w) * 0.08) 0 .calc(var(--w) * 0.06); background: rgba(255,255,255,.35); display: flex; flex-direction: column; align-items: center; justify-content: center; }
.cside small { font-size: calc(var(--w) * 0.046); font-weight: 800; letter-spacing: .04em; text-transform: uppercase; opacity: .7; line-height: 1.1; } .cside b { font-size: calc(var(--w) * 0.058); line-height: 1.1; }
.cside.weak { border-color: #9a2a1a; color: #7a1d12; } .cside.strong { border-color: #1d6a34; color: #14502a; }
.cpow { flex: 1 1 0; min-width: 0; display: flex; justify-content: center; align-items: center; white-space: nowrap; font-size: calc(var(--w) * 0.25); font-weight: 900; line-height: 1; padding-top: calc(var(--w) * 0.01); position: relative; } .cpow.half { font-size: calc(var(--w) * 0.165); letter-spacing: -.03em; } .cpow sup { position: absolute; top: calc(var(--w) * 0.015); right: calc(var(--w) * -0.09); font-size: calc(var(--w) * 0.07); color: #9a6a00; }
.cname { font-size: calc(var(--w) * 0.105); font-weight: 900; line-height: 1.05; margin-top: calc(var(--w) * 0.02); } .cname.x1 { font-size: calc(var(--w) * 0.086); } .cname.x2 { font-size: calc(var(--w) * 0.072); }
.crole { font-size: calc(var(--w) * 0.056); font-weight: 800; color: #6b5a3a; text-transform: uppercase; letter-spacing: .06em; }
.cab { flex: 1; min-height: 0; margin-top: calc(var(--w) * 0.024); padding-top: calc(var(--w) * 0.02); border-top: .calc(var(--w) * 0.05) solid rgba(107,90,58,.45); font-size: calc(var(--w) * 0.074); line-height: 1.17; font-weight: 600; display: flex; flex-direction: column; justify-content: flex-start; gap: calc(var(--w) * 0.01); text-align: left; }
.cab b { font-weight: 900; } .cab.a1 { font-size: calc(var(--w) * 0.064); } .cab.a2 { font-size: calc(var(--w) * 0.054); line-height: 1.12; }
.card.sel { transform: translateY(-10px); outline: 4px solid var(--gold); } .card.dim { opacity: .55; } .card.back { background: repeating-linear-gradient(45deg, #5a3a22, #5a3a22 6px, #3a2414 6px, #3a2414 12px); } .card.empty { background: transparent; border-style: dashed; box-shadow: none; }

@media (max-height: 560px) { .status { font-size: 15px; } .herosvg, .kicker { display: none; } h1 { font-size: 64px; margin: 0; } .home { gap: 10px; } .big { min-height: 48px; padding: 8px 24px; } }

/* ---- v2: abilities, faction cards, clashes and results ---- */
.fwrap { display: flex; flex-direction: column; gap: 6px; } .fview { min-height: 44px; border-radius: 10px; border: 2px solid #e0b052; background: rgba(0,0,0,.3); color: #f3dfae; font-weight: 800; font-size: 14px; padding: 0 10px; }
.sheet.wide { overflow: auto; } .sheetin.wide { width: min(1040px, 100%); max-width: 1040px; max-height: 94%; }
.refgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(46%, 196px), 1fr)); gap: 12px; width: 100%; justify-items: center; } .refcard { display: flex; flex-direction: column; align-items: center; gap: 4px; } .refcard small { color: var(--dim); font-size: 13px; }
.refgrid .card { --w: min(44vw, 190px); }
.urow { width: 100%; text-align: left; border-bottom: 1px solid rgba(255,255,255,.14); padding: 8px 0; font-size: 17px; } .hand.mini { justify-content: flex-start; min-height: 0; margin-top: 6px; } .hand.mini .card { --w: 82px; }
.unitinfo { width: 100%; text-align: center; } .unitinfo small { color: var(--dim); font-weight: 700; }
.tools { display: flex; gap: 8px; justify-content: center; }
.big.warn { background: linear-gradient(#ffd45e, #e0a21b); color: #3b230a; border-color: #fff1bd; font-size: 18px; }
.clashring { fill: rgba(255,200,60,.18); stroke: #ffd45e; stroke-width: .12; animation: clashp 1s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; } .clashx { font-size: 1.1px; fill: #fff; stroke: #3b0d05; stroke-width: .05; } .clashn { font-size: .42px; font-weight: 900; fill: #fff; }
@keyframes clashp { to { stroke-width: .24; fill: rgba(255,200,60,.4); } }
.card.hasab { outline: 4px solid #ffd45e; outline-offset: 1px; box-shadow: 0 0 16px 3px rgba(255,212,94,.6); }
.abilpanel { display: flex; flex-direction: column; gap: 10px; width: min(96%, 720px); } .abrow { display: flex; gap: 12px; align-items: center; background: rgba(0,0,0,.35); border: 2px solid #e0b052; border-radius: 16px; padding: 10px; text-align: left; } .abrow .card { --w: 96px; flex: none; } .abtxt { display: flex; flex-direction: column; gap: 6px; flex: 1; } .abtxt b { font-size: 20px; color: var(--gold); } .abtxt p { margin: 0; font-size: 15px; line-height: 1.35; } .abtxt .big { min-width: 0; min-height: 48px; font-size: 17px; padding: 8px 14px; }
.guessgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; width: min(96%, 720px); } .guess { min-width: 0; min-height: 56px; padding: 6px 8px; font-size: 16px; } .guess small { font-size: 12px; }
.idols { display: flex; flex-direction: column; align-items: center; gap: 6px; } .idols small { color: var(--dim); } .idolrow { display: flex; gap: 12px; } .idolcard { width: 128px; min-height: 96px; border-radius: 12px; border: 4px solid #8a6a3a; background: linear-gradient(#5a7a3a, #2e4a1e); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; box-shadow: 0 4px 0 #000; } .idolcard:nth-child(2) { background: linear-gradient(#6b6b6b, #3a3a3a); } .idolcard b { font-size: 22px; } .idolcard small { color: #e8e0c0; font-size: 12px; } .idolcard.sel { outline: 5px solid var(--gold); transform: translateY(-6px); } .idolcard[disabled] { opacity: .35; }
.idolchip { font-weight: 900; font-size: 13px; background: #223; border: 2px solid #8a8; border-radius: 99px; padding: 2px 10px; color: #cfe; } .idolchip.good { border-color: var(--gold); color: var(--gold); }
.bnotes { font-size: 14px; color: var(--dim); text-align: center; max-width: 620px; } .hint { margin: 0; color: var(--dim); }
.slotcard { position: relative; } .slot.win .slotcard .card { animation: winpop .7s .55s both; } .slot.saved .slotcard .card { animation: winpop .7s .55s both; } .slot.lose .slotcard .card { animation: losefall .8s .55s both; }
@keyframes winpop { 0% { transform: none; } 50% { transform: scale(1.14) translateY(-12px); box-shadow: 0 0 30px 10px rgba(255,212,94,.85); } 100% { transform: scale(1.06) translateY(-8px); box-shadow: 0 0 22px 6px rgba(255,212,94,.6); } }
@keyframes losefall { 0% { transform: none; } 25% { transform: translateX(-8px) rotate(-3deg); } 50% { transform: translateX(8px) rotate(3deg); } 100% { transform: scale(.88) rotate(-4deg); filter: grayscale(1) brightness(.6); opacity: .7; } }
.stamp { position: absolute; left: 50%; top: 42%; transform: translate(-50%, -50%) rotate(-12deg) scale(1); font-weight: 1000; font-size: 22px; letter-spacing: 2px; padding: 2px 12px; border: 4px solid; border-radius: 8px; background: rgba(0,0,0,.55); animation: stampin .4s 1.15s cubic-bezier(.2,1.6,.4,1) both; pointer-events: none; } .stamp.lose { color: #ff5a4a; border-color: #ff5a4a; } .stamp.win { color: #ffd45e; border-color: #ffd45e; } .stamp.saved { color: #8be28b; border-color: #8be28b; }
@keyframes stampin { from { transform: translate(-50%, -50%) rotate(-12deg) scale(2.6); opacity: 0; } }
.msg.verdict { font-size: 24px; color: #ffe9b0; text-shadow: 0 2px 0 #000; animation: verdictin .5s 1s both; } @keyframes verdictin { from { opacity: 0; transform: translateY(10px) scale(.96); } }
.outcome { position: absolute; inset: 0; z-index: 60; background: rgba(8,5,3,.9); display: grid; place-items: center; padding: 20px; animation: ocfade .3s both; } @keyframes ocfade { from { opacity: 0; } }
.oc { display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; animation: ocpop .6s cubic-bezier(.2,1.4,.4,1) both; } @keyframes ocpop { from { transform: scale(.6); opacity: 0; } }
.ocswords { font-size: 96px; line-height: 1; filter: drop-shadow(0 0 24px var(--oc)); } .ocwho { font-size: 56px; font-weight: 1000; color: var(--oc); text-shadow: 0 4px 0 #000, 0 0 30px var(--oc); } .ocsub { font-size: 22px; font-weight: 700; color: #f1e3c4; }
@media (prefers-reduced-motion: reduce) { .slot .card, .stamp, .msg.verdict, .oc, .clashring { animation: none !important; } }
/* the battle fits any screen: its cards shrink with the height, and it scrolls if it still does not fit */
.battle { overflow-y: auto; justify-content: flex-start; } .slot .card { --w: min(46vw, 190px, 24vh) !important; } .battle .hand .card { --w: clamp(84px, min(calc(100cqw / var(--n, 4) - 8px), 26vh * .72), 150px); }

/* ---- v3: boards, tunnels, supply, retreat, fallen piles ---- */
.boards { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; margin: 0 0 6px; } .btile { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 12px; min-height: 120px; border-radius: 16px; background: linear-gradient(#3a2814, #26180b); border: 3px solid #6b4a24; box-shadow: 0 4px 0 #000; text-align: center; } .btile.on { border-color: var(--gold); background: linear-gradient(#5a3e18, #38250f); outline: 3px solid var(--gold); } .btile b { font-size: 22px; } .btile em { font-style: normal; color: var(--gold); font-weight: 800; font-size: 14px; } .btile small { color: var(--dim); font-size: 13px; } .btile .mini { width: 100%; max-height: 150px; }
.tunl { stroke: rgba(255,255,255,.35); stroke-width: .09; stroke-dasharray: .2 .2; } .tunl.mine { stroke: #ffd45e; stroke-width: .14; stroke-opacity: .95; }
.hx.tun { stroke: #ffd45e; stroke-width: .16; stroke-dasharray: .25 .15; } .hx.cut { opacity: .55; filter: grayscale(.6); } .cutx { font-size: .3px; font-weight: 900; fill: #fff; stroke: #4a1008; stroke-width: .06; paint-order: stroke; }
.playrow { display: flex; gap: 12px; align-items: center; justify-content: center; flex-wrap: wrap; } .big.retreat { background: linear-gradient(#6b6b6b, #3a3a3a); border-color: #cfcfcf; }
.deckline { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; justify-content: center; font-size: 14px; color: var(--dim); } .fallenbtn { min-height: 44px; padding: 0 14px; border-radius: 12px; border: 3px solid; background: rgba(0,0,0,.35); color: #f3dfae; font-weight: 800; font-size: 15px; }
.hand.mini.big .card { --w: 96px; }
.chip.undo { min-height: 52px; font-size: 18px; padding: 0 22px; background: linear-gradient(#ffd45e, #e0a21b); color: #3b230a; border-color: #fff1bd; } .tools .chip { min-height: 48px; }

/* ---- v4: see it happen ---- */
.oppstrip { display: flex; gap: 5px; justify-content: center; align-items: center; min-height: 54px; flex: none; } .obk { width: 30px; height: 44px; border-radius: 5px; border: 3px solid var(--fc); background: repeating-linear-gradient(45deg, #5a3a22, #5a3a22 5px, #3a2414 5px, #3a2414 10px); box-shadow: 0 2px 0 #000; }
.flycard { position: fixed; width: 36px; height: 52px; border-radius: 6px; border: 3px solid var(--fc); background: repeating-linear-gradient(45deg, #5a3a22, #5a3a22 5px, #3a2414 5px, #3a2414 10px); z-index: 40; pointer-events: none; box-shadow: 0 6px 12px rgba(0,0,0,.6); }
.tok { transform-box: fill-box; transform-origin: center; } .hx.capflash { animation: capflash .9s ease-out; } @keyframes capflash { 0% { filter: brightness(2.4); } 100% { filter: none; } }
.ocbattle { display: flex; align-items: center; gap: 0; height: 190px; } .shield { width: 130px; height: 150px; display: grid; place-items: center; position: relative; background: var(--c); clip-path: polygon(50% 100%, 0 70%, 0 8%, 100% 8%, 100% 70%); box-shadow: inset 0 0 0 8px rgba(255,255,255,.35); } .shield b { font-size: 54px; color: #fff; text-shadow: 0 3px 0 #000; } .shield .run { position: absolute; bottom: 4px; font-style: normal; font-size: 40px; }
.shield.l { animation: runl .8s cubic-bezier(.3,.7,.3,1) both; } .shield.r { animation: runr .8s cubic-bezier(.3,.7,.3,1) both; } @keyframes runl { from { transform: translateX(-160px); } } @keyframes runr { from { transform: translateX(160px); } }
.shield.lose { animation: runl .8s cubic-bezier(.3,.7,.3,1) both, fall 1s .85s ease-in both; } .shield.r.lose { animation: runr .8s cubic-bezier(.3,.7,.3,1) both, fall 1s .85s ease-in both; } @keyframes fall { 0% { transform: none; } 30% { transform: rotate(-8deg); } 100% { transform: translateY(60px) rotate(25deg) scale(.7); opacity: .25; filter: grayscale(1); } }
.shield.win { animation: runl .8s cubic-bezier(.3,.7,.3,1) both, grow 1s .85s ease-out both; } .shield.r.win { animation: runr .8s cubic-bezier(.3,.7,.3,1) both, grow 1s .85s ease-out both; } @keyframes grow { to { transform: scale(1.25); filter: drop-shadow(0 0 22px var(--c)); } }
.ocx { font-size: 80px; margin: 0 -26px; z-index: 2; animation: clashx .8s .5s both; } @keyframes clashx { 0% { transform: scale(0); } 60% { transform: scale(1.6) rotate(12deg); } 100% { transform: scale(1); } }
.ocwho { font-size: 84px; animation: crown 1s 1.1s both; } @keyframes crown { from { transform: translateY(-40px) scale(.2); opacity: 0; } }
.ocrest { display: flex; gap: 6px; align-items: center; min-height: 66px; } .mb { width: 30px; height: 44px; border-radius: 5px; border: 3px solid var(--c); background: repeating-linear-gradient(45deg, #5a3a22, #5a3a22 5px, #3a2414 5px, #3a2414 10px); animation: popin .4s 1.5s both; } .ocastle { font-size: 52px; margin-left: 14px; filter: drop-shadow(0 0 10px var(--c)); animation: popin .5s 1.7s both; } .ocastle em { font-style: normal; color: var(--c); font-weight: 900; } @keyframes popin { from { transform: scale(0); } }
@media (prefers-reduced-motion: reduce) { .shield, .ocx, .ocwho, .mb, .ocastle { animation: none !important; } }

/* ---- v5: abilities ---- */
.pt { text-transform: capitalize; } .popts { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; width: 100%; } .popt { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px; min-height: 64px; border-radius: 14px; border: 3px solid #e0b052; background: linear-gradient(#7a4e28, #4d2f16); color: #fbefd0; font-weight: 800; font-size: 18px; } .popt.sel { outline: 4px solid var(--gold); background: linear-gradient(#ffe08a, #e0a82e); color: #3b230a; } .popt .card { --w: 84px; }
.chip.pw { background: linear-gradient(#b48cf0, #6d45c0); border-color: #e6d4ff; min-height: 52px; font-size: 18px; } .known { border: 2px dashed #8fd3ff; border-radius: 12px; padding: 4px; } .card.stunned { outline: 4px dashed #ffd45e; } .card.stunned::after { content: '⚡'; position: absolute; right: 4px; top: 4px; font-size: 26px; } .card.flipped { box-shadow: 0 0 18px 4px #fff7c2; }
.stamp.saved { font-size: 34px; letter-spacing: 0; padding: 2px 10px; }
/* the engine's Undo button sits at the bottom left: on a narrow screen the decks line starts beside it, not under it */
@media (max-width: 760px) { .deckline { justify-content: flex-end; padding-left: 108px; min-height: 48px; } }
`;
