/* =====================================================================
   TL NET: online play and watch links, with no server and no cost.
   Two browsers talk to each other directly (WebRTC). To find each other they swap two links:
     1. the host makes an invite link and sends it (text, email, anything);
     2. the guest opens it and gets a reply link to send back; the host opens or pastes it; they are connected.
   The only outside help is a STUN server (Cloudflare's and Google's public ones: free, no sign-up), which tells
   each browser its own public address. Nothing about the game goes through it.
   If the two networks will not connect directly (some phone and office networks), "Send this game as a link"
   still works: the whole game travels in a link, and the other player sends one back after their turn.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const ICE = [{ urls: 'stun:stun.cloudflare.com:3478' }, { urls: 'stun:stun.l.google.com:19302' }];
  const CHUNK = 16000;                       // a message is sent in pieces this size (a big game is bigger than one WebRTC message)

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

  // ---------------- one connection ----------------
  // A wrapper around the data channel: send(obj), on('message' | 'open' | 'close', fn), close()
  function wrap(pc, chP) {
    const ev = { message: [], open: [], close: [] };
    const conn = { pc, state: 'connecting', on: (k, f) => { ev[k].push(f); return conn; } };
    const fire = (k, x) => ev[k].forEach(f => { try { f(x); } catch (e) { if (root.console) console.error(e); } });
    let ch = null, parts = [], closed = false;
    const shut = () => { if (closed) return; closed = true; conn.state = 'closed'; fire('close'); };
    chP.then(c => {
      ch = c;
      c.onopen = () => { conn.state = 'open'; fire('open'); };
      c.onclose = shut;
      c.onmessage = e => {
        const d = String(e.data);
        if (d[0] === '+') { parts.push(d.slice(1)); return; }                 // a piece of a long message
        const whole = parts.join('') + d.slice(1); parts = [];
        let msg; try { msg = JSON.parse(whole); } catch (err) { return; }
        fire('message', msg);
      };
      if (c.readyState === 'open') { conn.state = 'open'; fire('open'); }
    });
    pc.addEventListener('connectionstatechange', () => { if (['failed', 'closed', 'disconnected'].includes(pc.connectionState)) { if (pc.connectionState !== 'disconnected') shut(); else setTimeout(() => { if (pc.connectionState === 'disconnected') shut(); }, 8000); } });
    conn.send = obj => {
      if (!ch || ch.readyState !== 'open') return false;
      const s = JSON.stringify(obj);
      const n = Math.max(1, Math.ceil(s.length / CHUNK));
      for (let i = 0; i < n; i++) ch.send((i < n - 1 ? '+' : '.') + s.slice(i * CHUNK, (i + 1) * CHUNK));
      return true;
    };
    conn.close = () => { try { if (ch) ch.close(); } catch (e) { /* already */ } try { pc.close(); } catch (e) { /* already */ } shut(); };
    return conn;
  }
  // wait until the browser has found its addresses (or give up after a few seconds and use what it has)
  const gathered = pc => new Promise(res => {
    if (pc.iceGatheringState === 'complete') return res();
    const done = () => { if (pc.iceGatheringState === 'complete') res(); };
    pc.addEventListener('icegatheringstatechange', done);
    setTimeout(res, 4000);
  });
  const supported = () => typeof RTCPeerConnection !== 'undefined';

  // The host side: make an invite. meta travels in the link (who invites, which game, what for).
  async function invite(meta) {
    if (!supported()) throw new Error('This browser cannot play online.');
    const pc = new RTCPeerConnection({ iceServers: ICE });
    const ch = pc.createDataChannel('tl', { ordered: true });
    await pc.setLocalDescription(await pc.createOffer());
    await gathered(pc);
    const code = await pack({ v: 1, meta, sdp: pc.localDescription.sdp });
    const conn = wrap(pc, Promise.resolve(ch));
    conn.code = code;
    conn.accept = async replyCode => {
      const r = await unpack(replyCode);
      if (!r || r.v !== 1 || !r.sdp) throw new Error('That is not a reply link.');
      await pc.setRemoteDescription({ type: 'answer', sdp: r.sdp });
      conn.peer = r.meta || {};
      return conn.peer;
    };
    return conn;
  }
  // The guest side: open an invite code, make the reply code.
  async function join(code, meta) {
    if (!supported()) throw new Error('This browser cannot play online.');
    const inv = await unpack(code);
    if (!inv || inv.v !== 1 || !inv.sdp) throw new Error('That is not an invite link.');
    const pc = new RTCPeerConnection({ iceServers: ICE });
    const chP = new Promise(res => { pc.ondatachannel = e => res(e.channel); });
    await pc.setRemoteDescription({ type: 'offer', sdp: inv.sdp });
    await pc.setLocalDescription(await pc.createAnswer());
    await gathered(pc);
    const conn = wrap(pc, chP);
    conn.peer = inv.meta || {};
    conn.code = await pack({ v: 1, meta, sdp: pc.localDescription.sdp });
    return conn;
  }
  const peek = async code => { const x = await unpack(code); return x && x.meta; };

  TL.net = { pack, unpack, codeFrom, invite, join, peek, supported, ICE };
})(typeof window !== 'undefined' ? window : globalThis);
