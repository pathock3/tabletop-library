#!/usr/bin/env node
// Brings a game's spreadsheet data in from Google Sheets (SPEC 3.8):   node v2/tools/sheet-pull.js <game id> [--dry]
// The game's folder holds sheets.json, naming each CSV file and the sheet tab it comes from:
//   { "cards": "https://docs.google.com/spreadsheets/d/e/<id>/pub?gid=0&single=true&output=csv" }
// (in Google Sheets: File > Share > Publish to web, pick the tab, pick CSV, and copy the link). Each tab is fetched,
// read with TL.csv (so a broken sheet stops here, not on the iPad), compared with the file in the repo, and written as
// <name>.csv, which the build pastes into the page. --dry only says what would change. Only docs.google.com links are used.
const fs = require('fs');
const path = require('path');
const { ROOT, loadToolkit } = require('../tests/helpers');
const args = process.argv.slice(2), id = args[0], dry = args.includes('--dry');
if (!id) { console.error('usage: node v2/tools/sheet-pull.js <game id | template | demo> [--dry]'); process.exit(1); }
const TL = loadToolkit();
const dir = path.join(ROOT, 'v2', id === 'template' || id === 'demo' ? id : path.join('games', id));
const cfgFile = path.join(dir, 'sheets.json');
if (!fs.existsSync(cfgFile)) { console.error(path.relative(ROOT, cfgFile) + ' is missing: it names each sheet tab to bring in'); process.exit(1); }
const cfg = JSON.parse(fs.readFileSync(cfgFile, 'utf8'));
(async () => {
  for (const [name, url] of Object.entries(cfg)) {
    if (!/^[\w-]+$/.test(name)) throw new Error(name + ': a sheet name is letters, digits and dashes');
    const u = new URL(url);
    if (u.protocol !== 'https:' || u.hostname !== 'docs.google.com') throw new Error(name + ': only a published Google Sheets link (https://docs.google.com/...) is used');
    const res = await fetch(u, { redirect: 'follow' });
    if (!res.ok) throw new Error(name + ': Google Sheets answered ' + res.status + ' (is the tab published to the web as CSV?)');
    const text = (await res.text()).replace(/\r\n/g, '\n');
    if (/^\s*<(!doctype|html)/i.test(text)) throw new Error(name + ': that link gives a web page, not CSV (publish the tab as CSV)');
    const rows = TL.csv.parse(text);
    if (!rows.length) throw new Error(name + ': the sheet has no rows');
    const file = path.join(dir, name + '.csv'), old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    const key = Object.keys(rows[0]).includes('id') ? 'id' : Object.keys(rows[0])[0], d = TL.csv.diff(old, text, key);
    console.log(`${name}.csv: ${rows.length} rows; ${d.added.length} new, ${d.removed.length} gone, ${d.changed.length} changed` +
      (d.changed.length ? ' (' + d.changed.slice(0, 8).map(c => c.key + ': ' + c.cols.join(', ')).join('; ') + (d.changed.length > 8 ? '; …' : '') + ')' : ''));
    if (!dry && text !== old) fs.writeFileSync(file, text);
  }
  if (!dry) console.log('Run the game\'s tests next: a card the rules do not know shows up there.');
})().catch(e => { console.error(e.message); process.exit(1); });
