/* =====================================================================
   TL LANG: the engine in other languages (SPEC 3.5).
   The engine writes its words in English; this layer swaps them on the screen as they appear, so the shell, the table
   and a game's own words change language together without either one being written twice.
     TL.lang.use('es')                 'en' turns it back to English; 'auto' follows the device's language
     TL.lang.add('es', { 'Draw': 'Robar', 'Roll {n} dice': 'Tira {n} dados' })   a game's own words (game.strings)
     TL.lang.t('New game') -> 'Partida nueva' · TL.lang.watch(element) keeps an element translated as it changes
     TL.lang.names -> { en: 'English', es: 'Español' }: the languages with words for the engine itself
   A phrase may hold {placeholders}: '{name}’s turn' matches "Ana’s turn" and keeps Ana. Text, aria-label, title and
   placeholder are translated; the drawings on cards are pictures, so a game gives them their own words where it needs.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const names = { en: 'English', es: 'Español' };
  const dict = { es: {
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
    'Print and play': 'Imprimir y jugar', 'Letter paper': 'Papel carta', 'A4 paper': 'Papel A4', 'Learn by playing': 'Aprende jugando', 'Stop the lesson': 'Terminar la lección', 'Next': 'Siguiente', 'Play on': 'Seguir jugando', 'Counter': 'Contraoferta', 'Move to {x}': 'Mover a {x}', 'Step {x} of {y}': 'Paso {x} de {y}',
    'End turn': 'Terminar turno', 'Put back': 'Devolver', 'face down': 'boca abajo', 'Drawing the pieces…': 'Dibujando las piezas…', 'Export ready: {x}': 'Exportación lista: {x}',
  } };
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
