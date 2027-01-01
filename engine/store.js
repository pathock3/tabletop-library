/* =====================================================================
   TL STORE: saving in this browser.
   - Every key starts tl2-<game id>- (or tl2-@<profile>-<game id>- for a profile other than the first: profiles.js), so a
     game can never touch an original game's saves (they share the website), nor another profile's. Nothing writes these names
     out by hand: a game's own screen builds them from TL.store(id).prefix.
   - set answers false when the browser had no room (or no storage); onFull(fn) is told once per page about any entry a
     page could not write, so the game can say so instead of losing moves in silence (app.js does).
   - watch(fn): told about every write to this browser's storage, so the toolkit sees each auto-save a game makes
     (that is how Undo, online play and watching follow a game without the game writing any code for them).
   - TL.stopwatch(store, name, { keep: 60 }): how long each game has been played, for best times (Patrick, January 1, 2027).
       run(key, fresh)   this game is on the table: call it at every draw or move. fresh: it has only just begun. A game first seen
                         half way through (saved before there was a watch, a guest who came in late) has no time: ms() is null
       hold(on)          nobody can see the table: give it to the table's pause(t, on)
       ms()              the time so far. It is kept apart from the game's save, so Undo and leaving never turn it back
     TL.clockText(ms)    '9:05', '1:12:40'
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const ls = () => { try { return root.localStorage || null; } catch (e) { return null; } };

  function store(gameId) {
    const P = 'tl2-' + (TL.profiles ? TL.profiles.space(gameId) : gameId) + '-';
    const s = {
      prefix: P,
      key: k => P + k,
      get: k => { try { const x = ls(); return x ? x.getItem(P + k) : null; } catch (e) { return null; } },
      set: (k, v) => { try { const x = ls(); if (!x) return false; x.setItem(P + k, String(v)); return true; } catch (e) { return false; /* storage unavailable or full: play goes on without it */ } },
      del: k => { try { const x = ls(); if (x) x.removeItem(P + k); } catch (e) { /* ignore */ } },
      json: k => { try { return JSON.parse(s.get(k) || 'null'); } catch (e) { return null; } },
      setJSON: (k, v) => s.set(k, JSON.stringify(v)),
      keys: (from = '') => { const out = []; try { const x = ls(); for (let i = 0; x && i < x.length; i++) { const k = x.key(i); if (k.indexOf(P + from) === 0) out.push(k.slice(P.length)); } } catch (e) { /* none */ } return out; },          // (the names that start with this)
    };
    return s;
  }

  // ---- being told about writes ----
  const listeners = [];
  let patched = false, whenFull = null;
  const noRoom = e => !!e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22);
  function watch(fn) {
    listeners.push(fn);
    if (patched || typeof Storage === 'undefined') return;
    patched = true;
    const P = Storage.prototype, set0 = P.setItem, del0 = P.removeItem;
    P.setItem = function (k, v) {
      let r; try { r = set0.call(this, k, v); } catch (e) { if (whenFull && noRoom(e)) { const f = whenFull; whenFull = null; try { f(String(k)); } catch (x) { /* only a notice */ } } throw e; }
      tell(this, String(k), String(v)); return r;
    };
    P.removeItem = function (k) { const r = del0.call(this, k); tell(this, String(k), null); return r; };
  }
  function tell(area, k, v) {
    let local = false; try { local = area === root.localStorage; } catch (e) { /* no storage */ }
    if (!local) return;
    for (const f of listeners) { try { f(k, v); } catch (e) { if (root.console) console.error(e); } }
  }

  // ---- how long a game has been played ----
  function stopwatch(s, name, o) {
    o = o || {}; const now = o.now || Date.now, all = () => s.json(name) || []; let key = null, base = null, from = null, held = false, wrote = 0;
    const ms = () => (base === null ? null : base + (from === null ? 0 : Math.max(0, now() - from)));
    const put = () => { if (base === null) return; const was = all().find(q => q[0] === key), x = Math.max(ms(), was ? was[1] : 0); if (x > ms()) { base = x; if (from !== null) from = now(); }          // (played on with another device meanwhile: never less than what is kept)
      s.setJSON(name, all().filter(q => q[0] !== key).concat([[key, Math.round(x)]]).slice(-(o.keep || 60))); wrote = now(); };
    return {
      ms,
      run(k, fresh) {
        if (k !== key) { put(); const was = all().find(q => q[0] === k); key = k; base = was ? was[1] : fresh ? 0 : null; from = base === null || held ? null : now(); put(); }
        else if (from !== null && now() - wrote > 5000) put();          // (should the page be closed without a word)
      },
      hold(on) { if (on === held) return; if (on) { base = ms(); from = null; held = true; put(); } else { held = false; if (base !== null) from = now(); } },
    };
  }
  const clockText = ms => { const s = Math.floor(ms / 1000), two = n => String(n).padStart(2, '0'), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + two(m) : m) + ':' + two(s % 60); };

  Object.assign(TL, { store, watchStorage: watch, stopwatch, clockText });
  TL.store.onFull = f => { whenFull = f; };
})(typeof window !== 'undefined' ? window : globalThis);
