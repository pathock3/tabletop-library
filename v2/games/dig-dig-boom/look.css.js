/* Dig Dig BOOM!: the stylesheet of its own screens (look.js puts it on the page). It started as version 1's; change it here.
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
var DigDigBoomLookCSS = String.raw`:root {
  --font: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; --bg: #1c1410; --panel: #2a1f18; --line: #4b3a2c; --text: #f4ead8; --dim: #c4b49c; --accent: #ffb13b; --good: #52d28a; }
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
html, body { margin: 0; background: var(--bg); color: var(--text); font-family: var(--font); overscroll-behavior: none; }
body { padding: max(14px, env(safe-area-inset-top)) max(14px, env(safe-area-inset-right)) 40px max(14px, env(safe-area-inset-left)); }
button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; touch-action: manipulation; }
a { color: var(--accent); }
h1 { margin: 6px 0 2px; font-size: clamp(26px, 5vw, 40px); }
h2 { margin: 0 0 4px; font-size: 22px; }
.sub { color: var(--dim); margin: 0 0 12px; font-size: 15px; line-height: 1.4; }
.bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 12px 0 18px; }
.chip { min-height: 44px; padding: 8px 14px; border-radius: 99px; background: var(--panel); border: 2px solid var(--line); font-weight: 700; font-size: 15px; }
.chip.on { border-color: var(--accent); background: #4a3418; }
.status { font-size: 13px; color: var(--dim); }
.status b { color: var(--good); }
.status.bad b { color: #ff7a6b; }
.back { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 8px 16px 8px 12px; border-radius: 99px; background: var(--panel); border: 2px solid var(--accent); font-weight: 800; text-decoration: none; color: var(--text); }
.back span { color: var(--accent); font-size: 22px; line-height: 1; }
.dir { margin: 0 0 34px; padding: 16px; border-radius: 18px; background: var(--panel); border: 2px solid var(--line); }
.dir .why { margin: 0 0 12px; padding-left: 20px; font-size: 15px; line-height: 1.45; }
.dir .why li { margin: 3px 0; }
.h3 { margin: 18px 0 6px; font-size: 17px; }
.dir .tag { display: inline-block; font-size: 12px; font-weight: 800; letter-spacing: .6px; text-transform: uppercase; color: var(--accent); }
.row { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start; }
.cell { display: flex; flex-direction: column; gap: 4px; align-items: center; }
.cap { font-size: 12px; color: var(--dim); }
.cardshead { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-bottom: 4px; }
.cardshead h1 { margin: 0; }
.cardshead .back { min-height: 44px; }
.fan { position: relative; margin: 6px 0 4px; }
.fan .card { position: absolute; }
.qs { font-size: 14px; line-height: 1.45; }
.qs li { margin: 4px 0; }
details { margin: 10px 0; }
summary { cursor: pointer; font-weight: 700; padding: 8px 0; }

/* ---------- the cards ----------
   Every card is drawn on a grid of hundredths of an inch (275 x 375 portrait, 375 x 275 landscape: 2.5 x 3.5 in poker size plus
   0.125 in margin all round). --u is how many screen pixels one unit is. Positions are computed in the script. */
