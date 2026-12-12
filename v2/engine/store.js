/* =====================================================================
   TL STORE: saving in this browser.
   - Every v2 key starts tl2-<game id>-, so a v2 game can never touch an old game's saves (they share the website).
   - watch(fn): told about every write to this browser's storage, so the toolkit sees each auto-save a game makes
     (that is how Undo, online play and watching follow a game without the game writing any code for them).
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const ls = () => { try { return root.localStorage || null; } catch (e) { return null; } };

  function store(gameId) {
    const P = 'tl2-' + gameId + '-';
    const s = {
      prefix: P,
      key: k => P + k,
      get: k => { try { const x = ls(); return x ? x.getItem(P + k) : null; } catch (e) { return null; } },
      set: (k, v) => { try { const x = ls(); if (x) x.setItem(P + k, String(v)); } catch (e) { /* storage unavailable or full: play goes on without it */ } },
      del: k => { try { const x = ls(); if (x) x.removeItem(P + k); } catch (e) { /* ignore */ } },
      json: k => { try { return JSON.parse(s.get(k) || 'null'); } catch (e) { return null; } },
      setJSON: (k, v) => s.set(k, JSON.stringify(v)),
    };
    return s;
  }

  // ---- being told about writes ----
  const listeners = [];
  let patched = false;
  function watch(fn) {
    listeners.push(fn);
    if (patched || typeof Storage === 'undefined') return;
    patched = true;
    const P = Storage.prototype, set0 = P.setItem, del0 = P.removeItem;
    P.setItem = function (k, v) { const r = set0.call(this, k, v); tell(this, String(k), String(v)); return r; };
    P.removeItem = function (k) { const r = del0.call(this, k); tell(this, String(k), null); return r; };
  }
  function tell(area, k, v) {
    let local = false; try { local = area === root.localStorage; } catch (e) { /* no storage */ }
    if (!local) return;
    for (const f of listeners) { try { f(k, v); } catch (e) { if (root.console) console.error(e); } }
  }

  Object.assign(TL, { store, watchStorage: watch });
})(typeof window !== 'undefined' ? window : globalThis);
