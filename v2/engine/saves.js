/* =====================================================================
   TL SAVES: what a game keeps on this device, by parts, and resetting it (Settings → Reset game data).
   Everything a v2 game keeps is a storage entry starting tl2-<game id>- (store.js). What follows that is its short name
   ('game', 'campaign', 'look-dex'). A game says which entries belong together, in plain words, and the engine does the rest:

     game.resets (or look.resets) = [
       { id: 'dex', label: 'Pokédex', note: 'Every Pokémon you have met', keys: ['look-dex*'], with: ['game'],
         edit: { 'look-profiles': text => text } }, … ]
       keys   short names; one ending in * stands for every name that starts so
       with   parts that go too when this one does, because one without the other would make no sense
       edit   entries this part only clears something out of (records in a profile that stays): old text -> new text
     The parts the engine knows for itself are added by id, so a game can reword them or add names to them:
       game (the game in progress, or the save slots), campaign, tips, choices (settings, names and set-up choices)
     Every short name a game stores must belong to a part (tests/settings.test.js checks every game), except the two flags
     that say the version 1 saves have come along (FLAGS): those go only with a reset of everything.

     TL.saves.parts(game) -> [{ id, label, note, keys, with, edit }]
     TL.saves.reset(game, [part ids])     deletes them (every part: everything the game has, named or not) and stops this page
                                          writing any of the game's entries again; the page is then opened again (app.js)
     TL.saves.carry(id, flag, [[name, old key, …]])   once per device: a name this game does not have yet is copied from the
                                          first old key that has something (the version 1 game's own entry, only read).
                                          Never again after a reset, so a reset game does not fill up from version 1.

   The reset mark, tl2-reset:<game id> = { "<name or name*>": when }, stays behind. It is synced like a save, and it is how the
   player's other devices delete the same things, and why a save made on a device that had not heard of the reset cannot
   bring them back (sync/client.js and sync/worker.js, which read it with the same rule as at() here).
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const MARK = 'tl2-reset:', FLAGS = ['imported', 'look-carried'];
  const ls = () => { try { return root.localStorage || null; } catch (e) { return null; } };
  const prefix = id => 'tl2-' + id + '-';
  const hit = (pattern, name) => (pattern.endsWith('*') ? name.startsWith(pattern.slice(0, -1)) : pattern === name);
  // when this name was last reset (0: never), by a game's marks
  const at = (marks, name) => Object.keys(marks).reduce((t, p) => (hit(p, name) && marks[p] > t ? marks[p] : t), 0);
  function marks(id) {
    const out = {};
    try { const m = JSON.parse(ls().getItem(MARK + id) || 'null') || {}; for (const k of Object.keys(m)) if (Number.isFinite(m[k])) out[k] = m[k]; } catch (e) { /* none */ }
    return out;
  }
  const names = id => { const P = prefix(id), s = ls(), out = []; if (s) for (let i = 0; i < s.length; i++) { const k = s.key(i); if (k && k.indexOf(P) === 0) out.push(k.slice(P.length)); } return out; };

  // ---- the parts of a game ----
  function parts(G) {
    const L = G.look || {}, own = G.resets || L.resets || [];
    const std = {
      game: { label: G.slots > 1 ? 'Saved games' : 'Game in progress', keys: ['game', 'slot', 'slot:*', 'stash'].concat(G.importSave ? G.importSave.key : []) },
      campaign: { label: 'Campaign progress', keys: ['campaign', 'campaign:*', 'profile', 'profiles'], with: ['game'] },
      tips: { label: 'Tips you have seen', note: 'They show again, as in a first game', keys: ['tips-seen', 'teach', 'tips'] },
      choices: { label: 'This game\u2019s settings', note: 'And its names and set-up choices', keys: ['players', 'options', 'split', 'undo', 'settings'] },
    };
    if (!G.campaign) delete std.campaign;
    // a game with its own screen says itself whether it has tips and choices; if it names none, the little the engine keeps goes with the game
    if (G.look) for (const id of ['tips', 'choices']) if (!own.some(p => p.id === id)) { std.game.keys = std.game.keys.concat(std[id].keys); delete std[id]; } else if (id === 'choices') std[id].keys.push('look-sound');
    if (!G.look && !G.tips) delete std.tips;
    const ids = own.map(p => p.id).concat(Object.keys(std).filter(id => !own.some(p => p.id === id)));
    return ids.map(id => {
      const a = std[id] || {}, b = own.find(p => p.id === id) || {};
      return { id, label: b.label || a.label, note: b.note !== undefined ? b.note : a.note || '', keys: (a.keys || []).concat(b.keys || []), with: b.with || a.with || [], edit: b.edit || {} };
    });
  }
  // the parts that go when these are ticked: theirs and the ones that go with them
  function closure(list, ids) {
    const out = new Set(ids);
    for (let n = -1; n !== out.size;) { n = out.size; for (const p of list) if (out.has(p.id)) for (const w of p.with) if (list.some(x => x.id === w)) out.add(w); }
    return list.map(p => p.id).filter(id => out.has(id));
  }
  // has this part anything on this device?
  const holds = (G, p) => { const have = names(G.id); return have.some(n => p.keys.some(k => hit(k, n)) || (p.edit[n] && p.edit[n](ls().getItem(prefix(G.id) + n)) !== ls().getItem(prefix(G.id) + n))); };

  // ---- stopping this page from writing a game's entries (it still has the old game in memory) ----
  const blocked = new Set();
  let patched = false, lifted = 0;
  function block(id) {
    blocked.add(prefix(id));
    const s = ls(); if (patched || !s) return; patched = true;
    const P = Object.getPrototypeOf(s), set0 = P.setItem, del0 = P.removeItem;
    const no = (self, k) => !lifted && self === ls() && [...blocked].some(p => String(k).indexOf(p) === 0);
    P.setItem = function (k, v) { if (no(this, k)) return undefined; return set0.call(this, k, v); };
    P.removeItem = function (k) { if (no(this, k)) return undefined; return del0.call(this, k); };
  }
  const free = f => { lifted++; try { return f(); } finally { lifted--; } };          // (sync/client.js puts another device's save here while the game is stopped)

  function reset(G, ids, now) {
    const s = ls(), list = parts(G), go = closure(list, ids || list.map(p => p.id)), all = go.length === list.length, P = prefix(G.id);
    if (!s || !go.length) return [];
    if (TL.settings && TL.settings.keep) TL.settings.keep();          // (settings every game shares may still be read out of a game's old ones)
    const gone = list.filter(p => go.includes(p.id)), pats = all ? ['*'] : [...new Set([].concat(...gone.map(p => p.keys.concat(Object.keys(p.edit)))))];
    const old = marks(G.id), t = Math.max(now || Date.now(), ...Object.values(old).map(x => x + 1));          // (always later than the last one, whatever this device's clock says)
    const next = all ? {} : old; for (const p of pats) next[p] = t;
    s.setItem(MARK + G.id, JSON.stringify(next));
    const out = [];
    for (const n of names(G.id)) {
      const k = P + n;
      if (all || gone.some(p => p.keys.some(q => hit(q, n)))) { s.removeItem(k); out.push(n); continue; }
      for (const p of gone) if (p.edit[n]) { let v = null; try { v = p.edit[n](s.getItem(k)); } catch (e) { v = null; } if (v === null || v === undefined) s.removeItem(k); else s.setItem(k, v); out.push(n); }
    }
    block(G.id);
    return out;
  }

  // ---- once per device: what the version 1 game kept comes along ----
  function carry(id, flag, pairs) {
    const s = ls(), P = prefix(id); if (!s) return;
    try {
      if (s.getItem(P + flag)) return;
      const m = marks(id);
      for (const [name, ...olds] of pairs) {
        if (at(m, name) || s.getItem(P + name) !== null) continue;
        const from = olds.find(k => s.getItem(k) !== null); if (from !== undefined) s.setItem(P + name, s.getItem(from));
      }
      s.setItem(P + flag, '1');
    } catch (e) { /* storage unavailable or full: play goes on without it */ }
  }

  // ---- the game open here was reset somewhere else (another device, another window) ----
  // It still has the old game in memory, so nothing it does is kept from now on, and the only way on is to open it again.
  let told = false;
  function gone(id) {
    block(id);
    const d = root.document; if (told || !d || !d.body) return; told = true;
    const w = d.createElement('div'); w.setAttribute('role', 'alertdialog'); w.setAttribute('aria-label', 'This game was reset');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(5,3,10,.72);font:17px/1.4 -apple-system,system-ui,sans-serif;color:#f6f1e6';
    w.innerHTML = '<div style="max-width:420px;padding:22px;border-radius:22px;background:#1f1a2a;border:1px solid rgba(255,255,255,.12);box-shadow:0 18px 50px rgba(0,0,0,.6)"><h2 style="margin:0 0 8px;font-size:24px">This game was reset</h2><p style="margin:0 0 14px">Its saved data was reset on another of your devices, or in another window. Open it again to carry on.</p><button style="width:100%;min-height:54px;border:0;border-radius:14px;background:linear-gradient(#ffd977,#f3a73a);color:#2a1606;font:700 18px -apple-system,system-ui,sans-serif">Open it again</button></div>';
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click'].forEach(t => w.addEventListener(t, e => e.stopPropagation()));
    w.querySelector('button').addEventListener('click', () => root.location.reload());
    d.body.appendChild(w);
  }
  if (root.addEventListener && root.document) root.addEventListener('storage', e => { if (TL.running && e.key === MARK + TL.running && e.newValue) gone(TL.running); });

  TL.saves = { MARK, FLAGS, parts, closure, holds, names, marks, at, hit, reset, carry, block, free, gone };
})(typeof window !== 'undefined' ? window : globalThis);
