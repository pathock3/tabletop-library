/* Zombie Force 2: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const ZombieTheme = String.raw`
.t-root { --menu-fill: #35513c; --menu-ink: #f0f6ea; --menu-line: #5f7d57; }
.t-root { --gold: #ffd45e; --red: #cf2f3b; --ink: #131a14; --line: #5f7d57; color: #f0f6ea; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Rounded", system-ui, "Segoe UI", Roboto, sans-serif; background: linear-gradient(#22352a, #131a14 75%); }
.t-screen { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: max(8px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
.t-button { color: #f0f6ea; background: #35513c; border: 2px solid var(--line); flex-direction: column; } .t-button small { font-size: 14px; font-weight: 600; opacity: .9; }
.t-button:active { transform: translateY(2px); } .t-button.go { background: linear-gradient(#ffe48f, #f7be3a); color: var(--ink); border-color: #fff0b8; } .t-button.armed { background: linear-gradient(#ffb199, #ef6a4c); color: #200a06; border-color: #ffd9cc; } .t-button.off { opacity: .45; }
 .t-button.chip.on { background: var(--gold); color: var(--ink); border-color: #fff0b8; } .t-button.xred { background: #9d2230; border-color: #f0808a; } .t-button.xblack { background: #22262d; border-color: #9aa3b0; }
.t-row { display: flex; gap: 8px; align-items: center; justify-content: center; } .t-col { display: flex; flex-direction: column; } .t-choice { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
/* the pop-ups */
.t-sheet { box-sizing: border-box; width: min(720px, 94vw); background: #1b2a20; border: 3px solid #5f7d57; border-radius: 22px; padding: 18px; gap: 12px; box-shadow: 0 12px 40px #000a; } .t-page { font-size: 18px; line-height: 1.4; } .t-page ul { padding-left: 22px; } .t-button:disabled { opacity: .45; } .t-button.deck:disabled { opacity: 1; }
.t-toast { background: #131a14; color: #f0f6ea; border: 2px solid var(--gold); border-radius: 14px; padding: 10px 18px; font-size: 18px; font-weight: 800; white-space: nowrap; }
/* the main menu */
.t-screen.front { padding-top: 0; justify-content: flex-start; } 
.t-box.scene { position: relative; align-self: stretch; margin: 0 -12px; flex: 1 1 240px; min-height: 190px; overflow: hidden; } .t-art.invasion { position: absolute; inset: 0; } .t-art.invasion > svg { width: 100%; height: 100%; }
.t-title.logo { position: absolute; left: 0; right: 0; top: max(8%, calc(max(10px, env(safe-area-inset-top)) + 48px)); text-align: center; font-size: clamp(36px, 9vw, 76px); font-weight: 900; line-height: 1; color: #b9ef7f; -webkit-text-stroke: 9px #131a14; paint-order: stroke fill; } .t-title.logo b { color: #ff5a4d; } .t-title.logo small { display: block; margin-top: 6px; font-size: .42em; color: #fff; -webkit-text-stroke-width: 6px; }
.t-text.tagline { font-size: 20px; font-weight: 700; text-align: center; } .t-text.small { font-size: 16px; color: #b9d3ad; margin-top: -8px; }

/* the campaign */ .t-button.t-level { font-size: 21px; background: #2a4131; } .t-button.t-level.next { border-color: var(--gold); background: #3d6347; box-shadow: 0 0 0 3px #ffd45e44; }
.t-head .t-button { flex-direction: row; }
/* a rival's face, on the corner of their base */ .t-button.t-who.who-is { --face: 38px; position: absolute; left: -9px; top: -11px; min-width: 0; min-height: 0; padding: 0; background: none; border: 0; }
/* cards */
.t-playing { filter: drop-shadow(0 1px 1.5px #000a); } .t-playing.held { --card: 92px; } .t-playing.held.can { touch-action: none; box-shadow: 0 0 0 3px #ffd45e88; } .t-playing.held.t-lift { opacity: .3; } .t-playing.held.sel { box-shadow: 0 0 0 5px var(--gold); transform: translateY(-8px); } .t-playing.leader { --card: 44px; } .t-playing.prize { --card: 88px; } .t-playing.mini { --card: 46px; }
/* the table */
.t-bar { width: 100%; display: flex; align-items: center; gap: 10px; flex: none; } .t-button.heap { min-height: 52px; font-size: 17px; padding: 5px 12px; }
.t-title.say { flex: 1; text-align: center; font-size: clamp(21px, 4vw, 30px); font-weight: 900; line-height: 1.1; } .t-title.say small { display: block; font-size: 15px; font-weight: 700; color: #b9d3ad; }
.t-box.field { position: relative; flex: none; } .field > * { position: absolute; }
.t-col.base { box-sizing: border-box; padding: 5px 7px; gap: 4px; align-items: center; justify-content: center; background: #1b2a20; border: 3px solid #5f7d57; border-radius: 16px; box-shadow: 0 4px 10px #0007; } .t-col.base.own { background: #2f4c38; } .t-col.base.turn { border-color: var(--c); box-shadow: 0 0 16px var(--c); } .t-col.base.out { opacity: .6; }
.t-text.name { font-size: 18px; line-height: 1.1; white-space: nowrap; border-bottom: 4px solid var(--c); } .t-row.leaders { gap: 4px; width: 100%; justify-content: center; } .n2 .t-row.leaders { justify-content: space-between; padding: 0 30px; box-sizing: border-box; } .t-col.mid { align-items: center; min-width: 52px; } .t-text.got { font-size: 24px; line-height: 1.1; } .t-text.cap { font-size: 12px; font-weight: 700; } .t-text.stars { font-size: 15px; color: var(--gold); }
.t-box.leader { width: 44px; aspect-ratio: 63 / 88; border: 2px dashed #ffffff66; border-radius: 6px; display: grid; place-items: center; box-sizing: border-box; } .t-text.gone { font-size: 12px; opacity: .85; }
.t-box.track { display: flex; align-items: center; justify-content: space-between; box-sizing: border-box; border-radius: 8px; border: 2px solid transparent; } .t-box.track.red { background: #7d2029; } .t-box.track.black { background: #39414c; } .t-box.track.mine { border-color: #ffffffb0; } .t-box.track.just { border-color: #ffd45eb0; } .t-box.track.go { border-color: var(--gold); box-shadow: 0 0 0 3px var(--gold), 0 0 22px #ffd45e; }
.t-box.track.built { background: repeating-linear-gradient(90deg, #a5733f 0 17px, #5b3a1c 17px 20px); border-color: #3b2511; } .t-box.track.built.red { box-shadow: 0 0 0 3px #cf2f3b; } .t-box.track.built.black { box-shadow: 0 0 0 3px #12151a; }
.field .t-row.who { flex-direction: column; gap: 2px; width: 17px; } .t-token.dot { width: 13px; height: 13px; border-radius: 50%; background: var(--c); display: block; border: 1.5px solid #131a14; box-sizing: border-box; } .t-text.tip { width: 17px; text-align: center; font-size: 30px; font-weight: 900; line-height: .5; padding-bottom: 6px; box-sizing: border-box; } .built .t-text.tip { text-shadow: 0 0 4px #000; }
.t-playing.on { pointer-events: none; }
.t-box.track.t-over { box-shadow: 0 0 0 5px var(--gold), 0 0 30px #ffd45e; } .t-playing.t-ghost { transform-origin: 50% 50%; } .t-playing.on.new { box-shadow: 0 0 0 3px var(--gold); }
.t-col.dock { flex: none; width: 100%; gap: 8px; align-items: center; } .t-text.hint { font-size: 18px; font-weight: 700; text-align: center; min-height: 1.3em; } .t-row.cards { gap: 10px; min-width: 296px; min-height: 134px; }
.t-row.decks { transform: translate(-50%, -50%); gap: 16px; } .t-button.deck { background: none; border: 0; padding: 0; min-height: 0; border-radius: 12px; } .t-button.deck.can .t-playing { box-shadow: 0 0 0 4px var(--gold); } .t-button.deck.off { opacity: 1; } .t-text.left { font-size: 15px; font-weight: 700; margin-top: 6px; color: #f0f6ea; }
.t-row.deeds { min-height: 60px; flex-wrap: wrap; } .t-title.won { font-size: clamp(26px, 5vw, 38px); font-weight: 900; color: var(--gold); text-align: center; }
.t-row.heaprow { flex-wrap: wrap; justify-content: flex-start; gap: 6px; } .t-col.heapcol { gap: 6px; }
/* the end of a match */
.t-box.ending { inset: -4px; z-index: 5; display: flex; flex-direction: column; border-radius: 18px; background: #131a14; padding: 14px; box-sizing: border-box; overflow: auto; animation: zf-end .5s var(--wait) backwards; } .ending > .t-podium { flex: 1; } @keyframes zf-end { from { opacity: 0; } }
.t-podium p b, .t-podium .win p b { font-size: 26px; color: var(--gold); letter-spacing: 2px; } .t-podium .win p b { color: #fff; } .t-col.prizebox { align-items: center; gap: 4px; } .t-text.whose { font-size: 14px; font-weight: 800; padding: 1px 9px; border-radius: 9px; background: var(--c); color: #131a14; }
@media (orientation: landscape) and (min-width: 700px) and (min-height: 501px) {
  .t-screen.play { display: grid; grid-template-columns: minmax(0, 1fr) 340px; grid-template-rows: auto minmax(0, 1fr); column-gap: 16px; align-items: center; } .play > .t-bar { grid-column: 1 / 3; } .t-row.cards { min-width: 0; min-height: 90px; gap: 6px; } .t-playing.held { --card: 84px; } .t-playing.prize { --card: 76px; }
  .t-text.hint { min-height: 4.6em; font-size: 20px; display: grid; align-items: end; } .t-row.deeds { min-height: 200px; align-items: flex-start; align-content: flex-start; } 
  .t-screen.front:not(.t-paged) { display: grid; grid-template-columns: 1fr 1fr; column-gap: 24px; align-content: stretch; justify-items: center; align-items: center; } .front .t-box.scene { grid-column: 1; grid-row: 1 / span 4; align-self: stretch; justify-self: stretch; margin: 0 0 -10px -12px; min-height: 560px; } .front .t-text.tagline { padding-top: 14px; } .front .t-title.logo { font-size: 5vw; }
}
@media (orientation: landscape) { .front .t-title.logo { top: max(8%, calc(max(8px, env(safe-area-inset-top)) + var(--menu) + 14px)); } }
@media (max-width: 560px), (max-height: 500px) { .t-title.logo { top: max(8%, calc(max(10px, env(safe-area-inset-top)) + 56px)); } }          /* (a phone: the name stands under ‹ Library) */
@media (max-width: 560px), (max-height: 500px) {
  .t-button.t-who.who-is { --face: 25px; left: -6px; top: -7px; } .t-screen.play { gap: 5px; } .t-col.base { padding: 3px; gap: 2px; border-radius: 11px; border-width: 2px; } .t-text.name { font-size: 14px; border-width: 3px; } .t-row.leaders { gap: 2px; } .n2 .t-row.leaders { padding: 0 22px; } .t-playing.leader { --card: 28px; } .t-playing.prize { --card: 44px; } .t-podium > * { padding: 8px 10px; } .t-podium .t-held { gap: 5px; } .t-podium p b, .t-podium .win p b { font-size: 19px; } .t-podium b { font-size: 19px; } .t-podium > .win b { font-size: 24px; } .t-podium { gap: 7px; } .t-box.ending { padding: 6px; } .t-text.whose { font-size: 12px; } .t-box.leader { width: 28px; } .t-col.mid { min-width: 22px; } .t-text.got { font-size: 16px; } .t-text.cap { font-size: 8px; display: none; } .t-text.stars { font-size: 8px; } .t-text.gone { font-size: 9px; }
  .field .t-row.who { width: 10px; gap: 1px; } .t-token.dot { width: 8px; height: 8px; border-width: 1px; } .t-text.tip { width: 10px; font-size: 18px; }
  .t-row.cards { min-width: 0; min-height: 88px; gap: 5px; } .t-row.decks { gap: 9px; } .t-playing.held { --card: 72px; } .t-text.hint { font-size: 15px; min-height: 2.5em; } .t-row.deeds { gap: 5px; min-height: 52px; }  .t-row.deeds small { font-size: 12px; } .t-text.left { margin-top: 3px; }
}
/* an upright phone: up to four things to do with a card, side by side */
@media (max-width: 560px) and (orientation: portrait) { .t-row.deeds { flex-wrap: nowrap; width: 100%; } .t-row.deeds .t-button { flex: 0 1 auto; } .t-row.deeds small { font-size: 11px; line-height: 1.05; } .t-row.deeds { align-items: stretch; min-height: 62px; } }
/* a phone on its side: the table on the left, as high as the screen, and everything else in a column beside it */
@media (max-height: 500px) and (orientation: landscape) {
  .t-screen.play { display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); column-gap: 14px; align-items: center; padding-top: 8px; padding-bottom: 8px; } .play > .t-box.field { grid-row: 1 / 3; grid-column: 1; } .play > .t-bar { grid-column: 2; gap: 6px; } .play > .t-bar .t-title.say { font-size: 17px; } .play > .t-bar .t-title.say small { font-size: 12px; } .t-button.heap { min-height: 46px; } .t-button.heap { font-size: 14px; padding: 4px 8px; }
  .t-screen.front:not(.t-paged) { display: grid; grid-template-columns: 1fr 1fr; column-gap: 16px; row-gap: 4px; align-content: center; justify-items: center; align-items: center; padding-bottom: 4px; } .front .t-box.scene { grid-column: 1; grid-row: 1 / span 4; align-self: stretch; justify-self: stretch; margin: 0 0 -4px -12px; min-height: 0; } .front .t-title.logo { font-size: 5vw; } .front .t-text.tagline { font-size: 14px; padding-top: 6px; } .front .t-text.small { display: none; }
  .front .t-stack { gap: 6px; width: 100%; }  
  .t-row.deeds { min-height: 104px; align-content: flex-start; } .t-row.cards { min-height: 100px; }
}
`;
