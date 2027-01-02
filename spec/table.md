# The engine's table (SPEC 3.5)

What a game gets on screen without drawing anything. New games use it. Files: `engine/tabletop.js` (the table), `engine/shell.js` (the page around it), `engine/app.js` (`TL.run`, which joins them).

Contents: moves as touch · the table · the new-game screen, menu and tips · computer players · sound · sheets · words · a room to walk into · the example.

## Moves as touch

Each legal move carries a `ui` hint, and the table turns it into touch. What may be touched lights up; the rest stays calm.

| Hint | What the player does |
|---|---|
| `{ tap: 'draw' }` | taps a zone, a piece, `cell:<zone>:<x,y>`, `space:<zone>:<n>`, `place:<name>` or `token:<seat>:<type>` |
| `{ drag: card, to: 'discard' }` | drags it there (add `cell` for a board), or taps it and then taps the place. Every drag works both ways. |
| `{ button: 'End turn', zone: 'tray' }` | presses a big button, inside that zone when one is named. Only for actions with no piece. |
| `label: 'Hearts'` | when several moves share one gesture, a numbered pop-up asks which, by these labels |
| `confirm: true` | a risky move takes a second tap |
| `{ select: [pieces], min, max, button: 'Put back', arg: 'cards' }` | picks several pieces, then presses the button |
| `prompt: { kind: 'text' or 'number', title }, arg: 'answer'` | types an answer first |
| `auto: 900`, `guard: 400` | the move is made by itself after that many milliseconds; touches just after it appears are ignored |
| `last: true` | computer players leave this one for last (Pass, Resign) |

**A result that clears itself** (a bust shown for a moment, then the turn passes) is a legal move of its own with `auto`. A computer player would make that move at its own quicker pace, so give it the same pause with `botWait`. Only for something with no decision in it: otherwise the player sets the pace.

A move with no hint can't be made on the table, so test that every legal move has one. The top of `engine/tabletop.js` has the rest (turning tiles, trades, sheets, lanes).

## The table

- **Zones** come from the game's `layout` (kinds: pile, hand, row, area, bag, grid, tray, track, lanes; `spec/tabletop-simulator.md`). On screen, your own sit at the bottom with your hand off the bottom edge, other seats' across the top, shared ones in the middle. `region: 'side'` or `'me'` moves one; `order` sorts them; `hidden: true` leaves one out.
- A zone may say `label`, `empty` (words shown when it is empty), `count`, `face`, and for boards `grid`, `board` (the picture under the cells), `zoom`, `fog`; for tracks `track`; `places: true`; `sheet`.
- **A track zone draws only `TL.track`'s markers**, in the seats' colours, never the pieces lying in the zone. A seat has no marker until its first `TL.track.set`, so set every seat in `setup`.
- **A row that grows** wraps, and then every card on the table gets smaller, the piles too.
- **`theme`**: felt, wood, sand, slate or night.
- **Pieces** are drawn from the game's own face drawings, so the screen and a Tabletop Simulator export show the same art. Press and hold one to see it big, with a button for each thing it can do.
- **Animation**: a piece that changes zone glides there, cards flip, dice tumble. Nothing waits for it.
- **Tokens** show from `view.tokens`, looks in `game.tokens`. **Tracks** can carry notes and a legend. **Scoreboards**: `TL.scoring.summary`. **Cards shown to someone**: `TL.cards.show`. **Effects**: `fxFor`.
- **Sharing one iPad**: a pass-the-iPad screen comes up between people when something is hidden (`hidden: false` says nothing is). Two to four people can also each take a side of the screen (`faceToFace`).
- **Access**: every touchable thing is a named button for VoiceOver and a keyboard, seats have a shape as well as a colour.

## A room to walk into

`t.room({ name, paint, things })` (`engine/scene-room.js`) is a place instead of a pop-up: painted in pixels for the very screen it is on, upright or sideways, with things standing in it. A thing is a part at a place in the room's own pixels, and may have a brass plate (`plate`) and a touch. Go in and out through `t.doors`; a pop-up can come out of a thing with `t.into` from where it stands. Pokémon Roll!'s Hall of Fame is one.

## The new-game screen, the menu and tips

- **New-game screen**: title art, players and computers, "Teach me how to play", Continue when a game is saved. A game with no `art` gets a box made from its own cards. `options` adds setup choices; `campaign` adds levels, a map, records and story pages.
- **A campaign in a game's own layout** (`game.campaign`, `campaignResult`): `t.ladder({ start, art, note, confirm })` is its levels as buttons, locked ones too, in rows or as `tiles`; `t.pips()` the dots of how many are beaten; `t.levels()` the list, on the main menu and at the end. Campaign first on the main menu, what there is to set behind Custom game, an easy win first, the longest match in the middle and the last one short and hard: losing a long match five times in a row is no fun (Patrick, December 31, 2026).
- **A campaign of opponents** (Blockzilla, Flip Wizard, GLADIATORS, Treasures of Time, One More…) is a list in `data.js`, `...TL.campaign.ladder(list, winners)` in `defineGame`, `s.camp = TL.campaign.at(list, o.level)` in setup, bots that play by `list[camp].ai` (on the five levels: `TL.rivals`, `spec/rivals.md`), and on the screen `t.openers`, `t.campaignPage`, `t.head`, `t.paged` and, at the end, `t.onward`. `campaign.during(state)` and `campaign.before(store)` are for a game that shows its own end (Mini Roll & Writes).
- **Learn by playing**: `tutorial: { seed, players, steps: [{ say, move, args }], done }` is a guided first game.
- **One menu** (`spec/menu.md`): Restart, Play with others, Settings, Report a problem, Main menu. How to play (`help`) is on the New game screen.
- **Tips** (`tips`, `tipsFor`) show once on each device, the first time they matter.
- **`banner(view, seat, info)`** is the line at the top. **`resultText`** is the end screen; Play again passes the result to `setup` as `o.previous`.

## Computer players

`engine/bots.js`. A game on the five levels: `spec/rivals.md`, and a new game starts there. Otherwise Easy, Medium and Hard. A game's own (`bots: { easy, medium, hard }`) see only their view. Without them, Easy plays any legal move, and Medium and Hard look one move ahead with `score(s, seat)`, guessing at what is hidden. `levels` renames them. They play at a human pace; `botWait(s, seat, level)` sets the game's own, and `botLeast` what a tap may not shorten (`spec/taps.md`).

## Sound

`soundFor(before, after, mv, seat)` says what a move sounds like, `sounds: { move: 'draw' }` is the short way, and `soundBook` holds the game's own. Taps, dice, refusals, your turn and the end are the engine's. No music. How to: `spec/sound.md`.

## Data from a spreadsheet

- The page names each sheet: `<script type="text/csv" id="cards" src="cards.csv"></script>`. The build pastes the file in, and `TL.csv.sheet('cards', 'games/<id>/cards.csv')` reads it in the page and in Node.
- `node tools/sheet-pull.js <id>` brings in the Google Sheets tabs named in the game's `sheets.json` (each published to the web as CSV) and says what changed. A page that also carries its `sheets.json` gets "Reload the sheets" in its menu.

## Other languages

`engine/lang.js` swaps the engine's English for Spanish, French or German on screen, following the device's language. There is no Language setting (Patrick, December 26, 2026). A game gives its own words in `strings: { es: { … } }`.

## The example

`tests/samples/crazy-eights/` is a small whole game that uses only this, and the template for a new one. `tests/samples/workbench/` has one of everything: market, dice, coins, a bag, a hex board, a track, places, a score sheet, a campaign, many saves. Neither is published.
