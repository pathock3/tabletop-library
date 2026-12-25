/* =====================================================================
   TL SYNC (device): keeps this device's game saves in step with the player's other devices, through the site's
   /api/sync (sync/worker.js), once the player has a sync code (made or linked on the Play offline page).
   tools/build.js pastes this into every published page, old and new, with __ROOT__ (the way up to the site's top
   folder) and __APPLY__ (true on the two libraries and the Play offline page) filled in.

   - Every save the games make is a localStorage entry. This watches them (and looks for changes made while it
     was not running), and sends what changed a few seconds later, when the page opens or comes back, and when the
     device is online again. Offline, nothing is lost: it sends once it can.
   - What another device changed is put on this device straight away on the libraries and the Play offline page.
     Inside a game it never changes the saves under the running game: a bar offers to reload with them. Everything that is
     not the running game's (another game's, or another profile's: engine/profiles.js) is put in place at once there too.
   - One code covers every profile on the device; which one is playing here (tl-sync-who) stays here, like every name
     starting tl-sync.
   - When two devices changed the same save, the newer one wins; the server keeps the other as the earlier save,
     which the Play offline page can restore. When a device is first linked, saves already synced win, and this
     device's own are kept as the earlier saves.
   - Resetting a game's data (saves.js) leaves a mark, tl2-reset:<game> = { "<name or name*>": when }. It goes up before
     anything else, and a device that hears of it deletes what it covers, whatever that device has done since: each change
     sent says which reset the device knew of (d), and the server does not take one that is covered by a newer reset. If the
     game is open here, it stops and has to be opened again (TL.saves.gone). Two devices' marks are merged, never replaced.
     A deleted profile is the same thing with a mark over everything it had, tl2-reset:@<profile>: an entry can be under two
     marks, and the later one counts.
   - Old news (TL.oldNews in profiles.js, noted in tl-sync-old): entries a new version made out of older ones go up with the
     time 1, so they never win over what someone has done since on another device.
   - The settings every game shares (tl2-settings) change here at once, also inside a game.
   - Without a code, or with the server not set up, it does nothing and the page works as before.
   TL.sync (window.TLSync) is what the Play offline page uses.
   ===================================================================== */
