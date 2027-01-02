/* Memorize Pi: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const MemorizePiTheme = String.raw`
.t-root { color: #fff; background: radial-gradient(circle at 50% 0, #2b3078, #10122e 75%); font-family: ui-rounded, "SF Pro Rounded", "Nunito", -apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", Roboto, sans-serif; }
.t-screen { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 12px; padding: max(10px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(14px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
.t-bar { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 52px; } .t-title { font-size: clamp(24px, 5vw, 42px); font-weight: 900; line-height: 1; white-space: nowrap; } .t-title small { font-size: .55em; font-weight: 700; opacity: .85; margin-left: .3em; }
.lib { color: #fff; background: #ffffff1a; border-color: #ffffff66; } .t-bar.name { justify-content: center; }
.t-button { background: #ffffff; color: #161629; font-weight: 800; box-shadow: 0 4px 0 #0006; flex-direction: column; }
.t-button:active { transform: translateY(3px); box-shadow: none; } .t-button:disabled { opacity: .38; } .t-button small { font-size: 17px; font-weight: 700; } .t-button.go { background: #ffd43b; } .t-button.dare { background: #ff9f7a; } .t-button.miss { background: #ff5a6a; color: #26000a; } .t-button.back { background: #ffffff26; color: #fff; box-shadow: none; }
.t-grid.two, .t-grid.run { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } .t-grid.run { grid-template-columns: 1fr 2fr; } .t-grid.three { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; } .t-panel { flex: none; display: flex; flex-direction: column; gap: 12px; width: min(760px, 100%); margin: 0 auto; }
.t-text.say { font-size: clamp(18px, 3vw, 26px); font-weight: 700; text-align: center; height: 48px; line-height: 1.1; display: grid; place-items: center; flex: none; }
/* the cards */
.board { flex: 1; min-height: 0; min-width: 0; display: flex; align-items: center; justify-content: center; gap: var(--g); } .t-col.board { flex-direction: column; } .t-row.ten { display: flex; gap: var(--g); flex: none; }
.t-card { position: relative; display: block; flex: none; width: var(--w); height: calc(var(--w) * 1.4); perspective: calc(var(--w) * 6); border-radius: calc(var(--w) * .1); }
.t-face { border-radius: calc(var(--w) * .1); overflow: hidden; border: calc(var(--w) * .05) solid var(--c); } .t-face.front { background: var(--t); color: #161629; display: grid; place-items: center; } .t-face.back { background: var(--c); color: var(--k); }
.s-at { position: absolute; left: 6%; top: 2%; font-weight: 800; font-size: max(9px, calc(var(--w) * .2)); line-height: 1.1; } .s-digit { font-size: calc(var(--w) * .86); font-weight: 900; line-height: 1; padding-top: calc(var(--w) * .22); } .three .t-face.front { background: #fff; border-color: #ffd43b; } .three .s-digit { font-size: calc(var(--w) * .74); padding: 0; }
.t-box.gap { width: var(--w); flex: none; }
.t-row.ten[data-n]:active { transform: scale(1.02); } .board.tap { cursor: pointer; touch-action: none; outline: none; }
.one > .three { align-self: center; } .one > .three.top { transform: translateY(calc((var(--w) * -1.4 - var(--g)) / 2)); } .t-zone.cards { display: grid; grid-template-columns: repeat(var(--cols), var(--w)); gap: var(--g); touch-action: none; } .t-zone.cards .t-card { touch-action: none; }
.t-card.next::after, .t-card.missed::after { content: ""; position: absolute; inset: -3px; border-radius: calc(var(--w) * .14); border: 4px solid #fff; box-shadow: 0 0 0 3px #161629, 0 0 14px 4px #fff; z-index: 2; pointer-events: none; } .t-card.missed::after { inset: calc(var(--w) * -.03 - 2px); border-width: calc(var(--w) * .03 + 2px); box-shadow: 0 0 0 4px #ff2e48, 0 0 0 6px #161629; } .t-card.next, .t-card.missed { z-index: 2; }
.t-row.end { height: 48px; display: flex; align-items: center; justify-content: center; gap: 16px; white-space: nowrap; } .t-text.result { font-size: clamp(30px, 5.4vw, 46px); font-weight: 900; } .t-text.best { font-size: clamp(18px, 3vw, 24px); font-weight: 800; color: #ffd43b; }
.t-text.slip { font-size: clamp(20px, 3.2vw, 28px); font-weight: 900; color: #ffa3ac; white-space: nowrap; }
.party .t-text.say { color: #ffd43b; font-size: clamp(26px, 5.4vw, 46px); line-height: 1; font-weight: 900; }
.t-shade { position: absolute; inset: 0; z-index: 20; background: #0009; display: grid; place-items: center; justify-content: normal; padding: 16px; } .t-sheet { width: min(480px, 100%); max-height: 100%; overflow-y: auto; background: #fff; color: #161629; border-radius: 26px; padding: 22px; display: flex; flex-direction: column; gap: 12px; } .t-sheet .t-title { font-size: 30px; font-weight: 900; line-height: normal; } .t-sheet p { font-size: 20px; line-height: 1.35; } .t-sheet .t-button { background: #e8eafa; } .t-sheet .t-button.go { background: #ffd43b; } .t-sheet .t-button.miss { background: #ff5a6a; } .t-page { display: flex; flex-direction: column; gap: 12px; }
/* sideways: the grid on the left, everything else beside it */
@media (orientation: landscape) { .t-screen.side { display: grid; grid-template: auto 1fr / 1fr minmax(290px, 34%); column-gap: 18px; } .t-screen.side .board { grid-area: 1 / 1 / 3 / 2; } .t-screen.side .t-panel { align-self: center; } .t-screen.side .t-grid.two { grid-template-columns: 1fr; } .t-screen.side .t-grid.run { grid-template-columns: 1fr; } .t-screen.side .run .miss { order: -1; } .t-screen.side .t-title { font-size: clamp(22px, 3.3vw, 40px); } .t-screen.side .t-row.end { height: auto; flex-direction: column; gap: 2px; } }

@media (max-width: 480px) {  .t-button small { font-size: 15px; } }
@media (max-height: 480px) { .t-screen { gap: 6px; }  .t-panel { gap: 7px; } .t-text.say { font-size: 17px; height: 26px; } .party .t-text.say { font-size: 24px; } .t-text.result { font-size: 30px; } .t-screen:not(.side) .t-panel { display: grid; grid-template-columns: 2fr 1fr; width: 100%; } .t-screen:not(.side) .say { grid-column: 1 / -1; } }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
@media (orientation: landscape) { .t-screen.side .t-bar .t-title { font-size: 26px; } .t-screen.side .t-grid.three { grid-template-columns: 1fr; } }
/* How to play and Settings: quieter than what starts a row. On a narrow page the name stands beside ‹ Library; sideways the panel is on the left, under it, and the cards on the right */
.t-grid.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } .t-button.quiet { background: #ffffff26; color: #fff; box-shadow: none; } 
@media (max-width: 560px) { .t-bar.name { padding-left: 128px; } }
@media (orientation: landscape) { .t-screen.side { grid-template-columns: minmax(290px, 34%) 1fr; } .t-screen.side .t-bar { grid-area: 1 / 1; } .t-screen.side .t-panel { grid-area: 2 / 1; } .t-screen.side .board { grid-area: 1 / 2 / 3 / 3; } .t-screen.side .t-bar.name { padding: 58px 0 0; } }
@media (orientation: landscape) and (max-height: 480px) { .t-screen.side .t-bar.name { padding: 0 0 0 128px; }  }
`;
