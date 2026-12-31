/* Advanced Counting: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const AdvancedCountingTheme = String.raw`
.t-root {
  --felt: #0f5a3a; --felt-d: #08301f; --felt-dd: #041a11; --felt-l: #1c7a52;
  --cream: #f7efd8; --cream-d: #e3d6b0; --ink: #1d1a2e; --red: #c43a40;
  --indigo: #2b2f86; --indigo-d: #171a4d; --gold: #e8c46a; --gold-d: #b08a2e;
  --text: #f3ead2; --dim: #a9cdb7;
  --serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Times New Roman", serif;
  --sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif;
  color: var(--text); font-family: var(--sans); background: radial-gradient(ellipse 85% 75% at 50% 42%, #1d7a50 0%, #14583a 38%, #0b3a26 72%, #05200f 100%); }

/* ---------- shared: screens, buttons ---------- */
.t-screen { position: absolute; inset: 0; display: flex; flex-direction: column; animation: fadein .35s ease-out;
  padding: max(14px, env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(18px, env(safe-area-inset-left)); }
@keyframes fadein { 0% { opacity: 0; } 100% { opacity: 1; } }
.btn { height: 58px; width: 100%; border-radius: 16px; font-size: 20px; font-weight: 700; letter-spacing: .3px; color: var(--cream); display: flex; align-items: center; justify-content: center; gap: 8px;
  background: linear-gradient(180deg, rgba(255,255,255,.11), rgba(255,255,255,.02)), rgba(4,36,24,.62); border: 1.5px solid rgba(232,196,106,.55);
  box-shadow: 0 5px 16px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.14); transition: transform .08s, filter .1s; }
