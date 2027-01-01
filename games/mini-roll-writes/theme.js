/* Mini Roll & Writes: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const MiniRollWritesTheme = String.raw`
:root { --ink: #2a1f3d; --paper: #f6ecd0; --paper-d: #e2d3a4; --gold: #f2c14e; --gold-d: #b8862b; --purple: #5b3fd1; --night: #140f33; --teal: #3ec6b4; --red: #e0485a; --text: #f4eeff; --dim: #b9aee0;
  --sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif; --serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; }
h1, h2, h3 { font-family: var(--serif); }
.t-root { color: var(--text); font-family: var(--sans); background: radial-gradient(ellipse 90% 60% at 50% 0%, #3b2a96 0%, #231a63 38%, #140f33 75%, #0b0820 100%); }
.t-screen { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; gap: 12px; padding: max(12px, env(safe-area-inset-top)) max(14px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(14px, env(safe-area-inset-left)); animation: fadein .3s ease-out; }
@keyframes fadein { from { opacity: 0 } to { opacity: 1 } }
.btn { min-height: 56px; padding: 0 22px; border-radius: 16px; font-size: 20px; font-weight: 800; color: var(--text); background: linear-gradient(#ffffff22, #ffffff08), #2f2470; border: 2px solid #ffffff44; box-shadow: 0 5px 0 #0007; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
.btn:active { transform: translateY(3px); box-shadow: 0 2px 0 #0007; }
.btn.gold { background: linear-gradient(#ffe699, #f2c14e 55%, #d19a2c); color: #2a1f3d; border: 0; box-shadow: 0 6px 0 #8a5f12, 0 12px 22px #0008; font-size: 24px; min-height: 66px; }
.btn.gold:active { transform: translateY(5px); box-shadow: 0 1px 0 #8a5f12; }
.btn.alt { background: #ffffff14; } .btn.play { min-width: 260px; } .btn.gold.again { min-height: 60px; font-size: 21px; } .btn.gold.mode { min-height: 64px; } .btn.red { background: linear-gradient(#ff8a98, #e0485a); color: #fff; } .btn.fire { background: linear-gradient(#ff9a7a, #e0485a); color: #fff; } .btn.width { min-height: 48px; padding: 0 14px; } .scan { text-align: center; } .widths { margin-top: 8px; }
.btn[disabled] { opacity: .4; pointer-events: none; }
.chip { min-height: 48px; padding: 0 16px; border-radius: 24px; font-size: 18px; font-weight: 700; background: #ffffff14; border: 2px solid #ffffff33; display: inline-flex; align-items: center; gap: 6px; }
.chip.on { background: linear-gradient(#ffe699, #f2c14e); color: var(--ink); border-color: #fff3; }
.row { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }

/* menu */
.t-screen.menu { justify-content: flex-start; padding-top: max(56px, env(safe-area-inset-top)); }
.libback { background: #0b0820aa; border-color: var(--gold); }
/* the way to the campaign, and its page */ .btn.camp { flex-direction: row; gap: 16px; min-width: 260px; border-color: var(--gold); } .btn.camp .t-pip { border-color: var(--gold); } .btn.camp .t-pip.on { background: var(--gold); }
.setup > .libback, .t-head .t-button { min-height: 48px; padding: 0 16px; border-radius: 24px; background: #ffffff14; border: 2px solid #ffffff33; font-size: 18px; font-weight: 700; white-space: nowrap; } .t-head .t-title { font-size: clamp(28px, 6vw, 46px); color: #fff6d8; } .tagline { color: var(--dim); text-align: center; font-size: clamp(16px, 3vw, 21px); } .t-button.t-level { background: linear-gradient(160deg, #4a36ad, #2b1f72); border: 2px solid #ffffff44; border-radius: 22px; color: var(--text); } .t-button.t-level.next { border-color: var(--gold); box-shadow: 0 0 0 3px #f2c14e44; }
.banner { width: min(560px, 92vw); flex: none; } .banner > svg { width: 100%; }
.t-screen.menu > .t-title { font-size: clamp(34px, 7.5vw, 62px); line-height: 1; text-align: center; color: #fff6d8; text-shadow: 0 3px 0 #3b2a96, 0 0 24px #8f7bff; }
.menu .sub { font-size: clamp(16px, 3vw, 22px); color: var(--dim); text-align: center; margin: -4px 0 4px; }
.tiles { display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; gap: 14px; width: min(760px, 96vw); flex: 1 0 auto; align-content: stretch; }
.tile { border-radius: 22px; padding: 14px 12px; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; background: linear-gradient(160deg, #4a36ad, #2b1f72); border: 2px solid #ffffff44; box-shadow: 0 7px 0 #0008, 0 14px 26px #0006; position: relative; }
.tile:active { transform: translateY(4px); box-shadow: 0 3px 0 #0008; }
.tile .ic, .tile .words { display: flex; flex-direction: column; gap: 6px; align-items: center; }
.tile .ic { font-size: clamp(44px, 9vw, 74px); line-height: 1; filter: drop-shadow(0 4px 0 #0006); }
.tile .name { font-weight: 700; font-family: var(--serif); font-size: clamp(20px, 3.6vw, 30px); color: #fff6d8; }
.tile .tag { font-size: clamp(14px, 2.3vw, 17px); color: #d8d0ff; line-height: 1.25; }
.tile .two { position: absolute; top: 8px; right: 10px; font-size: 13px; font-weight: 800; color: var(--gold); }

@media (max-width: 520px) { .tiles { grid-template-columns: 1fr; gap: 10px; } .tile { flex-direction: row; text-align: left; justify-content: flex-start; gap: 14px; padding: 10px 14px; } .tile .ic { font-size: 44px; } .tile .ic, .tile .words { align-items: flex-start; } }

/* setup */
.t-panel { width: min(640px, 100%); background: var(--paper); color: var(--ink); border-radius: 20px; padding: 16px 18px; box-shadow: 0 8px 0 #0006, 0 16px 30px #0006; }
.t-title.h3 { font-size: 20px; margin-bottom: 8px; } .t-title.h3.more { margin-top: 12px; }
.t-panel .chip { background: #2a1f3d12; border-color: #2a1f3d33; color: var(--ink); }
.t-panel .chip.on { background: linear-gradient(#ffe699, #f2c14e); border-color: #b8862b; }
.setup { justify-content: center; }
.setup > .t-title { font-size: clamp(30px, 6vw, 48px); color: #fff6d8; text-shadow: 0 3px 0 #3b2a96; text-align: center; }
.setup > .tag { color: var(--dim); text-align: center; max-width: 560px; font-size: 18px; }

/* game chrome */
.t-bar { width: 100%; display: flex; align-items: center; gap: 10px; flex: none; }
.mbtn { width: 52px; height: 52px; border-radius: 16px; background: #ffffff18; border: 2px solid #ffffff44; font-size: 26px; flex: none; }
.ttl { flex: 1; font-family: var(--serif); font-size: clamp(20px, 3.4vw, 28px); font-weight: 800; color: #fff6d8; text-align: center; } .ttls { flex: 1; text-align: center; line-height: 1.1; } .ttls .vs { font-size: 14px; font-weight: 700; color: var(--dim); } .side { width: 52px; }
.scorebar { display: flex; gap: 10px; width: 100%; flex: none; }
.head, .half { display: contents; } .aims { display: flex; flex-direction: column; gap: 8px; width: 100%; } .tp .own { order: 2; }
.foot { width: 100%; min-height: 122px; display: flex; flex-direction: column; align-items: center; justify-content: center; } .mid { width: 100%; min-height: 210px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; }
.who { flex: 1; border-radius: 16px; padding: 8px 12px; background: #ffffff12; border: 2px solid #ffffff22; display: flex; flex-direction: column; align-items: center; }
.who.act { border-color: var(--gold); background: #f2c14e22; box-shadow: 0 0 18px #f2c14e55; }
.who.foe { flex-direction: row; gap: 8px; justify-content: center; --face: 60px; } .who .says { display: flex; flex-direction: column; align-items: center; min-width: 0; } .who:not(.foe) .says { width: 100%; } .who.foe .says { flex: 0 1 auto; }
@media (max-width: 520px) { .sv .who { padding: 6px 4px; } .sv .who.foe { flex-direction: column; gap: 0; } }
.who .small { font-size: 14px; color: var(--dim); font-weight: 700; }
.who .n { font-size: clamp(26px, 5vw, 38px); line-height: 1.1; color: #fff6d8; font-family: var(--serif); font-weight: 700; }
.board { flex: 1 0 auto; width: min(720px, 100%); display: flex; flex-direction: column; align-items: center; justify-content: space-evenly; gap: 12px; }
.hint { font-size: clamp(17px, 2.8vw, 22px); color: #f4eeff; text-align: center; min-height: 28px; font-weight: 700; }

/* dice */
.t-die { width: var(--ds, 96px); height: var(--ds, 96px); font-family: var(--serif); flex: none; transition: transform .15s; }
.t-die.keep { transform: translateY(-8px); } .t-die.keep > svg { filter: drop-shadow(0 0 5px var(--gold)) drop-shadow(0 0 10px var(--gold)); }
.onedie { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 132px; } .fate { min-height: 24px; font-size: 17px; font-weight: 800; color: var(--dim); } .fate.kept { color: var(--gold); }
.onedie .t-die { width: min(110px, 22vw, 13vh); height: min(110px, 22vw, 13vh); } .say { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; } .later { visibility: hidden; }
.cup.shaken { animation: cupshake .28s linear infinite; } @keyframes cupshake { 25% { transform: translate(-9px, -8px) rotate(-14deg) } 75% { transform: translate(9px, -4px) rotate(14deg) } }
.cup { width: var(--ds, 120px); height: var(--ds, 120px); display: grid; place-items: center; font-size: calc(var(--ds, 120px) * .7); filter: drop-shadow(0 6px 0 #0006); }

/* paper score pad */
.pad { background: var(--paper); color: var(--ink); border-radius: 14px; padding: 8px 12px; width: min(420px, 100%); font-family: var(--serif); box-shadow: 0 5px 0 #0006; background-image: repeating-linear-gradient(transparent 0 31px, #2a1f3d22 31px 32px); }
.pad .t-table { width: 100%; border-collapse: collapse; font-size: 20px; text-align: center; }
.pad th { font-size: 14px; color: #6a5a8a; font-weight: 700; }
.pad td, .pad th { padding: 2px 4px; height: 32px; }
.pad tr.tot td { font-weight: 900; border-top: 2px solid var(--ink); font-size: 24px; }
.pad .miss { color: #9a8bb5; text-decoration: line-through; }
.pad .hit { color: #1d7a52; font-weight: 800; }

/* darts wall */
.wall { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; width: 100%; }
.wallb { aspect-ratio: 1; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 4px solid #fff5; font-family: var(--serif); box-shadow: 0 5px 0 #0007; color: #fff6d8; position: relative; }
.wallb b { font-size: clamp(26px, 6vw, 48px); line-height: 1; }
.wallb small { font-size: clamp(11px, 2.2vw, 15px); font-weight: 800; opacity: .9; }
.wallb:active { transform: translateY(3px); }
.wallb.sel { outline: 6px solid var(--gold); outline-offset: 3px; }
.wallb.far { opacity: .35; pointer-events: none; }

/* cards (target practice) */
.cards { display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 6px; width: 100%; }
.t-card { aspect-ratio: 3 / 4; border-radius: 10px; display: grid; place-items: center; font-family: var(--serif); font-weight: 900; font-size: clamp(16px, 3.6vw, 29px); background: linear-gradient(#fff, #e8e0ff); color: var(--ink); box-shadow: 0 4px 0 #0007; position: relative; }
.t-card.down { background: repeating-linear-gradient(135deg, #3b2a96 0 8px, #2b1f72 8px 16px); color: transparent; box-shadow: none; opacity: .75; }
.t-card.down::after { content: "✕"; position: absolute; color: #ff8fa0; font-size: 1.4em; }
.target { aspect-ratio: 3 / 4; border-radius: 10px; } .target .t-card { width: 100%; height: 100%; aspect-ratio: auto; } .target.glow { animation: glow .9s ease-in-out infinite; outline: 5px solid var(--gold); z-index: 2; }
@keyframes glow { 50% { transform: scale(1.12); box-shadow: 0 0 22px var(--gold); } }
@media (max-width: 520px) { .cards { grid-template-columns: repeat(5, minmax(0, 1fr)); } .cards .target { aspect-ratio: 1; } }
.lbl { font-size: 15px; color: var(--dim); font-weight: 800; letter-spacing: .5px; text-transform: uppercase; width: 100%; text-align: left; }

/* battleship grid */
.sea { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; width: 100%; }
.cell { aspect-ratio: 1.2; border-radius: 14px; background: linear-gradient(160deg, #2c5fb8, #1b3a80); border: 3px solid #ffffff33; font-family: var(--serif); font-weight: 900; font-size: clamp(22px, 5vw, 38px); color: #fff6d8; display: grid; place-items: center; box-shadow: 0 4px 0 #0007; position: relative; }
.cell:active { transform: translateY(3px); }
.cell.miss { background: #243556; color: #8fa6d0; }
.cell.miss::after { content: "✕"; position: absolute; font-size: .8em; color: #ff9aa8; }
.cell.hit { background: linear-gradient(160deg, #ff7a59, #c42d3e); }
.cell.hit::after { content: "💥"; position: absolute; font-size: .8em; }
.cell.far { pointer-events: none; opacity: .55; }
.cell.mine { outline: 4px solid var(--gold); outline-offset: -4px; }
.cell.mine.dead { filter: grayscale(1); }
.cell.clear { background: linear-gradient(to top right, transparent 49%, #8fa6d0 49% 51%, transparent 51%), #243556; color: #a9bce0; }
.log { width: 100%; max-height: max(22vh, 202px); overflow: auto; font-size: 17px; display: flex; flex-direction: column; gap: 3px; background: #0b082055; border-radius: 12px; padding: 8px 12px; }
.log b { color: var(--gold); } .near { font-weight: 700; color: #6df0a8; } .boom { font-weight: 700; color: #ff9a7a; } .quiet { opacity: .6; }
.mymini { display: flex; gap: 10px; align-items: center; justify-content: center; font-size: 18px; font-weight: 800; }
.mymini .mn { min-width: 52px; height: 52px; border-radius: 14px; display: grid; place-items: center; font: 900 28px var(--serif); background: linear-gradient(#ffe699, #f2c14e); color: var(--ink); }
.mymini .mn.dead { background: #55507a; color: #b9aee0; text-decoration: line-through; }

/* survivor */
.menu .tiles > :last-child:nth-child(odd) { grid-column: 1 / -1; }
.ladder { display: flex; flex-direction: column; gap: 5px; width: 100%; } .rung { display: grid; grid-template-columns: 4.2em 1fr auto; align-items: center; gap: 10px; padding: clamp(6px, 1.1vh, 13px) 16px; border-radius: 12px; background: #ffffff10; border: 2px solid #ffffff1c; font-size: clamp(15px, 2.7vw, 23px); }
.rung .n { font-weight: 900; font-family: var(--serif); color: #ffd98a; } .rung .what { font-weight: 800; } .rung .long { color: var(--dim); text-align: right; } .rung.did { opacity: .55; } .rung.now { background: linear-gradient(90deg, #f2c14e55, #e0485a55); border-color: var(--gold); box-shadow: 0 0 18px #f2c14e55; } .rung.now .long { color: #fff6d8; }
.svdice { gap: 12px; flex-wrap: nowrap; } .svdice .t-die { width: min(122px, 16vw, 13vh); height: min(122px, 16vw, 13vh); } .t-die.locked { opacity: .55; } .btn.stop { background: linear-gradient(#ffb27a, #e0485a); color: #fff; box-shadow: 0 6px 0 #7a1f2c, 0 12px 22px #0008; }
.sv .who { padding: 8px 6px; } .sv .who .small { text-align: center; min-height: 18px; line-height: 1.25; } .who.out { border-color: #e0485a88; } .torch { font-size: min(150px, 22vh); line-height: 1.1; } .cover.calmly { background: #0b0820f7; }
@media (orientation: landscape) { .svdice .t-die { width: min(88px, 8vw, 20vh); height: min(88px, 8vw, 20vh); } .rung { font-size: clamp(14px, 1.7vw, 21px); } }

/* lie */
.claimpad { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; width: 100%; }
.claimpad .btn { min-height: 72px; font-size: 30px; font-family: var(--serif); padding: 0; }
.bigsay { font-family: var(--serif); font-size: clamp(54px, 15vw, 110px); color: #fff6d8; line-height: 1; text-shadow: 0 4px 0 #3b2a96; }
.who .t-gauge { height: 14px; border-radius: 8px; background: #ffffff1c; width: 100%; overflow: hidden; margin-top: 4px; }
.who .t-gauge > i { display: block; height: 100%; background: linear-gradient(90deg, var(--gold), #ffe699); }

/* somebody won */
.cover.party { background: radial-gradient(circle at 50% 38%, #6a4be0 0%, #2b1f72 45%, #0b0820 100%); overflow: hidden; }
.rays { position: absolute; left: 50%; top: 32%; width: 240vmax; height: 240vmax; margin: -120vmax 0 0 -120vmax; background: repeating-conic-gradient(#ffe69926 0 9deg, transparent 9deg 18deg); -webkit-mask: radial-gradient(circle, #000 0, transparent 45%); mask: radial-gradient(circle, #000 0, transparent 45%); animation: rays 40s linear infinite; }
@keyframes rays { to { transform: rotate(360deg) } }
.finale { position: relative; display: flex; flex-direction: column; align-items: center; gap: 12px; width: min(720px, 100%); max-height: 100%; text-align: center; }
.prize { width: min(250px, 50vw, 30vh); animation: arrive .7s cubic-bezier(.2,1.6,.4,1) backwards, bob 1.6s .7s ease-in-out infinite; filter: drop-shadow(0 10px 18px #0009); } .prize > svg { width: 100%; display: block; } .prize.calm { width: min(420px, 80vw); animation: none; }
@keyframes arrive { from { transform: translateY(70px) scale(.1) rotate(-30deg); opacity: 0 } } @keyframes bob { 50% { transform: translateY(-14px) rotate(3deg) } }
.champion { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 .28em; font-family: var(--serif); font-weight: 900; font-size: clamp(40px, 10vw, 92px); line-height: 1; color: #fff6d8; }
.party .ch { display: inline-block; color: #ffe07a; text-shadow: 0 5px 0 #8a5f12, 0 10px 22px #000a; animation: letter .5s cubic-bezier(.2,1.7,.4,1) backwards, wavy 1.8s ease-in-out infinite; animation-delay: calc(.35s + var(--i) * .05s), calc(1.6s + var(--i) * .08s); }
@keyframes letter { from { transform: translateY(60px) scale(0); opacity: 0 } } @keyframes wavy { 30% { transform: translateY(-9px) } 60% { transform: none } }
.won { font-family: var(--serif); font-weight: 800; font-size: clamp(24px, 5vw, 40px); color: #fff6d8; }
.final { display: flex; justify-content: center; gap: 14px; width: 100%; } .side2 { flex: 1; max-width: 220px; padding: 10px 14px; border-radius: 18px; background: #0b082088; border: 2px solid #ffffff22; } .side2.best { border-color: var(--gold); background: #f2c14e2e; box-shadow: 0 0 26px #f2c14e66; }
.side2 > .t-who { margin: 0 auto; --face: 60px; } .side2 .small { font-size: 16px; font-weight: 800; color: var(--dim); } .side2 .n { font: 900 clamp(34px, 7vw, 56px)/1.1 var(--serif); color: #fff6d8; } .side2 .stars { font-size: 26px; min-height: 34px; }
.ends { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 8px; }
@media (max-height: 560px) { .prize { display: none; } }
@media (prefers-reduced-motion: reduce) { .rays, .prize, .party .ch, .cup.shaken { animation: none; } }

/* a screen on its side: two halves beside each other */
@media (orientation: landscape) {
  .board:is(.darts, .tp, .ship, .sv) { width: min(1100px, 100%); display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px 32px; align-content: center; align-items: center; }
  .board:is(.darts, .tp, .ship, .sv) > .head { display: flex; flex-direction: column; align-items: center; gap: 12px; grid-column: 1 / -1; } .board:is(.darts, .tp, .ship, .sv) > .half { display: flex; flex-direction: column; align-items: center; gap: 14px; min-height: min(460px, 56vh); justify-content: center; } .tp > .one { gap: 30px; }
  .tp .cards { gap: 5px; } .tp .t-card { font-size: clamp(16px, 1.9vw, 23px); } .darts .wall { gap: 8px; } .wallb b { font-size: clamp(24px, 3.4vw, 40px); } .wallb small { font-size: 12px; }
}
@media (orientation: landscape) and (max-height: 560px) { .board.hide .sea { grid-template-columns: repeat(10, 1fr); } .board.lie { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr); gap: 24px; align-content: center; align-items: center; } .lie > .head { display: none; } .lie > .half { display: flex; flex-direction: column; align-items: center; gap: 12px; } }

/* sheets and banners */
.t-shade, .cover { position: absolute; inset: 0; z-index: 40; background: #0b0820d9; display: flex; align-items: center; justify-content: center; padding: 14px; animation: fadein .2s; }
.t-sheet, .paper { background: var(--paper); color: var(--ink); border-radius: 22px; padding: 18px 20px; width: min(560px, 100%); max-height: 92vh; overflow: auto; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 10px 0 #0006; -webkit-overflow-scrolling: touch; }
:is(.t-sheet, .paper) .t-title { font-size: 26px; } :is(.t-sheet, .paper) .p { font-size: 18px; line-height: 1.35; } .t-sheet .t-title.calls { font-size: 20px; margin-top: 6px; } .t-sheet .p.call { font-size: 16px; } :is(.t-sheet, .paper) .btn { color: var(--ink); background: #2a1f3d12; border-color: #2a1f3d33; box-shadow: none; }
:is(.t-sheet, .paper) .btn.gold { color: var(--ink); background: linear-gradient(#ffe699, #f2c14e); box-shadow: 0 5px 0 #8a5f12; }
.result { width: min(560px, 100%); flex: none; border-radius: 22px; padding: 14px 18px; text-align: center; background: var(--paper); color: var(--ink); box-shadow: 0 8px 0 #0007, 0 16px 30px #0008; animation: pop .25s ease-out; }
.result .n { font-weight: 700; display: block; font-family: var(--serif); font-size: clamp(26px, 5vw, 36px); }
.result.good .n { color: #1d7a52; } .result.bad .n { color: #c42d3e; }
.result .small { display: block; font-size: 16px; color: #6a5a8a; margin-top: 4px; font-weight: 700; } .result .small.faint { color: #9a8bb5; }
@keyframes pop { from { transform: scale(.85); opacity: 0 } }
.handoff { position: absolute; inset: 0; z-index: 30; background: radial-gradient(circle at 50% 40%, #3b2a96, #0b0820); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; text-align: center; padding: 24px; }
.handoff .t-title { font-size: clamp(30px, 7vw, 54px); color: #fff6d8; }
.handoff .p { margin: 1em 0; font-size: 20px; color: var(--dim); max-width: 440px; }
.shake { animation: shake .35s; } @keyframes shake { 25% { transform: translateX(-6px) } 75% { transform: translateX(6px) } }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
.btn.play { min-width: 300px; min-height: 76px; font-size: 28px; } .chip { min-height: 54px; }
.t-sheet > .btn.gold { width: 100%; max-width: 360px; align-self: center; }
.t-row.asks { display: flex; gap: 12px; justify-content: center; }
.menu .goal { display: flex; align-items: center; justify-content: center; gap: 14px; margin: -4px 0 4px; } .menu .goal .sub { margin: 0; } .menu .t-pips { color: var(--gold); } .tile.done { border-color: var(--gold); } .tile .beat { position: absolute; top: 8px; left: 12px; font-size: 14px; font-weight: 800; color: #8ff0a4; } .finale .beaten { font-weight: 700; }
@media (max-width: 520px) { .tile .beat { left: auto; right: 10px; top: 26px; } }
`;
