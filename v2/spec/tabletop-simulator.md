# Pieces, and Tabletop Simulator (SPEC 3.8)

Every game declares its physical pieces and its table in Tabletop Simulator's terms, and files for that program are made only when Patrick asks a session for them. He supports 2.0 and later only, wants it "as strong as possible, following best practices, without me managing it", and has left the technical choices to Claude. Built in `engine/components.js` and `engine/csv.js`, checked by `tests/components.test.js`. The research is in his Claude Doc "Engine design for Tabletop Simulator 2.0".

Contents: the seven rules · a game's pieces.js · what the export makes · how parts map · sizes · never exported · the exporter · still unknown.

## The seven rules for pieces

1. **Every game lists its physical pieces** (`components` in `defineGame`): each card, die, token, tile, board and piece type, with a fixed id, a count, a real size in millimetres, and its face and back.
2. **Ids never change.** Lowercase letters, digits and dashes, never reused or renumbered. Each copy is `id#copy` (`mine-dig#2`), so a piece in TTS can be traced to the row it came from.
3. **Card and token data live in CSV** with at least id, deck, count, name and back (`TL.csv.components`, then `TL.components.fromRows`). Text stays data.
4. **Every face is drawn by a function that returns a self-contained SVG** sized in millimetres (`width="63mm" height="88mm"` and a viewBox; no page CSS, no outside links). That is what lets an exporter turn any piece into a PNG. The tests draw every face, back and hidden face of every component (`TL.components.checkFaces`).
5. **Dice say what they are:** sides 4, 6, 8, 10, 12 or 20, `labels` when the faces aren't 1 to *n*, and `sideFaces` drawings for custom dice.
6. **Each game has a table layout** (`layout`): the table size, named zones (pile, hand, row, area, bag, grid, tray, track, lanes: a duel board of facing columns), each owned by the table or by every seat, placed in millimetres, and the setup (which deck or component starts in which zone, face up or down). Seats sit evenly round the table unless `layout.seatPlaces` places them.
7. **Seats use TTS colour names**, up to 16 (3.4).

## A game's `pieces.js`

`const <Name>Pieces = …` with `components`, `faces`, `layout` and `csv`, made from the game's own data and loaded before `game.js`. `node v2/tools/pieces-csv.js <id>` writes `pieces.csv` from it, and the game's tests fail until the two match (`piecesProblems` in `tests/helpers.js`). `tests/samples/crazy-eights/pieces.js` is a short example, `games/one-more/pieces.js` one with cards drawn by hand.

## What the export makes

- **Save file: the documented classic save format** (the JSON TTS has used for years). It is still the only documented format, and 2.0 loads it. 2.0's own additions (the LuaProject block) are left out until Berserk documents them; nothing the engine exports needs a script. Revisited if Berserk publishes a 2.0 save format.
- **Images: one PNG per face, back and hidden face**, named `<id>-face.png`, `<id>-back.png` (and `<id>-side-<n>.png` for custom dice), drawn from the SVG masters at 300 dpi. That is what 2.0's batch import and Sheet Builder take.
- **Tokens and tiles are two-sided:** a front and a back image each, as 2.0 stores them.
- **Every object is traceable:** its nickname is the piece's name, its memo is `id#copy`, and its tags are the game's id and the deck (or kind).
- **The rules never go to TTS** (below), so no Lua is exported.
- `TL.components.manifest(Game)` already lists every physical copy this way: its TTS object type (Card, Die_6, Custom_Dice, Custom_Token, Counter, Custom_Tile, Custom_Board, Figurine_Custom, PlayerPawn), nickname, memo, tags, size, image names and starting zone. An exporter only turns that list, the drawings and the layout into files.

## How the engine's parts map onto it

A pile is a Deck (or a Bag for a bag zone), a hand zone is a TTS hand zone for that seat's colour, rows, areas and trays are snap points, a grid is a Custom Board with the save's grid set to the board's cell size, a track is a Custom Board with a snap point per space (`TL.parts.spaceAt`), named places are snap points, a counter is a Counter, and the standard deck (`TL.deck52`) exports as custom cards so its look matches the engine's.

## Sizes

Standard card sizes are `poker` 63 × 88 mm, `bridge` 57 × 89, `mini` 44 × 63 and `tarot` 70 × 120, one size per deck. Masters are drawn for 300 dpi (`TL.components.pixels`: a poker card is 744 × 1039 px).

## Never exported

Rules, bots, undo, online play, who sees what (`viewFor`), timers, campaigns and the effects phrase book. TTS is a sandbox where players move pieces by hand, so an export carries the pieces and the setup, not the rules.

## The exporter

`v2/tools/tts.js`. The steps to run it are in `.claude/skills/export-to-tts/SKILL.md`. `node v2/tools/tts.js <game id> --seats 4 --base <where the pictures will be>` turns the manifest, the drawings and the layout into a save (decks face down in their piles, bags with their contents, tokens, tiles, boards, counters, dice, a hand per seat in its TTS colour, snap points for the other zones), draws each picture to a 300 dpi PNG and writes one zip with the save, its picture, the images folder and a READ ME. TTS needs the pictures' full address; its Cloud Manager can move them online later. A deck back many card kinds share is one picture. Six-sided custom dice (drawings or labels) become one 768 px Custom_Dice picture with rest rotations; other custom dice become standard dice with their faces named in the description. TTS doesn't publish the dice picture's layout; it comes from a generator calibrated by rolling in TTS (NommerTay/ozy-dice-roguelike, tools/generate_dice_textures.py), and the rotations match two real saves (SCED's Lola die and Star Wars Legion's D6). `tests/components.test.js` checks it.

## Still unknown

Whether 2.0's own save format changes how decks or two-sided tokens are stored, and whether the `tts` command-line tool can load a save into a running game (that would make a one-tap "send to TTS" possible later).
