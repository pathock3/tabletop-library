/* =====================================================================
   TL ROOM (server): one game played online, joined with one link. Each room is a Cloudflare Durable Object (free plan): a
   small program that every device in the game stays connected to (a WebSocket), and that passes messages along. It never
   reads or keeps the game: the host's device is in charge of that (engine/table.js), so there are no rules here.
   Going through the site also means it works on networks that stop two devices from reaching each other directly.

   GET /api/room/<code>                     -> { open, by, host }   (is there a game behind this link, whose, are they here?)
   WebSocket /api/room/<code>?as=host&key=  the host. The first host to use a code makes the room and sets its key.
   WebSocket /api/room/<code>?as=<guest id> a guest; the same id again is the same person coming back.

   A message is JSON; d is text the room passes on as it is.
     host -> room   { to: id, d }   { by: 'Pat' } (the name the link shows)   { kick: id }   { end: 1 }
     room -> host   { from: id, d } { in: id } { out: id }
     guest -> room  { d }           room -> guest  { d }  { host: true | false } (the host is here, or away for a moment)
   'p' is answered 'q' without waking the room: that is how a device notices a dead connection.
   Closed with: 4404 no such game, 4403 not the host's key, 4409 full, 4410 the game was ended, 4401 taken off by the host,
   4000 the same person connected again (this older connection is not needed).
   The number is also sent as { over: number } just before, since a device can be slow to notice that a connection was closed.
   A room nobody has used for a day is deleted.
   ===================================================================== */
const DAY = 24 * 60 * 60 * 1000;
const MAX_GUESTS = 9;                 // the same as MAX_GUESTS in engine/table.js
const MAX_MESSAGE = 500 * 1024;
const CODE = /^[A-Za-z0-9_-]{12,40}$/;
const say = (ws, x) => { try { ws.send(JSON.stringify(x)); } catch (e) { /* it has just gone */ } };

export class Room {
  constructor(ctx) {
    this.ctx = ctx;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'q'));
  }
  // who is connected now (kept by Cloudflare while the room sleeps)
  host() { return this.ctx.getWebSockets('host')[0]; }
  guests() { return this.ctx.getWebSockets('guest'); }
  id(ws) { return (ws.deserializeAttachment() || {}).id; }

  async fetch(request) {
    const url = new URL(request.url), room = await this.ctx.storage.get('room');
    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response(JSON.stringify({ open: !!room, by: (room && room.by) || '', host: !!this.host() }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    }
    const as = url.searchParams.get('as') || '', key = url.searchParams.get('key') || '';
    const pair = new WebSocketPair(), theirs = pair[0], ours = pair[1];
    const no = (code, why) => { ours.accept(); say(ours, { over: code }); ours.close(code, why); return new Response(null, { status: 101, webSocket: theirs }); };          // (a page can read a close code, not a refused connection)
    if (as === 'host') {
      if (!CODE.test(key) || (room && room.key !== key)) return no(4403, 'not the host');
      if (!room) await this.ctx.storage.put('room', { key, by: '' });
      for (const w of this.ctx.getWebSockets('host')) this.drop(w, 4000, 'connected again');
      this.ctx.acceptWebSocket(ours, ['host']); ours.serializeAttachment({ id: 'host' });
      for (const g of this.guests()) { say(ours, { in: this.id(g) }); say(g, { host: true }); }
    } else {
      if (!room) return no(4404, 'no such game');
      if (!CODE.test(as)) return no(4404, 'no such game');
      const before = this.guests().filter(w => this.id(w) === as);
      if (!before.length && this.guests().length >= MAX_GUESTS) return no(4409, 'full');
      for (const w of before) this.drop(w, 4000, 'connected again');
      this.ctx.acceptWebSocket(ours, ['guest']); ours.serializeAttachment({ id: as });
      const h = this.host(); if (h) say(h, { in: as });
      say(ours, { host: !!h });
    }
    await this.ctx.storage.setAlarm(Date.now() + DAY);
    return new Response(null, { status: 101, webSocket: theirs });
  }
  // close one, and forget who it was, so its closing is not taken for that person leaving
  drop(ws, code, why) { try { ws.serializeAttachment({}); say(ws, { over: code }); ws.close(code, why); } catch (e) { /* gone */ } }

  async webSocketMessage(ws, text) {
    if (typeof text !== 'string' || text.length > MAX_MESSAGE) return;
    let m = null; try { m = JSON.parse(text); } catch (e) { return; }
    const me = this.id(ws); if (!m || !me) return;
    if (me !== 'host') { const h = this.host(); if (h && typeof m.d === 'string') say(h, { from: me, d: m.d }); return; }
    if (typeof m.d === 'string') { for (const g of this.guests()) if (this.id(g) === m.to) say(g, { d: m.d }); return; }
    if (typeof m.by === 'string') { const room = await this.ctx.storage.get('room'); if (room) await this.ctx.storage.put('room', { ...room, by: m.by.slice(0, 24) }); return; }
    if (m.kick) { for (const g of this.guests()) if (this.id(g) === m.kick) this.drop(g, 4401, 'taken off'); return; }
    if (m.end) { for (const w of this.ctx.getWebSockets()) this.drop(w, 4410, 'ended'); await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
  }
  webSocketClose(ws, code) { this.gone(ws); try { ws.close(code === 1005 || code === 1006 ? 1000 : code); } catch (e) { /* closed */ } }
  webSocketError(ws) { this.gone(ws); }
  gone(ws) {
    const me = this.id(ws); if (!me) return;
    try { ws.serializeAttachment({}); } catch (e) { /* closed */ }
    if (me === 'host') { if (!this.ctx.getWebSockets('host').some(w => w !== ws && this.id(w))) for (const g of this.guests()) say(g, { host: false }); return; }
    const h = this.host(); if (h) say(h, { out: me });
  }
  async alarm() {
    if (this.ctx.getWebSockets().length) { await this.ctx.storage.setAlarm(Date.now() + DAY); return; }
    await this.ctx.storage.deleteAll();
  }
}

// /api/room/<code>, from worker.js
export async function room(request, env, code) {
  const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  if (!env.ROOMS) return json({ error: 'Playing online is not set up on this site yet.', setup: true }, 503);
  if (!CODE.test(code)) return json({ error: 'That is not a game link.' }, 400);
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ error: 'Not from this site.' }, 403);          // (only this library's own pages use it)
  return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(request);
}
