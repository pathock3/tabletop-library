/* Pokémon Roll!: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const PokemonRollTheme = String.raw`
/* the table: Patrick's wood under everything, and the type */
.t-root { color: #fff; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; --ink: #14110f; --gold: #ffd23f; background-attachment:fixed;background-color:#8c5d31;background-image:url("data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='380' height='380'%3E%3Cfilter id='w' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.05 0.0035' numOctaves='5' seed='11' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .22  0 0 0 0 .10  0 0 0 0 .03  0 0 0 1.5 -.32'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url%28%23w%29'/%3E%3C/svg%3E");background-size:380px 380px }
.app { position: absolute; inset: 0; padding: env(safe-area-inset-top) 0 0; display: flex; flex-direction: column; } .t-art { display: contents; }
/* words inside a line */
.sm, .b, .ic, .gm, .ag, .orw, .hpn, .rollhint, .phl, .nb, .pb, .no, .words, .ital, .chev, .kw { display: inline; } .b { font-weight: bolder; } .sm, .no { font-size: smaller; } .h2 { font-weight: 700; } .ital { font-style: italic; }
.t-root { --ink:#14110f;--navy:#0e1a33;--panel:#17264a;--gold:#ffd23f;--red:#e5383b;--green:#2fa35b;--blue:#2a6fdb;--card:#fffdf4; }
.btn { min-height:56px;padding:10px 26px;border-radius:16px;font-weight:900;font-size:22px;background:linear-gradient(#ffe066,#ffb703);color:#3a2600;border:3px solid #14110f;box-shadow:0 5px 0 #14110f;letter-spacing:.02em; }
.btn:active { transform:translateY(3px);box-shadow:0 2px 0 #14110f; }
.btn.big { min-height:72px;font-size:28px;padding:12px 40px; }
.btn.alt { background:linear-gradient(#7fb2ff,#3d7be0);color:#06214d; }
.btn.red { background:linear-gradient(#ff7b7e,#e5383b);color:#fff; }
.btn.ghost { background:#ffffff18;color:#fff;border-color:#ffffff55;box-shadow:none;font-size:18px;min-height:48px; }
.btn[disabled] { opacity:.4;pointer-events:none; }
.top { display:flex; align-items:center; gap:10px; padding:4px 10px; min-height:60px; }
.top { position:relative; }
.top .t { position:absolute;left:64px;right:64px;pointer-events:none;font-weight:900;font-size:18px;text-align:center;letter-spacing:.04em; }
.ib { width:44px;height:44px;border-radius:12px;background:#ffffff20;border:2px solid #ffffff44;font-size:22px;display:grid;place-items:center; }
.chip { display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:20px;background:#ffffff1c;border:2px solid #ffffff33;font-weight:800;font-size:17px; }
.chip.on { background:var(--gold);color:#3a2600;border-color:#14110f; }
.scr { flex:1;min-height:0;display:flex;flex-direction:column; }
.center { display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:18px;flex:1;padding:64px 16px 16px;min-height:0; }
.logo { font:900 64px/0.95 Georgia,'Trebuchet MS',serif;letter-spacing:.02em;color:var(--gold);text-shadow:0 5px 0 #14110f,0 0 30px #ffd23f66,3px 3px 0 #14110f,-3px 3px 0 #14110f,3px -3px 0 #14110f,-3px -3px 0 #14110f; }
.logo .small { display:block;font-size:30px;color:#fff;letter-spacing:.3em;margin-bottom:8px; }
.sprites { display:flex;gap:6px;justify-content:center;flex-wrap:wrap; }
.sprites img, .pix > img { image-rendering:pixelated; }
.menu { display:flex;flex-direction:column;gap:14px;width:min(420px,86vw); }
.foot { font-size:14px;opacity:.65;padding:10px;text-align:center; }
.card { --cw:190px; --ink:#14110f; width:var(--cw); flex:none; position:relative; color:var(--ink); background:var(--bg); border:calc(var(--cw)*.022 + 1px) solid var(--ink); border-radius:calc(var(--cw)*.07); overflow:hidden; box-shadow:0 5px 12px #0008; display:flex; flex-direction:column; transition:transform .15s,filter .3s,opacity .3s; text-align:left; }
.card.zero > :not(.nett):not(.told) { filter:saturate(.55) brightness(.9); } .card.zero { outline:3px solid #e5383b88;outline-offset:-2px; }
.card.foe { --ink:#2a0e0e; }
.card { height:calc(var(--cw)*1.4); min-height:0; }
.card.rows { height:calc(var(--cw)*1.58); }
.card .art { flex:none; border:max(1px,calc(var(--cw)*.011)) solid var(--ink); background:radial-gradient(circle at 50% 40%,#fff9,var(--c) 78%); place-items:center; overflow:hidden; }
.card .art img { image-rendering:pixelated; filter:drop-shadow(0 3px 0 #0003); }
.card .lv { font-weight:800;font-size:calc(var(--cw)*.064);color:#000b;white-space:nowrap; }
.card .hpc { align-self:flex-start;background:#e23a3a;border:max(1px,calc(var(--cw)*.011)) solid var(--ink);border-radius:99px;color:#fff;font-weight:900;font-size:calc(var(--cw)*.105);padding:0 calc(var(--cw)*.04);display:inline-flex;align-items:baseline;gap:calc(var(--cw)*.01);line-height:1.15;box-shadow:inset 0 -3px 0 #0003; }
.card .hpc.mid { background:#f08a00; }
.card .hpc.lo { background:#a4001b; }
.card .hpc .sm { font-size:.62em;font-weight:800;opacity:.9; }
.card .ab { flex:none; --fk:var(--k,1); background:#fffc; border:max(1px,calc(var(--cw)*.011)) solid var(--ink); font-weight:700; line-height:1.12; min-height:calc(var(--cw)*.17*var(--k,1)); display:flex; align-items:center; }
.card .faces { display:grid; grid-auto-rows:minmax(min-content,1fr); flex:1; min-height:0; }
.card .f { overflow:hidden; display:flex; align-items:center; background:#fffd; border:max(1px,calc(var(--cw)*.011)) solid var(--ink); font-weight:800; min-height:0; line-height:1.05; }
.card .f .mt { flex:1;min-width:0; }
.card .f .sm { font-size:.78em;opacity:.85;font-weight:700; }
.card .f.hot { background:#ffe46b;box-shadow:0 0 0 2px #fff,0 0 10px #ffd000;z-index:1; }
.card .f.pick { outline:max(1px,calc(var(--cw)*.014)) dashed #ffb703;outline-offset:-1px;background:#fff7cf;animation:pulse2 1s infinite; }
.card .f.blank { opacity:.45; }
.mB { color:#1457b8; }
.mD { color:#6b6b6b; }
.card .sp { margin:calc(var(--cw)*.025) calc(var(--cw)*.04) 0;padding:0 calc(var(--cw)*.03);border-radius:calc(var(--cw)*.035);background:var(--ink);color:#ffe46b;font-weight:800;font-size:calc(var(--cw)*.07*var(--k,1));display:flex;gap:6px;align-items:center;min-height:calc(var(--cw)*.1*var(--k,1));line-height:1.05; }
.card .sp.hot { box-shadow:0 0 0 2px #fff,0 0 12px #ffd000; }
.card .dbadge { position:absolute; right:calc(var(--cw)*.015); bottom:calc(var(--cw)*.015); z-index:3; min-width:calc(var(--cw)*.2); height:calc(var(--cw)*.2); padding:0 calc(var(--cw)*.03); border-radius:calc(var(--cw)*.04); color:var(--ink); border:max(1px,calc(var(--cw)*.016)) solid var(--ink); display:grid; place-items:center; font-weight:900; font-size:calc(var(--cw)*.14); box-shadow:0 3px 0 #0006; }
.card .dbadge { background:#fff;touch-action:none;cursor:grab; }
.card .dbadge.iced { background:linear-gradient(135deg,#f2fcff,#8fdcff 55%,#4fb9ec);border-color:#0b4a7a;color:#0b3a60;cursor:default;box-shadow:0 0 0 max(2px,calc(var(--cw)*.018)) #d9f5ff,0 0 calc(var(--cw)*.09) #4fc3f7; } .dbadge .frost { position:absolute;left:calc(var(--cw)*-.085);top:calc(var(--cw)*-.085);width:calc(var(--cw)*.13);height:calc(var(--cw)*.13);border-radius:50%;background:#0b4a7a;color:#fff;display:grid;place-items:center;font-size:calc(var(--cw)*.1);line-height:1; } .die.iced { filter:drop-shadow(0 0 5px #4fc3f7); }
.card .dbadge.t-lift { opacity:.25; }
.card .dbadge.land { animation:land .4s cubic-bezier(.3,1.6,.5,1); }
@keyframes land { from{transform:translateY(-44px) rotate(-60deg) scale(1.6);opacity:0}to{transform:none;opacity:1} }
.card.t-over { transform:translateY(-6px);box-shadow:0 0 0 4px #7dff9c,0 8px 18px #000a; }
.die[data-piece] { touch-action:none; }
.die.t-lift { opacity:.35; }
.die.ghost { position:fixed;z-index:200;pointer-events:none;margin:0;transform:scale(1.2) rotate(8deg);box-shadow:0 14px 0 #0005;transition:none; }
.card .mark { position:absolute;inset:0;display:grid;place-items:center;font-size:calc(var(--cw)*.2);background:#000a;color:#fff;z-index:2;font-weight:900;text-align:center; }
.card.shiny .art::after { content:''; position:absolute; inset:0; background:linear-gradient(115deg,transparent 35%,#fff9 50%,transparent 65%); animation:glint 2.6s linear infinite; pointer-events:none; }
@keyframes glint { from{background-position:150% 0}to{background-position:-100% 0} }
.star { position:absolute;color:#fff6a8;text-shadow:0 0 6px #ffd23f,0 0 12px #ffb703;animation:tw 1.6s ease-in-out infinite;pointer-events:none; }
@keyframes tw { 0%,100%{opacity:.2;transform:scale(.5) rotate(0)}50%{opacity:1;transform:scale(1.1) rotate(25deg)} }
.card.ko { opacity:.4;filter:grayscale(1); }
.card.sel { transform:translateY(-8px);box-shadow:0 0 0 4px var(--gold),0 8px 18px #000a; }
.card.act { animation:lunge .5s; }
@keyframes lunge { 40%{transform:translateY(-16px) scale(1.05)} }
@keyframes shake { 20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)} }
.card.burst::before { content:'✨';position:absolute;inset:0;z-index:5;display:grid;place-items:center;font-size:calc(var(--cw)*.7);animation:burst .9s ease-out forwards;pointer-events:none; }
@keyframes burst { 0%{transform:scale(.2) rotate(-30deg);opacity:0}30%{opacity:1}100%{transform:scale(1.7) rotate(40deg);opacity:0} }
.pop { position:absolute;left:0;right:0;top:20%;text-align:center;z-index:6;font:900 calc(var(--cw)*.3) system-ui;color:#fff;text-shadow:0 0 4px #000,0 3px 0 #000,2px 2px 0 #000,-2px 2px 0 #000;animation:rise .9s ease-out forwards;pointer-events:none; }
.pop.heal { background:#1f9d55; }
.pop.txt { font-size:calc(var(--cw)*.14);background:#101a33;color:#ffe46b;border-color:#ffe46b; }
@keyframes rise { from{transform:translateY(8px) scale(.6);opacity:0}25%{opacity:1;transform:translateY(0) scale(1.15)}to{transform:translateY(-34px);opacity:0} }
.back { width:var(--cw);aspect-ratio:5/7;border-radius:calc(var(--cw)*.1);border:3px solid #2a0e0e;background:repeating-linear-gradient(45deg,#7b1e1e,#7b1e1e 10px,#8e2a2a 10px,#8e2a2a 20px);display:grid;place-items:center;font-size:calc(var(--cw)*.4);flex:none;box-shadow:0 5px 12px #0008; }
.hrow { display:flex;gap:10px;align-items:flex-start;overflow-x:auto;overflow-y:hidden;max-width:100%;padding:6px 8px 10px;-webkit-overflow-scrolling:touch; }
.hrow::before, .hrow::after { content:'';margin:auto; }
.cgrid { display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-content:flex-start;overflow:auto;padding:10px;flex:1;min-height:0; }
.table { flex:1; min-height:0; display:flex; flex-direction:column; padding:6px 8px 0; }
.row { display:flex;justify-content:center;align-items:flex-end;gap:8px;min-height:0; }
.board { min-height:0; overflow:auto; }
.board::before, .board::after { content:'';margin:auto; }
.col { display:flex;flex-direction:column;gap:10px;align-items:center;position:relative;padding:6px 3px;border-radius:14px;background:#ffffff0d; }
.slot { width:var(--cw); height:calc(var(--cw)*1.4); border:3px dashed #ffffff44; border-radius:calc(var(--cw)*.1); place-items:center; font-size:calc(var(--cw)*.3); color:#ffffff66; }
.slot.ok { border-color:var(--gold);color:var(--gold);background:#ffd23f22;animation:pulse 1s infinite; }
.slot, .slot.ok { justify-content:center;align-items:center; } .slot.ghost { border-color:#ffffff2e; }
.col.insc { background:none; } .col.insc.half .slot { width:calc(var(--cw)*.5 - 6px); }
.ins { width:calc(var(--cw)*.28);align-self:stretch;border:3px dashed var(--gold);border-radius:12px;display:grid;place-items:center;color:var(--gold);font:900 calc(var(--cw)*.25) system-ui;background:#ffd23f1a;animation:pulse 1s infinite; }
@keyframes pulse { 50%{background:#ffd23f44} }
.vsl { font:900 14px system-ui;letter-spacing:.2em;color:#ffffff88;text-align:center;padding:2px; }
.aimlayer { position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40; }
.orb { position:fixed;left:0;top:0;font-size:48px;line-height:1;z-index:45;pointer-events:none;filter:drop-shadow(0 0 10px #fff) drop-shadow(0 0 22px #ffd23f); }
.mvbub { position:fixed;z-index:60;transform:translate(-50%,-50%);background:#101a33;color:#fff;border:5px solid var(--k,#ffd23f);border-radius:20px;padding:8px 18px 8px 10px;font:800 26px system-ui;display:flex;gap:12px;align-items:center;box-shadow:0 8px 0 #000a,0 0 0 3px #101a33,0 14px 30px #000c;animation:bub .25s ease-out;white-space:nowrap;max-width:94vw; }
.mvbub.attack { --k:#ff5a5a; }
.mvbub.heal { --k:#4cd964; }
.mvbub.guard { --k:#5aa9ff; }
.mvbub.special { --k:#ffd23f; }
.mvbub .who { font-weight:900;color:#ffe9a8; }
.mvbub .mvt { color:#fff;background:#ffffff22;border-radius:12px;padding:2px 12px; }
.mvbub img { width:36px;height:36px;image-rendering:pixelated; }
@keyframes bub { from{transform:translate(-50%,-50%) scale(.5);opacity:0} }
.card.fx-actor { box-shadow:0 0 0 6px #ffd23f,0 0 30px 10px #ffd23fb0;z-index:5; }
.card.fx-target { box-shadow:0 0 0 6px #ff4d4d,0 0 30px 10px #ff4d4db0;z-index:5; }
.card.fx-heal { box-shadow:0 0 0 6px #4cd964,0 0 30px 10px #4cd964b0;z-index:5; }
.card.dim { filter:brightness(.62) saturate(.7); }
.popsum { font:800 .52em/1.1 system-ui;text-align:center;white-space:nowrap;opacity:.95; } .card .pop.two { font-size:calc(var(--cw)*.19); } .card .pop.two + .pop.two { top:68%; }
/* what happened to a card this round: who, and how much. It stays until the next roll */
/* (over the picture and the ability's own words; the six moves stay in sight) */
.told { position:absolute;z-index:8;left:calc(var(--cw)*.015);right:calc(var(--cw)*.015);bottom:calc(var(--cw)*.625);display:flex;flex-direction:column;gap:calc(var(--cw)*.012);pointer-events:none; }
.rcs { display:flex;flex-wrap:wrap-reverse;gap:calc(var(--cw)*.02); }
.rc { display:flex;align-items:center;gap:calc(var(--cw)*.015);padding:0 calc(var(--cw)*.04) 0 calc(var(--cw)*.015);border:2px solid #fff;border-radius:99px;background:#c1121f;color:#fff;font:900 calc(var(--cw)*.1)/1 system-ui;box-shadow:0 2px 0 #0006;height:calc(var(--cw)*.17);animation:oakin .25s ease-out; }
.rc.heal { background:#1f9d55; } .rc.block, .rc.dodge, .rc.none, .rc.cover { background:#101a33; } .rc.dodge, .rc.none { font-size:calc(var(--cw)*.07); }
.rc img { width:calc(var(--cw)*.17);height:calc(var(--cw)*.17);object-fit:contain;image-rendering:pixelated; } .rcw { font:800 calc(var(--cw)*.065)/1 system-ui;padding-left:calc(var(--cw)*.03); } .rc .b { white-space:nowrap; }
.rc .x2 { font-size:.8em;color:#ffe46b; }
/* a step of a round: each health from old to new, and what an ability did, on its own card */
.nett { position:absolute;z-index:9;left:0;right:0;top:calc(var(--cw)*.19);margin:0 auto;width:fit-content;padding:0 calc(var(--cw)*.055);border:calc(var(--cw)*.012 + 1.5px) solid #fff;border-radius:99px;background:#c1121f;color:#ffd9d9;font:900 calc(var(--cw)*.135)/1.35 system-ui;white-space:nowrap;box-shadow:0 3px 0 #0008;pointer-events:none;animation:oakin .3s cubic-bezier(.2,1.6,.4,1); } .nett .b { display:inline;color:#fff;font-size:1.25em; } .nett.up { background:#1f9d55;color:#d5ffe4; }
.say { background:linear-gradient(#fff3b0,#ffd23f);color:#14110f;border:2px solid #14110f;border-radius:calc(var(--cw)*.045);font:900 max(11px,calc(var(--cw)*.085))/1.12 system-ui;text-align:center;padding:calc(var(--cw)*.018) calc(var(--cw)*.02);box-shadow:0 0 0 2px #fff,0 0 14px #ffd23f;animation:sayin .45s cubic-bezier(.2,1.7,.4,1); }
@keyframes sayin { from{transform:scale(.4);opacity:0} }
.card.hurt2 { animation:shake .45s; }
.card.heal2 { animation:glowg .9s; }
@keyframes glowg { 30%{box-shadow:0 0 0 6px #7dff9c,0 0 40px 14px #7dff9c} }
.card.kofall { animation:kofall .9s forwards; }
@keyframes kofall { to{transform:rotate(7deg) translateY(8px) scale(.94)} }
/* (it goes grey, but what brought it down can still be read) */
.card.ko.kofall { opacity:1;filter:none;background:#5d5550; } .card.kofall > :not(.nett):not(.told) { filter:grayscale(1) brightness(.6);transition:filter .5s; }
@keyframes ringo { to{transform:translate(-50%,-50%) scale(6.5);opacity:0} }
.card .weakb { position:absolute;left:0;right:0;margin:0 auto;width:fit-content;top:44%;z-index:7;font:900 calc(var(--cw)*.14)/1 system-ui;padding:calc(var(--cw)*.02) calc(var(--cw)*.06);background:#ffd23f;color:#14110f;border:calc(var(--cw)*.018 + 2px) solid #14110f;border-radius:calc(var(--cw)*.05);box-shadow:0 4px 0 #0008;transform:rotate(-8deg);animation:weakb 1.2s ease-out forwards;pointer-events:none; }
@keyframes weakb { 0%{transform:rotate(-8deg) scale(.3);opacity:0}25%{opacity:1;transform:rotate(-8deg) scale(1.2)}80%{opacity:1}100%{transform:rotate(-8deg) translateY(-20px);opacity:0} }
.card .plus { position:absolute;top:70%;font-size:calc(var(--cw)*.12);color:#7dff9c;text-shadow:0 0 6px #0a0;z-index:6;animation:plusup 1s ease-out forwards;opacity:0;pointer-events:none; }
@keyframes plusup { 20%{opacity:1}to{transform:translateY(calc(var(--cw)*-.7));opacity:0} }
.card .pop { animation:rise 1.3s ease-out forwards;font-size:calc(var(--cw)*.25);left:0;right:0;margin:0 auto;width:fit-content;top:46%;padding:0 calc(var(--cw)*.07);background:#c1121f;color:#fff;border:calc(var(--cw)*.02 + 2px) solid #fff;border-radius:calc(var(--cw)*.08);text-shadow:0 2px 0 #0007;box-shadow:0 5px 0 #0008,0 0 18px #000a; }
.aims .fxl { stroke-dasharray:16 12;animation:fxdash .45s linear infinite;filter:drop-shadow(0 3px 0 #0008); }
@keyframes fxdash { to{stroke-dashoffset:-28} }
@keyframes lunge2 { 35%{transform:translate(var(--dx),var(--dy)) scale(1.07)}100%{transform:none} }
.status { padding:4px 12px;text-align:center;font-weight:800;font-size:18px;min-height:30px; }
.bt .main { flex:1;min-width:0;min-height:0;display:flex;flex-direction:column; }
.dock.side { width:176px;flex:none;border-top:0;border-left:2px solid #ffffff22;justify-content:center;align-items:center;overflow:auto; }
.dock.side .dice { max-width:160px; }
.dock { padding:6px 10px 10px;display:flex;flex-direction:column;gap:8px;background:#0a1229cc;border-top:2px solid #ffffff22; }
.dice { display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap;min-height:70px; }
.die { width:66px;height:66px;border-radius:16px;background:#fff;color:var(--ink);border:4px solid var(--ink);display:grid;place-items:center;font:900 38px/1 system-ui;box-shadow:0 5px 0 #0006;position:relative;transition:transform .12s; }
.die.sel { transform:translateY(-10px) scale(1.1);box-shadow:0 0 0 5px var(--gold),0 12px 0 #0006; }
.die.used { opacity:.4; }
.die.foe { background:#7b1e1e;color:#fff;border-color:#2a0e0e; }
.die.solid { background:none;border:0;box-shadow:none; } .die.solid > svg { transform:scale(1.32); } .die.solid.sel { filter:drop-shadow(0 0 4px var(--gold)) drop-shadow(0 0 7px var(--gold)); }
.rollhint { animation:blink 1.2s ease-in-out infinite; }
@keyframes blink { 50%{opacity:.45} }
.acts { display:flex;gap:10px;justify-content:center;align-items:center; }
.dock .btn.big { min-height:60px;font-size:24px;padding:8px 30px; }
.map { flex:1;min-height:0;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;gap:10px;padding:8px 12px;position:relative; }
@keyframes pulse2 { 50%{box-shadow:0 0 0 6px #ffd23faa,0 5px 0 #0007} }
.empty { visibility:hidden; }
.hbox { text-align:center;max-width:600px;display:flex;flex-direction:column;align-items:center;gap:8px;height:min(88vh,760px);overflow:hidden; }
.hbox .h2 { margin:4px 0 0;font-size:28px; }
.hcap { margin:0;font-size:21px;font-weight:700;opacity:.92; }
.hvis { min-height:290px;display:flex;align-items:center;justify-content:center;gap:16px;flex-wrap:wrap;width:100%; }
.hv { display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap; }
.hv.col { flex-direction:column;gap:8px; }
.hs { display:flex;flex-direction:column;align-items:center;gap:4px;position:relative; }
.hs.hsd .die.small { position:absolute;right:-8px;bottom:-6px;width:46px;height:46px;font-size:28px; }
.vs { font:900 30px system-ui;color:var(--gold); }
.arrow { font-size:46px;color:var(--gold); }
.hmap { width:130px;border:4px solid #14110f;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 5px 0 #0008; }
.hmap svg { display:block;width:100%; }
.hmap.whole { width:100%; }
.hnav { display:flex;align-items:center;gap:14px;margin:auto 0 6px; }
.hnav .ib { width:64px;height:64px;font-size:28px; }
.mapwrap { flex:1; min-height:0; overflow:hidden; position:relative; }
.mapin { position:absolute;left:0;top:0;transform-origin:top left; }
.mapsvg { position:absolute;left:0;top:0;pointer-events:none; }
.piles { display:flex;gap:12px;width:100%; }
.pbox { flex:1;background:#ffffff14;border-radius:14px;padding:8px 6px;display:flex;flex-direction:column;align-items:center; }
.pbox .b { font:900 38px/1 system-ui; }
.pbox .words { font:700 16px system-ui;opacity:.85; }
.infoi { width:64px;height:64px;border-radius:50%;background:#fff;color:#14110f;border:4px solid #14110f;display:grid;place-items:center;font:900 44px/1 Georgia,serif; }
.tyb { width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-size:24px;border:3px solid #14110f;flex:none; }
.tycount { margin-left:auto;font:900 30px system-ui;min-width:44px;text-align:right; }
.pile { position:relative;width:var(--pw);aspect-ratio:5/7;filter:drop-shadow(0 6px 6px #0008); }
.pile .layer { position:absolute;inset:0;border-radius:calc(var(--pw)*.08);border:2px solid #ffd96a88; }
.pile .pl1 { transform:translate(3px,4px) rotate(1.6deg); }
.pile .pl2 { transform:translate(6px,8px) rotate(-1.2deg); }
.pile .pl3 { transform:translate(9px,12px) rotate(2.2deg); }
.pile .ptop { position:absolute;inset:0;border-radius:calc(var(--pw)*.08);overflow:hidden; }
.pile .ptop svg { width:100%;height:100%;display:block; }
.pile .pcount, .mypile .pcount { position:absolute;right:-8px;bottom:-8px;min-width:30px;height:30px;padding:0 6px;border-radius:15px;background:#fff;color:#14110f;border:3px solid #14110f;display:grid;place-items:center;font:900 16px system-ui;z-index:3;box-shadow:0 2px 0 #0007; }
.pilebay { z-index:26; }
/* a legendary on the map: a pin, its point on the deck; a ring goes out from it now and then. In the map's units */
.legpin { position:absolute;left:-84px;top:-46px;width:128px;height:128px;z-index:7;cursor:pointer;filter:drop-shadow(0 6px 5px #0009); }
.legface { position:absolute;inset:0;box-sizing:border-box;border:6px solid #ffd23f;border-radius:50% 50% 6px 50%;background:radial-gradient(circle,#fff 45%,#fff3c4);box-shadow:0 0 0 4px #14110f,inset 0 0 0 3px #14110f;display:grid;place-items:center;overflow:hidden; }
.legface img { width:104px;height:104px;image-rendering:pixelated;display:block; }
.legping { position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 7px #ffd23f,0 0 26px 10px #ffd23f;animation:legping 2.4s ease-out infinite; } @keyframes legping { 0% { transform:scale(.92);opacity:1; } 70%,100% { transform:scale(1.5);opacity:0; } } @media (prefers-reduced-motion:reduce) { .legping { animation:none;opacity:.7; } }
.sheet .box.legbox { height:auto;max-height:94vh;width:fit-content;max-width:min(96vw,900px);overflow:auto;padding:14px 20px; } .legrow { display:flex;flex-wrap:wrap;gap:14px;justify-content:center;flex:none; } .legone { display:flex;flex-direction:column;align-items:center;gap:6px; }
.legat { box-sizing:border-box;width:100%;min-height:48px;padding:4px 6px;border:3px solid #14110f;border-radius:12px;color:#fff;font:900 17px/1.1 system-ui;text-shadow:0 1px 2px #000a; } @media (max-height:499px) { .legat { font-size:14px; } }
.mypile { position:absolute;right:84px;top:4px;width:46px;height:87px;z-index:30;background:none;border:0;padding:0;filter:drop-shadow(0 4px 4px #0008); }
.mypile .layer { position:absolute;inset:0;border-radius:6px;background:#16233f;border:2px solid #ffffff55; }
.mypile .m2 { transform:translate(2px,3px) rotate(3deg); }
.mypile .m3 { transform:translate(4px,6px) rotate(-3deg); }
.mypile .mtop { position:absolute;inset:0;pointer-events:none; }
.mypile .pcount { right:-10px;bottom:-6px; }
.top .mbtn { position:absolute;right:8px;top:4px;width:62px;height:62px;border-radius:16px;font-size:32px;z-index:31; }
@media (max-width:560px) { .top .chip { font-size:15px;padding:5px 10px; } }
.board { display:flex; position:relative; transform-origin:center; }
.bay { flex:none;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:8px;border-top:2px solid #ffffff22;background:#0a1229d9;overflow:hidden; }
.bay .hrow { max-width:100%;padding:4px 8px; }
.bay .status { font-size:22px;min-height:34px; }
.bay .die { width:88px;height:88px;font-size:52px;border-radius:20px; }
.bay .dice { gap:14px; }
.bay .btn.big { min-height:76px;font-size:30px;padding:10px 38px; }
.bay .btn.alt { min-height:60px; }
.hprow { display:flex;align-items:center;gap:6px;flex-wrap:wrap; }
.bt { flex:1;min-height:0;display:flex;flex-direction:row; }
.board { flex:1;min-width:0;height:100%;align-items:stretch;overflow-x:auto;overflow-y:hidden;padding:0 4px;gap:6px; }
.board .col { padding:0 3px; gap:10px; }
.rail { flex:none;height:100%;display:flex;flex-direction:column;align-items:center;gap:8px;padding:6px 6px 8px;border-left:3px solid #1c0e05;background:linear-gradient(#3a2412f2,#26150af2);box-shadow:-6px 0 14px #0006;overflow:hidden; }
.rail .rtop { display:flex; width:100%; }
.rail .rmid { flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:16px;width:100%; }
.rail .status { font-size:18px;min-height:0;padding:2px 2px;line-height:1.15; }
.rail .dice { flex-direction:row;flex-wrap:wrap;justify-content:center;gap:10px;min-height:0; }
.rail .die { width:var(--dw);height:var(--dw);font-size:calc(var(--dw)*.6);border-radius:calc(var(--dw)*.24); }
.rail .acts { flex-direction:column;width:100%;gap:8px; }
.rail .btn { width:100%; }
.rail .btn.big { min-height:72px;font-size:28px;padding:10px 6px; }
.rail .btn.alt { min-height:56px; }
.pilebay { right:auto; bottom:auto; flex:none; margin:6px 8px 12px 0; pointer-events:none; }
.card .hpchg { font-weight:900;color:#c1121f;font-size:calc(var(--cw)*.105);background:#fff;border:2px solid var(--ink);border-radius:99px;padding:0 calc(var(--cw)*.035);animation:chg .5s; }
.card .hpchg.up { color:#17803d; }
.card .hpchg .b { color:#e08a00; }
@keyframes chg { from{transform:scale(.4);opacity:0}60%{transform:scale(1.25)}to{transform:none;opacity:1} }
.table { overflow:hidden; }
.recn { font:900 28px system-ui;color:var(--gold); }
.recn .sm { font-size:13px;color:#fff;opacity:.8; }
.nb { color:#ffd23f;font-weight:900; }
.pb { opacity:.8;font-size:.85em; }
.sheet { position:fixed;inset:0;background:#000b;z-index:50;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:calc(12px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom)); }
.sheet .box { background:#17264a;border:3px solid #ffffff44;border-radius:20px;padding:18px;max-width:min(680px,94vw);max-height:84vh;overflow:auto;width:100%; }
.sheet .h2 { margin:0 0 10px;font-size:26px; }
.grid { display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-content:flex-start;overflow:auto;padding:8px;flex:1;min-height:0; }
.t-toast { position:fixed;left:50%;top:calc(70px + env(safe-area-inset-top));transform:translateX(-50%);background:#000d;border:2px solid var(--gold);padding:10px 18px;border-radius:14px;font-weight:800;z-index:80;font-size:18px;animation:fade 2.4s forwards;pointer-events:none; }
@keyframes fade { 0%,80%{opacity:1}100%{opacity:0} }
.banner { font:900 40px/1.1 Georgia,serif;color:var(--gold);text-shadow:0 4px 0 #14110f,3px 3px 0 #14110f,-3px 3px 0 #14110f; }
.tip { position:fixed;left:50%;top:calc(74px + env(safe-area-inset-top));transform:translateX(-50%);width:min(560px,92vw);background:#fffbe0;color:#14110f;border:4px solid var(--ink);border-radius:18px;padding:14px 16px;z-index:70;font-size:19px;font-weight:700;box-shadow:0 8px 0 #0008; }
.tip .t-button { margin-top:8px; }
@media (max-height:600px) { .center { gap:8px; } }
@media (max-height:760px) { .logo { font-size:42px; } .logo .small { font-size:20px; } .sprites img { width:64px;height:64px; } .center { gap:10px; } .btn.big { min-height:60px;font-size:24px; } }
.libback { background:#0a1229d9;border-color:var(--gold);color:#fff; }
.card .f.elm { background:var(--mb);box-shadow:inset 3px 0 0 var(--mc); }
.card .f .me { flex:none;margin-left:auto;font-size:.85em;line-height:1; }
.card .f.elm.hot { background:#ffe46b; }
.dxgrid { display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;width:100%; }
.dxc { background:#0003;border-radius:10px;padding:6px 2px;display:flex;flex-direction:column;align-items:center;gap:1px;min-height:112px;justify-content:center;color:#fff9; }
.dxc.got { background:#fff2;color:#fff; }
.dxc img { image-rendering:pixelated; } .dxc.hint { background:#fff2;color:#fffc; } .dxc .sil > img { filter:brightness(0);opacity:.75; }
.dxq { width:56px;height:56px;display:grid;place-items:center;font:900 30px system-ui;opacity:.35; }
.dxc .no { font:700 11px system-ui;opacity:.7; }
.dxc .b { font:800 12px system-ui;text-align:center; }
.hofteam { display:flex;flex-wrap:wrap;gap:2px; }
.hofteam img { width:48px;height:48px;image-rendering:pixelated; }
.col.cur .card { box-shadow:0 0 0 4px #ffd24d,0 0 18px #ffd24d99,0 6px 14px #000a; }
.mm { position:relative;display:flex;flex-direction:column;align-items:center;height:100%;padding:calc(env(safe-area-inset-top) + 54px) 16px 8px;gap:12px;min-height:0;text-align:center; }
.mm .logo { flex:none;font-size:20px;line-height:1; }
.mm .logo .small { display:block;margin:0;font-size:clamp(30px,6.4vw,54px);letter-spacing:.34em;padding-left:.34em;color:#fff;text-shadow:0 4px 0 #14110f,0 0 26px #ffd23f88,2px 2px 0 #14110f,-2px 2px 0 #14110f,2px -2px 0 #14110f,-2px -2px 0 #14110f; }
@keyframes spk { to{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) rotate(220deg) scale(.2);opacity:0} }
.mmenu { display:flex;flex-direction:column;gap:12px;width:min(440px,88vw);flex:none; }
.tbtn { min-height:78px;border-radius:24px;border:4px solid #14110f;font:900 31px system-ui;letter-spacing:.02em;color:#3a1d00;background:linear-gradient(#fff08a,#ffc21a 60%,#ff9d00);box-shadow:0 9px 0 #14110f,inset 0 3px 0 #fff9;transition:transform .06s,box-shadow .06s;-webkit-tap-highlight-color:transparent; }
.tbtn:active { transform:translateY(7px);box-shadow:0 2px 0 #14110f,inset 0 3px 0 #fff9; }
.tbtn.alt { background:linear-gradient(#d7ecff,#74b9ff 60%,#3d8fe8);color:#05234a; }
.tbtn.red { background:linear-gradient(#ffb3a8,#ff5a4a 60%,#d4281a);color:#fff;font-size:22px;line-height:1.15; }
.tbtn.more { background:linear-gradient(#fafafa,#cdcdcd);color:#222;box-shadow:0 7px 0 #14110f,inset 0 3px 0 #fff; }
.mextra { display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:4px; } .tbtn.more { min-height:50px;min-width:0;padding:0 16px;font-size:18px;border-width:3px;border-radius:16px;box-shadow:0 5px 0 #14110f,inset 0 2px 0 #fff; }
.tbtn.more:active { box-shadow:0 2px 0 #14110f; }
.mm .foot { flex:none;padding:4px 10px 0;font-size:12px; }
@media (max-height:760px) { .tbtn { min-height:58px;font-size:24px;box-shadow:0 6px 0 #14110f; } .mm { padding-top:calc(env(safe-area-inset-top) + 44px);gap:8px; } .mm .logo .small { font-size:26px; } }
.card .cbox { position:relative; flex:none; }
.card .art { position:absolute; top:calc(var(--cw)*.085); bottom:0; height:auto; padding:0; display:flex; align-items:flex-end; justify-content:center; }
.card .art img { width:100%;height:auto;max-height:100%;object-fit:contain;object-position:50% 100%;margin-bottom:calc(var(--cw)*.01); }
.card .nm { position:absolute; z-index:3; font-weight:900; line-height:1; letter-spacing:-.01em; color:#14110f; white-space:nowrap; paint-order:stroke fill; text-shadow:0 calc(var(--cw)*.014) 0 #0004; overflow:visible; text-overflow:clip; }
.card .side { position:absolute; display:flex; flex-direction:column; align-items:flex-start; }
.card .side .lv { font-weight:900; }
.card .hprow { margin:0; }
.card .cbox { margin:0;height:calc(var(--cw)*.64);padding-top:calc(var(--cw)*.085); }
.card .art { right:calc(var(--cw)*.03);width:calc(var(--cw)*.57);border-bottom-width:0;border-radius:calc(var(--cw)*.05) calc(var(--cw)*.05) 0 0; }
.card .nm { top:calc(var(--cw)*.098); -webkit-text-stroke:calc(var(--cw)*.018) #fff; }
.card .side { left:0; top:calc(var(--cw)*.24); width:calc(var(--cw)*.43); }
.card .side .hpc { border-left:0;border-radius:0 99px 99px 0;padding-left:calc(var(--cw)*.035);margin-left:0; }
.card .side .lv { padding-left:calc(var(--cw)*.035); color:#14110fb0; }
.card .ab { margin:0;border-radius:0;border-left:0;border-right:0;border-top-width:max(1px,calc(var(--cw)*.011));padding:calc(var(--cw)*.015) calc(var(--cw)*.035);font-size:calc(var(--cw)*.066*var(--k,1)); }
.card .ab.ready { background:#ffe46b;box-shadow:inset 0 0 0 calc(var(--cw)*.012) #fff,0 0 12px #ffd000;animation:abp 1.2s ease-in-out infinite;cursor:pointer;position:relative;z-index:2; }
.card .ab.ready.on { background:#ffb703;animation:none; }
.card .ab.off { opacity:.42;filter:grayscale(1); }
@keyframes abp { 50%{box-shadow:inset 0 0 0 calc(var(--cw)*.012) #fff,0 0 20px #ffd000} }
.card .faces { margin:0 calc(var(--cw)*.03) 0 0;gap:0; }
.card .f { border-left:0;border-radius:0 calc(var(--cw)*.03) calc(var(--cw)*.03) 0;padding:0 calc(var(--cw)*.025) 0 0;gap:calc(var(--cw)*.03);font-size:calc(var(--cw)*.09*var(--k,1));margin-top:max(1px,calc(var(--cw)*.008)); }
.card .f:first-child { margin-top:calc(var(--cw)*.012); }
.card .f:last-child { border-bottom-width:0;border-radius:0 calc(var(--cw)*.03) 0 0; }
.card .nm { left:calc(var(--cw)*.025);font-size:calc(var(--cw)*.112);max-width:60%; }
.pilebay.tappable { pointer-events:auto;cursor:pointer;animation:pulse2 1.2s infinite;border-radius:14px; }
.trainer { display:flex; flex-direction:column; align-items:center; gap:2px; margin-top:6px; }
.trainer > .tsp > img { height:auto; aspect-ratio:1; image-rendering:pixelated; filter:drop-shadow(0 4px 0 #0007); }
.trainer .b { font:900 15px system-ui;color:#fff;text-shadow:0 2px 0 #000; }
.card .side { gap:calc(var(--cw)*.016); }
.card .side .lv { font-size:calc(var(--cw)*.055); }
.trainer { width:100%; }
.trainer > .tsp > img { width:76%;max-width:150px;min-width:70px; }
.mm2 { position:relative;height:100%;overflow:hidden;display:flex;flex-direction:column;align-items:center;text-align:center; }
.mm2 .mhead { position:relative; z-index:3; display:flex; flex-direction:column; align-items:center; gap:14px; padding:calc(env(safe-area-inset-top) + 50px) 16px 0; width:100%; }
.mm2 .logo { flex:none;font-size:20px;line-height:1; }
.mm2 .logo .small { display:block; margin:0; font-size:clamp(30px,6.4vw,54px); color:#fff; text-shadow:0 4px 0 #14110f,0 0 26px #ffd23f88,2px 2px 0 #14110f,-2px 2px 0 #14110f,2px -2px 0 #14110f,-2px -2px 0 #14110f; }
.mm2 .mmenu { display:flex;flex-direction:column;gap:12px;width:min(440px,88vw); }
.mm2 .mapwrap.mmapbox { position:absolute;left:8px;right:8px;bottom:0;flex:none;pointer-events:none;z-index:1; } .mmin { position:absolute;top:0; }
.mm2 > .t-credits.t-credits { bottom:0;padding:6px 10px max(8px,env(safe-area-inset-bottom));background:#14110fd0;color:#fff;opacity:1; }
@media (min-aspect-ratio:1/1) { .mm2 .mmenu { flex-direction:row;width:auto;gap:14px; } .mm2 .mmenu .tbtn { min-width:200px; } }
@media (max-height:760px) { .mm2 .mhead { gap:8px;padding-top:calc(env(safe-area-inset-top) + 40px); } .mm2 .logo .small { font-size:26px; } .mm2 .tbtn { min-height:52px;font-size:22px; } .mm2 .mmenu { gap:8px; } }
.oakov { position:absolute;inset:0;z-index:30;background:#0b1a12d9;display:flex;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top) + 12px) 12px 12px;overflow:auto;animation:oakin .35s ease-out; }
@keyframes oakin { from{opacity:0}to{opacity:1} }
.oakbox { width:min(720px,100%);display:flex;flex-direction:column;align-items:center;gap:14px; }
.oaktalk { display:flex;align-items:flex-end;gap:12px;width:100%; }
.oak > img { flex:none; width:clamp(90px,18vw,150px); height:auto; filter:drop-shadow(0 6px 0 #0008); }
.bubble { position:relative;flex:1;background:#fffdf4;color:#14110f;border:4px solid #14110f;border-radius:20px;padding:14px 16px;text-align:left;font:600 clamp(16px,2.4vw,21px)/1.3 system-ui;box-shadow:0 6px 0 #0008; }
.bubble .who { display:block;font:900 clamp(18px,2.6vw,24px) system-ui;color:#c0392b;margin-bottom:4px; }
.bubble .para { margin:0 0 6px; }
.bubble::before { content:'';position:absolute;left:-16px;bottom:26px;border:10px solid transparent;border-right:16px solid #14110f; }
.oakst { display:flex;flex-wrap:wrap;gap:10px;justify-content:center; }
.oakopts { display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;color:#fff;font:800 14px system-ui; }
.mm2 .logo .rl { display:block;font:900 clamp(54px,12vw,96px)/.95 Georgia,'Trebuchet MS',serif;letter-spacing:.04em;color:var(--gold);text-shadow:0 5px 0 #14110f,0 0 30px #ffd23f66,3px 3px 0 #14110f,-3px 3px 0 #14110f,3px -3px 0 #14110f,-3px -3px 0 #14110f; }
@media (max-height:760px) { .mm2 .logo .rl { font-size:44px; } }
.mm2 .logo .small { letter-spacing:.1em;padding-left:.1em; }
.oak > img { image-rendering:pixelated; }
.oak.pix > img { width:clamp(90px,18vw,150px);height:auto;aspect-ratio:1; }
.maptop { display:flex;align-items:center; }
.maptop .topl { flex:1; }
.maptop .topr { flex:1;padding-right:72px;display:flex;align-items:center;justify-content:flex-end;gap:10px; }
.maptop .t { flex:none; }
.howto { max-width:560px; display:flex; flex-direction:column; gap:12px; }
.hstep { display:flex;align-items:center;gap:12px;text-align:left; }
.hn { flex:none;width:40px;height:40px;border-radius:50%;background:#ffd23f;color:#14110f;font:900 24px/40px system-ui;text-align:center;border:3px solid #14110f; }
.hstep .hvis { flex:none; width:44%; display:grid; place-items:center; }
.hstep .hv { transform-origin:center; }
.hstep .ht { display:flex;flex-direction:column;gap:3px;font:600 17px/1.25 system-ui; }
.hstep .ht .b { font:900 20px system-ui; }
.maptop .topr .chip { white-space:nowrap;margin-right:46px;min-height:48px;font-size:20px;padding:6px 16px; }
.howto { height:auto;max-height:94vh;overflow:auto;padding:16px; }
.hstep .hvis { min-height:0; overflow:visible; }
.hstep .hv { flex-wrap:nowrap;transform:none;margin:0;gap:6px; }
.hstep .die:not(.small) { width:44px;height:44px;font-size:26px;border-radius:10px; }
.hstep .arrow { font-size:22px; }
.hstep .hvis { height:96px; }
.hstep .hmap { width:58px; }
.hstep .vs { font-size:18px; }
.tip.tipoak { display:flex;align-items:flex-end;gap:10px;padding:10px 14px 12px 8px; }
.tipimg > img { flex:none;width:84px;height:84px; }
.tipt { display:flex;flex-direction:column;gap:4px;text-align:left; }
.tipt .b { font:900 17px system-ui;color:#c0392b; }
.tipt .t-button { align-self:flex-start;margin-top:6px; }
.card.shiny .art::after { animation-delay:var(--gd,0s);background-size:300% 100%;animation-name:glint2;animation-duration:2.6s; }
@keyframes glint2 { from{background-position:140% 0}to{background-position:-40% 0} }
.pickbar { flex-wrap:wrap; margin-top:6px; min-height:76px; }
.pickbar.idle { font:800 22px system-ui;opacity:.8; }
.leadtalk { display:flex; align-items:flex-end; }
.leadimg > img { flex:none; height:auto; aspect-ratio:1; image-rendering:pixelated; }
.leadtalk .bubble { text-align:left; }
.kos { display:grid;place-items:center;background:radial-gradient(ellipse at 50% 40%,#7b1d1d,#2a0a0a 70%);cursor:pointer;animation:oakin .5s ease-out; }
.kobox { display:flex;flex-direction:column;align-items:center;gap:22px;text-align:center;padding:20px; }
.kopic { position:relative;width:min(60vw,260px); }
.kopic img { width:100%;aspect-ratio:1;filter:grayscale(1) brightness(.8);transform:rotate(90deg) translateX(10%);animation:kofall2 .9s ease-out both; }
.kopic .spark { position:absolute;color:#ffd23f;font-size:34px;font-style:normal;animation:tw 1.6s ease-in-out infinite; }
.kopic .spark:nth-child(2) { left:4%;top:6%; }
.kopic .spark:nth-child(3) { right:6%;top:0;animation-delay:.5s; }
.kopic .spark:nth-child(4) { right:20%;top:-8%;animation-delay:1s; }
.kotxt { font:900 clamp(44px,10vw,80px) Georgia,serif;color:#fff;text-shadow:0 5px 0 #14110f,3px 3px 0 #14110f,-3px 3px 0 #14110f; }
.kotap { font:800 22px system-ui;color:#ffd23f;animation:blink 1.6s ease-in-out infinite; }
@keyframes kofall2 { from{transform:rotate(0);filter:none}to{transform:rotate(90deg) translateX(10%);filter:grayscale(1) brightness(.8)} }
.tscene { width:150px; height:150px; border:4px solid #14110f; border-radius:16px; box-sizing:border-box; margin:0 0 2px; }
.infospr > img { width:96px;height:96px;aspect-ratio:1;image-rendering:pixelated;margin:-4px 0 -2px; }
.bigpile { display:grid;place-items:center;margin:2px 0 6px;--pw:150px;min-height:200px; }
.rail.rgo { cursor:pointer;animation:rgop 1.3s ease-in-out infinite; }
.rail.rgo .status { font-weight:900;font-size:1.1em; }
@keyframes rgop { 50%{box-shadow:inset 0 0 0 4px #ffd23f,0 0 24px #ffd23f99} }
.mvbub.phase { position:fixed;transform:translate(-50%,-50%);background:#14110fe0;color:#fff;border:4px solid #ffd23f;border-radius:20px;padding:12px 26px;font:900 28px system-ui;z-index:60;pointer-events:none;animation:oakin .2s ease-out; }
.phl { font-size:1.25em; }
.mm2 .mhead { padding-top:calc(env(safe-area-inset-top) + 62px); }
@media (max-height:760px) { .mm2 .mhead { padding-top:calc(env(safe-area-inset-top) + 56px); } }
.grp { position:absolute; border-radius:26px; pointer-events:auto; }
.grp.open { background:#ffffff14;border:3px dashed #ffffff55; }
.grp.lock { background:#0000003d;border:3px solid #00000066;box-shadow:inset 0 0 0 3px #ffffff1a; }
.grp { z-index:0; }
.card.owned { filter:grayscale(.7) brightness(.8); }
.card.owned .mark { font-size:calc(var(--cw)*.12); }
.gback { --pw:104px;cursor:default; }
.gback.tap { cursor:pointer; }
.gback.tap:active { transform:translateY(-4px); }
.lvarrow { flex:none;font:900 54px system-ui;color:#ffd23f;text-shadow:0 4px 0 #14110f; }
.scr>.center { margin:auto;max-width:100%;box-sizing:border-box; }
.been { --bb:calc(var(--cw)*.135);position:absolute;left:calc(var(--cw)*.3775 - var(--bb)/2);top:calc(var(--cw)*.4995 - var(--bb)/2);z-index:3; } .been .pbi { display:block;width:var(--bb);height:var(--bb);margin:0;border-width:max(1.5px,calc(var(--cw)*.014)); } .been .pbi::after { width:34%;height:34%;margin:0;transform:translate(-50%,-50%);border-width:max(1px,calc(var(--cw)*.011)); }
/* (on a phone held upright the title would lie under your cards: there they are in the other corner) */
@media (max-width:560px) { .maptop.choosing .mypile { right:auto;left:14px; } }
.gline { display:flex; flex-wrap:nowrap; justify-content:center; align-items:flex-start; padding:8px 0; }
.gcell { flex:none; justify-content:center; }
.gcell .card { flex:none; }
.rail .rtop .ib { border-radius:18px; font-size:34px; }
.rail .rtop .ib.pball { display:grid;place-items:center; }
.ballmark { display:block;width:40px;height:40px;border-radius:50%;border:4px solid #14110f;background:linear-gradient(#e53935 0 46%,#14110f 46% 54%,#fff 54%);position:relative; }
.ballmark::after { content:'';position:absolute;left:50%;top:50%;width:13px;height:13px;margin:-8px 0 0 -8px;border-radius:50%;background:#fff;border:3px solid #14110f; }
.pball.on { background:#ffd23f;box-shadow:0 0 0 4px #fff; }
.pickbar .btn[disabled] { opacity:.35; }
.pwarn { font:800 17px system-ui;color:#ffd23f; }
.pickbar { flex-direction:column; }
/* the buttons in one line, the menu in the corner; a rail too narrow for three (a phone) puts the other two under it, never above */
.rail .rtop { flex-wrap:wrap-reverse;gap:5px;justify-content:flex-end; }
.rail .rtop .ib { flex:none;box-sizing:border-box;width:var(--ib);height:var(--ib);min-width:0;padding:0;font-size:calc(var(--ib)*.54);border-radius:calc(var(--ib)*.28); }
.rail .rtop .ib.armed { font-size:calc(var(--ib)*.32)!important; }
.rail .rtop .ballmark { box-sizing:border-box;width:calc(var(--ib)*.72);height:calc(var(--ib)*.72); }
img { object-fit:contain; }
.dxc img { width:56px;height:56px; }
.pbi { display:inline-block;width:22px;height:22px;border-radius:50%;border:3px solid #14110f;background:linear-gradient(#e53935 0 46%,#14110f 46% 54%,#fff 54%);position:relative;vertical-align:middle;margin-right:6px;box-sizing:border-box; }
.pbi::after { content:'';position:absolute;left:50%;top:50%;width:7px;height:7px;margin:-4px 0 0 -4px;border-radius:50%;background:#fff;border:2px solid #14110f;box-sizing:border-box; }
.dxcount { display:flex;gap:22px;justify-content:center;flex-wrap:wrap;font:800 19px system-ui; }
.dxfilter { display:flex;gap:8px;justify-content:center;margin:6px 0; }
.sq { width:46px;height:46px;border-radius:10px;display:grid;place-items:center;background:#0006;border:2px solid #ffffff33;font-size:24px;opacity:.5;color:#fff; }
.sq.on { opacity:1;background:#2fa35b55;border-color:#2fd16b; }
.sq .pbi { margin:0; }
.sq:not(.on) .pbi { filter:grayscale(1); }
.card { padding-bottom:calc(var(--cw)*.04); }
.slot { display:flex;gap:8px;align-items:stretch; }
.slotb { flex:1;display:flex;align-items:center;gap:12px;min-height:64px;padding:6px 12px;border:3px solid #14110f;border-radius:16px;background:#fff;text-align:left;font:inherit; }
.slotb img { width:52px;height:52px;object-fit:contain; }
.slotb .words { display:flex;flex-direction:column; }
.slotb .b { font:900 20px system-ui; }
.slotb .sm { font:600 14px system-ui;opacity:.75; } .slotb { min-width:0; } @media (max-width:500px) { .slotb { gap:8px;padding:6px 8px; } .slotb img { width:40px;height:40px; } .slotb .b { font-size:18px!important; } .slotb .slai { font-size:16px;white-space:nowrap; } .slotx, .slotx.cards { min-width:50px;padding:0 4px;font-size:17px; } } .slotb .slai { font:800 17px/1.3 system-ui;display:flex;align-items:center;gap:8px;margin:2px 0; }
.lvtag { border:2px solid #14110f;border-radius:10px;padding:1px 9px;font:900 15px/1.3 system-ui;letter-spacing:0;color:#14110f;background:#8ecbff;white-space:nowrap; } @media (max-width:500px) { .slotb .slai { gap:5px;font-size:15px; } .slotb .lvtag { padding:0 6px;font-size:14px;border-width:1.5px; } } .lvtag.easy { background:#9be37a; } .lvtag.master { background:#ffb13d; } .tsub { display:flex;justify-content:center;align-items:center;gap:8px;font:800 17px/1.2 system-ui;letter-spacing:0;margin-top:2px; }
.slotx { min-width:64px; border:3px solid #14110f; border-radius:16px; background:#ffb3a8; font:900 20px system-ui; }
.slotx.armed { background:#e5383b; font-size:15px; }
.sheet .box.locinfo { height:auto;max-height:94vh;max-width:min(96vw,1080px);width:fit-content;overflow:auto;padding:14px 20px; }
.loctop { display:flex;gap:16px;align-items:center;justify-content:center;margin-bottom:10px; } .loctop .bigpile { --pw:88px;min-height:0;margin:0 8px 0 0;flex:none; } .loctx { display:flex;flex-direction:column;gap:6px;min-width:0; } .loctx .h2 { margin:0; } @media (max-height:499px) { .sheet .box.locinfo { padding:8px 16px; } .loctop { margin-bottom:4px; } .loctop .bigpile { --pw:50px; } .loctx { flex-flow:row wrap;align-items:center;gap:4px 14px; } .locinfo .hcap { margin:4px 0; } }
.locinfo .pbox { flex-direction:row;gap:8px;justify-content:center;padding:6px 12px; } .locinfo .pbox .b { font-size:26px; } .locinfo .pbox .words { font-size:15px;text-align:left;line-height:1.1; } .locinfo .piles { flex-wrap:wrap;gap:8px 12px; }
.pstat .status:has(+ .t-button) { font-size:15px!important;line-height:1.15!important;padding:0!important; } .pstat .btn.big { min-width:0!important;padding-left:18px!important;padding-right:18px!important;font-size:24px!important; }          /* beside Fight! there is room for four short lines, no more */
.glance, .hbox > .glcards, .loctop, .glc > .card { flex:none; }
@media (min-width:641px) { .locinfo .pbox .words { white-space:nowrap; } }
.glance { display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:10px; }
.glkind { background:#ffffff14;border-radius:14px;padding:6px 7px 7px;box-sizing:border-box;min-width:118px;max-width:100%; }
.glhead { display:flex;gap:8px;align-items:center;margin-bottom:5px;font:800 17px system-ui; } .glhead .tyb { width:28px;height:28px;font-size:15px;border-width:2px; } .glhead .tycount { font-size:20px;min-width:0; }
/* (the cards there can be very small: the ball stays big enough to see, round the same spot) */
.glance .been { --bb:max(15px,calc(var(--cw)*.135)); }
.glcards { display:flex;flex-wrap:wrap;gap:6px;justify-content:center; } .glc { display:flex;flex-direction:column;align-items:center;gap:4px;font:800 18px system-ui; }
.glq { width:100%;box-sizing:border-box;display:grid;place-items:center;border:3px solid #14110f;font-family:system-ui;font-weight:900;color:#fffd;text-shadow:0 3px 0 #0006;box-shadow:inset 0 0 0 400px #0f172a66; }
.dxc.dim { opacity:.28; }
.dxc.grey img { filter:grayscale(1) brightness(.9); }
.dxc.grey { opacity:.75; }
.mapwrap { overflow-x:auto!important;overflow-y:hidden!important;-webkit-overflow-scrolling:touch;touch-action:pan-x;scrollbar-width:none; }
.mapwrap::-webkit-scrollbar { display:none; }
.mapsp { position:absolute;left:0;top:0;pointer-events:none; }
.slotb, .slotb * { color:#14110f!important; }
.slotb .b { font-size:21px!important; }
.slotx { color:#14110f; }
.slotx.armed { color:#fff; }
.gcell { display:flex!important;flex-direction:column;align-items:center; }
.gline { gap:20px!important; }
.pilebay { position:relative; }
.pilebay .eye { position:absolute; border-radius:50%; background:#fff; color:#14110f; border:3px solid #14110f; display:grid; place-items:center; font:900 18px/1 Georgia,serif; }
.card { -webkit-touch-callout:none;-webkit-user-select:none;user-select:none; }
.bt.pl { flex-direction:column; }
.bt.pl .board { flex:none; width:100%; min-width:0; overflow-x:auto; overflow-y:hidden; }
.phead { flex:none;height:52px;display:flex;align-items:center;gap:10px;padding:0 10px; }
.ptr { flex:1;display:flex;align-items:center;gap:8px;font:900 20px system-ui;min-width:0; }
.ptr img { width:44px;height:44px;image-rendering:pixelated; }
.pstat { flex:none;height:78px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:14px;padding:4px 12px; }
.pstat .status { margin:0;flex:1;text-align:center;font-size:20px;max-width:420px; }
.pstat .pilebay { flex:none; }
.pfan { flex:none; display:flex; justify-content:center; align-items:flex-end; overflow:hidden; padding:6px 0 16px; box-sizing:border-box; }
.pfan.row { gap:0; }
.pfan .pc { flex:none;transform-origin:50% 100%;transition:transform .18s; }
.fanaway { position:fixed;left:0;right:0;bottom:0;display:flex;justify-content:center;align-items:flex-end;overflow:hidden;pointer-events:none;z-index:40;animation:fanaway .6s cubic-bezier(.5,0,.8,.4) forwards; }
.fanaway .pfan { height:100%!important; }
@keyframes fanaway { to{transform:translateY(120%) rotate(6deg);opacity:0} }
.phead.wide { height:68px;gap:14px; }
.phead.wide .ptr { flex:none;width:170px; }
.starts { position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);z-index:40;display:flex;align-items:center;gap:14px;padding:12px 28px;border-radius:20px;background:#1e88e5;color:#fff;border:5px solid #fff;box-shadow:0 0 0 4px #14110f,0 14px 30px #000a;font:900 clamp(22px,4.6vmin,40px)/1.1 system-ui;white-space:nowrap;pointer-events:none; } .starts.foes { background:#c1121f; } .starts svg { width:1.3em;height:1.3em;flex:none; }
.phead.wide .status { margin:0;flex:1;text-align:center;font-size:20px;line-height:1.15; }
.phead.wide .pilebay { flex:none; }
.phead.wide .btn.big { min-height:52px;font-size:22px;padding:6px 22px; }
.bt.pl .card { touch-action:none; }
.slot.t-over { outline:4px solid #7dff9c;background:#7dff9c33; }
.dxvs2 { display:flex; flex-wrap:wrap; gap:16px 26px; justify-content:center; align-items:flex-start; max-width:98vw; }
.dxv2 { display:flex;flex-direction:column;align-items:center;gap:6px; }
.dxturn { flex:none;filter:drop-shadow(0 8px 8px #0008); } .dxturn .card { box-shadow:none; } .dxback { border-radius:var(--round);border:calc(var(--round)*.35) solid #14110f;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:#fff;box-sizing:border-box; } .dxback > .t-art, .dxback svg { width:100%;height:100%; }
.dxq2 { font:900 64px Georgia,serif;color:#ffffff88; } .dxlab { font:800 15px system-ui;opacity:.85; }
/* what is true of a card is plain words; what you can switch is a switch. Both keep their places whatever they say */
.dxplace { font:800 15px system-ui;color:#fffc;text-align:center;cursor:pointer;max-width:100%; } .dxinfo { display:grid;grid-template-columns:1fr 1fr;align-items:center;min-height:46px; } .dxinfo.two { grid-template-columns:1fr; } .dxplace { white-space:nowrap;overflow:hidden;text-overflow:ellipsis; } .dxv2 { min-width:0; }
.dxmark { display:flex;align-items:center;justify-content:center;gap:7px;min-height:44px;font:700 15px system-ui;color:#fff9;cursor:pointer;white-space:nowrap; } .dxmark.on { color:#fff; } .dxmark:not(.on) .pbi, .dxmark .si { filter:grayscale(1);opacity:.7; }
.dxtog { display:flex;align-items:center;justify-content:center;gap:9px;min-height:44px;padding:0 10px;border:0;border-radius:12px;background:#fff2;color:#fff;font:800 15px system-ui;white-space:nowrap;cursor:pointer; } .dxsw { position:relative;flex:none;width:44px;height:26px;border-radius:13px;background:#0009;border:2px solid #fff9;box-sizing:border-box;transition:background .15s; } .dxsw::after { content:'';position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .15s; } .dxtog.on .dxsw { background:#e0a100;border-color:#fff; } .dxtog.on .dxsw::after { transform:translateX(18px); }
.dxsays { display:contents; } .dxv2.left { flex-direction:row-reverse;gap:8px; } .dxv2.left .dxsays { display:flex;flex-direction:column;gap:16px;width:92px; } .dxv2.left .dxplace { line-height:1.25; white-space:normal; } .dxv2.left .dxinfo { display:flex;flex-direction:column;align-items:stretch;gap:16px; } .dxv2.left .dxmark, .dxv2.left .dxtog { flex-direction:column;gap:5px;padding:7px 0; }
/* a version you never had: a dark card with only its shape on it */
.card.sil { background:linear-gradient(#37474f,#1c262b); } .card.sil * { visibility:hidden; } .card.grid.sil .art { top:calc(var(--cw)*.3);right:calc(var(--cw)*.13);width:calc(var(--cw)*.7);height:calc(var(--cw)*.7); } .card.sil .art > *, .card.sil .art > * * { visibility:visible; } .card.sil .art > * { filter:brightness(0);opacity:.8; }
.sheet .dxone { display:flex;flex-direction:column;gap:8px;padding:10px;overflow:hidden; } .dxtop { flex:none;display:flex;align-items:center;gap:8px;min-height:48px; } .dxtop .btn { flex:none;margin:0;padding:8px 14px;min-height:46px;font-size:18px; } .dxname { flex:1;min-width:0;text-align:center;color:#fff;line-height:1.2; } .dxname .b { display:block;font:900 20px system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; } .dxname .sm { display:block;font:700 12px system-ui;white-space:nowrap;opacity:.75; }
.dxvs2 { overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding:8px 4px;box-sizing:border-box;flex:1;min-height:0;align-content:safe center;max-width:none; }
.balls { display:flex;flex-wrap:wrap;gap:3px;justify-content:center;max-width:100%; }
.balls svg { width:19px;height:19px; }
.me { margin-top:auto;display:flex;flex-direction:column;align-items:center;gap:4px;padding-top:6px; }
.me img { image-rendering:pixelated; }
.rail .trainer .balls { margin-top:2px; }
.avc img { flex:none; }
.board .col { justify-content:center!important; }
.me img { width:92px;height:92px; }
.top.maptop { position:absolute;left:0;right:0;top:env(safe-area-inset-top);z-index:6;pointer-events:none;min-height:60px; }
.top.maptop>* { pointer-events:auto; }
.top.maptop .topl, .top.maptop .t { pointer-events:none; }
.tscene { flex:none; }
.bt.pl { position:relative; }
.prail { position:absolute; right:0; bottom:0; z-index:1; display:flex; flex-direction:column; align-items:center; gap:10px; padding:8px 6px; box-sizing:border-box; pointer-events:none; }
.prail .trainer { display:flex;flex-direction:column;align-items:center;gap:4px;font-size:18px; }
.prail .me { margin-top:0; }
.pfan { position:relative;z-index:2; }
.tsp > img { width:min(100%,120px);height:auto;aspect-ratio:1;image-rendering:pixelated;filter:drop-shadow(0 4px 0 #0007); }
.prail .trainer > .tsp > img { width:132px; }
.prail .rbar { display:flex;gap:10px;justify-content:flex-end;width:100%;pointer-events:auto; }
.prail .pilebay, .prail .btn, .prail .ib { pointer-events:auto; }
.prail .status.small { font-size:16px;line-height:1.15;margin:0;text-align:center; }
.prail { overflow:visible; }
.card.tgt { z-index:6;outline:6px solid #fff35c;outline-offset:2px;box-shadow:0 0 0 12px #ffd23f88,0 0 46px 16px #ffd23fcc;animation:tgtp .8s ease-in-out infinite; }
.card.tgt::after { content:'TAP';position:absolute;left:50%;top:-16px;transform:translateX(-50%);background:#ffd23f;color:#14110f;font:900 20px system-ui;padding:4px 16px;border-radius:999px;border:3px solid #14110f;z-index:7;box-shadow:0 3px 0 #0007; }
/* one size of token on every card; only where a card has two or more are they smaller, to fit on its art */
.sts { position:absolute;z-index:4;top:calc(var(--cw)*.175);right:calc(var(--cw)*.02);width:calc(var(--cw)*.47);display:flex;flex-wrap:wrap;justify-content:flex-end;gap:calc(var(--cw)*.01);--token:calc(var(--cw)*.28);line-height:0; } .sts.n2 { --token:calc(var(--cw)*.228); } .sts.n3 { --token:calc(var(--cw)*.19); }
/* a card that loses this round is grey, all but the tokens on it */
.card.out { background:#8d8d8d; } .card.out > .wkt2, .card.out > .cbox, .card.out > .ab, .card.out > .faces { filter:grayscale(1) brightness(.72); }
.stl { display:flex;flex-direction:column;gap:14px;width:100%; } .stw { --token:76px;display:flex;gap:16px;align-items:center;text-align:left; } .stx { flex:1;min-width:0;font-size:18px;line-height:1.3; } .stx > .b { font-size:22px;font-weight:900; }
.card.both { z-index:5; }
.duo { position:absolute;left:3px;top:calc(50% - 5px - var(--cw)*1.4);height:calc(var(--cw)*1.4);pointer-events:none;border-radius:calc(var(--cw)*.1 + 6px);--d:#ffe23c; } .duo.mine { top:calc(50% + 5px); } .duo.d1 { --d:#4fe0ff; }
.duo::before { content:'';position:absolute;z-index:8;inset:-7px;border:6px solid var(--d);border-radius:inherit;box-shadow:0 0 0 2px #14110f,inset 0 0 0 2px #14110f,0 0 26px 4px var(--d); } .duo.d1::before { inset:3px;border-radius:calc(var(--cw)*.08); }
.duob { position:absolute;z-index:9;bottom:calc(var(--cw)*.16);pointer-events:auto;min-width:calc(var(--cw)*.74);min-height:max(48px,calc(var(--cw)*.36));padding:0 8px;border:4px solid #14110f;border-radius:999px;background:var(--d);color:#14110f;font:900 calc(var(--cw)*.21)/1 system-ui;white-space:nowrap;box-shadow:0 5px 0 #14110f,0 0 0 4px #fff;cursor:pointer;animation:duop .8s ease-in-out infinite alternate; } @keyframes duop { to { scale:1.07; } } @media (prefers-reduced-motion:reduce) { .duob { animation:none; } }
.card.notgt { opacity:.45;filter:saturate(.55) brightness(.85); }
/* whose move it is while you choose: in full colour with a white edge, the move it uses lit and the others faded */
.card.asker { z-index:7; } .card.asker:not(.tgt) { box-shadow:0 0 0 5px #fff,0 0 30px 8px #fff9; }
.card.asker .f:not(.hot) { opacity:.4; } .card.asker .f.hot { z-index:3;background:#ffd23f;outline:calc(var(--cw)*.012 + 1px) solid #e5383b;outline-offset:calc(var(--cw)*-.006);box-shadow:none;animation:askp .8s ease-in-out infinite; } @keyframes askp { 50% { background:#fff9a8; } }
.debut { position:fixed;inset:0;z-index:60;overflow:hidden;background:#05060c;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center; --dbc:#3d6bff; } .debut.red { --dbc:#ff4438; } .debut.oak { --dbc:#43c05a; }
.dbrays { position:absolute;inset:-50%;opacity:0;transition:opacity .5s;background:repeating-conic-gradient(from 0deg at 50% 46%,color-mix(in srgb,var(--dbc) 62%,#05060c) 0 9deg,color-mix(in srgb,var(--dbc) 30%,#05060c) 9deg 18deg);animation:dbturn 60s linear infinite; } .debut.lit .dbrays { opacity:1; } @keyframes dbturn { to { transform:rotate(360deg); } }
.dbmid { position:relative;flex:1;width:100%;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding-top:env(safe-area-inset-top); }
.dbwho > img { width:min(64vw,44vh,420px)!important;height:min(64vw,44vh,420px)!important;image-rendering:pixelated; } .debut:not(.lit) .dbwho > img { filter:brightness(0) drop-shadow(0 0 2px #8fa4d8) drop-shadow(0 0 16px #6f86c4);animation:dbwait 2.6s ease-in-out infinite; } .debut.lit .dbwho > img { filter:drop-shadow(0 10px 0 #0006);animation:dbland .5s cubic-bezier(.2,1.5,.4,1) both; }
@keyframes dbwait { 50% { transform:translateY(-6px); } } @keyframes dbland { from { transform:scale(1.7);filter:brightness(4); } }
.dbname { position:relative;text-align:center;margin-top:-10px;transform:rotate(-3deg);animation:dbslam .45s .28s cubic-bezier(.2,1.4,.4,1) both; } .dbt { font:800 clamp(18px,3vmin,26px)/1.2 system-ui;color:#fff; } .dbn { font:900 clamp(48px,11vmin,104px)/1 system-ui;letter-spacing:.02em;text-transform:uppercase;color:#ffd23f;-webkit-text-stroke:3px #14110f;paint-order:stroke fill;text-shadow:0 6px 0 #14110f; } @keyframes dbslam { from { transform:rotate(-3deg) scale(3);opacity:0; } }
.dbteam { position:absolute;left:0;right:0;top:50%;transform:translateY(-62%);display:flex;justify-content:space-between;padding:0 2%; } .dbteam .pix > img { width:min(23vw,210px)!important;height:min(23vw,210px)!important; } .dbteam > * { animation:dbrise .5s ease-out both; } @keyframes dbrise { from { transform:translateY(40px);opacity:0; } }
.dbflash { position:absolute;inset:0;background:#fff;pointer-events:none;animation:dbflash .7s ease-out both; } @keyframes dbflash { to { opacity:0; } }
.dbsnow { position:absolute;inset:0;pointer-events:none; } .dbflake { position:absolute;top:-10px;width:8px;height:8px;background:#fff;opacity:.85;animation:dbfall 6s linear infinite; } @keyframes dbfall { to { transform:translate(40px,105vh); } }
.dbsay { position:relative;flex:none;width:min(94vw,760px);min-height:170px;margin:0 0 calc(18px + env(safe-area-inset-bottom));padding:20px 24px;background:#fff;color:#14110f;border:5px solid #14110f;border-radius:16px;box-shadow:inset 0 0 0 4px #fff,inset 0 0 0 7px var(--dbc);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center; } .dbsay .words { font:700 clamp(20px,3vmin,26px)/1.35 system-ui; } .dbnext { font-size:22px;animation:blink 1.2s ease-in-out infinite; }
@media (max-height:520px) { .sheet .s224 > img { width:130px!important;height:130px!important; } .dbsay { min-height:0;padding:10px 20px;gap:6px;margin-bottom:8px; } .dbsay .words { font-size:18px; } .dbmid { flex-direction:row;gap:24px; } }
@media (prefers-reduced-motion:reduce) { .debut * { animation:none!important; } .dbflash,.dbsnow { display:none; } }
.elpick { display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0; }
.askw { display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;justify-content:center; } .askm { display:block;white-space:pre-line;background:#ffd23f;color:#14110f;border-radius:10px;padding:2px 10px;font-weight:900; }
@keyframes tgtp { 50%{transform:scale(1.035);box-shadow:0 0 0 18px #ffd23f55,0 0 60px 22px #ffd23fff} }
.oakgo { display:flex;gap:14px;justify-content:center;align-items:center;margin-top:6px; }
.oakgo .btn.big { min-height:64px;font-size:26px;padding:8px 40px; }
.oakgo .btn[disabled] { opacity:.4; }
.leadtalk { width:min(780px,calc(100vw - 24px));gap:12px; }
.leadtalk .bubble { min-width:0; box-sizing:border-box; }
.leadimg > img { width:clamp(96px,27vw,250px); }
.leadtalk .bubble { font-size:clamp(18px,3.1vw,28px);padding:18px 22px;border-radius:24px; }
.leadtalk .bubble .who { font-size:clamp(22px,3.6vw,34px); }
.home { width:min(780px,calc(100vw - 24px));max-width:100%;box-sizing:border-box; } .homet { font:800 clamp(16px,2.6vw,23px)/1.25 system-ui;text-align:center;text-wrap:balance;margin-bottom:8px; } .homes { display:flex;flex-wrap:wrap;gap:8px;justify-content:center; }
.homeat.lost { max-width:100%;box-sizing:border-box; } .homeat.lost .homec { flex-wrap:wrap; }
.homeat { border:3px solid #14110f;border-radius:14px;padding:6px 10px 14px;color:#fff;text-align:center; } .homep { font:800 clamp(14px,2.1vw,19px) system-ui;text-shadow:0 1px 2px #000a; } .homec { display:flex;justify-content:center;gap:6px;margin-top:4px; }
.homem { position:relative;background:#fffdf4;border-radius:10px;padding:3px; } .homem img { display:block;width:clamp(48px,8.5vw,76px);height:clamp(48px,8.5vw,76px);object-fit:contain; }
@media (max-height:500px) { .home { width:min(960px,calc(100vw - 24px)); } .homet { font-size:15px;margin-bottom:3px; } .homes { gap:5px; } .homeat { padding:2px 7px 4px;display:flex;align-items:center;gap:8px; } .homep { font-size:13px; } .homec { margin-top:0; } .homem img { width:38px;height:38px; } .homeat.lost { min-width:0; } .homeat.lost .homep { max-width:170px;flex:0 1 auto; } .homeat.lost .homec { flex:0 1 auto;min-width:0; } }
.fhead { font:900 clamp(22px,4.4vmin,36px)/1.15 system-ui;color:#fff; } .flow { display:flex;align-items:center;justify-content:center;gap:14px;flex:none; } .flow .fteam, .flow .fgo { flex-wrap:nowrap; } .scr .center .flow .btn.big { min-width:170px; } .fteam + .fpick + .fgo, .fgo { align-items:center;flex-wrap:nowrap; } .scr .center .fgo .btn.big { min-width:170px; } .fgo .hturnb { width:64px;height:60px; }
.fteam, .fpick, .fgo { display:flex;flex-wrap:wrap;gap:8px;justify-content:center;flex:none; } .fslot { display:grid;place-items:center;border-radius:12px;background:#0005;border:3px solid #f0c850;color:#ffe08a;font:900 30px Georgia,serif; } .fslot.none { border-style:dashed;opacity:.7; } .fslot .pix, .fslot img, .fone .pix, .fone img { display:block;width:100%;height:100%;object-fit:contain;image-rendering:pixelated; } .fslot, .fone { overflow:hidden;box-sizing:border-box; }
.fone { position:relative;padding:2px;border:3px solid #14110f;border-radius:12px;background:#fffdf4;cursor:pointer; } .fone.on { border-color:#ffb703;box-shadow:0 0 0 3px #ffd23f;background:#fff2b8; } .fok { position:absolute;right:2px;top:2px;width:22px;height:22px;border-radius:50%;background:#17803d;color:#fff;font:900 15px/22px system-ui; }
.homeleg { font:900 clamp(21px,3.6vw,32px)/1.15 system-ui;color:#ffe07a;text-align:center;text-shadow:0 2px 0 #14110f,0 0 18px #ffb703;margin-bottom:4px;animation:legin .5s .5s cubic-bezier(.2,1.5,.4,1) both; } @keyframes legin { from { transform:scale(.2);opacity:0; } }
.homes { align-items:center; } .homeat.leg { border-color:#ffd23f;animation:legglow 1.4s ease-in-out infinite; } @keyframes legglow { 0%,100% { box-shadow:0 0 0 2px #ffd23f,0 0 12px 2px #ffb70399; } 50% { box-shadow:0 0 0 5px #ffd23f,0 0 34px 10px #ffb703cc; } }
.homeat.leg .homec { align-items:center; } .homem.leg { overflow:visible;margin:0 16px 4px;background:repeating-conic-gradient(from 0deg,#ffe48f 0 15deg,#fff6d0 15deg 30deg); } .homem.leg img { width:clamp(72px,12vw,110px);height:clamp(72px,12vw,110px); } .homem.leg .homen { position:absolute;bottom:-9px;left:50%;transform:translateX(-50%);font:900 16px system-ui;padding:3px 10px;border-radius:9px;border:2px solid #14110f;white-space:nowrap;background:#e5383b;color:#fff;animation:legpop 1.4s ease-in-out infinite; } @keyframes legpop { 50% { transform:translateX(-50%) scale(1.12); } }
@media (min-width:860px) { .home:has(.homeleg) { width:max-content;max-width:calc(100vw - 24px);align-self:center; } .home:has(.homeleg) .homes { max-width:none; } }
@media (max-width:560px) { .home:has(.homeleg) .homes { gap:5px; } .home:has(.homeleg) .homeat { padding:4px 6px 11px; } .home:has(.homeleg) .homep { font-size:13px; } .homem.leg img { width:64px;height:64px; } }
@media (max-height:500px) { .homeleg { font-size:20px;margin-bottom:0; } .home:has(.homeleg) .homeat:not(.lost) { display:block;padding:2px 7px 9px; } .homem.leg { margin:0 24px; } .homem.leg img { width:54px;height:54px; } }
@media (min-width:860px) and (min-height:501px) and (max-height:900px) { .center:has(.homeleg) .leadtalk img { width:120px!important;height:auto!important; } .center:has(.homeleg) { padding-top:8px; } } @media (prefers-reduced-motion:reduce) { .homeleg, .homeat.leg, .homem.leg .homen { animation:none; } }
.hfast { font-size:.92em; } .timeline { white-space:nowrap; }  .hways { display:flex;gap:10px;justify-content:center;flex:none; } .hway { min-height:50px;padding:4px 18px;border-radius:14px;border:3px solid #f0c850;background:#0005;color:#ffe08a;font:800 clamp(17px,2.6vmin,21px) system-ui; } .hways { flex-wrap:wrap; } @media (min-width:561px) { .hways { flex-wrap:nowrap;gap:8px; } .hway { padding:4px 11px;white-space:nowrap;font-size:clamp(16px,2.25vmin,20px); } } .hwayline { width:12px; } @media (max-width:560px) { .hway { min-height:46px;padding:2px 12px;font-size:17px; } .hwayline { width:100%;height:0; } .hcasebox .helites { gap:8px 0;width:100%; } .helites .helite { min-width:0;width:24.9%; } .hcasebox .h2 { display:none; } } .took > :first-child { flex:none; } @media (max-height:500px) { .hway { min-height:44px;padding:2px 12px; } .took .home { width:auto;flex:1;min-width:0; } }
.hway.on { background:#f0c850;color:#3a2400; }
/* what a victory means for you: lines that are all alike, a small ball before each */
.vlist { min-width:min(780px,calc(100vw - 24px));display:flex;flex-direction:column;gap:clamp(6px,1vh,12px);--vf:clamp(18px,2.9vw,26px);--vb:calc(var(--vf)*.95);--vg:calc(var(--vf)*.5); } .vline { display:flex;align-items:flex-start;gap:var(--vg);font:800 var(--vf)/1.25 system-ui;text-align:left; } .vline > :last-child { flex:1;min-width:0; }
.vline .ballmark { flex:none;box-sizing:border-box;width:var(--vb);height:var(--vb);margin-top:calc((var(--vf)*1.25 - var(--vb))/2);border-width:2px; } .vline .ballmark::after { width:30%;height:30%;box-sizing:border-box;margin:0;transform:translate(-50%,-50%);border-width:2px; }
.turnsline { display:flex;flex-wrap:wrap;gap:0 1em; } .vline .homeleg { font-size:1.15em;line-height:1.1;text-align:left;margin:0;transform-origin:0 50%; } .vlist .homes { justify-content:flex-start;padding-left:calc(var(--vb) + var(--vg)); }
.vlist .homes:has(.leg) { margin-top:6px; } @media (max-width:560px) { .vlist { --vf:clamp(14px,4.15vw,20px); } .vlist .homes { padding-left:0; } } .turnsline .nb, .turnsline .pb { white-space:nowrap; } @media (max-height:500px) { .vlist { gap:3px;--vf:17px; } .vlist:not(:has(.leg)) { width:min(780px,calc(100vw - 24px)); } } @media (max-width:560px) and (max-height:700px) { .scr .center:has(.vlist) { gap:9px; } }
.scr .center .btn.big { min-width:clamp(220px,34vw,320px);min-height:72px;font-size:clamp(24px,3.6vw,34px); }
.scr .center .banner { font-size:clamp(46px,8vw,78px); }
.scr .center { gap:clamp(14px,2.6vh,28px); }
.pilebay .eye { width:46px;height:46px;font-size:28px;bottom:8px;right:8px;pointer-events:auto;z-index:9;cursor:pointer; }
.board .fieldw { flex:1;min-width:0;height:100%;display:flex;justify-content:center;align-items:stretch;gap:6px; }
.prail .rbar .ib { width:68px;height:68px;font-size:34px;border-radius:18px; }
.prail .rbar .ib.armed { height:68px;font-size:20px!important; }
.phead .ib, .top .ib { width:60px;height:60px;font-size:30px;border-radius:16px; } @media (max-width:699px) { .phead .ib { width:46px;height:44px;font-size:24px;border-radius:12px; } }
.slotrow { display:flex;gap:12px;justify-content:center;flex-wrap:wrap; }
.slotc { width:130px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 6px;border-radius:16px;border:3px solid #14110f;background:#fff8e1;font:800 18px system-ui;color:#14110f; }
.slotc img { width:96px;height:96px;image-rendering:pixelated; }
.slotc.unk { background:#cfd8dc; }
.slotc .q { width:96px;height:96px;display:grid;place-items:center;font:900 64px system-ui;color:#546e7a; }
.bt.pl .board, .board .fieldw { align-items:center; }
.bt.pl .board .col, .board .fieldw .col { justify-content:center;height:auto;align-self:center;gap:8px;padding:6px 3px; }
.board .card.mov { box-shadow:0 0 0 3px #ffffffaa,0 8px 14px #0007;cursor:grab; }
.cball { position:absolute;border-radius:50%;border:4px solid #14110f;background:linear-gradient(#e5383b 0 46%,#14110f 46% 54%,#fff 54%);box-shadow:0 6px 16px #0006;display:grid;place-items:center;opacity:0; }
.cball .dot { width:34%;height:34%;border-radius:50%;background:#fff;border:4px solid #14110f;box-sizing:border-box; }
.cring { position:absolute;border-radius:50%;border:5px solid #ffd23f;opacity:0;pointer-events:none; }
.ctxt { position:absolute;transform:translate(-50%,0);font:900 30px system-ui;color:#fff;text-shadow:0 2px 0 #14110f,0 0 10px #14110f;opacity:0;white-space:nowrap; }
.bt.pl .pfan.pslide { overflow-x:auto;overflow-y:hidden;justify-content:flex-start;padding-top:12px;padding-left:5px;padding-right:5px;-webkit-overflow-scrolling:touch;scrollbar-width:none;touch-action:pan-x;overscroll-behavior-x:contain; }
.pfan.pslide::-webkit-scrollbar { display:none; }
.pfan.pslide .pc { touch-action:pan-x; }
.pfan.pslide.more-r { -webkit-mask-image:linear-gradient(90deg,#000 95%,transparent);mask-image:linear-gradient(90deg,#000 95%,transparent); }
.pfan.pslide.more-l { -webkit-mask-image:linear-gradient(90deg,transparent,#000 5%);mask-image:linear-gradient(90deg,transparent,#000 5%); }
.pfan.pslide.more-l.more-r { -webkit-mask-image:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent);mask-image:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent); }
.bt.pl .pfan { position:relative;z-index:20;overflow:visible; }
.bt.pl .prail { z-index:21; }          /* over the hand, whose strip is as wide as the screen: else it takes the touch meant for Fight! */
.bt.pl .board { z-index:1; }
.prail .pilebay { margin:0; }
/* your turn to put a card down: the open spots ask for it; and how many against how many */
.vsn { font:900 26px system-ui;color:var(--gold);text-align:center;white-space:nowrap;text-shadow:0 2px 0 #0006; } .phead .vsn { font-size:22px; }
.prail .status.small.now { font-size:20px;color:var(--gold); }
.pfan .pc.sel, .pfan .pc.up { z-index:30; }
/* the Hall of Fame: a room in pixels (fame.js, the engine's t.room), the pages that come out of its things, and the ceremony when you become Champion */
.hofdoors { --far:#141a3c;--wall:radial-gradient(ellipse at 50% 60%,#34407f,#141a3c 75%);--door:linear-gradient(90deg,#7a1322,#a3203a 50%,#7a1322);--trim:#e9bf4e; }
.hsign { display:inline-block;padding:10px 34px;font:900 clamp(24px,5vw,46px)/1.1 Georgia,serif;letter-spacing:.04em;color:#4a2c00;background:linear-gradient(#ffeaa3,#d9a437 55%,#b57d1c);border-radius:10px;box-shadow:inset 0 0 0 3px #fff6,0 0 0 4px #6b4508,0 8px 18px #0008;text-shadow:0 1px 0 #fff8;text-align:center; }
.hall, .hceremony { background:#141a3c;color:#fff; } .hall > .hsign { position:absolute;left:50%;top:calc(max(0px,env(safe-area-inset-top)) + 12px);transform:translateX(-50%);white-space:nowrap;font-size:clamp(22px,4.4vmin,40px);padding:8px 28px; } .hall > .btn { position:absolute;left:50%;bottom:calc(max(0px,env(safe-area-inset-bottom)) + 14px);transform:translateX(-50%);min-width:150px; } .hall > .btn:active { transform:translate(-50%,3px); }
.htouch { cursor:pointer; } .htouch::before { content:'';position:absolute;inset:-3%;border-radius:12px;box-shadow:0 0 0 3px #ffe9a000,0 0 24px 4px #ffe9a000;transition:box-shadow .15s; } .htouch:active::before { box-shadow:0 0 0 3px #ffe9a0,0 0 24px 4px #ffe9a0aa; } .htouch .t-plate { font-size:clamp(16px,2.7vmin,23px);white-space:nowrap; }
.hglow { position:absolute;inset:-45%;background:radial-gradient(ellipse,#58f0d84d,#58f0d800 62%);pointer-events:none;display:none; } .lit .hglow { display:block;animation:hglow 3.2s ease-in-out infinite; } @keyframes hglow { 50% { opacity:.45; } }
.hflame { pointer-events:none; } .hflame::before { content:'';position:absolute;inset:-70%;background:radial-gradient(circle,#ff9a3c55,#ff9a3c00 60%); } .hfl { display:block;position:absolute;inset:0;opacity:0;animation:hflame .54s steps(1) infinite; } .hfl img { width:100%;height:100%;display:block; } .hfl.f0 { opacity:1; } .hfl.f1 { animation-delay:-.36s; } .hfl.f2 { animation-delay:-.18s; } @keyframes hflame { 0% { opacity:1; } 33.3% { opacity:0; } }
.hgold { pointer-events:none;display:flex;align-items:flex-end;justify-content:center; } .hgold .t-art, .hgold > span { display:flex;height:100%;width:100%;align-items:flex-end;justify-content:center; } .hgold img { width:100%;height:100%;object-fit:contain;object-position:50% 100%; } .hgold img, .hgoldbig img { filter:grayscale(1) brightness(1.45) contrast(.95) sepia(1) saturate(3.2) hue-rotate(-4deg) drop-shadow(0 2px 0 #5a3a08); }
/* its pages */
.hofpage { position:relative;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:12px;padding:16px;border-radius:14px;color:#fff;text-align:center; } .hofpage > .btn { flex:none;min-width:180px; } .hofin { flex:1;min-height:0;width:100%;display:flex;flex-direction:column;align-items:center;gap:12px; }
.hpc { background:linear-gradient(#c8d0e8,#8f9bc4);box-shadow:inset 0 0 0 4px #161a38,inset 0 4px 0 6px #fff8,0 14px 40px #000a; } .hpc > .hofin { box-sizing:border-box;padding:12px;color:#06302e;border:5px solid #161a38;border-radius:6px;background:repeating-linear-gradient(#0000 0 3px,#0b6b6412 3px 6px),linear-gradient(#d4fff6,#63d0c6); }
.hpctop { flex:none;width:100%;display:flex;align-items:center;justify-content:center;gap:14px; } .hpcno { flex:1;font:900 clamp(34px,7vmin,58px)/1 Georgia,serif;color:#0b3f46; } .hpcno .sm { display:block;font:800 clamp(16px,2.6vmin,21px)/1.3 system-ui;letter-spacing:.04em; } .hturnb { flex:none;width:76px;height:76px;border-radius:14px;border:3px solid #161a38;background:#0f6f6c;color:#fff;font:900 46px/1 system-ui;padding:0 0 8px;box-shadow:0 4px 0 #161a38; } .hturnb:disabled, .hturnb.off { opacity:.25; }
.hteam { flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center; } .hrows { display:flex;flex-wrap:wrap;gap:8px;justify-content:center; } .hone { display:flex;flex-direction:column;align-items:center;cursor:pointer; } .hmon { display:block;flex:none;filter:drop-shadow(0 4px 0 #0004); } .hmon > img { width:100%;height:100%;object-fit:contain;object-position:50% 100%;image-rendering:pixelated; } .hname { font:800 17px/1.2 system-ui;margin-top:4px; } .hlv { font:600 16px/1.2 system-ui;opacity:.85; }
.hpc.side > .hofin { display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);gap:4px 12px;padding:8px; } .side .hpctop { grid-column:1; } .side .hteam, .side .hempty { grid-column:1;grid-row:2; } .hpc.side .hpcmore { grid-column:2;grid-row:1 / 3;justify-content:center;padding:4px; }
.hpcmore { flex:none;width:100%;display:flex;flex-direction:column;align-items:center;gap:6px;box-sizing:border-box;padding:10px 8px;border-radius:8px;background:#161a38;color:#fff; } .hpcmore .hrowof { gap:4px; } .hpcmore .hbn { white-space:nowrap; } .hwho { display:grid;place-items:center;box-sizing:border-box;background:#161a38;color:#ffe08a;font:900 clamp(30px,6vmin,50px)/1 Georgia,serif; } .helite:not(.got) .hwho > * { filter:none; }
.hempty { flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;max-width:440px;font:700 clamp(18px,3vmin,24px)/1.35 system-ui; } .hq { font:900 110px/1 Georgia,serif;opacity:.3; }
.hcasebox { background:linear-gradient(#a86838,#704020);box-shadow:inset 0 0 0 4px #161a38,inset 0 3px 0 6px #e0a060,0 14px 40px #000a; } .hcasebox > .hofin { box-sizing:border-box;padding:12px;justify-content:space-evenly;border:4px solid #f0c850;border-radius:6px;background:radial-gradient(ellipse at 50% 30%,#6a3468,#3c1c40); } .hofpage .h2 { margin:0;color:#ffe9a0;font-family:Georgia,serif; } .hofpage .hcap { margin:0;color:#fff; }
.hbadges { flex:none;width:100%;display:grid;grid-template-columns:repeat(4,1fr);gap:14px 6px; } .hbadge { display:flex;flex-direction:column;align-items:center; } .hbadge img { width:100%;height:100%;display:block;image-rendering:pixelated; } .hbadge .pix { display:block; } .hbadge.got .pix { filter:drop-shadow(0 4px 0 #0006); } .hbn { font:800 clamp(16px,2.5vmin,20px)/1.2 system-ui;margin-top:6px; } .hbt { font:700 clamp(16px,2.5vmin,20px)/1.2 system-ui;color:#ffe08a; }
.helites { flex:none;display:flex;flex-wrap:wrap;justify-content:center;gap:8px 6px; } .helite { display:flex;flex-direction:column;align-items:center;min-width:76px; } .hpor { width:clamp(50px,9.4vmin,80px);height:clamp(50px,9.4vmin,80px);border:4px solid #f0c850;border-radius:6px;overflow:hidden; } .hpor svg { display:block;width:100%;height:100%; } .helite:not(.got) .hpor > * { filter:grayscale(1) brightness(.5); } .hgame { font:700 clamp(17px,2.8vmin,23px)/1.3 system-ui; } .hgame .b { font:900 1.5em Georgia,serif;color:#ffe08a; }
.hstatbox { background:linear-gradient(#f0ecf8,#a8a0bc);box-shadow:inset 0 0 0 4px #161a38,0 14px 40px #000a; } .hstatbox > .hofin { box-sizing:border-box;padding:14px 10px;border:4px solid #161a38;border-radius:6px;background:linear-gradient(#3c4a88,#1c2248); }
.hloyal { flex:none;display:flex;align-items:center;justify-content:center;gap:20px; } .hgoldbig, .hgoldbig .pix { display:block;flex:none; } .hgoldbig img { height:100%;width:auto;display:block;image-rendering:pixelated; } .hloyalt { text-align:left; } .hloyalt .sm { font:700 clamp(16px,2.6vmin,21px)/1.2 system-ui; } .hloyalt .b { display:block;font:900 clamp(32px,6.5vmin,54px)/1.1 Georgia,serif;color:#ffe08a; } .hsay { font:700 clamp(16px,2.6vmin,21px)/1.3 system-ui; }
.hhead { flex:none;font:800 clamp(17px,2.7vmin,22px)/1.2 system-ui;color:#ffe9a0;margin-top:4px; } .hrowof { flex:none;display:flex;justify-content:center;gap:6px;width:100%; } .hmini { flex:1 1 0;min-width:0;max-width:118px;display:flex;flex-direction:column;align-items:center; } .hmini .pix { height:clamp(54px,9vmin,84px);display:flex;align-items:flex-end; } .hmini img { height:100%;width:auto;max-width:100%;object-fit:contain;image-rendering:pixelated; } .hmini .hbn { margin-top:3px;font-size:clamp(14px,2.3vmin,18px);max-width:100%; } .hmini .hbt { font-size:clamp(14px,2.3vmin,18px); } .hmini.none img { filter:grayscale(1) brightness(.45); } .hmini.none .hbt { color:#c8d0e8; }
.hnever { flex:1;min-height:70px;width:100%;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;display:flex;flex-wrap:wrap;justify-content:center;align-content:flex-start;gap:6px;border-radius:6px;background:#0004;padding:8px;box-sizing:border-box; } .hnev { width:60px;height:60px;cursor:pointer; } .hnev .pix, .hnev img { width:100%;height:100%;display:block;object-fit:contain;image-rendering:pixelated; }
/* the ceremony */
.hwalk { animation:hwalk 1.7s linear both; } .hwalk img, .hball img { width:100%;height:100%;display:block; } .at-door .hwalk { visibility:hidden;animation:none; } @keyframes hwalk { 0% { transform:translateY(70vh); } 12% { transform:translateY(61vh) rotate(-2deg); } 25% { transform:translateY(52vh) rotate(2deg); } 37% { transform:translateY(44vh) rotate(-2deg); } 50% { transform:translateY(35vh) rotate(2deg); } 62% { transform:translateY(26vh) rotate(-2deg); } 75% { transform:translateY(17vh) rotate(2deg); } 88% { transform:translateY(8vh) rotate(-2deg); } 100% { transform:none; } }
.hball { z-index:2;animation:hball .55s cubic-bezier(.5,0,.9,.6) both; } @keyframes hball { 0% { transform:translateY(var(--from)) rotate(-300deg); } 70% { transform:none; } 84% { transform:translateY(-60%); } 100% { transform:none; } }
.hsays { position:absolute;left:50%;bottom:7%;transform:translateX(-50%);width:min(620px,calc(100% - 28px));box-sizing:border-box;padding:16px 22px;border:4px solid #14110f;border-radius:20px;background:#fffdf4;color:#14110f;font:700 clamp(19px,3.2vmin,27px)/1.3 system-ui;box-shadow:0 6px 0 #0008;animation:hup .35s ease-out 1.5s both; } .hsays .who { display:block;color:#c0392b;font-weight:900; } @keyframes hup { from { opacity:0;transform:translate(-50%,24px); } }
.hlight { position:absolute;inset:0;background:radial-gradient(ellipse 70% 60% at 50% 46%,#1a2a66d9,#060818f5);opacity:0;transition:opacity .35s;pointer-events:none; } .at-one .hlight { opacity:1; } .at-all .hlight { opacity:.74; }
.halone { position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center; } .halone > .hmon { animation:hcome .5s cubic-bezier(.2,1.3,.4,1) both; } @keyframes hcome { from { transform:scale(.1);filter:brightness(4); } } .hbeam { position:absolute;left:50%;top:0;height:74%;width:min(86%,640px);transform:translateX(-50%);background:linear-gradient(#bff8ff66,#bff8ff14);clip-path:polygon(38% 0,62% 0,100% 100%,0 100%); } .halname { position:relative;margin-top:18px;font:900 clamp(40px,9vmin,76px)/1 Georgia,serif;color:#ffe08a;text-shadow:0 4px 0 #14110f; } .hallv { position:relative;margin-top:8px;font:800 clamp(24px,4.6vmin,36px)/1.1 system-ui; }
.hphoto { position:absolute;inset:0;box-sizing:border-box;padding:calc(max(0px,env(safe-area-inset-top)) + 14px) 14px calc(max(0px,env(safe-area-inset-bottom)) + 14px);display:flex;flex-direction:column;align-items:center;gap:10px; } .hplaque { flex:none;padding:12px 30px;text-align:center;color:#4a2c00;background:linear-gradient(#ffeaa3,#d9a437 55%,#b57d1c);border-radius:10px;box-shadow:inset 0 0 0 3px #fff6,0 0 0 4px #6b4508,0 8px 18px #0008; } .hno { font:900 clamp(26px,5.4vmin,46px)/1.1 Georgia,serif; } .hturn { font:700 clamp(19px,3.2vmin,26px)/1.3 system-ui; }
.hyou { display:block;flex:none;margin-top:auto; } .hyou img { height:100%;width:auto;display:block;filter:drop-shadow(0 6px 0 #0006); } .hphoto > .hteam { flex:none;max-width:1000px;margin-bottom:auto; } .hphoto .hname { font-size:clamp(17px,2.8vmin,23px); } .hphoto .hlv { font-size:clamp(16px,2.5vmin,20px); } .hdock { flex:none;display:flex;gap:12px;width:100%;justify-content:center; } .hdock .btn.big { flex:0 1 300px;min-width:0;padding:8px 6px;font-size:clamp(20px,3.4vmin,28px); }
@media (max-height:500px) { .hofpage { padding:8px;gap:6px; } .hofpage > .btn { min-height:46px;padding:4px 20px;font-size:18px; } .hofin { gap:5px; } .hall > .hsign, .hcasebox .h2 { display:none; } .hcasebox > .hofin { gap:4px; } .hbn { margin-top:2px; } .hstatbox > .hofin, .hcasebox > .hofin { padding:8px; overflow:auto;justify-content:flex-start; } .hturnb { width:60px;height:54px;font-size:34px; } .hbadges { grid-template-columns:repeat(8,1fr); } .hnever { flex:none; } .hplaque { padding:6px 22px; } .hyou { display:none; } .hphoto > .hteam { margin-top:auto; } .hdock .btn.big { min-height:48px; } .hall > .btn { min-height:48px;padding:4px 20px;font-size:19px; } .hsays { bottom:12px; } }
@media (prefers-reduced-motion:reduce) { .hfl, .hglow, .hwalk, .hball, .hsays, .halone > .hmon { animation:none!important; } }
/* the Pokédex that opens (openDex in table.js): .pdex is its screen, everything else stands around it; --u is a hundredth of the screen */
.pdex { overflow:visible; } .pdin { position:absolute;inset:0;perspective:calc(var(--u)*420); }
.pdbody { position:absolute;left:calc(var(--u)*-13);right:calc(var(--u)*-13);top:calc(var(--u)*-36);bottom:calc(var(--u)*-42);border:solid #d32f2f;border-width:calc(var(--u)*36) calc(var(--u)*13) calc(var(--u)*42);border-radius:calc(var(--u)*9);box-shadow:0 0 0 calc(var(--u)*1.2) #5f0f0f,0 calc(var(--u)*6) calc(var(--u)*14) #000a; }
.pdbody::before { content:'';position:absolute;inset:calc(var(--u)*-6);border:calc(var(--u)*6) solid #e3e7ea;border-radius:calc(var(--u)*3);box-shadow:0 0 0 calc(var(--u)*1) #5f0f0f,inset 0 0 0 calc(var(--u)*1) #26323a; }
.pdlens { position:absolute;left:calc(var(--u)*-6);top:calc(var(--u)*-32);width:calc(var(--u)*20);height:calc(var(--u)*20);box-sizing:border-box;border-radius:50%;border:calc(var(--u)*2.4) solid #fff;background:radial-gradient(circle at 34% 30%,#e1f7ff 0 14%,#4fc3f7 30%,#0277bd 78%);box-shadow:0 0 0 calc(var(--u)*1) #5f0f0f; }
.pdled { position:absolute;top:calc(var(--u)*-31);width:calc(var(--u)*5.5);height:calc(var(--u)*5.5);border-radius:50%;box-shadow:0 0 0 calc(var(--u)*.9) #5f0f0f; } .pdled.r { left:calc(var(--u)*20);background:#ff6b5e; } .pdled.y { left:calc(var(--u)*29);background:#ffe04a; } .pdled.g { left:calc(var(--u)*38);background:#5fd36a; }
.pdbtn { position:absolute;left:0;bottom:calc(var(--u)*-26);width:calc(var(--u)*13);height:calc(var(--u)*13);border-radius:50%;background:#26323a;box-shadow:0 0 0 calc(var(--u)*1) #5f0f0f; }
.pdbar { position:absolute;left:calc(var(--u)*20);bottom:calc(var(--u)*-32);width:calc(var(--u)*30);height:calc(var(--u)*16);border-radius:calc(var(--u)*2);background:#69c46d;box-shadow:0 0 0 calc(var(--u)*1) #5f0f0f; }
.pdpad { position:absolute;right:0;bottom:calc(var(--u)*-34);width:calc(var(--u)*22);height:calc(var(--u)*22);background:linear-gradient(#26323a,#26323a) center/100% 34% no-repeat,linear-gradient(#26323a,#26323a) center/34% 100% no-repeat; }
.pdscr { position:absolute;inset:calc(var(--u)*-.5);background:#0c1a22; }
.pdlid { position:absolute;left:calc(var(--u)*-13);right:calc(var(--u)*-13);top:calc(var(--u)*-8);bottom:calc(var(--u)*-42);transform-origin:0 50%;transform-style:preserve-3d;-webkit-transform-style:preserve-3d; }
.pdf,.pdb { position:absolute;inset:0;border-radius:calc(var(--u)*3) calc(var(--u)*3) calc(var(--u)*9) calc(var(--u)*9);backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:inset 0 0 0 calc(var(--u)*1.2) #5f0f0f; }
.pdf { background:linear-gradient(#e53935,#c62828); } .pdf::after { content:'';position:absolute;left:calc(var(--u)*10);top:46%;border:solid transparent;border-width:calc(var(--u)*7) calc(var(--u)*13) calc(var(--u)*7) 0;border-right-color:#ffd23f; }
.pdb { background:linear-gradient(90deg,#8e1b1b,#b32626);transform:rotateY(180deg); }
.prail .btn.big { width:calc(100% - 8px);min-width:0;box-sizing:border-box;padding:0 6px;min-height:64px;font-size:26px; }
.aiblurb { font:600 16px/1.3 system-ui;opacity:.9;margin-top:6px;max-width:420px; }
.card.grid { --hb:max(1px,calc(var(--cw)*.011));height:calc(var(--cw)*1.4);padding:0;gap:0;flex-wrap:nowrap;justify-content:flex-start;box-sizing:border-box; }
.card.grid .wkt2 { flex:none;display:flex;height:calc(var(--cw)*.075);color:#fff;font-weight:900;font-size:calc(var(--cw)*.046);text-shadow:0 1px 0 #0006; }
.card.grid .wkt2 .wt { display:flex; align-items:center; justify-content:center; white-space:nowrap; border-right:var(--hb) solid var(--ink); }
.card.grid .wkt2 .ww { display:flex; align-items:center; justify-content:center; white-space:nowrap; }
.card.grid .cbox { flex:none; position:relative; margin:0; padding:0; height:calc(var(--cw)*.5); overflow:visible; }
.card.grid .art { position:absolute; top:0; right:0; bottom:auto; width:calc(var(--cw)*.5); height:calc(var(--cw)*.5); padding:0; margin:0; border:0; border-radius:0; display:flex; align-items:flex-end; justify-content:center; overflow:hidden; }
.card.grid .nm { position:absolute;left:calc(var(--cw)*.03);top:calc(var(--cw)*.012);z-index:4;max-width:none;margin:0;overflow:visible;white-space:nowrap;line-height:1.1;font-size:calc(var(--cw)*.125); }
.card.grid .side { position:absolute;left:0;top:calc(var(--cw)*.17);width:calc(var(--cw)*.46);display:flex;flex-direction:column;align-items:flex-start;gap:calc(var(--cw)*.02);z-index:3;margin:0;padding:0; }
.card.grid .hprow { margin:0; }
.card.grid .hpc { margin:0;border-radius:0 calc(var(--cw)*.08) calc(var(--cw)*.08) 0;padding-left:calc(var(--cw)*.03);font-size:calc(var(--cw)*.12); }
.card.grid .lv { margin:0; padding:0 0 0 calc(var(--cw)*.03); }
.card.grid .ab { flex:none; margin:0; border-radius:0; border:solid var(--ink); border-width:var(--hb) 0; padding:0 calc(var(--cw)*.03); display:flex; align-items:center; background:#fff; font-weight:600; line-height:1.1; overflow:hidden; }
.card.grid .faces { flex:1 1 0;min-height:0;margin:0;gap:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,1fr); }
.card.grid .f { position:relative;display:block;margin:0;padding:0;border:0;border-right:var(--hb) solid var(--ink);border-bottom:var(--hb) solid var(--ink);border-radius:0;overflow:hidden;min-height:0;font-size:calc(var(--cw)*.068);line-height:calc(var(--cw)*.105);box-shadow:none; }
.card.grid .f:nth-child(2n) { border-right:0; }
.card.grid .f:nth-child(n+5) { border-bottom:0; }
.card.grid .f .n { float:left; display:grid; place-items:center; background:#fff; color:#14110f; border-right:var(--hb) solid var(--ink); border-bottom:var(--hb) solid var(--ink); font-weight:900; line-height:1; }
.card.grid .f .mt { display:block; padding:0 calc(var(--cw)*.02); min-width:0; }
.card.grid .f .gm { white-space:nowrap; }
.card.grid .f .gm .b { margin-right:.12em; }
.card.grid .f .ic { font-style:normal;margin:0 .05em; }
.card.grid .f .gm-h .ic { color:#d32f2f; }
.card.grid .f .gm-a .ic { color:#c62828; }
.card.grid .f .gm-b .ic { color:#1565c0; }
.card.grid .f .ag { color:#37474f; }
.card.grid .f .orw { font-style:normal; margin-right:.2em; opacity:.8; }
.card.grid .f.sz1 .mt, .card.grid .f.sz2 .mt { position:absolute; right:0; top:0; bottom:0; display:flex; align-items:center; justify-content:center; padding:0; line-height:1; }
.card.grid .f.sz1 .mt { font-size:calc(var(--cw)*.1); }
.card.grid .f.sz2 .mt { font-size:calc(var(--cw)*.085); }
.card.grid .f.sz2 .ag { font-size:.6em; }
.card.grid .ab { height:calc(var(--cw)*.15);font-size:calc(var(--cw)*.048)!important; }
.card.grid .f.blank { opacity:1; }
.card.grid .f.blank .n { opacity:1; }
.card.grid .wkt2 .wt { flex:4 1 0; }
.card.grid .wkt2 .ww { flex:6 1 0; }
.card.grid .art { border-left:var(--hb) solid var(--ink);border-bottom:var(--hb) solid var(--ink); }
.card.grid .cbox { background:var(--bg); }
.card.grid .wkt2 .wt { color:#14110f;text-shadow:none; }
.card.grid .f .eic { position:absolute;right:calc(var(--cw)*.012);bottom:calc(var(--cw)*.006);font-style:normal;font-size:calc(var(--cw)*.062);line-height:1;filter:drop-shadow(0 0 1px #fff); }
.card.grid .art img { filter:drop-shadow(0 0 1px #0008) drop-shadow(0 2px 0 #0003); }
.card.grid .lv { font-size:calc(var(--cw)*.048); }
.card.grid .f.blank { background:repeating-linear-gradient(135deg,#dcdcdc 0 6px,#e3e3e3 6px 12px); }
.card.grid .f.blank .n { background:#ebebeb;color:#b4b4b4;border-color:#9a9a9a; }
.card.grid .lv { opacity:1;font-weight:800; }
.card.grid .f .gm-c .ic { color:#1565c0; }
.card.grid .f .gm-p .ic { color:#c62828; }
.card.grid .f.hot { box-shadow:inset 0 0 0 3px #ffd23f; }
.card.grid .f.hot .n { background:#ffd23f; }
.card.grid .f.pick { box-shadow:inset 0 0 0 3px #4cd964; }
.card.grid .f.pick .n { background:#4cd964; }
.card.grid .art img { width:100%!important;height:100%;max-width:none;object-fit:contain;object-position:50% 100%;image-rendering:pixelated; }
.board .col .card.grid, .board .card.grid { height:calc(var(--cw)*1.4)!important;flex:none!important;min-height:0; }
/* four pairs or more on a phone held upright: narrow cards, as tall as there is room (--w wide, --th high; --cw only sizes the writing), so everybody is on the screen and can be read */
.board .col .card.grid.tall { width:var(--w);height:var(--th)!important;border-width:2px;border-radius:7px; }
.talls .slot { height:var(--th); } .talls .board { gap:4px; } .talls .board .col { padding:0 2px;gap:12px; }
.card.grid.tall .wkt2 { flex-direction:column;height:auto;font-size:9px;line-height:1.2;text-align:center; } .card.grid.tall .wkt2 .wt, .card.grid.tall .wkt2 .ww { flex:none;border-right:0;white-space:normal;min-height:12px;padding:0 1px; }
.card.grid.tall.tgt { overflow:visible; } .card.grid.tall.tgt::after { font-size:14px;padding:2px 8px; } .card.grid.tall .cbox { flex:1 1 0;height:auto;min-height:36px;overflow:hidden; } .card.grid.tall .nm { left:0;right:0;top:1px;text-align:center;letter-spacing:-.03em; }
.card.grid.tall .art { left:0;top:18px;width:auto;height:auto;bottom:0;border-left:0; } .card.grid.tall .side { top:20px;width:auto;gap:2px; } .card.grid.tall .hpc { font-size:14px; } .card.grid.tall .lv { display:none; }
.card.grid.tall .ab { height:auto;min-height:0;max-height:58px;padding:2px 3px;font-size:8.5px!important;line-height:1.12; }
.card.grid.tall .faces { flex:none;display:flex;flex-direction:column;height:min(162px,48%); } .card.grid.tall .f { flex:1 1 0;border-right:0;border-bottom:var(--hb) solid var(--ink)!important;font-size:calc(11px*var(--k,1));line-height:1.1; } .card.grid.tall .f.blank { flex:.45 1 0; }
.card.grid.tall .f:nth-child(1) { order:1; } .card.grid.tall .f:nth-child(3) { order:2; } .card.grid.tall .f:nth-child(5) { order:3; } .card.grid.tall .f:nth-child(2) { order:4; } .card.grid.tall .f:nth-child(4) { order:5; } .card.grid.tall .f:nth-child(6) { order:6;border-bottom:0!important; }
.card.grid.tall .f .gm { white-space:normal;text-align:center; } .card.grid.tall .f.elm .mt { right:5px; } .card.grid.tall .told { bottom:max(162px,48%); } .card.grid.tall .rcs { justify-content:center; } .card.grid.tall .nett { font-size:15px;padding:0 5px;top:18px; } .card.grid.tall .sts { top:38px;right:1px;--token:26px; }
.talls .duo { left:2px;height:var(--th);top:calc(50% - 6px - var(--th)); } .talls .duo.mine { top:calc(50% + 6px); } .talls .duob { min-width:44px;font-size:17px;bottom:14px; }
.card.grid.tall .f .n { font-size:11px;width:13px;height:13px; } .card.grid.tall .f .mt, .card.grid.tall .f.sz1 .mt, .card.grid.tall .f.sz2 .mt { position:absolute;left:14px;right:0;top:0;bottom:0;display:flex;flex-wrap:wrap;align-items:center;align-content:center;justify-content:center;padding:0;line-height:1.05; }
.card.grid.tall .f.sz1 .mt { font-size:calc(15px*var(--k,1)); } .card.grid.tall .f.sz2 .mt { font-size:calc(13px*var(--k,1)); } .card.grid.tall .f .eic { font-size:8px; }
/* a phone on its side: the side bar holds the same things, smaller, so nothing lies over anything */
@media (max-height:499px) and (min-aspect-ratio:1/1) {
  .rail:not(.stlow) { gap:4px;padding:5px 6px;--ib:44px!important;--dw:42px!important; } .rail:not(.stlow) .rtop { flex-wrap:nowrap; }
  .rail .trainer, .prail .trainer { display:grid;grid-template-columns:44px 1fr;gap:0 5px;align-items:center;width:100%;margin:0;font-size:14px;text-align:left; } .rail .trainer > .tsp, .prail .trainer > .tsp { grid-row:1 / 3; } .rail .trainer > .tsp > img, .prail .trainer > .tsp > img { width:44px;min-width:0; } .trainer .balls, .prail .me .balls, .rail .me .balls { justify-content:flex-start;gap:1px;margin:0;grid-column:2; } .trainer .balls svg, .rail .me .balls svg, .prail .me .balls svg { width:13px;height:13px; }
  .rail .rmid { gap:5px; } .rail .status, .rail.rgo .status { font-size:15px; } .rail .dice { gap:6px; } .rail:not(.stlow) .btn, .rail .btn.big, .rail .btn.alt { min-height:40px;font-size:16px;padding:3px 6px;line-height:1.1; } .rail .acts { gap:7px;flex:none; }
  .rail .me, .prail .me { display:grid;grid-template-columns:32px 1fr;gap:5px;align-items:center;width:100%;margin:0;padding:0;flex:none; } .rail .me img, .prail .me img { width:32px;height:32px; }
  .scr .center { gap:7px; } .scr .center.mid { padding:6px 16px; } .scr .center .banner { font-size:36px; } .scr .center .btn.big, .pickbar .btn.big, .champs + .dock .btn.big { min-height:48px;font-size:22px; } .leadtalk img { width:92px!important; } .leadtalk .bubble { font-size:17px;padding:8px 16px; } .leadtalk .bubble .who { font-size:19px; }   .prail { gap:6px;padding:5px 6px; } .prail .rbar { gap:6px; } .prail .rbar .ib { width:48px;height:46px;font-size:24px;border-radius:13px; } .prail .rbar .ib.armed { height:46px;font-size:15px!important; } .prail .vsn { font-size:20px; } .prail .status.small, .prail .status.small.now { font-size:15px; } .prail .btn.big { min-height:48px;font-size:21px; }
}
/* choosing a starter and How to play on a phone */
@media (max-width:560px), (max-height:500px) { .t-box.oakst > .card.card, .t-box.champs > .card.card { flex:none;min-width:0; } .t-box.champs::before, .t-box.champs::after { content:none; } .oakbox { gap:10px; } .bubble { padding:10px 12px;font-size:15px;line-height:1.25; } .bubble .para { margin:0 0 4px; } .aiblurb { font-size:14px;margin-top:0; } .oakgo { margin-top:0; } .oakgo .btn.big { min-height:54px;font-size:22px; } }
.oakov.flat .oakbox { width:100%;max-width:840px;display:grid;grid-template-columns:1fr auto auto;gap:8px 12px;align-items:center; } .oakov.flat .oaktalk, .oakov.flat .oakst { grid-column:1 / -1; } .oakov.flat .oak > img { width:64px; } .oakov.flat .bubble { font-size:14px;line-height:1.2;padding:6px 12px; } .oakov.flat .bubble .who, .oakov.flat .bubble .para { display:inline;margin:0 .35em 0 0;font-size:14px; } .oakov.flat .bubble::before { bottom:12px; }
.oakov.flat .oakst { flex-wrap:nowrap; } .oakov.flat .oakopts { flex-wrap:nowrap;grid-row:4; } .oakov.flat .oakopts .words { display:none; } .oakov.flat .oakopts .chip { min-height:44px;padding:4px 9px;font-size:14px; } .oakov.flat .t-oneof { display:none; } .oakov.flat .oakgo { grid-row:4;grid-column:3;gap:8px; } .oakov.flat .oakgo .btn { min-height:46px;font-size:18px;padding:4px 16px; } .oakov.flat .oakopts { justify-content:flex-start; }
@media (max-width:560px) { .hstep { flex-wrap:wrap;gap:6px 12px; } .hstep .hvis { width:auto;flex:1;height:68px; } .hstep .ht { flex:0 0 100%;text-align:center;font-size:15px; } .howto { gap:8px; } .hstep .hvis { padding-right:52px; } }
/* a phone held upright: the side bar is a strip above the cards and one below them */
.bt.strips { flex-direction:column;position:relative; } .bt.strips .board { flex:1;min-height:0;width:100%;height:auto;margin-bottom:104px; } .bt.strips .board .col { gap:8px; }
.sttop { flex:none;height:52px;display:flex;align-items:center;gap:8px;padding:0 8px;box-sizing:border-box;background:linear-gradient(#3a2412f2,#26150af2);border-bottom:3px solid #1c0e05; }
.sttop .ptr { gap:6px; } .sttop .ptrn { min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:1px;font-size:17px;line-height:1.1;text-shadow:0 2px 0 #000; } .sttop .balls { justify-content:flex-start; } .sttop .rtop { flex:none;display:flex;gap:7px; }
.sttop .ib { flex:none;box-sizing:border-box;width:44px;height:42px;min-width:0;padding:0;font-size:24px;border-radius:12px; } .sttop .ib.armed { width:auto;padding:0 8px;font-size:17px!important; } .sttop .pball { display:grid;place-items:center; } .sttop .ballmark { box-sizing:border-box;width:32px;height:32px; }
.rail.stlow { position:absolute;left:0;right:0;bottom:0;z-index:30;height:auto;box-sizing:border-box;flex-direction:row;align-items:center;gap:8px;padding:5px 8px;border-left:0;border-top:3px solid #1c0e05;box-shadow:0 -6px 14px #0006; }
.stlow .me { flex:none;width:58px;margin:0;padding:0;gap:2px; } .stlow .me img { width:50px;height:50px; } .stlow .balls svg { width:15px;height:15px; } .stlow .balls { gap:2px; }
.rail.stlow .rmid { gap:5px;min-width:0;width:auto; } .rail.stlow .status { font-size:16px;line-height:1.12;padding:0; } .rail.stlow .dice { gap:7px;flex-wrap:nowrap; }
.rail.stlow .die.sel { transform:scale(1.08); } .rail.stlow .acts { flex:none;width:auto;max-width:42%;gap:6px; } .rail.stlow .acts:empty { display:none; } .rail.stlow .btn { width:100%;min-height:44px;font-size:17px;padding:4px 10px; } .rail.stlow .btn.big { min-height:48px;font-size:19px;padding:4px 10px; }
.pickbar { position:fixed;left:0;right:0;bottom:calc(12px + env(safe-area-inset-bottom));display:flex;justify-content:center;align-items:center;gap:14px;z-index:30;pointer-events:none; }
.pickbar .btn, .pickbar .pwarn { pointer-events:auto; }
.card.grid .f .mt { line-height:calc(var(--cw)*.09); }
.card.grid .f .ag { font-size:.62em;margin-left:.1em;letter-spacing:-.06em; }
.card.grid .f .orw { font-size:.7em; }
.card.grid .f .n { width:calc(var(--cw)*.09);height:calc(var(--cw)*.09);font-size:calc(var(--cw)*.068); }
.card.grid .f.sz1 .mt, .card.grid .f.sz2 .mt { left:calc(var(--cw)*.09); }
.card.grid .f.sz3 { font-size:calc(var(--cw)*.05);line-height:calc(var(--cw)*.06); }
.card.grid .f.sz3 .n { font-size:calc(var(--cw)*.068); }
.card.grid .f.sz3 .mt { line-height:calc(var(--cw)*.06); }
.card.grid .f.sz3 .n { width:calc(var(--cw)*.09);height:calc(var(--cw)*.09); }
/* the menu: every row on the screen at once (--k: smaller rows where they would not fit) */
.sheet .menubox { display: flex; flex-direction: column; gap: calc(12px * var(--k, 1)); padding: calc(18px * var(--k, 1)); max-height: 94vh; } .menubox > .btn { flex: none; min-height: calc(56px * var(--k, 1)); padding: calc(8px * var(--k, 1)) 26px; font-size: calc(22px * var(--k, 1)); line-height: 1.1; } .menubox > .h2 { flex: none; margin-bottom: 0; }
/* what the old page wrote by hand, and what is the engine's */
.t-shade { background: none; } .t-shade.high { z-index: 80; } .t-sheet { display: contents; } .t-tip { position: static; transform: none; } .t-toast { bottom: auto; }
.art > .t-sprite { position: static; flex: none; width: 100%; height: 100%; margin-bottom: calc(var(--cw)*.01); } .art > .t-sprite > img { margin: 0 !important; } .avc { min-height: 50px; display: flex; gap: 6px; } .avc > .pix > img { width: 44px; height: 44px; }
.t-ghost.die { width: 66px; height: 66px; transform: translate(-50%, -50%) scale(1.2) rotate(8deg) !important; box-shadow: 0 14px 0 #0005; transition: none; } .t-ghost.card { transform: translate(-50%, -50%) rotate(4deg) scale(1.04) !important; opacity: .94; filter: drop-shadow(0 14px 12px #0008); z-index: 210; }
.t-ghost.card[data-piece*="#2"] { transform: translate(-50%, -50%) translateY(-8px) !important; box-shadow: 0 0 0 4px var(--gold), 0 8px 18px #000a; }          /* (one from your hand is the one picked) */
.bt.pl .card { touch-action: none; } .board .t-lift { opacity: .35; } .pfan .t-lift { opacity: 1; }
.pfan.pslide .card { touch-action: pan-x; }
.ctxt { text-align: center; } .rename { align-self: center; margin: 0 auto 10px; display: block; } .kopic > .pix > img { display: inline-block; }
.dark > img { filter: brightness(0); }
.picks { flex-wrap: wrap; justify-content: center; overflow: visible; gap: 12px; } .t-box.picks > .card.card { min-width: 0; flex: none; } .t-box.picks::before, .t-box.picks::after { content: none; }
.champs { flex-wrap: wrap; justify-content: center; overflow: visible; gap: 12px; padding: 10px 12px; } .champs + .dock { flex-direction: row; justify-content: center; gap: 12px; }
@media (max-width: 640px) { .champs + .dock { gap: 8px; } .champs + .dock .btn.big { flex: 1 1 0; min-width: 0; padding: 8px 6px; font-size: clamp(18px, 5.2vw, 24px); } }          /* (all three on the screen of a phone) */
.saverow { display: flex; gap: 8px; align-items: stretch; border: 3px dashed #ffffff44; }
.newsline { font: 800 24px system-ui; max-width: 520px; text-align: center; }
.dexout { gap: 14px; overflow: auto; justify-content: safe center; } .dexout > .banner { font-size: clamp(30px, 6vw, 54px); text-align: center; text-wrap: balance; } .dotop { display: flex; align-items: center; justify-content: center; gap: 18px; max-width: 94vw; } .dotop > .pix { flex: none; } .dotop > .pix > img { width: clamp(72px, 16vw, 150px); height: auto; } .dotop > .newsline .words { text-wrap: balance; } .dotop > .newsline { text-align: left; display: grid; gap: 8px; font-size: clamp(18px, 2.6vw, 24px); }
.rumble { animation: rumble .5s 1.2s linear 5; } @keyframes rumble { 20%, 60% { translate: -5px 3px; } 40%, 80% { translate: 5px -3px; } }
.debut.storm { --dbc: #8a4dff; } .storm > .dexout { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: safe center; width: 100%; height: 100%; box-sizing: border-box; padding: max(14px, env(safe-area-inset-top)) 12px max(14px, env(safe-area-inset-bottom)); } .storm .dotop .words { font-weight: 800; text-shadow: 0 2px 0 #14110f, 0 0 10px #14110f; } .storm .homeat.leg { animation: stormin .5s cubic-bezier(.2,1.5,.4,1) backwards, legglow 1.4s ease-in-out infinite; } @keyframes stormin { from { transform: scale(2.4); filter: brightness(5); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .rumble, .storm .homeat.leg, .storm .dbrays { animation: none; } }
.dexout > .homes { max-width: min(860px, 96vw); flex: none; } .dexout .homeat { padding: 6px 10px; } .dexout .homem { background: #fff6d0; }
@media (max-height: 500px) { .dexout { gap: 6px; } .dexout > .banner { font-size: 26px; } .dotop > .pix > img { width: 64px; } .dotop > .newsline { font-size: 15px; gap: 2px; max-width: 620px; } .dexout .homeat { padding: 2px 6px; } } .rowof { display: flex; gap: 18px; }
.oneof { font: 700 20px system-ui; margin: 4px 0 12px; } .oneof > .b { display: inline; }
.wonline { font: 800 22px system-ui; } .center.won { flex: none; padding-top: 56px; } .center.won > .banner { font-size: 54px; }
.lvrow { justify-content: center; align-items: center; gap: 16px; flex-wrap: nowrap; } .mids { justify-content: center; }
.slotx.cards { background: #fff; color: #14110f; border-color: #14110f; } .pilebay.deckaway { position: absolute; margin: 0; z-index: 36; pointer-events: none; animation: deckaway .65s cubic-bezier(.5,0,.9,.5) forwards; }
@keyframes deckaway { to { transform: translate(60vw,40vh) rotate(24deg) scale(.5); opacity: 0; } }
.h64 > img { width: 64px; height: 64px; } .s224 > img { width: 224px !important; height: 224px !important; } .s150 > img { width: 150px !important; height: 150px !important; } .s140 > img { width: 140px !important; height: 140px !important; }
.full { overflow: auto; } .center.mid { justify-content: center; min-height: 100%; padding-top: 20px; }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
.chip { min-height: 50px; min-width: 54px; font-size: 17px; }
@media (min-aspect-ratio: 1/1) and (min-width: 900px) { .mextra { position: absolute; right: calc(env(safe-area-inset-right) + 16px); top: calc(env(safe-area-inset-top) + 16px); display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 0; } .tbtn.more { min-height: 68px; min-width: 150px !important; font-size: 19px; } }
/* ---- the map: Kanto, and what stands on it (its units: kanto.js) ---- */
.mat-roll { z-index:2;background:linear-gradient(90deg,#8f7140,#fbf0cf 34%,#e9d8a8 55%,#8f7140);border:3px solid #6b4a24;border-radius:14px;box-shadow:16px 0 22px #0008; }
.place { position:absolute;z-index:1;padding:0;border:0;background:none;overflow:visible;color:#14110f;text-align:center;transition:transform .15s; }
.place:active { transform:translateY(-4px); }
.bld { width:156px;height:220px;display:block;filter:drop-shadow(0 7px 5px #0007); }
.bld .roof { display:block;position:absolute;left:-10px;top:0;width:176px;height:38px;z-index:2; } .bld .roof svg { width:100%;height:100%;display:block; }
.bld .bpic { position:absolute;left:0;top:34px;width:156px;height:156px;box-sizing:border-box;border:4px solid #14110f;background:#e8eaf6;overflow:hidden;display:grid;place-items:center; }
.bld .bpic svg { width:148px;height:148px;display:block; } .bld .bpic img { width:124px;height:124px;image-rendering:pixelated; }
.bld .bname { position:absolute;left:0;bottom:0;width:156px;height:36px;box-sizing:border-box;border:4px solid #14110f;border-radius:0 0 12px 12px;background:#fffdf4;font:900 20px/28px system-ui;white-space:nowrap;letter-spacing:-.01em; }
/* who you can fight now: a frame round the picture and the name, over the edge of the roof, that pulses */
.bnow { position:absolute;left:-3px;top:31px;right:-3px;bottom:-3px;box-sizing:border-box;border:7px solid #ffd23f;border-radius:3px 3px 15px 15px;box-shadow:0 0 0 2px #14110f,0 0 18px 5px #ffd23f;z-index:3;pointer-events:none;animation:mapnext 1.5s ease-in-out infinite; }
@keyframes mapnext { 0%,100% { opacity:.15; } 50% { opacity:1; } }
.bld.lock .bpic svg { filter:saturate(.5) brightness(.8); } .bld.lock .roof { filter:grayscale(.85) brightness(.78); } .bld .lktag { top:auto;bottom:44px;transform:translateX(-50%); } .bld.lock .bname { background:#b9b4aa; }
.place.deck { width:190px;height:266px;display:block; } .place.deck .pile { filter:drop-shadow(0 7px 5px #0007); } .place.deck.lock .pile { filter:grayscale(.85) brightness(.72) drop-shadow(0 7px 5px #0007); }
.lktag { position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:4;padding:7px 12px;border-radius:12px;border:3px solid #14110f;background:#ffd96a;font:900 19px/1.15 system-ui;white-space:nowrap;box-shadow:0 3px 0 #0007; } .deck .lktag { white-space:normal;width:174px;padding:6px 3px;font-size:18px;box-sizing:border-box; }
.bld .ck { position:absolute;left:-22px;top:14px;width:60px;height:60px;z-index:4;pointer-events:none;filter:drop-shadow(0 3px 2px #0008); } .bld .ck svg { width:100%;height:100%; }
.place .eye { position:absolute;right:-38px;bottom:-10px;width:76px;height:76px;z-index:6;display:grid;place-items:center;font:900 29px/1 Georgia,'Times New Roman',serif;color:#14110f;background:radial-gradient(circle at 50% 50%,#fff 0 22px,#14110f 22.5px 26px,transparent 26.5px); }
.figure { pointer-events:none; } .figure img { width:100%;height:100%;image-rendering:pixelated;display:block; }
.bld.visitor .bpic { background:#e8eaf6; }
.vbang { position:absolute;right:-20px;top:-6px;width:52px;height:52px;box-sizing:border-box;border-radius:50%;background:#ffd23f;border:4px solid #14110f;font:900 34px/43px system-ui;text-align:center;color:#c0392b;z-index:4;animation:vhop 1.4s infinite; }
@keyframes vhop { 0%,60%,100% { transform:none; } 75% { transform:translateY(-10px); } }
.maptop .chip, .maptop .ib { background:#14110fd0;border-color:#ffffff66; }
.mm2 .mapwrap.mmapbox { border-radius:20px 20px 0 0;box-shadow:0 0 0 5px #f3e3b8,0 0 0 8px #6b4a24,0 14px 30px #000a;overflow:hidden!important; }
`;
