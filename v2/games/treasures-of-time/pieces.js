/* =====================================================================
   Treasures of Time: the physical cards and the table (v2/spec/tabletop-simulator.md): 49 treasure cards, a bid deck for each of six players,
   and the wild token; with the signs of the four eras, which the screen uses too.
   ===================================================================== */
const TreasuresPieces = (() => {
  const D = GAME_DATA, P = TL.parts, S = 'fill="#fff"';
  const SIGN = {
    egypt: `<path d="M50 12L94 86H6Z" ${S}/><path d="M50 12L62 86H94Z" fill="#0004"/>`,
    greece: `<path d="M10 14H90V28H10ZM10 74H90V88H10Z" ${S}/><path d="M22 32H34V70H22ZM44 32H56V70H44ZM66 32H78V70H66Z" ${S}/>`,
    viking: `<path d="M46 10H56V92H46Z" ${S}/><path d="M56 16Q92 14 92 54Q74 42 56 48Z" ${S}/><path d="M46 16Q10 14 10 54Q28 42 46 48Z" ${S}/>`,
    modern: `<path d="M26 26H74V74H26Z" ${S}/><path d="M34 8V26M50 8V26M66 8V26M34 74V92M50 74V92M66 74V92M8 34H26M8 50H26M8 66H26M74 34H92M74 50H92M74 66H92" stroke="#fff" stroke-width="7"/><circle cx="50" cy="50" r="12" fill="#0005"/>`,
    wild: `<path d="M50 6L62 38 96 40 69 60 79 94 50 74 21 94 31 60 4 40 38 38Z" ${S}/>`,
  };
  const sign = id => `<svg viewBox="0 0 100 100" aria-hidden="true">${SIGN[id]}</svg>`;
  const picture = (icon, bg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 70"><rect width="100" height="70" fill="${bg}"/><text x="50" y="53" font-size="46" text-anchor="middle">${icon}</text></svg>`);
  const all = P.combine(
    P.make('card', { id: 'treasure', name: 'Treasure', deck: 'treasures', back: 'back-treasure', look: 'rules', fill: '#f7ecd2', variants: Object.entries(D.eras).flatMap(([id, e]) => e.pictures.map((icon, i) => ({ id: `${id}-${i + 1}`, name: `${e.name} ${i + 1}`, title: String(i + 1), subtitle: e.name, image: picture(icon, e.colour), band: e.dark }))).concat({ id: 'wild', name: 'Wild', title: 'Wild', subtitle: 'Any era', image: picture('🌈', '#2b2140'), band: '#2b2140', text: 'Worth as much as the highest treasure in the game.' }) }),
    P.back('back-treasure', { look: 'framed', title: 'Treasures of Time', fill: '#3a2412', accent: '#f0bd45' }),
    ...Array.from({ length: D.players[1] }, (_, i) => P.make('card', { id: 'bid-' + (i + 1), name: 'Bid card', deck: 'bids-' + (i + 1), back: 'back-bid', look: 'rules', fill: '#ffe9a8', variants: D.bids.map((n, k) => ({ id: `bid-${i + 1}-${n}`, name: n + ' gold', title: n + 'g', subtitle: 'Bid card', image: picture(D.bidPictures[k], '#d9a03a'), band: '#8d5d14' })) })),
    P.back('back-bid', { look: 'framed', title: 'Gold', fill: '#8d5d14', accent: '#ffe9a8' }),
    P.make('token', { id: 'wild-token', name: 'Wild token', look: 'chip', count: 1, icon: 'star', fill: '#7b4fd6' }),
  );
  const seatAt = Array.from({ length: D.players[1] }, (_, i) => [Math.round(-375 + 150 * i), 330]);
  const layout = {
    table: [1100, 900],
    zones: Object.assign({ draw: { kind: 'pile', at: [-150, 0], label: 'Treasures' }, queue: { kind: 'row', at: [60, 0], face: 'up', label: 'The auction' }, token: { kind: 'tray', at: [260, 0], label: 'Wild token' } }, Object.fromEntries(seatAt.map((at, i) => ['bids-' + (i + 1), { kind: 'pile', at, label: `Bid deck ${i + 1}` }]))),
    setup: [{ deck: 'treasures', zone: 'draw', shuffle: true }, { component: 'wild-token', zone: 'token' }].concat(seatAt.map((_, i) => ({ deck: 'bids-' + (i + 1), zone: 'bids-' + (i + 1), shuffle: true }))),
  };
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back']].concat(all.components.map(c => [c.id, c.deck || '', c.count, c.name, c.back || ''])));
  return { csv, components: all.components, faces: all.faces, layout, sign };
})();
