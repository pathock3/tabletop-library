// This game's achievements (engine/achievements.js, spec/achievements.md). Gold is the campaign; why these platinum ones and the extra one: NOTES.md.
(() => {
  const A = TL.achievements, E = () => ZombieRules, ended = s => s.phase === 'scored' || s.phase === 'over';
  A.define('zombie-force-2', A.ladder([['rex', 'Rex'], ['vera', 'Vera'], ['twins', 'Bolt and Mags'], ['night', 'the night shift'], ['command', 'the high command']],
    { last: { id: 'hard', title: 'Leader of the invasion', text: `Win a game against the computer on ${TL.rivals.name('master')}.`, when: (s, x) => x.over && A.beatHard(x) } }).concat([
    { id: 'no-leader-lost', tier: 'platinum', title: 'Nobody gets in', text: `Win a match on ${TL.rivals.orHarder('skilled')} without losing a Leader.`, when: (s, x) => ended(s) && A.beat('skilled', x, { winners: [s.places[0]] }) && E().COLOURS.every(c => !s.bridges[c][x.seat]) },
    { id: 'too-far', tier: 'platinum', title: 'A bridge too far', text: 'In one match against two computers or more, cross a red bridge and a black one that you built, and capture a Leader from the base beyond each.',
      when: (s, x) => A.against(x) && E().COLOURS.every(c => { const by = k => (s.bridges[c][E().step(s, x.seat, (c === 'red' ? -1 : 1) * k)] || {}).by === x.seat; return by(1) && Array.from({ length: Math.max(0, s.seats - 2) }, (_, k) => k + 2).some(by); }) },
    { id: 'whitewash', tier: 'extra', title: 'Dishonorable discharge', text: 'Beat the high command in the campaign without losing a single match.', end: true, when: (s, x) => x.over && x.won && x.level === 'command' && s.wins.every((w, i) => i === x.seat || !w) },
  ]));
})();
