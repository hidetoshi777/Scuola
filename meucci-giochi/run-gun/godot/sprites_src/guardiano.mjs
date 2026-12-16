// @ts-check
// IL GUARDIANO DELLE ROVINE, cotto: un atlante di parti (busto, spalle, testa, pugni, anelli della catena, sasso,
// lastra) con colore + normali + emissivo, come le figure. Prima era disegnato con draw_rect nel colore del tempio e
// sembrava un pezzo del tempio; ora e' BASALTO freddo (grigio-blu col verde del muschio), cosi' si stacca dalla pietra
// ocra delle rovine, e la luce di Godot lo modella: spigoli girati, cupole sulle nocche, arcata sopra l'occhio,
// orbita e giunti in incavo. Niente luce dipinta: il tono del colore cambia di poco, la forma la fa la normale.
//
// Uso: node sprites_src/guardiano.mjs [cartella]   (default ../godot/assets/sprites)
// Scrive guardiano_albedo.png, guardiano_normal.png, guardiano_emissive.png e guardiano.json (i rettangoli delle parti).
// Le misure delle parti sono quelle di guardiano.gd (busto 72 largo, testa 44x38 con l'occhio a x 14, y 18 ecc.).

import { writeFileSync, mkdirSync } from 'node:fs';
import { encodePNG } from '../../_vendor/pixelcore/skills/pixelcore/scripts/lib/png.mjs';
import { hash1, rampFrom } from '../../run_gun/engine/pixelcore.js';

const SEED = 4417;
const BAS = rampFrom([0x0c1014, 0x222a32, 0x3c4854, 0x5c6a76, 0x8492a0, 0xb8c4ca], 12);   // il basalto
const MOS = rampFrom([0x0c1608, 0x223a14, 0x46662a, 0x7c9c48], 6);                        // il muschio
const RUNE = 0x5ae8c0;                                                                     // le rune spente (l'emissivo)

// le parti: [nome, w, h]; messe in fila con un px di aria
const PARTS = /** @type {[string, number, number][]} */ ([
  ['busto', 72, 112], ['spalla_s', 18, 16], ['spalla_d', 18, 16], ['testa', 44, 38], ['mascella', 28, 8],
  ['pugno', 24, 22], ['pugno_rotto', 24, 22], ['anello', 7, 7], ['sasso', 12, 10], ['lastra', 16, 48],
]);
const rects = /** @type {Record<string, number[]>} */ ({});
let AW = 1;
for (const [n, w, h] of PARTS) { rects[n] = [AW, 1, w, h]; AW += w + 1; }
const AH = 114;
const alb = new Uint8Array(AW * AH * 4), nor = new Uint8Array(AW * AH * 4), emi = new Uint8Array(AW * AH * 4);
for (let i = 0; i < AW * AH; i++) { nor[i * 4] = 128; nor[i * 4 + 1] = 128; nor[i * 4 + 2] = 255; }

/** un px: colore, normale (nx a destra, ny in GIU', -1..1), emissivo facoltativo */
function put(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ c, nx = 0, ny = 0, e = 0) {
  if (x < 0 || y < 0 || x >= AW || y >= AH) return;
  const p = (y * AW + x) * 4;
  alb[p] = (c >> 16) & 255; alb[p + 1] = (c >> 8) & 255; alb[p + 2] = c & 255; alb[p + 3] = 255;
  const l = Math.hypot(nx, ny); if (l > 0.92) { nx *= 0.92 / l; ny *= 0.92 / l; }
  const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
  nor[p] = Math.round((nx * 0.5 + 0.5) * 255); nor[p + 1] = Math.round((-ny * 0.5 + 0.5) * 255);   // Godot: verde = su
  nor[p + 2] = Math.round((nz * 0.5 + 0.5) * 255); nor[p + 3] = 255;
  if (e) { emi[p] = (e >> 16) & 255; emi[p + 1] = (e >> 8) & 255; emi[p + 2] = e & 255; emi[p + 3] = 255; }
}
const T = (/** @type {number} */ k) => BAS[Math.max(0, Math.min(BAS.length - 1, k))];