.card { position: relative; overflow: hidden; border-radius: 0; background: var(--ink-bg, #fff); color: #1d1712; font-family: var(--font); flex: none; }
.card.round { border-radius: calc(var(--u) * 12.5); }
.card .abs { position: absolute; }
.card .paper { background: #fff; }
.card .band { color: var(--on, #fff); }
.card .name { font-weight: 800; line-height: 1; white-space: nowrap; letter-spacing: -.01em; }
.card .name, .card .typeword { text-align: left; }
.card .band .name, .card .band.typeword { text-shadow: none; }
.card .typeword { opacity: 1; font-weight: 900; letter-spacing: .12em; text-transform: uppercase; line-height: 1; white-space: nowrap; }
.card .text { font-weight: 700; line-height: 1.13; color: #0d0b09; overflow: hidden; text-wrap: balance; }
.nw { white-space: nowrap; }
.card .text .ic, .meas .ic { display: inline-block; width: 1.12em; height: 1.12em; vertical-align: -.2em; margin: 0 .04em; }
.card .stat { font-weight: 900; line-height: 1.05; }
.card .art { border-radius: calc(var(--u) * 7); background: repeating-linear-gradient(135deg, #e9dfc9 0 calc(var(--u)*6), #f6efdf calc(var(--u)*6) calc(var(--u)*12)); border: calc(var(--u) * 1.5) solid rgba(0,0,0,.28); display: flex; align-items: center; justify-content: center; color: rgba(0,0,0,.35); font-weight: 800; letter-spacing: .2em; }
.card .art svg { width: 62%; height: 62%; opacity: .55; }
.card .art.vivid { position: absolute; overflow: hidden; }
.card .art.vivid svg { opacity: 1; }
.card .gemtile .sp { position: absolute; color: #fff; line-height: 1; letter-spacing: 0; text-shadow: 0 0 calc(var(--u) * 4) rgba(255,255,255,.9); opacity: .9; }
.card .art .sp { position: absolute; color: #fff; font-size: calc(var(--u) * 16); line-height: 1; letter-spacing: 0; text-shadow: 0 0 calc(var(--u) * 4) rgba(255,255,255,.9); opacity: .9; }
.card .num { display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #fffaf0; color: #1d1712; font-weight: 900; border-style: solid; }
.card .disc { display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #fffaf0; }
.card .disc svg { width: 72%; height: 72%; }
table.cmp { width: 100%; border-collapse: collapse; margin: 0 0 22px; font-size: 14px; }
table.cmp th, table.cmp td { border: 1px solid var(--line); padding: 8px 10px; text-align: left; vertical-align: top; }
table.cmp th { background: var(--panel); color: var(--accent); }
.view-gray .card { filter: grayscale(1); }
.view-deut .card { filter: url(#deut); }
.view-prot .card { filter: url(#prot); }
.meas { position: absolute; left: -9999px; top: 0; visibility: hidden; font-weight: 700; line-height: 1.13; font-family: var(--font); }
/* ---------- the game screen (solo Dig) ---------- */
body[data-mode=play] #app, body[data-mode=cards] #play { display: none; }
body[data-mode=play] { padding: 0; height: 100vh; height: 100dvh; overflow: hidden; position: fixed; inset: 0; width: 100%; }
#play { height: 100%; display: flex; flex-direction: column; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; padding: calc(env(safe-area-inset-top) / var(--k, 1)) calc(env(safe-area-inset-right) / var(--k, 1)) calc(env(safe-area-inset-bottom) / var(--k, 1)) calc(env(safe-area-inset-left) / var(--k, 1)); }
#play .pbar { display: flex; align-items: center; gap: 8px; padding: 6px 10px; flex: none; }
#play .pbar .chip { padding: 6px 12px; font-size: 14px; }
#play .pbar .chip[data-p=gmenu] { min-height: 52px; padding: 8px 22px; font-size: 20px; font-weight: 900; border-radius: 16px; }          /* Pause: big enough to hit without looking */
#play .pbar .back { min-height: 44px; padding: 6px 12px 6px 8px; font-size: 14px; }
#play .pmain { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 0 10px 10px; }
#play .ptable { min-height: 0; display: flex; flex-direction: column; gap: 8px; position: relative; }
#play .drill { display: flex; gap: 10px; flex: none; background: var(--panel); border: 2px solid var(--line); border-radius: 14px; padding: 8px 10px; }
#play .tracks { flex: 1; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
#play .trow { display: flex; align-items: center; gap: 8px; }
#play .tlab { width: 44px; height: 44px; margin: -5px; flex: none; display: flex; align-items: center; justify-content: center; background: none; border: 0; padding: 0; }
#play .tlab svg { width: 30px; height: 30px; }
#play .tbody { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; --col: calc((100% - 40px) / 11); }       /* Health has 11 spaces; Rerolls use the same column width, so 0, 3, 6 line up in all three rows */
#play .track { flex: none; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); width: calc(var(--col) * var(--n) + 3px * (var(--n) - 1) + 10px); gap: 3px; border-radius: 10px; padding: 2px; border: 3px solid transparent; min-width: 0; }
#play .track.live { border-color: var(--accent); animation: pulse 1.4s ease-in-out infinite; }
@keyframes pulse { 50% { box-shadow: 0 0 0 3px rgba(255,177,59,.35); } }
#play .tc { height: 34px; border-radius: 7px; background: #fffaf0; color: #1d1712; font-weight: 800; font-size: 17px; display: flex; align-items: center; justify-content: center; border: 3px solid var(--tc, #888); opacity: .55; }
#play .tc.lit { opacity: 1; background: color-mix(in srgb, var(--tc) 30%, #fffaf0); }
#play .tc.now { opacity: 1; background: var(--tc); color: #fff; font-size: 20px; text-shadow: 0 1px 2px rgba(0,0,0,.5); }
#play .piece { position: relative; border-radius: 9px; border: 3px solid var(--c); background: #fffaf0; color: #1d1712; text-align: left; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-start; align-items: stretch; width: 100%; }
#play .piece .h { background: var(--c); color: var(--on); font-weight: 800; font-size: 13px; line-height: 1.1; padding: 3px 6px; display: flex; align-items: center; gap: 5px; }
#play .piece .h svg { width: 15px; height: 15px; flex: none; }
#play .piece .h .n { margin-left: auto; background: #fffaf0; color: #1d1712; border-radius: 99px; min-width: 22px; text-align: center; padding: 0 4px; font-size: 13px; }
#play .piece .t { display: block; font-size: 13px; font-weight: 600; line-height: 1.2; padding: 3px 6px 4px; }
#play .piece .ic { display: inline-block; width: 1.15em; height: 1.15em; vertical-align: -.2em; }
#play .piece.pick { outline: 4px solid var(--accent); animation: pulse 1.2s ease-in-out infinite; }
#play .piece.trig { box-shadow: 0 0 0 3px #fff, 0 0 12px 4px var(--accent); }
#play .piece.elig { box-shadow: 0 0 0 3px #fff, 0 0 12px 4px var(--accent); animation: pulse 1.2s ease-in-out infinite; }
#play .piece.done { opacity: .6; }
#play .piece .h .tg { margin-left: auto; font-size: 12px; font-weight: 800; background: #1d1712; color: #fff; border-radius: 6px; padding: 1px 5px; white-space: nowrap; }
#play .stack { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
#play .gemline { display: flex; align-items: center; gap: 4px; font-size: 24px; color: #fff; }
#play .gemline svg { width: 26px; height: 26px; }
#play .mcard { display: block; border-radius: 12px; flex: none; position: relative; }
#play .mcard.live { outline: 4px solid var(--accent); outline-offset: 3px; animation: pulse 1.2s ease-in-out infinite; }
#play .calc { text-align: center; font-size: 15px; line-height: 1.35; color: var(--dim); }
#play .calc b { color: #fff; font-size: 34px; display: block; line-height: 1; }
#play .calcparts { display: block; font-size: 13px; margin-top: 2px; }
#play .hint { font-size: 13px; color: var(--accent); text-align: center; line-height: 1.3; font-weight: 700; }
#play .over { position: absolute; inset: 0; z-index: 5; background: #1c1410; border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; text-align: center; padding: 16px; }
#play .over h2 { font-size: 46px; margin: 0; }
#play .over .ic, #play .calc .ic, #play .hint .ic { display: inline-block; width: 1.15em; height: 1.15em; vertical-align: -.2em; }
#play .over.boom h2 { color: #ff5b4a; }
#play .over .big { font-size: 22px; line-height: 1.5; }
#play .over .row2 { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; margin-top: 6px; }
#play .btn { min-height: 56px; padding: 12px 22px; border-radius: 14px; background: var(--accent); color: #1c1410; font-weight: 900; font-size: 18px; }
#play .btn.alt { background: var(--panel); color: var(--text); border: 2px solid var(--line); }
#play .zoom { position: fixed; inset: 0; z-index: 36; background: rgba(0,0,0,.72); display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 12px; }
#play .skipnote { text-align: center; font-size: 15px; font-weight: 800; color: var(--dim); max-width: 300px; }
#play .skipnote.ask { color: #ffd45e; font-size: 17px; }
#play .zoom .gchips { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; max-width: 520px; }
#play .zoom .gchip { min-height: 46px; padding: 6px 16px; border-radius: 99px; background: #2a1f18; border: 2px solid #6a4e34; color: var(--text); font-size: 17px; font-weight: 800; display: inline-flex; align-items: center; gap: 6px; }
#play .zoom .gchip.on { background: #ffd45e; color: #2a1700; border-color: #fff0b8; }
#play .zoom .gchip .ic { width: 1.2em; height: 1.2em; }
#play .zoom .gtext { max-width: 460px; min-height: 56px; padding: 10px 16px; border-radius: 14px; background: #2a1f18; border: 2px solid #6a4e34; color: var(--text); font-size: 17px; line-height: 1.3; text-align: center; }
#play .zoom .gtext.dim { color: var(--dim); border-style: dashed; }
#play .zoom .gtap { outline: 2px dashed rgba(255,212,94,.0); border-radius: 6px; cursor: pointer; }
#play .zoom .monhow { max-width: 440px; padding: 12px 18px 12px 14px; border-radius: 16px; background: #2a1f18; border: 2px solid #6a4e34; color: var(--text); font-size: 16px; line-height: 1.3; }
#play .zoom .monhow h3 { margin: 0 0 4px; font-size: 18px; }
#play .zoom .monhow ol { margin: 0; padding-left: 22px; }
#play .zoom .monhow li { margin: 3px 0; }
#play .zoom .monhow .ic { width: 1.1em; height: 1.1em; vertical-align: -.2em; }
#play .zoom .closehint { color: #fff; opacity: .75; font-size: 14px; }
#play .zoom .warn { color: #ffb4a8; font-size: 14px; max-width: 340px; text-align: center; }
#play .panel { position: fixed; inset: 0; z-index: 15; background: var(--bg); display: flex; flex-direction: column; padding: max(10px, env(safe-area-inset-top)) 14px 10px; }
#play .panel.setup { position: static; flex: 1; min-height: 0; z-index: auto; padding: 0 14px 10px; }
#play .panel h2 { margin: 4px 0; font-size: 24px; }
#play .panel .scroll { flex: 1; overflow-y: auto; min-height: 0; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; padding: 4px 0 12px; }
#play .tabs { display: flex; gap: 8px; margin: 8px 0; flex-wrap: wrap; align-items: center; }
#play .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 8px; }
#play .grid .piece { min-height: 70px; }
#play .piece.off { opacity: .45; }
#play .grid .piece.sel { outline: 4px solid var(--accent); background: #fff0c8; }
#play .grid .piece .t { font-size: 14px; }
#play .grid .piece .h { font-size: 15px; }
#play .stepper { display: inline-flex; align-items: center; gap: 4px; background: var(--panel); border: 2px solid var(--line); border-radius: 99px; padding: 2px; }
#play .stepper button { width: 44px; height: 44px; border-radius: 99px; font-size: 22px; font-weight: 900; background: #3a2b20; }
#play .stepper span { min-width: 34px; text-align: center; font-weight: 800; }
#play .foot { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; padding-top: 8px; border-top: 1px solid var(--line); }
#play .note { font-size: 13px; color: var(--dim); line-height: 1.4; }
#play .helptxt { font-size: 15px; line-height: 1.5; max-width: 760px; }
#play .helptxt li { margin: 4px 0; }
#play .btn:disabled { opacity: .4; }
#play .menu { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; margin: 10px 0; max-width: 900px; }
#play .bigopt { background: var(--panel); border: 2px solid var(--line); border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }
#play .bigopt .btn { min-height: 64px; font-size: 22px; }
#play .lb { flex: none; background: var(--panel); border: 2px solid var(--line); border-radius: 14px; padding: 5px 8px 6px; }
#play .lbhead { display: flex; justify-content: space-between; gap: 10px; font-size: 13px; letter-spacing: .04em; text-transform: uppercase; color: var(--dim); padding: 0 2px 3px; flex-wrap: wrap; }
#play .lbcells { display: grid; gap: 3px; }
#play .lbc { min-height: 48px; border-radius: 8px; background: rgba(255,255,255,.06); border: 2px solid transparent; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 2px 0; color: var(--dim); min-width: 0; }
#play .lbc.free { background: rgba(255,255,255,.1); }
#play .lbc.here { border-color: #fff; background: rgba(255,255,255,.2); color: #fff; }
#play .lbc .ln { font-weight: 800; font-size: 14px; }
#play .lbc .lm { display: flex; align-items: center; justify-content: center; gap: 3px; min-height: 22px; }
#play .mk { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; border-radius: 50%; font-size: 10px; font-style: normal; font-weight: 900; color: #1d1712; }
#play .mk.best { background: var(--pc, var(--accent)); border: 2px solid rgba(0,0,0,.45); }
#play .mk.here { width: 0; height: 0; border-radius: 0; border-left: 8px solid transparent; border-right: 8px solid transparent; border-bottom: 14px solid #fff; }
#play .mk.pledge { border: 3px solid var(--pc, #fff); background: transparent; color: #fff; }
#play .mk.boom { background: #cf2f2f; border: 2px solid var(--pc, #fff); color: #fff; font-size: 12px; line-height: 1; border-radius: 4px; display: inline-flex; align-items: center; justify-content: center; }
#play .ailine { font-size: 13px; color: var(--dim); padding: 3px 2px 0; }
#play .lbc .lm { flex-wrap: wrap; }
#play .crownmk { font-size: 22px; line-height: 1; color: #c9a227; font-weight: 400; }
#play .crownmk.mine { color: #ffd54a; text-shadow: 0 0 8px #ffb13b; }
#play .pstep { background: var(--panel); border: 2px solid var(--line); border-radius: 14px; padding: 10px 14px; margin: 10px 0; max-width: 900px; }
#play .pstep.live { border-color: var(--accent); }
#play .pstep h3 { margin: 0 0 4px; font-size: 17px; }
#play .pstep p { margin: 4px 0; }
#play .ladder { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 13px; color: var(--dim); margin: 6px 0; }
#play .ladder .cur { color: var(--accent); font-weight: 800; }
#play table.cmp { max-width: 700px; }
@media (max-aspect-ratio: 1/1) {                       /* iPad held upright: the log goes under the table */
  #play .ongoing { width: 180px; }
}
#play .menu .btn.alt { }
#play .menu .confirm { background: #a8201f; color: #fff; }
@media (max-height: 780px) { #play .over { gap: 5px; padding: 6px 12px; overflow-y: auto; } #play .over h2 { font-size: 30px; } #play .over .big { font-size: 16px; line-height: 1.3; } #play .over .btn { min-height: 46px; padding: 8px 18px; font-size: 16px; } }
@media (max-height: 640px) { #play .tc { height: 28px; } #play .lbc { min-height: 42px; } #play .cardback { width: 64px; height: 90px; } }

/* ---------- the look: a lively cave, bright pieces, things that pop (nothing here ever waits for or delays a tap) ---------- */
body[data-mode=play] { background: radial-gradient(130% 75% at 50% -10%, #74401e 0%, #3a2211 36%, #1b120c 80%) fixed; }
#play .drill, #play .line, #play .lb, #play .dig { position: relative; background: radial-gradient(90% 110% at 50% 0%, rgba(255,177,59,.13), rgba(255,255,255,.02) 70%); border-color: #5d4631; }
#play .pile.bankp.live { background: linear-gradient(180deg, rgba(255,177,59,.32), rgba(47,134,192,.12)); }
#play .piece:not(.elig):not(.trig) { box-shadow: 0 2px 0 rgba(0,0,0,.4), 0 5px 8px rgba(0,0,0,.25); }
#play .piece .h { background: linear-gradient(180deg, color-mix(in srgb, var(--c) 72%, #fff), var(--c) 70%); text-shadow: 0 1px 0 rgba(0,0,0,.18); }
#play .piece .h svg[style*="--g"] { filter: drop-shadow(0 1px 1px rgba(0,0,0,.4)); }
#play .tc.now { box-shadow: 0 0 12px var(--tc), inset 0 1px 0 rgba(255,255,255,.35); }
#play .tc.lit { background: linear-gradient(180deg, color-mix(in srgb, var(--tc) 22%, #fffaf0), color-mix(in srgb, var(--tc) 38%, #fffaf0)); }
#play .lbc { background: linear-gradient(180deg, rgba(255,255,255,.09), rgba(255,255,255,.03)); }
#play .lbc.free { background: linear-gradient(180deg, rgba(255,205,110,.22), rgba(255,177,59,.08)); }
#play .lbc.here { box-shadow: 0 0 12px rgba(255,255,255,.35); }
#play .btn { background: linear-gradient(180deg, #ffd06b, #ffa526); box-shadow: 0 4px 0 #b5690d, 0 8px 14px rgba(0,0,0,.4); }
#play .btn:active { transform: translateY(2px); box-shadow: 0 2px 0 #b5690d; }
#play .btn.alt { background: linear-gradient(180deg, #3d2c1f, #2a1e15); box-shadow: 0 4px 0 #120c08; }
#play .chip { background: linear-gradient(180deg, #3d2c1f, #2a1e15); }
#play .cardback::after { content: "✦"; position: absolute; top: 4px; left: 7px; font-size: 14px; color: #ffe29a; text-shadow: none; }
#play .gemline.fx-bump { animation: bump .45s ease-out; }
#play .over { overflow: hidden; background: radial-gradient(90% 90% at 50% 40%, #3a2417, #1c1410); }
#play .over.boom { background: radial-gradient(90% 90% at 50% 40%, #4a1713, #1c1410); }
#play .flipwrap { display: block; position: relative; }
#play .mcard { overflow: visible; }
#play .fx-flip { animation: flipin .5s cubic-bezier(.2,.8,.3,1) both; }
#play .fx-slam { animation: slam .55s cubic-bezier(.2,.8,.3,1) both; }
#play .fx-tumble { animation: tumble .9s cubic-bezier(.2,.8,.3,1) both; }
#play .burst { position: absolute; inset: 0; pointer-events: none; z-index: 4; }
#play .burst i { position: absolute; left: 50%; top: 46%; width: 22px; height: 22px; margin: -11px 0 0 -11px; animation: burst .8s cubic-bezier(.15,.7,.3,1) both; }
#play .burst svg { width: 22px; height: 22px; }
#play .over.fx h2 { animation: boomin .55s cubic-bezier(.2,.8,.3,1) both; }
#play .over.fx.boom::before { content: ""; position: absolute; inset: 0; background: radial-gradient(70% 70% at 50% 50%, rgba(255,60,40,.55), rgba(255,60,40,0) 70%); animation: flash .7s ease-out both; pointer-events: none; }
#play .confetti { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
#play .confetti i { position: absolute; top: -26px; width: 22px; height: 22px; animation: fall 2.2s ease-in both; }
#play .confetti svg { width: 22px; height: 22px; }

/* ---------- the die (a d10), the Monster pile, Prep as a table ---------- */
#play .d10 { display: block; width: 100%; height: 100%; overflow: visible; }
#play .d10 .dbody { fill: #fffaf0; stroke: #1d1712; stroke-width: 4; stroke-linejoin: round; }
#play .d10 .dfacet { fill: none; stroke: #cdbf9f; stroke-width: 2; stroke-linejoin: round; }
#play .d10 .dnum { fill: #1d1712; font-weight: 900; font-size: 34px; font-family: inherit; }
#play .d10 .dnum.ten { font-size: 28px; }
#play .d10.idle .dbody { fill: #f5ead2; }
#play .d10.fx-tumble { animation: tumble .9s cubic-bezier(.2,.8,.3,1) both; }
#play .tapword { font-size: 15px; font-weight: 800; color: var(--accent); letter-spacing: .06em; text-transform: uppercase; text-align: center; }
#play .mpile { width: 200px; flex: none; display: flex; flex-direction: column; gap: 4px; min-height: 0; }
#play .mpile h4 { margin: 0; font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: var(--dim); }
#play .mset { display: flex; align-items: center; gap: 6px; }
#play .mset .mb { width: 30px; height: 30px; flex: none; border-radius: 50%; border: 2px solid var(--bd); background: radial-gradient(circle, var(--hot), var(--c1)); display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 15px; color: var(--ink); }
#play .mset .lad { display: flex; gap: 3px; }
#play .mset .lad i { font-style: normal; min-width: 26px; height: 30px; padding: 0 3px; border-radius: 7px; background: #cf2f2f; color: #fff; font-weight: 900; font-size: 15px; display: flex; align-items: center; justify-content: center; border: 2px solid #1d1712; }
#play .mset .lad i.met { background: #5a4a46; color: #b8a89c; text-decoration: line-through; opacity: .85; }
/* Prep */
#play .prep .scroll { display: flex; flex-direction: column; gap: 12px; }
#play .prepstage { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 6px 0; }
#play .bigdie { width: min(calc(var(--vh, 1vh) * 34), 220px); display: flex; flex-direction: column; align-items: center; gap: 6px; filter: drop-shadow(0 7px 0 rgba(0,0,0,.45)); animation: pulse 1.4s ease-in-out infinite; border-radius: 22px; }
#play .bigdie .d10 { height: auto; aspect-ratio: 1; }
#play .eq { display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap; }
#play .eq .t { min-width: 64px; height: 64px; padding: 0 10px; border-radius: 14px; background: linear-gradient(180deg, #4a3523, #2f2218); border: 2px solid #6a4e34; display: flex; align-items: center; justify-content: center; gap: 6px; font-weight: 900; font-size: 28px; }
#play .eq .t svg { width: 30px; height: 30px; flex: none; }
#play .eq .t.die { background: none; border: 0; padding: 0; min-width: 0; width: 80px; height: 80px; }
#play .eq .t.die svg { width: 100%; height: 100%; filter: drop-shadow(0 4px 0 rgba(0,0,0,.45)); }
#play .eq .t.sum { background: linear-gradient(180deg, #2f86c0, #1c5a86); border-color: #7cc4f0; font-size: 34px; }
#play .eq .op { font-size: 26px; font-weight: 900; color: var(--dim); }
/* ---------- the Booster Pack: a foil wrapper with crimped ends, a gem medallion and a gloss that sweeps across ---------- */
#play .pack { position: relative; display: block; width: 190px; height: 260px; padding: 0; border: 0; background: none; color: #2b1b10; filter: drop-shadow(0 12px 12px rgba(0,0,0,.5)); touch-action: manipulation; }
#play .pack::before { content: ""; position: absolute; inset: -6px; border-radius: 20px; box-shadow: 0 0 26px 8px rgba(255,214,110,.85); opacity: 0; pointer-events: none; animation: ringpulse 1.8s ease-in-out infinite; }          /* (the glow breathes by its opacity only: an animated filter keeps repainting the pack, and on the iPad taps on it got lost) */
#play .pkart { position: absolute; left: 0; top: 0; width: 190px; height: 260px; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; overflow: hidden; border-radius: 14px; border: 3px solid rgba(255,255,255,.7); color: #2b1b10;
  background: radial-gradient(ellipse 70% 38% at 50% 44%, color-mix(in srgb, var(--pc) 35%, #fff) 0, rgba(255,255,255,0) 100%), linear-gradient(165deg, color-mix(in srgb, var(--pc) 42%, #fff) 0%, var(--pc) 40%, color-mix(in srgb, var(--pc) 72%, #000) 100%);
  clip-path: polygon(0 3%, 6% 0, 12% 3%, 18% 0, 24% 3%, 30% 0, 36% 3%, 42% 0, 48% 3%, 54% 0, 60% 3%, 66% 0, 72% 3%, 78% 0, 84% 3%, 90% 0, 96% 3%, 100% 0, 100% 97%, 94% 100%, 88% 97%, 82% 100%, 76% 97%, 70% 100%, 64% 97%, 58% 100%, 52% 97%, 46% 100%, 40% 97%, 34% 100%, 28% 97%, 22% 100%, 16% 97%, 10% 100%, 4% 97%, 0 100%); }
#play .pkc { position: absolute; left: 0; right: 0; height: 26px; display: flex; align-items: center; justify-content: center; background: repeating-linear-gradient(90deg, rgba(0,0,0,.07) 0 2px, rgba(255,255,255,.1) 2px 5px), linear-gradient(180deg, rgba(255,255,255,.3), rgba(0,0,0,.08)); }
#play .pkc.top { top: 0; } #play .pkc.bot { bottom: 0; transform: scaleY(-1); }
#play .pkc i { font: italic 900 10px/1 system-ui, -apple-system, sans-serif; letter-spacing: .22em; color: rgba(45,25,8,.7); text-shadow: 0 1px 0 rgba(255,255,255,.45); margin-top: 6px; }
#play .pkmedal { position: relative; width: 88px; height: 88px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-top: 8px; background: radial-gradient(circle at 36% 30%, #fffdf0, #f6e3a6 55%, #d9b04a); border: 4px solid #e3b93b; box-shadow: 0 4px 0 rgba(70,40,5,.55), inset 0 0 0 3px rgba(255,255,255,.55), 0 0 18px color-mix(in srgb, var(--pc) 60%, #fff); }
#play .pkmedal::before { content: ""; position: absolute; inset: 6px; border-radius: 50%; border: 2px dashed rgba(120,80,10,.5); }
#play .pkgem { width: 50px; height: 50px; filter: drop-shadow(0 3px 2px rgba(0,0,0,.35)); }
#play .pkart b { font-size: 30px; font-weight: 900; letter-spacing: .02em; text-shadow: 0 2px 0 rgba(255,255,255,.55); margin-top: 2px; }
#play .pkart b.plus { font-size: 23px; white-space: nowrap; }
#play .pkinfo { font-size: 15px; font-weight: 800; padding: 3px 12px; border-radius: 99px; background: rgba(35,18,6,.72); color: #fff3d6; margin-bottom: 18px; }
#play .pksheen { position: absolute; top: 0; bottom: 0; left: -100%; width: 300%; pointer-events: none; background: linear-gradient(115deg, rgba(255,255,255,0) 42%, rgba(255,255,255,.4) 50%, rgba(255,255,255,0) 58%); animation: pksheen 2.8s ease-in-out infinite; }
@keyframes pksheen { 0%, 20% { transform: translateX(-20%); } 70%, 100% { transform: translateX(20%); } }
#play .pool .pack, #play .pool .tear .tpack { zoom: var(--pks, 1); }          /* on a short screen the pack is drawn smaller, to fit the place the cards will be dealt in */
#play .pack:active { transform: scale(.97); }
#play .pack.pressed { transform: scale(1.1); filter: drop-shadow(0 12px 12px rgba(0,0,0,.5)) drop-shadow(0 0 22px rgba(255,226,140,.95)); transition: transform .12s ease-out, filter .12s; }
/* the tear: the pack shakes harder and harder, the top strip rips off, foil bits and a column of light burst out, the cards come after */
#play .tpack { position: relative; width: 190px; height: 260px; filter: drop-shadow(0 12px 14px rgba(0,0,0,.5)); animation: tpack 1.5s ease-in both; }
#play .tpack .pk { position: absolute; left: 0; width: 190px; overflow: hidden; }
#play .tpack .pk .pkart { animation: none; clip-path: none; }
#play .tpack .tseg { top: 0; height: 60px; transform-origin: 100% 100%; animation: tseg 1.5s cubic-bezier(.5,0,.8,.6) both; animation-delay: calc(var(--k) * .08s); }          /* the top strip is four pieces: they peel up one after another, left to right, along one jagged line shared with the body, so the pack looks whole until it rips */
#play .tpack .tseg .sa { position: absolute; top: 0; }
#play .tpack .tbody { top: 36px; height: 224px; border-radius: 0 0 14px 14px; animation: tbody 1.5s ease-in both; }
#play .tpack .tbody::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 24px; pointer-events: none; opacity: 0; background: linear-gradient(180deg, rgba(255,246,200,.95), rgba(255,246,200,0)); animation: tedge 1.5s ease-out both; }
#play .tpack .tbody .pkart { top: -36px; }
#play .tpack .tbody .pksheen, #play .tpack .tseg .pksheen { animation: none; opacity: 0; }
#play .tflash { position: absolute; left: -30px; right: -30px; top: 10px; height: 60px; border-radius: 50%; background: radial-gradient(closest-side, #fff, rgba(255,230,150,0)); opacity: 0; animation: tflash 1.5s ease-out both; }
#play .tear .seam { position: absolute; left: -4px; right: -4px; top: 42px; height: 12px; border-radius: 6px; background: linear-gradient(90deg, rgba(255,240,170,0), #fff7d0 20%, #fff 50%, #fff7d0 80%, rgba(255,240,170,0)); box-shadow: 0 0 16px 6px rgba(255,214,110,.85); opacity: 0; animation: seam 1.5s ease-out both; }
#play .tear .beam { position: absolute; left: 50%; bottom: 100%; width: 150px; height: 420px; margin: 0 0 -52px -75px; background: linear-gradient(to top, rgba(255,246,200,.95), rgba(255,226,140,.45) 45%, rgba(255,226,140,0)); clip-path: polygon(30% 100%, 0 0, 100% 0, 70% 100%); transform-origin: 50% 100%; opacity: 0; animation: beam 1.5s ease-out both; }
#play .tear .shreds i { position: absolute; left: 50%; top: -6px; width: var(--w); height: var(--h); margin-left: -6px; background: linear-gradient(135deg, color-mix(in srgb, var(--pc) 40%, #fff), color-mix(in srgb, var(--pc) 80%, #000)); clip-path: polygon(0 0, 100% 30%, 40% 100%); opacity: 0; animation: shred 1.1s cubic-bezier(.2,.7,.4,1) .52s both; }
@keyframes tpack { 0% { transform: scale(.9) rotate(0); opacity: 0; } 8% { opacity: 1; transform: scale(1); } 11% { transform: scale(1.01) rotate(-1.5deg); } 15% { transform: scale(1.02) rotate(2deg); } 19% { transform: scale(1.03) rotate(-2.6deg); } 23% { transform: scale(1.035) rotate(3.2deg); } 27% { transform: scale(1.04) rotate(-3.6deg); } 31% { transform: scale(1.05) rotate(2.4deg); } 36% { transform: scale(1.03) rotate(0); } 44% { transform: scale(1.02); } 100% { transform: translateY(40px) scale(.96); opacity: 0; } }
@keyframes tseg { 0%, 24% { transform: none; opacity: 1; } 36% { transform: translateY(-3px) rotate(-6deg); opacity: 1; } 56% { transform: translate(10px, -40px) rotate(-26deg); opacity: 1; } 100% { transform: translate(150px, -300px) rotate(-150deg); opacity: 0; } }
@keyframes tedge { 0%, 33% { opacity: 0; } 42% { opacity: 1; } 70%, 100% { opacity: 0; } }
@keyframes tbody { 0%, 40% { transform: none; opacity: 1; } 52% { transform: translateY(-2px); } 70% { transform: translateY(24px); opacity: .8; } 100% { transform: translateY(90px); opacity: 0; } }
@keyframes tflash { 0%, 34% { opacity: 0; transform: scale(.4); } 42% { opacity: .95; transform: scale(1.1); } 70%, 100% { opacity: 0; transform: scale(1.5); } }
@keyframes seam { 0%, 8% { opacity: 0; } 30% { opacity: .55; } 36% { opacity: 1; } 60%, 100% { opacity: 0; } }
@keyframes beam { 0%, 33% { opacity: 0; transform: scaleY(.15); } 42% { opacity: .95; transform: scaleY(.7); } 70% { opacity: .55; transform: scaleY(1); } 100% { opacity: 0; transform: scaleY(1.05); } }
@keyframes shred { 0% { opacity: 0; transform: translate(0, 0) rotate(0) scale(.6); } 12% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) rotate(var(--r)) scale(1); } }
#play .cards { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; }
#play .pcard { position: relative; border-radius: 12px; flex: none; transition: transform .12s; }
#play .pcard:active { transform: scale(.97); }
#play .pcard.sel { box-shadow: 0 0 0 3px #fff, 0 0 0 8px #e5261f, 0 0 26px 10px rgba(229,38,31,.6); transform: translateY(-6px); }
#play .pcard .badge { position: absolute; left: -6px; top: -8px; z-index: 3; min-width: 32px; height: 32px; border-radius: 99px; background: #e5261f; color: #fff; font-weight: 900; font-size: 18px; display: flex; align-items: center; justify-content: center; border: 3px solid #fffaf0; box-shadow: 0 2px 0 rgba(0,0,0,.4); }
#play .kitbar { display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap; }
#play .foot .btn { min-width: 200px; }
#play .enddone .foot .btn { min-height: 72px; font-size: 24px; min-width: 190px; padding: 14px 26px; }          /* the buttons at the end of a game: big */
#play .enddone .foot { gap: 14px; }
#play .bigboard .foot .btn[data-p=boardgo], #play .bigboard .foot .btn[data-p=boardfast], #play .bigboard .foot .btn[data-p=boardskip] { min-height: 80px; font-size: 28px; min-width: 300px; }          /* the way on to the Booster Pack */
#play .gmenu-back { position: fixed; inset: 0; z-index: 18; background: rgba(0,0,0,.45); }
#play .gmenu { position: fixed; z-index: 19; top: max(68px, calc(env(safe-area-inset-top) + 62px)); right: max(10px, env(safe-area-inset-right)); width: 240px; display: flex; flex-direction: column; gap: 6px; padding: 10px; border-radius: 16px; background: linear-gradient(180deg, #3d2c1f, #2a1e15); border: 2px solid #6a4e34; box-shadow: 0 14px 30px rgba(0,0,0,.55); }
#play .gmenu button { min-height: 50px; border-radius: 12px; background: rgba(255,255,255,.07); font-weight: 800; font-size: 17px; text-align: left; padding: 0 14px; }
#play .gmenu button:disabled { opacity: .35; }
#play .gmenu button:active { background: rgba(255,255,255,.16); }
@keyframes flipin { 0% { transform: perspective(700px) rotateY(88deg) scale(.8); opacity: 0; } 60% { transform: perspective(700px) rotateY(-8deg) scale(1.05); opacity: 1; } 100% { transform: none; } }
@keyframes slam { 0% { transform: translateY(-46px) scale(1.25) rotate(-3deg); opacity: 0; } 50% { transform: translateY(5px) scale(.97) rotate(1deg); opacity: 1; } 68% { transform: translateX(-5px); } 82% { transform: translateX(4px); } 100% { transform: none; } }
@keyframes tumble { 0% { transform: rotate(-220deg) scale(.4); opacity: 0; } 70% { transform: rotate(10deg) scale(1.12); opacity: 1; } 100% { transform: none; } }
@keyframes burst { 0% { transform: translate(0, 0) scale(.2) rotate(0); opacity: 1; } 70% { opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) scale(1.1) rotate(200deg); opacity: 0; } }
@keyframes bump { 40% { transform: scale(1.3); } }
@keyframes boomin { 0% { transform: scale(.5); opacity: 0; } 60% { transform: scale(1.12); opacity: 1; } 100% { transform: scale(1); } }
@keyframes flash { 0% { opacity: 1; } 100% { opacity: 0; } }
@keyframes fall { 0% { transform: translateY(0) rotate(0); opacity: 1; } 100% { transform: translateY(330px) rotate(400deg); opacity: .9; } }
@media (prefers-reduced-motion: reduce) { #play *, #play *::before { animation: none !important; } }

/* ---------- the main menu: the front of the box (one screen, never scrolls; like Fossil Frenzy's) ---------- */
#play .home { flex: 1; min-height: 0; position: relative; overflow: hidden; touch-action: manipulation; background: radial-gradient(ellipse at 30% 28%, #7a431d 0%, #3a2110 42%, #170f0a 80%);
  padding: max(14px, env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) max(14px, env(safe-area-inset-bottom)) max(18px, env(safe-area-inset-left)); }
#play .homegrid { max-width: 1080px; height: 100%; margin: 0 auto; display: grid; gap: 10px; align-items: center; grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; }
@media (min-aspect-ratio: 5/4) { #play .homegrid { grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); gap: 26px; } }
#play .hero-art { position: relative; min-height: 0; height: 100%; display: flex; align-items: center; justify-content: center; }
#play .hero-art::before { content: ""; position: absolute; inset: 6% 4%; background: radial-gradient(circle, rgba(255,160,50,.5), rgba(255,160,50,0) 66%); filter: blur(26px); }
#play .hero-stage { position: relative; width: 560px; height: 620px; flex: none; transform: scale(var(--k, .8)); transform-origin: center; }
#play .homemenu { position: relative; display: flex; flex-direction: column; align-items: stretch; min-height: 0; }
#play .logo { margin: 0 0 4px; line-height: .86; text-align: left; font-weight: 900; letter-spacing: -2px; filter: drop-shadow(0 4px 0 rgba(0,0,0,.45)); animation: logoin .7s ease-out .15s backwards; }
#play .logo .l1 { display: block; font-size: clamp(38px, min(calc(var(--vw, 1vw) * 9), calc(var(--vh, 1vh) * 9)), 84px); background: linear-gradient(180deg, #ffe9a8 10%, #ffb62e 60%, #d9731a 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
#play .logo .l2 { display: block; font-size: clamp(58px, min(calc(var(--vw, 1vw) * 15), calc(var(--vh, 1vh) * 15)), 140px); letter-spacing: -3px; background: linear-gradient(180deg, #fff3b0 0%, #ffa42b 38%, #ee4a1c 78%, #b81d12 100%); -webkit-background-clip: text; background-clip: text; color: transparent; transform: rotate(-2.5deg); transform-origin: left center; animation: boompulse 4.5s ease-in-out infinite; }
#play .logo .l2 i { font-style: normal; display: inline-block; font-size: .5em; color: #ffe08a; -webkit-text-fill-color: #ffe08a; vertical-align: top; margin-left: 4px; filter: drop-shadow(0 0 8px #ffb13b); }
@keyframes logoin { 0% { transform: translateY(14px); opacity: 0; } 100% { transform: none; opacity: 1; } }
@keyframes boompulse { 0%, 88%, 100% { transform: rotate(-2.5deg) scale(1); } 93% { transform: rotate(-2.5deg) scale(1.06); } }
#play .tagline { margin: 4px 0 2px; font-size: clamp(14px, calc(var(--vh, 1vh) * 2.3), 18px); color: #e9cfa6; font-weight: 700; }
#play .mode { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; width: 100%; text-align: left; margin-top: clamp(8px, calc(var(--vh, 1vh) * 1.6), 14px); padding: clamp(10px, calc(var(--vh, 1vh) * 2), 18px) 20px; border-radius: 16px; background: linear-gradient(180deg, #4a3523, #2f2218); border: 2px solid #6a4e34; box-shadow: 0 5px 0 #130c07, 0 12px 20px rgba(0,0,0,.35); color: var(--text); }
#play .mode b { font-size: 22px; font-weight: 900; }
#play .mode span { font-size: 14px; color: var(--dim); }
#play .mode:active { transform: translateY(2px); box-shadow: 0 2px 0 #130c07; }
#play .mode.primary { background: linear-gradient(180deg, #ffc349, #e57f17); border-color: #ffe08a; color: #2b1b10; box-shadow: 0 6px 0 #8a4a0e, 0 14px 24px rgba(0,0,0,.4); }
#play .mode.primary span { color: #4a2a10; }
#play .mode.primary:active { box-shadow: 0 2px 0 #8a4a0e; }
#play .mode.confirm { background: linear-gradient(180deg, #d04a3c, #9c2a22); border-color: #ff9a8a; color: #fff; }
#play .mode.row { flex-direction: row; align-items: center; justify-content: space-between; gap: 16px; }
#play .mode:disabled { opacity: .5; }
#play .mode .pips { display: flex; gap: 7px; flex: none; }
#play .mode .pips i { width: 16px; height: 16px; border-radius: 50%; border: 2px solid rgba(43,27,16,.55); }
#play .mode .pips i.on { background: #2b1b10; border-color: #2b1b10; }
#play .mode .pips i.now { box-shadow: inset 0 0 0 3px #ffc349, inset 0 0 0 6px #2b1b10; }
#play .mode .stack { display: flex; flex-direction: column; gap: 2px; align-items: flex-start; }
#play .ghostrow { display: flex; gap: 10px; margin-top: clamp(8px, calc(var(--vh, 1vh) * 1.4), 12px); }
#play .ghost { flex: 1; min-height: 48px; border-radius: 14px; background: rgba(255,255,255,.06); border: 2px solid rgba(255,255,255,.1); font-weight: 800; font-size: 16px; }
#play .ghost:active { background: rgba(255,255,255,.12); }
#play .minor { display: flex; gap: 16px; justify-content: center; margin-top: 6px; }
#play .minor button { min-height: 44px; padding: 0 8px; color: var(--dim); font-size: 14px; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
#play .homenote { margin: 2px 0 0; font-size: 12px; color: var(--dim); }
#play .homenote.warn { color: #ff9a8a; font-weight: 700; font-size: 13px; }
#play .libback { position: absolute; z-index: 3; top: max(10px, env(safe-area-inset-top)); left: max(12px, env(safe-area-inset-left)); display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px 10px 12px; min-height: 44px; border-radius: 99px; background: #2a1f18; border: 2px solid var(--accent); color: var(--text); font-size: 16px; font-weight: 800; box-shadow: 0 4px 0 rgba(0,0,0,.35); text-decoration: none; }
#play .libback span { font-size: 22px; line-height: 1; color: var(--accent); }
@media (max-height: 560px) { #play .mode span, #play .tagline, #play .homenote { display: none; } #play .mode.primary .pips { display: flex; } }

/* ---------- the table: full-size cards laid out like physical components ---------- */
#play .ptable { --ca: .7; --cb: .6; --ov: 0px; gap: 10px; padding-top: 2px; }
#play .pmain { background: radial-gradient(120% 90% at 50% 30%, #4a2d18 0%, #2a1a0f 60%, #1b110a 100%); border-radius: 18px; margin: 0 8px 8px; padding: 10px; box-shadow: inset 0 0 0 3px #5a3c22, inset 0 0 40px rgba(0,0,0,.55); }
#play .cw { display: block; position: relative; flex: none; width: calc(250px * var(--s)); height: calc(350px * var(--s)); }
#play .cs { display: block; position: absolute; left: 0; top: 0; width: 250px; height: 350px; transform: scale(var(--s)); transform-origin: 0 0; }
#play .cw .cs > div { filter: drop-shadow(0 6px 8px rgba(0,0,0,.55)); }
#play .mat { position: relative; flex: none; display: flex; align-items: flex-start; gap: 10px; height: calc(350px * var(--ca) + 2px); }
#play .stack { flex: none; }
#play .deck { position: relative; display: block; flex: none; width: calc(250px * var(--ca)); height: calc(350px * var(--ca)); border-radius: 12px; }
#play .deck::before, #play .deck::after { content: ""; position: absolute; inset: 0; border-radius: calc(12px * var(--ca)); background: #6e4829; border: 2px solid #a6753f; z-index: 0; }
#play .deck::before { transform: translate(5px, 6px); } #play .deck::after { transform: translate(10px, 12px); background: #4b3019; }
#play .deck .cw { z-index: 1; }
#play .deck.live { outline: 4px solid var(--accent); outline-offset: 5px; animation: pulse 1.4s ease-in-out infinite; }
#play .deck:disabled { opacity: 1; }
#play .cardback { display: block; width: 250px; height: 350px; border-radius: 22px; background: radial-gradient(circle at 50% 42%, rgba(255,214,140,.5) 0, rgba(255,214,140,0) 55%), repeating-linear-gradient(45deg, #5b3b22 0 14px, #6e4829 14px 28px); border: 8px solid #e7b866; box-shadow: 0 6px 10px rgba(0,0,0,.5); }
#play .cardback.none { opacity: .25; }
#play .deck .cnt { position: absolute; z-index: 2; right: -12px; top: -12px; min-width: 38px; height: 38px; padding: 0 8px; border-radius: 99px; background: #1d1712; border: 3px solid #e7b866; color: #fff; font-weight: 900; font-size: 18px; display: flex; align-items: center; justify-content: center; }
#play .known { margin-top: 18px; width: calc(250px * var(--ca)); font-size: 12px; font-weight: 700; color: var(--dim); display: flex; flex-wrap: wrap; gap: 3px 5px; }
#play .known i { font-style: normal; color: var(--text); background: rgba(255,255,255,.1); border-radius: 6px; padding: 1px 6px; }
#play .rollp { display: flex; flex-direction: column; gap: 8px; align-items: center; min-width: 0; flex: 1; max-width: 230px; }
#play .dieb { margin: 0 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; filter: drop-shadow(0 5px 0 rgba(0,0,0,.45)); width: clamp(86px, calc(350px * var(--ca) * .34), 150px); height: clamp(86px, calc(350px * var(--ca) * .34), 150px); }
#play .dugz { flex: none; }
#play .slot { width: calc(250px * var(--ca)); height: calc(350px * var(--ca)); border-radius: calc(22px * var(--ca)); border: 3px dashed rgba(255,255,255,.16); background: rgba(0,0,0,.16); display: flex; align-items: center; justify-content: center; position: relative; }
#play .slot .mcard { position: absolute; inset: -3px; display: block; }
#play .dicez { flex: 1; min-width: 0; align-self: stretch; display: flex; align-items: center; justify-content: center; }
#play .hint { display: flex; flex-direction: column; gap: 6px; align-items: center; font-size: 13px; color: var(--dim); font-weight: 700; }
#play .piles { flex: none; width: 150px; margin-left: auto; height: 100%; display: flex; flex-direction: column; gap: 8px; }
#play .pile { border-radius: 14px; border: 3px dashed rgba(255,255,255,.16); background: rgba(0,0,0,.16); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 6px; color: var(--dim); font-weight: 800; font-size: 13px; text-align: center; min-width: 0; }
#play .pile.discard { flex: none; border-style: dashed; padding: 8px 6px; }
#play .pile.discard .cw { min-height: 24px; }
#play .pile.bankp { flex: 1; border: 3px solid #2b6f9c; background: rgba(43,111,156,.12); }
#play .pile.live { border-color: var(--accent); animation: pulse 1.4s ease-in-out infinite; color: #fff; }
#play .tableau { flex: 1; min-height: 0; display: flex; align-items: flex-start; justify-content: center; gap: 10px; padding: 6px 4px 0; }
#play .tcard { position: relative; display: block; flex: none; border-radius: 12px; transition: transform .12s; }
#play .tableau > * + .tcard { margin-left: var(--ov); }
#play .tcard.broken::before, #play .tcard.off::before { content: ""; position: absolute; inset: 0; z-index: 6; border-radius: 12px; background: rgba(24,14,8,.4); pointer-events: none; }          /* dimmed with a veil, not a filter: filters on a card full of text made the iPad drop pieces of it */
#play .tcard.broken { opacity: .85; }          /* a card you cannot use on this roll is dimmed, never faded out: it is still there */
#play .tcard.done { opacity: .8; transform: rotate(90deg) scale(.8); margin: 0 calc(var(--cb) * 15px); }          /* a card you have used lies on its side until the battle is over */
#play .tcard.elig { outline: 4px solid var(--accent); outline-offset: 3px; transform: translateY(-8px); }
#play .tcard.pick { outline: 4px solid var(--accent); outline-offset: 3px; }
/* the glow that breathes is a ring that only changes its opacity (the card itself is never repainted every frame: that made cards flicker on the iPad) */
#play .tcard.elig::after, #play .tcard.pick::after { content: ""; position: absolute; inset: -7px; border-radius: 16px; box-shadow: 0 0 0 3px rgba(255,177,59,.55); opacity: 0; pointer-events: none; animation: ringpulse 1.2s ease-in-out infinite; }
@keyframes ringpulse { 50% { opacity: 1; } }
#play .tcard .tg { position: absolute; left: 6px; bottom: 6px; z-index: 3; font-size: 12px; font-weight: 800; background: #1d1712; color: #fff; border-radius: 6px; padding: 2px 7px; }
#play .tsep { flex: none; width: 22px; }
/* the Leaderboard lives in the title bar: quiet, compact */
#play .pbar { gap: 12px; padding-top: max(10px, calc(env(safe-area-inset-top) * 0 + 8px)); }
#play .pbar .lb { flex: 1; min-width: 0; padding: 3px 8px 4px; border-radius: 10px; }
#play .pbar .lbhead { font-size: 12px; padding: 0 1px 2px; flex-wrap: nowrap; white-space: nowrap; overflow: hidden; gap: 8px; }
#play .pbar .lbhead span:first-child { overflow: hidden; text-overflow: ellipsis; }
#play .pbar .lbcells { gap: 2px; }
#play .pbar .lbc { min-height: 34px; border-radius: 6px; padding: 1px 0; }
#play .pbar .lbc .ln { font-size: 13px; line-height: 1; font-weight: 800; }
#play .pbar .lbc .lm { min-height: 14px; }
#play .pbar .mk { width: 14px; height: 14px; font-size: 9px; }
#play .pbar .crownmk { font-size: 14px; }
/* the Monster ladders: the damage the next one deals is lit; what is still to come is an outline; what you have met is struck out */
#play .mset .lad i { background: transparent; color: #ff9a8a; border: 2px solid #8a3a34; }
#play .mset .lad i.next { background: #cf2f2f; color: #fff; border-color: #fff; box-shadow: 0 0 0 2px #cf2f2f, 0 0 10px rgba(255,80,60,.7); }
#play .mset .lad i.met { background: #3a302c; color: #8f8077; border-color: #4a3d38; text-decoration: line-through; opacity: .8; box-shadow: none; }
/* the die: a hexagon with D10 written on it */
#play .d10 .dbody { fill: #fffaf0; stroke: #1d1712; stroke-width: 5; }
#play .d10 .dfacet { fill: none; stroke: #cdbf9f; stroke-width: 2.5; }
#play .d10 .dword { fill: #7a6a52; font-weight: 900; font-size: 26px; font-family: inherit; letter-spacing: .02em; }
#play .d10 .dnum { font-size: 46px; }
#play .d10 .dnum.ten { font-size: 38px; }

/* ---------- Prep: the pack tears open, the kit says how many ---------- */
#play .kitbar b, #play .kitbar .count { font-size: 26px; font-weight: 900; }
#play .kitbar .count { color: var(--accent); }
#play .kitnote { margin: 0 0 6px; text-align: center; color: var(--dim); font-size: 15px; font-weight: 600; }
#play .kitnote .ic { width: 1.1em; height: 1.1em; vertical-align: -.2em; }
#play .panel.prep { position: relative; }
#play .panel.prep .foot { justify-content: flex-end; }
#play .panel.prep .foot .btn { min-width: 220px; min-height: 60px; font-size: 22px; }
#play .panel.prep .scroll { display: flex; flex-direction: column; justify-content: center; gap: 12px; }
#play .tear { position: absolute; inset: 0; z-index: 6; pointer-events: none; display: flex; align-items: center; justify-content: center; }
@keyframes dealin { 0% { transform: translate(var(--dx), 20px) scale(.2) rotate(-8deg); opacity: 0; } 70% { opacity: 1; } 100% { transform: none; opacity: 1; } }


/* ---------- the top of the screen stays clear of the iPad status bar ---------- */
:root { --top: calc(max(env(safe-area-inset-top, 0px), 24px) + 8px); }
#play.scaled { --top: calc(max(env(safe-area-inset-top, 0px) / var(--k, 1), 4px) + 6px); }          /* a phone on its side has no status bar to keep clear of */
#play { padding-top: 0; }
#play .pbar { padding-top: var(--top); }
#play .home { padding-top: var(--top); }
#play .libback { top: var(--top); }
#play .gmenu { top: calc(var(--top) + 64px); }
#play .panel { padding-top: var(--top); }
#play .panel.setup { padding-top: var(--top); }
#play .tableau, #play .mat { }
/* ---------- the main menu ---------- */
#play .logo { line-height: 1.02; }
#play .logo .l1 { padding-bottom: .05em; }
#play .logo .l2 { margin-top: -.06em; line-height: 1.02; }
#play .mode { align-items: center; justify-content: center; text-align: center; }
#play .mode b { font-size: 26px; }
#play .homenote.warn { margin-top: 10px; }
#play .hero2 .htrack { position: absolute; left: 23px; top: 10px; display: flex; gap: 3px; }
#play .hero2 .hc { font-style: normal; width: 44px; height: 42px; border-radius: 8px; background: #fffaf0; color: #1d1712; font-weight: 800; font-size: 18px; display: flex; align-items: center; justify-content: center; border: 3px solid #e8344e; opacity: .5; transition: background .25s, opacity .25s; }
#play .hero2 .hc.lit { opacity: 1; background: #f9d6dc; }
#play .hero2 .hc.now { opacity: 1; background: #e8344e; color: #fff; font-size: 22px; box-shadow: 0 0 14px rgba(232,52,78,.8); }
#play .hero2 .hdeck { position: absolute; left: 40px; top: 120px; width: 200px; height: 280px; }
#play .hero2 .hlayers i { position: absolute; left: 0; top: 0; width: 200px; height: 280px; border-radius: 12px; background: #6e4829; border: 2px solid #a6753f; box-shadow: 0 2px 3px rgba(0,0,0,.35); }
#play .hero2 .hdeck .cardback { position: absolute; left: 0; top: 0; transform: scale(.8); transform-origin: 0 0; z-index: 1; }
#play .hero2 .hcnt { position: absolute; z-index: 2; right: -14px; top: -14px; min-width: 38px; height: 38px; padding: 0 8px; border-radius: 99px; background: #1d1712; border: 3px solid #e7b866; color: #fff; font-weight: 900; font-size: 18px; display: flex; align-items: center; justify-content: center; }
#play .hero2 .hslot { position: absolute; left: 310px; top: 120px; width: 200px; height: 280px; border-radius: 18px; border: 3px dashed rgba(255,255,255,.22); background: rgba(0,0,0,.16); }
#play .hero2 .hslot .cw { position: absolute; left: -3px; top: -3px; }
#play .hero2 .hslot > span { display: block; }
#play .hero2 .hbank { position: absolute; left: 40px; top: 450px; width: 470px; height: 74px; border-radius: 16px; border: 3px solid #2b6f9c; background: rgba(43,111,156,.16); display: flex; align-items: center; justify-content: center; gap: 10px; font-weight: 900; font-size: 40px; color: #fff; }
#play .hero2 .hbank .ic { width: 42px; height: 42px; }
#play .hero2 .hbank small { font-size: 18px; color: var(--dim); font-weight: 800; letter-spacing: .08em; text-transform: uppercase; margin-left: 8px; }
#play .hero2 .hgems.bump { animation: bump .35s ease-out; display: inline-block; }
#play .hero2 .hbanner { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; opacity: 0; pointer-events: none; z-index: 5; background: radial-gradient(ellipse 48% 34% at 50% 48%, rgba(14,8,5,.82), rgba(14,8,5,.5) 65%, rgba(14,8,5,0) 100%); }
#play .hero2 .hbanner span { display: block; padding: 10px 40px 14px; border-radius: 26px; background: #1a0f09; border: 5px solid currentColor; font-size: 92px; font-weight: 900; letter-spacing: -2px; line-height: 1; box-shadow: 0 10px 0 rgba(0,0,0,.5), 0 0 40px currentColor; }
#play .hero2 .hbanner .ic { width: .8em; height: .8em; vertical-align: -.1em; }
#play .hero2 .hbanner.show { animation: hbin .5s cubic-bezier(.2,.8,.3,1) both; }
#play .hero2 .hbanner.boom { color: #ff6a56; }
#play .hero2 .hbanner.bank { color: #ffd54a; }
#play .hero2 .hbanner.bank span { font-size: 78px; }
@keyframes hbin { 0% { opacity: 0; } 100% { opacity: 1; } }
#play .hero2 .hbanner.show span { animation: boomin .5s cubic-bezier(.2,.8,.3,1) both; }
#play .hero2 .hdmg { position: absolute; left: 0; top: 0; z-index: 6; display: inline-flex; align-items: center; gap: 6px; padding: 6px 18px 6px 10px; border-radius: 99px; background: #cf2f2f; color: #fff; border: 4px solid #fff; font-weight: 900; font-size: 46px; line-height: 1; box-shadow: 0 6px 0 rgba(0,0,0,.45), 0 0 26px rgba(255,70,50,.9); pointer-events: none; opacity: 0; }
#play .hero2 .hdmg .ic { width: 44px; height: 44px; }
#play .hero2 .htrack.hurt { animation: hurt .5s ease-out; }
@keyframes hurt { 0% { transform: translateX(0); } 15% { transform: translateX(-10px); } 35% { transform: translateX(9px); } 55% { transform: translateX(-6px); } 75% { transform: translateX(3px); } 100% { transform: none; } }
/* ---------- Settings and How to play: a header with a back button, then a list ---------- */
#play .shead { display: flex; align-items: center; gap: 14px; padding: 4px 0 8px; flex: none; }
#play .shead h2 { margin: 0; font-size: 28px; }
#play .shead .back { min-height: 44px; padding: 8px 16px; font-size: 16px; font-weight: 800; }
#play .slist { display: flex; flex-direction: column; gap: 10px; max-width: 720px; margin: 8px auto 0; }
#play .srow { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 18px; border-radius: 16px; background: var(--panel); border: 2px solid var(--line); }
#play .srow .stext { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
#play .srow .stext b { font-size: 20px; }
#play .srow .stext span { font-size: 14px; color: var(--dim); }
#play .srow .btn { flex: none; min-width: 150px; }
#play .seg { display: inline-flex; gap: 6px; flex: none; }
#play .seg button { min-width: 46px; min-height: 46px; border-radius: 12px; background: rgba(255,255,255,.08); border: 2px solid var(--line); font-weight: 900; font-size: 20px; }
#play .seg button.on { background: var(--accent); color: #1c1410; border-color: #fff; }
#play .vers { text-align: center; color: var(--dim); font-size: 12px; margin: 14px 0 0; }
#play .how { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; max-width: 1000px; margin: 8px auto; }
@media (max-aspect-ratio: 1/1) { #play .how { grid-template-columns: 1fr; } }
#play .hcard { background: var(--panel); border: 2px solid var(--line); border-radius: 16px; padding: 12px 14px 16px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
#play .hcard b { font-size: 21px; }
#play .hcard p { margin: 0; font-size: 16px; line-height: 1.35; color: var(--text); }
#play .hpic { height: 160px; display: flex; align-items: center; justify-content: center; gap: 10px; }
#play .hmini.glow { filter: drop-shadow(0 0 8px var(--accent)); outline: 3px solid var(--accent); outline-offset: 2px; border-radius: 8px; }
#play .hmini .cardback { border-width: 8px; }
#play .harrow { font-size: 34px; color: var(--dim); font-weight: 900; }
#play .hdie { width: 70px; height: 70px; }
#play .hbankpic, #play .hsafe { display: inline-flex; align-items: center; gap: 6px; font-weight: 900; font-size: 30px; padding: 10px 16px; border-radius: 14px; border: 3px solid #2b6f9c; background: rgba(43,111,156,.16); }
#play .hbankpic .ic { width: 32px; height: 32px; }
#play .hsafe { border-color: var(--good); color: var(--good); }
#play .helppanel { position: fixed; inset: 0; z-index: 15; background: var(--bg); display: flex; flex-direction: column; padding: var(--top) 20px 10px; }
#play .hline { max-width: 1000px; margin: 14px auto 6px; font-size: 18px; text-align: center; }
#play .hline .ic { width: 1.1em; height: 1.1em; vertical-align: -.2em; }
#play .fine { max-width: 1000px; margin: 10px auto; color: var(--dim); font-size: 14px; }
#play .fine summary { min-height: 44px; display: flex; align-items: center; font-weight: 800; }
#play .fine li { margin: 4px 0; }

#play .slot.stacked::before, #play .slot.stacked::after { content: ""; position: absolute; inset: 0; border-radius: calc(22px * var(--ca)); background: #e9dfc9; border: 2px solid rgba(0,0,0,.35); z-index: -1; }
#play .slot.stacked::before { transform: translate(5px, 6px); } #play .slot.stacked::after { transform: translate(10px, 12px); background: #cbbf9f; z-index: -2; }
#play .slot.stacked { isolation: isolate; border-style: solid; border-color: transparent; background: transparent; }
#play .piles { width: 150px; }
#play .tableau { align-items: center; }

#play .pbar.slim { position: absolute; z-index: 12; top: calc(var(--top) + 10px); right: max(10px, env(safe-area-inset-right)); padding: 0;          /* the same spot as on the dig screen */ }
#play .pbar .pgrow { flex: 1; }
#play .keepsay { margin: 0; font-size: 22px; font-weight: 800; color: var(--text); text-align: center; }
#play .tcard.arrive { animation: arrive .5s cubic-bezier(.2,.8,.3,1) backwards; }
@keyframes arrive { 0% { transform: translateY(170px) scale(.5); opacity: 0; } 100% { transform: none; opacity: 1; } }

#play .dieb { width: min(100%, calc(350px * var(--ca) * .56)); height: auto; aspect-ratio: 1; }
#play .dieb .d10 { width: 100%; height: 100%; }
#play .rollp { max-width: none; width: 100%; }
#play .tapword { font-size: 22px; }
#play .calc { font-size: 26px; font-weight: 800; color: var(--dim); text-align: center; }
#play .calc b { display: inline; font-size: 44px; color: #fff; }
#play .hint { flex-direction: row; flex-wrap: wrap; justify-content: center; font-size: 15px; font-weight: 800; color: var(--accent); }
#play .deck .dcap-unused { position: absolute; z-index: 3; left: 8%; right: 8%; bottom: 12px; padding: 8px 6px; border-radius: 12px; background: rgba(20,12,8,.88); border: 2px solid var(--accent); color: #fff; font-size: 16px; font-weight: 800; line-height: 1.2; text-align: center; }

#play .dieb.live { position: relative; filter: drop-shadow(0 0 20px rgba(255,177,59,.85)) drop-shadow(0 6px 0 rgba(0,0,0,.45)); }
#play .dieb.live::after { content: ""; position: absolute; inset: -4px; border-radius: 24px; box-shadow: 0 0 34px 10px rgba(255,200,90,.95); opacity: 0; pointer-events: none; animation: ringpulse 1.3s ease-in-out infinite; }          /* (the glow breathes by changing its opacity only: animating a filter or a shadow repaints the die every frame, and the iPad flickers) */
#play .dieb.live .d10 { animation: dbounce 1.3s ease-in-out infinite; }
#play .dieb.live .tapword { font-size: 20px; white-space: nowrap; background: var(--accent); color: #1c1410; padding: 6px 16px; border-radius: 99px; letter-spacing: .04em; }
@keyframes glowpulse { 0%, 100% { filter: drop-shadow(0 0 14px rgba(255,177,59,.7)) drop-shadow(0 6px 0 rgba(0,0,0,.45)); } 50% { filter: drop-shadow(0 0 34px rgba(255,200,90,1)) drop-shadow(0 6px 0 rgba(0,0,0,.45)); } }
@keyframes dbounce { 0%, 100% { transform: translateY(0) rotate(0); } 25% { transform: translateY(-8px) rotate(-4deg); } 55% { transform: translateY(0) rotate(3deg); } }

/* the bottom row: Mine, flip spot, Bank (all card-sized) and, to their right, the action zone */
#play .piles { flex: none; width: calc(250px * var(--ca)); height: calc(350px * var(--ca)); margin-left: 0; }
#play .pile.bankp { height: 100%; }
#play .pile.bankp .gemline { font-size: 38px; }
#play .pile.bankp .gemline svg { width: 40px; height: 40px; }
#play .dicez { flex: 1; min-width: 0; align-self: stretch; display: flex; align-items: center; justify-content: center; }
#play .action { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; width: 100%; }
#play .aprompt { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px 12px; font-size: 21px; font-weight: 800; color: var(--text); text-align: center; line-height: 1.25; }
#play .arow { display: flex; align-items: center; justify-content: center; gap: 18px; flex-wrap: wrap; }
#play .astack { display: flex; flex-direction: column; align-items: center; gap: 10px; }
#play .takedmg { min-height: 64px; padding: 10px 22px; border-radius: 18px; background: linear-gradient(180deg, #ff8a4a, #e0481c); border: 3px solid #ffd2b0; color: #fff; font-size: 24px; font-weight: 900; box-shadow: 0 6px 0 #7a2a0c, 0 12px 20px rgba(0,0,0,.4); position: relative; }
#play .takedmg::after { content: ""; position: absolute; inset: -5px; border-radius: 22px; box-shadow: 0 0 0 4px rgba(255,177,59,.6); opacity: 0; pointer-events: none; animation: ringpulse 1.4s ease-in-out infinite; }
#play .takedmg.sure::after { display: none; }
#play .takedmg .ic { display: inline-block; width: 1.15em; height: 1.15em; vertical-align: -.2em; }
#play .takedmg.lethal { background: linear-gradient(180deg, #ff5b4a, #b81d12); border-color: #fff; }
#play .takedmg:active { transform: translateY(3px); box-shadow: 0 2px 0 #7a2a0c; }
#play .rollp, #play .hint { }
#play .dieb { width: clamp(96px, calc(350px * var(--ca) * .5), 170px); }

/* where you are: only what you can do now is bright; a step line says which step you are on; a stamp says how the Monster ended */
#play .deck:disabled, #play .pile:disabled { opacity: .38; filter: saturate(.5); }
#play .stamp { position: absolute; left: 50%; top: 40%; z-index: 5; transform: translate(-50%, -50%) rotate(-14deg); padding: 4px 16px; border: 5px solid currentColor; border-radius: 10px; font-size: 32px; font-weight: 900; letter-spacing: .06em; text-transform: uppercase; background: rgba(255,255,255,.9); box-shadow: 0 6px 0 rgba(0,0,0,.35); animation: stampin .35s cubic-bezier(.2,.8,.3,1) both; pointer-events: none; }
#play .stamp.survived { color: #168a4a; }
#play .stamp.defeated { color: #7a3fb8; }
@keyframes stampin { 0% { transform: translate(-50%, -50%) rotate(-14deg) scale(2.2); opacity: 0; } 70% { transform: translate(-50%, -50%) rotate(-14deg) scale(.94); opacity: 1; } 100% { transform: translate(-50%, -50%) rotate(-14deg) scale(1); opacity: 1; } }
#play .action .d10.fx-tumble { animation-duration: .55s; }

/* "Use all" is a real button: bright, raised, impossible to miss */
#play .aprompt .chip[data-p=triggerall] { min-height: 52px; padding: 8px 22px; border-radius: 16px; border: 3px solid #e9d4ff; background: linear-gradient(180deg, #a15be0, #6d2fb0); color: #fff; font-size: 20px; font-weight: 900; box-shadow: 0 5px 0 #3b1766, 0 10px 18px rgba(0,0,0,.4); }
#play .aprompt .chip[data-p=triggerall]:active { transform: translateY(3px); box-shadow: 0 2px 0 #3b1766; }

/* the roll is open until you use a card, then it is locked in */
#play .dieb { position: relative; }
#play .dlock { position: absolute; right: -10px; top: -10px; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid #fff; box-shadow: 0 4px 0 rgba(0,0,0,.4); }
#play .dlock svg { width: 26px; height: 26px; }
#play .dlock.open { background: var(--good); color: #0b3a22; animation: pulse 1.6s ease-in-out infinite; }
#play .dlock.shut { background: #6b5f55; color: #e9dccb; border-color: #a99a8a; }
#play .rerollbtn { display: inline-flex; align-items: center; gap: 10px; min-height: 52px; padding: 6px 18px; border-radius: 16px; border: 3px solid #bff0d3; background: linear-gradient(180deg, #3cc97a, #1c8a4d); color: #fff; font-size: 20px; font-weight: 900; box-shadow: 0 5px 0 #0b4727, 0 10px 18px rgba(0,0,0,.4); }
#play .rerollbtn .ic { width: 28px; height: 28px; }
#play .rerollbtn small { font-size: 13px; font-weight: 800; opacity: .85; }
#play .rerollbtn:active { transform: translateY(3px); box-shadow: 0 2px 0 #0b4727; }
#play .lockednote { font-size: 16px; font-weight: 800; color: var(--dim); }

/* a Mystery Box: the others fall away, the extra card is turned over */
#play .revealrow { position: relative; display: flex; justify-content: center; align-items: center; gap: 14px; min-height: 120px; }
#play .keptcard, #play .flipcard { display: block; position: relative; flex: none; }
#play .keptcard { animation: keptmove .6s ease-out 1.1s backwards; }
#play .ghostcard { position: absolute; left: 50%; top: 0; margin-left: calc(var(--gx) - 50%); display: block; pointer-events: none; animation: ghostaway .7s ease-in calc(.35s + var(--i) * .1s) forwards; }
#play .flipcard { perspective: 900px; }
#play .flipcard .fback, #play .flipcard .ffront { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; transition: none; }
#play .flipcard .fback { display: flex; align-items: stretch; transform: rotateY(0deg); animation: revealback 1.8s ease-in-out both; }
#play .flipcard .fback .cardback { width: 100%; height: 100%; border-radius: 12px; transform: none; }
#play .flipcard .ffront { animation: revealfront 1.8s ease-in-out both; }
#play .flipcard { animation: dealin .5s cubic-bezier(.2,.8,.3,1) calc(.9s + var(--i) * .15s) backwards; }
@keyframes ghostaway { 0% { transform: none; opacity: 1; } 100% { transform: translateY(160px) rotate(10deg) scale(.6); opacity: 0; } }
@keyframes keptmove { 0% { transform: translateX(calc(var(--gx, 0px) * 0)); } 100% { transform: none; } }
@keyframes revealback { 0%, 55% { transform: rotateY(0deg); } 80%, 100% { transform: rotateY(180deg); } }
@keyframes revealfront { 0%, 55% { transform: rotateY(-180deg); } 80%, 100% { transform: rotateY(0deg); } }

/* ---------- a table, not a screen: felt, a wooden rail, a cardboard player board, printed spaces with tokens on them ---------- */
#play .pmain { position: relative; margin: 0 8px 8px; padding: 12px; border-radius: 22px; border: 12px solid #7a4d28; border-image: none;
  background-color: #46301f; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 .86  0 0 0 0 .66  0 0 0 .16 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"), radial-gradient(120% 95% at 50% 30%, rgba(255,214,160,.12) 0%, rgba(0,0,0,0) 55%, rgba(0,0,0,.5) 100%);
  box-shadow: 0 0 0 3px #2b180a, inset 0 0 0 3px #2b180a, inset 0 0 60px rgba(0,0,0,.7), 0 16px 30px rgba(0,0,0,.6); }
#play .pmain::before { content: ""; position: absolute; inset: 6px; border: 2px dashed rgba(255,226,170,.22); border-radius: 14px; pointer-events: none; }
#play .drill { position: relative; gap: 18px; padding: 12px 16px 14px; border: 4px solid #6b4a27; border-radius: 16px; color: #3a2a18;
  background-color: #cdb58a; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .25  0 0 0 0 .15  0 0 0 0 .05  0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"), linear-gradient(135deg, rgba(255,255,255,.28), rgba(0,0,0,.1));
  box-shadow: 0 8px 0 #3f2a14, 0 16px 24px rgba(0,0,0,.55), inset 0 0 0 3px rgba(255,255,255,.28); }
#play .drill::after { content: ""; position: absolute; inset: 5px; border: 2px solid rgba(90,60,28,.45); border-radius: 11px; pointer-events: none; }
#play .tlab svg { filter: drop-shadow(0 1px 0 rgba(255,255,255,.4)); }
#play .track { border: 0; padding: 0; gap: 4px; width: calc(var(--col) * var(--n) + 4px * (var(--n) - 1)); }
#play .track.live { animation: none; outline: 3px solid #1c8a4d; outline-offset: 4px; border-radius: 12px; }
#play .tc { height: 44px; border-radius: 10px; border: 2px solid #8a6c3c; background: #ead9b7; color: #4a3520; opacity: 1; font-family: var(--font); font-weight: 800; font-size: 20px;
  box-shadow: inset 0 3px 6px rgba(70,42,12,.45), 0 1px 0 rgba(255,255,255,.55); position: relative; }
#play .tc b { font-weight: inherit; }
#play .tc.lit { background: #ead9b7; opacity: 1; }
#play .tc:not(.lit):not(.now) { opacity: 1; background: #ead9b7; }
#play .tc.now { background: #ead9b7; border-color: #8a6c3c; font-size: inherit; text-shadow: none; opacity: 1; }
#play .tc.now b { position: absolute; left: 50%; top: 50%; width: 46px; height: 46px; margin: -26px 0 0 -23px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 900; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.6);
  background: radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--tc) 55%, #fff), var(--tc) 58%, color-mix(in srgb, var(--tc) 55%, #000)); border: 3px solid color-mix(in srgb, var(--tc) 60%, #000); box-shadow: 0 6px 0 color-mix(in srgb, var(--tc) 45%, #000), 0 10px 12px rgba(0,0,0,.5); }
#play .mpile h4 { color: #5a4426; }
#play .mset .lad i { background: #ead9b7; color: #7a1d1d; border: 2px solid #8a6c3c; box-shadow: inset 0 2px 4px rgba(70,42,12,.4); font-family: var(--font); }
#play .mset .lad i.next { position: relative; background: radial-gradient(circle at 34% 28%, #ff8a7a, #cf2f2f 60%, #8c1414); color: #fff; border-color: #6b0f0f; box-shadow: 0 4px 0 #5e0b0b, 0 8px 10px rgba(0,0,0,.45); transform: translateY(-3px); }
#play .mset .lad i.met { background: #bda57a; color: #6a5636; border-color: #8a6c3c; box-shadow: inset 0 2px 4px rgba(70,42,12,.4); text-decoration: line-through; opacity: .85; }
/* the Leaderboard is a little cardboard strip with discs on it */
#play .pbar .lb { color: #3a2a18; border: 3px solid #6b4a27; border-radius: 10px; background-color: #cdb58a; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .25  0 0 0 0 .15  0 0 0 0 .05  0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"), linear-gradient(135deg, rgba(255,255,255,.28), rgba(0,0,0,.1)); box-shadow: 0 5px 0 #3f2a14, 0 10px 14px rgba(0,0,0,.5); }
#play .pbar .lbhead { color: #4a3520; font-weight: 800; }
#play .pbar .lbc { background: #ead9b7; border: 2px solid #8a6c3c; color: #4a3520; box-shadow: inset 0 2px 4px rgba(70,42,12,.4); }
#play .pbar .lbc.free { background: #f0d68e; }
#play .pbar .lbc.here { border-color: #1d1712; box-shadow: 0 0 0 2px #fff, inset 0 2px 4px rgba(70,42,12,.4); background: #fff3d4; color: #1d1712; }
#play .pbar .mk { box-shadow: 0 2px 0 rgba(0,0,0,.45), 0 4px 5px rgba(0,0,0,.35); background-image: radial-gradient(circle at 34% 28%, rgba(255,255,255,.55), rgba(255,255,255,0) 60%); }
#play .pbar .mk.pledge { background-color: transparent; }
#play .pbar .crownmk { color: #8a6a10; text-shadow: 0 1px 0 rgba(255,255,255,.5); }
#play .pbar .crownmk.mine { color: #c98a00; text-shadow: 0 0 8px rgba(255,190,60,.8); }
/* the Bank: a tray with your gems in it */
#play .pile.bankp { position: relative; overflow: hidden; background: linear-gradient(180deg, #5a3a1d, #3a2310); border: 4px solid #8a5a2c; box-shadow: inset 0 6px 14px rgba(0,0,0,.6), 0 4px 0 #24140a; }
#play .pile.bankp .gpile { position: absolute; left: 50%; bottom: 14px; width: 150px; height: 80px; margin-left: -75px; pointer-events: none; }
#play .pile.bankp .gpile i { position: absolute; width: 24px; height: 24px; filter: drop-shadow(0 2px 2px rgba(0,0,0,.6)); }
#play .pile.bankp .gemline, #play .pile.bankp span:last-child { position: relative; z-index: 1; }

/* the tally: a thermometer of packs beside the sum */
#play .eq button.t { font: inherit; color: inherit; cursor: pointer; touch-action: manipulation; }
#play .eq button.t.asked { box-shadow: 0 0 0 3px var(--accent); }
#play .tnote { margin: 0; min-height: 56px; max-width: 420px; text-align: center; font-size: 22px; font-weight: 800; line-height: 1.25; color: var(--text); }
#play .tallytop { position: fixed; top: max(16px, env(safe-area-inset-top)); left: 0; right: 0; margin: 0; text-align: center; pointer-events: none; z-index: 2; }
#play .tallyrow { display: flex; align-items: center; justify-content: center; gap: 56px; width: 100%; }
#play .tallymain { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; min-width: 330px; min-height: 360px; }
#play .pop { animation: popin .45s cubic-bezier(.2,.8,.3,1) backwards; }
@keyframes popin { 0% { transform: scale(.4); opacity: 0; } 70% { transform: scale(1.12); opacity: 1; } 100% { transform: none; } }
#play .gchart { position: relative; width: 380px; height: min(calc(var(--vh, 1vh) * 58), 520px); flex: none; }
#play .gtube { position: absolute; left: 70px; top: 0; bottom: 0; width: 34px; border-radius: 17px; background: #1b110a; border: 4px solid #6b4a27; box-shadow: inset 0 4px 10px rgba(0,0,0,.7); overflow: hidden; }
#play .gfill { position: absolute; left: 0; right: 0; bottom: 0; height: var(--lv); background: linear-gradient(180deg, #ffe08a, #ff9a2b 45%, #e5481c); transition: height 1.3s cubic-bezier(.3,.8,.3,1); box-shadow: 0 0 18px rgba(255,160,50,.8); }
#play .gbubble { position: absolute; left: 112px; bottom: calc(var(--lv) - 22px); height: 44px; padding: 0 14px; border-radius: 99px; background: #fffaf0; color: #1d1712; font-weight: 900; font-size: 24px; display: flex; align-items: center; gap: 4px; box-shadow: 0 4px 0 rgba(0,0,0,.4); transition: bottom 1.3s cubic-bezier(.3,.8,.3,1); z-index: 2; }
#play .gbubble .ic { width: 24px; height: 24px; }
#play .grow { position: absolute; left: 0; right: 0; height: 0; display: flex; align-items: center; }
#play .gat { position: absolute; left: 0; width: 56px; text-align: right; transform: translateY(-50%); font-size: 18px; font-weight: 800; color: var(--dim); }
#play .gtick { position: absolute; left: 62px; width: 148px; height: 3px; transform: translateY(-50%); background: #6b4a27; border-radius: 2px; }
#play .gname { position: absolute; left: 216px; transform: translateY(-50%); font-size: 18px; font-weight: 800; color: #8a7a64; white-space: nowrap; }
#play .gname b { display: inline-block; min-width: 40px; }
#play .grow.reached .gname { color: var(--text); } #play .grow.reached .gtick { background: var(--pc); } #play .grow.reached .gat { color: var(--text); }
#play .grow.got .gname { color: #1c1410; background: var(--pc); padding: 4px 12px; border-radius: 99px; margin-left: -12px; animation: pulse 1.4s ease-in-out infinite; font-size: 20px; }
#play .gmore { position: absolute; left: 0; right: 0; bottom: -34px; text-align: center; font-size: 16px; font-weight: 800; color: var(--accent); }

/* opening a pack: it shakes, bursts in light, and the cards are dealt out one at a time, face down, then turned over */
#play .pcard.deal { animation: dealin .45s cubic-bezier(.2,.8,.3,1) backwards; animation-delay: calc(.62s + var(--i) * .2s); }
#play .pcard .dback { position: absolute; inset: 0; z-index: 4; display: block; animation: backflip .7s linear both; animation-delay: calc(.98s + var(--i) * .2s); pointer-events: none; }
#play .pcard .dback .cardback { width: 100%; height: 100%; border-radius: 12px; transform: none; border-width: 6px; }
#play .pcard .pface { display: block; animation: faceflip .7s linear both; animation-delay: calc(.98s + var(--i) * .2s); }
#play .pcard.deal::after { content: ""; position: absolute; inset: -6px; border-radius: 16px; border: 4px solid var(--tc); opacity: 0; pointer-events: none; animation: glowring .8s ease-out both; animation-delay: calc(1.3s + var(--i) * .2s); }
@keyframes backflip { 0%, 45% { transform: scaleX(1); } 50%, 100% { transform: scaleX(0); } }
@keyframes faceflip { 0%, 49% { transform: scaleX(0); } 100% { transform: scaleX(1); } }
@keyframes glowring { 0% { opacity: .95; transform: scale(.96); box-shadow: 0 0 0 0 var(--tc); } 100% { opacity: 0; transform: scale(1.06); box-shadow: 0 0 40px 10px var(--tc); } }
#play .tear .rays { position: absolute; left: 50%; top: 50%; width: 900px; height: 900px; margin: -450px 0 0 -450px; border-radius: 50%; background: repeating-conic-gradient(from 0deg, rgba(255,240,190,.55) 0 6deg, rgba(255,240,190,0) 6deg 18deg); -webkit-mask: radial-gradient(closest-side, #000 10%, transparent 78%); mask: radial-gradient(closest-side, #000 10%, transparent 78%); opacity: 0; animation: raysin 1.5s ease-out both; }
#play .tear .shock { position: absolute; left: 50%; top: 50%; width: 220px; height: 220px; margin: -110px 0 0 -110px; border-radius: 50%; border: 8px solid #fff3c4; opacity: 0; animation: shockin 1.2s ease-out .45s both; }
#play .tear .sparks i { position: absolute; left: 50%; top: 50%; font-style: normal; font-size: var(--s); color: #ffe9a0; text-shadow: 0 0 12px #ffb62e; opacity: 0; animation: sparkout 1.1s ease-out .5s both; }
@keyframes raysin { 0%, 25% { opacity: 0; transform: rotate(0) scale(.4); } 40% { opacity: 1; } 100% { opacity: 0; transform: rotate(40deg) scale(1.15); } }
@keyframes shockin { 0% { opacity: 1; transform: scale(.3); } 100% { opacity: 0; transform: scale(3.2); } }
@keyframes sparkout { 0% { opacity: 0; transform: translate(-50%, -50%) scale(.3); } 20% { opacity: 1; } 100% { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1.2) rotate(120deg); } }
#play .pile.bankp.live { animation: none; }

/* drawing a card: off the Mine, face down, turning over as it slides into the flip spot */
#play .slot .mcard, #play .hero2 .hslot { perspective: 1400px; }
#play .draw { display: block; position: relative; transform-style: preserve-3d; -webkit-transform-style: preserve-3d; --from: calc(-250px * var(--ca, .7) - 10px); animation: drawflip .55s cubic-bezier(.3,.7,.3,1) both; }
#play .hero2 .draw { --from: -270px; }
#play .draw .drface { display: block; backface-visibility: hidden; -webkit-backface-visibility: hidden; transform: rotateY(180deg); }
#play .draw .drback { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; display: block; }
#play .landing { display: block; animation: shakeland .35s ease-out .5s both; }
@keyframes drawflip { 0% { transform: translateX(var(--from)) rotateY(0deg) scale(.96); } 100% { transform: translateX(0) rotateY(180deg) scale(1); } }
@keyframes shakeland { 0% { transform: translate(0, -6px); } 30% { transform: translate(-6px, 0); } 55% { transform: translate(5px, 0); } 80% { transform: translate(-2px, 0); } 100% { transform: none; } }

/* the Starter Kit: big step title, your places on top, the rest of your cards below */
#play .kitbar b, #play .kitbar .count { font-size: 42px; line-height: 1.1; }
#play .keepsay { font-size: 22px; }
#play .kslots { display: flex; justify-content: center; gap: 14px; margin: 6px 0 4px; }
#play .kslot { position: relative; flex: none; border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }
#play .kslot.empty { border: 3px dashed rgba(255,255,255,.28); background: rgba(255,255,255,.04); color: var(--dim); font-weight: 800; font-size: 16px; }
#play .kslot .kgem { width: 44px; height: 44px; opacity: .8; }
#play .kslot.drophere { outline: 4px solid var(--accent); outline-offset: 4px; background: rgba(255,177,59,.12); }
#play .kslot .pcard { margin: 0; }
#play .poolhead { text-align: center; color: var(--dim); font-weight: 800; letter-spacing: .1em; text-transform: uppercase; font-size: 14px; margin: 6px 0 2px; }
#play .cards.pool { gap: 12px; }
#play .pcard[data-p=kitpick] { touch-action: none; margin-bottom: 24px; }
#play .pcard[data-p=pick] { touch-action: none; }
#play .kslot .kplus { font-size: 20px; font-weight: 800; color: var(--dim); text-transform: uppercase; letter-spacing: .1em; }
#play .kslot { margin-bottom: 0; }
#play .pcard.dragging { opacity: .35; }
.dragghost { filter: drop-shadow(0 16px 20px rgba(0,0,0,.6)); }
#play .pcard .ctag { position: absolute; z-index: 3; left: 50%; bottom: -24px; transform: translateX(-50%); padding: 2px 10px; border-radius: 0 0 8px 8px; font-size: 13px; font-weight: 900; letter-spacing: .06em; text-transform: uppercase; background: #1d1712; color: #fff; white-space: nowrap; }
#play .pcard .ctag.new { background: var(--accent); color: #1c1410; }
#play .pcard .ctag.last { background: #2b6f9c; }
#play .sweep { position: absolute; inset: 0; z-index: 7; pointer-events: none; overflow: hidden; }
#play .sweepcard { position: absolute; left: 50%; top: 34%; margin-left: -63px; width: 125px; height: 175px; display: block; animation: sweepaway .8s cubic-bezier(.5,0,.8,.4) both; animation-delay: calc(.1s + var(--i) * .09s); }
@keyframes sweepaway { 0% { transform: translate(var(--sx), 0) scale(1) rotate(0); opacity: 1; } 100% { transform: translate(calc(-calc(var(--vw, 1vw) * 50) + 80px - 63px), calc(-calc(var(--vh, 1vh) * 34) + 10px)) scale(.28) rotate(-18deg); opacity: .1; } }
#play .kfirst .pcard { animation: dealin .45s cubic-bezier(.2,.8,.3,1) backwards; animation-delay: calc(.6s + var(--i) * .07s); }
#play .under { position: absolute; left: 0; top: 0; display: block; z-index: 0; }
#play .draw { z-index: 1; }
#play .hero2 .hslot .cw { position: relative; left: 0; top: 0; }
#play .hero2 .hslot > .draw, #play .hero2 .hslot > .under, #play .hero2 .hslot > .landing { position: absolute; left: -3px; top: -3px; width: 200px; height: 280px; display: block; }
#play .hero2 .hslot .landing > .draw { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }

/* leaving the pack: the cards you did not keep fly from where they were to the discard pile; the ones you kept slide to their places; then the rest are dealt in */
#play .sweepcard { margin-left: 0; animation: flyaway .8s cubic-bezier(.5,0,.8,.4) both; animation-delay: calc(.05s + var(--i) * .07s); }
@keyframes flyaway { 0% { transform: none; opacity: 1; } 100% { transform: translate(var(--tx), var(--ty)) scale(.7) rotate(-14deg); opacity: 0; } }
#play .kfirst .pcard.kept { animation: none; }
#play .kfirst .pcard:not(.kept) { animation-delay: calc(1s + var(--i) * .08s); }

/* the Leaderboard, full screen */
#play .bigboard .steptitle { text-align: center; font-size: 42px; margin: 8px 0 14px; }
#play .bbwrap { max-width: 1020px; margin: 0 auto; padding: 14px 18px 16px; border: 4px solid #6b4a27; border-radius: 16px; background-color: #cdb58a; box-shadow: 0 8px 0 #3f2a14, 0 16px 24px rgba(0,0,0,.5); display: flex; flex-direction: column; gap: 10px; color: #3a2a18; }
#play .brow { display: grid; grid-template-columns: 150px 1fr 50px; align-items: center; gap: 12px; }
#play .bname { font-weight: 900; font-size: 22px; display: flex; align-items: center; gap: 10px; color: #3a2a18; }
#play .bname i { width: 22px; height: 22px; border-radius: 50%; background: var(--pc); border: 3px solid rgba(0,0,0,.4); }
#play .bname b { font-size: 26px; color: #8a6a10; }
#play .bcells { display: grid; gap: 5px; }
#play .bc { position: relative; height: 70px; border-radius: 10px; background: #ead9b7; border: 2px solid #8a6c3c; box-shadow: inset 0 3px 6px rgba(70,42,12,.45); display: flex; align-items: center; justify-content: center; }
#play .bc.free { background: #f0d68e; }
#play .crow .bc { height: 56px; }
#play .bn { font-weight: 800; font-size: 18px; color: #6b5636; font-family: var(--font); }
#play .bcrown { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 38px; font-weight: 400; color: #b58a00; background: rgba(240,214,142,.85); border-radius: 8px; }
#play .bcrown.held { color: #d99a00; text-shadow: 0 0 10px rgba(255,190,60,.8); }
#play .bdisc { width: 46px; height: 46px; border-radius: 50%; background: radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--pc) 55%, #fff), var(--pc) 58%, color-mix(in srgb, var(--pc) 55%, #000)); border: 3px solid color-mix(in srgb, var(--pc) 60%, #000); box-shadow: 0 6px 0 color-mix(in srgb, var(--pc) 45%, #000), 0 10px 12px rgba(0,0,0,.5); animation: discdrop .6s cubic-bezier(.3,.9,.3,1) var(--d) backwards; }
@keyframes discdrop { 0% { transform: translateY(-120px) scale(1.4); opacity: 0; } 70% { opacity: 1; } 100% { transform: none; } }
#play .bscore { font-size: 34px; font-weight: 900; text-align: right; color: #3a2a18; font-family: var(--font); }
#play .bnote { text-align: center; font-size: 24px; font-weight: 800; margin: 18px 0 0; }
#play .bigboard { position: relative; }
#play .eq .unseen { visibility: hidden; }
#play .eq .t.sum { min-width: 118px; }
#play .krow { display: flex; align-items: center; justify-content: center; gap: 30px; }
#play .kdef small { display: block; margin-top: 8px; font-size: 15px; font-weight: 600; line-height: 1.3; color: var(--dim); }
#play .kdef small .ic { width: 1.05em; height: 1.05em; vertical-align: -.2em; }
#play .kdef { margin: 0; max-width: 240px; font-size: 22px; font-weight: 800; line-height: 1.25; color: var(--text); }

#play .mode.waiting { opacity: .7; }
#play .cards.pool { position: relative; }
#play .cards.pool.closedpack { display: flex; align-items: center; justify-content: center; }
#play .cards.pool .tear { inset: 0; }
/* A Cloning Machine lies under the card it clones, peeking out above it */
#play .tcard { position: relative; isolation: isolate; }
#play .tcard .underc { position: absolute; left: 0; top: 0; z-index: -1; transform: translate(-12px, calc(-40px - var(--k) * 14px)) rotate(-2deg); filter: brightness(.82) drop-shadow(0 3px 4px rgba(0,0,0,.5)); pointer-events: none; }
#play .tableau:has(.hasunder) { padding-top: 44px; }
#play .takedmg.sure { font-size: 20px; line-height: 1.2; background: linear-gradient(180deg, #ffd45e, #e8920f); border-color: #fff0b8; color: #2a1700; animation: none; }
#play .pack.ghostpack { visibility: hidden; pointer-events: none; }
/* the pack flies from the tally to the card row, then the tear begins (everything in the tear waits for it) */
#play .flypack { position: absolute; left: 50%; top: 50%; margin: -130px 0 0 -95px; z-index: 7; pointer-events: none; animation: packfly .48s cubic-bezier(.3,.7,.3,1) both; }
@keyframes packfly { 0% { transform: translate(var(--fx, 0), var(--fy, 0)); opacity: 1; } 92% { transform: none; opacity: 1; } 100% { transform: none; opacity: 0; } }
#play .pool.fly .tear .tpack, #play .pool.fly .tear .pk, #play .pool.fly .tear .tflash, #play .pool.fly .tear .rays, #play .pool.fly .tear .seam, #play .pool.fly .tear .beam { animation-delay: .46s; }
#play .pool.fly .tear .shreds i { animation-delay: .98s; }
#play .pool.fly .tear .shock { animation-delay: .91s; }
#play .pool.fly .tear .sparks i { animation-delay: .96s; }
#play .pool.fly .pcard.deal { animation-delay: calc(1.08s + var(--i) * .2s); }
#play .pool.fly .pcard.deal::after { animation-delay: calc(1.76s + var(--i) * .2s); }
/* the bottom of the Mine */
#play .mnote-back { position: fixed; inset: 0; z-index: 30; display: flex; align-items: center; justify-content: center; background: rgba(10,6,3,.62); }
#play .mnote { width: min(560px, calc(calc(var(--vw, 1vw) * 100) - 48px)); padding: 26px 30px 24px; border-radius: 22px; background: linear-gradient(180deg, #3a2a1d, #2a1f18); border: 3px solid #e7b866; box-shadow: 0 18px 50px rgba(0,0,0,.6); text-align: center; }
#play .mnote h3 { margin: 0 0 12px; font-size: 28px; font-weight: 900; color: #ffd45e; }
#play .mnote p { margin: 0 0 20px; font-size: 21px; line-height: 1.35; color: var(--text); }
#play .mnote p b { color: #fff; }
#play .mnote .btn.bigok { min-width: 170px; min-height: 76px; padding: 0 30px; font-size: 28px; border-radius: 16px; }          /* the Careful! button is as big as the Bank: easy to hit without looking */
/* the Leaderboard: columns of stacked spots; the top spot goes to whoever got there first; the foot button sits bottom right like the others */
#play .bigboard .foot { display: flex; justify-content: flex-end; gap: 14px; }
#play .bstack .bgrid { display: grid; gap: 5px; }
#play .bstack .bcol { display: flex; flex-direction: column; gap: 5px; }
#play .bstack .bhead { height: 56px; border-radius: 10px; background: #ead9b7; border: 2px solid #8a6c3c; display: flex; align-items: center; justify-content: center; gap: 4px; font-family: var(--font); font-weight: 700; font-size: 22px; color: #5a3d17; position: relative; }
#play .bstack .bcol.free .bhead { background: #f0d68e; }
#play .bstack .blabels .bhead { background: transparent; border: 0; align-items: flex-end; justify-content: flex-start; padding: 6px 8px 0 0; text-align: right; }
#play .bstack .blabels .bhead .blab { font: 900 20px/1 system-ui, -apple-system, sans-serif; letter-spacing: .06em; text-transform: uppercase; color: #5a3d17; }
#play .bstack .blabels .bhead small { font: 800 12px/1.1 system-ui, -apple-system, sans-serif; letter-spacing: .04em; text-transform: uppercase; color: #7a5a2a; }
#play .bstack .bband { height: 20px; position: relative; }
#play .bstack .bband span { position: absolute; left: 0; top: 2px; z-index: 3; white-space: nowrap; font: 900 13px/16px system-ui, -apple-system, sans-serif; letter-spacing: .08em; text-transform: uppercase; color: #5a3d17; }
#play .bstack .bband::after { content: ""; position: absolute; left: 0; right: 0; bottom: 3px; border-top: 2px dashed rgba(90,61,23,.45); }
#play .bstack .blabels .bband::after { display: none; }
/* a piece's Dig ends: a BOOM blows it up; a bank shows what it earned and floats away */
.fastfx .bfx, .fastfx .bfx * { animation-duration: .2s !important; }          /* Fast forward: the little effects keep up */
.bfx { position: fixed; z-index: 60; pointer-events: none; display: flex; align-items: center; justify-content: center; }
.bfx.ghost { border-radius: 50%; animation: bghost .55s ease-in forwards; }
@keyframes bghost { 0% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(.2); } }
.bfx.boom i { position: absolute; left: 50%; top: 50%; border-radius: 50%; opacity: 0; }
.bfx.boom .sp { width: var(--s); height: var(--s); margin: calc(var(--s) / -2) 0 0 calc(var(--s) / -2); background: radial-gradient(circle, #fff 0, #ffd45e 45%, #ff6a1f 100%); animation: bpspark .75s ease-out forwards; }
.bfx.boom .core { width: 110px; height: 110px; margin: -55px 0 0 -55px; background: radial-gradient(circle, #fff 0, #ffe27a 30%, #ff7a1a 65%, rgba(255,60,20,0) 100%); animation: bcoreb .6s ease-out forwards; }
.bfx.boom .ring { width: 60px; height: 60px; margin: -30px 0 0 -30px; border: 5px solid #fff3c4; animation: bringb .7s ease-out forwards; }
.bfx.boom .flash { width: 260px; height: 260px; margin: -130px 0 0 -130px; background: radial-gradient(circle, rgba(255,255,255,.95), rgba(255,255,255,0) 70%); animation: bflash .35s ease-out forwards; }
@keyframes bpspark { 0% { opacity: 1; transform: translate(0, 0) scale(1); } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(.25); } }
@keyframes bcoreb { 0% { opacity: 1; transform: scale(.3); } 55% { opacity: 1; transform: scale(1.4); } 100% { opacity: 0; transform: scale(2); } }
@keyframes bringb { 0% { opacity: 1; transform: scale(.4); } 100% { opacity: 0; transform: scale(4.2); } }
@keyframes bflash { 0% { opacity: 1; transform: scale(.3); } 100% { opacity: 0; transform: scale(1.3); } }
#play .bgrid.bshake { animation: bshake .45s linear; }
@keyframes bshake { 0%, 100% { transform: none; } 15% { transform: translate(-6px, 3px); } 30% { transform: translate(5px, -4px); } 45% { transform: translate(-4px, -3px); } 60% { transform: translate(4px, 3px); } 80% { transform: translate(-2px, 1px); } }
/* a piece that went BOOM stays, in the middle of a flickering starburst, until you tap */
#play .bstack .bboom { position: absolute; left: 50%; top: 50%; width: calc(92px * var(--bv, 1)); height: calc(92px * var(--bv, 1)); margin: calc(-46px * var(--bv, 1)) 0 0 calc(-46px * var(--bv, 1)); z-index: 6; pointer-events: none; background: radial-gradient(circle, rgba(255,240,170,.85) 0, rgba(255,150,30,.8) 40%, rgba(230,50,20,.75) 100%); clip-path: polygon(50% 0, 60% 22%, 82% 8%, 76% 32%, 100% 36%, 80% 52%, 98% 74%, 72% 70%, 70% 96%, 52% 78%, 34% 98%, 32% 72%, 4% 80%, 24% 54%, 0 36%, 26% 32%, 18% 6%, 40% 22%); }          /* a still starburst: it marks where the piece went BOOM */
@keyframes bboomf { 0% { transform: scale(.92) rotate(-4deg); opacity: .8; } 100% { transform: scale(1.08) rotate(4deg); opacity: .95; } }
#play .bstack .bdisc.blown { z-index: 8; position: relative; filter: saturate(1.15) brightness(.85); }
#play .bstack .bspot { height: 64px; border-radius: 10px; background: #ead9b7; border: 2px solid #8a6c3c; box-shadow: inset 0 3px 6px rgba(70,42,12,.45); display: flex; align-items: center; justify-content: center; }
#play .bstack .bcol.free .bspot { background: #f0d68e; }
#play .bstack .bspot.top { box-shadow: inset 0 3px 6px rgba(70,42,12,.45), 0 0 0 3px rgba(255,200,70,.55); }
#play .bstack .bspot.lab { background: transparent; border: 0; box-shadow: none; color: #5a3d17; font-weight: 800; font-size: 17px; justify-content: flex-end; padding-right: 8px; }
#play .bstack .bcrown { position: static; background: none; inset: auto; font-size: 28px; color: #b27d10; width: auto; }
#play .bstack .bdisc b { color: #fff; font-size: 20px; font-weight: 900; text-shadow: 0 1px 2px rgba(0,0,0,.6); }
#play .bstack .bdisc { display: flex; align-items: center; justify-content: center; }
#play .blegend { display: flex; justify-content: center; gap: 28px; margin: 14px 0 0; font-size: 20px; font-weight: 800; color: var(--text); }
#play .blegend .bleg i { display: inline-block; width: 16px; height: 16px; border-radius: 50%; margin-right: 8px; vertical-align: -2px; }
#play .revealpool { display: flex; justify-content: center; align-items: center; gap: 14px; }
#play .flipcard.still .fback { animation: none; opacity: 0; } #play .flipcard.still .ffront { animation: none; } #play .flipcard.still { animation: none; }
/* Card backs: a cross-section of the earth, deep underground (soil, clay, rock, the dark below), with the drill at work and crystals glinting in the deep */
#play .cardback { background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 234 334' preserveAspectRatio='none'%3E%0A%3Cdefs%3E%0A%3ClinearGradient id='g' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%2394603a'/%3E%3Cstop offset='.2' stop-color='%2374492a'/%3E%3Cstop offset='.4' stop-color='%2355403a'/%3E%3Cstop offset='.64' stop-color='%2334303f'/%3E%3Cstop offset='1' stop-color='%2316111e'/%3E%3C/linearGradient%3E%0A%3CradialGradient id='w' cx='.5' cy='.5' r='.5'%3E%3Cstop offset='0' stop-color='%23ffd98a' stop-opacity='.7'/%3E%3Cstop offset='1' stop-color='%23ffd98a' stop-opacity='0'/%3E%3C/radialGradient%3E%0A%3ClinearGradient id='m' x1='0' y1='0' x2='1' y2='0'%3E%3Cstop offset='0' stop-color='%238d96a3'/%3E%3Cstop offset='.5' stop-color='%23e5ebf2'/%3E%3Cstop offset='1' stop-color='%2379828f'/%3E%3C/linearGradient%3E%0A%3CclipPath id='c'%3E%3Cpolygon points='91,134 143,134 117,214'/%3E%3C/clipPath%3E%0A%3C/defs%3E%0A%3Crect width='234' height='334' fill='url(%23g)'/%3E%0A%3Cg fill='none' stroke-linecap='round'%3E%0A%3Cpath d='M0 62 Q40 52 80 64 T160 60 T234 66' stroke='%23000' stroke-opacity='.28' stroke-width='3'/%3E%0A%3Cpath d='M0 66 Q40 56 80 68 T160 64 T234 70' stroke='%23ffd9a0' stroke-opacity='.12' stroke-width='2'/%3E%0A%3Cpath d='M0 116 Q50 106 100 120 T234 112' stroke='%23000' stroke-opacity='.3' stroke-width='3'/%3E%0A%3Cpath d='M0 120 Q50 110 100 124 T234 116' stroke='%23ffd9a0' stroke-opacity='.1' stroke-width='2'/%3E%0A%3Cpath d='M0 214 Q60 204 120 218 T234 210' stroke='%23000' stroke-opacity='.34' stroke-width='3'/%3E%0A%3Cpath d='M0 262 Q70 252 130 266 T234 258' stroke='%23000' stroke-opacity='.4' stroke-width='3'/%3E%0A%3Cpath d='M30 0 L26 24 L34 40 M196 20 L204 46 L196 70' stroke='%23000' stroke-opacity='.3' stroke-width='2'/%3E%0A%3C/g%3E%0A%3Cg%3E%0A%3Cellipse cx='30' cy='36' rx='9' ry='6' fill='%23b88a57'/%3E%3Cellipse cx='198' cy='30' rx='7' ry='5' fill='%23a07848'/%3E%3Cellipse cx='52' cy='92' rx='6' ry='4' fill='%238d6a45'/%3E%3Cellipse cx='190' cy='96' rx='10' ry='6' fill='%23a8845a'/%3E%0A%3Cellipse cx='24' cy='152' rx='8' ry='5' fill='%236d6460'/%3E%3Cellipse cx='206' cy='160' rx='9' ry='6' fill='%237a706c'/%3E%3Cellipse cx='40' cy='196' rx='6' ry='4' fill='%235c5552'/%3E%3Cellipse cx='196' cy='200' rx='7' ry='5' fill='%236a625f'/%3E%0A%3Cg transform='translate(30 232) rotate(-18)' fill='%23e8dcc0' opacity='.85'%3E%3Crect x='0' y='0' width='34' height='7' rx='3.5'/%3E%3Ccircle cx='0' cy='3.5' r='6'/%3E%3Ccircle cx='34' cy='3.5' r='6'/%3E%3C/g%3E%0A%3Cg transform='translate(178 80) rotate(24)' fill='%23e8dcc0' opacity='.7'%3E%3Crect x='0' y='0' width='26' height='6' rx='3'/%3E%3Ccircle cx='0' cy='3' r='5'/%3E%3Ccircle cx='26' cy='3' r='5'/%3E%3C/g%3E%0A%3C/g%3E%0A%3Ccircle cx='117' cy='168' r='96' fill='url(%23w)'/%3E%0A%3Ccircle cx='117' cy='168' r='66' fill='%231d1712' stroke='%23e7b866' stroke-width='5'/%3E%0A%3Ccircle cx='117' cy='168' r='58' fill='none' stroke='%23e7b866' stroke-opacity='.45' stroke-width='1.5' stroke-dasharray='3 5'/%3E%0A%3Crect x='108' y='104' width='18' height='30' rx='3' fill='url(%23m)'/%3E%3Crect x='102' y='128' width='30' height='8' rx='3' fill='%23c9a24a'/%3E%0A%3Cpolygon points='91,134 143,134 117,214' fill='url(%23m)'/%3E%0A%3Cg clip-path='url(%23c)' stroke='%234a525e' stroke-width='5'%3E%3Cpath d='M84 148 L150 136'/%3E%3Cpath d='M84 166 L150 154'/%3E%3Cpath d='M84 184 L150 172'/%3E%3Cpath d='M84 202 L150 190'/%3E%3C/g%3E%0A%3Cpolygon points='91,134 143,134 117,214' fill='none' stroke='%232a2f38' stroke-width='2' stroke-linejoin='round'/%3E%0A%3Cg fill='%23e7b866'%3E%3Cpolygon points='78,214 88,206 86,218'/%3E%3Cpolygon points='156,210 148,203 147,216'/%3E%3Cpolygon points='106,226 112,220 113,230'/%3E%3Cpolygon points='128,228 134,222 136,231'/%3E%3Ccircle cx='96' cy='228' r='2.5'/%3E%3Ccircle cx='142' cy='226' r='2.5'/%3E%3C/g%3E%0A%3Cg%3E%3Cpolygon points='14,334 20,290 32,300 38,334' fill='%238a4fe0'/%3E%3Cpolygon points='26,334 34,304 44,334' fill='%23b88aff'/%3E%3Cpolygon points='196,334 204,296 216,308 222,334' fill='%2326b5c9'/%3E%3Cpolygon points='208,334 214,310 226,334' fill='%237ee8f5'/%3E%3Cpolygon points='118,334 124,312 134,334' fill='%23e0a43a'/%3E%3C/g%3E%0A%3C/svg%3E") center / 100% 100% no-repeat, #2e2a38; border-color: #e7b866; }
#play .cardback::after { content: none; }
/* the final round, announced */
#play .fnote-back { position: fixed; inset: 0; z-index: 31; display: flex; align-items: center; justify-content: center; background: rgba(10,6,3,.78); }
#play .fnote { width: min(700px, calc(calc(var(--vw, 1vw) * 100) - 40px)); padding: 30px 34px 28px; border-radius: 26px; background: linear-gradient(180deg, #4a2a1d, #2a1712); border: 4px solid #ffb13b; box-shadow: 0 0 0 6px rgba(255,177,59,.18), 0 24px 70px rgba(0,0,0,.7); text-align: center; }
#play .fnote .fbig { font-size: 76px; line-height: 1; font-weight: 900; letter-spacing: .04em; color: #ffd45e; text-shadow: 0 4px 0 #8a3a0c, 0 10px 24px rgba(255,140,40,.5); }
#play .fnote .fsub { margin: 10px 0 4px; font-size: 24px; font-weight: 800; color: var(--text); }
#play .fnote .fwhere { margin: 10px 0 0; font-size: 24px; font-weight: 800; color: #fff; }
#play .fnote .frules { max-height: 0; overflow: hidden; transition: max-height .3s ease; text-align: left; }
#play .fnote .frules.open { max-height: 520px; margin-top: 14px; }
#play .fnote .frules ul { margin: 8px 0 0; padding: 0 0 0 26px; font-size: 19px; line-height: 1.35; color: var(--text); }
#play .fnote .frules li { margin: 6px 0; }
#play .fnote .fbtns { display: flex; gap: 14px; justify-content: center; margin-top: 22px; }
#play .piles { display: flex; flex-direction: column; align-items: flex-end; gap: 14px; }
#play .piles .rollbtn { margin: 0; align-self: flex-end; width: 104px; height: auto; gap: 0; }
#play .piles { gap: 8px; }
#play .piles .takedmg { width: fit-content; min-width: 150px; min-height: 60px; padding: 8px 20px; font-size: 26px; line-height: 1.15; align-self: flex-end; }
#play .piles .takedmg.sure { font-size: 16px; width: 210px; padding: 8px 12px; }
#play .piles .rollbtn .tapword { white-space: nowrap; font-size: 17px; padding: 4px 14px; margin-top: 4px; }
#play .pile.bankp, #play .pile.bankp.live { min-height: 84px; }
/* tokens say who they are (You on blue, AI on red); the Crown sits on the leader's token */
#play .bstack .bdisc { width: 54px; height: 54px; position: relative; }
#play .bstack .bdisc b { font-size: 17px; letter-spacing: .02em; }
#play .bstack .bdisc .cjewel { position: absolute; left: 50%; top: -22px; transform: translateX(-50%); font-size: 30px; line-height: 1; color: #ffd13a; text-shadow: 0 2px 0 #8a5a00, 0 0 12px rgba(255,200,60,.9); animation: cjdrop .5s cubic-bezier(.3,1.4,.4,1) 1.2s backwards; }
@keyframes cjdrop { 0% { transform: translate(-50%, -40px) scale(.5); opacity: 0; } 100% { transform: translate(-50%, 0) scale(1); opacity: 1; } }
/* your cards, to look at while you choose */
#play .foot .ownedbtn { margin-right: auto; min-width: 0; padding-left: 22px; padding-right: 22px; }
#play .ownedback { position: fixed; inset: 0; z-index: 32; display: flex; align-items: center; justify-content: center; background: rgba(10,6,3,.82); }
#play .ownedpanel { max-width: calc(calc(var(--vw, 1vw) * 100) - 24px); max-height: calc(calc(var(--vh, 1vh) * 100) - 24px); overflow: hidden; padding: 16px 18px 12px; border-radius: 22px; background: #241a14; border: 3px solid #e7b866; text-align: center; }
#play .ownedpanel h3 { margin: 0 0 12px; font-size: 26px; font-weight: 900; color: #ffd45e; }
#play .ownedpanel .cards { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }
#play .ownedpanel .ocard { position: relative; display: block; flex: none; }
#play .ownedpanel .closehint { margin-top: 10px; color: var(--dim); font-size: 15px; }
#play .takedmg.waitroll { visibility: hidden; pointer-events: none; }          /* no "take the damage" until the die has landed */
/* The die sits on the Mine: you tap the Mine to roll, and the result lands in the same spot. It never takes a tap itself (the Mine underneath does). */
#play .stack { position: relative; }
#play .deckdie { position: absolute; z-index: 4; left: 0; top: 0; width: calc(250px * var(--ca)); height: calc(350px * var(--ca)); display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }
#play .deckdie .d10 { width: calc(250px * var(--ca) * .74); height: calc(250px * var(--ca) * .74); filter: drop-shadow(0 6px 0 rgba(0,0,0,.5)); }
#play .deckdie .tapword { margin-top: 6px; font-size: 20px; font-weight: 900; white-space: nowrap; background: var(--accent); color: #1c1410; padding: 6px 16px; border-radius: 99px; letter-spacing: .04em; }
#play .deckdie .dieb { width: auto; height: auto; filter: none; }
#play .deck.rolling { opacity: 1; }
#play .deck.rolling .cw { opacity: .45; }
#play .action .astack .takedmg { width: fit-content; min-width: 150px; min-height: 60px; padding: 8px 20px; font-size: 26px; line-height: 1.15; }
#play .action .astack .takedmg.sure { font-size: 16px; width: 210px; padding: 8px 12px; }
/* Prep is one screen: it never scrolls (the pack's rays and sparks reach past the edges, which used to let it scroll) */
#play .panel.prep #setupScroll, #play .panel.prep .scroll { overflow: hidden; overscroll-behavior: none; }
#play .kitbar + .kslots, #play .kitbar + .krow { margin-top: 20px; }          /* the chosen card's outline and number badge reach above its place: keep them clear of the title */
/* the end of a run */
#play .enddone .endtitle { text-align: center; font-size: 58px; margin: 8px 0 18px; font-weight: 900; color: var(--text); }
#play .enddone .endtitle.won { color: #ffd45e; text-shadow: 0 4px 0 #8a3a0c, 0 10px 24px rgba(255,160,40,.5); }
#play .enddone .endtitle.won::before { content: "♛ "; }
#play .enddone .foot { justify-content: space-between; }
#play .dtabs { position: absolute; left: 12px; top: var(--top); z-index: 3; display: flex; gap: 6px; }
#play .dtab { min-width: 44px; min-height: 44px; padding: 6px 14px; border-radius: 12px; border: 2px solid #5c4128; background: rgba(60,36,18,.7); color: var(--dim); font-size: 20px; font-weight: 900; }
#play .dtab.on { background: #ffb13b; border-color: #fff0b8; color: #2a1700; }
#play .enddone .foot .endbtns { display: flex; gap: 12px; }
#play .rounds .rlist { max-width: 900px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
#play .rounds .rrow { display: grid; grid-template-columns: 150px 1fr 1fr; align-items: center; gap: 14px; padding: 12px 16px; border-radius: 16px; background: #2a1f18; border: 2px solid #4b3a2c; }
#play .rounds .rnum { font-size: 24px; font-weight: 900; color: var(--text); display: flex; flex-direction: column; } #play .rounds .rnum small { font-size: 14px; color: #ffd45e; letter-spacing: .1em; text-transform: uppercase; }
#play .rounds .rchip { display: grid; grid-template-columns: 54px 1fr; grid-template-rows: auto auto; column-gap: 12px; align-items: center; }
#play .rounds .rchip .bdisc { grid-row: 1 / 3; width: 50px; height: 50px; animation: none; display: flex; align-items: center; justify-content: center; }
#play .rounds .rchip .bdisc b { font-size: 16px; color: #fff; }
#play .rounds .rwhat b { font-size: 26px; font-weight: 900; color: var(--text); } #play .rounds .rwhat b.boom { color: #ff6b5b; }
#play .rounds .rsub { font-size: 17px; color: var(--dim); } #play .rounds .rsub b.took { color: #ffd45e; }
#play .ffbtn { margin-top: 6px; }
#play .zoom .zdyn { margin-top: 14px; padding: 10px 24px; border-radius: 99px; background: #2a1f18; border: 3px solid #ffb13b; font-size: 26px; font-weight: 800; color: var(--text); text-align: center; }
#play .zoom .zdyn b { color: #ffd45e; }
/* a quick warning, outside the table so a redraw does not remove it; it goes by itself */
/* the Leaderboard: poker chips for each player's best (gold trim, their colour), plain markers for their live position, the players named underneath */
#play .bstack .bhead { height: 118px; flex-direction: column; justify-content: flex-start; padding-top: 6px; overflow: visible; }
#play .bstack .bhead .bn { display: flex; align-items: center; gap: 2px; line-height: 1; }
#play .bstack .bhead .bn .bcrown { font-size: 26px; }
#play .bchips { position: absolute; left: 0; right: 0; bottom: 6px; height: 84px; }
#play .pchip { position: absolute; left: 50%; bottom: calc(var(--k, 0) * 11px); width: 46px; height: 46px; margin-left: -23px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-style: normal; background: radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--pc) 60%, #fff), var(--pc) 62%, color-mix(in srgb, var(--pc) 70%, #000)); border: 4px solid #e3b93b; box-shadow: 0 3px 0 rgba(60,35,5,.7), 0 5px 6px rgba(0,0,0,.35); color: #fff; }
#play .pchip::before { content: ""; position: absolute; inset: 3px; border-radius: 50%; border: 2px dashed rgba(255,255,255,.8); }
#play .pchip b { position: relative; font: 900 12px/1 system-ui, -apple-system, sans-serif; text-shadow: 0 1px 2px rgba(0,0,0,.65); }
#play .pchip.me { box-shadow: 0 3px 0 rgba(60,35,5,.7), 0 0 0 3px rgba(255,255,255,.8), 0 5px 8px rgba(0,0,0,.4); }
#play .pchip.mini { position: relative; left: auto; bottom: auto; margin: 0; width: 22px; height: 22px; border-width: 3px; flex: none; box-shadow: 0 2px 0 rgba(60,35,5,.6); }
#play .pchip.mini::before { inset: 1px; border-width: 1px; }
#play .bstack .bdisc { width: 34px; height: 34px; border-width: 2px; box-shadow: 0 3px 0 color-mix(in srgb, var(--pc) 45%, #000), 0 5px 5px rgba(0,0,0,.3); animation: none; }
#play .bplayers { display: flex; justify-content: center; gap: 30px; margin: 44px 0 0; font-size: 24px; font-weight: 900; flex-wrap: wrap; }
#play .bpl { display: inline-flex; align-items: center; gap: 9px; color: var(--pc); position: relative; }
#play .bpl b { color: inherit; text-shadow: 0 2px 0 rgba(0,0,0,.45); position: relative; }
#play .bpl .cjewel { position: absolute; left: 0; right: 0; bottom: 100%; margin-bottom: -4px; text-align: center; font-size: 30px; line-height: 1; color: #ffd13a; text-shadow: 0 2px 0 #8a5a00, 0 0 12px rgba(255,200,60,.8); }
#play .bpl .cjewel.new { animation: crownpop .6s ease-out both; }          /* (only when the Crown has just changed hands: the board is drawn again at every move, and the Crown must not flash each time) */
@keyframes crownpop { 0% { transform: translateY(-20px) scale(.4); opacity: 0; } 100% { transform: none; opacity: 1; } }
#play .bcap { text-align: center; font-size: 28px; font-weight: 800; margin: 22px 0 0; color: var(--text); min-height: 74px; }
#play .bigboard .scroll { overflow: hidden; overscroll-behavior: none; }
#play .lbfull { position: fixed; inset: 0; z-index: 35; background: radial-gradient(ellipse at 50% -10%, #3a2616, #1b130e 65%); padding: max(18px, env(safe-area-inset-top)) 16px 18px; display: flex; flex-direction: column; justify-content: center; overflow: hidden; }
#play .lbfull > * { width: 100%; max-width: 1020px; align-self: center; }
#play .lbfull .bcap { min-height: 0; }
#play .bigboard .steptitle { font-size: calc(42px * var(--bv, 1)); margin: calc(6px * var(--bv, 1)) 0 calc(10px * var(--bv, 1)); }
#play .bigboard .bbwrap { padding: calc(14px * var(--bv, 1)) 18px calc(16px * var(--bv, 1)); gap: calc(10px * var(--bv, 1)); }
#play .bstack .bhead { height: calc(118px * var(--bv, 1)); }
#play .bstack .bhead .bn { font-size: calc(22px * var(--bv, 1)); }
#play .bchips { height: calc(84px * var(--bv, 1)); }
#play .bstack .bspot { height: calc(64px * var(--bv, 1)); }
#play .bstack .bband { height: calc(20px * var(--bv, 1)); }
#play .bstack .bspot { position: relative; }
#play .bstack .bgem { position: absolute; left: 50%; bottom: calc(100% - 20px * var(--bv, 1)); width: calc(58px * var(--bv, 1)); height: calc(58px * var(--bv, 1)); margin-left: calc(-29px * var(--bv, 1)); z-index: 7; display: flex; align-items: center; justify-content: center; pointer-events: none; }          /* (no animation: the board is drawn again for every event, and a pop would replay every time, most of all in Fast forward) */
#play .bstack .bgem.bwin { font: 900 calc(54px * var(--bv, 1))/1 system-ui, -apple-system, sans-serif; color: #ffd45e; text-shadow: 0 0 calc(10px * var(--bv, 1)) rgba(255,200,60,.9), 0 3px 0 #7a4a00, 1px 1px 0 #7a4a00, -1px 1px 0 #7a4a00; }          /* the winner of the final round has no gem to show: it wears the Crown */
#play .bstack .bgem svg { position: absolute; inset: 0; width: 100%; height: 100%; filter: drop-shadow(0 3px 2px rgba(0,0,0,.45)); }
#play .bstack .bgem b { position: relative; margin-top: calc(3px * var(--bv, 1)); font: 900 calc(24px * var(--bv, 1))/1 system-ui, -apple-system, sans-serif; color: #fff; text-shadow: 0 1px 0 #0a3f66, 0 0 3px #0a3f66, 1px 1px 0 #0a3f66, -1px 1px 0 #0a3f66; }
@keyframes bgempop { 0% { opacity: 0; transform: translateY(10px) scale(.3); } 100% { opacity: 1; transform: none; } }
#play .bstack .bdisc.me b { font-size: 11px; letter-spacing: 0; }
#play .bplayers { margin: calc(40px * var(--bv, 1)) 0 0; font-size: calc(24px * var(--bv, 1)); }
#play .bigboard .bcap { margin: calc(16px * var(--bv, 1)) 0 0; font-size: calc(28px * var(--bv, 1)); min-height: calc(74px * var(--bv, 1)); }
#play .bcap small { display: block; margin-top: 6px; font-size: 17px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: var(--accent); animation: bcapblink 1.4s ease-in-out infinite; }
@keyframes bcapblink { 50% { opacity: .45; } }
#play .newbest { font-style: normal; font-size: 22px; font-weight: 900; padding: 3px 14px; margin-left: 6px; border-radius: 99px; background: linear-gradient(180deg, #ffe27a, #f0a81c); color: #3a2200; border: 2px solid #fff3c4; box-shadow: 0 3px 0 #8a5a00; animation: newbest .7s cubic-bezier(.3,1.6,.5,1) both; white-space: nowrap; display: inline-block; }
@keyframes newbest { 0% { transform: scale(.2) rotate(-12deg); opacity: 0; } 100% { transform: scale(1) rotate(-3deg); opacity: 1; } }
#play .pbar .mk.best { border: 2px solid #e3b93b; }
#play .rounds .rrow { grid-template-columns: 150px; grid-auto-flow: column; grid-auto-columns: 1fr; }
/* three Monster sets fit in the panel without making it taller */
#play .mpile { gap: 2px; }
#play .mpile h4 { font-size: 11px; line-height: 1; }
#play .mset .mb { width: 24px; height: 24px; font-size: 14px; }
#play .mset .lad i { min-width: 24px; height: 24px; font-size: 14px; border-radius: 6px; }
#play .mset .lad { gap: 3px; }
#play .mnote .ic { width: 1.15em; height: 1.15em; vertical-align: -.22em; }
/* the end of a Dig (Banked! / BOOM!): a ribbon across the middle of the screen, the table dimmed behind it */
#play .over { position: fixed; inset: 0; z-index: 12; border-radius: 0; overflow: visible; background: rgba(14,8,4,.7); pointer-events: none; padding: 0 16px; gap: 0; display: grid; grid-template-rows: 1fr auto 1fr; justify-items: center; align-items: center; }
#play .over .obody { grid-row: 3; align-self: start; display: flex; flex-direction: column; align-items: center; gap: 12px; padding-top: 36px; }
#play .over h2 { grid-row: 2; }
#play .over.boom { background: rgba(40,8,6,.66); }
#play .over > * { pointer-events: auto; }
#play .over .confetti { pointer-events: none; z-index: 0; }
#play .over h2 { position: relative; z-index: 1; width: min(900px, calc(var(--vw, 1vw) * 84)); margin: 0; padding: 12px 0 14px; font-size: 64px; line-height: 1; font-weight: 900; letter-spacing: .08em; text-transform: uppercase; color: #3d2200;
  background: linear-gradient(180deg, #fff0a8 0%, #ffd24a 22%, #f4a91c 62%, #cf7d0a 100%); border-top: 4px solid #fff7d0; border-bottom: 4px solid #8a5200; text-shadow: 0 2px 0 rgba(255,255,255,.6), 0 -1px 0 rgba(120,70,0,.4);
  box-shadow: 0 12px 0 rgba(0,0,0,.3), 0 22px 34px rgba(0,0,0,.55), inset 0 3px 0 rgba(255,255,255,.55), inset 0 -4px 0 rgba(150,85,0,.35); }
#play .over h2::before, #play .over h2::after { content: ""; position: absolute; top: 20px; width: 120px; height: 100%; z-index: -1; background: linear-gradient(180deg, #e0961a, #a85f06); border-top: 4px solid #f4c85a; border-bottom: 4px solid #6b3d00; }
#play .over h2::before { left: -84px; clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 26% 50%); }
#play .over h2::after { right: -84px; clip-path: polygon(0 0, 100% 0, 74% 50%, 100% 100%, 0 100%); }
#play .over.boom h2 { color: #fff5ee; background: linear-gradient(180deg, #ff8f7a 0%, #ee4a33 30%, #c22414 70%, #8d1409 100%); border-top-color: #ffd0c4; border-bottom-color: #5a0a04; text-shadow: 0 3px 0 rgba(70,6,0,.7); }
#play .over.boom h2::before, #play .over.boom h2::after { background: linear-gradient(180deg, #a81c10, #6e0d06); border-top-color: #e97a68; border-bottom-color: #3d0602; }
#play .over .big { position: relative; z-index: 1; font-size: 44px; line-height: 1.25; font-weight: 800; color: #fff3d6; text-shadow: 0 2px 6px rgba(0,0,0,.8); }
#play .over .note { position: relative; z-index: 1; }
#play .over .row2 .btn { min-height: 84px; min-width: 320px; font-size: 32px; padding: 16px 34px; border-radius: 22px; }
#play .over .row2 { position: relative; z-index: 1; }
#play .over.fx h2 { animation: ribbonin .7s cubic-bezier(.2,.9,.3,1.1) both; }
@keyframes ribbonin { 0% { transform: scaleX(.15) translateY(-20px); opacity: 0; } 55% { transform: scaleX(1.06); opacity: 1; } 100% { transform: scaleX(1); } }
@media (max-height: 780px) { #play .over h2 { font-size: 48px; padding: 8px 0 10px; } #play .over h2::before, #play .over h2::after { top: 14px; } #play .over .big { font-size: 30px; } #play .over .row2 .btn { min-height: 64px; font-size: 24px; min-width: 240px; } }

/* ---- the table's bottom row: Mine and flip spot on the left, Bank in the middle (a button you press once, so it is hard to hit by accident), and the buttons you press all the time on the right, under your thumb ---- */
#play .mat { height: calc(350px * var(--ca) + 74px); }          /* under the cards: the strip for the Mine, and the Bank in the middle of the screen */
#play .mat .piles { position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); width: auto; height: auto; margin: 0; z-index: 2; }
#play .mat .dicez { order: 3; flex: 1; align-self: flex-start; height: calc(350px * var(--ca)); justify-content: flex-end; }
#play .mat .action { align-items: flex-end; }
#play .mat .astack, #play .mat .abtns { align-items: flex-end; justify-content: flex-end; }
#play .mat .pile.bankp, #play .mat .pile.bankp.live { width: 250px; min-height: 64px; padding: 6px 20px; flex-direction: row; gap: 14px; font-size: 30px; border-radius: 22px; }
#play .mat .pile.bankp .gemline { font-size: 30px; }
#play .mat .pile.bankp .gemline svg { width: 32px; height: 32px; }
@media (max-width: 520px) {          /* a phone upright: Mine, flip spot and Bank on one row, the buttons you press on a row of their own under it, on the right */
  #play .mat { height: auto; flex-wrap: wrap; row-gap: 6px; }
  #play .mat .dicez { order: 3; flex: 1 1 100%; align-self: auto; min-height: 120px; }
  #play .mat .piles { position: static; transform: none; order: 2; align-self: flex-end; }
  #play .mat .dicez { height: auto; }
  #play .mat .pile.bankp, #play .mat .pile.bankp.live { width: 92px; min-height: 80px; padding: 6px; font-size: 20px; border-radius: 16px; flex-direction: column; gap: 4px; }
  #play .mat .pile.bankp .gemline { font-size: 22px; }
  #play .mat .pile.bankp .gemline svg { width: 22px; height: 22px; }
  #play .mat .stack { margin-bottom: 36px; }
}
#play .aprompt, #play .skipnote, #play .gnote, #play .bcap, #play .calc .calcparts { text-wrap: balance; }
#play .bcap, #play .bigboard .bcap { max-width: 640px; margin-left: auto; margin-right: auto; }
#play .pilestrip { position: absolute; left: 0; top: calc(350px * var(--ca) + 16px); width: calc(250px * var(--ca)); height: 58px; border-radius: 10px; background: #2a1e15; border: 2px solid #6a4e34; color: var(--text); font-size: 15px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
#play .pilestrip:active { background: #3d2c1f; }
#play .mnote-back.top { z-index: 60; }
#play .lbtip { max-width: 440px; font-size: 20px; line-height: 1.4; text-align: center; }
#play .lbtip p { margin: 0 0 8px; }
#play .lbtip .dim, #play .lbhelp .dim { color: var(--dim); font-size: 16px; }
#play .lbhelp { max-width: 560px; max-height: calc(var(--vh, 1vh) * 86); overflow-y: auto; text-align: left; }
#play .lbhelp ul { margin: 6px 0 12px; padding-left: 20px; font-size: 18px; line-height: 1.35; }
#play .lbhelp li { margin: 6px 0; }
#play .bigboard { position: relative; }
#play .lbhelpbtn { position: absolute; left: 16px; bottom: 12px; z-index: 3; min-height: 60px; min-width: 0; padding: 8px 20px; font-size: 18px; }
#play .whatbtn { display: inline-flex; align-items: center; min-height: 44px; margin-left: 8px; padding: 4px 16px; border-radius: 14px; font: inherit; font-size: 18px; font-weight: 800; color: var(--text); background: rgba(255,255,255,.1); border: 2px solid var(--accent); vertical-align: middle; }
#play .bgrid .bcol[data-p], #play .bgrid .bdisc[data-p], #play .bgrid .pchip[data-p], #play .bpl[data-p] { cursor: pointer; }
#play .pilebox { min-width: 300px; }
#play .pilebox .prow { display: flex; justify-content: space-between; align-items: center; gap: 24px; font-size: 24px; font-weight: 800; padding: 6px 4px; border-bottom: 1px solid var(--line); }
#play .pilebox .prow b { font-size: 34px; color: #ffd45e; }
#play .pilebox .prow .ic { width: 1em; height: 1em; vertical-align: -.15em; }
/* damage markers lie on the Monster: what you take is its damage minus them */
#play .dmarks { position: absolute; left: 6px; right: 6px; bottom: 8px; z-index: 6; display: flex; flex-wrap: wrap; gap: 4px; justify-content: center; pointer-events: none; }
#play .dmarks i { width: 30px; height: 30px; border-radius: 50%; background: #fffaf0; border: 3px solid #7a120a; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 0 rgba(0,0,0,.5); animation: markdrop .35s cubic-bezier(.3,1.5,.5,1) backwards; }
#play .dmarks i svg { width: 22px; height: 22px; }
#play .dmarks b { font-size: 14px; color: #fff; text-shadow: 0 1px 2px #000; align-self: center; }
@keyframes markdrop { 0% { transform: translateY(-26px) scale(1.5); opacity: 0; } 100% { transform: none; opacity: 1; } }
/* BOOM!: an explosion, not a ribbon */
#play .over.boom { background: radial-gradient(70% 70% at 50% 50%, rgba(120,24,10,.72), rgba(20,6,3,.9)); }
#play .over.boom h2 { grid-row: 2; width: auto; padding: 0; background: none; border: 0; box-shadow: none; font-size: 128px; letter-spacing: .01em; color: #fff7d6; text-transform: none; z-index: 3; margin-top: -10px;
  text-shadow: 0 5px 0 #b3200c, 0 -3px 0 #b3200c, 4px 0 0 #b3200c, -4px 0 0 #b3200c, 4px 4px 0 #7a0a00, -4px 4px 0 #7a0a00, 0 12px 22px rgba(0,0,0,.6); transform-origin: 50% 55%; animation: boomslam .6s cubic-bezier(.2,1.7,.3,1) .1s both, boompulse .7s ease-in-out .8s infinite; }
#play .over.boom h2::before, #play .over.boom h2::after { display: none; }
#play .over.boom .obody { z-index: 3; padding-top: 150px; }
#play .over.boom .bx { position: absolute; inset: 0; z-index: 1; pointer-events: none; overflow: hidden; display: block; }
#play .over.boom .bx > i { position: absolute; left: 50%; top: 50%; display: block; opacity: 0; }
#play .over.boom .bstar, #play .over.boom .bstar2 { opacity: 1; width: 640px; height: 400px; margin: -200px 0 0 -320px; z-index: 2; }
#play .over.boom .bstar { clip-path: polygon(50.0% 0.0%, 56.9% 19.8%, 71.7% 5.0%, 69.3% 25.8%, 89.1% 18.8%, 77.9% 36.5%, 98.7% 38.9%, 81.0% 50.0%, 98.7% 61.1%, 77.9% 63.5%, 89.1% 81.2%, 69.3% 74.2%, 71.7% 95.0%, 56.9% 80.2%, 50.0% 100.0%, 43.1% 80.2%, 28.3% 95.0%, 30.7% 74.2%, 10.9% 81.2%, 22.1% 63.5%, 1.3% 61.1%, 19.0% 50.0%, 1.3% 38.9%, 22.1% 36.5%, 10.9% 18.8%, 30.7% 25.8%, 28.3% 5.0%, 43.1% 19.8%); background: radial-gradient(circle at 50% 45%, #fff9c4 0, #ffd93a 38%, #ff9a1c 70%, #ec4a12 100%); animation: boomslam .5s cubic-bezier(.2,1.6,.3,1) both, boomspin 9s linear .5s infinite; }
#play .over.boom .bstar2 { clip-path: polygon(50.0% 0.0%, 57.6% 16.9%, 71.7% 5.0%, 71.2% 23.4%, 89.1% 18.8%, 80.6% 35.2%, 98.7% 38.9%, 84.0% 50.0%, 98.7% 61.1%, 80.6% 64.8%, 89.1% 81.2%, 71.2% 76.6%, 71.7% 95.0%, 57.6% 83.1%, 50.0% 100.0%, 42.4% 83.1%, 28.3% 95.0%, 28.8% 76.6%, 10.9% 81.2%, 19.4% 64.8%, 1.3% 61.1%, 16.0% 50.0%, 1.3% 38.9%, 19.4% 35.2%, 10.9% 18.8%, 28.8% 23.4%, 28.3% 5.0%, 42.4% 16.9%); width: 700px; height: 436px; margin: -218px 0 0 -350px; background: #a81c0a; z-index: 1; animation: boomslam .55s cubic-bezier(.2,1.6,.3,1) both, boomspin 9s linear .5s infinite reverse; }
#play .over.boom .bflash { width: 200vmax; height: 200vmax; margin: -100vmax 0 0 -100vmax; background: #fff; animation: bflash .5s ease-out both; }
#play .over.boom .bcore { width: 420px; height: 420px; margin: -210px 0 0 -210px; border-radius: 50%; background: radial-gradient(circle, #fff 0, #fff3a0 18%, #ffb52e 42%, #f2561a 66%, rgba(200,30,10,.0) 72%); animation: bcore .9s ease-out both; }
#play .over.boom .bray { width: 1400px; height: 1400px; margin: -700px 0 0 -700px; border-radius: 50%; background: repeating-conic-gradient(from 0deg, rgba(255,226,120,.75) 0 5deg, rgba(255,226,120,0) 5deg 15deg); -webkit-mask: radial-gradient(closest-side, #000 8%, transparent 70%); mask: radial-gradient(closest-side, #000 8%, transparent 70%); animation: bray 1.1s ease-out both; }
#play .over.boom .bring { width: 300px; height: 300px; margin: -150px 0 0 -150px; border-radius: 50%; border: 10px solid rgba(255,238,170,.95); box-shadow: 0 0 30px rgba(255,170,40,.8); animation: bring 1s cubic-bezier(.1,.7,.3,1) both; }
#play .over.boom .bring.r2 { animation-delay: .12s; border-color: rgba(255,170,60,.9); }
#play .over.boom .bring.r3 { animation-delay: .26s; border-color: rgba(255,90,40,.8); }
#play .over.boom .bspark { width: var(--s); height: calc(var(--s) * 3); margin: calc(var(--s) * -1.5) 0 0 calc(var(--s) * -.5); border-radius: 50% 50% 50% 50% / 80% 80% 20% 20%; background: linear-gradient(180deg, #fff, #ffd84a 45%, #ff7a1c); box-shadow: 0 0 10px 2px rgba(255,170,40,.9); animation: bspark 1.1s cubic-bezier(.1,.8,.3,1) var(--d) both; }
#play .over.boom .bdeb { width: var(--s); height: var(--s); margin: calc(var(--s) * -.5) 0 0 calc(var(--s) * -.5); background: linear-gradient(135deg, #5a463a, #2a1d16); clip-path: polygon(10% 0, 100% 30%, 70% 100%, 0 70%); animation: bdeb 1.5s cubic-bezier(.2,.7,.4,1) var(--d) both; }
#play .over.boom .bsmoke { width: var(--s); height: var(--s); margin: calc(var(--s) * -.5) 0 0 calc(var(--s) * -.5); border-radius: 50%; background: radial-gradient(circle, rgba(70,56,50,.85), rgba(40,30,26,.0) 70%); animation: bsmoke 2.2s ease-out var(--d) both; }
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
#play:has(.over.boom.fx) .ptable { animation: boomshake .75s linear both; }
/* The Bank is a button, not a place for cards: a raised gold key at the right edge, bottom-aligned, that presses down */
#play .piles { width: auto; height: auto; align-self: flex-end; margin-left: 0; flex: none; }
#play .pile.bankp, #play .pile.bankp.live { flex: none; width: 210px; height: auto; min-height: 96px; padding: 10px 24px; flex-direction: row; gap: 14px; border-radius: 24px; border: 3px solid #fff0b8; color: #2a1700; font-size: 34px; font-weight: 900; letter-spacing: .02em; background: linear-gradient(180deg, #ffd45e, #e8920f); box-shadow: 0 8px 0 #8a4f06, 0 16px 24px rgba(0,0,0,.45), inset 0 2px 0 rgba(255,255,255,.55); overflow: visible; transition: transform .08s, box-shadow .08s; }
#play .pile.bankp .gemline { display: inline-flex; align-items: center; gap: 6px; font-size: 34px; color: inherit; }
#play .pile.bankp .gemline svg { width: 36px; height: 36px; }
#play .pile.bankp .bword { text-transform: uppercase; }
#play .pile.bankp:active:not(:disabled) { transform: translateY(5px); box-shadow: 0 3px 0 #8a4f06, 0 6px 12px rgba(0,0,0,.4), inset 0 2px 0 rgba(255,255,255,.4); }
#play .pile.bankp.live { animation: none; }
#play .pile.bankp:disabled, #play .pile.bankp.live:disabled { opacity: 1; filter: none; color: #cdbb8e; border-color: #8f7a4c; background: linear-gradient(180deg, #6f5d3a, #4d3f26); box-shadow: 0 5px 0 #2a2012, 0 10px 16px rgba(0,0,0,.35); }

/* ---- v2.7.1: Grit, Consumables, the battle ---- */
#play .tc.spend { background: #ffe0b8; border-color: #e8731a; opacity: 1; box-shadow: 0 0 0 3px rgba(232,115,26,.45); }
#play .gritplan { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; }
#play .gritplan .gbtns { display: flex; gap: 12px; }
#play .gritplan .gbtn { width: 56px; height: 56px; border-radius: 16px; border: 3px solid #ffd2a0; background: linear-gradient(180deg, #f08a3a, #c85a12); color: #fff; font-size: 34px; font-weight: 900; line-height: 1; box-shadow: 0 5px 0 #6a2a05; }
#play .gritplan .gbtn:disabled { opacity: .35; box-shadow: none; }
#play .gritplan .gbtn:active:not(:disabled) { transform: translateY(3px); box-shadow: 0 2px 0 #6a2a05; }
#play .gritplan .gval { display: inline-flex; align-items: center; gap: 6px; font-size: 40px; font-weight: 900; color: #fff; justify-content: center; line-height: 1; }
#play .gritplan .gval .ic { width: 38px; height: 38px; }
#play .gnote { text-align: center; font-size: 16px; font-weight: 800; color: var(--dim); max-width: 100%; }
#play .gnote .ic { display: inline-block; width: 1.1em; height: 1.1em; vertical-align: -.2em; }
#play .fired { display: flex; flex-wrap: nowrap; gap: 4px; justify-content: flex-start; max-width: 100%; overflow: hidden; max-height: 20px; -webkit-mask-image: linear-gradient(90deg, #000 82%, transparent); mask-image: linear-gradient(90deg, #000 82%, transparent); }
#play .fired i { font-style: normal; font-size: 12px; font-weight: 800; background: rgba(255,255,255,.14); color: var(--text); border-radius: 6px; padding: 1px 7px; white-space: nowrap; flex: none; }
#play .abtns { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
#play .gritbtn { display: inline-flex; align-items: center; gap: 8px; min-height: 52px; padding: 6px 16px; border-radius: 16px; border: 3px solid #ffd2a0; background: linear-gradient(180deg, #f08a3a, #c85a12); color: #fff; font-size: 20px; font-weight: 900; box-shadow: 0 5px 0 #6a2a05, 0 10px 18px rgba(0,0,0,.4); }
#play .gritbtn .ic { width: 28px; height: 28px; }
#play .gritbtn small { font-size: 13px; font-weight: 800; opacity: .85; }
#play .gritbtn:active { transform: translateY(3px); box-shadow: 0 2px 0 #6a2a05; }
#play .tcard.cons::before { content: ""; position: absolute; inset: -3px; border-radius: 14px; border: 3px solid #7a3fb8; pointer-events: none; z-index: 0; opacity: .0; }
#play .mcard.elig { outline: 4px solid var(--accent); outline-offset: 3px; border-radius: 12px; }
#play .dugopt { min-height: 52px; font-size: 18px; font-weight: 800; padding: 6px 16px; }
#play .dugopt small { opacity: .75; font-weight: 700; }
#play .mnote.pick { max-width: min(calc(var(--vw, 1vw) * 92), 760px); }
#play .pickrow { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin: 10px 0; max-height: calc(var(--vh, 1vh) * 52); overflow: auto; }
#play .pickcard { position: relative; width: 100px; height: 140px; padding: 0; border: 3px solid transparent; border-radius: 12px; background: none; }
#play .pickcard.sel { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(255,177,59,.55); }
#play .pickbtns { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 8px; }
#play .pickbtns.nums .btn { min-width: 64px; }
#play .pickbtns.col { flex-direction: column; align-items: stretch; }
#play .pickbtns .btn .ic { width: 1.1em; height: 1.1em; vertical-align: -.2em; }
#play .mnote.logp { max-width: min(calc(var(--vw, 1vw) * 92), 640px); text-align: left; }
#play .logl { max-height: calc(var(--vh, 1vh) * 60); overflow: auto; margin: 8px 0 12px; font-size: 15px; }
#play .logl .lg { margin: 0 0 4px; padding: 3px 8px; border-radius: 6px; background: rgba(255,255,255,.06); }
#play .logl .lg.roll { background: rgba(120,160,255,.14); }
#play .logl .lg.damage { background: rgba(255,90,70,.16); }
#play .logl .lg.dig { background: rgba(255,255,255,.1); font-weight: 700; }
#play .logl .lg.boom { background: rgba(255,60,40,.3); font-weight: 900; }
#play .logl .ic { display: inline-block; width: 1.1em; height: 1.1em; vertical-align: -.2em; }
#play .rerollbtn, #play .gritbtn { flex-direction: column; gap: 0; justify-content: center; min-height: 56px; width: 92px; padding: 4px 6px; font-size: 14px; line-height: 1.1; border-radius: 14px; }
#play .rerollbtn .ic, #play .gritbtn .ic { width: 22px; height: 22px; }
#play .rerollbtn small, #play .gritbtn small { font-size: 11px; }
#play .abtns { flex-wrap: nowrap; }
#play .tableau > * + .tcard.done { margin-left: calc(var(--cb) * 15px + var(--ov)); }          /* (a card lying on its side keeps the overlap of the row) */
@keyframes firecard { 0% { transform: none; box-shadow: none; } 28% { transform: translateY(-18px) scale(1.07); box-shadow: 0 0 0 4px var(--accent), 0 0 26px 8px rgba(255,177,59,.75); } 62% { transform: translateY(-18px) scale(1.07); box-shadow: 0 0 0 4px var(--accent), 0 0 26px 8px rgba(255,177,59,.75); } 100% { transform: rotate(90deg) scale(.8); box-shadow: none; } }
#play .tcard.firenow { animation: firecard .7s ease-in-out backwards; animation-delay: calc(var(--k, 0) * .5s); z-index: 3; }
#play .chip.useall { min-height: 48px; padding: 6px 20px; border-radius: 16px; border: 3px solid #e9d4ff; background: linear-gradient(180deg, #a15be0, #6d2fb0); color: #fff; font-size: 18px; font-weight: 900; box-shadow: 0 5px 0 #3b1766, 0 10px 18px rgba(0,0,0,.4); }
#play .action .astack .chip.useall, #play .action .astack .takedmg:not(.sure) { width: 200px; min-height: 64px; padding: 8px 12px; font-size: 24px; line-height: 1.15; border-radius: 18px; display: flex; align-items: center; justify-content: center; }
#play .chip.useall:active { transform: translateY(3px); box-shadow: 0 2px 0 #3b1766; }

/* ---- Two players, one iPad: Player 2's seat (turned the other way round), the Leaderboard and Pause in the middle, Player 1's seat ---- */
.mode-pick-placeholder { }
#play .modelist { display: flex; flex-direction: column; gap: 18px; max-width: 620px; margin: 24px auto; }
#play .modebtn { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; padding: 26px 30px; min-height: 130px; border-radius: 22px; background: linear-gradient(180deg, #4a3624, #2f2217); border: 3px solid #e7b866; box-shadow: 0 6px 0 #120c08; text-align: left; }
#play .modebtn b { font-size: 34px; font-weight: 900; color: #ffd45e; }
#play .modebtn span { font-size: 20px; font-weight: 700; color: var(--text); }
#play .modebtn:active { transform: translateY(3px); box-shadow: 0 2px 0 #120c08; }
.duel { position: fixed; inset: 0; z-index: 50; display: flex; flex-direction: column; background: #120b07; padding-top: env(safe-area-inset-top); }
.duel .seatbox { position: relative; flex: 1; min-height: 0; overflow: hidden; background: radial-gradient(130% 75% at 50% -10%, #74401e 0%, #3a2211 36%, #1b120c 80%); }
.duel .seatbox.top { transform: rotate(180deg); }
.duel .duelseat { position: absolute; inset: 0; height: auto; padding: 0; --top: 8px; }
.duel #play.duelband { flex: none; height: auto; padding: 0; display: block; background: #120b07; border-top: 3px solid #6b4a27; border-bottom: 3px solid #6b4a27; z-index: 3; }
.duel .duelband .pbar { padding: 6px 10px; }
.duel .duelband .pbar .chip[data-p=gmenu] { min-height: 52px; }
.duel #play.duelroll { position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 80; width: auto; height: auto; padding: 14px 28px 16px; border-radius: 28px; background: rgba(20,12,8,.94); border: 4px solid #ffd45e; box-shadow: 0 14px 40px rgba(0,0,0,.6); display: flex; flex-direction: column; align-items: center; gap: 8px; pointer-events: none; }
.duel .duelroll .d10 { width: 150px; height: 150px; }
.duel .duelroll .rolltxt { font-size: 22px; font-weight: 800; color: #fff3d6; text-align: center; max-width: 320px; }
.duel .duelroll .rolltxt b { color: #ffd45e; font-size: 30px; }
.duel #play.duelmenuwrap { position: fixed; inset: 0; z-index: 90; height: auto; padding: 0; display: block; }
.duelmenuback { position: fixed; inset: 0; background: rgba(0,0,0,.55); }
.duelmenu { position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 300px; display: flex; flex-direction: column; gap: 10px; padding: 14px; border-radius: 18px; background: linear-gradient(180deg, #3d2c1f, #2a1e15); border: 2px solid #6a4e34; box-shadow: 0 14px 30px rgba(0,0,0,.55); }
.duelmenu button { min-height: 60px; border-radius: 14px; background: rgba(255,255,255,.08); font-weight: 800; font-size: 20px; color: #fff3d6; }
.duelmenu button.confirm { background: #e0481c; }
.duel #play .pbar.slim { top: auto; bottom: 14px; right: 14px; }          /* each player's own Undo: bottom right of their half, clear of the tracks */
.duel .seatundo { min-height: 52px; padding: 8px 20px; font-size: 18px; font-weight: 800; border-radius: 16px; }
.duel .seatundo:disabled { opacity: .35; }

.duel #play.duelband.slim .pbar, .duel #play.duelband.full .pbar { padding: 6px 10px; }          /* the same room above and below, so the middle is really in the middle */
.duel #play.duelband .pbar.mid { justify-content: center; }
.duel #play.duelband .pbar .chip[data-p=gmenu] { min-height: 52px; }
.duel .duelname { position: absolute; left: 12px; top: 6px; z-index: 6; display: flex; align-items: center; gap: 7px; font-size: 15px; font-weight: 800; color: #fff3d6; opacity: .72; pointer-events: none; text-shadow: 0 1px 2px rgba(0,0,0,.6); }
.duel .duelname i { width: 12px; height: 12px; border-radius: 50%; border: 2px solid rgba(255,255,255,.75); }
.duelmenu small { text-align: center; color: #d9c7a5; font-size: 14px; font-weight: 600; }
.duel .duelturn { display: none; position: fixed; inset: 0; z-index: 95; background: #120b07; color: #fff3d6; flex-direction: column; align-items: center; justify-content: center; gap: 14px; text-align: center; padding: 30px; }
.duel .duelturn b { font-size: 34px; font-weight: 900; color: #ffd45e; }
.duel .duelturn span { font-size: 20px; font-weight: 700; max-width: 520px; }
.duel.turn .duelturn { display: flex; }
#play .cmode { font-size: 17px; font-weight: 800; opacity: .75; }
#play .namepick { display: flex; flex-direction: column; padding: 0; height: 100%; }
#play .namepick .nhalf { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; position: relative; background: radial-gradient(130% 75% at 50% -10%, #74401e 0%, #3a2211 36%, #1b120c 80%); }
#play .namepick .nhalf.top { transform: rotate(180deg); }
#play .namepick .ndot { width: 30px; height: 30px; border-radius: 50%; border: 3px solid #fff3d6; }
#play .namepick .ncap { font-size: 22px; font-weight: 800; color: #fff3d6; }
#play .namepick .ninput { width: 72%; max-width: 480px; font: inherit; font-size: 36px; font-weight: 800; padding: 14px 20px; text-align: center; border-radius: 18px; border: 3px solid #e7b866; background: #24180f; color: #fff3d6; user-select: text; -webkit-user-select: text; }
#play .namepick .nmid { flex: none; display: flex; align-items: center; justify-content: center; gap: 18px; padding: 14px; background: #120b07; border-top: 3px solid #6b4a27; border-bottom: 3px solid #6b4a27; }
#play .namepick .nmid .btn { min-width: 260px; min-height: 64px; font-size: 24px; }
#play.duelseat .panel.prep .scroll, .duel .duelseat .panel.prep .scroll { gap: 6px; }
.duel #play .kitbar b, .duel #play .kitbar .count { font-size: 30px; }
.duel #play .kitbar + .kslots, .duel #play .kitbar + .krow { margin-top: 10px; }
.duel #play .poolhead { margin: 2px 0 0; }
.duel #play .panel.prep { position: relative; }
.duel #play .panel.prep .foot { position: absolute; top: 8px; right: 12px; padding: 0; border: 0; z-index: 5; }          /* Keep / Ready sit beside the title: the cards get the room */
.duel #play .panel.prep .foot .btn { min-width: 0; min-height: 56px; padding: 8px 22px; font-size: 20px; }
.duel #play .panel.prep .foot .ownedbtn { display: none; }
#play .pcard .pinfo { position: absolute; right: -8px; top: -8px; z-index: 6; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: #fff3d6; color: #1c1410; border: 3px solid #1c1410; font: italic 900 24px/1 Georgia, serif; box-shadow: 0 2px 6px rgba(0,0,0,.5); }
#play .foot .whatprep { margin-right: auto; min-width: 0; padding-left: 22px; padding-right: 22px; }
#play .grow { cursor: pointer; }
#play .grow.asked .gname { color: var(--accent); animation: gaskedpop .35s ease-out; }
@keyframes gaskedpop { 40% { transform: translateY(-50%) scale(1.12); } }
#play .grow .gname { padding: 8px 10px; margin-left: -10px; }
#play .wordtap { font: inherit; font-weight: 800; color: var(--accent); text-decoration: underline dotted; background: none; border: 0; padding: 6px 4px; min-height: 44px; }
#play .three { display: flex; gap: 10px; align-items: stretch; margin: 6px 0 10px; }
#play .t3 { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 8px 6px; border-radius: 14px; background: rgba(255,255,255,.07); text-align: center; }
#play .t3 .n { width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--accent); color: #1c1410; font-weight: 900; font-size: 18px; }
#play .t3 .pic { min-height: 74px; display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap; }
#play .t3 p { margin: 0; font-size: 17px; line-height: 1.25; font-weight: 700; }
#play .t3 .pic svg { width: 34px; height: 34px; }
#play .vcells { display: flex; gap: 3px; }
#play .vcells i { width: 28px; height: 40px; border-radius: 6px; background: #ead9b7; color: #4a3520; border: 2px solid #8a6c3c; font: 800 14px/1 system-ui, sans-serif; display: flex; align-items: center; justify-content: center; font-style: normal; }
#play .vcells i.on { background: #cdb58a; }
#play .vpiece { width: 26px; height: 26px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-style: normal; font-size: 14px; font-weight: 900; color: #fff; background: radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--pc) 55%, #fff), var(--pc) 58%, color-mix(in srgb, var(--pc) 55%, #000)); border: 2px solid color-mix(in srgb, var(--pc) 60%, #000); }
#play .vsay { font-size: 15px; font-weight: 800; opacity: .8; }
#play .varrow { font-size: 26px; font-weight: 900; }
#play .vboom svg { width: 38px; height: 38px; }
#play .vcrown { font-size: 38px; color: #ffd45e; }
#play .vbank { position: relative; padding: 8px 16px; border-radius: 14px; font-size: 20px; font-weight: 900; background: #f2c21b; color: #1c1410; }
#play .vx { position: absolute; width: 96px; height: 5px; border-radius: 3px; background: #e8344e; transform: rotate(-20deg); }
#play .t3 .pic { position: relative; }
#play .drill .mpile { width: 262px; gap: 8px; justify-content: center; }          /* the Monster damage list fills the room to the right of the trackers */
#play .drill .mpile h4 { font-size: 16px; line-height: 1; }
#play .drill .mset { gap: 10px; }
#play .drill .mset .mb { width: 38px; height: 38px; font-size: 22px; }
#play .drill .mset .lad { gap: 5px; }
#play .drill .mset .lad i { min-width: 44px; height: 40px; font-size: 24px; border-radius: 9px; }
#play .pbar:not(.slim) .chip[data-p=gmenu] { position: relative; top: -4px; }          /* the Pause button is in the same place on every screen */
.duel #play .pbar .chip[data-p=gmenu] { top: 0; }
#play .panel.setup { padding-bottom: 0; }
#play .panel.setup .foot { padding: 12px 0; margin-bottom: calc(-1 * env(safe-area-inset-bottom, 0px) / var(--k, 1)); }          /* the buttons sit exactly halfway between the line above and the bottom of the screen */
#play .lbhelpbtn { bottom: calc(12px - env(safe-area-inset-bottom, 0px) / var(--k, 1)); }
#play .action.prea { flex: none; display: flex; flex-direction: row; align-items: center; justify-content: space-between; gap: 12px; }
#play .action.prea .gwrap { display: flex; align-items: center; gap: 10px; min-width: 0; }
#play .rollgo { display: flex; align-items: center; gap: 12px; padding: 8px 18px 8px 10px; border-radius: 20px; background: linear-gradient(180deg, #ffd45e, #f0a21b); color: #1c1410; border: 3px solid #fff3d6; box-shadow: 0 5px 0 #6a4a05; font-size: 22px; font-weight: 900; letter-spacing: .03em; text-transform: uppercase; }
#play .rollgo .d10 { width: 74px; height: 74px; }
#play .rollgo:active { transform: translateY(3px); box-shadow: 0 2px 0 #6a4a05; }
#play .lbfull > .lbhelpbtn { width: auto; max-width: none; position: absolute; left: 16px; bottom: max(12px, env(safe-area-inset-bottom)); align-self: auto; }
#play .lbfull.bigboard { position: fixed; inset: 0; }          /* the full-size Leaderboard covers the whole screen (an earlier rule had made it part of the page) */
#play .enddone .lbhelpbtn { left: auto; right: 16px; top: 12px; bottom: auto; min-height: 52px; }          /* the end screen has no Pause to dodge, and its bottom row is full */
#play .over.boom .boomwhat { margin: 0 auto 12px; display: flex; min-height: 52px; font-size: 20px; }
/* the buttons along the bottom of every screen are one family: the same height and the same writing */
#play .panel .foot .btn[data-p], #play .panel .lbhelpbtn[data-p], #play .lbfull .lbhelpbtn[data-p] { min-height: 60px; height: 60px; padding: 0 26px; min-width: 0; font-size: 22px; font-weight: 800; border-radius: 16px; letter-spacing: 0; }
/* the dig table uses the whole screen: the wood frame is thinner and reaches the bottom edge (the home bar sits over it) */
#play:has(.pmain) { padding-bottom: 0; }
#play .pmain { margin: 0 4px 3px; padding: 8px; border-width: 9px; }
/* the dig table, tighter: less empty space above the Drill, the Drill's border balanced, the "left" count above the Mine, the Mine at the bottom of the mat with the Bank level with it */
#play .pbar { padding-top: calc(var(--top) - 8px); padding-bottom: 2px; }
#play .pbar .chip[data-p=gmenu] { min-height: 48px; padding: 6px 22px; }
#play .drill { padding: 16px 16px 6px; gap: 14px; }
#play .mpile { width: 176px; gap: 2px; }
#play .mset .mb { width: 26px; height: 26px; font-size: 14px; }
#play .mset .lad i { min-width: 24px; height: 26px; font-size: 14px; }
@media (min-width: 521px) {
  #play .mat { height: calc(350px * var(--ca) + 48px); }
  #play .mat .stack, #play .mat .dugz { margin-top: 36px; }
  #play .mat .pilestrip { top: -36px; height: 30px; font-size: 14px; border-radius: 8px; }
  #play .mat .piles { bottom: 0; }
}
#play .tableau[data-rows="2"] { flex-wrap: wrap; align-content: center; row-gap: 10px; }
#play .tableau[data-rows="2"] > .tsep { display: none; }
#play .tableau[data-rows="2"] > * + .tcard { margin-left: var(--ov); }
/* no dead space: every gap on the dig table is as small as it can be */
#play .pbar { padding-top: max(env(safe-area-inset-top, 0px) / var(--k, 1), 6px); padding-bottom: 0; }
#play:has(.pmain) .pmain { margin: 0 3px 0; padding: 4px 5px 3px; border-width: 7px; border-radius: 18px; }
#play .pmain::before { inset: 3px; }
#play .ptable { gap: 6px; }
#play .tableau { padding: 2px 4px 0; gap: 6px; row-gap: 6px; }
#play .tableau[data-rows="2"] { row-gap: 6px; }
#play .drill { padding: 12px 16px 5px; }
@media (min-width: 521px) {
  #play .mat { height: calc(350px * var(--ca) + 12px); }
  #play .mat .stack, #play .mat .dugz { margin-top: 0; }
  #play .mat .pilestrip { top: -34px; left: 6px; z-index: 6; height: 40px; width: auto; min-width: 118px; padding: 0 16px; font-size: 18px; border-radius: 12px; box-shadow: 0 4px 10px rgba(0,0,0,.55); }
}
#play .teachbox { margin: 18px auto 0; display: flex; align-items: center; gap: 14px; min-height: 56px; padding: 8px 20px 8px 12px; border-radius: 16px; background: rgba(255,255,255,.06); border: 2px solid var(--line); font-size: 20px; font-weight: 800; color: var(--text); }
#play .teachbox i { width: 36px; height: 36px; border-radius: 9px; border: 3px solid #e7b866; display: flex; align-items: center; justify-content: center; font-style: normal; font-size: 26px; color: #1c1410; background: transparent; }
#play .teachbox.on i { background: #ffd45e; }
#play .tipcatch { position: fixed; inset: 0; z-index: 30; background: rgba(0,0,0,.12); }
#play .tipfloat { position: fixed; z-index: 31; width: min(440px, calc(calc(var(--vw, 1vw) * 100) - 24px)); padding: 16px 20px 16px; border-radius: 20px; background: linear-gradient(180deg, #3a2a1d, #2a1f18); border: 3px solid #e7b866; box-shadow: 0 14px 34px rgba(0,0,0,.6); color: var(--text); visibility: hidden; }
#play .tipfloat.above, #play .tipfloat.below, #play .tipfloat.mid { visibility: visible; }
#play .tipfloat.mid { left: 50%; top: 50%; transform: translate(-50%, -50%); }
#play .tipfloat .tipt { display: block; color: #ffd45e; font-size: 22px; margin-bottom: 4px; }
#play .tipfloat p { font-size: 19px; line-height: 1.35; margin: 0 0 12px; }
#play .tipfloat .btn { min-height: 52px; }
#play .tipfloat .tiparrow { position: absolute; left: var(--ax, 50%); width: 26px; height: 26px; margin-left: -13px; background: #2e2218; border: 3px solid #e7b866; transform: rotate(45deg); }
#play .tipfloat.below .tiparrow { top: -15px; border-right: 0; border-bottom: 0; }
#play .tipfloat.above .tiparrow { bottom: -15px; border-left: 0; border-top: 0; }
#play .tipfloat.mid .tiparrow { display: none; }
#play .tipglow { outline: 4px solid #ffd45e; outline-offset: 4px; border-radius: 12px; z-index: 32; position: relative; animation: pulse 1.2s ease-in-out infinite; }
#play .tipnote { max-width: 460px; }
#play .peekrow .peekc { position: relative; display: inline-block; } #play .peekrow .peekc b { position: absolute; left: 50%; bottom: -14px; transform: translateX(-50%); min-width: 34px; height: 34px; border-radius: 99px; background: #ffd45e; color: #1c1410; font-size: 22px; line-height: 34px; text-align: center; border: 3px solid #1c1410; z-index: 2; }
#play .nextup { position: absolute; left: 6px; right: 6px; bottom: 8px; z-index: 3; display: flex; flex-direction: column; gap: 3px; pointer-events: none; }
#play .nextup i { font-style: normal; font-size: 13px; font-weight: 800; color: #fff; background: rgba(20,12,6,.88); border-radius: 8px; padding: 2px 8px; border-left: 6px solid var(--c); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#play .tipnote h3 { margin: 0 0 8px; } #play .tipnote p { font-size: 20px; line-height: 1.4; margin: 0 0 14px; }
#play .peeknote { width: min(820px, calc(calc(var(--vw, 1vw) * 100) - 32px)); text-align: center; }
#play .peekrow { display: flex; flex-wrap: wrap; gap: 8px 10px; padding-bottom: 14px; justify-content: center; margin: 6px 0 12px; }
#play .peekrow .peekmon { filter: drop-shadow(0 0 8px #ff5a4a); }
#play .peeknote p { font-size: 22px; font-weight: 800; margin: 0 0 14px; }
/* Grit goes directly above the roll button; on an upright iPad the Bank sits at the right (under the roll controls), clear of the flip spot and the Monster card in it */
#play .action.prea { flex-direction: column; justify-content: flex-end; align-items: center; gap: 10px; }
#play .action.prea .gwrap { justify-content: center; }
#play .action.prea .gritplan { flex-direction: row; gap: 14px; }
@media (min-width: 521px) and (max-width: 940px) {
  #play .mat .piles { left: auto; right: 6px; transform: none; }
  #play .mat .pile.bankp, #play .mat .pile.bankp.live { width: 220px; }
  #play .mat .dicez { height: calc(350px * var(--ca) - 78px); }
}
`;
