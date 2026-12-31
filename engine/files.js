/* =====================================================================
   TL FILES: a game with as many saved games as its player likes (game.saves = 'many'; SPEC 3.5b).
   Each is a file: file:<id>:save is the save as app.js writes it, file:<id>:name what the player called it (if they did). The id
   comes from the game's own (when it was dealt, and its seed), so the same game is the same file on every synced device.
     const F = TL.files(game, store)
     F.list()            newest first: [{ id, name, at (last played), over, broken, save, state }]; broken: it can't be played with
                         the rules as they are now (app.js's readSave, handed in as F.reader)
     F.latest()          the one Continue picks up, or null
     F.text(id)  F.key(id)  F.idOf(save)
     F.rename(id, name)  ('' takes the name away)      F.remove(id)   for good, on every synced device too
     F.adopt()           once: the save slots the game had before (game.slotsWere) become files
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const KEEP = 60 * 86400000;          // how long the slots stay behind as the way back
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + '.' + s.length; };
  function files(G, store) {
    const key = id => 'file:' + id + ':save', nameKey = id => 'file:' + id + ':name', known = new Map();
    const idOf = save => { const g = String((save && save.game) || ''); return (g.indexOf(G.id + '-') === 0 ? g.slice(G.id.length + 1) : g).replace(/[^A-Za-z0-9-]/g, '') || 'x'; };
    const read = text => { if (F.reader) return F.reader(text); try { const x = JSON.parse(text); return x && x.app === 1 ? { ok: true, x, state: G.decode(x.state) } : {}; } catch (e) { return {}; } };
    function item(id) {
      const text = store.get(key(id)); if (text === null) return null;
      let k = known.get(id); if (!k || k.text !== text) { k = { text, r: read(text) }; known.set(id, k); }          // (a list is drawn often, and a save is long)
      const r = k.r, x = r.x || null; let over = false; try { over = !!(r.ok && G.isOver(r.state)); } catch (e) { /* shown as it is */ }
      return { id, name: store.get(nameKey(id)) || '', at: (x && +x.at) || parseInt((/-([a-z0-9]+)-[a-z0-9]+$/.exec('-' + id) || [])[1], 36) || 0, over, broken: r.ok ? '' : r.broken || 'damaged', save: x, state: r.ok ? r.state : null };
    }
    const ids = () => TL.saves.names(G.id).map(n => /^file:([^:]+):save$/.exec(n)).filter(Boolean).map(m => m[1]);
    const F = {
      reader: null, idOf, key, item,
      text: id => (id ? store.get(key(id)) : null),
      list: () => ids().map(item).filter(Boolean).sort((a, b) => b.at - a.at || (a.id < b.id ? -1 : 1)),
      latest: () => F.list().find(f => !f.broken && !f.over) || null,
      rename(id, name) { const n = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 30); if (n) store.set(nameKey(id), n); else if (store.get(nameKey(id)) !== null) store.del(nameKey(id)); return n; },
      remove(id) { known.delete(id); TL.saves.drop(G.id, ['file:' + id + ':*']); },
      // The slots: the open one was the entry 'game' (its number in 'slot'), the others 'slot:<n>'. They stay where they are for a
      // while; files-from says which text of each was taken. An older page still open may play one on: then it differs from the
      // note, and the file follows if that is further on. A file deleted since is not made again. Every step can be cut short.
      adopt(now) {
        const was = G.slotsWere; if (!was) return;
        const t = now || Date.now(), marks = TL.saves.marks(G.id), had = store.json('files-from'), from = had && had.of ? had : { of: {}, at: t }, open = Number(store.get('slot')) || 1, next = Object.assign({}, from.of); let left = 0;
        for (let k = 1; k <= was.n; k++) for (const n of k === open ? ['game', 'slot:' + k] : ['slot:' + k]) {
          const text = store.get(n); if (text === null || (n === 'slot:' + open && store.get('game') !== null)) continue;
          left++; if (from.of[n] === hash(text)) continue;
          let x = null; try { x = JSON.parse(text); } catch (e) { /* damaged: nothing to take */ }
          if (x && x.app === 1 && x.players) {
            const id = idOf(x), old = F.item(id), len = s => (s ? TL.pack.whole(s).steps.length : -1);
            const at = was.at ? +store.get(was.at(k)) || 0 : 0; if (at && !x.at) x.at = at;
            // further on: more moves, or, for a game from before moves were kept, played later
            const further = () => len(x) > len(old.save) || (!len(x) && !len(old.save) && (x.at || 0) > ((old.save && old.save.at) || 0));
            if (!TL.saves.at(marks, key(id)) && (!old || further())) {
              const out = JSON.stringify(TL.pack.steps(x));
              if (!(old ? store.set(key(id), out) : TL.oldNews(store.key(key(id)), out))) return;          // (no room: tried again next time)
            }
          }
          next[n] = hash(text);
        }
        if (JSON.stringify(next) !== JSON.stringify(from.of) || (left && !had)) TL.oldNews(store.key('files-from'), JSON.stringify({ of: next, at: from.at }));
        else if (left && t - from.at > KEEP) { for (let k = 1; k <= was.n; k++) { store.del('slot:' + k); if (was.at) store.del(was.at(k)); } store.del('game'); store.del('slot'); }
      },
    };
    return F;
  }
  TL.files = files;
})(typeof window !== 'undefined' ? window : globalThis);
