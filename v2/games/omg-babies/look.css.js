/* OMG Babies!: the stylesheet of its own screens (look.js puts it on the page). It started as version 1's; change it here.
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const OmgBabiesLookCSS = String.raw`
:root { --ink: #4a2f5a; --pink: #ff8fb8; --pink-d: #e0589f; --sky: #8ad4f0; --sun: #ffd23f; --mint: #8fe3c0; --cream: #fff8ec; --lav: #cdb4f0; --brown: #8a5a2e;
  --sans: -apple-system, BlinkMacSystemFont, "SF Pro Rounded", "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif; --serif: "Avenir Next Rounded", "Marker Felt", "Trebuchet MS", system-ui, sans-serif; }
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; }
html, body { margin: 0; height: 100%; width: 100%; position: fixed; inset: 0; overflow: hidden; overscroll-behavior: none; color: var(--ink); font-family: var(--sans); touch-action: manipulation; background: #ffe3ee; }
body::before { content: ""; position: absolute; inset: 0; background: radial-gradient(circle at 12% 10%, #fff 0 4%, transparent 4.2%), radial-gradient(circle at 88% 18%, #fff 0 3%, transparent 3.2%), radial-gradient(circle at 70% 92%, #fff8 0 5%, transparent 5.2%), linear-gradient(#ffe3ee, #d9f1ff); pointer-events: none; }
#app { position: absolute; inset: 0; z-index: 1; }
button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; touch-action: manipulation; }
a { color: inherit; } h1, h2, h3, p { margin: 0; } h1, h2, h3 { font-family: var(--serif); }
.screen { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: max(8px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left)); }
.btn { min-height: 56px; padding: 0 22px; border-radius: 18px; font-size: 20px; font-weight: 900; background: #fff; border: 3px solid var(--ink); box-shadow: 0 5px 0 var(--ink); display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-align: center; }
.btn:active { transform: translateY(3px); box-shadow: 0 2px 0 var(--ink); }
.btn.go { background: linear-gradient(#ffb3d0, #ff8fb8); font-size: 24px; min-height: 66px; }
.btn.sky { background: linear-gradient(#bfeaff, #8ad4f0); } .btn.sun { background: linear-gradient(#ffe98a, #ffd23f); } .btn.mint { background: linear-gradient(#c8f5e0, #8fe3c0); }
.btn[disabled] { opacity: .4; pointer-events: none; }
.chip { min-height: 48px; padding: 0 16px; border-radius: 24px; font-size: 17px; font-weight: 800; background: #fff; border: 3px solid var(--ink); display: inline-flex; align-items: center; gap: 6px; } .chip.on { background: var(--sun); }
.row { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; align-items: center; }
.libback { position: absolute; z-index: 5; top: max(10px, env(safe-area-inset-top)); left: max(12px, env(safe-area-inset-left)); padding: 10px 16px; border-radius: 22px; background: #fff; border: 3px solid var(--ink); font-weight: 800; font-size: 16px; text-decoration: none; min-height: 44px; display: flex; align-items: center; }
/* menu */
.menu { justify-content: flex-start; padding-top: max(76px, env(safe-area-inset-top)); overflow: hidden; }
.menu .logo { font-family: var(--serif); font-size: clamp(46px, 11vw, 96px); line-height: .9; text-align: center; color: #fff; -webkit-text-stroke: 3px var(--ink); paint-order: stroke fill; text-shadow: 0 6px 0 var(--ink); letter-spacing: 1px; transform: rotate(-2deg); }
.menu .logo b { color: var(--pink); display: block; font-size: 1.15em; }
.menu .tagline { font-size: clamp(16px, 2.6vw, 22px); font-weight: 800; text-align: center; max-width: 560px; }
.crib { position: relative; flex: 1; min-height: 0; width: min(640px, 96vw); display: flex; align-items: center; justify-content: center; }
.crib .bb { position: absolute; width: clamp(90px, 24vw, 170px); animation: bounce 2.4s ease-in-out infinite; filter: drop-shadow(0 8px 0 #4a2f5a33); }
@keyframes bounce { 50% { transform: translateY(-14px) rotate(3deg); } }
.menu .stack { display: flex; flex-direction: column; gap: 12px; width: min(460px, 92vw); }
.credit { font-size: 13px; text-align: center; opacity: .75; font-weight: 700; }
/* game */
.bar { width: 100%; display: flex; gap: 8px; align-items: center; flex: none; max-width: 860px; }
.menubtn { width: 52px; height: 52px; border-radius: 16px; background: #fff; border: 3px solid var(--ink); font-size: 24px; box-shadow: 0 4px 0 var(--ink); flex: none; }
.round { flex: 1; text-align: center; font-family: var(--serif); font-size: 22px; font-weight: 900; line-height: 1.1; } .round small { display: block; font-size: 14px; font-weight: 800; opacity: .8; font-family: var(--sans); }
.joy { background: var(--sun); border: 3px solid var(--ink); border-radius: 16px; padding: 4px 12px; text-align: center; font-weight: 900; line-height: 1.05; box-shadow: 0 4px 0 var(--ink); } .joy b { font-size: 26px; display: block; font-family: var(--serif); } .joy small { font-size: 12px; font-weight: 800; }
.rivals { width: 100%; max-width: 860px; display: flex; gap: 6px; flex: none; overflow-x: auto; touch-action: pan-x; }
.rival { flex: 1 0 96px; background: #fff; border: 3px solid var(--ink); border-radius: 14px; padding: 4px 6px; text-align: center; font-size: 13px; font-weight: 800; line-height: 1.2; } .rival.turn { background: var(--mint); } .rival b { display: block; font-size: 15px; }
.home { width: 100%; max-width: 860px; flex: none; background: var(--cream); border: 4px solid var(--ink); border-radius: 22px; padding: 8px 10px 10px; box-shadow: 0 6px 0 var(--ink); display: flex; flex-direction: column; gap: 6px; }
.home h3 { font-size: 18px; display: flex; justify-content: space-between; align-items: baseline; } .home h3 small { font-size: 13px; font-weight: 800; opacity: .8; font-family: var(--sans); }
.babies { display: flex; gap: 8px; flex-wrap: wrap; min-height: 92px; align-items: stretch; }
.baby { width: 84px; border-radius: 14px; border: 3px solid var(--ink); background: #fff; padding: 2px 2px 3px; text-align: center; font-size: 13px; font-weight: 900; line-height: 1.1; position: relative; } .baby svg { width: 100%; height: 66px; display: block; }
.baby.down { background: repeating-linear-gradient(45deg, #cfd8f5, #cfd8f5 6px, #e4eafc 6px, #e4eafc 12px); } .baby.down svg { opacity: .35; } .baby.down::after { content: "Daycare"; position: absolute; left: 0; right: 0; top: 24px; font-size: 12px; font-weight: 900; }
.baby.pick { outline: 4px solid var(--pink-d); transform: translateY(-4px); } .baby.new { animation: pop .45s; } @keyframes pop { from { transform: scale(.3) rotate(-10deg); } }
.meters { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-weight: 900; font-size: 16px; }
.meter { background: #fff; border: 3px solid var(--ink); border-radius: 12px; padding: 3px 8px; min-height: 40px; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; line-height: 1; } .meter small { font-size: 12px; opacity: .8; width: 100%; }
.pip { font-size: 18px; } .pip.off { opacity: .2; }
.panel { width: 100%; max-width: 860px; flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; overflow-y: auto; touch-action: pan-y; padding-bottom: 4px; }
.tiles { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.tile { border-radius: 16px; border: 3px solid var(--ink); background: #fff; box-shadow: 0 5px 0 var(--ink); padding: 8px 10px; text-align: left; min-height: 74px; display: flex; flex-direction: column; justify-content: center; gap: 2px; } .tile:active { transform: translateY(3px); box-shadow: 0 2px 0 var(--ink); }
.tile b { font-family: var(--serif); font-size: 20px; } .tile small { font-size: 14px; font-weight: 700; } .tile[disabled] { opacity: .4; pointer-events: none; }
.say { width: 100%; text-align: center; font-size: 16px; font-weight: 800; background: #fff; border: 3px dashed var(--ink); border-radius: 14px; padding: 6px 10px; line-height: 1.25; }
.dice { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.die { width: 74px; height: 84px; border-radius: 16px; border: 3px solid var(--ink); background: #fff; box-shadow: 0 5px 0 var(--ink); font-weight: 900; font-size: 13px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; position: relative; } .die i { font-style: normal; font-size: 34px; line-height: 1; } .die.sel { outline: 5px solid var(--pink-d); transform: translateY(-6px); } .die.fixed::after { content: "🎓"; position: absolute; right: 2px; top: 0; font-size: 14px; }
.die.roll { animation: tumble .5s; } @keyframes tumble { 0% { transform: rotate(-200deg) scale(.4); } 70% { transform: rotate(12deg) scale(1.1); } }
.goals { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
.goal { border-radius: 14px; border: 3px solid var(--ink); background: #fff; padding: 6px 8px; text-align: left; display: flex; flex-direction: column; gap: 3px; min-height: 92px; } .goal b { font-size: 15px; line-height: 1.1; font-family: var(--serif); } .goal .joyv { margin-left: auto; background: var(--sun); border-radius: 10px; padding: 0 8px; border: 2px solid var(--ink); font-weight: 900; font-size: 14px; }
.goal.ok { background: #e8ffe8; box-shadow: 0 0 0 4px var(--mint); } .goal.pick { outline: 4px solid var(--pink-d); } .goal.skill { background: #eaf6ff; } .goal.empty { opacity: .3; }
.goal .cost { display: flex; gap: 3px; flex-wrap: wrap; font-weight: 900; font-size: 14px; } .goal .cost span { background: #f3ecff; border-radius: 8px; padding: 0 5px; border: 2px solid #4a2f5a33; }
.night td, .night th { padding: 4px 8px; text-align: left; font-weight: 800; } .night table { width: 100%; border-collapse: collapse; background: #fff; border: 3px solid var(--ink); border-radius: 14px; overflow: hidden; }
.sheet-bg { position: absolute; inset: 0; z-index: 40; background: #4a2f5aaa; display: flex; align-items: flex-end; justify-content: center; }
.sheet { width: min(720px, 100%); max-height: 92%; background: var(--cream); border: 4px solid var(--ink); border-bottom: 0; border-radius: 24px 24px 0 0; padding: 14px 14px max(14px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 10px; overflow-y: auto; touch-action: pan-y; }
.sheet h3 { font-size: 26px; } .sheet .li { background: #fff; border: 3px solid var(--ink); border-radius: 14px; padding: 6px 10px; font-weight: 700; font-size: 16px; line-height: 1.3; } .sheet .li b { font-family: var(--serif); }
.howto p, .howto li { font-size: 17px; line-height: 1.4; font-weight: 600; } .howto ul { margin: 4px 0; padding-left: 22px; }
.toast { position: absolute; left: 50%; bottom: 90px; transform: translateX(-50%); z-index: 50; background: var(--sun); border: 3px solid var(--ink); padding: 8px 16px; border-radius: 20px; font-weight: 900; pointer-events: none; }
.final .r { display: flex; align-items: center; gap: 10px; background: #fff; border: 3px solid var(--ink); border-radius: 14px; padding: 8px 12px; font-weight: 900; } .final .r.win { background: var(--sun); } .final .r b { flex: 1; font-size: 20px; } .final .r em { font-style: normal; font-size: 28px; font-family: var(--serif); }
/* on a phone the engine's Undo arrow sits beside the menu button: the title starts after it */
@media (max-width: 480px) { .round { padding-left: 46px; } }
`;
