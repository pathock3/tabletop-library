/* =====================================================================
   TL SYNC (server): the one part of the site that runs on Cloudflare instead of being a file. Playing online is in
   room.js beside it (/api/room/...); the rest, here, is save syncing. It keeps each player's game saves under their sync code, so their devices (and Safari and the Home Screen app) share them.
   wrangler.jsonc sends only /api/* here (run_worker_first); every other address is the published files, as before.

   Storage: a D1 database bound as DB (Cloudflare's free plan). Without it, /api/sync answers 503 "not set up" and
   the pages carry on without syncing. The tables make themselves on first use.

   A sync code is a long random code made on a device (sync/client.js); only its SHA-256 is stored, so the database
   alone cannot be used to read anyone's saves. Each save is one localStorage entry: key k, value v (null = removed),
   t = when the device changed it. The newer t wins; the value it replaces is kept as prev, so it can be restored.
   seq numbers every change for a code, so a device asks only for what changed since it last looked.

   Resets (engine/saves.js): the entry tl2-reset:<game> = { "<name or name*>": when } says which of a game's entries were
   reset. It is merged with the one already here, never replaced; every row it newly covers is removed at once (the save kept
   as prev, so it can still be restored); and a change to a covered entry is taken only from a device that knew of that reset
   (its d is that time or later). So a device that was offline, or had the game open, cannot bring a reset game back: what it
   sends is kept as prev, and it is told that the save is gone. A deleted profile (engine/profiles.js) leaves the same mark
   over everything it had, tl2-reset:@<profile>, so an entry can be under two marks: the later one counts.
   When a code is full, the oldest earlier saves (prev) go first; only then is a change refused.

   POST /api/sync            { since, changes: [{ k, v, t, d }] } -> { seq, changes: [{ k, v, t, seq }] }
   POST /api/sync/history    {}                               -> { saves: [{ k, t, prev_t, bytes, prev_bytes }] }
   POST /api/sync/restore    { k }                            -> { seq, change }   (prev and the current value swap)
   POST /api/sync/forget     {}                               -> { ok }            (deletes everything under the code)
   The code travels in the X-TL-Sync header.
   ===================================================================== */
import { Room, room } from './room.js';
export { Room };

const LIMITS = {
  codeBytes: 8 * 1024 * 1024,      // everything kept under one code (values + previous values)
  valueBytes: 900 * 1024,          // one save (D1 keeps a row under 2 MB, and a row holds a value and its previous value)
  keyLength: 200,
  changesPerRequest: 200,
  newCodesPerAddressPerDay: 10,    // so nobody can fill the database by making codes
};
const CODE = /^[A-Za-z0-9_-]{22,64}$/;
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS sync_codes (id TEXT PRIMARY KEY, created INTEGER NOT NULL, last INTEGER NOT NULL, seq INTEGER NOT NULL DEFAULT 0, ip TEXT)',
  'CREATE TABLE IF NOT EXISTS sync_saves (id TEXT NOT NULL, k TEXT NOT NULL, v TEXT, t INTEGER NOT NULL, seq INTEGER NOT NULL, prev TEXT, prev_t INTEGER, PRIMARY KEY (id, k))',
  'CREATE INDEX IF NOT EXISTS sync_saves_seq ON sync_saves (id, seq)',
  'CREATE INDEX IF NOT EXISTS sync_codes_ip ON sync_codes (ip, created)',
];
const ready = new WeakMap();          // per database: the tables are made once

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const size = s => (s === null || s === undefined ? 0 : new TextEncoder().encode(s).length);

// resets: the same rule as at() in engine/saves.js
const MARK = 'tl2-reset:', MARKS = 5000;          // (deleted save files leave one each; past that many the oldest are forgotten)
const parse = v => { const o = {}; let m = null; try { m = JSON.parse(v || 'null'); } catch (e) { /* none */ } if (m && typeof m === 'object') for (const k of Object.keys(m)) if (Number.isFinite(m[k])) o[k] = m[k]; const n = Object.keys(o); if (n.length > MARKS) for (const k of n.sort((a, b) => o[a] - o[b]).slice(0, n.length - MARKS)) delete o[k]; return o; };
const when = (marks, name) => Object.keys(marks).reduce((t, p) => ((p.endsWith('*') ? name.startsWith(p.slice(0, -1)) : p === name) && marks[p] > t ? marks[p] : t), 0);
const merge = (a, b) => { const o = {}; for (const m of [a, b]) for (const p of Object.keys(m)) o[p] = Math.max(o[p] || 0, m[p]); for (const p of Object.keys(o)) if (p !== '*' && o['*'] >= o[p]) delete o[p]; return JSON.stringify(Object.fromEntries(Object.entries(o).sort((x, y) => (x[0] < y[0] ? -1 : 1)))); };

