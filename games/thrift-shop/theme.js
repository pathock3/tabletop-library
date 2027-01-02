/* Thrift Shop: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const ThriftShopTheme = String.raw`
.t-root { --menu-fill: #0f3335; --menu-ink: #f6ecd8; --menu-line: #a9741a; }
.t-root { color: var(--text); font-family: var(--sans); background: radial-gradient(ellipse 100% 60% at 50% 0%, #2d8a85 0%, #17595a 45%, #0f2a2b 80%); }
/* headings and the like, as a page has them by itself */
.h1, .h2, .h3, .h4, .crown, .nm, .n, .secs, .v { font-weight: 700; } .h1, .h2, .h3, .crown, .t-page h3 { font-family: var(--serif); } .small { font-size: 13.33px; } .h2 { font-size: 24px; } .h3 { font-size: 18.72px; }
.t-page p, .t-page h3 { margin: 0; }
.t-root { --ink: #0f2a2b; --wine: #1c5558; --wine-d: #0f3a3c; --gold: #f2b63a; --gold-d: #a9741a; --paper: #f3e6c4; --paper-d: #d8c595; --steel: #2a2e38; --text: #f6ecd8; --dim: #c9b79a; --green: #5fb36b; --red: #e0585a; --sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif; --serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; }
.t-screen { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; gap: 10px; padding: max(10px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
.btn { min-height: 56px; padding: 0 22px; border-radius: 14px; font-size: 20px; font-weight: 800; background: linear-gradient(#ffffff22, #ffffff08), #1f6d70; border: 2px solid #ffffff3a; box-shadow: 0 5px 0 #0008; display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-align: center; }
.btn:active { transform: translateY(3px); box-shadow: 0 2px 0 #0008; }
.btn.gold { background: linear-gradient(#ffe6a0, #f2b63a 55%, #d19320); color: var(--ink); border: 0; box-shadow: 0 6px 0 #7a5410, 0 12px 22px #0008; font-size: 24px; min-height: 66px; }
.btn.gold:active { transform: translateY(5px); box-shadow: 0 1px 0 #7a5410; }
.btn.alt { background: #ffffff14; }
.btn.sm { min-height: 48px; font-size: 17px; padding: 0 16px; }
.btn[disabled] { opacity: .4; pointer-events: none; }
.chip { min-height: 48px; padding: 0 16px; border-radius: 24px; font-size: 17px; font-weight: 700; background: #ffffff14; border: 2px solid #ffffff30; display: inline-flex; align-items: center; justify-content: center; gap: 6px; text-align: center; }
.chip.on { background: linear-gradient(#ffe6a0, #f2b63a); color: var(--ink); border-color: #fff3; }
.choices { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; align-items: center; }
.libback { background: #12302fe6; border-color: var(--gold-d); }

.scroll { flex: 1; min-height: 0; width: min(760px, 100%); overflow-y: auto; -webkit-overflow-scrolling: touch; display: flex; flex-direction: column; gap: 12px; padding-bottom: 8px; touch-action: pan-y; }
.top { width: min(760px, 100%); display: flex; align-items: center; gap: 10px; min-height: 48px; }
.top .h2 { flex: 1; font-size: 26px; color: #fff1cc; }
.t-stage { display: flex; flex-direction: column; gap: 6px; padding: 8px 10px 8px; }
.t-stage > .topbar, .t-stage > .handwrap { flex: none; }
.rotate { position: absolute; left: 8px; right: 8px; top: 8px; z-index: 30; background: var(--gold); color: var(--ink); border-radius: 14px; padding: 8px 12px; font-weight: 800; font-size: 14px; display: flex; gap: 10px; align-items: center; justify-content: space-between; }
.topbar { height: 106px; display: flex; align-items: stretch; }
.corner { --menu: 76px; width: var(--menu); flex: none; gap: 6px; justify-content: center; } .t-root .corner > .t-menu-btn::after { inset: -14px -10px; }          /* (the table is drawn at one size and scaled to the screen, so the size of ☰ is a fixed one) */
.invitecard { flex: 1; border-radius: 14px; background: linear-gradient(170deg, #fff8e4, #ecdcae); color: var(--ink); border: 3px solid var(--gold-d); display: flex; flex-direction: column; justify-content: center; }
.invitecard .h2 { align-items: baseline; gap: 10px; }
.invitecard .h2 .small { font-family: var(--sans); font-weight: 800; text-transform: uppercase; color: #7a5410; }
.impchips { display: flex; gap: 4px; flex-wrap: wrap; }
.ichip { display: inline-flex; align-items: center; gap: 3px; font-size: 12px; font-weight: 900; padding: 1px 7px; border-radius: 10px; background: #0001; color: #7b6b3a; }
.ichip.on { background: var(--c); color: #fff; }
.ichip.minus { background: #fff; color: var(--c); outline: 2px solid var(--c); outline-offset: -2px; }
.timerbox { border-radius: 14px; background: #00000055; border: 2px solid #ffffff25; display: flex; align-items: center; justify-content: center; line-height: 1.05; flex: none; }
.timerbox .small { font-weight: 800; letter-spacing: 1px; color: var(--dim); text-transform: uppercase; }
.timerbox .secs { font-family: var(--serif); color: #fff1cc; font-variant-numeric: tabular-nums; }
.timerbox.low .secs { color: var(--red); animation: blink .5s infinite alternate; }
@keyframes blink { to { opacity: .45; } }
.board { border-radius: 14px; background: #00000055; border: 2px solid #ffffff25; padding: 4px 8px; display: grid; grid-template-columns: 1fr 1fr; gap: 0 10px; align-content: center; font-size: 13px; flex: none; }
.board .ln { display: flex; justify-content: space-between; gap: 4px; line-height: 1.35; }
.board .n { color: var(--gold); }
.board .me { color: #fff1cc; font-weight: 800; }
.mess { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(var(--cols, 15), 1fr); grid-template-rows: repeat(10, 1fr); gap: 2px; position: relative; touch-action: none; }
.tile { border-radius: 6px; position: relative; overflow: hidden; min-width: 0; min-height: 0; touch-action: none; }
.tile.empty { background: #00000030; border: 1px dashed #ffffff14; }
.tile.down .ic { content: "🧥"; position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 20px; opacity: .55; }
.tile.dbg { opacity: .8; }
.tile.flash { animation: flashring 1.1s; }
@keyframes flashring { 0% { box-shadow: 0 0 0 4px #fff, 0 0 14px 6px var(--gold); } 100% { box-shadow: 0 0 0 0 transparent; } }
.tile.landed { animation: landin .35s; }
@keyframes landin { from { transform: scale(1.5) rotate(-8deg); opacity: .3; } }
.handwrap { display: flex; gap: 8px; }
.handrow { flex: 1; display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; }
.hc { position: relative; border-radius: 12px; background: linear-gradient(170deg, #fff8e4, #ecdcae); color: var(--ink); border: 4px solid var(--t); min-width: 0; touch-action: none; box-shadow: 0 3px 0 #0006; }
.hc.t-before { box-shadow: -8px 0 0 -2px var(--gold); }
.hc.t-after { box-shadow: 8px 0 0 -2px var(--gold); }
.hc.played::after { content: "ON"; position: absolute; right: 6px; top: 4px; background: var(--ink); color: var(--gold); font-weight: 900; font-size: 11px; padding: 0 6px; border-radius: 8px; }
.hc .s-imps { flex: none; }
.im { display: flex; align-items: center; justify-content: space-between; gap: 2px; background: var(--c); color: #fff; border-radius: 8px; padding: 1px 6px; font-size: 17px; font-weight: 900; line-height: 1.3; }
.im .v.neg { color: #ffd0d0; background: #a3151d; border-radius: 5px; padding: 0 3px; }
.im .ic { font-size: 14px; }
.hc .nm { overflow-wrap: anywhere; }
.handside { width: 150px; flex: none; border-radius: 14px; background: #00000055; border: 2px solid #ffffff25; padding: 8px; display: flex; flex-direction: column; gap: 8px; justify-content: center; text-align: center; }
.handside .n { font-family: var(--serif); font-size: 26px; color: #fff1cc; }
.handside .small { color: var(--dim); font-size: 12px; font-weight: 700; }
.handside .btn { min-height: 52px; font-size: 18px; }
.t-toast { top: calc(50% - 82px * var(--s)); bottom: auto; width: max-content; max-width: 590px; transform: translateX(-50%) scale(var(--s)); transform-origin: 50% 0; background: var(--gold); color: var(--ink); border-radius: 22px; padding: 10px 20px; font-weight: 900; font-size: 20px; }
.invitepanel { position: absolute; inset: 0; z-index: 15; background: #0f2a2bf0; border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 20px; }
:is(.invitepanel, .keep) .h1 { color: #fff1cc; }
:is(.invitepanel, .keep) .story { font-style: italic; color: #f0e3c8; max-width: 760px; }
:is(.invitepanel, .keep) .pay { font-weight: 800; color: var(--gold); max-width: 760px; }
:is(.invitepanel, .keep) .impchips .ichip { font-size: 18px; padding: 3px 14px; }
.build { flex: 1; min-height: 0; display: flex; }
.build .handrow { flex: none; gap: 6px; }
.totals { border-radius: 12px; background: #00000055; padding: 8px; display: flex; flex-direction: column; gap: 5px; }
.totals .im { font-size: 18px; }
.totals .metric { font-size: 14px; color: var(--dim); text-align: center; }
.totals .metric b { color: var(--gold); font-size: 22px; }
.reveal { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; }
.rvrow { flex: 1; min-height: 0; display: flex; gap: 6px; }
.rv { flex: 1; min-width: 0; border-radius: 14px; background: #00000050; border: 2px solid #ffffff25; padding: 6px; display: flex; flex-direction: column; gap: 4px; animation: pop .5s backwards; }
.rv.me { border-color: var(--gold); }
.rv.win { background: linear-gradient(#f2b63a40, #00000050); border-color: var(--gold); box-shadow: 0 0 24px #f2b63a66; }
@keyframes pop { from { transform: translateY(40px) scale(.9); opacity: 0; } }
.rv .h4 { margin: 0; display: flex; justify-content: space-between; align-items: baseline; font-family: var(--serif); color: #fff1cc; }
.rv .h4 .em { color: var(--gold); }
.mini { padding: 2px 4px; flex: 1; min-height: 0; justify-content: center; }
.mini b { font-size: 11px; }
.rv .tot { display: flex; gap: 3px; flex-wrap: wrap; }
.rv .tot .ichip { font-size: 12px; background: var(--c); color: #fff; }
.rv .tot .ichip.zero { opacity: .35; }
.rv .fx { color: var(--gold); font-weight: 800; min-height: 14px; }
.rv .parts { color: #e6f3ee; }
.rv .parts .pts { color: var(--gold); font-weight: 900; }
.final { display: flex; flex-direction: column; gap: 6px; }
.row2 { display: flex; align-items: center; gap: 10px; background: #00000050; border-radius: 12px; padding: 8px 12px; border: 2px solid #ffffff25; }
.row2.win { border-color: var(--gold); background: #f2b63a33; }
.row2 b { width: 120px; font-family: var(--serif); font-size: 22px; color: #fff1cc; }
.row2 span { flex: 1; font-size: 15px; color: var(--dim); }
.row2 em { font-size: 32px; font-weight: 900; color: var(--gold); font-family: var(--serif); }
.dbgpanel { position: absolute; right: 168px; bottom: 206px; width: 330px; max-height: 190px; overflow: auto; z-index: 18; background: #000c; border-radius: 10px; padding: 6px 8px; font-size: 11px; line-height: 1.3; color: #ffd; pointer-events: none; }
.log { width: 100%; height: 320px; font-size: 13px; font-family: ui-monospace, Menlo, monospace; }
.t-ghost { --lift: 1.04; opacity: .92; box-shadow: 0 16px 24px #0009; }
.sheetwide { width: min(900px, 100%); }
@media (max-width: 520px) { .btn.gold { font-size: 21px; min-height: 60px; } }
.t-shade { background: #000a; align-items: flex-end; }
.sheet { width: min(760px, 100%); max-height: 94%; background: linear-gradient(#17595a, #0f3a3c); border: 2px solid var(--gold-d); border-bottom: 0; border-radius: 22px 22px 0 0; padding: 14px 14px max(14px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 10px; overflow-y: auto; touch-action: pan-y; -webkit-overflow-scrolling: touch; }
.sheet h3, .sheet .h3 { font-size: 24px; color: #fff1cc; }
.sheet.full { height: 92%; }
.howto h3 { margin-top: 6px; }
.howto p, .howto li { font-size: 17px; line-height: 1.4; color: #e6f3ee; }
.howto ul { margin: 4px 0; padding-left: 22px; }
.say { width: 100%; text-align: center; font-size: 17px; color: #fff1cc; background: #00000050; border-radius: 12px; padding: 7px 10px; line-height: 1.25; }
.hc .s-art { flex: 1; align-items: center; justify-content: center; }
.hc.picked { box-shadow: 0 0 0 4px #fff, 0 10px 0 #0006; }
.topbar { gap: 6px; }
.invitecard { padding: 4px 9px; gap: 1px; min-width: 0; }
.invitecard .h2 { font-size: 19px; line-height: 1.05; display: block; }
.invitecard .h2 .small { display: block; font-size: 10px; letter-spacing: 1.5px; }
.invitecard .pay { font-size: 12px; line-height: 1.12; font-weight: 700; }
.invitecard .ichip { font-size: 11px; padding: 0 6px; }
.timerbox { width: 118px; flex-direction: column; gap: 0; }
.timerbox .rd { font-size: 12px; font-weight: 800; color: var(--dim); letter-spacing: .5px; }
.timerbox .secs { font-size: 34px; }
.timerbox .small { font-size: 12px; text-align: center; }
.board { width: 190px; }
.tile.down { background: repeating-linear-gradient(45deg, #1d6f72, #1d6f72 5px, #2a8a8c 5px, #2a8a8c 10px); border: 2px solid #0a2a2b; box-shadow: inset 0 0 0 1px #ffffff30; border-radius: 7px; }
.tile.down.dbg { display: flex; align-items: center; justify-content: center; text-align: center; padding: 1px; }
.tile.down.dbg .nm { font-size: 9.5px; line-height: 1.05; color: #fff; position: relative; z-index: 1; text-shadow: 0 1px 2px #000; }
.tile.gone { animation: poof .36s forwards; }
@keyframes poof { 0% { transform: scale(1); } 40% { transform: scale(1.25) rotate(6deg); } 100% { transform: scale(.1); opacity: 0; } }
.invitepanel { gap: 10px; }
:is(.invitepanel, .keep) .two { display: flex; gap: 20px; width: 100%; max-width: 1040px; justify-content: center; }
:is(.invitepanel, .keep) .one { flex: 1; background: #ffffff10; border: 2px solid #ffffff25; border-radius: 16px; padding: 12px 16px; display: flex; flex-direction: column; gap: 6px; align-items: center; }
:is(.invitepanel, .keep) .one .small { letter-spacing: 2px; font-weight: 800; color: var(--gold); font-size: 13px; }
:is(.invitepanel, .keep) .h1 { font-size: 36px; }
:is(.invitepanel, .keep) .story { font-size: 18px; }
:is(.invitepanel, .keep) .pay { font-size: 18px; }
.build { gap: 8px; }
.build .hc { padding: 5px; }
.figwrap { position: relative; align-self: center; height: 100%; aspect-ratio: 240 / 340; flex: none; }
.figwrap svg { width: 100%; height: 100%; display: block; }
.zone { position: absolute; border-radius: 14px; border: 3px dashed #ffffff30; display: flex; align-items: flex-start; justify-content: flex-start; }
.zone .lab { margin: 3px 6px; font-size: 11px; font-weight: 800; letter-spacing: .5px; color: #fff; background: #0009; padding: 1px 7px; border-radius: 8px; }
.zone.target { border-color: var(--gold); background: #f2b63a33; }
.zone.bad { animation: shake .3s; border-color: var(--red); }
@keyframes shake { 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
.buildside { display: flex; flex-direction: column; gap: 8px; margin-left: auto; }
.rv .fig svg { width: 100%; height: auto; max-height: 300px; align-self: center; }
.rv .h4 { font-size: 16px; }
.rv .h4 .em { font-size: 22px; }
.rv .parts { font-size: 12px; line-height: 1.2; border-top: 1px solid #ffffff20; padding-top: 2px; }
.rv .parts .n { color: #fff1cc; display: block; font-size: 12.5px; }
.rv .fx { font-size: 12px; line-height: 1.2; }
/* (up to five shoppers: there is room to read why everybody got their Likes) */
.few .rv .parts { font-size: 13.5px; } .few .rv .parts .n { font-size: 14.5px; } .few .rv .fx { font-size: 13px; } .few .rv .tot .ichip { font-size: 13.5px; }
.few .rv .fig { flex: 0 1 300px; min-height: 0; } .few .rv .fig svg { height: 100%; }
.ichip.who { background: #0f2a2b; color: #fff1cc; }
.gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 10px; align-content: start; width: min(1180px, 100%); }
.gcell { background: #ffffff12; border: 2px solid #ffffff22; border-radius: 12px; padding: 6px; display: flex; flex-direction: column; gap: 2px; }
.gcell.bad { border-color: #ff6a6a; background: #ff6a6a22; }
.gcell .small { font-size: 11.5px; color: var(--dim); line-height: 1.2; }
.gcell .n { font-size: 14px; color: #fff1cc; }
.gart svg { width: 100%; height: auto; display: block; border-radius: 8px; max-height: 170px; }
.rules { width: min(1000px, 100%); }
.rrow { background: #ffffff10; border-radius: 10px; padding: 8px 10px; font-size: 14px; line-height: 1.3; }
.rrow .code { display: block; font-size: 11px; color: #9fe3c8; user-select: text; -webkit-user-select: text; word-break: break-all; }
.rrow .small { color: var(--gold); }
.shopfront { padding: 0 0 0; gap: 0; justify-content: flex-start; background: radial-gradient(ellipse 80% 50% at 50% 38%, #3aa6a0 0%, #17595a 55%, #0f2a2b 100%); overflow: hidden; }
.shopfront .t-link.libback { z-index: 8; }
.awning { width: 100%; height: clamp(54px, 9vh, 84px); flex: none; background: repeating-linear-gradient(90deg, #e0584f 0 36px, #fff6dc 36px 72px); position: relative; box-shadow: 0 6px 0 #0006; }
.awning::after { content: ""; position: absolute; left: 0; right: 0; bottom: -17px; height: 18px; background: radial-gradient(circle at 18px 0, transparent 17px, transparent 17px), repeating-linear-gradient(90deg, #e0584f 0 36px, #fff6dc 36px 72px); -webkit-mask: radial-gradient(circle at 18px 0, #000 17px, transparent 18px) 0 0 / 36px 18px repeat-x; mask: radial-gradient(circle at 18px 0, #000 17px, transparent 18px) 0 0 / 36px 18px repeat-x; }
.sign { position: relative; margin-top: 26px; width: min(560px, 90vw); padding: 14px 20px 12px; border-radius: 22px; background: linear-gradient(#1f6d70, #123f42); border: 5px solid #f2b63a; box-shadow: 0 8px 0 #0008, 0 0 40px #f2b63a55; text-align: center; flex: none; }
.sign .h1 { font-family: var(--serif); font-size: clamp(40px, 8.4vh, 78px); line-height: .92; letter-spacing: 4px; color: #fff1cc; text-shadow: 0 4px 0 #a9741a, 0 0 22px #f2b63a88; margin: 0; text-transform: uppercase; }
.sign .h1 .small { display: block; font-family: var(--sans); font-size: 13px; letter-spacing: 4px; color: #ffcf6a; text-shadow: none; margin-bottom: 4px; }
.slogan { font-size: clamp(14px, 2.4vh, 20px); font-weight: 800; letter-spacing: 1.5px; color: #bff0e8; margin-top: 6px; text-transform: uppercase; }
.bulbs { position: absolute; inset: -9px; display: flex; flex-wrap: wrap; justify-content: space-between; align-content: space-between; pointer-events: none; }
.bulb { width: 11px; height: 11px; border-radius: 50%; background: #ffe9a8; box-shadow: 0 0 10px 3px #ffd36a; animation: bulb 1.1s infinite alternate; animation-delay: var(--d); }
@keyframes bulb { to { opacity: .35; box-shadow: 0 0 3px 0 #ffd36a; } }
.open { position: absolute; right: -14px; top: -20px; transform: rotate(8deg); background: #e0584f; color: #fff; font-weight: 900; letter-spacing: 3px; font-size: 14px; padding: 4px 12px; border-radius: 8px; border: 3px solid #fff6dc; box-shadow: 0 0 14px #ff6a6a; animation: bulb 1.4s infinite alternate; }
.hero { position: relative; flex: 1; min-height: 130px; width: min(760px, 100%); display: flex; align-items: flex-end; justify-content: center; margin-top: 30px; padding-bottom: 4px; }
.fanwrap { position: absolute; left: 0; right: 0; bottom: 4%; height: 62%; display: flex; align-items: flex-end; justify-content: center; pointer-events: none; }
.fc { position: absolute; bottom: 0; height: 58%; aspect-ratio: .78; transform: translateX(calc(var(--x) * 5.6)) rotate(var(--r)); transform-origin: 50% 110%; filter: drop-shadow(0 6px 4px #0006); }
.fc .hc { height: 100%; width: 100%; pointer-events: none; animation: sway 4s ease-in-out infinite alternate; }
@keyframes sway { to { transform: rotate(2deg) translateY(-4px); } }
.shopper { position: relative; height: 98%; aspect-ratio: 240 / 340; max-height: 100%; z-index: 5; animation: bob 2.4s ease-in-out infinite; filter: drop-shadow(0 10px 6px #0007); }
.shopper svg { width: 100%; height: 100%; display: block; }
.bubble { position: absolute; right: -34px; top: 6%; background: #fff6dc; color: var(--ink); font-weight: 900; font-size: 13px; padding: 4px 10px; border-radius: 12px; border: 2px solid var(--ink); transform: rotate(8deg); white-space: nowrap; }
@keyframes bob { 50% { transform: translateY(-6px) rotate(-1deg); } }
.tags { display: flex; gap: 12px; align-items: flex-end; justify-content: center; flex-wrap: wrap; padding: 10px 14px 6px; width: min(760px, 100%); flex: none; position: relative; z-index: 6; } .tags.four { width: min(1000px, 100%); }          /* (with Continue in it, still one row on a sideways iPad) */
.tag { position: relative; min-height: 64px; min-width: 150px; padding: 8px 24px 8px 38px; background: linear-gradient(#fff6dc, #ecdcae); color: var(--ink); border: 3px solid #7a5410; border-radius: 6px 22px 22px 6px; font-size: 20px; font-weight: 900; box-shadow: 0 6px 0 #0008; display: flex; flex-direction: column; justify-content: center; text-align: left; clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 0); }
.t-row.asks { display: flex; gap: 12px; } @media (max-width: 520px) { .t-row.asks { flex: 1 1 100%; } }
.tag::before { content: ""; position: absolute; left: 10px; top: 50%; width: 14px; height: 14px; margin-top: -7px; border-radius: 50%; background: #17595a; border: 3px solid #7a5410; }
.tag b, .tag .w { font-family: var(--serif); }
.tag small { font-size: 12px; font-weight: 800; color: #7a5410; letter-spacing: .5px; }
.tag:active { transform: translateY(4px); box-shadow: 0 2px 0 #0008; }
.tag.go { min-width: 280px; min-height: 84px; font-size: 32px; background: linear-gradient(#ffe6a0, #f2b63a 60%, #d19320); border-color: #8a5f12; animation: wiggle 3.2s ease-in-out infinite; }
.tag.go small { font-size: 14px; }
.tag.go::before { background: #fff6dc; }
@keyframes wiggle { 0%, 88%, 100% { transform: rotate(0); } 92% { transform: rotate(-2.5deg); } 96% { transform: rotate(2.5deg); } }
.counter { width: 100%; flex: none; background: linear-gradient(#5c3a1e, #3a2412); border-top: 6px solid #2a180c; padding: 8px 0 max(8px, env(safe-area-inset-bottom)); position: relative; }
.mess-strip { display: flex; justify-content: center; gap: 4px; height: clamp(24px, 4.5vh, 40px); overflow: hidden; margin-bottom: 6px; }
.mess-strip .old { flex: 1; max-width: 46px; border-radius: 5px; background: repeating-linear-gradient(45deg, #1d6f72, #1d6f72 4px, #2a8a8c 4px, #2a8a8c 8px); border: 2px solid #0a2a2b; transform: rotate(calc((var(--i) * 37 % 9 - 4) * 1deg)) translateY(calc((var(--i) * 13 % 5) * 1px)); }

@media (max-width: 520px) { .tag { min-width: 0; flex: 1 1 130px; font-size: 17px; } .tag.go { flex-basis: 100%; } .fc { transform: translateX(calc(var(--x) * 2.7)) rotate(var(--r)); height: 50%; } }
@media (max-height: 640px) { .hero { display: none; } }
@media (min-aspect-ratio: 5/4) { .sign .h1 br { display: none; } .sign { width: min(780px, 90vw); } .sign .h1 { font-size: clamp(40px, 9vh, 70px); } .fc { transform: translateX(calc(var(--x) * 4.2)) rotate(var(--r)); height: 66%; } .fc .nm { font-size: 13px; } }
.figure-svg { overflow: visible; }
.hc { display: grid; grid-template-columns: 3.7em 1fr; grid-template-rows: auto minmax(0, 1fr) auto; grid-template-areas: "hd hd" "imps art" "pr pr"; gap: .3em .4em; font-size: 14px; padding: .35em .45em .4em; overflow: hidden; min-height: 0; }
.hc .s-hd { grid-area: hd; display: flex; align-items: baseline; gap: .4em; min-width: 0; }
.hc .ty { font-size: .72em; font-weight: 900; letter-spacing: .08em; text-transform: uppercase; color: #fff; background: var(--t); padding: .12em .55em; border-radius: 1em; flex: none; }
.hc .nm { font-size: 1em; line-height: 1.05; font-family: var(--serif); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.hc .s-imps { grid-area: imps; width: auto; display: flex; flex-direction: column; gap: .25em; justify-content: center; }
.hc .im { font-size: 1.15em; padding: .05em .35em; }
.hc .s-art { grid-area: art; min-height: 0; border-radius: .5em; overflow: hidden; background: #fff6dc; border: 2px solid #00000022; display: flex; }
.hc .s-art svg { width: 100%; height: 100%; display: block; }
.hc .s-ab { grid-area: ab; font-size: .95em; font-weight: 800; line-height: 1.18; color: #6a1f12; display: flex; align-items: center; background: #fff0c8; border-radius: .5em; padding: .3em .5em; }
.handwrap { height: 158px; }
.keep { position: absolute; inset: 0; padding: 12px 14px 16px; gap: 10px; display: flex; flex-direction: column; align-items: center; text-align: center; background: #0f2a2b; }
.keep .keeptop { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 14px; } .keep .two { flex: none; }
.keep .keephand { width: 100%; flex: 1; gap: 8px; } 
.handrow { min-height: 0; }
.fc .hc { font-size: 13px; flex-direction: initial; }
.fc .hc .nm { font-size: 1em; }
.hc.picked { transform: translateY(-6px); }
.tile.down.typed { background: repeating-linear-gradient(45deg, var(--tc), var(--tc) 5px, var(--tc2) 5px, var(--tc2) 10px); border-color: #0a2a2b; }
.tile.down.typed .ic { content: attr(data-ic); opacity: .95; font-size: 18px; text-shadow: 0 1px 2px #0008; }
.legend { display: flex; gap: 8px; align-items: center; justify-content: center; flex-wrap: wrap; }
.legend .back { background: var(--tc); color: #fff; border: 2px solid #0a2a2b; border-radius: 12px; padding: 2px 12px; font-weight: 800; font-size: 15px; text-shadow: 0 1px 2px #0008; }
.legend .small { color: var(--dim); font-size: 14px; }
.gbacks { display: inline-flex; gap: 4px; margin-left: 8px; }
.gback { width: 34px; height: 46px; display: inline-block; position: relative; }
.handrow.dense .hc { font-size: 11.5px; padding: .3em .35em .35em; }
.handrow.dense .hc .s-imps { font-size: 1em; }
.build .handrow { grid-template-columns: 1fr 1fr; width: 500px; }
.build .hc { font-size: 14px; }
/* the Changing Room Key: everybody's look, under your hand */
.handcol { flex: none; width: 500px; min-height: 0; display: flex; flex-direction: column; gap: 6px; } .handcol .handrow { flex: 1; }
.others { flex: none; height: 218px; display: flex; gap: 5px; } .other { flex: 1; min-width: 0; max-width: 165px; border-radius: 12px; background: #00000055; border: 2px solid #ffffff25; padding: 4px; display: flex; flex-direction: column; align-items: center; gap: 3px; }
.other .n { font-family: var(--serif); font-size: 15px; color: #fff1cc; } .other .fig { flex: 1; min-height: 0; } .other .fig svg { width: 100%; height: 100%; display: block; } .other .tot { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; width: 100%; } .other .ichip { background: var(--c); color: #fff; justify-content: center; padding: 1px 0; font-size: 11px; white-space: nowrap; }
.buildside { width: 240px; overflow-y: auto; touch-action: pan-y; }
.strip { display: flex; flex-direction: column; gap: 6px; background: #f2b63a22; border: 3px solid var(--gold); border-radius: 12px; padding: 6px; flex: none; }
.pick { display: flex; flex-direction: column; gap: 3px; }
.pick > .n { font-family: var(--serif); font-size: 17px; color: #fff1cc; }
.pick .small { color: var(--dim); font-size: 12px; }
.pick .chips { display: flex; gap: 4px; }
.pick .chip { min-height: 44px; min-width: 44px; padding: 0 8px; font-size: 18px; }
.pick .chip .w { font-size: 11px; font-weight: 800; }
.pick .chip.wide { flex: 1; flex-direction: column; gap: 0; min-height: 52px; }
.extras { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; flex: none; }
.zone.xz { position: static; min-height: 56px; flex-direction: column; justify-content: center; padding: 2px; }
.zone.xz .n { font-size: 12px; margin: 0 6px; line-height: 1.1; }
.zone.xz .lab { align-self: flex-start; }
.totals .fxl { color: var(--gold); font-size: 12px; text-align: left; }
.buildside .totals { min-height: 0; overflow: visible; flex: 1 0 auto; }
.swapnote { background: #00000066; border: 2px solid var(--gold); border-radius: 12px; padding: 6px 10px; display: flex; flex-direction: column; gap: 2px; flex: none; }
.swapnote .n { font-size: 18px; }
.swapnote .small { font-size: 13px; color: #e6f3ee; }
.flips { display: flex; flex-direction: column; gap: 4px; background: #00000050; border-radius: 12px; padding: 6px 10px; font-size: 14px; }
.flip { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.flip .small { color: var(--dim); }
.mini { display: inline-flex; flex-direction: column; align-items: center; width: 54px; font-size: 9px; line-height: 1; text-align: center; border: 2px solid #ffffff40; border-radius: 6px; background: #fff6dc; color: var(--ink); }
.flip .mini { flex: none; width: 70px; }
.mini.hit { border-color: var(--gold); box-shadow: 0 0 0 2px var(--gold); }
.mini .mt { width: 100%; height: 40px; display: block; }
.mini .mt svg { width: 100%; height: 100%; display: block; }
.mini .i { font-weight: 800; padding: 1px; }
.build { overflow: hidden; }
.build .handrow { grid-template-rows: repeat(4, minmax(0, 1fr)); min-height: 0; overflow: hidden; }
/* room inside the hand's edge for a picked card, which stands a little higher in a white ring; the cards themselves stay where they were */
.build .handrow { width: 510px; padding: 6px 5px 4px; margin: -6px -5px -4px; }
.build { padding-top: 6px; margin-top: -6px; } .build .hc.picked { transform: translateY(-2px); }
.build .hc { min-height: 0; overflow: hidden; }
.hc.acc { grid-template-columns: 1fr 3.4em; grid-template-rows: auto minmax(0, 1fr); grid-template-areas: "hd art" "ab ab"; }
.hc.acc .s-art { border: 0; background: transparent; align-self: start; height: 3.4em; }
.hc.acc .s-ab { align-items: flex-start; }
.handrow.dense .hc.acc .nm { -webkit-line-clamp: 2; }
/* (in the thrift's narrow cards the name has a line of its own under the type, or the picture would leave it no room) */
.handwrap .hc.acc { grid-template-columns: minmax(0, 1fr) 2.9em; } .handwrap .hc.acc .s-hd { flex-direction: column; align-items: flex-start; gap: .15em; } .handwrap .hc.acc .s-art { height: 2.9em; } .handwrap .hc.acc .nm { font-size: .95em; } .handwrap .hc.acc .s-ab { font-size: .92em; } .handwrap .hc.long { gap: .1em .4em; } .handwrap .hc.long .s-ab { font-size: .76em; line-height: 1.07; padding: .1em .4em; } .handwrap .dense .hc.long .s-ab { font-size: .86em; }
.build .hc.acc .s-art { height: 4.6em; }
.build .hc.acc { grid-template-columns: 1fr 4.6em; }
.pick .chip:not(.wide) .w { display: none; }
.pick .chip:not(.wide) { padding: 0; }
.pick .chips { flex-wrap: nowrap; }
.pick .chip:not(.wide) { min-width: 0; flex: 1 1 0; font-size: 18px; }
.strip { box-sizing: border-box; }
/* the parts of the table that the old page wrote by hand */
.middle { position: relative; flex: 1; min-height: 0; display: flex; }
.tile .ic { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.keep { --menu: 64px/* (☰ in a row of this height) */; } .keep .s-imps { flex-flow: row; justify-content: center; }
.keep .hc { font-size: 17px; padding: .4em; grid-template-columns: minmax(0, 1fr); grid-template-rows: 3.9em minmax(0, 1fr) auto; grid-template-areas: "hd" "art" "imps"; gap: .4em; }
.keep .hc .s-hd { flex-direction: column; align-items: center; } .keep .hc .im { font-size: 1.2em; }
.keep .hc.acc { grid-template-columns: minmax(0, 1fr); grid-template-rows: 3.9em minmax(0, 1fr) auto; grid-template-areas: "hd" "art" "ab"; } .keep .hc.acc .s-art { height: auto; align-self: stretch; } .keep .hc.acc .s-ab { font-size: 15px; min-height: 8em; } .keep .hc.long .s-ab { font-size: 12.5px; }
.hc.long .s-ab { font-size: .88em; } .s-art > .t-art, .fig, .figwrap > .t-art, .shopper > .t-art { width: 100%; height: 100%; } .rv > .fig { height: auto; }
.over { font-size: 13.33px; letter-spacing: 2px; font-weight: 800; color: var(--dim); } :is(.invitepanel, .keep) .say { width: auto; padding: 8px 18px; } .start { min-width: 300px; }
.buildside .ok { min-height: 64px; flex: none; } .reveal > .say { font-size: 18px; } .next { align-self: center; min-width: 320px; }
.reveal.end { padding-top: 10px; } .crown { text-align: center; font-size: 40px; color: #fff1cc; } .last { margin-top: auto; } .tight { gap: 6px; }
.im .ic, .im .v, .pts, .rrow .small, .flip .em { display: inline; } .flip .em { font-style: italic; }
.top .count { flex: none; color: var(--gold); font-weight: 800; } .top .count.bad { color: #ff8a8a; } .rotate .btn { min-height: 40px; }
.im .v, .ln.me .n { font-weight: 900; } .row2 em { font-style: normal; } .flip .small { font-size: 11.67px; }
.log { border-radius: 12px; border: 2px solid #ffffff30; background: #00000050; color: var(--text); padding: 10px 12px; }
.sheet .btn.armed { background: linear-gradient(#ffe6a0, #f2b63a 55%, #d19320); color: var(--ink); border: 0; box-shadow: 0 6px 0 #7a5410, 0 12px 22px #0008; font-size: 24px; min-height: 66px; }
.rrow .small { font-size: 11.67px; } .rrow .code { font-family: monospace; }
.howto h3:first-child { font-size: 28px; }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
@media (min-width: 700px) { .t-shade { align-items: center; } .t-sheet { border-radius: 24px; } }
`;
