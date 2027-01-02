/* =====================================================================
   Mountaineering: its table, laid out from the engine's parts (engine/scene.js), the mountain with engine/scene-map.js. Sizes and colours: theme.js.
   ===================================================================== */
const MountaineeringTable = (() => {
  const D = GAME_DATA, E = Climb;
  const { Rivals } = ClimbBots, cls = (...a) => a.filter(Boolean).join(' '), colour = i => D.colours[i][1], dieColour = id => D.dice.find(d => d[0] === id)[1];
  const you = n => n === 'You', what = ([n, f], ends) => t => t.row(ends ? t.token(ends === 'peak' ? '🚩' : ends === 'star' ? '⭐' : 'fall', ends) : [t.token(n ? '+' + n : '–', 'n'), t.token(f ? '😓' : ' ', 'f')], 'does');

  // the fewest turns to the peak alone, on this device: { <mountain>: { turns, before: the best until then, game: whose end it knows } }
  const bests = t => t.keep('best', {}) || {}, ending = v => [v.turns[0], v.last && v.last.n, v.rng].join('-'), alone = v => v.seats === 1;
  const best = t => { const v = t.view, b = bests(t)[v.mountain]; return !b ? null : v.winner !== null && b.game === ending(v) ? b.before : b.turns; };          // the best to beat (null: none yet)
  // ---------------- the main menu ----------------
  const maps = () => E.open().map(m => [m.id, m.name]);
  function choices(t) { const k = t.keep('choices', {}) || {}, has = (list, v, d) => (list.some(([x]) => x === v) ? v : d); return { who: has([['solo'], ['bots'], ['here']], k.who, 'bots'), n: Math.max(2, Math.min(D.players[1], Number(k.n) || 3)), level: Rivals.level(k.level), mountain: has(maps(), k.mountain, maps()[0][0]) }; }
  const put = (t, x) => ({ run: () => t.save('choices', Object.assign({}, choices(t), x)) });
  function custom(t, online) {
    const c = choices(t), n = c.who === 'solo' && !online ? 1 : c.n, here = c.who === 'here' && !online, names = Rivals.names(c.level, n - 1);
    return { players: Array.from({ length: n }, (_, i) => (here ? { kind: 'human', name: 'Player ' + (i + 1) } : i ? { kind: 'bot', level: c.level, name: names[i - 1] } : { kind: 'human', name: 'You' })), options: { mountain: c.mountain } };
  }
  const against = L => TL.campaign.start(L), length = L => (L.to ? MOUNTAINS[0].spaces.findIndex(p => p.camp === L.to) : MOUNTAINS[0].spaces.length - 1);
  function front(t) {
    if (t.v.page === 'campaign') return t.paged(t.campaignPage({ line: 'Be first to the top of each climb to open the next.', done: 'You were first every time. The mountain is yours.', start: l => against(D.campaign[l.index]),
      art: l => t.art('beast', [D.campaign[l.index].who[0]]), note: l => { const L = D.campaign[l.index], n = L.who.length; return `${n} rival${n > 1 ? 's' : ''} · ${L.to ? 'to ' + L.to : 'to the peak'}`; } }), 'campaign');
    if (t.v.page === 'custom') return setUp(t);
    const c = choices(t);
    return t.screen([
      t.library('back'), t.box([t.art('peak', [], 'peak'), t.title(D.title.toUpperCase(), { look: 'logo', note: D.subtitle })], 'scene'), t.text(D.tagline, 'tagline'),
      t.col([
        t.row(MOUNTAINS.map(m => t.button(m.name, m.soon ? { look: 'chip hill', off: true, note: 'Coming soon' } : Object.assign({ look: 'chip hill', on: c.mountain === m.id }, put(t, { mountain: m.id })))), 'hills'),
      ].concat(t.openers({ note: 'Alone, up to 8 climbers, online' }), t.row([t.button('How to play', { open: 'how' }), t.button('Settings', { do: 'settings' }), t.achievements()], 'two')), 'stack'), t.credits(),
    ], { look: 'front', key: 'home', whole: true, grow: 1.4 });
  }
  function setUp(t) {
    const c = choices(t);
    return t.paged([t.head('Custom game'), t.setUp({
      asks: [
        { ask: 'Who do you climb with?', kids: [t.pick(c.who, [['solo', 'Alone'], ['bots', 'The computer'], ['here', 'Pass and Play']], who => put(t, { who })), c.who === 'bots' ? t.levelPick(c.level, level => put(t, { level })) : null],
          note: c.who === 'solo' && bests(t)[c.mountain] ? `Your best: **${bests(t)[c.mountain].turns} turns**` : null },
        c.who === 'solo' ? null : { ask: 'How many climbers?', kids: t.pick(c.n, Array.from({ length: D.players[1] - 1 }, (_, i) => [i + 2, String(i + 2)]), n => put(t, { n })) },
      ],
      play: custom(t), word: 'Climb', online: true,
    })], 'custom');
  }

  // ---------------- the mountain ----------------
  // (until the die lies still, nobody has moved)
  const landed = (t, L) => !L || L.what !== 'climb' || t.rolled('climb-' + L.n);
  const place = (t, i) => { const v = t.view, L = v.last; return L && L.seat === i && !landed(t, L) ? L.from : E.at(v, i); };
  function mountain(t) {
    const v = t.view, m = E.map(v), here = {}, now = v.last && !landed(t, v.last) ? v.last.seat : v.turn; for (let i = 0; i < v.seats; i++) { const p = place(t, i); (here[p] = here[p] || []).push(i); }
    const lie = (i, p) => { const all = here[p], k = all.indexOf(i), n = all.length; return n < 2 ? [0, 0] : [Math.cos(k / n * 2 * Math.PI) * .42, Math.sin(k / n * 2 * Math.PI) * .42]; };
    return t.map([
      t.art('slope'), m.slice(1).map((p, i) => t.way(m[i].at, p.at, 'route')),
      m.map((p, i) => t.space(p.at, { size: p.camp || i === E.top(v) ? .8 : .56, fill: D.zones[p.zone].colour, look: cls(p.camp ? 'camp' : '', p.star && i < E.top(v) ? 'star' : '', i > E.top(v) ? 'beyond' : ''), kids: i === E.top(v) ? [t.label('🚩', { look: 'mark' }), t.label(p.camp, { y: 36, look: 'camp-name' })] : p.camp ? [t.label(i > E.top(v) && i === m.length - 1 ? '🏔️' : p.star && i < E.top(v) ? '⭐' : '⛺', { look: 'mark' }), t.label(p.camp, { y: 34, look: 'camp-name' })] : null })),
      Array.from({ length: v.seats }, (_, i) => { const p = place(t, i); return t.counter(m[p].at, { colour: colour(i), text: String(i + 1), shift: lie(i, p), piece: 'climber-' + D.colours[i][0].toLowerCase() + '#1', key: 'climber-' + i, look: i === now ? 'turn' : '' }); }),
    ], { hex: 'square', unit: 34, look: 'mountain' });
  }

  // ---------------- the weather: the die that was pulled out, what it means here, and what the last roll brought ----------------
  function told(t) {
    const L = t.view.last; if (!L || !landed(t, L)) return ' '; const n = t.names[L.seat], y = you(n), camp = E.map(t.view)[L.what === 'climb' ? L.fell || 0 : L.to].camp;
    if (L.what === 'retreat') return L.from === L.to ? `${n} ${y ? 'stay' : 'stays'} at ${camp}` : `${n} ${y ? 'go' : 'goes'} back to ${camp}`;
    return L.fell !== undefined ? `Exhausted! ${n} ${y ? 'fall' : 'falls'} back to ${camp}` : `${n} rolled ${L.value}: ${L.spaces ? '+' + L.spaces : 'no way up'}${L.tired ? ', and tired' : ''}${starred(t.view, L) ? ' ⭐ Checkpoint!' : ''}`;
  }
  // what a roll would end the turn with: the peak, a checkpoint reached just in time, or a fall (null: the climb goes on)
  const ends = (v, pos, tired, [n, f]) => { const to = Math.min(pos + n, E.top(v)); return to === E.top(v) ? 'peak' : !(f && tired) ? null : E.map(v)[to].star ? 'star' : 'down'; };
  const worn = t => { const v = t.view, L = v.last; return L && L.what === 'climb' && (v.winner !== null || !landed(t, L)) ? (L.fatigue || 0) - L.tired > 0 : v.fatigue > 0; };          // was the climber tired before this roll?
  const starred = (v, L) => L.what === 'climb' && L.fell === undefined && L.to < E.top(v) && E.back(v, L.to, true) > E.back(v, L.from, true);          // a new checkpoint: from here nobody falls below it
  function weather(t) {
    const v = t.view, L = v.last, flying = !landed(t, L), over = v.winner !== null && !flying, mine = !over && !flying && t.can('climb'), pos = E.at(v, v.turn);
    const show = flying || over ? { seat: L.seat, die: L.die, pos: L.from } : { seat: v.turn, die: v.die, pos }, w = E.weather(v, show.pos, show.die), n = L && L.what === 'climb' ? L.n : 0;
    // (each die has a key of its own, so the one you fling is the one that lands)
    const next = flying || over ? null : t.die(Object.assign({ key: 'die-' + ((L ? L.n : 0) + 1), solid: true, sides: 6, value: null, colour: dieColour(v.die), ink: v.die === 'yellow' ? '#2a2005' : '#fff', look: 'next' }, mine ? { tap: 'climb', fling: true } : {}));
    const was = n ? t.die({ key: 'die-' + n, solid: true, sides: 6, value: L.value, colour: dieColour(L.die), ink: L.die === 'yellow' ? '#2a2005' : '#fff', look: 'was', rolls: { id: 'climb-' + n, from: t.mine.includes(L.seat) ? undefined : 'top', quick: v.seats >= D.crowd && !t.mine.includes(L.seat) } }) : null;
    return t.box([
      t.row([t.box(was, 'slot'), t.col([t.text(`${w.icon} **${w.name}**`, 'name'), t.text(E.zone(v, show.pos).name, 'zone')], 'sky'), t.box(next, 'slot')], 'dice'),
      t.grid(w.rolls.map((r, i) => { const e = ends(v, show.pos, worn(t), r); return t.box([t.token(String(i + 1), 'pip'), what(r, e)(t)], cls('roll', e ? 'e-' + e : '', !flying && !over ? '' : L.value === i + 1 && !flying ? 'on' : '')); }), 'rolls'),
      t.text(told(t), 'told'),
      over ? t.row(D.campaign[v.camp] ? t.onward(D.campaign, v.camp, { won: v.winner === t.me, go: against }).buttons : [t.button('Play again', { look: 'go', go: custom(t) }), t.button('Main menu', { do: 'home' })], 'acts')
        : t.row([t.button('Climb', { look: 'go', tap: 'climb' }), t.button(E.map(v)[pos].camp ? 'Stay at camp' : 'Back to camp', Object.assign({ note: E.map(v)[E.back(v, pos)].camp }, mine && !v.steps ? { off: true } : { tap: 'retreat' }))], cls('acts', mine ? '' : 'wait')),
    ], 'weather');
  }
  function screen(t) {
    const v = t.view, who = v.last && !landed(t, v.last) ? v.last.seat : v.turn, tired = worn(t), down = E.map(v)[E.back(v, place(t, who), true)].camp;
    return t.screen([
      t.bar([t.menuButton('menu'), t.title(v.winner !== null && landed(t, v.last) ? E.goal(v) ? E.goal(v) + '!' : 'The summit!' : alone(v) ? `Turn ${v.turns[0] + (v.winner === null && !(v.last && v.last.fell !== undefined && !landed(t, v.last)) ? 1 : 0)}${best(t) ? ' · best ' + best(t) : ''}` : you(t.names[who]) ? 'Your turn' : t.names[who], { look: 'say', note: tired ? `😓 Once more: fall to ${down}` : 'Rested' }), t.box(null, 'gap')]),
      t.box([mountain(t), weather(t)], 'halves'),
      v.seats > 1 ? t.row(t.names.slice(0, v.seats).map((n, i) => t.row([t.token(String(i + 1), { look: 'dot', style: { '--c': colour(i) } }), t.face(i, 'who-is'), t.text(n, 'who')], Object.assign({ look: cls('seat', i === who ? 'turn' : '') }, t.opponent(i) ? { open: 'rival', arg: i } : {}))), cls('seats', v.seats >= D.crowd ? 'many' : '')) : null,
    ], { look: 'play' });
  }

  // ---------------- the pop-ups ----------------
  const how = t => {
    const W = D.zones.rainforest.weather, die = (id, v) => t.chit(v === undefined ? '' : v, { shape: 'die', c: dieColour(id), ink: id === 'yellow' ? '#2a2005' : '#fff' }), up = n => t.chit('+' + n, { shape: 'pill', c: '#ffd76a' });
    return t.howTo({ goal: 'Be the first to reach the peak.', steps: [
      { pic: D.dice.map(([id]) => t.bunch([die(id)], `${W[id].icon} ${W[id].name}`)), title: 'See the weather', text: 'One of three dice is pulled out blind. Its colour is the weather where you stand.' },
      { pic: [die('green', 4), '→', up(W.green.rolls[3][0]), 'or', die('green', 1), '→', t.bunch([up(W.green.rolls[0][0]), '😓'])], title: 'Climb', text: 'Roll it. It says how far up you go, and whether you get tired.' },
      { pic: [t.bunch([die('red')], 'climb on?'), 'or', t.bunch(['⛺'], 'stay')], title: 'Go on, or stop', text: 'You see the next die first. Stop, and you go back to the last camp you passed.' },
      { pic: ['😓', '😓', '→', t.bunch(['⭐'], 'last checkpoint')], title: 'Tired twice: you fall', text: 'Back to the last camp with a star, and your turn is over.' },
    ], more: `- **The weather**: at the start of your turn one of three dice is pulled out blind: green, yellow or red. Where you stand, each one is another kind of weather.
- **Climb**: roll it. The weather says how many spaces you go up, and whether you get tired.
- **Then** the next die is pulled out. Climb again, or go back to the last camp you passed and end your turn. In a camp you simply stay there.
- **Tired twice** in one turn: you fall back to the last checkpoint, a camp with a star, and your turn ends. You move first, so that move may still bring you to a checkpoint.
- **Every turn** starts in a camp, rested.
- **In the campaign** the first climbs end at a camp on the way: whoever reaches its flag first wins.
# The weather
` + Object.values(D.zones).map(z => `## ${z.name}\n` + D.dice.map(([id]) => `- **${z.weather[id].name}** (${id}): ` + z.weather[id].rolls.map(([n, f], i) => `${i + 1}: ${[n ? '+' + n : '', f ? 'tired' : ''].filter(Boolean).join(' ')}`).join(', ')).join('\n')).join('\n') });
  };
  const sheets = { how: t => ({ kids: [how(t), t.button('Got it', { look: 'go', close: true })] }) };
  const menu = t => t.menu([t.button('How to play', { open: 'how' }), t.button('New game', { do: 'again', confirm: 'Tap again to leave this game' }), 'settings', 'engine', t.button('Main menu', { do: 'home' }), t.button('Back to the mountain', { look: 'go', close: true })]);

  // a mountain at dawn above the clouds, with a flag on it and a rope of climbers
  const peak = () => `<svg viewBox="0 0 620 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="mtSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17335e"/><stop offset=".6" stop-color="#e98a5b"/><stop offset="1" stop-color="#ffd98f"/></linearGradient><linearGradient id="mtRock" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b7391"/><stop offset="1" stop-color="#22334d"/></linearGradient></defs>
    <rect width="620" height="330" fill="url(#mtSky)"/><circle cx="478" cy="190" r="40" fill="#fff0bd"/><path d="M-10 330L110 190L200 260L270 210L360 330ZM330 330L470 200L560 250L640 190V330Z" fill="#48628a" opacity=".75"/>
    <path d="M70 330L318 104L560 330Z" fill="url(#mtRock)"/><path d="M318 104L230 184L262 178L284 198L312 174L340 204L362 178L404 184Z" fill="#fff"/><path d="M318 104V72" stroke="#3a2413" stroke-width="4"/><path d="M320 72L350 80L320 90Z" fill="#cf3b34"/>
    <path d="M160 300Q210 262 236 250T286 206" fill="none" stroke="#f4c52e" stroke-width="3" stroke-dasharray="7 6"/>${[[168, 294, '#e8503f'], [226, 254, '#3f82e8'], [280, 210, '#f4c52e']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><circle cy="-21" r="6" fill="#f2c19a"/><path d="M-7 0L-5 -14H5L7 0Z" fill="${c}"/><path d="M8 2L12 -18" stroke="#3a2413" stroke-width="2.5"/></g>`).join('')}
    <g fill="#fff" opacity=".85"><ellipse cx="90" cy="318" rx="130" ry="24"/><ellipse cx="330" cy="330" rx="180" ry="22"/><ellipse cx="560" cy="316" rx="120" ry="24"/></g></svg>`;

  // a rival's head: one drawing (data.js, people); mood: how it goes for them
  function beast(name, mood = '') {
    const p = D.people[name] || D.people.Nap, k = p.kind, O = '#0e2036', L = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`, hat = `<path d="M22 32Q24 6 50 6Q76 6 78 32Z" fill="${p.hat}"/><path d="M18 30Q50 22 82 30V39Q50 31 18 39Z" fill="#fff"/><circle cx="50" cy="6" r="6" fill="#fff"/>`;
    const back = { marmot: `<circle cx="17" cy="42" r="9" fill="${p.fur}"/><circle cx="83" cy="42" r="9" fill="${p.fur}"/>`, goat: `<path d="M20 50L2 44L8 58ZM80 50L98 44L92 58Z" fill="${p.fur}"/><path d="M28 24Q18 8 6 8Q12 22 20 34ZM72 24Q82 8 94 8Q88 22 80 34Z" fill="#8d7f6a"/>`, leopard: `<path d="M16 48L10 20L34 32ZM84 48L90 20L66 32Z" fill="${p.fur}"/>`,
      dog: `<path d="M18 36Q2 44 6 74Q18 76 22 58ZM82 36Q98 44 94 74Q82 76 78 58Z" fill="#8a4a1f"/>`, ibex: `<path d="M30 24Q16 -2 -2 16Q12 14 20 34ZM70 24Q84 -2 102 16Q88 14 80 34Z" fill="#6b4f35"/><path d="M20 52L4 50L12 62ZM80 52L96 50L88 62Z" fill="${p.fur}"/>`, penguin: '', yeti: `<path d="M26 20L16 2L38 12ZM74 20L84 2L62 12Z" fill="#9fb4cc"/><path d="M14 40L2 50L14 56L4 68L18 72M86 40L98 50L86 56L96 68L82 72" fill="${p.fur}"/>` }[k];
    const face = { marmot: '<ellipse cx="50" cy="68" rx="20" ry="15" fill="#e9cfa8"/><rect x="44" y="76" width="12" height="11" fill="#fff"/>', goat: '<ellipse cx="50" cy="70" rx="16" ry="18" fill="#fff8ea"/><path d="M42 90L50 104L58 90Z" fill="#fff8ea"/>', leopard: '<ellipse cx="50" cy="70" rx="17" ry="13" fill="#fff"/>', dog: '<ellipse cx="50" cy="72" rx="22" ry="17" fill="#fff4e4"/>', ibex: '<ellipse cx="50" cy="71" rx="17" ry="17" fill="#e5cfae"/>',
      penguin: '<path d="M22 58Q24 40 40 42Q50 46 60 42Q76 40 78 58Q76 90 50 92Q24 90 22 58Z" fill="#fff"/>', yeti: '<path d="M26 54Q28 36 50 42Q72 36 74 54Q74 88 50 88Q26 88 26 54Z" fill="#a9c8ea"/>' }[k];
    const spots = k === 'leopard' ? `<g fill="#8d99a8" stroke="none"><circle cx="24" cy="60" r="4"/><circle cx="76" cy="60" r="4"/><circle cx="30" cy="74" r="3.5"/><circle cx="70" cy="74" r="3.5"/></g>` : '', nose = k === 'penguin' ? '<path d="M40 60H60L50 72Z" fill="#f4a52e"/>' : `<ellipse cx="50" cy="62" rx="7" ry="5" fill="${O}"/>`, y = k === 'penguin' ? 79 : 75, up = mood === 'worried' ? -2 : 0;
    const mouth = { happy: `<path d="M38 ${y - 3}Q50 ${y + 14} 62 ${y - 3}Z" fill="#8a2a30"/>`, smug: `<path d="M40 ${y}Q54 ${y + 6} 62 ${y - 5}" fill="none"/>`, worried: `<path d="M39 ${y + 4}Q45 ${y - 4} 50 ${y + 1}T61 ${y + 1}" fill="none"/>` }[mood] || `<path d="M41 ${y}Q50 ${y + 6} 59 ${y}" fill="none"/>`;
    const eyes = mood === 'smug' ? `<path d="M29 50H43M57 50H71" fill="none"/>` : '', brows = mood === 'worried' ? '<path d="M28 43L40 39M72 43L60 39" fill="none"/>' : '', dots = mood === 'smug' ? `<circle cx="38" cy="53" r="3.5"/><circle cx="66" cy="53" r="3.5"/>` : `<circle cx="36" cy="${51 + up}" r="5"/><circle cx="64" cy="${51 + up}" r="5"/>`;
    return `<svg viewBox="0 0 100 106" aria-hidden="true"><g ${L}>${back}<path d="M16 52Q16 20 50 20T84 52Q84 92 50 92T16 52Z" fill="${p.fur}"/>${face}${spots}${p.hat ? hat : ''}${nose}${mouth}${eyes}${brows}</g><g fill="${O}">${dots}</g></svg>`;
  }

  // the mountain itself, behind the way up (in the map's own sizes)
  const slope = () => '<path d="M118 -46Q30 60 -112 392H348Q206 60 118 -46Z" fill="#33506f"/><path d="M118 -46Q206 60 348 392H150Z" fill="#263f5c"/><path d="M118 -46Q84 -8 44 58L74 50L96 72L122 52L148 72L168 50L192 58Q152 -8 118 -46Z" fill="#dbe9f5" opacity=".9"/>';

  return {
    versus: { now: true, start: t => custom(t, true) }, vars: { page: 'home' },          // (Play online: a friend takes one of the other places)
    css: typeof MountaineeringTheme === 'string' ? MountaineeringTheme : '', art: { peak, slope, beast }, front, screen, sheets, menu, motion: { ms: 650 },
    rivals: { art: (t, who) => t.art('beast', [who.name, who.mood]), moods: true },          // (an animal's face, which shows how they feel)
    camera: { places: { home: { x: 0, y: 0 }, campaign: { x: 1, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page : null) },
    // once the die lies still: the steps up, the wind of a red die, a fall (felt too), a new checkpoint, the flag at the top
    cue(t) {
      const v = t.view, L = v.last; if (!L || L.what !== 'climb' || !landed(t, L)) return null; const far = !t.mine.includes(L.seat), fell = L.fell !== undefined, n = Math.min(6, L.spaces);
      return { key: 'climbed-' + L.n, fx: fell && !far ? ['shake'] : [], ms: 0, run: t => {
        if (t.v.heard === L.n) return; t.v.heard = L.n; for (let i = 0; i < n; i++) t.sound('step', { after: i * 110, far }); if (L.tired) t.sound('wind', { far, after: 60 });
        const end = 120 + n * 110; if (fell) t.sound('rope', { after: end, far }); else if (v.winner !== null) t.sound('plant', { after: end, far }); else if (starred(v, L)) t.sound('zip', { after: end, far });
      } };
    },
    cover: () => false,          // (nothing here is secret)
    won(t) { const v = t.view; return v.winner === null || (t.rolled && !landed(t, v.last)) ? null : { key: 'over', lost: !t.mine.includes(v.winner), words: D.campaign[v.camp] && you(t.names[v.winner]) ? `You beat ${TL.campaign.said(D.campaign[v.camp].name)}!` : you(t.names[v.winner]) ? 'You made it!' : t.names[v.winner] + ' made it!', note: `${E.goal(v) || 'The summit'} in ${v.turns[v.winner]} ${v.turns[v.winner] === 1 ? 'turn' : 'turns'}${!alone(v) || !best(t) ? '' : v.turns[0] < best(t) ? ': a new best!' : ` · your best is ${best(t)}`}` }; },
    drawn(t) { const v = t.view, b = bests(t); if (t.front || !v || !alone(v) || v.winner === null || !t.mine.includes(0)) return; const old = b[v.mountain], game = ending(v); if (old && old.game === game) return; t.save('best', Object.assign({}, b, { [v.mountain]: { turns: Math.min(v.turns[0], old ? old.turns : Infinity), before: old ? old.turns : null, game } })); },
    settings: [], resets: [{ id: 'campaign', note: 'The rivals you beat' }, { id: 'game' }, { id: 'choices', note: 'The mountain, and the players of a custom game', keys: ['look-choices'] }, { id: 'best', label: 'Your best climb', note: 'The fewest turns to the peak alone', keys: ['look-best'] }],
  };
})();
