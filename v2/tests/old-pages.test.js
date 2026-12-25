// Rule #1: the old versions stay untouched, for as long as they are here (with games/ gone, these two tests skip themselves). Every old page is byte-for-byte what it was when v2 started;
// the homepage's only change is the one link to the new engine.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { ROOT, read } = require('./helpers');
const FROZEN = JSON.parse(read('v2/tests/old-pages.json')).pages;
const skip = !fs.existsSync(path.join(ROOT, 'games')) && 'version 1 is gone';
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const LINK = '<a href="v2/index.html" style="display:inline-block;margin-bottom:10px;color:var(--accent);font-size:16px;font-weight:700">Try the new engine (beta)</a><br>';

test('old games: every page under games/ is exactly as it was', { skip }, () => {
  const now = fs.readdirSync(path.join(ROOT, 'games')).filter(d => fs.existsSync(path.join(ROOT, 'games', d, 'index.html'))).map(d => `games/${d}/index.html`);
  assert.deepEqual(now.sort(), Object.keys(FROZEN).filter(f => f !== 'index.html').sort(), 'the same games');
  for (const f of now) assert.equal(sha(read(f)), FROZEN[f], f + ' changed');
});

test('homepage: the one change is the "Try the new engine (beta)" link', { skip }, () => {
  const html = read('index.html');
  assert.equal(html.split(LINK).length - 1, 1, 'the link is there once');
  assert.equal(sha(html.replace(LINK, '')), FROZEN['index.html'], 'nothing else changed');
});
