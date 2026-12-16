// @ts-check
// RUN & GUN — prototipo su pixelcore. Tre livelli di notte sotto la pioggia: il porto (darsene allagate, container,
// gru), i tetti della città (vicoli profondi, cartelloni al neon, cisterne) e la centrale in blackout, dove si gioca
// con la luce (al buio non ti vedono; lampioni da spegnere, razzi, fulmini, droni col faro). Un'eroina col blaster contro soldati,
// droni e torrette. Tutto disegnato con le primitive del motore (forme, materiali, luce calcolata), niente sprite.
//
// Tastiera: frecce o WASD · Z / Spazio / K salta · X / J spara (tenuto = raffica) · giù = in ginocchio (schiva i colpi
// dei soldati) · su = mira in alto, su + direzione = diagonale · in aria giù = mira in basso · C / Shift = fermo e
// mira libera · P = pausa · F = schermo intero.
// Pad Xbox: stick o croce muovono e mirano · A salta · X, RT o RB sparano · LB o LT = fermo e mira libera ·
// Start = pausa (e avanti a fine livello). E / Y = razzo (livello 3). Vibra alle esplosioni e quando ti colpiscono.
// URL: ?demo=1 gioca da solo · ?level=2 parte dai tetti · ?weather= (vuoto = niente pioggia) · ?mute=1 muto.

import {
  createApp, STEP, withUrlEnv, mergeEnv, setFrame,
  bakeScene, parseGrid, layerStack, Z, OCC_CAST,
  rampFrom, buildPalette, registerPalette, hexToLinear, mixRamps,
  hash1, clamp,
  shapeRect, shapePoly, shapeEdge, shapeFill, shapeFn, shapeMask, formFlat, formPlane, formRound, formBevel, formRelief,
  patternOf, paintSurface, bakeOcclusion, keyLight,
  createParticles, createTilemap, createMoverWorld, createPlatformer, createPilot, createCamera, createHero, createBiped,
  createWind, createLife, bridgeLife, createCollider, defineEmitters, createBlades, createLamp, createWeather,
  createCloudDrift, makeStyle, createUiTheme, panel, uiText, liveFromLayer,
} from '../../run_gun/engine/pixelcore.js';
import { quantNormal } from '../../run_gun/engine/paint/surface.js';
import CISTERNA from '../../run_gun/assets/cisterna_blender.js';

const FRAME = { width: 480, height: 270, // px:size
};
const S = setFrame(FRAME.width, FRAME.height), px = S.px;

// ---- 1. Palette: pietra fredda, ruggine dei container, sodio dei lampioni, ciano del blaster, rosso dei nemici,
//    magenta e giallo delle insegne, mattone dei palazzi, legno di zattere e cisterne, verde delle luci di
//    navigazione. Le rampe miste servono alla luce colorata sulla pietra (niente anelli).
const STONE = rampFrom([0x07080d, 0x1d2230, 0x40495c, 0x7d889c, 0xc7d0dc], 18);
const RUST = rampFrom([0x1a0c0a, 0x4a2018, 0x8a3c22, 0xc0683a, 0xe8a070], 9);
const TEAL = rampFrom([0x081a1c, 0x14403f, 0x2a7470, 0x5ab0a4, 0xa8e0d0], 8);
const WARM = rampFrom([0x8a5530, 0xe0a060, 0xffd9a6, 0xfff6e8], 5);
const SKIN = rampFrom([0x4a2a1e, 0x9a5c40, 0xd8a07c, 0xf4d2b4], 6);
const CYAN = rampFrom([0x0a3a48, 0x20a0c0, 0x80f0ff, 0xe8ffff], 5);
const RED = rampFrom([0x3a0808, 0xa01818, 0xff4830, 0xffc0a0], 5);
const MAG = rampFrom([0x3a0828, 0xa01870, 0xff4ab8, 0xffd0ee], 5);
const YEL = rampFrom([0x3a2a04, 0xb08010, 0xffd040, 0xfff2b8], 5);
const OLIVE = rampFrom([0x101408, 0x2e3a1c, 0x56683a, 0x92a468], 6);   // le divise dei soldati
const WOOD = rampFrom([0x140c08, 0x3a2414, 0x6a4626, 0x9c7046, 0xcca478], 7);
const BRICK = rampFrom([0x0e0709, 0x2e1618, 0x5a2c2a, 0x8a4c40, 0xb88070], 9);
const GREEN = rampFrom([0x063a1c, 0x18a050, 0x60ff98, 0xd0ffe0], 5);
const SKY_CITY = rampFrom([0x0c0818, 0x1e112c, 0x341c44, 0x4b285a], 5);
const FLARE_L = hexToLinear(0xff3a50), SEARCH_L = hexToLinear(0xd8f0ff), HEAD_L = hexToLinear(0xffe8c4);
const SODIUM = hexToLinear(0xffa24a), BLUE_L = hexToLinear(0x60e8ff), RED_L = hexToLinear(0xff4a30), BOOM_L = hexToLinear(0xffb060);
const MAG_L = hexToLinear(0xff4ab8), YEL_L = hexToLinear(0xffd040), CYAN_L = hexToLinear(0x40e0ff), GREEN_L = hexToLinear(0x40ff90);
const MIX = (/** @type {number[]} */ ramp, /** @type {number[]} */ col, /** @type {number[]} */ ks, /** @type {number} */ steps) =>
  mixRamps([ramp], ks.map((k) => col.map((c) => c * k)), { fill: [0.1, 0.11, 0.15], steps });
registerPalette('porto', buildPalette({ ramps: [STONE, RUST, TEAL, WARM, SKIN, CYAN, RED, MAG, YEL, OLIVE, WOOD, BRICK, GREEN, SKY_CITY,
  ...MIX(STONE.slice(1, 14), SODIUM, [0.35, 0.8, 1.4], 7), ...MIX(RUST.slice(2, 8), SODIUM, [0.6, 1.3], 5),
  ...MIX(STONE.slice(3, 12), MAG_L, [0.7], 5), ...MIX(STONE.slice(3, 12), CYAN_L, [0.7], 5),
  ...MIX(BRICK.slice(2, 8), SODIUM, [0.6, 1.3], 5), ...MIX(BRICK.slice(2, 8), MAG_L, [0.7], 4),
  ...MIX(STONE.slice(0, 6), RED_L, [0.35, 0.9], 5), ...MIX(STONE.slice(0, 6), YEL_L, [0.35, 0.9], 4),
  ...MIX(STONE.slice(0, 6), HEAD_L, [0.35, 0.9], 4),
  ...MIX(STONE.slice(0, 6), CYAN_L, [0.5, 1.2], 4)] }));   // il bagliore dei colpi sul cielo scuro

// ---- 2. I livelli come dati. Una griglia di tile da 8 px: '#' solido, '-' passerella attraversabile dal basso,
//    'H' scaletta. `segs` sono i tratti di suolo [x0, larghezza, riga del piano]: fra un tratto e l'altro c'è un
//    vuoto (una darsena allagata al porto, un vicolo sui tetti). Le x dei nemici sono in px, quelle del resto in tile.

/** tratti di suolo a una sola quota, tagliati dalle buche [x0, larghezza] */
function segsFromPits(/** @type {number} */ cols, /** @type {number} */ row, /** @type {number[][]} */ pits) {
  const s = []; let x = 0;
  for (const [p0, pw] of [...pits].sort((a, b) => a[0] - b[0])) { if (p0 > x) s.push([x, p0 - x, row]); x = p0 + pw; }
  if (x < cols) s.push([x, cols - x, row]);
  return s;
}

/** px fra il piano della banchina e l'acqua della darsena */
const WATER_D = 26;

const SIGN = (/** @type {string} */ text, /** @type {number[]} */ ramp, /** @type {number[]} */ light) => ({ text, ramp, light });

