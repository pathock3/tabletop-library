/* =====================================================================
   Triathlon: THE CARDS. This is the file to fill in from Patrick's cards; nothing else has to change to switch the game on
   (then take `waiting` off Triathlon in v2/index.html, and run node v2/tools/pieces-csv.js triathlon and node v2/tools/golden.js triathlon).

   deck   { id, name, tier: 0-4, count, dist: [swim, bike, run], text, fx: [...], players }
            text      the card's own words, shown on it        players   only used with at least this many players ("3+")
   speed  { id, name, count, dist: [swim, bike, run], text, fx: [...] }
   circuits     { 1: ['olympic'], 2: ['sprint', 'olympic'], ... 7: [...] }      the two circuit cards
   randomRaces  [{ mult, kind: 'short' | 'mid' | 'long' }, ...]                 the nine random race cards
   distances    { olympic: [swim, bike, run], half: [...], ironman: [...] }

   fx: what a card does besides its distance. Each may have  if: 'behind' (you are not the leader) or if: 'swim' | 'bike' | 'run'
     { do: 'speed', n }      gain speed tokens             { do: 'fatigue', n }   gain fatigue tokens
     { do: 'rest', n }       lose fatigue tokens           { do: 'plus', n }      n more distance
     { do: 'double' }        this card counts double       { do: 'top' }          also play the top card of your deck
     { do: 'swap' }          switch places with another racer on your leg
     { do: 'trim', n }       the leader's top n cards are out for this race
     { do: 'slowLeader' }    the leader goes at half speed until they finish their leg
     { do: 'slowAll' }       everyone does
     { do: 'extraDraw', n }  draw n more (or fewer) cards a turn for the rest of the race
     { do: 'playAll' }       draw one card fewer a turn, but play them all (at most two), for the rest of the race
   A card that needs something else: add it to FX in rules.js.
   ===================================================================== */
const TRIATHLON_CARDS = {
  deck: [],
  speed: [],
  circuits: {},
  randomRaces: [],
  distances: {},
};
