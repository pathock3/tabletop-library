/* =====================================================================
   Mini Roll & Writes: the physical pieces, the way Tabletop Simulator sees them (SPEC 3.8), from the game's own data:
   a pad of sheets for each of the five games (its title, its icon and the boxes to write in), and the dice they roll
   (two ten-sided for Wizard Darts, Battleship's radar and Where's the Lie?, two six-sided for Target Practice, five with flames, skulls and blanks for the Survivor Dice Game).
   Nothing here changes play. pieces.csv is the sheet list in the required columns (id, deck, count, name, back).
   ===================================================================== */
const MiniRollWritesPieces = (() => {
  const D = GAME_DATA, G = D.games, C = TL.components, x = C.xml;
  const PAD = 20;          // sheets in each pad
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'game']].concat(Object.keys(G).map(k => ['sheet-' + k, 'sheets', PAD, G[k].title + ' sheet', 'back', k])));
  const components = C.fromRows(TL.csv.components(csv, { name: 'mini-roll-writes/pieces.csv' }), { kind: 'card', size: [105, 148], face: 'sheet', extra: r => ({ game: r.game }) })
    .concat([{ id: 'd10', kind: 'die', sides: 10, count: 2, name: 'Ten-sided die' }, { id: 'd6', kind: 'die', sides: 6, count: 2, name: 'Six-sided die' }, { id: 'survivor-die', kind: 'die', sides: 6, count: G.survivor.dice, name: 'Survivor die', labels: G.survivor.faces }]);
  const font = 'font-family="Georgia, \'Times New Roman\', serif"';
  // the boxes each sheet has to write in: one row per round or turn, a box per number
  const boxes = k => {
    const c = G[k];
    if (k === 'darts') return { cols: ['Round', 'Aim', 'Roll', 'Points'], rows: (c.rounds + 2) * c.match };
    if (k === 'ship') return { grid: c.range };
    if (k === 'lie') return { cols: ['Roll', 'Said', 'Caught?', 'Score'], rows: 16 };
    if (k === 'survivor') return { cols: ['Player', 'Flames', 'Skulls', 'Reward'], rows: 12 };
    return { cols: ['Target', '1st roll', 'Re-roll', 'Hit'], rows: 12 };
  };
  const faces = {
    sheet: c => {
      const k = c.game, g = G[k], b = boxes(k);
      let body = '';
      if (b.grid) { for (let i = 0; i < b.grid; i++) { const col = i % 5, row = Math.floor(i / 5), X = 10 + col * 17.4, Y = 40 + row * 17.4; body += `<rect x="${X}" y="${Y}" width="15" height="15" rx="2" fill="#fff" stroke="#4a36ad" stroke-width=".6"/><text x="${X + 7.5}" y="${Y + 10}" text-anchor="middle" font-size="7" ${font} fill="#2b1f72">${i + 1}</text>`; } body += `<text x="52.5" y="130" text-anchor="middle" font-size="5" ${font} fill="#2b1f72">My hidden numbers: ____  ____</text>`; }
      else { const w = 85 / b.cols.length; b.cols.forEach((h, i) => { body += `<text x="${10 + w * i + w / 2}" y="38" text-anchor="middle" font-size="4.6" font-weight="700" ${font} fill="#2b1f72">${x(h)}</text>`; });
        for (let r = 0; r < b.rows; r++) for (let i = 0; i < b.cols.length; i++) body += `<rect x="${(10 + w * i).toFixed(2)}" y="${(41 + r * 6.5).toFixed(2)}" width="${(w - 1).toFixed(2)}" height="5.6" fill="#fff" stroke="#4a36ad" stroke-width=".4"/>`; }
      return C.svg(c, `<rect x=".5" y=".5" width="104" height="147" rx="4" fill="#f7f1df" stroke="#2b1f72" stroke-width="1"/><rect x="4" y="4" width="97" height="22" rx="3" fill="#2b1f72"/>` +
        `<text x="52.5" y="19" text-anchor="middle" font-size="9" font-weight="700" ${font} fill="#ffe9a8">${x(g.title)}</text>` +
        `<text x="52.5" y="32" text-anchor="middle" font-size="3.6" ${font} fill="#4a36ad">${x(D.title)}</text>` + body);
    },
    back: c => C.svg(c, `<rect x=".5" y=".5" width="104" height="147" rx="4" fill="#231a63" stroke="#f2c14e" stroke-width="1.2"/><rect x="6" y="6" width="93" height="136" rx="3" fill="none" stroke="#f2c14e" stroke-opacity=".6" stroke-width=".8"/>` +
      `<path d="M52.5 50l5 11 11 5-11 5-5 11-5-11-11-5 11-5z" fill="#ffe9a8"/><text x="52.5" y="104" text-anchor="middle" font-size="9" font-weight="700" ${font} fill="#ffe9a8">${x(D.title)}</text>`),
  };
  const layout = {
    table: [600, 400],
    zones: {
      sheets: { kind: 'pile', at: [-200, 0], label: 'Sheets' },
      sheet: { kind: 'area', owner: 'seat', at: [0, 80], label: 'My sheet', face: 'up' },
      dice: { kind: 'tray', at: [150, 0], label: 'Dice' },
    },
    setup: [{ deck: 'sheets', zone: 'sheets', faceDown: false }, { component: 'd10', zone: 'dice' }, { component: 'd6', zone: 'dice' }, { component: 'survivor-die', zone: 'dice' }],
  };
  return { csv, components, faces, layout };
})();