const LEVELS = [
  {
    id: 'porto', name: 'IL PORTO', cols: 240, rows: 34,
    segs: segsFromPits(240, 28, [[52, 6], [112, 6], [165, 5], [190, 5]]),
    /** cosa c'è in ogni vuoto, nell'ordine: zattera che galleggia (ci si salva) con la scaletta, o una boa */
    gaps: [{ raft: true, ladder: -1 }, { raft: true, ladder: 1 }, { buoy: 'red' }, { buoy: 'green' }],
    blocks: [[34, 8, 3], [90, 10, 2], [130, 9, 4], [178, 6, 3], [200, 12, 2]],
    catwalks: [[64, 16, 21], [140, 13, 18], [214, 10, 22]],
    lamps: [16, 60, 122, 176, 226], goal: 233,
    /** muri di magazzino sul fondo [x, w, h] in px; un'insegna al neon su ognuno */
    walls: [[60, 210, 96], [470, 230, 104], [880, 200, 90], [1180, 250, 110], [1560, 220, 100]],
    signs: [SIGN('BAR', MAG, MAG_L), SIGN('MOLO 7', CYAN, CYAN_L), SIGN('HOTEL', YEL, YEL_L), SIGN('SUSHI', MAG, MAG_L), SIGN('DOGANA', CYAN, CYAN_L)],
    /** l'insegna che ogni tanto sfarfalla (indice in signs) */
    flickerSign: 3,
    drones: [[300, 114], [640, 94], [980, 74], [1240, 114], [1500, 94], [1760, 74]],
    turrets: [300, 760, 1076, 1448],
    troopers: [[480, 700], [820, 890], [960, 1030], [1150, 1310], [1700, 1840]],
    hearts: [[72, 21], [146, 18], [134, 24]],
    capsules: [[380, 70], [1100, 80]],
  },
  {
    id: 'tetti', name: 'I TETTI', cols: 262, rows: 40,
    segs: [[0, 30, 29], [35, 21, 27], [63, 23, 28], [91, 17, 26], [113, 29, 27], [147, 19, 25], [173, 21, 27], [199, 21, 26], [225, 37, 25]],
    /** vicoli: un'asse buttata di traverso fra due tetti, o fili della biancheria e una scala antincendio */
    gaps: [{ wash: true }, { plank: true }, { wash: true }, { escape: true }, { wash: true }, { plank: true }, { escape: true }, { wash: true }],
    /** sui tetti: casotti delle scale (alti 3), condizionatori (1), un condotto (2) */
    blocks: [[12, 5, 3], [40, 3, 1], [76, 3, 1], [118, 5, 3], [152, 3, 1], [180, 3, 2], [204, 5, 3], [232, 4, 1]],
    catwalks: [[8, 12, 22], [114, 14, 18], [200, 14, 19]],
    lamps: [6, 46, 100, 160, 214, 244], goal: 254,
    /** cartelloni sui tetti [x, w, h] in px, su due gambe; le cisterne d'acqua [x] in px */
    walls: [[60, 120, 44], [520, 140, 48], [905, 110, 40], [1180, 130, 50], [1610, 120, 44]],
    signs: [SIGN('CASINO', YEL, YEL_L), SIGN('RAMEN', MAG, MAG_L), SIGN('KARAOKE', CYAN, CYAN_L), SIGN('PIZZA', YEL, YEL_L), SIGN('HOTEL', MAG, MAG_L)],
    flickerSign: 2,
    towers: [190, 740, 1060, 1480, 1960],
    drones: [[280, 90], [600, 110], [880, 80], [1120, 100], [1380, 90], [1620, 110], [1880, 90], [2010, 100]],
    turrets: [116, 964, 1228, 1652],
    troopers: [[352, 440], [520, 600], [990, 1130], [1470, 1545], [1680, 1755], [1895, 2000]],
    /** cuori fermi [tile x, riga su cui galleggiano]; capsule volanti [x px, quota sul tetto] che lasciano l'arma */
    hearts: [[14, 22], [121, 18], [207, 19], [160, 25]],
    capsules: [[420, 80], [1240, 90]],
  },
  {
    // il blackout: la centrale elettrica sotto il temporale. Al buio i nemici non ti vedono; ti scoprono la luce dei
    // lampioni ancora accesi (si spengono a colpi), i lampi, la vampa dei tuoi spari, i razzi che lanci e il faro dei
    // droni vedetta. Nelle fosse i cavi scoperti fanno archi elettrici.
    id: 'centrale', name: 'LA CENTRALE', cols: 252, rows: 38, dark: true,
    segs: [[0, 32, 29], [37, 21, 27], [65, 23, 28], [93, 18, 26], [116, 27, 28], [148, 20, 27], [173, 24, 29], [202, 50, 27]],
    /** fosse dei cavi: cavi scoperti in fondo; sulla più larga un tubo da attraversare */
    gaps: [{ cables: true }, { pipe: true }, { cables: true }, { cables: true }, { cables: true }, { cables: true }, { cables: true }],
    /** trasformatori (alti 2), casse (1), la cabina di controllo (3) */
    blocks: [[12, 4, 2], [44, 4, 2], [74, 3, 1], [100, 4, 2], [124, 5, 3], [156, 3, 1], [184, 4, 2], [214, 5, 3], [232, 3, 1]],
    catwalks: [[20, 10, 22], [120, 12, 20], [206, 12, 20]],
    lamps: [6, 52, 84, 106, 136, 162, 190, 222, 240], goal: 246,
    /** lampioni già morti nel blackout e quelli che sfarfallano (generatore d'emergenza) */
    deadLamps: [84, 162], flickerLamps: [106, 222],
    /** capannoni sul fondo [x, w, h]; le scritte sono spente */
    walls: [[40, 200, 116], [560, 220, 124], [1010, 180, 104], [1400, 240, 120], [1800, 200, 112]],
    signs: [SIGN('CENTRALE', YEL, YEL_L), SIGN('PERICOLO', RED, RED_L), SIGN('ALTA TENSIONE', YEL, YEL_L), SIGN('PERICOLO', RED, RED_L), SIGN('CENTRALE', YEL, YEL_L)],
    drones: [[330, 90], [760, 100], [1100, 84], [1460, 100], [1720, 90]],
    turrets: [430, 1100, 1500],
    troopers: [[320, 420], [560, 650], [760, 860], [980, 1080], [1200, 1300], [1420, 1520], [1680, 1780], [1850, 1950]],
    /** droni vedetta col faro [x0, x1, quota sul suolo] */
    searchers: [[540, 900, 112], [1180, 1560, 118], [1640, 1960, 112]],
    hearts: [[24, 22], [126, 20], [212, 20]],
    /** scatole di razzi a terra [tile x] */
    flares: [14, 98, 152, 205],
    capsules: [[380, 70], [1300, 80]],
  },
];

/** @param {typeof LEVELS[number]} def */
function makeLevel(def) {
  const { cols, rows } = def;
  const roof = new Int16Array(cols).fill(-1);
  for (const [x0, w, r] of def.segs) for (let x = x0; x < x0 + w; x++) roof[x] = r;
  // i vuoti fra i tratti: [x0, w, riga a sinistra, riga a destra] + le decorazioni del livello
  /** @type {{ x0: number, w: number, rl: number, rr: number, deco: any }[]} */
  const gaps = [];
  for (let x = 0, k = 0; x < cols; x++) {
    if (roof[x] >= 0) continue;
    let e = x; while (e < cols && roof[e] < 0) e++;
    gaps.push({ x0: x, w: e - x, rl: roof[Math.max(0, x - 1)], rr: roof[Math.min(cols - 1, e)], deco: def.gaps[k++] || {} });
    x = e;
  }
  /** blocchi [x0, w, h, riga in cima] appoggiati sul tetto sotto di loro */
  const blocks = def.blocks.map(([x0, w, h]) => [x0, w, h, roof[x0] - h]);
  const g = [];
  for (let y = 0; y < rows; y++) {
    let s = '';
    for (let x = 0; x < cols; x++) {
      let c = roof[x] >= 0 && y >= roof[x] ? '#' : '.';
      for (const [b0, bw, , top] of blocks) if (x >= b0 && x < b0 + bw && y >= top && y < roof[b0]) c = '#';
      for (const [w0, ww, wr] of def.catwalks) if (x >= w0 && x < w0 + ww && y === wr) c = '-';
      for (const gp of gaps) {
        if (gp.deco.plank && x >= gp.x0 && x < gp.x0 + gp.w && y === gp.rl) c = '-';     // l'asse fra i due tetti
        if (gp.deco.ladder) {                                                         // la scaletta della darsena
          const lx = gp.deco.ladder < 0 ? gp.x0 : gp.x0 + gp.w - 1;
          if (x === lx && y >= gp.rl && y <= gp.rl + 2) c = 'H';
        }
      }
      s += c;
    }
    g.push(s);
  }
  const roofY = (/** @type {number} */ wx) => { const r = roof[clamp(Math.floor(wx / 8), 0, cols - 1)]; return r < 0 ? -1 : r * 8; };
  /** la superficie su cui si sta a quella x (blocchi compresi; -1 nel vuoto) */
  const topY = (/** @type {number} */ wx) => {
    const t = Math.floor(wx / 8); let y = roofY(wx);
    for (const [b0, bw, , top] of blocks) if (t >= b0 && t < b0 + bw) y = top * 8;
    return y;
  };
  const roofMin = Math.min(...def.segs.map((s) => s[2])) * 8;
  // dove sta ogni insegna (in px di mondo): sul muro del magazzino al porto, sul cartellone sui tetti
  const signs = def.walls.map(([x, w, h], i) => {
    const sg = def.signs[i % def.signs.length], tw = textW(sg.text), base = roofY(x + w / 2);
    const y = def.id !== 'tetti' ? base - h + 14 : base - 18 - h + Math.round((h - 10) / 2);
    return { ...sg, x: x + Math.round((w - tw) / 2), y, w: tw, h: 10 };
  });
  return {
    def, id: def.id, name: def.name, rows: g, grid: parseGrid(g), worldW: cols * 8, worldH: rows * 8, cols, roof, gaps, blocks,
    catwalks: def.catwalks, lamps: def.lamps, goalX: def.goal * 8, roofY, topY, roofMin, signs,
    /** le luci rosse d'ostacolo sul piano medio (gru, antenne, ciminiere) [x, y] in px del piano: lampeggiano */
    blinks: /** @type {number[][]} */ ([]),
  };
}
/** @typedef {ReturnType<typeof makeLevel>} Level */

