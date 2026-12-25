// A stand-in for Cloudflare in the tests: the real room (engine/sync/room.js) behind WebSockets that live in this process.
//   const net = await roomNet();  net.WebSocket(window) -> a WebSocket class for that page;  net.fetch(url)
//   net.cut(window): that page's connection drops without a word;  net.rooms: the rooms, by code
const fs = require('fs');
const path = require('path');
const { ROOT } = require('./helpers');

async function roomNet() {
  const later = f => setTimeout(f, 1);
  class Side {          // one end of a pair
    constructor() { this.readyState = 1; this.att = null; }
    accept() { this.plain = true; }
    send(d) { if (this.readyState !== 1) throw new Error('closed'); const o = this.other; later(() => o.got(d)); }
    close(code = 1000, reason = '') { if (this.readyState !== 1) return; this.readyState = 3; const o = this.other; later(() => { if (o.readyState === 1) { o.readyState = 3; o.shut(code, reason); } }); }
    serializeAttachment(x) { this.att = JSON.parse(JSON.stringify(x)); } deserializeAttachment() { return this.att; }
  }
  globalThis.TLRoomFake = {
    Response: class { constructor(body, o) { this.body = body; Object.assign(this, o || {}); this.status = this.status || 200; this.ok = this.status < 400; } async json() { return JSON.parse(this.body); } },
    WebSocketPair: function () { const a = new Side(), b = new Side(); a.other = b; b.other = a; return { 0: a, 1: b }; },
    WebSocketRequestResponsePair: class { constructor(a, b) { this.a = a; this.b = b; } },
  };
  const src = 'const { Response, WebSocketPair, WebSocketRequestResponsePair } = globalThis.TLRoomFake;\n' + fs.readFileSync(path.join(ROOT, 'v2/engine/sync/room.js'), 'utf8');
  const { Room, room } = await import('data:text/javascript,' + encodeURIComponent(src));
  const rooms = {};
  const make = code => {
    const kept = new Map(), socks = []; let auto = null, obj = null;
    const ctx = { kept,
      storage: { get: async k => kept.get(k), put: async (k, v) => { kept.set(k, JSON.parse(JSON.stringify(v))); }, deleteAll: async () => kept.clear(), setAlarm: async () => {}, deleteAlarm: async () => {} },
      setWebSocketAutoResponse: p => { auto = p; },
      getWebSockets: tag => socks.filter(x => x.readyState === 1 && (!tag || x.tags.includes(tag))),
      acceptWebSocket: (ws, tags) => { ws.tags = tags; socks.push(ws); ws.got = d => { if (auto && d === auto.a) ws.send(auto.b); else obj.webSocketMessage(ws, d); }; ws.shut = code2 => obj.webSocketClose(ws, code2); } };
    obj = new Room(ctx); obj.ctx2 = ctx; return obj;
  };
  const env = { ROOMS: { idFromName: c => c, get: c => ({ fetch: r => (rooms[c] || (rooms[c] = make(c))).fetch(r) }) } };
  const ask = (url, up) => room({ url, headers: { get: k => (k === 'Upgrade' && up ? 'websocket' : null) } }, env, new URL(url).pathname.split('/').pop());
  const open = [];
  return { rooms, open,
    fetch: url => ask(String(url), false),
    WebSocket: win => class {
      constructor(url) {
        this.readyState = 0; this.win = win; open.push(this);
        later(async () => {
          if (win.TLoffline) { this.readyState = 3; if (this.onclose) this.onclose({ code: 1006 }); return; }
          const r = await ask(url.replace(/^ws/, 'http'), true), s = this.side = r.webSocket;
          s.got = d => { if (this.onmessage && !this.cut) this.onmessage({ data: d }); }; s.shut = code => { this.readyState = 3; if (this.onclose) this.onclose({ code }); };
          this.readyState = 1; if (this.onopen) this.onopen();
        });
      }
      send(d) { if (!this.cut) this.side.send(d); }
      close() { this.readyState = 3; if (this.side) this.side.close(1000); }
    },
    // the network goes: nothing more gets through, and the server sees the connection close
    cut(win) { for (const w of open.filter(x => x.win === win && x.readyState === 1)) { w.cut = true; w.readyState = 3; w.side.close(1006); if (w.onclose) w.onclose({ code: 1006 }); } } };
}
module.exports = { roomNet };
