/* Builds the v1 screens of Dig Dig BOOM! for the engine look, from the v1 page (games/dig-dig-boom/index.html):
     look.css.js   its stylesheet, byte for byte
     look-ui.js    its icon drawings (the SVG at the top of its page, byte for byte), then its ui script (the card drawings and
                   the cards page) and its solo script (every screen: the main menu, Playtest, the packs, the Starter Kit, the table,
                   the Leaderboard, the end), with the changes in look-ui.patches.json that connect them to the engine (each says why)
   Run: node v2/games/dig-dig-boom/look-ui.build.js. The test checks that both files are exactly what this makes, so every
   difference from v1 is in the patch list. */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
function parts() {
  const { read, scriptsOf } = require(path.join(ROOT, 'v2/tests/helpers'));
  const html = read('games/dig-dig-boom/index.html');
  const css = /<style>\n([\s\S]*?)<\/style>/.exec(html)[1];
  const svg = /<body>\n(<svg [\s\S]*?<\/svg>)\n/.exec(html)[1];
  return { css, svg, scripts: scriptsOf(html) };
}
function build() {
  const { css, svg, scripts } = parts(), src = { ui: scripts.ui, solo: scripts.solo };
  for (const p of require('./look-ui.patches.json')) {
    const n = src[p.script].split(p.find).length - 1;
    if (n !== p.count) throw new Error('patch "' + p.why + '": found ' + n + ' times, expected ' + p.count);
    src[p.script] = src[p.script].split(p.find).join(p.replace);
  }
  const ui = '/* Dig Dig BOOM!: the v1 screens (games/dig-dig-boom/index.html: its icon drawings, its ui and solo scripts), made by\n   look-ui.build.js with the changes in look-ui.patches.json. Do not edit by hand: change the patch list and run the builder. */\n' +
    'window.DigDigBoomLookSVG = ' + JSON.stringify(svg) + ';\n' +
    "const DDBLookKey = k => 'tl2-dig-dig-boom-look-' + k;          // (v2's own storage keys)\n" +
    '// ---- the ui script ----\n' + src.ui + '\n// ---- the solo script ----\n' + src.solo + '\n';
  const lookCss = '/* Dig Dig BOOM!: the v1 stylesheet (games/dig-dig-boom/index.html), byte for byte, made by look-ui.build.js. */\nvar DigDigBoomLookCSS = ' + JSON.stringify(css) + ';\n';
  return { ui, css: lookCss, raw: { css, svg } };
}
if (require.main === module) { const b = build(); fs.writeFileSync(path.join(__dirname, 'look-ui.js'), b.ui); fs.writeFileSync(path.join(__dirname, 'look.css.js'), b.css); console.log('look-ui.js and look.css.js written'); }
module.exports = { build, parts };