async function setup(db) {
  if (!ready.has(db)) ready.set(db, db.batch(SCHEMA.map(q => db.prepare(q))).catch(e => { ready.delete(db); throw e; }));
  return ready.get(db);
}

async function handle(request, env, path) {
  if (!env.DB) return json({ error: 'Syncing is not set up on this site yet.', setup: true }, 503);
  if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  const code = request.headers.get('X-TL-Sync') || '';
  if (!CODE.test(code)) return json({ error: 'That is not a sync code.' }, 400);
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'The request was not JSON.' }, 400); }
  if (!body || typeof body !== 'object') return json({ error: 'The request was not JSON.' }, 400);
  const db = env.DB;
  await setup(db);
  const id = await sha('tl-sync:' + code), now = Date.now();
  let row = await db.prepare('SELECT seq FROM sync_codes WHERE id = ?').bind(id).first();

  if (path === 'forget') {
    await db.batch([db.prepare('DELETE FROM sync_saves WHERE id = ?').bind(id), db.prepare('DELETE FROM sync_codes WHERE id = ?').bind(id)]);
    return json({ ok: true });
  }
  if (path === 'history') {
    if (!row) return json({ saves: [] });
    const r = await db.prepare('SELECT k, t, prev_t, length(v) AS bytes, length(prev) AS prev_bytes, v IS NULL AS gone FROM sync_saves WHERE id = ? ORDER BY k').bind(id).all();
    return json({ saves: r.results.filter(x => !x.k.startsWith(MARK)).map(x => ({ k: x.k, t: x.t, prev_t: x.prev_t, bytes: x.bytes || 0, prev_bytes: x.prev_bytes || 0, gone: !!x.gone })) });
  }
  if (path === 'restore') {
    if (!row || typeof body.k !== 'string') return json({ error: 'Nothing to restore.' }, 404);
    const s = await db.prepare('SELECT v, t, prev, prev_t FROM sync_saves WHERE id = ? AND k = ?').bind(id, body.k).first();
    if (!s || s.prev_t === null || s.prev_t === undefined) return json({ error: 'There is no earlier save of that.' }, 404);
    const seq = row.seq + 1;
    await db.batch([
      db.prepare('UPDATE sync_saves SET v = ?, t = ?, seq = ?, prev = ?, prev_t = ? WHERE id = ? AND k = ?').bind(s.prev, now, seq, s.v, s.t, id, body.k),
      db.prepare('UPDATE sync_codes SET seq = ?, last = ? WHERE id = ?').bind(seq, now, id),
    ]);
    return json({ seq, change: { k: body.k, v: s.prev, t: now, seq } });
  }
  if (path !== '') return json({ error: 'Not found.' }, 404);

  // a sync: take the device's changes, give back what changed since it last looked
  const changes = Array.isArray(body.changes) ? body.changes : [];
  const since = Number.isFinite(body.since) ? body.since : 0;
  if (changes.length > LIMITS.changesPerRequest) return json({ error: 'Too many changes at once.' }, 413);
  for (const c of changes) {
    if (!c || typeof c.k !== 'string' || !c.k || c.k.length > LIMITS.keyLength || !Number.isFinite(c.t) || !(c.v === null || typeof c.v === 'string')) return json({ error: 'A change was not readable.' }, 400);
    if (size(c.v) > LIMITS.valueBytes) return json({ error: 'One save is too big to sync (' + c.k + ').', tooBig: c.k }, 413);
  }
  if (!row) {
    const ip = await sha('tl-sync-ip:' + (request.headers.get('CF-Connecting-IP') || 'unknown'));
    if (!changes.length) return json({ seq: 0, changes: [] });          // nothing saved under this code yet
    const made = await db.prepare('SELECT COUNT(*) AS n FROM sync_codes WHERE ip = ? AND created > ?').bind(ip, now - 86400000).first();
    if (made && made.n >= LIMITS.newCodesPerAddressPerDay) return json({ error: 'Too many new sync codes from this connection today. Try again tomorrow.' }, 429);
    await db.prepare('INSERT OR IGNORE INTO sync_codes (id, created, last, seq, ip) VALUES (?, ?, ?, 0, ?)').bind(id, now, now, ip).run();
    row = { seq: 0 };
  }
  const keys = changes.map(c => c.k);
  const have = new Map();
  for (let i = 0; i < keys.length; i += 50) {
    const part = keys.slice(i, i + 50);
    const r = await db.prepare('SELECT k, v, t, seq FROM sync_saves WHERE id = ? AND k IN (' + part.map(() => '?').join(',') + ')').bind(id, ...part).all();
    for (const x of r.results) have.set(x.k, x);
  }
  // room left under the code
  const used = await db.prepare('SELECT COALESCE(SUM(length(v)), 0) + COALESCE(SUM(length(prev)), 0) AS n FROM sync_saves WHERE id = ?').bind(id).first();
  let total = used ? used.n : 0;
  let seq = row.seq;
  const stmts = [], written = new Set(), answer = [];
  // resets first: this device's marks merged into the ones here, and what they newly cover removed
  const marks = new Map();          // 'tl2-<game>-' -> its marks
  for (const x of (await db.prepare('SELECT k, v, t, seq FROM sync_saves WHERE id = ? AND substr(k, 1, ?) = ?').bind(id, MARK.length, MARK).all()).results) { marks.set('tl2-' + x.k.slice(MARK.length) + '-', x); }
  for (const c of changes.filter(x => x.k.startsWith(MARK))) {
    const P = 'tl2-' + c.k.slice(MARK.length) + '-', row0 = marks.get(P), was = parse(row0 && row0.v), v = merge(was, parse(c.v)), now2 = parse(v);
    if (row0 && row0.v === v) { if (v !== c.v) answer.push(row0); continue; }
    for (const x of (await db.prepare('SELECT k, v, t, seq FROM sync_saves WHERE id = ? AND substr(k, 1, ?) = ?').bind(id, P.length, P).all()).results) {
      const n = x.k.slice(P.length), T = when(now2, n); if (T <= when(was, n) || x.v === null) continue;
      seq++;
      stmts.push(db.prepare('UPDATE sync_saves SET v = NULL, t = ?, seq = ?, prev = ?, prev_t = ? WHERE id = ? AND k = ?').bind(T, seq, x.v, x.t, id, x.k));
      have.set(x.k, { k: x.k, v: null, t: T, seq });
    }
    seq++;
    const row1 = { k: c.k, v, t: c.t, seq }; marks.set(P, row1);
    if (v === c.v) written.add(c.k); else answer.push(row1);
    stmts.push(db.prepare('INSERT INTO sync_saves (id, k, v, t, seq) VALUES (?, ?, ?, ?, ?) ON CONFLICT (id, k) DO UPDATE SET v = excluded.v, t = excluded.t, seq = excluded.seq').bind(id, c.k, v, c.t, seq));
  }
  // when was this entry last reset?
  const parsed = new Map();          // (each mark is read once, however many changes there are)
  const resetOf = k => { let R = { t: 0 }; for (const [P, x] of marks) if (k.startsWith(P)) { if (!parsed.has(x)) parsed.set(x, parse(x.v)); const t = when(parsed.get(x), k.slice(P.length)); if (t > R.t) R = { t, mark: x }; } return R; };
  for (const c of changes) {
    if (c.k.startsWith(MARK)) continue;
    const old = have.get(c.k), R = resetOf(c.k), knew = !R.t || (Number.isFinite(c.d) && c.d >= R.t);
    if (!knew) {          // made without knowing of the reset: kept as the earlier save, and the device is told of the reset
      if (!old) { seq++; have.set(c.k, { k: c.k, v: null, t: R.t, seq }); if (c.v !== null) total += size(c.v); }
      if (!old) stmts.push(db.prepare('INSERT INTO sync_saves (id, k, v, t, seq, prev, prev_t) VALUES (?, ?, NULL, ?, ?, ?, ?)').bind(id, c.k, R.t, seq, c.v, c.v === null ? null : c.t));
      else if (c.v !== null && c.v !== old.v) stmts.push(db.prepare('UPDATE sync_saves SET prev = ?, prev_t = ? WHERE id = ? AND k = ?').bind(c.v, c.t, id, c.k));
      answer.push(have.get(c.k)); if (!answer.some(a => a.k === R.mark.k)) answer.push(R.mark);
      continue;
    }
    if (!old || c.t >= old.t || (R.t && old.v === null && old.t === R.t)) {          // (the first save after a reset is taken whatever that device's clock says)
      if (old && old.v === c.v) continue;                                  // the same save again
      total += size(c.v) - (old ? size(old.v) : 0);
      seq++; written.add(c.k);
      stmts.push(db.prepare('INSERT INTO sync_saves (id, k, v, t, seq, prev, prev_t) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (id, k) DO UPDATE SET v = excluded.v, t = excluded.t, seq = excluded.seq, prev = excluded.prev, prev_t = excluded.prev_t')
        .bind(id, c.k, c.v, c.t, seq, old ? old.v : null, old ? old.t : null));
      have.set(c.k, { k: c.k, v: c.v, t: c.t, seq });
    } else {
      // another device changed it later: that save stays, this one is kept as the earlier save, and the device is told
      if (old.v !== c.v) stmts.push(db.prepare('UPDATE sync_saves SET prev = ?, prev_t = ? WHERE id = ? AND k = ?').bind(c.v, c.t, id, c.k));
      answer.push(old);
    }
  }
  // full: the oldest earlier saves make room (never one that this request is putting there)
  if (total > LIMITS.codeBytes) {
    const old = (await db.prepare('SELECT k, length(prev) AS n FROM sync_saves WHERE id = ? AND prev IS NOT NULL ORDER BY prev_t').bind(id).all()).results;
    for (const x of old) { if (total <= LIMITS.codeBytes) break; if (keys.includes(x.k)) continue; total -= x.n; stmts.push(db.prepare('UPDATE sync_saves SET prev = NULL, prev_t = NULL WHERE id = ? AND k = ?').bind(id, x.k)); }
  }
  if (total > LIMITS.codeBytes) return json({ error: 'This sync code holds as much as it can (8 MB).', full: true }, 413);
  stmts.push(db.prepare('UPDATE sync_codes SET seq = ?, last = ? WHERE id = ?').bind(seq, now, id));
  await db.batch(stmts);
  const fresh = await db.prepare('SELECT k, v, t, seq FROM sync_saves WHERE id = ? AND seq > ? ORDER BY seq').bind(id, since).all();
  for (const x of fresh.results) if (!written.has(x.k) && !answer.some(a => a.k === x.k)) answer.push(x);
  return json({ seq, changes: answer.map(x => ({ k: x.k, v: x.v, t: x.t, seq: x.seq })) });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const m = /^\/api\/sync(?:\/(history|restore|forget))?\/?$/.exec(url.pathname);
    if (m) {
      try { return await handle(request, env, m[1] || ''); } catch (e) { return json({ error: 'The sync server had a problem. Your games are fine; it will try again.' }, 500); }
    }
    const r = /^\/api\/room\/([^/]+)$/.exec(url.pathname);
    if (r) {
      try { return await room(request, env, r[1]); } catch (e) { return json({ error: 'The game server had a problem.' }, 500); }
    }
    if (url.pathname.startsWith('/api/')) return json({ error: 'Not found.' }, 404);
    // Only an address with no published file gets here (the files are answered before this code runs). The answer must
    // never be kept: a page can ask for a brand-new engine file (v2/files/) from a place that does not have the new
    // version yet, and _headers would have a browser keep even that "not found" for a year.
    const res = await env.ASSETS.fetch(request);
    if (res.status !== 404) return res;
    const headers = new Headers(res.headers); headers.set('Cache-Control', 'no-store');
    return new Response(res.body, { status: 404, statusText: res.statusText, headers });
  },
};
