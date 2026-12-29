/* =====================================================================
   Zombie Force 2: the physical pieces (v2/spec/tabletop-simulator.md): a standard deck in its two halves, red and black, each with a back of its own, and the kings and queens as Leaders.
   ===================================================================== */
const ZombiePieces = (() => {
  // a hand reaching up out of a grave
  const HAND = '<path d="M11 36V24L6 15Q5 11 9 12L14 19V7Q14 3 17 4L19 17L21 3Q24 1 25 5L25 18L30 8Q34 7 33 11L30 24V36Z" fill="#fbf7ee"/><path d="M4 37H36" stroke="#fbf7ee" stroke-width="3"/>', BACKS = { red: { fill: '#b3202f', line: '#f0a0a8', mark: HAND }, black: { fill: '#22262d', line: '#8b94a1', mark: HAND } };
  const full = TL.deck52.make({ split: true, back: BACKS }), faces = full.faces, components = full.components.map(c => (c.rank > 11 ? Object.assign({}, c, { deck: 'leaders' }) : c));
  const row = (at, label) => ({ kind: 'row', owner: 'seat', at, face: 'up', label });
  const layout = {
    table: [1000, 800],
    zones: { 'red-deck': { kind: 'pile', at: [-120, 0], label: 'Red cards' }, 'black-deck': { kind: 'pile', at: [40, 0], label: 'Black cards' }, 'red-discard': { kind: 'pile', at: [-200, 0], face: 'up', label: 'Red discards' }, 'black-discard': { kind: 'pile', at: [120, 0], face: 'up', label: 'Black discards' },
      'leader-cards': { kind: 'pile', at: [-40, 0], face: 'up', label: 'Leaders: one red and one black each' }, hand: { kind: 'hand', owner: 'seat', at: [0, 0], label: 'Hand' }, leaders: row([0, 60], 'Base'), won: { kind: 'pile', owner: 'seat', at: [120, 60], label: 'Captured' }, red: row([160, 0], 'Red Worksite'), black: row([-160, 0], 'Black Worksite') },
    setup: [{ deck: 'red', zone: 'red-deck', faceDown: true }, { deck: 'black', zone: 'black-deck', faceDown: true }, { deck: 'leaders', zone: 'leader-cards' }],
  };
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back']].concat(components.map(c => [c.id, c.deck, c.count, c.name, c.back])));
  return { BACKS, csv, components, faces, layout };
})();
