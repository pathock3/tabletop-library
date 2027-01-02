/* This Means WAR!: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const ThisMeansWarTheme = String.raw`
.t-root { --gold:#f2c14e; --text:#f6ead2; --dim:#c9b690; color: var(--text); font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, Segoe UI, Roboto, sans-serif; background: radial-gradient(ellipse 90% 70% at 50% 40%, #24483a 0%, #14281f 60%, #0a1510 100%); }
/* what the old page's own tags did by themselves */
.t-title { font-size: 24px; font-weight: 700; } .n, .cab .n { font-weight: 700; } .small { font-size: 13.33px; } .t-card { text-shadow: none; } .t-title.plain { color: inherit; }
.pair { display: flex; gap: 10px; width: 300px; } .big.half { flex: 1; min-width: 0; width: auto; padding: 14px 8px; }
.t-way, .t-spot, .t-on { pointer-events: none; } .herosvg svg { width: 100%; height: auto; }
.t-screen { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: calc(env(safe-area-inset-top) + 8px) 12px calc(env(safe-area-inset-bottom) + 10px); }
/* ---- main menu: two kingdoms facing each other across a hex map ---- */
.home, .cover, .front { justify-content: center; gap: 22px; background:
  url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='104' height='180'><g fill='none' stroke='%23ffffff' stroke-opacity='.07' stroke-width='2'><path d='M52 2 100 30V86L52 114 4 86V30Z'/><path d='M52 114V150M4 86 -44 114M100 86 148 114'/></g></svg>"),
  linear-gradient(172deg, #a8271c 0%, #5e1712 36%, #141b33 56%, #1f4d9e 100%); }
.hero { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.herosvg { width: min(86vw, 420px); height: auto; filter: drop-shadow(0 6px 10px rgba(0,0,0,.6)); }
.kicker { font-size: 26px; font-weight: 900; letter-spacing: 10px; color: var(--gold); text-shadow: 0 3px 0 #000; margin-top: 6px; padding-left: 10px; }
.h1 { margin: -6px 0 0; font-size: 104px; line-height: .95; font-weight: 1000; font-style: italic; color: #fff3c9; letter-spacing: 3px; -webkit-text-stroke: 3px #3b0d08; paint-order: stroke fill; text-shadow: 0 6px 0 #7a1d12, 0 14px 22px rgba(0,0,0,.6); text-align: center; }
.cover .h1 { font-size: 64px; }
.tag { margin: 6px 0 0; color: #f1dcc0; text-align: center; font-size: 19px; max-width: 460px; text-shadow: 0 2px 0 rgba(0,0,0,.6); }
.choices { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }
.big { min-width: 300px; max-width: 92%; padding: 14px 28px; min-height: 58px; border-radius: 16px; background: linear-gradient(#7a4e28, #4d2f16); border: 3px solid #e0b052; font-size: 21px; font-weight: 800; color: #fbefd0; box-shadow: 0 5px 0 #20110a, inset 0 2px 0 rgba(255,255,255,.2); }
.big:active { transform: translateY(2px); box-shadow: 0 3px 0 #20110a; }
.big b { display: block; } .big small { display: block; font-weight: 600; font-size: 14px; color: #e9d2a6; margin-top: 2px; }
.big.gold { background: linear-gradient(#ffe08a, #e0a82e); color: #3b230a; border-color: #fff1bd; }
.big.go { background: linear-gradient(#e2503a, #a82114); border-color: #ffb09c; font-size: 24px; min-height: 64px; } .big.dull { opacity: .35; }
.big.gold small { color: #5f3d10; }
.big.ghost { background: rgba(0,0,0,.28); box-shadow: none; }

.libback { background: rgba(20,12,6,.8); border-color: var(--gold); color: var(--text); }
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

.board .hex { stroke: #4f6a2c; stroke-width: .05; } .cas > .hex { stroke: #2a1a0e; stroke-width: .12; }
.reach > .hex { fill: #fff0a0; stroke: #ffc928; stroke-width: .18; animation: glow 1.1s ease-in-out infinite alternate; } .dep > .hex { stroke: #ffd24a; stroke-width: .22; animation: glow 1.1s ease-in-out infinite alternate; }
@keyframes glow { to { stroke-opacity: .35; } }

.t-counter { cursor: pointer; } .t-counter .body { stroke: #fff; stroke-width: .08; filter: drop-shadow(0 .06px .05px rgba(0,0,0,.7)); } .t-counter.selu .body { stroke: var(--gold); stroke-width: .18; } .t-counter.done { opacity: .6; }
.t-counter.movable .body { stroke: #ffe36e; stroke-width: .14; animation: ring 1s ease-in-out infinite alternate; }
@keyframes ring { to { stroke-width: .03; } }
.mark { font-size: .55px; fill: #fff; text-anchor: middle; dominant-baseline: central; pointer-events: none; } .badge { fill: #111; stroke: #fff; stroke-width: .04; }
.num { font-size: .32px; fill: #fff; font-weight: 800; text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.hand { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; min-height: 40px; align-items: center; }
.hint { color: var(--dim); } .deckline { font-size: 12px; color: var(--dim); }
.t-card.sel { transform: translateY(-10px); outline: 4px solid var(--gold); } .t-card.back { background: repeating-linear-gradient(45deg, #5a3a22, #5a3a22 6px, #3a2414 6px, #3a2414 12px); } .t-card.empty { background: transparent; border-style: dashed; box-shadow: none; }
.battle { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 30%, #3a2616, #140d08 80%); display: flex; flex-direction: column; align-items: center; gap: 10px; padding: calc(env(safe-area-inset-top) + 16px) 16px 16px; z-index: 10; overflow: hidden; }
.battle .t-title { margin: 6px 0 0; color: var(--gold); }
.slots { display: flex; gap: 28px; } .slot { display: flex; flex-direction: column; align-items: center; gap: 6px; } .slot .t-card { --w: min(46vw, 190px); }
.msg { min-height: 44px; margin: 0; text-align: center; font-size: 18px; font-weight: 700; max-width: 520px; } .foe { font-weight: 800; }
.t-shade, .sheet { position: absolute; inset: 0; background: rgba(0,0,0,.72); display: grid; place-items: center; z-index: 30; padding: 16px; justify-content: normal; }
.t-sheet, .sheetin { background: linear-gradient(#35230f, #22160b); border: 3px solid #e0b052; border-radius: 22px; padding: 22px; max-width: 560px; max-height: 88%; overflow-y: auto; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: left; }
.t-sheet:has(> .t-howto) { align-items: stretch; max-height: 94%; } .t-shade:has(.t-howto) { padding: 8px; } .t-sheet:has(> .t-howto) .big { align-self: center; }
.t-sheet .t-title, .sheetin .t-title { margin: 0; text-align: center; color: var(--gold); } .t-sheet .p, .sheetin .p { margin: 0; font-size: 16px; line-height: 1.4; }
/* ---- turning over a castle: is the flag here? ---- */
.reveal { position: absolute; inset: 0; z-index: 50; background: rgba(8,5,3,.88); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; padding: 20px; }
.revtxt.top { font-size: 22px; font-weight: 800; text-align: center; max-width: 480px; }
.revtxt.bot { text-align: center; opacity: 0; animation: fadein .5s 2.1s forwards; } .revtxt .res { font-size: 34px; font-weight: 900; color: var(--gold); } .revtxt .small { display: inline; color: var(--dim); font-size: 15px; }
.flipper { position: relative; width: 230px; height: 290px; animation: shake .5s .5s 2; }
.face { position: relative; height: 100%; box-sizing: border-box; border-radius: 22px; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 6px solid #e0b052; box-shadow: 0 14px 30px rgba(0,0,0,.7); }
.face.shut { background: linear-gradient(#cdbf99, #8d8061); } .face.shut .t-art { width: 80%; } .face.shut .q { position: absolute; bottom: 14px; font-size: 56px; font-weight: 900; color: #2f2418; opacity: .8; }
.face.found { background: radial-gradient(circle at 50% 40%, #fff6cf, #e9c35c); color: #3b230a; gap: 6px; } .no .face.found { background: linear-gradient(#cfd3d8, #8f969e); } .face.found .n { font-size: 32px; } .flagbig { font-size: 110px; line-height: 1; }
.yes .face.found { box-shadow: 0 0 40px 10px rgba(255,214,90,.85); }
@keyframes shake { 25% { transform: rotate(-4deg); } 75% { transform: rotate(4deg); } } @keyframes fadein { to { opacity: 1; } }

.pick { background: radial-gradient(ellipse at 50% 0, #3a2616, #140d08 80%); justify-content: flex-start; }
.pick .topbar { margin-bottom: 0; }
.picktitle { margin: 0 0 6px; font-size: 30px; text-shadow: 0 2px 0 #000; text-align: center; }
.pickscroll { flex: 1; min-height: 0; width: 100%; max-width: 820px; overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; padding: 0 4px 24px; }
.pickscroll > .tag { text-align: center; max-width: none; margin: 10px 0 14px; }
.pickscroll .h3 { margin: 18px 0 8px; font-size: 17px; color: var(--gold); text-align: center; }
.levels { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px 16px; } .pickscroll .levels .h3 { margin: 0; } @media (min-width: 700px) { .pick.levelled .picktitle { margin-top: -42px; } .levels + .h3 { margin-top: 10px; } } .levels .t-choice { display: flex; gap: 12px; } .levels .chip { min-width: 110px; } .levels .chip.on { background: linear-gradient(#ffe08a, #e0a82e); color: #3b230a; border-color: #fff1bd; }
.fset { margin-bottom: 10px; } .fsetname { font-weight: 800; color: var(--dim); font-size: 14px; margin: 0 0 4px 6px; }
.fpair { display: flex; align-items: stretch; gap: 8px; } .fpair .ftile { flex: 1; } .vs { align-self: center; font-weight: 900; color: var(--dim); }
.fgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 10px; }
.ftile { text-align: left; padding: 12px 14px; min-height: 84px; border-radius: 14px; background: linear-gradient(#3a2814, #26180b); border: 3px solid var(--fc); box-shadow: 0 4px 0 #000; display: flex; flex-direction: column; gap: 2px; }
.ftile .n { font-size: 19px; } .ftile .small { color: var(--dim); font-size: 13px; } .ftile .who { font-size: 12px; color: #d8c49a; }
.ftile:active { transform: translateY(2px); }
.fnote { text-align: center; color: var(--dim); font-size: 13px; }
/* ---- the campaign, the level of a custom game, and who you are playing against ---- */
.front { gap: 12px; } .t-head > .t-where { color: #fff3c9; text-shadow: 0 2px 0 #000; } .tagline { font-size: 19px; font-weight: 700; color: #f1dcc0; text-align: center; text-shadow: 0 2px 0 rgba(0,0,0,.6); }
.t-level { border-radius: 14px; font-size: 19px; color: #fbefd0; background: linear-gradient(#3a2814, #26180b); border: 3px solid #8a6a35; box-shadow: 0 4px 0 #120a04; min-height: 54px; padding: 8px 14px; display: flex; align-items: center; gap: 8px; text-align: left; } .t-level > .t-level-text { flex: 1; min-width: 0; align-items: flex-start; } .t-level > .t-level-state { flex: none; font-size: 22px; } .t-level.next { border-color: #ffe08a; background: linear-gradient(#7a4e28, #4d2f16); } .t-level.locked { box-shadow: none; }
.t-level.wideone { width: 100%; }
.cgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; width: 100%; } .cfac { display: flex; flex-direction: column; gap: 10px; padding: 12px; border-radius: 18px; background: rgba(20,12,6,.82); border: 3px solid var(--fc); box-shadow: 0 4px 0 #0007; min-width: 0; }
.chead { align-items: center; gap: 10px; min-width: 0; } .chead > .t-col { flex: 1; min-width: 0; align-items: flex-start; } .chead .n { font-size: 20px; font-weight: 800; line-height: 1.1; } .chead .small { color: #e3cfa9; font-size: 13.5px; line-height: 1.2; } .crest, .crest svg { width: 44px; height: 46px; flex: none; }
.csteps { gap: 8px; } .csteps > .t-level { flex: 1 1 0; min-width: 0; } .csteps .t-level-name { font-size: 18px; }
@media (max-width: 480px) { .cgrid { grid-template-columns: minmax(0, 1fr); gap: 8px; } .cfac { padding: 8px 10px; gap: 7px; border-radius: 14px; } .crest, .crest svg { width: 34px; height: 36px; } .chead .n { font-size: 18px; } .t-level { min-height: 46px; padding: 4px 12px; } .front { gap: 8px; } .tagline { font-size: 16px; } }
.rivals { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; } .rival { padding: 8px 2px; min-height: 48px; min-width: 0; border-radius: 12px; background: rgba(0,0,0,.28); border: 3px solid transparent; font-size: 17px; font-weight: 800; } .rival.on { border-color: #ffe08a; background: linear-gradient(#7a4e28, #4d2f16); } @media (max-width: 480px) { .rivals { gap: 4px; } .rival { font-size: 14px; } }
.pickscroll > .big { display: block; margin: 4px auto 14px; }
.foebox { align-items: center; gap: 8px; margin-right: auto; min-width: 0; --face: 46px; } .foebox .t-who { min-height: 46px; } .foebox .n { font-size: 16px; line-height: 1.15; } .foebox .small { font-size: 12.5px; color: var(--dim); }
.cutx.safe { stroke: #1d4a2c; } .t-rival .t-tag { background: rgba(0,0,0,.35); }
/* ---- a card ---- */
.hand { container-type: inline-size; width: 100%; --cw: 148px; }
.t-card { --w: var(--cw, 148px); width: var(--w); aspect-ratio: 5 / 7; flex: none; border-radius: 10px; background: linear-gradient(#fbf1d8, #e8d4a6); color: #2b1d12; border: 4px solid var(--cc, #7c5a38); display: flex; flex-direction: column; align-items: stretch; padding: calc(var(--w) * 0.035) calc(var(--w) * 0.04) calc(var(--w) * 0.04); box-shadow: 0 3px 0 #000; text-align: center; overflow: hidden; }
.hand .t-card { --w: clamp(92px, calc(100cqw / var(--n, 4) - 8px), 150px); }
.t-card.small { --w: 104px; }
.ctop { display: flex; align-items: flex-start; justify-content: space-between; gap: calc(var(--w) * 0.01); }
.cside { flex: 0 0 calc(var(--w) * 0.29); min-height: calc(var(--w) * 0.17); border-radius: calc(var(--w) * 0.018); background: rgba(255,255,255,.35); display: flex; flex-direction: column; align-items: center; justify-content: center; }
.cside .small { font-size: calc(var(--w) * 0.046); font-weight: 800; letter-spacing: .04em; text-transform: uppercase; opacity: .7; line-height: 1.1; } .cside .n { font-size: calc(var(--w) * 0.058); line-height: 1.1; }
.cside.weak { border-color: #9a2a1a; color: #7a1d12; } .cside.strong { border-color: #1d6a34; color: #14502a; }
.cpow { flex: 1 1 0; min-width: 0; display: flex; justify-content: center; align-items: center; white-space: nowrap; font-size: calc(var(--w) * 0.25); font-weight: 900; line-height: 1; padding-top: calc(var(--w) * 0.01); position: relative; } .cpow.half { font-size: calc(var(--w) * 0.165); letter-spacing: -.03em; } 
.cname { font-size: calc(var(--w) * 0.105); font-weight: 900; line-height: 1.05; margin-top: calc(var(--w) * 0.02); } .cname.x1 { font-size: calc(var(--w) * 0.086); } .cname.x2 { font-size: calc(var(--w) * 0.072); }
.crole { font-size: calc(var(--w) * 0.056); font-weight: 800; color: #6b5a3a; text-transform: uppercase; letter-spacing: .06em; }
.cab { flex: 1; min-height: 0; margin-top: calc(var(--w) * 0.024); padding-top: calc(var(--w) * 0.02); font-size: calc(var(--w) * 0.074); line-height: 1.17; font-weight: 600; display: flex; flex-direction: column; justify-content: flex-start; gap: calc(var(--w) * 0.01); text-align: left; }
.cab .n { font-weight: 900; } .cab.a1 { font-size: calc(var(--w) * 0.064); } .cab.a2 { font-size: calc(var(--w) * 0.054); line-height: 1.12; }
.t-card.sel { transform: translateY(-10px); outline: 4px solid var(--gold); } .t-card.back { background: repeating-linear-gradient(45deg, #5a3a22, #5a3a22 6px, #3a2414 6px, #3a2414 12px); } .t-card.empty { background: transparent; border-style: dashed; box-shadow: none; }

@media (max-height: 560px) { .status { font-size: 15px; } .herosvg, .kicker { display: none; } .h1 { font-size: 64px; margin: 0; } .home { gap: 10px; } .big { min-height: 48px; padding: 8px 24px; } }

/* ---- abilities, faction cards, clashes and results ---- */
.fwrap { display: flex; flex-direction: column; gap: 6px; } .fview { min-height: 44px; border-radius: 10px; border: 2px solid #e0b052; background: rgba(0,0,0,.3); color: #f3dfae; font-weight: 800; font-size: 14px; padding: 0 10px; }
.t-shade.wide { overflow: auto; } .t-sheet.wide, .sheetin.wide { width: min(1040px, 100%); max-width: 1040px; max-height: 94%; }
.refgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(46%, 196px), 1fr)); gap: 12px; width: 100%; justify-items: center; } .refcard { display: flex; flex-direction: column; align-items: center; gap: 4px; } .refcard .small { color: var(--dim); font-size: 13px; }
.refgrid .t-card { --w: min(44vw, 190px); }
.urow { width: 100%; text-align: left; border-bottom: 1px solid rgba(255,255,255,.14); padding: 8px 0; font-size: 17px; } .hand.mini { justify-content: flex-start; min-height: 0; margin-top: 6px; } .hand.mini .t-card { --w: 82px; }
.unitinfo { width: 100%; text-align: center; } .unitinfo > .small { color: var(--dim); font-weight: 700; }
.tools { display: flex; gap: 8px; justify-content: center; }
.big.armed { background: linear-gradient(#ffd45e, #e0a21b); color: #3b230a; border-color: #fff1bd; font-size: 18px; }
.clashring { fill: rgba(255,200,60,.18); stroke: #ffd45e; stroke-width: .12; animation: clashp 1s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; } .clashx { text-anchor: middle; font-size: 1.1px; fill: #fff; stroke: #3b0d05; stroke-width: .05; } .clashn { text-anchor: middle; font-size: .42px; font-weight: 900; fill: #fff; }
@keyframes clashp { to { stroke-width: .24; fill: rgba(255,200,60,.4); } }
.t-card.hasab { outline: 4px solid #ffd45e; outline-offset: 1px; box-shadow: 0 0 16px 3px rgba(255,212,94,.6); }
.abilpanel { display: flex; flex-direction: column; gap: 10px; width: min(96%, 720px); } .abrow { display: flex; gap: 12px; align-items: center; background: rgba(0,0,0,.35); border: 2px solid #e0b052; border-radius: 16px; padding: 10px; text-align: left; } .abrow .t-card { --w: 96px; flex: none; } .abtxt { display: flex; flex-direction: column; gap: 6px; flex: 1; } .abtxt .n { font-size: 20px; color: var(--gold); } .abtxt .p { margin: 0; font-size: 15px; line-height: 1.35; } .abtxt .big { min-width: 0; min-height: 48px; font-size: 17px; padding: 8px 14px; }
.guessgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; width: min(96%, 720px); } .guess { min-width: 0; min-height: 56px; padding: 6px 8px; font-size: 16px; } .guess small { font-size: 12px; }
.idols { display: flex; flex-direction: column; align-items: center; gap: 6px; } .idols .small { color: var(--dim); } .idolrow { display: flex; gap: 12px; } .idolcard { width: 128px; min-height: 96px; border-radius: 12px; border: 4px solid #8a6a3a; background: linear-gradient(#5a7a3a, #2e4a1e); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; box-shadow: 0 4px 0 #000; } .idolcard:nth-child(2) { background: linear-gradient(#6b6b6b, #3a3a3a); } .idolcard .n { font-size: 22px; } .idolcard .small { color: #e8e0c0; font-size: 12px; } .idolcard.sel { outline: 5px solid var(--gold); transform: translateY(-6px); } .idolcard:disabled { opacity: .35; }
.idolchip { font-weight: 900; font-size: 13px; background: #223; border: 2px solid #8a8; border-radius: 99px; padding: 2px 10px; color: #cfe; } .idolchip.good { border-color: var(--gold); color: var(--gold); }
.bnotes { font-size: 14px; color: var(--dim); text-align: center; max-width: 620px; } .hint { margin: 0; color: var(--dim); }
.slotcard { position: relative; } .slot.win .slotcard .t-card { animation: winpop .7s .55s both; } .slot.saved .slotcard .t-card { animation: winpop .7s .55s both; } .slot.lose .slotcard .t-card { animation: losefall .8s .55s both; }
@keyframes winpop { 0% { transform: none; } 50% { transform: scale(1.14) translateY(-12px); box-shadow: 0 0 30px 10px rgba(255,212,94,.85); } 100% { transform: scale(1.03); box-shadow: 0 0 22px 6px rgba(255,212,94,.6); } }
@keyframes losefall { 0% { transform: none; } 25% { transform: translateX(-8px) rotate(-3deg); } 50% { transform: translateX(8px) rotate(3deg); } 100% { transform: scale(.88) rotate(-4deg); filter: grayscale(1) brightness(.6); opacity: .7; } }
.stamp { position: absolute; left: 50%; top: 42%; transform: translate(-50%, -50%) rotate(-12deg) scale(1); font-weight: 1000; font-size: 22px; letter-spacing: 2px; padding: 2px 12px; border: 4px solid; border-radius: 8px; background: rgba(0,0,0,.55); animation: stampin .4s 1.15s cubic-bezier(.2,1.6,.4,1) both; pointer-events: none; } .stamp.lose { color: #ff5a4a; border-color: #ff5a4a; } .stamp.win { color: #ffd45e; border-color: #ffd45e; } .stamp.saved { color: #8be28b; border-color: #8be28b; }
@keyframes stampin { from { transform: translate(-50%, -50%) rotate(-12deg) scale(2.6); opacity: 0; } }
.msg.verdict { font-size: 24px; color: #ffe9b0; text-shadow: 0 2px 0 #000; animation: verdictin .5s 1s both; } @keyframes verdictin { from { opacity: 0; transform: translateY(10px) scale(.96); } }
.outcome { position: absolute; inset: 0; z-index: 60; background: rgba(8,5,3,.9); display: grid; place-items: center; padding: 20px; animation: ocfade .3s both; } @keyframes ocfade { from { opacity: 0; } }
.oc { display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; animation: ocpop .6s cubic-bezier(.2,1.4,.4,1) both; } @keyframes ocpop { from { transform: scale(.6); opacity: 0; } }
.ocswords { font-size: 96px; line-height: 1; filter: drop-shadow(0 0 24px var(--oc)); } .ocwho { font-size: 56px; font-weight: 1000; color: var(--oc); text-shadow: 0 4px 0 #000, 0 0 30px var(--oc); } .ocsub { font-size: 22px; font-weight: 700; color: #f1e3c4; }
@media (prefers-reduced-motion: reduce) { .slot .t-card, .stamp, .msg.verdict, .oc, .clashring { animation: none !important; } }
/* the battle: everything on one screen, no scrolling (Patrick, December 27, 2026). The hand takes what is left (its fit); a small screen has all of it smaller (whole) */
.battle { gap: 8px; padding: calc(env(safe-area-inset-top) + 12px) 16px calc(env(safe-area-inset-bottom) + 12px); justify-content: flex-start; } .battle > * { flex: none; }
.bhead { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: center; gap: 2px 20px; } .battle .t-title { margin: 0; }
.bmid { display: flex; align-items: center; justify-content: center; gap: 28px; width: 100%; } .btalk { align-items: center; justify-content: center; gap: 10px; flex: 0 1 520px; min-width: 0; } .bmid.start .btalk, .bmid.guess .btalk { flex-basis: 760px; }
.slot .t-card { --w: min(200px, 21vh) !important; } .btalk .big { margin: 0; }
.bhand { flex: 1 1 0 !important; min-height: 170px; width: 100%; display: flex; flex-wrap: wrap; align-items: center; align-content: center; justify-content: center; gap: 8px; } .bhand .t-card { --w: inherit; }
.bpiles { display: flex; justify-content: center; gap: 28px; max-width: 100%; } .bpile { align-items: center; gap: 4px; } .bpile > .small { font-weight: 700; font-size: 14px; color: var(--dim); } .brow { display: flex; gap: 6px; } .brow .t-card { --w: 76px; } .waits .t-card { filter: saturate(.45) brightness(.8); }
@media (orientation: portrait) { .bmid { flex-direction: column; gap: 10px; } .btalk, .bmid.start .btalk, .bmid.guess .btalk { flex: none; width: 100%; } .slot .t-card { --w: min(40vw, 17vh, 210px) !important; } }
@media (orientation: landscape) and (min-width: 1000px) { .main > .side { flex: 0 0 412px !important; width: 412px; max-width: none; } }
/* dragging */
.hand .t-card, .bhand .t-card { touch-action: none; } .t-lift { opacity: .35; } .t-before { translate: 10px 0; } .t-after { translate: -10px 0; } .t-over > .hex { fill: #fff; stroke: #fff; } .slot.t-open .slotcard .t-card { outline: 4px solid var(--gold); } .slot.t-over .slotcard { transform: scale(1.06); }
.dragcard { position: relative; } .dragcard .t-card { --w: 130px; box-shadow: 0 16px 30px rgba(0,0,0,.6); } .dragcard .many, .dragunit .many { position: absolute; right: -12px; top: -12px; min-width: 38px; height: 38px; padding: 0 8px; border-radius: 19px; display: grid; place-items: center; background: #111; border: 3px solid #fff; color: #fff; font-weight: 900; font-size: 20px; }
.dragunit { position: relative; width: 74px; height: 74px; border-radius: 50%; background: var(--c); border: 5px solid var(--gold); display: grid; place-items: center; font-size: 38px; box-shadow: 0 14px 24px rgba(0,0,0,.6); }
.why { text-align: center; color: #f1e3c4; }
.whyline { font-size: 18px; font-weight: 700; color: #ffe9b0; text-align: center; animation: verdictin .5s 1.2s both; } @media (prefers-reduced-motion: reduce) { .whyline { animation: none; } }
.did { background: #fbf1d8; border-radius: 12px; padding: 4px 14px; font-size: 16px; line-height: 1.3; text-align: center; max-width: min(96%, 560px); } .did .t-text { color: #2b1d12; }

/* ---- v3: boards, tunnels, supply, retreat, fallen piles ---- */

.tunl { stroke: rgba(255,255,255,.35); stroke-width: .09; stroke-dasharray: .2 .2; } .tunl.mine { stroke: #ffd45e; stroke-width: .14; stroke-opacity: .95; }
.tun > .hex { stroke: #ffd45e; stroke-width: .16; stroke-dasharray: .25 .15; } .cut > .hex { opacity: .55; filter: grayscale(.6); } .cutx { text-anchor: middle; font-size: .3px; font-weight: 900; fill: #fff; stroke: #4a1008; stroke-width: .06; paint-order: stroke; }
.playrow { display: flex; gap: 12px; align-items: center; justify-content: center; flex-wrap: wrap; } .big.retreat { background: linear-gradient(#6b6b6b, #3a3a3a); border-color: #cfcfcf; }
.deckline { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; justify-content: center; font-size: 14px; color: var(--dim); } .fallenbtn { min-height: 44px; padding: 0 14px; border-radius: 12px; border: 3px solid; background: rgba(0,0,0,.35); color: #f3dfae; font-weight: 800; font-size: 15px; }
.hand.mini.larger { justify-content: center; } .hand.mini.larger .t-card { --w: 124px; }
.tools .chip { min-height: 48px; }

/* ---- v4: see it happen ---- */
.oppstrip { display: flex; gap: 5px; justify-content: center; align-items: center; min-height: 54px; flex: none; } .obk { width: 30px; height: 44px; border-radius: 5px; border: 3px solid var(--fc); background: repeating-linear-gradient(45deg, #5a3a22, #5a3a22 5px, #3a2414 5px, #3a2414 10px); box-shadow: 0 2px 0 #000; }
.flycard { position: fixed; width: 36px; height: 52px; border-radius: 6px; border: 3px solid var(--fc); background: repeating-linear-gradient(45deg, #5a3a22, #5a3a22 5px, #3a2414 5px, #3a2414 10px); z-index: 40; pointer-events: none; box-shadow: 0 6px 12px rgba(0,0,0,.6); }
.t-counter { transform-box: fill-box; transform-origin: center; } 
.ocbattle { display: flex; align-items: center; gap: 0; height: 190px; } .shield { width: 130px; height: 150px; display: grid; place-items: center; position: relative; background: var(--c); clip-path: polygon(50% 100%, 0 70%, 0 8%, 100% 8%, 100% 70%); box-shadow: inset 0 0 0 8px rgba(255,255,255,.35); } .shield .n { font-size: 54px; color: #fff; text-shadow: 0 3px 0 #000; } .shield .run { position: absolute; bottom: 4px; font-size: 40px; }
.shield.l { animation: runl .8s cubic-bezier(.3,.7,.3,1) both; } .shield.r { animation: runr .8s cubic-bezier(.3,.7,.3,1) both; } @keyframes runl { from { transform: translateX(-160px); } } @keyframes runr { from { transform: translateX(160px); } }
.shield.lose { animation: runl .8s cubic-bezier(.3,.7,.3,1) both, fall 1s .85s ease-in both; } .shield.r.lose { animation: runr .8s cubic-bezier(.3,.7,.3,1) both, fall 1s .85s ease-in both; } @keyframes fall { 0% { transform: none; } 30% { transform: rotate(-8deg); } 100% { transform: translateY(60px) rotate(25deg) scale(.7); opacity: .25; filter: grayscale(1); } }
.shield.win { animation: runl .8s cubic-bezier(.3,.7,.3,1) both, grow 1s .85s ease-out both; } .shield.r.win { animation: runr .8s cubic-bezier(.3,.7,.3,1) both, grow 1s .85s ease-out both; } @keyframes grow { to { transform: scale(1.25); filter: drop-shadow(0 0 22px var(--c)); } }
.ocx { font-size: 80px; margin: 0 -26px; z-index: 2; animation: clashx .8s .5s both; } @keyframes clashx { 0% { transform: scale(0); } 60% { transform: scale(1.6) rotate(12deg); } 100% { transform: scale(1); } }
.ocwho { font-size: 84px; animation: crown 1s 1.1s both; } @keyframes crown { from { transform: translateY(-40px) scale(.2); opacity: 0; } }
.ocrest { display: flex; gap: 6px; align-items: center; min-height: 66px; } .mb { width: 30px; height: 44px; border-radius: 5px; border: 3px solid var(--c); background: repeating-linear-gradient(45deg, #5a3a22, #5a3a22 5px, #3a2414 5px, #3a2414 10px); animation: popin .4s 1.5s both; } .ocastle { font-size: 52px; margin-left: 14px; filter: drop-shadow(0 0 10px var(--c)); animation: popin .5s 1.7s both; } .ocastle .em { display: inline; color: var(--c); font-weight: 900; } @keyframes popin { from { transform: scale(0); } }
@media (prefers-reduced-motion: reduce) { .shield, .ocx, .ocwho, .mb, .ocastle { animation: none !important; } }

/* ---- v5: abilities ---- */
.pt { text-transform: capitalize; } .popts { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; width: 100%; } .popt { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px; min-height: 64px; border-radius: 14px; border: 3px solid #e0b052; background: linear-gradient(#7a4e28, #4d2f16); color: #fbefd0; font-weight: 800; font-size: 18px; } .popt.sel { outline: 4px solid var(--gold); background: linear-gradient(#ffe08a, #e0a82e); color: #3b230a; } .popt .t-card { --w: 84px; }
.chip.pw { background: linear-gradient(#b48cf0, #6d45c0); border-color: #e6d4ff; min-height: 52px; font-size: 18px; } .known { border: 2px dashed #8fd3ff; border-radius: 12px; padding: 4px; } .t-card.stunned { outline: 4px dashed #ffd45e; } .t-card.stunned::after { content: '⚡'; position: absolute; right: 4px; top: 4px; font-size: 26px; } .t-card.flipped { box-shadow: 0 0 18px 4px #fff7c2; }
.stamp.saved { font-size: 34px; letter-spacing: 0; padding: 2px 10px; }
.topbar .chip[aria-label=Menu] { font-size: 24px; padding: 0; min-width: 54px; }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
.chip { min-height: 52px; height: auto; font-size: 18px; } .topbar .chip { height: 54px; } .fview { min-height: 52px; font-size: 17px; } .home .big { min-height: 68px; }
/* an iPhone: the board gets the room. The other side's cards stand beside the menu button, the parts of a turn in one line, the buttons and the two decks beside each other, and
   seven cards take two rows (three rows of a full hand, or of a full unit you wanted to move, left no board at all) */
@media (max-width: 560px) and (orientation: portrait) {
  .oppstrip { margin-top: -54px; min-height: 48px; justify-content: flex-end; gap: 0; padding-right: 64px; } .obk { width: 24px; height: 36px; } .obk + .obk { margin-left: -9px; } .foebox .n { font-size: 15px; max-width: 120px; } .boardwrap { min-height: 130px; }
  .main > .side { flex-flow: row wrap; justify-content: center; gap: 6px; } .side > :is(.phases, .status, .unitinfo, .hand, .did, .deckline) { flex: 0 0 100%; max-width: none; }
  .phases { gap: 4px; } .phases .who, .ph { padding: 4px 6px; font-size: 12.5px; white-space: nowrap; } .status { font-size: 17px; line-height: 1.2; min-height: 21px; }
  .side > .hand .t-card, .unitinfo .hand .t-card { --w: clamp(84px, calc(100cqw / var(--n, 4) - 8px), 150px); } .side > .big { min-height: 54px; padding: 8px 20px; font-size: 21px; } .side > .big.armed { font-size: 17px; }
  .tools .chip { padding: 0 11px; min-height: 46px; font-size: 16px; } .tools { gap: 6px; }
  .deckline { display: grid; grid-auto-flow: column; grid-template-rows: auto auto; gap: 3px 22px; justify-items: center; font-size: 13.5px; }
}
@media (max-width: 560px) and (max-height: 760px) and (orientation: portrait) { .side > .hand .t-card, .unitinfo .hand .t-card { --w: clamp(68px, calc(100cqw / var(--n, 5) - 8px), 118px); } }
@media (orientation: landscape) and (min-width: 1000px) { .side > .unitinfo .hand .t-card { --w: 92px; } }          /* (an iPad on its side: seven cards of a unit take two rows, as in your hand; three pushed the last button off the screen) */
/* an iPhone on its side: the cards in one row, so that Resolve! is always there; the parts of a turn stand clear of the menu button */
@media (orientation: landscape) and (max-height: 500px) and (max-width: 999px) {
  .main > .side { flex: 0 0 420px; width: 420px; max-width: none; flex-flow: row wrap; justify-content: center; align-content: center; gap: 5px; } .side > :is(.phases, .status, .unitinfo, .hand, .did, .deckline) { flex: 0 0 100%; max-width: none; }
  .phases { gap: 4px; justify-content: flex-start; padding-right: 60px; box-sizing: border-box; } .phases .who, .ph { padding: 4px 6px; font-size: 12.5px; white-space: nowrap; } .status { font-size: 15px; min-height: 18px; }
  .side > .hand { min-height: 0; } .side > .hand .t-card, .unitinfo .hand .t-card { --w: clamp(50px, calc(100cqw / var(--n, 7) - 8px), 72px); } .oc { zoom: .68; } .side > .big { min-height: 46px; padding: 6px 20px; font-size: 19px; } .side > .big.armed { font-size: 15px; }
  .tools .chip { padding: 0 11px; min-height: 44px; font-size: 15.5px; } .tools { gap: 6px; } .deckline { flex-wrap: nowrap; font-size: 12px; white-space: nowrap; gap: 5px; } .fallenbtn { padding: 0 7px; font-size: 13px; }
}
`;
