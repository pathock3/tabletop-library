/* =====================================================================
   TL LANG: the engine in other languages (SPEC 3.5).
   The engine writes its words in English; this layer swaps them on the screen as they appear, so the shell, the table
   and a game's own words change language together without either one being written twice.
     TL.lang.use('es')                 'en' turns it back to English; 'auto' follows the device's language
     TL.lang.add('es', { 'Draw': 'Robar', 'Roll {n} dice': 'Tira {n} dados' })   a game's own words (game.strings)
     TL.lang.t('New game') -> 'Partida nueva' · TL.lang.watch(element) keeps an element translated as it changes
     TL.lang.names -> { en: 'English', es: 'Español', fr: 'Français', de: 'Deutsch' }: the languages with words for the engine itself
   A phrase may hold {placeholders}: '{name}’s turn' matches "Ana’s turn" and keeps Ana. Text, aria-label, title and
   placeholder are translated. Card drawings are pictures: a game's face drawings may read TL.lang.code to draw their
   words in the chosen language (the table redraws pieces when the language changes).
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const names = { en: 'English', es: 'Español', fr: 'Français', de: 'Deutsch' };
  const dict = { es: {
    // Settings, and Reset game data
    'Done': 'Listo',
    'Auto': 'Auto',
    'In the menus. The table keeps its own size.': 'En los menús. La mesa conserva su tamaño.',
    'First-time tips': 'Consejos para empezar',
    'A short note the first time something comes up': 'Una nota breve la primera vez que algo aparece',
    'Show every tip again': 'Mostrar otra vez todos los consejos',
    'Every tip will show again': 'Todos los consejos se mostrarán otra vez',
    'Prompts above the table': 'Indicaciones sobre la mesa',
    'Auto shows them until you have finished one game.': 'Auto las muestra hasta que termines una partida.',
    'Reset game data…': 'Borrar los datos del juego…',
    'Reset {x}?': '¿Borrar los datos de {x}?', 'Reset {x}': 'Borrar los datos de {x}',
    'Everything ticked is deleted, and it starts as if you had never played it. Untick anything you want to keep.': 'Se borra todo lo marcado, y el juego empieza como si nunca lo hubieras jugado. Desmarca lo que quieras conservar.',
    'Keep my data': 'Conservar mis datos',
    'Reset the whole game': 'Borrar todo el juego',
    'Reset what is ticked': 'Borrar lo marcado',
    'Nothing is ticked': 'No hay nada marcado',
    'This can’t be undone.': 'Esto no se puede deshacer.',
    'Other games, the settings every game shares and the version 1 games keep what they have.': 'Los otros juegos, los ajustes comunes a todos y los juegos de la versión 1 conservan lo suyo.',
    'Your saves sync, so this also deletes them on your other devices. Until you play it again, the last synced copy can be brought back on the Play offline page, under Restore an earlier save.': 'Tus partidas se sincronizan, así que también se borran en tus otros dispositivos. Hasta que vuelvas a jugar, la última copia sincronizada se puede recuperar en la página Play offline, en Restore an earlier save.',
    'Saved games': 'Partidas guardadas',
    'Game in progress': 'Partida en curso',
    'Campaign progress': 'Progreso de la campaña',
    'Tips you have seen': 'Consejos que ya viste',
    'This game’s settings': 'Ajustes de este juego',
    // the new-game screen and the menu
    'Start': 'Empezar', 'New game': 'Partida nueva', 'Continue the game': 'Seguir la partida', 'Players': 'Jugadores', 'Person': 'Persona', 'Computer': 'Computadora',
    'Easy': 'Fácil', 'Medium': 'Media', 'Hard': 'Difícil', 'Teach me how to play': 'Enséñame a jugar', 'Back to the library': 'Volver a la biblioteca',
    'Face to face: each person gets their own side of the screen': 'Cara a cara: cada persona tiene su lado de la pantalla',
    'Who is playing': 'Quién juega', 'Who is playing?': '¿Quién juega?', '+ New': '+ Nuevo', 'Save slot': 'Partida guardada', 'Records': 'Récords', 'Level': 'Nivel', 'Best: {x}': 'Mejor: {x}',
    'Menu': 'Menú', 'How to play': 'Cómo se juega', 'Settings': 'Ajustes', 'Sound': 'Sonido', 'On': 'Sí', 'Off': 'No', 'Animation': 'Animación', 'Normal': 'Normal', 'Fast': 'Rápida',
    'Text size': 'Tamaño del texto', 'Large': 'Grande', 'Largest': 'Muy grande', 'Language': 'Idioma', 'Back to the game': 'Volver a la partida',
    'Undo, online play and watching': 'Deshacer, jugar en línea y mirar', 'Scores': 'Puntos', 'Game log and replay': 'Historial y repetición', 'Copy a bug report': 'Copiar un informe de error',
    'Export for Tabletop Simulator': 'Exportar para Tabletop Simulator', 'Game log': 'Historial', 'No moves yet.': 'Aún no hay jugadas.', 'Watch a replay of this game': 'Ver la repetición de esta partida',
    'Bug report': 'Informe de error', 'Copy': 'Copiar', 'Copied': 'Copiado', 'Close': 'Cerrar', 'Select the text and copy it': 'Selecciona el texto y cópialo', 'Nothing yet.': 'Nada todavía.',
    'Got it': 'Entendido', 'Tip': 'Consejo', 'OK': 'Vale', 'Not now': 'Ahora no', 'Answer': 'Responder',
    // the end, covers, scores
    'Game over': 'Fin de la partida', 'Play again': 'Jugar otra vez', 'Look at the table': 'Mirar la mesa', 'New game screen': 'Pantalla de partida nueva', 'You win!': '¡Ganaste!',
    'Pass the device to': 'Pasa el dispositivo a', 'Ready': 'Listo', 'Total': 'Total', 'Total: {x}': 'Total: {x}', 'Scores so far': 'Puntos hasta ahora',
    '{x} beaten': '{x} superado', 'Unlocked: {x}': 'Desbloqueado: {x}', 'Now open: {x}': 'Ya disponible: {x}', 'New record: {x}': 'Nuevo récord: {x}',
    // the table
    'Your turn': 'Tu turno', '{name}: your turn': '{name}: tu turno', '{name}’s turn': 'Turno de {name}', '{name} is thinking…': '{name} está pensando…', 'thinking…': 'pensando…',
    'Choose': 'Elegir', 'Cancel': 'Cancelar', 'Tap again to {x}': 'Toca otra vez para {x}', 'Tap again: {x}': 'Toca otra vez: {x}', 'Your hand': 'Tu mano', 'Pool': 'Reserva',
    'Nothing here you can see.': 'Aquí no hay nada que puedas ver.', 'Hidden': 'Oculto', 'Fit': 'Ajustar', 'Zoom in': 'Acercar', 'Zoom out': 'Alejar', 'Turn': 'Girar',
    'Make an offer': 'Hacer una oferta', 'Offer': 'Ofrecer', 'You give': 'Das', 'You want': 'Quieres', 'Everyone': 'Todos', 'Accept': 'Aceptar', 'Decline': 'Rechazar',
    'offers {x}': 'ofrece {x}', 'You offer {x}': 'Ofreces {x}', '{x} for {y}': '{x} por {y}', 'Replay · step {x} of {y}': 'Repetición · paso {x} de {y}', 'Score sheet': 'Hoja de puntos',
    'Player {n}': 'Jugador {n}', 'Computer {n}': 'Computadora {n}', 'You': 'Tú', 'Device': 'Dispositivo',
    '{x}, {n} pieces': '{x}, {n} piezas', '{x}, 1 piece': '{x}, 1 pieza', '{x}, {who}, {n} pieces': '{x}, {who}, {n} piezas',
    'Print and play': 'Imprimir y jugar', 'Rules book': 'Reglamento', 'Letter paper': 'Papel carta', 'A4 paper': 'Papel A4', 'Learn by playing': 'Aprende jugando', 'Stop the lesson': 'Terminar la lección', 'Next': 'Siguiente', 'Play on': 'Seguir jugando', 'Counter': 'Contraoferta', 'Move to {x}': 'Mover a {x}', 'Step {x} of {y}': 'Paso {x} de {y}',
    'End turn': 'Terminar turno', 'Put back': 'Devolver', 'face down': 'boca abajo', 'Drawing the pieces…': 'Dibujando las piezas…', 'Export ready: {x}': 'Exportación lista: {x}',
  },
  fr: {
    'Done': 'Terminé',
    'Auto': 'Auto',
    'In the menus. The table keeps its own size.': 'Dans les menus. La table garde sa taille.',
    'First-time tips': 'Astuces de découverte',
    'A short note the first time something comes up': 'Une courte note la première fois qu’une chose arrive',
    'Show every tip again': 'Remontrer toutes les astuces',
    'Every tip will show again': 'Toutes les astuces reviendront',
    'Prompts above the table': 'Indications au-dessus de la table',
    'Auto shows them until you have finished one game.': 'Auto les montre jusqu’à ta première partie terminée.',
    'Reset game data…': 'Effacer les données du jeu…',
    'Reset {x}?': 'Effacer les données de {x} ?', 'Reset {x}': 'Effacer les données de {x}',
    'Everything ticked is deleted, and it starts as if you had never played it. Untick anything you want to keep.': 'Tout ce qui est coché est effacé, et le jeu repart comme si tu n’y avais jamais joué. Décoche ce que tu veux garder.',
    'Keep my data': 'Garder mes données',
    'Reset the whole game': 'Effacer tout le jeu',
    'Reset what is ticked': 'Effacer ce qui est coché',
    'Nothing is ticked': 'Rien n’est coché',
    'This can’t be undone.': 'C’est définitif.',
    'Other games, the settings every game shares and the version 1 games keep what they have.': 'Les autres jeux, les réglages communs à tous et les jeux de la version 1 gardent ce qu’ils ont.',
    'Your saves sync, so this also deletes them on your other devices. Until you play it again, the last synced copy can be brought back on the Play offline page, under Restore an earlier save.': 'Tes sauvegardes sont synchronisées : elles seront donc aussi effacées sur tes autres appareils. Tant que tu n’y rejoues pas, la dernière copie synchronisée peut être récupérée sur la page Play offline, sous Restore an earlier save.',
    'Saved games': 'Parties sauvegardées',
    'Game in progress': 'Partie en cours',
    'Campaign progress': 'Progression de la campagne',
    'Tips you have seen': 'Astuces déjà vues',
    'This game’s settings': 'Réglages de ce jeu',
    'Start': 'Commencer', 'New game': 'Nouvelle partie', 'Continue the game': 'Reprendre la partie', 'Players': 'Joueurs', 'Person': 'Personne', 'Computer': 'Ordinateur', 'Easy': 'Facile', 'Medium': 'Moyen', 'Hard': 'Difficile', 'Teach me how to play': 'Apprends-moi à jouer', 'Back to the library': 'Retour à la ludothèque', 'Face to face: each person gets their own side of the screen': 'Face à face : chacun a son côté de l’écran', 'Who is playing': 'Qui joue', 'Who is playing?': 'Qui joue ?', '+ New': '+ Nouveau', 'Save slot': 'Sauvegarde', 'Records': 'Records', 'Level': 'Niveau', 'Best: {x}': 'Meilleur : {x}', 'Menu': 'Menu', 'How to play': 'Règles du jeu', 'Settings': 'Réglages', 'Sound': 'Son', 'On': 'Oui', 'Off': 'Non', 'Animation': 'Animation', 'Normal': 'Normale', 'Fast': 'Rapide', 'Text size': 'Taille du texte', 'Large': 'Grande', 'Largest': 'Très grande', 'Language': 'Langue', 'Back to the game': 'Retour à la partie', 'Undo, online play and watching': 'Annuler, jouer en ligne et regarder', 'Scores': 'Scores', 'Game log and replay': 'Historique et rediffusion', 'Copy a bug report': 'Copier un rapport de bug', 'Export for Tabletop Simulator': 'Exporter pour Tabletop Simulator', 'Game log': 'Historique', 'No moves yet.': 'Aucun coup pour l’instant.', 'Watch a replay of this game': 'Revoir cette partie', 'Bug report': 'Rapport de bug', 'Copy': 'Copier', 'Copied': 'Copié', 'Close': 'Fermer', 'Select the text and copy it': 'Sélectionne le texte et copie-le', 'Nothing yet.': 'Rien pour l’instant.', 'Got it': 'Compris', 'Tip': 'Astuce', 'OK': 'OK', 'Not now': 'Pas maintenant', 'Answer': 'Répondre', 'Game over': 'Partie terminée', 'Play again': 'Rejouer', 'Look at the table': 'Regarder la table', 'New game screen': 'Écran de nouvelle partie', 'You win!': 'Tu as gagné !', 'Pass the device to': 'Passe l’appareil à', 'Ready': 'Prêt', 'Total': 'Total', 'Total: {x}': 'Total : {x}', 'Scores so far': 'Scores jusqu’ici', '{x} beaten': '{x} réussi', 'Unlocked: {x}': 'Débloqué : {x}', 'Now open: {x}': 'Disponible : {x}', 'New record: {x}': 'Nouveau record : {x}', 'Your turn': 'À toi', '{name}: your turn': '{name} : à toi', '{name}’s turn': 'Au tour de {name}', '{name} is thinking…': '{name} réfléchit…', 'thinking…': 'réfléchit…', 'Choose': 'Choisir', 'Cancel': 'Annuler', 'Tap again to {x}': 'Touche encore pour {x}', 'Tap again: {x}': 'Touche encore : {x}', 'Your hand': 'Ta main', 'Pool': 'Réserve', 'Nothing here you can see.': 'Rien ici que tu puisses voir.', 'Hidden': 'Caché', 'Fit': 'Ajuster', 'Zoom in': 'Zoomer', 'Zoom out': 'Dézoomer', 'Turn': 'Tourner', 'Make an offer': 'Faire une offre', 'Offer': 'Proposer', 'You give': 'Tu donnes', 'You want': 'Tu veux', 'Everyone': 'Tout le monde', 'Accept': 'Accepter', 'Decline': 'Refuser', 'offers {x}': 'propose {x}', 'You offer {x}': 'Tu proposes {x}', '{x} for {y}': '{x} contre {y}', 'Replay · step {x} of {y}': 'Rediffusion · étape {x} sur {y}', 'Score sheet': 'Feuille de score', 'Player {n}': 'Joueur {n}', 'Computer {n}': 'Ordinateur {n}', 'You': 'Toi', 'Device': 'Appareil', '{x}, {n} pieces': '{x}, {n} pièces', '{x}, 1 piece': '{x}, 1 pièce', '{x}, {who}, {n} pieces': '{x}, {who}, {n} pièces', 'Print and play': 'Imprimer et jouer', 'Rules book': 'Livret de règles', 'Letter paper': 'Papier Letter', 'A4 paper': 'Papier A4', 'Learn by playing': 'Apprendre en jouant', 'Stop the lesson': 'Arrêter la leçon', 'Next': 'Suivant', 'Play on': 'Continuer', 'Counter': 'Contre-offre', 'Move to {x}': 'Déplacer vers {x}', 'Step {x} of {y}': 'Étape {x} sur {y}', 'End turn': 'Fin du tour', 'Put back': 'Remettre', 'face down': 'face cachée', 'Drawing the pieces…': 'Dessin des pièces…', 'Export ready: {x}': 'Export prêt : {x}' },
  de: {
    'Done': 'Fertig',
    'Auto': 'Auto',
    'In the menus. The table keeps its own size.': 'In den Menüs. Der Tisch behält seine Größe.',
    'First-time tips': 'Tipps für den Anfang',
    'A short note the first time something comes up': 'Ein kurzer Hinweis, wenn etwas zum ersten Mal vorkommt',
    'Show every tip again': 'Alle Tipps noch einmal zeigen',
    'Every tip will show again': 'Alle Tipps kommen wieder',
    'Prompts above the table': 'Hinweise über dem Tisch',
    'Auto shows them until you have finished one game.': 'Auto zeigt sie, bis du ein Spiel beendet hast.',
    'Reset game data…': 'Spieldaten zurücksetzen…',
    'Reset {x}?': '{x} zurücksetzen?', 'Reset {x}': '{x} zurücksetzen',
    'Everything ticked is deleted, and it starts as if you had never played it. Untick anything you want to keep.': 'Alles Angekreuzte wird gelöscht, und das Spiel beginnt, als hättest du es nie gespielt. Entferne das Häkchen bei allem, was du behalten willst.',
    'Keep my data': 'Meine Daten behalten',
    'Reset the whole game': 'Das ganze Spiel zurücksetzen',
    'Reset what is ticked': 'Angekreuztes zurücksetzen',
    'Nothing is ticked': 'Nichts ist angekreuzt',
    'This can’t be undone.': 'Das lässt sich nicht rückgängig machen.',
    'Other games, the settings every game shares and the version 1 games keep what they have.': 'Andere Spiele, die gemeinsamen Einstellungen und die Spiele der Version 1 behalten alles.',
    'Your saves sync, so this also deletes them on your other devices. Until you play it again, the last synced copy can be brought back on the Play offline page, under Restore an earlier save.': 'Deine Spielstände werden synchronisiert, also werden sie auch auf deinen anderen Geräten gelöscht. Bis du wieder spielst, lässt sich die letzte synchronisierte Kopie auf der Seite Play offline unter Restore an earlier save zurückholen.',
    'Saved games': 'Gespeicherte Spiele',
    'Game in progress': 'Laufendes Spiel',
    'Campaign progress': 'Kampagnenfortschritt',
    'Tips you have seen': 'Schon gesehene Tipps',
    'This game’s settings': 'Einstellungen dieses Spiels',
    'Start': 'Starten', 'New game': 'Neues Spiel', 'Continue the game': 'Spiel fortsetzen', 'Players': 'Spieler', 'Person': 'Mensch', 'Computer': 'Computer', 'Easy': 'Leicht', 'Medium': 'Mittel', 'Hard': 'Schwer', 'Teach me how to play': 'Bring mir das Spiel bei', 'Back to the library': 'Zurück zur Spielesammlung', 'Face to face: each person gets their own side of the screen': 'Gegenüber: jede Person hat ihre eigene Bildschirmseite', 'Who is playing': 'Wer spielt', 'Who is playing?': 'Wer spielt?', '+ New': '+ Neu', 'Save slot': 'Spielstand', 'Records': 'Rekorde', 'Level': 'Stufe', 'Best: {x}': 'Bestwert: {x}', 'Menu': 'Menü', 'How to play': 'Spielregeln', 'Settings': 'Einstellungen', 'Sound': 'Ton', 'On': 'An', 'Off': 'Aus', 'Animation': 'Animation', 'Normal': 'Normal', 'Fast': 'Schnell', 'Text size': 'Textgröße', 'Large': 'Groß', 'Largest': 'Sehr groß', 'Language': 'Sprache', 'Back to the game': 'Zurück zum Spiel', 'Undo, online play and watching': 'Rückgängig, online spielen und zuschauen', 'Scores': 'Punkte', 'Game log and replay': 'Spielverlauf und Wiederholung', 'Copy a bug report': 'Fehlerbericht kopieren', 'Export for Tabletop Simulator': 'Für Tabletop Simulator exportieren', 'Game log': 'Spielverlauf', 'No moves yet.': 'Noch keine Züge.', 'Watch a replay of this game': 'Dieses Spiel noch einmal ansehen', 'Bug report': 'Fehlerbericht', 'Copy': 'Kopieren', 'Copied': 'Kopiert', 'Close': 'Schließen', 'Select the text and copy it': 'Text markieren und kopieren', 'Nothing yet.': 'Noch nichts.', 'Got it': 'Verstanden', 'Tip': 'Tipp', 'OK': 'OK', 'Not now': 'Nicht jetzt', 'Answer': 'Antworten', 'Game over': 'Spiel vorbei', 'Play again': 'Noch einmal', 'Look at the table': 'Tisch ansehen', 'New game screen': 'Bildschirm für neues Spiel', 'You win!': 'Du hast gewonnen!', 'Pass the device to': 'Gib das Gerät an', 'Ready': 'Bereit', 'Total': 'Summe', 'Total: {x}': 'Summe: {x}', 'Scores so far': 'Punkte bisher', '{x} beaten': '{x} geschafft', 'Unlocked: {x}': 'Freigeschaltet: {x}', 'Now open: {x}': 'Jetzt offen: {x}', 'New record: {x}': 'Neuer Rekord: {x}', 'Your turn': 'Du bist dran', '{name}: your turn': '{name}: du bist dran', '{name}’s turn': '{name} ist dran', '{name} is thinking…': '{name} überlegt…', 'thinking…': 'überlegt…', 'Choose': 'Wählen', 'Cancel': 'Abbrechen', 'Tap again to {x}': 'Noch einmal tippen: {x}', 'Tap again: {x}': 'Noch einmal tippen: {x}', 'Your hand': 'Deine Hand', 'Pool': 'Vorrat', 'Nothing here you can see.': 'Hier ist nichts, was du sehen darfst.', 'Hidden': 'Verdeckt', 'Fit': 'Einpassen', 'Zoom in': 'Vergrößern', 'Zoom out': 'Verkleinern', 'Turn': 'Drehen', 'Make an offer': 'Angebot machen', 'Offer': 'Anbieten', 'You give': 'Du gibst', 'You want': 'Du willst', 'Everyone': 'Alle', 'Accept': 'Annehmen', 'Decline': 'Ablehnen', 'offers {x}': 'bietet {x}', 'You offer {x}': 'Du bietest {x}', '{x} for {y}': '{x} gegen {y}', 'Replay · step {x} of {y}': 'Wiederholung · Schritt {x} von {y}', 'Score sheet': 'Wertungsblock', 'Player {n}': 'Spieler {n}', 'Computer {n}': 'Computer {n}', 'You': 'Du', 'Device': 'Gerät', '{x}, {n} pieces': '{x}, {n} Teile', '{x}, 1 piece': '{x}, 1 Teil', '{x}, {who}, {n} pieces': '{x}, {who}, {n} Teile', 'Print and play': 'Drucken und spielen', 'Rules book': 'Spielregelheft', 'Letter paper': 'Letter-Papier', 'A4 paper': 'A4-Papier', 'Learn by playing': 'Spielend lernen', 'Stop the lesson': 'Lektion beenden', 'Next': 'Weiter', 'Play on': 'Weiterspielen', 'Counter': 'Gegenangebot', 'Move to {x}': 'Nach {x} ziehen', 'Step {x} of {y}': 'Schritt {x} von {y}', 'End turn': 'Zug beenden', 'Put back': 'Zurücklegen', 'face down': 'verdeckt', 'Drawing the pieces…': 'Teile werden gezeichnet…', 'Export ready: {x}': 'Export fertig: {x}' } };
  let code = 'en', rules = [];
  const exact = {};
  function compile() {
    rules = []; for (const k of Object.keys(exact)) delete exact[k];
    const d = dict[code]; if (!d) return;
    for (const [en, tr] of Object.entries(d)) {
      if (!en.includes('{')) { exact[en] = tr; continue; }
      const keys = [], re = new RegExp('^' + en.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(\w+)\}/g, (m, k) => { keys.push(k); return '(.+?)'; }) + '$');
      rules.push({ re, keys, tr });
    }
  }
  function t(text) {
    if (code === 'en' || text === null || text === undefined) return text;
    const s = String(text), core = s.trim(); if (!core) return s;
    const lead = s.slice(0, s.indexOf(core)), tail = s.slice(s.indexOf(core) + core.length);
    if (exact[core] !== undefined) return lead + exact[core] + tail;
    for (const r of rules) { const m = r.re.exec(core); if (m) { let out = r.tr; r.keys.forEach((k, i) => { out = out.replace('{' + k + '}', t(m[i + 1]).trim()); }); return lead + out + tail; } }
    return s;
  }
  const ATTRS = ['aria-label', 'title', 'placeholder'];
  const EN = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function fix(node) {
    if (node.nodeType === 3) {
      if (node.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(node.parentNode.nodeName)) return;
      const en = EN && EN.has(node) ? EN.get(node) : node.nodeValue; if (EN) EN.set(node, en);
      const v = code === 'en' ? en : t(en); if (v !== node.nodeValue) node.nodeValue = v;
      return;
    }
    if (node.nodeType !== 1) return;
    for (const a of ATTRS) if (node.hasAttribute(a)) { const k = 'data-en-' + a; if (!node.hasAttribute(k)) node.setAttribute(k, node.getAttribute(a)); const en = node.getAttribute(k), v = code === 'en' ? en : t(en); if (node.getAttribute(a) !== v) node.setAttribute(a, v); }
    if (node.tagName === 'INPUT' && (node.type === 'button' || node.type === 'submit')) { const k = 'data-en-value'; if (!node.hasAttribute(k)) node.setAttribute(k, node.value); node.value = code === 'en' ? node.getAttribute(k) : t(node.getAttribute(k)); }
    for (let c = node.firstChild; c; c = c.nextSibling) fix(c);
  }
  const watched = [];
  function watch(el) {
    if (!el || watched.some(w => w.el === el)) return;
    fix(el);
    if (typeof root.MutationObserver === 'undefined') { watched.push({ el }); return; }
    let busy = false;
    const mo = new root.MutationObserver(list => {
      if (busy) return; busy = true;
      try { for (const m of list) { if (m.type === 'characterData') { if (EN) EN.delete(m.target); fix(m.target); } else if (m.type === 'attributes') { if (!m.attributeName.startsWith('data-en-')) { m.target.removeAttribute('data-en-' + m.attributeName); fix(m.target); } } else m.addedNodes.forEach(fix); } }
      finally { mo.takeRecords(); busy = false; }
    });
    mo.observe(el, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    watched.push({ el, mo });
  }
  function use(c) {
    let want = c || 'en';
    if (want === 'auto') { const nav = (root.navigator && (root.navigator.language || '')) || 'en'; want = nav.slice(0, 2).toLowerCase(); }
    code = dict[want] ? want : 'en';
    compile();
    for (const w of watched) fix(w.el);
    if (root.document && root.document.documentElement) root.document.documentElement.lang = code;
    return code;
  }
  function add(c, words) { dict[c] = Object.assign(dict[c] || {}, words); if (!names[c] && words && words.__name) names[c] = words.__name; if (c === code) compile(); }
  TL.lang = { use, add, t, watch, fix, names, get code() { return code; }, dict };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.lang;
})(typeof window !== 'undefined' ? window : globalThis);
