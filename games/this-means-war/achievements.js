// This game's achievements (engine/achievements.js, spec/achievements.md): the gold box is the whole campaign (Patrick, January 1, 2027). One for each faction, so a faction that
// joins the campaign gets a line here (tests/game.test.js says so), and then the gold box waits for it. The library's page loads this file without the game's others, so the names stand here too.
(() => {
  const FACTIONS = [['fellowship', 'The Fellowship'], ['mordor', 'Mordor'], ['benders', 'The Benders'], ['got', 'Game of Thrones'], ['survivor', 'Survivor'], ['pokemon', 'Pokémon']];
  const won = store => { const c = store.json ? store.json('campaign') : null; return id => !!c && (c.beaten || []).includes(id); }, all = ['basics', 'finale'].concat(FACTIONS.flatMap(([id]) => [id + '-capable', id + '-skilled']));
  TL.achievements.define('this-means-war', FACTIONS.map(([id, name]) => ({ id: 'as-' + id, tier: 'gold', title: name, text: `Win a war as ${name.replace(/^The /, 'the ')} on ${TL.rivals.orHarder('skilled')}.`, end: true,
    when: (s, x) => !!s.rival && s.g.fac[s.human] === id && TL.achievements.beat('skilled', x), before: store => won(store)(id + '-skilled') })).concat([
    // (a war from before January 1, 2027 has no seat of the engine's for the computer: its level is in the state. A war nobody wins has winner -1)
    { id: 'hard', tier: 'gold', title: 'War hero', text: `Win a war on ${TL.rivals.name('master')}.`, end: true,
      when: (s, x) => (s.rival ? TL.achievements.beatHard(x) : s.mode === 'ai' && s.level === 'hard' && s.g.step === 'over' && s.g.winner === s.human), before: store => won(store)('finale') },
    { id: 'campaign', tier: 'gold', title: 'The war is over', text: 'Finish the campaign: the basics, every faction on both levels, and the last battle.', before: store => all.every(won(store)) },
    TL.achievements.LATER,
  ]));
})();
