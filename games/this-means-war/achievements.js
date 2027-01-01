// This game's achievements (engine/achievements.js, spec/achievements.md): the gold box is the whole campaign (Patrick, January 1, 2027). One for each faction, so a faction that
// joins the campaign gets a line here (tests/game.test.js says so), and then the gold box waits for it. The library's page loads this file without the game's others, so the names stand here too.
// Platinum: three ways to win a war, and one signature move of each faction (why these: NOTES.md). All of it against the computer only.
(() => {
  const FACTIONS = [['fellowship', 'The Fellowship'], ['mordor', 'Mordor'], ['benders', 'The Benders'], ['got', 'Game of Thrones'], ['survivor', 'Survivor'], ['pokemon', 'Pokémon']];
  const done = store => { const c = store.json ? store.json('campaign') : null; return id => !!c && (c.beaten || []).includes(id); }, all = ['basics', 'finale'].concat(FACTIONS.flatMap(([id]) => [id + '-capable', id + '-skilled']));
  const A = TL.achievements, side = (s, x) => Bots.sideOf(s, x.seat), won = (s, x) => s.g.step === 'over' && A.beat('skilled', x), orHarder = TL.rivals.orHarder('skilled');
  const move = (id, faction, title, text) => ({ id, tier: 'platinum', title, text: faction + ': ' + text, when: (s, x) => A.against(x) && !!x.memo[id + side(s, x)] });
  A.define('this-means-war', FACTIONS.map(([id, name]) => ({ id: 'as-' + id, tier: 'gold', title: name, text: `Win a war as ${name.replace(/^The /, 'the ')} on ${TL.rivals.orHarder('skilled')}.`, end: true,
    when: (s, x) => !!s.rival && s.g.fac[s.human] === id && A.beat('skilled', x), before: store => done(store)(id + '-skilled') })).concat([
    // (a war from before January 1, 2027 has no seat of the engine's for the computer: its level is in the state. A war nobody wins has winner -1)
    { id: 'hard', tier: 'gold', title: 'War hero', text: `Win a war on ${TL.rivals.name('master')}.`, end: true,
      when: (s, x) => (s.rival ? A.beatHard(x) : s.mode === 'ai' && s.level === 'hard' && s.g.step === 'over' && s.g.winner === s.human), before: store => done(store)('finale') },
    { id: 'campaign', tier: 'gold', title: 'The war is over', text: 'Finish the campaign: the basics, every faction on both levels, and the last battle.', before: store => all.every(done(store)) },
    { id: 'old-school', tier: 'platinum', title: 'Old school', text: `Win a war as Basic, with no abilities at all, against a faction on ${orHarder}.`, end: true, when: (s, x) => won(s, x) && s.g.fac[side(s, x)] === 'basic' && s.g.fac[1 - side(s, x)] !== 'basic' },
    { id: 'lightning', tier: 'platinum', title: 'Lightning war', text: `Capture the flag by your fourth turn on ${orHarder}.`, end: true, when: (s, x) => won(s, x) && s.g.reveals.some(q => q.flag && q.by === side(s, x)) && Math.floor(s.g.turns / 2) < 4 },
    { id: 'no-scratch', tier: 'platinum', title: 'Not a scratch', text: `Win a war on ${orHarder} with none of your cards in the Fallen pile.`, end: true, when: (s, x) => won(s, x) && !s.g.fallen[side(s, x)].length },
    move('move-fellowship', 'The Fellowship', 'The turn of the tide', 'win a battle with Gandalf the White still standing.'),
    move('move-mordor', 'Mordor', 'One Ring to rule them', 'defeat a Leader with The One Ring.'),
    move('move-benders', 'The Benders', 'Mind over matter', 'capture a card with Gulldune, then defeat another card with it.'),
    move('move-got', 'Game of Thrones', 'Mother of Dragons', 'draw all three of Daenerys’s dragons in one war.'),
    move('move-survivor', 'Survivor', 'Outwit', 'guess the face-down card right with Yul Kwon.'),
    move('move-pokemon', 'Pokémon', 'Mega Evolution', 'defeat a card with Gengar after Mega Evolving.'),
  ]), {
    // the signature moves, by side: what a battle, a round of it or a guess has just shown
    watch: (memo, s, was, x) => {
      const g = s.g, h = was.g, a = (x.args || {}).a || {}, b = g.battle, q = h.battle, fac = (p, id) => g.fac[p] === id, did = (id, p) => { memo['move-' + id + p] = true; };
      for (const p of [0, 1]) {
        if (fac(p, 'got') && (g.dragons[p] || []).length >= 3) did('got', p);
        const o = g.outcomes.length > h.outcomes.length && g.outcomes[g.outcomes.length - 1]; if (o && o.winner === p && fac(p, 'fellowship') && g.units.some(u => u.owner === p && u.at === o.hex && u.cards.some(c => c.flip && c.type === 'sorcerer' && c.owner === p))) did('fellowship', p);
        // a round that has just been settled, which this side won outright
        if (b && b.stage === 'result' && !(q && q.stage === 'result') && b.dies[1 - p] && !b.dies[p]) {
          const c = b.played[p]; if (fac(p, 'mordor') && c.owner === p && c.type === 'assassin' && b.played[1 - p].type === 'leader') did('mordor', p);
          if (fac(p, 'benders') && c.owner !== p) did('benders', p); if (fac(p, 'pokemon') && c.owner === p && c.type === 'assassin' && b.used[p].mega && b.mod[c.id] >= 4) did('pokemon', p);
        }
        if (fac(p, 'survivor') && a.type === 'guess' && q && q.stage === 'guess' && q.outwit.by === p && q.played[1 - p] && q.played[1 - p].type === a.role) did('survivor', p);
      }
    },
  });
})();
