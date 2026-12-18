// COPERTURA DELLA PALETTE, senza browser: costruisce la palette starter_model con le rampe del mattone date e misura
// quanto i pixel del muro SENZA palette (muro_prima.txt, da estrai_muro.py) distano in Oklab dal colore più vicino,
// con la croma ×4 come la LUT sceglie il partner di dithering (MAX_DITHER_DIST 0.25 in engine/gfx/palette.js).
// Un pixel oltre 0,12 non ha un vicino nella stessa rampa: lì il gradiente si spezza in bande.
// ⚠️ Le rampe BASE qui sotto COPIANO quelle di starter_main.js: se cambiano là, aggiornarle qui.
// Uso: node misura_muro.mjs '[{"ramp":[0,10],"factors":[0.5,1.2,2.4],"steps":6,"fill":"tw"}]'
// 18/12/2026: rampa [1,9]×[0.45,1.05] = 27% di pixel lontani; quella sopra (adottata) = 0,2%.
import fs from 'node:fs';
const R = 'file:///G:/Progetti_Giochi/run_gun/';
const { rampFrom, hexToLinear } = await import(R + 'engine/pixelcore.js');
const { HERO_IVORY, SCARF_CYAN, createBiomePalette } = await import(R + 'kit/palettes.js');
const STONE = rampFrom([0x0a0d14, 0x262e3d, 0x586478, 0x9aa6b8, 0xe4eaf2], 18);
const BRICK = rampFrom([0x201014, 0x522220, 0x8a3a2e, 0xc46444], 10);
const WARM = rampFrom([0x7a4418, 0xd88e38, 0xffd080, 0xfff6e0], 5);
const SKY = rampFrom([0x060a14, 0x0e182c, 0x1c2c48, 0x324664], 12);
const SODIUM_L = hexToLinear(0xffb458);
const MOON_L = [0.45, 0.55, 0.85];
const AMB_NEAR = [0.06, 0.065, 0.09], AMB_FAR = [0.12, 0.13, 0.19];
const AMB_TWILIGHT = AMB_NEAR.map((a, i) => a + MOON_L[i] * 0.2);
const BASE = [
  { name: 'stone_sodium', ramp: STONE.slice(2, 13), color: SODIUM_L, factors: [0.45, 1.05], steps: 6 },
  { name: 'stone_moon', ramp: STONE.slice(2, 13), color: MOON_L, factors: [0.25, 0.5], steps: 6, fill: AMB_NEAR },
  { name: 'stone_moon_far', ramp: STONE.slice(2, 13), color: MOON_L, factors: [0.5], steps: 6, fill: AMB_FAR },
  { name: 'stone_twilight', ramp: STONE.slice(2, 13), color: SODIUM_L, factors: [0.12, 0.25, 0.4, 0.6], steps: 6, fill: AMB_TWILIGHT },
];
const brick = JSON.parse(process.argv[2]);           // [{ ramp: [from, to], factors, steps, fill? }]
const mix = [...BASE, ...brick.map((b, i) => ({ name: 'b' + i, ramp: BRICK.slice(b.ramp[0], b.ramp[1]), color: SODIUM_L,
  factors: b.factors, steps: b.steps, fill: b.fill === 'tw' ? AMB_TWILIGHT : b.fill }))];
const pal = createBiomePalette({ id: 'prova', ramps: [STONE, BRICK, WARM, SKY, [...HERO_IVORY], [...SCARF_CYAN]], mix, register: false, onWarn() {} });
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
function lab(r, g, b) {
  r = lin(r); g = lin(g); b = lin(b);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const P = pal.colors.map((c) => lab((c >> 16) & 255, (c >> 8) & 255, c & 255));
const px = fs.readFileSync(new URL('./muro_prima.txt', import.meta.url), 'utf8').trim().split('\n').map((l) => l.split(' ').map(Number));
let sum = 0, over = 0;
for (const [r, g, b] of px) {
  const [L, A, B] = lab(r, g, b); let bd = Infinity;
  for (const [l, a, bb] of P) { const d = Math.hypot(l - L, 4 * (a - A), 4 * (bb - B)); if (d < bd) bd = d; }
  sum += bd; if (bd > 0.12) over++;
}
console.log(`colori palette ${pal.colors.length} · distanza media ${(sum / px.length).toFixed(4)} · pixel lontani (>0,12) ${(100 * over / px.length).toFixed(1)}%`);
