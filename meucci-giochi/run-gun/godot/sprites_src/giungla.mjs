// @ts-check
// Livello 6, LA GIUNGLA: rovine di un tempio mangiate dalla foresta, un fiume che taglia il sentiero due volte (la
// seconda sotto una cascata), il sole di tarda mattina che filtra fra le foglie. Cotto come il Faro: strati PNG
// (colore con trasparenza, normali alla Godot, emissivo) + la geometria come JSON per Godot. In piu' un atlante di
// ciuffi di foglie con le normali (giungla_chioma_*.png): Godot li appende in alto e li fa ondeggiare, con le ombre.
// Uso: node giungla.mjs <cartella_uscita>
import { writeFileSync, mkdirSync } from 'node:fs';
import { encodePNG } from '../../_vendor/pixelcore/skills/pixelcore/scripts/lib/png.mjs';
import { bakeScene, Z, OCC_CAST, hash1, rampFrom, parseGrid, valueNoise, shapeRect, shapePoly, shapeFn, shapeMask, formFlat,
  formPlane, formRelief, patternOf, paintSurface, treeTrunk, crownMass, strand, cliffFace } from '../../run_gun/engine/pixelcore.js';
import { FRAME, S, px, YEL, WARM, RED, STACK, stuff, paintBox, rope, makeLevel } from './base_rungun.mjs';

// ---- palette: foglie, muschio, pietra calda delle rovine, terra, corteccia, giada del fiume, colline nella foschia
const LEAF = rampFrom([0x06140c, 0x123a1e, 0x2a6a2e, 0x5aa040, 0xb8e070], 10);
const MOSS = rampFrom([0x0e1a0a, 0x2e4a1a, 0x5a7a2a, 0x9ab850], 8);
const RUIN = rampFrom([0x14120e, 0x3a362c, 0x6e6852, 0xa8a080, 0xdcd4b0], 12);
const EARTH = rampFrom([0x0c0806, 0x2a1a10, 0x54361e, 0x8a6036], 8);
const BARK = rampFrom([0x0e0a08, 0x2e2218, 0x5a4630, 0x8c7450], 8);
const JADE = rampFrom([0x04181a, 0x0e3e3a, 0x1e7266, 0x5ab4a0, 0xc0f0e0], 9);
const HILL = rampFrom([0x2a4a48, 0x4e7468, 0x86a890, 0xc0d8c0], 8);
const FLOWER = rampFrom([0x5a0a14, 0xd02a3a, 0xff8a5a, 0xffe0a0], 5);

const DEF = {
  id: 'giungla', name: 'LA GIUNGLA', cols: 232, rows: 34,
  // il sentiero (riga 26), il fiume, la terrazza del tempio (riga 16), il secondo fiume sotto la cascata, la riva
  // alta (riga 22), di nuovo il sentiero fino alla porta del tempio
  segs: [[0, 42, 26], [56, 34, 26], [90, 44, 16], [148, 12, 22], [160, 72, 26]],
  gaps: [{ river: true }, { river: true, fall: true }],
  blocks: [[66, 3, 2], [112, 2, 4], [124, 2, 2], [186, 3, 4], [210, 2, 3]],
  catwalks: [[176, 6, 21]],
  lamps: [], goal: 222, walls: [], signs: [],
  /** l'architrave sospeso davanti alla terrazza [col0, larghezza, riga0, riga1): sotto si passa, sopra no. Fra lui e il
   * muro della terrazza resta un camino largo 4 tile: si sale solo saltando da un muro all'altro */
  slabs: [[84, 2, 10, 22]],
  /** le liane [x, y dell'ancora, lunghezza] in px: una sopra ogni fiume */
  vines: [[392, 56, 124], [1128, 40, 108]],
  /** le torrette nascoste nei muri [x della faccia, y, verso in cui sparano] */
  turrets: [[896, 104, -1], [1488, 184, -1]],
  troopers: [[150, 250], [430, 515], [1010, 1060], [1200, 1270], [1300, 1420], [1560, 1640]],
  drones: [[300, 110], [930, 70], [1250, 100], [1560, 120]],
  crates: [[260, 2], [1340, 2]],
  checkpoints: [40, 470, 760, 1210, 1440],
  hearts: [[60, 25], [118, 11], [179, 20]],
};
const L = makeLevel(DEF);
// l'architrave dentro la griglia (makeLevel conosce solo i blocchi appoggiati sul suolo)
{
  const rows = L.rows.map((r) => r.split(''));
  for (const [c0, w, r0, r1] of DEF.slabs) for (let r = r0; r < r1; r++) for (let c = c0; c < c0 + w; c++) rows[r][c] = '#';
  L.rows = rows.map((r) => r.join(''));
  L.grid = parseGrid(L.rows);
}
const SEED = 77;
const GOAL = { x: DEF.goal * 8, base: DEF.segs[4][2] * 8 };
/** la cascata sopra il secondo fiume: dal labbro di roccia in alto fino all'acqua */
const gap2 = L.gaps[1];
const WATER2 = Math.max(gap2.rl, gap2.rr) * 8 + 26;
const FALL = { x: 1142, w: 22, y0: 30, y1: WATER2 };
/** dove la terrazza e' di pietra lavorata (rovina) invece che terra: colonne della terrazza, blocchi, architrave */
const ruinCol = new Uint8Array(DEF.cols);
for (let c = 90; c < 134; c++) ruinCol[c] = 1;
for (const [b0, bw] of DEF.blocks) for (let c = b0; c < b0 + bw; c++) ruinCol[c] = 2;
for (const [c0, w] of DEF.slabs) for (let c = c0; c < c0 + w; c++) ruinCol[c] = 1;
for (let c = 212; c < DEF.cols; c++) ruinCol[c] = 1;

