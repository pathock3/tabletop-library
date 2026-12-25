/* Triathlon: its screens. The main menu, laying out a randomized race, training, the race, the results, the end, How to play and the menu. */
const TriathlonUI = (HOST) => {
  const D = GAME_DATA, R = D.rules, E = Engine, L = D.legs, $ = HOST.app(); let ME = 0;
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = { get(k, d) { try { const v = localStorage.getItem(HOST.ns + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(HOST.ns + k, JSON.stringify(v)); } catch (e) { /* no storage */ } } };
  const fromLibrary = () => { let came = /[?&]from=library\b/.test(location.search); try { if (came) sessionStorage.setItem('tabletop-library-from', '1'); else { const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}; if (nav.type === 'navigate') sessionStorage.removeItem('tabletop-library-from'); else came = sessionStorage.getItem('tabletop-library-from') === '1'; } } catch (e) { /* no storage */ } return /^https?:$/.test(location.protocol) && came; };
  const LIB = fromLibrary() ? '<a class="libback" href="../../index.html">‹ Library</a>' : '';
  const buildStamp = () => { const m = document.querySelector('meta[name=build]'), b = m ? m.content : ''; return b === '__BUILD__' ? 'local file' : b; };
  const ui = { screen: 'menu', g: null, sheet: null, aim: null, swapping: false, order: [], quit: false, tip: null, settings: E.cleanSettings(store.get('settings', {})) };
  const was = {};          // where each racer stood at the last drawing, so they glide from there

  // ---------------- drawings: a racer in each leg, in their own colour, facing right ----------------
  const skin = ['#f2c19a', '#8a5a3c', '#fbe0c8', '#b97f5a'];
  function racer(leg, i, cap) {
    const c = D.colors[i], s = skin[i], st = `stroke="#06263c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"`, limb = (d, col, w) => `<path d="${d}" fill="none" stroke="#06263c" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const head = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="${s}" ${st}/><path d="M${x - 9} ${y - 1}a9 9 0 0 1 18 0Z" fill="${cap ? '#dfff00' : c}" ${st}/>${cap ? `<path d="M${x + 7} ${y - 1}h8" ${st} stroke="#dfff00"/>` : ''}`;
    const body = [
      limb('M14 44L38 42', c, 9) + limb('M38 42Q46 16 62 30', s, 5) + head(54, 40) + `<path d="M2 50q8 -7 16 0t16 0t16 0t16 0t12 0v14H2Z" fill="#5cc4f0" stroke="#fff" stroke-width="2.5"/>`,
      `<circle cx="18" cy="50" r="12" fill="none" ${st} stroke-width="4"/><circle cx="60" cy="50" r="12" fill="none" ${st} stroke-width="4"/><path d="M18 50L32 34H54L38 50ZM54 34L60 50M54 34L52 27h7" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>` + limb('M30 30L42 38L38 50', s, 5) + limb('M30 28L46 18', c, 9) + limb('M46 19L56 28', s, 4.5) + head(53, 11),
      limb('M36 38L26 48L14 46', s, 5.5) + limb('M36 38L48 46L44 59', s, 5.5) + limb('M40 22L28 30L22 22', s, 4.5) + limb('M36 37L42 21', c, 10) + limb('M43 23L52 31L60 24', s, 4.5) + head(47, 10),
    ][leg];
    return `<svg viewBox="0 0 80 66" aria-hidden="true">${body}</svg>`;
  }
  const medal = n => ['🥇', '🥈', '🥉'][n - 1] || n + 'th';

  // ---------------- cards ----------------
  function cardHTML(uid, o = {}) {
    const c = E.card(uid), leg = o.leg, worth = o.worth, big = leg !== undefined;
    const row = `<div class="legs">${L.map((l, i) => `<div class="${i === leg ? 'on' : ''}" style="--c:${l.color}"><small>${l.name}</small><b>${c.dist[i]}</b></div>`).join('')}</div>`;
    return `<button class="card t${c.speed ? 's' : c.tier} ${o.cls || ''}" ${o.act ? `data-act="${o.act}" data-i="${o.i === undefined ? '' : o.i}" data-c="${esc(uid)}"` : 'disabled'} aria-label="${esc(c.name)}">
      <div class="band"><b>${esc(c.name)}</b><small>${c.speed ? 'Speed' : 'Tier ' + c.tier}</small></div>
      ${big ? `<div class="big" style="--c:${L[leg].color}"><b>${worth}</b><small>${L[leg].name}</small></div>` : ''}${row}
      <div class="txt">${esc(c.text || '')}</div>${/^x-/.test(c.id) ? '<div class="stand">STAND-IN</div>' : ''}</button>`;
  }

  // ---------------- the main menu ----------------
  const scene = () => `<svg class="scene" viewBox="0 0 800 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
      <linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#123f7a"/><stop offset=".45" stop-color="#f0566a"/><stop offset=".75" stop-color="#ffb347"/><stop offset="1" stop-color="#ffe08a"/></linearGradient>
      <linearGradient id="tsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#36b4e8"/><stop offset="1" stop-color="#0b5f96"/></linearGradient></defs>
      <rect width="800" height="620" fill="url(#tsky)"/><g transform="translate(400 262)"><g fill="#fff3b0" opacity=".22">${Array.from({ length: 12 }, (_, i) => `<path d="M0 0L-26 -420L26 -420Z" transform="rotate(${i * 30 - 165})"/>`).join('')}</g><circle r="84" fill="#fff3b0"/></g>
      <path d="M0 262L120 170L210 240L330 140L450 250L560 180L680 250L800 190V330H0Z" fill="#5a2f6e"/><path d="M0 290L160 226L300 282L470 220L640 284L800 236V340H0Z" fill="#3d2456"/>
      <path d="M0 300H800V420H0Z" fill="url(#tsea)"/><g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"><path d="M20 330q14 -9 28 0t28 0t28 0M300 322q14 -9 28 0t28 0M560 336q14 -9 28 0t28 0t28 0M120 396q14 -9 28 0t28 0M640 392q14 -9 28 0t28 0"/></g>
      <path d="M0 410Q400 384 800 410V520H0Z" fill="#3b4350"/><path d="M0 462Q400 436 800 462" fill="none" stroke="#ffe600" stroke-width="6" stroke-dasharray="44 30"/>
      <path d="M0 512Q400 488 800 512V620H0Z" fill="#d8374a"/><g fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="4"><path d="M0 548Q400 524 800 548M0 590Q400 566 800 590"/></g></svg>
      <div class="hero h0">${racer(0, 2)}</div><div class="hero h1">${racer(1, 0)}</div><div class="hero h2">${racer(2, 1)}</div>`;
  const chips = (key, list) => `<div class="chips">${list.map(([v, t]) => `<button class="chip ${ui.settings[key] === v ? 'on' : ''}" data-act="set" data-k="${key}" data-v="${v}">${t}</button>`).join('')}</div>`;
  function menuHTML() {
    const S = ui.settings, cont = HOST.canContinue();
    return `<div class="screen menu">${LIB}<div class="poster">${scene()}<h1 class="logo">TRIATHLON</h1><div class="tagline">Train, Race, Score!</div></div>
      <div class="options"><div class="opt"><small>Rivals</small>${chips('bots', [[1, '1'], [2, '2'], [3, '3']])}</div><div class="opt"><small>Level</small>${chips('level', [['easy', 'Easy'], ['normal', 'Medium'], ['hard', 'Hard']])}</div>
        <div class="opt"><small>Races</small>${chips('races', [1, 2, 3, 4, 5, 6, 7].map(n => [n, n]))}</div><div class="opt"><small>Circuit</small>${chips('circuit', [['set', 'Set races'], ['random', 'Randomized']])}</div>
        <div class="opt"><small>Decks</small>${chips('start', Object.keys(D.starts).map(k => [k, D.starts[k].name]))}</div><p class="note">${esc(D.starts[S.start].note)}.</p>
        ${HOST.playable ? `${cont ? '<button class="btn go" data-act="resume">Continue</button>' : ''}<button class="btn ${cont ? '' : 'go'}" data-act="start">${cont && ui.quit ? 'Tap again to start a new game' : 'Start racing'}</button>` : '<div class="soon"><b>Missing its cards</b>Triathlon is built and waiting. The cards are coming soon.</div>'}
        <div class="two"><button class="btn" data-act="sheet" data-s="how">How to play</button><button class="btn" data-act="settings">Settings</button></div>
        <button class="teach ${S.teach ? 'on' : ''}" data-act="teach">Teach me how to play: ${S.teach ? 'on' : 'off'}</button>
        <div class="credit">A game by Emily &amp; Patrick Blim-Hockberger · ${esc(buildStamp())}</div></div></div>`;
  }

  // ---------------- the table ----------------
  const bar = (t, sub) => `<div class="bar"><button class="menubtn" data-act="sheet" data-s="menu" aria-label="Menu">☰</button><div class="where"><b>${t}</b><small>${sub}</small></div></div>`;
  const distText = c => c.dist.map((d, i) => L[i].icon + ' ' + d).join('  ');
  const raceNo = g => `Race ${g.race + 1} of ${g.cfg.races}`;
  function courseHTML(g) {
    const c = E.course(g), cap = E.cap(g), aim = ui.aim ? E.targets(g, g.players[ME]) : [];
    return `<div class="course"><div class="ground">${L.map((l, i) => `<div class="leg g${i}"><b>${l.name}</b><span>${c.dist[i]}</span></div>`).join('')}</div>
      <div class="lanes">${g.players.map((p, i) => {
        const at = p.done ? 1 : (p.leg + p.dist / c.dist[p.leg]) / L.length, l = p.last, note = p.done ? medal(p.done) + ' Finished' : l && !l.rest ? `${l.cards.map(x => esc(E.card(x).name)).join(', ')} +${l.moved}` : l ? 'Rested' : '';
        const more = l && !p.done ? l.notes.filter(n => !n.startsWith('rested')).join(' · ') : '';
        return `<${aim.includes(i) ? `button data-act="aim" data-i="${i}"` : 'div'} class="lane ${i === ME ? 'me' : ''} ${aim.includes(i) ? 'aim' : ''} ${g.turn === i && g.phase === 'race' ? 'turn' : ''}">
          <span class="who"><i style="background:${D.colors[i]}"></i>${esc(p.name)}${p.slow ? ' · half speed' : ''}${p.out ? ' · out of cards' : ''}</span>
          <span class="racer" data-at="${at}" data-p="${i}">${racer(Math.min(p.leg, 2), i, cap === i)}</span>
          <span class="did"><b>${note}</b>${esc(more)}</span></${aim.includes(i) ? 'button' : 'div'}>`; }).join('')}</div></div>`;
  }
  const pips = (n, of, cls) => `<span class="pips">${Array.from({ length: Math.max(n, of) }, (_, i) => `<i class="${cls} ${i < n ? '' : 'off'}"></i>`).join('')}</span>`;
  function raceHTML(g) {
    const p = g.players[ME], c = E.course(g), mine = g.turn === ME && g.phase === 'race', left = p.done ? 0 : c.dist[p.leg] - p.dist, buy = mine && !p.choice && E.canBuy(g, p);
    const tray = `<div class="tray"><button class="tok sp ${buy ? 'hot' : ''}" data-act="buy" ${buy ? '' : 'disabled'}><b>Speed ${p.speed}</b>${pips(Math.min(p.speed, 6), R.speedCost, 'y')}<small>${buy ? 'Tap for a speed card' : R.speedCost + ' for a speed card'}</small></button>
        <button class="tok ft ${p.fatigue >= R.fatiguePer ? 'warn' : ''}" data-act="rest" ${mine && !p.choice ? '' : 'disabled'}><b>Fatigue ${p.fatigue}</b>${pips(Math.min(p.fatigue, 9), R.fatiguePer, 'k')}<small>Tap to rest: −${R.restRemoves}</small></button>
        ${p.held.map(u => `<button class="held" data-act="play" data-c="${u}" ${mine && !p.choice ? '' : 'disabled'}><b>${esc(E.card(u).name)}</b><small>+${p.done ? 0 : E.worth(g, p, u)} ${esc(E.card(u).text || '')}</small></button>`).join('')}
        <div class="tok dk"><b>${p.left}</b><small>cards left</small></div></div>`;
    let say, hand;
    if (p.choice) { say = 'Keep one speed card'; hand = p.choice.map((u, i) => cardHTML(u, { act: 'keepspeed', i, leg: p.leg, worth: E.worth(g, p, u) })).join(''); }
    else if (p.done) { say = `You finished ${medal(p.done)}`; hand = ''; }
    else {
      say = ui.aim ? 'Tap the racer to switch places with' : mine ? `<b style="color:${L[p.leg].color}">${L[p.leg].name}</b> ${left} to go` : `${esc(g.players[g.turn].name)} is racing`;
      hand = p.hand.map((u, i) => cardHTML(u, { act: mine ? 'play' : null, i, leg: p.leg, worth: E.worth(g, p, u), cls: ui.aim === u ? 'aimed' : '' })).join('') || (mine ? `<div class="empty">No cards to draw.${p.left ? ' Rest to shake off fatigue.' : ''}</div>` : '');
    }
    const n = Math.max(3, (p.choice || p.hand).length);
    return `<div class="screen race">${bar(`${c.name} <em>×${c.mult}</em>`, raceNo(g))}${courseHTML(g)}${tray}<div class="say">${say}</div><div class="hand" style="--n:${n}">${hand}</div></div>`;
  }
  function courseCardsHTML(g) {
    const o = g.offer, my = g.turn === ME, can = my && E.canSwap(g);
    return `<div class="screen">${bar('Lay out the race', raceNo(g))}<div class="say">${!my ? esc(g.players[g.turn].name) + ' is laying out the race' : ui.swapping ? 'Tap the card to replace' : ui.order.length < 3 ? `Tap a card for the <b style="color:${L[ui.order.length].color}">${L[ui.order.length].name}</b>` : ''}</div>
      <div class="slots">${L.map((l, k) => `<div class="slot g${k}"><b>${l.name}</b>${ui.order[k] === undefined ? '<span>?</span>' : `<span>${E.raceCard(g, o.cards[ui.order[k]]).mult * R.base[k]}</span>`}<small>card × ${R.base[k]}</small></div>`).join('')}</div>
      <div class="hand" style="--n:3">${o.cards.map((i, k) => `<button class="card mult" data-act="mult" data-i="${k}" ${my && (ui.swapping || !ui.order.includes(k)) ? '' : 'disabled'}><b>×${E.raceCard(g, i).mult}</b></button>`).join('')}</div>
      ${can && !ui.order.length ? `<button class="btn" data-act="swapcourse">${ui.swapping ? 'Keep all three' : 'All alike: replace one'}</button>` : ''}</div>`;
  }
  function trainHTML(g) {
    const p = g.players[ME], next = E.course(g), sub = `${next.key === 'random' ? 'Next race' : next.name}  ${distText(next)}`;
    if (p.ready) return `<div class="screen">${bar('Ready!', sub)}<div class="say">Waiting for the others to finish training</div></div>`;
    if (p.offer) return `<div class="screen">${bar('Training', sub)}<div class="steps">${R.trainTiers.map((t, k) => `<span class="t${t} ${k === p.tier ? 'on' : k < p.tier ? 'did' : ''}">Tier ${t}</span>`).join('')}</div><div class="say">Keep one</div><div class="hand" style="--n:3">${p.offer.map((u, i) => cardHTML(u, { act: 'keep', i })).join('')}</div></div>`;
    return `<div class="screen">${bar('Your race deck', sub)}<div class="say">${p.size} cards in the deck. Tap a card to stash it or bring it back.</div>
      <div class="deck" id="scroll">${p.pool.map(u => cardHTML(u, { act: 'stash', cls: p.stash.includes(u) ? 'stashed' : '' })).join('')}</div><button class="btn go" data-act="ready">To the start line!</button></div>`;
  }
  function tableHTML(g, order, final) {
    return `<div class="board">${order.map((i, k) => { const p = g.players[i]; return `<div class="r ${i === ME ? 'me' : ''}"><em>${medal(final ? k + 1 : p.place)}</em><span class="pic">${racer(2, i, E.cap(g) === i)}</span><b>${esc(p.name)}</b>${final ? '' : `<span>+${p.won}</span>`}<strong>${p.points}</strong></div>`; }).join('')}</div>`;
  }
  function resultsHTML(g) {
    const by = g.players.map((_, i) => i).sort((a, b) => g.players[a].place - g.players[b].place), p = g.players[ME], c = E.course(g);
    return `<div class="screen">${bar(`${c.name} results`, `${raceNo(g)} · points ×${c.mult}`)}${tableHTML(g, by)}
      ${E.isLast(g) ? '' : `<div class="say">${esc(g.players[E.cap(g)].name)} ${E.cap(g) === ME && p.name === 'You' ? 'wear' : 'wears'} the Leader's Cap in the next race.</div>`}
      <button class="btn go" data-act="next" ${p.ready ? 'disabled' : ''}>${p.ready ? 'Waiting for the others' : E.isLast(g) ? 'Final standings' : 'Next race'}</button></div>`;
  }
  function overHTML(g) {
    const o = E.standings(g), w = g.winners[0];
    return `<div class="screen">${bar('Final standings', `${g.cfg.races} ${g.cfg.races === 1 ? 'race' : 'races'}`)}<div class="podium">${[1, 0, 2].filter(k => o[k] !== undefined).map(k => `<div class="p${k}"><div class="pic">${racer(2, o[k], k === 0)}</div><div class="block"><b>${k + 1}</b>${esc(g.players[o[k]].name)}</div></div>`).join('')}</div>
      <h2 class="won">${w === ME ? 'You win the circuit!' : esc(g.players[w].name) + ' wins the circuit'}</h2>${tableHTML(g, o, true)}<div class="two"><button class="btn go" data-act="again">Play again</button><button class="btn" data-act="home">Menu</button></div></div>`;
  }
  const how = () => `<h3>How to play</h3><p>Swim, then bike, then run. Finish first. The most points after every race of the circuit wins.</p><ul>
      <li><b>Your turn:</b> you draw ${R.draw} cards. Tap one to play it. It moves you by its number for the leg you are on. The other cards are discarded and shuffled back in when your deck runs out. Played cards are gone for the race.</li>
      <li><b>Legs:</b> finish one before you start the next. Distance left over is lost.</li>
      <li><b>Speed:</b> tap ${R.speedCost} speed tokens to draw ${R.speedOffer} speed cards and keep one. Play it on any turn instead of a deck card.</li>
      <li><b>Fatigue:</b> every ${R.fatiguePer} tokens, you draw one card fewer. Tap your fatigue to rest: lose ${R.restRemoves} instead of playing a card.</li>
      <li><b>End of a race:</b> when all but one have finished, or nobody has a card left to play. Then whoever got furthest places higher.</li>
      <li><b>Points:</b> last place gets ${R.lastPlacePoints}, second to last 2, and so on, times the race's number (${Object.values(D.races).map(r => r.name + ' ×' + r.mult).join(', ')}). The points leader wears the neon Leader's Cap.</li>
      <li><b>Training:</b> keep one of ${R.trainOffer} cards from each of tiers ${R.trainTiers[0]} to ${R.trainTiers[R.trainTiers.length - 1]}, then stash any cards you don't want in your race deck.</li>
      <li><b>Turn order:</b> random in the first race; after that, last in the standings goes first.</li>
      <li><b>Randomized circuits:</b> a Sprint first. Then whoever came last draws three race cards and picks a leg for each: the card times ${R.base.join(', ')}. All three short or all three long: they may replace one. Points: the three cards added up, divided by ${D.randomScorePer} and rounded.</li>
      <li><b>Between races</b> speed, fatigue and speed cards are cleared.</li></ul>`;
  function sheetHTML() {
    if (!ui.sheet) return '';
    const body = ui.sheet === 'how' ? how() + '<button class="btn go" data-act="close">Got it</button>'
      : `<h3>Menu</h3><button class="btn" data-act="sheet" data-s="how">How to play</button><button class="btn" data-act="settings">Settings</button><button class="btn" data-act="newgame">${ui.quit ? 'Tap again to leave this circuit' : 'New game'}</button>${TL.menu.html('btn')}<button class="btn" data-act="home">Main menu</button>${LIB ? '<a class="btn" href="../../index.html">‹ Library</a>' : ''}<button class="btn go" data-act="close">Back to the race</button>`;
    return `<div class="shade" data-act="shade"><div class="sheet">${body}</div></div>`;
  }

  // ---------------- first-time tips: once per device, when something comes up ----------------
  const TIPS = {
    first: ['Your turn', 'Tap a card to play it. The big number is how far it takes you on this leg.', (g, p) => g.phase === 'race' && p.hand.length > 0],
    speed: ['Speed', `You have ${R.speedCost} speed tokens. Tap them to draw ${R.speedOffer} speed cards and keep one.`, (g, p) => g.phase === 'race' && E.canBuy(g, p)],
    fatigue: ['Fatigue', `With ${R.fatiguePer} fatigue you draw one card fewer. Tap your fatigue to rest instead of playing.`, (g, p) => g.phase === 'race' && p.fatigue >= R.fatiguePer],
    train: ['Training', 'Keep one card of each tier. They stay in your deck for the whole circuit.', (g, p) => g.phase === 'train' && !!p.offer],
    deck: ['Your race deck', 'A small deck brings your best cards back sooner, but you need enough cards to finish.', (g, p) => g.phase === 'train' && !p.offer && !p.ready],
  };
  function tipHTML(g) {
    if (!ui.settings.teach || ui.sheet) return ''; const seen = store.get('tips', {}), p = g.players[ME];
    if (!ui.tip || !TIPS[ui.tip][2](g, p)) ui.tip = Object.keys(TIPS).find(k => !seen[k] && TIPS[k][2](g, p)) || null;
    return ui.tip ? `<button class="tip" data-act="tip"><b>${TIPS[ui.tip][0]}</b>${TIPS[ui.tip][1]}<small>Tap to close</small></button>` : '';
  }

  function render() {
    const g = ui.g, sc = $.querySelector('#scroll'), top = sc ? sc.scrollTop : 0;
    $.innerHTML = (ui.screen === 'menu' ? menuHTML() : ({ course: courseCardsHTML, train: trainHTML, race: raceHTML, results: resultsHTML, over: overHTML })[g.phase](g) + tipHTML(g)) + sheetHTML();
    const n = $.querySelector('#scroll'); if (n) n.scrollTop = top;
    // the racers glide from where they stood
    const list = [...$.querySelectorAll('.racer')], put = (el, v) => el.style.setProperty('--at', v);
    for (const el of list) { const k = el.dataset.p; put(el, was.race === g.race && was[k] !== undefined ? was[k] : 0); }
    if (list.length) { list[0].getBoundingClientRect(); was.race = g.race; for (const el of list) { el.classList.add('go'); put(el, el.dataset.at); was[el.dataset.p] = el.dataset.at; } }
  }

  // ---------------- taps ----------------
  const act = a => { const r = HOST.act(a); ui.aim = null; render(); return r; };
  const play = (uid, target) => { const g = ui.g, p = g.players[ME], type = p.held.includes(uid) ? 'speed' : 'play';
    if (target === undefined && E.needsTarget(g, p, uid)) { const t = E.targets(g, p); if (t.length > 1) { ui.aim = ui.aim === uid ? null : uid; return render(); } target = t[0]; }
    act(target === undefined ? { type, card: uid } : { type, card: uid, target }); };
  const H = {
    set(d) { ui.settings[d.k] = /^\d+$/.test(d.v) ? +d.v : d.v; ui.settings = E.cleanSettings(ui.settings); store.set('settings', ui.settings); render(); },
    teach() { ui.settings.teach = !ui.settings.teach; store.set('settings', ui.settings); if (ui.settings.teach) store.set('tips', {}); render(); },
    resume() { HOST.resume(); }, again() { HOST.start(ui.settings); },
    start() { if (!HOST.playable) return; if (HOST.canContinue() && !ui.quit) { ui.quit = true; return render(); } ui.quit = false; HOST.start(ui.settings); },
    newgame() { if (!ui.quit) { ui.quit = true; return render(); } ui.quit = false; ui.sheet = null; HOST.start(ui.settings); },
    home() { ui.sheet = null; HOST.home(); }, sheet(d) { ui.sheet = d.s; render(); }, close() { ui.sheet = null; render(); }, shade() { H.close(); },
    settings() { HOST.settings(); }, engine(d) { ui.sheet = null; render(); HOST.engineMenu(d.item); },
    tip() { const s = store.get('tips', {}); s[ui.tip] = 1; store.set('tips', s); ui.tip = null; render(); },
    play(d) { play(d.c); }, aim(d) { play(ui.aim, +d.i); }, buy() { act({ type: 'buy' }); }, keepspeed(d) { act({ type: 'keepSpeed', i: +d.i }); }, rest() { act({ type: 'rest' }); },
    keep(d) { act({ type: 'keep', i: +d.i }); }, stash(d) { act({ type: 'stash', card: d.c }); }, ready() { act({ type: 'ready' }); }, next() { act({ type: 'next' }); },
    swapcourse() { ui.swapping = !ui.swapping; render(); },
    mult(d) { if (ui.swapping) { ui.swapping = false; return act({ type: 'swapCourse', i: +d.i }); } ui.order.push(+d.i); if (ui.order.length === 2) ui.order.push([0, 1, 2].find(k => !ui.order.includes(k))); if (ui.order.length === 3) { const order = ui.order; ui.order = []; return act({ type: 'course', order }); } render(); },
  };
  $.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; const k = el.dataset.act; if (k === 'shade' && e.target !== el) return; if (!['newgame', 'start', 'sheet'].includes(k)) ui.quit = false; if (H[k]) H[k](el.dataset); });
  return {
    ui, render,
    setGame(g, fresh, me) { ME = me; ui.g = g; ui.screen = 'game'; if (fresh) { ui.aim = null; ui.order = []; ui.swapping = false; ui.sheet = null; ui.quit = false; } },
    front() { ui.screen = 'menu'; ui.g = null; ui.sheet = null; ui.quit = false; render(); },
  };
};
