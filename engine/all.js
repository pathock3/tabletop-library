/* =====================================================================
   TL ALL: the whole engine from one script tag (SPEC 3.2).  A game page loads
     <script src="../../engine/all.js"></script>
   and gets every engine file in the right order, so a file added to the engine reaches every game at once.
   The build (tools/build.js) joins the files into one that every published page shares (files/engine-….js, SPEC 3.3)
   and points this tag at it; unbuilt, this script writes the same tags into the page as it loads.
   The list below is the one the build reads: keep it in load order, one name per entry, in double quotes.
   ===================================================================== */
(function (root) {
  'use strict';
  const FILES = ["core", "menubutton", "button", "profiles", "store", "achievements", "saves", "pack", "files", "settings", "net", "table", "csv", "components", "parts",
    "modules/zones", "modules/turns", "modules/cards", "modules/deck52", "modules/melds", "modules/decks", "modules/market",
    "modules/draft", "modules/tricks", "modules/dice", "modules/tokens", "modules/marks", "modules/duel", "modules/grid", "modules/track", "modules/places",
    "modules/sheet", "modules/trade", "modules/auction", "modules/secret", "modules/effects", "modules/scoring",
    "modules/campaign", "modules/rivals", "modules/memory", "modules/tiles", "modules/roles", "modules/match", "modules/house",
    "bots", "sound", "tabletop", "pixels", "mat", "scene", "scene-map", "scene-sides", "scene-cards", "scene-house", "scene-loose", "scene-film", "scene-pile", "scene-room", "scene-rivals", "scene-setup", "scene-how", "scene-dice", "scene-win", "full", "scene-drawn", "scene-measure", "camera", "motion", "say", "lang", "box", "medals", "shell", "trouble", "leave", "app"];
  const TL = root.TL || (root.TL = {});
  TL.ENGINE_FILES = FILES.slice();
  const d = root.document, me = d && d.currentScript;
  if (!me || !me.src) return;
  const base = me.src.replace(/all\.js(\?.*)?$/, '');
  for (const f of FILES) d.write('<script src="' + base + f + '.js"><\/script>');
})(typeof window !== 'undefined' ? window : globalThis);