/** le colline lontane nella foschia, la cascata grande, una piramide a gradoni sopra la foresta */
const farFall = { x: 0, y: 0, w: 0, h: 0 };
const farStage = {
  name: 'far', paint(/** @type {any} */ ctx) {
    const F = ctx.layers.far;
    // tre crinali, dal piu' lontano (chiaro) al piu' vicino (scuro)
    for (let r = 0; r < 3; r++) {
      const base = F.h * (0.42 + r * 0.12), amp = F.h * (0.16 - r * 0.03);
      const top = (/** @type {number} */ x) => Math.round(base - amp * (0.55 * valueNoise(x / (90 - r * 20), r * 7, SEED) + 0.45 * valueNoise(x / 30, r * 3, SEED + 1)));
      paintSurface(F, shapeFn(0, 0, F.w, F.h, (x, y) => (y >= top(x) ? 1 : 0)), formFlat(),
        { ramp: HILL, body: 5 - r * 2, pattern: patternOf('grain', { cell: [px(26), px(10)], small: 0, seed: SEED + r }), seed: SEED + r });
      if (r === 1) {
        // la cascata grande: un intaglio nel crinale di mezzo, l'acqua la anima Godot (qui solo la parete bagnata)
        const fx = Math.round(F.w * 0.56), fy = top(fx) + 6, fh = Math.round(F.h * 0.62) - fy;
        Object.assign(farFall, { x: fx - 6, y: fy, w: 12, h: fh });
        F.rect(fx - 8, fy - 2, 16, fh + 2, HILL[1]);
        for (let y = fy; y < fy + fh; y += 2) F.rect(fx - 6 + (y % 3), y, 12 - (y % 3), 1, HILL[2]);
      }
      if (r === 0) {
        // la piramide a gradoni, sopra la foresta lontana
        const pxl = Math.round(F.w * 0.24), pb = top(pxl) + 4;
        for (let k = 0; k < 6; k++) F.rect(pxl - 30 + k * 5, pb - 6 - k * 6, 60 - k * 10, 6, HILL[3 + (k % 2)]);
        F.rect(pxl - 4, pb - 46, 8, 6, HILL[2]);
      }
    }
    // la foresta lontana: una fascia di chiome tonde e basse
    for (let x = 0, i = 0; x < F.w; i++) {
      const r = 6 + Math.floor(hash1(i, SEED + 5) * 8);
      crownMass(F, { x, y: Math.round(F.h * 0.8) - Math.floor(hash1(i + 3, SEED) * 8), rx: r * 2, ry: r, ramp: HILL, body: 1, clumps: 3, seed: SEED + i });
      x += r * 2;
    }
    F.rect(0, Math.round(F.h * 0.8), F.w, F.h, HILL[0]);
  },
};

/** il piano medio: tronchi altissimi con le chiome, liane che pendono, il tempio a gradoni in mezzo alla foresta */
const midStage = {
  name: 'mid', paint(/** @type {any} */ ctx) {
    const M = ctx.layers.mid, ground = M.h - px(40);
    // il tempio, un po' dopo la meta'
    const tx = Math.round(M.w * 0.62), tw = 150;
    M.brush({ occ: 0 });
    for (let k = 0; k < 7; k++) {
      const w = tw - k * 18, y = ground - (k + 1) * 14;
      paintSurface(M, shapeRect(tx - w / 2, y, w, 14), formPlane({ pitch: 20 }), stuff(RUIN, 4, 'courses', [px(10), px(5)], SEED + 30 + k, { wear: 0.5 }));
      M.rect(tx - w / 2, y, w, 2, MOSS[3]);
    }
    M.rect(tx - 8, ground - 7 * 14 - 18, 16, 18, RUIN[2]); M.rect(tx - 4, ground - 7 * 14 - 12, 8, 12, RUIN[0]);
    // tronchi e chiome
    // a GRUPPI: due o tre tronchi vicini, poi una radura; taglie diverse (a passo quasi fisso erano i denti di un pettine)
    for (let i = 0, x = 20; x < M.w; i++) {
      const big = hash1(i + 7, SEED + 40);
      const h = ground - 10 + Math.floor(hash1(i, SEED + 40) * 20) - (big < 0.3 ? 30 : 0), w = 5 + Math.floor(big * 14);
      M.brush({ occ: 0 });
      const t = treeTrunk(M, { x, y: ground + 6, h, w, ramp: BARK, lean: (hash1(i + 2, SEED) - 0.5) * 20, flare: w * 0.9, knees: 2, limbs: 3, seed: SEED + 50 + i });
      for (let k = 0; k < t.tips.length; k += 2) crownMass(M, { x: t.tips[k], y: t.tips[k + 1], rx: 26, ry: 14, ramp: LEAF, body: 2, seed: SEED + 60 + i * 5 + k });
      crownMass(M, { x: t.top[0], y: Math.max(14, t.top[1]), rx: 40, ry: 20, ramp: LEAF, body: 2, clumps: 5, seed: SEED + 70 + i });
      for (let k = 0; k < 5; k++) {
        const sx = t.top[0] - 30 + Math.floor(hash1(i * 9 + k, SEED + 80) * 60);
        strand(M, sx, Math.max(14, t.top[1]) + 10, 30 + Math.floor(hash1(k + i, SEED + 81) * 60), [LEAF[2], LEAF[1], MOSS[3]], { sway: 0.2, seed: SEED + k });
      }
      x += hash1(i + 4, SEED + 41) < 0.55 ? 22 + Math.floor(hash1(i + 4, SEED + 40) * 26) : 110 + Math.floor(hash1(i + 4, SEED + 40) * 120);
    }
    // il sottobosco: cespugli lungo il fondo
    for (let x = 0, i = 0; x < M.w; i++) {
      const r = 10 + Math.floor(hash1(i, SEED + 90) * 10);
      crownMass(M, { x, y: ground + 4, rx: r * 2, ry: r, ramp: LEAF, body: 1, clumps: 3, flat: 0.3, seed: SEED + 100 + i });
      x += r * 2 - 4;
    }
    M.rect(0, ground + 8, M.w, M.h - ground - 8, LEAF[0]);
  },
};

