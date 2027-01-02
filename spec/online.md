# Online play and watching (SPEC 4)

Files: `engine/table.js` (the panel, who does what), `engine/net.js` (the connection), `engine/sync/room.js` (the room on Cloudflare). Every game gets all of it from the engine. It costs nothing.

## Joining with one link (4.1)

**What is where (Patrick, December 27, 2026).** Who plays is chosen as a game is made; what joins the game you are in is in its menu.

| Where | What |
|---|---|
| New game (main menu) | the computer, one iPad, or **Online** (`spec/setup-page.md`): **Play online** starts the game and makes its link (`versus` in the table, `do: 'versus'`, `TL.table.versus()`). Every game with a seat for somebody else has it. |
| ☰ → Play with others | **Play together** (the same side), **Let someone watch**: both join the game you are in and never end it. Playing against each other is a new game, so it is not here (Patrick, January 1, 2027). Once a link for a seat is out, **Their link again** shows it. |

1. The host chooses **Play online**, or **Play with others** in the game's menu, and sends the link.
2. Whoever opens it taps **Join**. That is all; the same link works for several people.

Every step has **‹ Back** to the choices, also once the link is made, and the panels say only what their titles don't (Patrick, December 26, 2026). There is no sending a game as a link: he took it out.

**How it works.** The host's device runs the game. Every device keeps one connection to a room on the site's own Cloudflare Worker (`engine/sync/room.js`, a Durable Object, one per game), and the room passes messages along without reading or keeping the game. It works on networks that block direct connections, since it goes through the site.

**Coming back.** A locked iPad, a tunnel or a reloaded page reconnects by itself to the same place, the host included. Meanwhile the others see who they are waiting for, and a guest whose connection is gone cannot make a move that would be lost. **Stop sharing** closes the link; a room nobody uses is deleted after a day.

**Cost.** Durable Objects are in Cloudflare's free plan (100,000 requests a day; past that, requests fail rather than cost money, and playing on one device is not affected).

**Hidden information** is kept off a guest's screen, but the host's whole game travels to their device, so someone who knows how could peek. Fine for family games and playtests.

**Playing together.** The host can also share their own seats: in **Play together** a guest plays the same seats as the host, so a game for one (Pokémon Roll!) can be played by two or more people on a phone call, both making moves. The host is in charge: the menu lists everyone connected, and the host switches each person between **Watch**, **Play with me** and (in games for two or more) **Play <a seat>** at any time, or disconnects them. Up to 9 guests (10 people in all). Moves still travel as the whole save; each one carries the number of the last move it was made on, and when two people move at the same moment the host keeps the first and puts the other screen back (`tests/together.test.js` connects ten pages through the real room). A game whose computer players move on their own clock (Dig Dig BOOM!) would lose a guest's whole save every time (the table has always moved on by the time it arrives), so such a game gives the hook `relay`: the guest's taps that change the game are sent to the host and done there, on the game as it stands, while the guest's screen does them straight away; the host's game, sent back, has the last word, and taps that only change one screen (zooms, menus, tips) stay on it. Undo in such a game is the game's own, done on the host.

## What a game may need to say

Nothing, for most games: a seat a computer plays can be handed to a friend and taken back (Patrick: "Ensure you are adding this to the engine, not building for each game").

- A game whose computer players live in its own rules gives `handOver(s, seat, person, name, by)`, and can name its seats once dealt with `seatNames(s)`.
- A game that moves on its own clock gives `relay`, so a guest's taps are done on the host's game as it stands.
- What each device may see comes from `viewFor`. A layout reads `t.own`, the one seat the device is for (-1 when they share a screen).
- The engine's own New game screen has **Online** for every game with two seats or more. A game with a main menu of its own gives `versus: { names, now, start(t, names) }` in its table and has the button there. A test holds every game to it.
- When several may act at once, `active` returns all of them: nobody is told to wait (Dig Dig BOOM!). Without a clock of its own, such a game also says `atOnce: true`, or `(s) => …` for a part of the game (Thrift Shop; the factions in This Means WAR!): each tap is done on the host's game as it stands, somebody else's move leaves what you have picked, and there is no Undo meanwhile.
- A clock everyone sees is a `tick` with `all: true` (`engine/scene.js`).
- On a friend's screen the host is never "You": the engine gives the seat their name, and hands it to `handOver` as `by`.
- `privateTurns` covers the screen while someone else takes a private turn.

The hooks are explained at the top of `engine/table.js`. Tests: `tests/together.test.js` joins ten pages through the real room. After a change to the engine GitHub plays a game between two real browsers. Changing `room.js` needs no migration; renaming its class does.
