# Zombie Force 2: The Invasion

Patrick's bridge-building card game with a standard deck, from his rulebook (a four-page PDF he sent on December 29, 2026: "Here's Zombie Force 2. Make this one as well."). New in v2; there is no older version.

## How it is built

`data.js` the numbers · `rules.js` the rules, on `TL.zones` · `bots.js` computer players · `pieces.js` the deck in its two halves (`TL.deck52`) · `table.js` and `theme.js` the screens · `game.js` the engine definition. A Worksite is known by the base it leads into (`red@2`), so a bridge, its Leader and who builds there all follow from that.

**The arrangement of the cards is part of the game** (Patrick, December 29, 2026: "the way that they're arranged is really important to the game"). Everybody's base is a corner of the table, you at the bottom, with two tracks side by side between neighbours: mine to you and yours to me. All bridges together form a triangle with three players and a square with four. The engine lays it out (`TL.scene.ring`, `t.spread`, `t.playing`: `v2/engine/scene-cards.js`). A track has a place for every number from 2 to 10, so Resources lie in order and in plain sight; a finished bridge spreads its straight from base to base.

He remembers that you cannot build on the bridge of the player across from you: "they're like parallel tracks". That is how the rulebook has it too: theirs is the other colour. What the rulebook does let you do is cross your own bridge and go on building beyond it, on the next track of the same colour, together with the player who starts there.

## Calls where the rules are silent (Patrick may change any of them)

- **A Jack clears the whole Worksite**, not one card ("They work by removing Resources from an enemy Worksite").
- **A Jack never works on your own first Worksite**, also when an enemy has come to build there too. Beyond your base it clears whatever Worksite is on the other side of the bridge, even one you share.
- **Defending with a Resource** works only on the two Worksites that lead into your own base.
- **A number that is in your Worksite already** cannot be put there a second time (you may exchange or discard it).
- **You cannot go all the way round** to your own Leader: when every enemy Leader of a colour is gone you have no Worksite of it.
- **An Ace that fits more than one straight**: you choose which one, like any straight that came out longer.
- **The next match** starts with somebody chosen at random again.
- **An empty draw pile** is refilled at the end of the turn, or at once if somebody draws from it. If a colour has no cards at all, you draw the other one.
- **Backs**: the red and the black deck have a back each, so everybody can see which colour was drawn.
- **Looking through the discards** is possible at any time, not only on your turn.

## Computer players

Easy finishes most bridges and otherwise plays about anything. Medium builds towards the nearest straight and defends. Hard also counts cards that are gone, does not set up a bridge for the next player, and guards its last Leader. With four at the table who goes first makes no difference. A match lasts about 13 to 20 turns each.

## Known limits

Not seen on a real iPad.
