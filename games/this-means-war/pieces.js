/* =====================================================================
   This Means WAR!: the physical pieces, the way Tabletop Simulator sees them (SPEC 3.8), from the game's own data: a deck
   of the role cards for each side (Leader, General, Warrior… with the copies the rules give), each side's flag, castle
   markers and unit markers, from the engine's parts (TL.parts, SPEC 3.9). The faction you pick renames the cards on
   the screen; the physical deck carries the standard names. Nothing here changes play.
   pieces.csv is the card list in the required columns (id, deck, count, name, back) plus side, power and weakness.
   ===================================================================== */
const ThisMeansWarPieces = (() => {
  const D = GAME_DATA, R = D.rules, P = TL.parts;
  const roles = D.cards.filter(c => c.copies), sides = D.sides;
  const castles = Math.max(...D.maps.map(m => (m.castles || []).length || 0), 6);
  const cards = P.combine(
    ...sides.map(sd => P.make('card', { id: sd.id, name: sd.name + ' card', deck: sd.id, back: 'back-' + sd.id, look: 'rules', variants: roles.map(c => ({
      id: sd.id + '-' + c.id, name: c.name, count: c.copies, subtitle: c.mark + ' Power ' + c.power, text: c.weakness ? 'Loses to the **' + (D.cards.find(x => x.id === c.weakness) || { name: c.weakness }).name + '**' : '', fill: '#f4e6c3', band: sd.color, stats: { bl: String(c.power) },
    })) })),
    ...sides.map(sd => P.back('back-' + sd.id, { look: 'framed', title: sd.name, subtitle: D.title, fill: sd.color, accent: '#f2c14e', edge: '#1c120a', icon: 'shield' })),
  );
  const parts = P.combine(
    P.make('token', { id: 'flag', name: 'Flag', look: 'badge', size: [18, 20], variants: sides.map(sd => ({ id: 'flag-' + sd.id, name: sd.name + ' flag', label: sd.name, fill: sd.color })) }),
    P.make('token', { id: 'castle', name: 'Castle marker', look: 'cube', size: [12, 12], variants: sides.map(sd => ({ id: 'castle-' + sd.id, name: sd.name + ' castle marker', count: castles, fill: sd.color })) }),
    P.make('token', { id: 'unit', name: 'Unit marker', look: 'disc', size: [16, 16], variants: sides.map(sd => ({ id: 'unit-' + sd.id, name: sd.name + ' unit', count: R.unitMax * 2, fill: sd.color, icon: 'shield' })) }),
  );
  const components = cards.components.concat(parts.components), faces = Object.assign({}, cards.faces, parts.faces);
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'side', 'power', 'weakness']]
    .concat(...sides.map(sd => roles.map(c => [sd.id + '-' + c.id, sd.id, c.copies, c.name, 'back-' + sd.id, sd.id, c.power, c.weakness || '']))));
  const layout = {
    table: [900, 700],
    zones: {
      board: { kind: 'area', at: [0, 0], label: 'The board' },
      deck: { kind: 'pile', owner: 'seat', at: [-150, 50], label: 'Deck' },
      hand: { kind: 'hand', owner: 'seat', at: [0, 30], label: 'Hand' },
      fallen: { kind: 'pile', owner: 'seat', at: [150, 50], face: 'up', label: 'Fallen' },
    },
    setup: sides.map(sd => ({ deck: sd.id, zone: 'deck', faceDown: true })),
  };
  return { csv, components, faces, layout };
})();
