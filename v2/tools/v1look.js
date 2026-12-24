/* =====================================================================
   v1look: brings a v1 game's own scripts and screens over to its v2 folder, unchanged except for a written list of patches.
   A game's v2/games/<id>/v1.json says what comes over:
     { "copy": { "<v1 script id>": "<file>.js", ... },     the v1 rules, data and computer players, byte for byte (or, where
                                                           Patrick changed a rule for v2, with the patches in <file>.patches.json)
       "css": "<GlobalName>",                              the v1 stylesheet, byte for byte, as one string (look.css.js)
       "ui": { "script": "ui", "file": "look-ui.js" } }    the v1 screen script with the changes in look-ui.patches.json
   Each patch is { why, find, replace, count }: find must occur exactly count times. Run: node v2/tools/v1look.js <id>
   A game's tests call problems(id), which rebuilds everything in memory and lists any file that differs.
   ===================================================================== */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const readR = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const scriptsOf = html => { const out = {}; const re = /<script id="(\w+)">([\s\S]*?)<\/script>/g; let m; while ((m = re.exec(html))) out[m[1]] = m[2]; return out; };

function files(id) {
  const dir = path.join('v2/games', id), cfg = JSON.parse(readR(path.join(dir, 'v1.json')));
  const html = readR(`games/${id}/index.html`), S = scriptsOf(html), out = {};
  const patch = (src, list) => { for (const p of list) {
    const n = src.split(p.find).length - 1;
    if (n !== p.count) throw new Error(id + ' patch "' + p.why + '": found ' + n + ' times, expected ' + p.count);
    src = src.split(p.find).join(p.replace);
  } return src; };
  for (const [sid, file] of Object.entries(cfg.copy || {})) {
    if (S[sid] === undefined) throw new Error(id + ': the v1 page has no script "' + sid + '"');
    // a copied script stays byte for byte, unless Patrick changed a rule for v2: then <file>.patches.json lists each change
    const pf = path.join(dir, file.replace(/\.js$/, '') + '.patches.json');
    out[file] = fs.existsSync(path.join(ROOT, pf))
      ? `/* ${cfg.title || id}: the v1 "${sid}" script (games/${id}/index.html), with the changes in ${path.basename(pf)} (v2's rule changes). Do not edit by hand. */` + patch(S[sid], JSON.parse(readR(pf)))
      : `/* ${cfg.title || id}: the v1 "${sid}" script (games/${id}/index.html), byte for byte. */` + S[sid];
  }
  if (cfg.css) {
    const css = (html.match(/<style[^>]*>([\s\S]*?)<\/style>/g) || []).map(x => x.replace(/^<style[^>]*>|<\/style>$/g, '')).join('\n');
    out['look.css.js'] = `/* ${cfg.title || id}: the v1 stylesheet, byte for byte (games/${id}/index.html), for its own screens on the engine (look.js). */\nconst ${cfg.css} = ${JSON.stringify(css)};\n`;
  }
  if (cfg.ui) {
    let src = S[cfg.ui.script];
    if (src === undefined) throw new Error(id + ': the v1 page has no script "' + cfg.ui.script + '"');
    src = patch(src, JSON.parse(readR(path.join(dir, 'look-ui.patches.json'))));
    out[cfg.ui.file || 'look-ui.js'] = `/* ${cfg.title || id}: the v1 screens (games/${id}/index.html, its "${cfg.ui.script}" script), made by v2/tools/v1look.js with the changes in\n   look-ui.patches.json. Do not edit by hand: change the patch list and run the tool. */\n` + src;
  }
  return out;
}
function problems(id) {
  const out = [];
  for (const [f, text] of Object.entries(files(id))) {
    const p = path.join(ROOT, 'v2/games', id, f);
    if (!fs.existsSync(p)) out.push(f + ' is missing (node v2/tools/v1look.js ' + id + ')');
    else if (fs.readFileSync(p, 'utf8') !== text) out.push(f + ' differs from the v1 page with its patches (node v2/tools/v1look.js ' + id + ')');
  }
  return out;
}
if (require.main === module) {
  const id = process.argv[2]; if (!id) { console.error('usage: node v2/tools/v1look.js <id>'); process.exit(1); }
  for (const [f, text] of Object.entries(files(id))) { fs.writeFileSync(path.join(ROOT, 'v2/games', id, f), text); console.log('wrote', f); }
}
module.exports = { files, problems };
