/* =====================================================================
   OMG Babies!: the physical pieces in the box, the way Tabletop Simulator sees them (SPEC 3.8), made from the game's own
   data (GAME_DATA), so the pieces always match the rules. Nothing here changes play.
   The 40 baby cards and the goal cards (the "Babies Photo Cards" sheet), the custom dice (Learn, Move, Social, Diaper,
   Rest, Play), and the engine's parts (TL.parts, SPEC 3.9): Poop tokens and each parent's Energy, Joy and best-Joy dials.
   pieces.csv is the card list in the required columns (id, deck, count, name, back) plus type, cost, joy and gives.
   ===================================================================== */
const OmgBabiesPieces = (() => {
  const D = GAME_DATA, R = D.rules, C = TL.components, P = TL.parts;
  const SEATS = D.limits.bots[1] + 1;                                   // you and up to seven computer parents
  const SUIT = ['#ff8fb8', '#8ad4f0', '#ffd23f', '#8fe3c0', '#cdb4f0', '#ffb08a'];          // the screen's baby-suit colours
  const face = id => D.faces.find(f => f.id === id);
  const costText = g => (g.type === 'Skill' ? R.skillCost + ' ' + face(g.gives).name : g.cost.match(/\d[A-Z]/g).map(m => m[0] + ' ' + face(m[1]).name).join(' + '));

  const cards = P.combine(
    P.make('card', { id: 'baby', name: 'Baby', deck: 'babies', back: 'back-babies', look: 'portrait', variants: D.babyNames.map((n, i) => ({ id: 'baby-' + (i + 1), name: n, subtitle: 'Baby', fill: SUIT[(i * 7 + 2) % 6], lines: ['At home: one more die,', 'one more Poop at night'] })) }),
    P.make('card', { id: 'goal', name: 'Goal', deck: 'goals', back: 'back-goals', look: 'rules', variants: D.goals.map((g, i) => ({
      id: 'goal-' + (i + 1), name: g.name, subtitle: g.type, fill: g.type === 'Skill' ? '#bfeaff' : '#fff8ec', band: g.type === 'Skill' ? '#4aa6d9' : '#e0589f',
      text: 'Pay: ' + costText(g) + '\n' + (g.type === 'Skill' ? 'Forever **+1 ' + face(g.gives).name + '** die' : 'Gain **' + g.joy + ' Joy**'),
    })) }),
    P.back('back-babies', { look: 'framed', title: 'Baby', subtitle: D.title, fill: '#ff8fb8', accent: '#fff8ec', edge: '#4a2f5a', icon: 'heart' }),
    P.back('back-goals', { look: 'striped', title: 'Goal', fill: '#8ad4f0', accent: '#ffffff', edge: '#4a2f5a' }),
  );
  const parts = P.combine(
    P.make('token', { id: 'poop', name: 'Poop', count: 60, look: 'chip', icon: 'drop', fill: '#8a5a2e', size: [16, 16] }),
    P.make('counter', { id: 'energy', name: 'Energy', count: SEATS, look: 'dial', min: 0, max: R.energyMax, start: R.startEnergyCap, icon: 'bolt', fill: '#ffd23f' }),
    P.make('counter', { id: 'joy', name: 'Joy', count: SEATS, look: 'plate', min: 0, max: 99, start: 0, icon: 'star', fill: '#ff8fb8' }),
    P.make('counter', { id: 'best-joy', name: 'Best Joy', count: SEATS, look: 'plate', min: 0, max: 99, start: 0, icon: 'crown', fill: '#8fe3c0' }),
  );
  // the dice: one face per kind, in the rules' order (1 Learn … 6 Play); as many as anyone rolls, plus a die for each Skill card
  const dice = { id: 'die', kind: 'die', sides: 6, count: R.maxDice + D.goals.filter(g => g.type === 'Skill').length, name: 'Die', labels: D.faces.map(f => f.name) };
  const components = cards.components.concat([dice], parts.components);
  const faces = Object.assign({}, cards.faces, parts.faces);

  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'type', 'cost', 'joy', 'gives']]
    .concat(D.babyNames.map((n, i) => ['baby-' + (i + 1), 'babies', 1, n, 'back-babies', 'Baby', '', '', '']))
    .concat(D.goals.map((g, i) => ['goal-' + (i + 1), 'goals', 1, g.name, 'back-goals', g.type, g.type === 'Skill' ? R.skillCost + g.gives : g.cost, g.joy || '', g.gives || ''])));

  // ---- the table (millimetres from the centre; seats face in) ----
  const layout = {
    table: [900, 700],
    zones: {
      babies: { kind: 'pile', at: [-120, 0], label: 'Babies' },
      goals: { kind: 'pile', at: [-50, 0], label: 'Goals' },
      'goal-row': { kind: 'row', at: [100, 0], face: 'up', label: 'Goals to buy' },
      home: { kind: 'row', owner: 'seat', at: [0, 70], face: 'up', label: 'Home' },
      daycare: { kind: 'row', owner: 'seat', at: [0, 110], label: 'Daycare' },
      dice: { kind: 'area', at: [0, 110], label: 'Dice' },
      poop: { kind: 'area', owner: 'seat', at: [-120, 70], label: 'Poop' },
    },
    setup: [{ deck: 'babies', zone: 'babies', faceDown: true }, { deck: 'goals', zone: 'goals', faceDown: true }, { component: 'die', zone: 'dice' }, { component: 'poop', zone: 'dice' }],
  };
  return { csv, components, faces, layout };
})();
