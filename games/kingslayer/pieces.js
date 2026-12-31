/* =====================================================================
   Kingslayer: the physical pieces, the way Tabletop Simulator sees them (SPEC 3.8), from the game's own data: the
   council cards and the duration cards (as the rules in play deal them), a banner and a vault card for every house,
   coins, the sovereign's crown and the Royal Treasury tracker, all from the engine's parts (TL.parts, SPEC 3.9).
   Nothing here changes play. pieces.csv is the card list in the required columns (id, deck, count, name, back).
   ===================================================================== */
const KingslayerPieces = (() => {
  const D = GAME_DATA, R = D.rules, C = TL.components, P = TL.parts;
  const slug = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const cardIds = Object.keys(D.cards), durations = R.duration;
  const durName = d => (d.kind === 'sovereign' ? 'Sovereign' : 'Assassins') + ' · ' + d.secs + ' s';
  const cards = P.combine(
    P.make('card', { id: 'council', name: 'Council card', deck: 'council', back: 'back-council', look: 'rules', variants: cardIds.map(id => {
      const c = D.cards[id]; return { id: 'council-' + slug(id), name: c.title, subtitle: c.type, text: c.text, fill: '#f6ecd6', band: '#6e1a30' };
    }) }),
    P.make('card', { id: 'duration', name: 'Duration card', deck: 'duration', back: 'back-duration', look: 'plain', variants: durations.map((d, i) => ({ id: 'duration-' + (i + 1), name: durName(d), subtitle: d.kind === 'sovereign' ? 'A new sovereign is crowned' : 'Every vote costs a coin', fill: d.kind === 'sovereign' ? '#f6ecd6' : '#2a1a20', band: d.kind === 'sovereign' ? '#c9a227' : '#8a1c2b', lines: ['Argue for ' + d.secs + ' seconds'] })) }),
    P.make('card', { id: 'vault', name: 'Vault', deck: 'vaults', back: 'back-vaults', look: 'portrait', variants: D.houses.map(([n, col]) => ({ id: 'vault-' + slug(n), name: 'House ' + n, subtitle: 'Vault', fill: col, lines: ['Keep your coins here'] })) }),
    P.back('back-council', { look: 'framed', title: 'Small council', subtitle: D.title, fill: '#3a0c19', accent: '#e8b84a', edge: '#1a0d12', icon: 'crown' }),
    P.back('back-duration', { look: 'striped', title: 'Duration', fill: '#1a0d12', accent: '#e8b84a', edge: '#6e1a30' }),
    P.back('back-vaults', { look: 'framed', title: 'Vault', subtitle: D.title, fill: '#1a0d12', accent: '#cfd6df', edge: '#e8b84a', icon: 'shield' }),
  );
  const parts = P.combine(
    P.make('token', { id: 'banner', name: 'Banner', look: 'badge', size: [22, 24], variants: D.houses.map(([n, col]) => ({ id: 'banner-' + slug(n), name: n + ' banner', label: n, fill: col })) }),
    P.make('token', { id: 'coin', name: 'Coin', count: R.winCoins * D.houseRange.max + 20, look: 'disc', label: '1', fill: '#e8b84a', size: [16, 16] }),
    P.make('token', { id: 'crown', name: 'Crown', look: 'disc', icon: 'crown', fill: '#e8b84a', size: [24, 24] }),
    P.make('track', { id: 'treasury', name: 'Royal Treasury', look: 'strip', tracks: [{ id: 'tracker', name: 'Treasury', from: 1, to: R.trackerWrap, start: 1 }], fill: '#f6ecd6' }),
    P.make('token', { id: 'treasury-marker', name: 'Treasury marker', look: 'cube', fill: '#6e1a30', size: [10, 10] }),
  );
  const components = cards.components.concat(parts.components), faces = Object.assign({}, cards.faces, parts.faces);
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'type']]
    .concat(cardIds.map(id => ['council-' + slug(id), 'council', 1, D.cards[id].title, 'back-council', D.cards[id].type]))
    .concat(durations.map((d, i) => ['duration-' + (i + 1), 'duration', 1, durName(d), 'back-duration', d.kind]))
    .concat(D.houses.map(([n]) => ['vault-' + slug(n), 'vaults', 1, 'House ' + n, 'back-vaults', 'vault'])));
  const layout = {
    table: [900, 700],
    zones: {
      council: { kind: 'pile', at: [-90, 0], label: 'Small council' },
      duration: { kind: 'pile', at: [0, 0], label: 'Duration' },
      treasury: { kind: 'track', at: [110, 0], label: 'Royal Treasury' },
      vault: { kind: 'area', owner: 'seat', at: [0, 60], label: 'Vault', face: 'up' },
      hand: { kind: 'hand', owner: 'seat', at: [0, 30], label: 'Council cards' },
      coins: { kind: 'bag', at: [-200, 0], label: 'Coins' },
    },
    setup: [{ deck: 'council', zone: 'council', faceDown: true }, { deck: 'duration', zone: 'duration', faceDown: true }, { component: 'treasury', zone: 'treasury' }, { component: 'coin', zone: 'coins' }],
  };
  return { csv, components, faces, layout };
})();
