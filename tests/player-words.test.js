/* What a player reads never talks to the designer. Patrick, January 2, 2027, of "My calls where the rules are silent" in How to play:
   "That's something that's like designer facing. We don't want anything designer facing in the app."
   It reads every text in the code of the games, the engine and the shelf; comments may say what they like, and so may a theme, which is only looks. How to write instead: docs/OWNER-PREFERENCES.md, Teaching.
   Node carries the parser itself; nothing is installed for this. */
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');

// [what gives it away, what to do instead]
const TELLS = [
  [/\b(?:my|our) (?:own )?(?:calls?|guess(?:es)?|defaults?|rulings?|readings?)\b|\bjudge?ment calls?\b/i, 'a call is a plain rule to a player; whose it is stands in NOTES.md'],
  [/\b(?:is|are|was|were) silent\b|\b(?:rules?|rulebook|doc|notes?) (?:does|do|did)(?: not|n.t) (?:say|list|mention)\b/i, 'say the rule; the gap it fills stands in NOTES.md'],
  [/\brule ?books?\b/i, 'the app is the rulebook: say the rule'],
  [/\bplay-?test|\btesting options\b|\bwhat are you testing\b|\bwhich (?:plays|works) best\b|\b(?:to )?try (?:rule )?ideas?\b/i, 'a player practices, or chooses how to play'],
  [/\bClaude(?:’s|'s)?\b(?! Code)/, 'who made or decided it stands in NOTES.md'],
  [/\b(?:not|n.t) (?:yet )?(?:built|implemented|supported|included)\b|\bnot included\b|\(\?\)/i, 'leave out what is not there; an open question goes to Patrick'],
  [/\bDebug\b|\bthis build\b|\bneeds a fix\b|\bhave art\b|\bsynthesi[sz]ed\b|\bdata block\b/, 'say what it does for the player'],
  [/\bopen questions?\b|\bassum(?:ed|ption)\b|\bplayed by the game\b|\bability playable\b/i, 'decide it, write it in NOTES.md, and say the rule'],
];

// every text in a file, without its comments: [line, text]
const look = `
const A = require('internal/deps/acorn/acorn/dist/acorn'), fs = require('fs'), out = [];
for (const [f, src] of JSON.parse(fs.readFileSync(0, 'utf8'))) for (const k of A.tokenizer(src, { ecmaVersion: 'latest', locations: true, sourceType: /^(import|export) /m.test(src) ? 'module' : 'script' })) if (k.type.label === 'string' || k.type.label === 'template') out.push([f + ':' + k.loc.start.line, String(k.value)]);
console.log(JSON.stringify(out));`;
const textsOf = files => JSON.parse(execFileSync(process.execPath, ['--expose-internals', '-e', look], { input: JSON.stringify(files), encoding: 'utf8', maxBuffer: 1 << 28 }));
const talks = texts => texts.flatMap(([at, s]) => TELLS.filter(([re]) => re.test(s)).map(([re, instead]) => `${at} says “${re.exec(s)[0]}”: ${instead}`));

const walk = dir => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? (/^(tests|history)$/.test(e.name) ? [] : walk(dir + '/' + e.name)) : [dir + '/' + e.name]));
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('nothing a player reads talks to the designer', () => {
  const files = ['games', 'engine'].flatMap(walk).filter(f => f.endsWith('.js') && !/^engine\/(testing|sync\/worker)\.js$|\/theme\.js$/.test(f)).map(f => [f, read(f)]), pages = walk('games').filter(f => f.endsWith('.html')).concat('index.html');
  for (const f of pages) { const page = read(f).replace(/<!--[^]*?-->/g, ''), codes = [...page.matchAll(/<script[^>]*>([^]*?)<\/script>/g)].map(m => m[1]); codes.forEach(c => files.push([f, c])); files.push([f, JSON.stringify(page.replace(/<(script|style)[^]*?<\/\1>/g, '').replace(/<[^>]*>/g, ' '))]); }
  const texts = textsOf(files); assert.ok(texts.length > 5000, 'it reads the texts');
  assert.deepEqual(talks(texts), []);
});

test('it notices the texts that were there, and lets a player be told a rule', () => {
  const bad = ['# My calls where the rules are silent', 'The 2022 rulebook (with my guesses where it is silent).', 'Playtest: choose your Starter Kit', "This card's effect is not built yet.", 'Something in this build is busted.', '2: Sabotage (?)', 'All 120 cards have art', 'Claude’s idea'];
  for (const s of bad) assert.ok(talks([['x', s]]).length, s);
  for (const s of ['Every die that is not a skull is rolled again.', 'turned into web apps using Claude Code.', 'You busted.', 'Rules Lab', 'It is not in your hand.']) assert.deepEqual(talks([['x', s]]), [], s);
});
