/* Kingslayer: the stylesheet of its own screens (look.js puts it on the page). It started as version 1's; change it here.
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const KingslayerLookCSS = String.raw`
:root { --ink: #1a0d12; --wine: #5c1426; --wine-d: #3a0c19; --gold: #e8b84a; --gold-d: #9c6f1c; --paper: #f3e6c4; --paper-d: #d8c595; --steel: #2a2e38; --text: #f6ecd8; --dim: #c9b79a; --green: #5fb36b; --red: #e0585a;
  --sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif; --serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; }
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; }
html, body { margin: 0; height: 100%; width: 100%; position: fixed; inset: 0; overflow: hidden; overscroll-behavior: none; color: var(--text); font-family: var(--sans); touch-action: manipulation; background: var(--ink); }
body::before { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 100% 60% at 50% 0%, #6e1a30 0%, #3a0c19 45%, #1a0d12 80%); }
#app { position: absolute; inset: 0; z-index: 1; }
button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; touch-action: manipulation; }
a { color: inherit; }
h1, h2, h3, p { margin: 0; }
h1, h2, h3 { font-family: var(--serif); }
.screen { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; gap: 10px; padding: max(10px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
@keyframes fadein { from { opacity: 0 } to { opacity: 1 } }
.btn { min-height: 56px; padding: 0 22px; border-radius: 14px; font-size: 20px; font-weight: 800; background: linear-gradient(#ffffff22, #ffffff08), #4a1a2a; border: 2px solid #ffffff3a; box-shadow: 0 5px 0 #0008; display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-align: center; }
.btn:active { transform: translateY(3px); box-shadow: 0 2px 0 #0008; }
.btn.gold { background: linear-gradient(#ffe6a0, #e8b84a 55%, #c4902a); color: var(--ink); border: 0; box-shadow: 0 6px 0 #7a5410, 0 12px 22px #0008; font-size: 24px; min-height: 66px; }
.btn.gold:active { transform: translateY(5px); box-shadow: 0 1px 0 #7a5410; }
.btn.alt { background: #ffffff14; }
.btn.sm { min-height: 48px; font-size: 17px; padding: 0 16px; }
.btn[disabled] { opacity: .4; pointer-events: none; }
.chip { min-height: 48px; padding: 0 16px; border-radius: 24px; font-size: 17px; font-weight: 700; background: #ffffff14; border: 2px solid #ffffff30; display: inline-flex; align-items: center; justify-content: center; gap: 6px; text-align: center; }
.chip.on { background: linear-gradient(#ffe6a0, #e8b84a); color: var(--ink); border-color: #fff3; }
.row { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; align-items: center; }
.libback { position: absolute; z-index: 3; top: max(10px, env(safe-area-inset-top)); left: max(12px, env(safe-area-inset-left)); padding: 10px 16px; border-radius: 22px; background: #0008; border: 2px solid var(--gold-d); font-weight: 700; font-size: 16px; text-decoration: none; min-height: 44px; display: flex; align-items: center; }

/* menu */
.menu { justify-content: flex-start; padding-top: max(60px, env(safe-area-inset-top)); }
.crest { width: min(420px, 70vw); flex: none; filter: drop-shadow(0 10px 18px #000a); }
.menu h1 { font-size: clamp(40px, 9vw, 74px); letter-spacing: 3px; line-height: 1; text-align: center; color: #fff1cc; text-shadow: 0 3px 0 var(--wine), 0 0 24px #e8b84a66; text-transform: uppercase; }
.menu .sub { font-size: clamp(16px, 3vw, 22px); color: var(--dim); text-align: center; max-width: 560px; }
.menu .stack { display: flex; flex-direction: column; gap: 14px; width: min(460px, 92vw); margin-top: 8px; }
.credit { font-size: 13px; color: var(--dim); text-align: center; opacity: .8; margin-top: auto; }

/* setup / lab */
.panel { width: min(760px, 100%); background: #00000040; border: 2px solid #ffffff22; border-radius: 18px; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
.panel h3 { font-size: 22px; color: #fff1cc; }
.panel .hint { font-size: 15px; color: var(--dim); line-height: 1.35; }
.scroll { flex: 1; min-height: 0; width: min(760px, 100%); overflow-y: auto; -webkit-overflow-scrolling: touch; display: flex; flex-direction: column; gap: 12px; padding-bottom: 8px; touch-action: pan-y; }
.top { width: min(760px, 100%); display: flex; align-items: center; gap: 10px; min-height: 48px; }
.top h2 { flex: 1; font-size: 26px; color: #fff1cc; }
.ctl { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 6px 0; border-top: 1px solid #ffffff18; }
.ctl label { font-size: 16px; flex: 1; line-height: 1.25; }
.ctl.chg label { color: var(--gold); }
.step { display: flex; align-items: center; gap: 6px; }
.step b { min-width: 44px; text-align: center; font-size: 24px; font-family: var(--serif); }
.step button { width: 48px; height: 48px; border-radius: 12px; background: #ffffff1a; border: 2px solid #ffffff30; font-size: 26px; font-weight: 800; }
.wrapchips { display: flex; flex-wrap: wrap; gap: 6px; justify-content: flex-end; }
.wrapchips .chip { min-height: 44px; font-size: 15px; padding: 0 12px; }
table.cmp { width: 100%; border-collapse: collapse; font-size: 16px; }
table.cmp td, table.cmp th { padding: 7px 6px; border-top: 1px solid #ffffff18; text-align: right; }
table.cmp td:first-child, table.cmp th:first-child { text-align: left; }
table.cmp td.d { font-size: 13px; color: var(--gold); }
.bar { height: 10px; border-radius: 5px; background: #ffffff20; overflow: hidden; } .bar i { display: block; height: 100%; background: var(--gold); }
input[type=text], textarea { width: 100%; border-radius: 12px; border: 2px solid #ffffff30; background: #00000050; color: var(--text); padding: 10px 12px; font: inherit; font-size: 17px; user-select: text; -webkit-user-select: text; }

/* table */
.game { padding-top: max(8px, env(safe-area-inset-top)); gap: 8px; }
.bar-top { width: 100%; display: flex; align-items: center; gap: 10px; flex: none; }
.menubtn { width: 52px; height: 52px; border-radius: 14px; background: #0008; border: 2px solid var(--gold-d); font-size: 26px; flex: none; }
.status { flex: 1; text-align: center; line-height: 1.15; }
.status b { font-family: var(--serif); font-size: 22px; color: #fff1cc; display: block; }
.status span { font-size: 15px; color: var(--dim); }
.vault { flex: none; min-width: 84px; height: 52px; border-radius: 14px; background: linear-gradient(#ffe6a0, #e8b84a); color: var(--ink); font-weight: 900; font-size: 24px; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 0 12px; border: 0; }
.throne { width: 100%; display: flex; gap: 8px; flex: none; }
.throne > div { flex: 1; border-radius: 14px; background: #00000050; border: 2px solid #ffffff20; padding: 6px 8px; text-align: center; line-height: 1.1; }
.throne small { display: block; font-size: 12px; color: var(--dim); text-transform: uppercase; letter-spacing: 1px; }
.throne b { font-size: 24px; font-family: var(--serif); color: #fff1cc; }
.throne .dur b { font-size: 20px; }
.dur.assassins { background: #5b1010; border-color: #e0585a; }
.houses { width: 100%; display: grid; grid-template-columns: repeat(var(--cols, 3), 1fr); gap: 8px; flex: 1; min-height: 0; align-content: stretch; grid-auto-rows: minmax(0, 1fr); }
.house { position: relative; border-radius: 14px; background: linear-gradient(160deg, #ffffff12, #00000040); border: 3px solid #ffffff25; padding: 6px 8px; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; overflow: hidden; min-height: 0; }
.shield { display: block; width: clamp(34px, 8vw, 62px); aspect-ratio: 5 / 6; background: var(--c); clip-path: polygon(0 0, 100% 0, 100% 62%, 50% 100%, 0 62%); box-shadow: inset 0 0 0 3px #ffffff55; flex: none; }
.house.sov .shield { filter: drop-shadow(0 0 6px #e8b84a); }
.house b { font-family: var(--serif); font-size: clamp(16px, 3.2vw, 26px); color: #fff1cc; line-height: 1.1; }
.house small { font-size: clamp(12px, 1.8vw, 14px); color: var(--dim); }
.house.sov { border-color: var(--gold); box-shadow: 0 0 0 2px #e8b84a55, 0 0 18px #e8b84a44; }
.house.sel { border-color: #fff; background: linear-gradient(160deg, #ffffff30, #ffffff10); transform: translateY(-3px); }
.house.target { border-color: #fff9; animation: pulse 1.2s infinite; }
@keyframes pulse { 50% { border-color: var(--gold); } }
.house .crown { position: absolute; right: 6px; top: 2px; font-size: 24px; }
.house .badge { position: absolute; right: 6px; bottom: 4px; font-size: 13px; font-weight: 800; background: var(--gold); color: var(--ink); border-radius: 10px; padding: 1px 7px; }
.house.voted { opacity: .75; }
.inbox { width: 100%; flex: none; max-height: 20%; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; touch-action: pan-y; }
.raven { background: var(--paper); color: var(--ink); border-radius: 10px; padding: 6px 10px 6px 14px; font-size: 16px; font-weight: 700; border-left: 10px solid var(--c); line-height: 1.2; }
.raven em { font-style: normal; font-size: 13px; color: #6b4a1a; display: block; font-weight: 600; }
.hand { width: 100%; flex: none; display: flex; gap: 8px; overflow-x: auto; touch-action: pan-x; padding-bottom: 2px; }
.ccard { flex: 0 0 min(300px, 78%); background: linear-gradient(170deg, #f6ebc9, #e2cf9c); color: var(--ink); border-radius: 14px; border: 3px solid var(--gold-d); padding: 8px 12px 10px; display: flex; flex-direction: column; gap: 4px; text-align: left; }
.ccard.empty { background: #ffffff10; color: var(--dim); border: 2px dashed #ffffff30; justify-content: center; text-align: center; font-size: 17px; min-height: 90px; }
.ccard h4 { margin: 0; font-family: var(--serif); font-size: 21px; line-height: 1.1; }
.ccard i { font-style: normal; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #7a5410; }
.ccard p { font-size: 16px; line-height: 1.25; }
.ccard .btn { min-height: 44px; font-size: 16px; margin-top: 2px; color: var(--ink); background: linear-gradient(#ffe6a0, #e8b84a); border: 0; box-shadow: 0 3px 0 #7a5410; }
.ccard .btn.on { background: var(--ink); color: var(--gold); }
.actions { width: 100%; flex: none; display: flex; flex-direction: column; gap: 8px; }
.actions .row { flex-wrap: nowrap; } .actions .btn { flex: 1; }
.say { width: 100%; text-align: center; font-size: 17px; color: #fff1cc; background: #00000050; border-radius: 12px; padding: 7px 10px; line-height: 1.25; }
.say b { color: var(--gold); }

/* sheets and overlays */
.sheet-bg { position: absolute; inset: 0; z-index: 40; background: #000a; display: flex; align-items: flex-end; justify-content: center; }
.sheet { width: min(760px, 100%); max-height: 92%; background: linear-gradient(#3a0c19, #240810); border: 2px solid var(--gold-d); border-bottom: 0; border-radius: 22px 22px 0 0; padding: 14px 14px max(14px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 10px; overflow-y: auto; touch-action: pan-y; -webkit-overflow-scrolling: touch; }
.sheet h3 { font-size: 24px; color: #fff1cc; }
.sheet.full { height: 92%; }
.ravens { display: flex; flex-wrap: wrap; gap: 8px; }
.ravens .chip { min-height: 52px; font-size: 17px; background: var(--paper); color: var(--ink); border-color: var(--paper-d); }
.howto h3 { margin-top: 6px; } .howto p, .howto li { font-size: 17px; line-height: 1.4; color: #f0e3c8; } .howto ul { margin: 4px 0; padding-left: 22px; }
.over-bg { position: absolute; inset: 0; z-index: 30; background: linear-gradient(#240810, #14070c); display: flex; flex-direction: column; align-items: center; gap: 10px; padding: max(14px, env(safe-area-inset-top)) 14px max(14px, env(safe-area-inset-bottom)); overflow-y: auto; touch-action: pan-y; }
.over-bg > * { width: min(720px, 100%); flex: none; }
.over-bg h2 { font-size: clamp(26px, 5vw, 38px); text-align: center; color: #fff1cc; }
.vrow { display: flex; align-items: center; gap: 8px; padding: 6px 10px; border-radius: 10px; background: #ffffff10; font-size: 17px; border-left: 12px solid var(--c); animation: flip .45s backwards; }
.vrow b { flex: 1; } .vrow .arrow { color: var(--gold); font-weight: 800; }
.vrow .to { display: flex; align-items: center; gap: 6px; font-weight: 800; border-left: 10px solid var(--c2); padding-left: 8px; }
@keyframes flip { from { transform: rotateX(90deg); opacity: 0; } }
.tallyrow { display: flex; align-items: center; gap: 8px; font-size: 16px; } .tallyrow .nm { width: 38%; text-align: right; } .tallyrow .bar { flex: 1; height: 16px; } .tallyrow .n { width: 38px; font-weight: 800; }
.events { font-size: 17px; line-height: 1.4; } .events div { padding: 3px 0; border-top: 1px solid #ffffff18; }
.toast { position: absolute; left: 50%; bottom: 120px; transform: translateX(-50%); z-index: 50; background: var(--gold); color: var(--ink); padding: 10px 18px; border-radius: 22px; font-weight: 800; font-size: 17px; animation: fadein .15s; pointer-events: none; max-width: 90%; text-align: center; }
@media (max-width: 520px) { .btn.gold { font-size: 21px; min-height: 60px; } .ccard { flex-basis: 84%; } .ccard p { font-size: 15px; } }
/* on a phone the engine's Undo arrow sits beside the menu button: the title starts after it */
@media (max-width: 480px) { .status { padding-left: 46px; } }
`;