/** La pietra del tempio come MURATURA: corsi di altezze diverse, blocchi squadrati di larghezze diverse, ognuno col
 * suo spigolo alto in luce e il giunto sotto in ombra, i fianchi girati, un passo di tono suo; qualche blocco caduto
 * (il vuoto scuro col labbro in ombra), qualche angolo scheggiato, il muschio sui giunti alti con le colature. Era un
 * grande muro di mattoni piatto @param {any} P @param {any} s @param {(x: number) => number} isRuin */
function paintMuratura(P, s, isRuin) {
  const CH = [12, 15, 13, 16, 14], cy = new Int16Array(s.h), ci = new Int16Array(s.h);
  for (let y = 0, k = 0, acc = 0; y < s.h; y++) { if (y - acc >= CH[k % CH.length]) { acc = y; k++; } cy[y] = y - acc; ci[y] = k; }
  /** inizio e larghezza del blocco che contiene x nel corso k */
  const blockAt = (/** @type {number} */ x, /** @type {number} */ k) => {
    let b = -((k * 13) % 23), j = 0;
    for (;;) { const w = 18 + Math.floor(hash1(k * 97 + j, SEED + 900) * 26); if (x < b + w) return [b, w, j]; b += w; j++; }
  };
  P.brush({ z: Z.SURFACE - 0.0015, occ: 255, ztest: false });
  let lastK = -1, row = /** @type {number[][]} */ ([]);
  for (let y = 0; y < s.h; y++) {
    const k = ci[y], ly = cy[y], bh = CH[k % CH.length];
    if (k !== lastK) { lastK = k; row = []; }
    for (let x = 0; x < s.w; x++) {
      const i = y * s.w + x;
      if (!s.solid[i] || !isRuin(x)) continue;
      const [b0, bw, j] = blockAt(x, k), lx = x - b0, hb = hash1(k * 131 + j, SEED + 901);
      const d = hb < 0.25 ? -1 : hb > 0.8 ? 1 : 0;
      let c = RUIN[5 + d], nx = 0, ny = 0;
      const gone = hb > 0.978, chip = hb < 0.07 && lx + ly < 6;
      if (gone || chip) { c = RUIN[ly < 2 ? 1 : 2]; ny = ly < 2 ? 0.6 : 0; }               // il blocco caduto, lo scheggio
      else if (ly === bh - 1 || lx === 0) { c = RUIN[2]; ny = ly === bh - 1 ? 0.6 : 0; nx = lx === 0 ? 0.5 : 0; }   // i giunti
      else if (ly === 0) { c = RUIN[7 + d]; ny = -0.75; }                                 // lo spigolo alto in luce
      else if (ly === 1) { c = RUIN[6 + d]; ny = -0.35; }
      else if (lx === 1) { c = RUIN[6 + d]; nx = -0.6; }
      else if (lx === bw - 1) { c = RUIN[4 + d]; nx = 0.6; }
      else if (hash1(x * 7 + y * 13, SEED + 902) < 0.05) c = RUIN[4 + d];                 // la pietra butterata
      // il muschio sul giunto alto di qualche blocco, e la colatura scura sotto
      const mossy = hash1(k * 71 + j, SEED + 903) < 0.16, mw = Math.floor(hash1(x, SEED + 904) * 3);
      if (mossy && !gone && ly <= mw) { c = MOSS[ly === 0 ? 3 : 2]; ny = -0.7; }
      else if (mossy && !gone && ly < 2 + ((x * 5 + k) % 9) && hash1(x * 3 + k, SEED + 905) < 0.12) c = MOSS[2];
      P.brush({ nx, ny }); P.rect(x, y, 1, 1, c);
    }
  }
  P.brush({ nx: 0, ny: 0, ztest: true });
  void row;
}

/** La terra: strati (humus scuro in alto, argilla piu' chiara sotto), sassi tondi col rilievo di una cupola e radici
 * che corrono di traverso. Era una lastra marrone tutta uguale @param {any} P @param {any} s @param {(x: number) => number} isRuin */