// Un carattere a 5 righe per le insegne ('#' = tubo acceso); quasi tutte larghe 3, M 5, N 4.
const FONT3 = {
  A: '.#.|#.#|###|#.#|#.#', B: '##.|#.#|##.|#.#|##.', C: '.##|#..|#..|#..|.##', D: '##.|#.#|#.#|#.#|##.', E: '###|#..|##.|#..|###',
  G: '.##|#..|#.#|#.#|.##', H: '#.#|#.#|###|#.#|#.#', I: '###|.#.|.#.|.#.|###', K: '#.#|#.#|##.|#.#|#.#', L: '#..|#..|#..|#..|###',
  M: '#...#|##.##|#.#.#|#...#|#...#', N: '#..#|##.#|#.##|#..#|#..#', O: '.#.|#.#|#.#|#.#|.#.', P: '##.|#.#|##.|#..|#..',
  R: '##.|#.#|##.|#.#|#.#', S: '.##|#..|.#.|..#|##.', T: '###|.#.|.#.|.#.|.#.', U: '#.#|#.#|#.#|#.#|###', Z: '###|..#|.#.|#..|###',
  7: '###|..#|.#.|.#.|.#.', ' ': '..|..|..|..|..',
};
const glyph = (/** @type {string} */ ch) => (FONT3[/** @type {keyof typeof FONT3} */ (ch)] || FONT3[' ']).split('|');
const textW = (/** @type {string} */ t) => [...t].reduce((w, ch) => w + glyph(ch)[0].length * 2 + 2, -2);

const STACK = layerStack({
  planes: [{ name: 'mid', z: 0.8 }, { name: 'far', z: 0.92 }],
  near: 1,
  haze: { color: [0.05, 0.06, 0.1], near: [0.03, 0.035, 0.06], to: 0.55 },
});

/** @param {number[]} ramp @param {number} body @param {string} kind @param {number[]} cell @param {number} seed @param {Record<string, any>} [more] */
const stuff = (ramp, body, kind, cell, seed, more) => ({ ramp, body, pattern: patternOf(kind, { cell, seed }), wear: 0.35, seed, ...more });

/** Una scatola (container, casotto): fronte con le nervature, tetto e fianco come piani inclinati.
 * @param {any} pb @param {number} x @param {number} y @param {number} w @param {number} h @param {number | undefined} z
 * @param {number[]} ramp @param {number} seed @param {number} occ @param {string} [kind] */
function paintBox(pb, x, y, w, h, z, ramp, seed, occ, kind = 'boards') {
  const ex = Math.max(2, Math.round(w * 0.12)), ey = Math.max(2, Math.round(w * 0.08)), front = shapeRect(x, y, w, h);
  paintSurface(pb, front, formBevel(front, { width: 1 }), stuff(ramp, 4, kind, kind === 'boards' ? [px(3), px(60)] : [px(10), px(4)], seed, { occ }), { z });
  paintSurface(pb, shapePoly([x, y, x + w, y, x + w + ex, y - ey, x + ex, y - ey]),
    formPlane({ origin: [x, y], axes: [1, 0, -ex / w, ey / w], normal: [0, -0.8] }), stuff(ramp, 6, 'none', [8, 8], seed, { occ }), { z });
  paintSurface(pb, shapePoly([x + w, y, x + w + ex, y - ey, x + w + ex, y + h - ey, x + w, y + h]),
    formPlane({ origin: [x + w, y], axes: [ex / w, -ey / w, 0, 1], normal: [0.7, 0] }), stuff(ramp, 2, 'none', [8, 8], seed, { occ }), { z });
}

/** una corda che pende fra due punti (catenaria approssimata con una parabola)
 * @param {any} P @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 @param {number} sag @param {number} c */
function rope(P, x0, y0, x1, y1, sag, c) {
  const n = Math.max(2, Math.round(Math.abs(x1 - x0) / 3));
  let lx = x0, ly = y0;
  for (let i = 1; i <= n; i++) {
    const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + sag * 4 * t * (1 - t);
    P.line(Math.round(lx), Math.round(ly), Math.round(x), Math.round(y), c, 1); lx = x; ly = y;
  }
}

/** le lettere al neon di un'insegna, su un pannello scuro @param {any} P @param {any} sg */
function paintSign(P, sg, off = false) {
  P.brush({ z: Z.WALL - 0.015, occ: 0, emis: 0 });
  P.rect(sg.x - 4, sg.y - 3, sg.w + 8, sg.h + 6, STONE[1]);
  P.rect(sg.x - 4, sg.y - 3, sg.w + 8, 1, STONE[5]);
  P.brush({ z: Z.WALL - 0.02, occ: 0, emis: off ? 0 : 255 });
  let cx = sg.x;
  for (const ch of sg.text) {
    const rows = glyph(ch);
    for (let r = 0; r < 5; r++) for (let c = 0; c < rows[r].length; c++) if (rows[r][c] === '#') P.rect(cx + c * 2, sg.y + r * 2, 2, 2, off ? sg.ramp[1] : sg.ramp[3]);
    cx += rows[0].length * 2 + 2;
  }
  P.brush({ emis: 0 });
}

// ---- 2b. I fondali: il porto (gru e container) e la città (grattacieli con le finestre accese, la luna).
/** @param {Level} L @param {number} seed */
function farStage(L, seed) {
  const city = L.id === 'tetti', dark = !!L.def.dark;
  return {
    name: 'far', paint(/** @type {any} */ ctx) {
      const F = ctx.layers.far, top = new Int16Array(F.w);
      let x = 0, i = 0;
      while (x < F.w) {
        const w = px(18) + Math.round(hash1(i, seed) * px(40)), h = Math.round(F.h * (city ? 0.35 + 0.45 * hash1(i + 70, seed) : 0.25 + 0.4 * hash1(i + 70, seed)));
        for (let k = x; k < Math.min(F.w, x + w); k++) top[k] = F.h - h;
        x += w; i++;
      }
      if (city) {                                       // la luna, dietro i palazzi: un disco chiaro che fa il suo alone
        const cx = Math.round(F.w * 0.18), cy = Math.round(F.h * 0.14), R = px(13);
        F.brush({ occ: 0, emis: 170 });
        for (let y = -R; y <= R; y++) { const hw = Math.round(Math.sqrt(R * R - y * y)); F.rect(cx - hw, cy + y, hw * 2, 1, y < -R * 0.3 ? STONE[17] : STONE[16]); }
        F.brush({ emis: 0 });
      }
      if (L.id === 'porto') {                           // gru lontane e silos all'orizzonte del porto
        F.brush({ occ: 0 });
        for (let i = 0, sx = px(28); sx < F.w - px(30); i++) {
          const sw = px(14) + Math.round(hash1(i + 110, seed) * px(10)), sh = Math.round(F.h * (0.28 + 0.12 * hash1(i + 120, seed))), sy = F.h - sh;
          F.rect(sx, sy + px(4), sw, sh, STONE[2]);
          F.rect(sx + 2, sy + 1, sw - 4, px(3), STONE[3]);
          F.rect(sx + 4, sy, sw - 8, 1, STONE[4]);
          if (i % 2 === 0) {
            const gx = sx + sw + px(18), gh = Math.round(F.h * 0.46), gy = F.h - gh;
            F.rect(gx, gy, 2, gh, STONE[2]); F.rect(gx - px(12), gy + 2, px(36), 2, STONE[2]);
          }
          sx += sw + px(85) + Math.round(hash1(i + 130, seed) * px(70));
        }
      }
      const sky = shapeFn(0, 0, F.w, F.h, (x, y) => (y >= top[x] ? 1 : 0));
      paintSurface(F, sky, formFlat(), { ramp: STONE, body: 3, pattern: patternOf('grain', { cell: [px(30), px(4)], small: 0, seed }), detail: STACK.planes[1].detail, seed });
      if (city) {                                       // finestre sullo skyline a griglia ordinata (niente effetto pois)
        F.brush({ occ: 0, emis: 90 });
        for (let wx = 4; wx < F.w - 4; wx += 4) {
          const t = top[wx] + px(6);
          for (let wy = t; wy < F.h - 6; wy += 5) {
            const hh = hash1(wx * 17 + wy * 31, seed);
            if (hh < 0.24) F.rect(wx, wy, 2, 2, hh < 0.16 ? WARM[1] : hh < 0.21 ? CYAN[0] : MAG[0]);
          }
        }
      } else {
        F.brush({ occ: 0, emis: dark ? 110 : 120 });
        for (let k = 0; k < (dark ? 42 : 110); k++) {
          const wx = Math.floor(hash1(k + 300, seed) * F.w), t = top[wx];
          const wy = t + px(6) + Math.floor(hash1(k + 600, seed) * (F.h - t - px(14)));
          if (wy < F.h - 14) F.rect(wx, wy, 2, 2, hash1(k + 900, seed) < 0.7 ? WARM[1] : hash1(k + 950, seed) < 0.6 ? CYAN[0] : MAG[0]);
        }
      }
      if (L.id === 'porto') {                           // striscia d'acqua lontana con riflessi orizzontali del porto
        F.brush({ occ: 0, emis: 0 }); F.rect(0, F.h - 14, F.w, 14, STONE[1]);
        F.brush({ occ: 0, emis: 85 });
        for (let k = 0; k < 28; k++) {
          const rx = Math.floor(hash1(k + 810, seed) * (F.w - 8)), ry = F.h - 12 + Math.floor(hash1(k + 850, seed) * 10);
          F.rect(rx, ry, 4 + Math.floor(hash1(k + 870, seed) * 5), 1, k % 3 ? WARM[1] : TEAL[3]);
        }
      }
      F.brush({ emis: 0 });
    },
  };
}

