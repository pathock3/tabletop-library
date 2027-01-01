/* =====================================================================
   Mountaineering: its table, laid out from the engine's parts (engine/scene.js), the mountain with engine/scene-map.js. Sizes and colours: theme.js.
   ===================================================================== */
const MountaineeringTable = (() => {
  const D = GAME_DATA, E = Climb;
  const { Rivals } = ClimbBots, LEVELS = () => Rivals.levels.map(l => [l.id, l.name]), cls = (...a) => a.filter(Boolean).join(' '), colour = i => D.colours[i][1], dieColour = id => D.dice.find(d => d[0] === id)[1];
  const you = n => n === 'You', what = ([n, f], ends) => t => t.row(ends ? t.token(ends === 'peak' ? '🚩' : ends === 'star' ? '⭐' : 'fall', ends) : [t.token(n ? '+' + n : '–', 'n'), t.token(f ? '😓' : ' ', 'f')], 'does');

  // the fewest turns to the peak alone, on this device: { <mountain>: { turns, before: the best until then, game: whose end it knows } }
  const bests = t => t.keep('best', {}) || {}, ending = v => [v.turns[0], v.last && v.last.n, v.rng].join('-'), alone = v => v.seats === 1;
  const best = t => { const v = t.view, b = bests(t)[v.mountain]; return !b ? null : v.winner !== null && b.game === ending(v) ? b.before : b.turns; };          // the best to beat (null: none yet)
  // ---------------- the main menu ----------------
  const maps = () => E.open().map(m => [m.id, m.name]);
  function choices(t) { const k = t.keep('choices', {}) || {}, has = (list, v, d) => (list.some(([x]) => x === v) ? v : d); return { who: has([['solo'], ['bots'], ['here']], k.who, 'bots'), n: Math.max(2, Math.min(D.players[1], Number(k.n) || 3)), level: Rivals.level(k.level), mountain: has(maps(), k.mountain, maps()[0][0]) }; }
  function start(t, online) {
    const c = choices(t), n = c.who === 'solo' && !online ? 1 : c.n, here = c.who === 'here' && !online;
    return { players: Array.from({ length: n }, (_, i) => (here ? { kind: 'human', name: 'Player ' + (i + 1) } : i ? { kind: 'bot', level: c.level, name: D.names[i - 1] } : { kind: 'human', name: 'You' })), options: { mountain: c.mountain } };
  }
  function front(t) {
    const c = choices(t), kept = t.savedGame(), going = !!kept && !kept.over, put = x => ({ run: () => t.save('choices', Object.assign({}, c, x)) }), again = going ? 'Tap again for a new game' : undefined;
    return t.screen([
      t.library('back'), t.box([t.art('peak', [], 'peak'), t.title(D.title.toUpperCase(), { look: 'logo', note: D.subtitle })], 'scene'), t.text(D.tagline, 'tagline'),
      t.col([
        t.row(MOUNTAINS.map(m => t.button(m.name, m.soon ? { look: 'chip hill', off: true, note: 'Coming soon' } : Object.assign({ look: 'chip hill', on: c.mountain === m.id }, put({ mountain: m.id })))), 'hills'),
        t.choice(c.who, [['solo', 'Alone'], ['bots', 'Computers'], ['here', 'One iPad']], who => put({ who })),
        c.who === 'solo' ? (bests(t)[c.mountain] ? t.text(`Your best: **${bests(t)[c.mountain].turns} turns**`, 'best') : null) : t.stepper(c.n + ' climbers', Object.assign({ off: c.n <= 2 }, put({ n: c.n - 1 })), Object.assign({ off: c.n >= D.players[1] }, put({ n: c.n + 1 }))),
        c.who === 'bots' ? t.choice(c.level, LEVELS(), level => put({ level })) : null,
        going ? t.button('Continue', { look: 'go big', do: 'continue' }) : null,
        t.button('Climb', { look: 'big' + (going ? '' : ' go'), go: start(t), confirm: again }), t.button('Play online', { look: 'big', do: 'versus', confirm: again }),
        t.row([t.button('How to play', { open: 'how' }), t.button('Settings', { do: 'settings' }), t.achievements()], 'two'),
      ], 'stack'), t.credits(),
    ], { look: 'front', whole: true, grow: 1.4 });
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
      m.map((p, i) => t.space(p.at, { size: p.camp || i === m.length - 1 ? .8 : .56, fill: D.zones[p.zone].colour, look: cls(p.camp ? 'camp' : '', p.star ? 'star' : ''), kids: i === m.length - 1 ? [t.label('🚩', { look: 'mark' }), t.label(p.camp, { y: 36, look: 'camp-name' })] : p.camp ? [t.label(p.star ? '⭐' : '⛺', { look: 'mark' }), t.label(p.camp, { y: 34, look: 'camp-name' })] : null })),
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
      over ? t.row([t.button('Play again', { look: 'go', do: 'again' }), t.button('Main menu', { do: 'home' })], 'acts')
        : t.row([t.button('Climb', { look: 'go', tap: 'climb' }), t.button(E.map(v)[pos].camp ? 'Stay at camp' : 'Back to camp', Object.assign({ note: E.map(v)[E.back(v, pos)].camp }, mine && !v.steps ? { off: true } : { tap: 'retreat' }))], cls('acts', mine ? '' : 'wait')),
    ], 'weather');
  }
  function screen(t) {
    const v = t.view, who = v.last && !landed(t, v.last) ? v.last.seat : v.turn, tired = worn(t), down = E.map(v)[E.back(v, place(t, who), true)].camp;
    return t.screen([
      t.bar([t.menuButton('menu'), t.title(v.winner !== null && landed(t, v.last) ? 'The summit!' : alone(v) ? `Turn ${v.turns[0] + (v.winner === null && !(v.last && v.last.fell !== undefined && !landed(t, v.last)) ? 1 : 0)}${best(t) ? ' · best ' + best(t) : ''}` : you(t.names[who]) ? 'Your turn' : t.names[who], { look: 'say', note: tired ? `😓 Once more: fall to ${down}` : 'Rested' }), t.box(null, 'gap')]),
      t.box([mountain(t), weather(t)], 'halves'),
      v.seats > 1 ? t.row(t.names.slice(0, v.seats).map((n, i) => t.row([t.token(String(i + 1), { look: 'dot', style: { '--c': colour(i) } }), t.text(n, 'who')], Object.assign({ look: cls('seat', i === who ? 'turn' : '') }, t.opponent(i) ? { open: 'rival', arg: i } : {}))), cls('seats', v.seats >= D.crowd ? 'many' : '')) : null,
    ], { look: 'play' });
  }

  // ---------------- the pop-ups ----------------
  const how = `# How to play Mountaineering
Be the first to reach the peak.
- **The weather**: at the start of your turn one of three dice is pulled out blind: green, yellow or red. Where you stand, each one is another kind of weather.
- **Climb**: roll it. The weather says how many spaces you go up, and whether you get tired.
- **Then** the next die is pulled out. Climb again, or go back to the last camp you passed and end your turn. In a camp you simply stay there.
- **Tired twice** in one turn: you fall back to the last checkpoint, a camp with a star, and your turn ends. You move first, so that move may still bring you to a checkpoint.
- **Every turn** starts in a camp, rested.
# The weather
` + Object.values(D.zones).map(z => `## ${z.name}\n` + D.dice.map(([id]) => `- **${z.weather[id].name}** (${id}): ` + z.weather[id].rolls.map(([n, f], i) => `${i + 1}: ${[n ? '+' + n : '', f ? 'tired' : ''].filter(Boolean).join(' ')}`).join(', ')).join('\n')).join('\n');
  const sheets = { how: t => ({ kids: [t.page(how), t.button('Got it', { look: 'go', close: true })] }) };
  const menu = t => t.menu([t.button('How to play', { open: 'how' }), t.button('New game', { do: 'again', confirm: 'Tap again to leave this game' }), 'settings', 'engine', t.button('Main menu', { do: 'home' }), t.button('Back to the mountain', { look: 'go', close: true })]);

  // a mountain at dawn above the clouds, with a flag on it and a rope of climbers
  const peak = () => `<svg viewBox="0 0 620 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="mtSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17335e"/><stop offset=".6" stop-color="#e98a5b"/><stop offset="1" stop-color="#ffd98f"/></linearGradient><linearGradient id="mtRock" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b7391"/><stop offset="1" stop-color="#22334d"/></linearGradient></defs>
    <rect width="620" height="330" fill="url(#mtSky)"/><circle cx="478" cy="190" r="40" fill="#fff0bd"/><path d="M-10 330L110 190L200 260L270 210L360 330ZM330 330L470 200L560 250L640 190V330Z" fill="#48628a" opacity=".75"/>
    <path d="M70 330L318 104L560 330Z" fill="url(#mtRock)"/><path d="M318 104L230 184L262 178L284 198L312 174L340 204L362 178L404 184Z" fill="#fff"/><path d="M318 104V72" stroke="#3a2413" stroke-width="4"/><path d="M320 72L350 80L320 90Z" fill="#cf3b34"/>
    <path d="M160 300Q210 262 236 250T286 206" fill="none" stroke="#f4c52e" stroke-width="3" stroke-dasharray="7 6"/>${[[168, 294, '#e8503f'], [226, 254, '#3f82e8'], [280, 210, '#f4c52e']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><circle cy="-21" r="6" fill="#f2c19a"/><path d="M-7 0L-5 -14H5L7 0Z" fill="${c}"/><path d="M8 2L12 -18" stroke="#3a2413" stroke-width="2.5"/></g>`).join('')}
    <g fill="#fff" opacity=".85"><ellipse cx="90" cy="318" rx="130" ry="24"/><ellipse cx="330" cy="330" rx="180" ry="22"/><ellipse cx="560" cy="316" rx="120" ry="24"/></g></svg>`;

  // the mountain itself, behind the way up (in the map's own sizes)
  const slope = () => '<path d="M118 -46Q30 60 -112 392H348Q206 60 118 -46Z" fill="#33506f"/><path d="M118 -46Q206 60 348 392H150Z" fill="#263f5c"/><path d="M118 -46Q84 -8 44 58L74 50L96 72L122 52L148 72L168 50L192 58Q152 -8 118 -46Z" fill="#dbe9f5" opacity=".9"/>';

  return {
    versus: { now: true, start: t => start(t, true) },          // (Play online: a friend takes one of the other places)
    css: typeof MountaineeringTheme === 'string' ? MountaineeringTheme : '', art: { peak, slope }, front, screen, sheets, menu, motion: { ms: 650 },
    // once the die lies still: the steps up, the wind of a red die, a fall (felt too), a new checkpoint, the flag at the top
    cue(t) {
      const v = t.view, L = v.last; if (!L || L.what !== 'climb' || !landed(t, L)) return null; const far = !t.mine.includes(L.seat), fell = L.fell !== undefined, n = Math.min(6, L.spaces);
      return { key: 'climbed-' + L.n, fx: fell && !far ? ['shake'] : [], ms: 0, run: t => {
        if (t.v.heard === L.n) return; t.v.heard = L.n; for (let i = 0; i < n; i++) t.sound('step', { after: i * 110, far }); if (L.tired) t.sound('wind', { far, after: 60 });
        const end = 120 + n * 110; if (fell) t.sound('rope', { after: end, far }); else if (v.winner !== null) t.sound('plant', { after: end, far }); else if (starred(v, L)) t.sound('zip', { after: end, far });
      } };
    },
    cover: () => false,          // (nothing here is secret)
    won(t) { const v = t.view; return v.winner === null || (t.rolled && !landed(t, v.last)) ? null : { key: 'over', lost: !t.mine.includes(v.winner), words: you(t.names[v.winner]) ? 'You made it!' : t.names[v.winner] + ' made it!', note: `The summit in ${v.turns[v.winner]} ${v.turns[v.winner] === 1 ? 'turn' : 'turns'}${!alone(v) || !best(t) ? '' : v.turns[0] < best(t) ? ': a new best!' : ` · your best is ${best(t)}`}` }; },
    drawn(t) { const v = t.view, b = bests(t); if (t.front || !v || !alone(v) || v.winner === null || !t.mine.includes(0)) return; const old = b[v.mountain], game = ending(v); if (old && old.game === game) return; t.save('best', Object.assign({}, b, { [v.mountain]: { turns: Math.min(v.turns[0], old ? old.turns : Infinity), before: old ? old.turns : null, game } })); },
    settings: [], resets: [{ id: 'game' }, { id: 'choices', note: 'The players and mountain on the main menu', keys: ['look-choices'] }, { id: 'best', label: 'Your best climb', note: 'The fewest turns to the peak alone', keys: ['look-best'] }],
  };
})();