function paintTerra(P, s, isRuin) {
  P.brush({ z: Z.SURFACE - 0.0015, occ: 255, ztest: false });
  for (let x = 0; x < s.w; x++) {
    const top = L.topY(x);
    if (top <= 0 || isRuin(x)) continue;
    for (let y = top; y < s.h; y++) {
      const i = y * s.w + x;
      if (!s.solid[i]) continue;
      const d = y - top, wob = Math.round(Math.sin(x * 0.05) * 3 + Math.sin(x * 0.13 + 1) * 2);
      if (d > 14 + wob && d < 22 + wob && hash1(x * 3 + y, SEED + 950) < 0.55) { P.rect(x, y, 1, 1, EARTH[4]); }   // la vena d'argilla
      else if (d > 40 + wob && hash1(x + y * 5, SEED + 951) < 0.3) P.rect(x, y, 1, 1, EARTH[2]);                  // il fondo piu' scuro
    }
  }
  // i sassi: piccole cupole di pietra, in luce in alto a sinistra
  for (let k = 0; k < 520; k++) {
    const cx = Math.floor(hash1(k, SEED + 960) * s.w), top = L.topY(cx);
    if (top <= 0 || isRuin(cx)) continue;
    const cyy = top + 6 + Math.floor(hash1(k, SEED + 961) ** 1.4 * (s.h - top - 8)), rx = 2 + Math.floor(hash1(k, SEED + 962) * 4), ry = Math.max(1, Math.round(rx * 0.7));
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
      const u = x / rx, v = y / ry;
      if (u * u + v * v > 1) continue;
      const X = cx + x, Y = cyy + y;
      if (X < 0 || X >= s.w || Y >= s.h || !s.solid[Y * s.w + X]) continue;
      P.brush({ nx: u * 0.7, ny: v * 0.7 }); P.rect(X, Y, 1, 1, RUIN[u + v < -0.6 ? 6 : u + v > 0.7 ? 2 : 4]);
    }
  }
  // le radici: fili di corteccia che corrono di traverso sotto la superficie
  for (let k = 0; k < 60; k++) {
    let x = Math.floor(hash1(k, SEED + 970) * s.w);
    const top = L.topY(x); if (top <= 0 || isRuin(x)) continue;
    let y = top + 3 + Math.floor(hash1(k, SEED + 971) * 22);
    const len = 30 + Math.floor(hash1(k, SEED + 972) * 70), dir = hash1(k, SEED + 973) < 0.5 ? -1 : 1;
    for (let q = 0; q < len; q++) {
      x += dir; if (hash1(q + k * 50, SEED + 974) < 0.3) y += hash1(q + k, SEED + 975) < 0.6 ? 1 : -1;
      if (x < 0 || x >= s.w || !s.solid[y * s.w + x] || isRuin(x)) break;
      P.brush({ nx: 0, ny: -0.4 }); P.rect(x, y, 1, 1, BARK[3]);
      P.brush({ nx: 0, ny: 0.5 }); P.rect(x, y + 1, 1, 1, BARK[1]);
    }
  }
  P.brush({ nx: 0, ny: 0, ztest: true });
}