/** @param {Level} L @param {number} seed */
function midStage(L, seed) {
  if (L.id === 'centrale') return {
    name: 'mid', paint(/** @type {any} */ ctx) {
      const M = ctx.layers.mid, detail = STACK.planes[0].detail;
      // torri di raffreddamento: un iperboloide (stretto a due terzi), cemento a corsi
      for (let i = 0, x = px(60); x < M.w - px(120); i++) {
        const w = px(110) + Math.round(hash1(i, seed) * px(40)), h = Math.round(M.h * (0.42 + 0.1 * hash1(i + 5, seed))), top = M.h - h, cx = x + w / 2;
        const half = (/** @type {number} */ y) => { const u = (y - top) / h; return w / 2 * (0.62 + 0.38 * ((u - 0.62) / 0.62) ** 2) + (u > 0.62 ? (u - 0.62) * w * 0.1 : 0); };
        const tower = shapeFn(Math.round(cx - w), top, w * 2, h, (xx, yy) => (Math.abs(xx + 0.5 - cx) <= half(yy) ? 1 : 0));
        paintSurface(M, tower, formRound({ of: 'cylinder', box: [Math.round(cx - w / 2), top, w, h] }), stuff(STONE, 4, 'courses', [px(30), px(8)], seed + i, { detail }));
        M.brush({ occ: 0 }); M.rect(Math.round(cx - half(top)), top, Math.round(half(top) * 2), 2, STONE[7]);
        x += w + px(260) + Math.round(hash1(i + 9, seed) * px(200));
      }
      // ciminiere a bande con la luce rossa d'ostacolo in cima
      for (let i = 0, x = px(240); x < M.w - px(40); i++) {
        const w = px(14), h = Math.round(M.h * (0.6 + 0.18 * hash1(i + 30, seed))), top = M.h - h;
        paintSurface(M, shapeRect(x, top, w, h), formRound({ of: 'cylinder', box: [x, top, w, h] }), stuff(STONE, 5, 'none', [8, 8], seed + i, { detail }));
        M.brush({ occ: 0 });
        for (let y = top + px(8); y < top + px(60); y += px(16)) M.rect(x, y, w, px(6), RED[1]);
        M.brush({ occ: 0, emis: 255 }); M.rect(x + Math.round(w / 2) - 1, top - 2, 2, 2, RED[2]); M.brush({ emis: 0 }); L.blinks.push([x + Math.round(w / 2) - 1, top - 2]);
        x += px(380) + Math.round(hash1(i + 40, seed) * px(260));
      }
      // tralicci dell'alta tensione: quattro montanti che si stringono, le crociere, i bracci; i cavi pendono fra l'uno e l'altro
      /** @type {number[][]} */ const tips = [];
      for (let i = 0, x = px(30); x < M.w; i++) {
        const h = Math.round(M.h * 0.55), top = M.h - h, b = px(18), t = px(4), cx = x;
        M.brush({ occ: 0 });
        M.line(cx - b, M.h, cx - t, top, STONE[4], 1); M.line(cx + b, M.h, cx + t, top, STONE[4], 1);
        for (let y = top + px(8), k = 0; y < M.h; y += px(14), k++) {
          const u0 = (y - top) / h, u1 = Math.min(1, (y + px(14) - top) / h), w0 = t + (b - t) * u0, w1 = t + (b - t) * u1;
          M.line(Math.round(cx - w0), y, Math.round(cx + w1), Math.min(M.h, y + px(14)), STONE[3], 1);
          M.line(Math.round(cx + w0), y, Math.round(cx - w1), Math.min(M.h, y + px(14)), STONE[3], 1);
        }
        for (const [ay, aw] of [[top + px(4), px(26)], [top + px(22), px(34)]]) {
          M.rect(cx - aw, ay, aw * 2, 2, STONE[4]);
          tips.push([cx - aw, ay + px(6), i], [cx + aw, ay + px(6), i]);
          M.line(cx - aw, ay + 2, cx - aw, ay + px(6), STONE[6], 1); M.line(cx + aw, ay + 2, cx + aw, ay + px(6), STONE[6], 1);
        }
        x += px(340) + Math.round(hash1(i + 60, seed) * px(120));
      }
      for (let k = 0; k + 4 < tips.length; k++) if (tips[k + 4][2] === tips[k][2] + 1) rope(M, tips[k][0], tips[k][1], tips[k + 4][0], tips[k + 4][1], px(26), STONE[2]);
      bakeOcclusion(M);
    },
  };
  if (L.id === 'porto') return {
    name: 'mid', paint(/** @type {any} */ ctx) {                      // gru a traliccio con cabina/contrappeso e pile di container
      const M = ctx.layers.mid, detail = STACK.planes[0].detail;
      for (let i = 0, x = px(30); x < M.w - px(80); i++) {
        const h = Math.round(M.h * (0.52 + 0.2 * hash1(i, seed))), top = M.h - h, bw = px(9), tw = px(4);
        M.brush({ occ: 0 });
        M.line(x - bw, M.h, x - tw, top, STONE[4], 1); M.line(x + bw, M.h, x + tw, top, STONE[4], 1);
        for (let y = top + px(8); y < M.h; y += px(12)) {
          const u0 = (y - top) / h, u1 = Math.min(1, (y + px(12) - top) / h), w0 = tw + (bw - tw) * u0, w1 = tw + (bw - tw) * u1;
          M.line(Math.round(x - w0), y, Math.round(x + w1), Math.min(M.h, y + px(12)), STONE[3], 1);
          M.line(Math.round(x + w0), y, Math.round(x - w1), Math.min(M.h, y + px(12)), STONE[3], 1);
        }
        const arm = px(90) + Math.round(hash1(i + 40, seed) * px(50));
        M.rect(x - px(24), top + px(6), arm + px(4), px(4), STONE[4]);
        M.rect(x - px(24), top + px(4), px(12), px(6), STONE[5]);             // contrappeso sul retro
        for (let k = 0; k < arm; k += px(8)) M.line(x - px(20) + k, top + px(6), x - px(20) + k + px(4), top + px(10), STONE[3], 1);
        M.rect(x + px(4), top + px(10), px(7), px(5), STONE[5]);              // cabina manovra
        M.brush({ occ: 0, emis: 120 }); M.rect(x + px(7), top + px(11), 2, 2, WARM[2]); M.brush({ occ: 0, emis: 0 });
        M.line(x + arm - px(30), top + px(10), x + arm - px(30), top + px(10) + px(30) + Math.round(hash1(i + 9, seed) * px(40)), STONE[2], 1);
        M.brush({ occ: 0, emis: 255 });                // la luce rossa di segnalazione in cima alla gru
        M.rect(x + 1, top - 2, 2, 2, RED[2]); L.blinks.push([x + 1, top - 2]);
        M.brush({ emis: 0 });
        x += px(220) + Math.round(hash1(i + 3, seed) * px(160));
      }
      for (let i = 0, x = px(10); x < M.w; i++) {
        const n = 1 + Math.floor(hash1(i + 200, seed) * 3), w = px(40) + Math.round(hash1(i + 210, seed) * px(20)), h = px(16);
        for (let k = 0; k < n; k++) paintBox(M, x + k * px(4), M.h - h * (k + 1), w, h, undefined, hash1(i * 7 + k, seed) < 0.5 ? RUST : TEAL, seed + i * 3 + k, 0);
        x += w + px(30) + Math.round(hash1(i + 230, seed) * px(90));
      }
      bakeOcclusion(M);
    },
  };
  return {
    name: 'mid', paint(/** @type {any} */ ctx) {                      // grattacieli vicini, fasce di finestre pulite, antenne
      const M = ctx.layers.mid, detail = STACK.planes[0].detail;
      for (let i = 0, x = 0; x < M.w; i++) {
        const w = px(46) + Math.round(hash1(i + 10, seed) * px(50)), h = Math.round(M.h * (0.42 + 0.4 * hash1(i + 20, seed))), top = M.h - h;
        const ramp = hash1(i + 30, seed) < 0.4 ? BRICK : STONE;
        paintSurface(M, shapeRect(x, top, w, h), formFlat({ origin: [x, top] }), stuff(ramp, 3, 'courses', [px(12), px(5)], seed + i, { detail }));
        M.brush({ occ: 0, emis: 85 });
        for (let wy = top + px(6); wy < M.h - px(4); wy += px(7)) {
          const floorOn = hash1(wy * 7 + i, seed) < 0.45;
          if (!floorOn) continue;
          for (let wx = x + px(4); wx < x + w - px(5); wx += px(6)) {
            const hh = hash1(wx * 13 + wy, seed + i);
            if (hh < 0.48) M.rect(wx, wy, hh < 0.2 ? px(3) : px(2), px(2), hh < 0.36 ? WARM[0] : CYAN[0]);
          }
        }
        M.brush({ occ: 0, emis: 0 });
        if (hash1(i + 40, seed) < 0.6) {                                 // l'antenna con la luce rossa
          const ax = x + Math.round(w * (0.3 + 0.4 * hash1(i + 50, seed))), ah = px(20) + Math.round(hash1(i + 60, seed) * px(30));
          M.line(ax, top, ax, top - ah, STONE[4], 1);
          M.brush({ occ: 0, emis: 255 }); M.rect(ax - 1, top - ah - 2, 2, 2, RED[2]); M.brush({ emis: 0 }); L.blinks.push([ax - 1, top - ah - 2]);
        }
        x += w + px(6) + Math.round(hash1(i + 70, seed) * px(40));
      }
      bakeOcclusion(M);
    },
  };
}

// ---- 2c. Il piano di gioco.
/** pilastri, condotte e griglie in penombra nel sottosuolo (porto e centrale)
 * @param {any} P @param {any} s @param {Level} L @param {number} seed */
