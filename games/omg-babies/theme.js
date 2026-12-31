/* OMG Babies!: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const OmgBabiesTheme = String.raw`
.t-root { --ink: #4a2f5a; --pink: #ff8fb8; --pink-d: #e0589f; --sky: #8ad4f0; --sun: #ffd23f; --mint: #8fe3c0; --cream: #fff8ec;
  --sans: -apple-system, BlinkMacSystemFont, "SF Pro Rounded", "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif; --serif: "Avenir Next Rounded", "Marker Felt", "Trebuchet MS", system-ui, sans-serif;
  color: var(--ink); font-family: var(--sans);
  background: radial-gradient(circle at 12% 10%, #fff 0 4%, transparent 4.2%), radial-gradient(circle at 88% 18%, #fff 0 3%, transparent 3.2%), radial-gradient(circle at 70% 92%, #fff8 0 5%, transparent 5.2%), linear-gradient(#ffe3ee, #d9f1ff); }
.t-title, .t-head, .t-page h3 { font-family: var(--serif); }
.t-screen { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: max(8px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left)); }
.t-button { min-height: 56px; padding: 0 22px; border-radius: 18px; font-size: 20px; font-weight: 900; background: #fff; border: 3px solid var(--ink); box-shadow: 0 5px 0 var(--ink); display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-align: center; text-decoration: none; }
.t-button:active { transform: translateY(3px); box-shadow: 0 2px 0 var(--ink); }
.t-button.go { background: linear-gradient(#ffb3d0, #ff8fb8); font-size: 24px; min-height: 66px; }
.t-button.sky { background: linear-gradient(#bfeaff, #8ad4f0); } .t-button.sun, .t-button.armed { background: linear-gradient(#ffe98a, #ffd23f); } .t-button.mint { background: linear-gradient(#c8f5e0, #8fe3c0); }
.t-button:disabled { opacity: .4; pointer-events: none; }
.t-button.chip { min-height: 48px; padding: 0 16px; border-radius: 24px; font-size: 17px; font-weight: 800; background: #fff; box-shadow: none; gap: 6px; } .t-button.chip:active { transform: none; } .t-button.chip.on { background: var(--sun); }
.t-row { gap: 10px; flex-wrap: wrap; justify-content: center; align-items: center; } .t-choice { display: flex; gap: 6px; flex-wrap: wrap; justify-content: center; align-items: center; } .t-row.chips { gap: 6px; } .t-row.chips .t-choice { display: contents; } .t-row.ends { margin-top: 10px; }
.t-link.back { background: #fff; border-color: var(--ink); }
/* the main menu */
.t-screen.menu { justify-content: flex-start; padding-top: max(76px, env(safe-area-inset-top)); overflow: hidden; }
.t-title.logo { font-size: clamp(46px, 11vw, 96px); font-weight: 400; line-height: .9; text-align: center; color: #fff; -webkit-text-stroke: 3px var(--ink); paint-order: stroke fill; text-shadow: 0 6px 0 var(--ink); letter-spacing: 1px; transform: rotate(-2deg); }
.t-title.logo b { color: var(--pink); display: block; font-size: 1.15em; }
.t-text.tagline { font-size: clamp(16px, 2.6vw, 22px); font-weight: 800; text-align: center; max-width: 560px; }
/* (the babies fit their crib, so they lie on no button when it is low: a sideways iPad) */
.t-box.crib { position: relative; flex: 1; min-height: 140px; width: min(640px, 96vw); display: flex; align-items: center; justify-content: center; container-type: size; }
.t-art.bb { position: absolute; width: clamp(90px, 24vw, 170px); width: min(clamp(90px, 24vw, 170px), 74cqh); animation: ob-bounce 2.4s ease-in-out infinite; filter: drop-shadow(0 8px 0 #4a2f5a33); } .t-art.bb > svg { display: inline; } .t-text.toys { position: absolute; bottom: 2%; font-size: 54px; font-size: min(54px, 27cqh); }
@keyframes ob-bounce { 50% { transform: translateY(-14px) rotate(3deg); } }
.t-col.stack { gap: 12px; width: min(460px, 92vw); } .t-row.two { width: 100%; flex-wrap: nowrap; } .t-row.two .t-button { flex: 1; min-width: 0; width: auto; }

/* the table */
.t-bar { width: 100%; display: flex; gap: 8px; align-items: center; flex: none; max-width: 860px; }
.t-button.menu { width: 52px; height: 52px; min-height: 0; padding: 0; border-radius: 16px; font-size: 24px; font-weight: 400; box-shadow: 0 4px 0 var(--ink); flex: none; } .t-button.menu:active { transform: none; box-shadow: 0 4px 0 var(--ink); }
.t-title.round { flex: 1; text-align: center; font-size: 22px; font-weight: 900; line-height: 1.1; } .t-title.round small { display: block; font-size: 14px; font-weight: 800; opacity: .8; font-family: var(--sans); }
.t-score { background: var(--sun); border: 3px solid var(--ink); border-radius: 16px; padding: 4px 12px; text-align: center; font-weight: 900; line-height: 1.05; box-shadow: 0 4px 0 var(--ink); } .t-score b { font-size: 26px; display: block; font-family: var(--serif); } .t-score small { font-size: 12px; font-weight: 800; }
.t-row.rivals { width: 100%; max-width: 860px; flex-wrap: nowrap; align-items: stretch; justify-content: flex-start; gap: 6px; flex: none; overflow-x: auto; touch-action: pan-x; }
.t-seat { white-space: nowrap; flex: 1 0 106px; background: #fff; border: 3px solid var(--ink); border-radius: 14px; padding: 4px 6px; text-align: center; font-size: 13px; font-weight: 800; line-height: 1.2; } .t-seat.turn { background: var(--mint); } .t-seat b { display: block; font-size: 15px; }
.t-panel.home { width: 100%; max-width: 860px; flex: none; background: var(--cream); border: 4px solid var(--ink); border-radius: 22px; padding: 8px 10px 10px; box-shadow: 0 6px 0 var(--ink); display: flex; flex-direction: column; gap: 6px; }
.t-head { font-size: 18px; display: flex; justify-content: space-between; align-items: baseline; } .t-head small { font-size: 13px; font-weight: 800; opacity: .8; font-family: var(--sans); }
.t-zone.babies { display: flex; gap: 8px; flex-wrap: wrap; min-height: 92px; align-items: stretch; }
.t-card.baby { width: 84px; border-radius: 14px; border: 3px solid var(--ink); background: #fff; padding: 2px 2px 3px; text-align: center; font-size: 13px; font-weight: 900; line-height: 1.1; position: relative; display: flex; flex-direction: column; justify-content: center; } .t-card.baby .s-art svg { width: 100%; height: 66px; display: block; }
.t-card.down { background: repeating-linear-gradient(45deg, #cfd8f5, #cfd8f5 6px, #e4eafc 6px, #e4eafc 12px); } .t-card.down svg { opacity: .35; } .t-card.down::after { content: "Daycare"; position: absolute; left: 0; right: 0; top: 24px; font-size: 12px; font-weight: 900; }
.babe { border-radius: 14px; } .babe .t-card.baby { height: 100%; box-sizing: border-box; } .babe.picked { outline: 4px solid var(--pink-d); transform: translateY(-4px); } .babe.new { animation: ob-pop .45s; } @keyframes ob-pop { from { transform: scale(.3) rotate(-10deg); } }
.t-row.meters { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-weight: 900; font-size: 16px; align-items: stretch; }
.t-meter { background: #fff; border: 3px solid var(--ink); border-radius: 12px; padding: 3px 8px; min-height: 40px; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; line-height: 1; } .t-meter small { font-size: 12px; opacity: .8; width: 100%; } .t-none { opacity: .5; }
.t-pip { font-size: 18px; } .t-pip.off { opacity: .2; }
.t-scroll.panel { width: 100%; max-width: 860px; flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; padding-bottom: 4px; }
.t-grid.tiles { grid-template-columns: repeat(2, 1fr); gap: 8px; }
.t-button.tile { border-radius: 16px; background: #fff; padding: 8px 10px; text-align: left; min-height: 74px; display: flex; flex-direction: column; align-items: stretch; justify-content: center; gap: 2px; font-size: 16px; font-weight: 400; } .t-button.tile.sun { background: var(--sun); }
.t-button.tile b { font-family: var(--serif); font-size: 20px; } .t-button.tile small { font-size: 14px; font-weight: 700; }
.t-text.say { width: 100%; text-align: center; font-size: 16px; font-weight: 800; background: #fff; border: 3px dashed var(--ink); border-radius: 14px; padding: 6px 10px; line-height: 1.25; }
.t-zone[data-zone=dice] { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.t-die.solid { width: 78px; height: 92px; border-radius: 16px; font-weight: 900; font-size: 13px; text-align: center; position: relative; } .t-die.solid > svg { height: 74px; transform: translateY(-5px) scale(1.18); } .t-die.wild { color: var(--pink-d); font-weight: 900; } .t-die.picked { outline: 5px solid var(--pink-d); background: #fff; transform: translateY(-6px); } .t-die.fixed::after { content: "🎓"; position: absolute; right: 2px; top: 0; font-size: 14px; }
.t-title.small { font-size: 1.17em; font-weight: 700; } .t-zone[data-zone=goals] { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
.t-card.goal { border-radius: 14px; border: 3px solid var(--ink); background: #fff; padding: 6px 8px; text-align: left; display: flex; flex-direction: column; gap: 3px; min-height: 92px; }
.t-card.goal.can { background: #e8ffe8; box-shadow: 0 0 0 4px var(--mint); } .t-card.goal.armed { outline: 4px solid var(--pink-d); } .t-card.goal.skill { background: #eaf6ff; } .t-card.goal.empty { opacity: .3; }
.s-top { display: flex; align-items: center; } .s-name b { display: block; font-size: 15px; line-height: 1.1; font-family: var(--serif); } .s-gives, .s-again { font-size: 13.3333px; } .s-again b { font-size: 15px; line-height: 1.1; font-family: var(--serif); }
.t-row.cost { gap: 3px; justify-content: flex-start; align-items: normal; font-weight: 900; font-size: 14px; } .t-row.cost .t-token { background: #f3ecff; border-radius: 8px; padding: 0 5px; border: 2px solid #4a2f5a33; }
.t-token.worth { white-space: nowrap; margin-left: auto; background: var(--sun); border-radius: 10px; padding: 0 8px; border: 2px solid var(--ink); font-weight: 900; font-size: 14px; } .goal.skill .t-token.worth { background: #bfeaff; }
.t-table { width: 100%; border-collapse: collapse; background: #fff; border: 3px solid var(--ink); border-radius: 14px; overflow: hidden; } .t-table td, .t-table th { padding: 4px 8px; text-align: left; font-weight: 800; }
.t-title.won { font-size: 34px; text-align: center; } .t-text.why { text-align: center; font-weight: 800; }
.t-rank { display: flex; align-items: center; gap: 10px; background: #fff; border: 3px solid var(--ink); border-radius: 14px; padding: 8px 12px; font-weight: 900; } .t-rank.win { background: var(--sun); } .t-rank b { flex: 1; font-size: 20px; } .t-rank em { font-style: normal; font-size: 28px; font-family: var(--serif); }
@media (min-width: 700px) { .rivals:is(.n6, .n7) { gap: 4px; } .rivals:is(.n6, .n7) .t-seat { flex-basis: 0; font-size: 12px; padding: 4px 1px; } }
/* a phone: the dice and Finish afternoon are on the screen with a full Home, too (they were under its edge) */
@media (max-width: 500px) {
  .t-pip { font-size: 11.5px; } .t-meter { min-height: 44px; gap: 1px; padding: 3px 5px; }
  .t-zone.babies { gap: 6px; } .babies.n4 .t-card.baby { width: 81px; } .babies.n5 .t-card.baby { width: 64px; } .babies.n5 .t-card.baby .s-art svg { height: 54px; }
  .babies:is(.n6, .n7, .n8, .n9, .n10, .n11, .n12) .t-card.baby { width: 53px; font-size: 12px; } .babies:is(.n6, .n7, .n8, .n9, .n10, .n11, .n12) .t-card.baby .s-art svg { height: 44px; } .babies:is(.n5, .n6, .n7, .n8, .n9, .n10, .n11, .n12) .t-card.down::after { font-size: 10.5px; top: 18px; }
  .t-zone[data-zone=dice] { gap: 6px; } .t-die.solid { width: 68px; height: 82px; font-size: 12px; } .t-die.solid > svg { height: 65px; }
  .t-scroll.panel .t-row { gap: 8px; flex-wrap: nowrap; } .t-scroll.panel .t-row .t-button { font-size: 17px; padding: 0 14px; white-space: nowrap; }
}
/* the pop-ups */
.t-shade { background: #4a2f5aaa; align-items: flex-end; }
.t-sheet { width: min(720px, 100%); background: var(--cream); border: 4px solid var(--ink); border-bottom: 0; border-radius: 24px 24px 0 0; padding: 14px 14px max(14px, env(safe-area-inset-bottom)); gap: 10px; }
.t-sheet .t-title, .t-page h3 { font-size: 26px; } .t-text.line { background: #fff; border: 3px solid var(--ink); border-radius: 14px; padding: 6px 10px; font-weight: 700; font-size: 16px; line-height: 1.3; } .t-text.line b { font-family: var(--serif); }
.t-page p, .t-page li { font-size: 17px; line-height: 1.4; font-weight: 600; } .t-page ul { margin: 4px 0; padding-left: 22px; }
.t-toast { background: var(--sun); border: 3px solid var(--ink); padding: 8px 16px; border-radius: 20px; font-weight: 900; }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
.stack .t-button { min-height: 62px; } .chip { min-height: 52px; font-size: 17px; }
@media (min-width: 700px) { .t-shade { align-items: center; } .t-sheet { border-radius: 24px; border-bottom: 4px solid var(--ink); } }
`;