/** il terreno, le rovine, i fiumi, gli alberi dietro il sentiero, la porta del tempio */
function paintGiungla(/** @type {any} */ P, /** @type {any} */ s) {
  const isRuin = (/** @type {number} */ x) => ruinCol[Math.max(0, Math.min(DEF.cols - 1, x >> 3))];
  // gli alberi dietro (non fanno ombra e non si toccano): tronchi che salgono fino alle chiome, rami per le liane
  P.brush({ z: Z.WALL - 0.02, occ: 0 });
  const trunks = [40, 230, 560, 990, 1300, 1620];
  trunks.forEach((x, i) => {
    const gy = Math.max(L.roofY(x), 128);
    treeTrunk(P, { x, y: gy + 2, h: gy + 10, w: 16 + (i % 2) * 6, ramp: BARK, lean: (i % 2 ? 1 : -1) * 6, flare: 14, knees: 3, limbs: 0, seed: SEED + 200 + i, surface: true });
  });
  // i rami che reggono le liane, dalla chioma
  for (const [vx, vy] of DEF.vines) {
    P.brush({ z: Z.WALL - 0.03, occ: 0 });
    for (let k = -40; k <= 30; k++) {
      const y = vy - 3 + Math.round(Math.abs(k) * 0.12 + Math.sin(k * 0.2));
      P.rect(vx + k, y, 1, 4 - (Math.abs(k) > 30 ? 1 : 0), k % 7 === 0 ? BARK[1] : BARK[3]);
    }
    crownMass(P, { x: vx - 30, y: vy - 12, rx: 30, ry: 14, ramp: LEAF, body: 3, seed: SEED + vx });
    crownMass(P, { x: vx + 26, y: vy - 14, rx: 26, ry: 12, ramp: LEAF, body: 2, seed: SEED + vx + 1 });
  }
  // la chioma fissa lungo il bordo alto (quella che ondeggia la aggiunge Godot davanti)
  P.brush({ z: Z.WALL - 0.04, occ: 0 });
  for (let x = 0, i = 0; x < s.w; i++) {
    const r = 12 + Math.floor(hash1(i, SEED + 300) * 10);
    crownMass(P, { x, y: 4 + Math.floor(hash1(i + 1, SEED + 300) * 10), rx: r * 2, ry: r, ramp: LEAF, body: 1 + (i % 2), clumps: 4, droop: 0.4, seed: SEED + 310 + i });
    if (i % 2) strand(P, x + 4, 16, 20 + Math.floor(hash1(i, SEED + 320) * 40), [LEAF[2], LEAF[1], MOSS[3]], { sway: 0.25, seed: SEED + i });
    x += r * 2;
  }
  // il suolo: terra con le radici, la pietra lavorata della terrazza e dei blocchi
  const body = shapeMask(s.solid, s.w, s.h);
  paintSurface(P, body, formRelief({ surface: s, round: px(9), bumps: [[0.02 / S.k, S.len(7)], [0.08 / S.k, S.len(2)]], seed: SEED }),
    { ramp: EARTH, body: 3, pattern: patternOf('grain', { cell: [px(20), px(6)], seed: SEED + 1 }), occ: 255, seed: SEED + 1 }, { z: Z.SURFACE });
  const ruin = shapeFn(0, 0, s.w, s.h, (x, y) => (s.solid[y * s.w + x] && isRuin(x) ? 1 : 0));
  paintSurface(P, ruin, formRelief({ surface: s, round: px(4), bumps: [[0.05 / S.k, S.len(3)]], seed: SEED + 2 }),
    { ramp: RUIN, body: 5, pattern: patternOf('courses', { cell: [px(22), px(10)], seed: SEED + 3 }), wear: 0.5, occ: 255, seed: SEED + 3 }, { z: Z.SURFACE - 0.001, ztest: false });
  paintMuratura(P, s, isRuin);
  paintTerra(P, s, isRuin);
  // il muschio sulla cresta (piu' spesso sulla terra, un orlo sulle pietre) e i ciuffi d'erba
  const crust = shapeFn(0, 0, s.w, s.h, (x, y) => (s.solid[y * s.w + x] && s.up[y * s.w + x] <= (isRuin(x) ? 1 : 3) ? 1 : 0));
  paintSurface(P, crust, formPlane({ pitch: 50 }), { ramp: MOSS, body: 4, pattern: patternOf('grain', { cell: [px(6), px(2)], seed: SEED + 4 }), occ: 255, seed: SEED + 4 }, { z: Z.SURFACE - 0.002, ztest: false });
  P.brush({ z: Z.SURFACE - 0.003, occ: 0 });
  for (let x = 0; x < s.w; x++) {
    const y = L.topY(x);
    if (y <= 0) continue;
    const h = hash1(x, SEED + 5);
    if (h < 0.35) P.rect(x, y - 1 - Math.floor(h * 6), 1, 1 + Math.floor(h * 6), MOSS[3 + (x % 2)]);
    else if (h > 0.985) { P.rect(x, y - 3, 2, 2, FLOWER[1 + (x % 3)]); P.rect(x, y - 1, 1, 1, LEAF[3]); }
  }
  // le radici che scendono sulle facce verticali, nel suolo e sulle pietre
  for (let x = 4; x < s.w - 4; x += 6) {
    if (hash1(x, SEED + 6) < 0.6) continue;
    for (let y = 40; y < s.h - 4; y++) {
      const i = y * s.w + x;
      if (!s.solid[i] && s.solid[i + s.w] && (s.solid[i + 1] || s.solid[i - 1])) break;
      if (!s.solid[i] && (s.solid[i + 1] || s.solid[i - 1]) && hash1(x + y, SEED + 7) < 0.02) {
        P.brush({ z: Z.PROP, occ: 0 });
        strand(P, x, y, 8 + Math.floor(hash1(y, SEED + 8) * 20), [LEAF[3], LEAF[2], LEAF[4]], { sway: 0.3, seed: SEED + x });
        break;
      }
    }
  }
  // i blocchi: pietre squadrate col muschio sopra, una testa intagliata su quelli alti
  L.blocks.forEach(([b0, bw, bh, top], i) => {
    const x = b0 * 8, y = top * 8;
    P.brush({ z: Z.SURFACE - 0.004, occ: 255 }); P.rect(x, y, bw * 8, 2, MOSS[3]);
    if (bh >= 4) {
      P.rect(x + 2, y + 6, bw * 8 - 4, 1, RUIN[2]);
      P.rect(x + 4, y + 10, 3, 2, RUIN[1]); P.rect(x + bw * 8 - 7, y + 10, 3, 2, RUIN[1]);
    }
    void i;
  });
  // l'architrave: una lastra intagliata con due occhi chiusi e la bocca, retta da radici che salgono nella chioma
  for (const [c0, w, r0, r1] of DEF.slabs) {
    const x = c0 * 8, y0 = r0 * 8, y1 = r1 * 8;
    P.brush({ z: Z.SURFACE - 0.005, occ: 255 });
    for (let y = y0 + 20; y < y1 - 8; y += 18) {
      P.rect(x + 2, y, w * 8 - 4, 1, RUIN[1]); P.rect(x + 3, y + 1, w * 8 - 6, 1, RUIN[7]);
    }
    P.rect(x + 3, y1 - 26, 4, 2, RUIN[0]); P.rect(x + w * 8 - 7, y1 - 26, 4, 2, RUIN[0]);
    P.rect(x + 5, y1 - 14, w * 8 - 10, 3, RUIN[0]);
    P.brush({ z: Z.WALL - 0.01, occ: 0 });
    for (let k = 0; k < 5; k++) {
      const rx = x + 2 + k * 3;
      for (let y = 0; y < y0 + 4; y++) P.rect(rx + Math.round(Math.sin(y * 0.09 + k) * 2), y, 2, 1, BARK[2 + (k % 2)]);
    }
  }
  // le nicchie delle torrette: una cornice scura nel muro (la torretta la disegna Godot)
  P.brush({ z: Z.SURFACE - 0.006, occ: 255 });
  for (const [tx, ty] of DEF.turrets) {
    P.rect(tx, ty - 7, 3, 14, RUIN[0]); P.rect(tx, ty - 8, 6, 1, RUIN[8]); P.rect(tx, ty + 7, 6, 1, RUIN[8]);
  }
  // i fiumi: le rive di terra bagnata, l'acqua di giada, canne e sassi lungo il bordo
  for (const gp of L.gaps) {
    const x0 = gp.x0 * 8, x1 = (gp.x0 + gp.w) * 8, wy = Math.max(gp.rl, gp.rr) * 8 + 26;
    const t0 = Math.min(gp.rl, gp.rr) * 8;
    // la parete di fondo del fiume: roccia bagnata a faccette (era terra scura piatta: un vuoto nero accanto alla cascata)
    paintSurface(P, shapeRect(x0, t0, x1 - x0, wy - t0), formFlat({ origin: [x0, t0] }), stuff(RUIN, 4, 'courses', [px(14), px(9)], SEED + gp.x0, { occ: 0 }), { z: Z.WALL });
    cliffFace(P, x0, t0, x1 - x0, wy - t0, { ramp: RUIN, body: 4, lightX: -1, ledge: 20, flank: 0, zMin: Z.WALL - 0.004, zMax: Z.WALL + 0.004, seed: SEED + gp.x0 });
    P.brush({ z: Z.WALL - 0.004, occ: 0, nx: 0, ny: 0 });
    for (let k = x0 + 3; k < x1 - 2; k += 5 + Math.floor(hash1(k, SEED + 33) * 6)) {   // le colature verdi dell'acqua
      const len = 8 + Math.floor(hash1(k, SEED + 34) * (wy - t0 - 10));
      P.rect(k, t0 + 2, 1, len, hash1(k, SEED + 35) < 0.5 ? MOSS[1] : JADE[1]);
    }
    paintSurface(P, shapeRect(x0, wy, x1 - x0, s.h - wy), formFlat(),
      { ramp: JADE, body: 2, pattern: patternOf('streaks', { cell: [px(18), px(2)], seed: SEED + 9 }), occ: 255, light: { reflect: 0.7, receive: 0.5, gloss: 0.9 } }, { z: Z.SURFACE });
    P.brush({ z: Z.SURFACE, occ: 255, emis: 40 }); P.rect(x0, wy, x1 - x0, 1, JADE[7]);
    P.brush({ z: Z.PROP, occ: 0, emis: 0 });
    for (const ex of [x0 - 6, x1 + 2]) for (let k = 0; k < 4; k++) {
      const gy = L.topY(ex + 2);
      if (gy > 0) P.rect(ex + k * 2, gy - 6 - k * 2, 1, 6 + k * 2, LEAF[3 + (k % 2)]);
    }
  }
  // la cascata: il labbro di roccia in alto e la parete bagnata dietro l'acqua (l'acqua la disegna Godot)
  P.brush({ z: Z.WALL - 0.005, occ: 0 });
  P.rect(FALL.x - 4, FALL.y0, FALL.w + 8, FALL.y1 - FALL.y0, JADE[2]);
  for (let y = FALL.y0; y < FALL.y1; y += 3) P.rect(FALL.x - 4 + (y % 7), y, 2, 2, JADE[1]);   // la roccia lucida dietro l'acqua
  paintSurface(P, shapePoly([FALL.x - 30, FALL.y0 - 10, FALL.x + FALL.w + 26, FALL.y0 - 12, FALL.x + FALL.w + 18, FALL.y0 + 4, FALL.x - 22, FALL.y0 + 4]),
    formPlane({ pitch: 40 }), stuff(RUIN, 3, 'courses', [px(12), px(6)], SEED + 400, { occ: 0, wear: 0.6 }), { z: Z.WALL - 0.006 });
  P.rect(FALL.x - 22, FALL.y0 - 12, FALL.w + 48, 2, MOSS[3]);
  // la porta del tempio: facciata a gradoni, la porta scura con la soglia d'oro, due bracieri ai lati
  const gx = GOAL.x, gb = GOAL.base;
  for (let k = 0; k < 6; k++) {
    const w = 120 - k * 14, y = gb - 24 - k * 18;
    paintSurface(P, shapeRect(gx - w / 2, y, w, 24 + (k === 0 ? 0 : 0)), formPlane({ pitch: 10 }), stuff(RUIN, 6 - (k % 2), 'courses', [px(14), px(7)], SEED + 500 + k, { occ: 0, wear: 0.5 }), { z: Z.WALL - 0.03 });
    P.brush({ z: Z.WALL - 0.031, occ: 0 }); P.rect(gx - w / 2, y, w, 2, MOSS[3]);
  }
  P.brush({ z: Z.WALL - 0.032, occ: 0, emis: 0 });
  P.rect(gx - 12, gb - 40, 24, 40, RUIN[0]); P.rect(gx - 14, gb - 44, 28, 4, RUIN[9]);
  P.brush({ z: Z.WALL - 0.033, occ: 0, emis: 200 }); P.rect(gx - 10, gb - 2, 20, 1, YEL[2]);
  for (let k = 0; k < 3; k++) P.rect(gx - 8 + k * 7, gb - 34, 2, 2, YEL[2]);
  for (const bx of [gx - 34, gx + 30]) {
    P.brush({ z: Z.PROP, occ: 0, emis: 0 }); P.rect(bx, gb - 16, 4, 16, RUIN[3]); P.rect(bx - 2, gb - 18, 8, 2, RUIN[6]);
    P.brush({ z: Z.PROP - 0.001, occ: 0, emis: 255 }); P.rect(bx - 1, gb - 22, 6, 4, WARM[1]); P.rect(bx + 1, gb - 25, 2, 3, YEL[2]);
  }
  P.brush({ emis: 0 });
  // felci e cespugli sul sentiero, lontano dai salti
  P.brush({ z: Z.PROP + 0.004, occ: 0 });
  for (let x = 20; x < s.w - 40; x += 34 + Math.floor(hash1(x, SEED + 600) * 40)) {
    const y = L.topY(x);
    if (y <= 0 || L.topY(x - 12) !== y || L.topY(x + 12) !== y) continue;
    crownMass(P, { x, y: y - 3, rx: 9, ry: 5, ramp: LEAF, body: 4, clumps: 3, flat: 0.5, droop: 0.6, seed: SEED + 610 + x });
  }
}