function paintSubsoil(P, s, L, seed) {
  P.brush({ z: Z.SURFACE - 0.002, occ: 255 });
  const surfaceY = (/** @type {number} */ x) => {
    for (let y = Math.max(0, L.roofMin - 8); y < s.h; y++) if (s.solid[y * s.w + x]) return y;
    return -1;
  };
  for (let x = 12; x < s.w - 12; x += 48) {
    const fy = surfaceY(x);
    if (fy < 0 || fy + 12 >= s.h) continue;
    for (let y = fy + 10; y < s.h; y++) {
      if (!s.solid[y * s.w + x] || !s.solid[y * s.w + x + 5]) break;
      P.rect(x, y, 6, 1, STONE[2]);
      P.rect(x, y, 1, 1, STONE[3]);
      if (x + 6 < s.w && s.solid[y * s.w + x + 6]) P.rect(x + 6, y, 1, 1, STONE[1]);
    }
  }
  const pipeCol = L.id === 'centrale' ? RUST[1] : STONE[2];
  for (let x = 0; x < s.w; x++) {
    const fy = surfaceY(x);
    if (fy < 0) continue;
    for (const [yOff, col] of [[16, STONE[2]], [28, pipeCol]]) {
      const py = fy + yOff;
      if (py + 2 >= s.h || !s.solid[py * s.w + x] || !s.solid[(py + 2) * s.w + x]) continue;
      P.rect(x, py, 1, 1, STONE[3]);
      P.rect(x, py + 1, 1, 2, col);
      if (x % 24 === 0) P.rect(x, py - 1, 2, 5, STONE[4]);
    }
  }
  for (let x = 24; x < s.w - 16; x += 96) {
    const fy = surfaceY(x);
    if (fy < 0 || fy + 14 >= s.h) continue;
    if (!s.solid[(fy + 8) * s.w + x] || !s.solid[(fy + 12) * s.w + x + 7]) continue;
    P.rect(x, fy + 8, 8, 4, STONE[0]);
    for (let k = 1; k < 8; k += 2) P.rect(x + k, fy + 8, 1, 4, STONE[2]);
  }
}

/** @param {any} P @param {any} s @param {Level} L @param {number} seed */
function paintPorto(P, s, L, seed) {
  // la banchina in cemento, dalla griglia
  const body = shapeMask(s.solid, s.w, s.h), crust = shapeFn(0, 0, s.w, s.h, (x, y) => (s.solid[y * s.w + x] && s.up[y * s.w + x] <= 2 ? 1 : 0));
  paintSurface(P, body, formRelief({ surface: s, round: px(8), bumps: [[0.02 / S.k, S.len(6)], [0.06 / S.k, S.len(3)]], seed }),
    { ramp: STONE, body: 5, pattern: patternOf('courses', { cell: [px(28), px(10)], seed: seed + 1 }), occ: 255, seed: seed + 1 }, { z: Z.SURFACE });
  paintSurface(P, crust, formPlane({ pitch: 60 }), { ramp: STONE, body: 9, occ: 255, light: { reflect: 0.5, receive: 0.7, gloss: 0.5 } }, { z: Z.SURFACE, ztest: false });
  paintSubsoil(P, s, L, seed);
  const floorY = L.roofMin;
  // il bordo della banchina: una fascia gialla e nera di sicurezza, a tratti consumata
  P.brush({ z: Z.SURFACE - 0.005, occ: 255 });
  for (let x = 0; x < s.w; x++) {
    if (!s.solid[floorY * s.w + x] || s.solid[(floorY - 1) * s.w + x]) continue;
    if (hash1(x >> 4, seed + 11) < 0.25) continue;
    P.rect(x, floorY + 2, 1, 2, ((x >> 2) & 1) ? YEL[2] : STONE[1]);
  }
  // i container solidi, sopra i blocchi della griglia
  L.blocks.forEach(([b0, bw, bh, top], i) => paintBox(P, b0 * 8, top * 8, bw * 8, bh * 8, Z.SURFACE - 0.01, i % 2 ? TEAL : RUST, seed + 50 + i, OCC_CAST));
  // muri di magazzino sul fondo, con portoni bui (occ 0: lampioni e insegne ci stendono la loro luce)
  for (const [x, w, h] of L.def.walls) {
    const y = floorY - h;
    const wall = shapeEdge(shapeRect(x, y, w, h), { kind: 'chip', sides: 'top', seed: seed + x });
    paintSurface(P, wall, formFlat({ origin: [x, y] }), stuff(STONE, 4, 'courses', [px(16), px(6)], seed + x, { occ: 0 }), { z: Z.WALL });
    P.brush({ z: Z.WALL - 0.01, occ: 0 });
    P.rect(x + Math.round(w * 0.3), floorY - px(42), px(30), px(42), STONE[1]);
    P.rect(x + Math.round(w * 0.3) - 2, floorY - px(44), px(30) + 4, 2, STONE[6]);
  }
  // le darsene: muro di banchina che scende in acqua con la riga delle alghe, parabordi di gomma appesi, bitte con la
  // cima tesa di traverso, ferri d'armatura che spuntano dal cemento rotto, la scaletta arrugginita dove c'è
  for (const gp of L.gaps) {
    const x0 = gp.x0 * 8, x1 = (gp.x0 + gp.w) * 8, top = gp.rl * 8, water = top + WATER_D;
    // il muro di fondo della darsena: cemento scuro che scende fino all'acqua, la riga delle alghe, i colatoi
    paintSurface(P, shapeRect(x0, top + 2, x1 - x0, water - top - 1), formFlat({ origin: [x0, top] }), stuff(STONE, 3, 'courses', [px(10), px(5)], seed + gp.x0, { occ: 0 }), { z: Z.WALL });
    P.brush({ z: Z.WALL - 0.01, occ: 0 });
    P.rect(x0, water - 4, x1 - x0, 4, TEAL[1]); P.rect(x0, water - 5, x1 - x0, 1, TEAL[2]);
    for (let k = x0 + 5; k < x1 - 3; k += 11) P.rect(k, water - 8 - Math.floor(hash1(k, seed) * 6), 1, 4 + Math.floor(hash1(k + 1, seed) * 4), TEAL[2]);
    paintSurface(P, shapeRect(x0, water, x1 - x0, s.h - water), formFlat(),
      { ramp: TEAL, body: 1, occ: 255, light: { reflect: 0.7, receive: 0.4, gloss: 0.9 } }, { z: Z.SURFACE });
    P.brush({ z: Z.SURFACE, occ: 255 }); P.rect(x0, water, x1 - x0, 1, TEAL[4]);
    P.brush({ z: Z.SURFACE - 0.004, occ: 255 });
    const zt = P.ztest; P.ztest = false;
    for (const [ex, dir] of [[x0, -1], [x1, 1]]) {
      P.rect(ex + (dir < 0 ? -px(12) : 0), water - 4, px(12), 4, TEAL[1]);              // alghe sulla banchina, sopra l'acqua
      P.rect(ex + (dir < 0 ? -px(12) : 0), water - 5, px(12), 1, TEAL[2]);
      // parabordo: un copertone appeso con la catenella
      const tx = ex + dir * 6;
      P.line(tx, top + 1, tx, top + 4, STONE[6], 1);
      for (let a = 0; a < 24; a++) {
        const t = (a / 24) * Math.PI * 2, rx = Math.round(tx + Math.cos(t) * 4), ry = Math.round(top + 9 + Math.sin(t) * 4);
        P.rect(rx, ry, 1, 1, a < 12 ? STONE[2] : STONE[1]);
      }
      P.rect(tx - 2, top + 8, 4, 2, STONE[0]);
      // ferri d'armatura: due tondini storti che escono dal bordo
      for (let k = 0; k < 2; k++) {
        const ry = top + 2 + k * 3, len = 3 + Math.floor(hash1(gp.x0 * 3 + k + (dir > 0 ? 9 : 0), seed) * 4);
        P.line(ex, ry, ex + dir * len, ry - 1 - k, RUST[4], 1);
      }
    }
    P.ztest = zt;
    // le bitte ai due lati e la cima che pende fra le due
    P.brush({ z: Z.PROP, occ: 0 });
    const bl = x0 - px(14), br = x1 + px(10);
    for (const bx of [bl, br]) { P.rect(bx, top - 6, 5, 6, STONE[7]); P.rect(bx - 1, top - 7, 7, 2, STONE[9]); P.rect(bx + 1, top - 6, 1, 6, STONE[11]); }
    rope(P, bl + 3, top - 6, br + 2, top - 6, Math.min(12, 4 + gp.w), WOOD[5]);
    for (const [nx, ramp] of [[x0 - 4, RED], [x1 + 2, GREEN]]) {
      P.brush({ z: Z.PROP, occ: 0, emis: 0 }); P.rect(nx, top - 16, 2, 16, STONE[5]); P.rect(nx - 1, top - 18, 4, 1, STONE[7]);
      P.brush({ z: Z.PROP - 0.01, occ: 0, emis: 255 }); P.rect(nx - 1, top - 21, 4, 3, /** @type {number[]} */ (ramp)[2]);
      P.brush({ emis: 0 });
    }
    if (gp.deco.ladder) {                                  // la scaletta: due montanti e i pioli, dentro la darsena
      const lx = gp.deco.ladder < 0 ? x0 : x1 - 8;
      P.brush({ z: Z.PROP - 0.002, occ: 0 });
      P.rect(lx + 1, top - 3, 1, water - top + 6, RUST[4]); P.rect(lx + 6, top - 3, 1, water - top + 6, RUST[4]);
      for (let y = top; y < water + 4; y += 4) P.rect(lx + 1, y, 6, 1, RUST[5]);
      P.brush({ z: Z.PROP, occ: 0 });
    }
  }
  paintShared(P, L, seed);
}

