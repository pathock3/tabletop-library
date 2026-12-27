// The app is the Tabletop Library; Fossil Frenzy is a game inside it. Keep the two names from drifting back together.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const stripJsonc = s => s.replace(/^\s*\/\/.*$/gm, '');

test('naming: package.json and the Cloudflare config are named tabletop-library', () => {
  assert.equal(JSON.parse(read('package.json')).name, 'tabletop-library');
  assert.equal(JSON.parse(stripJsonc(read('wrangler.jsonc'))).name, 'tabletop-library');
});

test('naming: the docs point at the tabletop-library web addresses, not the old fossil-frenzy ones', () => {
  for (const f of ['README.md', 'docs/site.md', 'CLAUDE.md']) {
    assert.doesNotMatch(read(f), /fossil-frenzy\.patrick|\.patrickhockberger\.|fvc0jn-fossil-frenzy/, `${f} still links to the old address`);
  }
  assert.match(read('README.md'), /https:\/\/tabletop-library\.patrick-blim-hockberger\.workers\.dev\//);
});

test('naming: the library is titled Patrick\'s Tabletop Library, at the main address too; the game keeps its own title', () => {
  for (const f of ['index.html', 'v2/index.html']) { assert.match(read(f), /<title>Patrick's Tabletop Library<\/title>/, f); assert.match(read(f), /apple-mobile-web-app-title" content="Patrick's Tabletop Library"/, f); }
  assert.match(read('v2/games/fossil-frenzy/index.html'), /<title>Torn Treasure<\/title>/);
});