/** il primo piano: grandi foglie scure in basso e qualche fronda che pende dall'alto */
const foreStage = {
  name: 'fore', paint(/** @type {any} */ ctx) {
    const N = ctx.layers.fore;
    N.brush({ z: Z.FRONT, occ: 0 });
    for (let i = 0, x = px(10); x < N.w - 10; i++) {
      const cy = N.h - 4 - Math.floor(hash1(i, SEED + 700) * 8);
      crownMass(N, { x, y: cy, rx: 22 + Math.floor(hash1(i + 1, SEED + 700) * 16), ry: 12, ramp: LEAF, body: 1, clumps: 4, flat: 0.4, seed: SEED + 710 + i });
      x += px(70) + Math.floor(hash1(i + 9, SEED + 700) * px(110));
    }
    for (let i = 0, x = px(60); x < N.w - 10; i++) {
      const len = 20 + Math.floor(hash1(i, SEED + 720) * 30);
      for (let k = 0; k < 6; k++) strand(N, x + k * 3, 0, len - k * 3, [LEAF[1], LEAF[2], LEAF[3]], { sway: 0.3, seed: SEED + i * 7 + k });
      x += px(140) + Math.floor(hash1(i + 3, SEED + 720) * px(160));
    }
  },
};

// ---- i ciuffi della chioma che ondeggia: foglie a ellisse con la normale di una cupola, quattro varianti
const CW = 112, CH = 56, CN = 4;
function paintClumps() {
  const alb = new Uint8Array(CW * CH * CN * 4), nor = new Uint8Array(CW * CH * CN * 4);
  for (let i = 0; i < CW * CH * CN; i++) { nor[i * 4] = 128; nor[i * 4 + 1] = 128; nor[i * 4 + 2] = 255; }
  const depth = new Float32Array(CW * CH * CN).fill(-1);
  for (let v = 0; v < CN; v++) {
    const oy = v * CH, n = 70;
    for (let k = 0; k < n; k++) {
      const a = hash1(k, SEED + v * 31) * Math.PI * 2, d = Math.sqrt(hash1(k + 100, SEED + v * 31));
      const cx = CW / 2 + Math.cos(a) * d * (CW / 2 - 12), cy = CH * 0.42 + Math.sin(a) * d * (CH / 2 - 10) + d * 6;
      const len = 7 + hash1(k + 200, SEED + v) * 6, wid = 2.5 + hash1(k + 300, SEED + v) * 1.5;
      const rot = Math.atan2(cy - CH * 0.3, cx - CW / 2) + (hash1(k + 400, SEED + v) - 0.5) * 1.2;
      const ca = Math.cos(rot), sa = Math.sin(rot), z = 1 - d + hash1(k + 500, SEED + v) * 0.3;
      const step = 3 + Math.round((1 - d) * 3 + hash1(k + 600, SEED + v) * 2);
      for (let y = Math.floor(cy - len); y <= Math.ceil(cy + len); y++) for (let x = Math.floor(cx - len); x <= Math.ceil(cx + len); x++) {
        if (x < 0 || y < 0 || x >= CW || y >= CH) continue;
        const u = ((x - cx) * ca + (y - cy) * sa) / len, w = (-(x - cx) * sa + (y - cy) * ca) / wid;
        const r2 = u * u + w * w;
        if (r2 > 1) continue;
        const p = (oy + y) * CW + x;
        if (depth[p] > z) continue;
        depth[p] = z;
        // la normale: la cupola del ciuffo e un po' di piega della foglia lungo la nervatura
        const gx = (x - CW / 2) / (CW / 2), gy = (y - CH / 2) / (CH / 2);
        let nx = gx * 0.55 + w * sa * -0.35, ny = gy * 0.55 + w * ca * 0.35;
        const l = Math.hypot(nx, ny); if (l > 0.9) { nx *= 0.9 / l; ny *= 0.9 / l; }
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const c = LEAF[Math.max(0, Math.min(LEAF.length - 1, step + (Math.abs(w) < 0.25 ? 1 : 0)))];
        alb[p * 4] = (c >> 16) & 255; alb[p * 4 + 1] = (c >> 8) & 255; alb[p * 4 + 2] = c & 255; alb[p * 4 + 3] = 255;
        nor[p * 4] = Math.round((nx * 0.5 + 0.5) * 255); nor[p * 4 + 1] = Math.round((-ny * 0.5 + 0.5) * 255);   // Godot: verde = su
        nor[p * 4 + 2] = Math.round((nz * 0.5 + 0.5) * 255); nor[p * 4 + 3] = 255;
      }
    }
  }
  return { alb, nor };
}