/** Un blocco squadrato col bordo smussato: lo smusso gira la normale verso fuori (luce in alto a sinistra di solito, ma
 * decide Godot), il giunto di 1 px intorno e' scuro e in incavo; dentro, la pietra butterata con un tono suo.
 * @param {number} ox @param {number} oy @param {number} x @param {number} y @param {number} w @param {number} h
 * @param {number} tone @param {number} seed @param {{bev?: number, seam?: boolean, chamfer?: number}} [o] */
function blocco(ox, oy, x, y, w, h, tone, seed, o = {}) {
  const bev = o.bev ?? 2, seam = o.seam ?? true, ch = o.chamfer ?? 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (ch && (i + j < ch || (w - 1 - i) + j < ch)) continue;     // gli angoli alti tagliati
    const X = ox + x + i, Y = oy + y + j;
    if (seam && (i === 0 || j === 0 || i === w - 1 || j === h - 1)) { put(X, Y, T(1), 0, 0); continue; }
    const dl = i - (seam ? 1 : 0), dr = w - 1 - i - (seam ? 1 : 0), dt = j - (seam ? 1 : 0), db = h - 1 - j - (seam ? 1 : 0);
    let nx = 0, ny = 0, k = tone;
    if (dt < bev) { ny = -0.75; k = tone + 1; }
    else if (db < bev) { ny = 0.7; k = tone - 1; }
    if (dl < bev) { nx = -0.7; if (dt >= bev) k = tone + (db < bev ? 0 : 1); }
    else if (dr < bev) { nx = 0.7; if (dt >= bev) k = tone - 1; }
    const n = hash1(X * 31 + Y * 17, seed);
    if (!nx && !ny && n < 0.07) k -= 1;                          // la pietra butterata
    else if (!nx && !ny && n > 0.96) k += 1;
    put(X, Y, T(k), nx + (n - 0.5) * 0.15, ny + (hash1(X + Y * 7, seed + 1) - 0.5) * 0.15);
  }
}

/** una cupola (nocca, arcata, sasso): normale radiale, tono che sale verso l'alto a sinistra */
function cupola(/** @type {number} */ cx, /** @type {number} */ cy, /** @type {number} */ rx, /** @type {number} */ ry, /** @type {number} */ tone, /** @type {number} */ seed) {
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    const u = x / (rx + 0.5), v = y / (ry + 0.5), d = u * u + v * v;
    if (d > 1) continue;
    const k = tone + (u + v < -0.7 ? 1 : u + v > 0.8 ? -1 : 0) - (d > 0.82 ? 1 : 0) - (hash1(cx + x + (cy + y) * 9, seed) < 0.06 ? 1 : 0);
    put(cx + x, cy + y, T(k), u * 0.85, v * 0.85);
  }
}

/** un incavo (orbita, giunto scolpito, nicchia delle rune): fondo scuro, pareti girate verso il centro */
function incavo(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h, deep = 0) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const top = j === 0, bot = j === h - 1, lef = i === 0, rig = i === w - 1;
    const nx = lef ? 0.6 : rig ? -0.6 : 0, ny = top ? 0.6 : bot ? -0.5 : 0;
    put(x + i, y + j, T(top ? 0 : bot ? 2 : lef || rig ? 1 : deep), nx, ny);
  }
}

/** il muschio: cuscinetti sulla cresta e colature che scendono nei giunti */
function muschio(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ seed, drip = 3) {
  for (let i = 0; i < w; i++) {
    const t = 1 + Math.floor(hash1(i, seed) * 2.6);
    for (let j = 0; j < t; j++) put(x + i, y + j - 1, MOS[j === 0 ? 4 : 2], 0, j === 0 ? -0.6 : 0);
    if (hash1(i + 50, seed) < drip / w) {
      const len = 2 + Math.floor(hash1(i + 90, seed) * 6);
      for (let j = t; j < t + len; j++) put(x + i, y + j - 1, MOS[j === t + len - 1 ? 1 : 2], 0, 0);
    }
  }
}

/** una crepa: passo a zig zag scuro con il labbro chiaro a destra */
function crepa(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ len, /** @type {number} */ seed) {
  for (let j = 0; j < len; j++) {
    if (hash1(j, seed) < 0.4) x += hash1(j + 30, seed) < 0.5 ? -1 : 1;
    put(x, y + j, T(0), 0, 0); put(x + 1, y + j, T(5), 0.5, 0);
  }
}

