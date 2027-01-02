/* Treasures of Time: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where; the auction's own sizes are in
   engine/scene-house.js). Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const TreasuresTheme = String.raw`
.t-root { --menu-fill: #6b3f1a; --menu-ink: #fff4dc; --menu-line: #b98a3e; }
.t-root { --panel: #2c180aD9; --line: #b98a3e; --gold: #ffcf5c; --ink: #2a1608; color: #fff4dc; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif; background: radial-gradient(ellipse 90% 60% at 50% 32%, #8a5628 0%, #5a3315 48%, #2c180a 100%); }
.t-title { font-family: "Iowan Old Style", Palatino, Georgia, serif; font-weight: 900; }
.t-screen { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: max(8px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
.t-choice { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.t-button { font-weight: 800; color: #fff4dc; background: #6b3f1a; border: 2px solid var(--line); flex-direction: column; }
.t-button:active { transform: translateY(2px); } .t-button:disabled { opacity: .5; } .t-button.go { background: linear-gradient(#ffe69a, #f2b83c); color: var(--ink); border-color: #fff0c0; } .t-button.armed { background: linear-gradient(#ffb199, #ef6a4c); color: #200a06; border-color: #ffd9cc; }
 .t-button.chip.on { background: var(--gold); color: var(--ink); border-color: #fff0c0; }
.t-bar { width: 100%; display: flex; align-items: center; gap: 10px; flex: none; } .t-box.gap { width: var(--menu); } .t-title.say { flex: 1; text-align: center; font-size: 25px; line-height: 1.1; } .t-title.say small { display: block; font: 700 15px/1.3 -apple-system, system-ui, sans-serif; color: #ecd2a4; }
/* the pop-ups */
.t-sheet { width: min(640px, 94vw); background: linear-gradient(#5a3315, #2c180a); border: 2px solid var(--line); border-radius: 22px; padding: 18px 20px; gap: 12px; box-shadow: 0 16px 40px #000a; } .t-page { font-size: 17px; line-height: 1.4; } .t-page h3 { font-family: "Iowan Old Style", Palatino, Georgia, serif; font-size: 25px; color: var(--gold); margin: 0 0 4px; } .t-page h4 { font-size: 19px; color: var(--gold); margin: 10px 0 2px; } .t-page ul { margin: 6px 0; padding-left: 20px; } .t-page li { margin: 5px 0; } .t-sheet > .t-button.t-close { position: sticky; bottom: 0; flex: none; }
@media (max-width: 560px) { .t-sheet { padding: 12px 14px; gap: 8px; } .t-page { font-size: 15px; line-height: 1.32; } .t-page h3 { font-size: 21px; } .t-page h4 { margin-top: 6px; } .t-page ul { margin: 3px 0; padding-left: 17px; } .t-page li { margin: 3px 0; } }
/* a rival: beside their name and on the card about them */
.t-sheet.about { width: min(360px, calc(100% - 32px)); padding: 26px 24px 24px; align-items: center; gap: 8px; }  .t-portrait > .icon { display: grid; place-items: center; border-radius: 50%; background: radial-gradient(circle at 42% 34%, #fff7e2, #e3c48c); font-size: calc(var(--face) * .6); line-height: 1; }
/* the main menu */
.t-screen.front { padding-top: 0; justify-content: flex-start; gap: 8px; } .t-link.back { background: #2c180a; border-color: var(--line); }
.t-box.scene { position: relative; align-self: stretch; margin: 0 -12px; flex: 1 1 280px; min-height: 180px; overflow: hidden; } .t-art.cover { position: absolute; inset: 0; } .t-art.cover > svg { width: 100%; height: 100%; }
.t-title.logo { position: absolute; left: 0; right: 0; bottom: 4px; text-align: center; font-size: clamp(38px, 9vw, 78px); line-height: 1; color: #fff; -webkit-text-stroke: 9px #2a1608; paint-order: stroke fill; } .t-title.logo b { color: var(--gold); }
.t-text.tagline { font-size: 19px; font-weight: 700; text-align: center; } .t-text.label { font-size: 15px; font-weight: 700; color: #ecd2a4; margin-top: 3px; }

/* the campaign */ .t-button.t-level { font-size: 21px; background: #4a2214; } .t-button.t-level.next { border-color: var(--gold); background: #8a4a22; box-shadow: 0 0 0 3px #ffcf5c44; } .t-button.t-camp .t-pips { color: inherit; } .t-level-art > .face { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 46px; line-height: 1; background: #fff3d6; border-radius: 16px; } @media (min-width: 700px) and (min-height: 900px) { .t-level-art > .face { font-size: 74px; } }
/* a treasure */
.t-card.big, .t-card.next, .t-card.mini, .t-card.wild { position: relative; flex: none; width: var(--w); height: calc(var(--w) * 1.38); border-radius: calc(var(--w) * .09); border: calc(var(--w) * .02 + 1px) solid var(--d, #2b2140); background: linear-gradient(var(--e, #7b4fd6), var(--d, #2b2140)); display: flex; flex-direction: column; align-items: center; color: #fff; }
.t-card.big { --w: var(--lot, 210px); box-shadow: 0 10px 30px #0008; } .t-card.next { --w: var(--next, 104px); } .t-card.mini { --w: 32px; border-width: 1px; } .t-card.wild { background: linear-gradient(120deg, #c8402a, #1f86c0 40%, #6d7f8d 65%, #8a4cc9); }
.t-card .s-num { position: absolute; left: 8%; top: 3%; font-size: calc(var(--w) * .25); font-weight: 900; line-height: 1; } .t-card .s-sign { position: absolute; right: 8%; top: 5%; } .t-card .s-sign svg { width: calc(var(--w) * .17); height: calc(var(--w) * .17); }
.t-card .s-pic { margin-top: 33%; width: 82%; height: calc(var(--w) * .72); border-radius: calc(var(--w) * .06); background: #fff3d6; display: flex; align-items: center; justify-content: center; font-size: calc(var(--w) * .46); line-height: 1; } .t-card .s-name { font-size: calc(var(--w) * .105); font-weight: 800; margin-top: 3%; white-space: nowrap; } .t-card .s-note { font-size: calc(var(--w) * .085); font-weight: 700; }
.t-card.mini .s-pic, .t-card.mini .s-name, .t-card.mini .s-sign { display: none; } .t-card.mini .s-num { position: static; margin: auto; font-size: 19px; }
.t-text.hs-high { font-family: inherit; }
/* a collection */
.t-row.eras { gap: 4px; align-items: stretch; } .t-row.era { flex: 1; min-width: 0; align-items: center; justify-content: center; gap: 4px; background: var(--e); border-radius: 8px; padding: 3px 5px; min-height: 28px; } .t-row.era.none { opacity: .4; } .t-row.era.dropped { opacity: .55; } .t-row.era.dropped .vals { text-decoration: line-through; } .t-art.sg svg { width: 15px; height: 15px; display: block; }
.t-text.vals { font-size: 14px; font-weight: 800; white-space: nowrap; } .t-text.spare { font-size: 12px; opacity: .7; white-space: nowrap; } .t-text.total { min-width: 34px; font-size: 20px; font-weight: 900; color: var(--gold); text-align: center; align-self: center; }
.t-row.full .t-row.era { min-height: 38px; } .t-row.full .vals { font-size: 17px; } .t-row.full .sg svg { width: 20px; height: 20px; } .t-row.full .total { font-size: 27px; min-width: 46px; }
.t-button.pickera { background: var(--e); flex: 1 1 150px; } .t-button.pickera .sg svg { width: 26px; height: 26px; } .t-row.eras4 { flex-wrap: wrap; }
.t-screen.between { justify-content: center; } .t-row.ends { justify-content: center; } .t-screen.between .t-bar { margin-bottom: auto; } .t-title.big { font-size: 34px; text-align: center; } .t-col.ranks { width: min(760px, 100%); gap: 8px; } .t-screen.between > * { flex-shrink: 0; } .t-col.rankrow { container-type: inline-size; background: var(--panel); border: 2px solid transparent; border-radius: 14px; padding: 8px 12px; gap: 6px; } .t-col.rankrow.first { border-color: var(--gold); } .t-text.place { font-size: 22px; font-weight: 900; color: var(--gold); min-width: 24px; } .t-row.ends { gap: 10px; margin: 6px 0 auto; } .t-screen.between > .t-button.big { margin: 6px 0 auto; }
.t-text.tied { font-size: 14px; font-weight: 700; color: #ecd2a4; }
@container (max-width: 420px) { .t-text.spare { display: none; } .t-row.full .t-row.era { padding: 3px 2px; gap: 3px; } .t-row.full .vals { font-size: 15px; word-spacing: -.16em; } .t-row.full .sg svg { width: 16px; height: 16px; } .t-row.full .total { min-width: 40px; } }
@container (max-width: 330px) { .t-row.eras:not(.full) { flex-wrap: wrap; } .t-row.eras:not(.full) .t-row.era { flex: 1 1 38%; } .t-row.eras:not(.full) .t-text.total { margin: 0 auto; } }
@container (max-width: 150px) { .t-row.era { flex-direction: column; gap: 1px; } .t-text.vals { font-size: 13px; } }

.lotbk { display: flex; align-items: center; justify-content: center; text-align: center; padding: 6px; box-sizing: border-box; border: 3px solid #f0bd45; border-radius: inherit; background: #3a2412; box-shadow: inset 0 0 0 4px #3a2412, inset 0 0 0 5px #f0bd45; color: #f0bd45; font-size: calc(var(--next, 104px) * .13); font-weight: 900; line-height: 1.1; overflow: hidden; }
`;
