/* =====================================================================
   TL SAVES: what a game keeps on this device, by parts, and resetting it (Settings → Reset game data).
   Everything a game keeps is a storage entry starting tl2-<game id>- (store.js; another profile's have the profile in front,
   profiles.js, and all of this is about the profile this page belongs to). What follows that is its short name
   ('game', 'campaign', 'look-dex'). A game says which entries belong together, in plain words, and the engine does the rest:

     game.resets (or look.resets) = [
       { id: 'dex', label: 'Pokédex', note: 'Every Pokémon you have met', keys: ['look-dex*'], with: ['game'] }, … ]
       keys   short names; one ending in * stands for every name that starts so
       with   parts that go too when this one does, because one without the other would make no sense
     The parts the engine knows for itself are added by id, so a game can reword them or add names to them:
       game (the game in progress, or the save slots), achievements (once there are any), campaign, rivals (your record against each: modules/rivals.js), tips, choices (settings, names and set-up choices)
     Every short name a game stores must belong to a part (tests/settings.test.js checks every game), except the two flags
     that say the original game's saves have come along (FLAGS): those go only with a reset of everything.

     TL.saves.parts(game) -> [{ id, label, note, keys, with }]
     TL.saves.reset(game, [part ids])     deletes them (every part: everything the game has, named or not) and stops this page
                                          writing any of the game's entries again; the page is then opened again (app.js)
     TL.saves.drop(id, [names])          deletes these alone, for good, and the page goes on (files.js)
     TL.saves.carry(id, flag, [[name, old key, …]])   once per device, for the first profile only: a name this game does not have yet is copied from the
                                          first old key that has something (the original game's own entry, only read).
                                          Never again after a reset, so a reset game does not fill up from the original.

   The reset mark, tl2-reset:<game id> = { "<name or name*>": when }, stays behind (a deleted profile leaves the same kind,
   tl2-reset:@<profile>, over everything it had). It is synced like a save, and it is how the
   player's other devices delete the same things, and why a save made on a device that had not heard of the reset cannot
   bring them back (sync/client.js and sync/worker.js, which read it with the same rule as at() here).
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const MARK = 'tl2-reset:', FLAGS = ['imported', 'look-carried'];
  const ls = () => { try { return root.localStorage || null; } catch (e) { return null; } };
  const space = id => (TL.profiles ? TL.profiles.space(id) : id), prefix = id => 'tl2-' + space(id) + '-';
  const hit = (pattern, name) => (pattern.endsWith('*') ? name.startsWith(pattern.slice(0, -1)) : pattern === name);
  // when this name was last reset (0: never), by a game's marks
  const at = (marks, name) => Object.keys(marks).reduce((t, p) => (hit(p, name) && marks[p] > t ? marks[p] : t), 0);
  function marks(id) {
    const out = {};
    try { const m = JSON.parse(ls().getItem(MARK + space(id)) || 'null') || {}; for (const k of Object.keys(m)) if (Number.isFinite(m[k])) out[k] = m[k]; } catch (e) { /* none */ }
    return out;
  }
  const names = id => { const P = prefix(id), s = ls(), out = []; if (s) for (let i = 0; i < s.length; i++) { const k = s.key(i); if (k && k.indexOf(P) === 0) out.push(k.slice(P.length)); } return out; };

  // ---- the parts of a game ----
  function parts(G) {
    const L = G.table || {}, mine = !!G.table, own = G.resets || L.resets || [];
    const std = {
      game: { label: G.saves === 'many' ? 'Saved games' : 'Game in progress', keys: ['game', 'file:*', 'files-from', 'visit', 'last', 'slot', 'slot:*', 'stash', 'room', 'joined'].concat(G.importSave ? G.importSave.key : []) },
      campaign: { label: 'Campaign progress', keys: ['campaign'], with: ['game'] },
      tips: { label: 'Tips you have seen', note: 'They show again, as in a first game', keys: ['tips-seen', 'teach', 'tips'] },
      choices: { label: 'This game\u2019s settings', note: 'And its names and set-up choices', keys: ['players', 'options', 'split', 'undo', 'settings', 'variant-*', 'look-who'] },
    };
    if (TL.achievements && TL.achievements.any(G.id)) std.achievements = { label: 'Achievements', keys: ['medal:*', 'medals:*'] };          // (only once there are any)
    if (G.rivals) std.rivals = { label: 'Your record against each rival', note: 'Wins, losses and best scores', keys: ['rival:*'] };
    if (!G.campaign) delete std.campaign;
    // a game with its own screen says itself whether it has tips and choices; if it names none, the little the engine keeps goes with the game
    if (mine) for (const id of ['tips', 'choices']) if (!own.some(p => p.id === id)) { std.game.keys = std.game.keys.concat(std[id].keys); delete std[id]; } else if (id === 'choices') std[id].keys.push('look-sound');
    if (!mine && !G.tips) delete std.tips;
    const ids = own.map(p => p.id).concat(Object.keys(std).filter(id => !own.some(p => p.id === id)));
    return ids.map(id => {
      const a = std[id] || {}, b = own.find(p => p.id === id) || {};
      return { id, label: b.label || a.label, note: b.note !== undefined ? b.note : a.note || '', keys: (a.keys || []).concat(b.keys || []), with: b.with || a.with || [] };
    });
  }
  // the parts that go when these are ticked: theirs and the ones that go with them
  function closure(list, ids) {
    const out = new Set(ids);
    for (let n = -1; n !== out.size;) { n = out.size; for (const p of list) if (out.has(p.id)) for (const w of p.with) if (list.some(x => x.id === w)) out.add(w); }
    return list.map(p => p.id).filter(id => out.has(id));
  }
  // has this part anything on this device?
  const holds = (G, p) => { const have = names(G.id); return have.some(n => p.keys.some(k => hit(k, n))); };

  // ---- stopping this page from writing a game's entries (it still has the old game in memory) ----
  const blocked = new Set();
  let patched = false, lifted = 0;
  function block(sp) {          // sp: the space, 'stackjack' or '@k3f9x2ab-stackjack'
    blocked.add('tl2-' + sp + '-');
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
    const gone = list.filter(p => go.includes(p.id)), pats = all ? ['*'] : [...new Set([].concat(...gone.map(p => p.keys)))];
    const old = marks(G.id), t = Math.max(now || Date.now(), ...Object.values(old).map(x => x + 1));          // (always later than the last one, whatever this device's clock says)
    const next = all ? {} : old; for (const p of pats) next[p] = t;
    s.setItem(MARK + space(G.id), JSON.stringify(next));
    const out = [];
    for (const n of names(G.id)) {
      const k = P + n;
      if (all || gone.some(p => p.keys.some(q => hit(q, n)))) { s.removeItem(k); out.push(n); }
    }
    block(space(G.id));
    return out;
  }

  // one thing gone for good (a save file): deleted here, and marked so that it goes from the other devices and stays gone. The
  // page goes on.
  function drop(id, patterns) {
    const s = ls(); if (!s) return; const m = marks(id), t = Math.max(Date.now(), ...Object.values(m).map(x => x + 1));
    for (const p of patterns) m[p] = t;
    for (const n of names(id)) if (patterns.some(p => hit(p, n))) s.removeItem(prefix(id) + n);          // (first, so there is room for the mark)
    s.setItem(MARK + space(id), JSON.stringify(m));
  }
  // do these newly marked names touch the game as it is open here? (a save file that is not the open one does not)
  const concerns = patterns => patterns.some(p => !/^file:[^*]/.test(p) || (!!TL.openFile && hit(p, 'file:' + TL.openFile + ':save')));
  const newer = (now, was) => Object.keys(now).filter(p => now[p] > at(was, p));

  // ---- once per device: what the original game kept comes along ----
  function carry(id, flag, pairs) {
    const s = ls(), P = prefix(id); if (!s || (TL.profiles && TL.profiles.now() !== TL.profiles.MAIN)) return;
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
  // what: the space that was reset, or a whole profile ('@k3f9x2ab') that was deleted
  let told = false;
  const covers = (what, running) => !!running && (what === running || (/^@[a-z0-9]+$/.test(what) && running.indexOf(what + '-') === 0));
  function gone(what) {
    const deleted = what[0] === '@' && what.indexOf('-') < 0;
    block(deleted ? TL.running : what);
    const d = root.document; if (told || !d || !d.body) return; told = true;
    const w = d.createElement('div'); w.setAttribute('role', 'alertdialog'); w.setAttribute('aria-label', deleted ? 'These saves were deleted' : 'This game was reset');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(5,3,10,.72);font:17px/1.4 -apple-system,system-ui,sans-serif;color:#f6f1e6';
    w.innerHTML = '<div style="max-width:420px;padding:22px;border-radius:22px;background:#1f1a2a;border:1px solid rgba(255,255,255,.12);box-shadow:0 18px 50px rgba(0,0,0,.6)"><h2 style="margin:0 0 8px;font-size:24px">' + (deleted ? 'These saves were deleted' : 'This game was reset') + '</h2><p style="margin:0 0 14px">' + (deleted ? 'They were deleted on another device, or in another window.' : 'Its saved data was reset on another of your devices, or in another window. Open it again to carry on.') + '</p><style>' + TL.button.size + TL.button.css('.tl-gone', 'std', { wide: true }) + '</style><button class="tl-gone" style="border:0;background:linear-gradient(#ffd977,#f3a73a);color:#2a1606;font:700 18px -apple-system,system-ui,sans-serif">' + (deleted ? 'Back to the library' : 'Open it again') + '</button></div>';
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click'].forEach(t => w.addEventListener(t, e => e.stopPropagation()));
    w.querySelector('button').addEventListener('click', () => { if (deleted) root.location.href = TL.home || '../../index.html'; else root.location.reload(); });
    d.body.appendChild(w);
  }
  if (root.addEventListener && root.document) root.addEventListener('storage', e => { if (e.newValue && e.key && e.key.indexOf(MARK) === 0 && covers(e.key.slice(MARK.length), TL.running)) { let a = {}, b = {}; try { a = JSON.parse(e.newValue) || {}; b = JSON.parse(e.oldValue || 'null') || {}; } catch (x) { /* as if new */ } if (concerns(newer(a, b))) gone(e.key.slice(MARK.length)); } });

  TL.saves = { MARK, FLAGS, parts, closure, holds, names, marks, at, hit, reset, carry, block, free, gone, covers, drop, concerns, newer };
})(typeof window !== 'undefined' ? window : globalThis);
