# Online play and watching (SPEC 4)

Files: `engine/table.js` (the panel, who does what), `engine/net.js` (the connection), `engine/sync/room.js` (the room on Cloudflare). Every game gets all of it from the engine. It costs nothing.

## Joining with one link (4.1)

1. The host taps **Play with others** in the game's menu, picks how, and sends the link.
2. Whoever opens it taps **Join**. That is all; the same link works for several people.

**How it works.** The host's device runs the game. Every device keeps one connection to a room on the site's own Cloudflare Worker (`engine/sync/room.js`, a Durable Object, one per game), and the room passes messages along without reading or keeping the game. It works on networks that block direct connections, since it goes through the site.

**Coming back.** A locked iPad, a tunnel or a reloaded page reconnects by itself to the same place, the host included. Meanwhile the others see who they are waiting for, and a guest whose connection is gone cannot make a move that would be lost. **Stop sharing** closes the link; a room nobody uses is deleted after a day.

**Cost.** Durable Objects are in Cloudflare's free plan (100,000 requests a day; past that, requests fail rather than cost money, and playing on one device is not affected).

**Hidden information** is kept off a guest's screen, but the host's whole game travels to their device, so someone who knows how could peek. Fine for family games and playtests.

**Playing together.** The host can also share their own seats: in **Play together online…** a guest plays the same seats as the host, so a game for one (Pokémon Roll!) can be played by two or more people on a phone call, both making moves. The host is in charge: the menu lists everyone connected, and the host switches each person between **Watch**, **Play with me** and (in games for two or more) **Play <a seat>** at any time, or disconnects them. Up to 9 guests (10 people in all). Moves still travel as the whole save; each one carries the number of the last move it was made on, and when two people move at the same moment the host keeps the first and puts the other screen back (`v2/tests/together.test.js` connects ten pages through the real room). A game whose computer players move on their own clock (Dig Dig BOOM!) would lose a guest's whole save every time (the table has always moved on by the time it arrives), so such a game gives the hook `relay`: the guest's taps that change the game are sent to the host and done there, on the game as it stands, while the guest's screen does them straight away; the host's game, sent back, has the last word, and taps that only change one screen (zooms, menus, tips) stay on it. Undo in such a game is the game's own, done on the host.

## Play by link (4.2)

For turn-based games, after your move the game makes a link holding the game so far (the seed and the moves, compressed). You text it; they open it, move, and text one back. It needs no connection at all, so it works on any network and needs no one online at the same time. Hidden information is in the link, so it's on the honour system. The same link works as a **replay link** for watching a game afterwards, with step and play controls.

## What a game may need to say

Nothing, for most games: a seat a computer plays can be handed to a friend and taken back (Patrick: "Ensure you are adding this to the engine, not building for each game").

- A game whose computer players live in its own rules gives `handOver(s, seat, person, name)`, and can name its seats once dealt with `seatNames(s)`.
- A game that moves on its own clock gives `relay`, so a guest's taps are done on the host's game as it stands.
- What each device may see comes from `viewFor`. A layout reads `t.own`, the one seat the device is for (-1 when they share a screen).
- `privateTurns` covers the screen while someone else takes a private turn.

The hooks are explained at the top of `engine/table.js`. Tests: `tests/together.test.js` joins ten pages through the real room. After a change to the engine GitHub plays a game between two real browsers. Changing `room.js` needs no migration; renaming its class does.
