/* =====================================================================
   TL NET: online play and watch links. The host's device opens a room on the site's own server (sync/room.js, a Cloudflare
   Durable Object on the free plan) and sends one link; whoever opens it is connected. The room only passes messages between the
   host's device and each guest's. It never keeps the game, and there is nothing to send back.
   A connection that drops (a locked iPad, a tunnel, a reloaded page) is made again by itself, with the same id, so everyone
   gets their own place back; table.js then sends them the game as it stands.
     TL.net.host({ code, key })   the host: on('guest', conn) for each new guest, on('open' | 'away' | 'close', f), by(name), end()
     TL.net.guest({ code, id })   a guest: a conn, with on('host', here => ...) when the host comes and goes
     conn: id, state ('open' | 'away' | 'closed'), send(obj), on('message' | 'open' | 'away' | 'close', f), close()
     TL.net.ask(code)             { open, by, host }: is there a game behind this link?
   With no internet, "Send this game as a link" still works: the whole game travels in a link (pack / unpack).
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const CHUNK = 100000;                      // a message is sent in pieces this size (a big game is bigger than one message may be)
  const BEAT = 20000, QUIET = 45000;         // a sign of life every 20 s; nothing heard for 45 s: the connection is dead

  // ---------------- text <-> a short code that fits in a link ----------------
  const b64url = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64url = str => { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/')); const out = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i); return out; };
  const canZip = () => typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';
  async function pipe(bytes, stream) { const r = new Response(new Blob([bytes]).stream().pipeThrough(stream)); return new Uint8Array(await r.arrayBuffer()); }
  // 'z' + deflated, or 'p' + plain (an older browser)
  async function pack(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    if (canZip()) { try { return 'z' + b64url(await pipe(bytes, new CompressionStream('deflate-raw'))); } catch (e) { /* fall through */ } }
    return 'p' + b64url(bytes);
  }
  async function unpack(code) {
    code = String(code || '').trim();
    const kind = code[0], body = code.slice(1);
    if (!body) throw new Error('empty');
    let bytes = unb64url(body);
    if (kind === 'z') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
    else if (kind !== 'p') throw new Error('not a game link');
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  // A link (or just its code) the person pasted: pull out the code after #tl-xxx=
  function codeFrom(text, tag) {
    const t = String(text || '').trim();
    const m = new RegExp('#' + tag + '=([A-Za-z0-9_-]+)').exec(t);
    if (m) return m[1];
    return /^[zp][A-Za-z0-9_-]+$/.test(t) ? t : null;
  }

  // ---------------- one connection to the room, made again whenever it drops ----------------
  const newId = n => { const a = new Uint8Array(n || 12); root.crypto.getRandomValues(a); return b64url(a); };
  // the server is at the top of the site, wherever this page is in it
  const at = (code, q) => { const l = root.location; return l.origin + l.pathname.replace(/\/v2\/.*$/, '/').replace(/[^/]*$/, '') + 'api/room/' + code + (q || ''); };
  const supported = () => typeof root.WebSocket !== 'undefined' && /^https?:$/.test(root.location.protocol);
  const FINAL = { 4404: 'none', 4403: 'none', 4409: 'full', 4410: 'ended', 4401: 'removed', 4000: 'again' };          // (room.js) no use trying again
  function emitter() {
    const ev = {};
    return { on(k, f) { (ev[k] = ev[k] || []).push(f); return this; }, fire(k, x) { (ev[k] || []).slice().forEach(f => { try { f(x); } catch (e) { if (TL.trouble && root.reportError) root.reportError(e); else if (root.console) console.error(e); } }); } };
  }
  const pieces = obj => { const s = JSON.stringify(obj), out = []; for (let i = 0; i === 0 || i < s.length; i += CHUNK) out.push((i + CHUNK < s.length ? '+' : '.') + s.slice(i, i + CHUNK)); return out; };
  const joiner = () => { let parts = []; return { reset() { parts = []; }, add(d) { if (d[0] === '+') { parts.push(d.slice(1)); return null; } const whole = parts.join('') + d.slice(1); parts = []; try { return JSON.parse(whole); } catch (e) { return null; } } }; };
  // f: { open(), message(m), away(), end(why) }
  function line(url, f) {
    let ws = null, tries = 0, timer = null, beat = null, heard = 0, over = false, up = false, probe = null;
    const L = { get up() { return up; }, tries: () => tries, send(x) { if (!up) return false; try { ws.send(typeof x === 'string' ? x : JSON.stringify(x)); return true; } catch (e) { return false; } }, stop };
    function lost() { if (!ws) return; const w = ws; ws = null; w.onopen = w.onmessage = w.onclose = w.onerror = null; try { w.close(); } catch (e) { /* gone */ } const was = up; up = false; clearInterval(beat); if (over) return; tries++; if (was) f.away(); again(); if (!was && f.failed) f.failed(tries); }
    function again() { clearTimeout(timer); timer = setTimeout(open, Math.min(15000, 400 * Math.pow(2, Math.min(tries, 6)))); }
    function open() {
      if (over || ws) return; clearTimeout(timer);
      const w = ws = new root.WebSocket(url.replace(/^http/, 'ws'));
      const slow = setTimeout(() => { if (ws === w && !up) lost(); }, 12000);
      w.onopen = () => { clearTimeout(slow); if (ws !== w) return; up = true; heard = Date.now(); clearInterval(beat); beat = setInterval(() => { if (Date.now() - heard > QUIET) lost(); else L.send('p'); }, BEAT); f.open(); };
      w.onmessage = e => { heard = Date.now(); if (String(e.data) === 'q') return; tries = 0; let m = null; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.over) { stop(); f.end(FINAL[m.over] || 'ended'); return; } f.message(m); };
      w.onclose = e => { clearTimeout(slow); if (ws !== w) return; const why = FINAL[e.code]; if (why) { stop(); f.end(why); } else lost(); };
      w.onerror = () => { /* onclose follows */ };
    }
    function stop() { if (over) return; over = true; up = false; clearTimeout(timer); clearInterval(beat); clearTimeout(probe); if (root.removeEventListener) { root.removeEventListener('online', wake); root.document.removeEventListener('visibilitychange', wake); root.removeEventListener('pageshow', wake); } const w = ws; ws = null; if (w) setTimeout(() => { try { w.onclose = null; w.close(); } catch (e) { /* gone */ } }, 50); }
    // back on the screen, or back online: iPad Safari may have dropped the connection without a word, so ask at once
    function wake() {
      if (over || root.document.visibilityState === 'hidden') return;
      if (!ws) { tries = 0; open(); return; }
      if (up) { const w = ws, t = Date.now(); L.send('p'); clearTimeout(probe); probe = setTimeout(() => { if (ws === w && heard < t) lost(); }, 4000); }
    }
    root.addEventListener('online', wake); root.document.addEventListener('visibilitychange', wake); root.addEventListener('pageshow', wake);
    open();
    return L;
  }

  function host(o) {
    const E = emitter(), conns = {}; let name = null;
    const L = line(at(o.code, '?as=host&key=' + o.key), {
      open() { if (name !== null) L.send({ by: name }); H.state = 'open'; E.fire('open'); },
      away() { H.state = 'away'; E.fire('away'); }, failed: n => E.fire('failed', n), end(why) { H.state = 'closed'; E.fire('close', why); },
      message(m) {
        if (m.in) { const c = H.conn(m.in); c._join.reset(); return; }
        if (m.out) { const c = conns[m.out]; if (c && c.state === 'open') { c.state = 'away'; c._fire('away'); } return; }
        if (m.from && typeof m.d === 'string') { const c = H.conn(m.from); if (c.state === 'closed') return; const x = c._join.add(m.d); if (c.state !== 'open') { c.state = 'open'; c._fire('open'); } if (x) c._fire('message', x); }
      },
    });
    const H = {
      code: o.code, key: o.key, state: 'connecting', on(k, f) { E.on(k, f); return H; },
      by(n) { name = String(n || ''); L.send({ by: name }); },
      // the guest with this id (made if new: a guest who comes back after the host's page was reloaded has the id they had)
      conn(id) {
        if (conns[id] && conns[id].state !== 'closed') return conns[id];
        const e = emitter();
        const c = conns[id] = { id, state: 'away', on(k, f) { e.on(k, f); return c; }, _fire: e.fire, _join: joiner(),
          send(obj) { if (c.state === 'closed') return false; return pieces(obj).every(d => L.send({ to: id, d })); },
          close() { if (c.state === 'closed') return; c.state = 'closed'; L.send({ kick: id }); e.fire('close'); } };
        E.fire('guest', c);
        return c;
      },
      end() { if (!L.send({ end: 1 })) { /* the room is deleted by itself after a day */ } H.state = 'closed'; setTimeout(() => L.stop(), 200); },
      stop() { L.stop(); },
    };
    return H;
  }
  function guest(o) {
    const E = emitter(), J = joiner();
    const L = line(at(o.code, '?as=' + o.id), {
      open() { J.reset(); c.state = 'open'; E.fire('open'); }, away() { c.state = 'away'; E.fire('away'); }, failed: n => E.fire('failed', n), end(why) { c.state = 'closed'; E.fire('close', why); },
      message(m) { if (typeof m.host === 'boolean') { J.reset(); c.host = m.host; E.fire('host', m.host); } else if (typeof m.d === 'string') { const x = J.add(m.d); if (x) E.fire('message', x); } },
    });
    const c = { id: o.id, state: 'connecting', host: false, on(k, f) { E.on(k, f); return c; }, send: obj => pieces(obj).every(d => L.send({ d })), close() { if (c.state === 'closed') return; c.state = 'closed'; L.stop(); } };
    return c;
  }
  async function ask(code) { const r = await root.fetch(at(code)); if (!r.ok) throw new Error('The game server did not answer.'); return r.json(); }

  TL.net = { pack, unpack, codeFrom, host, guest, ask, newId, supported };
})(typeof window !== 'undefined' ? window : globalThis);
