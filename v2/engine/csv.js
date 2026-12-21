/* =====================================================================
   TL CSV: game data you edit in a spreadsheet (generalised from Thrift Shop's sheet-lib.js).
   - parse(text): rows as objects keyed by the header row (quoted cells, commas and line breaks inside quotes, "" for a quote)
   - table(text, spec): the same rows, each column typed once, with loud errors that name the file, row and column
   - components(text, spec): a table of physical pieces (cards, tokens, tiles). It must have the columns
     id, deck, count, name and back, and every id must be unique and written the stable way (see engine/components.js).
   Column types: 'text', 'number', 'int', 'list' (split on ; or |), 'yesno' (yes/no, y/n, true/false, 1/0), or ['one', 'of', 'these'].
   fromPage(id): the text of a sheet pasted into the page (a script tag with type="text/csv", id="cards" and
     src="cards.csv" in a game's page; the build pastes the file in). Editing the sheet in Google Sheets: v2/tools/sheet-pull.js.
   sheet(id, file): the same, and in Node (tests, tools) the file itself, read from the repository (file from the repo root)
   diff(oldText, newText, key = 'id'): what changed between two versions of a sheet: { added, removed, changed: [{ key, cols }] }
   Rows whose cells are all empty are skipped; a header names a column, and its case and spaces don't matter ("Card Name" = cardname).
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});

  const norm = h => String(h).toLowerCase().replace(/[\s_-]+/g, '');

  // Split CSV text into arrays of cells (RFC 4180, plus a byte-order mark and \r\n tolerated).
  function cells(text) {
    const src = String(text).replace(/^﻿/, '');
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < src.length; i++) {
      const c = src[i];
      if (q) {
        if (c === '"') { if (src[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c;
      } else if (c === '"' && cell === '') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && src[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (q) throw new Error('CSV: a quoted cell is never closed');
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  // Rows as objects keyed by the normalised header; each row also remembers its line in the sheet (row 1 is the header).
  function parse(text) {
    const all = cells(text);
    if (!all.length) return [];
    const head = all[0].map(norm);
    const out = [];
    for (let r = 1; r < all.length; r++) {
      if (all[r].every(x => x.trim() === '')) continue;
      const o = {};
      head.forEach((h, i) => { if (h) o[h] = (all[r][i] === undefined ? '' : all[r][i]).trim(); });
      Object.defineProperty(o, '_row', { value: r + 1, enumerable: false });
      out.push(o);
    }
    Object.defineProperty(out, 'header', { value: head, enumerable: false });
    return out;
  }

  const YES = ['yes', 'y', 'true', '1', 'x'], NO = ['no', 'n', 'false', '0', ''];
  function typed(v, type, where) {
    const fail = m => { throw new Error(where + ': ' + m); };
    if (Array.isArray(type)) { if (!type.includes(v)) fail('"' + v + '" must be one of: ' + type.join(', ')); return v; }
    switch (type) {
      case 'text': return v;
      case 'number': { if (v === '' || !Number.isFinite(Number(v))) fail('"' + v + '" is not a number'); return Number(v); }
      case 'int': { if (!/^-?\d+$/.test(v)) fail('"' + v + '" is not a whole number'); return Number(v); }
      case 'list': return v === '' ? [] : v.split(/[;|]/).map(x => x.trim()).filter(Boolean);
      case 'yesno': { const l = v.toLowerCase(); if (YES.includes(l)) return true; if (NO.includes(l)) return false; fail('"' + v + '" must be yes or no'); }
      default: throw new Error('CSV: unknown column type ' + JSON.stringify(type));
    }
  }

  // spec: { name: 'cards.csv', columns: { id: 'text', count: 'int', ... }, required: ['id', ...], unique: 'id', optional: { col: default } }
  // Every column in columns is typed; required columns must exist and be filled in; extra columns come through as text.
  function table(text, spec = {}) {
    const file = spec.name || 'CSV';
    const rows = parse(text);
    const head = rows.header || [];
    const cols = {}; for (const [k, t] of Object.entries(spec.columns || {})) cols[norm(k)] = t;
    const req = (spec.required || []).map(norm);
    const problems = [];
    for (const c of req) if (!head.includes(c)) problems.push(file + ': the column "' + c + '" is missing');
    if (problems.length) throw new Error(problems.join('\n'));
    const out = [], seen = new Map(), uniq = spec.unique ? norm(spec.unique) : null;
    for (const r of rows) {
      const o = {};
      for (const [k, v] of Object.entries(r)) {
        const where = file + ' row ' + r._row + ', column "' + k + '"';
        try {
          if (req.includes(k) && v === '') throw new Error(where + ': must be filled in');
          if (v === '' && spec.optional && norm(k) in spec.optional) { o[k] = spec.optional[norm(k)]; continue; }
          o[k] = k in cols ? typed(v, cols[k], where) : v;
        } catch (e) { problems.push(e.message); }
      }
      for (const [k, d] of Object.entries(spec.optional || {})) if (!(norm(k) in o)) o[norm(k)] = d;
      if (uniq) {
        const key = o[uniq];
        if (seen.has(key)) problems.push(file + ' row ' + r._row + ': ' + uniq + ' "' + key + '" is already used on row ' + seen.get(key));
        else seen.set(key, r._row);
      }
      Object.defineProperty(o, '_row', { value: r._row, enumerable: false });
      out.push(o);
    }
    if (problems.length) throw new Error(problems.join('\n'));
    return out;
  }

  // A sheet of physical pieces. The five columns every such sheet has: id (stable, never reused), deck (which pile or
  // set it belongs to), count (copies in the box), name, and back (the drawing on its back). Other columns are the
  // game's own (its text, numbers, art choices) and stay data: text is never baked into the art.
  const COMPONENT_COLUMNS = ['id', 'deck', 'count', 'name', 'back'];
  function components(text, spec = {}) {
    const columns = Object.assign({ id: 'text', deck: 'text', count: 'int', name: 'text', back: 'text' }, spec.columns || {});
    const rows = table(text, Object.assign({}, spec, { columns, required: COMPONENT_COLUMNS.concat(spec.required || []), unique: 'id' }));
    const file = spec.name || 'CSV', problems = [];
    for (const r of rows) {
      if (TL.components && !TL.components.ID.test(r.id)) problems.push(file + ' row ' + r._row + ': id "' + r.id + '" must be lowercase letters, digits and dashes, starting with a letter');
      if (r.count < 1) problems.push(file + ' row ' + r._row + ': count must be at least 1');
    }
    if (problems.length) throw new Error(problems.join('\n'));
    return rows;
  }

  // Write a sheet: a list of rows (each a list of values) -> CSV text, quoting a value only when it needs it.
  const cell = v => { const t = v === undefined || v === null ? '' : String(v); return /[",\r\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
  const format = rows => rows.map(r => r.map(cell).join(',')).join('\n') + '\n';

  function fromPage(id, doc) {
    const d = doc || root.document, el = d && d.getElementById(id);
    if (!el || (el.type && el.type !== 'text/csv')) throw new Error('no sheet ' + id + ' in this page');
    return el.textContent.replace(/^\n/, '');
  }
  function sheet(id, file) {
    const d = root.document;
    if (d && d.getElementById && d.getElementById(id)) return fromPage(id, d);
    const P = root.process, get = P && (P.getBuiltinModule || (typeof require === 'function' ? require : null));
    if (get && file) { const fs = get('fs'), path = get('path'); let dir = P.cwd(); while (!fs.existsSync(path.join(dir, file)) && path.dirname(dir) !== dir) dir = path.dirname(dir); return fs.readFileSync(path.join(dir, file), 'utf8'); }
    throw new Error('no sheet ' + id + ' in this page');
  }
  function diff(a, b, key = 'id') {
    const A = parse(a || ''), B = parse(b || ''), k = norm(key), byA = new Map(A.map(r => [r[k], r])), byB = new Map(B.map(r => [r[k], r]));
    const added = B.filter(r => !byA.has(r[k])).map(r => r[k]), removed = A.filter(r => !byB.has(r[k])).map(r => r[k]), changed = [];
    for (const r of B) { const o = byA.get(r[k]); if (!o) continue; const cols = [...new Set([...Object.keys(o), ...Object.keys(r)])].filter(c => String(o[c] === undefined ? '' : o[c]) !== String(r[c] === undefined ? '' : r[c])); if (cols.length) changed.push({ key: r[k], cols }); }
    return { added, removed, changed };
  }
  TL.csv = { parse, table, components, format, fromPage, sheet, diff, COMPONENT_COLUMNS, norm };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.csv;
})(typeof window !== 'undefined' ? window : globalThis);
