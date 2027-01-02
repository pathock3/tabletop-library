/* Every name a file uses exists: in the file, at the top of another file of the same game, or in the browser.
   (January 2, 2027: a helper taken out of one game while its end screen still called it, and every war outside the campaign ended in an error. Nothing else here looks at every line.)
   Names in capitals are whole files' names (TL, Engine): one that is missing shows as soon as the game opens. __NAMES__ are filled in by the build.
   Node carries the parser itself; nothing is installed for this. */
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');

const look = `
const A = require('internal/deps/acorn/acorn/dist/acorn'), W = require('internal/deps/acorn/acorn-walk/dist/walk'), fs = require('fs');
const BROWSER = new Set(Object.getOwnPropertyNames(globalThis).concat('arguments undefined window document localStorage sessionStorage navigator location module require exports getComputedStyle matchMedia Image Audio requestAnimationFrame cancelAnimationFrame innerWidth innerHeight devicePixelRatio self addEventListener dispatchEvent caches clients indexedDB HTMLElement Element Node MutationObserver ResizeObserver history DOMParser FileReader Notification'.split(' ')));
const out = [];
for (const files of JSON.parse(fs.readFileSync(0, 'utf8'))) {
  const shared = new Set(), read = files.map(f => {
    const text = fs.readFileSync(f, 'utf8'), tree = A.parse(text, { sourceType: /^(import|export) /m.test(text) ? 'module' : 'script', ecmaVersion: 'latest', locations: true, allowReturnOutsideFunction: true, allowHashBang: true }), own = new Set(), maybe = new Set();
    const take = (p, to) => { if (!p) return; if (p.type === 'Identifier') to.add(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(q => take(q.value || q.argument, to)); else if (p.type === 'ArrayPattern') p.elements.forEach(e => take(e, to)); else take(p.left || p.argument, to); };
    for (const n of tree.body) { if (n.type === 'VariableDeclaration') n.declarations.forEach(d => take(d.id, shared)); else take(n.id, shared); }
    W.full(tree, n => { if (n.type === 'VariableDeclarator' || n.type === 'ClassDeclaration') take(n.id, own); if (/Function/.test(n.type)) { take(n.id, own); n.params.forEach(p => take(p, own)); } if (n.type === 'CatchClause') take(n.param, own); if (/^Import.*Specifier$/.test(n.type)) take(n.local, own);
      if (n.type === 'UnaryExpression' && n.operator === 'typeof') take(n.argument, maybe); });
    return { f, tree, own, maybe };
  });
  for (const { f, tree, own, maybe } of read) W.full(tree, n => { if (n.type === 'Identifier' && !/^([A-Z]|__)/.test(n.name) && ![own, maybe, shared, BROWSER].some(s => s.has(n.name))) out.push(f + ':' + n.loc.start.line + ' ' + n.name); });
}
console.log(JSON.stringify([...new Set(out)]));`;

const scripts = dir => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).filter(e => e.isFile() && e.name.endsWith('.js')).map(e => path.join(dir, e.name));
const unknown = sets => JSON.parse(execFileSync(process.execPath, ['--expose-internals', '-e', look], { cwd: ROOT, input: JSON.stringify(sets), encoding: 'utf8' }));

test('every name a game or the engine uses is made somewhere', () => {
  const games = fs.readdirSync(path.join(ROOT, 'games'), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => scripts('games/' + e.name)).filter(l => l.length);
  const engine = ['engine'].concat(fs.readdirSync(path.join(ROOT, 'engine'), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => 'engine/' + e.name)).flatMap(scripts).map(f => [f]);
  assert.deepStrictEqual(unknown(games.concat(engine)), []);
});
