/* =====================================================================
   Blockzilla: the physical pieces (spec/tabletop-simulator.md): 33 chips in each of four colours, and the largest board of each shape. The smaller
   boards are the middle of the larger ones.
   ===================================================================== */
const BlockzillaPieces = (() => {
  const D = GAME_DATA, P = TL.parts, four = D.colours.slice(0, 4), big = k => Math.max(...Object.values(D.boards[k].side).map(x => x.advanced));
  // a chip's face: a block of a monster with as many eyes as its seat (1 to 4), so nobody needs to tell the colours apart. Faces 4 and 5 are the campaign's first and last opponent
  function monster(seat, colour, extra = '') {
    const eyes = [[[0, -2, 11]], [[-9, -3, 8], [9, -3, 8]], [[-12, -2, 6.5], [0, -7, 6.5], [12, -2, 6.5]], [[-9, -9, 6], [9, -9, 6], [-9, 5, 6], [9, 5, 6]], [[-13, 0, 5], [13, 0, 5]], [[-10, -4, 8.5], [10, -4, 8.5]]][seat];
    const top = ['<path d="M-6 -24L0 -34L6 -24Z"/>', '<path d="M-22 -22L-20 -35L-10 -24ZM22 -22L20 -35L10 -24Z"/>', '<path d="M-18 -24L-13 -32L-8 -24ZM-5 -24L0 -34L5 -24ZM8 -24L13 -32L18 -24Z"/>', '<circle cx="-15" cy="-28" r="5"/><circle cx="15" cy="-28" r="5"/>',
      '<path d="M-1.5 -24V-29Q-13 -28 -12 -37Q-2 -37 0 -30Q2 -37 12 -37Q13 -28 1.5 -29V-24Z"/>', '<path d="M-24 -20L-31 -33L-15 -24ZM24 -20L31 -33L15 -24ZM-12 -24L-7 -35L-2 -24ZM2 -24L7 -35L12 -24Z"/>'][seat];
    if (seat === 5) extra += '<path d="M-21 -15L-3 -8L-3 -13L-21 -20ZM21 -15L3 -8L3 -13L21 -20Z" fill="#141225" stroke="none"/><path d="M-17 11H17L13 20L8.500 12L4 21L0 12L-4 21L-8.500 12L-13 20Z" fill="#fff" stroke-width="1.8"/>';
    return `<g class="mon" stroke="#141225" stroke-width="2.6" stroke-linejoin="round"><g fill="${colour}">${top}</g><rect x="-25" y="-25" width="50" height="50" rx="11" fill="${colour}"/><path d="M-19 -16Q-18 -20 -13 -20H8" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>${eyes.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x}" cy="${y + 1}" r="${r * .45}" fill="#141225" stroke="none"/>`).join('')}<path d="M-9 15H9L6 20L3 15L0 20L-3 15L-6 20Z" fill="#fff" stroke-width="1.8"/>${extra}</g>`;
  }
  const components = four.map(([id, colour], seat) => ({ id: 'chip-' + id, kind: 'token', name: id[0].toUpperCase() + id.slice(1) + ' chip', count: D.chips, size: [20, 20], face: 'chip-' + seat, seat, colour }));
  const faces = Object.fromEntries(four.map(([, colour], seat) => ['chip-' + seat, () => `<svg xmlns="http://www.w3.org/2000/svg" width="20mm" height="20mm" viewBox="-37 -37 74 74">${monster(seat, colour)}</svg>`]));
  for (const k of ['square', 'hex']) {
    const side = big(k), G = k === 'hex' ? TL.grid.hex({ radius: side - 1 }) : TL.grid.square(side, side), u = k === 'hex' ? 12.5 : 22, half = k === 'hex' ? u * Math.sqrt(3) * (side - .5) + 6 : u * side / 2 + 6, S = Math.round(half * 2);
    components.push({ id: 'board-' + k, kind: 'board', name: D.boards[k].name + ' board', count: 1, size: [S, S], face: 'board-' + k, grid: k === 'hex' ? { type: 'hex', radius: side - 1, cell: u } : { type: 'square', cols: side, rows: side, cell: u } });
    faces['board-' + k] = () => `<svg xmlns="http://www.w3.org/2000/svg" width="${S}mm" height="${S}mm" viewBox="0 0 ${S} ${S}"><rect width="${S}" height="${S}" rx="6" fill="#1d1a38"/>` + G.cells().map(c => { const [x, y] = G.toPixel(c, u); return k === 'hex' ? `<polygon points="${G.corners(c, u * .95).map(p => p.map(n => (n + S / 2).toFixed(1)).join(',')).join(' ')}" fill="${c === '0,0' ? '#0b0a18' : '#4a4580'}"/>` : `<rect x="${x + 6 - u * .46}" y="${y + 6 - u * .46}" width="${u * .92}" height="${u * .92}" rx="3" fill="#4a4580"/>`; }).join('') + '</svg>';
  }
  const layout = {
    table: [900, 800],
    zones: { board: { kind: 'area', at: [0, 0], label: 'The board' }, spare: { kind: 'area', at: [380, 0], label: 'The other board', hidden: true }, box: { kind: 'tray', at: [-380, 0], label: 'Chips' } },
    setup: four.map(([id]) => ({ component: 'chip-' + id, zone: 'box' })).concat({ component: 'board-square', zone: 'board' }, { component: 'board-hex', zone: 'spare' }),
  };
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back']].concat(components.map(c => [c.id, '', c.count, c.name, ''])));
  return { csv, components, faces, layout, monster };
})();
