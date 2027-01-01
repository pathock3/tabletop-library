// This game's achievements (engine/achievements.js, spec/achievements.md). Patrick, January 1, 2027. Gold is one thing: beat the game, on Normal or harder. Platinum is everything else: each step of the way on Normal or
// harder and on Hard, and the fast wins. Extra, which no box asks for: the Pokédex ("all the ones related to the Pokédex feel grindy"), every legendary, and the shinies ("Leave out anything related to shinies"). A win on a harder level gives the easier one too.
// For a step what counts is the lowest level the game has been on: s.g.low (game.js, `ai`). The Pokédex and the fast wins read what the device keeps over all games.
(() => {
  const AT = { easy: 0, normal: 1, medium: 1, master: 2, hard: 2 }, rank = k => (AT[k] === undefined ? -1 : AT[k]), lowest = g => Math.min(rank(g.ai), rank(g.low || g.ai));
  const NORMAL = TL.rivals.name('skilled'), HARD = TL.rivals.name('master');
  // NORMAL, HARD: what the two levels are called on the screen (as GAME_DATA.ai has them, which the library does not load; a test compares them)
  // look-levels (table.js, record): the best such level each trainer was beaten at. Wins from before it was kept say no level: they count for Normal as they always did, and for Hard when the Hall of Fame says so
  const kept = (store, node, need) => {
    const l = (store.json('look-levels') || {})[node]; if (l !== undefined) return rank(l) >= need;
    if (need < 2) return Object.values(store.json('look-scores') || {}).some(r => r && r[node] != null);
    return (node === 'game' || node === 'E4') && [].concat(store.json('look-hof') || []).some(r => !!r && !r.low && rank(r.ai) >= need);
  };
  const STEPS = [['B1', 'Brock'], ['B2', 'Misty'], ['B3', 'Lt. Surge'], ['B4', 'Erika'], ['B5', 'Koga'], ['B6', 'Sabrina'], ['B7', 'Blaine'], ['B8', 'Giovanni']].map(([node, name]) => [node.toLowerCase(), 'Beat ' + name, `Win ${name}'s gym badge`, node])
    .concat([['e4', 'Beat the Elite Four', 'Beat both of the Elite Four who stand in your way', 'E4'], ['champion', 'Champion', 'Beat the game', 'game']]);
  const goals = (need, idOf, more, how) => STEPS.map(([id, title, text, node]) => Object.assign({ id: idOf(id), tier: need < 2 && node === 'game' ? 'gold' : 'platinum', title: title + more, text: `${text}, ${how}.`,
    when: s => !!s.g && lowest(s.g) >= need && (node === 'game' ? s.g.phase === 'won' : !!(s.g.done && s.g.done[node])), before: store => kept(store, node, need) }, node === 'game' ? { end: true } : {}));

  // ---- the Pokédex: different Pokémon, by their number, as it counts them itself. What it keeps goes by card, and a card's id starts with that number ('25.2' is a Pikachu) ----
  const LAST = 151, OTHERS = [245, 251], HOMELESS = 248;          // (1-151 and seven more, 158 in all; Tyranitar only comes from a starter, so it lives nowhere. tests/achievements.test.js compares them with the cards)
  const LEGENDS = [144, 145, 146, 150, 151, 245, 249, 250, 251];          // (those that live in the wild; not Tyranitar, the last form of a starter: Patrick, January 1, 2027. The same test compares them)
  // the starters' own cards, at each of their six levels; the last six are them at level 50, which only a starter grows to
  const GROWN = ['3.6', '6.6', '9.6', '25.6', '26.6', '248.6'], STARTERS = ['1.1', '1.2', '2.3', '2.4', '3.5', '4.1', '4.2', '5.3', '5.4', '6.5', '7.1', '7.2', '8.3', '8.4', '9.5', '25.1', '25.2', '25.3', '25.4', '25.5', '26.5', '246.1', '246.2', '247.3', '247.4', '248.5'].concat(GROWN);
  const real = n => (n >= 1 && n <= LAST) || (n >= OTHERS[0] && n <= OTHERS[1]), ALL = LAST + OTHERS[1] - OTHERS[0] + 1;
  const kinds = (o, ok) => new Set(Object.keys(o && typeof o === 'object' ? o : {}).filter(id => (ok ? ok(o[id], id) : o[id])).map(id => parseInt(id, 10)).filter(real));
  // all of them, but for Tyranitar: only the last of them all, the whole Pokédex, asks for what you get by playing with one certain starter (Patrick, January 1, 2027)
  const nearly = (store, key) => { const s = kinds(store.json(key)); s.delete(HOMELESS); return s.size >= ALL - 1; }, cards = (store, l) => { const o = store.json('look-dexcaught') || {}; return l.every(id => !!o[id]); };
  const caught = store => kinds(store.json('look-dexcaught')).size, shiny = store => kinds(store.json('look-dexshiny')).size;
  const found = store => { const s = kinds(store.json('look-dexfound2'), l => Array.isArray(l) && l.length > 0); s.delete(HOMELESS); return s.size; };          // (the places the Pokédex shows: table.js, dexUp)
  // one for every ten (caught, shinies) or twenty-five (locations), then one for all of them (Patrick, January 1, 2027)
  const ladder = (id, each, all, count, one, last) => { const tier = 'extra', at = []; for (let n = each; n < all; n += each) at.push(n); return at.map(n => Object.assign({ id: id + '-' + n, tier, before: store => count(store) >= n }, one(n))).concat(Object.assign({ id: id + '-all', tier, before: store => count(store) >= all }, last)); };
  const dex = [].concat(
    ladder('caught', 10, ALL, caught, n => ({ title: `${n} caught`, text: `Catch ${n} different Pokémon, over all your games.` }), { title: 'Caught them all', text: 'Catch every Pokémon, over all your games. Tyranitar, who only comes from a starter, is not needed.', before: store => nearly(store, 'look-dexcaught') }),
    ladder('places', 25, ALL - 1, found, n => ({ title: `${n} locations`, text: `Find out where ${n} different Pokémon live.` }), { title: 'Every location', text: 'Find out where every Pokémon lives.' }),
    ladder('shiny', 10, ALL, shiny, n => ({ title: `${n} shinies`, text: `See ${n} different Pokémon as a shiny.` }), { title: 'Every shiny', text: 'See every Pokémon as a shiny. Tyranitar is not needed.', before: store => nearly(store, 'look-dexshiny') }),
    { id: 'legends', tier: 'extra', title: 'Every legendary', text: `Catch all ${LEGENDS.length} legendary Pokémon, over all your games.`, before: store => { const s = kinds(store.json('look-dexcaught')); return LEGENDS.every(n => s.has(n)); } },
    { id: 'grown', tier: 'extra', title: 'All grown up', text: 'Raise every starter to level 50, over all your games: Venusaur, Charizard, Blastoise, Pikachu, Raichu and Tyranitar.', before: store => cards(store, GROWN) },
    { id: 'dex', tier: 'extra', title: 'Pokédex complete', text: 'Catch every Pokémon, get every version of every starter, and find out where every one lives. Shinies are not needed.', before: store => caught(store) >= ALL && cards(store, STARTERS) && found(store) >= ALL - 1 });

  // ---- fast wins: your records for a whole game at Normal or harder (table.js, record: turns are the times you went somewhere from the map, time only runs with the game on the screen; a game from before it was measured has none) ----
  const obj = x => (x && typeof x === 'object' ? x : {});
  const best = (store, kind) => {
    const b = store.json('look-bests'), all = [], hof = [].concat(store.json('look-hof') || []).filter(r => r && typeof r === 'object'); for (const size of Object.values(obj(b))) for (const k in obj(size)) if (rank(k) >= 1) all.push(obj(obj(size[k])[kind]).game);
    for (const r of hof) if (rank(r.low || r.ai || 'normal') >= 1) all.push(kind === 'turns' ? r.turns : r.ms);          // (records from before there was one for each level. One that names none stands under Normal there too)
    if (!b && rank(obj(store.json('look-levels')).game || 'normal') >= 1) for (const r of Object.values(obj(store.json(kind === 'turns' ? 'look-scores' : 'look-times')))) { const x = obj(r).game; if (!hof.some(q => (kind === 'turns' ? q.turns : q.ms) === x)) all.push(x); }
    return Math.min(Infinity, ...all.filter(n => typeof n === 'number' && n > 0));
  };
  const MIN = 60000, ON = `staying on ${NORMAL} or harder`;
  const turns = [40, 30, 20].map(n => ({ id: 'turns-' + n, tier: 'platinum', end: true, title: `${n} turns or fewer`, text: `Become Champion in ${n} turns or fewer, ${ON}.`, before: store => best(store, 'turns') <= n }));
  const times = [60, 45, 30, 20, 15].map(n => ({ id: 'time-' + n, tier: 'platinum', end: true, title: n === 60 ? 'Under an hour' : `Under ${n} minutes`, text: `Become Champion in less than ${n === 60 ? 'an hour' : n + ' minutes'} of playing, ${ON}.`, before: store => best(store, 'times') < n * MIN }));

  TL.achievements.define('pokemon-roll', goals(1, id => (id === 'champion' ? id : 'beat-' + id), '', ON).concat(goals(2, id => 'hard-' + id, ' on ' + HARD, 'staying on ' + HARD), dex, turns, times));
})();
