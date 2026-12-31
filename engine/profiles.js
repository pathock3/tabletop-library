/* =====================================================================
   TL PROFILES: who is playing (SPEC 3.5b). A profile is a person: each has their own saves, campaigns, records, tips and
   choices in every game. They are made and picked on the shelf (offline/profiles-shelf.js); games have no profiles of their own.
   Loaded by every game (all.js) and pasted by the build into the shelf.

   The first profile, 'main', keeps the names saves always had: tl2-<game>-<name>. Any other profile's are
   tl2-@<profile>-<game>-<name>. The profile itself is the entry tl2-@<profile>-profile = { name, made }, and it is there as long
   as that entry is; main needs none until it is named. Which one is playing on this device is tl-sync-who (never synced).
   A page belongs to the profile it was opened with until it closes, whatever another tab does.

     TL.profiles.now()               the profile this page belongs to ('main', 'k3f9x2ab')
     TL.profiles.space(game)         the middle of its entries' names: 'stackjack', or '@k3f9x2ab-stackjack'
     TL.profiles.list()              [{ id, name }], main first, then in the order they were made
     TL.profiles.name(id)            its name ('' when there is no such profile)
     TL.profiles.use(id)             the shelf: play as this one from now on
     TL.profiles.add(name), rename(id, name)     { ok, id } or { ok: false, why: 'blank' | 'taken' | 'full' }
     TL.profiles.remove(id, games)   deletes it with everything it has (games: every game's id, for main)
     TL.profiles.played(id, games)   which of these games it has something in
     TL.profiles.moveMain(name, games)   all of main's saves on this device into a new profile (linking to someone else's saves)
     TL.oldNews(key, value)          writes something a move from an older version made: syncing never lets it win over what
                                     someone has done since (sync/client.js reads tl-sync-old)
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const MAIN = 'main', FIRST = 'Player 1', LONGEST = 20, WHO = 'tl-sync-who', GOING = 'tl-sync-going', OLD = 'tl-sync-old', MARK = 'tl2-reset:';
  const FLAGS = ['imported', 'look-carried'];          // (written by opening a game, not by playing it)
  const ls = () => { try { return root.localStorage || null; } catch (e) { return null; } };
  const get = k => { try { return ls().getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { ls().setItem(k, v); return true; } catch (e) { return false; } };          // false: no room, or no storage at all
  const del = k => { try { ls().removeItem(k); } catch (e) { /* no storage */ } };
  const json = k => { try { const x = JSON.parse(get(k) || 'null'); return x && typeof x === 'object' ? x : null; } catch (e) { return null; } };
  const keys = () => { const s = ls(), out = []; if (s) for (let i = 0; i < s.length; i++) { const k = s.key(i); if (k !== null) out.push(k); } return out; };
  const entry = id => 'tl2-@' + id + '-profile';
  const space = (game, id) => ((id || now) === MAIN ? game : '@' + (id || now) + '-' + game);
  const clean = s => String(s === undefined || s === null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, LONGEST).trim();

  // main is there unless it was deleted; then only if it was named again, or an older page has gone on saving games in it
  const mainThere = () => get(entry(MAIN)) !== null || get(MARK + '@' + MAIN) === null || keys().some(k => /^tl2-[^@].*-(game|file:[^:]+:save)$/.test(k));
  const there = id => (id === MAIN ? mainThere() : /^[a-z0-9]+$/.test(id || '') && get(entry(id)) !== null);
  function list() {
    const out = [];
    for (const k of keys()) { const m = /^tl2-@([a-z0-9]+)-profile$/.exec(k); if (m && m[1] !== MAIN) { const x = json(k) || {}; out.push({ id: m[1], name: clean(x.name) || 'Player', made: +x.made || 0 }); } }
    out.sort((a, b) => a.made - b.made || (a.id < b.id ? -1 : 1));
    if (!out.length || mainThere()) out.unshift({ id: MAIN, name: clean((json(entry(MAIN)) || {}).name) || FIRST, made: 0 });
    return out.map(p => ({ id: p.id, name: p.name }));
  }
  const name = id => (list().find(p => p.id === (id || now)) || { name: '' }).name;
  const chosen = () => { const id = get(WHO); return id && there(id) ? id : list()[0].id; };
  let now = MAIN;

  const same = (a, b) => a.toLowerCase() === b.toLowerCase();
  function check(text, but) {
    const n = clean(text); if (!n) return { why: 'blank' };
    return list().some(p => p.id !== but && same(p.name, n)) ? { why: 'taken' } : { name: n };
  }
  const newId = () => { const c = 'abcdefghijklmnopqrstuvwxyz0123456789', b = new Uint8Array(10); if (root.crypto && root.crypto.getRandomValues) root.crypto.getRandomValues(b); else for (let i = 0; i < 10; i++) b[i] = Math.random() * 256; return 'k' + [...b].map(x => c[x % 36]).join(''); };
  function add(text) {
    const c = check(text); if (c.why) return { ok: false, why: c.why };
    const id = newId();
    if (!set(entry(id), JSON.stringify({ name: c.name, made: Date.now() }))) return { ok: false, why: 'full' };
    return { ok: true, id };
  }
  function rename(id, text) {
    if (!there(id)) return { ok: false, why: 'gone' };
    const c = check(text, id); if (c.why) return { ok: false, why: c.why };
    const x = json(entry(id)) || {};
    return set(entry(id), JSON.stringify(Object.assign({ made: id === MAIN ? 0 : Date.now() }, x, { name: c.name }))) ? { ok: true, id } : { ok: false, why: 'full' };
  }
  function use(id) { if (!there(id)) return false; now = id; set(WHO, id); return true; }

  // ---- deleting one, and moving main's things to a new one ----
  // What is under way is written down first (tl-sync-going), so a page closed in the middle finishes it the next time.
  const starting = P => keys().filter(k => k.indexOf(P) === 0);
  function journal(x, spare) {          // a full device has no room even for this note: what is about to go makes it
    const text = JSON.stringify(x);
    while (!set(GOING, text)) { const k = spare.shift(); if (k === undefined) return false; del(k); }
    return true;
  }
  function finish() {
    const g = json(GOING); if (!g || !g.id) return;
    if (g.move) {          // main's entries, one at a time: the copy is there before the original goes
      set(entry(g.id), JSON.stringify({ name: g.name, made: g.t }));
      for (const game of g.games) for (const k of starting('tl2-' + game + '-')) {
        const n = k.slice(5 + game.length), to = 'tl2-' + space(game, g.id) + '-' + n, v = get(k);
        if (!set(to, v)) { del(k); if (!set(to, v)) set(k, v); } else if (!FLAGS.includes(n)) del(k);          // (no room for both at once: one after the other)
      }
      del(entry(MAIN)); set(WHO, g.id);
    } else {
      const go = (sp, P) => { const old = (json(MARK + sp) || {})['*'] || 0, spare = starting(P), text = JSON.stringify({ '*': old === g.t ? old : Math.max(g.t, old + 1) }); while (!set(MARK + sp, text) && spare.length) del(spare.shift()); starting(P).forEach(del); };
      if (g.id === MAIN) for (const game of g.games) go(game, 'tl2-' + game + '-');
      go('@' + g.id, 'tl2-@' + g.id + '-');
    }
    del(GOING);
  }
  function remove(id, games) {
    games = (games || []).concat('library');          // (what is the library's own: the goals over every game, achievements.js)
    const l = list(); if (l.length < 2 || !l.some(p => p.id === id)) return false;
    const spare = [].concat(...(games || []).map(g => starting('tl2-' + space(g, id) + '-')));
    if (!journal({ id, games: games || [], t: Date.now() }, spare)) return false;
    finish();
    if (now === id || get(WHO) === id) use(list()[0].id);
    return true;
  }
  // everything main has on this device goes to a new profile, which plays here from now on; main is empty, ready for the
  // saves of the person whose sync link was opened
  function moveMain(text, games) {
    const c = check(text, MAIN); if (c.why) return { ok: false, why: c.why };
    const id = newId(); games = (games || []).concat('library');
    if (!journal({ id, move: true, name: c.name, games: games || [], t: Date.now() }, [])) return { ok: false, why: 'full' };
    finish(); now = chosen();
    return { ok: true, id };
  }

  function played(id, games) {
    const have = keys();
    return (games || []).filter(g => { const P = 'tl2-' + space(g, id) + '-'; return have.some(k => k.indexOf(P) === 0 && !FLAGS.includes(k.slice(P.length))); });
  }

  // ---- old news: what a move from an older version makes ----
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + '.' + s.length; };          // (the same as in sync/client.js)
  function oldNews(k, v) {
    v = String(v); if (get(k) === v) return true;
    if (get('tl-sync') !== null) { const o = json(OLD) || {}; o[k] = hash(v); set(OLD, JSON.stringify(o)); }          // (said before it is written: cut short here, nothing is wrong)
    return set(k, v);
  }

  // ---- once: Advanced Counting's own profiles become these (SPEC 3.5b, "Moving what was there") ----
  // It kept them in one entry, { current, profiles: [{ id, name, highest, levels: { A: { mistakes, timeMs } } }] }. The first is
  // this device's first profile; each other one becomes a profile (or joins the one with the same name) with its best results.
  // The old entry stays as it was; look-profiles-from says which text of it was taken, so what an older page still open adds is
  // taken too. Every step can be cut short and done again.
  const AC = 'advanced-counting', ACOLD = 'tl2-' + AC + '-look-profiles';
  function best(a, b) {          // two people's-worth of results as one: the better of each
    const out = { v: 1, highest: null, levels: {} };
    for (const x of [a, b]) {
      if (x && typeof x.highest === 'string' && (out.highest === null || x.highest > out.highest)) out.highest = x.highest;          // (levels are A, B, C…)
      const L = x && x.levels && typeof x.levels === 'object' ? x.levels : {};
      for (const k of Object.keys(L).sort()) { const r = L[k], o = out.levels[k]; if (r && Number.isFinite(r.mistakes) && Number.isFinite(r.timeMs)) out.levels[k] = o ? { mistakes: Math.min(o.mistakes, r.mistakes), timeMs: Math.min(o.timeMs, r.timeMs) } : { mistakes: r.mistakes, timeMs: r.timeMs }; }
    }
    return out;
  }
  function adopt() {
    const text = get(ACOLD); if (text === null || get(ACOLD + '-from') === hash(text)) return;
    let st = null; try { st = JSON.parse(text); } catch (e) { /* damaged: nothing to take */ }
    const old = st && Array.isArray(st.profiles) ? st.profiles.filter(p => p && typeof p === 'object') : [], firstTime = get(ACOLD + '-from') === null;
    let ok = true;
    const resetAt = (sp, n) => { const m = json(MARK + sp) || {}; return Object.keys(m).some(p => p === n || (p.endsWith('*') && n.startsWith(p.slice(0, -1)))); };
    old.forEach((p, i) => {
      const n = clean(p.name), named = !!n && !/^Player \d+$/.test(n), some = !!p.highest || Object.keys(p.levels || {}).length > 0;
      let id = MAIN;
      if (i === 0) { if (named && get(entry(MAIN)) === null && mainThere()) ok = oldNews(entry(MAIN), JSON.stringify({ made: 0, name: n })) && ok; }
      else {
        if (!named && !some) return;
        id = 'a' + hash(p.id + ':' + n).replace(/\W/g, '');
        const twin = there(id) ? { id } : list().find(x => same(x.name, n)); if (twin) id = twin.id;          // (made before, whatever they are called now; or the same name)
        if (!twin) { if (resetAt('@' + id, '*')) return; ok = oldNews(entry(id), JSON.stringify({ name: n || 'Player', made: i })) && ok; }          // (deleted since: it stays deleted)
      }
      const P = 'tl2-' + space(AC, id) + '-', has = json(P + 'look-records'), now2 = JSON.stringify(best(has, p));
      if (some && !resetAt(space(AC, id), 'look-records')) ok = (has === null ? oldNews(P + 'look-records', now2) : JSON.stringify(has) === now2 || set(P + 'look-records', now2)) && ok;
      // a round in progress belongs to whoever was picked there
      if (firstTime && i > 0 && p.id === st.current) { const g = get('tl2-' + AC + '-game'); if (g !== null && get(P + 'game') === null && oldNews(P + 'game', g)) del('tl2-' + AC + '-game'); }
    });
    if (ok) oldNews(ACOLD + '-from', hash(text));
  }

  TL.oldNews = oldNews;
  TL.profiles = { adopt, MAIN, FIRST, LONGEST, now: () => now, space, list, name, there, use, add, rename, remove, played, moveMain, clean,
    refresh() { finish(); adopt(); now = chosen(); return now; } };          // (the shelf: another tab or device changed them)
  finish(); adopt();
  now = chosen();
  // a page the Back button brings back after the profile was switched belongs to someone else now: it opens again
  if (root.addEventListener && root.document) root.addEventListener('pageshow', e => { if (e.persisted && TL.running && chosen() !== now) root.location.reload(); });
})(typeof window !== 'undefined' ? window : globalThis);
