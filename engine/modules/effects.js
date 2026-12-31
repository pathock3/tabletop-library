/* =====================================================================
   TL EFFECTS: card text that does things, triggers, and lasting statuses.  No DOM.

   A phrase book turns the words on a card into effects, so a card's text is its rules (DDB's phrase book, generalised):
     const book = TL.effects.book()
       .add('Draw {n}', (s, { n }, ctx) => TL.cards.draw(s, 'deck@' + ctx.seat, 'hand@' + ctx.seat, n))
       .add('Gain {n} {type}', (s, { n, type }, ctx) => TL.tokens.gain(s, ctx.seat, type, n));
     book.run(s, 'Draw 2. Gain 1 coin.', ctx)     runs each sentence in order (refuses on words it does not know)
     book.parse(text) -> [{ phrase, args }]  and book.unknown(text) -> the sentences no phrase matches (for tests)
   {n} is a whole number, {word} one word, {text} anything; "{n} or more" etc. are plain words.

   Triggers: a game lists what fires when (start of turn, on buy, on reveal, during another seat's turn):
     TL.effects.fire(s, 'start-turn', ctx, sources)   sources: [{ text or run, when: 'start-turn', book }] the game gathers
   Statuses and modifiers, kept in s.statuses[target] (a seat or a piece):
     TL.effects.addStatus(s, 'monster#1', 'poison', { amount: 2, turns: 3 })
     TL.effects.status(s, target, name) / has / remove / tick(s, target) (counts every status down; expired ones go)
     TL.effects.modified(s, target, 'attack', base)   base plus every status { stat: 'attack', amount }
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const no = msg => { throw TL.illegal(msg); };
  const esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  function compile(pattern) {
    const names = [];
    const src = esc(pattern).replace(/\\\{(\w+)\\\}/g, (m, name) => { names.push(name); return name === 'n' || /^n\d*$/.test(name) ? '(-?\\d+)' : name === 'text' ? '(.+?)' : '([\\w\'-]+)'; });
    return { re: new RegExp('^' + src + '$', 'i'), names };
  }
  function book() {
    const phrases = [];
    const B = {
      add(pattern, run) { phrases.push(Object.assign({ pattern, run }, compile(pattern))); return B; },
      sentences: text => String(text || '').split(/(?<=[.!])\s+|\n+/).map(x => x.trim().replace(/[.!]$/, '')).filter(Boolean),
      match(sentence) {
        for (const p of phrases) { const m = p.re.exec(sentence); if (m) { const args = {}; p.names.forEach((n, i) => { args[n] = /^n\d*$/.test(n) ? Number(m[i + 1]) : m[i + 1]; }); return { phrase: p, args }; } }
        return null;
      },
      parse: text => B.sentences(text).map(x => { const m = B.match(x); return m ? { sentence: x, phrase: m.phrase.pattern, args: m.args } : { sentence: x, phrase: null, args: {} }; }),
      unknown: text => B.sentences(text).filter(x => !B.match(x)),
      run(s, text, ctx) {
        const out = [];
        for (const x of B.sentences(text)) { const m = B.match(x); if (!m) no('the rules do not know "' + x + '"'); out.push(m.phrase.run(s, m.args, ctx)); }
        return out;
      },
      phrases: () => phrases.map(p => p.pattern),
    };
    return B;
  }
  // run every source whose when matches the event (in the order given)
  function fire(s, event, ctx, sources) {
    const out = [];
    for (const src of sources || []) {
      const when = Array.isArray(src.when) ? src.when : [src.when];
      if (!when.includes(event)) continue;
      if (src.if && !src.if(s, ctx)) continue;
      out.push(src.run ? src.run(s, ctx) : src.book.run(s, src.text, ctx));
    }
    return out;
  }

  const ST = s => s.statuses || (s.statuses = {});
  function addStatus(s, target, name, o = {}) {
    const list = ST(s)[target] || (ST(s)[target] = []);
    const cur = list.find(x => x.name === name);
    if (cur && o.stack !== false) { cur.amount += o.amount === undefined ? 1 : o.amount; if (o.turns !== undefined) cur.turns = Math.max(cur.turns || 0, o.turns); return cur; }
    const st = { name, amount: o.amount === undefined ? 1 : o.amount };
    if (o.turns !== undefined) st.turns = o.turns; if (o.stat) st.stat = o.stat;
    if (cur) list.splice(list.indexOf(cur), 1, st); else list.push(st);
    return st;
  }
  const status = (s, target, name) => (ST(s)[target] || []).find(x => x.name === name) || null;
  const has = (s, target, name) => !!status(s, target, name);
  function remove(s, target, name) { const l = ST(s)[target]; if (!l) return; ST(s)[target] = l.filter(x => x.name !== name); if (!ST(s)[target].length) delete ST(s)[target]; }
  function tick(s, target) {
    const l = ST(s)[target] || [], gone = [];
    for (const x of l) if (x.turns !== undefined) { x.turns--; if (x.turns <= 0) gone.push(x.name); }
    for (const n of gone) remove(s, target, n);
    return gone;
  }
  const modified = (s, target, stat, base) => (ST(s)[target] || []).filter(x => x.stat === stat).reduce((a, x) => a + x.amount, base);
  const list = (s, target) => (ST(s)[target] || []).slice();

  TL.effects = { book, fire, addStatus, status, has, remove, tick, modified, list };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.effects;
})(typeof window !== 'undefined' ? window : globalThis);
