/* =====================================================================
   TL PACK: text made small, for the long lists a save carries (SPEC 3.5b, "Space").
     TL.pack(text) -> packed text (letters, digits, - and _ only, so it is one byte a character everywhere it goes)
     TL.unpack(packed) -> the text
   LZW over the text's UTF-8 bytes, with codes that grow as the dictionary does. A game's moves pack to about a sixth.

     TL.pack.steps(save)      moves the oldest moves and log lines of a save into save.past, a packed block at a time, once
                              enough have piled up; the newest stay in save.steps and save.log as they are
     TL.pack.whole(save)      { steps, log } from the first move to the last, whatever is packed (the last answer is kept)
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', AT = {}; for (let i = 0; i < 64; i++) AT[ABC[i]] = i;
  const FIRST = 256, MOST = 1 << 18;          // (past that many codes the dictionary stays as it is)
  function pack(text) {
    const s = unescape(encodeURIComponent(String(text)));          // (one character a byte)
    let out = '', acc = 0, n = 0, bits = 9, next = FIRST, cur = -1; const dict = new Map();
    const put = code => { for (let left = bits; left > 0;) { const take = Math.min(left, 6 - n); acc = (acc << take) | ((code >>> (left - take)) & ((1 << take) - 1)); n += take; left -= take; if (n === 6) { out += ABC[acc]; acc = 0; n = 0; } } };
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i); if (cur < 0) { cur = c; continue; }
      const k = cur * 256 + c, hit = dict.get(k); if (hit !== undefined) { cur = hit; continue; }
      put(cur); if (next < MOST) { dict.set(k, next++); if (next > (1 << bits)) bits++; }
      cur = c;
    }
    if (cur >= 0) put(cur);
    if (n) out += ABC[acc << (6 - n)];
    return s.length + '.' + out;
  }
  function unpack(packed) {
    const dot = packed.indexOf('.'), size = +packed.slice(0, dot); if (!size) return '';
    let i = dot + 1, acc = 0, n = 0, bits = 9, prev = ''; const dict = [], out = []; let got = 0;
    const take = () => { while (n < bits) { const v = AT[packed[i++]]; if (v === undefined) throw new Error('unpack: cut short'); acc = acc * 64 + v; n += 6; } const p = 2 ** (n - bits), code = Math.floor(acc / p); acc -= code * p; n -= bits; return code; };
    while (got < size) {
      // the packer had one more code than is known here when it wrote this one
      if (prev && FIRST + dict.length + 1 > (1 << bits) && FIRST + dict.length < MOST) bits++;
      const code = take(); let word;
      if (code < FIRST) word = String.fromCharCode(code); else if (code - FIRST < dict.length) word = dict[code - FIRST]; else if (code - FIRST === dict.length && prev) word = prev + prev[0]; else throw new Error('unpack: damaged');
      if (prev && FIRST + dict.length < MOST) dict.push(prev + word[0]);
      out.push(word); got += word.length; prev = word;
    }
    return decodeURIComponent(escape(out.join('')));
  }

  const BLOCK = 300;
  function steps(save) {
    while (save.steps && save.steps.length >= BLOCK * 2) {
      const text = pack(JSON.stringify([save.steps.slice(0, BLOCK), (save.log || []).slice(0, BLOCK)]));
      save.past = (save.past || []).concat(text); save.steps = save.steps.slice(BLOCK); if (save.log) save.log = save.log.slice(BLOCK);
    }
    return save;
  }
  let last = null;          // the blocks last opened: a replay asks for the same ones at every step
  function whole(save) {
    if (!save.past || !save.past.length) return { steps: save.steps || [], log: save.log || [] };
    const key = save.past.join('|'); if (!last || last.key !== key) { const all = save.past.map(t => JSON.parse(unpack(t))); last = { key, steps: [].concat(...all.map(x => x[0])), log: [].concat(...all.map(x => x[1])) }; }
    return { steps: last.steps.concat(save.steps || []), log: last.log.concat(save.log || []) };
  }
  TL.pack = Object.assign(pack, { steps, whole, BLOCK }); TL.unpack = unpack;
})(typeof window !== 'undefined' ? window : globalThis);
