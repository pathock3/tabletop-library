/* Mini Roll & Writes: the stylesheet of its own screens (look.js puts it on the page). It started as version 1's; change it here.
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const MiniRollWritesLookCSS = String.raw`
:root { --ink: #2a1f3d; --paper: #f6ecd0; --paper-d: #e2d3a4; --gold: #f2c14e; --gold-d: #b8862b; --purple: #5b3fd1; --night: #140f33; --teal: #3ec6b4; --red: #e0485a; --text: #f4eeff; --dim: #b9aee0;
  --sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif; --serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; }
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; }
html, body { margin: 0; height: 100%; width: 100%; position: fixed; inset: 0; overflow: hidden; overscroll-behavior: none; color: var(--text); font-family: var(--sans); touch-action: manipulation; background: var(--night); }
body::before { content: ""; position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(ellipse 90% 60% at 50% 0%, #3b2a96 0%, #231a63 38%, #140f33 75%, #0b0820 100%); }
body::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .55;
  background-image: radial-gradient(2px 2px at 12% 18%, #fff 50%, transparent 51%), radial-gradient(1.6px 1.6px at 78% 12%, #ffe9a8 50%, transparent 51%), radial-gradient(2px 2px at 32% 64%, #fff 50%, transparent 51%), radial-gradient(1.4px 1.4px at 88% 52%, #cfc1ff 50%, transparent 51%), radial-gradient(1.8px 1.8px at 54% 86%, #fff 50%, transparent 51%), radial-gradient(1.4px 1.4px at 6% 90%, #ffe9a8 50%, transparent 51%), radial-gradient(1.6px 1.6px at 66% 38%, #fff 50%, transparent 51%); }
#app { position: absolute; inset: 0; z-index: 1; }
button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; touch-action: manipulation; }
a { color: inherit; }
.screen { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; gap: 12px; padding: max(12px, env(safe-area-inset-top)) max(14px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(14px, env(safe-area-inset-left)); animation: fadein .3s ease-out; }
@keyframes fadein { from { opacity: 0 } to { opacity: 1 } }
.btn { min-height: 56px; padding: 0 22px; border-radius: 16px; font-size: 20px; font-weight: 800; color: var(--text); background: linear-gradient(#ffffff22, #ffffff08), #2f2470; border: 2px solid #ffffff44; box-shadow: 0 5px 0 #0007; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
.btn:active { transform: translateY(3px); box-shadow: 0 2px 0 #0007; }
.btn.gold { background: linear-gradient(#ffe699, #f2c14e 55%, #d19a2c); color: #2a1f3d; border: 0; box-shadow: 0 6px 0 #8a5f12, 0 12px 22px #0008; font-size: 24px; min-height: 66px; }
.btn.gold:active { transform: translateY(5px); box-shadow: 0 1px 0 #8a5f12; }
.btn.alt { background: #ffffff14; }
.btn[disabled] { opacity: .4; pointer-events: none; }
.chip { min-height: 48px; padding: 0 16px; border-radius: 24px; font-size: 18px; font-weight: 700; background: #ffffff14; border: 2px solid #ffffff33; display: inline-flex; align-items: center; gap: 6px; }
.chip.on { background: linear-gradient(#ffe699, #f2c14e); color: var(--ink); border-color: #fff3; }
.row { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
h1, h2, h3 { margin: 0; font-family: var(--serif); }

/* menu */
.menu { justify-content: flex-start; padding-top: max(56px, env(safe-area-inset-top)); }
.libback { position: absolute; z-index: 3; top: max(10px, env(safe-area-inset-top)); left: max(12px, env(safe-area-inset-left)); padding: 10px 16px; border-radius: 22px; background: #0b0820aa; border: 2px solid var(--gold); font-weight: 800; font-size: 16px; text-decoration: none; min-height: 44px; display: inline-flex; align-items: center; }
.snd { position: absolute; z-index: 3; top: max(10px, env(safe-area-inset-top)); right: max(12px, env(safe-area-inset-right)); width: 48px; height: 48px; border-radius: 50%; background: #0b0820aa; border: 2px solid #ffffff44; font-size: 22px; }
.banner { width: min(560px, 92vw); flex: none; }
.menu h1 { font-size: clamp(34px, 7.5vw, 62px); line-height: 1; text-align: center; color: #fff6d8; text-shadow: 0 3px 0 #3b2a96, 0 0 24px #8f7bff; }
.menu .sub { font-size: clamp(16px, 3vw, 22px); color: var(--dim); text-align: center; margin: -4px 0 4px; }
.tiles { display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; gap: 14px; width: min(760px, 96vw); flex: 1; min-height: 0; align-content: stretch; }
.tile { border-radius: 22px; padding: 14px 12px; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; background: linear-gradient(160deg, #4a36ad, #2b1f72); border: 2px solid #ffffff44; box-shadow: 0 7px 0 #0008, 0 14px 26px #0006; min-height: 0; position: relative; }
.tile:active { transform: translateY(4px); box-shadow: 0 3px 0 #0008; }
.tile > div { display: flex; flex-direction: column; gap: 6px; align-items: center; }
.tile .ic { font-size: clamp(44px, 9vw, 74px); line-height: 1; filter: drop-shadow(0 4px 0 #0006); }
.tile b { font-family: var(--serif); font-size: clamp(20px, 3.6vw, 30px); color: #fff6d8; }
.tile span { font-size: clamp(14px, 2.3vw, 17px); color: #d8d0ff; line-height: 1.25; }
.tile i { font-style: normal; position: absolute; top: 8px; right: 10px; font-size: 13px; font-weight: 800; color: var(--gold); }
.credit { font-size: 13px; color: var(--dim); text-align: center; opacity: .8; }
@media (max-width: 520px) { .tiles { grid-template-columns: 1fr; gap: 10px; } .tile { min-height: 0; flex-direction: row; text-align: left; justify-content: flex-start; gap: 14px; padding: 10px 14px; } .tile .ic { font-size: 44px; } .tile > div { align-items: flex-start; } }

/* setup */
.panel { width: min(640px, 100%); background: var(--paper); color: var(--ink); border-radius: 20px; padding: 16px 18px; box-shadow: 0 8px 0 #0006, 0 16px 30px #0006; }
.panel h3 { font-size: 20px; margin-bottom: 8px; }
.panel .chip { background: #2a1f3d12; border-color: #2a1f3d33; color: var(--ink); }
.panel .chip.on { background: linear-gradient(#ffe699, #f2c14e); border-color: #b8862b; }
.setup { justify-content: center; }
.setup h1 { font-size: clamp(30px, 6vw, 48px); color: #fff6d8; text-shadow: 0 3px 0 #3b2a96; text-align: center; }
.setup .tag { color: var(--dim); text-align: center; max-width: 560px; font-size: 18px; }

/* game chrome */
.top { width: 100%; display: flex; align-items: center; gap: 10px; flex: none; }
.top .mbtn { width: 52px; height: 52px; border-radius: 16px; background: #ffffff18; border: 2px solid #ffffff44; font-size: 26px; flex: none; }
.top .ttl { flex: 1; font-family: var(--serif); font-size: clamp(20px, 3.4vw, 28px); font-weight: 800; color: #fff6d8; text-align: center; }
.scorebar { display: flex; gap: 10px; width: 100%; flex: none; }
.who { flex: 1; border-radius: 16px; padding: 8px 12px; background: #ffffff12; border: 2px solid #ffffff22; display: flex; flex-direction: column; align-items: center; }
.who.act { border-color: var(--gold); background: #f2c14e22; box-shadow: 0 0 18px #f2c14e55; }
.who small { font-size: 14px; color: var(--dim); font-weight: 700; }
.who b { font-size: clamp(26px, 5vw, 38px); line-height: 1.1; color: #fff6d8; font-family: var(--serif); }
.board { flex: 1; min-height: 0; width: min(720px, 100%); display: flex; flex-direction: column; align-items: center; justify-content: space-evenly; gap: 12px; }
.hint { font-size: clamp(17px, 2.8vw, 22px); color: #f4eeff; text-align: center; min-height: 28px; font-weight: 700; }

/* dice */
.die { width: var(--ds, 96px); height: var(--ds, 96px); display: grid; place-items: center; position: relative; font-weight: 900; font-family: var(--serif); color: var(--ink); background: linear-gradient(145deg, #fff, #e8e0ff); border-radius: calc(var(--ds, 96px) * .2); box-shadow: 0 5px 0 #0007, inset 0 -4px 0 #0001; font-size: calc(var(--ds, 96px) * .5); transition: transform .12s; }
.die.d10, .die.d20 { clip-path: polygon(50% 0, 96% 25%, 96% 75%, 50% 100%, 4% 75%, 4% 25%); border-radius: 0; background: linear-gradient(145deg, #7b63ff, #4a36ad); color: #fff6d8; box-shadow: none; }
.die.d20 { background: linear-gradient(145deg, #3ec6b4, #1d8a7c); color: #06322d; }
.die.tumble { animation: tumble .65s ease-in-out; }
@keyframes tumble { 0% { transform: translateY(-30px) rotate(0) } 30% { transform: translateY(0) rotate(160deg) scale(1.1) } 55% { transform: translateY(-14px) rotate(300deg) } 100% { transform: rotate(360deg) } }
.die.keep { outline: 5px solid var(--gold); outline-offset: 3px; transform: translateY(-6px); }
.die.tap { cursor: pointer; }
.pips { position: absolute; inset: 14%; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(3, 1fr); }
.pips i { border-radius: 50%; background: var(--ink); margin: 14%; visibility: hidden; }
.pips i.on { visibility: visible; }
.cup { width: var(--ds, 120px); height: var(--ds, 120px); display: grid; place-items: center; font-size: calc(var(--ds, 120px) * .7); filter: drop-shadow(0 6px 0 #0006); }

/* paper score pad */
.pad { background: var(--paper); color: var(--ink); border-radius: 14px; padding: 8px 12px; width: min(420px, 100%); font-family: var(--serif); box-shadow: 0 5px 0 #0006; background-image: repeating-linear-gradient(transparent 0 31px, #2a1f3d22 31px 32px); }
.pad table { width: 100%; border-collapse: collapse; font-size: 20px; text-align: center; }
.pad th { font-size: 14px; color: #6a5a8a; font-weight: 700; }
.pad td, .pad th { padding: 2px 4px; height: 32px; }
.pad tr.tot td { font-weight: 900; border-top: 2px solid var(--ink); font-size: 24px; }
.pad .miss { color: #9a8bb5; text-decoration: line-through; }
.pad .hit { color: #1d7a52; font-weight: 800; }

/* darts wall */
.wall { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; width: 100%; }
.wallb { aspect-ratio: 1; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 4px solid #fff5; font-family: var(--serif); box-shadow: 0 5px 0 #0007; color: #fff6d8; position: relative; }
.wallb b { font-size: clamp(26px, 6vw, 48px); line-height: 1; }
.wallb small { font-size: clamp(11px, 2.2vw, 15px); font-weight: 800; opacity: .9; }
.wallb:active { transform: translateY(3px); }
.wallb.sel { outline: 6px solid var(--gold); outline-offset: 3px; }
.wallb.off { opacity: .35; pointer-events: none; }

/* cards (target practice) */
.cards { display: grid; grid-template-columns: repeat(9, 1fr); gap: 6px; width: 100%; }
.tcard { aspect-ratio: 3 / 4; border-radius: 10px; display: grid; place-items: center; font-family: var(--serif); font-weight: 900; font-size: clamp(16px, 3.6vw, 34px); background: linear-gradient(#fff, #e8e0ff); color: var(--ink); box-shadow: 0 4px 0 #0007; position: relative; }
.tcard.down { background: repeating-linear-gradient(135deg, #3b2a96 0 8px, #2b1f72 8px 16px); color: transparent; box-shadow: none; opacity: .75; }
.tcard.down::after { content: "✕"; position: absolute; color: #ff8fa0; font-size: 1.4em; }
.tcard.glow { animation: glow .9s ease-in-out infinite; outline: 5px solid var(--gold); z-index: 2; }
@keyframes glow { 50% { transform: scale(1.12); box-shadow: 0 0 22px var(--gold); } }
@media (max-width: 520px) { .cards { grid-template-columns: repeat(5, 1fr); } }
.lbl { font-size: 15px; color: var(--dim); font-weight: 800; letter-spacing: .5px; text-transform: uppercase; width: 100%; text-align: left; }

/* battleship grid */
.sea { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; width: 100%; }
.cell { aspect-ratio: 1.2; border-radius: 14px; background: linear-gradient(160deg, #2c5fb8, #1b3a80); border: 3px solid #ffffff33; font-family: var(--serif); font-weight: 900; font-size: clamp(22px, 5vw, 38px); color: #fff6d8; display: grid; place-items: center; box-shadow: 0 4px 0 #0007; position: relative; }
.cell:active { transform: translateY(3px); }
.cell.miss { background: #243556; color: #8fa6d0; }
.cell.miss::after { content: "✕"; position: absolute; font-size: .8em; color: #ff9aa8; }
.cell.hit { background: linear-gradient(160deg, #ff7a59, #c42d3e); }
.cell.hit::after { content: "💥"; position: absolute; font-size: .8em; }
.cell.off { pointer-events: none; opacity: .55; }
.cell.mine { outline: 4px solid var(--gold); outline-offset: -4px; }
.cell.mine.dead { filter: grayscale(1); }
.cell.ping { box-shadow: 0 0 0 4px #3ec6b4aa inset; }
.log { width: 100%; max-height: 22vh; overflow: auto; font-size: 17px; display: flex; flex-direction: column; gap: 3px; background: #0b082055; border-radius: 12px; padding: 8px 12px; }
.log div b { color: var(--gold); }
.mymini { display: flex; gap: 10px; align-items: center; justify-content: center; font-size: 18px; font-weight: 800; }
.mymini .mn { min-width: 52px; height: 52px; border-radius: 14px; display: grid; place-items: center; font: 900 28px var(--serif); background: linear-gradient(#ffe699, #f2c14e); color: var(--ink); }
.mymini .mn.dead { background: #55507a; color: #b9aee0; text-decoration: line-through; }

/* lie */
.claimpad { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; width: 100%; }
.claimpad .btn { min-height: 72px; font-size: 30px; font-family: var(--serif); padding: 0; }
.bigsay { font-family: var(--serif); font-size: clamp(54px, 15vw, 110px); color: #fff6d8; line-height: 1; text-shadow: 0 4px 0 #3b2a96; }
.prog { height: 14px; border-radius: 8px; background: #ffffff1c; width: 100%; overflow: hidden; margin-top: 4px; }
.prog > i { display: block; height: 100%; background: linear-gradient(90deg, var(--gold), #ffe699); }

/* sheets and banners */
.sheet { position: absolute; inset: 0; z-index: 40; background: #0b0820d9; display: flex; align-items: center; justify-content: center; padding: 14px; animation: fadein .2s; }
.box { background: var(--paper); color: var(--ink); border-radius: 22px; padding: 18px 20px; width: min(560px, 100%); max-height: 92vh; overflow: auto; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 10px 0 #0006; -webkit-overflow-scrolling: touch; }
.box h2 { font-size: 26px; } .box p { margin: 0; font-size: 18px; line-height: 1.35; } .box .btn { color: var(--ink); background: #2a1f3d12; border-color: #2a1f3d33; box-shadow: none; }
.box .btn.gold { color: var(--ink); background: linear-gradient(#ffe699, #f2c14e); box-shadow: 0 5px 0 #8a5f12; }
.result { position: absolute; left: 50%; bottom: max(18px, env(safe-area-inset-bottom)); transform: translateX(-50%); width: min(560px, 94vw); z-index: 10; border-radius: 22px; padding: 14px 18px; text-align: center; background: var(--paper); color: var(--ink); box-shadow: 0 8px 0 #0007, 0 16px 30px #0008; animation: pop .25s ease-out; }
.result b { display: block; font-family: var(--serif); font-size: clamp(26px, 5vw, 36px); }
.result.good b { color: #1d7a52; } .result.bad b { color: #c42d3e; }
.result small { display: block; font-size: 16px; color: #6a5a8a; margin-top: 4px; font-weight: 700; }
@keyframes pop { from { transform: translateX(-50%) scale(.85); opacity: 0 } }
.handoff { position: absolute; inset: 0; z-index: 30; background: radial-gradient(circle at 50% 40%, #3b2a96, #0b0820); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; text-align: center; padding: 24px; }
.handoff h2 { font-size: clamp(30px, 7vw, 54px); color: #fff6d8; }
.handoff p { font-size: 20px; color: var(--dim); max-width: 440px; }
.shake { animation: shake .35s; } @keyframes shake { 25% { transform: translateX(-6px) } 75% { transform: translateX(6px) } }
`;