/** @param {any} P @param {any} s @param {Level} L @param {number} seed */
function paintTetti(P, s, L, seed) {
  // i palazzi: mattone a corsi, il tetto di catrame bagnato che luccica, il cornicione
  const body = shapeMask(s.solid, s.w, s.h), crust = shapeFn(0, 0, s.w, s.h, (x, y) => (s.solid[y * s.w + x] && s.up[y * s.w + x] <= 2 ? 1 : 0));
  paintSurface(P, body, formRelief({ surface: s, round: px(5), bumps: [[0.03 / S.k, S.len(4)]], seed }),
    { ramp: BRICK, body: 4, pattern: patternOf('courses', { cell: [px(14), px(5)], seed: seed + 1 }), occ: 255, seed: seed + 1 }, { z: Z.SURFACE });
  paintSurface(P, crust, formPlane({ pitch: 60 }), { ramp: STONE, body: 6, occ: 255, light: { reflect: 0.6, receive: 0.7, gloss: 0.7 } }, { z: Z.SURFACE, ztest: false });
  for (const [x0, w, r] of L.def.segs) {
    const X0 = x0 * 8, X1 = (x0 + w) * 8, top = r * 8;
    // finestre della facciata: un terzo accese (calde o fredde), le altre buie col davanzale (senza il test di
    // profondita': il rilievo dei mattoni ne mangerebbe dei pezzi)
    const zt = P.ztest; P.ztest = false;
    for (let y = top + 14; y < s.h - 10; y += 16) for (let x = X0 + 6; x < X1 - 8; x += 14) {
      const hh = hash1(x * 7 + y * 3, seed), lit = hh < 0.3;
      P.brush({ z: Z.SURFACE - 0.006, occ: 255, emis: lit ? 110 : 0 });
      P.rect(x, y, 5, 7, lit ? (hh < 0.22 ? WARM[1] : CYAN[0]) : STONE[1]);
      P.brush({ z: Z.SURFACE - 0.007, occ: 255, emis: 0 });
      P.rect(x - 1, y + 7, 7, 1, STONE[6]);
      if (lit && hh < 0.08) P.rect(x + 2, y, 1, 7, STONE[2]);      // una tenda tirata a metà
    }
    P.ztest = zt;
    P.brush({ z: Z.SURFACE - 0.008, occ: 255, emis: 0 });
    P.rect(X0, top + 3, X1 - X0, 1, STONE[4]);                     // il cornicione e i pluviali agli spigoli
    if (x0 > 0) P.rect(X0 + 1, top + 4, 2, s.h - top, STONE[3]);
    if (x0 + w < L.cols) P.rect(X1 - 3, top + 4, 2, s.h - top, STONE[3]);
  }
  // i vicoli: aperti sul vuoto, ci si vede la città dietro. Il fianco del palazzo di sinistra in ombra (come per le
  // scatole, i fianchi si vedono a destra), il cornicione che sporge, i fili della biancheria tesi sul vuoto o la scala
  // antincendio sulla facciata accanto, l'asse di traverso. Il fondo lo inghiotte la nebbia, disegnata a ogni frame
  // insieme ai fari delle macchine, al vapore che sale e alle gocce che cadono dai cornicioni.
  for (const gp of L.gaps) {
    const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, tl = gp.rl * 8, tr = gp.rr * 8, ex = 7, ey = 4;
    paintSurface(P, shapePoly([X0, tl, X0 + ex, tl - ey, X0 + ex, s.h, X0, s.h]),
      formPlane({ origin: [X0, tl], axes: [ex / 8, -ey / 8, 0, 1], normal: [0.8, 0] }), stuff(BRICK, 2, 'courses', [px(14), px(5)], seed + gp.x0, { occ: 255 }), { z: Z.SURFACE });
    const zt = P.ztest; P.ztest = false;
    for (let y = tl + 16; y < s.h - 8; y += 16) {
      const hh = hash1(gp.x0 * 3 + y, seed + 5); if (hh > 0.55) continue;
      P.brush({ z: Z.SURFACE - 0.006, occ: 255, emis: hh < 0.15 ? 90 : 0 }); P.rect(X0 + 2, y - 2 * ((y >> 4) & 1), 3, 6, hh < 0.15 ? WARM[0] : STONE[0]);
    }
    P.brush({ z: Z.SURFACE - 0.009, occ: 255, emis: 0 });
    P.rect(X0 - 1, tl + 4, 1, s.h - tl, STONE[7]); P.rect(X1, tr + 4, 1, s.h - tr, STONE[6]);   // gli spigoli, presi dalla luce
    P.rect(X0 - 6, tl + 1, 8, 2, STONE[10]); P.rect(X0 - 6, tl + 3, 8, 1, STONE[3]);     // cornicioni sul vuoto
    P.rect(X1 - 2, tr + 1, 8, 2, STONE[10]); P.rect(X1 - 2, tr + 3, 8, 1, STONE[3]);
    if (gp.deco.escape) {                                  // scala antincendio sulla facciata del palazzo di destra
      for (let y = tr + 16, k = 0; y < s.h - 12; y += 24, k++) {
        P.rect(X1 + 2, y, 34, 1, STONE[8]);
        for (let x = X1 + 2; x < X1 + 36; x += 3) P.rect(x, y - 6, 1, 6, STONE[5]);
        P.rect(X1 + 2, y - 6, 34, 1, STONE[6]);
        const a = k % 2 ? X1 + 6 : X1 + 32, b = k % 2 ? X1 + 32 : X1 + 6;
        P.line(a, y, b, y + 24, STONE[7], 1); P.line(a, y + 1, b, y + 25, STONE[4], 1);
      }
    }
    P.ztest = zt;
    P.brush({ z: Z.PROP, occ: 0, emis: 0 });
    // i fili della biancheria li disegna il gioco: ondeggiano col vento
    if (gp.deco.plank) {                                   // l'asse di legno buttata di traverso
      const y = gp.rl * 8;
      P.rect(X0 - 5, y, X1 - X0 + 10, 3, WOOD[4]); P.rect(X0 - 5, y + 3, X1 - X0 + 10, 1, WOOD[1]);
      for (let x = X0; x < X1 + 4; x += 7) P.rect(x, y, 1, 3, WOOD[2]);
    }
  }
  // casotti delle scale (con la porta e la lampadina), condizionatori con la griglia, il condotto
  L.blocks.forEach(([b0, bw, bh, top], i) => {
    const x = b0 * 8, y = top * 8, w = bw * 8, h = bh * 8;
    if (bh >= 3) {
      paintBox(P, x, y, w, h, Z.SURFACE - 0.01, i % 2 ? BRICK : STONE, seed + 50 + i, OCC_CAST, 'courses');
      P.brush({ z: Z.SURFACE - 0.02, occ: 255 }); P.rect(x + Math.round(w * 0.3), y + h - 15, 9, 15, STONE[1]); P.rect(x + Math.round(w * 0.3) + 7, y + h - 8, 1, 1, STONE[9]);
      P.brush({ z: Z.SURFACE - 0.02, occ: 255, emis: 230 }); P.rect(x + Math.round(w * 0.3) + 3, y + h - 19, 3, 2, WARM[3]); P.brush({ emis: 0 });
    } else if (bh === 1) {
      paintBox(P, x, y, w, h, Z.SURFACE - 0.01, TEAL, seed + 50 + i, OCC_CAST, 'none');
      P.brush({ z: Z.SURFACE - 0.02, occ: 255 });
      for (let k = x + 3; k < x + w - 2; k += 2) P.rect(k, y + 2, 1, h - 3, TEAL[1]);
    } else {
      paintBox(P, x, y, w, h, Z.SURFACE - 0.01, STONE, seed + 50 + i, OCC_CAST, 'none');
      P.brush({ z: Z.SURFACE - 0.02, occ: 255 });
      for (let k = y + 3; k < y + h; k += 4) P.rect(x + 1, k, w - 2, 1, STONE[5]);
    }
  });
  // cartelloni sui tetti: due gambe a traliccio e il pannello con le lettere al neon
  for (const [x, w, h] of L.def.walls) {
    const base = L.roofY(x + w / 2), by = base - 18 - h;
    P.brush({ z: Z.WALL - 0.005, occ: 0 });
    for (const lx of [x + 10, x + w - 12]) { P.rect(lx, by + h, 2, 18, STONE[4]); for (let y = by + h; y < base; y += 5) P.line(lx - 3, y, lx + 4, y + 5, STONE[3], 1); }
    paintSurface(P, shapeRect(x, by, w, h), formFlat({ origin: [x, by] }), stuff(STONE, 2, 'none', [8, 8], seed + x, { occ: 0 }), { z: Z.WALL });
    P.brush({ z: Z.WALL - 0.01, occ: 0 }); P.rect(x, by, w, 1, STONE[7]); P.rect(x, by + h - 1, w, 1, STONE[5]);
  }
  // le cisterne d'acqua di legno sulle loro gambe, dietro. Di default quella modellata in Blender (passaggi di
  // materiale, normale e profondità: la luce la fa il motore); ?cisterna=vecchia rimette quella dipinta a mano.
  if (new URLSearchParams(globalThis.location?.search ?? '').get('cisterna') !== 'vecchia') {
    for (const tx of L.def.towers || []) {
      const base = L.roofY(tx + 13); if (base < 0) continue;
      paintBlender(P, CISTERNA, tx + 13, base, Z.WALL - 0.006, BLENDER_MATS);
    }
  } else for (const tx of L.def.towers || []) {
    const base = L.roofY(tx + 13); if (base < 0) continue;
    const ty = base - 46;
    P.brush({ z: Z.WALL - 0.004, occ: 0 });
    for (const lx of [tx + 3, tx + 22]) P.rect(lx, ty + 24, 2, 22, STONE[3]);
    P.line(tx + 3, ty + 26, tx + 23, base - 2, STONE[3], 1); P.line(tx + 23, ty + 26, tx + 3, base - 2, STONE[3], 1);
    paintSurface(P, shapeRect(tx, ty, 26, 24), formRound({ of: 'cylinder', box: [tx, ty, 26, 24] }), stuff(WOOD, 4, 'boards', [px(3), px(40)], seed + tx, { occ: 0 }), { z: Z.WALL - 0.006 });
    P.brush({ z: Z.WALL - 0.008, occ: 0 }); P.rect(tx, ty + 6, 26, 1, STONE[2]); P.rect(tx, ty + 17, 26, 1, STONE[2]);
    paintSurface(P, shapePoly([tx - 2, ty, tx + 28, ty, tx + 13, ty - 9]), formFlat(), stuff(STONE, 4, 'none', [8, 8], seed + tx, { occ: 0 }), { z: Z.WALL - 0.007 });
  }
  paintShared(P, L, seed);
}

