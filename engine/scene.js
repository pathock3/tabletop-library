/* =====================================================================
   TL SCENE: the engine's table in a layout of the game's own (SPEC 3.5; how to: spec/table-layouts.md).
   A game says WHICH parts stand WHERE, as plain data; the engine draws them, makes the legal moves touchable, keeps what a
   player has picked, opens and closes the pop-ups, and moves the pieces. A game never writes HTML, listens for a touch or
   keeps a screen of its own. tabletop.js uses this file whenever a game has `table`:

     game.table = {
       css                   the theme: sizes, colours and fonts for the engine's parts (their classes are t-<part> and the looks)
       defs: '<svg …>'       gradients and patterns the theme or the drawings fill with by name (url(#…)): kept once on the page. Never put them in a screen: the main menu's going away would take them from the table (Safari)
       art: { name: (...args) => '<svg…>' }     drawings the parts can show
       pictures: { back: '<svg …>' }            drawings the theme puts on many things at once, such as the back of every card: each is there as var(--pic-<name>), a background; it is drawn once, and no name in it meets another
       pieces: { <component id>: (piece, t) => part }   how a piece in a zone looks (piece: { id, n, copy, zone, index, …what the zone says })
       zones(view, t)        for a game whose rules do not keep their pieces in the engine's zones yet: { name: { items: [id or { id, … }] } }
       ui(move, t)           the ui hint of a legal move that has none (tabletop.js lists them)
       moves(t)              extra moves for the screen: one that takes the pieces a player picks (ui.select), say
       screen(t)             the table: a part (or a list of them)
       front(t)              the main menu; t.saved, t.savedGame(), and buttons with go: { players, options } or do: 'continue'
       sheets: { name(t, arg) -> { title, kids, look, stay } }        pop-ups, opened by a part's `open: 'name'` (live: true, what happens by itself goes on behind it;
                             a part with `open: 'name', over: true` opens it on top of the one that is there, and closing it brings that one back; swipe(t, 1 or -1): a finger that goes left or right over it;
                             by: key, it stands under the part with that key, or above it, with an arrow to it, and that part stays lit)
       menu: { look, back, rows(t), undo(t), home(t) }     the menu is the engine's, the same in every game (menuSheet, spec/menu.md); all of this may be left out. The game says which of its looks
                             the rows have (look) and Back to the game (back; 'go'), and its theme gives .t-menu-sheet its colours; its own rows: [{ text, open | run | set }], never a row the engine has; undo: its own Undo rows, when
                             it takes moves back itself; home: what more goes with Main menu ({ at, also }, or { run })
       after(t, move, before)      something to do after a move made here (open a pop-up)
       roll: { ms, sound, when(move, before) }      a move that rolls: for ms the dice (t.die with sides) tumble through other faces and
                             nothing can be touched (t.rolling; t.before: the view until this move); then landed. throws: solid dice are thrown across the table (scene-dice.js)
       landed(t, move, before)     after a move made here, once its dice lie still
       cover(t, seat)        people who take turns at one screen: the table itself shows whose turn it is (t.covering: { name, seat }, until something with do: 'ready' is touched);
                             false: no need to this time
       pauseBefore(mv, seat, t)      true: this move of a computer player waits until t.hold(false) (a finished turn that stays on the table until a tap)
       waits(t)              true while there is something the player has to look at first (a castle turned over, a fight that ended): the computer players go on by themselves once it is false again.
                             In a game with waits they also wait while a pop-up is open (not behind a live one)
       fresh(t, before, on)  the game changed from elsewhere (a computer player, Undo, online, a reload): forget what the screen was in the middle of (before: the view until now,
                             or null for another game; on: true when it went on, by somebody's move, false for Undo or a save)
       carry                 [[name, old name], …]: what this device kept for the game before it was on the engine (saves.js, TL.saves.carry)
       toast: ms             how long a note (t.toast) stays: 1500
       place(t)              which of its screens the table shows, as a name ('dig', 'reveal'): a note goes with the screen it was said on, however long it had left
       errors                what to say when a move is refused: { code: 'words' } or a function
       vars                  the screen's own values to start with (t.v), afresh for every new game
       back: '#9a5f18'       the colour of the win and of every other moment that fills the screen (t.full), where the one found on the table does not suit
       won(t)                somebody won: { key, words: 'You win!', note, lost, small }: the engine's party, and the game's own end screen once it is over (scene-win.js). t.cheered: this game's win has had its party, which said the words already
       cue(t)                what happens by itself at this moment: { key, fx: [effects], sound, ms, then what a part would do (move, do, set, run) }.
                             It starts when key changes and is called off when it changes again: a celebration, then the next row; or
                             the computer's next move, when the screen plays it at its own pace (move: () => …, asked as the wait starts;
                             only where t.drives: this device, or the host's online). It waits while a pop-up is open or dice roll. A list of them: each with its own key and
                             its own time (two people who each watch something at their own end of the table). frontCue(t): the same on the main menu (a picture that plays there)
       goalsIn: 'the Hall of Fame'      the achievements have their place inside the game's own screens: no button on the main menu and no row in the menu. What stands there opens the same list: do: 'menu:achievements', over: true (over: the pop-up it stands in is still there afterwards)
       tip(t)                first-time tips: what could be told now, most important first: [{ key, title, text, … }]. The first one this device has not
                             seen opens as a pop-up (sheets.tip(t, tip) draws it; without it: title, text, Got it). The rows 'tips' and 'again' of
                             Settings are then the engine's. tipKey: the name they are kept under ('tips'; with a * each has its own).
                             tipNote: 'Tap to close', or (t, tip) => parts, with a button that has do: 'seen'   as a note above the table instead (t.tip: the key of the one on show) (.t-tip), there while it is true and until it is tapped
       motion                how pieces move when they change place: { ms (a number, or t => ms), enter: 'right' | 'fade' } (engine/motion.js); true for the usual.
                             from(piece, zone): the key of the part a new piece flies in from (its deck); only(piece, t): which ones may move; easing; above: 5, their z-index while they do; glow: true, a new one lights up as it lands
       sizes(t)              sizes for the whole theme, worked out from t.W and t.H: { '--u': 1.2 }
       stamp(move, t)        what every move made at this screen carries besides: { now: t.clock() }, the time of the touch
       pause(t, on)          a game with a clock: on when nobody can see the table (the main menu, Settings, a sheet that returns stops: true, the page
                             hidden), off when it is back
       camera: { places, at(t), moves }      the game's screens as places on one table (camera.js; moves as there, a function is also handed t): what lies in the part with key 'view' pans, dives or zooms from one to the next.
                             at(t) may also be { key: place }: several views, each with its own camera (two seats side by side). above: true: the front screen is the table seen from above (camera.js, places with a name)
       rush: false | { mine, theirs, speed, when(t), keeps(key), also, moves, alone }      what a touch does to what moves, in every game (the rule and why: spec/taps.md): on nothing it makes it go faster, on something that acts whatever still moves (parts that come in, fly or glide, marks, the camera, dice, numbers that count) is there at
                             once, what goes on by itself (cue) goes on, and the touch still does what it was on. A touch on nothing, with nothing left that moves, brings a computer player's next move, one for each
                             touch, when nobody at this screen has something to do. Dice end where they lie and are seen first. Not for a cue with waits: true (something to be read, or with a way of its own to
                             skip it), nor on the main menu's own pictures. false, or when(t) false: not here, not now (a race by the clock; two people who each watch something at one screen). keeps: marks that stay.
                             also: a selector of the theme's own animations that end too (they play on otherwise). moves: any touch brings on a cue that is a move, and all of them, until somebody has something to do.
                             alone: a touch on nothing that skipped something is not handed to `nothing`. t.rushed: this touch skipped or sped up something (so don't tell somebody who only did that what they should have touched)
                             mine, theirs: 'skip' | 'faster' | (thing, t) => either one      what a touch does to what moves, while somebody at this screen has something to do, and during another player's turn.
                             Left out: as in spec/taps.md. 'skip': it is there at once. 'faster': nothing is left out, it only goes `speed` times as fast (2), and the computer player thinks as much quicker, until that turn is
                             over (mine: until all lies still). A function decides for each thing, '' as left out: { kind, key }: 'fly' (a part or a piece on its way; key: the piece, or the part's key), 'mark', 'count', 'cue',
                             'move' (what a computer player does next), 'film', 'camera', 'dice' (these two: from the next one on). least: ms on a cue, and botLeast of the game: no touch makes it shorter than that.
                             t.fast: is it going faster now
       hints: true           (or what their names on the device begin with: 'look-') t.hints(): are the prompts above the table wanted (Settings' row 'hints': Auto, until one game is finished; On; Off)
       stage: { w, h }       a table of one fixed size, whatever the screen: t.stage(kids) is scaled to fit it (--s, the scale, is there for the theme)
       tick: { every, run(t, secs) }      a game that runs by the clock: called every `every` ms with the seconds gone by, while the table is on show with no pop-up over it (only
                             where t.drives; all: true: on every device, for a clock everybody sees, and a pop-up doesn't stop it while others play: its run asks t.drives before it
                             makes a move). t.live(t => part) is a part drawn again at every tick without the rest of the table: a sand timer (nothing in it can be touched)
       nothing(t)            a touch on nothing at all (never while a tipNote is on show: beside it, only what has a touch of its own answers)
       drag: { hold: true }  a piece that is dragged stays under the finger where it was taken
             glide: true      let go, it slides to its new place (or back) from under the finger, not from where it lay (with `motion`)
             ghost(t, piece) => part      what is under the finger, when it is not simply the piece; lift(t, piece): it was picked up (show where it may go); the target under it is t-over;
             drop(t, piece, move or null, target)      it was let go: false when that move is not to be made (yet)
       drawn(t)              after every drawing (to remember something on the device)
       versus: { names, now, start(t, names) }   Play online, each on their own device: the game to start ({ players, options }, as go), from the main menu
                             (do: 'versus'). names: it shows the players' names; now: it has several seats to hand out (table.js, versus)
       settings, resets, tips, sounds, endSounds, autoMoves, split, frontMove     as in tabletop.js, "A table of the game's own"
                             frontMove: { on: a key }: the main menu and the table both show that part (a map): a game opened from the menu, and the way back to it,
                             is the camera coming closer to it, or drawing back (camera.js, near). t.comes: it is on its way; draw that part as the other screen has it
     }
   t, handed to all of them: { view, me, seats, names, mine, own, active, over, v (the screen's values), just (the move just made
   here, for this one drawing), W, H, ending } and
     t.can(target)  t.picks(id)  t.armed(node key)          what may be touched, what is picked, what waits for its second tap
     t.open(name, arg)  t.close()  t.toast(text)  t.play(move)  t.redraw()
     t.unpick()  nothing is picked any more      t.copy(text)  onto the clipboard
     t.mark(keys, look, ms, value)  parts and pieces that have a look for a while (a tile that goes up in smoke); t.marked(key) -> { look, value } or null
     t.safe  { top, bottom }: what a tablet's status bar and home bar take off the table, in px
     t.at(key)  where a part or a piece stood when the table was last drawn: { x, y, w, h }, its middle and its size
     t.film(name, …)  a short film above the table, t.filming, t.into: going into a little screen, t.doors: through a double door into a room (scene-film.js)
     t.fromPile(name, …)  t.lent(name)  a small pile on the table whose cards fly out, lie side by side, big, and fly back into it (scene-pile.js)
     t.room({ … })  a room painted in pixels that fills the screen, with things in it to touch (scene-room.js)
     t.tell()  every number that is counting up (t.count) is there at once      t.hold(on)  the next computer player waits for a tap      t.hurry()  it plays its turn out at once
     t.urge()  this touch was on a part, but there was nothing to do with it (a space of the board while the rival plays): as a touch on nothing (rush)
     t.keep(name, fallback)  t.save(name, value)            something this game remembers on the device
     t.measure(key, inside)  t.ruler(look)  t.flicked(key)   sizes that follow from the page itself, and drawings that flick (scene-measure.js)
     t.rolled(id)            has the die with rolls: { id } landed? (scene-dice.js)
     t.tips.on()  t.tips.set(on)                            first-time tips
     t.piece(piece, zone)  a piece drawn as in a zone, anywhere     t.fx(list)  effects now: 'shake', { kind: 'confetti', n, ms, colours }, { kind: 'fireworks', n: how many, ms: over how long, colours } (both: high: true, above everything), { kind: 'wave', each, times },
                           { kind: 'hop', of: pieces, size, ms, delays }, { kind: 'no', of: pieces } (it shakes its head), { kind: 'shake', zone, by, ms }, { kind: 'light', of }
                           (it lights up), { kind: 'keys', of, keys, ms, delay, ease } (your own keyframes, or (at, me) => keyframes), { kind: 'say', text, who, face, pic, colour, clear } (somebody at the table says something: say.js), { kind: 'fly', from: key, to: piece, look, style, ms } (something with that look flies from one part to another), { kind: 'rise', of: piece or key, text: '−30', look, ms, delay } (a number that rises out of it and is gone: damage, points).
                           Asked for while a move is made (after, landed), they start once its new pieces are drawn. hop with appear: true: it comes out of nothing
     t.menuButton({ … })  the way into the menu, the same in every game: the bars and the word Menu, at the top left (menubutton.js, spec/menu.md). A theme gives it three colours on .t-root: --menu-fill, --menu-ink, --menu-line. Another button with only a sign on it, in the same corner: look 't-corner', the same size     t.library(look)  ‹ Library, for the main menu only: a game's own menu goes to its main menu
     t.achievements(look, { inline, loose, words })   Achievements, the main menu's button after How to play and Settings, on a line of its own unless inline (beside them, but on a phone) or loose (achievements.js); words: a part to say it with
     t.levels()  the campaign's levels (game.campaign) as they stand: [{ id, name, blurb, index, state: 'locked' | 'open' | 'beaten', next: true for the first one still to beat }], on the main menu and at the end
     t.ladder({ start: l => ({ players, … }), art: l => part, note: l => words, confirm, look })   those levels as buttons, one under another, each with its picture, name, blurb and note; a locked one can't be started.
                           look 'tiles': side by side instead. A theme colours them: .t-level, .next (the one to beat), .done, .locked     t.pips()  how many are beaten, as dots
     A main menu with a campaign of opponents (TL.campaign.ladder), its pages in t.v.page ('home', 'campaign', 'custom'):
     t.openers({ note, look, gold, own })   Continue (with whom), Campaign (with its dots) and Custom game, in this order; gold: the look of the first one
     t.campaignPage({ start, art, note, high, streaks })   the campaign's page: ‹ Back and the ladder, with no line above it: the locks and ticks say it (Patrick, January 1, 2027)        t.head(title)   ‹ Back and a title
     t.opponent(seat)  t.about(seat)  t.face(seat, look)      who a computer player is: their picture, the card about them (scene-rivals.js)
     t.setUp({ asks, more, play, online })  t.pick(value, list, act, { of })  t.levelPick(level, act, { names, art })      the page a game is set up on (scene-setup.js)
     t.howTo({ goal, steps: [{ pic, title, text }], more })  t.chit(words, { c, shape, note })  t.cells(rows, { a: colour })      How to play in pictures (scene-how.js)
     t.paged(kids, key)    such a page as a screen        t.again()   the words for a second tap, when a game is going
     t.variant(id)   is this variant switched on (game.variants, settings.js)? What the next game will be played with
     t.onward(list, camp, { won, go: L => start, look, gold, plain })   { title: 'You beat …!' or null, buttons } for the end of a campaign game
     t.credits(note)       who made it (game.credits) and the version: the last line of the main menu, a child of its screen. It looks the same in every game; note: a line under it
     and one function for each part: t.row([...], 'look'), t.button('Roll', { … }), t.zone('hand', { … })
     (a button's size and shape are the engine's: button.js. Which of its looks are the main button, small, a card or a piece: the table's `buttons`, spec/buttons.md; on one button: size, mid, fill, opt, sign. t.stack([a, [b, c]]): a menu's buttons)
   What a part does when touched (any part may have one):
     tap: target       makes the legal move on that target (off while there is none)       move: { move, args }   makes that move
     pick: id, value   ticks it for the move `id` that takes several (ui.select)           commit: id            makes that move
     set: { name: value }   changes the screen's values      open: 'sheet', arg      close: true
     go: { players, options, seed, level }   starts a game (or a function that says so as it is touched)     do: 'continue' | 'home' | 'again' | 'versus' (Play online) | 'settings' | 'help' | 'ready' | 'seen' | 'menu:<row>'
                            (do: 'home', at: { name: value }   the main menu starts with these values, so it can open on another of its screens)
     confirm: 'Tap again …'   asks for a second tap, with these words instead of its own        run: t => …  something else
     off: true (not now), why: 'words' (said when it is touched while it is off), on: true (chosen), key (which one it is, when its place can change), quick: true (as the finger lands; 'lift': as it lifts, also with several fingers at once),
     change: [value, look, ms]   when value is another than when it was last drawn, the part (it needs a key) has that look for ms: a tile that turns over
     within: ms (the second tap of `confirm` is waited for so long), hold: t => … (a finger that stays on it), swipe: (t, 1 or -1) => …, self: true (only the part itself, not what lies in it), enter, grows, shrink, side (scene-drawn.js)
     shut: true (close the pop-up it is in first), fit: { cols, lines, ratio, gap } (the biggest pieces that fit in this part: sets --w and --g;
                            with tall and wide, the slimmest and the widest a piece may be, --w and --h; max: the widest; pad: [x, y])
     whole: true (or how small it may get: .6)   on a t.screen: everything in it is on the screen at once. When it would not fit (a main menu with Continue in it, on a
                            sideways iPad), all of it is drawn a little smaller, by just as much as it takes; still too long at its smallest (a phone on its side), it keeps its own size and scrolls. What gives
                            way first is what the theme lets shrink: give a picture the min-height it needs
     grow: 1.5              with whole: when there is room to spare, everything in it is drawn bigger, up to so many times, until it fills the screen
     A zone (or any part that pieces lie in) may have order: (from, to) => move: its pieces can be dragged into another order (the one under the finger is t-before or t-after);
     when the order is only this screen's (a hand held as you like), it keeps it in t.v and returns nothing. t.art(name, args,
     { crop: '.part' }) shows only that part of a drawing, as big as it goes. ui.inOrder: the pieces picked for a move are handed over as they lie, not as they were picked.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // text a game writes: **bold**, *slanted*, and a line break where it has one
  const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(“])\*([^*\s][^*\n]*)\*(?=$|[\s.,;:!?)”])/g, '$1<i>$2</i>').replace(/\n/g, '<br>');
  // a page of text: # heading, - list line, 1. numbered line, an empty line between paragraphs
  function page(text) {
    let out = '', list = false; const end = () => { if (list) { out += `</${list}>`; list = false; } };
    for (const l of String(text).split('\n')) {
      if (!l.trim()) { end(); continue; }
      const li = /^(-|\d+\.) (.*)$/.exec(l), kind = li && (li[1] === '-' ? 'ul' : 'ol');
      if (li) { if (list !== kind) { end(); out += `<${kind}>`; list = kind; } out += '<li>' + rich(li[2]) + '</li>'; continue; }
      end(); out += l.startsWith('# ') ? '<h3>' + rich(l.slice(2)) + '</h3>' : l.startsWith('## ') ? '<h4>' + rich(l.slice(3)) + '</h4>' : '<p>' + rich(l) + '</p>';
    }
    end(); return out;
  }

  // ---------------- the parts ----------------
  // PART[name](p, c) -> { tag, inner, cls, attr, style }: p the part as the game wrote it, c.draw(child) for what is inside it
  const PART = {}, BUILD = {};
  // a part: how it is drawn, and how a game writes it (build(...args) -> its data)
  function part(name, draw, build) { PART[name] = draw; BUILD[name] = build || ((kids, look) => Object.assign({ kids }, typeof look === 'string' ? { look } : look)); }
  const withText = (text, o) => Object.assign({ text }, typeof o === 'string' ? { look: o } : o);
  const kids = (p, c) => c.draw(p.kids);
  const headed = p => (p.title === undefined && p.note === undefined ? '' : `<h3 class="t-head">${rich(p.title)}${p.note !== undefined ? `<small>${rich(p.note)}</small>` : ''}</h3>`);
  // layout
  for (const n of ['screen', 'row', 'col', 'grid', 'bar', 'box', 'scroll']) part(n, (p, c) => ({ inner: kids(p, c) }));
  part('stage', (p, c) => ({ inner: kids(p, c), style: { width: c.stage.w + 'px', height: c.stage.h + 'px' } }));
  part('live', (p, c) => ({ attr: ` data-live="${c.bind(p, 'live')}"`, inner: c.draw(p.of(c.t)) }), (of, o) => Object.assign({ of }, o));
  part('panel', (p, c) => ({ tag: 'section', inner: headed(p) + kids(p, c) }));
  // words
  part('text', p => ({ inner: rich(p.text) }), withText);
  part('title', p => ({ tag: 'h2', inner: rich(p.text) + (p.note !== undefined ? `<small>${rich(p.note)}</small>` : '') }), withText);
  // one of several, in a place as big as the biggest of them, so nothing around it moves when another is on (what a level means, under the levels): t.oneof([kids, …], which)
  part('oneof', (p, c) => ({ inner: p.of.map((k, i) => `<div${i === p.on ? '' : ' class="t-not" aria-hidden="true"'}>${typeof k === 'string' ? rich(k) : c.draw(k)}</div>`).join('') }), (of, on, o) => Object.assign({ of, on }, typeof o === 'string' ? { look: o } : o));
  part('page', p => ({ inner: page(p.text) }), withText);
  // things to set: a number with − and + (each a touch), and a place to type (input: (t, words) => …, called at every letter; lines: more than one; read: only to look at and copy; plain: true, a name, which no keyboard corrects; digits: true, a number)
  part('stepper', (p, c) => ({ inner: c.draw(Object.assign({ is: 'button', text: '−', look: 'less', label: 'less' }, p.less)) + `<b>${rich(p.value)}</b>` + c.draw(Object.assign({ is: 'button', text: '+', look: 'more', label: 'more' }, p.more)) }), (value, less, more, o) => Object.assign({ value, less, more }, typeof o === 'string' ? { look: o } : o));
  part('field', (p, c) => ({ tag: p.lines ? 'textarea' : 'input', attr: `${p.lines ? ` rows="${p.lines}"` : ' type="text"'} data-field="${c.bind(p, 'input')}" placeholder="${esc(p.hint || '')}"${p.read ? ' readonly' : ''}${p.max ? ` maxlength="${p.max}"` : ''}${p.plain ? ' autocomplete="off" autocorrect="off" spellcheck="false"' : ''}${p.digits ? ' inputmode="numeric" pattern="[0-9]*"' : ''}` }), (value, input, o) => Object.assign({ value, input }, typeof o === 'string' ? { look: o } : o));
  // something folded away under a line of words, opened and closed by a touch
  part('fold', (p, c) => ({ tag: 'details', inner: `<summary>${rich(p.title)}</summary>` + kids(p, c) }), (title, k, o) => Object.assign({ title, kids: k }, typeof o === 'string' ? { look: o } : o));
  // pictures: a drawing of the game's (game.table.art), or a picture's address
  const crops = new Map();          // (what a cropped drawing came down to, once measured on the page)
  part('art', (p, c) => {
    const k = p.crop && [c.t.game.id, p.name, JSON.stringify(p.args), p.crop].join(' '), box = k && crops.get(k), svg = p.src !== undefined && p.src !== null ? `<img alt="" src="${esc(p.src)}">` : c.art(p.name, p.flick && c.flick ? c.flick(p) : p.args);
    return { tag: c.map ? 'g' : 'span', attr: ' aria-hidden="true"' + (k && !box ? ` data-crop="${esc(k)}"` : ''), inner: box ? svg.replace(/viewBox="[^"]*"/, `viewBox="${box}"`) : svg };
  }, (name, args, o) => Object.assign({ name, args: args === undefined ? [] : [].concat(args) }, typeof o === 'string' ? { look: o } : o));
  // buttons one under another, all as wide as each other, in the middle; a list in it: those side by side, sharing the line
  part('stack', (p, c) => ({ inner: [].concat(p.kids).filter(Boolean).map(k => (Array.isArray(k) ? `<div class="t-two">${c.draw(k)}</div>` : c.draw(k))).join('') }));
  // buttons, each in one of the engine's sizes (button.js), which a game does not choose: it says which of its looks are the main button, small (and why) or not a button at all but a piece (table.buttons)
  const sized = (p, c) => { const k = TL.button.kind(p, c.t && c.t.game && c.t.game.table); return !k ? '' : 't-btn' + (k === 'std' ? '' : k === 'card' ? ' t-choose' : ' t-' + k) + (p.opt ? ' t-opt' : TL.button.sign(p) ? ' t-sgn' : p.fill ? ' t-fill' : '') + (p.note !== undefined ? ' t-noted' : '') + (p.mid ? ' t-mid' : ''); };
  const wayBack = p => (!TL.button.back(p) ? null : { cls: 't-corner t-back', attr: p.label === undefined ? ` aria-label="${esc(TL.button.back(p).slice(2))}"` : '', inner: TL.menuButton.back(esc(TL.button.back(p))) });
  part('button', (p, c) => (wayBack(p) ? Object.assign(wayBack(p), { tag: 'button', attr: ' type="button"' + wayBack(p).attr }) : { tag: 'button', cls: [p.close === true && p.text ? 't-close' : '', sized(p, c)].filter(Boolean).join(' '), attr: ' type="button"', inner: (p.icon ? `<i class="t-icon">${typeof p.icon === 'string' ? esc(p.icon) : c.draw(p.icon)}</i>` : '') + (p.note !== undefined ? `<b>${rich(p.text)}</b><small>${rich(p.note)}</small>` : rich(p.text)) + kids(p, c) }), withText);
  part('link', (p, c) => (wayBack(p) ? Object.assign(wayBack(p), { tag: 'a', attr: ` href="${esc(p.href)}"` + wayBack(p).attr }) : { tag: 'a', attr: ` href="${esc(p.href)}"`, inner: rich(p.text) + kids(p, c) }), (text, href, o) => Object.assign({ text, href }, typeof o === 'string' ? { look: o } : o));
  // a row of choices, one of them on: t.choice(value, [[value, label], …], v => what a tap does, look)
  part('choice', (p, c) => ({ inner: c.draw(p.list.map(([v, label, more]) => Object.assign({ is: 'button', opt: true, text: label, look: p.chip || 'chip', on: v === p.value, key: 'choice-' + v }, p.act(v), more))) }), (value, list, act, o) => Object.assign({ value, list, act }, typeof o === 'string' ? { look: o } : o));
  // numbers
  part('score', p => ({ inner: `<b>${rich(p.value)}</b>` + (p.note !== undefined ? `<small>${rich(p.note)}</small>` : '') }), (value, note, o) => Object.assign({ value, note }, typeof o === 'string' ? { look: o } : o));
  // a number that counts up one by one when it grows (down: true, also down when it gets less; step may be how-many => ms): t.count(value, { key, step: ms, delay: ms, of: '/20' }) (each step: the class bump); over: ms, all of it in that time (bump at the end); now: true, this change is simply there
  part('count', (p, c) => ({ attr: ` data-count="${c.bind(p, 'count')}"`, inner: c.counted(p), cls: c.bumped(p) }), (value, o) => Object.assign({ value }, o));
  // a meter: n of `of` filled, drawn with an icon each (at most `max` drawn, then +more), or `none` in words when empty
  part('meter', p => { const of = p.of === undefined ? p.n : p.of, shown = Math.min(Math.max(p.n, of), p.max || 99), more = p.n > shown ? '+' + (p.n - shown) : '';
    return { inner: (p.label !== undefined ? `<small>${rich(p.label)}</small>` : '') + (!shown && p.none ? `<span class="t-none">${rich(p.none)}</span>` : Array.from({ length: shown }, (_, i) => `<span class="t-pip${i < p.n ? '' : ' off'}">${esc(p.icon)}</span>`).join('')) + more }; }, o => o);
  // a bar filled for a share of it (0 to 1)
  part('gauge', p => ({ inner: `<i style="width:${Math.round(Math.max(0, Math.min(1, p.share)) * 1e4) / 100}%${p.colour ? ';background:' + esc(p.colour) : ''}"></i>` }), (share, o) => Object.assign({ share }, typeof o === 'string' ? { look: o } : o));
  // a player at the table: their name, and what everyone may know about them, a line each
  part('seat', (p, c) => ({ cls: p.turn ? 'turn' : '', inner: `<b>${rich(p.name)}</b>${(p.lines || []).map(rich).join('<br>')}` + kids(p, c) }), (name, lines, o) => Object.assign({ name, lines }, o));
  // a table of figures: rows of cells (words, or parts); a row may be { cells, head: true, look } or { wide: 'one line across' }
  part('table', (p, c) => ({ tag: 'table', inner: '<tbody>' + p.rows.map(r => (r.wide !== undefined ? `<tr><td colspan="${p.cols || 9}">${rich(r.wide)}</td></tr>` : `<tr${r.look ? ` class="${esc(r.look)}"` : ''}>${(r.cells || r).map((x, i) => (r.head ? `<th>${c.draw(x)}</th>` : `<td>${c.draw(x)}</td>`)).join('')}</tr>`)).join('') + '</tbody>' }), (rows, o) => Object.assign({ rows }, o));
  // a line of a standings list: who, what they have, the figure that counts
  part('rank', (p, c) => ({ cls: p.win ? 'win' : '', inner: `<b>${rich(p.name)}</b>${p.note !== undefined ? `<span>${rich(p.note)}</span>` : ''}<em>${rich(p.value)}</em>` + kids(p, c) }), (name, note, value, o) => Object.assign({ name, note, value }, o));
  // pieces: a card is its slots in order, each a line of text, a drawing or parts; a die and a token are an icon with a word (a token of: 'stun' is the game's own piece)
  function crop(R) {
    for (const e of R.querySelectorAll('[data-crop]')) {
      const k = e.dataset.crop, svg = e.querySelector('svg'), g = svg && svg.querySelector(k.slice(k.lastIndexOf(' ') + 1)); if (!g || !g.getBBox) continue;
      let b = null; try { b = g.getBBox(); } catch (err) { /* not on show yet */ } if (!b || b.width <= 4 || b.height <= 4) continue;
      const m = Math.max(b.width, b.height) * .07, box = `${b.x - m} ${b.y - m} ${b.width + 2 * m} ${b.height + 2 * m}`; crops.set(k, box); svg.setAttribute('viewBox', box);
    }
  }
  const slots = (p, c) => Object.entries(p.slots || {}).filter(([, v]) => v !== undefined && v !== null && v !== false).map(([k, v]) => `<span class="s-${k}">${typeof v === 'object' ? c.draw(v) : rich(v)}</span>`).join('');
  // (a card with a front and a back turns over when `up` changes; with deals: a delay in ms, a new one lies face down first, then turns up)
  part('card', (p, c) => ({ attr: p.deals === undefined ? '' : ` data-deals="${+p.deals}"`, cls: (p.front ? (p.up ? 'flips up' : 'flips') : '') + (p.down ? ' down' : '') + (p.empty ? ' empty' : ''), inner: (p.front ? `<span class="t-in"><span class="t-face front">${slots({ slots: p.front }, c)}</span><span class="t-face back">${slots({ slots: p.back }, c)}</span></span>` : '') + slots(p, c) + kids(p, c) }), (s, o) => Object.assign({ slots: s }, typeof o === 'string' ? { look: o } : o));
  // (with sides: its face is drawn here, pips on a six-sided one, a number on the others, and it tumbles while the table rolls unless still)
  const PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  part('die', (p, c) => {
    if (p.solid) { const D = TL.scene.dice, flies = c.throws(p); return { cls: 'solid d' + p.sides + (flies ? ' thrown' : ''), attr: ` data-solid="${c.bind(p, 'solid')}"` + (p.fling && !flies ? ' data-fling="1"' : '') + (p.value === undefined || p.value === null ? '' : ` data-value="${+p.value}"`), inner: D.picture(p) + (p.text ? rich(p.text) : '') }; }
    if (p.sides) {
      const on = c.rolling && !p.still, v = on ? 1 + Math.floor(Math.random() * p.sides) : p.value, none = v === undefined || v === null;
      return { cls: 'd' + p.sides + (on ? ' tumble' : ''), inner: p.sides === 6 ? `<span class="t-pips">${Array.from({ length: 9 }, (_, i) => `<i${(PIPS[v] || []).includes(i) ? ' class="on"' : ''}></i>`).join('')}</span>` : none ? '?' : String(v) };
    }
    return ({ cls: p.rolled ? 'roll' : '', inner: `<i>${esc(p.icon === undefined ? p.value : p.icon)}</i>${p.text ? rich(p.text) : ''}` });
  }, o => o);
  // of: one of the game's own pieces (the id of a component): it lies there as it is made, thick cardboard and all, as wide as --token; text: how many, in its corner
  const pressed = new Map(), made = (game, id) => { const k = game.id + ' ' + id, x = (game.components || []).find(x => x.id === id); if (!x) throw new Error('t.token: the game has no piece "' + id + '"'); if (!pressed.has(k)) pressed.set(k, game.faces[x.face](x, 1)); return [pressed.get(k), x]; };
  part('token', (p, c) => { if (p.of !== undefined) { const [svg, x] = made(c.t.game, p.of); return { tag: 'span', cls: 't-made-of' + (x.shape === 'circle' ? ' t-round' : ''), attr: p.label === undefined ? ` role="img" aria-label="${esc(x.name)}"` : '', inner: svg + (p.text !== undefined ? `<b>${rich(p.text)}</b>` : ''), style: { '--edge': x.part && x.part.style && x.part.style.fill || '#cbb892' } }; } return ({ tag: 'span', inner: (p.icon !== undefined ? `<i>${typeof p.icon === 'object' ? c.draw(p.icon) : esc(p.icon)}</i>` : '') + (p.text !== undefined ? rich(p.text) : '') }); }, withText);
  // a zone: its pieces in order, each drawn as the game says (game.table.pieces), then its kids
  part('zone', (p, c) => c.zone(p), (name, o) => Object.assign({ name, zone: name }, typeof o === 'string' ? { look: o } : o));

  // ---------------- drawing: a string, then only what changed on the page ----------------
  const ACTS = ['tap', 'pick', 'commit', 'move', 'set', 'open', 'close', 'go', 'do', 'run'];
  const css = o => Object.entries(o).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => (k.startsWith('--') ? k : k.replace(/[A-Z]/g, m => '-' + m.toLowerCase())) + ':' + v).join(';');
  function drawer(c) {
    c.draw = n => {
      if (n === undefined || n === null || n === false || n === true) return '';
      if (Array.isArray(n)) return n.map(c.draw).join('');
      if (typeof n !== 'object') return rich(n);
      const P = PART[n.is]; if (!P) throw new Error('table: there is no part "' + n.is + '"');
      const act = ACTS.find(a => n[a] !== undefined), st = act ? c.state(n, act) : {};
      const p = st.words !== undefined ? Object.assign({}, n, { text: st.words, note: undefined }) : n, r = P(p, c);
      const size = n.shrink && c.size && c.size(n.shrink.key), tag = r.tag || 'div', off = act ? !!(n.off || st.off) : !!n.off, why = off && n.why !== undefined, live = (act && !off) || why;
      const cls = ['t-' + n.is, n.look, r.cls, n.on ? 'on' : '', st.picked ? 'picked' : '', st.can ? 'can' : '', st.armed ? 'armed' : '', c.mark ? c.mark(n) : '', off && (tag !== 'button' || why) ? 'off' : '', n.cls].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
      if (tag === 'input') return `<input class="${esc(cls)}"${r.attr}${n.key !== undefined ? ` data-key="${esc(n.key)}"` : ''}${n.label ? ` aria-label="${esc(n.label)}"` : ''}>`;
      return `<${tag} class="${esc(cls)}"${r.attr || ''}${n.key !== undefined ? ` data-key="${esc(n.key)}"` : ''}${n.zone !== undefined ? ` data-zone="${esc(n.zone)}"` : ''}${n.target !== undefined ? ` data-target="${esc(n.target)}"` : ''}${n.piece !== undefined ? ` data-piece="${esc(n.piece)}"` : ''}${n.by !== undefined ? ` data-by="${esc(n.by)}"` : ''}${n.order ? ` data-order="${c.bind(n, 'order')}"` : ''}${n.hold ? ` data-hold="${c.bind(n, 'hold')}"` : ''}${n.swipe ? ` data-swipe="${c.bind(n, 'swipe')}"` : ''}${TL.scene.drawn && TL.scene.drawn.wants(n) ? ` data-drawn="${c.bind(n, 'drawn')}"${n.side ? ' data-side="1"' : ''}` : ''}${n.fit ? ` data-fit="${esc(JSON.stringify(n.fit))}"` : ''}${n.whole ? ` data-whole="${n.whole === true ? .6 : +n.whole}"${n.grow ? ` data-grow="${+n.grow}"` : ''}` : ''}`
        + `${live ? ` data-n="${c.bind(n, why ? 'why' : act)}"` : ''}${tag === 'button' ? (off && !why ? ' disabled' : '') : live && tag !== 'a' && !n.shade ? ' role="button" tabindex="0"' : ''}${n.label !== undefined && n.is !== 'meter' ? ` aria-label="${esc(n.label)}"` : ''}${n.style || r.style || size ? ` style="${esc(css(Object.assign({}, r.style, n.style, size && { '--k': size })))}"` : ''}>${r.inner || ''}</${tag}>`;
    };
    return c;
  }
  // bring `to` in line with `from` (a parsed copy of what it should be), keeping every element that is still there: a scrolled
  // panel stays scrolled, a running film runs on, and a finger's button is never swapped out from under it
  function morph(to, from) {
    if (to.nodeType !== 1) { if (to.data !== from.data) to.data = from.data; return; }
    if (to.isEqualNode(from)) return;
    if (to._laid) { to._base = from.getAttribute('style') || ''; from.setAttribute('style', [to._base, to._now].filter(Boolean).join(';')); if (to._more) from.classList.add(to._more); }          // (a loose piece keeps its place: scene-loose.js)
    for (const a of [...to.attributes]) if (!from.hasAttribute(a.name) && !(a.name === 'open' && to.nodeName === 'DETAILS')) to.removeAttribute(a.name);
    for (const a of [...from.attributes]) if (to.getAttribute(a.name) !== a.value) to.setAttribute(a.name, a.value);
    if (to._hold) Object.assign(to.style, to._hold);          // (it is moving: camera.js)
    const keyed = new Map(); for (const e of to.children) if (e.dataset && e.dataset.key) keyed.set(e.dataset.key, e);
    const stays = new Set(); for (const e of from.children) if (e.dataset && e.dataset.key) stays.add(e.dataset.key);
    for (const [k, e] of keyed) if (!stays.has(k) && !e.dataset.fx) { e.remove(); keyed.delete(k); }          // (what is gone leaves first: what stays is then not moved, which would start its film again)
    let at = to.firstChild;
    for (const n of [...from.childNodes]) {
      const key = n.dataset && n.dataset.key; let e = key ? keyed.get(key) : at;
      while (!key && e && e.dataset && (e.dataset.key || e.dataset.fx)) e = e.nextSibling;
      if (e && e.nodeName === n.nodeName && (e.nodeType !== 1 || (e.classList[0] === n.classList[0] && !!key === !!(e.dataset && e.dataset.key)))) { if (e !== at) to.insertBefore(e, at); else at = at.nextSibling; morph(e, n); keyed.delete(key); }
      else to.insertBefore(n, at);
    }
    while (at) { const x = at.nextSibling; if (!(at.dataset && at.dataset.fx)) at.remove(); at = x; }          // (an effect that is playing removes itself)
  }
  const BASE = `
.t-made-of { --thick: calc(var(--token, 48px) * .07); position: relative; display: inline-block; flex: none; width: var(--token, 48px); line-height: 0; filter: drop-shadow(0 var(--thick) 0 color-mix(in srgb, var(--edge) 55%, #000)) drop-shadow(0 calc(var(--token, 48px) * .06) calc(var(--token, 48px) * .05) #000a); } .t-made-of > svg { display: block; width: 100%; height: auto; }
.t-made-of.t-round::after { content: ''; position: absolute; inset: 3%; border-radius: 50%; background: linear-gradient(145deg, #ffffff73, #fff0 42%, #0000 60%, #0000002e); pointer-events: none; }
.t-made-of > b { position: absolute; right: -8%; bottom: -8%; z-index: 1; min-width: 42%; box-sizing: border-box; padding: .1em .2em; border-radius: 99px; background: #fff; color: #14110f; border: 2px solid #14110f; font: 900 calc(var(--token, 48px) * .3)/1 system-ui, sans-serif; text-align: center; }
.t-root { position: absolute; inset: 0; overflow: hidden; -webkit-tap-highlight-color: transparent; -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; touch-action: manipulation; } .t-root img, .t-root a { -webkit-user-drag: none; }
:where(.t-root) * { box-sizing: border-box; } :where(.t-root) button { font: inherit; color: inherit; border: 0; background: none; padding: 0; margin: 0; cursor: pointer; touch-action: manipulation; } :where(.t-root) a { color: inherit; } :where(.t-root) h2, :where(.t-root) h3, :where(.t-root) h4, :where(.t-root) p { margin: 0; } .t-field { user-select: text; -webkit-user-select: text; touch-action: auto; }
.t-screen { position: absolute; inset: 0; } .t-stage { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%) scale(var(--s, 1)); } .t-live { display: contents; } :where(.t-root) [role=button] { cursor: pointer; } :where(.t-root) i { font-style: normal; } :where(.t-text, .t-page) i { font-style: italic; } :where(.t-root) [data-n]:focus-visible { outline: 3px solid #ffe08a; outline-offset: 2px; }
.t-root .t-map [data-n], .t-root .t-map [data-n]:focus { outline: none; } .t-root .t-map [data-n]:focus-visible > :is(.hex, .body) { stroke: #ffe08a; stroke-width: .16; }
.t-row { display: flex; } .t-col { display: flex; flex-direction: column; } .t-grid { display: grid; } .t-scroll { overflow-y: auto; touch-action: pan-y; }
:where(.t-art) { display: block; } .t-art > svg, .t-art > img { display: block; }
.t-card.flips { perspective: 700px; } .t-in { position: absolute; inset: 0; transform-style: preserve-3d; -webkit-transform-style: preserve-3d; transform: rotateY(180deg); transition: transform .14s ease-out; } .t-card.up > .t-in { transform: none; } .t-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; } .t-face.back { transform: rotateY(180deg); }
.t-bits { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 5; } .t-bits.high { z-index: 95; } .t-bits.fire i { width: 8px; height: 8px; border-radius: 50%; background: var(--c); box-shadow: 0 0 10px 2px var(--c); } .t-bits.fire .spark { opacity: 0; } .t-bits i { position: absolute; top: 0; width: 14px; height: 20px; border-radius: 4px; }
@media (prefers-reduced-motion: reduce) { .t-in { transition: none; } }
.t-shade { position: absolute; inset: 0; z-index: 40; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.6); }
:where(.t-menu-sheet) { background: #17141f; border-color: #ffffff4d; }
.t-sheet { max-height: 92%; overflow-y: auto; touch-action: pan-y; display: flex; flex-direction: column; }
.t-ladder { display: grid; gap: 10px; width: 100%; } .t-ladder.tiles { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
.t-ladder > .t-level { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 84px; padding: 8px 16px 8px 10px; text-align: left; justify-content: flex-start; } .t-level.locked { opacity: .5; } .t-level-art { flex: none; } .t-level-text { flex: 1; min-width: 0; } .t-level-name { font-size: 1.15em; font-weight: 800; line-height: 1.15; } .t-level-blurb, .t-level-note { font-size: .8em; font-weight: 600; line-height: 1.25; opacity: .85; } .t-level-state { flex: none; font-size: 1.2em; }
.t-ladder.tiles > .t-level { flex-direction: column; justify-content: center; text-align: center; gap: 6px; padding: 12px 10px; } .t-ladder.tiles .t-level-text { flex: none; }
.t-ladder > .t-level { flex-direction: row; } .t-level.next .t-level-state { color: #ffd45e; } .t-level.done .t-level-state { color: #7be08c; } .t-level-art > * { display: block; } .t-level-art, .t-level-art svg { width: 72px; height: 72px; display: block; }
.t-head { width: min(700px, 94vw); display: flex; align-items: center; gap: 8px; flex: none; } .t-head > .t-where { flex: 1; text-align: center; font-size: 32px; line-height: 1.1; } .t-head > .t-gap { flex: 0 0 calc(clamp(56px, 8.8vmin, 76px) / var(--grow, 1)); }
.t-button.t-camp { flex-direction: row; justify-content: space-between; padding-left: 24px; padding-right: 24px; } .t-button:not(.t-camp) > small { display: block; font-size: 14px; font-weight: 600; opacity: .85; } .t-screen.t-paged.t-paged { padding-top: max(10px, env(safe-area-inset-top)); justify-content: flex-start; } .t-paged > .t-ladder { width: min(700px, 94vw); flex: none; }
@media (max-width: 480px) { .t-head > .t-where { font-size: 25px; white-space: nowrap; } .t-head > .t-gap { flex-basis: 20px; } .t-row:has(> .t-next) { flex-wrap: wrap; } .t-row > .t-next { flex: 1 0 100%; } .t-row > .t-next ~ .t-button { flex: 1; } }
@media (min-width: 700px) and (min-height: 900px) { .t-screen.t-paged.t-paged { justify-content: center; } .t-paged .t-head { margin-bottom: 14px; } .t-paged > .t-ladder { gap: 16px; } .t-paged > .t-ladder > .t-button.t-level { min-height: 140px; font-size: 30px; gap: 22px; padding: 10px 28px 10px 18px; } .t-paged .t-level-art, .t-paged .t-level-art svg { width: 116px; height: 116px; } }
.t-pips { display: inline-flex; gap: 8px; } .t-pip { width: 14px; height: 14px; border-radius: 50%; border: 2px solid currentColor; } .t-pip.on { background: currentColor; }
.t-toast { position: absolute; left: 50%; bottom: 90px; transform: translateX(-50%); z-index: 50; pointer-events: none; }
.t-tip { position: absolute; left: 50%; top: 24%; transform: translateX(-50%); z-index: 30; }
.t-ghost { position: fixed !important; z-index: 9000; pointer-events: none; margin: 0 !important; transform: translate(-50%, var(--gy, -60%)) rotate(calc(var(--gr, 0deg) - 3deg)) scale(calc(var(--gs, 1) * var(--lift, 1.06))) !important; }
.t-rise { position: absolute; z-index: 60; pointer-events: none; font-weight: 900; font-size: 44px; line-height: 1; color: #fff; text-shadow: 0 2px 0 #000, 0 0 12px #000; white-space: nowrap; }
.t-oneof { display: grid; } .t-oneof > * { grid-area: 1 / 1; } .t-oneof > .t-not { visibility: hidden; } .t-lift { opacity: .25; } .t-arrow { position: absolute; transform: translateX(-50%); pointer-events: none; } .t-shade > .t-lit { position: absolute; pointer-events: none; margin: 0; }
.t-shake { animation: t-shake .55s cubic-bezier(.36,.07,.19,.97); } @keyframes t-shake { 10%, 90% { transform: translate(-2px, 1px); } 20%, 80% { transform: translate(5px, -3px); } 30%, 50%, 70% { transform: translate(-9px, 4px); } 40%, 60% { transform: translate(9px, -4px); } }
`;

  // a theme reaches the table and nothing else of the engine's (its looks may be any words): every selector is held inside .t-root,
  // at no cost in weight. Left as they are: the page's own (:root, html, h1 to h4) and the table's root itself
  // a page of text in a pop-up (How to play) lies on a dark sheet with room around them, in a game whose theme says nothing of .t-sheet
  const PAGE = `
.t-sheet:has(> .t-page) { width: min(660px, calc(100% - 24px)); max-height: 90%; padding: 20px 22px 18px; gap: 16px; background: #17141f; border: 2px solid #ffffff4d; border-radius: 22px; box-shadow: 0 12px 40px #000a; }
.t-sheet > .t-page { font-size: 18px; line-height: 1.4; text-align: left; } .t-sheet > .t-page :is(h2, h3) { font-size: 26px; line-height: 1.15; margin-bottom: 8px; } .t-sheet > .t-page * + :is(h3, h4) { margin-top: 14px; } .t-sheet > .t-page :is(ul, ol) { margin: 8px 0 0; padding-left: 1.2em; } .t-sheet > .t-page li + li { margin-top: 7px; }
@media (max-width: 560px) { .t-sheet:has(> .t-page) { padding: 16px 16px 14px; } .t-sheet > .t-page { font-size: 16px; } .t-sheet > .t-page :is(h2, h3) { font-size: 23px; } }
`, pageOf = (css, card) => (/\.t-sheet\b/.test(css.split('.t-sheet.' + card).join('')) ? '' : PAGE);          // (card: the look of the card about a rival, which is no such word: table.rivals.look)
  // the sizes for a finger that are the same in every game, whatever its theme says (after it, so it counts)
  const TOUCH = `
${TL.button.size} .t-stage { --btn-main: 72px; --btn: 60px; --btn-small: 50px; }          /* (a table drawn at one size and then scaled as a whole: its buttons are in that drawing's own size, as its menu button is) */
.t-root .t-btn { display: inline-flex; flex-flow: row nowrap; align-items: center; justify-content: center; gap: calc(var(--b) * .03) calc(var(--b) * .14); text-align: center; } .t-root .t-btn.t-noted { flex-direction: column; } .t-root .t-btn.t-camp { justify-content: space-between; } .t-root .t-btn.t-camp > :only-child { margin: 0 auto; }
${TL.button.css('.t-root .t-btn')}
${TL.button.css('.t-root .t-btn.t-small', 'small')}
${TL.button.css('.t-root .t-btn.t-main', 'main')}
.t-root .t-btn.t-main:not(.t-opt, .t-fill) { min-width: calc(var(--b) * 3) !important; } .t-root :has(> .t-main ~ .t-main) > .t-btn.t-main:not(.t-opt, .t-fill) { min-width: calc(var(--b) * 2) !important; }
.t-root .t-btn.t-sgn { min-width: var(--b) !important; max-width: var(--b) !important; width: var(--b); flex: none; padding: 0 !important; font-size: calc(var(--b) * .48) !important; }
.t-root .t-btn.t-opt { min-width: 0 !important; max-width: none !important; padding: 0 calc(var(--b) * .08) !important; font-size: calc(var(--b) * .33) !important; } .t-root .t-choice > .t-btn.t-opt { min-width: var(--b) !important; padding: 0 calc(var(--b) * .25) !important; }
.t-root .t-btn.t-mid { display: flex; width: 100%; margin-left: auto !important; margin-right: auto !important; align-self: center; justify-self: center; }          /* (mid: true: alone on its line, in the middle) */
.t-root .t-grid > .t-btn.t-goals { width: 100%; justify-self: center; }
.t-root .t-btn.t-fill { min-width: 0 !important; width: 100%; padding: 0 calc(var(--b) * .12) !important; }          /* (fill: true: in a column narrower than a button, as wide as the column) */
.t-root .t-many > .t-btn.t-opt { font-size: min(calc(var(--b) * .33), 3.45vw, 3.7vh) !important; padding: 0 2px !important; }
.t-root .t-pick > .t-btn:has(.t-pick-level) { height: auto !important; min-height: calc(var(--b) * 1.3) !important; }          /* (a rival to pick: a name and a level, and the longest name takes two lines) */
.t-root .t-pick > .t-btn:has(.t-pick-art) { height: auto !important; min-height: calc(var(--b) * 1.9) !important; }          /* (a picture to choose, not a button: all of them one size) */
.t-root .t-level { border-radius: calc(var(--btn) * .26 / var(--grow, 1)); }
.t-root .t-btn.t-choose { flex-direction: column; align-items: stretch; text-align: left; height: auto !important; min-height: calc(var(--b) * 1.5) !important; max-width: none !important; padding: calc(var(--b) * .13) calc(var(--b) * .25) !important; } .t-root .t-btn.t-choose small { font-size: max(calc(13px / var(--grow, 1) / var(--in, 1)), calc(var(--b) * .25)) !important; line-height: 1.2 !important; }
.t-root .t-btn small { display: block; font-size: max(calc(12px / var(--grow, 1) / var(--in, 1)), calc(var(--b) * .245)) !important; line-height: 1.1 !important; }
.t-stack, .t-two { display: grid; gap: calc(var(--btn-gap) / var(--grow, 1) / var(--in, 1)); } .t-root .t-stack { width: min(100%, calc(var(--btn-wide) / var(--grow, 1) / var(--in, 1))); flex: none; margin-left: auto; margin-right: auto; } .t-two { grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); } .t-root .t-stack .t-btn { width: 100%; margin: 0; min-width: 0 !important; }
/* the menu: one panel, in the middle, the same in every game (menuSheet). A theme gives .t-sheet, or .t-menu-sheet alone, its colours and its font */
.t-root .t-shade.t-menu-shade { position: absolute !important; inset: 0 !important; z-index: 96 !important; box-sizing: border-box; display: flex !important; align-items: center !important; justify-content: center !important; padding: max(8px, env(safe-area-inset-top)) 8px max(8px, env(safe-area-inset-bottom)) !important; background: rgba(0,0,0,.62) !important; overflow: hidden !important; animation: none; }
.t-root .t-sheet.t-menu-sheet { position: relative !important; inset: auto !important; transform: none !important; display: flex !important; flex-flow: column !important; align-items: stretch !important; box-sizing: border-box !important; width: calc(var(--btn-wide) + var(--btn) * .7) !important; min-width: 0 !important; max-width: 100% !important; height: auto !important; max-height: 100% !important; margin: 0 !important; padding: calc(var(--btn) * .28) calc(var(--btn) * .33) calc(var(--btn) * .36) !important; gap: calc(var(--btn) * .2) !important; border-width: 2px !important; border-style: solid !important; border-radius: calc(var(--btn) * .42) !important; box-shadow: 0 12px 40px #000a !important; overflow-y: auto !important; animation: none !important; }
.t-root .t-sheet.t-menu-sheet.two { width: calc(var(--btn-wide) * 1.5 + var(--btn) * .7) !important; } .t-root .t-menu-sheet.low > .t-title { display: none; } .t-root .t-menu-sheet.low { padding-top: calc(var(--btn) * .3) !important; }
.t-root .t-menu-sheet > .t-title { margin: 0 !important; padding: 0 !important; font-size: calc(var(--btn) * .44) !important; line-height: 1.2 !important; text-align: center !important; }
.t-root .t-menu-shade ~ .t-toast { z-index: 97 !important; }          /* (the menu lies over dice that still roll; why Undo is off, over the menu) */
.t-root .t-menu { display: grid; grid-template-columns: minmax(0, 1fr); gap: calc(var(--btn) * .17); width: 100%; flex: none; } .t-root .two > .t-menu { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.t-root .t-menu > .t-btn { display: flex !important; flex-flow: row nowrap !important; width: 100% !important; min-width: 0 !important; max-width: none !important; margin: 0 !important; justify-self: stretch; } .t-root .t-menu .t-icon { display: block; flex: none; width: calc(var(--btn) * .5); height: calc(var(--btn) * .5); } .t-root .t-menu .t-icon img { display: block; width: 100%; height: 100%; }
.t-root .t-menu > .t-wide { grid-column: 1 / -1; }
.t-root .t-menu > .t-button.off { opacity: .45; }          /* (Undo with nothing to take back; touched, it still says why) */
.t-root .t-sheet > .t-btn { display: flex; width: 100%; align-self: center; justify-self: center; flex: none; margin-left: auto; margin-right: auto; }
.t-root .t-link.t-lib { position: absolute; z-index: 5; top: calc(max(8px, env(safe-area-inset-top)) / var(--grow, 1) / var(--in, 1)); left: calc(max(8px, env(safe-area-inset-left)) / var(--grow, 1) / var(--in, 1)); right: auto; bottom: auto; }
.t-root .t-button { text-shadow: none; }
.t-root .t-button.t-corner { box-sizing: border-box; flex: none; align-self: center; display: grid; place-items: center; width: var(--menu); height: var(--menu); min-width: 0; min-height: 0; max-width: none; padding: 0; font-size: calc(var(--menu) * .46); line-height: 1; }
:where(.t-root) :where(.t-corner) { position: relative; } .t-root .t-corner::after { content: ''; position: absolute; inset: -8px; }          /* (a finger may land a little beside it) */
${TL.menuButton.css('.t-root .t-button.t-menu-btn')}
${TL.menuButton.css('.t-root .t-back.t-corner')}          /* (every ‹ button: an arrow with its word under it) */
.t-root .t-back { --menu: calc(clamp(56px, 8.8vmin, 76px) / var(--grow, 1) / var(--in, 1)); } .t-root .t-stage .t-back { --menu: 72px; }
/* … and it stands where Menu and ‹ Library stand, whatever the page is; the title is in the middle beside it */
.t-root.is-front .t-back:not(.t-lib, .t-sheet *) { position: absolute; z-index: 5; margin: 0; top: calc(max(8px, env(safe-area-inset-top)) / var(--grow, 1) / var(--in, 1)); left: calc(max(8px, env(safe-area-inset-left)) / var(--grow, 1) / var(--in, 1)); }
.t-root.is-front :has(> .t-back:not(.t-lib, .t-sheet *)):not(.t-screen, .t-sheet) { position: static; box-sizing: border-box; justify-content: center; min-height: calc(clamp(56px, 8.8vmin, 76px) / var(--grow, 1)); } .t-root.is-front .t-back:not(.t-lib, .t-sheet *) ~ .t-title { text-align: center; }
/* on a main menu and the pages of it, what is not the main button has the menu button's colours */
.t-root .is-front .t-btn:not(.t-main, .t-choose, .t-opt, .on, .t-tabs > *, .t-menu > *), .t-root.is-front .t-btn:not(.t-main, .t-choose, .t-opt, .on, .t-tabs > *, .t-menu > *) { background: var(--menu-fill, rgba(18,14,26,.84)); color: var(--menu-ink, #fff); border-style: solid; border-color: var(--menu-line, rgba(255,255,255,.4)); }
.t-root :has(> .t-goals:not(.in)) { flex-wrap: wrap; } .t-root .t-goals:not(.in) { grid-column: 1 / -1; flex: 1 0 100%; max-width: none; white-space: nowrap; }
@media (max-width: 560px) { .t-root :has(> .t-goals) { flex-wrap: wrap; } .t-root .t-goals { grid-column: 1 / -1; flex: 1 0 100%; max-width: none; white-space: nowrap; } }
.t-root .t-credits { position: absolute; z-index: 4; left: 0; right: auto; bottom: calc(max(8px, env(safe-area-inset-bottom)) / var(--grow, 1)); width: calc(100% * var(--grow, 1)); transform: scale(calc(1 / var(--grow, 1))); transform-origin: 0 100%; box-sizing: border-box; margin: 0; padding: 0 12px; font: 600 13px/16px system-ui, sans-serif; letter-spacing: 0; text-align: center; text-transform: none; text-shadow: none; opacity: .8; pointer-events: none; }
.t-credits > .t-made { display: inline; } .t-credits > .t-build::before { content: ' · '; } .t-root :has(> .t-credits) { padding-bottom: calc((max(8px, env(safe-area-inset-bottom)) + 26px) / var(--grow, 1)) !important; }
@media (max-width: 560px) { .t-root .t-credits { font-size: 12px; padding: 0 6px; text-wrap: balance; } .t-credits > .t-made { display: block; } .t-credits > .t-build::before { content: none; } .t-root :has(> .t-credits) { padding-bottom: calc((max(8px, env(safe-area-inset-bottom)) + 40px) / var(--grow, 1)) !important; } }
.t-root [data-scrolls] > .t-credits { position: static; flex: none; width: 100%; margin-top: auto; } .t-root [data-scrolls]:has(> .t-credits) { padding-bottom: max(8px, env(safe-area-inset-bottom)) !important; }
`;
  function scoped(css) {
    const text = css.replace(/\/\*[^]*?\*\//g, ''); let out = '', i = 0;
    const one = q => (/^(:root|html|body|h[1-4]|\.t-root|\.is-(front|table)|\.sh-|\.tl-)/.test(q) ? q : ':where(.t-root) ' + q);
    const list = q => { const parts = []; let depth = 0, at = 0; for (let k = 0; k < q.length; k++) { const c = q[k]; if (c === '(' || c === '[') depth++; else if (c === ')' || c === ']') depth--; else if (c === ',' && !depth) { parts.push(q.slice(at, k)); at = k + 1; } } return parts.concat(q.slice(at)).map(x => one(x.trim())).join(', '); };
    const end = from => { let depth = 0; for (let k = from; k < text.length; k++) { if (text[k] === '{') depth++; else if (text[k] === '}' && !--depth) return k; } return text.length; };
    while (i < text.length) {
      const open = text.indexOf('{', i); if (open < 0) break;
      const head = text.slice(i, open).trim(), close = end(open), body = text.slice(open + 1, close);
      out += /^@(media|supports)/.test(head) ? `${head} { ${scoped(body)} }\n` : `${head[0] === '@' ? head : list(head)} {${body}}\n`; i = close + 1;
    }
    return out;
  }

  // came here from the library's shelf (then the way back to it shows)
  let shelf = null;
  function fromShelf() {
    if (shelf !== null) return shelf;
    let came = /[?&]from=library\b/.test(root.location ? root.location.search : '');
    try { if (came) root.sessionStorage.setItem('tabletop-library-from', '1'); else { const nav = (root.performance.getEntriesByType && root.performance.getEntriesByType('navigation')[0]) || {}; if (nav.type === 'navigate') root.sessionStorage.removeItem('tabletop-library-from'); else came = root.sessionStorage.getItem('tabletop-library-from') === '1'; } } catch (e) { /* no storage */ }
    return (shelf = !!root.location && /^https?:$/.test(root.location.protocol) && came);
  }
  const build = doc => { const m = doc.querySelector('meta[name=build]'), b = m ? m.content : ''; return b === '__BUILD__' ? 'local file' : b; };

  // first-time tips: which this device has seen, and whether they are shown (settings.js has the two rows)
  function tips(game) {
    const store = TL.store(game.id), k = 'look-' + (game.table.tipKey || 'tips'), each = k.endsWith('*'), one = key => k.slice(0, -1) + key;
    const T = {
      on: () => store.json('look-teach') !== false,
      set(v) { store.setJSON('look-teach', !!v); if (v) T.again(); },
      seen: key => (each ? store.json(one(key)) === true : !!(store.json(k) || {})[key]),
      see(key) { if (each) store.setJSON(one(key), true); else store.setJSON(k, Object.assign({}, store.json(k), { [key]: true })); },
      again() { if (!each) { store.del(k); return; } const at = store.prefix + k.slice(0, -1); try { const L = root.localStorage; for (const n of Array.from({ length: L.length }, (_, i) => L.key(i))) if (n && n.startsWith(at)) L.removeItem(n); } catch (e) { /* no storage */ } },
    };
    return T;
  }

  const shown = [];             // the screens there are now: the table, and the main menu above it
  const picturesOf = P => (P ? `.t-root { ${Object.entries(P).map(([k, svg]) => `--pic-${k}: url("data:image/svg+xml,${encodeURIComponent(svg)}");`).join(' ')} }\n` : '');
  let landing = null;           // what the main menu is to start with (do: 'home', at)
  let arriving = null;          // where the main menu's pieces stood when a game was started from it: they glide to the table from there
  /* One screen: the table (opts from tabletop.js), or the main menu above it (opts.front: app.js's ctx).
     TL.scene.create(element, { game, onPlay, onMenu, … , front, resolve }) -> { render(frame), destroy(), el, … } */
  function create(el, o = {}) {
    const game = o.game, S = game.table, doc = el.ownerDocument, store = TL.store(game.id);
    if (!doc.getElementById('t-css')) { const st = doc.createElement('style'); st.id = 't-css'; st.textContent = BASE + (TL.scene.sides ? TL.scene.sides.css : '') + (TL.scene.cards ? TL.scene.cards.css : '') + (TL.scene.win ? TL.scene.win.css : '') + (TL.scene.loose ? TL.scene.loose.css : '') + (TL.scene.film ? TL.scene.film.css : '') + (TL.scene.pile ? TL.scene.pile.css : '') + (TL.scene.room ? TL.scene.room.css : '') + (TL.scene.rivals ? TL.scene.rivals.css : '') + (TL.scene.setup ? TL.scene.setup.css : '') + (TL.scene.how ? TL.scene.how.css : '') + (TL.scene.dice ? TL.scene.dice.css : '') + (TL.scene.drawn ? TL.scene.drawn.css : '') + (TL.scene.measured ? TL.scene.measured.css : ''); doc.head.appendChild(st); }
    if (S.css && !doc.getElementById('t-theme')) { const st = doc.createElement('style'); st.id = 't-theme'; st.textContent = pageOf(S.css, (S.rivals || {}).look) + picturesOf(S.pictures) + scoped(S.css) + TOUCH; doc.head.appendChild(st); }
    if (S.defs && !doc.getElementById('t-defs')) { const e = doc.createElement('div'); e.id = 't-defs'; e.setAttribute('aria-hidden', 'true'); e.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;'; e.innerHTML = S.defs; doc.body.appendChild(e); }
    if (S.carry && TL.saves) { TL.saves.carry(game.id, 'look-carried', S.carry); if (TL.profiles) TL.profiles.adopt(); }
    const marks = new Map(), loose = { pieces: new Map() }, tallies = new Map(), shows = new Map(), sprites = new Map(), flicks = new Map(), rolls = new Set(), cams = new Map();
    const R = doc.createElement('div'); R.className = 't-root ' + (o.front ? 'is-front' : 'is-table'); R.dataset.game = game.id; el.appendChild(R);
    const reducedQ = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : null;
    let dropped = null, frame = null, last = '', sheet = null, covering = null, film = null, toast = '', toastT = null, toastOn = null, armed = null, armedT = null, picks = {}, nodes = [], G = TL.tabletop.gestures([]), sel = {}, held = null, ending = null, holding = false, rolling = false, ticking = false, rollT = null, tick = null, rollFrom = null, tossing = null, tosses = [], hand = null, flung = null, playing, making = 0, just = null, first = true;

    // ---- what the game's functions are handed ----
    // (what the status bar and the home bar of a tablet take off the screen)
    let inset = null; const safe = () => { if (inset && inset.w === root.innerWidth && inset.h === root.innerHeight) return inset; const e = doc.createElement('div'); e.style.cssText = 'position:absolute;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)'; R.appendChild(e); const q = root.getComputedStyle(e); inset = { w: root.innerWidth, h: root.innerHeight, top: parseFloat(q.paddingTop) || 0, bottom: parseFloat(q.paddingBottom) || 0 }; e.remove(); return inset; };
    const HINTS = typeof S.hints === 'string' ? S.hints : '';
    const t = {
      v: typeof S.vars === 'function' ? S.vars() : Object.assign({}, S.vars), front: o.front || null, game, store,
      lib: fromShelf(), build: build(doc), home: TL.home || '../../index.html',
      get W() { return R.clientWidth || root.innerWidth || 820; }, get H() { return R.clientHeight || root.innerHeight || 1180; }, get safe() { return safe(); },
      get saved() { return !!(o.front && o.front.saved); }, get ending() { return ending; }, get covering() { return covering && { name: covering.name, seat: covering.seat }; }, get filming() { return film && { name: film.name, value: film.x.value, settling: film.settling }; }, get just() { return just; }, get frame() { return frame; }, get tip() { return note && note.key; }, get sheet() { return sheet; }, get root() { return R; },
      savedGame: () => (o.front && o.front.savedGame ? o.front.savedGame() : null),
      can: target => !!(G.tap[target] || G.drag[target]) || G.buttons.some(b => b.label === target),
      picks: id => (picks[id] || []).slice(), armed: k => armed === k,
      open(name, arg, over) { sheet = { name, arg, under: over ? sheet : null }; redraw(); }, close() { sheet = (sheet && sheet.under) || null; redraw(); },
      toast(text, ms) { toast = text; toastOn = null; redraw(); clearTimeout(toastT); toastT = setTimeout(() => { toast = ''; redraw(); }, ms || S.toast || 1500); },
      lay: TL.scene.loose && TL.scene.loose.lay, within: (name, e, margin) => TL.scene.loose.within(loose, name, e, margin),
      hints: () => { const m = store.get(HINTS + 'hints'); return m === 'on' || (m !== 'off' && !(+store.get(HINTS + 'games-finished') > 0)); }, at: where, film: shoot, into: (...a) => TL.scene.film.into(...a), from: (...a) => TL.scene.film.from(...a), doors: x => TL.scene.film.doors(t, x), room: x => TL.scene.room.draw(t, x), fromPile: (name, x) => TL.scene.pile.fromPile(t, name, x), lent: name => TL.scene.pile.lent(t, name), tell() { for (const q of tallies.values()) { q.timers.forEach(stop); if (q.over && q.timers.length) q.bump = Date.now() + 600; q.timers = []; q.at = q.to; } redraw(); },
      unpick() { picks = {}; redraw(); },
      copy(text) { try { if (root.navigator.clipboard) { root.navigator.clipboard.writeText(text).catch(() => {}); return true; } } catch (e) { /* the old way */ }
        const a = doc.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; doc.body.appendChild(a); a.select(); let ok = false; try { ok = doc.execCommand('copy'); } catch (e) { /* not here */ } a.remove(); return ok; },
      marked: key => marks.get(String(key)) || null,
      mark(keys, look, ms, value) { if (rushing && tapDoes('mark', String([].concat(keys)[0])) === 'skip') { keys = [].concat(keys).filter(k => keeps(String(k))); if (!keys.length) { if (!telling) redraw(); return; } } const m = { look, value }, list = [].concat(keys).map(String); for (const k of list) marks.set(k, m); if (!telling) redraw(); wait(() => { let had = false; for (const k of list) if (marks.get(k) === m) { marks.delete(k); had = true; } if (had && R.isConnected) redraw(); }, ms, keeps(list[0] || '') ? null : 'mark', list[0]); },
      tips: tips(game),
      get popup() { return sheet && sheet.name; }, get rolling() { return rolling; }, get rushed() { return rushed; }, get fast() { return !!fast; }, get cheered() { return cheered !== null && cheered === playing; }, get before() { return rolling ? rollFrom : null; }, get drives() { const q = TL.table && TL.table.state && TL.table.state.session; return !q || q.role === 'host'; },
      clock: () => root.performance.now(),
      play: make, redraw, set(x) { Object.assign(t.v, x); redraw(); },
      pick(id, list) { picks[id] = list; },
      keep(name, d) { const x = store.json('look-' + name); return x === null ? d : x; }, save(name, v) { store.setJSON('look-' + name, v); },
      sound(n, x) { try { if (TL.sound && n) TL.sound.play(n, x); } catch (e) { /* sound never stops the game */ } },
      get comes() { return !!comes; }, steps, get step() { return walk && { name: walk.name, i: walk.i, waits: walk.waits }; }, speed: () => (o.speed ? o.speed() : 1), still: () => !!(reducedQ && reducedQ.matches) || (o.speed ? o.speed() : 1) < 0.1,
      piece: (x, zone) => pieceOf(x, { name: zone || '' }, {}, 0), fx: list => effects(list),
      hold(on) { const was = holding; holding = !!on; if (was && !holding && o.onRelease) o.onRelease(); }, hurry: () => o.onHurry && o.onHurry(), urge() { if (!rushed) urge(); },
      measure: (key, inside) => measured.measure(key, inside), ruler: look => measured.ruler(look), flicked: key => { const q = flicks.get(key); return !!q && q.done; }, rolled: id => rolls.has(id) && !tosses.some(q => q.id === id),
      camera: (view, x) => TL.camera.create(view, Object.assign({ speed: () => t.speed() * brisk('camera'), reduced: () => !!(reducedQ && reducedQ.matches) }, x || {}, x && typeof x.moves === 'function' ? { moves: (from, to) => x.moves(from, to, t) } : null)),
    };
    for (const [name, make1] of Object.entries(BUILD)) t[name] = (...a) => Object.assign({ is: name }, make1(...a));
    // the same in every game: the way into the one menu, and from a game's main menu back to the library (only when it was opened from there)
    t.menuButton = x => t.button('', Object.assign({ open: 'menu' }, x && (x.do || x.run) ? { open: undefined } : null, x, { look: 't-menu-btn t-corner', label: 'Menu', kids: [{ is: 'box', cls: 'tl-bars' }, { is: 'box', cls: 'tl-word', kids: 'Menu' }] }));
    t.library = look => (t.lib ? t.link('‹ Library', t.home, (look ? look + ' ' : '') + 't-lib') : null);
    // the way to the game's achievements from its main menu, beside How to play and Settings (in the one menu they are one of the engine's rows)
    // (a line of its own under them; inline: on a phone only, elsewhere it stands beside them; loose: wherever its row puts it)
    t.achievements = (look, x) => { const { inline, loose, words } = x || {}; return S.goalsIn || (TL.achievements && TL.achievements.none(game.id)) ? null : t.button(words ? '' : 'Achievements', { look: ((look || '') + (loose ? '' : inline ? ' t-goals in' : ' t-goals')).trim(), kids: words, do: 'menu:achievements' }); };
    // the campaign (game.campaign; its progress is engine/modules/campaign.js's, kept by app.js)
    t.levels = () => { const F = (o.front && o.front.campaign ? o.front : ending && ending.campaign ? ending : null), G0 = game.campaign, L = F ? F.campaign.status(F.camp) : G0 && TL.campaign ? TL.campaign.open(store).status(G0) : [], next = L.findIndex(l => l.state === 'open'); return L.map((l, i) => Object.assign({}, l, { index: i, next: i === next })); };
    t.ladder = x => t.col(t.levels().map(l => { const open = l.state !== 'locked', armedNow = !!x.confirm && armed === 'level-' + l.id, note = x.note && x.note(l), streaks = x.streaks && game.rivals && game.rivals.list[l.index] ? t.streaks(l.id) : null, high = x.high && open && game.rivals && game.rivals.list[l.index] && game.rivals.high(store, l.id);
      return t.button('', { look: ['t-level', l.next ? 'next' : '', l.state === 'beaten' ? 'done' : '', open ? '' : 'locked'].filter(Boolean).join(' '), key: 'level-' + l.id, label: `Level ${l.index + 1}: ${l.name}${open ? l.state === 'beaten' ? ', beaten' : '' : ', locked'}`, confirm: !!x.confirm, go: open ? Object.assign({ level: l.id }, x.start(l)) : undefined, off: !open, why: open ? undefined : 'Beat the one before it first.',
        kids: [x.art ? t.box(x.art(l), 't-level-art') : null, t.col([t.text(l.name, 't-level-name'), armedNow ? t.text(x.confirm, 't-level-blurb') : null, l.blurb && !armedNow ? t.text(l.blurb, 't-level-blurb') : null, game.rivals && game.rivals.list[l.index] && !armedNow ? t.text(game.rivals.label(null, { camp: l.index }), 't-level-blurb t-level-label') : null, note ? t.text(note, 't-level-note') : null, high ? t.text(`${game.rivals.kind(high).name.replace(/^./, x => x.toUpperCase())}: ${game.rivals.kind(high).say(high.best)}`, 't-level-note t-level-high') : null, streaks], streaks ? 't-level-text streaked' : 't-level-text'), t.text(l.state === 'beaten' ? '✓' : open ? '▶' : '🔒', 't-level-state')] }); }), ('t-ladder ' + (x.look || '')).trim());
    t.pips = look => { const L = t.levels(), n = L.filter(l => l.state === 'beaten').length; return t.row(L.map(l => t.box(null, l.state === 'beaten' ? 't-pip on' : 't-pip')), { look: ('t-pips ' + (look || '')).trim(), label: `${n} of ${L.length} beaten` }); };
    // the pages of a main menu that has a campaign of opponents (TL.campaign.ladder): vars { page: 'home' }, 'campaign' and 'custom'
    const AGAIN = 'Tap again for a new game', kept = () => { const k = t.savedGame(); return k && !k.over ? k : null; };
    t.variant = id => !!(TL.settings.options(game, store) || {})[id];          // (is a variant of the game switched on for the next game? game.variants)
    t.again = () => (kept() && !(o.front && o.front.counts && o.front.counts()) ? AGAIN : undefined);          // (where leaving that game is a loss, a question asks instead: start, below)
    t.openers = x => { const k = kept(), look = x.look || 'big', gold = x.gold || 'go', L = k && k.state && ((game.campaign || {}).levels || [])[k.state.camp]; return [
      k ? t.button('Continue', { look: look + ' ' + gold, size: 'main', do: 'continue', note: L ? `Against ${TL.campaign.said(L.name)}` : x.own || 'Your custom game' }) : null,
      t.button('', { look: look + ' t-camp' + (k ? '' : ' ' + gold), size: k ? 'std' : 'main', set: { page: 'campaign' }, label: 'Campaign', kids: [t.text('Campaign'), t.pips()] }),
      t.button(x.word || 'Custom game', { look, size: 'std', set: { page: 'custom' }, note: x.note })]; };
    t.head = (title, look) => t.row([t.button('‹ Back', { look: look || 'chip', set: { page: 'home' } }), t.title(title, 't-where'), t.box(null, 't-gap')], 't-head');
    t.campaignPage = x => [t.head('Campaign', x.back), t.ladder(Object.assign({ confirm: t.again() }, x))];
    t.paged = (kids, key) => t.screen(kids, { look: 'front t-paged', key, whole: true, grow: key === 'custom' ? t.setGrow : 1.4 });
    // the end of a campaign game: what to say when it is won (null otherwise) and the buttons: the next opponent, the same one again, the campaign
    t.onward = (list, camp, x) => { const L = list[camp], then = x.won && list[camp + 1], look = x.look || '', gold = x.gold || 'go', cls = (...a) => a.filter(Boolean).join(' '); return {
      title: !x.won ? null : then ? `You beat ${TL.campaign.said(L.name)}!` : 'You beat the whole campaign!',
      buttons: [then ? t.button(`Next: ${TL.campaign.said(then.name)}`, { look: cls(look, gold, 't-next'), size: 'main', go: x.go(then) }) : null, t.button(x.won ? 'Play again' : 'Try again', { look: then ? cls(look, x.plain) : cls(look, gold), size: then ? 'std' : 'main', go: x.go(L) }), t.button('Campaign', { look: cls(look, x.plain), size: 'std', do: 'home', at: { page: 'campaign' } })] }; };
    if (TL.scene.how) TL.scene.how.on(t);          // (How to play in pictures: t.howTo, t.chit, t.cells)
    if (TL.scene.setup) TL.scene.setup.on(t, game);          // (the page a game is set up on: t.setUp, t.levelPick)
    if (TL.scene.rivals) TL.scene.rivals.on(t, game, S);          // (who the computer players are: t.opponent, t.face, t.about)
    // who made the game, and which version this is: the last line of every main menu, the same everywhere (the names are game.credits). A child of the screen itself; note: a line above it
    // a moment that fills the screen: on the engine's solid background, whatever its look (scene-win.js)
    t.full = (kids, x = {}) => { const q = Object.assign({}, x), c = x.back && TL.scene.win.shade(x.back); delete q.back; return Object.assign(q, { is: 'box', kids, look: ('t-full ' + (x.look || '')).trim(), style: Object.assign(c ? { '--w1': c[0], '--w2': c[1] } : {}, x.style) }); };
    t.credits = note => ({ is: 'box', cls: 't-credits', kids: [{ is: 'box', look: 't-made', kids: game.credits }, { is: 'box', look: 't-made t-build', kids: t.build }, note ? { is: 'box', kids: note } : null] });
    // the camera is on its way to this screen, closer to a thing it shares with the one before (t.comes): it is drawn as that one left it, nothing goes on by itself, and once the camera is there it is drawn again
    let comes = null; function coming(ms) { const was = comes; clearTimeout(comes); comes = null; if (ms > 0 && !t.still()) comes = setTimeout(() => { comes = null; redraw(); }, ms); else if (was) redraw(); }
    const sync = f => Object.assign(t, { view: f.view || {}, me: f.viewer >= 0 ? f.viewer : f.mine && f.mine.length ? f.mine[0] : 0, viewer: f.viewer, seats: f.seats, names: f.names, mine: f.mine, own: f.own, active: f.active || [], bots: f.bots || {}, over: false });

    // ---- the drawing's side of a part ----
    const c = drawer({
      size: key => TL.scene.drawn && TL.scene.drawn.size(key), get rolling() { return rolling; }, throws: p => inAir(p), get t() { return t; }, get stage() { return S.stage; },
      piece: (x, p, i) => c.draw(pieceOf(x, p, {}, i)),
      flick: p => TL.scene.measured.flick(flicks, p, { still: t.still(), show: (n, args) => { const e = find(n.key); if (e) e.innerHTML = c.art(n.name, [].concat(args)); }, over: () => { if (R.isConnected) redraw(); } }),
      bumped(p) { const q = tallies.get(p.key); return q && Date.now() < q.bump ? 'bump' : ''; },
      counted(p) { const q = tallies.get(p.key); return `${rich(q && q.timers.length ? q.at : p.value)}${p.of ? `<small>${rich(p.of)}</small>` : ''}`; },
      mark(n) { const m = marks.size && (marks.get(String(n.key)) || marks.get(String(n.piece))); return (m ? m.look : '') + (n.change ? changed(n) : ''); },
      art(name, args) { const f = (S.art || {})[name]; if (!f) throw new Error('table: there is no drawing "' + name + '"'); return f(...args); },
      bind(n, act) { nodes.push({ n, act }); return nodes.length - 1; },
      // is it off, picked, waiting for its second tap?
      state(n, act) {
        const st = {}, k = n.confirm ? keyOf(n) : null;
        if (act === 'tap') { st.off = !!tossing || !t.can(n.tap); st.can = !st.off; const list = G.tap[n.tap]; if (list && list[0].ui.confirm && armed === 'tap:' + n.tap) st.armed = true; }
        if (act === 'pick') { const x = sel[n.pick]; st.off = !x || (x.targets && n.piece !== undefined && !x.targets.includes(n.piece)); st.picked = (picks[n.pick] || []).includes(n.takes === undefined ? n.value : n.takes); }
        if (act === 'commit') { const x = sel[n.commit], m = (picks[n.commit] || []).length; st.off = !!tossing || !x || m < x.min || m > x.max; }
        if (n.confirm && armed === k) { st.armed = true; if (typeof n.confirm === 'string') st.words = n.confirm; }
        return st;
      },
      zone(p) {
        const z = (t.view.zones || {})[p.name] || {}, items = z.items || [];
        const inner = items.map((x, i) => c.draw(pieceOf(x, p, z, i))).join('');
        return { cls: items.length ? '' : 'empty', inner: (inner || (p.empty === undefined ? '' : typeof p.empty === 'object' ? c.draw(p.empty) : `<span class="t-none">${rich(p.empty)}</span>`)) + kids(p, c) };
      },
    });
    // a part that says what it shows (change): when that is something else than last time, it has a look for a moment
    function changed(n) { const [value, look, ms] = n.change, q = shows.get(n.key), now = Date.now(); if (!q) { shows.set(n.key, { value, until: 0 }); return ''; } if (q.value !== value) { q.value = value; q.until = now + ms; } return now < q.until ? ' ' + look : ''; }
    const keyOf = n => n.key || (n.is + ':' + (n.text || n.label || n.piece || ''));
    // one piece of a zone, as a part: the game's drawing of it, the engine's touch on it
    function pieceOf(x, p, z, i) {
      const info = typeof x === 'object' && x ? x : { id: x }, hidden = TL.zones && TL.zones.isHidden(String(info.id)), u = hidden || !TL.components ? null : TL.components.parseUid(String(info.id));
      const comp = u ? (game.components || []).find(q => q.id === u.id) : null, base = u ? u.id : String(info.id);
      const f = p.piece || (S.pieces || {})[comp && S.pieces[comp.id] ? comp.id : base.replace(/-\d+$/, '')] || (S.pieces || {})['*'];
      if (!f) throw new Error('table: how does "' + info.id + '" look? (table.pieces)');
      const n = f(Object.assign({}, info, { n: Number((/-(\d+)$/.exec(base) || [])[1]), copy: u ? u.copy : 0, comp, zone: p.name, index: i, hidden }), t); if (!n) return null;
      const act = ACTS.some(a => n[a] !== undefined), more = { key: n.key || String(info.id), piece: String(info.id) };
      if (!act && (G.tap[info.id] || n.why !== undefined)) more.tap = String(info.id);
      if (!act && !more.tap) for (const [id, q] of Object.entries(sel)) { const k = (q.targets || []).indexOf(String(info.id)); if (k >= 0) { more.pick = id; more.takes = q.values ? q.values[k] : info.id; } }
      return Object.assign({}, n, more);
    }

    // ---- the whole screen ----
    // the menu (spec/menu.md): all of it is the engine's, the same in every game: the panel, the rows, their order and words (app.js: menuItems). A game gives it colours, and its own rows their words
    const OURS = /^(back\b|keep playing|close|undo|restart|retry|new game|play with others|online|achievements|settings|report|main menu|how to play)/i;
    function menuSheet() {
      const M = S.menu || {}, say = (k, d) => (typeof M[k] === 'function' ? M[k](t) : M[k] || d), list = k => [].concat(say(k, [])).filter(Boolean), own = list('rows'), undo = list('undo');
      for (const r of own) if (r.is || !r.text || OURS.test(r.text)) throw new Error('table.menu.rows: a row is { text, open | run | set }, and never one of the engine\'s ("' + (r.text || r.is) + '")');
      const items = TL.menu ? TL.menu.items({ own, undo }) : undo.concat(own, { id: 'settings', label: 'Settings' }, { id: 'home', label: 'Main menu' });
      const rows = [{ text: 'Back to the game', look: M.back || 'go', close: true, key: 'menu-back' }].concat(items.filter(x => !(S.goalsIn && x.id === 'achievements')).map(x => Object.assign({ look: M.look }, x.text ? Object.assign({ shut: !x.open }, x) : Object.assign({ text: x.label, off: !!x.off, why: x.off || undefined, confirm: x.confirm, key: 'menu-' + x.id, icon: x.icon ? { is: 'art', src: x.icon } : undefined }, x.id === 'settings' ? { do: 'settings' } : x.id === 'home' ? ((h = say('home')) => (h && h.run ? h : Object.assign({ do: 'home' }, h)))() : { do: 'menu:' + x.id }))));
      // one under another; two by two where the screen is too low for that (a phone on its side), without the word Menu where that is still too much
      const b = Math.max(48, Math.min(64, Math.min(t.W, t.H) * .0732)), tall = (n, head) => b * (n * 1.17 + (head ? 1.45 : .75)) > t.H - 16, n = rows.length, two = t.H > 0 && t.W >= 560 && tall(n, true), low = two && tall(2 + Math.ceil((n - 2) / 2), true), odd = two && n % 2 ? n - 2 : -1;
      return { look: 't-menu-sheet' + (two ? ' two' : '') + (low ? ' low' : ''), shade: 't-menu-shade', title: 'Menu', kids: { is: 'box', look: 't-menu', kids: rows.map((r, i) => Object.assign({ is: 'button' }, r, { look: ((r.look || '') + (two && (!i || i === n - 1 || i === odd) ? ' t-wide' : '')).trim() })) } };
    }
    function sheetPart(sheet, depth) {
      if (!sheet) return null;
      const f = sheet.name === '_choose' ? (x, list) => ({ look: 'choose', kids: list.map((m, i) => ({ is: 'button', key: 'choose-' + i, text: (i + 1) + '. ' + ((m.ui && (m.ui.label || m.ui.button)) || m.move), move: m })) }) : sheet.name === 'menu' ? menuSheet : (S.sheets || {})[sheet.name] || (sheet.name === 'rival' && game.rivals ? (t, seat) => TL.scene.rivals.card(t, seat, S) : sheet.name === 'tip' ? (t, q) => ({ title: q.title, kids: [t.page(q.text), t.button('Got it', { look: 'go', close: true })] }) : null); if (!f) throw new Error('table: there is no sheet "' + sheet.name + '"');
      const x = f(t, sheet.arg); if (!x) return null; stops = stops || !!x.stops; live = depth ? live : !!x.live;
      return { is: 'box', cls: 't-shade', look: x.shade, shade: true, key: 'sheet' + (sheet.under ? '-' + sheetsUnder(sheet) : ''), swipe: x.swipe, by: x.by, close: x.stay ? undefined : true, self: true, kids: { is: 'box', cls: 't-sheet', look: x.look, key: 'sheet-' + sheet.name, kids: [x.title !== undefined ? { is: 'title', text: x.title } : null].concat(x.kids) } };
    }
    // the parts on the page that say `data-<what>`, a number in `nodes`. Only the table's own: a picture above it (data-fx: a film's actor, the camera's copy of
    // the screen it leaves, a dragged piece, a lit part) was drawn earlier, and its numbers are those of that drawing
    const own = what => [...R.querySelectorAll(`[data-${what}]`)].filter(e => !e.closest('[data-fx]'));
    const sheetsUnder = q => (q.under ? 1 + sheetsUnder(q.under) : 0), allSheets = q => (q ? allSheets(q.under).concat(sheetPart(q, sheetsUnder(q))) : []);          // (one opened over another: both are there)
    // a first-time tip as a note above the table (tipNote)
    let note = null;
    function notePart() {
      if (!S.tip || !S.tipNote || o.front || (sheet && sheet.name === 'menu') || (sheet && typeof S.tipNote !== 'function') || !t.tips.on()) return (note = null);
      const list = [].concat(S.tip(t) || []).filter(Boolean); note = list.find(q => note && q.key === note.key) || list.find(q => !t.tips.seen(q.key)) || null; if (!note) return null;
      const q = note; if (typeof S.tipNote === 'function') return { is: 'box', cls: 't-tip', key: 'tip', kids: S.tipNote(t, q) }; return { is: 'button', cls: 't-tip', key: 'tip', kids: [{ is: 'title', text: q.title }, { is: 'text', text: q.text }, { is: 'text', look: 'small', text: S.tipNote }], run: () => { t.tips.see(q.key); note = null; } };
    }
    function redraw() {
      if (!frame && !o.front) return; stops = live = false;
      if (S.tip && !S.tipNote && !o.front && !sheet && !ending && t.tips.on()) { const q = [].concat(S.tip(t) || []).find(q => q && !t.tips.seen(q.key)); if (q) { t.tips.see(q.key); sheet = { name: 'tip', arg: q }; } }
      const M = S.motion, before = M && !t.still() ? (!o.front && arriving ? arriving : TL.motion.snap(R, '[data-piece]')) : null; if (!o.front) arriving = null; if (before && dropped && before.has(dropped.key)) before.set(dropped.key, dropped.at); dropped = null;
      const at = S.camera && S.camera.at(t), views = !at ? [] : typeof at === 'object' ? Object.entries(at).filter(([, p]) => p) : [['view', at]], view = k => R.querySelector(`[data-key="${CSS_ESC(k)}"]`);
      const camOf = k => { let q = cams.get(k); if (!q || !q.view.isConnected) { const e = view(k); q = e ? { view: e, go: t.camera(e, S.camera) } : null; if (q) cams.set(k, q); else cams.delete(k); } return q; };
      for (const [k, place] of views) { const q = camOf(k); if (q) q.go.before(place, { left }); }
      const dealt = new Set(R.querySelectorAll('[data-deals]')), was = new Set(own('drawn'));
      const veil = soon(); measured.settled(paint); just = null;
      if (TL.scene.drawn) TL.scene.drawn.run(R, own('drawn'), nodes, was, sprites, { at: where, still: t.still(), speed: t.speed(), draw: c.draw }); lifted(); count(); for (const e of own('loose')) TL.scene.loose.place(R, e, nodes[+e.dataset.loose].n, loose, t.still()); for (const e of own('spin')) TL.scene.sides.spin(e, t.still());
      for (const [k, place] of views) { const q = camOf(k); if (q) q.go.after(place); } point(); deal([...R.querySelectorAll('[data-deals]')].filter(e => !dealt.has(e)));
      for (const e of own('field')) { const v = String(nodes[+e.dataset.field].n.value === undefined ? '' : nodes[+e.dataset.field].n.value); if (e.value !== v) e.value = v; }
      if (before && (before.size || M.from)) glide(before, M === true ? {} : M);
      if (S.drawn) S.drawn(t);
      if (film && !film.on && !telling) roll();
      if (later.length && !telling) { const list = later; later = []; effects(list); }
      TL.scene.win.colours(R, S.back); launch(); party(veil); resumed(); const cue = o.front ? S.frontCue : frame && S.cue; if (cue) cued((sheet && !live) || setting || rolling || comes ? null : cue(t)); if (rushing) hastens(); if (fast) quicken();
      rest();
    }
    // the page brought in line with the parts as they are now
    function paint() {
      nodes = []; if (frame) touch(frame);
      if (toast && S.place && !o.front) { const on = String(S.place(t)); if (toastOn === null) toastOn = on; else if (on !== toastOn) toast = ''; }          // (said on another screen than this one: it is over)
      const tip = notePart(), tree = [].concat((o.front ? S.front : S.screen)(t), tip, allSheets(sheet), toast ? { is: 'box', cls: 't-toast', kids: toast } : null);
      const T = doc.createElement('template'); T.innerHTML = `<div>${c.draw(tree)}</div>`;
      if (S.stage) R.style.setProperty('--s', Math.min(t.W / S.stage.w, t.H / S.stage.h));
      if (S.sizes) for (const [k, v] of Object.entries(S.sizes(t))) R.style.setProperty(k, v);
      const next = T.content.firstChild; for (const a of R.attributes) next.setAttribute(a.name, a.value);
      if (doc !== T.content.ownerDocument) doc.adoptNode(next);
      morph(R, next); crop(R); if (R.querySelector('[data-whole] [data-fit]')) fits(); wholes(); fits();          // (what fills the room left over is sized first, so a screen on show whole is not measured with pieces that are too big)
    }
    const measured = TL.scene.measured.create(R, { find: k => find(k), draw: k => c.draw(k) }), find = key => R.querySelector(`[data-key="${CSS_ESC(key)}"]`) || R.querySelector(`[data-piece="${CSS_ESC(key)}"]`);
    function where(key) { const e = find(key); if (!e) return null; const r = e.getBoundingClientRect(), o = R.getBoundingClientRect(); return { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, w: r.width, h: r.height }; }
    // a pop-up that belongs to a part of the table: under it or above it, with an arrow, the part lit
    function point() {
      const E = R.querySelector('[data-by]'), q = E && where(E.dataset.by); if (!q) return;
      const up = q.y > R.clientHeight * .55, put = (cls, make, s) => { let e = E.querySelector(':scope > .' + cls); if (!e) { e = make(); e.classList.add(cls); e.dataset.fx = '1'; e.setAttribute('aria-hidden', 'true'); E.appendChild(e); } Object.assign(e.style, s); };
      E.style.alignItems = up ? 'flex-end' : 'flex-start'; E.style[up ? 'paddingBottom' : 'paddingTop'] = Math.round((up ? R.clientHeight - q.y : q.y) + q.h / 2 + 34) + 'px';
      put('t-arrow', () => { const e = doc.createElement('div'); e.textContent = up ? '▼' : '▲'; return e; }, Object.assign({ left: Math.round(q.x) + 'px' }, up ? { bottom: Math.round(R.clientHeight - q.y + q.h / 2 + 2) + 'px' } : { top: Math.round(q.y + q.h / 2 + 2) + 'px' }));
      put('t-lit', () => { const e = find(E.dataset.by).cloneNode(true); for (const x of [e, ...e.querySelectorAll('*')]) for (const a of ['data-n', 'data-key', 'data-piece']) x.removeAttribute(a); return e; }, { left: q.x - q.w / 2 + 'px', top: q.y - q.h / 2 + 'px', width: q.w + 'px', height: q.h + 'px' });
    }
    // films (scene-film.js); left: how the parts it moved stood when it ended, for the camera's copy if the table goes to another place right then
    let left = null;
    function shoot(name, x) { if (name === null) { cut(); return false; } if (t.still() && !(x.told && t.speed() >= .1)) return false; cut(); film = { name, x, on: null, settling: false }; if (!telling) redraw(); return true; }
    function roll() {          // (its clock is one that a touch can make faster: wait)
      const f = film, made = f.x.make ? f.x.make(where) : [], actors = made && t.still() ? made.map(a => Object.assign({}, a, { moves: [] })) : made, sp = t.speed(); f.k = 0; f.ts = actors ? (f.x.moments || []).map(([ms], i) => wait(() => { if (film === f) { if (moments(f, i + 1)) redraw(); } }, ms * sp, 'film', f.name)) : []; f.on = actors ? TL.scene.film.play(R, actors, { find, draw: c.draw, css, speed: sp, high: f.x.high }) : { stop() {} };
      const over = () => { f.settling = true; left = f.on.stop(); moments(f); telling++; try { if (f.x.landed) f.x.landed(t); } finally { telling--; } redraw(); left = null; if (film === f) f.timer = wait(() => { if (film === f) wrap(); }, (f.x.settle || 0) * sp, 'film', f.name); };
      f.timer = wait(() => { if (film === f) over(); }, actors ? f.x.ms * sp : 0, 'film', f.name);
    }
    // (what happens on the table during a film, in its order; those that are left, when it is taken to its end)
    function moments(f, upTo = 99) { const list = f.x.moments || []; let shows = false; telling++; try { while (f.k < Math.min(upTo, list.length)) if (list[f.k++][1](t) !== false) shows = true; } finally { telling--; } return shows; }
    // a story in steps (scene-film.js): each is a film; a touch while it plays goes on to the next step at once, and a step that has played to its end stays as it is until a touch
    let walk = null;
    function steps(name, x) { walk = null; cut(); if (name === null) { if (!telling) redraw(); return; } walk = { name, x, i: -1, waits: false }; onward(); }
    function onward() {
      const w = walk; if (!w) return; w.i++; w.waits = false;
      const f = w.x.show(t, w.i); if (!f) { walk = null; telling++; try { if (w.x.over) w.x.over(t); } finally { telling--; } if (!telling) redraw(); return; }
      const end = t => { if (walk === w) w.waits = true; if (f.landed) f.landed(t); };
      if (t.still() || !shoot(w.name, Object.assign({}, f, { lets: true, landed: end }))) { telling++; try { for (const [, run] of f.moments || []) run(t); end(t); } finally { telling--; } if (!telling) redraw(); }          // (reduced motion, or no time at all: the step as it ends)
    }
    function cut() { if (!film) return false; const f = film; film = null; stop(f.timer); (f.ts || []).forEach(stop); if (f.on) { const q = f.on.stop(); if (!f.settling) left = q; } return f; }
    function wrap() { const f = cut(); if (!f) return; moments(f); if (!f.settling && f.x.landed) { telling++; try { f.x.landed(t); } finally { telling--; } } t.tell(); if (f.x.then) f.x.then(t); redraw(); left = null; }
    const bump = (x, q) => { q.bump = Date.now() + 600; x.classList.remove('bump'); void x.offsetWidth; x.classList.add('bump'); };
    // numbers that count up to what they are now
    function count() {
      for (const e of own('count')) {
        const p = nodes[+e.dataset.count].n, q = tallies.get(p.key) || { at: p.value, to: p.value, timers: [] }; tallies.set(p.key, q); if (p.value === q.to) continue;
        q.timers.forEach(stop); q.timers = []; const from = q.to, d = p.value - from, n = p.down ? Math.abs(d) : d, up = d > 0 ? 1 : -1, step = typeof p.step === 'function' ? p.step(n) : p.step || 80; q.to = p.value; if (!(n > 0) || p.now || t.still()) { q.at = p.value; continue; }
        if (p.over) {
          const t0 = Date.now() + (p.delay || 0) * t.speed(), ms = p.over * t.speed() * brisk('count', p.key), end = Date.now() + 1e4;
          const run = () => { const u = Math.max(0, Math.min(1, (Date.now() - t0) / ms)), x = R.querySelector(`[data-count][data-key="${CSS_ESC(p.key)}"]`); q.at = Math.round(from + up * n * (1 - Math.pow(1 - u, 3))); if (u >= 1 || Date.now() > end) q.timers = []; else q.timers = [setTimeout(run, 16)]; if (!x) return;
            x.innerHTML = c.counted(Object.assign({}, p, { value: q.at })); if (u >= 1) { bump(x, q); } };
          q.at = from; q.over = true; q.timers = [setTimeout(run, 0)]; e.innerHTML = c.counted(p); continue;
        }
        q.at = from; for (let k = 1; k <= n; k++) q.timers.push(wait(() => {
          q.at = from + up * k; if (k === n) q.timers = []; const x = R.querySelector(`[data-count][data-key="${CSS_ESC(p.key)}"]`); if (!x) return;
          x.innerHTML = c.counted(Object.assign({}, p, { value: q.at })); bump(x, q);
        }, (p.delay || 0) + (k - 1) * step, 'count', p.key));
        e.innerHTML = c.counted(p);
      }
    }
    // is the table out of sight? then a game with a clock stops it
    let stops = false, live = false, gone = false, setting = false, resting = null;
    function rest() { const on = stops || gone || setting || !!doc.hidden; if (!S.pause || o.front || !frame || on === resting) return; resting = on; S.pause(t, on); }
    // new cards that are dealt: face down, then turned up, one after another
    function deal(list) {
      if (t.still()) return;
      for (const e of list) { const d = +e.dataset.deals, i = e.querySelector('.t-in'), q = i && i.animate && root.getComputedStyle(i); if (q) i.animate([{ transform: 'rotateY(180deg)' }, { transform: 'none' }], { duration: parseFloat(q.transitionDuration) * 1000, delay: d, fill: 'backwards', easing: q.transitionTimingFunction }); hop([e], { delays: [d] }); }
    }
    function hop(list, f) { list.forEach((e, i) => { if (e && e.animate) e.animate([Object.assign({ scale: f.appear ? .2 : 1, easing: 'ease-in-out' }, f.appear && { opacity: 0 }), Object.assign({ scale: f.size || 1.07, offset: f.at || .45, easing: 'ease-in-out' }, f.appear && { opacity: 1 }), Object.assign({ scale: 1 }, f.appear && { opacity: 1 })], { duration: f.ms || 460, delay: (f.delays || [])[i] || f.delay || 0, fill: 'backwards' }); }); }
    // a screen that is on show whole (its `whole`): as big as it goes, up to its own size
    function wholes() {
      for (const E of R.querySelectorAll('[data-whole]')) {
        if (E.closest('[data-fx]')) continue; const W = R.clientWidth, H = R.clientHeight, least = +E.dataset.whole, most = +E.dataset.grow || 1; if (!W || !H) continue;
        const put = k => { E.style.setProperty('--grow', k); Object.assign(E.style, k === 1 ? { width: '', height: '', right: '', bottom: '', transform: '', transformOrigin: '' } : { width: W / k + 'px', height: H / k + 'px', right: 'auto', bottom: 'auto', transform: `scale(${k})`, transformOrigin: '0 0' }); };
        // (what lies in the middle of its screen sticks out at the top, too, and a scroll height knows nothing of that)
        // (nor does it know of the room kept for the last line, t.credits: nothing may stand on it)
        const foot = [...E.children].some(e => e.classList.contains('t-credits')), floor = () => E.clientHeight - (foot ? (parseFloat(root.getComputedStyle(E).paddingBottom) || 0) - 4 : 0);
        const fits = () => E.scrollHeight <= E.clientHeight + 1 && (!foot || [...E.children].every(e => e.offsetTop === undefined || e.offsetTop + e.offsetHeight <= floor() || root.getComputedStyle(e).position === 'absolute')) && [...E.children].every(e => e.offsetTop === undefined || e.offsetTop >= -1 || root.getComputedStyle(e).position === 'absolute');
        // (growing: nothing may stick out sideways either, and a list in it that scrolls keeps showing all of itself)
        const sides = () => [...E.children].filter(e => e.offsetLeft !== undefined && root.getComputedStyle(e).position !== 'absolute').map(e => Math.min(10, e.offsetLeft, E.clientWidth - e.offsetLeft - e.offsetWidth)); let first = null;
        const roomy = () => fits() && sides().every((x, i) => x >= first[i] - .5) && [...E.children].every(e => e.offsetTop === undefined || root.getComputedStyle(e).position === 'absolute' || (e.offsetTop >= 10 && e.offsetTop + e.offsetHeight <= Math.min(floor(), E.clientHeight - 6))) && E.scrollWidth <= E.clientWidth + 1 && [...E.querySelectorAll('.t-scroll')].every(e => e.scrollHeight <= e.clientHeight + 1);
        E.style.overflowY = ''; E.removeAttribute('data-scrolls'); put(1); if (fits()) { first = sides(); if (most > 1 && roomy()) { let a = 1, b = most; put(b); if (!roomy()) { for (let i = 0; i < 6; i++) { const k = (a + b) / 2; put(k); if (roomy()) a = k; else b = k; } put(Math.floor(a * 1000) / 1000); } } continue; }
        let lo = least, hi = 1; put(lo); if (!fits()) { put(1); E.style.overflowY = 'auto'; E.setAttribute('data-scrolls', ''); E.style.touchAction = 'pan-y'; continue; }
        for (let i = 0; i < 7; i++) { const k = (lo + hi) / 2; put(k); if (fits()) lo = k; else hi = k; } put(Math.floor(lo * 1000) / 1000);
      }
    }
    // the biggest pieces that fit in a part (its `fit`)
    function fits() {
      for (const { el: E, f } of [...R.querySelectorAll('[data-fit]')].map(E => ({ el: E, f: JSON.parse(E.dataset.fit) }))) {
        const [px, py] = f.pad || [0, 0], W = E.clientWidth - px, H = E.clientHeight - py, g = f.gap || 0;
        if (f.wide) {
          if (W <= 0 || H <= 0) continue; const cw = (W - g * (f.cols - 1)) / f.cols, ch = (H - g * (f.lines - 1)) / f.lines, w = Math.max(1, Math.min(cw, ch * f.wide)), h = Math.max(1, Math.min(ch, Math.min(w, f.max || w) / f.tall));
          E.style.setProperty('--w', Math.floor(Math.min(w, f.max || w)) + 'px'); E.style.setProperty('--h', Math.floor(h) + 'px'); E.style.setProperty('--g', g + 'px'); continue;
        }
        const w = Math.floor(Math.min((W - g * (f.cols - 1)) / f.cols, (H - g * (f.lines - 1)) / f.lines / (f.ratio || 1.4)) * 10) / 10;
        E.style.setProperty('--w', Math.max(f.min || 10, w) + 'px'); E.style.setProperty('--g', g + 'px');
      }
    }
    // pieces that changed place glide there; ones that were not here come in as the game says
    function glide(before, M) {
      const news = [...R.querySelectorAll('[data-piece]')].filter(e => e.dataset.key && !before.has(e.dataset.key)), turning = e => e.dataset.drawn && (nodes[+e.dataset.drawn] || { n: {} }).n.enter;          // (one that turns over as it comes in has its own way in)
      const from = e => { const z = e.closest('[data-zone]'), k = M.from(e.dataset.piece, z ? z.dataset.zone : ''); return k ? R.querySelector(`[data-key="${CSS_ESC(k)}"]`) : undefined; };
      TL.motion.play(R, before, { sel: '[data-piece]', ms: (typeof M.ms === 'function' ? M.ms(t) : M.ms) || 380, above: M.above, mark: M.glow ? undefined : null, from, easing: M.easing, only: e => (before.has(e.dataset.key) || !!M.from) && (!M.only || M.only(e.dataset.piece, t)) });
      if (M.enter) news.forEach((e, i) => { if (e.animate && !turning(e)) e.animate([{ transform: M.enter === 'right' ? 'translateX(60vw)' : 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: i * 18, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' }); });
    }
    // somebody won: the party (table.won, scene-win.js), once for each thing that is won; a game that was won before it was opened has had its own
    let partied = null, opened = null, cheered = null;
    // is it about to begin with this drawing? Then the table as it is now stays in front of the end screen until the party is over, so that nobody sees the results for a moment first
    // (Patrick, January 1, 2027: "2 screens that pop up when you win. The first one appears for a fraction of a second and then gets covered up by the second one")
    function soon() {
      if (!S.won || o.front || !frame || rolling || film || making || t.still() || opened !== playing || away()) return null;
      const w = S.won(t); if (!w || w.lost || w.small || String(w.key) === partied) return null; cheered = playing; return TL.scene.win.before(R);
    }
    function party(veil) {
      if (!S.won || o.front || !frame || rolling || film || making || away()) { if (veil) veil.remove(); return; }
      const w = S.won(t) || null, k = w && String(w.key), old = opened !== playing; opened = playing;
      if (k === partied) { if (veil) veil.remove(); return; } partied = k; if (!w || old) return;
      if (w.sound !== false) t.sound(w.sound || (w.lost ? 'lose' : w.small ? 'win' : 'fanfare')); if (w.lost) return; effects(TL.scene.win.party(w));
      if (!w.small && !t.still()) TL.scene.win.show(R, w, veil, S.back); else if (veil) veil.remove();
    }
    // what happens by itself at this moment of the game
    const cues = new Map();          // (key: its timer, for each that has started)
    const calm = () => { for (const q of cues.values()) stop(q.timer); cues.clear(); };
    function cued(list) {
      const all = [].concat(list || []).filter(Boolean), gone = [...cues.keys()].filter(k => !all.some(q => q.key === k)), come = all.filter(q => !cues.has(q.key));
      if (rushing && (!all.some(q => !q.waits) || --rushing <= 0)) rushing = 0;
      if (!gone.length && !come.length) return;
      for (const k of gone) { stop(cues.get(k).timer); cues.delete(k); } R.parentNode && R.querySelectorAll('.t-bits:not(.high)').forEach(b => b.remove());
      for (const q of come) {
        const me = {}; cues.set(q.key, me); if (q.sound) t.sound(q.sound); if (q.fx) effects(q.fx);
        const n = typeof q.move === 'function' ? Object.assign({}, q, { move: q.move() || undefined }) : q, act = ACTS.find(a => n[a] !== undefined);
        if (!act) continue;
        const go = () => { if (!R.isConnected || cues.get(q.key) !== me) return; if (away()) { cues.delete(q.key); return; } if (o.busy && o.busy()) { me.timer = setTimeout(go, 400); return; } run({ n, act }, null, true); };          // (it waits behind the engine's own screens: the game log, playing online)
        me.go = go; me.waits = !!q.waits; me.moves = act !== 'run'; me.front = !!o.front; me.key = q.key; me.least = q.least || 0; me.timer = wait(go, rushing && hurries(me) ? me.least : q.ms || 0, me.waits || me.front ? null : me.moves ? 'move' : 'cue', q.key, me.least);
      }
    }
    // a touch does not wait for what still moves (S.rush). Says whether there was anything to wait for
    let rushing = 0, rushed = false; const HASTE = S.rush === false ? null : S.rush || {}, MANY = 60;          // (MANY: what goes on for ever by itself is not chased for ever)
    const keeps = k => !!(HASTE && HASTE.keeps && HASTE.keeps(k)), hurries = q => !!q.go && !q.waits && !q.front && (!q.moves || !!HASTE.moves) && tapDoes(q.moves ? 'move' : 'cue', q.key) === 'skip';
    // what moves by itself and comes to an end: not a sprite, nor the party, nor a note, nor a change of colour or size as the theme has it
    function passing() {
      const list = []; if (!R.getAnimations) return list;
      for (const a of R.getAnimations({ subtree: true })) {
        const e = a.effect && a.effect.target, time = a.effect && a.effect.getComputedTiming(); if (!e || !time || !isFinite(time.endTime) || a.playState === 'finished' || a.playState === 'idle' || (a.transitionProperty && !e.closest('.t-loose')) || e.closest('.t-sprite, .t-bits, .t-win, .t-toast')) continue;
        if (e.closest('.t-film')) { if (film) list.push([a, 'film', film.name, time]); continue; }
        if (a.animationName && !/^t-turn/.test(a.animationName) && !(HASTE.also && e.matches(HASTE.also))) continue;          // (t-turn…: a card that turns up, scene-sides.js)
        const on = e.closest('[data-piece], [data-key]'); list.push([a, 'fly', on ? on.dataset.piece || on.dataset.key : '', time]);
      }
      return list;
    }
    function hastens() {
      let n = 0;
      for (const [a, kind, key, time] of passing()) { if (kind === 'film' || tapDoes(kind, key) !== 'skip') continue; if (time.endTime - (a.currentTime || 0) > 90) n++; try { a.finish(); } catch (x) { /* it never began */ } }
      return n;
    }
    // ---- faster instead of at once (rush: mine, theirs) ----
    // whose turn it is for this screen: another player's, when nobody here may act
    const theirs = () => !!frame && !o.front && !frame.over && !!(frame.active || []).length && !frame.active.some(i => (frame.mine || []).includes(i));
    // what the touch does to this thing: as the game says, or else: faster, with nothing left out; but there at once when the touch is on something that acts (the player goes on), and dice always (what
    // they show is seen). acts: that touch
    let acts = false, came = 0, hurried = 0;
    const rival = () => !HASTE.moves && [...cues.values()].some(q => q.go && q.moves);          // (a game that plays its computer players by a cue: their move is on its way, whoever may touch what)
    const tapDoes = (kind, key) => { const on = theirs(), w = HASTE && (on ? HASTE.theirs : HASTE.mine); return (typeof w === 'function' ? w({ kind, key }, t) : w) || (kind === 'dice' || (!on && ((acts && !rival()) || kind === 'camera' || (kind === 'film' && /^pile-/.test(key)))) ? 'skip' : 'faster'); };
    let fast = null; const SPEED = (HASTE && HASTE.speed) || 2, brisk = (kind, key) => (fast && tapDoes(kind, key) === 'faster' ? 1 / SPEED : 1), whose = () => (frame ? [playing, frame.over, frame.active].join() : '');
    // a timer that a touch can make faster. kind: as above; null: never (it is to be read). least: not sooner than this, whatever is touched
    const clocks = new Set(), stop = q => { if (q && q.arm) { clearTimeout(q.id); clocks.delete(q); } else clearTimeout(q); };
    function wait(run, ms, kind, key, least) {
      const q = { kind, key, least: least || 0, quick: false }; q.arm = left => { clearTimeout(q.id); q.at = Date.now(); q.ms = left; q.id = setTimeout(() => { clocks.delete(q); run(); }, left); }; clocks.add(q);
      const b = kind ? brisk(kind, key) : 1; q.quick = b < 1; q.arm(q.quick ? Math.max(ms * b, Math.min(ms, q.least)) : ms); return q;
    }
    const sooner = (q, over) => { const gone = Date.now() - q.at, left = Math.max(0, Math.min(q.ms - gone, Math.max((q.ms - gone) / over, q.least - gone))); q.least = Math.max(0, q.least - gone); q.arm(left); };
    // what moves now and may go faster does; says whether there was anything
    function quicken() {
      let n = 0; for (const q of [...clocks]) if (q.kind && tapDoes(q.kind, q.key) === 'faster') { n++; if (!q.quick) { q.quick = true; sooner(q, SPEED); } }
      for (const [a, kind, key] of passing()) if (tapDoes(kind, key) === 'faster') { n++; if (a.playbackRate === 1) try { a.updatePlaybackRate(SPEED); } catch (x) { /* not here: it ends at its own pace */ } }
      return n;
    }
    function faster() {
      const other = theirs(), moves = other && tapDoes('move') === 'faster'; if (!quicken() && !moves) return false;
      if (!fast) { fast = { who: whose(), other }; if (moves && o.onFast) o.onFast(SPEED); if (!other) settles(); } return true;
    }
    function slower() { if (!fast) return; fast = null; if (o.onFast) o.onFast(1); }
    // (in a turn of one's own it lasts until all lies still)
    function settles() { setTimeout(() => { if (!fast || fast.other) return; if (!R.isConnected || (!passing().length && ![...clocks].some(q => q.kind))) slower(); else settles(); }, 200); }
    function rush() {
      if (!HASTE || (!frame && !o.front) || rushing || (HASTE.when && !o.front && !HASTE.when(t))) return false;
      const sped = faster(); if (film || walk) return false;
      let n = 0, seen = true; for (const [k, q] of cams) if (tapDoes('camera', k) === 'skip' && q.go.hurry()) n++;
      n += hastens(); let had = false; for (const k of [...marks.keys()]) if (!keeps(k) && tapDoes('mark', k) === 'skip') { marks.delete(k); had = true; }
      for (const q of tosses.slice()) if (q.go && Date.now() - q.at > 300 && tapDoes('dice') === 'skip') { n++; seen = false; landed(q); }
      const now = seen ? [...cues.values()].filter(hurries) : []; if (now.length) { rushing = MANY; for (const q of now) if (q.timer && q.timer.arm) sooner(q.timer, Infinity); }
      const counting = [...tallies].some(([k, q]) => q.timers.length && tapDoes('count', k) === 'skip');
      if (counting) t.tell(); else if (had) redraw(); return !!(n || had || now.length || counting || sped);
    }
    // a touch on nothing while a computer player thinks: its next move now (only that one: each is there to be seen)
    function urge() {
      if (!HASTE || !frame || o.front || t.ending || rolling || (HASTE.when && !HASTE.when(t))) return;
      if (tapDoes('move') === 'faster') return;          // (it goes faster already: rush)
      const q = [...cues.values()].find(x => x.go && !x.waits && x.moves); if (q) { if (q.timer && q.timer.arm && q.timer.least > Date.now() - q.timer.at) { sooner(q.timer, Infinity); return; } stop(q.timer); q.go(); } else if (o.onUrge) o.onUrge();
    }
    // (behind the main menu: nothing goes on by itself there)
    const away = () => { for (let e = R; e; e = e.parentElement) if (e.style.display === 'none') return true; return false; };
    let later = [], telling = 0;          // (effects asked for while a move is told)
    function effects(list) {
      if (!telling && TL.say) for (const f of [].concat(list || [])) if (f.kind === 'say') { const e = TL.say(R, f.text, f); if (e) e.dataset.fx = '1'; }
      if (t.still() && !telling) return;
      if (telling) { later = later.concat(list || []); return; }
      const one = id => R.querySelector(`[data-piece="${CSS_ESC(id)}"]`) || R.querySelector(`[data-key="${CSS_ESC(id)}"]`);
      for (const x of [].concat(list || [])) {
        const f = typeof x === 'string' ? { kind: x } : x, W = R.clientWidth, H = R.clientHeight;
        if (f.kind === 'wave') R.querySelectorAll(f.zone ? `[data-zone="${CSS_ESC(f.zone)}"] [data-piece]` : '[data-piece]').forEach((e, i) => { if (e.animate) e.animate([{ transform: 'none' }, { transform: 'translateY(-14%) scale(1.08)' }, { transform: 'none' }], { duration: 420, delay: i * (f.each || 45), iterations: f.times || 1 }); });
        if (f.kind === 'confetti') {
          const box = doc.createElement('div'), ms = f.ms || 1500; box.className = 't-bits' + (f.high ? ' high' : ''); box.dataset.fx = '1'; R.appendChild(box); setTimeout(() => box.remove(), ms * 1.3 + 80);          // (gone once it has fallen: left under the edge, it was back on an iPad turned upright)
          for (let i = 0; i < (f.n || 36); i++) { const b = doc.createElement('i'), x0 = Math.random() * W; b.style.background = f.colours[i % f.colours.length]; b.style.left = x0 + 'px'; box.appendChild(b);
            if (b.animate) b.animate([{ transform: 'translateY(-30px) rotate(0)' }, { transform: `translate(${(Math.random() - .5) * 160}px,${H + 40}px) rotate(${Math.random() * 1440 - 720}deg)` }], { duration: ms * (.55 + Math.random() * .4), delay: Math.random() * ms * .3, fill: 'both', easing: 'cubic-bezier(.3,.2,.7,1)' }); }
        }
        if (f.kind === 'fireworks') {
          const box = doc.createElement('div'), n = f.n || 6, ms = f.ms || 3000; box.className = 't-bits fire' + (f.high ? ' high' : ''); box.dataset.fx = '1'; R.appendChild(box); setTimeout(() => box.remove(), ms + 1900);
          for (let k = 0; k < n; k++) {
            const x0 = W * (.12 + .76 * ((k * .618 + Math.random() * .2) % 1)), y0 = H * (.1 + Math.random() * .35), colour = f.colours[k % f.colours.length], delay = ms * k / n, far = Math.min(W, H) * (.16 + Math.random() * .1), put = look => { const b = doc.createElement('i'); b.className = look; b.style.cssText = `left:${x0}px;top:${y0}px;--c:${colour}`; box.appendChild(b); return b.animate ? b : null; };
            const up = put('up'); if (up) up.animate([{ transform: `translateY(${H - y0}px) scaleY(3)`, opacity: 1 }, { transform: 'none', opacity: .6 }], { duration: 520, delay, easing: 'cubic-bezier(.1,.7,.4,1)', fill: 'backwards' }).onfinish = () => up.remove();
            for (let i = 0; i < 22; i++) { const b = put('spark'), a = i / 22 * Math.PI * 2, d = far * (i % 2 ? 1 : .62); if (b) b.animate([{ transform: 'scale(1.4)', opacity: 0 }, { opacity: 1, offset: .01 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px)`, opacity: 1, offset: .55, easing: 'ease-in' }, { transform: `translate(${Math.cos(a) * d * 1.1}px,${Math.sin(a) * d * 1.1 + far * .45}px) scale(.2)`, opacity: 0 }], { duration: 1300, delay: delay + 500, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' }); }
          }
        }
        if (f.kind === 'flash' || f.kind === 'burst') TL.scene.loose.effect(f, R, loose);
        const of = [].concat(f.of || []).map(one);
        if (f.kind === 'light') for (const e of of) if (e && e.animate) e.animate([{ filter: 'brightness(2.4)' }, { filter: 'none' }], { duration: f.ms || 900, easing: 'ease-out' });
        if (f.kind === 'fly') { const a = one(f.from), b = one(f.to); if (a && b && a.animate) { const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(), Z = R.getBoundingClientRect(), e = doc.createElement('div'); e.className = f.look || ''; e.dataset.fx = '1'; e.style.cssText = css(Object.assign({ position: 'absolute', left: A.left - Z.left + 'px', top: A.top - Z.top + 'px', pointerEvents: 'none' }, f.style)); R.appendChild(e);
          e.animate([{ transform: 'none' }, { transform: `translate(${B.left + B.width / 2 - A.left - A.width / 2}px, ${B.top + B.height / 2 - A.top - A.height / 2}px) rotate(200deg) scale(.7)` }], { duration: f.ms || 480, easing: 'ease-in' }).onfinish = () => e.remove(); } }
        if (f.kind === 'keys') for (const id of [].concat(f.of)) { const e = one(id), keys = e && e.animate && (typeof f.keys === 'function' ? f.keys(where, where(id)) : f.keys); if (keys) e.animate(keys, { duration: (f.ms || 400) * t.speed(), delay: (f.delay || 0) * t.speed(), easing: f.ease || 'ease-out', fill: 'backwards' }); }
        if (f.kind === 'hop') hop(of, f);
        if (f.kind === 'rise') for (const id of [].concat(f.of)) { const q = where(id); if (!q) continue; const e = doc.createElement('div'); e.className = 't-rise ' + (f.look || ''); e.dataset.fx = '1'; e.textContent = f.text; e.style.left = q.x + 'px'; e.style.top = q.y + 'px'; R.appendChild(e); if (!e.animate) { e.remove(); continue; }
          e.animate([{ transform: 'translate(-50%,-30%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-60%) scale(1.25)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-75%) scale(1)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,-150%) scale(.9)', opacity: 0 }], { duration: (f.ms || 1000) * t.speed(), delay: (f.delay || 0) * t.speed(), fill: 'both', easing: 'ease-out' }).onfinish = () => e.remove(); }
        if (f.kind === 'no') for (const e of of) if (e && e.animate) e.animate([[0, 0], [-7, -2], [7, 2], [-4, 0], [0, 0]].map(([x, a], i) => ({ translate: x + 'px 0', rotate: a + 'deg', offset: [0, .2, .45, .7, 1][i], easing: 'ease-out' })), { duration: f.ms || 380 });
        if (f.kind === 'shake' && f.zone) { const e = R.querySelector(`[data-zone="${CSS_ESC(f.zone)}"]`), b = f.by || 5; if (e && e.animate) e.animate([0, -b, b, -b * .4, 0].map((x, i) => ({ translate: x + 'px 0', offset: [0, .25, .55, .8, 1][i], easing: 'ease-out' })), { duration: f.ms || 380 }); continue; }
        if (f.kind === 'shake' && f.delay) { setTimeout(() => effects([Object.assign({}, f, { delay: 0 })]), f.delay); continue; }
        if (f.kind === 'shake') { R.classList.remove('t-shake'); void R.offsetWidth; R.classList.add('t-shake'); setTimeout(() => R.classList.remove('t-shake'), 600 * t.speed()); }
      }
    }
    // the card about an opponent is open: the computer players wait, and nobody's move puts it away (scene-rivals.js). In a game with waits, any pop-up
    const reading = () => !!sheet && ((!!S.waits && !live) || (sheet.name === 'rival' && !!game.rivals) || sheet.name === 'tip');          // (a first-time tip waits to be read: a computer's move does not shut it)
    // something to look at first (waits): when it is done the computer players go on
    let waited = false; const waiting = () => { try { return !!(S.waits && frame && !o.front && S.waits(t)); } catch (e) { return false; } };
    function resumed() { const was = waited; waited = waiting(); if (was && !waited && o.onRelease) setTimeout(() => { if (R.isConnected) o.onRelease(); }, 0); }
    // the moves that may be made now, with their hints
    function touch(f) {
      const list = (f.moves || []).map(m => (m.ui || !S.ui ? m : Object.assign({}, m, { ui: S.ui(m, t) || undefined }))).concat((f.moves || []).length || game.table.anytime ? (S.moves ? S.moves(t) || [] : []) : []);
      sel = {};
      for (const m of list) if (m.ui && m.ui.select) sel[m.ui.id || m.ui.button || m.move] = { mv: m, targets: m.ui.select.map(String), values: m.ui.values, min: m.ui.min === undefined ? 1 : m.ui.min, max: m.ui.max === undefined ? m.ui.select.length : m.ui.max, arg: m.ui.arg || 'pieces', inOrder: m.ui.inOrder };
      for (const id of Object.keys(picks)) if (!sel[id]) delete picks[id]; else if (sel[id].values) picks[id] = picks[id].filter(v => sel[id].values.includes(v));          // (what was picked for a move that is gone)
      G = TL.tabletop.gestures(list.filter(m => !(m.ui && m.ui.select)));
    }
    function render(f) {
      const text = JSON.stringify(f.view), outside = !making && text !== last, was = f.playing === playing && frame ? t.view : null;
      if (outside && rolling) settle();
      if (f.playing !== playing) { playing = f.playing; for (const k of Object.keys(t.v)) delete t.v[k]; Object.assign(t.v, typeof S.vars === 'function' ? S.vars() : S.vars); for (const q of tallies.values()) q.timers.forEach(stop); tallies.clear(); shows.clear(); tosses.slice().forEach(catches); rolls.clear(); if (hand && hand.held) hand.held.stop(); hand = null; cut(); covering = null; waited = false; }
      if (f.viewer >= 0) covering = null;
      const other = theirs(); frame = f; last = text; if (other && !theirs()) came = Date.now();
      if (fast && fast.who !== whose()) { if (fast.other && theirs()) fast.who = whose(); else slower(); }          // (one rival after another: it stays as fast until it is somebody's turn here)
      sync(f); if (!making && !away()) gone = false; if (outside) resting = null; t.over = !!(game.isOver && f.view && f.over);
      if (S.zones) t.view = Object.assign({}, f.view, { zones: S.zones(f.view, t) });
      if (outside) { const others = game.atOnce === true && was && TL.table && TL.table.state && TL.table.state.session;          // (people who act at once: somebody else's move leaves what this one has picked, or is reading)
        const stays = !!sheet && !!was && f.n > so && /^(menu|how|help|helps)$/.test(sheet.name);          // (the menu and How to play are about no card on the table: a computer's move that was on its way doesn't shut them)
        if (!others) { picks = {}; armed = null; if ((!first || !ending) && !reading() && !stays) sheet = null; } if (S.fresh) { telling++; try { S.fresh(t, was, !!was && f.n > so); } finally { telling--; } } if (was && f.n > so) gossip(was); }
      so = f.n || 0;
      first = false;
      if (!making) redraw();
    }

    // (a rival has something to say about what just changed: scene-rivals.js. so: the moves so far, so that going back says nothing)
    let so = 0; const gossip = before => { if (!game.rivals || !TL.scene.rivals) return; telling++; try { TL.scene.rivals.told(t, before); } finally { telling--; } };
    /* (after the film and the party, and not before the table says who won) */ const lastly = () => { if (!ending || !R.isConnected || away()) return; if (film || R.querySelector('.t-win') || (S.won && !me.won()) || (S.rivals && S.rivals.wait && S.rivals.wait(t))) setTimeout(lastly, 300); else TL.scene.rivals.last(t); };
    // ---- doing what a touch asks ----
    // a move, made at once: its answer comes back, the screen is drawn once, after everything the move brings
    function make(mv, seat, keepArmed) {
      if (S.stamp) mv = Object.assign({}, mv, { args: Object.assign({}, mv.args, S.stamp(mv, t)) });
      const before = t.view; making++; let r;
      try { r = o.onPlay ? o.onPlay(mv, seat) : { ok: false, error: 'not now' }; } finally { making--; }
      if (keepArmed !== true) armed = null;
      if (r.ok) {
        if (ending && !frame.over) { const e = ending; ending = null; e.resolve('stay'); }          // (a move that goes on after the end: Keep playing)
        if (!ticking) picks = {};          // (what happens by the clock leaves alone what the player has picked)
        just = mv; telling++; try { if (S.after) S.after(t, mv, before, r); } finally { telling--; }
        const land = () => { telling++; try { if (S.landed) S.landed(t, mv, before, r); } finally { telling--; } if (mv.move !== 'undo') gossip(before); };
        if (S.roll && S.roll.when(mv, before)) { rolling = true; rollFrom = before; const T = S.roll.throws, lie = () => { settle(); land(); redraw(); }, throws = T && !t.still(); if (S.roll.sound && !throws) t.sound(S.roll.sound); if (throws) tossing = throwing(Object.assign({ ms: S.roll.ms, then: lie }, typeof T === 'function' ? T(t, mv, before) : null)); else { if (!T) tick = setInterval(redraw, 90); rollT = setTimeout(lie, T ? 10 : S.roll.ms * Math.max(.01, t.speed())); } } else land();
      }
      else { const E = S.errors, w = typeof E === 'function' ? E(r.error, mv, t) : (E || {})[r.error] || (E || {})['*'] || r.error; if (w) { t.toast(w); t.sound('error'); return r; } }
      redraw(); return r;
    }
    function settle() { rolling = false; rollFrom = null; clearInterval(tick); clearTimeout(rollT); if (tossing) catches(tossing); tossing = null; }
    // ---- solid dice in the air and in the hand (scene-dice.js) ----
    // a throw: { keys: which dice (none: every solid die there is that is not `still`), from, quick, ms: how long it takes when no die is seen, then }. It begins with the next drawing, from where the dice lay before it
    function throwing(q) { q.start = lying(); if (flung && (!q.keys || flung.dice.some(d => q.keys.map(String).includes(d.key)))) { q.flung = flung; flung = null; } tosses.push(q); return q; }
    const lying = () => new Map([...R.querySelectorAll('.t-die.solid[data-key]')].filter(e => !e.closest('[data-fx]')).map(e => [e.dataset.key, Object.assign(TL.scene.dice.lies(R, e), { value: +e.dataset.value || 0 })]));
    function inAir(p) {
      if (p.key === undefined || p.still) return false; const k = String(p.key);
      if (p.rolls && !rolls.has(p.rolls.id)) { rolls.add(p.rolls.id); if (!t.still()) throwing({ keys: [k], id: p.rolls.id, from: p.rolls.from, quick: p.rolls.quick }); }
      return !!(hand && hand.keys.includes(k)) || tosses.some(q => !q.keys || q.keys.map(String).includes(k));
    }
    const diceOf = pass => own('solid').map(e => ({ e, n: nodes[+e.dataset.solid].n })).filter(q => q.n.key !== undefined && !q.n.still && pass(q.n)).map(({ e, n }) => ({ e, find: () => find(n.key), key: String(n.key), sides: n.sides, value: n.value, look: TL.scene.dice.looks(n) }));
    function launch() {
      for (const q of tosses.filter(q => !q.at)) {
        const dice = diceOf(n => !q.keys || q.keys.map(String).includes(String(n.key))); q.at = Date.now();
        if (dice.length) q.go = q.quick && !q.flung ? TL.scene.dice.spin(R, dice, { speed: t.speed() * brisk('dice'), sound: t.sound }) : TL.scene.dice.toss(R, dice, { from: q.from, start: q.start, flung: q.flung, speed: t.speed() * brisk('dice'), sound: t.sound });
        q.timer = setTimeout(() => landed(q), q.go ? q.go.ms : (q.ms || 0) * t.speed());
      }
    }
    function catches(q) { clearTimeout(q.timer); if (q.go) q.go.back(); tosses = tosses.filter(x => x !== q); }
    function landed(q) { if (!tosses.includes(q)) return; catches(q); if (!R.isConnected) return; if (q.then) q.then(); else redraw(); }
    // a die with `fling`: the finger takes it up, with every other die of the same hand, and lets them go
    const spot = e => { const o = R.getBoundingClientRect(), z = o.width / (R.clientWidth || o.width || 1) || 1; return { x: (e.clientX - o.left) / z, y: (e.clientY - o.top) / z }; };
    function takeUp(e) {
      const n = hand.n, dice = diceOf(q => q.fling && q.hand === n.hand); hand.keys = dice.map(d => d.key); hand.held = TL.scene.dice.grab(R, dice, spot(e), t.sound); try { R.setPointerCapture(e.pointerId); } catch (_) { /* (no such finger any more) */ } redraw();          // (the table holds on to the finger: also past the edge of the screen, and when the part under it is drawn again)
    }
    function letGo(e, on) {
      const h = hand; hand = null; if (!h.held) return; skip = true;
      if (on) { h.held.move(spot(e)); flung = h.held.let(); const f = h.n.fling === true ? h.n : h.n.fling, act = ACTS.find(a => f[a] !== undefined); if (act) run({ n: f, act }, e); flung = null; }
      h.held.stop(); redraw();
    }
    const setPath = (args, path, v) => { const out = JSON.parse(JSON.stringify(args || {})), ks = path.split('.'); let x = out; for (const k of ks.slice(0, -1)) x = x[k] = Object.assign({}, x[k]); x[ks[ks.length - 1]] = v; return out; };
    // another game in the place of one that isn't finished: where that is a loss (rivals with `forfeit`), the player is asked first
    function start(g) { if (o.front && o.front.counts && o.front.counts()) { o.front.leaving().then(yes => { if (!R.isConnected) return; if (yes) begin(g); else redraw(); }); return; } begin(g); }
    function begin(g) { if (o.front && S.motion) arriving = TL.motion.snap(R, '[data-piece]'); const a = Object.assign({ action: 'new' }, typeof g === 'function' ? g(t) : g); if (o.front) { o.resolve(a); return; } if (ending) { const e = ending; ending = null; e.resolve(a); return; } if (o.onAgain) o.onAgain(a); }
    // itself: a cue's doing, not a touch, so a button waiting for its second tap goes on waiting
    function run(x, ev, itself) {
      const { n, act } = x, calls = {
        tap() {
          const list = G.tap[n.tap] || G.buttons.filter(b => b.label === n.tap).flatMap(b => b.moves); if (!list.length) return;
          if (list.length > 1) { sheet = { name: '_choose', arg: list }; redraw(); return; }
          if (list[0].ui.confirm && armed !== 'tap:' + n.tap) { armed = 'tap:' + n.tap; redraw(); return; }
          make(list[0]);
        },
        pick() { const v = n.takes === undefined ? n.value : n.takes, p = picks[n.pick] = picks[n.pick] || [], i = p.indexOf(v), q = sel[n.pick]; if (i >= 0) p.splice(i, 1); else if (p.length < q.max) p.push(v); else if (q.max === 1) picks[n.pick] = [v]; redraw(); },
        commit() { const q = sel[n.commit]; make(Object.assign({}, q.mv, { args: setPath(q.mv.args, q.arg, q.inOrder ? (q.values || q.targets).filter(v => (picks[n.commit] || []).includes(v)) : (picks[n.commit] || []).slice()) }), undefined, true); },
        move: () => make(n.move, n.seat), set: () => t.set(n.set), open: () => t.open(n.open, n.arg, n.over), close: () => t.close(), run: () => { n.run(t, ev); redraw(); }, why: () => t.toast(n.why), go: () => { sheet = null; start(n.go); },
        do() {
          const [w, id] = n.do.split(':');
          if (w === 'continue') { if (o.front) o.resolve({ action: 'continue', file: n.file }); return; }
          if (w === 'home') { gone = true; rest(); sheet = null; last = ''; calm(); landing = n.at || null; if (ending) { const e = ending; ending = null; e.resolve('home'); } else if (o.onHome) o.onHome(); return; }
          if (w === 'again') { sheet = null; if (ending) { const e = ending; ending = null; e.resolve('again'); } else if (o.onAgain) o.onAgain(); return; }
          if (w === 'versus') { if (o.front && o.front.leaving) o.front.leaving().then(yes => { if (yes) TL.table.versus(); }); else TL.table.versus(); return; }
          if (w === 'settings') { setting = true; redraw(); TL.settings.open(() => { setting = false; if (R.isConnected) redraw(); }); return; }
          if (w === 'menu' && !id) { t.open('menu'); return; }
          if (w === 'menu') { if (!n.over) { sheet = null; redraw(); } if (o.onMenu) o.onMenu(id); return; }
          if (w === 'ready') { const c = covering; covering = null; if (c) c.resolve(); redraw(); return; }
          if (w === 'seen') { if (note) t.tips.see(note.key); note = null; redraw(); return; }
          if (w === 'help' && o.front) { o.front.help(); return; }
        },
      };
      if (act !== 'why' && n.confirm && armed !== keyOf(n)) { const k = armed = keyOf(n); clearTimeout(armedT); if (n.within) armedT = setTimeout(() => { if (armed === k) { armed = null; if (R.isConnected) redraw(); } }, n.within); t.sound('tap'); redraw(); return; }
      if (armed && !itself && !(armed.startsWith('tap:') ? ['tap', 'pick', 'set', 'open', 'close'] : ['open']).includes(act)) armed = null;          // (a second tap is still waited for after a look at something else)
      const quiet = itself || flung || n.sound !== undefined || !TL.sound, made = quiet ? 0 : TL.sound.made();
      if (n.sound !== undefined) t.sound(n.sound);
      if (n.also) n.also(t);
      if (n.shut && sheet) { sheet = null; if (act === 'do') redraw(); }
      calls[act]();
      if (!quiet && TL.sound.made() === made) t.sound(act === 'why' ? 'error' : 'tap');          // (every touch that does something is heard: by what it did, or a tap)
    }

    // ---- touch ----
    const at = e => { const h = e.target.closest && e.target.closest('[data-n]'); return h && R.contains(h) ? h : null; };
    let ghost = null, press = null, skip = false, holdT = null, holdAt = null, swipe = null, pull = null, pan = null; const lifts = new Map();
    // a drag goes on while the table is drawn again under it; when its piece is gone, it ends
    function lifted() { if (!ghost) return; if (!press.el.isConnected) { press.el = find(press.piece); if (!press.el) { ghost.remove(); ghost = press = null; return; } } press.el.classList.add('t-lift'); open(); if (ghost.style.left) under(press.at); if (press.by && press.by.isConnected) press.by.classList.add(press.how); }
    const open = () => { for (const k of Object.keys(G.drag[press.piece] || {})) R.querySelectorAll(`[data-target="${CSS_ESC(k)}"],[data-zone="${CSS_ESC(k)}"]`).forEach(z => z.classList.add('t-open')); };
    // the piece it would go in front of, or behind, in a zone with an order of its own
    const over = (e, el) => { const z = el.closest('[data-order]'); return z && (doc.elementsFromPoint ? doc.elementsFromPoint(e.clientX, e.clientY) : []).map(x => x.closest('[data-piece]')).find(p => p && p !== el && z.contains(p)) || null; };
    const places = z => [...z.querySelectorAll('[data-piece]')], unmark = () => R.querySelectorAll('.t-before, .t-after').forEach(x => x.classList.remove('t-before', 't-after'));
    // where a dragged piece would go: the target under the finger
    const goal = e => { const to = G.drag[press.piece] || {}, h = (doc.elementsFromPoint ? doc.elementsFromPoint(e.clientX, e.clientY) : []).map(x => x.closest('[data-target],[data-zone]')).find(z => z && z !== press.el && (to[z.dataset.target] || to[z.dataset.zone])); return h ? { h, on: to[h.dataset.target] ? h.dataset.target : h.dataset.zone, move: (to[h.dataset.target] || to[h.dataset.zone])[0] } : null; };
    const under = e => { const g = goal(e); R.querySelectorAll('.t-over').forEach(x => { if (!g || x !== g.h) x.classList.remove('t-over'); }); if (g) g.h.classList.add('t-over'); };
    // while one finger holds a piece (or dice), another moves the table under it: what scrolls under that finger, else the part of the table where the piece can go
    const scrolls = el => { for (; el && el !== R.parentElement; el = el.parentElement) { if (el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1) continue; const c = root.getComputedStyle(el), way = { x: /auto|scroll/.test(c.overflowX) && el.scrollWidth > el.clientWidth + 1, y: /auto|scroll/.test(c.overflowY) && el.scrollHeight > el.clientHeight + 1 }; if (way.x || way.y) return Object.assign(way, { el }); } return null; };
    const holds = () => !!(ghost || (hand && hand.held) || (press && Date.now() - press.since > 150)), roams = el => scrolls(el) || [...R.querySelectorAll('.t-open, [data-target], [data-side]')].map(scrolls).find(Boolean) || null;
    function moves2(e) {
      const p = pan; if (!p.on && Math.hypot(e.clientX - p.x, e.clientY - p.y) <= 4) return; if (!p.on) { p.on = true; if (press && !ghost) lift(press.last || { clientX: press.x, clientY: press.y }); }
      const s = p.way, z = lies2(s.el); if (s.x) s.el.scrollLeft = p.left - (e.clientX - p.x) / z; if (s.y) s.el.scrollTop = p.top - (e.clientY - p.y) / z; if (ghost && press.at) under(press.at);
    }
    const lies2 = el => { const w = el.getBoundingClientRect().width; return (el.offsetWidth && w / el.offsetWidth) || 1; };
    // (the browser must not take either finger for a scroll or a pinch of its own)
    for (const k of ['touchstart', 'touchmove']) R.addEventListener(k, e => { if (e.cancelable && (pan || (e.touches && e.touches.length > 1 && holds()))) e.preventDefault(); }, { passive: false });
    const quick = x => x && x.n.quick;          // (a part that answers as the finger lands, not as it lifts)
    R.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' && !pan && holds() && !(press && press.id === e.pointerId) && !(hand && hand.id === e.pointerId)) { const way = roams(e.target); if (way) { clearTimeout(holdT); holdAt = null; pan = { id: e.pointerId, x: e.clientX, y: e.clientY, way, left: way.el.scrollLeft, top: way.el.scrollTop, on: false }; } return; }
      if (e.button > 0 || hand) return; skip = false; const h0 = at(e); acts = !!h0 && !(film && !film.x.lets);
      // (a touch that was still meant to hurry the rival, as the turn came over: it is no move)
      const stray = acts && !theirs() && Date.now() - came < 300 && came - hurried < 700 && !h0.closest('.t-menu-btn'); if (stray) acts = false;
      rushed = rush(); if (theirs() && rushed) hurried = Date.now(); if (stray) { skip = true; return; } const h = at(e), x = h && nodes[+h.dataset.n]; if (film && !(film.x.lets && h)) return;
      if (!h && tosses.some(q => q.go && Date.now() - q.at > 300)) { skip = true; for (const q of tosses.slice()) if (q.go) landed(q); return; }          // (a tap on nothing while dice roll: they lie there at once)
      const fd = e.target.closest('[data-fling]'); if (fd && !fd.closest('[data-fx]') && !t.still()) { hand = { id: e.pointerId, x: e.clientX, y: e.clientY, n: nodes[+fd.dataset.solid].n, keys: [] }; return; }
      if (quick(x) === true) { skip = true; e.preventDefault(); run(x, e); return; }
      if (x && x.n.quick === 'lift') { lifts.set(e.pointerId, { h, x: e.clientX, y: e.clientY }); return; }
      const sl = e.pointerType === 'mouse' && e.target.closest('[data-side]'); pull = sl ? { el: sl, x: e.clientX, from: sl.scrollLeft, on: false } : null;
      // (a die that lies on a card can be taken off it, however slowly: holding it is not holding the card under it; Patrick, January 1, 2027)
      const p = e.target.closest('[data-piece]'), mine = p && (G.draggable.has(p.dataset.piece) || p.closest('[data-order]')), hl0 = e.target.closest('[data-hold]'), hl = mine && hl0 && hl0 !== p && hl0.contains(p) ? null : hl0, sw = e.target.closest('[data-swipe]'); swipe = sw ? { n: nodes[+sw.dataset.swipe].n, x: e.clientX, y: e.clientY } : null; clearTimeout(holdT);
      if (hl) { const n = nodes[+hl.dataset.hold].n; holdAt = { x: e.clientX, y: e.clientY }; holdT = setTimeout(() => { if (ghost || !R.isConnected) return; press = null; skip = true; n.hold(t); redraw(); }, 480); }
      if (mine) press = { id: e.pointerId, x: e.clientX, y: e.clientY, el: p, piece: p.dataset.piece, since: Date.now() };
    });
    R.addEventListener('pointermove', e => {
      if (pan && e.pointerId === pan.id) { moves2(e); return; }
      if (hand) { if (e.pointerId === hand.id) { if (hand.held) hand.held.move(spot(e)); else if (Math.hypot(e.clientX - hand.x, e.clientY - hand.y) > 10) takeUp(e); } return; }
      if (holdAt && Math.hypot(e.clientX - holdAt.x, e.clientY - holdAt.y) >= 10) { clearTimeout(holdT); holdAt = null; }
      if (pull && !ghost) { if (Math.abs(e.clientX - pull.x) > 5 && !press) pull.on = true; if (pull.on) { pull.el.scrollLeft = pull.from - (e.clientX - pull.x); return; } }
      if (!press || e.pointerId !== press.id) return;
      if (!ghost && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) {
        const side = press.el.closest('[data-side]'); if (side && side.scrollWidth > side.clientWidth && Math.abs(e.clientX - press.x) > Math.abs(e.clientY - press.y) * 1.5) { press = null; return; }          // (sideways in a row that slides: the row moves, the piece stays; a slanted pull still picks it up)
        lift(e); if (!ghost) return;
      }
      if (ghost) {
        press.at = { clientX: e.clientX, clientY: e.clientY }; under(e); ghost.style.left = e.clientX + press.dx + 'px'; ghost.style.top = e.clientY + press.dy + 'px';
        unmark(); const p = press.by = over(e, press.el); if (p) { const all = places(p.closest('[data-order]')); p.classList.add(press.how = all.indexOf(p) > all.indexOf(press.el) ? 't-after' : 't-before'); }
      }
    });
    // the piece comes up off the table: from now on it is under the finger
    function lift(e) {
        const r = press.el.getBoundingClientRect(), lies = TL.motion.lies(press.el, R), round = Math.abs(lies.turn % 180) > 45, s = S.stage ? Math.min(t.W / S.stage.w, t.H / S.stage.h) : lies.size, hold = S.drag && S.drag.hold; press.dx = hold ? r.left + r.width / 2 - press.x : 0; press.dy = hold ? r.top + r.height / 2 - press.y : 0;
        const own = S.drag && S.drag.ghost && S.drag.ghost(t, press.piece); if (own) { const T = doc.createElement('template'); T.innerHTML = c.draw(own); ghost = doc.adoptNode(T.content.firstElementChild); } else ghost = press.el.cloneNode(true);
        ghost.classList.add('t-ghost'); ghost.dataset.fx = '1'; if (!own) Object.assign(ghost.style, { width: (round ? r.height : r.width) / s + 'px', height: (round ? r.width : r.height) / s + 'px' }); if (lies.turn) ghost.style.setProperty('--gr', lies.turn + 'deg'); ghost.style.setProperty('--gs', s); if (hold) ghost.style.setProperty('--gy', '-50%'); R.appendChild(ghost); lifted(); if (S.drag && S.drag.lift) { S.drag.lift(t, press.piece); redraw(); if (!ghost) return; }
        press.at = { clientX: e.clientX, clientY: e.clientY }; ghost.style.left = e.clientX + press.dx + 'px'; ghost.style.top = e.clientY + press.dy + 'px';
    }
    const CSS_ESC = s => String(s).replace(/["\\]/g, '\\$&');
    const drop = e => {
      if (pan && e.pointerId === pan.id) { pan = null; return; }
      if (hand) { if (e.pointerId === hand.id) letGo(e, e.type === 'pointerup'); return; }
      clearTimeout(holdT); holdAt = null; const pl = pull, sw = swipe; pull = swipe = null; if (pl && pl.on) { press = null; skip = true; return; }
      if (sw && !ghost && e.type === 'pointerup') { const dx = e.clientX - sw.x; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - sw.y) * 1.4) { press = null; skip = true; sw.n.swipe(t, dx < 0 ? 1 : -1); redraw(); return; } }
      const l = lifts.get(e.pointerId); if (l) { lifts.delete(e.pointerId); if (e.type === 'pointerup' && l.h.isConnected && l.h.dataset.n && Math.hypot(e.clientX - l.x, e.clientY - l.y) <= 12) { skip = true; run(nodes[+l.h.dataset.n], e); } return; }
      if (!press || e.pointerId !== press.id) return; if (!ghost) { press = null; return; } const g = e.type === 'pointerup' ? goal(e) : null, p = press; press = null; R.querySelectorAll('.t-over').forEach(x => x.classList.remove('t-over'));
      const on = e.type === 'pointerup' ? over(e, p.el) : null; unmark(); if (S.drag && S.drag.glide && S.motion) { const r = ghost.getBoundingClientRect(); dropped = { key: p.el.dataset.key, at: { x: r.left, y: r.top, w: r.width, h: r.height } }; } ghost.remove(); ghost = null; skip = true; p.el.classList.remove('t-lift'); R.querySelectorAll('.t-open').forEach(z => z.classList.remove('t-open'));
      if (e.type === 'pointercancel') { if (S.drag && S.drag.drop) { S.drag.drop(t, p.piece); redraw(); } return; }
      if (on) { const z = on.closest('[data-order]'), all = places(z); const mv = nodes[+z.dataset.order].n.order(all.indexOf(p.el), all.indexOf(on)); if (mv) make(mv); else redraw(); return; }
      if (S.drag && S.drag.drop && S.drag.drop(t, p.piece, g ? g.move : null, g && g.on) === false) { redraw(); return; }          // (the game says no: it asks first, say)
      if (g) make(g.move); else redraw();
    };
    R.addEventListener('pointerup', drop); R.addEventListener('pointercancel', drop); R.addEventListener('lostpointercapture', e => { if (hand && hand.held && e.pointerId === hand.id) letGo(e, false); });
    R.addEventListener('click', e => {
      if (skip) { skip = false; return; }
      const h = at(e); if (film && !film.settling && !film.hurried && !(film.x.lets && h) && tapDoes('film', film.name) === 'faster' && !t.still()) { film.hurried = true; return; }          // (the touch made it faster; another one goes on)
      if (film && !(film.x.lets && h && !(nodes[+h.dataset.n].n.self && e.target !== h))) { wrap(); onward(); return; } if (!h && walk && !sheet && !note) { onward(); return; } if (!h) { if (sheet || note || (rushed && HASTE.alone)) return; if (S.nothing) S.nothing(t, e); else t.urge(); return; }          // (beside a first-time tip nothing goes on: it is read first)
      const x = nodes[+h.dataset.n]; if (!x || (x.n.self && e.target !== h)) return;
      run(x, e);
    });
    R.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const h = at(e); if (!h || h.tagName === 'BUTTON' || h.tagName === 'A' || h !== e.target) return; e.preventDefault(); if (!e.repeat) run(nodes[+h.dataset.n], e); });
    R.addEventListener('input', e => { const f = e.target.dataset && e.target.dataset.field; if (f !== undefined && nodes[+f]) { nodes[+f].n.value = e.target.value; nodes[+f].n.input(t, e.target.value); } });
    R.addEventListener('contextmenu', e => e.preventDefault()); R.addEventListener('dragstart', e => e.preventDefault());          // (the browser would drag a card's picture away by itself, and the piece would stay)
    // the game's own clock, and the parts that follow it
    let beatAt = Date.now(), beatT = null;
    function beat() {
      const now = Date.now(), secs = Math.min(500, now - beatAt) / 1000; beatAt = now;
      if (!frame || !R.isConnected || doc.hidden || setting || (sheet && !live && !(S.tick.all && TL.together)) || !(t.drives || S.tick.all) || away() || (o.busy && o.busy())) return;
      ticking = true; try { S.tick.run(t, secs); } finally { ticking = false; }
      for (const e of own('live')) { const x = e.cloneNode(false); x.innerHTML = c.draw(nodes[+e.dataset.live].n.of(t)); morph(e, x); }
    }
    if (S.tick && !o.front) beatT = setInterval(beat, S.tick.every || 100);
    if (S.pause && !o.front) doc.addEventListener('visibilitychange', rest);
    const onResize = () => redraw(); if (doc.defaultView) doc.defaultView.addEventListener('resize', onResize);

    if (o.front) { if (o.comes) coming(o.comes); if (landing) Object.assign(t.v, landing); landing = null; sync({ view: {}, viewer: 0, seats: 0, names: [], mine: [], own: -1 }); redraw(); }
    const me = {
      el: R, render, t, redraw, versus: S.versus ? names => S.versus.start(t, names) : null,
      above: (way, fresh) => Math.max(0, ...[...cams.values()].map(q => q.go[way](fresh))),          // the camera up from the table until all of it is in view ('rise'), or down to it ('land'): how long it takes (camera.js)
      fx(list) { if (S.fx) S.fx(list, t); }, coming,
      // something is told that nothing else may talk over (a film, a throw, the party); what the table says is won (table.won: null while it still has something to show first), and whether that is the whole game (medals.js)
      telling: () => !!(rolling || film || walk || making || R.querySelector('.t-win')), won: () => { try { return (S.won && frame && S.won(t)) || null; } catch (e) { return null; } }, ended: () => { const w = me.won(); return !!w && !w.small; },
      holding: () => holding || waiting(), reading, muse: (seat, key) => { if (game.rivals && TL.scene.rivals) TL.scene.rivals.muse(t, seat, key); }, paused: () => { try { return !!(S.paused && frame && S.paused(t)); } catch (e) { return false; } },
      pauseBefore(mv, seat) { if (!S.pauseBefore || !S.pauseBefore(mv, seat, t)) return false; holding = true; return true; },
      // whose turn it is, said by the table itself, until its `do: 'ready'` is touched
      cover: S.cover ? (name, seat) => (S.cover(t, seat) === false ? Promise.resolve() : new Promise(resolve => { covering = { name, seat, resolve }; if (!making) redraw(); })) : null,
      // the end of the game: the screen shows it (t.ending: its words, what was won), until Play again or the main menu
      end: (text, ctx) => new Promise(resolve => { ending = Object.assign({ resolve, text }, ctx); if (S.hints) store.set(HINTS + 'games-finished', (+store.get(HINTS + 'games-finished') || 0) + 1); redraw(); if (game.rivals && TL.scene.rivals) setTimeout(lastly, 500); }),
      destroy() { doc.removeEventListener('visibilitychange', rest); if (doc.defaultView) doc.defaultView.removeEventListener('resize', onResize); clearTimeout(toastT); calm(); for (const q of flicks.values()) clearInterval(q.timer); clearInterval(beatT); settle(); tosses.slice().forEach(catches); if (hand && hand.held) hand.held.stop(); R.remove(); shown.splice(shown.indexOf(me), 1); },
    };
    shown.push(me); return me;
  }
  // from Settings to one of the game's own screens (a row with go: { name: value })
  const go = values => { const x = shown.filter(x => x.el.isConnected).pop(); if (x) { x.t.close(); x.t.set(values); } };
  TL.scene = { esc, create, go, part, tips, scoped, parts: () => Object.keys(PART), drawPart: (name, p, c) => PART[name](p, c), page, rich, morph, BASE };
})(typeof window !== 'undefined' ? window : globalThis);
