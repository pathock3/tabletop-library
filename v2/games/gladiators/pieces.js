/* =====================================================================
   GLADIATORS (but monsters): the drawings of the monsters (each element its own body; the higher the power, the bigger and scarier: a small number is cute and has a
   little armour, the 1 is a baby assassin, the 10 a god), the signs of the elements, and the physical cards and the table (v2/spec/tabletop-simulator.md).
   ===================================================================== */
const ArenaPieces = (() => {
  const D = GAME_DATA, P = TL.parts, O = 'stroke="#140c10" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  const polar = (r, a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`, ring = (n, R, r, w = .5) => 'M' + Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n - Math.PI / 2, h = Math.PI / n; return w === .5 ? `${polar(R, a)}L${polar(r, a + h)}` : `${polar(R, a - h * w)}L${polar(R, a + h * w)}L${polar(r, a + h * w * 1.3)}L${polar(r, a + h * 2 - h * w * 1.3)}`; }).join('L') + 'Z';
  const SIGN = {
    water: '<path d="M50 8C62 32 80 46 80 64A30 30 0 0 1 20 64C20 46 38 32 50 8Z" fill="#fff"/>',
    magma: '<path d="M8 90L34 40H66L92 90Z" fill="#fff"/><path d="M50 6C58 18 64 22 58 34H42C36 22 46 18 50 6Z" fill="#fff"/>',
    gears: `<g transform="translate(50 50)"><path d="${ring(8, 44, 31, .55)}" fill="#fff"/><circle r="13" fill="#0007"/></g>`,
    electricity: '<path d="M60 4L18 56H46L36 96L82 40H54Z" fill="#fff"/>',
  };
  const sign = id => `<svg viewBox="0 0 100 100" aria-hidden="true">${SIGN[id]}</svg>`;
  const BODY = {
    water: (n, E) => `<path d="M0 -74C22 -52 64 -34 64 14C64 48 38 64 0 64C-38 64 -64 48 -64 14C-64 -34 -22 -52 0 -74Z" fill="${E.colour}" ${O}/><path d="M-40 42Q-20 28 0 42T40 42Q30 58 0 58T-40 42Z" fill="${E.light}"/>${n > 3 ? `<path d="M-60 0L-92 -20L-84 18L-96 40L-58 34ZM60 0L92 -20L84 18L96 40L58 34Z" fill="#2fb79c" ${O}/>` : `<path d="M-60 12Q-80 8 -82 26Q-70 34 -56 30M60 12Q80 8 82 26Q70 34 56 30" fill="#2fb79c" ${O}/>`}${n > 6 ? `<path d="M-30 62Q-44 84 -66 78M-10 64Q-14 90 -34 92M10 64Q14 90 34 92M30 62Q44 84 66 78" fill="none" stroke="#140c10" stroke-width="17" stroke-linecap="round"/><path d="M-30 62Q-44 84 -66 78M-10 64Q-14 90 -34 92M10 64Q14 90 34 92M30 62Q44 84 66 78" fill="none" stroke="#2fb79c" stroke-width="9" stroke-linecap="round"/>` : ''}`,
    magma: (n, E) => `${n > 5 ? `<path d="M-46 -40C-60 -66 -40 -76 -42 -98C-20 -84 -18 -72 -12 -60C-8 -84 6 -88 4 -108C26 -88 22 -72 24 -58C34 -66 38 -76 34 -90C56 -76 58 -56 46 -40Z" fill="${E.light}" ${O}/>` : `<path d="M-16 -48C-22 -64 -4 -70 -4 -84C14 -72 20 -60 14 -48Z" fill="${E.light}" ${O}/>`}<path d="M-34 -54L30 -58L62 -20L68 34L44 64L-40 66L-68 36L-60 -18Z" fill="#33191a" ${O}/><path d="M-66 34L-40 24L-26 44L0 32L20 50L44 34L67 36L44 64L-40 66Z" fill="${E.colour}"/><path d="M-48 -30L-34 -12M50 -26L38 -8M-54 6L-44 16M56 8L46 18" stroke="${E.light}" stroke-width="6" stroke-linecap="round"/>${n > 3 ? `<path d="M-64 0L-96 14L-90 50L-66 40ZM64 0L96 14L90 50L66 40Z" fill="${E.colour}" ${O}/>` : ''}`,
    electricity: (n, E) => `<path d="${ring(n > 6 ? 14 : n > 3 ? 11 : 9, n > 6 ? 92 : 80, 54)}" fill="${E.light}" ${O}/><circle r="50" fill="${n > 6 ? '#2a1650' : E.colour}" ${O}/>${n > 3 ? `<path d="M-52 8L-78 -2L-72 22L-100 30M52 8L78 -2L72 22L100 30" fill="none" stroke="#140c10" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/><path d="M-52 8L-78 -2L-72 22L-100 30M52 8L78 -2L72 22L100 30" fill="none" stroke="#fff6b0" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>` : ''}`,
    gears: (n, E) => `<g transform="translate(0 6)"><path d="${ring(n > 6 ? 12 : 9, 78, 62, .55)}" fill="#a8622c" ${O}/></g><rect x="-50" y="-50" width="100" height="108" rx="${n > 3 ? 12 : 30}" fill="${E.light}" ${O}/><path d="M-50 32H50V46A12 12 0 0 1 38 58H-38A12 12 0 0 1 -50 46Z" fill="${E.colour}"/><circle cx="-38" cy="-38" r="5" fill="#a8622c"/><circle cx="38" cy="-38" r="5" fill="#a8622c"/><path d="M0 -50V-68" ${O}/><circle cy="-72" r="8" fill="#ff9d3c" ${O}/>${n > 3 ? `<path d="M-66 12H-92V-10L-106 -18M-92 12V34L-106 42M66 12H92V-10L106 -18M92 12V34L106 42" fill="none" stroke="#140c10" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/><path d="M-66 12H-92V-10L-106 -18M-92 12V34L-106 42M66 12H92V-10L106 -18M92 12V34L106 42" fill="none" stroke="#cfc6bd" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>` : ''}`,
  };
  function face(n) {
    if (n === 1) return `<path d="M-46 -24H46V12H-46Z" fill="#17131f"/><path d="M44 -10L74 -26L70 -6L80 8Z" fill="#17131f" ${O}/><circle cx="-18" cy="-6" r="13" fill="#fff"/><circle cx="18" cy="-6" r="13" fill="#fff"/><circle cx="-15" cy="-4" r="7" fill="#17131f"/><circle cx="21" cy="-4" r="7" fill="#17131f"/><path d="M-8 24Q0 31 8 24" fill="none" ${O}/>`;
    const eyes = n < 7 ? [[-20, -8], [20, -8]] : n < 9 ? [[-26, -6], [0, -26], [26, -6]] : [[-28, 0], [-13, -26], [13, -26], [28, 0]], r = n < 4 ? 15 : n < 7 ? 12 : 10, mad = n > 3;
    const eye = ([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${n > 6 ? '#ffe14d' : '#fff'}" ${O} stroke-width="4"/>${n > 6 ? `<path d="M${x} ${y - r + 2}Q${x + 5} ${y} ${x} ${y + r - 2}Q${x - 5} ${y} ${x} ${y - r + 2}Z" fill="#140c10"/>` : `<circle cx="${x}" cy="${y + 2}" r="${r * .55}" fill="#140c10"/><circle cx="${x + 3}" cy="${y - 2}" r="${r * .2}" fill="#fff"/>`}`;
    const teeth = n < 4 ? '<path d="M-9 20Q0 30 9 20" fill="none" ' + O + '/><circle cx="-34" cy="14" r="7" fill="#ff8fa3" opacity=".8"/><circle cx="34" cy="14" r="7" fill="#ff8fa3" opacity=".8"/>' : n < 7 ? `<path d="M-22 22H22Q16 38 0 38T-22 22Z" fill="#7a1022" ${O}/><path d="M-17 22L-12 32L-7 22ZM7 22L12 32L17 22Z" fill="#fff"/>` : `<path d="M-34 18Q0 28 34 18Q30 50 0 50T-34 18Z" fill="#7a1022" ${O}/><path d="M-29 21L-23 34L-16 23L-9 36L-2 24L5 36L12 23L19 35L28 21M-20 47L-13 38L-6 49L2 39L9 49L16 39L22 46" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`;
    return eyes.map(eye).join('') + (mad ? `<path d="M${eyes[0][0] - 14} ${eyes[0][1] - r - 9}L${eyes[0][0] + 12} ${eyes[0][1] - r + 1}M${eyes[eyes.length - 1][0] + 14} ${eyes[eyes.length - 1][1] - r - 9}L${eyes[eyes.length - 1][0] - 12} ${eyes[eyes.length - 1][1] - r + 1}" ${O} stroke-width="7"/>` : '') + teeth;
  }
  // what it wears: a small one a little helmet, a big one horns, the biggest a crown and rays of light
  const wear = n => (n === 1 ? '<g transform="translate(-70 34) rotate(-35)"><path d="M-5 -34L0 -44L5 -34V0H-5Z" fill="#e8eef5" ' + O + ' stroke-width="4"/><path d="M-13 0H13V6H-13ZM-4 6H4V20H-4Z" fill="#8a4a2c" ' + O + ' stroke-width="4"/></g>' : n < 4 ? `<path d="M-38 -30Q-36 -66 0 -66T38 -30Q0 -42 -38 -30Z" fill="#d9a441" ${O}/><path d="M-6 -64Q-10 -94 0 -98Q10 -94 6 -64Z" fill="#d8303a" ${O}/>`
    : n < 7 ? `<path d="M-46 -34Q-66 -48 -60 -74Q-46 -66 -28 -50ZM46 -34Q66 -48 60 -74Q46 -66 28 -50Z" fill="#f3e6c8" ${O}/>` : `<path d="M-50 -26Q-92 -40 -84 -92Q-66 -70 -30 -54ZM50 -26Q92 -40 84 -92Q66 -70 30 -54Z" fill="#f3e6c8" ${O}/>${n > 8 ? `<path d="M-30 -56L-38 -92L-16 -76L0 -102L16 -76L38 -92L30 -56Q0 -66 -30 -56Z" fill="#ffd45e" ${O}/><circle cy="-72" r="6" fill="#d8303a"/>` : ''}`);
  function monster(card) {
    const [e, x] = card.split('-'), n = Number(x), E = D.elements[e], k = (.52 + n * .043).toFixed(3);
    return `<svg viewBox="-110 -110 220 220" aria-hidden="true">${n === 10 ? `<path d="${ring(16, 150, 60)}" fill="#fff3b0" opacity=".55"/>` : ''}<ellipse cy="${(74 * k + 14).toFixed(0)}" rx="${(80 * k).toFixed(0)}" ry="9" fill="#0005"/><g transform="translate(0 ${(20 - 16 * k).toFixed(0)}) scale(${k})">${n > 6 ? wear(n) : ''}${BODY[e](n, E)}${face(n)}${n < 7 ? wear(n) : ''}</g></svg>`;
  }
  const picture = (svg, bg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" `).replace('aria-hidden="true">', `><rect x="-110" y="-110" width="220" height="220" fill="${bg}"/>`));
  const all = P.combine(
    P.make('card', { id: 'monster', name: 'Monster', deck: 'monsters', back: 'back-monster', look: 'rules', fill: '#f4e3c4', variants: Object.entries(D.elements).flatMap(([id, e]) => Array.from({ length: 10 }, (_, i) => ({ id: `${id}-${i + 1}`, name: `${e.name} ${i + 1}`, title: String(i + 1), subtitle: `${e.name}: twice as strong against ${D.elements[e.beats].name}`, image: picture(monster(`${id}-${i + 1}`), e.light), band: e.dark }))) }),
    P.back('back-monster', { look: 'framed', title: 'GLADIATORS', fill: '#5a1712', accent: '#ffcf5c' }),
    ...Array.from({ length: D.players[1] }, (_, i) => P.make('card', { id: 'bid-' + (i + 1), name: 'Bid card', deck: 'bids-' + (i + 1), back: 'back-bid', look: 'rules', fill: '#ffe9a8', variants: D.bids.map(n => ({ id: `bid-${i + 1}-${n}`, name: n + ' gold', title: n + 'g', subtitle: 'Bid card', band: '#8d5d14' })) })),
    P.back('back-bid', { look: 'framed', title: 'Gold', fill: '#8d5d14', accent: '#ffe9a8' }),
  );
  const seatAt = Array.from({ length: D.players[1] }, (_, i) => [Math.round(-375 + 150 * i), 330]);
  const layout = {
    table: [1100, 900],
    zones: Object.assign({ draw: { kind: 'pile', at: [-150, 0], label: 'Monsters' }, queue: { kind: 'row', at: [60, 0], face: 'up', label: 'The auction' }, removed: { kind: 'row', at: [0, -300], face: 'up', label: 'Taken out' } }, Object.fromEntries(seatAt.map((at, i) => ['bids-' + (i + 1), { kind: 'pile', at, label: `Bid deck ${i + 1}` }]))),
    setup: [{ deck: 'monsters', zone: 'draw', shuffle: true }].concat(seatAt.map((_, i) => ({ deck: 'bids-' + (i + 1), zone: 'bids-' + (i + 1), shuffle: true }))),
  };
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back']].concat(all.components.map(c => [c.id, c.deck || '', c.count, c.name, c.back || ''])));
  return { csv, components: all.components, faces: all.faces, layout, sign, monster };
})();