// ---- cottura ed esportazione
const OUTDIR = process.argv[2] || '../godot/assets/livello';
mkdirSync(OUTDIR, { recursive: true });
const B = bakeScene({ seed: SEED, view: [FRAME.width, FRAME.height], grid: L.grid, layers: STACK.layers,
  stages: [farStage, midStage, { name: 'surface', paint(/** @type {any} */ ctx) { paintGiungla(ctx.layers.surface, ctx.surface); } }, foreStage] });
// la chioma che ondeggia: un ciuffo ogni 60-110 px lungo il bordo alto, la luce passa nei buchi fra l'uno e l'altro
const canopy = [];
for (let x = 30, i = 0; x < L.worldW; i++) {
  canopy.push([x, 10 + Math.floor(hash1(i, SEED + 800) * 22), i % CN, Math.round(hash1(i + 1, SEED + 800) * 628) / 100]);
  x += 60 + Math.floor(hash1(i + 2, SEED + 800) * 50);
}
const info = { level: L.id, name: DEF.name, worldW: L.worldW, worldH: L.worldH, view: [FRAME.width, FRAME.height], grid: L.rows,
  layers: /** @type {any[]} */ ([]), gaps: L.gaps.map((gp) => ({ ...gp, wy: Math.max(gp.rl, gp.rr) * 8 + 26 })), blocks: L.blocks,
  catwalks: L.catwalks, def: DEF, waterD: 26,
  goal: { x: GOAL.x, base: GOAL.base, braziers: [[GOAL.x - 32, GOAL.base - 22], [GOAL.x + 32, GOAL.base - 22]] },
  fall: FALL, farFall, canopy, clump: { w: CW, h: CH, n: CN } };
