/* =====================================================================
   Flip Wizard: the physical pieces and the table (v2/spec/tabletop-simulator.md): two decks of 42 wizard cards, the two randomizer decks, and the
   drawings of the four symbols, which the screen uses too.
   ===================================================================== */
const FlipWizardPieces = (() => {
  const D = GAME_DATA, P = TL.parts, K = '#1a1330', S = `stroke="${K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const DRAW = {
    sword: `<path d="M50 6L60 20V60H40V20Z" fill="#eef4ff" ${S}/><path d="M50 12V60" stroke="#9db3d1" stroke-width="4"/><path d="M26 60H74V69H26Z" fill="#f2b63c" ${S}/><path d="M45 69H55V86H45Z" fill="#8a4a2c" ${S}/><circle cx="50" cy="90" r="6" fill="#f2b63c" ${S}/>`,
    fireball: `<path d="M50 94C22 94 12 72 20 54C24 44 32 40 32 26C42 30 46 38 47 46C52 34 50 18 44 6C66 14 84 40 82 64C80 82 68 94 50 94Z" fill="#ff5a2c" ${S}/><path d="M50 88C36 88 31 76 36 66C40 60 45 58 46 50C56 56 66 64 64 76C62 84 57 88 50 88Z" fill="#ffd45e"/>`,
    shield: `<path d="M50 8C62 16 74 19 86 19C88 56 76 82 50 94C24 82 12 56 14 19C26 19 38 16 50 8Z" fill="#ffcb47" ${S}/><path d="M50 20V82C31 72 23 53 23 28C33 28 42 25 50 20Z" fill="#e8942e"/><path d="M50 38L55 49 67 50 58 58 61 70 50 63 39 70 42 58 33 50 45 49Z" fill="#fff" ${S} stroke-width="3"/>`,
    force: `<circle cx="50" cy="50" r="42" fill="#36b7c8" ${S}/><circle cx="50" cy="50" r="29" fill="#8ff0f5" stroke="#fff" stroke-width="3" stroke-dasharray="9 7"/><circle cx="50" cy="50" r="14" fill="#fff"/><path d="M22 36Q28 22 42 16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  };
  const arrow = turn => `<g transform="rotate(${turn} 50 50)"><path d="M10 38H52V16L92 50 52 84V62H10Z" fill="#fff" ${S}/></g>`;
  // a symbol, or two of them for a double
  const symbol = (id, two) => `<svg viewBox="0 0 100 100" aria-hidden="true">${two ? `<g transform="translate(-4 -2) scale(.66)">${DRAW[id]}</g><g transform="translate(38 36) scale(.66)">${DRAW[id]}</g>` : DRAW[id]}</svg>`;
  const pointer = id => `<svg viewBox="0 0 100 100" aria-hidden="true">${arrow(D.arrows[id].turn)}</svg>`;
  const image = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
  const cards = deck => Object.entries(D.symbols).flatMap(([id, x]) => [1, 2].map(n => ({ id: `${deck}-${id}${n === 2 ? '2' : ''}`, name: (n === 2 ? 'Double ' + x.one.toLowerCase() : x.one), count: n === 2 ? x.doubles : x.cards, title: n === 2 ? 'Double' : ' ', image: image(symbol(id, n === 2)), band: x.dark })));
  const all = P.combine(
    ...[['black', '#241a3f', '#f7f2e4'], ['white', '#f7f2e4', '#241a3f']].flatMap(([id, fill, ink]) => [
      P.make('card', { id: 'wizard-' + id, name: id[0].toUpperCase() + id.slice(1) + ' wizard card', deck: id, back: 'back-' + id, look: 'rules', fill, ink, variants: cards(id) }),
      P.back('back-' + id, { look: 'framed', title: 'Flip Wizard', fill, accent: '#8f6cf0' })]),
    P.make('card', { id: 'symbol', name: 'Randomizer: symbol', deck: 'symbols', back: 'back-random', look: 'rules', fill: '#f7f2e4', variants: Object.entries(D.symbols).map(([id, x]) => ({ id: 'random-' + id, name: x.name, title: x.name, image: image(symbol(id)), band: x.dark })) }),
    P.make('card', { id: 'arrow', name: 'Randomizer: arrow', deck: 'arrows', back: 'back-random', look: 'rules', fill: '#4a3390', variants: Object.keys(D.arrows).map(id => ({ id: 'random-' + id, name: 'Arrow ' + id, title: ' ', image: image(pointer(id)), band: '#4a3390' })) }),
    P.back('back-random', { look: 'framed', title: 'Flip Wizard', fill: '#4a3390', accent: '#ffd45e' }),
    P.make('token', { id: 'health', name: 'Health', look: 'chip', variants: [{ id: 'health-1', name: '1 health', count: 24, icon: 'heart', label: '1', fill: '#d94b5e' }, { id: 'health-10', name: '10 health', count: 10, icon: 'heart', label: '10', fill: '#8d2540' }] }),
  );
  const layout = {
    table: [1000, 900],
    zones: {
      symbols: { kind: 'pile', at: [-60, 0], label: 'Symbols' }, arrows: { kind: 'pile', at: [60, 0], label: 'Arrows' }, hearts: { kind: 'tray', at: [380, 0], label: 'Health' },
      grid: { kind: 'area', owner: 'seat', at: [0, -230], label: 'Your 5 by 5 grid' }, night: { kind: 'pile', at: [330, 220], label: 'Black deck' }, day: { kind: 'pile', at: [-330, -220], label: 'White deck' },
    },
    setup: [{ deck: 'black', zone: 'night', shuffle: true }, { deck: 'white', zone: 'day', shuffle: true }, { deck: 'symbols', zone: 'symbols', shuffle: true }, { deck: 'arrows', zone: 'arrows', shuffle: true }, { component: 'health-1', zone: 'hearts' }, { component: 'health-10', zone: 'hearts' }],
  };
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back']].concat(all.components.map(c => [c.id, c.deck || '', c.count, c.name, c.back || ''])));
  return { csv, components: all.components, faces: all.faces, layout, symbol, pointer };
})();
