/* Builds look-ui.js: the v1 screens of Pokémon Roll! (the ui script of games/pokemon-roll/index.html), with the changes
   in look-ui.patches.json that connect them to the engine (each says why). Run: node v2/games/pokemon-roll/look-ui.build.js
   The test checks that look-ui.js is exactly what this makes, so every difference from v1 is in the patch list. */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
function build() {
  const { read, scriptsOf } = require(path.join(ROOT, 'v2/tests/helpers'));
  let src = scriptsOf(read('games/pokemon-roll/index.html')).ui;
  for (const p of require('./look-ui.patches.json')) {
    const n = src.split(p.find).length - 1;
    if (n !== p.count) throw new Error('patch "' + p.why + '": found ' + n + ' times, expected ' + p.count);
    src = src.split(p.find).join(p.replace);
  }
  return '/* Pokémon Roll!: the v1 screens (games/pokemon-roll/index.html, its ui script), made by look-ui.build.js with the changes in\n   look-ui.patches.json. Do not edit by hand: change the patch list and run the builder. */\n' + src;
}
if (require.main === module) { fs.writeFileSync(path.join(__dirname, 'look-ui.js'), build()); console.log('look-ui.js written'); }
module.exports = { build };
