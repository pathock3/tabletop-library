/* =====================================================================
   TL TOKENS: counted things (coins, energy, damage, rerolls) held by seats, a shared pool or the supply.  No DOM.
   s.tokens[holder][type] = n.  A holder is a seat number, 'pool' (shared by everyone) or any name a game uses.
   s.tokens.supply[type] is the box: when a game sets a supply, gains come out of it and payments go back into it.
     TL.tokens.supply(s, { coin: 40, energy: 20 })     (no supply = unlimited)
     TL.tokens.gain(s, 0, 'coin', 3)                    takes what the supply has (returns how many arrived)
     TL.tokens.pay(s, 0, { coin: 2, energy: 1 })        all or nothing: refuses if the seat cannot pay all of it
     TL.tokens.convert(s, 0, 'energy', 'coin', 2)       2 energy become 1 coin (rate from:to, o.get to change it)
     TL.tokens.once(s, 0, 'wild')                       a once-per-game token: true the first time, refuses after
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const no = msg => { throw TL.illegal(msg); };
  const T = s => s.tokens || (s.tokens = {});
  const H = (s, h) => T(s)[h] || (T(s)[h] = {});
  const asCost = (type, n) => (typeof type === 'object' ? type : { [type]: n === undefined ? 1 : n });

  function supply(s, amounts) { T(s).supply = Object.assign({}, amounts); return T(s).supply; }
  const limited = (s, type) => !!(T(s).supply && type in T(s).supply);
  const count = (s, h, type) => (T(s)[h] && T(s)[h][type]) || 0;
  const all = (s, h) => Object.assign({}, T(s)[h] || {});
  function gain(s, h, type, n = 1, o = {}) {
    let got = n;
    if (limited(s, type)) { got = Math.min(n, T(s).supply[type]); if (o.exact && got < n) no('the supply has only ' + T(s).supply[type] + ' ' + type); T(s).supply[type] -= got; }
    if (o.max !== undefined) got = Math.max(0, Math.min(got, o.max - count(s, h, type)));
    H(s, h)[type] = count(s, h, type) + got;
    return got;
  }
  const canPay = (s, h, type, n) => Object.entries(asCost(type, n)).every(([t, k]) => count(s, h, t) >= k);
  function pay(s, h, type, n) {
    const cost = asCost(type, n);
    for (const [t, k] of Object.entries(cost)) if (count(s, h, t) < k) no('not enough ' + t + ' (need ' + k + ', have ' + count(s, h, t) + ')');
    for (const [t, k] of Object.entries(cost)) { H(s, h)[t] -= k; if (limited(s, t)) T(s).supply[t] += k; }
    return true;
  }
  // lose as many as there are (damage, a tax): returns how many went
  function lose(s, h, type, n = 1) { const k = Math.min(n, count(s, h, type)); H(s, h)[type] = count(s, h, type) - k; if (limited(s, type)) T(s).supply[type] += k; return k; }
  function transfer(s, from, to, type, n = 1) { const cost = asCost(type, n); pay(s, from, cost); for (const [t, k] of Object.entries(cost)) { if (limited(s, t)) T(s).supply[t] -= k; H(s, to)[t] = count(s, to, t) + k; } }
  function set(s, h, type, n) { H(s, h)[type] = n; }
  // rate: how many of `from` make one `to` (or o.get to say how many you get)
  function convert(s, h, from, to, rate, o = {}) { pay(s, h, from, rate); return gain(s, h, to, o.get || 1, o); }
  function once(s, h, name) { const used = T(s).used || (T(s).used = {}); const k = h + ':' + name; if (used[k]) no(name + ' has been used'); used[k] = true; return true; }
  const usedOnce = (s, h, name) => !!(T(s).used && T(s).used[h + ':' + name]);
  // best holder of a type (most), with ties
  function most(s, holders, type) { const n = Math.max(...holders.map(h => count(s, h, type))); return holders.filter(h => count(s, h, type) === n); }

  TL.tokens = { supply, count, all, gain, canPay, pay, lose, transfer, set, convert, once, usedOnce, most };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.tokens;
})(typeof window !== 'undefined' ? window : globalThis);