/** @param {any} P @param {any} s @param {Level} L @param {number} seed */
function paintCentrale(P, s, L, seed) {
  // le piattaforme: cemento a grandi corsi, la lamiera del piano bagnata che luccica
  const body = shapeMask(s.solid, s.w, s.h), crust = shapeFn(0, 0, s.w, s.h, (x, y) => (s.solid[y * s.w + x] && s.up[y * s.w + x] <= 2 ? 1 : 0));
  paintSurface(P, body, formRelief({ surface: s, round: px(6), bumps: [[0.05 / S.k, S.len(5)], [0.13 / S.k, S.len(1.6)]], seed }),
    { ramp: STONE, body: 4, pattern: patternOf('courses', { cell: [px(26), px(12)], seed: seed + 1 }), occ: 255, seed: seed + 1 }, { z: Z.SURFACE });
  paintSurface(P, crust, formPlane({ pitch: 60 }), { ramp: STONE, body: 8, occ: 255, light: { reflect: 0.6, receive: 0.7, gloss: 0.8 } }, { z: Z.SURFACE, ztest: false });
  paintSubsoil(P, s, L, seed);
  // i capannoni sul fondo: pannelli di cemento, finestre a nastro tutte spente, il grosso tubo che corre sulla facciata
  for (const [x, w, h] of L.def.walls) {
    let base = L.roofY(x + w / 2); if (base < 0) base = L.roofMin;
    const y = base - h;
    paintSurface(P, shapeEdge(shapeRect(x, y, w, s.h - y), { kind: 'chip', sides: 'top', seed: seed + x }), formFlat({ origin: [x, y] }),
      stuff(STONE, 3, 'courses', [px(22), px(14)], seed + x, { occ: 0 }), { z: Z.WALL });
    P.brush({ z: Z.WALL - 0.01, occ: 0 });
    for (let wy = y + 30; wy < base - 24; wy += 22) {
      P.rect(x + 8, wy, w - 16, 7, STONE[1]);
      for (let k = x + 8; k < x + w - 8; k += 10) P.rect(k, wy, 1, 7, STONE[4]);
      P.rect(x + 8, wy + 7, w - 16, 1, STONE[6]);
    }
    const py = y + 40;
    paintSurface(P, shapeRect(x - 6, py, w + 12, 6), formRound({ of: 'cylinderX', box: [x - 6, py, w + 12, 6] }), stuff(STONE, 4, 'none', [8, 8], seed + x, { occ: 0 }), { z: Z.WALL - 0.012 });
    P.brush({ z: Z.WALL - 0.014, occ: 0 });
    for (let k = x; k < x + w; k += 24) { P.rect(k, py - 1, 2, 8, STONE[7]); P.rect(k, py + 7, 2, 4, STONE[4]); }
    P.rect(x + w - 14, y, 3, s.h - y, STONE[5]);                                   // il pluviale
  }
  // le fosse dei cavi: muro di fondo in cemento, le canaline con i cavi che pendono, il fianco in ombra, i bordi
  // gialli e neri di pericolo; sul fondo i cavi scoperti (gli archi li disegna il gioco), sopra la più larga un tubo
  for (const gp of L.gaps) {
    const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, tl = gp.rl * 8, tr = gp.rr * 8, top = Math.min(tl, tr);
    paintSurface(P, shapeRect(X0, top + 4, X1 - X0, s.h - top - 4), formFlat({ origin: [X0, top] }), stuff(STONE, 2, 'courses', [px(16), px(10)], seed + gp.x0, { occ: 0 }), { z: Z.WALL - 0.02 });
    paintSurface(P, shapePoly([X0, tl, X0 + 7, tl - 4, X0 + 7, s.h, X0, s.h]),
      formPlane({ origin: [X0, tl], axes: [7 / 8, -4 / 8, 0, 1], normal: [0.8, 0] }), stuff(STONE, 2, 'courses', [px(26), px(12)], seed + gp.x0, { occ: 255 }), { z: Z.SURFACE });
    P.brush({ z: Z.WALL - 0.025, occ: 0 });
    for (let k = 0; k < 3; k++) {
      const cy = top + 22 + k * 20;
      if (cy > s.h - 24) break;
      P.rect(X0 + 7, cy, X1 - X0 - 7, 2, STONE[5]);                                   // la canalina
      rope(P, X0 + 8, cy + 2, X1 - 2, cy + 2, 5 + k * 2, k === 1 ? RUST[2] : STONE[1]);
      rope(P, X0 + 8, cy + 3, X1 - 2, cy + 3, 8 + k, STONE[0]);
    }
    for (let k = 0; k < 4; k++) rope(P, X0 + 4 + k * 6, s.h - 12 - (k & 1) * 3, X1 - 6 - k * 5, s.h - 10 - k, 4, k & 1 ? RUST[3] : STONE[2]);
    P.rect(X0 + 6, s.h - 6, X1 - X0 - 10, 6, STONE[1]);                              // l'acqua nera sul fondo
    P.brush({ z: Z.SURFACE - 0.009, occ: 255 });
    for (const [ex, ey, d] of [[X0 - 12, tl, 1], [X1, tr, 1]]) for (let k = 0; k < 12; k++) P.rect(ex + k, ey + 2, 1, 2, ((k >> 1) & 1) ? YEL[2] : STONE[1]);
    P.rect(X0 - 1, tl + 4, 1, s.h - tl, STONE[7]); P.rect(X1, tr + 4, 1, s.h - tr, STONE[6]);
    if (gp.deco.pipe) {                                    // il tubo per attraversare, con le flange
      const y = gp.rl * 8;
      paintSurface(P, shapeRect(X0 - 8, y, X1 - X0 + 16, 6), formRound({ of: 'cylinderX', box: [X0 - 8, y, X1 - X0 + 16, 6] }), stuff(RUST, 4, 'none', [8, 8], seed + gp.x0, { occ: 0 }), { z: Z.PROP });
      P.brush({ z: Z.PROP - 0.002, occ: 0 });
      for (let k = X0 - 4; k < X1 + 6; k += 14) { P.rect(k, y - 1, 2, 8, STONE[9]); P.rect(k, y + 6, 2, 1, STONE[3]); }
    }
  }
  // trasformatori con le alette e gli isolatori, casse, la cabina di controllo
  L.blocks.forEach(([b0, bw, bh, top], i) => {
    const x = b0 * 8, y = top * 8, w = bw * 8, h = bh * 8;
    if (bh === 2) {
      paintBox(P, x, y, w, h, Z.SURFACE - 0.01, TEAL, seed + 50 + i, OCC_CAST, 'none');
      P.brush({ z: Z.SURFACE - 0.02, occ: 255 });
      for (let k = x + 2; k < x + w - 1; k += 2) P.rect(k, y + 3, 1, h - 5, TEAL[1]);
      for (let k = 0; k < 3; k++) {                                                // gli isolatori di ceramica
        const ix = x + 5 + Math.round(k * (w - 10) / 2);
        for (let d = 0; d < 4; d++) P.rect(ix - 2 + (d & 1 ? 1 : 0), y - 2 - d * 2, 5 - (d & 1 ? 2 : 0), 1, STONE[d & 1 ? 10 : 14]);
        P.rect(ix, y - 10, 1, 2, STONE[8]);
      }
      P.rect(x + Math.round(w / 2) - 3, y + 5, 7, 6, YEL[2]);                     // il triangolo giallo del pericolo
      P.rect(x + Math.round(w / 2), y + 6, 1, 3, STONE[0]); P.rect(x + Math.round(w / 2), y + 10, 1, 1, STONE[0]);
    } else if (bh === 1) {
      paintBox(P, x, y, w, h, Z.SURFACE - 0.01, WOOD, seed + 50 + i, OCC_CAST, 'boards');
    } else {
      paintBox(P, x, y, w, h, Z.SURFACE - 0.01, STONE, seed + 50 + i, OCC_CAST, 'courses');
      P.brush({ z: Z.SURFACE - 0.02, occ: 255 });
      P.rect(x + 6, y + h - 16, 9, 16, STONE[1]); P.rect(x + 13, y + h - 9, 1, 1, STONE[9]);
      P.rect(x + w - 18, y + 6, 12, 7, STONE[1]); P.rect(x + w - 18, y + 13, 12, 1, STONE[7]);
    }
  });
  paintShared(P, L, seed);
}

