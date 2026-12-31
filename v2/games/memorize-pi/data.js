/* Memorize Pi: the digits, the row colours and every number the rules use. */
const GAME_DATA = {
  title: 'Memorize Pi',
  // the first 100 decimal places, copied from the spec: never calculated. Ten rows of ten
  digits: '1415926535' + '8979323846' + '2643383279' + '5028841971' + '6939937510' + '5820974944' + '5923078164' + '0628620899' + '8628034825' + '3421170679',
  perRow: 10,
  // one colour for each row: c is the solid back, k the ink on it, t the pale front (its digit is always dark)
  rows: [
    { name: 'red', c: '#d62839', k: '#ffffff', t: '#ffe1e3' }, { name: 'orange', c: '#f3821f', k: '#2b1400', t: '#ffe9d2' }, { name: 'yellow', c: '#fbd021', k: '#2f2500', t: '#fff7cf' },
    { name: 'green', c: '#1f8a3b', k: '#ffffff', t: '#dcf5df' }, { name: 'aqua', c: '#43d6c4', k: '#00302b', t: '#dcfbf6' }, { name: 'blue', c: '#1f5fe0', k: '#ffffff', t: '#dfe9ff' },
    { name: 'purple', c: '#7a33c4', k: '#ffffff', t: '#efe0ff' }, { name: 'pink', c: '#ff7fbf', k: '#3d0020', t: '#ffe5f2' }, { name: 'brown', c: '#80502c', k: '#ffffff', t: '#f3e3d3' }, { name: 'gray', c: '#aab6c2', k: '#17202a', t: '#eef2f6' },
  ],
  ink: '#161629',
  // how long the celebrations last (ms): a cleared row, all 100 digits (or all ten rows), and a new best
  party: { row: 1500, all: 4000, best: 2600 },
};
