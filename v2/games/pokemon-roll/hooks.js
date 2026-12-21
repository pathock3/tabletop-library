/* =====================================================================
   Pokémon Roll! on the v2 toolkit: how Undo and watching read, put back and follow this game.
   The game itself (its rules, computer opponent and screens) is the old version's, unchanged apart from five edits
   (see migrate.json): its own storage keys, a pause for the computer's cards on a watcher's screen, a guard so a
   computer move that was waiting does not land on a game Undo put back, and handing these hooks what they need.
   It is a game against the computer, so it is not offered one seat each; people can play it together (the toolkit's
   Play together online: everyone plays the one trainer, the host's device runs the computer) or watch it, and they see
   what the player sees (there is no other player to keep anything from).
   ===================================================================== */
(function () {
  'use strict';
  const P = window.__pokemonRoll, V = window.V2Game;
  const SLOTS = ['tl2-pokemon-roll-save'].concat([2, 3, 4, 5].map(n => 'tl2-pokemon-roll-save-' + n));
  const parse = text => { const sv = JSON.parse(text); if (!sv || sv.v2 !== 1 || !sv.game) throw new Error('not a Pokémon Roll! game'); return sv; };
  const core = text => JSON.stringify(parse(text).game);
  const computerPlacing = g => { const b = g.battle; return !!(b && b.stage === 'place' && b.pl && b.pl.side === 1); };

  TL.attach({
    id: 'pokemon-roll',
    title: 'Pokémon Roll!',
    online: false,
    dock: { x: 'left', y: 'bottom' },
    isSave: k => SLOTS.includes(k),
    inGame: () => !!P.G && P.ui.screen === 'play',
    read() {
      const g = P.G; if (!g || P.ui.screen !== 'play') return null;
      return JSON.stringify({ v2: 1, game: PokemonRollGame.encode(g) });          // (leaves out when it was saved and which slot it is in)
    },
    load(text) {
      const g = JSON.parse(JSON.stringify(parse(text).game)), cur = P.G;
      g.slot = cur && cur.seed === g.seed && cur.starter === g.starter ? cur.slot : null;          // the same game stays in its own slot
      V.stop();
      Object.assign(P.ui, { busy: false, menu: false, help: false, coll: false, settings: false, play: null, tip: null, toast: '' });
      V.put(Engine.repair(g));          // (shows the table, saves, and lets the computer move if it is its turn; a card Undo took back is not put down again by itself)
    },
    info(text) {
      const g = parse(text).game, over = g.phase === 'won';
      return { game: g.seed + ':' + (g.starter || ''), turn: over ? -1 : computerPlacing(g) ? 1 : 0, humans: [0], names: ['You', 'Computer'], over };
    },
    same: (a, b) => core(a) === core(b),
    reveals: (a, b) => PokemonRollGame.reveals(parse(a).game, parse(b).game),
    passive(on) { TL.following = !!on; if (!on && P.G && P.ui.screen === 'play') V.drive(); },
    home() { V.stop(); P.ui.menu = false; P.ui.screen = 'menu'; P.render(); },
  });
})();