(function () {
  'use strict';
  var root = '__ROOT__', apply = __APPLY__;
  var w = window, ls; try { ls = w.localStorage; } catch (e) { return; }
  if (!ls || !/^(https:|http:\/\/(localhost|127\.0\.0\.1)[:/])/.test(location.href)) return;
  var STATE = 'tl-sync', API = new URL(root + 'api/sync', location.href).href;
  var proto = Object.getPrototypeOf(ls), set = proto.setItem, remove = proto.removeItem, clear = proto.clear, get = proto.getItem;
  var skipKey = function (k) { return k.indexOf('tl-sync') === 0 || /^tl2-.+-(room|joined|stash|visit)$/.test(k) || k.indexOf('tl2-sheet-override:') === 0; };
  var hash = function (s) { if (s === null || s === undefined) return 'x'; var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + '.' + s.length; };
  function load() { try { var s = JSON.parse(get.call(ls, STATE) || 'null'); if (s && s.code) { s.h = s.h || {}; s.dirty = s.dirty || {}; s.skip = s.skip || []; return s; } } catch (e) { /* none */ } return null; }
  function save(s) { try { if (s) set.call(ls, STATE, JSON.stringify(s)); else remove.call(ls, STATE); } catch (e) { /* full: try later */ } }
  var st = load(), timer = null, busy = null, pending = {}, frozen = {}, listeners = [];
  var tell = function () { listeners.forEach(function (f) { try { f(status()); } catch (e) { /* page */ } }); };

  // ---- watching the saves ----
  function mark(k) { if (!st || skipKey(k) || frozen[k]) return; st.dirty[k] = isOld(k) ? 1 : Date.now(); save(st); soon(); }
  proto.setItem = function (k, v) { if (this === ls && frozen[String(k)]) return; set.call(this, k, v); if (this === ls) mark(String(k)); };
  proto.removeItem = function (k) { if (this === ls && frozen[String(k)]) return; remove.call(this, k); if (this === ls) mark(String(k)); };
  proto.clear = function () { var keys = this === ls ? allKeys() : []; clear.call(this); if (this === ls && st) { keys.forEach(mark); save(st); } };
  function allKeys() { var out = []; for (var i = 0; i < ls.length; i++) { var k = ls.key(i); if (k !== null && !skipKey(k)) out.push(k); } return out; }
  // is this what a move from an older version wrote, unchanged since? (the same note as TL.oldNews makes)
  var OLD = 'tl-sync-old', oldRaw = null, oldMap = {};
  function isOld(k) { var r = get.call(ls, OLD); if (r !== oldRaw) { oldRaw = r; try { oldMap = JSON.parse(r || '{}') || {}; } catch (e) { oldMap = {}; } } return oldMap[k] !== undefined && oldMap[k] === hash(get.call(ls, k)); }
  // changes made while nothing was watching (another tab, a write before this script ran)
  function look() {
    if (!st) return;
    var now = Date.now(), seen = {};
    allKeys().forEach(function (k) { seen[k] = 1; if (st.h[k] !== hash(get.call(ls, k)) && !st.dirty[k]) st.dirty[k] = (st.fresh && !(k in st.h)) || isOld(k) ? 1 : now; });
    Object.keys(st.h).forEach(function (k) { if (!seen[k] && st.h[k] !== 'x' && !st.dirty[k]) st.dirty[k] = now; });
  }
  function soon(ms) { clearTimeout(timer); timer = setTimeout(function () { sync().catch(function () {}); }, ms === undefined ? 3000 : ms); }

  // ---- resets (the same rule as at() in saves.js) ----
  var MARK = 'tl2-reset:', LIVE = 'tl2-settings';
  function parse(v) { var o = {}, m = null; try { m = JSON.parse(v || 'null'); } catch (e) { /* none */ } if (m && typeof m === 'object') Object.keys(m).forEach(function (k) { if (isFinite(m[k])) o[k] = +m[k]; }); return o; }
  function when(marks, name) { var t = 0; Object.keys(marks).forEach(function (p) { if ((p.slice(-1) === '*' ? name.indexOf(p.slice(0, -1)) === 0 : p === name) && marks[p] > t) t = marks[p]; }); return t; }
  function merge(a, b) { var o = {}; [a, b].forEach(function (m) { Object.keys(m).forEach(function (p) { o[p] = Math.max(o[p] || 0, m[p]); }); }); Object.keys(o).forEach(function (p) { if (p !== '*' && o['*'] >= o[p]) delete o[p]; }); return o; }
  var str = function (m) { var o = {}; Object.keys(m).sort().forEach(function (p) { o[p] = m[p]; }); return JSON.stringify(o); };
  function resets() { var out = []; allKeys().forEach(function (k) { if (k.indexOf(MARK) === 0) out.push({ p: 'tl2-' + k.slice(MARK.length) + '-', m: parse(get.call(ls, k)) }); }); return out; }
  var knows = function (list, k) { var t = 0; for (var i = 0; i < list.length; i++) if (k.indexOf(list[i].p) === 0) t = Math.max(t, when(list[i].m, k.slice(list[i].p.length))); return t; };          // (a game's own mark and its profile's)
  var saves = function () { return w.TL && w.TL.saves; };
  var lift = function (f) { return saves() && saves().free ? saves().free(f) : f(); };
  var stopped = null;          // the game open here, once it has been reset elsewhere: what comes for it now can be put in place
  var covers = function (id) { return !!saves() && (saves().covers ? saves().covers(id, w.TL.running) : w.TL.running === id); };
  function hear(k, v) {
    var id = k.slice(MARK.length), P = 'tl2-' + id + '-', mine = parse(get.call(ls, k)), theirs = parse(v), all = merge(mine, theirs), hit = false;
    allKeys().forEach(function (q) {
      if (q.indexOf(P) !== 0) return; var n = q.slice(P.length);
      if (when(theirs, n) <= when(mine, n)) return;
      hit = true; lift(function () { remove.call(ls, q); }); st.h[q] = 'x'; delete st.dirty[q]; delete pending[q];
    });
    var news = Object.keys(theirs).some(function (p) { return theirs[p] > when(mine, p); });
    if (str(all) !== str(mine)) set.call(ls, k, str(all));
    if (str(all) === str(theirs)) { st.h[k] = hash(get.call(ls, k)); delete st.dirty[k]; }          // (else ours knows more: it goes up)
    var mineNow = !saves() || !saves().concerns || saves().concerns(Object.keys(theirs).filter(function (p) { return theirs[p] > when(mine, p); }));          // (a deleted save file that is not the open one is nothing to stop for)
    if ((hit || news) && covers(id) && mineNow) { stopped = P; saves().gone(id); }
  }

  // ---- talking to the server ----
  function post(path, code, body) {
    return fetch(API + (path ? '/' + path : ''), { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-TL-Sync': code }, body: JSON.stringify(body || {}), cache: 'no-store' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(j.error || ('The sync server answered ' + r.status)); e.info = j; e.status = r.status; throw e; } return j; }); });
  }
  var came = {};          // what linking up put on this device (link() says so, for the confirmation)
  // does this entry wait until the page is opened again? (the running game's own; on a version 1 game's page, every version 1 one)
  function waits(k) {
    if (apply) return false;
    var r = w.TL && w.TL.running; if (!r) return k.indexOf('tl2-') !== 0;
    if (k.indexOf('tl2-' + r + '-') !== 0) return false;
    return !(w.TL.elsewhere && w.TL.elsewhere(k.slice(5 + r.length)));          // (a save file that is not the open one: app.js)
  }
  function putLocal(c) {
    try { lift(function () { if (c.v === null) remove.call(ls, c.k); else set.call(ls, c.k, c.v); }); }
    catch (e) { var full = new Error('no room'); full.info = { space: true }; throw full; }          // (it is asked for again next time)
    if (c.v !== null) came[c.k] = 1;
    st.h[c.k] = hash(c.v); delete st.dirty[c.k];
  }
  // what another device changed; returns the lowest seq left waiting (inside a game), so it is asked for again later
  function take(list) {
    var low = 0;
    list.forEach(function (c) { if (c.k.indexOf(MARK) === 0) hear(c.k, c.v); });          // resets first: what follows may be a new game
    list.forEach(function (c) {
      if (skipKey(c.k) || c.k.indexOf(MARK) === 0) return;
      if (!st.dirty[c.k] && hash(get.call(ls, c.k)) === hash(c.v)) { st.h[c.k] = hash(c.v); delete pending[c.k]; return; }          // already so here
      if (st.dirty[c.k] && st.dirty[c.k] > c.t) return;                    // ours is newer: it goes up next time
      if (c.k === LIVE) { putLocal(c); if (w.TL && w.TL.settings) w.TL.settings.refresh(); }
      else if (!waits(c.k) || (stopped && c.k.indexOf(stopped) === 0)) putLocal(c);
      else if (st.h[c.k] !== hash(c.v)) { pending[c.k] = c; if (c.seq && (!low || c.seq < low)) low = c.seq; }
    });
    if (!apply && Object.keys(pending).length) bar();
    return low;
  }
  function sync() {
    if (!st) return Promise.resolve(status());
    if (busy) return busy.then(function () { return sync(); });
    if (navigator.onLine === false) { st.err = 'offline'; save(st); tell(); return Promise.resolve(status()); }
    look();
    var code = st.code;
    busy = (function loop() {
      var isMark = function (k) { return k.indexOf(MARK) === 0 ? 0 : 1; }, know = resets();
      var keys = Object.keys(st.dirty).filter(function (k) { return st.skip.indexOf(k) < 0; }).sort(function (a, b) { return isMark(a) - isMark(b); }).slice(0, 150), size = 0;          // (resets go first)
      var sent = keys.map(function (k) { var v = get.call(ls, k); return { k: k, v: v, t: st.dirty[k], h: hash(v) }; }).filter(function (c, i) { size += c.v ? c.v.length : 0; return !i || size < 2e6; });          // (about 2 MB at a time)
      return post('', code, { since: st.seq || 0, changes: sent.map(function (c) { return { k: c.k, v: c.v, t: c.t, d: knows(know, c.k) }; }) }).then(function (r) {
        if (!st || st.code !== code) return;
        sent.forEach(function (c) { st.h[c.k] = c.h; if (st.dirty[c.k] === c.t && hash(get.call(ls, c.k)) === c.h) delete st.dirty[c.k]; });
        var low = take(r.changes || []); st.seq = low ? Math.max(0, Math.min(r.seq, low - 1)) : r.seq;
        st.fresh = false; st.err = ''; st.at = Date.now(); save(st);
        if (Object.keys(st.dirty).filter(function (k) { return st.skip.indexOf(k) < 0; }).length && sent.length) return loop();
      }).catch(function (e) {
        if (!st) return;
        if (e.info && e.info.tooBig) { st.skip.push(e.info.tooBig); save(st); return loop(); }
        st.err = e.info && e.info.space ? 'This device has no room left for more saves.' : e.info && e.info.setup ? 'setup' : e.status ? e.message : 'offline'; save(st);
      });
    })().then(function () { busy = null; tell(); return status(); }, function () { busy = null; tell(); return status(); });
    return busy;
  }

  // ---- inside a game: newer saves from another device wait for a reload ----
  var barEl = null;
  function bar() {
    if (barEl || !document.body) return;
    barEl = document.createElement('div');
    barEl.setAttribute('role', 'status');
    barEl.style.cssText = 'position:fixed;z-index:2147483000;left:50%;top:calc(env(safe-area-inset-top) + 8px);transform:translateX(-50%);display:flex;gap:10px;align-items:center;max-width:calc(100% - 24px);padding:8px 8px 8px 16px;border-radius:16px;background:rgba(27,19,14,.96);color:#f4ecd6;font:600 15px/1.3 -apple-system,system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.45)';
    barEl.innerHTML = '<span>Newer saves came from your other device.</span><button style="min-height:44px;padding:0 14px;border:0;border-radius:12px;background:#e0772a;color:#1b130e;font:700 15px -apple-system,system-ui,sans-serif">Reload with them</button><button aria-label="Not now" style="min-height:44px;min-width:44px;border:0;border-radius:12px;background:#4a3626;color:#f4ecd6;font:700 16px -apple-system,system-ui,sans-serif">\u2715</button>';
    var b = barEl.querySelectorAll('button');
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click'].forEach(function (t) { barEl.addEventListener(t, function (e) { e.stopPropagation(); }); });
    b[0].addEventListener('click', function () {
      Object.keys(pending).forEach(function (k) { putLocal(pending[k]); frozen[k] = 1; });     // the running game cannot write over them as it closes
      pending = {}; save(st); location.reload();
    });
    b[1].addEventListener('click', function () { barEl.remove(); barEl = null; });
    document.body.appendChild(barEl);
  }

  // ---- for the Play offline page ----
  function status() {
    if (!st) return { linked: false };
    return { linked: true, code: st.code, link: new URL(root + 'offline/index.html#sync=' + st.code, location.href).href, at: st.at || 0, err: st.err || '',
      waiting: Object.keys(st.dirty).filter(function (k) { return st.skip.indexOf(k) < 0; }).length, tooBig: st.skip.slice(), busy: !!busy };
  }
  function newCode() { var b = new Uint8Array(16); crypto.getRandomValues(b); return btoa(String.fromCharCode.apply(null, b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function start(code, linking) {
    st = { code: code || newCode(), seq: 0, h: {}, dirty: {}, skip: [], fresh: !!linking, at: 0, err: '' };
    // linking up: what this device has reset by itself is not a reset of the other devices' saves
    if (linking) allKeys().forEach(function (k) { if (k.indexOf(MARK) === 0) st.h[k] = hash(get.call(ls, k)); });
    look(); save(st); tell();
    return sync();
  }
  var api = {
    status: status, sync: sync,
    onChange: function (f) { listeners.push(f); },
    start: function () { return start(null, false); },
    link: function (code) { if (!/^[A-Za-z0-9_-]{22,64}$/.test(code || '')) return Promise.reject(new Error('That is not a sync code.')); came = {}; return start(code, true).then(function (s) { s.came = Object.keys(came); return s; }); },
    unlink: function () { st = null; save(null); tell(); },
    // a new code: everything on this device goes up under it, then the old code's copy is deleted, so the old link stops working
    renew: function () {
      var old = st && st.code;
      return start(null, false).then(function (s) { if (old && s.at) return post('forget', old, {}).then(function () { return status(); }, function () { return status(); }); return s; });
    },
    forget: function () { var code = st && st.code; if (!code) return Promise.resolve(); return post('forget', code, {}).then(function () { st = null; save(null); tell(); }); },
    history: function () { return post('history', st.code, {}); },
    restore: function (k) { return post('restore', st.code, { k: k }).then(function () { return sync(); }); },
    API: API,
  };
  w.TLSync = api; if (w.TL) w.TL.sync = api;
  if (!st) return;
  addEventListener('online', function () { soon(500); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') soon(300); else if (st && Object.keys(st.dirty).length) sync().catch(function () {}); });
  addEventListener('pagehide', function () { look(); save(st); });
  setInterval(function () { if (document.visibilityState === 'visible') sync().catch(function () {}); }, 120000);
  soon(800);
})();