for (const Ly of B.layers) {
  const w = Ly.width, h = Ly.height, n = w * h;
  const alb = new Uint8Array(n * 4), nor = new Uint8Array(n * 4), emi = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const zb = Ly.aux[i * 4];
    if (!zb) { nor[i * 4] = 128; nor[i * 4 + 1] = 128; nor[i * 4 + 2] = 255; continue; }
    alb[i * 4] = Ly.albedo[i * 4]; alb[i * 4 + 1] = Ly.albedo[i * 4 + 1]; alb[i * 4 + 2] = Ly.albedo[i * 4 + 2]; alb[i * 4 + 3] = 255;
    const nx = (Ly.aux[i * 4 + 2] - 128) / 127, ny = -(Ly.aux[i * 4 + 3] - 128) / 127;   // Godot: verde = su
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    nor[i * 4] = Math.round((nx * 0.5 + 0.5) * 255); nor[i * 4 + 1] = Math.round((ny * 0.5 + 0.5) * 255);
    nor[i * 4 + 2] = Math.round((nz * 0.5 + 0.5) * 255); nor[i * 4 + 3] = 255;
    const e = Ly.aux[i * 4 + 1];
    if (e > 8) {
      const k = Math.min(1, (e / 255) * 2);
      emi[i * 4] = Ly.albedo[i * 4] * k; emi[i * 4 + 1] = Ly.albedo[i * 4 + 1] * k; emi[i * 4 + 2] = Ly.albedo[i * 4 + 2] * k; emi[i * 4 + 3] = 255;
    }
  }
  for (const [suf, buf] of /** @type {[string, Uint8Array][]} */ ([['albedo', alb], ['normal', nor], ['emissive', emi]])) {
    writeFileSync(`${OUTDIR}/${L.id}_${Ly.name}_${suf}.png`, encodePNG({ width: w, height: h, data: buf }, { alpha: true }));
  }
  info.layers.push({ name: Ly.name, z: Ly.z, parallax: Ly.parallax, x: Ly.x, y: Ly.y, w, h });
}
const C = paintClumps();
writeFileSync(`${OUTDIR}/giungla_chioma_albedo.png`, encodePNG({ width: CW, height: CH * CN, data: C.alb }, { alpha: true }));
writeFileSync(`${OUTDIR}/giungla_chioma_normal.png`, encodePNG({ width: CW, height: CH * CN, data: C.nor }, { alpha: true }));
writeFileSync(`${OUTDIR}/${L.id}.json`, JSON.stringify(info, null, 1));
console.log('livello', L.id, info.layers.map((l) => `${l.name} ${l.w}x${l.h} p=${l.parallax}`).join(' | '));
for (const wmsg of B.stats.warnings) console.log('avviso:', wmsg);
void OCC_CAST; void paintBox; void rope; void RED;