// ---- il busto: corsi di blocchi di altezze e larghezze diverse, la gola scolpita in alto, la nicchia delle rune
{
  const [ox, oy, W, H] = rects.busto;
  const CORSI = [14, 12, 15, 13, 16, 12, 14, 16];
  let y = 0;
  for (let r = 0; y < H; r++) {
    const ch = Math.min(CORSI[r % CORSI.length], H - y);
    let x = -((r * 11) % 17);
    for (let j = 0; x < W; j++) {
      const w = 14 + Math.floor(hash1(r * 40 + j, SEED + 1) * 18), x0 = Math.max(0, x), x1 = Math.min(W, x + w);
      const tone = 3 + (hash1(r * 40 + j, SEED + 2) < 0.3 ? -1 : 0) - (y > 60 ? 1 : 0);   // piu' scuro verso il basso
      if (x1 - x0 > 2) blocco(ox, oy, x0, y, x1 - x0, ch, tone, SEED + r * 7 + j, { chamfer: r === 0 && (x0 === 0 || x1 === W) ? 5 : 0 });
      x += w;
    }
    y += ch;
  }
  // la placca del petto: una lastra sporgente con lo spigolo in luce, e dentro la nicchia dove brillano le rune
  blocco(ox, oy, 10, 9, 52, 24, 4, SEED + 30, { bev: 2 });
  incavo(ox + 14, oy + 13, 44, 16, 2);
  for (let k = 0; k < 3; k++) {      // i solchi delle tre rune (il bagliore lo disegna Godot, qui il segno inciso)
    const rx = 18 + k * 14, ry = 16;
    for (let j = 0; j < 7; j++) put(ox + rx, oy + ry + j, T(0), 0, 0, j % 2 ? 0 : 0x0c2a22);
    for (let i = -2; i <= 2; i++) put(ox + rx + i, oy + ry + 2, T(0), 0, 0);
  }
  // la gola: un collare scolpito sotto la testa
  for (let i = 22; i < 50; i++) { put(ox + i, oy + 1, T(5), 0, -0.8); put(ox + i, oy + 2, T(4), 0, -0.4); put(ox + i, oy + 3, T(1), 0, 0.6); }
  muschio(ox + 2, oy + 1, 16, SEED + 40, 4); muschio(ox + 54, oy + 4, 12, SEED + 41, 2); muschio(ox + 30, oy + 46, 9, SEED + 42, 2);
  crepa(ox + 63, oy + 30, 18, SEED + 43); crepa(ox + 6, oy + 52, 14, SEED + 44);
}

// ---- le spalle: un masso arrotondato con lo spallaccio inciso
for (const [n, s] of /** @type {[string, number][]} */ ([['spalla_s', -1], ['spalla_d', 1]])) {
  const [ox, oy, W, H] = rects[n];
  cupola(ox + W / 2, oy + H / 2, Math.floor(W / 2) - 1, Math.floor(H / 2) - 1, 4, SEED + 50 + s);
  for (let i = 3; i < W - 3; i++) put(ox + i, oy + 9, T(1), 0, 0.5);          // il solco dello spallaccio
  muschio(ox + 4 + (s > 0 ? 4 : 0), oy + 2, 7, SEED + 52 + s, 1);
}

