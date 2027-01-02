/* Kingslayer: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const KingslayerTheme = String.raw`
:root { --ink: #1a0d12; --wine: #5c1426; --gold: #e8b84a; --gold-d: #9c6f1c; --paper: #f3e6c4; --paper-d: #d8c595; --text: #f6ecd8; --dim: #c9b79a; --serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; }
.t-root { color: var(--text); font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif; background: radial-gradient(ellipse 100% 60% at 50% 0%, #6e1a30 0%, #3a0c19 45%, #1a0d12 80%); }
h1, h2, h3 { font-family: var(--serif); }
.t-screen { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: max(10px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
.btn { min-height: 56px; padding: 0 22px; border-radius: 14px; font-size: 20px; font-weight: 800; background: linear-gradient(#ffffff22, #ffffff08), #4a1a2a; border: 2px solid #ffffff3a; box-shadow: 0 5px 0 #0008; display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-align: center; }
.btn:active { transform: translateY(3px); box-shadow: 0 2px 0 #0008; }
.btn.gold, .btn.armed { background: linear-gradient(#ffe6a0, #e8b84a 55%, #c4902a); color: var(--ink); border: 0; box-shadow: 0 6px 0 #7a5410, 0 12px 22px #0008; font-size: 24px; min-height: 66px; }
.btn.gold:active { transform: translateY(5px); box-shadow: 0 1px 0 #7a5410; }
.btn.alt { background: #ffffff14; }
.t-screen.setup { justify-content: center; } .btn.sm { min-height: 48px; font-size: 17px; padding: 0 16px; }
.btn[disabled] { opacity: .4; pointer-events: none; }
.chip { min-height: 48px; padding: 0 16px; border-radius: 24px; font-size: 17px; font-weight: 700; background: #ffffff14; border: 2px solid #ffffff30; display: inline-flex; align-items: center; justify-content: center; gap: 6px; text-align: center; }
.chip.on { background: linear-gradient(#ffe6a0, #e8b84a); color: var(--ink); border-color: #fff3; }
.row { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; align-items: center; } .row.one { flex-wrap: nowrap; }
.libback { background: #0008; border-color: var(--gold-d); }
/* the main menu */
.t-screen.menu { justify-content: flex-start; padding-top: max(60px, env(safe-area-inset-top)); }
.crest { flex: none; } .crest > svg { width: min(420px, 70vw); filter: drop-shadow(0 10px 18px #000a); }
.t-title.big { font-size: clamp(40px, 9vw, 74px); letter-spacing: 3px; line-height: 1; text-align: center; color: #fff1cc; text-shadow: 0 3px 0 var(--wine), 0 0 24px #e8b84a66; text-transform: uppercase; }
.menu .sub { font-size: clamp(16px, 3vw, 22px); color: var(--dim); text-align: center; max-width: 560px; }
.begin { gap: 14px; width: min(620px, 100%); flex: none; } .begin .btn { flex: 1; min-width: 0; min-height: 72px; } .stack { gap: 14px; width: min(460px, 92vw); margin-top: 8px; } .halves { gap: 10px; width: 100%; } .halves .btn { flex: 1; min-width: 0; }

/* the new-game screen and the Rules Lab */
.t-panel { width: min(760px, 100%); background: #00000040; border: 2px solid #ffffff22; border-radius: 18px; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
.t-title.h3 { font-size: 22px; color: #fff1cc; } .hint { font-size: 15px; color: var(--dim); line-height: 1.35; } .hint.gilt b { color: var(--gold); }
.t-screen > .t-scroll:not(.inbox) { flex: 1; min-height: 0; width: min(760px, 100%); -webkit-overflow-scrolling: touch; display: flex; flex-direction: column; gap: 12px; padding-bottom: 8px; }
.top { width: min(760px, 100%); align-items: center; gap: 10px; min-height: 48px; } .top .t-title { flex: 1; font-size: 26px; color: #fff1cc; }
.btn.wide { width: min(760px, 100%); }
.ctl { flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 6px 0; border-top: 1px solid #ffffff18; } .ctl.plain { border: 0; } .ctl.plain:not(.tight), .ctl.preset { flex-wrap: nowrap; } .ctl.tight { padding: 2px 0; }
.label { font-size: 16px; flex: 1; line-height: 1.25; } .chg .label { color: var(--gold); } .preset .label { font-size: 13px; color: var(--dim); } .preset .label b { font-size: 16px; color: var(--text); }
.t-stepper { display: flex; align-items: center; gap: 6px; } .t-stepper b { min-width: 44px; text-align: center; font-size: 24px; font-family: var(--serif); } .t-stepper.secs b { min-width: 70px; font-size: 20px; }
.t-stepper .t-button { width: 48px; height: 48px; border-radius: 12px; background: #ffffff1a; border: 2px solid #ffffff30; font-size: 26px; font-weight: 800; }
.wrapchips { flex-wrap: wrap; gap: 6px; justify-content: flex-end; } .wrapchips.left { justify-content: flex-start; } .wrapchips .chip { min-height: 44px; font-size: 15px; padding: 0 12px; } .chip.kind { min-width: 130px; } .deck { width: 100%; gap: 6px; }
.cmp { width: 100%; border-collapse: collapse; font-size: 16px; } .cmp td, .cmp th { padding: 7px 6px; border-top: 1px solid #ffffff18; text-align: right; } .cmp td:first-child, .cmp th:first-child { text-align: left; } .cmp .d { font-size: 13px; color: var(--gold); }
.t-gauge { height: 10px; border-radius: 5px; background: #ffffff20; overflow: hidden; } .t-gauge i { display: block; height: 100%; background: var(--gold); }
.t-field { width: 100%; border-radius: 12px; border: 2px solid #ffffff30; background: #00000050; color: var(--text); padding: 10px 12px; font: inherit; font-size: 17px; }
/* the table */
.t-screen.game { padding-top: max(8px, env(safe-area-inset-top)); gap: 8px; }
.t-bar { width: 100%; display: flex; align-items: center; gap: 10px; flex: none; }
.menubtn { width: 52px; height: 52px; border-radius: 14px; background: #0008; border: 2px solid var(--gold-d); font-size: 26px; flex: none; }
.status { flex: 1; text-align: center; line-height: 1.15; } .status .big { font-family: var(--serif); font-weight: 700; font-size: 22px; color: #fff1cc; } .status .sub { font-size: 15px; color: var(--dim); }
.vault { flex: none; min-width: 84px; height: 52px; border-radius: 14px; background: linear-gradient(#ffe6a0, #e8b84a); color: var(--ink); font-weight: 900; font-size: 24px; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 0 12px; }
.throne { width: 100%; gap: 8px; flex: none; } .throne > .t-box { flex: 1; border-radius: 14px; background: #00000050; border: 2px solid #ffffff20; padding: 6px 8px; text-align: center; line-height: 1.1; }
.throne .small { font-size: 12px; color: var(--dim); text-transform: uppercase; letter-spacing: 1px; } .throne .big { font-size: 24px; font-weight: 700; font-family: var(--serif); color: #fff1cc; } .throne .dur .big { font-size: 20px; }
.throne > .dur.assassins { background: #5b1010; border-color: #e0585a; }
.houses { width: 100%; grid-template-columns: repeat(var(--cols, 3), 1fr); gap: 8px; flex: 1; min-height: 0; align-content: stretch; grid-auto-rows: minmax(0, 1fr); }
.house { position: relative; border-radius: 14px; background: linear-gradient(160deg, #ffffff12, #00000040); border: 3px solid #ffffff25; padding: 6px 8px; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; overflow: hidden; min-height: 0; } .house .t-icon { display: contents; }
.shield { display: block; width: clamp(34px, 8vw, 62px); aspect-ratio: 5 / 6; background: var(--c); clip-path: polygon(0 0, 100% 0, 100% 62%, 50% 100%, 0 62%); box-shadow: inset 0 0 0 3px #ffffff55; flex: none; } .house.sov .shield { filter: drop-shadow(0 0 6px #e8b84a); }
.house b { font-family: var(--serif); font-size: clamp(16px, 3.2vw, 26px); color: #fff1cc; line-height: 1.1; } .house small { font-size: clamp(12px, 1.8vw, 14px); color: var(--dim); }
.house.sov { border-color: var(--gold); box-shadow: 0 0 0 2px #e8b84a55, 0 0 18px #e8b84a44; } .house.sel { border-color: #fff; background: linear-gradient(160deg, #ffffff30, #ffffff10); transform: translateY(-3px); }
.house.target { border-color: #fff9; animation: pulse 1.2s infinite; } @keyframes pulse { 50% { border-color: var(--gold); } } .house.voted { opacity: .75; }
.house .crown { position: absolute; right: 6px; top: 2px; font-size: 24px; } .house .badge { position: absolute; right: 6px; bottom: 4px; font-size: 13px; font-weight: 800; background: var(--gold); color: var(--ink); border-radius: 10px; padding: 1px 7px; }
.inbox { width: 100%; flex: none; max-height: 20%; display: flex; flex-direction: column; gap: 4px; }
.raven { background: var(--paper); color: var(--ink); border-radius: 10px; padding: 6px 10px 6px 14px; font-size: 16px; font-weight: 700; border-left: 10px solid var(--c); line-height: 1.2; } .raven .paid { font-size: 13px; color: #6b4a1a; font-weight: 600; }
.hand { width: 100%; flex: none; gap: 8px; overflow-x: auto; touch-action: pan-x; padding-bottom: 2px; }
.council { flex: 0 0 min(300px, 78%); background: linear-gradient(170deg, #f6ebc9, #e2cf9c); color: var(--ink); border-radius: 14px; border: 3px solid var(--gold-d); padding: 8px 12px 10px; display: flex; flex-direction: column; gap: 4px; text-align: left; }
.council.none { background: #ffffff10; color: var(--dim); border: 2px dashed #ffffff30; display: block; align-content: center; text-align: center; font-size: 17px; min-height: 90px; }
.council .s-type { font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #7a5410; } .council .s-title { font-family: var(--serif); font-weight: 700; font-size: 21px; line-height: 1.1; } .council .s-text { font-size: 16px; line-height: 1.25; }
.council .btn { min-height: 44px; font-size: 16px; margin-top: 2px; color: var(--ink); background: linear-gradient(#ffe6a0, #e8b84a); border: 0; box-shadow: 0 3px 0 #7a5410; } .council .btn.on { background: var(--ink); color: var(--gold); }
.actions { width: 100%; flex: none; gap: 8px; } .actions .row { flex-wrap: nowrap; } .actions .btn { flex: 1; } .actions .btn.gold { font-size: 20px; }
.say { width: 100%; text-align: center; font-size: 17px; color: #fff1cc; background: #00000050; border-radius: 12px; padding: 7px 10px; line-height: 1.25; } .say b { color: var(--gold); }
/* the pop-ups, and the pages over the table */
.t-shade { background: #000a; align-items: flex-end; }
.t-sheet { width: min(760px, 100%); background: linear-gradient(#3a0c19, #240810); border: 2px solid var(--gold-d); border-bottom: 0; border-radius: 22px 22px 0 0; padding: 14px 14px max(14px, env(safe-area-inset-bottom)); gap: 10px; -webkit-overflow-scrolling: touch; } .t-sheet.full { height: 92%; }
.t-sheet > .t-title { font-size: 24px; color: #fff1cc; } .to-house small { font-size: inherit; color: var(--c); } .t-sheet > .hint { line-height: normal; } .words { font-size: 19px; line-height: 1.4; }
.ravens { flex-wrap: wrap; gap: 8px; } .ravens .chip { min-height: 52px; background: var(--paper); color: var(--ink); border-color: var(--paper-d); }
.howto .h1 { font-size: 28px; margin-top: 6px; color: #fff1cc; } .howto h3 { margin-top: 6px; font-size: 24px; color: #fff1cc; } .howto p, .howto li { font-size: 17px; line-height: 1.4; color: #f0e3c8; } .howto ul { margin: 4px 0; padding-left: 22px; }
.over { position: absolute; inset: 0; z-index: 30; background: linear-gradient(#240810, #14070c); display: flex; flex-direction: column; align-items: center; gap: 10px; padding: max(14px, env(safe-area-inset-top)) 14px max(14px, env(safe-area-inset-bottom)); } .over > * { width: min(720px, 100%); flex: none; }
.over > button.vrow { width: 100%; } .over .t-title { font-size: clamp(26px, 5vw, 38px); text-align: center; color: #fff1cc; } .quip { text-align: center; color: var(--dim); } .t-panel.tally { padding: 10px; }
.vrow { display: flex; align-items: center; gap: 8px; padding: 6px 10px; border-radius: 10px; background: #ffffff10; font-size: 17px; border-left: 12px solid var(--c); text-align: left; animation: flip .45s backwards; } .vrow .nm { flex: 1; font-weight: 700; } .vrow .arrow { color: var(--gold); font-weight: 800; }
.vrow .to { display: flex; align-items: center; gap: 6px; font-weight: 800; border-left: 10px solid var(--c2); padding-left: 8px; } @keyframes flip { from { transform: rotateX(90deg); opacity: 0; } }
.vrow .word { white-space: nowrap; font-size: 14px; font-weight: 700; color: #bfe6a8; } .vrow .word.broke { color: #ffb0a0; } @media (max-width: 520px) { .vrow { gap: 6px; } .vrow .word { font-size: 13px; letter-spacing: -.3px; } } .over > button.vrow { min-height: 50px; max-width: 760px; } .tallyrow .t-gauge i { box-shadow: inset 0 0 0 1px #ffffff55; border-radius: 5px; } .tally.coins .n { width: 62px; }
/* (the way on stays in reach however long the page is) */
.over > .foot { position: sticky; bottom: 0; z-index: 2; flex: none; width: min(720px, 100%); padding: 12px 0 4px; background: linear-gradient(#14070c00, #14070c 30%); box-shadow: 0 40px 0 #14070c; } .over > .foot > .btn:only-child { flex: 1; }
/* (a house with little height, on a phone or a sideways iPad: a smaller shield, so that no name is cut off) */
.house { container-type: size; padding: 0 8px; gap: 1px; } @container (max-height: 84px) { .shield { width: 24px; } .crown { font-size: 18px; } }
@container (max-height: 66px) { .shield { width: 17px; } .house b { font-size: 16px; } .house small { line-height: 1; } }
.tallyrow { align-items: center; gap: 8px; font-size: 16px; } .tallyrow .nm { width: 38%; text-align: right; } .tallyrow .t-gauge { flex: 1; height: 16px; } .tallyrow .n { width: 38px; font-weight: 800; }
.events { font-size: 17px; line-height: 1.4; } .events .t-text { padding: 3px 0; border-top: 1px solid #ffffff18; }
.t-toast { bottom: 120px; background: var(--gold); color: var(--ink); padding: 10px 18px; border-radius: 22px; font-weight: 800; font-size: 17px; animation: fadein .15s; max-width: 90%; text-align: center; } @keyframes fadein { from { opacity: 0 } to { opacity: 1 } }
@media (max-width: 520px) { .btn.gold { font-size: 21px; min-height: 60px; } .council { flex-basis: 84%; } .council .s-text { font-size: 15px; } }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
.chip { min-width: 54px; min-height: 52px; font-size: 18px; } .btn.wide { width: 100%; max-width: 400px; min-height: 72px; } .t-panel > .btn { align-self: center; width: 100%; max-width: 400px; margin-left: auto; margin-right: auto; } .btn.sm { min-height: 54px; }
.stack .btn { min-height: 70px; } .t-sheet > .btn { width: 100%; max-width: 360px; align-self: center; margin-left: auto; margin-right: auto; }
@media (min-width: 700px) { .t-shade { align-items: center; } .t-sheet { border-radius: 24px; border-bottom: 2px solid var(--gold-d); } }
`;
