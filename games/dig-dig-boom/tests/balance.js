// Dig Dig BOOM! between four computer players (tests/fair.js): the person's seat plays with the same computer brain, and all
// dig on their own clocks at the pace of their level, as the opponents do in the game (Match.settle).
module.exports = {
  seats: { min: 2, max: 4, usual: 4 }, levels: ['casual', 'skilled', 'master'],
  note: 'in Dig Dig BOOM! everybody digs at once, so the order is only who opens a Booster Pack first. The best opponent also digs faster, which breaks ties on the Leaderboard.',
  play(get, { seed, seats, lineup }) {
    const { Match, Run, Dig, Board, AI, DDB, Engine } = get('({ Match, Run, Dig, Board, AI, DDB, Engine })');
    const speed = Object.fromEntries(DDB.ai.opponents.map(o => [o.level, o.speed])), brains = lineup.map(l => AI.level(l));
    const m = Match.start(Engine.cards(), { seed, rounds: DDB.run.rounds, bots: lineup.slice(1).map((level, i) => ({ id: 'p' + (i + 2), name: 'P' + (i + 2), level, color: '#000', speed: speed[level] })) });
    const ids = [Match.HUMAN, ...Match.botIds(m)], me = Match.human(m); let steps = 0;
    while (!m.result) {
      if (me.prep.step === 'escape') Match.rollEscape(m);
      Match.openPack(m); brains[0].prep(me); if (!Match.beginRound(m)) return null;
      const clock = ids.map(() => 0), dig = i => m.runs[ids[i]].dig;
      for (let n = 0; ; n++) {
        const live = ids.map((_, i) => i).filter(i => !dig(i).over).sort((a, b) => clock[a] - clock[b]); if (!live.length) break;
        if (n > 3000) return null;          // (two players whom nothing can beat: the tool gives up and says so; the game has no such limit)
        let moved = false;
        for (const i of live) {
          const run = m.runs[ids[i]]; clock[i] += speed[lineup[i]];
          if (brains[i].act(run, { quick: true })) { moved = true; steps++; Run.checkOver(run); if (!run.dig.over) Run.refresh(run); Match.finalCheck(m); break; }
        }
        if (!moved && !Match.finalCheck(m)) { if (!me.dig.over && me.dig.board && me.dig.board.allOut && Dig.hold(me.dig)) Run.checkOver(me); else return null; }
      }
      if (!Match.finishRound(m)) return null;
    }
    const w = Board.holder(m.board);
    return { winners: w ? [ids.indexOf(w)] : [], steps };
  },
};
