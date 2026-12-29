/* =====================================================================
   Mountaineering: the physical pieces (v2/spec/tabletop-simulator.md): eight cubes, the three weather dice, the coin, and a weather card for each zone.
   A board for each mountain that has its map in mountains.js.
   ===================================================================== */
const MountaineeringPieces = (() => {
  const D = GAME_DATA, P = TL.parts, ZONES = Object.entries(D.zones), what = ([n, f]) => [n ? n + (n === 1 ? ' space' : ' spaces') : '', f ? 'fatigue' : ''].filter(Boolean).join(' + ');
  const all = P.combine(...[
    P.make('token', { id: 'climber', name: 'Climber', look: 'cube', size: [12, 12], variants: D.colours.map(([name, fill]) => ({ id: 'climber-' + name.toLowerCase(), name: name + ' climber', count: 1, fill })) }),
    P.make('token', { id: 'fatigue', name: 'Fatigue', count: 1, look: 'chip', icon: 'drop', fill: '#d9a92f', size: [24, 24] }),
    P.make('card', { id: 'weather', name: 'Weather', deck: 'weather', back: 'back-weather', look: 'rules', variants: ZONES.flatMap(([z, zone]) => D.dice.map(([die, band]) => ({ id: `weather-${z}-${die}`, name: zone.weather[die].name, count: 1, subtitle: zone.name, band, text: zone.weather[die].rolls.map((r, i) => `**${i + 1}**  ${what(r)}`).reverse().join('\n') }))) }),
    P.back('back-weather', { look: 'striped', title: 'Weather', fill: '#27507f', accent: '#ffd45e', edge: '#0e2036' }),
    ...MOUNTAINS.filter(m => m.spaces.length).map(m => P.make('track', { id: 'board-' + m.id, name: m.name + ' board', look: 'ladder', tracks: [{ id: 'climb', name: m.name, from: 0, to: m.spaces.length - 1 }] })),
  ]);
  const components = all.components.concat(D.dice.map(([id]) => ({ id: 'die-' + id, kind: 'die', sides: 6, count: 1, name: id[0].toUpperCase() + id.slice(1) + ' weather die' })));
  const layout = {
    table: [900, 700],
    zones: { board: { kind: 'area', at: [0, 0], label: 'The mountain' }, climbers: { kind: 'tray', at: [-320, 0], label: 'Climbers' }, dice: { kind: 'tray', at: [320, 0], label: 'Weather dice' }, weather: { kind: 'row', at: [0, 260], label: 'Weather', face: 'up' } },
    setup: all.components.filter(c => c.kind !== 'board').map(c => ({ component: c.id, zone: /^climber/.test(c.id) ? 'climbers' : /^weather/.test(c.id) ? 'weather' : 'dice' })).concat(D.dice.map(([id]) => ({ component: 'die-' + id, zone: 'dice' })), all.components.filter(c => c.kind === 'board').map(c => ({ component: c.id, zone: 'board' }))),
  };
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back']].concat(components.map(c => [c.id, c.deck || '', c.count, c.name, c.back || ''])));
  return { csv, components, faces: all.faces, layout };
})();
