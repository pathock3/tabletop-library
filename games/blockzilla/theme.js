/* Blockzilla: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const BlockzillaTheme = String.raw`
.t-root { --night: #100e24; --line: #6a61b8; --gold: #ffd45e; --ink: #17142e; color: #f5f2ff; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Rounded", system-ui, "Segoe UI", Roboto, sans-serif; background: radial-gradient(ellipse 90% 60% at 50% 30%, #2f2870 0%, #1a1640 55%, #100e24 100%); }
.t-screen { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: max(10px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
.t-button { min-height: 54px; padding: 6px 20px; border-radius: 14px; font-size: 19px; font-weight: 800; color: #f5f2ff; background: #342d72; border: 2px solid var(--line); display: inline-flex; align-items: center; justify-content: center; text-align: center; line-height: 1.15; }
.t-button:active { transform: translateY(2px); } .t-button.go { background: linear-gradient(#ffe48f, #f7be3a); color: var(--ink); border-color: #fff0b8; } .t-button.armed { background: linear-gradient(#ffb199, #ef6a4c); color: #200a06; border-color: #ffd9cc; }
.t-button.chip { min-height: 50px; padding: 0 16px; font-size: 17px; } .t-button.chip.on { background: var(--gold); color: var(--ink); border-color: #fff0b8; }
.t-row { display: flex; gap: 10px; align-items: center; } .t-col { display: flex; flex-direction: column; } .t-choice { display: flex; gap: 6px; flex-wrap: wrap; justify-content: center; }
/* the main menu */
.t-screen.front { padding-top: 0; justify-content: flex-start; }
.t-link.back { background: #17142e; border-color: var(--line); }
.t-box.scene { position: relative; align-self: stretch; margin: 0 -12px; flex: 1 1 240px; min-height: 150px; overflow: hidden; container-type: size; } @container (max-height: 250px) { .crowd { display: none; } } .t-art.city { position: absolute; inset: 0; } .t-art.city > svg { width: 100%; height: 100%; }
.t-title.logo { position: absolute; left: 0; right: 0; top: max(12%, calc(max(10px, env(safe-area-inset-top)) + 40px)); text-align: center; font-size: clamp(44px, 11vw, 92px); font-weight: 900; letter-spacing: 1px; line-height: 1; color: #fff; -webkit-text-stroke: 9px #0f0c24; paint-order: stroke fill; } .t-title.logo b { color: var(--gold); }
.t-text.tagline { font-size: 20px; font-weight: 700; } .t-col.stack { width: min(700px, 94vw); gap: 10px; align-items: center; } .t-row.line { gap: 8px 22px; flex-wrap: wrap; justify-content: center; }
.t-text.small { font-size: 15px; font-weight: 600; color: #bdb5ea; }
.t-col.people { gap: 6px; align-self: stretch; } .t-row.who { justify-content: center; flex-wrap: wrap; gap: 6px 10px; background: #0f0c2466; border-radius: 16px; padding: 6px 10px; }
.t-button.colour { width: 58px; min-height: 58px; padding: 2px; background: #17142e; } .t-button.colour .t-art, .t-button.colour svg { width: 50px; height: 50px; display: block; }
.t-field { width: 150px; min-height: 50px; border-radius: 12px; border: 2px solid var(--line); background: #17142e; color: #fff; font: 700 18px/1.2 inherit; font-family: inherit; padding: 0 12px; } .t-field::placeholder { color: #cfc8f3; opacity: 1; } .t-row.who:first-child .t-field { flex: 0 1 300px; } .t-choice.kinds { flex-wrap: nowrap; } .t-choice.kinds .t-button { padding: 0 12px; font-size: 16px; }
.t-button.big { width: min(380px, 100%); min-height: 60px; font-size: 22px; } .t-row.two { width: min(380px, 100%); } .t-row.two .t-button { flex: 1; padding: 6px 8px; }
/* the campaign and the custom game, each a page of its own */
.t-screen.page { padding-top: max(10px, env(safe-area-inset-top)); justify-content: flex-start; } .t-row.head { width: min(700px, 94vw); justify-content: space-between; flex: none; } .t-title.where { font-size: 32px; font-weight: 900; } .t-row.head > * { flex: 1 0 0; } .t-row.head > .chip { flex: 0 0 104px; } .t-row.head > .gap { flex: 0 0 104px; width: auto; } .t-title.where { text-align: center; }
.t-button small { display: block; font-size: 14px; font-weight: 600; opacity: .8; } .t-button.big:not(.camp) { flex-direction: column; } .t-button.camp { justify-content: space-between; padding: 6px 24px; }
.t-button.t-level { font-size: 21px; background: #2a2460; } .t-button.t-level.next { border-color: var(--gold); background: #3b3380; box-shadow: 0 0 0 3px #ffd45e44; } .t-level.next .t-level-state { color: var(--gold); } .t-level.done .t-level-state { color: #7be08c; } .t-level .face, .t-level .face svg { width: 72px; height: 72px; }
@media (min-width: 700px) and (min-height: 900px) { .t-screen.page { justify-content: center; } .t-row.head { margin-bottom: 14px; } .t-ladder { gap: 16px; } .t-ladder > .t-button.t-level { min-height: 140px; font-size: 30px; gap: 22px; padding: 10px 28px 10px 18px; } .t-level .face, .t-level .face svg { width: 116px; height: 116px; } }
/* the table */
.t-bar { width: 100%; display: flex; align-items: center; gap: 10px; flex: none; } .t-button.menu { width: 54px; padding: 0; font-size: 24px; } .t-box.gap { width: 54px; }
.t-title.say { flex: 1; text-align: center; font-size: clamp(22px, 4vw, 32px); font-weight: 900; line-height: 1.1; } .t-title.say small { display: block; font-size: 15px; font-weight: 700; color: #bdb5ea; }
.t-grid.seats { width: 100%; max-width: 1000px; display: grid; gap: 8px; grid-template-columns: 1fr 1fr; flex: none; } .t-grid.n3 { grid-template-columns: repeat(3, 1fr); }
.t-row.seat { background: #17142ecc; border: 3px solid transparent; border-radius: 16px; padding: 6px 12px 6px 6px; gap: 8px; min-width: 0; } .t-row.seat.turn { border-color: var(--c); background: #2a2460; }
.t-art.face, .t-art.face svg { width: 52px; height: 52px; display: block; flex: none; } .t-row.seat .t-col { flex: 1; min-width: 0; } .t-text.name { font-size: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .t-text.left { white-space: nowrap; font-size: 14px; color: #bdb5ea; font-weight: 600; }
.t-score { text-align: center; line-height: 1; } .t-score b { font-size: 30px; font-weight: 900; display: block; } .t-score small { font-size: 12px; color: #bdb5ea; font-weight: 700; }
.t-map.board { flex: 1 1 0; min-height: 0; width: 100%; } .t-space { cursor: pointer; } .t-space.can:hover .hex { fill: #564fa0; } .t-space.armed .hex { fill: #6d64c4; stroke: #fff; stroke-width: 3; }
.t-space.full .hex { fill-opacity: .3; } .t-space.big .hex { fill-opacity: .72; } .t-space.late .hex { stroke: #fff; stroke-width: 2.5; stroke-dasharray: 6 5; } .t-space.dim { opacity: .45; } .t-space.lit .hex { fill-opacity: .85; stroke: #fff; stroke-width: 3; } .t-art.ghost { opacity: .6; }
.t-space.lit .mon { animation: bz-hop 1s ease-in-out infinite; } @keyframes bz-hop { 50% { transform: translateY(-5px); } }
.t-col.ending { flex: none; align-items: center; gap: 8px; } .t-title.won { font-size: 28px; font-weight: 900; } .t-text.say { font-size: 18px; font-weight: 600; } .t-row.ends { justify-content: center; }
@media (max-width: 560px) { .t-title.logo { top: max(12%, calc(max(10px, env(safe-area-inset-top)) + 54px)); } .t-grid.n3 { grid-template-columns: 1fr 1fr; } .t-art.face, .t-art.face svg { width: 40px; height: 40px; } .t-text.name { font-size: 15px; } .t-score b { font-size: 24px; } .t-row.who .t-field, .t-row.who:first-child .t-field { flex: 1 1 180px; } .t-row.seat { padding-right: 9px; gap: 6px; } .t-score small { font-size: 11px; } .t-choice.kinds .t-button { padding: 0 10px; } }
/* an iPhone on its side: the names and the end stand beside the board, which has the whole height (above it they left the board an inch) */
@media (orientation: landscape) and (max-height: 500px) {
  .t-screen.play { display: grid; grid-template-columns: minmax(0, 46%) minmax(0, 1fr); grid-template-rows: auto auto minmax(0, 1fr); gap: 8px 12px; align-items: start; }
  .play > .t-bar, .play > .t-grid.seats, .play > .t-col.ending { grid-column: 1; } .play > .t-map.board { grid-column: 2; grid-row: 1 / -1; height: 100%; } .play > .t-col.ending { align-self: center; justify-self: center; text-align: center; }
  .t-grid.n2 { grid-template-columns: 1fr; } .t-grid.n3 { grid-template-columns: 1fr 1fr; } .t-title.say { font-size: 23px; } .t-box.gap { width: 0; }
  .t-art.face, .t-art.face svg { width: 34px; height: 34px; } .t-text.name { font-size: 15px; } .t-score b { font-size: 23px; } .t-score small { font-size: 11px; } .t-row.seat { padding: 4px 9px 4px 5px; gap: 6px; } .t-text.say { font-size: 16px; }
}
`;