.btn:active { transform: scale(.985); filter: brightness(1.25); }
.gold { background: linear-gradient(180deg, #f8e3a0 0%, #e6bd5a 52%, #c4922f 100%); color: #173a27; border: 0; text-shadow: 0 1px 0 rgba(255,255,255,.4);
  box-shadow: 0 6px 0 #86601a, 0 14px 26px rgba(0,0,0,.5), inset 0 2px 0 rgba(255,255,255,.55); }
.gold:active { transform: translateY(5px); filter: none; box-shadow: 0 1px 0 #86601a, 0 5px 12px rgba(0,0,0,.5), inset 0 2px 0 rgba(255,255,255,.55); }

/* ---------- main menu ---------- */
.libback { background: rgba(8,42,28,.72); border-color: #ffd36a; color: #fff6d8; }
.libback:active { transform: translateY(2px); }
.head { flex: none; text-align: center; padding-top: 4px; }
.haslib .head { padding-top: 58px; }                 /* the way-back chip sits above the title, never over it */
.head .t-title { margin: 0; font-family: var(--serif); font-weight: 800; font-size: clamp(30px, min(9.2vw, 9vh), 76px); line-height: 1.22; padding-bottom: .06em;      /* tall enough that the tail of the g is not clipped by the gradient text */ letter-spacing: .5px; white-space: nowrap;
  background: linear-gradient(180deg, #fff1c2 8%, #f1cd7a 50%, #c9983c 100%); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 3px 0 rgba(0,0,0,.35)); }
.tag { margin: 0; font-family: var(--serif); font-style: italic; font-size: clamp(16px, 2.6vh, 22px); color: var(--dim); }
.buttons { flex: none; display: grid; gap: 12px; width: min(100%, 420px); align-self: center; }          /* (not stretched across a whole iPad) */
.hero { flex: 1 1 0; min-height: 0; padding: 14px 0; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.fan { display: grid; grid-template-columns: repeat(2, var(--w)); gap: var(--g); }
.fan .t-card { transform: rotate(calc((var(--i) - 1.5) * 3deg)); }
.fan .t-in { animation: herospin 9s ease-in-out infinite; animation-delay: calc(var(--i) * .16s); }
@keyframes herospin { 0%, 34% { transform: rotateY(0deg); } 42%, 60% { transform: rotateY(180deg); } 68%, 100% { transform: rotateY(360deg); } }
.credit { margin: 1em 0; font-size: 12px; letter-spacing: .6px; color: var(--dim); opacity: .75; padding-bottom: 2px; }
@media (max-width: 340px) { .hero { visibility: hidden; } }
@media (max-height: 560px) { .hero { display: none; } .buttons { grid-template-columns: 1fr 1fr; width: min(100%, 560px); margin: auto 0; } }

/* ---------- cards ---------- */
.t-card { position: relative; width: var(--w); height: var(--h); touch-action: manipulation; }
.t-in { position: absolute; inset: 0; transform-style: preserve-3d; -webkit-transform-style: preserve-3d; transition: transform 440ms cubic-bezier(.35,.08,.25,1) var(--d, 0ms); }
.t-face { position: absolute; inset: 0; border-radius: calc(var(--w) * .09); backface-visibility: hidden; -webkit-backface-visibility: hidden; box-shadow: 0 1px 0 rgba(0,0,0,.35), 0 calc(var(--w) * .05) calc(var(--w) * .12) rgba(0,0,0,.45); }
.t-face.front { background: linear-gradient(165deg, #fffbee 0%, #f6edd0 55%, #ebdfba 100%); border: 1px solid #cfc196; display: grid; place-items: center; }
.t-face.front::before { content: ""; position: absolute; inset: calc(var(--w) * .05); border: 1px solid rgba(120,98,48,.32); border-radius: calc(var(--w) * .054); pointer-events: none; }
.s-num { font-family: var(--serif); font-weight: 800; color: var(--ink); font-size: calc(var(--w) * .66); line-height: 1; letter-spacing: -.02em; text-shadow: 0 1px 0 rgba(255,255,255,.7); font-variant-numeric: lining-nums; transform: translateY(calc(var(--w) * -.02)); }
.n2 .s-num { font-size: calc(var(--w) * .52); letter-spacing: -.05em; }
.t-face.back { background: #f3ead0; border: 1px solid #c9bb90; }
.t-face.back::before { content: ""; position: absolute; inset: calc(var(--w) * .055); border-radius: calc(var(--w) * .054); border: 1px solid rgba(232,196,106,.9);
  background-color: var(--indigo);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Cpath d='M12 1L23 12L12 23L1 12Z' fill='none' stroke='%23f2d58a' stroke-opacity='.42' stroke-width='1'/%3E%3Cpath d='M12 7L17 12L12 17L7 12Z' fill='%23f2d58a' fill-opacity='.16'/%3E%3Ccircle cx='12' cy='12' r='1.5' fill='%23f2d58a' fill-opacity='.7'/%3E%3C/svg%3E"),
    radial-gradient(ellipse at 30% 20%, #4a50b8 0%, #2b2f86 45%, #171a4d 100%);
  background-size: calc(var(--w) * .27) calc(var(--w) * .27), 100% 100%; background-position: center, center; box-shadow: inset 0 0 calc(var(--w) * .12) rgba(5,6,40,.7); }
.t-face.back::after { content: ""; position: absolute; left: 50%; top: 50%; width: 46%; aspect-ratio: 1; transform: translate(-50%, -50%) rotate(45deg); border-radius: 22%;
  background: radial-gradient(circle, #f5dc94 0 14%, #25297a 15% 38%, #f2d58a 39% 46%, #1b1e5c 47% 100%); border: 1.5px solid #f2d58a; box-shadow: 0 0 calc(var(--w) * .1) rgba(0,0,0,.5); }
.gilt .t-face.front { box-shadow: 0 0 0 2px rgba(232,196,106,.8), 0 0 calc(var(--w) * .2) rgba(232,196,106,.55), 0 calc(var(--w) * .05) calc(var(--w) * .12) rgba(0,0,0,.4); }
.wrong .t-face.front { animation: wrongglow 1.4s ease-out forwards; }
@keyframes wrongglow { 0% { box-shadow: 0 0 0 3px var(--red), 0 0 22px rgba(255,80,80,.9); } 100% { box-shadow: 0 1px 0 rgba(0,0,0,.35), 0 3px 8px rgba(0,0,0,.45); } }
@media (prefers-reduced-motion: reduce) { .t-face, .fan .t-in, .record, .over, .t-screen, .gmenu { animation: none !important; } }

/* ---------- play ---------- */
.t-screen.play { position: absolute; inset: 0; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; animation: fadein .3s ease-out;
  padding: max(8px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left)); }
.top { height: 46px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; position: relative; }
.mbtn { justify-self: start; height: 44px; padding: 0 16px; border-radius: 22px; font-size: 16px; font-weight: 600; color: var(--cream); background: rgba(4,36,24,.55); border: 1.5px solid rgba(232,196,106,.35); display: inline-flex; align-items: center; gap: 8px; opacity: .92; }
.mbtn:active { filter: brightness(1.3); }
.lvl { display: flex; align-items: center; gap: 8px; font-family: var(--serif); color: var(--gold); opacity: .9; }
.id { font-weight: 700; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; border: 1.5px solid rgba(232,196,106,.7); font-size: 20px; background: rgba(0,0,0,.18); }
.mode { font-size: 15px; font-style: italic; color: var(--dim); }
.t-shade.drop { display: block; background: none; }
.gmenu { display: block; position: absolute; top: calc(max(8px, env(safe-area-inset-top)) + 50px); left: max(10px, env(safe-area-inset-left)); min-width: 190px; background: linear-gradient(180deg, #0d3d28, #082a1b); border: 1.5px solid rgba(232,196,106,.55); border-radius: 14px; padding: 6px; box-shadow: 0 14px 34px rgba(0,0,0,.6); animation: dropdown .16s ease-out; }
@keyframes dropdown { 0% { opacity: 0; transform: translateY(-8px); } 100% { opacity: 1; transform: none; } }
.gmenu .t-button { display: block; width: 100%; min-height: 48px; padding: 0 14px; border-radius: 10px; font-size: 18px; font-weight: 600; text-align: left; color: var(--cream); }
.gmenu .t-button:active { background: rgba(255,255,255,.12); }
.boardwrap { position: relative; min-height: 0; min-width: 0; }
.board { grid-template-columns: repeat(var(--cols), var(--w)); position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); display: grid; gap: var(--g); justify-content: center; align-content: center; }
.dock { display: flex; justify-content: center; align-items: center; padding-top: 8px; min-height: 12px; }
.flip { width: min(72%, 440px); height: 72px; border-radius: 22px; font-family: var(--serif); font-size: 32px; font-weight: 800; letter-spacing: 2px; }
.flip.none { visibility: hidden; }
@media (max-width: 430px) { .flip { height: 64px; } .t-screen.play { padding-left: max(6px, env(safe-area-inset-left)); padding-right: max(6px, env(safe-area-inset-right)); } .gmenu { left: max(6px, env(safe-area-inset-left)); } }
@media (min-aspect-ratio: 11/10) {
  .t-screen.play { grid-template-rows: auto minmax(0, 1fr); grid-template-columns: minmax(0, 1fr) clamp(190px, 24vw, 280px); }
  .top { grid-column: 1 / -1; }
  .dock { padding: 0 0 0 10px; }
  .flip { width: 100%; height: 120px; }
}

/* ---------- overlays: results, rules ---------- */
.over { position: absolute; inset: 0; z-index: 20; display: grid; place-items: center; padding: 16px; background: rgba(2,18,11,.62); animation: fadein .2s ease-out; }
.over.results { animation: resultsin .3s ease-out 480ms backwards; }          /* (after the last card has turned; until it shows it takes no touch, so a quick second tap on the last card can't press Next level) */
@keyframes resultsin { 0% { opacity: 0; visibility: hidden; } 1% { visibility: visible; } 100% { opacity: 1; } }
.sheet, .t-sheet.rules { width: min(100%, 560px); border-radius: 24px; padding: 26px 20px 22px; text-align: center; background: linear-gradient(180deg, #0f4a31, #082b1c); border: 1.5px solid rgba(232,196,106,.7); box-shadow: 0 20px 50px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.12); }
@media (max-width: 430px) { .sheet { padding: 22px 10px 20px; } }
.cols { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.lab { font-size: 13px; font-weight: 700; letter-spacing: 2px; color: var(--dim); }
.val { font-family: var(--serif); font-weight: 800; font-size: clamp(38px, 10vw, 62px); line-height: 1.1; margin-top: 6px; color: var(--cream); font-variant-numeric: tabular-nums; white-space: nowrap; }
.slot { height: 34px; margin-top: 8px; display: flex; align-items: center; justify-content: center; }
.best { font-size: clamp(13px, 3.6vw, 17px); font-weight: 700; letter-spacing: .3px; color: #e8c46a; opacity: .92; white-space: nowrap; }
.record { display: inline-block; padding: 5px 9px; border-radius: 99px; font-size: clamp(9px, 2.5vw, 12px); font-weight: 800; letter-spacing: .7px; color: #3a2a05; background: linear-gradient(180deg, #fff0b8, #e9b947); animation: glow 1.8s ease-in-out infinite; white-space: nowrap; }
@keyframes glow { 0%, 100% { box-shadow: 0 0 6px rgba(255,214,102,.45), 0 0 14px rgba(255,214,102,.25); } 50% { box-shadow: 0 0 14px rgba(255,226,130,.95), 0 0 30px rgba(255,214,102,.6); } }
.next { display: grid; grid-template-columns: 2fr 3fr; gap: 14px; width: min(100%, 460px); margin: 18px auto 0; }
.ok { height: 72px; padding: 0 6px; border-radius: 22px; font-family: var(--serif); font-size: clamp(22px, 5.6vw, 30px); font-weight: 800; letter-spacing: 1px; white-space: nowrap; }
.t-shade.over { display: flex; align-items: center; justify-content: center; }
.t-sheet.rules { max-height: 100%; width: min(100%, 640px); display: flex; flex-direction: column; padding: 20px 18px 16px; text-align: left; }
.rules .t-title { margin: 0 0 10px; font-family: var(--serif); font-size: 28px; color: var(--gold); text-align: center; }
.rules .body { flex: 1 1 auto; min-height: 0; padding: 0 4px; }
.steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 6px 0 14px; }
.step { display: block; text-align: center; }
.mini { --w: 26px; --h: 38px; display: grid; grid-template-columns: repeat(2, var(--w)); gap: 4px; justify-content: center; margin-bottom: 8px; }
.mc { width: var(--w); height: var(--h); border-radius: 3px; display: grid; place-items: center; font-family: var(--serif); font-weight: 800; font-size: 15px; color: var(--ink); background: linear-gradient(165deg, #fffbee, #ebdfba); border: 1px solid #cfc196; box-shadow: 0 2px 4px rgba(0,0,0,.4); }
.mc.dn { color: transparent; background: radial-gradient(circle, #f2d58a 0 14%, transparent 16%), linear-gradient(160deg, #3a40a8, #1b1e5c); border: 2px solid #f3ead0; }
.step .name { font-weight: 700; font-family: var(--serif); font-size: 18px; color: var(--cream); }
.step .note { display: inline; font-size: 14px; color: var(--dim); }
.rules .credit { margin: 8px 0; font-size: 11px; line-height: 1.4; }
.rules p { margin: 8px 0; font-size: 16px; line-height: 1.4; color: var(--text); }
.t-fold { margin-top: 10px; border-top: 1px solid rgba(255,255,255,.14); padding-top: 8px; }
.rules summary { font-size: 14px; color: var(--dim); cursor: pointer; padding: 8px 0; list-style: none; }
.rules summary::-webkit-details-marker { display: none; }
.rules summary::before { content: "\25B8  "; }
.t-fold[open] summary::before { content: "\25BE  "; }
.rules ol { margin: 4px 0 0; padding-left: 22px; font-size: 13px; line-height: 1.45; color: #cfe2d4; }
.rules ol li { margin: 0 0 6px; }
.rules .done { margin: 12px auto 0; flex: none; width: min(60%, 260px); height: 54px; font-size: 20px; }

/* ---------- choose a level ---------- */
.t-scroll.lvs { flex: 1 1 0; min-height: 0; display: flex; }
.lvgrid { width: min(100%, 720px); margin: auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 12px; padding: 8px 2px 16px; }
@media (min-width: 700px) { .lvgrid { grid-template-columns: repeat(4, 1fr); gap: 16px; } }
.lv { min-height: 92px; border-radius: 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; color: var(--cream); background: linear-gradient(180deg, rgba(255,255,255,.11), rgba(255,255,255,.02)), rgba(4,36,24,.62); border: 1.5px solid rgba(232,196,106,.55); box-shadow: 0 5px 16px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.14); }
@media (min-width: 700px) and (min-height: 700px) { .lv { min-height: 124px; } }
.lv:active { filter: brightness(1.25); }
.lv .ln { font-family: var(--serif); font-size: 36px; font-weight: 800; line-height: 1; }
.lv .lg { font-size: 15px; color: var(--dim); white-space: nowrap; }
.lv .lg, .lv .lt { line-height: 1.15; } .lv .lt { font-size: 16px; font-weight: 700; color: var(--gold); white-space: nowrap; font-variant-numeric: tabular-nums; }
.lv.going { border-color: var(--gold); } .lv.going .lg { color: var(--gold); font-weight: 700; }
.lv:disabled { opacity: .35; box-shadow: none; }

/* ---------- high scores ---------- */
.shead { flex: none; display: grid; grid-template-columns: 56px 1fr 56px; align-items: center; height: 52px; }
.back-btn { width: 48px; height: 48px; border-radius: 24px; font-size: 34px; line-height: 1; color: var(--cream); background: rgba(4,36,24,.5); border: 1.5px solid rgba(232,196,106,.35); display: grid; place-items: center; padding-bottom: 4px; }
.shead .t-title { margin: 0; text-align: center; font-family: var(--serif); font-size: 28px; color: var(--gold); }
.sub { text-align: center; color: var(--dim); font-size: 15px; margin: 2px 0 8px; display: flex; justify-content: center; gap: 14px; }
.sub .hi { color: var(--gold); font-weight: 700; }
.t-scroll.rows { flex: 1 1 0; min-height: 0; display: grid; gap: 7px; grid-template-columns: 1fr; grid-template-rows: repeat(13, minmax(44px, 60px)); align-content: start; }
.line { display: grid; grid-template-columns: 52px minmax(70px, 1fr) minmax(76px, 1fr) minmax(52px, .6fr) 22px; align-items: center; gap: 6px; padding: 0 14px 0 10px; border-radius: 14px; text-align: left; font-size: 17px; font-variant-numeric: tabular-nums;
  background: rgba(4,36,24,.52); border: 1.5px solid rgba(232,196,106,.22); box-shadow: 0 3px 8px rgba(0,0,0,.25); }
.line:active { filter: brightness(1.35); }
.line .rl { font-family: var(--serif); font-size: 26px; font-weight: 800; color: var(--cream); display: flex; align-items: center; gap: 2px; }
.line .rg { color: var(--dim); font-size: 15px; }
.line .rt, .line .rm { font-weight: 700; color: var(--cream); }
.line .rt.none, .line .rm.none { color: rgba(169,205,183,.5); font-weight: 500; }
.line .ch { color: var(--gold); opacity: .7; text-align: right; font-size: 18px; }
.line.hi { border-color: rgba(232,196,106,.9); background: linear-gradient(90deg, rgba(232,196,106,.2), rgba(4,36,24,.52) 70%); }
.line.hi .rl::after { content: "\2605"; font-size: 15px; color: var(--gold); margin-left: 4px; transform: translateY(-5px); }
.colh { flex: none; display: grid; grid-template-columns: 52px minmax(70px, 1fr) minmax(76px, 1fr) minmax(52px, .6fr) 22px; gap: 6px; padding: 6px 14px 6px 10px; font-size: 13px; font-weight: 800; letter-spacing: 1px; color: var(--gold); }
/* the list is one readable column, never stretched across a wide screen, with its column headings always shown */
.scores .shead, .scores .sub, .scores .colh, .scores .rows { width: min(100%, 560px); margin-left: auto; margin-right: auto; }
.mbtn { font-size: 24px; min-width: 52px; justify-content: center; padding: 0; }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
.mbtn, .back-btn { width: 56px; min-width: 56px; height: 56px; border-radius: 28px; }
@media (min-width: 600px) { .buttons { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; width: min(660px, 92%); max-width: none; } .buttons .btn { width: auto; max-width: none; min-height: 84px; margin: 0; font-size: 23px; } }
.gmenu { min-width: 290px; } .t-sheet.gmenu { max-height: calc(100% - max(8px, env(safe-area-inset-top)) - 60px); }
@media (max-height: 520px) { .gmenu { min-width: 440px; } }          /* (a phone on its side: two columns, or the last row falls off the bottom) */
 .gmenu .t-menu { gap: 4px; } .gmenu .t-menu > .t-button { min-height: 58px; font-size: 19px; justify-content: flex-start; text-align: left; }
`;
