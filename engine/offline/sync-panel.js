/* TL SYNC PANEL: the Sync saves card in the library's menu (offline/menu.js); sync/client.js does the work.
   tools/build.js pastes this into the library's page only, after both of them.
   Off: turn it on, or use a link from another device. On: add a device, restore an earlier save, turn it off. Syncing itself
   needs no button: it happens on its own, and whenever the menu opens. A sync link that is opened (…/#sync=<code>) opens the
   menu with this card first, asks, and always says what happened. */
(function () {
  'use strict';
  const S = window.TLSync, M = window.TLShelfMenu; if (!S || !M) return;
  const GAMES = typeof LIBRARY === 'object' && LIBRARY.games ? LIBRARY.games : [], gameIds = () => GAMES.map(g => g.id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const profiles = () => window.TL && window.TL.profiles;
  let box = null, view = 'main', hist = null, msg = '';
  const ago = t => { const s = Math.round((Date.now() - t) / 1000); return s < 60 ? 'just now' : s < 3600 ? Math.round(s / 60) + ' min ago' : s < 86400 ? Math.round(s / 3600) + ' h ago' : new Date(t).toLocaleDateString(); };
  const when = t => new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const nameOf = k => { const n = k.toLowerCase().replace(/[^a-z0-9]/g, ''), g = GAMES.find(x => n.includes(x.id.replace(/[^a-z0-9]/g, '')));
    // another profile's (engine/profiles.js): whose it is, or that they were deleted
    const m = /^tl2-@([a-z0-9]+)-/.exec(k), P = profiles(), whose = m && P ? P.there(m[1]) ? P.name(m[1]) : 'a deleted profile' : '';
    if (/^tl2-@[a-z0-9]+-profile$/.test(k)) return 'Profile name' + (whose ? ', ' + whose : '');
    const about = k.startsWith('tl2-') ? whose : 'from before';          // (the original games' saves are still here: a game's first visit takes its progress from them)
    return g ? g.title + (about ? ' (' + about + ')' : '') : k.startsWith('tl2-') ? 'Settings' : 'Other saves'; };
  // a game's reset (Settings → Reset game data) removes several saves at one moment: one line brings them all back
  // and so does deleting a profile, in every game at once
  const grouped = h => { const by = new Map(), gonePeople = new Set(h.filter(x => x.gone && /^tl2-@[a-z0-9]+-profile$/.test(x.k)).map(x => /@([a-z0-9]+)/.exec(x.k)[1])); for (const x of h.filter(x => x.prev_t)) { const p = /^tl2-@([a-z0-9]+)-/.exec(x.k), k = x.gone && p && gonePeople.has(p[1]) ? 'profile|' + p[1] : x.gone ? nameOf(x.k) + '|' + x.t : x.k; by.set(k, (by.get(k) || []).concat(x)); } return [...by.values()]; };
  const wholeProfile = g => g.some(x => x.gone && /^tl2-@[a-z0-9]+-profile$/.test(x.k));
  // codeIn gives the code, '' for a link that is cut short, null when there is no sync link in it
  const codeIn = t => { const m = /sync=([^&\s]*)/.exec(t); return m ? (/^[A-Za-z0-9_-]{22,64}$/.test(m[1]) ? m[1] : '') : null; };
  // linking a device that already has saves: are they the same person's? If not, they become a profile first (SPEC 3.5b)
  const ownSaves = () => { const P = profiles(); return !!P && P.played('main', gameIds()).length > 0; };
  let apart = null;          // the name being typed for that profile
  let fromLink = null, news = null;          // news: { ok, head, text }, the answer to a link, shown until the next step
  const cut = { ok: false, head: 'That sync link is incomplete', text: 'Part of it is missing. On your other device, open Menu, tap Add a device, and copy the whole link.' };
  function opened(code) {
    const s = S.status(); fromLink = null; news = null; view = 'main'; msg = '';
    if (code === '') news = cut;
    else if (s.linked && s.code === code) { news = { ok: true, head: 'This device is already linked', text: '' }; S.sync(); }
    else fromLink = code;
    M.open(); render(); if (box) box.scrollIntoView({ block: 'center' });
  }
  function linked(s) {
    const games = [...new Set((s.came || []).filter(k => !/^tl2-@[a-z0-9]+-profile$/.test(k)).map(k => nameOf(k).replace(/ \([^()]*\)$/, '')))].filter(n => n !== 'Settings' && n !== 'Other saves'), n = games.length;
    if (s.err === 'offline') return { ok: true, head: 'This device is linked', text: 'Your saves come over as soon as you\u2019re online.' };
    if (s.err) return { ok: false, head: 'Linked, but nothing has synced yet', text: s.err === 'setup' ? 'Syncing isn\u2019t switched on for this site yet.' : s.err + ' It tries again by itself.' };
    if (!(s.came || []).length) return { ok: true, head: 'This device is linked', text: 'Nothing new came over.' };
    return { ok: true, head: 'This device is linked', text: n ? 'Brought over: ' + (n > 4 ? games.slice(0, 3).join(', ') + ' and ' + (n - 3) + ' more' : games.join(', ')) + '.' : '' };
  }
  const newsHTML = () => (news ? `<div class="tls-news" role="status"><b class="${news.ok ? 'ok' : 'warn'}">${news.ok ? '\u2713 ' : ''}${esc(news.head)}</b>${news.text ? '<br>' + esc(news.text) : ''}</div>` : '');
  const warn = () => (msg ? `<p class="warn" role="status">${esc(msg)}</p>` : '');
  const b = (a, text, kind) => `<button type="button" class="tlm-b ${kind || ''}" data-a="${a}">${text}</button>`;
  const row = (...x) => `<div class="tlm-do">${x.join('')}</div>`;
  function state(s) {
    if (s.err === 'setup') return '<span class="warn">Syncing isn\u2019t switched on for this site yet.</span>';
    if (s.err === 'offline' || navigator.onLine === false) return 'On \u00b7 ' + (s.waiting ? 'syncs when you\u2019re back online' : 'you\u2019re offline');
    if (s.err) return `<span class="warn">${esc(s.err)}</span>`;
    return s.at ? 'On \u00b7 synced ' + ago(s.at) : 'On \u00b7 syncing\u2026';
  }
  function html() {
    const s = S.status();
    if (view === 'linking') return '<h3>Linking this device\u2026</h3>';
    if (fromLink) {
      const keep = '<p class="dim">If a game is saved in both places, the synced save is used. This device\u2019s can be restored.</p>';
      if (!ownSaves() || s.linked) return `<h3>Link this device?</h3><p>Its saves will sync with your other devices.</p>${s.linked ? '<p class="dim">It stops using the link it has now.</p>' : ''}${keep}${row(b('link', 'Link this device', 'go'), b('nolink', 'Not now'))}`;
      if (apart !== null) return `<h3>Name this device\u2019s player</h3><p class="dim">Their saves here become their own profile.</p><input class="tls-in" id="apart" maxlength="20" value="${esc(apart)}" aria-label="Name" autocomplete="off" autocapitalize="words" enterkeyhint="done">${warn()}${row(b('linkapart', 'Link this device', 'go'), b('nolink', 'Not now'))}`;
      return `<h3>Link this device?</h3><p>It already has saves, as ${esc(profiles().name('main'))}. Are the synced saves the same person\u2019s?</p>${keep}${row(b('link', 'The same person', 'go'), b('apart', 'Someone else', 'go'), b('nolink', 'Not now', 'quiet'))}`;
    }
    if (view === 'paste') return `${newsHTML()}<h3>Paste your sync link</h3><p class="dim">On your other device: Menu, then Add a device.</p><textarea class="tls-in" id="pasted" rows="3" aria-label="Sync link" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea>${row(b('pasted', 'Link this device', 'go'), b('back', 'Cancel'))}`;
    if (!s.linked) return `${newsHTML()}<h3>Sync saves</h3><p class="dim">Keep your games the same on all your devices.</p>${warn()}${row(b('start', 'Turn on', 'go'), b('paste', 'I have a sync link'))}`;
    if (view === 'link') return `<h3>Add a device</h3><p>Open this link on your other device.</p><textarea class="tls-in" rows="3" readonly aria-label="Sync link">${esc(s.link)}</textarea><p class="dim">Anyone with it can see and change your saves.</p>${warn()}${row(navigator.share ? b('share', 'Share\u2026', 'go') : '', b('copy', 'Copy', navigator.share ? '' : 'go'), b('back', 'Done'))}${row(b('paste', 'Use a link from another device instead', 'quiet'))}`;
    if (view === 'history') return `<h3>Restore an earlier save</h3>${warn()}${!hist ? (msg ? '' : '<p class="dim">Looking\u2026</p>') : `<ul class="tls-list">${grouped(hist).map(g => `<li><span>${esc(wholeProfile(g) ? 'A deleted profile' : nameOf(g[0].k))}<small>${wholeProfile(g) ? 'Deleted ' + when(g[0].t) : g.length > 1 || g[0].gone ? 'Reset ' + when(g[0].t) : 'From ' + when(g[0].prev_t)}</small></span><button type="button" class="tlm-b small" data-a="restore" data-k="${esc(g.map(h => h.k).join('\n'))}">Restore</button></li>`).join('') || '<li><span>No earlier saves yet.</span></li>'}</ul>`}${row(b('back', 'Done'))}`;
    if (view === 'stop') return `<h3>Turn off sync?</h3><p class="dim">Your saves stay on every device.</p>${warn()}${row(b('unlink', 'Turn off on this device', 'go'), b('forget', 'Turn off everywhere'), b('back', 'Cancel', 'quiet'))}`;
    return `${newsHTML()}<h3>Sync saves</h3><p class="dim" role="status">${state(s)}</p>${s.tooBig.length ? `<p class="warn">Too big to sync: ${esc(s.tooBig.map(nameOf).join(', '))}.</p>` : ''}${warn()}${row(b('link-show', 'Add a device', 'go'), b('history', 'Restore an earlier save'), b('stop', 'Turn off', 'quiet'))}`;
  }
  const render = () => { if (box) { box.innerHTML = html(); box.classList.toggle('first', !!(fromLink || news || view === 'linking')); box.classList.toggle('asks', !!fromLink || view === 'linking'); } };
  const at = id => box.querySelector('#' + id);
  const run = p => { msg = ''; render(); return Promise.resolve(p).catch(e => { msg = e.message || String(e); }).then(render); };
  const link = code => { fromLink = null; apart = null; view = 'linking'; msg = ''; render(); return S.link(code).then(r => { news = linked(r); }, e => { news = { ok: false, head: 'This device could not be linked', text: e.message || String(e) }; }).then(() => { view = 'main'; render(); }); };
  function tap(e) {
    const t = e.target.closest('[data-a]'); if (!t) return; const a = t.dataset.a;
    if (a === 'start') return run(S.start());
    if (a === 'link') return link(fromLink);
    if (a === 'apart') { const P = profiles(), n = P.name('main'); apart = n === P.FIRST ? '' : n; msg = ''; render(); return at('apart').focus(); }
    if (a === 'linkapart') {
      const r = profiles().moveMain(at('apart').value, gameIds());
      if (!r.ok) { apart = at('apart').value; msg = { blank: 'Type a name first.', taken: 'There is already a profile with that name.' }[r.why] || 'This device has no room for that.'; return render(); }
      return link(fromLink);
    }
    if (a === 'nolink') { fromLink = null; apart = null; msg = ''; news = { ok: false, head: 'Not linked', text: 'Nothing on this device changed.' }; return render(); }
    if (a === 'paste') { view = 'paste'; news = null; msg = ''; render(); return at('pasted').focus(); }
    if (a === 'pasted') { const v = at('pasted').value.trim(), c = codeIn(v), bare = /^[A-Za-z0-9_-]{22,64}$/.test(v) ? v : null; if (c || bare) return opened(c || bare); news = c === '' ? cut : { ok: false, head: 'That is not a sync link', text: 'It has #sync= and a long code in it.' }; return render(); }
    news = null; const was = msg; msg = '';
    if (a === 'link-show') { view = 'link'; return render(); }
    if (a === 'back') { view = 'main'; return render(); }
    if (a === 'share') return navigator.share({ url: S.status().link, title: 'My game saves' }).catch(() => {});
    if (a === 'copy') { const x = box.querySelector('textarea'), hand = () => { x.focus(); x.select(); }; if (!navigator.clipboard) return hand(); return navigator.clipboard.writeText(x.value).then(() => { msg = 'Copied.'; render(); }, hand); }
    if (a === 'history') { view = 'history'; hist = null; return run(S.history().then(r => { hist = r.saves || []; })); }
    if (a === 'restore') return run(t.dataset.k.split('\n').reduce((p, k) => p.then(() => S.restore(k)), Promise.resolve()).then(() => S.history()).then(r => { hist = r.saves || []; msg = 'Restored.'; }));
    if (a === 'stop') { view = 'stop'; return render(); }
    if (a === 'unlink') { view = 'main'; S.unlink(); return render(); }
    if (a === 'forget') return run(S.forget().then(() => { view = 'main'; }));
    msg = was;
  }
  const css = document.createElement('style');
  css.textContent = '.tlm-card.first{border-color:#f5a524}.tlm-card.first{order:-1}.tls-news{margin:0 0 14px;padding:12px 14px;border-radius:14px;background:#160e09}'
    + '.tls-in{display:block;box-sizing:border-box;width:100%;min-height:var(--btn);margin-top:14px;padding:12px 14px;border:2px solid #4a3524;border-radius:14px;background:#160e09;color:#f1e6d2;font:600 18px/1.35 -apple-system,system-ui,sans-serif;resize:none;overflow-wrap:anywhere}'
    + '.tls-list{list-style:none;margin:10px 0 0;padding:0;max-height:46vh;overflow:auto}.tls-list li{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid #3a281b}.tls-list li>span{flex:1;min-width:0;font-weight:700;overflow-wrap:anywhere}.tls-list small{display:block;font-size:15px;font-weight:500;color:#b9a78b}';
  document.head.appendChild(css);

  const again = () => { if (view !== 'paste' && view !== 'link' && view !== 'history' && apart === null) render(); };          // (never under someone's typing, or a list being read)
  S.onChange(again); addEventListener('online', again); addEventListener('offline', again);
  setInterval(again, 30000);
  window.TLSyncPanel = {
    mount(el) { box = el; box.addEventListener('click', tap); render(); if (S.status().linked) S.sync().catch(() => {}); },
    unmount() { box = null; if (view !== 'linking') view = 'main'; fromLink = null; apart = null; news = null; msg = ''; },
  };
  // the link this page was opened with, or that was put in the address bar while it was open
  const look = () => { const c = codeIn(location.hash); if (c === null) return; history.replaceState(null, '', location.pathname + location.search); opened(c); };
  addEventListener('hashchange', look); look();
})();
