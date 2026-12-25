/* =====================================================================
   TL STORE: saving in this browser.
   - Every v2 key starts tl2-<game id>- (or tl2-@<profile>-<game id>- for a profile other than the first: profiles.js), so a
     v2 game can never touch an old game's saves (they share the website), nor another profile's. Nothing writes these names
     out by hand: a game's own screen builds them from TL.store(id).prefix.
   - set answers false when the browser had no room (or no storage); onFull(fn) is told once per page about any entry a v2
     page could not write, so the game can say so instead of losing moves in silence (app.js does).
   - watch(fn): told about every write to this browser's storage, so the toolkit sees each auto-save a game makes
     (that is how Undo, online play and watching follow a game without the game writing any code for them).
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

  Object.assign(TL, { store, watchStorage: watch });
  TL.store.onFull = f => { whenFull = f; };
})(typeof window !== 'undefined' ? window : globalThis);
