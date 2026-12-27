// @ts-check
// MANI DI PROVA: ?demo=niente (nessuno tocca nulla: si perde) · vinci (la soluzione di ogni livello) · acqua · argine · ripeti
/** @param {string} quale @param {any} L il livello @param {number} n @returns {any[]} */
export function MANO(quale, L, n) {
  const passi = /** @type {any[]} */ ([{ at: 0, pointer: [320, 60] }]); let t = 20;
  const tasto = (/** @type {number} */ i) => { passi.push({ at: t, tap: `t${i}` }); t += 6; };
  const tira = (/** @type {number} */ x0, /** @type {number} */ y0, /** @type {number} */ x1, /** @type {number} */ y1, /** @type {number} */ quanto) => { passi.push({ at: t, pointer: [x0, y0] }, { at: t + 2, down: true }, { at: t + 4, pointer: [x1, y1], glide: quanto }, { at: t + quanto + 8, down: false }); t += quanto + 14; };
  /** un pozzo largo due passate, dal suolo in giu' */
  const pozzo = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ quanto = 260) => { tira(x, L.suolo(x) - 2, x, y, quanto); tira(x + 7, L.suolo(x + 7) - 2, x + 7, y, quanto); };
  const carica = (/** @type {number} */ x, /** @type {number} */ y) => { tasto(3); passi.push({ at: t, click: [x, y] }); t += 140; };
  if (quale === 'acqua') { tasto(4); tira(300, 150, 300, 150, 180); }
  if (quale === 'idrante') { tasto(4); t = 1500; tira(236, 120, 262, 126, 420); }
  if (quale === 'argine') { tasto(2); tira(L.case[0].x - 26, L.suolo(L.case[0].x - 26) - 4, L.case[0].x - 22, L.suolo(L.case[0].x - 22) - 24, 220); }
  if (quale === 'ripeti') passi.push({ at: 3000, tap: 'riparti' });
  if (quale === 'vinci') {
    tasto(1);
    if (n === 0) pozzo(320, 256, 400);
    if (n === 1) { pozzo(184, 250, 330); tira(176, L.suolo(176) - 2, 178, 250, 260); pozzo(424, 226, 330); }
    if (n === 2) { tira(322, 230, 364, 304, 430); tira(314, 230, 356, 306, 430); }
    if (n === 3) { pozzo(300, 246, 420); }
    if (n === 4) { carica(262, 184); carica(262, 206); carica(262, 226); }
  }
  return passi;
}
