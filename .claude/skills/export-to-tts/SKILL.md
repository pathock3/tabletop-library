---
name: export-to-tts
description: Makes a Tabletop Simulator file from a version 2 game of the Tabletop Library. Use only when Patrick asks for a Tabletop Simulator (TTS) export; it is never part of the app.
---

# Export a game to Tabletop Simulator

For Tabletop Simulator 2.0 and later only. Patrick leaves the technical choices to Claude, so don't ask him about them.

1. The picture maker is a package this project doesn't ship. In your own workspace: `npm install --no-save @resvg/resvg-js`. Never commit it.
2. Know where the pictures will be. Tabletop Simulator needs their full address: a folder on his computer (`file:///…/images/`) or a web folder. Ask only for that, if he hasn't said.
3. Run it, with the most seats he wants at the table:

   ```sh
   node v2/tools/tts.js <id> --seats 4 --base "file:///Users/<name>/TTS/<id>/images/" --out /tmp/tts
   ```

4. Open the zip: the save, a picture for each face and back, the images folder and a READ ME. Look at a few pictures. Check that the number of objects fits the game's box.
5. Give him the zip, and say in plain words where to put it and what is in it: the pieces and the starting table. The rules, computer players and Undo don't go along.

What the export makes and how pieces map is in `v2/spec/tabletop-simulator.md`. If a piece comes out wrong, fix it in the game's `pieces.js` or in `v2/tools/tts.js`, with a test in `v2/tests/components.test.js`.