// ---- la testa: arcata sopracciliare pesante, l'orbita dell'occhio (a sinistra, verso l'eroina), il secondo occhio
//      sigillato da una crepa, gli zigomi, il naso a lama
{
  const [ox, oy, W, H] = rects.testa;
  blocco(ox, oy, 2, 5, 40, 33, 4, SEED + 60, { bev: 3, chamfer: 3 });   // la faccia
  for (let i = 0; i < W; i++) for (let j = 0; j < 7; j++) {              // l'arcata: una trave che sporge
    const v = (j - 3) / 3.6, top = j === 0, bot = j === 6;
    put(ox + i, oy + j, T(top ? 6 : bot ? 1 : 5 - Math.round(Math.abs(v))), i < 2 ? -0.6 : i > W - 3 ? 0.6 : 0, v * 0.85);
  }
  incavo(ox + 7, oy + 13, 15, 11, 0);           // l'orbita: l'occhio vero lo accende Godot
  for (let i = 27; i < 37; i++) { put(ox + i, oy + 16, T(1), 0, 0.5); put(ox + i, oy + 17, T(0), 0, 0); }   // l'occhio sigillato
  crepa(ox + 31, oy + 7, 14, SEED + 61);
  for (let j = 8; j < 26; j++) { put(ox + 23, oy + j, T(6), -0.6, 0); put(ox + 24, oy + j, T(3), 0.3, 0); put(ox + 25, oy + j, T(2), 0.7, 0); }   // il naso
  for (let i = 6; i < 22; i++) put(ox + i, oy + 25, T(5), 0, -0.7);   // gli zigomi
  for (let i = 27; i < 39; i++) put(ox + i, oy + 25, T(5), 0, -0.7);
  incavo(ox + 10, oy + 27, 24, 3, 0);           // la fessura della bocca (il sorriso di pietra)
  muschio(ox + 1, oy + 1, 9, SEED + 62, 2); muschio(ox + 36, oy + 1, 6, SEED + 63, 1);
}
// la mascella: un blocco a parte che si abbassa quando ruggisce
{
  const [ox, oy, W, H] = rects.mascella;
  blocco(ox, oy, 0, 0, W, H, 3, SEED + 70, { bev: 2 });
  for (let i = 3; i < W - 3; i += 4) put(ox + i, oy + 1, T(6), 0, -0.6);   // i denti scolpiti
}

// ---- il pugno: quattro nocche a cupola sopra, le dita scanalate, il pollice di fianco, la nicchia della runa
function pugno(/** @type {string} */ n, /** @type {boolean} */ rotto) {
  const [ox, oy, W, H] = rects[n];
  const t0 = rotto ? 2 : 3;
  blocco(ox, oy, 1, 5, W - 2, H - 5, t0, SEED + 80, { bev: 2 });
  for (let k = 0; k < 4; k++) cupola(ox + 4 + k * 5, oy + 5, 2, 3, t0 + 1, SEED + 81 + k);
  for (let k = 1; k < 4; k++) for (let j = 8; j < 13; j++) put(ox + 1 + k * 5 + 1, oy + j, T(t0 - 2), 0, 0);   // le dita
  cupola(ox + W - 4, oy + 12, 3, 5, t0, SEED + 86);                                                         // il pollice
  incavo(ox + 9, oy + 13, 6, 6, 0);
  if (rotto) { crepa(ox + 5, oy + 3, H - 4, SEED + 87); crepa(ox + 15, oy + 9, H - 10, SEED + 88); }
  else for (let j = 15; j < 17; j++) for (let i = 10; i < 14; i++) put(ox + i, oy + j, T(0), 0, 0, 0x0c2a22);
}
pugno('pugno', false); pugno('pugno_rotto', true);

// ---- l'anello della catena, il sasso che cade, la lastra che chiude l'arena
{ const [ox, oy] = rects.anello; cupola(ox + 3, oy + 3, 3, 3, 3, SEED + 90); put(ox + 3, oy + 3, T(0), 0, 0); }
{ const [ox, oy] = rects.sasso; cupola(ox + 6, oy + 5, 5, 4, 3, SEED + 91); muschio(ox + 3, oy + 2, 4, SEED + 92, 0); }
{
  const [ox, oy, W, H] = rects.lastra;
  for (let k = 0; k < 4; k++) blocco(ox, oy, 0, k * 12, W, 12, 3 + (k % 2 ? -1 : 0), SEED + 95 + k, { bev: 2 });
  muschio(ox + 1, oy + 1, 5, SEED + 99, 1);
}

// ---- scrittura
const OUTDIR = process.argv[2] || '../godot/assets/sprites';
mkdirSync(OUTDIR, { recursive: true });
for (const [suf, buf] of /** @type {[string, Uint8Array][]} */ ([['albedo', alb], ['normal', nor], ['emissive', emi]])) {
  writeFileSync(`${OUTDIR}/guardiano_${suf}.png`, encodePNG({ width: AW, height: AH, data: buf }, { alpha: true }));
}
writeFileSync(`${OUTDIR}/guardiano.json`, JSON.stringify({ w: AW, h: AH, parts: rects }, null, 1));
console.log('guardiano', AW + 'x' + AH, Object.keys(rects).join(' '));
void RUNE;
