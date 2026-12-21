# Dig Dig BOOM! in v2

Rebuilt on the full engine (December 2026). The rules, the cards and the computer opponents are the old game's scripts, byte for byte
(`data.js`, `cards.js` = the old script "engine", `dig.js`, `board.js`, `run.js`, `ai.js`), apart from the one fix below; a test checks it.
`game.js` is the old screen's taps as engine moves (each does what the old tap did, in the same order); `pieces.js` is the box and the table.

## The same as the old version

- You against the three computer opponents (Easy, Medium and Hard) at once, four rounds, one Leaderboard, one Booster Deck. They dig on
  their own clocks at a person's pace (the old `DDB.ai.pace`, with Hard quickest), whether or not you tap; once your Dig is over, Fast
  forward makes them quick, and it stops with a note if one of them takes the lead from you in the final round.
- The final round waits until you have read its note (the opponents too). Careful! comes up once a Dig when the next card could put you out.
  What a card lets you look at (Scan, Old Map and the rest) comes up as a pop-up of those cards.
- Undo is the game's own: one step of your Dig (Fair play), or step after step through the Dig (Playtest), and the opponents keep going.
  The die is put back as it was, so a roll comes out the same.
- The two-player game (Duel): two people, each digging their own Mine at the same time; a round begins when both are ready and ends
  when both go on.
- A game the earlier v2 page saved (`tl2-dig-dig-boom-solo.save.v1`) comes over the first time the new page opens, and its opponents dig on.

## What changed

- The table is the engine's. Tap your Mine to dig, tap the die to roll, tap a lit card to use it, tap a Single-Use or Ongoing card to use
  it (several things on one card: a numbered choice). Bank, Take the damage, Extra Roll, Grit and Use all are buttons; Bank and a
  Take the damage that still leaves something unused ask for a second tap, as before.
- Prep: tap the Booster Deck to open your pack; tap cards to keep them (tap again to put back); tap your cards to put them in the Starter
  Kit, in the order you want them on top.
- After a round: a scoreboard (this round, best Dig, who holds the Crown) and a note with your gems (Geodes + Monsters + the Escape Bonus)
  and the pack they buy, in place of the Leaderboard's playback and the tally's animation.
- The Leaderboard is a track: each player's best Dig as a solid marker, where they are in this Dig as a ring, best spot first under each
  number; the Crown tracker's number marked ♛, and under it who each marker is and what they are doing.
- The two-player game is face to face on one iPad (each person at their own end), or online with one device each. Playing together
  online works too (the opponents dig on the host's clock; a guest's taps go to the host).
- First-time tips are the engine's (the old tips' words). The game log has your steps card by card.

- **Fix (Patrick said yes, Dec 12):** in the last round nobody can bank, so a Mine that only goes round in a loop could never reach a
  Monster, and the round never ended. After 40 cards in a row with no Monster in the last round, the Dig now ends and keeps its number,
  as a bank would. It applies to you and the computer opponents alike (tests: seeds 16 and 66, and a lone Boomerang built on purpose).

## Not carried over (yet)

- The Practice Dig (choose your own Starter Kit, starting Health, Extra Rolls and Grit, and a seed).
- Your best game kept to look at again, and the record of your best Dig.
- The Cards page (every card with its glossary) and the glossary chips on a zoomed card.
- The animations: the pack opening, cards flying to their places, the Leaderboard playing back the round, the tally's thermometer, each
  Monster set's own creature.
- Dragging a Starter Kit card onto a place to swap two (take one out and put it back instead).
- The opponents' clocks do not stop while a pop-up (Careful!, a Scan) waits for you; they stop while the menu is open.

## Pieces for Tabletop Simulator (SPEC 3.8)

- `pieces.js`: every card in `DDB.cards` at 2.5 × 3.5 in (63.5 × 88.9 mm). Each player digs their own Mine, so the box holds one Starting
  deck per seat the app plays (4: you and three computer opponents); `startingCopies(id, seat)` lists seat k's copies. The Booster Deck is
  shared. The four Gauntlet Monsters (damage 8 to 11) are their own deck; on the screen a Gauntlet Monster past 11 is the last one with its
  damage as its copy. One d10.
- Faces follow the Top Tab design's colours and layout, with plain text. A Geode's gem comes from its copy number (on the screen a card's
  copy is its own number, so the gems vary).
- Table: the Booster Deck, the Gauntlet pile, the die, each player's Mine, cards in play and discard, and the screen's zones.
- Engine parts (SPEC 3.9), counts and tracks from `DDB.rules` and `DDB.run`: a Drill for each seat (Health 0 to 10, Extra Rolls 0 to 5,
  Grit 0 to 6), 44 damage markers, the Leaderboard 0 to 10 with a best-dig chip and a live marker per player, the Crown and its tracker,
  the Round tracker 1 to 4 with each round's Starter Kit size, 12 gems.
- Questions for Patrick: how many players the box is for (4 now, as the app plays), and the Grit track: `rules.caps` says 6, a comment
  and the README say 3.

## Bugs found in the old version

- **The last round can freeze (fixed in v2, still in the old version).** See the fix above; also in `games/dig-dig-boom/QUESTIONS.md`.
