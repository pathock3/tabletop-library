/* =====================================================================
   Pokémon Roll!: the backgrounds. Patrick chose both styles on December 31, 2026: "I like pixel art for locations of wild pokemon, and not pixel for
   trainer backgrounds". PokemonRollPlaces.wild(1 … 9): a wild place in pixels, 160 x 120. PokemonRollPlaces.trainers: the rooms behind the trainers,
   160 x 160, flat with a dark outline like Bill's laboratory (which is in art.js, with the Dojo and the people themselves). Drawn for this game.
   ===================================================================== */
const PokemonRollPlaces = (() => {
  'use strict';
  const O='#2b2018',R=(x,y,w,h,f,s=2,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${s?` stroke="${O}" stroke-width="${s}"`:''}/>`,P=(d,f,s=2,x='')=>`<path d="${d}" fill="${f}"${s?` stroke="${O}" stroke-width="${s}" stroke-linejoin="round" stroke-linecap="round"`:''} ${x}/>`,C=(x,y,r,f,s=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${s?` stroke="${O}" stroke-width="${s}"`:''}/>`;
  const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const tiles=(y,a,b,n=4)=>R(0,y,160,160-y,a,0)+rep(n,j=>rep(4,i=>R(i*40+(j%2?0:20),y+j*16,20,16,b,0)));
  const boulder=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${P('M-13 9Q-16-2-8-9 0-15 9-9 16-3 13 9Z','#a08470')}${P('M-9-1Q-7-8 0-9','none',2).replace(O,'#d3bba6')}<path d="M4 4q5-1 6-6" fill="none" stroke="#6d5444" stroke-width="2" stroke-linecap="round"/></g>`;
  // the hall of the Indigo Plateau in the colours c, and what else stands in it
  const hall = (c, more = '') => R(0, 0, 160, 98, c.wall, 0) + rep(5, j => rep(6, i => `<rect x="${i * 32 - (j % 2 ? 16 : 0)}" y="${j * 19}" width="32" height="19" fill="none" stroke="${c.line}" stroke-width="1.8"/>`)) + R(-6, 88, 172, 10, c.dark)
    + tiles(98, c.floor[0], c.floor[1]) + P('M56 98h48l20 68H36Z', c.carpet) + '<path d="M61 98L43 162M99 98l18 64" stroke="#f3cd5a" stroke-width="3"/>'
    + P('M50 88V34a30 30 0 0 1 60 0v54Z', c.dark) + P('M57 88V35a23 23 0 0 1 46 0v53Z', '#1b2246') + rep(5, i => C([66, 92, 74, 97, 84][i], [34, 28, 48, 50, 18][i], 1.3, '#fff', 0))
    + rep(2, i => { const x = i ? 142 : 18; return R(x - 10, 14, 20, 100, c.stone) + `<path d="M${x - 4} 24v82M${x + 3} 24v82" stroke="${c.shade}" stroke-width="2.4"/>` + R(x - 14, 4, 28, 11, '#f3cd5a') + R(x - 14, 112, 28, 10, '#f3cd5a'); })
    + rep(2, i => { const x = i ? 120 : 40; return P(`M${x - 7} 22h14v36l-7-7-7 7Z`, c.carpet) + C(x, 33, 4, '#f3cd5a', 1.4); }) + more;
  // a dragon of gold on its stand, looking to the right
  const DRAGON = R(-15, 18, 30, 12, '#6d6296') + P('M-12 18q-6-16 2-26-10-2-10-14 10 2 14 8 1-9 9-11l1-6 5 6q9 2 11 10l-10 4q-2 8 2 14 6 6 3 15Z', '#f3cd5a') + '<path d="M-3 16q-3-10 4-18" fill="none" stroke="#b98a22" stroke-width="2.4" stroke-linecap="round"/>' + C(8, -19, 1.7, O, 0);
  const trainers = {
    B1: R(0,0,160,96,'#d9b98f',0)+rep(6,j=>rep(6,i=>R(i*32-(j%2?16:0),j*15-2,32,15,(i*3+j*5)%7<2?'#c9a477':'#d9b98f',0)+`<rect x="${i*32-(j%2?16:0)}" y="${j*15-2}" width="32" height="15" fill="none" stroke="#a98556" stroke-width="1.5"/>`))
      + R(0,86,160,10,'#7a5a3c',0)+R(0,84,160,3,O,0)+tiles(96,'#e6cfa8','#d8bd90')+P('M56 0v44q0 12 24 12t24-12V0Z','#8d6a47')+P('M66 0v36q0 9 14 9t14-9V0Z','#5b4230')
      + R(6,12,30,24,'#6d5444')+P('M12 32l8-13 5 7 3-4 5 10Z','#cbb49a')+R(124,12,30,24,'#6d5444')+P('M139 15l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z','#b0bec5')
      + boulder(17,88,1.15)+boulder(143,88,1.15)+boulder(8,110,.9)+boulder(152,112,.9)+boulder(22,146,1.1)+boulder(140,148,1.05),
    B2: R(0,0,160,96,'#bfe6f5',0)+rep(6,j=>rep(11,i=>`<rect x="${i*16-(j%2?8:0)}" y="${j*14}" width="16" height="14" fill="none" stroke="#9bd0e6" stroke-width="1.5"/>`))+R(0,44,160,8,'#3f8fd2',0)
      + rep(2,i=>R(8+i*110,8,34,28,'#eafaff')+P(`M${8+i*110} 30q8-6 17 0t17 0v6H${8+i*110}Z`,'#7cc6ee',0)+R(24+i*110,8,2,28,O,0))+R(0,70,160,4,O,0)+R(0,73,160,50,'#2f9fe0',0)
      + rep(3,j=>`<path d="M${-10+j*6} ${84+j*13}q8-5 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0" fill="none" stroke="#bfeaff" stroke-width="2.5" stroke-linecap="round"/>`)
      + rep(9,i=>C(4+i*19,108,4.5,i%2?'#fff':'#e5383b',1.5))+P('M-6 122H166V166H-6Z','#f3ead7')+rep(8,i=>R(i*20,122,20,8,i%2?'#9bd0e6':'#fff',1.5))+rep(2,j=>rep(4,i=>R(i*40+(j?0:20),132+j*16,20,16,'#e6d8bd',0)))
      + R(0,60,34,6,'#f6c945')+R(5,66,5,34,'#90a4ae')+R(20,66,5,34,'#90a4ae')+C(143,146,9,'#fff')+P('M143 137a9 9 0 0 1 9 9h-6a3 3 0 0 0-3-3Z','#e5383b')+P('M134 146h6a3 3 0 0 0 3 3v6a9 9 0 0 1-9-9Z','#e5383b'),
    B3: R(0,0,160,96,'#7c8894',0)+rep(4,i=>`<rect x="${i*40}" y="0" width="40" height="86" fill="none" stroke="#5f6b77" stroke-width="2"/>`+C(i*40+5,6,1.6,'#4a545e',0)+C(i*40+35,6,1.6,'#4a545e',0)+C(i*40+5,78,1.6,'#4a545e',0)+C(i*40+35,78,1.6,'#4a545e',0))
      + `<g>${R(0,84,160,12,'#f6c945',0)}${rep(11,i=>`<path d="M${i*16-6} 96l12-12h8l-12 12Z" fill="${O}"/>`)}</g>`+R(0,83,160,2,O,0)+tiles(96,'#b8c0c8','#a7b0b9')
      + rep(2,i=>{const x=i?128:4;return R(x,20,28,64,'#4f6d8f',2,3)+R(x+5,27,18,14,'#122236')+P(`M${x+7} 35l3-4 3 6 3-7 4 5`,'none',2).replace(O,'#7dff9c')+C(x+8,50,3,'#e5383b')+C(x+20,50,3,'#7dff9c')+R(x+5,60,18,4,'#c3d2e2',1.5)+R(x+5,68,18,4,'#c3d2e2',1.5)})
      + R(44,8,8,60,'#cfd8dc')+R(108,8,8,60,'#cfd8dc')+C(48,8,8,'#f6c945')+C(112,8,8,'#f6c945')+P('M56 10l10 7-6 5 12 3-4 8 14-6-4-5 12-3-8-5 14-5','none',3.5).replace(O,'#fff59d')
      + rep(3,i=>{const x=[14,146,132][i],y=[132,122,152][i];return P(`M${x-10} ${y-14}h20l-2 20h-16Z`,'#90a4ae')+R(x-12,y-19,24,6,'#b0bec5',2,2)+`<path d="M${x-4} ${y-9}l1 11M${x+4} ${y-9}l-1 11" stroke="${O}" stroke-width="1.5"/>`}),
    B4: R(0,0,160,96,'#d8f3e3',0)+P('M0 0H160V30H0Z','#bfe8f2',0)+rep(6,i=>`<path d="M${i*32} 0v30" stroke="#fff" stroke-width="3"/>`)+`<path d="M0 14H160" stroke="#fff" stroke-width="3"/>`+R(-6,28,172,5,'#4c8c5c')
      + rep(8,i=>C(10+i*20,58,14,i%2?'#4caf50':'#43a047'))+R(0,58,160,28,'#43a047',0)+rep(14,i=>C(6+i*12,56+(i*7)%22,3.4,['#ff8fb8','#fff','#ffd54f'][i%3],1.2))+R(0,84,160,3,O,0)+R(0,86,160,10,'#8a5a3b',0)
      + tiles(96,'#cfe8b0','#bfdd9a')+rep(2,i=>{const x=i?136:24;return R(x-20,116,40,34,'#8a5a3b',2,3)+R(x-16,120,32,26,'#5c3a24',0)+rep(6,k=>{const a=x-11+(k%3)*11,c=127+Math.floor(k/3)*13;return `<path d="M${a} ${c+5}v-4" stroke="#2e7d32" stroke-width="2"/>`+rep(4,q=>C(a+[3,-3,0,0][q],c+[0,0,3,-3][q]-2,2.4,i?'#ff6f91':'#ffb13b',.8))+C(a,c-2,1.8,'#fff59d',0)})})
      + P('M4 84q2-20 14-24-2 10-6 14 8-4 12-2-8 6-10 12Z','#2e7d32')+P('M156 84q-2-20-14-24 2 10 6 14-8-4-12-2 8 6 10 12Z','#2e7d32'),
    // Koga, Fuchsia City: a ninja house, with paper screens, bamboo and jars of poison
    B5: R(0, 0, 160, 96, '#d9c9a8', 0) + rep(4, i => R(i * 42 - 6, 10, 38, 74, '#f6edd6') + `<path d="M${i * 42 + 13} 10v74M${i * 42 - 6} 34h38M${i * 42 - 6} 59h38" stroke="#8a6a4a" stroke-width="2"/>`) + R(-6, 0, 172, 10, '#5b3a55') + R(-6, 84, 172, 11, '#5b3a55')
      + tiles(96, '#b99ac4', '#a985b6') + rep(2, i => { const x = i ? 145 : 7; return R(x, -4, 9, 102, '#6fae5c') + R(x - 1, 26, 11, 4, '#4f8a45', 1.5) + R(x - 1, 60, 11, 4, '#4f8a45', 1.5) + P(`M${x + (i ? 0 : 9)} 44q${i ? -15 : 15}-12 ${i ? -18 : 18} 2 ${i ? 10 : -10} 6 ${i ? 18 : -18}-2Z`, '#8fce72', 1.8); })
      + rep(2, i => { const x = [18, 143][i], y = [130, 140][i]; return P(`M${x - 11} ${y - 8}q-6 16 3 20h16q9-4 3-20Z`, '#6a4a86') + R(x - 9, y - 14, 18, 7, '#4b3163', 2, 2) + C(x, y + 2, 3.6, '#c9f06b', 1.4) + C(x - 5, y - 18, 2.6, '#c9f06b', 1.3) + C(x + 3, y - 22, 3.4, '#c9f06b', 1.3); }),
    // Sabrina, Saffron City: a dark room of warp tiles, and an eye that sees you coming
    B6: R(0, 0, 160, 96, '#8d6bb5', 0) + rep(5, i => R(i * 32, 0, 16, 84, '#9b7ac2', 0)) + R(-6, 76, 172, 9, '#5a3d80') + tiles(85, '#d8c3ea', '#c8aede', 5)
      + P('M42 22Q80-14 118 22 80 56 42 22Z', '#f3e6ff') + C(80, 21, 14, '#ec5fa3') + C(80, 21, 6.5, O, 0) + C(85, 16, 3, '#fff', 0)
      + rep(2, i => { const x = i ? 140 : 20; return R(x - 9, 38, 18, 40, '#5a3d80', 2, 2) + C(x, 30, 11, '#b9f0ff') + `<path d="M${x - 5} 28q2-5 6-5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`; })
      + rep(4, i => { const x = [20, 140, 26, 134][i], y = [106, 106, 144, 144][i]; return R(x - 15, y - 11, 30, 22, '#ffd6ec', 2, 3) + `<g fill="none" stroke="#ec5fa3" stroke-width="2.4"><ellipse cx="${x}" cy="${y}" rx="10" ry="6.6"/><ellipse cx="${x}" cy="${y}" rx="4.4" ry="2.6"/></g>`; }),
    // Blaine, Cinnabar Island: the quiz machines, and fire on both sides
    B7: R(0, 0, 160, 96, '#c9573f', 0) + rep(5, j => rep(6, i => `<rect x="${i * 32 - (j % 2 ? 16 : 0)}" y="${j * 17}" width="32" height="17" fill="none" stroke="#a8402e" stroke-width="1.8"/>`)) + R(-6, 82, 172, 12, '#5b2d25') + tiles(94, '#f0c79a', '#e5b682', 5)
      + R(37, 3, 86, 38, '#5e6b78', 2, 4) + R(42, 8, 76, 28, '#17324a') + rep(2, i => `<path d="M${i ? 104 : 48} 17q0-5 5-5t5 5q0 3-5 5v3M${i ? 109 : 53} 31v.1" fill="none" stroke="#ffe15a" stroke-width="3.4" stroke-linecap="round"/>`)
      + rep(2, i => { const x = i ? 140 : 20; return R(x - 5, 74, 10, 40, '#6d7681') + R(x - 14, 112, 28, 8, '#525c67') + P(`M${x - 16} 60h32l-6 16h-20Z`, '#6d7681') + P(`M${x - 13} 60q-5-16 5-26 0 8 5 10 0-14 8-22 2 14 7 20 4 8 0 18Z`, '#ff8a2b') + P(`M${x - 5} 60q-3-10 5-17 7 8 5 17Z`, '#ffe15a', 0); })
      + rep(2, i => P(`M${i ? 118 : 4} 148q8-9 20-5 12-4 16 4-4 9-18 8-14 2-18-7Z`, '#ff8a2b') + P(`M${i ? 125 : 11} 148q7-4 14-2 8-1 9 2-4 4-11 3-9 1-12-3Z`, '#ffe15a', 0)),
    // Giovanni, Viridian City: the boss's office behind the gym (his desk stands in front of him: art.js)
    B8: R(0, 0, 160, 110, '#6f7f63', 0) + rep(5, i => `<rect x="${i * 32}" y="60" width="32" height="50" fill="#5f6e55" stroke="#4d5a45" stroke-width="2"/>`) + R(-6, 56, 172, 6, '#8a6a43')
      + R(44, 6, 72, 48, '#a9def7') + P('M45 53V34h10v-8h12v14h8V22h14v18h8V30h10v23Z', '#7f97a8', 1.6) + `<path d="M80 6v48M44 30h72" stroke="${O}" stroke-width="2.4"/>`
      + R(4, 8, 32, 40, '#8a6a43') + rep(2, j => R(7, 12 + j * 18, 26, 15, '#4a3422', 0) + rep(5, k => R(8 + k * 5, 14 + j * 18 + (k % 2) * 2, 4, 13 - (k % 2) * 2, ['#c8493f', '#3f78b5', '#e3b341'][(k + j) % 3], 1)))
      + R(125, 10, 30, 36, '#e3b341') + R(129, 14, 22, 28, '#f4e3bd', 1.5) + P('M140 18l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1Z', '#c98a3a', 1.5) + R(0, 100, 160, 60, '#8a6a43', 0),
    // the first three of the Elite Four share the hall of the Indigo Plateau; Lance, the champion, has the same hall in dark stone and gold, with his dragons (Patrick)
    E: hall({ wall: '#4a5a9a', line: '#3d4b85', dark: '#2f3a6b', floor: ['#c9cfe6', '#b7bfdc'], carpet: '#c23b47', stone: '#e7eaf5', shade: '#b3bbd6' }),
    E4: hall({ wall: '#3b2f5e', line: '#2d234b', dark: '#1d1633', floor: ['#8f86b5', '#7d74a5'], carpet: '#2f3f9e', stone: '#6d6296', shade: '#50477a' }, rep(2, i => `<g transform="translate(${i ? 141 : 19} 131)${i ? ' scale(-1 1)' : ''}">${DRAGON}</g>`)),
    // the last opponents all wait on Mt. Silver (Patrick)
    F: `<defs><linearGradient id="red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a237e"/><stop offset=".55" stop-color="#7e57c2"/><stop offset="1" stop-color="#ffab91"/></linearGradient></defs><rect width="160" height="160" fill="url(#red)"/><g fill="#fff" opacity=".9"><circle cx="20" cy="16" r="1.5"/><circle cx="66" cy="8" r="2"/><circle cx="120" cy="14" r="1.5"/></g><circle cx="80" cy="96" r="34" fill="#fff3e0" opacity=".85"/><path d="M-6 128L30 70 50 90 80 22 112 86 130 66 166 128V160H-6Z" fill="#cfd8dc"/><path d="M80 22l-16 34 10-6 6 10 8-10 10 8Z" fill="#fff"/><path d="M80 22L112 86 80 128Z" fill="#90a4ae" opacity=".55"/><path d="M30 70l-10 22 8-4 6 8 4-8Z" fill="#fff"/><rect y="124" width="160" height="36" fill="#fafafa"/><g fill="#b0bec5"><path d="M10 148q8-12 18-4 6 4 4 8Z"/><path d="M126 152q8-12 20-6 8 4 4 10Z"/></g><g fill="#fff"><circle cx="28" cy="50" r="2"/><circle cx="140" cy="44" r="2"/><circle cx="12" cy="94" r="2"/><circle cx="150" cy="100" r="2"/></g>`
  };

  // ---- the wild places: the engine's pixels (engine/pixels.js), 80 x 60; the back of a deck shows the middle 50 of them, so what matters stands there ----
  const PW = 80, PH = 60, K = { br: { k: '#40281c', a: '#e8c898', b: '#b88858', c: '#805838' }, gr: { k: '#183828', a: '#90e070', b: '#48a848', c: '#287848', e: '#a87040', f: '#704828' }, far: { k: '#408860', a: '#a0e090', b: '#70c078', c: '#58a870', e: '#a89060', f: '#887048' }, dry: { k: '#403818', a: '#d8d870', b: '#98a838', c: '#687828', e: '#a87040', f: '#704828' }, ic: { k: '#285878', a: '#f8ffff', b: '#a8e0f0', c: '#68b0d8' }, cv: { k: '#281c38', a: '#b098c0', b: '#806898', c: '#584870' }, snow: { k: '#285878', a: '#e0f8ff', b: '#98c8d8', c: '#6898b0' }, tomb: { k: '#281838', a: '#e8e0f0', b: '#a898b8', c: '#786890' } };
  const ROCK = ['...kkkkk...','..kaaaabk..','.kaaaabbbk.','kaaabbbbbck','kaabbbbbcck','kabbbbbccck','kbbbbbcccck','.kkccccckk.','...kkkkk...'],
    TREE = ['.....kkkkk.....','...kkaaaabkk...','..kaaaabbbbbk..','.kaaabbabbbbck.','.kaabbbbbabbck.','kaabbabbbbbbcck','kabbbbbbabbcbck','kbbabbbbbbcbcck','kbbbbbabcbbccck','.kbbcbbbbcccck.','..kkcccbccckk..','....kkeefkk....','.....keefk.....','.....keefk.....','....kkkkkkk....'],
    TUFT = ['.a..a..a.','.ab.ab.ab','aabaabaab','bbbbbbbbb'];
  const CRYSTAL = ['....k....', '...kak...', '...kabk..', '..kaabk..', '..kaabck.', '.kaaabck.', '.kaabbck.', 'kaaabbcck', 'kaaabbcck', 'kaabbbcck', 'kkkkkkkkk'], GEM = ['..k..', '.kak.', 'kaabk', 'kabbk', '.kbk.', '..k..'], TOMB = ['..kkkkk..', '.kaaaabk.', 'kaaaabbck', 'kaaaabbck', 'kakkkkbck', 'kaaaabbck', 'kakkkbbck', 'kaaaabbck', 'kkkkkkkkk'];
  const all = (p, y0, y1, c) => { for (let y = y0; y < y1; y++) for (let x = 0; x < PW; x++) { const q = c(x, y); if (q) p.dot(x, y, q); } };
  const sea = (p, y0, a = '#3088e0', b = '#2068c8') => all(p, y0, PH, (x, y) => { const w = (x + (y % 6 < 3 ? 0 : 7)) % 14; return y === y0 ? '#1850a0' : w < 4 && y % 3 === 0 ? '#a8e0f8' : w > 8 && y % 3 === 1 ? '#58a8f0' : y > PH - 10 ? b : a; });
  const PLACE = {
    // Viridian Forest: a path between the trees, tall grass on both sides
    1: p => {
      p.fade(0, 0, PW, 16, ['#c8f0b0', '#a0e080']); for (let i = 0; i < 7; i++) p.stamp(TREE, K.far, i * 13 - 6, -1 + (i % 2) * 2);
      all(p, 15, PH, (x, y) => { const c = p.chance(x >> 1, y >> 1), m = 40 + Math.sin(y / 7) * 5, r = 3 + (y - 15) / 9, d = Math.abs(x - m); return d < r ? (d > r - 1 ? '#c0a060' : p.chance(x, y) > .9 ? '#d8c080' : '#f0e0a0') : c > .9 ? '#b0f088' : c < .08 ? '#70c050' : '#90d868'; });
      for (const [x, y] of [[4, 13], [61, 12], [-6, 24], [70, 23], [17, 12], [47, 10], [12, 22], [55, 20]]) p.stamp(TREE, K.gr, x, y);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const g = { a: '#58b848', b: '#287848' }; p.stamp(TUFT, g, i * 9 - 6 + (j % 2) * 3, 42 + j * 4); p.stamp(TUFT, g, 53 + i * 9 - (j % 2) * 3, 41 + j * 4); }
      p.box(50, 34, 10, 7, '#d8a060', '#40281c'); p.rect(52, 36, 6, 1, '#40281c'); p.rect(52, 38, 4, 1, '#40281c'); p.rect(54, 41, 2, 3, '#805030');
    },
    // Mt. Moon: out of the cave you see the moon; moon stones on the ground
    2: p => {
      const ground = (x, y) => { const c = p.chance(x >> 2, y >> 1); return c > .7 ? '#a890b0' : c < .2 ? '#806898' : '#9880a8'; };
      all(p, 0, 38, (x, y) => { const c = p.chance(x >> 2, y >> 1); return c > .75 ? '#584870' : c < .2 ? '#382850' : '#483860'; }); p.disc(40, 32, 19, 18, '#281c38'); p.disc(40, 32, 18, 17, '#100c30'); all(p, 38, PH, ground);
      for (const [x, y] of [[28, 24], [31, 33], [51, 27], [54, 34], [36, 19], [48, 20], [29, 30]]) p.dot(x, y, '#ffffff'); p.disc(41, 27, 6, 6, '#f8f0a8'); p.disc(44, 25, 5, 5, '#100c30');
      for (let y = 38; y < 48; y++) for (let x = 28; x < 54; x++) if (Math.abs(x - 41) < 12 - (y - 38) && (x + y) % 2) p.dot(x, y, '#d8c8d0');
      for (let i = 0; i < 14; i++) { const l = 4 + (p.chance(i, 3) * 9 | 0); for (let j = 0; j < l; j++) { const s = j * 3 / l | 0; p.rect(i * 6 + s, j, 6 - 2 * s, 1, j === l - 1 ? '#281c38' : '#584870'); } }
      for (const [x, y] of [[3, 35], [66, 36], [17, 45], [54, 46], [70, 48], [3, 49]]) p.stamp(ROCK, K.cv, x, y); for (const [x, y] of [[30, 48], [47, 52], [20, 36], [60, 37]]) p.stamp(GEM, { k: '#883868', a: '#ffd0e8', b: '#f888b8' }, x, y);
    },
    // the Power Plant: tanks, wires and a spark, in dry yellow land
    3: p => {
      p.fade(0, 0, PW, 40, ['#f8b850', '#f8d870', '#fff0b0']); all(p, 40, PH, (x, y) => { const c = p.chance(x >> 1, y >> 1); return y === 40 ? '#605038' : c > .85 ? '#d0c078' : c < .12 ? '#988850' : '#b8a860'; });
      for (const x of [20, 53]) { p.box(x, 7, 7, 22, '#c0c8d0', '#303848'); p.rect(x + 1, 8, 2, 20, '#e8f0f8'); p.rect(x + 1, 12, 5, 2, '#e04038'); for (const [q, y, r] of [[4, 4, 3], [8, 1, 4]]) p.disc(x + q, y, r, r - 1, '#f8f8f8'); }
      p.box(17, 22, 46, 20, '#8890a0', '#303848'); p.rect(18, 23, 44, 2, '#b8c0d0'); p.rect(18, 38, 44, 3, '#687080'); for (let i = 0; i < 4; i++) if (i !== 1 && i !== 2) p.box(20 + i * 11, 28, 7, 6, '#f8e070', '#303848');
      p.box(32, 25, 16, 17, '#485060', '#303848'); p.stamp(['...kkkk.', '..kaak..', '.kaak...', 'kaaakkk.', '.kkaaak.', '..kaak..', '.kaak...', '.kak....', 'kkk.....'], { k: '#806000', a: '#fff040' }, 36, 28);
      for (const x of [5, 70]) { p.rect(x + 2, 16, 2, 30, '#303848'); p.rect(x - 1, 19, 8, 1, '#303848'); p.rect(x, 24, 6, 1, '#303848'); p.box(x - 1, 14, 3, 5, '#f8d030', '#303848'); p.box(x + 4, 14, 3, 5, '#f8d030', '#303848'); } for (const [a, b] of [[8, 20], [60, 71]]) for (let x = a; x < b; x++) p.dot(x, 18 + Math.round(Math.sin((x - a) / (b - a) * Math.PI) * 4), '#303848');
      all(p, 47, 53, (x, y) => (y === 47 || y === 52 ? '#282028' : (x + y) % 8 < 4 ? '#f8d030' : '#282028')); for (const [x, y] of [[23, 11], [52, 10], [12, 53], [62, 54]]) if (y > 20) p.stamp(TUFT, { a: '#a8a048', b: '#706828' }, x, y);
    },
    // the S.S. Anne at sea
    4: p => {
      p.fade(0, 0, PW, 34, ['#70b8f0', '#a8e0f8', '#e0f8ff']); p.disc(64, 9, 4, 4, '#fff8c0'); for (const [x, y] of [[14, 10], [4, 18], [62, 21]]) { p.disc(x + 4, y, 5, 2, '#ffffff'); p.disc(x + 6, y - 2, 3, 2, '#ffffff'); } sea(p, 34);
      for (let y = 30; y < 49; y++) { const a = Math.round(17 + Math.max(0, (y - 30) * .5)), b = Math.round(64 - (y - 30) * .35); for (let x = a; x < b; x++) p.dot(x, y, x === a || x === b - 1 || y === 30 ? '#283048' : y < 33 ? '#f8f8f8' : y < 36 ? '#e04038' : '#f0e8d8'); }
      for (let i = 0; i < 6; i++) p.rect(26 + i * 6, 40, 2, 2, '#4878b0'); p.box(23, 20, 35, 11, '#f8f8f8', '#283048'); p.rect(24, 28, 33, 2, '#d0d8e0'); for (let i = 0; i < 6; i++) p.rect(26 + i * 5, 23, 3, 3, '#58a8f0'); p.box(28, 14, 24, 7, '#f8f8f8', '#283048'); for (let i = 0; i < 4; i++) p.rect(31 + i * 5, 16, 3, 2, '#58a8f0');
      for (const x of [31, 42]) { p.box(x, 6, 7, 9, '#e04038', '#283048'); p.rect(x + 1, 7, 5, 2, '#283048'); p.rect(x + 1, 10, 2, 4, '#f88870'); } for (let x = 14; x < 66; x++) if (x * 7 % 5 < 3) p.dot(x, 48 + x % 3, '#e0f8ff'); for (let x = 25; x < 60; x += 2) p.dot(x, 49, '#ffffff');
    },
    // the Pokémon Tower of Lavender Town, by night, among the graves
    5: p => {
      p.fade(0, 0, PW, 44, ['#201040', '#482878', '#8858a8']); for (let i = 0; i < 26; i++) p.dot(p.chance(i, 1) * PW, p.chance(i, 2) * 26, i % 3 ? '#c8b0e8' : '#ffffff'); p.disc(57, 11, 5, 5, '#f0e0ff'); p.disc(55, 10, 1, 1, '#c8b0e0'); p.disc(59, 13, 1, 1, '#c8b0e0');
      all(p, 42, PH, (x, y) => { const c = p.chance(x >> 1, y >> 1); return y === 42 ? '#281838' : c > .85 ? '#8868a0' : c < .15 ? '#583870' : '#705088'; });
      for (let i = 0; i < 5; i++) { const w = 26 - i * 3, x = 40 - w / 2 | 0, y = 37 - i * 7; p.box(x, y, w, 8, i % 2 ? '#a888c8' : '#b89cd4', '#281838'); p.rect(x + 1, y + 1, 3, 6, '#d8c8e8'); p.rect(x - 1, y, w + 2, 1, '#281838'); if (i) for (const q of [-5, 3]) p.rect(40 + q, y + 3, 3, 4, '#f8e070'); }
      for (let j = 0; j < 7; j++) p.rect(33 + j, 8 - j, 14 - 2 * j, 1, j ? '#604090' : '#281838'); p.rect(39, 0, 2, 2, '#281838'); p.box(37, 38, 6, 8, '#100820', '#281838');
      for (let y = 45; y < PH; y++) { const r = 3 + (y - 45) * .35; for (let x = Math.round(40 - r); x < 40 + r; x++) p.dot(x, y, p.chance(x, y) > .85 ? '#b8a0c8' : '#a088b8'); }
      for (const [x, y] of [[17, 41], [53, 41], [3, 42], [68, 42], [22, 50], [50, 50], [8, 51], [64, 51]]) p.stamp(TOMB, K.tomb, x, y);
    },
    // the Safari Zone: dry grass, a water hole, a fence
    6: p => {
      p.fade(0, 0, PW, 22, ['#f8c860', '#f8e098', '#fff0c8']); p.disc(57, 11, 6, 6, '#fff8d8'); for (const [x, w, y] of [[8, 34, 20], [60, 30, 21], [36, 24, 22]]) for (let i = 0; i < 6; i++) p.rect(x - w / 2 + i * 3, y - i, w - i * 6, 1, '#c8a858');
      all(p, 22, PH, (x, y) => { const c = p.chance(x >> 1, y >> 1); return y === 22 ? '#a88838' : c > .88 ? '#f0d880' : c < .1 ? '#b89848' : '#d8b860'; });
      p.disc(42, 38, 18, 6, '#806030'); p.disc(42, 38, 17, 5, '#3088e0'); for (let i = 0; i < 10; i++) p.rect(29 + p.chance(i, 5) * 22, 35 + p.chance(i, 6) * 7, 3, 1, '#a8e0f8');
      p.rect(22, 16, 3, 18, '#704828'); p.rect(24, 17, 1, 16, '#a87040'); p.rect(20, 34, 7, 1, '#704828'); for (const [x, y, rx, ry] of [[22, 13, 13, 4], [29, 9, 9, 3], [15, 9, 8, 3]]) { p.disc(x, y, rx, ry, '#403818'); p.disc(x, y, rx - 1, ry - 1, '#98a838'); p.disc(x - 1, y - 1, rx - 4, Math.max(1, ry - 2), '#d8d870'); }
      p.stamp(TREE, K.dry, 62, 15); p.stamp(TREE, K.dry, 0, 19); p.stamp(ROCK, K.br, 57, 36); for (const [x, y] of [[13, 43], [22, 45], [49, 44], [60, 47], [4, 47], [70, 42], [33, 46]]) p.stamp(TUFT, { a: '#a8b840', b: '#687828' }, x, y);
      for (let x = 0; x < PW; x += 9) { p.box(x, 50, 3, 9, '#c88850', '#40281c'); } for (const y of [52, 55]) { all(p, y, y + 1, x => (x % 9 < 3 ? null : '#c88850')); all(p, y + 1, y + 2, x => (x % 9 < 3 ? null : '#805030')); }
    },
    // the Seafoam Islands: an ice cave with a lake
    7: p => {
      all(p, 0, PH, (x, y) => { const c = p.chance(x >> 2, y >> 2); return y < 32 ? (c > .7 ? '#88d0e8' : c < .25 ? '#4890c0' : '#68b0d8') : c > .8 ? '#f8ffff' : c < .2 ? '#b8e8f8' : '#d8f8ff'; });
      p.disc(40, 46, 22, 7.5, '#285878'); p.disc(40, 46, 21, 6.5, '#3088d8'); for (let i = 0; i < 12; i++) p.rect(23 + p.chance(i, 1) * 30, 41 + p.chance(i, 2) * 10, 4, 1, '#a8e0f8'); p.disc(46, 46, 6, 2, '#f8ffff'); p.rect(41, 48, 10, 1, '#88d0e8');
      for (let i = 0; i < 14; i++) { const x = i * 6 - 1, l = 6 + (p.chance(i, 7) * 14 | 0); for (let j = 0; j < l; j++) { const s = j * 3 / l | 0; p.rect(x + s, j, 6 - 2 * s, 1, '#a8e0f8'); p.dot(x + s, j, '#f8ffff'); p.dot(x + 5 - s, j, '#4890c0'); } }
      for (const [x, y] of [[4, 30], [17, 27], [68, 29], [54, 28], [11, 35], [61, 35]]) p.stamp(CRYSTAL, K.ic, x, y); p.stamp(ROCK, K.snow, 16, 50); p.stamp(ROCK, K.snow, 55, 50);
    },
    // Cinnabar Island: the volcano, the sea, the old mansion
    8: p => {
      p.fade(0, 0, PW, 42, ['#f87858', '#f8a878', '#f8d8a8']); for (const [x, y, r] of [[42, 7, 4], [47, 4, 5], [54, 3, 5]]) { p.disc(x, y, r, r - 1, '#908890'); p.disc(x - 1, y - 1, r - 2, r - 3, '#b8b0b8'); } sea(p, 42);
      for (let y = 12; y < 46; y++) { const r = 5 + (y - 12) * .66 + (p.chance(0, y >> 1, 4) * 2 | 0); for (let x = Math.round(41 - r); x <= 41 + r; x++) { const e = Math.abs(x - 41) > r - 1, c = p.chance(x >> 1, y >> 1); p.dot(x, y, e ? '#301818' : x > 41 + r * .3 ? (c > .8 ? '#603830' : '#502828') : c > .82 ? '#a07060' : c < .12 ? '#603830' : '#805040'); } }
      p.rect(37, 12, 9, 2, '#f8e060'); p.rect(36, 13, 11, 1, '#f89030'); for (const [x0, l, d] of [[38, 16, -.4], [41, 24, .1], [45, 13, .5]]) for (let j = 0; j < l; j++) { const x = Math.round(x0 + j * d + Math.sin(j / 2)); p.rect(x, 14 + j, 2, 1, j % 5 === 4 ? '#f8e060' : '#f86028'); }
      p.disc(40, 46, 29, 4, '#a88848'); p.disc(40, 45, 28, 3, '#f0d898'); for (let x = 12; x < 70; x++) if (x % 3) p.dot(x, 50 + x % 2, '#e0f8ff');
      p.box(18, 35, 13, 10, '#f0e8e0', '#301818'); for (let j = 0; j < 5; j++) p.rect(17 + j, 35 - j, 15 - 2 * j, 1, j ? '#d83830' : '#301818'); p.rect(20, 38, 3, 3, '#58a8f0'); p.rect(26, 38, 3, 6, '#805030');
      for (const x of [54, 60]) { p.rect(x + 1, 37, 1, 8, '#704828'); p.stamp(['.aa.aa.', 'aabbbaa', 'a..b..a'], { a: '#48a848', b: '#287848' }, x - 2, 34); }
    },
    // Victory Road: the last climb, a gate in the rock with torches and a badge over it
    9: p => {
      p.fade(0, 0, PW, 24, ['#f89848', '#f8c878', '#f8e8b0']); for (const [cx, y0, k, a, b] of [[14, 6, 1.1, '#b87850', '#905838'], [66, 4, 1.1, '#b87850', '#905838'], [40, 1, .85, '#c88858', '#a06840']]) for (let y = y0; y < 46; y++) { const r = 1 + (y - y0) / k + (p.chance(cx, y >> 1, 4) * 2 | 0); for (let x = Math.round(cx - r); x <= cx + r; x++) { const c = p.chance(x >> 1, y >> 1); p.dot(x, y, Math.abs(x - cx) > r - 1 ? '#40281c' : x > cx + r * .25 ? b : c > .85 ? '#e0a878' : a); } }
      all(p, 44, PH, (x, y) => { const c = p.chance(x >> 1, y >> 1); return y === 44 ? '#40281c' : c > .88 ? '#e8c898' : c < .1 ? '#a07848' : '#c89868'; }); p.box(26, 20, 28, 26, '#c8b8a8', '#40281c'); p.rect(27, 21, 26, 1, '#f0e8e0'); for (let y = 24; y < 45; y += 5) for (let x = 27; x < 53; x++) p.dot(x, y, '#988878'); p.rect(24, 18, 32, 4, '#40281c'); p.rect(25, 19, 30, 2, '#e8d8c8');
      p.disc(40, 34, 8, 8, '#40281c'); p.rect(32, 34, 17, 12, '#40281c'); p.disc(40, 34, 6, 6, '#180c10'); p.rect(34, 34, 13, 12, '#180c10'); p.stamp(['...k...', '..kak..', 'kkaaakk', '.kaaak.', '.kakak.', 'kk...kk'], { k: '#806000', a: '#ffe050' }, 37, 20);
      for (const x of [20, 57]) { p.rect(x + 1, 37, 2, 10, '#40281c'); p.stamp(['..a.', '.aa.', 'aaba', 'abba', '.bb.', 'kkkk'], { a: '#f86028', b: '#f8e060', k: '#40281c' }, x, 31); }
      for (let y = 46; y < PH; y++) { const r = 7 + (y - 46) * .55; for (let x = Math.round(40 - r); x < 40 + r; x++) p.dot(x, y, (y - 46) % 4 === 3 ? '#807060' : (y - 46) % 4 === 0 ? '#f0e8e0' : '#c8b8a8'); } for (const [x, y] of [[15, 49], [56, 49], [4, 45], [69, 46]]) p.stamp(ROCK, K.br, x, y);
    },
  };
  const url = {}, plain = { 1: '#90d868', 2: '#483860', 3: '#f8d870', 4: '#3088e0', 5: '#482878', 6: '#d8b860', 7: '#88d0e8', 8: '#f8a878', 9: '#b87850' };
  // a wild place, 160 x 120 (where there is nothing to paint on: its colour)
  const wild = loc => { if (url[loc] === undefined) { url[loc] = ''; if (TL.pixels.can()) { const p = TL.pixels(PW, PH); PLACE[loc](p); url[loc] = p.url(); } } return `<rect width="160" height="120" fill="${plain[loc]}"/>${url[loc] ? `<image href="${url[loc]}" width="160" height="120" style="image-rendering:pixelated"/>` : ''}`; };
  return { wild, trainers };
})();
