/* Dig Dig BOOM!: the card list and card text. It started as the original game's script and is this game's own file now, so change it here. */
/* =====================================================================
   ENGINE — no DOM. The card list -> cards; card text -> tokens; fitting arithmetic.
   ===================================================================== */
const Engine = (() => {
  // The card list: DDB.cards, in the game's own file (v2.7.1: the sheet is never read while the game runs).
  function cards() {
    return DDB.cards.map(c => ({ id: c.id, name: c.name, type: c.type, number: c.number === undefined ? null : c.number, deck: c.deck, count: c.count || 1, text: c.text, cantStart: !!c.cantStart, trigger: '', note: '' }));
  }
  // "+1 {extraroll}. When dug, +1 {heart}" -> [{t:'text',v:'+1 '},{t:'icon',v:'extraroll'},...]
  function tokens(text, iconCodes) {
    const out = []; const re = /\{(\w+)\}/g; let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) out.push({ t: 'text', v: text.slice(last, m.index) });
      out.push(iconCodes[m[1]] ? { t: 'icon', v: m[1] } : { t: 'text', v: m[0] });
      last = m.index + m[0].length;
    }
    if (last < text.length) out.push({ t: 'text', v: text.slice(last) });
    return out;
  }
  // Largest value in [lo, hi] (steps of `step`) for which fits(v) is true. fits must be monotone: true for small values.
  function largestFitting(fits, lo, hi, step = 0.25) {
    let a = Math.round(lo / step), b = Math.round(hi / step);
    if (!fits(a * step)) return a * step;
    while (a < b) { const mid = Math.ceil((a + b) / 2); if (fits(mid * step)) a = mid; else b = mid - 1; }
    return a * step;
  }
  // "{damage} 1 → 3 → 5 → 7. Loot: 1 {gem}" -> [1, 3, 5, 7]   (null when the text is not a damage ladder)
  function damageSteps(text) {
    const m = /^\s*\{damage\}\s*([\d\s→>,\-]+?)\s*(?:\.\s*Loot:.*)?$/.exec(text);
    if (!m) return null;
    const nums = m[1].split(/[^\d]+/).filter(Boolean).map(Number);
    return nums.length ? nums : null;
  }
  // "1 {gem}" -> 1   (how many gems a Treasure card is worth)
  const gemWorth = text => { const m = /^\s*(\d+)\s*\{gem\}\s*$/.exec(text); return m ? Number(m[1]) : null; };
  // "... Loot: 1 {gem}" -> 1   (the gems a Monster pays when you survive it; 0 when it has no Loot line)
  const lootOf = text => { const m = /Loot:\s*(\d+)\s*\{gem\}/.exec(text); return m ? Number(m[1]) : 0; };
  const formatSize = u => (u / 100).toFixed(2) + ' in (' + (u * 0.01 * 72).toFixed(1) + ' pt)';
  return { cards, tokens, largestFitting, damageSteps, gemWorth, lootOf, formatSize };
})();
