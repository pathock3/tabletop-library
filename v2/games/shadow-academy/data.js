/* =====================================================================
   Shadow Academy: every number and card of the rules, except the creatures themselves, which are the sheet creatures.csv (one row each:
   cost, health, its two moves, how many copies lie in its wild; 0 copies: it is that wild's cheap creature).
   PLACEHOLDER marks what Patrick has not decided yet (NOTES.md lists all of it, with what he did decide).
   ===================================================================== */
const GAME_DATA = (() => {
  const T = TL.csv, NUM = 'int';
  const creatures = T.table(T.sheet('creatures', 'v2/games/shadow-academy/creatures.csv'), { name: 'creatures.csv', unique: 'id', required: ['id', 'name', 'move', 'big'],
    columns: { level: NUM, element: ['heat', 'water', 'gaia', 'ground'], wild: ['beach', 'rainforest', 'caves', 'volcano'], copies: NUM, cost: NUM, health: NUM, damage: NUM, bigdamage: NUM, bigcost: NUM } })
    .map(r => ({ id: r.id, kind: 'creature', name: r.name, level: r.level, element: r.element, wild: r.wild, copies: r.copies, cost: r.cost, health: r.health, move: r.move, damage: r.damage, big: r.big, bigDamage: r.bigdamage, bigCost: r.bigcost, icon: r.icon }));
  return {
    title: 'Shadow Academy',
    rules: {
      hand: 5,                 // cards drawn each turn (2022 rules)
      startMagic: 10,          // 1 Magic cards in a starting deck (2022 rules)
      belt: 5,                 // cards of your wild on show (2022 rules: five pool cards)
      shields: 5,              // five, chosen by their owner before the game (his journal, December 3, 2023)
      shieldOffer: 8,          // with the choice "eight cards": how many you choose them from (otherwise the whole wild, as in his journal)
      bench: 3,                // PLACEHOLDER: creatures waiting behind the one that fights
      weakTimes: 2,            // a creature takes double damage from the element it is weak to (2022 rules, October 31)
      cheapPile: 5,            // PLACEHOLDER: cheap creatures each player can buy in a game
      firstWaits: true,        // the player who starts cannot attack on their first turn (his 2022 note)
      stamina: { most: 10, back: 3, perMagic: 2 },          // the other way to pay for big moves (January 2024 note: 10 stamina, 3 back a turn); a big move costs its magic price times perMagic
      maxRounds: 40,           // PLACEHOLDER: then the most shields left wins (it should never come to that)
    },
    // what you recruit with (the counts are from his sheet of 2022; the prices are Dominion's copper, silver and gold)
    magic: [{ id: 'magic-1', name: '1 Magic', value: 1, cost: 0, count: 20 }, { id: 'magic-2', name: '2 Magic', value: 2, cost: 3, count: 15 }, { id: 'magic-3', name: '3 Magic', value: 3, cost: 6, count: 15 }],
    // the colours are his of 2022. PLACEHOLDER: who is weak to whom
    elements: { heat: { name: 'Heat', icon: '🔥', colour: '#e2502f', weak: 'water' }, water: { name: 'Water', icon: '💧', colour: '#2f86e0', weak: 'ground' }, gaia: { name: 'Gaia', icon: '🌿', colour: '#3fa04c', weak: 'heat' }, ground: { name: 'Ground', icon: '⛰️', colour: '#a87542', weak: 'gaia' } },
    // four ready-made wilds, his four locations. PLACEHOLDER: later each player builds their own
    wilds: { beach: { name: 'Beach', icon: '🌊', colour: '#2f86e0' }, rainforest: { name: 'Rainforest', icon: '🌴', colour: '#3fa04c' }, caves: { name: 'Caves', icon: '🦇', colour: '#a87542' }, volcano: { name: 'Volcano', icon: '🌋', colour: '#e2502f' } },
    creatures,
    // both effects are ideas of his (October 31); the names, prices and counts are PLACEHOLDERS. copies: in each wild
    spells: [
      { id: 'scatter', kind: 'spell', name: 'Scatter', cost: 3, copies: 3, icon: '💨', text: 'Remove all magic from one card in your rival\u2019s wild.' },
      { id: 'lure', kind: 'spell', name: 'Lure', cost: 2, copies: 3, icon: '🎣', text: 'Move a card in your wild back to the front, even the one that has just left it. Its magic stays on it.' },
    ],
    // choices on the new-game screen: open questions of his, to compare in play. The first of each is what he gets without choosing
    choices: {
      breaks: { name: 'Shields break', list: [['defeat', 'On any defeat'], ['empty', 'With nobody on guard']] },
      stock: { name: 'Always for sale', list: [['pile', 'One weak creature'], ['reserve', 'A reserve of six']] },
      hide: { name: 'Choose shields from', list: [['all', 'Your whole wild'], ['some', 'Eight cards']] },
      trim: { name: 'Remove cards', list: [['no', 'Never'], ['yes', 'One a turn']] },
      pay: { name: 'Strong attacks cost', list: [['magic', 'Magic'], ['stamina', 'Stamina']] },
    },
  };
})();
