/* =====================================================================
   Pokémon Roll!: the Hall of Fame, the room behind the Champion where Professor Oak records your team, as in Red and Blue (Patrick, January 1, 2027:
   "Love it. Build it"). This file: where everything stands in the room (plan), how it is painted in pixels (paint, badge, flame), and what there is to
   know about your wins (facts). table.js puts it on the screen with the engine's t.room. Drawn for this game.
   ===================================================================== */
const PokemonRollHall = (() => {
  'use strict';
  const K = '#161a38', R = Math.round;
  // where things stand, in the room's own pixels, in a room w wide and h high: [x, y, w, h]
  function plan({ w, h, unit = 3 }) {
    const wide = w > h, wall = Math.min(80, R(h * (wide ? .35 : .34))), foot = wall + (wide ? 14 : 18), M = [R(w / 2) - 28, foot - 50, 56, 50], base = wide ? wall + 36 : foot + R((h - foot) * .5), at = wide ? [R(w * .17), R(w * .83)] : [R(w * .17), R(w * .83)];
    return { wide, wall, foot, machine: M, screen: [M[0] + 14, M[1] + 6, 28, 17], slots: Array.from({ length: 12 }, (_, i) => [M[0] + 5 + (i % 6) * 8, M[1] + 32 + (i > 5 ? 8 : 0), 7, 7]), badges: [at[0] - 16, base - 54, 32, 54], statue: [at[1] - 17, base - 54, 34, 54], cup: [R(w / 2) - 12, Math.min(wide ? foot + 12 : base + 14, h - Math.ceil((wide ? 100 : 118) / unit) - 26), 24, 26],          // (the cup: above the Leave button, with room for its plate)
     
      torches: [wide ? 16 : 14, w - (wide ? 16 : 14)].map(x => [x - 11, h - 44, 22, 40]), carpet: [R(w / 2) - 18, foot - 2, 36, h - foot + 2], people: foot - 2 };
  }
  const BALL = ['..kkk..', '.krrrk.', 'krhrrrk', 'kkkwkkk', 'kwwwwwk', '.kwwwk.', '..kkk..'], BALLC = { k: K, r: '#e83838', h: '#ffb0a0', w: '#f8f8f8' };
  // the eight badges of Kanto, 10 x 10
  const BADGE = {
    B1: ['...kkkk...', '..kaaaak..', '.kabbbbak.', 'kabbbbbbck', 'kabbbbbbck', 'kabbbbbbck', 'kabbbbbbck', '.kabbbbck.', '..kcccck..', '...kkkk...'], B2: ['....kk....', '...kaak...', '...kabk...', '..kaabbk..', '..kabbbk..', '.kaabbbck.', '.kabbbbck.', '.kabbbcck.', '..kbccck..', '...kkkk...'],
    B3: ['....kk....', '.kk.aa.kk.', '.kakaakak.', '..kabbak..', 'kaabddbaak', 'kaabddbaak', '..kabbak..', '.kakaakak.', '.kk.aa.kk.', '....kk....'], B4: ['...kkkk...', '.kkaabbkk.', 'kggkabkrrk', 'kgggkkrrrk', '.kgkyykrk.', '.kpkyykok.', 'kpppkkoook', 'kppkcckook', '.kkccddkk.', '...kkkk...'],
    B5: ['.kkk..kkk.', 'kaabkkbbbk', 'kabbbbbbbk', 'kabbbbbbck', 'kabbbbbbck', '.kabbbbck.', '..kabbck..', '...kbck...', '....kk....', '..........'], B6: ['...kkkk...', '.kkaaaakk.', '.kabbbbak.', 'kabkkkkbak', 'kabkddkbck', 'kabkddkbck', 'kabkkkkbck', '.kbbbbbck.', '.kkcccckk.', '...kkkk...'],
    B7: ['....kk....', '...kak....', '..kabk.k..', '..kabbkak.', '.kabbbabk.', '.kabddbbk.', 'kabbddbbck', 'kabdddbbck', '.kbbddbck.', '..kkkkkk..'], B8: ['....kk....', '...kaak...', '..kaabbk..', '.kaakbbbk.', '.kabkkbbk.', 'kaakbbkbbk', '.kabkkbck.', '..kakbck..', '...kkkk...', '....kk....'],
  };
  const BADGEC = { B1: { a: '#e8e8e0', b: '#a8a8a0', c: '#686860' }, B2: { a: '#d0f4ff', b: '#58b8f8', c: '#2060c0' }, B3: { a: '#ffe050', b: '#f8a820', d: '#e85018' }, B4: { a: '#ffe080', b: '#f8c030', c: '#58a0f0', d: '#3060c8', g: '#58c850', r: '#f05050', p: '#c070e0', o: '#f89038', y: '#fff8c0' },
    B5: { a: '#ffd0e0', b: '#f060a0', c: '#a82868' }, B6: { a: '#fff0a0', b: '#e8b830', c: '#a87010', d: '#f8e060' }, B7: { a: '#ffb060', b: '#f04828', c: '#a01818', d: '#ffe060' }, B8: { a: '#b0f090', b: '#38a850', c: '#186838' } };
  const dark = Object.fromEntries('abcdgrpoy'.split('').map(c => [c, '#4a3450'])), badge = (p, id, x, y, got) => p.stamp(BADGE[id], Object.assign({ k: got ? K : '#30203c' }, got ? BADGEC[id] : dark), x, y);

  function wallAndFloor(p, { w, h }, L) {
    for (let y = L.wall; y < h; y++) for (let x = 0; x < w; x++) {          // dark tiles, each with an edge that catches the light
      const i = (x - R(w / 2) + 700) % 14, j = (y - L.wall) % 14, odd = ((((x - R(w / 2) + 700) / 14 | 0) + ((y - L.wall) / 14 | 0)) % 2); p.dot(x, y, i === 13 || j === 13 ? '#181c40' : i === 0 || j === 0 ? (odd ? '#48548c' : '#3c4678') : odd ? '#343e70' : '#2a3260');
    }
    p.fade(0, L.wall, w, 7, ['#101430', '#1c2248']);
    p.rect(0, 0, w, L.wall, '#3c4a88'); p.fade(0, 0, w, 14, ['#141a3c', '#3c4a88']);
    for (let x = R(w / 2) - 12 - 24 * 12; x < w; x += 24) { p.rect(x, 0, 1, L.wall, '#2c3668'); p.rect(x + 1, 0, 1, L.wall, '#5464a8'); }
    p.rect(0, L.wall - 9, w, 9, '#283060'); p.rect(0, L.wall - 9, w, 2, '#f0c850'); p.rect(0, L.wall - 7, w, 1, '#986818'); p.rect(0, L.wall - 1, w, 1, K);
    // banners of the league between the machine and the sides
    for (const x of L.wide ? [R((L.badges[0] + L.machine[0] + 30) / 2), w - R((L.badges[0] + L.machine[0] + 30) / 2)] : [19, w - 19]) { const y = R(L.wall * (L.wide ? .12 : .3)), len = Math.min(34, L.wall - 14 - y); p.rect(x - 9, y - 2, 19, 2, '#f0c850'); for (let j = 0; j < len; j++) { const cut = Math.max(0, j - (len - 7)); for (let i = -8; i <= 8; i++) if (Math.abs(i) >= cut) p.dot(x + i, y + j, Math.abs(i) === 8 || Math.abs(i) === cut && cut ? '#f0c850' : i > 3 ? '#a02038' : '#c83048'); } p.stamp(BALL, BALLC, x - 3, y + 7); }
    // the carpet, from the door to the machine
    const [cx, cy, cw, ch] = L.carpet; p.rect(cx, cy, cw, ch, '#b02840'); for (let y = cy; y < cy + ch; y++) for (let x = cx + 4; x < cx + cw - 4; x++) if ((x + y) % 8 === 0 && (x - y + 800) % 8 === 0) p.dot(x, y, '#d04858'); for (const x of [cx, cx + cw - 3]) { p.rect(x, cy, 3, ch, '#f0c850'); p.rect(x + 1, cy, 1, ch, '#fff0a8'); }
  }
  function machine(p, L, lit, balls) {
    const [x, y] = L.machine; p.rect(x - 4, y + 48, 64, 4, '#101430');
    for (const q of [x - 1, x + 46]) { p.box(q, y + 8, 11, 26, '#90a0c8', K); p.rect(q + 2, y + 11, 7, 18, '#182040'); p.rect(q + 3, y + (lit ? 13 : 24), 5, lit ? 15 : 4, lit ? '#58e8d0' : '#486088'); if (lit) { p.rect(q + 3, y + 13, 5, 2, '#c8fff0'); p.dot(q + 4, y + 20, '#e0fff8'); p.dot(q + 6, y + 17, '#e0fff8'); } p.rect(q + 1, y + 5, 9, 3, '#c8d0e8'); p.rect(q + 1, y + 8, 9, 1, K); }
    p.box(x + 8, y + 1, 40, 32, '#c8d0e8', K); p.rect(x + 9, y + 2, 38, 2, '#f8f8ff'); p.rect(x + 9, y + 27, 38, 5, '#98a4c8'); p.disc(x + 28, y, 5, 3, K); p.disc(x + 28, y, 4, 2, lit ? '#ff6050' : '#804048');
    const [sx, sy, sw, sh] = L.screen; p.box(sx - 1, sy - 1, sw + 2, sh + 2, K, '#687498'); p.fade(sx, sy, sw, sh, lit ? ['#b8fff0', '#38b8b0'] : ['#283050', '#1c2240']); if (lit) for (let j = sy + 1; j < sy + sh; j += 3) for (let i = sx; i < sx + sw; i++) if (i % 2) p.dot(i, j, '#88e8d8'); p.stamp(BALL, lit ? BALLC : { k: '#39436c', r: '#39436c', h: '#39436c', w: '#39436c' }, sx + 10, sy + 5);
    for (let i = 0; i < 6; i++) p.rect(x + 13 + i * 5, y + 28, 3, 2, lit ? ['#ffe050', '#58e070', '#ff6050'][i % 3] : '#586488');
    p.box(x - 2, y + 30, 60, 19, '#a8b4d8', K); p.rect(x - 1, y + 31, 58, 1, '#f0f4ff'); p.rect(x - 1, y + 47, 58, 1, '#7080a8'); for (const q of [x, x + 54]) for (const j of [34, 43]) p.rect(q, y + j, 2, 2, '#f0c850');
    L.slots.forEach(([a, b], i) => { p.disc(a + 3, b + 3, 3, 3, '#283050'); p.disc(a + 3, b + 2, 2, 1, '#181c38'); if (i < balls) p.stamp(BALL, BALLC, a, b); });
  }
  function cabinet(p, L, got) {
    const [x, y, w, h] = L.badges; p.rect(x - 1, y + h - 1, w + 2, 3, '#101430'); p.box(x, y, w, h, '#a86838', K); p.rect(x + 1, y + 1, w - 2, 1, '#e0a060'); p.rect(x + 1, y + h - 5, w - 2, 4, '#704020'); p.box(x + 2, y + 3, w - 4, h - 9, '#3c1c40', '#f0c850');
    ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8'].forEach((id, i) => badge(p, id, x + 4 + (i % 2) * 14, y + 4 + (i >> 1) * 11, got.includes(id))); p.rect(x + 15, y + 4, 2, h - 11, '#54285a');
  }
  function stand(p, L) {
    const [x, y, w, h] = L.statue, b = y + h; p.rect(x - 1, b - 1, w + 2, 3, '#101430'); p.box(x, b - 6, w, 6, '#b8b0c8', K); p.rect(x + 1, b - 5, w - 2, 1, '#f0ecf8'); p.box(x + 3, b - 16, w - 6, 11, '#d8d0e0', K); p.rect(x + w - 9, b - 15, 5, 9, '#b0a8c0'); p.box(x + 1, b - 18, w - 2, 4, '#f0ecf8', K); p.box(x + 9, b - 13, w - 18, 5, '#f0c850', '#986818');
  }
  // the cup for your achievements, on a stone in the middle of the carpet: plain until the game's box is gold, then as the box is (Patrick, January 1, 2027: "achievements should be inside the hall of fame")
  const CUP = ['...kkkkkkkkkkkkkk...', '.kkkhaaaaaaaaaabkkk.', 'kaakhaaaawwaaaabkaak', 'kakkhaawwwwwwaabkkak', 'kakkhaaawwwwaaabkkak', 'kaakhaaawaawaaabkaak', '.ka.kaaaaaaaaaak.ak.', '.ka.kaaaaaaaaaak.ak.', '..k..kaaaaaaaak..k..', '......kkaaaakk......', '........kaak........', '........kaak........', '.......kaaaak.......', '......kkkkkkkk......'], CUPC = { '': { h: '#c8a888', a: '#a07850', b: '#704c30', w: '#d8c0a8' }, gold: { h: '#fff4b0', a: '#f0c030', b: '#b07810', w: '#ffffff' }, platinum: { h: '#f8d050', a: '#303044', b: '#14141e', w: '#fff0a8' } };
  function cup(p, [x, y, w, h], tier) {
    const b = y + h; p.rect(x - 1, b - 1, w + 2, 3, '#101430'); p.box(x, b - 5, w, 5, '#b8b0c8', K); p.rect(x + 1, b - 4, w - 2, 1, '#f0ecf8'); p.box(x + 2, b - 12, w - 4, 8, '#d8d0e0', K); p.rect(x + 3, b - 11, w - 6, 1, '#f0ecf8'); p.rect(x + w - 7, b - 10, 3, 5, '#b0a8c0'); p.stamp(CUP, Object.assign({ k: K }, CUPC[tier] || CUPC['']), x + R((w - 20) / 2), y);
  }
  function torch(p, [x, y, w, h], lit) {
    const b = y + h; p.rect(x + 2, b - 1, w - 4, 3, '#101430'); p.box(x + 4, b - 5, 14, 5, '#8888a8', K); p.box(x + 7, b - 14, 8, 10, '#b0b0c8', K); p.rect(x + 8, b - 13, 2, 8, '#e0e0f0'); for (let j = 0; j < 7; j++) { const c = j > 3 ? (j - 3) * 2 : 0; p.rect(x + c, b - 20 + j, w - 2 * c, 1, K); p.rect(x + c + 1, b - 20 + j, w - 2 * c - 2, 1, j < 2 ? '#fff0a8' : j < 4 ? '#f0c850' : '#a87020'); } if (!lit) p.rect(x + 3, b - 19, w - 6, 1, '#403040');
  }
  // the flame of Moltres, 22 x 26, in three pictures that follow each other
  const flame = n => p => { for (let y = 0; y < 26; y++) { const f = y / 25, half = (Math.sin(f * 2.55) ** 1.25) * 10, sway = Math.sin(y * .42 + n * 2.1) * (1 - f) * 3.2; for (let x = 0; x < 22; x++) { const d = Math.abs(x - 10.5 - sway) / Math.max(.4, half); if (d <= 1) p.dot(x, y, d > .8 ? '#e03020' : d > .55 || f < .28 ? '#f87828' : d > .3 || f < .5 ? '#ffc038' : '#fff4b0'); } } for (const [x, y] of [[[3, 6], [18, 9]], [[5, 3], [17, 5]], [[2, 9], [19, 4]]][n]) { p.dot(x, y, '#ffc038'); p.dot(x, y - 2, '#f87828'); } };
  // the whole room. o: { lit: you have been Champion, balls: how many lie in the machine, badges: [ids you have], cup: the look of the game's box, '' | 'gold' | 'platinum' (left out: no cup, for the ceremony) }
  const paint = o => (p, q) => { const L = plan(q); wallAndFloor(p, q, L); cabinet(p, L, o.badges || []); stand(p, L); machine(p, L, o.lit, o.balls || 0); for (const a of L.torches) torch(p, a, o.lit); if (o.cup !== undefined) cup(p, L.cup, o.cup); };

  /* what your wins tell. runs: as they were written down, oldest first; C: the cards; starters: data.js. Every win gets its number for good: the first is No. 1.
     -> { list: [win, …] (each with its no and only the cards that still exist), fastest: { level: win }, loyal: [{ id, sh, n }, …] most wins first, starters: { key: wins }, won: Set of dex numbers } */
  function facts(runs, C, starters) {
    const list = (runs || []).slice().sort((a, b) => (a.t || 0) - (b.t || 0)).map((r, i) => Object.assign({}, r, { no: i + 1, ai: { medium: 'normal', hard: 'master' }[r.ai] || r.ai || 'normal', team: (r.team || []).filter(c => C[c.id]) })), seen = new Map(), count = {};
    for (const s of starters) count[s.key] = 0;
    for (const r of list) {
      const key = r.starter || (starters.find(s => r.team.some(c => s.levels.includes(c.id) || Object.values(s.evolve || {}).includes(c.id))) || {}).key; if (key in count) count[key]++;          // (a win from before the starter was written down: seen in its team)
      for (const dex of new Set(r.team.map(c => C[c.id].dex))) { const c = r.team.filter(c => C[c.id].dex === dex).sort((a, b) => C[b.id].level - C[a.id].level)[0], was = seen.get(dex); seen.set(dex, { id: c.id, sh: c.sh || (was && was.sh) ? 1 : 0, n: was ? was.n + 1 : 1, last: r.no }); }
    }
    return { list, loyal: [...seen.values()].sort((a, b) => b.n - a.n || b.last - a.last || C[b.id].level - C[a.id].level), starters: count, won: new Set(seen.keys()) };
  }
  return { plan, paint, badge: (id, got) => p => badge(p, id, 0, 0, got), flame, facts, ball: p => p.stamp(BALL, BALLC, 0, 0) };
})();
if (typeof module !== 'undefined') module.exports = PokemonRollHall;
