// This game's achievements (engine/achievements.js, spec/achievements.md). Playing the AI is always against one computer of each level at once, and they are no seats of the
// engine: the game's own result says whether you hold the Crown. The best game kept on the device knows whether it was won. Why the platinum ones: NOTES.md. None of them counts in the two-player game.
(() => {
  const mine = s => (s.mode === 'match' ? Match.human(s.m) : null), dig = s => (mine(s) || {}).dig, won = s => s.mode === 'match' && !!s.m.result && !!s.m.result.human;
  const before = s => mine(s).history.slice(0, -1);          // (the rounds before the final one, in a game that is over)
  // the cards used in this Dig, by their numbers, in the order they were used: the Dig's own log says it, and Undo takes it out of there again
  const used = d => (d && d.log ? d.log.filter(l => l.card !== undefined).map(l => l.card) : []);
  TL.achievements.define('dig-dig-boom', [
    { id: 'crown', tier: 'gold', title: 'The Crown is yours', text: 'Win a game against the AI opponents.', end: true,
      when: won, before: store => !!(store.json('look-ddb.bestgame.v1') || {}).won },
    { id: 'ten-monsters', tier: 'platinum', title: 'Off the chart', text: 'Survive 10 Monsters in a single Dig.', when: s => !!dig(s) && dig(s).survived >= 10 },
    { id: 'steady', tier: 'platinum', title: 'Steady hands', text: 'Win a game after banking in every round before the final one.', end: true, when: s => won(s) && before(s).every(h => h.kind === 'bank') },
    { id: 'bare-hands', tier: 'platinum', title: 'Bare hands', text: 'Start a Dig with an empty Starter Kit and bank 6 Monsters or more.',
      when: s => { const d = dig(s); return !!d && !!d.over && d.over.kind === 'bank' && !mine(s).kit.length && d.survived >= 6; } },
    { id: 'good-boy', tier: 'platinum', title: 'Who’s a good boy?', text: 'Have your Pet defeat 4 Monsters in a single Dig.', when: s => { const d = dig(s); return !!d && !!d.pet && used(d).filter(u => u === d.pet.uid).length >= 4; } },
    // (ON-70, the Junk Golem, is a Power card but no animal)
    { id: 'menagerie', tier: 'platinum', title: 'Menagerie', text: 'Use 12 different animals from the Booster Packs (Prickly Porcupine, Nurse Newt, Good Boy…) in your battles.', of: 12,
      each: s => { const d = dig(s); if (!d) return null; const u = new Set(used(d)); return d.line.filter(e => !e.pet && e.card.type === 'Power' && e.card.id !== 'ON-70' && u.has(e.card.uid)).map(e => e.card.id.toLowerCase()); } },
    { id: 'back-from-boom', tier: 'extra', title: 'Back from the boom', text: 'Go BOOM in two of the first three rounds and still win the game.', end: true, when: s => won(s) && before(s).filter(h => h.kind !== 'bank').length >= 2 },
  ]);
})();
