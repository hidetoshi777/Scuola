// @ts-check
// LA FISICA della colata: la lava invecchia, l'acqua corre via e si asciuga.
// Il motore tiene la lava a 250 gradi per sempre (o la gela in un terzo di secondo): qui il calore se ne va dalla superficie.
//   lava    chiara e fluida, vicino alla bocca         rossa   piu' densa, pelle scura e vene accese
//   pasta   crosta: quasi ferma, ancora pericolosa     nera    roccia appena fatta: arde un poco, poi si puo' scavare
// Un flusso spesso resta caldo dentro e va lontano; uno sottile si ferma da solo: allargare la lava e' gia' una difesa.
import { MATTER, MATTER_PRESETS } from './engine/fxkit/matter.js';

/** probabilita' al tick di cambiare stato, per lato esposto; `passo`: ogni quanti tick si guarda la montagna */
export const FREDDO = { chiara: 0.008, dentro: 0.0012, aria: 0.004, sasso: 0.0006, indurisce: 0.012, scioglie: 0.012, asciuga: 0.03, bevi: 0.05, separa: 0.12, sotto: 0.3, passo: 4 };

export const MATERIE = {
  lava: { ...MATTER_PRESETS.lava, fall: 0.9, flow: 0.8, pace: 2, shades: [6, 5, 4, 4], grain: [11, 4] },
  rossa: { like: 'lava', reacts: 'lava', fall: 0.85, flow: 0.7, pace: 2, temp: 235, keeps: 235, cold: null, crust: 0, shine: 110, lights: 0.8, shades: [1, 3, 4, 3], rows: [2, 4, 9], grain: [9, 3], veins: true },
  pasta: { like: 'lava', reacts: 'lava', fall: 0.45, flow: 0.12, pace: 2, temp: 165, keeps: 150, cold: null, crust: 0, shine: 60, lights: 0.4, shades: [1, 2, 3, 2], grain: [6, 3], veins: true, carry: 1 },
  nera: { like: 'stone', temp: 190, grain: [5, 3], shades: [0, 3], breaks: 'gravel' },
};
export const REAZIONI = [
  ['water', 'plant', 'plant', 'plant', 0],                  // un ulivo non diventa una diga
  ['lava', 'water', 'rossa', 'steam', 0.4], ['rossa', 'water', 'pasta', 'steam', 0.35], ['pasta', 'water', 'nera', 'steam', 0.25],
];

/** sotto la pioggia il vapore coprirebbe tutto: le gocce svaniscono e basta */
export const REAZIONI_PIOGGIA = [REAZIONI[0], ['lava', 'water', 'lava', 'empty', 0.4], ['rossa', 'water', 'rossa', 'empty', 0.3], ['pasta', 'water', 'nera', 'empty', 0.1]];

/** @param {any} m la materia @param {{ w: number, h: number, mare: (x: number) => number, calda: (x: number, y: number) => boolean, coperta: (x: number, y: number) => boolean, seme?: number, regole?: any, gelo?: number }} o  gelo: 1 = come sopra, meno = una lava che va piu' lontano */
export function creaFreddo(m, o) {
  const { w, h } = o, F = { ...FREDDO, ...o.regole }, k = F.passo, celle = new Int32Array(w * h), MAGMA = Uint8Array.from({ length: w * h }, (_, i) => (o.calda(i % w, (i / w) | 0) ? 1 : 0)), COPERTA = Uint8Array.from({ length: w * h }, (_, i) => (o.coperta(i % w, (i / w) | 0) ? 1 : 0)), ROSSA = m.id('rossa'), PASTA = m.id('pasta'), NERA = m.id('nera'), { LAVA, WATER } = MATTER;
  const FUSA = new Uint8Array(32), VUOTA = new Uint8Array(32), SOLIDA = new Uint8Array(32).fill(1);
  for (const q of [LAVA, ROSSA, PASTA]) { FUSA[q] = 1; SOLIDA[q] = 0; } for (const q of [MATTER.EMPTY, MATTER.STEAM, MATTER.SMOKE, MATTER.FIRE]) { VUOTA[q] = 1; SOLIDA[q] = 0; } SOLIDA[WATER] = 0;
  let s = o.seme ?? 1, giro = 0; const caso = () => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return (s >>> 0) / 4294967296; };
  const conta = { lava: 0, rossa: 0, pasta: 0, nera: 0 };
  return { conta, celle, FUSA, passo() {
    if (++giro % k) return;
    m.words(celle); let nL = 0, nR = 0, nP = 0, nN = 0;
    for (let y = 1; y < h - 1; y++) for (let i = y * w + 1, x = 1; x < w - 1; x++, i++) {
      const v = celle[i] & 31; if (!FUSA[v] && v !== WATER) { if (v === NERA) nN++; continue; }
      const su = celle[i - w] & 31, giu = celle[i + w] & 31, sx = celle[i - 1] & 31, dx = celle[i + 1] & 31;
      if (v === WATER) { if (y < o.mare(x) && VUOTA[su] && !VUOTA[giu] && caso() < k * (SOLIDA[giu] ? F.bevi : F.asciuga)) m.fill(x, y, 1, 1, 'empty', 'water'); continue; }
      if (v === LAVA) nL++; else if (v === ROSSA) nR++; else nP++;
      if (MAGMA[i]) continue;
      const aria = VUOTA[su] + 0.5 * VUOTA[sx] + 0.5 * VUOTA[dx], sasso = SOLIDA[giu] + 0.5 * SOLIDA[sx] + 0.5 * SOLIDA[dx], calda = (FUSA[su] && su !== PASTA ? 1 : 0) + (FUSA[giu] && giu !== PASTA ? 1 : 0) + (FUSA[sx] && sx !== PASTA ? 1 : 0) + (FUSA[dx] && dx !== PASTA ? 1 : 0);
      // sottoterra il calore resta: un tunnel porta la lava lontano. E chi si trova solo in mezzo all'altra diventa come lei
      const c = (COPERTA[i] ? F.sotto : 1) * (o.gelo ?? 1);
      if (v === LAVA) { const soli = (su === ROSSA ? 1 : 0) + (giu === ROSSA ? 1 : 0) + (sx === ROSSA ? 1 : 0) + (dx === ROSSA ? 1 : 0); if (soli >= 2 && caso() < k * F.separa * (soli - 1)) { m.fill(x, y, 1, 1, 'rossa', 'lava'); continue; } }
      if (v === LAVA) { if (caso() < c * k * (F.dentro + aria * F.chiara) / 5) m.fill(x - 2, y - 1, 5, 3, 'rossa', 'lava'); }
      else if (v === ROSSA) { if (caso() < c * k * (aria * F.aria + sasso * F.sasso)) m.fill(x, y, 1, 1, 'pasta', 'rossa'); }
      else if (calda >= 3) { if (caso() < k * F.scioglie) m.fill(x, y, 1, 1, 'rossa', 'pasta'); }
      else if (calda <= 1 && sasso > 0 && caso() < c * k * F.indurisce) m.fill(x, y, 1, 1, 'nera', 'pasta');
    }
    conta.lava = nL; conta.rossa = nR; conta.pasta = nP; conta.nera = nN;
  } };
}