/** i materiali dei passaggi di Blender: id → rampa del gioco e gradino di base (la tinta della doga si somma) */
const BLENDER_MATS = /** @type {Record<number, { ramp: number[], body: number, wear?: number }>} */ ({
  1: { ramp: WOOD, body: 2, wear: 0.25 },                // doghe
  2: { ramp: RUST, body: 1 },                            // cerchi di ferro, bordo del tetto
  3: { ramp: STONE, body: 6 },                           // gambe, crociere, scale, tubo
  4: { ramp: STONE, body: 4, wear: 0.2 },                // tetto a cono
  5: { ramp: WOOD, body: 1 },                            // piano di legno
  6: { ramp: WOOD, body: 1 },                            // il riempimento fra le doghe
});
const BN_TILT = [0.3, 0.6, 0.85];
/**
 * Un oggetto modellato in Blender, consegnato come PASSAGGI (tools/blender/*.py): per pixel il materiale, la tinta,
 * la normale e quanto sporge. Lo dipinge come una superficie del motore: la normale va a faccette come le forme
 * del kit (niente sfumature continue), il colore è un gradino della rampa, la luce la calcola il motore.
 * @param {any} P @param {any} D @param {number} fx x del piede @param {number} fy y del piede @param {number} z
 * @param {Record<number, { ramp: number[], body: number, wear?: number }>} mats
 */
function paintBlender(P, D, fx, fy, z, mats) {
  const x0 = Math.round(fx - D.ax), y0 = Math.round(fy - D.ay), W = D.w;
  const shape = { x: x0, y: y0, w: W, h: D.h, m: Uint8Array.from(D.id), f: null };
  const form = {
    kind: 'blender', free: false,
    at(/** @type {number} */ x, /** @type {number} */ y, /** @type {any} */ F) {
      const i = x - x0, j = y - y0;
      if (i < 0 || j < 0 || i >= W || j >= D.h) return false;
      const q = j * W + i;
      if (!D.id[q]) return false;
      const n = quantNormal(D.nx[q] / 127, D.ny[q] / 127, 8, BN_TILT, true);
      F.u = i; F.v = j; F.du = 1; F.dv = 1; F.nx = n.nx; F.ny = n.ny;
      F.ux = 1; F.uy = 0; F.vx = 0; F.vy = 1; F.k = 1; F.dz = D.dz[q];
      return true;
    },
    to(/** @type {number} */ u, /** @type {number} */ v, /** @type {number[]} */ out) { out[0] = x0 + u; out[1] = y0 + v; out[2] = 1; return true; },
  };
  for (const [id, mm] of Object.entries(mats)) {
    const tint = (/** @type {any} */ F) => D.tint[F.v * W + F.u] || 0;
    paintSurface(P, shape, form, { ramp: mm.ramp, body: mm.body, pattern: tint, wear: mm.wear ?? 0, seed: fx, occ: 0 }, { z, part: Number(id) });
  }
}

/** pezzi comuni ai due livelli: insegne, passerelle, lampioni, il faro dell'uscita @param {any} P @param {Level} L @param {number} seed */
function paintShared(P, L, seed) {
  const dark = !!L.def.dark;
  for (const sg of L.signs) paintSign(P, sg, dark);
  for (const [w0, ww, wr] of L.catwalks) {               // le passerelle: una trave con il parapetto
    const x = w0 * 8, y = wr * 8;
    P.brush({ z: Z.PROP, occ: 0 });
    P.rect(x, y, ww * 8, 3, STONE[7]);
    P.rect(x, y - px(10), ww * 8, 1, STONE[5]);
    for (let k = 0; k <= ww * 8; k += 12) P.rect(Math.min(x + k, x + ww * 8 - 1), y - px(10), 1, px(10), STONE[5]);
  }
  for (const t of L.lamps) {                             // i lampioni (il vetro acceso è emissivo, la luce vera la mette createLamp)
    const x = t * 8 + 4, y = L.roofY(x);
    P.brush({ z: Z.PROP, occ: 0, emis: 0 });
    P.rect(x - 1, y - px(56), 2, px(56), STONE[4]);
    P.rect(x - 1, y - px(58), px(10), 2, STONE[4]);
    P.brush({ z: Z.PROP, occ: 0, emis: dark ? 0 : 230 });
    P.rect(x + px(6), y - px(57), 3, 3, dark ? STONE[3] : WARM[3]);       // al buio il vetro lo disegna il gioco (si spegne a colpi)
  }
  const gy = L.roofY(L.goalX);                           // il faro verde dell'uscita
  P.brush({ z: Z.PROP, occ: 0, emis: 0 });
  P.rect(L.goalX, gy - px(40), 3, px(40), STONE[5]);
  P.brush({ z: Z.PROP, occ: 0, emis: 255 });
  P.rect(L.goalX - 1, gy - px(44), 5, 4, TEAL[7]);
  P.brush({ z: Z.SURFACE, occ: 255, emis: 0 });
  bakeOcclusion(P);
  void seed;
}

/** @param {Level} L @param {number} seed @param {[number, number]} view */
function bake(L, seed, view) {
  return bakeScene({
    seed, view, grid: L.grid,
    layers: STACK.layers,
    stages: [
      farStage(L, seed),
      midStage(L, seed),
      {
        name: 'surface', paint(ctx) {
          const P = ctx.layers.surface, s = /** @type {NonNullable<typeof ctx.surface>} */ (ctx.surface);
          if (L.id === 'porto') paintPorto(P, s, L, seed); else if (L.id === 'tetti') paintTetti(P, s, L, seed); else paintCentrale(P, s, L, seed);
        },
      },
      {
        name: 'fore', paint(ctx) {                     // inchiostro di cornice negli angoli bassi
          const N = ctx.layers.fore, w = Math.round(N.w * 0.06), tall = Math.round(N.h * 0.12);
          for (let x0 = 0; x0 < N.w; x0 += px(700)) {
            const wedge = shapePoly([x0, N.h, x0, N.h - tall, x0 + w, N.h - px(4), x0 + w * 2, N.h]);
            shapeFill(N, shapeEdge(wedge, { kind: 'step', sides: 'top', amp: px(5), cell: px(8), seed }), STONE[0]);
          }
        },
      },
    ],
  });
}

// ---- 3. Luce: notte. Al porto luna fredda da sinistra e nebbia blu; sui tetti il cielo basso tinto dalla città.
/** @param {string} id */
function makeEnv(id) {
  const city = id === 'tetti', dark = id === 'centrale';
  return withUrlEnv(STACK.apply(mergeEnv({
    palette: 'porto',
    sky: city ? { top: [0.006, 0.004, 0.016], bottom: [0.07, 0.03, 0.075] } : dark ? { top: [0.003, 0.003, 0.007], bottom: [0.016, 0.017, 0.03] } : { top: [0.004, 0.005, 0.014], bottom: [0.03, 0.03, 0.06] },
    ambient: dark ? { near: [0.022, 0.024, 0.034], far: [0.05, 0.05, 0.075] } : { near: [0.06, 0.065, 0.09], far: city ? [0.16, 0.11, 0.2] : [0.12, 0.13, 0.19] },
    sun: { color: [0.45, 0.55, 0.85], intensity: dark ? 0.16 : 0.5, cast: { floor: 0.3, floorFar: 0.5 } },
    gi: { sky: [0.03, 0.035, 0.06], skyBelow: 0.15, emissiveGain: 2.4 },
    rim: { plane: true, width: 1, color: [0.45, 0.55, 0.9], gain: 0.9 },
    areas: [],
    bloom: { threshold: 0.75, intensity: 1.8, radius: S.len(8), halo: 0.02, sky: 0, quant: 0.05, glow: { gain: 1.4, radius: S.len(7), window: S.len(9) } },
    lights: { wobble: 0.32, dither: 0.02, budget: dark ? 16 : 12, spark: { levels: 0, wobble: 0.35 } },
    grade: { dither: 0.04, ditherFar: 0.035 },
    frame: [0.01, 0.012, 0.02], toe: [0.012, 0.014, 0.022, 5], actorLight: [0.18, 0.19, 0.23],
    litClamp: 0.75, emissiveGain: 0.6,
  }, keyLight({ azimuth: city ? 60 : dark ? 100 : 120, elevation: 45 }))));
}


// copia di run_gun/main.js fino a makeEnv (generata da tools/genera_base.sh): la grafica del gioco come libreria
export { FRAME, S, px, STONE, RUST, TEAL, WARM, SKIN, CYAN, RED, MAG, YEL, OLIVE, WOOD, BRICK, GREEN, SKY_CITY, STACK, stuff, paintBox, rope, paintSign, paintSubsoil, makeLevel, segsFromPits, glyph, textW, WATER_D, SIGN, LEVELS, bake };
