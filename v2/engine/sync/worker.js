/* =====================================================================
   TL SYNC (server): the one part of the site that runs on Cloudflare instead of being a file. It keeps each
   player's game saves under their sync code, so their devices (and Safari and the Home Screen app) share them.
   wrangler.jsonc sends only /api/* here (run_worker_first); every other address is the published files, as before.

   Storage: a D1 database bound as DB (Cloudflare's free plan). Without it, /api/sync answers 503 "not set up" and
   the pages carry on without syncing. The tables make themselves on first use.

   A sync code is a long random code made on a device (sync/client.js); only its SHA-256 is stored, so the database
   alone cannot be used to read anyone's saves. Each save is one localStorage entry: key k, value v (null = removed),
   t = when the device changed it. The newer t wins; the value it replaces is kept as prev, so it can be restored.
   seq numbers every change for a code, so a device asks only for what changed since it last looked.

   POST /api/sync            { since, changes: [{ k, v, t }] } -> { seq, changes: [{ k, v, t, seq }] }
   POST /api/sync/history    {}                               -> { saves: [{ k, t, prev_t, bytes, prev_bytes }] }
   POST /api/sync/restore    { k }                            -> { seq, change }   (prev and the current value swap)
   POST /api/sync/forget     {}                               -> { ok }            (deletes everything under the code)
   The code travels in the X-TL-Sync header.
   ===================================================================== */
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
    return json({ saves: r.results.map(x => ({ k: x.k, t: x.t, prev_t: x.prev_t, bytes: x.bytes || 0, prev_bytes: x.prev_bytes || 0, gone: !!x.gone })) });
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
  for (const c of changes) {
    const old = have.get(c.k);
    if (!old || c.t >= old.t) {
      if (old && old.v === c.v) continue;                                  // the same save again
      total += size(c.v) - (old ? size(old.v) : 0);
      seq++; written.add(c.k);
      stmts.push(db.prepare('INSERT INTO sync_saves (id, k, v, t, seq, prev, prev_t) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (id, k) DO UPDATE SET v = excluded.v, t = excluded.t, seq = excluded.seq, prev = excluded.prev, prev_t = excluded.prev_t')
        .bind(id, c.k, c.v, c.t, seq, old ? old.v : null, old ? old.t : null));
      have.set(c.k, { k: c.k, v: c.v, t: c.t, seq });
    } else {
      // another device changed it later: that save stays, this one is kept as the earlier save, and the device is told
      stmts.push(db.prepare('UPDATE sync_saves SET prev = ?, prev_t = ? WHERE id = ? AND k = ?').bind(c.v, c.t, id, c.k));
      answer.push(old);
    }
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
