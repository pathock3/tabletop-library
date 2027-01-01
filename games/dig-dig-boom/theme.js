/* Dig Dig BOOM!: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const DigDigBoomTheme = String.raw`
.t-root { color: var(--text); background: radial-gradient(130% 75% at 50% -10%, #74401e 0%, #3a2211 36%, #1b120c 80%); font-family: var(--font); }
.camera { position: absolute; inset: 0; } .play { position: absolute; left: 0; top: 0; transform-origin: 0 0; } .t-art { display: contents; }
.b { font-weight: bolder; } .h1, .h2, .h3, .h4 { font-weight: 700; } .para { margin: 1em 0; } .sm { font-size: smaller; } .in, .b, .sm, .nw { display: inline; unicode-bidi: normal; }
.ul, .ol { padding-left: 40px; margin: 1em 0; } .li { display: list-item; list-style: disc; }
.t-root { --font: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; --bg: #1c1410; --panel: #2a1f18; --line: #4b3a2c; --text: #f4ead8; --dim: #c4b49c; --accent: #ffb13b; --good: #52d28a; }
.h1 { margin: 6px 0 2px; font-size: clamp(26px, 5vw, 40px); }
.h2 { margin: 0 0 4px; font-size: 22px; }
.sub { color: var(--dim); margin: 0 0 12px; font-size: 15px; line-height: 1.4; }
.filters { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 12px 0 18px; }
.chip { min-height: 44px; padding: 8px 14px; border-radius: 99px; border: 2px solid var(--line); font-weight: 700; font-size: 15px; }
.chip.on { border-color: var(--accent); background: #4a3418; }
.back { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 8px 16px 8px 12px; border-radius: 99px; background: var(--panel); border: 2px solid var(--accent); font-weight: 800; text-decoration: none; color: var(--text); }
.dir { margin: 0 0 34px; padding: 16px; border-radius: 18px; background: var(--panel); border: 2px solid var(--line); }
.h3 { margin: 18px 0 6px; font-size: 17px; }
.cells { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start; }
.cell { display: flex; flex-direction: column; gap: 4px; align-items: center; }
.cardshead { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-bottom: 4px; }
.cardshead .h1 { margin: 0; }
.cardshead .back { min-height: 44px; }
.t-fold { margin: 10px 0; }
summary { cursor: pointer; font-weight: 700; padding: 8px 0; }
.card { position: relative; overflow: hidden; border-radius: 0; background: var(--ink-bg, #fff); color: #1d1712; font-family: var(--font); flex: none; }
:where(.card) .abs { position: absolute; }
:where(.card) .paper { background: #fff; }
:where(.card) .band { color: var(--on, #fff); }
:where(.card) .name { font-weight: 800; line-height: 1; white-space: nowrap; letter-spacing: -.01em; }
:where(.card) .name, :where(.card) .typeword { text-align: left; }
:where(.card) .band .name, :where(.card) .band.typeword { text-shadow: none; }
:where(.card) .typeword { opacity: 1; font-weight: 900; letter-spacing: .12em; text-transform: uppercase; line-height: 1; white-space: nowrap; }
:where(.card) .text { font-weight: 700; line-height: 1.13; color: #0d0b09; overflow: hidden; text-wrap: balance; }
.nw { white-space: nowrap; }
:where(.card) .text .ic, .meas .ic { display: inline-block; width: 1.12em; height: 1.12em; vertical-align: -.2em; margin: 0 .04em; }
:where(.card) .stat { font-weight: 900; line-height: 1.05; }
:where(.card) .art { border-radius: calc(var(--u) * 7); background: repeating-linear-gradient(135deg, #e9dfc9 0 calc(var(--u)*6), #f6efdf calc(var(--u)*6) calc(var(--u)*12)); border: calc(var(--u) * 1.5) solid rgba(0,0,0,.28); display: flex; align-items: center; justify-content: center; color: rgba(0,0,0,.35); font-weight: 800; letter-spacing: .2em; }
:where(.card) .art svg { width: 62%; height: 62%; opacity: .55; }
:where(.card) .art.vivid { position: absolute; overflow: hidden; }
:where(.card) .art.vivid svg { opacity: 1; }
:where(.card) .gemtile .sp { position: absolute; color: #fff; line-height: 1; letter-spacing: 0; text-shadow: 0 0 calc(var(--u) * 4) rgba(255,255,255,.9); opacity: .9; }
:where(.card) .art .sp { position: absolute; color: #fff; font-size: calc(var(--u) * 16); line-height: 1; letter-spacing: 0; text-shadow: 0 0 calc(var(--u) * 4) rgba(255,255,255,.9); opacity: .9; }
:where(.card) .num { display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #fffaf0; color: #1d1712; font-weight: 900; border-style: solid; }
:where(.card) .disc { display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #fffaf0; }
:where(.card) .disc svg { width: 72%; height: 72%; }
.meas { position: absolute; left: -9999px; top: 0; visibility: hidden; font-weight: 700; line-height: 1.13; font-family: var(--font); }
.play { height: 100%; display: flex; flex-direction: column; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; padding: calc(env(safe-area-inset-top) / var(--k, 1)) calc(env(safe-area-inset-right) / var(--k, 1)) calc(env(safe-area-inset-bottom) / var(--k, 1)) calc(env(safe-area-inset-left) / var(--k, 1)); }
.pbar { display: flex; align-items: center; padding: 6px 10px; flex: none; }
.pbar .chip { padding: 6px 12px; font-size: 14px; }
.pbar .pausebtn { font-size: 20px; font-weight: 900; border-radius: 16px; }
.pbar .back { min-height: 44px; padding: 6px 12px 6px 8px; font-size: 14px; }
.pmain { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }
.ptable { min-height: 0; display: flex; flex-direction: column; position: relative; }
.drill { display: flex; flex: none; background: var(--panel); }
.tracks { flex: 1; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.trow { display: flex; align-items: center; gap: 8px; }
.tlab { width: 44px; height: 44px; margin: -5px; flex: none; display: flex; align-items: center; justify-content: center; background: none; border: 0; padding: 0; }
.tlab svg { width: 30px; height: 30px; }
.tbody { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; --col: calc((100% - 40px) / 11); }
.track { flex: none; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); border-radius: 10px; min-width: 0; }
.track.live { border-color: var(--accent); }
@keyframes pulse { 50% { box-shadow: 0 0 0 3px rgba(255,177,59,.35); } }
.tc { display: flex; align-items: center; justify-content: center; }
.tc.now { color: #fff; }
.piece { position: relative; border-radius: 9px; border: 3px solid var(--c); background: #fffaf0; color: #1d1712; text-align: left; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-start; align-items: stretch; width: 100%; }
.piece .h { color: var(--on); font-weight: 800; font-size: 13px; line-height: 1.1; padding: 3px 6px; display: flex; align-items: center; gap: 5px; }
.piece .h svg { width: 15px; height: 15px; flex: none; }
.piece .h .n { margin-left: auto; background: #fffaf0; color: #1d1712; border-radius: 99px; min-width: 22px; text-align: center; padding: 0 4px; font-size: 13px; }
.piece .tx { display: block; font-size: 13px; font-weight: 600; line-height: 1.2; padding: 3px 6px 4px; }
.piece .ic { display: inline-block; width: 1.15em; height: 1.15em; vertical-align: -.2em; }
.piece.pick { outline: 4px solid var(--accent); animation: pulse 1.2s ease-in-out infinite; }
.piece.trig { box-shadow: 0 0 0 3px #fff, 0 0 12px 4px var(--accent); }
.piece.elig { box-shadow: 0 0 0 3px #fff, 0 0 12px 4px var(--accent); animation: pulse 1.2s ease-in-out infinite; }
.piece.done { opacity: .6; }
.piece .h .tg { margin-left: auto; font-size: 12px; font-weight: 800; background: #1d1712; color: #fff; border-radius: 6px; padding: 1px 5px; white-space: nowrap; }
.stack { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.gemline { display: flex; align-items: center; gap: 4px; font-size: 24px; color: #fff; }
.gemline svg { width: 26px; height: 26px; }
.mcard { display: block; border-radius: 12px; flex: none; position: relative; }
.mcard.live { outline: 4px solid var(--accent); outline-offset: 3px; animation: pulse 1.2s ease-in-out infinite; }
.calc { line-height: 1.35; }
.calc :is(b, .b) { line-height: 1; }
.hint { text-align: center; line-height: 1.3; }
.over { flex-direction: column; justify-content: center; text-align: center; }
.over .ic, .calc .ic, .hint .ic { display: inline-block; width: 1.15em; height: 1.15em; vertical-align: -.2em; }
.over .row2 { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; margin-top: 6px; }
.btn { min-height: 56px; padding: 12px 22px; border-radius: 14px; color: #1c1410; font-weight: 900; font-size: 18px; }
.btn.alt { color: var(--text); border: 2px solid var(--line); }
.zoom { position: absolute; inset: 0; z-index: 36; background: rgba(0,0,0,.72); display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 12px; }
.skipnote { text-align: center; font-size: 15px; font-weight: 800; color: var(--dim); max-width: 300px; }
.skipnote.ask { color: #ffd45e; font-size: 17px; }
.zoom .gchips { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; max-width: 520px; }
.zoom .gchip { min-height: 46px; padding: 6px 16px; border-radius: 99px; background: #2a1f18; border: 2px solid #6a4e34; color: var(--text); font-size: 17px; font-weight: 800; display: inline-flex; align-items: center; gap: 6px; }
.zoom .gchip.on { background: #ffd45e; color: #2a1700; border-color: #fff0b8; }
.zoom .gchip .ic { width: 1.2em; height: 1.2em; }
.zoom .gtext { max-width: 460px; min-height: 56px; padding: 10px 16px; border-radius: 14px; background: #2a1f18; border: 2px solid #6a4e34; color: var(--text); font-size: 17px; line-height: 1.3; text-align: center; }
.zoom .gtext.dim { color: var(--dim); border-style: dashed; }
.zoom .gtap { outline: 2px dashed rgba(255,212,94,.0); border-radius: 6px; cursor: pointer; }
.zoom .monhow { max-width: 440px; padding: 12px 18px 12px 14px; border-radius: 16px; background: #2a1f18; border: 2px solid #6a4e34; color: var(--text); font-size: 16px; line-height: 1.3; }
.zoom .monhow .h3 { margin: 0 0 4px; font-size: 18px; }
.zoom .monhow .ol { margin: 0; padding-left: 22px; }
.zoom .monhow .li { margin: 3px 0; }
.zoom .monhow .ic { width: 1.1em; height: 1.1em; vertical-align: -.2em; }
.zoom .warn { color: #ffb4a8; font-size: 14px; max-width: 340px; text-align: center; }
.panel { position: absolute; inset: 0; z-index: 15; background: var(--bg); display: flex; flex-direction: column; padding: max(10px, env(safe-area-inset-top)) 14px 10px; }
.panel.setup { position: static; flex: 1; min-height: 0; z-index: auto; padding: 0 14px 10px; }
.panel .h2 { margin: 4px 0; font-size: 24px; }
.panel .scroll { flex: 1; overflow-y: auto; min-height: 0; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; padding: 4px 0 12px; }
.tabs { display: flex; gap: 8px; margin: 8px 0; flex-wrap: wrap; align-items: center; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 8px; }
.grid .piece { min-height: 70px; }
.piece.off { opacity: .45; }
.grid .piece.sel { outline: 4px solid var(--accent); background: #fff0c8; }
.grid .piece .tx { font-size: 14px; }
.grid .piece .h { font-size: 15px; }
.steps { display: inline-flex; align-items: center; gap: 4px; background: var(--panel); border: 2px solid var(--line); border-radius: 99px; padding: 2px; }
.steps > .t-button { width: 44px; height: 44px; border-radius: 99px; font-size: 22px; font-weight: 900; background: #3a2b20; }
.steps > :is(b, .b) { min-width: 34px; text-align: center; font-weight: 800; }
.foot { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; padding-top: 8px; border-top: 1px solid var(--line); }
.note { font-size: 13px; color: var(--dim); line-height: 1.4; }
.btn:disabled { opacity: .4; }
.menu { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; margin: 10px 0; max-width: 900px; }
.lb { flex: none; background: var(--panel); border: 2px solid var(--line); border-radius: 14px; padding: 5px 8px 6px; }
.lbhead { display: flex; justify-content: space-between; gap: 10px; font-size: 13px; letter-spacing: .04em; text-transform: uppercase; color: var(--dim); padding: 0 2px 3px; flex-wrap: wrap; }
.lbcells { display: grid; gap: 3px; }
.lbc { min-height: 48px; border-radius: 8px; border: 2px solid transparent; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 2px 0; color: var(--dim); min-width: 0; }
.lbc.here { border-color: #fff; background: rgba(255,255,255,.2); color: #fff; }
.lbc .ln { font-weight: 800; font-size: 14px; }
.lbc .lm { display: flex; align-items: center; justify-content: center; gap: 3px; min-height: 22px; }
.mk { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; border-radius: 50%; font-size: 10px; font-style: normal; font-weight: 900; color: #1d1712; }
.mk.best { background: var(--pc, var(--accent)); border: 2px solid rgba(0,0,0,.45); }
.mk.here { width: 0; height: 0; border-radius: 0; border-left: 8px solid transparent; border-right: 8px solid transparent; border-bottom: 14px solid #fff; }
.mk.pledge { border: 3px solid var(--pc, #fff); background: transparent; color: #fff; }
.mk.boom { background: #cf2f2f; border: 2px solid var(--pc, #fff); color: #fff; font-size: 12px; line-height: 1; border-radius: 4px; display: inline-flex; align-items: center; justify-content: center; }
.lbc .lm { flex-wrap: wrap; }
.crownmk { font-size: 22px; line-height: 1; color: #c9a227; font-weight: 400; }
.crownmk.mine { color: #ffd54a; text-shadow: 0 0 8px #ffb13b; }
.ladder { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 13px; color: var(--dim); margin: 6px 0; }
.ladder .cur { color: var(--accent); font-weight: 800; }
@media (max-aspect-ratio: 1/1) { .ongoing { width: 180px; } }
.menu .armed { background: #a8201f; color: #fff; }
@media (max-height: 780px) { .over { gap: 5px; padding: 6px 12px; overflow-y: auto; } .over .h2 { font-size: 30px; } .over .big { font-size: 16px; line-height: 1.3; } .over .btn { min-height: 46px; padding: 8px 18px; font-size: 16px; } }
@media (max-height: 640px) { .tc { height: 28px; } .lbc { min-height: 42px; } .cardback { width: 64px; height: 90px; } }
.drill, .line, .lb, .dig { position: relative; background: radial-gradient(90% 110% at 50% 0%, rgba(255,177,59,.13), rgba(255,255,255,.02) 70%); border-color: #5d4631; }
.pile.bankp.live { background: linear-gradient(180deg, rgba(255,177,59,.32), rgba(47,134,192,.12)); }
.piece:not(.elig):not(.trig) { box-shadow: 0 2px 0 rgba(0,0,0,.4), 0 5px 8px rgba(0,0,0,.25); }
.piece .h { background: linear-gradient(180deg, color-mix(in srgb, var(--c) 72%, #fff), var(--c) 70%); text-shadow: 0 1px 0 rgba(0,0,0,.18); }
.tc.now { box-shadow: 0 0 12px var(--tc), inset 0 1px 0 rgba(255,255,255,.35); }
.lbc { background: linear-gradient(180deg, rgba(255,255,255,.09), rgba(255,255,255,.03)); }
.lbc.free { background: linear-gradient(180deg, rgba(255,205,110,.22), rgba(255,177,59,.08)); }
.lbc.here { box-shadow: 0 0 12px rgba(255,255,255,.35); }
.btn { background: linear-gradient(180deg, #ffd06b, #ffa526); box-shadow: 0 4px 0 #b5690d, 0 8px 14px rgba(0,0,0,.4); }
.btn:active { transform: translateY(2px); box-shadow: 0 2px 0 #b5690d; }
.btn.alt { background: linear-gradient(180deg, #3d2c1f, #2a1e15); box-shadow: 0 4px 0 #120c08; }
.chip { background: linear-gradient(180deg, #3d2c1f, #2a1e15); }
.cardback::after { position: absolute; top: 4px; left: 7px; font-size: 14px; color: #ffe29a; text-shadow: none; }
.gemline.fx-bump { animation: bump .45s ease-out; }
.flipwrap { display: block; position: relative; }
.mcard { overflow: visible; }
.burst { position: absolute; inset: 0; pointer-events: none; z-index: 4; }
.burst .bit { position: absolute; left: 50%; top: 46%; width: 22px; height: 22px; margin: -11px 0 0 -11px; animation: burst .8s cubic-bezier(.15,.7,.3,1) both; }
.burst svg { width: 22px; height: 22px; }
.over.fx.boom::before { content: ""; position: absolute; inset: 0; background: radial-gradient(70% 70% at 50% 50%, rgba(255,60,40,.55), rgba(255,60,40,0) 70%); animation: flash .7s ease-out both; pointer-events: none; }
.confetti { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.confetti .bit { position: absolute; top: -26px; width: 22px; height: 22px; animation: fall 2.2s ease-in both; }
.confetti svg { width: 22px; height: 22px; }
.d10 { display: block; width: 100%; height: 100%; overflow: visible; }
.mpile { flex: none; display: flex; flex-direction: column; min-height: 0; }
.mpile .h4 { margin: 0; letter-spacing: .08em; text-transform: uppercase; }
.mset { display: flex; align-items: center; gap: 6px; }
.mset .mb { flex: none; border-radius: 50%; border: 2px solid var(--bd); background: radial-gradient(circle, var(--hot), var(--c1)); display: flex; align-items: center; justify-content: center; font-weight: 900; color: var(--ink); }
.mset .lad { display: flex; }
.mset .lad > .t-box { font-style: normal; padding: 0 3px; font-weight: 900; display: flex; align-items: center; justify-content: center; }
.prep .scroll { display: flex; flex-direction: column; gap: 12px; }
.prepstage { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 6px 0; }
.eq { display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap; }
.eq .t { min-width: 64px; height: 64px; padding: 0 10px; border-radius: 14px; background: linear-gradient(180deg, #4a3523, #2f2218); border: 2px solid #6a4e34; display: flex; align-items: center; justify-content: center; gap: 6px; font-weight: 900; font-size: 28px; }
.eq .t svg { width: 30px; height: 30px; flex: none; }
.eq .t.die { background: none; border: 0; padding: 0; min-width: 0; width: 80px; height: 80px; }
.eq .t.die svg { width: 100%; height: 100%; filter: drop-shadow(0 4px 0 rgba(0,0,0,.45)); }
.eq .t.sum { background: linear-gradient(180deg, #2f86c0, #1c5a86); border-color: #7cc4f0; font-size: 34px; }
.eq .op { font-size: 26px; font-weight: 900; color: var(--dim); }
.pack { position: relative; display: block; width: 190px; height: 260px; padding: 0; border: 0; background: none; color: #2b1b10; filter: drop-shadow(0 12px 12px rgba(0,0,0,.5)); touch-action: manipulation; }
.pack::before { content: ""; position: absolute; inset: -6px; border-radius: 20px; box-shadow: 0 0 26px 8px rgba(255,214,110,.85); opacity: 0; pointer-events: none; animation: ringpulse 1.8s ease-in-out infinite; }
.pkart { position: absolute; left: 0; top: 0; width: 190px; height: 260px; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; overflow: hidden; border-radius: 14px; border: 3px solid rgba(255,255,255,.7); color: #2b1b10; background: radial-gradient(ellipse 70% 38% at 50% 44%, color-mix(in srgb, var(--pc) 35%, #fff) 0, rgba(255,255,255,0) 100%), linear-gradient(165deg, color-mix(in srgb, var(--pc) 42%, #fff) 0%, var(--pc) 40%, color-mix(in srgb, var(--pc) 72%, #000) 100%); clip-path: polygon(0 3%, 6% 0, 12% 3%, 18% 0, 24% 3%, 30% 0, 36% 3%, 42% 0, 48% 3%, 54% 0, 60% 3%, 66% 0, 72% 3%, 78% 0, 84% 3%, 90% 0, 96% 3%, 100% 0, 100% 97%, 94% 100%, 88% 97%, 82% 100%, 76% 97%, 70% 100%, 64% 97%, 58% 100%, 52% 97%, 46% 100%, 40% 97%, 34% 100%, 28% 97%, 22% 100%, 16% 97%, 10% 100%, 4% 97%, 0 100%); }
.pkc { position: absolute; left: 0; right: 0; height: 26px; display: flex; align-items: center; justify-content: center; background: repeating-linear-gradient(90deg, rgba(0,0,0,.07) 0 2px, rgba(255,255,255,.1) 2px 5px), linear-gradient(180deg, rgba(255,255,255,.3), rgba(0,0,0,.08)); }
.pkc.top { top: 0; }
.pkc.bot { bottom: 0; transform: scaleY(-1); }
.pkc i { font: italic 900 10px/1 system-ui, -apple-system, sans-serif; letter-spacing: .22em; color: rgba(45,25,8,.7); text-shadow: 0 1px 0 rgba(255,255,255,.45); margin-top: 6px; }
.pkmedal { position: relative; width: 88px; height: 88px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-top: 8px; background: radial-gradient(circle at 36% 30%, #fffdf0, #f6e3a6 55%, #d9b04a); border: 4px solid #e3b93b; box-shadow: 0 4px 0 rgba(70,40,5,.55), inset 0 0 0 3px rgba(255,255,255,.55), 0 0 18px color-mix(in srgb, var(--pc) 60%, #fff); }
.pkmedal::before { content: ""; position: absolute; inset: 6px; border-radius: 50%; border: 2px dashed rgba(120,80,10,.5); }
.pkmedal svg { width: 50px; height: 50px; filter: drop-shadow(0 3px 2px rgba(0,0,0,.35)); }
.pkart :is(b, .b) { font-size: 30px; font-weight: 900; letter-spacing: .02em; text-shadow: 0 2px 0 rgba(255,255,255,.55); margin-top: 2px; }
.pkart :is(b, .b).plus { font-size: 23px; white-space: nowrap; }
.pkinfo { font-size: 15px; font-weight: 800; padding: 3px 12px; border-radius: 99px; background: rgba(35,18,6,.72); color: #fff3d6; margin-bottom: 18px; }
.pksheen { position: absolute; top: 0; bottom: 0; left: -100%; width: 300%; pointer-events: none; background: linear-gradient(115deg, rgba(255,255,255,0) 42%, rgba(255,255,255,.4) 50%, rgba(255,255,255,0) 58%); animation: pksheen 2.8s ease-in-out infinite; }
@keyframes pksheen { 0%, 20% { transform: translateX(-20%); } 70%, 100% { transform: translateX(20%); } }
.pool .pack, .pool .tear .tpack { zoom: var(--pks, 1); }
.pack:active { transform: scale(.97); }
.tpack { position: relative; width: 190px; height: 260px; filter: drop-shadow(0 12px 14px rgba(0,0,0,.5)); animation: tpack 1.5s ease-in both; }
.tpack .pk { position: absolute; left: 0; width: 190px; overflow: hidden; }
.tpack .pk .pkart { animation: none; clip-path: none; }
.tpack .tseg { top: 0; height: 60px; transform-origin: 100% 100%; animation: tseg 1.5s cubic-bezier(.5,0,.8,.6) both; animation-delay: calc(var(--k) * .08s); }
.tpack .tseg .sa { position: absolute; top: 0; }
.tpack .tbody { top: 36px; height: 224px; border-radius: 0 0 14px 14px; animation: tbody 1.5s ease-in both; }
.tpack .tbody::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 24px; pointer-events: none; opacity: 0; background: linear-gradient(180deg, rgba(255,246,200,.95), rgba(255,246,200,0)); animation: tedge 1.5s ease-out both; }
.tpack .tbody .pkart { top: -36px; }
.tpack .tbody .pksheen, .tpack .tseg .pksheen { animation: none; opacity: 0; }
.tflash { position: absolute; left: -30px; right: -30px; top: 10px; height: 60px; border-radius: 50%; background: radial-gradient(closest-side, #fff, rgba(255,230,150,0)); opacity: 0; animation: tflash 1.5s ease-out both; }
.tear .seam { position: absolute; left: -4px; right: -4px; top: 42px; height: 12px; border-radius: 6px; background: linear-gradient(90deg, rgba(255,240,170,0), #fff7d0 20%, #fff 50%, #fff7d0 80%, rgba(255,240,170,0)); box-shadow: 0 0 16px 6px rgba(255,214,110,.85); opacity: 0; animation: seam 1.5s ease-out both; }
.tear .beam { position: absolute; left: 50%; bottom: 100%; width: 150px; height: 420px; margin: 0 0 -52px -75px; background: linear-gradient(to top, rgba(255,246,200,.95), rgba(255,226,140,.45) 45%, rgba(255,226,140,0)); clip-path: polygon(30% 100%, 0 0, 100% 0, 70% 100%); transform-origin: 50% 100%; opacity: 0; animation: beam 1.5s ease-out both; }
.tear .shreds > .t-box { position: absolute; left: 50%; top: -6px; width: var(--w); height: var(--h); margin-left: -6px; background: linear-gradient(135deg, color-mix(in srgb, var(--pc) 40%, #fff), color-mix(in srgb, var(--pc) 80%, #000)); clip-path: polygon(0 0, 100% 30%, 40% 100%); opacity: 0; animation: shred 1.1s cubic-bezier(.2,.7,.4,1) .52s both; }
@keyframes tpack { 0% { transform: scale(.9) rotate(0); opacity: 0; } 8% { opacity: 1; transform: scale(1); } 11% { transform: scale(1.01) rotate(-1.5deg); } 15% { transform: scale(1.02) rotate(2deg); } 19% { transform: scale(1.03) rotate(-2.6deg); } 23% { transform: scale(1.035) rotate(3.2deg); } 27% { transform: scale(1.04) rotate(-3.6deg); } 31% { transform: scale(1.05) rotate(2.4deg); } 36% { transform: scale(1.03) rotate(0); } 44% { transform: scale(1.02); } 100% { transform: translateY(40px) scale(.96); opacity: 0; } }
@keyframes tseg { 0%, 24% { transform: none; opacity: 1; } 36% { transform: translateY(-3px) rotate(-6deg); opacity: 1; } 56% { transform: translate(10px, -40px) rotate(-26deg); opacity: 1; } 100% { transform: translate(150px, -300px) rotate(-150deg); opacity: 0; } }
@keyframes tedge { 0%, 33% { opacity: 0; } 42% { opacity: 1; } 70%, 100% { opacity: 0; } }
@keyframes tbody { 0%, 40% { transform: none; opacity: 1; } 52% { transform: translateY(-2px); } 70% { transform: translateY(24px); opacity: .8; } 100% { transform: translateY(90px); opacity: 0; } }
@keyframes tflash { 0%, 34% { opacity: 0; transform: scale(.4); } 42% { opacity: .95; transform: scale(1.1); } 70%, 100% { opacity: 0; transform: scale(1.5); } }
@keyframes seam { 0%, 8% { opacity: 0; } 30% { opacity: .55; } 36% { opacity: 1; } 60%, 100% { opacity: 0; } }
@keyframes beam { 0%, 33% { opacity: 0; transform: scaleY(.15); } 42% { opacity: .95; transform: scaleY(.7); } 70% { opacity: .55; transform: scaleY(1); } 100% { opacity: 0; transform: scaleY(1.05); } }
@keyframes shred { 0% { opacity: 0; transform: translate(0, 0) rotate(0) scale(.6); } 12% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) rotate(var(--r)) scale(1); } }
.cards { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; }
.pcard { position: relative; border-radius: 12px; flex: none; transition: transform .12s; }
.pcard:active { transform: scale(.97); }
.pcard.sel { box-shadow: 0 0 0 3px #fff, 0 0 0 8px #e5261f, 0 0 26px 10px rgba(229,38,31,.6); transform: translateY(-6px); }
.pcard .badge { position: absolute; left: -6px; top: -8px; z-index: 3; min-width: 32px; height: 32px; border-radius: 99px; background: #e5261f; color: #fff; font-weight: 900; font-size: 18px; display: flex; align-items: center; justify-content: center; border: 3px solid #fffaf0; box-shadow: 0 2px 0 rgba(0,0,0,.4); }
.kitbar { display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap; }
.foot .btn { min-width: 200px; }
.enddone .foot .btn { min-height: 72px; font-size: 24px; min-width: 190px; padding: 14px 26px; }
.enddone .foot { gap: 14px; }
.gmenu-back { position: absolute; inset: 0; z-index: 18; background: rgba(0,0,0,.45); }
.gmenu { position: absolute; z-index: 19; right: max(10px, env(safe-area-inset-right)); width: 240px; display: flex; flex-direction: column; gap: 6px; padding: 10px; border-radius: 16px; background: linear-gradient(180deg, #3d2c1f, #2a1e15); border: 2px solid #6a4e34; box-shadow: 0 14px 30px rgba(0,0,0,.55); }
.gmenu .t-button { min-height: 50px; border-radius: 12px; background: rgba(255,255,255,.07); font-weight: 800; font-size: 17px; text-align: left; padding: 0 14px; }
.gmenu .t-button:disabled { opacity: .35; }
.gmenu .t-button:active { background: rgba(255,255,255,.16); }
@keyframes slam { 0% { transform: translateY(-46px) scale(1.25) rotate(-3deg); opacity: 0; } 50% { transform: translateY(5px) scale(.97) rotate(1deg); opacity: 1; } 68% { transform: translateX(-5px); } 82% { transform: translateX(4px); } 100% { transform: none; } }
@keyframes burst { 0% { transform: translate(0, 0) scale(.2) rotate(0); opacity: 1; } 70% { opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) scale(1.1) rotate(200deg); opacity: 0; } }
@keyframes bump { 40% { transform: scale(1.3); } }
@keyframes boomin { 0% { transform: scale(.5); opacity: 0; } 60% { transform: scale(1.12); opacity: 1; } 100% { transform: scale(1); } }
@keyframes flash { 0% { opacity: 1; } 100% { opacity: 0; } }
@keyframes fall { 0% { transform: translateY(0) rotate(0); opacity: 1; } 100% { transform: translateY(330px) rotate(400deg); opacity: .9; } }
@media (prefers-reduced-motion: reduce) { .play *, .play *::before { animation: none !important; } }
.home { flex: 1; min-height: 0; position: relative; overflow: hidden; touch-action: manipulation; background: radial-gradient(ellipse at 30% 28%, #7a431d 0%, #3a2110 42%, #170f0a 80%); padding: max(14px, env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) max(14px, env(safe-area-inset-bottom)) max(18px, env(safe-area-inset-left)); }
.homegrid { max-width: 1080px; height: 100%; margin: 0 auto; display: grid; gap: 10px; align-items: center; grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; }
@media (min-aspect-ratio: 5/4) { .homegrid { grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); gap: 26px; } }
.hero-art { position: relative; min-height: 0; height: 100%; display: flex; align-items: center; justify-content: center; }
.hero-art::before { content: ""; position: absolute; inset: 6% 4%; background: radial-gradient(circle, rgba(255,160,50,.5), rgba(255,160,50,0) 66%); filter: blur(26px); }
.hero-stage { position: relative; width: 560px; height: 620px; flex: none; transform: scale(var(--k, .8)); transform-origin: center; }
.homemenu { position: relative; display: flex; flex-direction: column; align-items: stretch; min-height: 0; }
.logo { margin: 0 0 4px; text-align: left; font-weight: 900; letter-spacing: -2px; filter: drop-shadow(0 4px 0 rgba(0,0,0,.45)); animation: logoin .7s ease-out .15s backwards; }
.logo .l1 { display: block; font-size: clamp(38px, min(calc(var(--vw, 1vw) * 9), calc(var(--vh, 1vh) * 9)), 84px); background: linear-gradient(180deg, #ffe9a8 10%, #ffb62e 60%, #d9731a 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
.logo .l2 { display: block; font-size: clamp(58px, min(calc(var(--vw, 1vw) * 15), calc(var(--vh, 1vh) * 15)), 140px); letter-spacing: -3px; background: linear-gradient(180deg, #fff3b0 0%, #ffa42b 38%, #ee4a1c 78%, #b81d12 100%); -webkit-background-clip: text; background-clip: text; color: transparent; transform: rotate(-2.5deg); transform-origin: left center; animation: boompulse 4.5s ease-in-out infinite; }
.logo .l2 > .t-box { font-style: normal; display: inline-block; font-size: .5em; color: #ffe08a; -webkit-text-fill-color: #ffe08a; vertical-align: top; margin-left: 4px; filter: drop-shadow(0 0 8px #ffb13b); }
@keyframes logoin { 0% { transform: translateY(14px); opacity: 0; } 100% { transform: none; opacity: 1; } }
.tagline { margin: 4px 0 2px; font-size: clamp(14px, calc(var(--vh, 1vh) * 2.3), 18px); color: #e9cfa6; font-weight: 700; }
.mode { display: flex; flex-direction: column; gap: 2px; width: 100%; margin-top: clamp(8px, calc(var(--vh, 1vh) * 1.6), 14px); padding: clamp(10px, calc(var(--vh, 1vh) * 2), 18px) 20px; border-radius: 16px; background: linear-gradient(180deg, #4a3523, #2f2218); border: 2px solid #6a4e34; box-shadow: 0 5px 0 #130c07, 0 12px 20px rgba(0,0,0,.35); color: var(--text); }
.mode :is(b, .b) { font-weight: 900; }
.mode :is(.cmode, .pips) { font-size: 14px; color: var(--dim); }
.mode:active { transform: translateY(2px); box-shadow: 0 2px 0 #130c07; }
.mode.primary { background: linear-gradient(180deg, #ffc349, #e57f17); border-color: #ffe08a; color: #2b1b10; box-shadow: 0 6px 0 #8a4a0e, 0 14px 24px rgba(0,0,0,.4); }
.mode.primary :is(.cmode, .pips) { color: #4a2a10; }
.mode.primary:active { box-shadow: 0 2px 0 #8a4a0e; }
.mode.armed { background: linear-gradient(180deg, #d04a3c, #9c2a22); border-color: #ff9a8a; color: #fff; }
.mode.row { flex-direction: row; align-items: center; justify-content: space-between; gap: 16px; }
.mode:disabled { opacity: .5; }
.mode .pips { display: flex; gap: 7px; flex: none; }
.mode .pip { width: 16px; height: 16px; border-radius: 50%; border: 2px solid rgba(43,27,16,.55); }
.mode .pip.on { background: #2b1b10; border-color: #2b1b10; }
.mode .pip.now { box-shadow: inset 0 0 0 3px #ffc349, inset 0 0 0 6px #2b1b10; }
.mode .stack { display: flex; flex-direction: column; gap: 2px; align-items: flex-start; }
.ghostrow { display: flex; gap: 10px; margin-top: clamp(8px, calc(var(--vh, 1vh) * 1.4), 12px); }
.ghost { flex: 1; min-height: 48px; border-radius: 14px; background: rgba(255,255,255,.06); border: 2px solid rgba(255,255,255,.1); font-weight: 800; font-size: 16px; }
.ghost:active { background: rgba(255,255,255,.12); }
.libback { background: #2a1f18; border-color: var(--accent); color: var(--text); }
@media (max-height: 560px) { .mode :is(.cmode, .pips), .tagline { display: none; } .mode.primary .pips { display: flex; } }
.ptable { --ca: .7; --cb: .6; --ov: 0px; padding-top: 2px; }
.pmain { background: radial-gradient(120% 90% at 50% 30%, #4a2d18 0%, #2a1a0f 60%, #1b110a 100%); }
.cw { display: block; position: relative; flex: none; width: calc(250px * var(--s)); height: calc(350px * var(--s)); }
.cs { display: block; position: absolute; left: 0; top: 0; width: 250px; height: 350px; transform: scale(var(--s)); transform-origin: 0 0; }
.cw .cs > .t-box:not(.cardback) { filter: drop-shadow(0 6px 8px rgba(0,0,0,.55)); }
.mat { position: relative; flex: none; display: flex; align-items: flex-start; gap: 10px; }
.stack { flex: none; }
.deck { position: relative; display: block; flex: none; width: calc(250px * var(--ca)); height: calc(350px * var(--ca)); border-radius: 12px; }
.deck::before, .deck::after { content: ""; position: absolute; inset: 0; border-radius: calc(12px * var(--ca)); background: #6e4829; border: 2px solid #a6753f; z-index: 0; }
.deck::before { transform: translate(5px, 6px); }
.deck::after { transform: translate(10px, 12px); background: #4b3019; }
.deck .cw { z-index: 1; }
.deck.live { outline: 4px solid var(--accent); outline-offset: 5px; animation: pulse 1.4s ease-in-out infinite; }
.deck:disabled { opacity: 1; }
.cardback { display: block; width: 250px; height: 350px; border-radius: 22px; border: 8px solid #e7b866; box-shadow: 0 6px 10px rgba(0,0,0,.5); }
.cardback.none { opacity: .25; }
.deck .cnt { position: absolute; z-index: 2; right: -12px; top: -12px; min-width: 38px; height: 38px; padding: 0 8px; border-radius: 99px; background: #1d1712; border: 3px solid #e7b866; color: #fff; font-weight: 900; font-size: 18px; display: flex; align-items: center; justify-content: center; }
.dieb { margin: 0 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; filter: drop-shadow(0 5px 0 rgba(0,0,0,.45)); }
.dugz { flex: none; }
.slot { width: calc(250px * var(--ca)); height: calc(350px * var(--ca)); border-radius: calc(22px * var(--ca)); border: 3px dashed rgba(255,255,255,.16); background: rgba(0,0,0,.16); display: flex; align-items: center; justify-content: center; position: relative; }
.slot .mcard { position: absolute; inset: -3px; display: block; }
.hint { display: flex; gap: 6px; align-items: center; }
.pile { border-radius: 14px; border: 3px dashed rgba(255,255,255,.16); background: rgba(0,0,0,.16); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 6px; color: var(--dim); font-weight: 800; font-size: 13px; text-align: center; min-width: 0; }
.pile.discard { flex: none; border-style: dashed; padding: 8px 6px; }
.pile.discard .cw { min-height: 24px; }
.pile.bankp { flex: 1; }
.pile.live { border-color: var(--accent); animation: pulse 1.4s ease-in-out infinite; color: #fff; }
.tableau { flex: 1; min-height: 0; display: flex; justify-content: center; }
.tcard { display: block; flex: none; border-radius: 12px; transition: transform .12s; }
.tableau > * + .tcard { margin-left: var(--ov); }
.tcard.off::before { content: ""; position: absolute; inset: 0; z-index: 6; border-radius: 12px; background: rgba(24,14,8,.4); pointer-events: none; }
.tcard.done { opacity: .8; transform: rotate(90deg) scale(.8); margin: 0 calc(var(--cb) * 15px); }
.tcard.elig { outline: 4px solid var(--accent); outline-offset: 3px; transform: translateY(-8px); }
.tcard.pick { outline: 4px solid var(--accent); outline-offset: 3px; }
.tcard.elig::after, .tcard.pick::after { content: ""; position: absolute; inset: -7px; border-radius: 16px; box-shadow: 0 0 0 3px rgba(255,177,59,.55); opacity: 0; pointer-events: none; animation: ringpulse 1.2s ease-in-out infinite; }
@keyframes ringpulse { 50% { opacity: 1; } }
.tcard .tg { position: absolute; left: 6px; bottom: 6px; z-index: 3; font-size: 12px; font-weight: 800; background: #1d1712; color: #fff; border-radius: 6px; padding: 2px 7px; }
.tsep { flex: none; width: 22px; }
.pbar { gap: 12px; }
.pbar .lb { flex: 1; min-width: 0; padding: 3px 8px 4px; }
.pbar .lbhead { font-size: 12px; padding: 0 1px 2px; flex-wrap: nowrap; white-space: nowrap; overflow: hidden; gap: 8px; }
.pbar .lbhead > .lbl { overflow: hidden; text-overflow: ellipsis; }
.pbar .lbcells { gap: 2px; }
.pbar .lbc { min-height: 34px; border-radius: 6px; padding: 1px 0; }
.pbar .lbc .ln { font-size: 13px; line-height: 1; font-weight: 800; }
.pbar .lbc .lm { min-height: 14px; }
.pbar .mk { width: 14px; height: 14px; font-size: 9px; }
.pbar .crownmk { font-size: 14px; }
.kitbar :is(b, .b), .kitbar .count { font-weight: 900; }
.kitbar .count { color: var(--accent); }
.panel.prep { position: relative; }
.panel.prep .foot { justify-content: flex-end; }
.panel.prep .foot .btn { min-width: 220px; min-height: 60px; font-size: 22px; }
.panel.prep .scroll { display: flex; flex-direction: column; justify-content: center; gap: 12px; }
.tear { position: absolute; inset: 0; z-index: 6; pointer-events: none; display: flex; align-items: center; justify-content: center; }
@keyframes dealin { 0% { transform: translate(var(--dx), 20px) scale(.2) rotate(-8deg); opacity: 0; } 70% { opacity: 1; } 100% { transform: none; opacity: 1; } }
.t-root { --top: calc(max(env(safe-area-inset-top, 0px), 24px) + 8px); }
.play.scaled { --top: calc(max(env(safe-area-inset-top, 0px) / var(--k, 1), 4px) + 6px); }
.play { padding-top: 0; }
.home { padding-top: var(--top); }
.gmenu { top: calc(var(--top) + 64px); }
.panel { padding-top: var(--top); }
.panel.setup { padding-top: var(--top); }
.logo { line-height: 1.02; }
.logo .l1 { padding-bottom: .05em; }
.logo .l2 { margin-top: -.06em; line-height: 1.02; }
.mode { align-items: center; justify-content: center; text-align: center; }
.mode :is(b, .b) { font-size: 26px; }
.hero2 .htrack { position: absolute; left: 23px; top: 10px; display: flex; gap: 3px; }
.hero2 .hc { font-style: normal; width: 44px; height: 42px; border-radius: 8px; background: #fffaf0; color: #1d1712; font-weight: 800; font-size: 18px; display: flex; align-items: center; justify-content: center; border: 3px solid #e8344e; opacity: .5; transition: background .25s, opacity .25s; }
.hero2 .hc.lit { opacity: 1; background: #f9d6dc; }
.hero2 .hc.now { opacity: 1; background: #e8344e; color: #fff; font-size: 22px; box-shadow: 0 0 14px rgba(232,52,78,.8); }
.hero2 .hdeck { position: absolute; left: 40px; top: 120px; width: 200px; height: 280px; }
.hero2 .hlayers > .t-box { position: absolute; left: 0; top: 0; width: 200px; height: 280px; border-radius: 12px; background: #6e4829; border: 2px solid #a6753f; box-shadow: 0 2px 3px rgba(0,0,0,.35); }
.hero2 .hdeck .cardback { position: absolute; left: 0; top: 0; transform: scale(.8); transform-origin: 0 0; z-index: 1; }
.hero2 .hcnt { position: absolute; z-index: 2; right: -14px; top: -14px; min-width: 38px; height: 38px; padding: 0 8px; border-radius: 99px; background: #1d1712; border: 3px solid #e7b866; color: #fff; font-weight: 900; font-size: 18px; display: flex; align-items: center; justify-content: center; }
.hero2 .hslot { position: absolute; left: 310px; top: 120px; width: 200px; height: 280px; border-radius: 18px; border: 3px dashed rgba(255,255,255,.22); background: rgba(0,0,0,.16); }
.hero2 .hslot > .t-box { display: block; }
.hero2 .hbank { position: absolute; left: 40px; top: 450px; width: 470px; height: 74px; border-radius: 16px; border: 3px solid #2b6f9c; background: rgba(43,111,156,.16); display: flex; align-items: center; justify-content: center; gap: 10px; font-weight: 900; font-size: 40px; color: #fff; }
.hero2 .hbank .ic { width: 42px; height: 42px; }
.hero2 .hbank .sm { font-size: 18px; color: var(--dim); font-weight: 800; letter-spacing: .08em; text-transform: uppercase; margin-left: 8px; }
.hero2 .hgems.bump { animation: bump .35s ease-out; display: inline-block; }
.hero2 .hbanner { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; opacity: 0; pointer-events: none; z-index: 5; background: radial-gradient(ellipse 48% 34% at 50% 48%, rgba(14,8,5,.82), rgba(14,8,5,.5) 65%, rgba(14,8,5,0) 100%); }
.hero2 .hbanner > .t-box { display: block; padding: 10px 40px 14px; border-radius: 26px; background: #1a0f09; border: 5px solid currentColor; font-size: 92px; font-weight: 900; letter-spacing: -2px; line-height: 1; box-shadow: 0 10px 0 rgba(0,0,0,.5), 0 0 40px currentColor; }
.hero2 .hbanner .ic { width: .8em; height: .8em; vertical-align: -.1em; }
.hero2 .hbanner.show { animation: hbin .5s cubic-bezier(.2,.8,.3,1) both; }
.hero2 .hbanner.boom { color: #ff6a56; }
.hero2 .hbanner.bank { color: #ffd54a; }
.hero2 .hbanner.bank > .t-box { font-size: 78px; }
@keyframes hbin { 0% { opacity: 0; } 100% { opacity: 1; } }
.hero2 .hbanner.show > .t-box { animation: boomin .5s cubic-bezier(.2,.8,.3,1) both; }
.hero2 .hdmg { position: absolute; left: 0; top: 0; z-index: 6; display: inline-flex; align-items: center; gap: 6px; padding: 6px 18px 6px 10px; border-radius: 99px; background: #cf2f2f; color: #fff; border: 4px solid #fff; font-weight: 900; font-size: 46px; line-height: 1; box-shadow: 0 6px 0 rgba(0,0,0,.45), 0 0 26px rgba(255,70,50,.9); pointer-events: none; opacity: 0; }
.hero2 .hdmg .ic { width: 44px; height: 44px; }
.hero2 .htrack.hurt { animation: hurt .5s ease-out; }
@keyframes hurt { 0% { transform: translateX(0); } 15% { transform: translateX(-10px); } 35% { transform: translateX(9px); } 55% { transform: translateX(-6px); } 75% { transform: translateX(3px); } 100% { transform: none; } }
.shead { display: flex; align-items: center; gap: 14px; padding: 4px 0 8px; flex: none; }
.shead .h2 { margin: 0; font-size: 28px; }
.shead .back { min-height: 44px; padding: 8px 16px; font-size: 16px; font-weight: 800; }
.slist { display: flex; flex-direction: column; gap: 10px; max-width: 720px; margin: 8px auto 0; }
.srow { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 18px; border-radius: 16px; background: var(--panel); border: 2px solid var(--line); }
.srow .stext { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.srow .stext :is(b, .b) { font-size: 20px; }
.srow .stext > .t-box:not(.b) { font-size: 14px; color: var(--dim); }
.srow .btn { flex: none; min-width: 150px; }

.how { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; max-width: 1000px; margin: 8px auto; }
@media (max-aspect-ratio: 1/1) { .how { grid-template-columns: 1fr; } }
.hcard { background: var(--panel); border: 2px solid var(--line); border-radius: 16px; padding: 12px 14px 16px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
.hcard :is(b, .b) { font-size: 21px; }
.hcard .para { margin: 0; font-size: 16px; line-height: 1.35; color: var(--text); }
.hpic { height: 160px; display: flex; align-items: center; justify-content: center; gap: 10px; }
.hmini.glow { filter: drop-shadow(0 0 8px var(--accent)); outline: 3px solid var(--accent); outline-offset: 2px; border-radius: 8px; }
.hmini .cardback { border-width: 8px; }
.harrow { font-size: 34px; color: var(--dim); font-weight: 900; }
.hdie { width: 70px; height: 70px; }
.hbankpic, .hsafe { display: inline-flex; align-items: center; gap: 6px; font-weight: 900; font-size: 30px; padding: 10px 16px; border-radius: 14px; border: 3px solid #2b6f9c; background: rgba(43,111,156,.16); }
.hbankpic .ic { width: 32px; height: 32px; }
.hsafe { border-color: var(--good); color: var(--good); }
.helppanel { position: absolute; inset: 0; z-index: 15; background: var(--bg); display: flex; flex-direction: column; padding: var(--top) 20px 10px; }
.hline { max-width: 1000px; margin: 14px auto 6px; font-size: 18px; text-align: center; }
.hline .ic { width: 1.1em; height: 1.1em; vertical-align: -.2em; }
.slot.stacked::before, .slot.stacked::after { content: ""; position: absolute; inset: 0; border-radius: calc(22px * var(--ca)); background: #e9dfc9; border: 2px solid rgba(0,0,0,.35); z-index: -1; }
.slot.stacked::before { transform: translate(5px, 6px); }
.slot.stacked::after { transform: translate(10px, 12px); background: #cbbf9f; z-index: -2; }
.slot.stacked { isolation: isolate; border-style: solid; border-color: transparent; background: transparent; }
.tableau { align-items: center; }
.pbar.slim { position: absolute; z-index: 12; top: calc(var(--top) + 10px); right: max(10px, env(safe-area-inset-right)); padding: 0; }
.pbar .pgrow { flex: 1; }
.tcard.arrive { animation: arrive .5s cubic-bezier(.2,.8,.3,1) backwards; }
@keyframes arrive { 0% { transform: translateY(170px) scale(.5); opacity: 0; } 100% { transform: none; opacity: 1; } }
.dieb { height: auto; aspect-ratio: 1; }
.dieb .d10 { width: 100%; height: 100%; }
.calc { font-size: 26px; font-weight: 800; color: var(--dim); text-align: center; }
.calc :is(b, .b) { display: inline; font-size: 44px; color: #fff; }
.hint { flex-direction: row; flex-wrap: wrap; justify-content: center; font-size: 15px; font-weight: 800; color: var(--accent); }
.dieb.live { position: relative; filter: drop-shadow(0 0 20px rgba(255,177,59,.85)) drop-shadow(0 6px 0 rgba(0,0,0,.45)); }
.dieb.live::after { content: ""; position: absolute; inset: -4px; border-radius: 24px; box-shadow: 0 0 34px 10px rgba(255,200,90,.95); opacity: 0; pointer-events: none; animation: ringpulse 1.3s ease-in-out infinite; }
.dieb.live .d10 { animation: dbounce 1.3s ease-in-out infinite; }
@keyframes glowpulse { 0%, 100% { filter: drop-shadow(0 0 14px rgba(255,177,59,.7)) drop-shadow(0 6px 0 rgba(0,0,0,.45)); } 50% { filter: drop-shadow(0 0 34px rgba(255,200,90,1)) drop-shadow(0 6px 0 rgba(0,0,0,.45)); } }
@keyframes dbounce { 0%, 100% { transform: translateY(0) rotate(0); } 25% { transform: translateY(-8px) rotate(-4deg); } 55% { transform: translateY(0) rotate(3deg); } }
.pile.bankp { height: 100%; }
.dicez { flex: 1; min-width: 0; align-self: stretch; display: flex; align-items: center; justify-content: center; }
.action { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; width: 100%; }
.aprompt { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px 12px; font-size: 21px; font-weight: 800; color: var(--text); text-align: center; line-height: 1.25; }
.astack { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.takedmg { min-height: 64px; padding: 10px 22px; border-radius: 18px; background: linear-gradient(180deg, #ff8a4a, #e0481c); border: 3px solid #ffd2b0; color: #fff; font-size: 24px; font-weight: 900; box-shadow: 0 6px 0 #7a2a0c, 0 12px 20px rgba(0,0,0,.4); position: relative; }
.takedmg::after { content: ""; position: absolute; inset: -5px; border-radius: 22px; box-shadow: 0 0 0 4px rgba(255,177,59,.6); opacity: 0; pointer-events: none; animation: ringpulse 1.4s ease-in-out infinite; }
.takedmg.sure::after { display: none; }
.takedmg .ic { display: inline-block; width: 1.15em; height: 1.15em; vertical-align: -.2em; }
.takedmg.lethal { background: linear-gradient(180deg, #ff5b4a, #b81d12); border-color: #fff; }
.takedmg:active { transform: translateY(3px); box-shadow: 0 2px 0 #7a2a0c; }
.dieb { width: clamp(96px, calc(350px * var(--ca) * .5), 170px); }
.deck:disabled, .pile:disabled { opacity: .38; filter: saturate(.5); }
.stamp { position: absolute; left: 50%; top: 40%; z-index: 5; transform: translate(-50%, -50%) rotate(-14deg); padding: 4px 16px; border: 5px solid currentColor; border-radius: 10px; font-size: 32px; font-weight: 900; letter-spacing: .06em; text-transform: uppercase; background: rgba(255,255,255,.9); box-shadow: 0 6px 0 rgba(0,0,0,.35); animation: stampin .35s cubic-bezier(.2,.8,.3,1) both; pointer-events: none; }
.noeffect { position: absolute; left: 50%; bottom: calc(100% + 5px); z-index: 5; transform: translateX(-50%); padding: 4px 12px; border-radius: 9px; background: #1d1712; color: #ffc83d; font-size: 14px; font-weight: 800; white-space: nowrap; pointer-events: none; animation: noeffin .25s .55s both; }          /* the card just dug did nothing (why is said beside it) */
@keyframes noeffin { from { opacity: 0; } to { opacity: 1; } }
.stamp.survived { color: #168a4a; }
.stamp.defeated { color: #7a3fb8; }
@keyframes stampin { 0% { transform: translate(-50%, -50%) rotate(-14deg) scale(2.2); opacity: 0; } 70% { transform: translate(-50%, -50%) rotate(-14deg) scale(.94); opacity: 1; } 100% { transform: translate(-50%, -50%) rotate(-14deg) scale(1); opacity: 1; } }
.aprompt .useall { min-height: 52px; padding: 8px 22px; border-radius: 16px; border: 3px solid #e9d4ff; background: linear-gradient(180deg, #a15be0, #6d2fb0); color: #fff; font-size: 20px; font-weight: 900; box-shadow: 0 5px 0 #3b1766, 0 10px 18px rgba(0,0,0,.4); }
.aprompt .useall:active { transform: translateY(3px); box-shadow: 0 2px 0 #3b1766; }
.dieb { position: relative; }
.rerollbtn { display: inline-flex; align-items: center; gap: 10px; min-height: 52px; padding: 6px 18px; border-radius: 16px; border: 3px solid #bff0d3; background: linear-gradient(180deg, #3cc97a, #1c8a4d); color: #fff; font-size: 20px; font-weight: 900; box-shadow: 0 5px 0 #0b4727, 0 10px 18px rgba(0,0,0,.4); }
.rerollbtn .ic { width: 28px; height: 28px; }
.rerollbtn .sm { font-size: 13px; font-weight: 800; opacity: .85; }
.rerollbtn:active { transform: translateY(3px); box-shadow: 0 2px 0 #0b4727; }
.flipcard { display: block; position: relative; flex: none; }
.t-sides > .t-leaves > .t-side.back > .cardback { width: 100%; height: 100%; border-radius: 12px; transform: none; }
.flipcard { animation: dealin .5s cubic-bezier(.2,.8,.3,1) calc(.9s + var(--i) * .15s) backwards; }
@keyframes ghostaway { 0% { transform: none; opacity: 1; } 100% { transform: translateY(160px) rotate(10deg) scale(.6); opacity: 0; } }
@keyframes keptmove { 0% { transform: translateX(calc(var(--gx, 0px) * 0)); } 100% { transform: none; } }
.pmain { position: relative; border-radius: 22px; border: 12px solid #7a4d28; border-image: none; background-color: #46301f; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 .86 0 0 0 0 .66 0 0 0 .16 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"), radial-gradient(120% 95% at 50% 30%, rgba(255,214,160,.12) 0%, rgba(0,0,0,0) 55%, rgba(0,0,0,.5) 100%); box-shadow: 0 0 0 3px #2b180a, inset 0 0 0 3px #2b180a, inset 0 0 60px rgba(0,0,0,.7), 0 16px 30px rgba(0,0,0,.6); }
.pmain::before { content: ""; position: absolute; border: 2px dashed rgba(255,226,170,.22); border-radius: 14px; pointer-events: none; }
.drill { position: relative; border: 4px solid #6b4a27; border-radius: 16px; color: #3a2a18; background-color: #cdb58a; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .25 0 0 0 0 .15 0 0 0 0 .05 0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"), linear-gradient(135deg, rgba(255,255,255,.28), rgba(0,0,0,.1)); box-shadow: 0 8px 0 #3f2a14, 0 16px 24px rgba(0,0,0,.55), inset 0 0 0 3px rgba(255,255,255,.28); }
.drill::after { content: ""; position: absolute; inset: 5px; border: 2px solid rgba(90,60,28,.45); border-radius: 11px; pointer-events: none; }
.tlab svg { filter: drop-shadow(0 1px 0 rgba(255,255,255,.4)); }
.track { border: 0; padding: 0; gap: 4px; width: calc(var(--col) * var(--n) + 4px * (var(--n) - 1)); }
.track.live { animation: none; outline: 3px solid #1c8a4d; outline-offset: 4px; border-radius: 12px; }
.tc { height: 44px; border-radius: 10px; border: 2px solid #8a6c3c; background: #ead9b7; color: #4a3520; opacity: 1; font-family: var(--font); font-weight: 800; font-size: 20px; box-shadow: inset 0 3px 6px rgba(70,42,12,.45), 0 1px 0 rgba(255,255,255,.55); position: relative; }
.tc :is(b, .b) { font-weight: inherit; }
.tc.lit { background: #ead9b7; opacity: 1; }
.tc:not(.lit):not(.now) { opacity: 1; background: #ead9b7; }
.tc.now { background: #ead9b7; border-color: #8a6c3c; font-size: inherit; text-shadow: none; opacity: 1; }
.tc.now :is(b, .b) { position: absolute; left: 50%; top: 50%; width: 46px; height: 46px; margin: -26px 0 0 -23px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 900; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.6); background: radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--tc) 55%, #fff), var(--tc) 58%, color-mix(in srgb, var(--tc) 55%, #000)); border: 3px solid color-mix(in srgb, var(--tc) 60%, #000); box-shadow: 0 6px 0 color-mix(in srgb, var(--tc) 45%, #000), 0 10px 12px rgba(0,0,0,.5); }
.mpile .h4 { color: #5a4426; }
.mset .lad > .t-box { background: #ead9b7; color: #7a1d1d; border: 2px solid #8a6c3c; box-shadow: inset 0 2px 4px rgba(70,42,12,.4); font-family: var(--font); }
.mset .lad > .t-box.next { position: relative; background: radial-gradient(circle at 34% 28%, #ff8a7a, #cf2f2f 60%, #8c1414); color: #fff; border-color: #6b0f0f; box-shadow: 0 4px 0 #5e0b0b, 0 8px 10px rgba(0,0,0,.45); transform: translateY(-3px); }
.mset .lad > .t-box.met { background: #bda57a; color: #6a5636; border-color: #8a6c3c; box-shadow: inset 0 2px 4px rgba(70,42,12,.4); text-decoration: line-through; opacity: .85; }
.pbar .lb { color: #3a2a18; border: 3px solid #6b4a27; border-radius: 10px; background-color: #cdb58a; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .25 0 0 0 0 .15 0 0 0 0 .05 0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"), linear-gradient(135deg, rgba(255,255,255,.28), rgba(0,0,0,.1)); box-shadow: 0 5px 0 #3f2a14, 0 10px 14px rgba(0,0,0,.5); }
.pbar .lbhead { color: #4a3520; font-weight: 800; }
.pbar .lbc { background: #ead9b7; border: 2px solid #8a6c3c; color: #4a3520; box-shadow: inset 0 2px 4px rgba(70,42,12,.4); }
.pbar .lbc.free { background: #f0d68e; }
.pbar .lbc.here { border-color: #1d1712; box-shadow: 0 0 0 2px #fff, inset 0 2px 4px rgba(70,42,12,.4); background: #fff3d4; color: #1d1712; }
.pbar .mk { box-shadow: 0 2px 0 rgba(0,0,0,.45), 0 4px 5px rgba(0,0,0,.35); background-image: radial-gradient(circle at 34% 28%, rgba(255,255,255,.55), rgba(255,255,255,0) 60%); }
.pbar .mk.pledge { background-color: transparent; }
.pbar .crownmk { color: #8a6a10; text-shadow: 0 1px 0 rgba(255,255,255,.5); }
.pbar .crownmk.mine { color: #c98a00; text-shadow: 0 0 8px rgba(255,190,60,.8); }
.pile.bankp { position: relative; overflow: hidden; background: linear-gradient(180deg, #5a3a1d, #3a2310); border: 4px solid #8a5a2c; box-shadow: inset 0 6px 14px rgba(0,0,0,.6), 0 4px 0 #24140a; }
.pile.bankp .gemline, .pile.bankp .gemline { position: relative; z-index: 1; }
.eq .t { font: inherit; color: inherit; cursor: pointer; touch-action: manipulation; }
.eq .t.asked { box-shadow: 0 0 0 3px var(--accent); }
.tnote { margin: 0; min-height: 56px; max-width: 420px; text-align: center; font-size: 22px; font-weight: 800; line-height: 1.25; color: var(--text); }
.tallytop { position: absolute; top: max(16px, env(safe-area-inset-top)); left: 0; right: 0; margin: 0; text-align: center; pointer-events: none; z-index: 2; }
.tallyrow { display: flex; align-items: center; justify-content: center; gap: 56px; width: 100%; }
.tallymain { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; min-width: 330px; min-height: 360px; }
.pop { animation: popin .45s cubic-bezier(.2,.8,.3,1) backwards; }
@keyframes popin { 0% { transform: scale(.4); opacity: 0; } 70% { transform: scale(1.12); opacity: 1; } 100% { transform: none; } }
.gchart { position: relative; width: 380px; height: min(calc(var(--vh, 1vh) * 58), 520px); flex: none; }
.gtube { position: absolute; left: 70px; top: 0; bottom: 0; width: 34px; border-radius: 17px; background: #1b110a; border: 4px solid #6b4a27; box-shadow: inset 0 4px 10px rgba(0,0,0,.7); overflow: hidden; }
.gfill { position: absolute; left: 0; right: 0; bottom: 0; height: var(--lv); background: linear-gradient(180deg, #ffe08a, #ff9a2b 45%, #e5481c); transition: height 1.3s cubic-bezier(.3,.8,.3,1); box-shadow: 0 0 18px rgba(255,160,50,.8); }
.gbubble { position: absolute; left: 112px; bottom: calc(var(--lv) - 22px); height: 44px; padding: 0 14px; border-radius: 99px; background: #fffaf0; color: #1d1712; font-weight: 900; font-size: 24px; display: flex; align-items: center; gap: 4px; box-shadow: 0 4px 0 rgba(0,0,0,.4); transition: bottom 1.3s cubic-bezier(.3,.8,.3,1); z-index: 2; }
.gbubble .ic { width: 24px; height: 24px; }
.grow { position: absolute; left: 0; right: 0; height: 0; display: flex; align-items: center; }
.gat { position: absolute; left: 0; width: 56px; text-align: right; transform: translateY(-50%); font-size: 18px; font-weight: 800; color: var(--dim); }
.gtick { position: absolute; left: 62px; width: 148px; height: 3px; transform: translateY(-50%); background: #6b4a27; border-radius: 2px; }
.gname { position: absolute; left: 216px; transform: translateY(-50%); font-size: 18px; font-weight: 800; color: #8a7a64; white-space: nowrap; }
.gname :is(b, .b) { display: inline-block; min-width: 40px; }
.grow.reached .gname { color: var(--text); }
.grow.reached .gtick { background: var(--pc); }
.grow.reached .gat { color: var(--text); }
.grow.got .gname { color: #1c1410; background: var(--pc); padding: 4px 12px; border-radius: 99px; margin-left: -12px; animation: pulse 1.4s ease-in-out infinite; font-size: 20px; }
.pcard.deal { animation: dealin .45s cubic-bezier(.2,.8,.3,1) backwards; animation-delay: calc(.62s + var(--i) * .2s); }
.pcard .t-side.back > .cardback { width: 100%; height: 100%; border-radius: 12px; transform: none; border-width: 6px; }
.pcard.deal::after { content: ""; position: absolute; inset: -6px; border-radius: 16px; border: 4px solid var(--tc); opacity: 0; pointer-events: none; animation: glowring .8s ease-out both; animation-delay: calc(1.3s + var(--i) * .2s); }
@keyframes glowring { 0% { opacity: .95; transform: scale(.96); box-shadow: 0 0 0 0 var(--tc); } 100% { opacity: 0; transform: scale(1.06); box-shadow: 0 0 40px 10px var(--tc); } }
.tear .rays { position: absolute; left: 50%; top: 50%; width: 900px; height: 900px; margin: -450px 0 0 -450px; border-radius: 50%; background: repeating-conic-gradient(from 0deg, rgba(255,240,190,.55) 0 6deg, rgba(255,240,190,0) 6deg 18deg); -webkit-mask: radial-gradient(closest-side, #000 10%, transparent 78%); mask: radial-gradient(closest-side, #000 10%, transparent 78%); opacity: 0; animation: raysin 1.5s ease-out both; }
.tear .shock { position: absolute; left: 50%; top: 50%; width: 220px; height: 220px; margin: -110px 0 0 -110px; border-radius: 50%; border: 8px solid #fff3c4; opacity: 0; animation: shockin 1.2s ease-out .45s both; }
.tear .sparks > .t-box { position: absolute; left: 50%; top: 50%; font-style: normal; font-size: var(--s); color: #ffe9a0; text-shadow: 0 0 12px #ffb62e; opacity: 0; animation: sparkout 1.1s ease-out .5s both; }
@keyframes raysin { 0%, 25% { opacity: 0; transform: rotate(0) scale(.4); } 40% { opacity: 1; } 100% { opacity: 0; transform: rotate(40deg) scale(1.15); } }
@keyframes shockin { 0% { opacity: 1; transform: scale(.3); } 100% { opacity: 0; transform: scale(3.2); } }
@keyframes sparkout { 0% { opacity: 0; transform: translate(-50%, -50%) scale(.3); } 20% { opacity: 1; } 100% { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1.2) rotate(120deg); } }
.slot .mcard, .hero2 .hslot { perspective: 1400px; }
.draw { display: block; --mine: calc(-250px * var(--ca, .7) - 10px); }
.hero2 .draw { --mine: -270px; }
.landing { display: block; animation: shakeland .35s ease-out .5s both; }
@keyframes shakeland { 0% { transform: translate(0, -6px); } 30% { transform: translate(-6px, 0); } 55% { transform: translate(5px, 0); } 80% { transform: translate(-2px, 0); } 100% { transform: none; } }
.kitbar :is(b, .b), .kitbar .count { font-size: 42px; line-height: 1.1; }
.kslots { display: flex; justify-content: center; gap: 14px; margin: 6px 0 4px; }
.kslot { position: relative; flex: none; border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }
.kslot.empty { border: 3px dashed rgba(255,255,255,.28); background: rgba(255,255,255,.04); color: var(--dim); font-weight: 800; font-size: 16px; }
.kslot > .t-art > svg { width: 44px; height: 44px; opacity: .8; }
.kslot.t-over { outline: 4px solid var(--accent); outline-offset: 4px; background: rgba(255,177,59,.12); }
.kslot .pcard { margin: 0; }
.poolhead { text-align: center; color: var(--dim); font-weight: 800; letter-spacing: .1em; text-transform: uppercase; font-size: 14px; margin: 6px 0 2px; }
.cards.pool { gap: 12px; }
.pcard.tokit { touch-action: none; margin-bottom: 24px; }
.pcard.topick { touch-action: none; }
.kslot .kplus { font-size: 20px; font-weight: 800; color: var(--dim); text-transform: uppercase; letter-spacing: .1em; }
.kslot { margin-bottom: 0; }
.pcard .ctag { position: absolute; z-index: 3; left: 50%; bottom: -24px; transform: translateX(-50%); padding: 2px 10px; border-radius: 0 0 8px 8px; font-size: 13px; font-weight: 900; letter-spacing: .06em; text-transform: uppercase; background: #1d1712; color: #fff; white-space: nowrap; }
.pcard .ctag.new { background: var(--accent); color: #1c1410; }
.pcard .ctag.last { background: #2b6f9c; }
.sweep { position: absolute; inset: 0; z-index: 7; pointer-events: none; overflow: hidden; }
.sweepcard { position: absolute; left: 50%; top: 34%; width: 125px; height: 175px; display: block; }
@keyframes sweepaway { 0% { transform: translate(var(--sx), 0) scale(1) rotate(0); opacity: 1; } 100% { transform: translate(calc(-calc(var(--vw, 1vw) * 50) + 80px - 63px), calc(-calc(var(--vh, 1vh) * 34) + 10px)) scale(.28) rotate(-18deg); opacity: .1; } }
.under { position: absolute; left: 0; top: 0; display: block; z-index: 0; }
.draw { z-index: 1; }
.hero2 .hslot .cw { position: relative; left: 0; top: 0; }
.hero2 .hslot > .draw, .hero2 .hslot > .under, .hero2 .hslot > .landing { position: absolute; left: -3px; top: -3px; width: 200px; height: 280px; display: block; }
.hero2 .hslot .landing > .draw { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
.sweepcard { margin-left: 0; animation: flyaway .8s cubic-bezier(.5,0,.8,.4) both; animation-delay: calc(.05s + var(--i) * .07s); }
@keyframes flyaway { 0% { transform: none; opacity: 1; } 100% { transform: translate(var(--tx), var(--ty)) scale(.7) rotate(-14deg); opacity: 0; } }
.bigboard .steptitle { text-align: center; }
.bbwrap { max-width: 1020px; margin: 0 auto; padding: 14px 18px 16px; border: 4px solid #6b4a27; border-radius: 16px; background-color: #cdb58a; box-shadow: 0 8px 0 #3f2a14, 0 16px 24px rgba(0,0,0,.5); display: flex; flex-direction: column; gap: 10px; color: #3a2a18; }
.bn { font-weight: 800; font-size: 18px; color: #6b5636; font-family: var(--font); }
.bcrown { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 38px; font-weight: 400; color: #b58a00; background: rgba(240,214,142,.85); border-radius: 8px; }
.bcrown.held { color: #d99a00; text-shadow: 0 0 10px rgba(255,190,60,.8); }
.bdisc { width: 46px; height: 46px; border-radius: 50%; background: radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--pc) 55%, #fff), var(--pc) 58%, color-mix(in srgb, var(--pc) 55%, #000)); border: 3px solid color-mix(in srgb, var(--pc) 60%, #000); box-shadow: 0 6px 0 color-mix(in srgb, var(--pc) 45%, #000), 0 10px 12px rgba(0,0,0,.5); animation: discdrop .6s cubic-bezier(.3,.9,.3,1) var(--d) backwards; }
@keyframes discdrop { 0% { transform: translateY(-120px) scale(1.4); opacity: 0; } 70% { opacity: 1; } 100% { transform: none; } }
.eq .unseen { visibility: hidden; }
.eq .t.sum { min-width: 118px; }
.krow { display: flex; align-items: center; justify-content: center; gap: 30px; }
.kdef .sm { display: block; margin-top: 8px; font-size: 15px; font-weight: 600; line-height: 1.3; color: var(--dim); }
.kdef .sm .ic { width: 1.05em; height: 1.05em; vertical-align: -.2em; }
.kdef { margin: 0; max-width: 240px; font-size: 22px; font-weight: 800; line-height: 1.25; color: var(--text); }
.mode.waiting { opacity: .7; }
.cards.pool { position: relative; }
.cards.pool.closedpack { display: flex; align-items: center; justify-content: center; }
.cards.pool .tear { inset: 0; }
.tcard { position: relative; isolation: isolate; }
.tcard .underc { position: absolute; left: 0; top: 0; z-index: -1; transform: translate(-12px, calc(-40px - var(--k) * 14px)) rotate(-2deg); filter: brightness(.82) drop-shadow(0 3px 4px rgba(0,0,0,.5)); pointer-events: none; }
.tableau:has(.hasunder) { padding-top: 44px; }
.takedmg.sure { font-size: 20px; line-height: 1.2; background: linear-gradient(180deg, #ffd45e, #e8920f); border-color: #fff0b8; color: #2a1700; animation: none; }
.pack.ghostpack { visibility: hidden; pointer-events: none; }
.flypack { position: absolute; left: 50%; top: 50%; margin: -130px 0 0 -95px; z-index: 7; pointer-events: none; animation: packfly .48s cubic-bezier(.3,.7,.3,1) both; }
@keyframes packfly { 0% { transform: translate(var(--fx, 0), var(--fy, 0)); opacity: 1; } 92% { transform: none; opacity: 1; } 100% { transform: none; opacity: 0; } }
.pool.fly .tear .tpack, .pool.fly .tear .pk, .pool.fly .tear .tflash, .pool.fly .tear .rays, .pool.fly .tear .seam, .pool.fly .tear .beam { animation-delay: .46s; }
.pool.fly .tear .shreds > .t-box { animation-delay: .98s; }
.pool.fly .tear .shock { animation-delay: .91s; }
.pool.fly .tear .sparks > .t-box { animation-delay: .96s; }
.pool.fly .pcard.deal { --deal: 1.44s; animation-delay: calc(1.08s + var(--i) * .2s); }
.pool.fly .pcard.deal::after { animation-delay: calc(1.76s + var(--i) * .2s); }
.mnote-back { position: absolute; inset: 0; z-index: 30; display: flex; align-items: center; justify-content: center; background: rgba(10,6,3,.62); }
.mnote { width: min(560px, calc(calc(var(--vw, 1vw) * 100) - 48px)); padding: 26px 30px 24px; border-radius: 22px; background: linear-gradient(180deg, #3a2a1d, #2a1f18); border: 3px solid #e7b866; box-shadow: 0 18px 50px rgba(0,0,0,.6); text-align: center; }
.mnote .h3 { margin: 0 0 12px; font-size: 28px; font-weight: 900; color: #ffd45e; }
.mnote .para { margin: 0 0 20px; font-size: 21px; line-height: 1.35; color: var(--text); }
.mnote .para :is(b, .b) { color: #fff; }
.mnote .btn.bigok { min-width: 170px; min-height: 76px; padding: 0 30px; font-size: 28px; border-radius: 16px; }
.bigboard .foot { display: flex; justify-content: flex-end; gap: 14px; }
.bstack .bgrid { display: grid; gap: 5px; }
.bstack .bcol { display: flex; flex-direction: column; gap: 5px; }
.bstack .bhead { border-radius: 10px; background: #ead9b7; border: 2px solid #8a6c3c; display: flex; align-items: center; gap: 4px; font-family: var(--font); font-weight: 700; font-size: 22px; color: #5a3d17; position: relative; }
.bstack .bcol.free .bhead { background: #f0d68e; }
.bstack .blabels .bhead { background: transparent; border: 0; align-items: flex-end; justify-content: flex-start; padding: 6px 8px 0 0; text-align: right; }
.bstack .blabels .bhead .blab { font: 900 20px/1 system-ui, -apple-system, sans-serif; letter-spacing: .06em; text-transform: uppercase; color: #5a3d17; }
.bstack .blabels .bhead .sm { font: 800 12px/1.1 system-ui, -apple-system, sans-serif; letter-spacing: .04em; text-transform: uppercase; color: #7a5a2a; }
.bstack .bband { position: relative; }
.bstack .bandtext { position: absolute; left: 0; top: 2px; z-index: 3; white-space: nowrap; font: 900 13px/16px system-ui, -apple-system, sans-serif; letter-spacing: .08em; text-transform: uppercase; color: #5a3d17; }
.bstack .bband::after { content: ""; position: absolute; left: 0; right: 0; bottom: 3px; border-top: 2px dashed rgba(90,61,23,.45); }
.bstack .blabels .bband::after { display: none; }
.bfx { position: absolute; z-index: 60; pointer-events: none; display: flex; align-items: center; justify-content: center; }
.bfx.ghost { border-radius: 50%; animation: bghost .55s ease-in forwards; }
@keyframes bghost { 0% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(.2); } }
.bfx.boom > .t-box { position: absolute; left: 50%; top: 50%; border-radius: 50%; opacity: 0; }
.bfx.boom .sp { width: var(--s); height: var(--s); margin: calc(var(--s) / -2) 0 0 calc(var(--s) / -2); background: radial-gradient(circle, #fff 0, #ffd45e 45%, #ff6a1f 100%); animation: bpspark .75s ease-out forwards; }
.bfx.boom .core { width: 110px; height: 110px; margin: -55px 0 0 -55px; background: radial-gradient(circle, #fff 0, #ffe27a 30%, #ff7a1a 65%, rgba(255,60,20,0) 100%); animation: bcoreb .6s ease-out forwards; }
.bfx.boom .ring { width: 60px; height: 60px; margin: -30px 0 0 -30px; border: 5px solid #fff3c4; animation: bringb .7s ease-out forwards; }
.bfx.boom .flash { width: 260px; height: 260px; margin: -130px 0 0 -130px; background: radial-gradient(circle, rgba(255,255,255,.95), rgba(255,255,255,0) 70%); animation: bflash .35s ease-out forwards; }
@keyframes bpspark { 0% { opacity: 1; transform: translate(0, 0) scale(1); } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(.25); } }
@keyframes bcoreb { 0% { opacity: 1; transform: scale(.3); } 55% { opacity: 1; transform: scale(1.4); } 100% { opacity: 0; transform: scale(2); } }
@keyframes bringb { 0% { opacity: 1; transform: scale(.4); } 100% { opacity: 0; transform: scale(4.2); } }
.bgrid.bshake { animation: bshake .45s linear; }
@keyframes bshake { 0%, 100% { transform: none; } 15% { transform: translate(-6px, 3px); } 30% { transform: translate(5px, -4px); } 45% { transform: translate(-4px, -3px); } 60% { transform: translate(4px, 3px); } 80% { transform: translate(-2px, 1px); } }
.bstack .bboom { position: absolute; left: 50%; top: 50%; width: calc(92px * var(--bv, 1)); height: calc(92px * var(--bv, 1)); margin: calc(-46px * var(--bv, 1)) 0 0 calc(-46px * var(--bv, 1)); z-index: 6; pointer-events: none; background: radial-gradient(circle, rgba(255,240,170,.85) 0, rgba(255,150,30,.8) 40%, rgba(230,50,20,.75) 100%); clip-path: polygon(50% 0, 60% 22%, 82% 8%, 76% 32%, 100% 36%, 80% 52%, 98% 74%, 72% 70%, 70% 96%, 52% 78%, 34% 98%, 32% 72%, 4% 80%, 24% 54%, 0 36%, 26% 32%, 18% 6%, 40% 22%); }
@keyframes bboomf { 0% { transform: scale(.92) rotate(-4deg); opacity: .8; } 100% { transform: scale(1.08) rotate(4deg); opacity: .95; } }
.bstack .bdisc.blown { z-index: 8; position: relative; filter: saturate(1.15) brightness(.85); }
.bstack .bspot { border-radius: 10px; background: #ead9b7; border: 2px solid #8a6c3c; box-shadow: inset 0 3px 6px rgba(70,42,12,.45); display: flex; align-items: center; justify-content: center; }
.bstack .bcol.free .bspot { background: #f0d68e; }
.bstack .bspot.top { box-shadow: inset 0 3px 6px rgba(70,42,12,.45), 0 0 0 3px rgba(255,200,70,.55); }
.bstack .bspot.lab { background: transparent; border: 0; box-shadow: none; color: #5a3d17; font-weight: 800; font-size: 17px; justify-content: flex-end; padding-right: 8px; }
.bstack .bcrown { position: static; background: none; inset: auto; font-size: 28px; color: #b27d10; width: auto; }
.bstack .bdisc :is(b, .b) { color: #fff; font-weight: 900; text-shadow: 0 1px 2px rgba(0,0,0,.6); }
.bstack .bdisc { display: flex; align-items: center; justify-content: center; }
.revealpool { display: flex; justify-content: center; align-items: center; gap: 14px; }
.flipcard.still { animation: none; }
.cardback { background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 234 334' preserveAspectRatio='none'%3E%0A%3Cdefs%3E%0A%3ClinearGradient id='g' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%2394603a'/%3E%3Cstop offset='.2' stop-color='%2374492a'/%3E%3Cstop offset='.4' stop-color='%2355403a'/%3E%3Cstop offset='.64' stop-color='%2334303f'/%3E%3Cstop offset='1' stop-color='%2316111e'/%3E%3C/linearGradient%3E%0A%3CradialGradient id='w' cx='.5' cy='.5' r='.5'%3E%3Cstop offset='0' stop-color='%23ffd98a' stop-opacity='.7'/%3E%3Cstop offset='1' stop-color='%23ffd98a' stop-opacity='0'/%3E%3C/radialGradient%3E%0A%3ClinearGradient id='m' x1='0' y1='0' x2='1' y2='0'%3E%3Cstop offset='0' stop-color='%238d96a3'/%3E%3Cstop offset='.5' stop-color='%23e5ebf2'/%3E%3Cstop offset='1' stop-color='%2379828f'/%3E%3C/linearGradient%3E%0A%3CclipPath id='c'%3E%3Cpolygon points='91,134 143,134 117,214'/%3E%3C/clipPath%3E%0A%3C/defs%3E%0A%3Crect width='234' height='334' fill='url(%23g)'/%3E%0A%3Cg fill='none' stroke-linecap='round'%3E%0A%3Cpath d='M0 62 Q40 52 80 64 T160 60 T234 66' stroke='%23000' stroke-opacity='.28' stroke-width='3'/%3E%0A%3Cpath d='M0 66 Q40 56 80 68 T160 64 T234 70' stroke='%23ffd9a0' stroke-opacity='.12' stroke-width='2'/%3E%0A%3Cpath d='M0 116 Q50 106 100 120 T234 112' stroke='%23000' stroke-opacity='.3' stroke-width='3'/%3E%0A%3Cpath d='M0 120 Q50 110 100 124 T234 116' stroke='%23ffd9a0' stroke-opacity='.1' stroke-width='2'/%3E%0A%3Cpath d='M0 214 Q60 204 120 218 T234 210' stroke='%23000' stroke-opacity='.34' stroke-width='3'/%3E%0A%3Cpath d='M0 262 Q70 252 130 266 T234 258' stroke='%23000' stroke-opacity='.4' stroke-width='3'/%3E%0A%3Cpath d='M30 0 L26 24 L34 40 M196 20 L204 46 L196 70' stroke='%23000' stroke-opacity='.3' stroke-width='2'/%3E%0A%3C/g%3E%0A%3Cg%3E%0A%3Cellipse cx='30' cy='36' rx='9' ry='6' fill='%23b88a57'/%3E%3Cellipse cx='198' cy='30' rx='7' ry='5' fill='%23a07848'/%3E%3Cellipse cx='52' cy='92' rx='6' ry='4' fill='%238d6a45'/%3E%3Cellipse cx='190' cy='96' rx='10' ry='6' fill='%23a8845a'/%3E%0A%3Cellipse cx='24' cy='152' rx='8' ry='5' fill='%236d6460'/%3E%3Cellipse cx='206' cy='160' rx='9' ry='6' fill='%237a706c'/%3E%3Cellipse cx='40' cy='196' rx='6' ry='4' fill='%235c5552'/%3E%3Cellipse cx='196' cy='200' rx='7' ry='5' fill='%236a625f'/%3E%0A%3Cg transform='translate(30 232) rotate(-18)' fill='%23e8dcc0' opacity='.85'%3E%3Crect x='0' y='0' width='34' height='7' rx='3.5'/%3E%3Ccircle cx='0' cy='3.5' r='6'/%3E%3Ccircle cx='34' cy='3.5' r='6'/%3E%3C/g%3E%0A%3Cg transform='translate(178 80) rotate(24)' fill='%23e8dcc0' opacity='.7'%3E%3Crect x='0' y='0' width='26' height='6' rx='3'/%3E%3Ccircle cx='0' cy='3' r='5'/%3E%3Ccircle cx='26' cy='3' r='5'/%3E%3C/g%3E%0A%3C/g%3E%0A%3Ccircle cx='117' cy='168' r='96' fill='url(%23w)'/%3E%0A%3Ccircle cx='117' cy='168' r='66' fill='%231d1712' stroke='%23e7b866' stroke-width='5'/%3E%0A%3Ccircle cx='117' cy='168' r='58' fill='none' stroke='%23e7b866' stroke-opacity='.45' stroke-width='1.5' stroke-dasharray='3 5'/%3E%0A%3Crect x='108' y='104' width='18' height='30' rx='3' fill='url(%23m)'/%3E%3Crect x='102' y='128' width='30' height='8' rx='3' fill='%23c9a24a'/%3E%0A%3Cpolygon points='91,134 143,134 117,214' fill='url(%23m)'/%3E%0A%3Cg clip-path='url(%23c)' stroke='%234a525e' stroke-width='5'%3E%3Cpath d='M84 148 L150 136'/%3E%3Cpath d='M84 166 L150 154'/%3E%3Cpath d='M84 184 L150 172'/%3E%3Cpath d='M84 202 L150 190'/%3E%3C/g%3E%0A%3Cpolygon points='91,134 143,134 117,214' fill='none' stroke='%232a2f38' stroke-width='2' stroke-linejoin='round'/%3E%0A%3Cg fill='%23e7b866'%3E%3Cpolygon points='78,214 88,206 86,218'/%3E%3Cpolygon points='156,210 148,203 147,216'/%3E%3Cpolygon points='106,226 112,220 113,230'/%3E%3Cpolygon points='128,228 134,222 136,231'/%3E%3Ccircle cx='96' cy='228' r='2.5'/%3E%3Ccircle cx='142' cy='226' r='2.5'/%3E%3C/g%3E%0A%3Cg%3E%3Cpolygon points='14,334 20,290 32,300 38,334' fill='%238a4fe0'/%3E%3Cpolygon points='26,334 34,304 44,334' fill='%23b88aff'/%3E%3Cpolygon points='196,334 204,296 216,308 222,334' fill='%2326b5c9'/%3E%3Cpolygon points='208,334 214,310 226,334' fill='%237ee8f5'/%3E%3Cpolygon points='118,334 124,312 134,334' fill='%23e0a43a'/%3E%3C/g%3E%0A%3C/svg%3E") center / 100% 100% no-repeat, #2e2a38; border-color: #e7b866; }
.cardback::after { content: none; }
.fnote-back { position: absolute; inset: 0; z-index: 31; display: flex; align-items: center; justify-content: center; background: rgba(10,6,3,.78); }
.fnote { width: min(700px, calc(calc(var(--vw, 1vw) * 100) - 40px)); padding: 30px 34px 28px; border-radius: 26px; background: linear-gradient(180deg, #4a2a1d, #2a1712); border: 4px solid #ffb13b; box-shadow: 0 0 0 6px rgba(255,177,59,.18), 0 24px 70px rgba(0,0,0,.7); text-align: center; }
.fnote .fbig { font-size: 76px; line-height: 1; font-weight: 900; letter-spacing: .04em; color: #ffd45e; text-shadow: 0 4px 0 #8a3a0c, 0 10px 24px rgba(255,140,40,.5); }
.fnote .fwhere { margin: 10px 0 0; font-size: 24px; font-weight: 800; color: #fff; }
.fnote .frules { max-height: 0; overflow: hidden; transition: max-height .3s ease; text-align: left; }
.fnote .frules.open { max-height: 520px; margin-top: 14px; }
.fnote .frules .ul { margin: 8px 0 0; padding: 0 0 0 26px; font-size: 19px; line-height: 1.35; color: var(--text); }
.fnote .frules .li { margin: 6px 0; }
.fnote .fbtns { display: flex; gap: 14px; justify-content: center; margin-top: 22px; }
.piles { display: flex; flex-direction: column; align-items: flex-end; }
.piles .rollbtn { margin: 0; align-self: flex-end; width: 104px; height: auto; gap: 0; }
.piles { gap: 8px; }
.piles .takedmg { width: fit-content; min-width: 150px; min-height: 60px; padding: 8px 20px; font-size: 26px; line-height: 1.15; align-self: flex-end; }
.piles .takedmg.sure { font-size: 16px; width: 210px; padding: 8px 12px; }
.bstack .bdisc { position: relative; }
.bstack .bdisc :is(b, .b) { font-size: 17px; letter-spacing: .02em; }
.bstack .bdisc .cjewel { position: absolute; left: 50%; top: -22px; transform: translateX(-50%); font-size: 30px; line-height: 1; color: #ffd13a; text-shadow: 0 2px 0 #8a5a00, 0 0 12px rgba(255,200,60,.9); animation: cjdrop .5s cubic-bezier(.3,1.4,.4,1) 1.2s backwards; }
@keyframes cjdrop { 0% { transform: translate(-50%, -40px) scale(.5); opacity: 0; } 100% { transform: translate(-50%, 0) scale(1); opacity: 1; } }
.foot .ownedbtn { margin-right: auto; min-width: 0; padding-left: 22px; padding-right: 22px; }
.ownedback { position: absolute; inset: 0; z-index: 32; display: flex; align-items: center; justify-content: center; background: rgba(10,6,3,.82); }
.ownedpanel { max-width: calc(calc(var(--vw, 1vw) * 100) - 24px); max-height: calc(calc(var(--vh, 1vh) * 100) - 24px); overflow: hidden; padding: 16px 18px 12px; border-radius: 22px; background: #241a14; border: 3px solid #e7b866; text-align: center; }
.ownedpanel .h3 { margin: 0 0 12px; font-size: 26px; font-weight: 900; color: #ffd45e; }
.ownedpanel .cards { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }
.ownedpanel .ocard { position: relative; display: block; flex: none; }
.stack { position: relative; }
.deckdie { position: absolute; z-index: 4; left: 0; top: 0; width: calc(250px * var(--ca)); height: calc(350px * var(--ca)); display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }
.deckdie .d10 { width: calc(250px * var(--ca) * .74); height: calc(250px * var(--ca) * .74); }
.deckdie .dieb { width: auto; height: auto; filter: none; }
.deck.rolling { opacity: 1; }
.deck.rolling .cw { opacity: .45; }
.action .astack .takedmg { width: fit-content; min-width: 150px; min-height: 60px; padding: 8px 20px; font-size: 26px; line-height: 1.15; }
.action .astack .takedmg.sure { font-size: 16px; width: 210px; padding: 8px 12px; }
.panel.prep #setupScroll, .panel.prep .scroll { overflow: hidden; overscroll-behavior: none; }
.kitbar + .kslots, .kitbar + .krow { margin-top: 20px; }
.enddone .endtitle { text-align: center; font-size: 58px; margin: 8px 0 18px; font-weight: 900; color: var(--text); }
.enddone .endtitle.won { color: #ffd45e; text-shadow: 0 4px 0 #8a3a0c, 0 10px 24px rgba(255,160,40,.5); }
.enddone .endtitle.won::before { content: "♛ "; }
.enddone .foot { justify-content: space-between; }
.dtabs { position: absolute; left: 12px; top: var(--top); z-index: 3; display: flex; gap: 6px; }
.dtab { min-width: 44px; min-height: 44px; padding: 6px 14px; border-radius: 12px; border: 2px solid #5c4128; background: rgba(60,36,18,.7); color: var(--dim); font-size: 20px; font-weight: 900; }
.dtab.on { background: #ffb13b; border-color: #fff0b8; color: #2a1700; }
.enddone .foot .endbtns { display: flex; gap: 12px; }
.ffbtn { margin-top: 6px; }
.zoom .zdyn { margin-top: 14px; padding: 10px 24px; border-radius: 99px; background: #2a1f18; border: 3px solid #ffb13b; font-size: 26px; font-weight: 800; color: var(--text); text-align: center; }
.zoom .zdyn :is(b, .b) { color: #ffd45e; }
.bstack .bhead { flex-direction: column; justify-content: flex-start; padding-top: 6px; overflow: visible; }
.bstack .bhead .bn { display: flex; align-items: center; gap: 2px; line-height: 1; }
.bstack .bhead .bn .bcrown { font-size: 26px; }
.bchips { position: absolute; left: 0; right: 0; bottom: 6px; }
.pchip { position: absolute; left: 50%; bottom: calc(var(--k, 0) * 11px); width: 46px; height: 46px; margin-left: -23px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-style: normal; background: radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--pc) 60%, #fff), var(--pc) 62%, color-mix(in srgb, var(--pc) 70%, #000)); border: 4px solid #e3b93b; box-shadow: 0 3px 0 rgba(60,35,5,.7), 0 5px 6px rgba(0,0,0,.35); color: #fff; }
.pchip::before { content: ""; position: absolute; inset: 3px; border-radius: 50%; border: 2px dashed rgba(255,255,255,.8); }
.pchip :is(b, .b) { position: relative; font: 900 12px/1 system-ui, -apple-system, sans-serif; text-shadow: 0 1px 2px rgba(0,0,0,.65); }
.pchip.me { box-shadow: 0 3px 0 rgba(60,35,5,.7), 0 0 0 3px rgba(255,255,255,.8), 0 5px 8px rgba(0,0,0,.4); }
.pchip.mini { position: relative; left: auto; bottom: auto; margin: 0; width: 22px; height: 22px; border-width: 3px; flex: none; box-shadow: 0 2px 0 rgba(60,35,5,.6); }
.pchip.mini::before { inset: 1px; border-width: 1px; }
.bstack .bdisc { width: 34px; height: 34px; border-width: 2px; box-shadow: 0 3px 0 color-mix(in srgb, var(--pc) 45%, #000), 0 5px 5px rgba(0,0,0,.3); animation: none; }
.bplayers { display: flex; justify-content: center; gap: 30px; font-weight: 900; flex-wrap: wrap; }
.bpl { display: inline-flex; align-items: center; gap: 9px; color: var(--pc); position: relative; }
.bpl :is(b, .b) { color: inherit; text-shadow: 0 2px 0 rgba(0,0,0,.45); position: relative; }
.bpl .cjewel { position: absolute; left: 0; right: 0; bottom: 100%; margin-bottom: -4px; text-align: center; font-size: 30px; line-height: 1; color: #ffd13a; text-shadow: 0 2px 0 #8a5a00, 0 0 12px rgba(255,200,60,.8); }
.bpl .cjewel.new { animation: crownpop .6s ease-out both; }
@keyframes crownpop { 0% { transform: translateY(-20px) scale(.4); opacity: 0; } 100% { transform: none; opacity: 1; } }
.bcap { text-align: center; font-size: 28px; font-weight: 800; margin: 22px 0 0; color: var(--text); min-height: 74px; }
.bigboard .scroll { overflow: hidden; overscroll-behavior: none; }
.lbfull { position: absolute; inset: 0; z-index: 35; background: radial-gradient(ellipse at 50% -10%, #3a2616, #1b130e 65%); padding: max(18px, env(safe-area-inset-top)) 16px 18px; display: flex; flex-direction: column; justify-content: center; overflow: hidden; }
.lbfull > * { width: 100%; max-width: 1020px; align-self: center; }
.lbfull .bcap { min-height: 0; }
.bigboard .steptitle { font-size: calc(42px * var(--bv, 1)); margin: calc(6px * var(--bv, 1)) 0 calc(10px * var(--bv, 1)); }
.bigboard .bbwrap { padding: calc(14px * var(--bv, 1)) 18px calc(16px * var(--bv, 1)); gap: calc(10px * var(--bv, 1)); }
.bstack .bhead { height: calc(118px * var(--bv, 1)); }
.bstack .bhead .bn { font-size: calc(22px * var(--bv, 1)); }
.bchips { height: calc(84px * var(--bv, 1)); }
.bstack .bspot { height: calc(64px * var(--bv, 1)); }
.bstack .bband { height: calc(20px * var(--bv, 1)); }
.bstack .bspot { position: relative; }
.bstack .bgem { position: absolute; left: 50%; bottom: calc(100% - 20px * var(--bv, 1)); width: calc(58px * var(--bv, 1)); height: calc(58px * var(--bv, 1)); margin-left: calc(-29px * var(--bv, 1)); z-index: 7; display: flex; align-items: center; justify-content: center; pointer-events: none; }
.bstack .bgem.bwin { font: 900 calc(54px * var(--bv, 1))/1 system-ui, -apple-system, sans-serif; color: #ffd45e; text-shadow: 0 0 calc(10px * var(--bv, 1)) rgba(255,200,60,.9), 0 3px 0 #7a4a00, 1px 1px 0 #7a4a00, -1px 1px 0 #7a4a00; }
.bstack .bgem svg { position: absolute; inset: 0; width: 100%; height: 100%; filter: drop-shadow(0 3px 2px rgba(0,0,0,.45)); }
.bstack .bgem :is(b, .b) { position: relative; margin-top: calc(3px * var(--bv, 1)); font: 900 calc(24px * var(--bv, 1))/1 system-ui, -apple-system, sans-serif; color: #fff; text-shadow: 0 1px 0 #0a3f66, 0 0 3px #0a3f66, 1px 1px 0 #0a3f66, -1px 1px 0 #0a3f66; }
@keyframes bgempop { 0% { opacity: 0; transform: translateY(10px) scale(.3); } 100% { opacity: 1; transform: none; } }
.bstack .bdisc.me :is(b, .b) { font-size: 11px; letter-spacing: 0; }
.bplayers { margin: calc(40px * var(--bv, 1)) 0 0; font-size: calc(24px * var(--bv, 1)); }
.bigboard .bcap { margin: calc(16px * var(--bv, 1)) 0 0; font-size: calc(28px * var(--bv, 1)); min-height: calc(74px * var(--bv, 1)); }
@keyframes bcapblink { 50% { opacity: .45; } }
.newbest { font-style: normal; font-size: 22px; font-weight: 900; padding: 3px 14px; margin-left: 6px; border-radius: 99px; background: linear-gradient(180deg, #ffe27a, #f0a81c); color: #3a2200; border: 2px solid #fff3c4; box-shadow: 0 3px 0 #8a5a00; animation: newbest .7s cubic-bezier(.3,1.6,.5,1) both; white-space: nowrap; display: inline-block; }
@keyframes newbest { 0% { transform: scale(.2) rotate(-12deg); opacity: 0; } 100% { transform: scale(1) rotate(-3deg); opacity: 1; } }
.pbar .mk.best { border: 2px solid #e3b93b; }
.mpile .h4 { font-size: 11px; line-height: 1; }
.mset .lad > .t-box { border-radius: 6px; }
.mset .lad { gap: 3px; }
.mnote .ic { width: 1.15em; height: 1.15em; vertical-align: -.22em; }
.over { position: absolute; inset: 0; z-index: 12; border-radius: 0; overflow: visible; background: rgba(14,8,4,.7); pointer-events: none; padding: 0 16px; gap: 0; display: grid; grid-template-rows: 1fr auto 1fr; justify-items: center; align-items: center; }
.over .obody { grid-row: 3; align-self: start; display: flex; flex-direction: column; align-items: center; gap: 12px; padding-top: 36px; }
.over .h2 { grid-row: 2; }
.over > * { pointer-events: auto; }
.over .confetti { pointer-events: none; z-index: 0; }
.over .h2 { position: relative; z-index: 1; width: min(900px, calc(var(--vw, 1vw) * 84)); margin: 0; padding: 12px 0 14px; font-size: 64px; line-height: 1; font-weight: 900; letter-spacing: .08em; text-transform: uppercase; color: #3d2200; background: linear-gradient(180deg, #fff0a8 0%, #ffd24a 22%, #f4a91c 62%, #cf7d0a 100%); border-top: 4px solid #fff7d0; border-bottom: 4px solid #8a5200; text-shadow: 0 2px 0 rgba(255,255,255,.6), 0 -1px 0 rgba(120,70,0,.4); box-shadow: 0 12px 0 rgba(0,0,0,.3), 0 22px 34px rgba(0,0,0,.55), inset 0 3px 0 rgba(255,255,255,.55), inset 0 -4px 0 rgba(150,85,0,.35); }
.over .h2::before, .over .h2::after { content: ""; position: absolute; top: 20px; width: 120px; height: 100%; z-index: -1; background: linear-gradient(180deg, #e0961a, #a85f06); border-top: 4px solid #f4c85a; border-bottom: 4px solid #6b3d00; }
.over .h2::before { left: -84px; clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 26% 50%); }
.over .h2::after { right: -84px; clip-path: polygon(0 0, 100% 0, 74% 50%, 100% 100%, 0 100%); }
.over.boom .h2 { border-top-color: #ffd0c4; border-bottom-color: #5a0a04; }
.over.boom .h2::before, .over.boom .h2::after { background: linear-gradient(180deg, #a81c10, #6e0d06); border-top-color: #e97a68; border-bottom-color: #3d0602; }
.over .big { position: relative; z-index: 1; font-size: 44px; line-height: 1.25; font-weight: 800; color: #fff3d6; text-shadow: 0 2px 6px rgba(0,0,0,.8); }
.over .note { position: relative; z-index: 1; }
.over .row2 .btn { min-height: 84px; min-width: 320px; font-size: 32px; padding: 16px 34px; border-radius: 22px; }
.over .row2 { position: relative; z-index: 1; }
.over.fx .h2 { animation: ribbonin .7s cubic-bezier(.2,.9,.3,1.1) both; }
@keyframes ribbonin { 0% { transform: scaleX(.15) translateY(-20px); opacity: 0; } 55% { transform: scaleX(1.06); opacity: 1; } 100% { transform: scaleX(1); } }
@media (max-height: 780px) { .over .h2 { font-size: 48px; padding: 8px 0 10px; } .over .h2::before, .over .h2::after { top: 14px; } .over .big { font-size: 30px; } .over .row2 .btn { min-height: 64px; font-size: 24px; min-width: 240px; } }
.mat { height: calc(350px * var(--ca) + 74px); }
.mat .piles { position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); width: auto; height: auto; margin: 0; z-index: 2; }
.mat .dicez { order: 3; flex: 1; align-self: flex-start; height: calc(350px * var(--ca)); justify-content: flex-end; }
.mat .action { align-items: flex-end; } .mat .action > .aprompt { align-self: center; }          /* (a short line stands in the middle, like a long one) */
.mat .astack, .mat .abtns { align-items: flex-end; justify-content: flex-end; }
.mat .pile.bankp, .mat .pile.bankp.live { width: 250px; min-height: 64px; padding: 6px 20px; flex-direction: row; gap: 14px; font-size: 30px; border-radius: 22px; }
.mat .pile.bankp .gemline { font-size: 30px; }
.mat .pile.bankp .gemline svg { width: 32px; height: 32px; }
@media (max-width: 520px) { .mat { height: auto; flex-wrap: wrap; row-gap: 6px; } .mat .dicez { order: 3; flex: 1 1 100%; align-self: auto; min-height: 120px; } .mat .piles { position: static; transform: none; order: 2; align-self: flex-end; } .mat .dicez { height: auto; } .mat .pile.bankp, .mat .pile.bankp.live { width: 92px; min-height: 80px; padding: 6px; font-size: 20px; border-radius: 16px; flex-direction: column; gap: 4px; } .mat .pile.bankp .gemline { font-size: 22px; } .mat .pile.bankp .gemline svg { width: 22px; height: 22px; } .mat .stack { margin-bottom: 36px; } }
.aprompt, .skipnote, .gnote, .bcap { text-wrap: balance; }
.bcap, .bigboard .bcap { max-width: 640px; margin-left: auto; margin-right: auto; }
.pilestrip { position: absolute; left: 0; top: calc(350px * var(--ca) + 16px); width: calc(250px * var(--ca)); height: 58px; border-radius: 10px; background: #2a1e15; border: 2px solid #6a4e34; color: var(--text); font-size: 15px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
.pilestrip:active { background: #3d2c1f; }
.mnote-back.top { z-index: 60; }
.lbtip { max-width: 440px; font-size: 20px; line-height: 1.4; text-align: center; }
.lbtip .para { margin: 0 0 8px; }
.lbtip .dim, .lbhelp .dim { color: var(--dim); font-size: 16px; }
.lbhelp { max-width: 560px; max-height: calc(var(--vh, 1vh) * 86); overflow-y: auto; text-align: left; }
.lbhelp .ul { margin: 6px 0 12px; padding-left: 20px; font-size: 18px; line-height: 1.35; }
.lbhelp .li { margin: 6px 0; }
.bigboard { position: relative; }
.lbhelpbtn { position: absolute; left: 16px; z-index: 3; min-height: 60px; min-width: 0; padding: 8px 20px; font-size: 18px; }
.whatbtn { display: inline-flex; align-items: center; min-height: 44px; margin-left: 8px; padding: 4px 16px; border-radius: 14px; font: inherit; font-size: 18px; font-weight: 800; color: var(--text); background: rgba(255,255,255,.1); border: 2px solid var(--accent); vertical-align: middle; }
.bgrid .bcol.t-button, .bgrid .bdisc.t-button, .bgrid .pchip.t-button, .bpl.t-button { cursor: pointer; }
.pilebox { min-width: 300px; }
.pilebox .prow { display: flex; justify-content: space-between; align-items: center; gap: 24px; font-size: 24px; font-weight: 800; padding: 6px 4px; border-bottom: 1px solid var(--line); }
.pilebox .prow :is(b, .b) { font-size: 34px; color: #ffd45e; }
.pilebox .prow .ic { width: 1em; height: 1em; vertical-align: -.15em; }
.dmarks { position: absolute; left: 6px; right: 6px; bottom: 8px; z-index: 6; display: flex; flex-wrap: wrap; gap: 4px; justify-content: center; pointer-events: none; }
.dmarks .mark { width: 30px; height: 30px; border-radius: 50%; background: #fffaf0; border: 3px solid #7a120a; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 0 rgba(0,0,0,.5); animation: markdrop .35s cubic-bezier(.3,1.5,.5,1) backwards; }
.dmarks .mark svg { width: 22px; height: 22px; }
.dmarks :is(b, .b) { font-size: 14px; color: #fff; text-shadow: 0 1px 2px #000; align-self: center; }
@keyframes markdrop { 0% { transform: translateY(-26px) scale(1.5); opacity: 0; } 100% { transform: none; opacity: 1; } }
.over.boom { background: radial-gradient(70% 70% at 50% 50%, rgba(120,24,10,.72), rgba(20,6,3,.9)); }
.over.boom .h2 { grid-row: 2; width: auto; padding: 0; background: none; border: 0; box-shadow: none; font-size: 128px; letter-spacing: .01em; color: #fff7d6; text-transform: none; z-index: 3; margin-top: -10px; text-shadow: 0 5px 0 #b3200c, 0 -3px 0 #b3200c, 4px 0 0 #b3200c, -4px 0 0 #b3200c, 4px 4px 0 #7a0a00, -4px 4px 0 #7a0a00, 0 12px 22px rgba(0,0,0,.6); transform-origin: 50% 55%; animation: boomslam .6s cubic-bezier(.2,1.7,.3,1) .1s both, boompulse .7s ease-in-out .8s infinite; }
.over.boom .h2::before, .over.boom .h2::after { display: none; }
.over.boom .obody { z-index: 3; padding-top: 150px; }
.over.boom .bx { position: absolute; inset: 0; z-index: 1; pointer-events: none; overflow: hidden; display: block; }
.over.boom .bx > .t-box { position: absolute; left: 50%; top: 50%; display: block; opacity: 0; }
.over.boom .bstar, .over.boom .bstar2 { opacity: 1; width: 640px; height: 400px; margin: -200px 0 0 -320px; z-index: 2; }
.over.boom .bstar { clip-path: polygon(50.0% 0.0%, 56.9% 19.8%, 71.7% 5.0%, 69.3% 25.8%, 89.1% 18.8%, 77.9% 36.5%, 98.7% 38.9%, 81.0% 50.0%, 98.7% 61.1%, 77.9% 63.5%, 89.1% 81.2%, 69.3% 74.2%, 71.7% 95.0%, 56.9% 80.2%, 50.0% 100.0%, 43.1% 80.2%, 28.3% 95.0%, 30.7% 74.2%, 10.9% 81.2%, 22.1% 63.5%, 1.3% 61.1%, 19.0% 50.0%, 1.3% 38.9%, 22.1% 36.5%, 10.9% 18.8%, 30.7% 25.8%, 28.3% 5.0%, 43.1% 19.8%); background: radial-gradient(circle at 50% 45%, #fff9c4 0, #ffd93a 38%, #ff9a1c 70%, #ec4a12 100%); animation: boomslam .5s cubic-bezier(.2,1.6,.3,1) both, boomspin 9s linear .5s infinite; }
.over.boom .bstar2 { clip-path: polygon(50.0% 0.0%, 57.6% 16.9%, 71.7% 5.0%, 71.2% 23.4%, 89.1% 18.8%, 80.6% 35.2%, 98.7% 38.9%, 84.0% 50.0%, 98.7% 61.1%, 80.6% 64.8%, 89.1% 81.2%, 71.2% 76.6%, 71.7% 95.0%, 57.6% 83.1%, 50.0% 100.0%, 42.4% 83.1%, 28.3% 95.0%, 28.8% 76.6%, 10.9% 81.2%, 19.4% 64.8%, 1.3% 61.1%, 16.0% 50.0%, 1.3% 38.9%, 19.4% 35.2%, 10.9% 18.8%, 28.8% 23.4%, 28.3% 5.0%, 42.4% 16.9%); width: 700px; height: 436px; margin: -218px 0 0 -350px; background: #a81c0a; z-index: 1; animation: boomslam .55s cubic-bezier(.2,1.6,.3,1) both, boomspin 9s linear .5s infinite reverse; }
.over.boom .bflash { width: 200vmax; height: 200vmax; margin: -100vmax 0 0 -100vmax; background: #fff; animation: bflash .5s ease-out both; }
.over.boom .bcore { width: 420px; height: 420px; margin: -210px 0 0 -210px; border-radius: 50%; background: radial-gradient(circle, #fff 0, #fff3a0 18%, #ffb52e 42%, #f2561a 66%, rgba(200,30,10,.0) 72%); animation: bcore .9s ease-out both; }
.over.boom .bray { width: 1400px; height: 1400px; margin: -700px 0 0 -700px; border-radius: 50%; background: repeating-conic-gradient(from 0deg, rgba(255,226,120,.75) 0 5deg, rgba(255,226,120,0) 5deg 15deg); -webkit-mask: radial-gradient(closest-side, #000 8%, transparent 70%); mask: radial-gradient(closest-side, #000 8%, transparent 70%); animation: bray 1.1s ease-out both; }
.over.boom .bring { width: 300px; height: 300px; margin: -150px 0 0 -150px; border-radius: 50%; border: 10px solid rgba(255,238,170,.95); box-shadow: 0 0 30px rgba(255,170,40,.8); animation: bring 1s cubic-bezier(.1,.7,.3,1) both; }
.over.boom .bring.r2 { animation-delay: .12s; border-color: rgba(255,170,60,.9); }
.over.boom .bring.r3 { animation-delay: .26s; border-color: rgba(255,90,40,.8); }
.over.boom .bspark { width: var(--s); height: calc(var(--s) * 3); margin: calc(var(--s) * -1.5) 0 0 calc(var(--s) * -.5); border-radius: 50% 50% 50% 50% / 80% 80% 20% 20%; background: linear-gradient(180deg, #fff, #ffd84a 45%, #ff7a1c); box-shadow: 0 0 10px 2px rgba(255,170,40,.9); animation: bspark 1.1s cubic-bezier(.1,.8,.3,1) var(--d) both; }
.over.boom .bdeb { width: var(--s); height: var(--s); margin: calc(var(--s) * -.5) 0 0 calc(var(--s) * -.5); background: linear-gradient(135deg, #5a463a, #2a1d16); clip-path: polygon(10% 0, 100% 30%, 70% 100%, 0 70%); animation: bdeb 1.5s cubic-bezier(.2,.7,.4,1) var(--d) both; }
.over.boom .bsmoke { width: var(--s); height: var(--s); margin: calc(var(--s) * -.5) 0 0 calc(var(--s) * -.5); border-radius: 50%; background: radial-gradient(circle, rgba(70,56,50,.85), rgba(40,30,26,.0) 70%); animation: bsmoke 2.2s ease-out var(--d) both; }
@keyframes boomslam { 0% { transform: scale(4) rotate(-12deg); opacity: 0; } 55% { transform: scale(.9) rotate(3deg); opacity: 1; } 100% { transform: scale(1) rotate(0); opacity: 1; } }
@keyframes boompulse { 50% { transform: scale(1.045); } }
@keyframes boomspin { to { rotate: 360deg; } }
@keyframes bflash { 0% { opacity: 1; } 100% { opacity: 0; } }
@keyframes bcore { 0% { transform: scale(.1); opacity: 1; } 35% { transform: scale(1.5); opacity: 1; } 100% { transform: scale(2.3); opacity: 0; } }
@keyframes bray { 0% { transform: scale(.2) rotate(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: scale(1.1) rotate(30deg); opacity: 0; } }
@keyframes bring { 0% { transform: scale(.2); opacity: 1; border-width: 24px; } 100% { transform: scale(6); opacity: 0; border-width: 2px; } }
@keyframes bspark { 0% { transform: translate(0, 0) rotate(var(--r)) scale(.4); opacity: 1; } 70% { opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) rotate(var(--r)) scale(1); opacity: 0; } }
@keyframes bdeb { 0% { transform: translate(0, 0) rotate(0); opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) rotate(var(--r)); opacity: 0; } }
@keyframes bsmoke { 0% { transform: translate(0, 0) scale(.2); opacity: .9; } 100% { transform: translate(var(--dx), var(--dy)) scale(1.6); opacity: 0; } }
@keyframes boomshake { 0%, 100% { transform: none; } 8% { transform: translate(-14px, 9px) rotate(-.6deg); } 16% { transform: translate(13px, -10px) rotate(.5deg); } 24% { transform: translate(-11px, -7px); } 32% { transform: translate(10px, 8px); } 42% { transform: translate(-7px, 5px); } 54% { transform: translate(6px, -4px); } 68% { transform: translate(-3px, 2px); } }
.ptable.shaking { animation: boomshake .75s linear both; }
.piles { width: auto; height: auto; align-self: flex-end; margin-left: 0; flex: none; }
.pile.bankp, .pile.bankp.live { flex: none; width: 210px; height: auto; min-height: 96px; padding: 10px 24px; flex-direction: row; gap: 14px; border-radius: 24px; border: 3px solid #fff0b8; color: #2a1700; font-size: 34px; font-weight: 900; letter-spacing: .02em; background: linear-gradient(180deg, #ffd45e, #e8920f); box-shadow: 0 8px 0 #8a4f06, 0 16px 24px rgba(0,0,0,.45), inset 0 2px 0 rgba(255,255,255,.55); overflow: visible; transition: transform .08s, box-shadow .08s; }
.pile.bankp .gemline { display: inline-flex; align-items: center; gap: 6px; font-size: 34px; color: inherit; }
.pile.bankp .gemline svg { width: 36px; height: 36px; }
.pile.bankp .bword { text-transform: uppercase; }
.pile.bankp:active:not(:disabled) { transform: translateY(5px); box-shadow: 0 3px 0 #8a4f06, 0 6px 12px rgba(0,0,0,.4), inset 0 2px 0 rgba(255,255,255,.4); }
.pile.bankp.live { animation: none; }
.pile.bankp:disabled, .pile.bankp.live:disabled { opacity: 1; filter: none; color: #cdbb8e; border-color: #8f7a4c; background: linear-gradient(180deg, #6f5d3a, #4d3f26); box-shadow: 0 5px 0 #2a2012, 0 10px 16px rgba(0,0,0,.35); }
.tc.spend { background: #ffe0b8; border-color: #e8731a; opacity: 1; box-shadow: 0 0 0 3px rgba(232,115,26,.45); }
.gritplan { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; }
.gritplan .gbtns { display: flex; gap: 12px; }
.gritplan .gbtn { width: 56px; height: 56px; border-radius: 16px; border: 3px solid #ffd2a0; background: linear-gradient(180deg, #f08a3a, #c85a12); color: #fff; font-size: 34px; font-weight: 900; line-height: 1; box-shadow: 0 5px 0 #6a2a05; }
.gritplan .gbtn:disabled { opacity: .35; box-shadow: none; }
.gritplan .gbtn:active:not(:disabled) { transform: translateY(3px); box-shadow: 0 2px 0 #6a2a05; }
.gritplan .gval { display: inline-flex; align-items: center; gap: 6px; font-size: 40px; font-weight: 900; color: #fff; justify-content: center; line-height: 1; }
.gritplan .gval .ic { width: 38px; height: 38px; }
.gnote { text-align: center; font-size: 16px; font-weight: 800; color: var(--dim); max-width: 100%; }
.action.prea .risknote { flex: 1 1 100%; white-space: pre-line; }
.gnote .ic { display: inline-block; width: 1.1em; height: 1.1em; vertical-align: -.2em; }
.fired { display: flex; flex-wrap: nowrap; gap: 4px; justify-content: flex-start; max-width: 100%; overflow: hidden; max-height: 20px; -webkit-mask-image: linear-gradient(90deg, #000 82%, transparent); mask-image: linear-gradient(90deg, #000 82%, transparent); }
.fired i { font-style: normal; font-size: 12px; font-weight: 800; background: rgba(255,255,255,.14); color: var(--text); border-radius: 6px; padding: 1px 7px; white-space: nowrap; flex: none; }
.abtns { display: flex; gap: 8px; justify-content: center; }
.gritbtn { display: inline-flex; align-items: center; gap: 8px; min-height: 52px; padding: 6px 16px; border-radius: 16px; border: 3px solid #ffd2a0; background: linear-gradient(180deg, #f08a3a, #c85a12); color: #fff; font-size: 20px; font-weight: 900; box-shadow: 0 5px 0 #6a2a05, 0 10px 18px rgba(0,0,0,.4); }
.gritbtn .ic { width: 28px; height: 28px; }
.gritbtn .sm { font-size: 13px; font-weight: 800; opacity: .85; }
.gritbtn:active { transform: translateY(3px); box-shadow: 0 2px 0 #6a2a05; }
.tcard.cons::before { content: ""; position: absolute; inset: -3px; border-radius: 14px; border: 3px solid #7a3fb8; pointer-events: none; z-index: 0; opacity: .0; }
.mcard.elig { outline: 4px solid var(--accent); outline-offset: 3px; border-radius: 12px; }
.dugopt { min-height: 52px; font-size: 18px; font-weight: 800; padding: 6px 16px; }
.dugopt .sm { opacity: .75; font-weight: 700; }
.mnote.pick { max-width: min(calc(var(--vw, 1vw) * 92), 760px); }
.pickrow { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin: 10px 0; max-height: calc(var(--vh, 1vh) * 52); overflow: auto; }
.pickcard { position: relative; width: 100px; height: 140px; padding: 0; border: 3px solid transparent; border-radius: 12px; background: none; }
.pickcard.sel { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(255,177,59,.55); }
.pickbtns { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 8px; }
.pickbtns.nums .btn { min-width: 64px; }
.pickbtns.col { flex-direction: column; align-items: stretch; }
.pickbtns .btn .ic { width: 1.1em; height: 1.1em; vertical-align: -.2em; }
.rerollbtn, .gritbtn { flex-direction: column; gap: 0; justify-content: center; min-height: 56px; width: 92px; padding: 4px 6px; font-size: 14px; line-height: 1.1; border-radius: 14px; }
.rerollbtn .ic, .gritbtn .ic { width: 22px; height: 22px; }
.rerollbtn .sm, .gritbtn .sm { font-size: 11px; }
.abtns { flex-wrap: nowrap; }
.tableau > * + .tcard.done { margin-left: calc(var(--cb) * 15px + var(--ov)); }
@keyframes firecard { 0% { transform: none; box-shadow: none; } 28% { transform: translateY(-18px) scale(1.07); box-shadow: 0 0 0 4px var(--accent), 0 0 26px 8px rgba(255,177,59,.75); } 62% { transform: translateY(-18px) scale(1.07); box-shadow: 0 0 0 4px var(--accent), 0 0 26px 8px rgba(255,177,59,.75); } 100% { transform: rotate(90deg) scale(.8); box-shadow: none; } }
.tcard.firenow { animation: firecard .7s ease-in-out backwards; animation-delay: calc(var(--k, 0) * .5s); z-index: 3; }
.chip.useall { min-height: 48px; padding: 6px 20px; border-radius: 16px; border: 3px solid #e9d4ff; background: linear-gradient(180deg, #a15be0, #6d2fb0); color: #fff; font-size: 18px; font-weight: 900; box-shadow: 0 5px 0 #3b1766, 0 10px 18px rgba(0,0,0,.4); }
.action .astack .chip.useall, .action .astack .takedmg:not(.sure) { width: 200px; min-height: 64px; padding: 8px 12px; font-size: 24px; line-height: 1.15; border-radius: 18px; display: flex; align-items: center; justify-content: center; }
.chip.useall:active { transform: translateY(3px); box-shadow: 0 2px 0 #3b1766; }
.modelist { display: flex; flex-direction: column; gap: 18px; max-width: 620px; margin: 24px auto; }
.modebtn { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; padding: 26px 30px; min-height: 130px; border-radius: 22px; background: linear-gradient(180deg, #4a3624, #2f2217); border: 3px solid #e7b866; box-shadow: 0 6px 0 #120c08; text-align: left; }
.modebtn :is(b, .b) { font-size: 34px; font-weight: 900; color: #ffd45e; }
.modebtn > .t-box:not(.b) { font-size: 20px; font-weight: 700; color: var(--text); }
.modebtn:active { transform: translateY(3px); box-shadow: 0 2px 0 #120c08; }
.duel { position: absolute; inset: 0; z-index: 50; display: flex; flex-direction: column; background: #120b07; padding-top: env(safe-area-inset-top); }
.duel .seatbox { position: relative; flex: 1; min-height: 0; overflow: hidden; background: radial-gradient(130% 75% at 50% -10%, #74401e 0%, #3a2211 36%, #1b120c 80%); }
.duel .seatbox.top { transform: rotate(180deg); }
.duel .duelseat { position: absolute; inset: 0; height: auto; padding: 0; --top: 8px; }
.duel .duelband { flex: none; height: auto; padding: 0; display: block; background: #120b07; border-top: 3px solid #6b4a27; border-bottom: 3px solid #6b4a27; z-index: 3; }
:where(.duel .duelband .pbar) { padding: 6px 10px; }
:where(.duel .duelband .pbar .pausebtn) { min-height: 52px; }
.duel .duelroll { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 80; width: auto; height: auto; padding: 14px 28px 16px; border-radius: 28px; background: rgba(20,12,8,.94); border: 4px solid #ffd45e; box-shadow: 0 14px 40px rgba(0,0,0,.6); display: flex; flex-direction: column; align-items: center; gap: 8px; pointer-events: none; }
.duel .duelroll .d10 { width: 150px; height: 150px; }
.duel .duelroll .rolltxt { font-size: 22px; font-weight: 800; color: #fff3d6; text-align: center; max-width: 320px; }
.duel .duelroll .rolltxt :is(b, .b) { color: #ffd45e; font-size: 30px; }
.duelmenuback { position: absolute; inset: 0; z-index: 90; background: rgba(0,0,0,.55); }
.duelmenu { position: absolute; z-index: 91; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 300px; display: flex; flex-direction: column; gap: 10px; padding: 14px; border-radius: 18px; background: linear-gradient(180deg, #3d2c1f, #2a1e15); border: 2px solid #6a4e34; box-shadow: 0 14px 30px rgba(0,0,0,.55); }
.duelmenu .t-button { min-height: 60px; border-radius: 14px; background: rgba(255,255,255,.08); font-weight: 800; font-size: 20px; color: #fff3d6; }
.duelmenu .t-button.armed { background: #e0481c; }
.duel .play .pbar.slim { top: auto; bottom: 14px; right: 14px; }
.duel .duelband.slim .pbar, .duel .duelband.full .pbar { padding: 6px 10px; }
.duel .duelband .pbar.mid { justify-content: center; }
.duel .duelband .pbar .pausebtn { min-height: 52px; }
.duel .duelname { position: absolute; left: 12px; top: 6px; z-index: 6; display: flex; align-items: center; gap: 7px; font-size: 15px; font-weight: 800; color: #fff3d6; opacity: .72; pointer-events: none; text-shadow: 0 1px 2px rgba(0,0,0,.6); }
.duel .duelname .dot { width: 12px; height: 12px; border-radius: 50%; border: 2px solid rgba(255,255,255,.75); }
.duel .digging .duelname { top: 1px; padding: 1px 9px 1px 6px; border-radius: 9px; background: #1d1712; opacity: 1; font-size: 13px; }          /* (over the edge of the Drill: whole, on a label of its own) */
.duelmenu .sm { text-align: center; color: #d9c7a5; font-size: 14px; font-weight: 600; }
.cmode { font-size: 17px; font-weight: 800; opacity: .75; }
.namepick { display: flex; flex-direction: column; padding: 0; height: 100%; }
.namepick .nhalf { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; position: relative; background: radial-gradient(130% 75% at 50% -10%, #74401e 0%, #3a2211 36%, #1b120c 80%); }
.namepick .nhalf.top { transform: rotate(180deg); }
.namepick .ndot { width: 30px; height: 30px; border-radius: 50%; border: 3px solid #fff3d6; }
.namepick .ncap { font-size: 22px; font-weight: 800; color: #fff3d6; }
.namepick .ninput { width: 72%; max-width: 480px; font: inherit; font-size: 36px; font-weight: 800; padding: 14px 20px; text-align: center; border-radius: 18px; border: 3px solid #e7b866; background: #24180f; color: #fff3d6; user-select: text; -webkit-user-select: text; }
.namepick .nmid { flex: none; display: flex; align-items: center; justify-content: center; gap: 18px; padding: 14px; background: #120b07; border-top: 3px solid #6b4a27; border-bottom: 3px solid #6b4a27; }
.namepick .nmid .btn { min-width: 260px; min-height: 64px; font-size: 24px; }
.duelseat .panel.prep .scroll, .duel .duelseat .panel.prep .scroll { gap: 6px; }
.duel .play .kitbar :is(b, .b), .duel .play .kitbar .count { font-size: 30px; }
.duel .play .kitbar + .kslots, .duel .play .kitbar + .krow { margin-top: 10px; }
.duel .play .poolhead { margin: 2px 0 0; }
.duel .play .panel.prep { position: relative; }
.duel .play .panel.prep .foot { position: absolute; top: 8px; right: 12px; padding: 0; border: 0; z-index: 5; }
.duel .play .panel.prep .foot .btn { min-width: 0; min-height: 56px; padding: 8px 22px; font-size: 20px; }
.duel .play .panel.prep .foot .ownedbtn { display: none; }
.pcard .pinfo { position: absolute; right: -8px; top: -8px; z-index: 6; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: #fff3d6; color: #1c1410; border: 3px solid #1c1410; font: italic 900 24px/1 Georgia, serif; box-shadow: 0 2px 6px rgba(0,0,0,.5); }
.foot .whatprep { margin-right: auto; min-width: 0; padding-left: 22px; padding-right: 22px; }
.grow { cursor: pointer; }
.grow.asked .gname { color: var(--accent); animation: gaskedpop .35s ease-out; }
@keyframes gaskedpop { 40% { transform: translateY(-50%) scale(1.12); } }
.grow .gname { padding: 8px 10px; margin-left: -10px; }
.wordtap { font: inherit; font-weight: 800; color: var(--accent); text-decoration: underline dotted; background: none; border: 0; padding: 6px 4px; min-height: 44px; }
.three { display: flex; gap: 10px; align-items: stretch; margin: 6px 0 10px; }
.t3 { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 8px 6px; border-radius: 14px; background: rgba(255,255,255,.07); text-align: center; }
.t3 .n { width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--accent); color: #1c1410; font-weight: 900; font-size: 18px; }
.t3 .pic { min-height: 74px; display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap; }
.t3 .para { margin: 0; font-size: 17px; line-height: 1.25; font-weight: 700; }
.t3 .pic svg { width: 34px; height: 34px; }
.vcells { display: flex; gap: 3px; }
.vc { width: 28px; height: 40px; border-radius: 6px; background: #ead9b7; color: #4a3520; border: 2px solid #8a6c3c; font: 800 14px/1 system-ui, sans-serif; display: flex; align-items: center; justify-content: center; font-style: normal; }
.vc.on { background: #cdb58a; }
.vpiece { width: 26px; height: 26px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-style: normal; font-size: 14px; font-weight: 900; color: #fff; background: radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--pc) 55%, #fff), var(--pc) 58%, color-mix(in srgb, var(--pc) 55%, #000)); border: 2px solid color-mix(in srgb, var(--pc) 60%, #000); }
.vsay { font-size: 15px; font-weight: 800; opacity: .8; }
.varrow { font-size: 26px; font-weight: 900; }
.vboom svg { width: 38px; height: 38px; }
.vcrown { font-size: 38px; color: #ffd45e; }
.vbank { position: relative; padding: 8px 16px; border-radius: 14px; font-size: 20px; font-weight: 900; background: #f2c21b; color: #1c1410; }
.vx { position: absolute; width: 96px; height: 5px; border-radius: 3px; background: #e8344e; transform: rotate(-20deg); }
.t3 .pic { position: relative; }
.drill .mpile { width: 262px; gap: 8px; justify-content: center; }
.drill .mpile .h4 { font-size: 16px; line-height: 1; }
.drill .mset { gap: 10px; }
.drill .mset .mb { width: 38px; height: 38px; font-size: 22px; }
.drill .mset .lad { gap: 5px; }
.drill .mset .lad > .t-box { min-width: 44px; height: 40px; font-size: 24px; border-radius: 9px; }
.pbar:not(.slim) .pausebtn { position: relative; top: -4px; }
.duel .play .pbar .pausebtn { top: 0; }
.panel.setup { padding-bottom: 0; }
.panel.setup .foot { padding: 12px 0; margin-bottom: calc(-1 * env(safe-area-inset-bottom, 0px) / var(--k, 1)); }
.lbhelpbtn { bottom: calc(12px - env(safe-area-inset-bottom, 0px) / var(--k, 1)); }
.action.prea { flex: none; display: flex; }
.action.prea .gwrap { display: flex; align-items: center; gap: 10px; min-width: 0; } .action.prea .gwrap { flex-wrap: wrap; row-gap: 4px; } .action.prea .gwrap .aprompt { flex: 1 1 100%; flex-wrap: nowrap; gap: 8px; font-size: 18px; } .aprompt .ic { width: 1.25em; height: 1.25em; }
.rollgo { display: flex; align-items: center; gap: 12px; padding: 8px 18px 8px 10px; border-radius: 20px; background: linear-gradient(180deg, #ffd45e, #f0a21b); color: #1c1410; border: 3px solid #fff3d6; box-shadow: 0 5px 0 #6a4a05; font-size: 22px; font-weight: 900; letter-spacing: .03em; text-transform: uppercase; }
.rollgo .d10 { width: 74px; height: 74px; }
.rollgo:active { transform: translateY(3px); box-shadow: 0 2px 0 #6a4a05; }
.lbfull > .lbhelpbtn { width: auto; max-width: none; position: absolute; left: 16px; bottom: max(12px, env(safe-area-inset-bottom)); align-self: auto; }
.lbfull.bigboard { position: absolute; inset: 0; }
.enddone .lbhelpbtn { left: auto; right: 16px; top: 12px; bottom: auto; min-height: 52px; }
.over.boom .boomwhat { margin: 0 auto 12px; display: flex; min-height: 52px; font-size: 20px; }
.panel .foot .btn.t-button, .panel .lbhelpbtn.t-button, .lbfull .lbhelpbtn.t-button { min-height: 60px; height: 60px; padding: 0 26px; min-width: 0; font-size: 22px; font-weight: 800; border-radius: 16px; letter-spacing: 0; }
.play.digging { padding-bottom: 0; }
.pmain { margin: 0 4px 3px; padding: 8px; border-width: 9px; }
.pbar .pausebtn { min-height: 48px; padding: 6px 22px; }
.drill { gap: 14px; }
.mpile { width: 176px; gap: 2px; }
.mset .mb { width: 26px; height: 26px; font-size: 14px; }
.mset .lad > .t-box { min-width: 24px; height: 26px; font-size: 14px; }
@media (min-width: 521px) { .mat { height: calc(350px * var(--ca) + 48px); } .mat .stack, .mat .dugz { margin-top: 36px; } .mat .pilestrip { top: -36px; height: 30px; font-size: 14px; border-radius: 8px; } .mat .piles { bottom: 0; } }
.tableau.two { flex-wrap: wrap; align-content: center; }
.tableau.two > .tsep { display: none; }
.tableau.two > * + .tcard { margin-left: var(--ov); }
.pbar { padding-top: max(env(safe-area-inset-top, 0px) / var(--k, 1), 6px); padding-bottom: 0; }
.play.digging .pmain { margin: 0 3px 0; padding: 4px 5px 3px; border-width: 7px; border-radius: 18px; }
.pmain::before { inset: 3px; }
.ptable { gap: 6px; }
.tableau { padding: 2px 4px 0; gap: 6px; row-gap: 6px; }
.tableau.two { row-gap: 6px; }
.drill { padding: 12px 16px 5px; }
@media (min-width: 521px) { .mat { height: calc(350px * var(--ca) + 12px); } .mat .stack, .mat .dugz { margin-top: 0; } .mat .pilestrip { top: -34px; left: 6px; z-index: 6; height: 40px; width: auto; min-width: 118px; padding: 0 16px; font-size: 18px; border-radius: 12px; box-shadow: 0 4px 10px rgba(0,0,0,.55); } }
.teachbox { margin: 18px auto 0; display: flex; align-items: center; gap: 14px; min-height: 56px; padding: 8px 20px 8px 12px; border-radius: 16px; background: rgba(255,255,255,.06); border: 2px solid var(--line); font-size: 20px; font-weight: 800; color: var(--text); }
.teachbox .tick { width: 36px; height: 36px; border-radius: 9px; border: 3px solid #e7b866; display: flex; align-items: center; justify-content: center; font-style: normal; font-size: 26px; color: #1c1410; background: transparent; }
.teachbox.on .tick { background: #ffd45e; }
.tipcatch { position: absolute; inset: 0; z-index: 30; background: rgba(0,0,0,.12); }
.tipfloat { position: absolute; z-index: 31; width: min(440px, calc(calc(var(--vw, 1vw) * 100) - 24px)); padding: 16px 20px 16px; border-radius: 20px; background: linear-gradient(180deg, #3a2a1d, #2a1f18); border: 3px solid #e7b866; box-shadow: 0 14px 34px rgba(0,0,0,.6); color: var(--text); visibility: hidden; }
.tipfloat.above, .tipfloat.below, .tipfloat.mid { visibility: visible; }
.tipfloat.mid { left: 50%; top: 50%; transform: translate(-50%, -50%); }
.tipfloat .tipt { display: block; color: #ffd45e; font-size: 22px; margin-bottom: 4px; }
.tipfloat .para { font-size: 19px; line-height: 1.35; margin: 0 0 12px; }
.tipfloat .btn { min-height: 52px; }
.tipfloat .tiparrow { position: absolute; left: var(--ax, 50%); width: 26px; height: 26px; margin-left: -13px; background: #2e2218; border: 3px solid #e7b866; transform: rotate(45deg); }
.tipfloat.below .tiparrow { top: -15px; border-right: 0; border-bottom: 0; }
.tipfloat.above .tiparrow { bottom: -15px; border-left: 0; border-top: 0; }
.tipfloat.mid .tiparrow { display: none; }
.tipglow { outline: 4px solid #ffd45e; outline-offset: 4px; border-radius: 12px; z-index: 32; position: relative; animation: pulse 1.2s ease-in-out infinite; }
.tipnote { max-width: 460px; }
.peekrow .peekc { position: relative; display: inline-block; }
.peekrow .peekc :is(b, .b) { position: absolute; left: 50%; bottom: -14px; transform: translateX(-50%); min-width: 34px; height: 34px; border-radius: 99px; background: #ffd45e; color: #1c1410; font-size: 22px; line-height: 34px; text-align: center; border: 3px solid #1c1410; z-index: 2; }
.nextup { position: absolute; left: 6px; right: 6px; bottom: 8px; z-index: 3; display: flex; flex-direction: column; gap: 3px; pointer-events: none; }
.nextup > .t-box { font-style: normal; font-size: 13px; font-weight: 800; color: #fff; background: rgba(20,12,6,.88); border-radius: 8px; padding: 2px 8px; border-left: 6px solid var(--c); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tipnote .h3 { margin: 0 0 8px; }
.tipnote .para { font-size: 20px; line-height: 1.4; margin: 0 0 14px; }
.peeknote { width: min(820px, calc(calc(var(--vw, 1vw) * 100) - 32px)); text-align: center; }
.peekrow { display: flex; flex-wrap: wrap; gap: 8px 10px; padding-bottom: 14px; justify-content: center; margin: 6px 0 12px; }
.peekrow .peekmon { filter: drop-shadow(0 0 8px #ff5a4a); }
.peeknote .para { font-size: 22px; font-weight: 800; margin: 0 0 14px; }
.action.prea { flex-direction: column; justify-content: flex-end; align-items: center; gap: 10px; }
.action.prea .gwrap { justify-content: center; }
.action.prea .gritplan { flex-direction: row; gap: 14px; }
@media (min-width: 941px) { .mat .action.prea { position: absolute; right: 0; bottom: 0; width: calc(50% - 141px); align-items: flex-end; } }
@media (min-width: 521px) and (max-width: 940px) { .mat .piles { left: auto; right: 6px; transform: none; } .mat .pile.bankp, .mat .pile.bankp.live { width: 220px; } .mat .dicez { height: calc(350px * var(--ca) - 78px); } }
.duel.side { flex-direction: row; padding-top: 0; }
.duel.side .seatbox.top { transform: none; }
.duel.side .duelseat { inset: auto; left: 50%; top: 50%; transform: translate(-50%, -50%) rotate(90deg); }
.duel.side .seatbox.bottom .duelseat { transform: translate(-50%, -50%) rotate(-90deg); }
.duel.side .duelband { width: 88px; border: 0; border-left: 3px solid #6b4a27; border-right: 3px solid #6b4a27; position: relative; overflow: hidden; }
.duel.side .duelband .pbar { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%) rotate(90deg); }
/* the parts of the table that the old page wrote by hand */
.meas { font-weight: 700; line-height: 1.13; font-family: var(--font); } .meas.heavy { font-weight: 800; }
.allcards { position: absolute; inset: 0; overflow: auto; background: #1c1410; padding: max(14px, env(safe-area-inset-top)) max(14px, env(safe-area-inset-right)) 40px max(14px, env(safe-area-inset-left)); }
.t-art > svg { display: inline; }
.steps b { font-weight: 800; min-width: 34px; text-align: center; } .kitsize { margin-left: auto; } .testing { margin-top: 12px; } .testing .t-art > svg { width: 26px; height: 26px; vertical-align: middle; } .seed { width: 130px; min-height: 40px; border-radius: 10px; border: 2px solid var(--line); background: var(--panel); color: var(--text); padding: 0 10px; font-size: 16px; font-family: inherit; }
.hot { color: var(--accent); }
.duel .pbar .pausebtn { top: 0; }
.gemsbig .ic { width: 54px; height: 54px; vertical-align: -12px; }
.gemsmid .ic { width: 30px; height: 30px; vertical-align: -6px; }
.duel .duelroll .d10 { width: 100%; height: 100%; }

.duelroll > .d10 { display: block; width: 100%; }
.pcard.t-ghost { --lift: 1.05; filter: drop-shadow(0 16px 20px rgba(0,0,0,.6)); }
.pcard.t-ghost:not([style*="--gr"]) { transform-origin: 0 0; }
.chip.on { background: linear-gradient(180deg, #3d2c1f, #2a1e15); }
.ol { counter-reset: list-item; } .ol > .li { list-style: decimal; }
.pbar .pausebtn { font-size: 24px; padding: 0; min-width: 56px; }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
.chip { min-height: 52px; font-size: 17px; padding: 0 20px; } .less, .more { min-width: 52px; min-height: 52px; }
.ghost { min-height: 62px; font-size: 19px; } .homemenu .mode { min-height: 86px; font-size: 26px; }
.menu .t-menu > .t-button, .duelmenu .t-button { min-height: 58px; font-size: 18px; }
@media (min-width: 700px) { .modelist { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; width: min(1080px, 100%); max-width: none; margin: 6vh auto 24px; } .modebtn { min-height: min(36vh, 300px); padding: 20px 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 10px; font-size: 21px; } .modebtn :is(b, .b) { font-size: clamp(26px, 3.4vw, 34px); } .teachbox { min-height: 72px; font-size: 21px; padding: 0 28px; } }
.shead .back, .cardshead .back, .chip.back { min-height: 52px; font-size: 17px; padding: 0 20px; }
.gmenu { width: min(460px, 94%); } .gmenu > .t-button { min-height: 58px; font-size: 19px; } .duelmenu { width: min(460px, 90%); }
/* an iPhone held upright (Claude's overnight review, December 31, 2026): the Drill's tracks run the full width with the Monsters' damage in one row under them, and nothing runs off the edge */
@media (max-width: 520px) {
  .play.digging .drill { flex-direction: column; gap: 6px; padding: 9px 10px 9px; }
  .drill .tracks { flex: none; gap: 5px; } .drill .trow { gap: 4px; } .drill .tlab { width: 32px; height: 40px; } .drill .tlab svg { width: 24px; height: 24px; }
  .drill .track { gap: 3px; width: calc(var(--col) * var(--n) + 3px * (var(--n) - 1)); } .drill .tbody { --col: calc((100% - 30px) / 11); }
  .drill .tc { height: 31px; font-size: 16px; border-radius: 7px; } .drill .tc.now :is(b, .b) { width: 36px; height: 36px; margin: -20px 0 0 -18px; font-size: 19px; border-width: 2px; }
  .drill .mpile { width: auto; flex-direction: row; justify-content: space-between; gap: 6px; } .drill .mpile .h4 { display: none; }
  .drill .mset { gap: 4px; } .drill .mset .mb { width: 24px; height: 24px; font-size: 14px; } .drill .mset .lad { gap: 2px; } .drill .mset .lad > .t-box { min-width: 25px; height: 30px; font-size: 17px; border-radius: 6px; padding: 0; }
  .mat .piles { margin-left: auto; }
  .mat .stack { margin-bottom: 46px; } .pilestrip { top: calc(350px * var(--ca) + 8px); height: 34px; font-size: 14px; border-radius: 8px; }
  .mat .dicez .action { width: 100%; } .mat .action .astack { flex-direction: row; flex-wrap: wrap; width: 100%; gap: 8px 10px; }
  .action .astack .chip.useall, .action .astack .takedmg:not(.sure), .action .astack .takedmg.sure { width: calc(50% - 5px); min-width: 0; min-height: 60px; font-size: 21px; } .action .astack .takedmg.sure { font-size: 14px; padding: 6px 8px; } .mat .astack .abtns { width: 100%; }
  .three { flex-direction: column; gap: 6px; } .t3 { flex-direction: row; padding: 8px 10px; gap: 10px; text-align: left; } .t3 .n { flex: none; width: 24px; height: 24px; font-size: 15px; } .t3 .pic { flex: none; width: 104px; min-height: 0; gap: 4px; } .t3 .para { font-size: 15px; } .t3 .vcells { transform: scale(.72); } .t3 .vbank { font-size: 17px; padding: 6px 12px; } .t3 .vcrown, .t3 .varrow { font-size: 24px; }
  .fnote { padding: 20px 18px 18px; } .fnote .fbig { font-size: 46px; } .fnote .fwhere { font-size: 20px; } .fnote .frules .ul { font-size: 16px; padding-left: 20px; }
  .over.boom .h2 { font-size: 92px; } .over .h2 { font-size: 44px; } .over .big { font-size: 34px; } .over .row2 .btn { min-width: 0; font-size: 26px; min-height: 72px; }
  .panel.playback .foot { flex-wrap: nowrap; gap: 8px; padding-left: 92px; } .panel.playback .lbhelpbtn.t-button { left: 10px; width: 84px; padding: 0 6px; font-size: 15px; } .panel.playback .foot .btn.t-button { flex: 1; padding: 0 4px; font-size: 16px; white-space: nowrap; }
  .dtabs { gap: 5px; left: 10px; } .panel.enddone .lbhelpbtn.t-button { right: 10px; min-height: 44px; height: 44px; padding: 0 12px; font-size: 15px; } .enddone .endtitle { font-size: 44px; margin: 34px 0 10px; }
  .panel.enddone .foot, .enddone .foot .endbtns { gap: 8px; flex-wrap: nowrap; } .panel.enddone .foot .btn.t-button { padding: 0 10px; font-size: 16px; flex: 1 1 auto; white-space: nowrap; } .over .h2 { letter-spacing: .03em; }
  /* the tally: the sum on one line, then the pack beside the ladder (it ran off both sides, and the pack could not be tapped) */
  .tallyrow { display: grid; grid-template-columns: 130px 214px; justify-content: center; align-items: center; gap: 14px 12px; } .tallymain { display: contents; } .tallyrow .eq, .tallyrow .tnote { grid-column: 1 / -1; } .tallyrow .tnote { justify-self: center; font-size: 19px; min-height: 48px; } .tallyrow .pack { zoom: .68; }
  .eq { gap: 5px; flex-wrap: nowrap; } .eq .t { min-width: 50px; height: 54px; padding: 0 6px; gap: 4px; font-size: 23px; } .eq .t svg { width: 22px; height: 22px; } .eq .t.die { width: 62px; height: 62px; } .eq .t.sum { min-width: 90px; font-size: 27px; } .eq .op { font-size: 20px; }
  .gchart { width: 214px; height: min(calc(var(--vh, 1vh) * 50), 420px); } .gtube { left: 30px; width: 28px; } .gat { width: 24px; font-size: 15px; } .gtick { left: 26px; width: 88px; } .gbubble { left: 60px; height: 36px; padding: 0 8px; font-size: 18px; bottom: calc(var(--lv) - 18px); } .gbubble .ic { width: 18px; height: 18px; }
  .gname { left: 122px; font-size: 14px; } .gname :is(b, .b) { min-width: 27px; } .grow.got .gname { font-size: 14px; padding: 4px 8px; margin-left: -8px; }
  .bigboard .bplayers { gap: 24px 16px; } .bigboard .bcap { margin-top: 8px; font-size: 21px; min-height: 0; }
}
`;
