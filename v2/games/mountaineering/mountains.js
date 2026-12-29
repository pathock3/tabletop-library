/* =====================================================================
   Mountaineering: the mountains.
   Kilimanjaro is one line of spaces (Patrick, December 29, 2026: "it's just a linear, it's just a line, I'm pretty sure"). His rulebook names its two ends and says that some
   camps have a star. The camps between them are those of the real Machame Route; WHICH have a star, HOW MANY spaces lie between them and WHERE each zone begins are a first guess,
   until he says otherwise: change `camps` below.
   Everest has paths that branch and places that knock you back down; its map is still to come (soon: true).

   { id, name, spaces }     spaces: from the start (the first) to the peak (the last): { at: [column, row] on the map (row 0 is the top), zone, camp: 'its name', star: a checkpoint }
   ===================================================================== */
const MOUNTAINS = (() => {
  const STEP = 5;          // spaces from one camp to the next
  const camps = [['Machame Gate', 'rainforest', true], ['Machame Camp', 'rainforest'], ['Shira Camp', 'desert', true], ['Barranco Camp', 'desert'], ['Karanga Camp', 'desert'], ['Barafu Camp', 'arctic', true]], peak = 'Uhuru Peak';
  // the way zigzags up, a camp at every turn, and the mountain gets narrower
  const line = camps.flatMap(([camp, zone, star], row) => Array.from({ length: STEP }, (_, k) => { const x = (row % 2 ? STEP - 1 - k : k) - (STEP - 1) / 2, at = [2 + x * (1.32 - row * .1), camps.length - row]; return k ? { at, zone } : Object.assign({ at, zone, camp }, star ? { star } : {}); }));
  return [
    { id: 'kilimanjaro', name: 'Kilimanjaro', spaces: line.concat({ at: [2, 0], zone: 'arctic', camp: peak }) },
    { id: 'everest', name: 'Everest', soon: true, spaces: [] },
  ];
})();
