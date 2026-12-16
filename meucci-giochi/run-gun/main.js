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
  patternOf, paintSurface, bakeOcclusion, keyLight, buildRoof,
  createParticles, createTilemap, createMoverWorld, createPlatformer, createPilot, createCamera, createHero, createBiped,
  createWind, createLife, bridgeLife, createCollider, defineEmitters, createBlades, createLamp, createWeather,
  createCloudDrift, makeStyle, createUiTheme, panel, uiText, liveFromLayer, createSpan, createNet,
} from './engine/pixelcore.js';
import { quantNormal } from './engine/paint/surface.js';
import CISTERNA from './assets/cisterna_blender.js';
import { createFuga } from './fuga.js';
import { createMenu } from './menu.js';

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
// il porto dei pescatori: pomeriggio di libeccio che va verso il tramonto. Calcare caldo della banchina, mare blu,
// case a pastello (ocra e rosa), cielo che passa dal lilla all'arancio; le rampe miste col sole basso e con l'ombra
// viola tengono i toni caldi senza anelli
const LIME = rampFrom([0x1e1a20, 0x5a4a48, 0x9a8470, 0xd8c098, 0xfff0d0], 12);
const SEA = rampFrom([0x0a1a30, 0x163e62, 0x2a6e94, 0x62a8c0, 0xc0e6ea], 10);
const OCHRE = rampFrom([0x2e1a14, 0x7a4a24, 0xc88a40, 0xf0c070, 0xfff0c0], 8);
const ROSE = rampFrom([0x2e1622, 0x7a3a4a, 0xc87a7a, 0xf0b0a0, 0xffe0d0], 8);
const SKY_DAY = rampFrom([0x3a3a6a, 0x6a5a88, 0xc08aa0, 0xf0a888, 0xffd8a8], 14);   // 14 passi: fasce strette (a 8 il cielo era tre fasce piene e un grigio della pietra rubato in mezzo)
// la schiera ligure: intonaci della riviera (rosso pompeiano, arancio, verde salvia), tetti d'ardesia e persiane verdi;
// l'ardesia è il freddo che fa da contrasto al calcare caldo della banchina
const ROSSO_LIG = rampFrom([0x2a0e0c, 0x6a2418, 0xa84430, 0xd8785a, 0xf6b49a], 8);
const ARANCIO_LIG = rampFrom([0x2e160a, 0x7a3c14, 0xc87028, 0xf0a250, 0xffd8a0], 8);
const SALVIA = rampFrom([0x16201a, 0x3e5a44, 0x7a9a78, 0xb4ccaa, 0xe8f0d8], 8);
const ARDESIA = rampFrom([0x0c0e14, 0x262a36, 0x4a5262, 0x7a8494, 0xb4bcc8], 9);
const VERDE_P = rampFrom([0x0c1a10, 0x1e4428, 0x3a7046, 0x6ea070], 6);
const SUN_L = hexToLinear(0xffb070), SHADE_L = hexToLinear(0x6a5a9a);
registerPalette('pescatori', buildPalette({ ramps: [STONE, RUST, TEAL, WARM, SKIN, CYAN, RED, YEL, OLIVE, WOOD, GREEN, LIME, SEA, OCHRE, ROSE, SKY_DAY, ROSSO_LIG, ARANCIO_LIG, SALVIA, ARDESIA, VERDE_P,
  ...MIX(ROSSO_LIG.slice(1, 8), SUN_L, [0.8], 4), ...MIX(ARANCIO_LIG.slice(1, 8), SUN_L, [0.8], 4), ...MIX(SALVIA.slice(1, 8), SUN_L, [0.8], 4),
  ...MIX(ARDESIA.slice(1, 9), SUN_L, [0.6], 4), ...MIX(ARDESIA.slice(0, 7), SHADE_L, [0.6], 4),
  ...MIX(LIME.slice(1, 12), SUN_L, [0.7, 1.3], 7), ...MIX(OCHRE.slice(1, 8), SUN_L, [0.8], 5), ...MIX(ROSE.slice(1, 8), SUN_L, [0.8], 5),
  ...MIX(SEA.slice(1, 10), SUN_L, [0.6], 6), ...MIX(STONE.slice(2, 14), SUN_L, [0.7], 6), ...MIX(LIME.slice(0, 8), SHADE_L, [0.6], 5)] }));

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
    id: 'porto', name: 'IL PORTO', cols: 240, rows: 34, water: true,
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
    id: 'centrale', name: 'LA CENTRALE', cols: 282, rows: 38, dark: true,
    segs: [[0, 32, 29], [37, 21, 27], [65, 23, 28], [93, 18, 26], [116, 27, 28], [148, 20, 27], [173, 24, 29], [202, 80, 27]],
    /** fosse dei cavi: cavi scoperti in fondo; sulla più larga un tubo da attraversare */
    gaps: [{ cables: true }, { pipe: true }, { cables: true }, { cables: true }, { cables: true }, { cables: true }, { cables: true }],
    /** trasformatori (alti 2), casse (1), la cabina di controllo (3) */
    blocks: [[12, 4, 2], [44, 4, 2], [74, 3, 1], [100, 4, 2], [124, 5, 3], [156, 3, 1], [184, 4, 2], [214, 5, 3]],
    catwalks: [[20, 10, 22], [120, 12, 20], [206, 12, 20]],
    lamps: [6, 52, 84, 106, 136, 162, 190, 222, 240], goal: 276,
    /** lampioni già morti nel blackout e quelli che sfarfallano (generatore d'emergenza) */
    deadLamps: [84, 162], flickerLamps: [106, 222],
    /** capannoni sul fondo [x, w, h]; le scritte sono spente */
    walls: [[40, 200, 116], [560, 220, 124], [1010, 180, 104], [1400, 240, 120], [1800, 200, 112]],
    signs: [SIGN('CENTRALE', YEL, YEL_L), SIGN('PERICOLO', RED, RED_L), SIGN('ALTA TENSIONE', YEL, YEL_L), SIGN('PERICOLO', RED, RED_L), SIGN('CENTRALE', YEL, YEL_L)],
    drones: [[330, 90], [760, 100], [1100, 84], [1460, 100], [1720, 90]],
    turrets: [430, 1100, 1500],
    troopers: [[320, 420], [560, 650], [760, 860], [980, 1080], [1200, 1300], [1420, 1520], [1680, 1780], [1850, 1950]],
    /** droni vedetta col faro [x0, x1, quota sul suolo] */
    searchers: [[540, 900, 112], [1180, 1560, 118], [1600, 1730, 112]],
    hearts: [[24, 22], [126, 20], [212, 20]],
    /** scatole di razzi a terra [tile x] */
    flares: [14, 98, 152, 205],
    capsules: [[380, 70], [1300, 80]],
    /** il boss: nel piazzale in fondo un trasformatore si alza su due gambe (vedi mechStep) */
    boss: { kind: 'trasformatore', name: 'IL TRASFORMATORE', trigger: 1800, arena: [1776, 2256], x: 2160 },
  },
  {
    // il porto dei pescatori del sud, un pomeriggio di libeccio che scivola verso il tramonto: banchina di calcare,
    // case a pastello col bucato, il mercato del pesce con le tende a strisce (ci si rimbalza sopra), reti stese,
    // gozzi ormeggiati nelle darsene. Il vento arriva a raffiche: le bandierine si tendono un attimo prima, poi
    // spinge l'eroina in aria, ora contro ora a favore. Gabbiani-drone in picchiata, sommozzatori dall'acqua.
    id: 'pescatori', name: 'IL PORTO DEI PESCATORI', cols: 274, rows: 34, water: true, day: true,
    segs: segsFromPits(274, 28, [[46, 6], [98, 7], [150, 6], [196, 7], [246, 24]]),
    /** nei vuoti: un gozzo ormeggiato (galleggia, ci si sale) con la scaletta, o una boa; e chi c'è sott'acqua */
    gaps: [{ boat: true, ladder: -1 }, { boat: true, ladder: 1, diver: true }, { buoy: 'red', diver: true }, { boat: true, ladder: 1, diver: true }, { boss: true }],
    /** cassette del pesce e nasse impilate */
    blocks: [[30, 4, 2], [74, 5, 3], [124, 6, 2], [178, 4, 3], [222, 6, 2]],
    /** balconi e pergolati, in alto: ci si arriva rimbalzando sulle tende */
    catwalks: [[9, 12, 19], [82, 12, 19], [136, 12, 19], [226, 10, 20]],
    /** i banchi del mercato [tile x, larghezza]: la tenda a strisce è un trampolino a 3 tile dal suolo */
    stalls: [[12, 6], [86, 6], [140, 6], [229, 6]],
    /** reti stese ad asciugare fra due pali [tile x, larghezza] */
    nets: [[56, 5], [108, 5], [160, 6], [210, 5]],
    lamps: [6, 56, 110, 160, 214], goal: 244,
    /** le case [x, w, h] in px: facciate a pastello, balconi, persiane, il bucato steso e le bandierine della festa */
    walls: [[20, 150, 110], [430, 160, 120], [600, 150, 100], [860, 170, 116], [1040, 130, 104], [1262, 160, 118], [1430, 120, 100], [1650, 160, 112], [1830, 140, 106]],
    signs: [SIGN('PESCHERIA', SEA, SUN_L), SIGN('BAR', RED, SUN_L), SIGN('TRATTORIA', OCHRE, SUN_L), SIGN('TABACCHI', SEA, SUN_L), SIGN('GELATI', ROSE, SUN_L)],
    /** il vento: ogni `period` s una raffica di `len` s, annunciata `warn` s prima; `push` = spinta in aria (px/s²) */
    gusts: { period: 8, len: 2.6, warn: 1.4, push: 300 },
    gulls: [[300, 110], [700, 100], [1000, 112], [1350, 100], [1720, 110], [1900, 104]],
    drones: [[560, 100], [1480, 94]],
    turrets: [256, 1780],
    troopers: [[470, 560], [860, 980], [1290, 1400], [1640, 1760]],
    hearts: [[86, 19], [140, 19], [229, 20]],
    /** il boss: il peschereccio corazzato entra nella bocca del porto quando si passa `trigger`; la camera si chiude
     * sull'arena [x0, x1] e un muro invisibile alle spalle impedisce di tornare indietro */
    boss: { kind: 'peschereccio', name: 'IL PESCHERECCIO CORAZZATO', trigger: 1760, arena: [1712, 2192], x: 2076 },
    capsules: [[640, 80], [1500, 90]],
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
      for (const [s0, sw] of def.stalls || []) if (x >= s0 && x < s0 + sw && y === roof[s0] - 3) c = '-';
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
    const y = def.day ? base - px(58) : def.id !== 'tetti' ? base - h + 14 : base - 18 - h + Math.round((h - 10) / 2);
    return { ...sg, x: x + Math.round((w - tw) / 2), y, w: tw, h: 10 };
  });
  return {
    def, id: def.id, name: def.name, rows: g, grid: parseGrid(g), worldW: cols * 8, worldH: rows * 8, cols, roof, gaps, blocks,
    catwalks: def.catwalks, lamps: def.lamps, goalX: def.goal * 8, roofY, topY, roofMin, signs,
    /** i banchi del mercato in px: [x0, x1, y della tenda] */
    stalls: (def.stalls || []).map(([s0, sw]) => [s0 * 8, (s0 + sw) * 8, (roof[s0] - 3) * 8]),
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

// di giorno (il porto dei pescatori): la foschia calda del pomeriggio, coi pavimenti di valore del preset 'day'
const STACK_DAY = layerStack({
  planes: [{ name: 'mid', z: 0.8 }, { name: 'far', z: 0.92 }],
  near: 1,
  // il paese di fondo sta sul piano PIÙ VICINO della pila, dove il preset 'day' alza il nero solo del 10%: restava
  // nitido e caldo come le case davanti e le due masse si fondevano (in scala di grigi tutto allo stesso grigio
  // medio). Pavimenti alzati e foschia color lilla dell'orizzonte: il fondo si allontana nel freddo
  haze: { preset: 'day', color: 0xd8a8b4, floor: { near: 0.34, far: 0.5 }, limit: false },
  quiet: true,
});
/** la pila di piani del livello @param {string} id */
const stackOf = (id) => (id === 'pescatori' ? STACK_DAY : STACK);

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
function paintSign(P, sg, off = false, day = false) {
  if (day) {                                             // di giorno: lettere dipinte su un'asse chiara
    P.brush({ z: Z.WALL - 0.015, occ: 0, emis: 0 });
    P.rect(sg.x - 4, sg.y - 3, sg.w + 8, sg.h + 6, WOOD[2]); P.rect(sg.x - 3, sg.y - 2, sg.w + 6, sg.h + 4, LIME[11]);
    P.brush({ z: Z.WALL - 0.02, occ: 0, emis: 0 });
    let dx = sg.x;
    for (const ch of sg.text) {
      const rows = glyph(ch);
      for (let r = 0; r < 5; r++) for (let c = 0; c < rows[r].length; c++) if (rows[r][c] === '#') P.rect(dx + c * 2, sg.y + r * 2, 2, 2, sg.ramp[1]);
      dx += rows[0].length * 2 + 2;
    }
    return;
  }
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
/** il fondale del porto dei pescatori: il promontorio coi paesi di calce e il faro, il mare col riverbero del sole
 * basso, le vele lontane @param {Level} L @param {number} seed */
function farDay(L, seed) {
  return {
    name: 'far', paint(/** @type {any} */ ctx) {
      const F = ctx.layers.far, top = new Int16Array(F.w), sea = F.h - px(46);
      for (let x = 0; x < F.w; x++) {                     // il profilo delle colline: ondulazioni lente
        const u = x / F.w, hgt = 0.3 + 0.16 * Math.sin(u * 9.1 + 0.7) + 0.08 * Math.sin(u * 23.7 + 2.1) + 0.04 * Math.sin(u * 61 + (seed % 7));
        top[x] = Math.round(sea - F.h * Math.max(0.06, hgt) * 0.9);
      }
      const hill = shapeFn(0, 0, F.w, F.h, (x, y) => (y >= top[x] && y < sea ? 1 : 0));
      paintSurface(F, hill, formFlat(), { ramp: OLIVE, body: 3, pattern: patternOf('grain', { cell: [px(24), px(6)], small: 0, seed }), detail: STACK_DAY.planes[1].detail, seed });
      F.brush({ occ: 0, emis: 0 });
      for (let k = 0; k < 160; k++) {                     // i paesi: cubetti di calce a grappoli, l'ombra a sinistra
        const x = Math.floor(hash1(k + 40, seed) * (F.w - 6));
        if (hash1(Math.floor(x / px(90)), seed + 3) < 0.45) continue;
        const y = top[x + 2] + 2 + Math.floor(hash1(k + 90, seed) * px(10)), w = 3 + Math.floor(hash1(k + 130, seed) * 3);
        if (y + 3 >= sea) continue;
        F.rect(x, y, w, 3, LIME[10]); F.rect(x, y, 1, 3, LIME[6]);
        if (hash1(k + 170, seed) < 0.3) F.rect(x + 1, y + 1, 1, 1, LIME[3]);
      }
      for (let fx = px(140); fx < F.w - 10; fx += px(620)) {    // il faro sul promontorio
        const ty = top[fx] - px(14);
        F.rect(fx, ty, 3, px(14), LIME[11]); F.rect(fx, ty + 3, 3, 1, RED[1]); F.rect(fx, ty + 7, 3, 1, RED[1]);
        F.rect(fx - 1, ty - 2, 5, 2, STONE[3]);
      }
      for (let y = sea; y < F.h; y++) { const u = (y - sea) / (F.h - sea); F.rect(0, y, F.w, 1, SEA[Math.round(7 - u * 4)]); }
      F.rect(0, sea, F.w, 1, SEA[9]);
      F.brush({ occ: 0, emis: 110 });                     // il riverbero del sole sull'acqua, a strisce
      for (let k = 0; k < 160; k++) {
        const rx = Math.floor(hash1(k + 810, seed) * (F.w - 8)), ry = sea + 2 + Math.floor(hash1(k + 850, seed) ** 1.6 * (F.h - sea - 4));
        F.rect(rx, ry, 2 + Math.floor(hash1(k + 870, seed) * 6), 1, k % 4 ? WARM[2] : WARM[3]);
      }
      F.brush({ occ: 0, emis: 0 });
      for (let k = 0; k < 9; k++) {                        // vele lontane
        const vx = Math.floor(hash1(k + 900, seed) * (F.w - 10)), vy = sea + 3 + Math.floor(hash1(k + 920, seed) * px(14));
        for (let r = 0; r < 6; r++) F.rect(vx + 2, vy - 6 + r, Math.max(1, Math.round(r * 0.6)), 1, LIME[11]);
        F.rect(vx, vy, 6, 1, WOOD[2]);
      }
    },
  };
}

/** il paese che sale dietro il porto: case a cubo su tre file, intonaco a pastello, persiane verdi; il campanile
 * con la cupola di maiolica @param {Level} L @param {number} seed */
function midDay(L, seed) {
  return {
    name: 'mid', paint(/** @type {any} */ ctx) {
      const M = ctx.layers.mid, detail = STACK_DAY.planes[0].detail, RAMPS = [OCHRE, ROSE, LIME, ROSE, LIME];
      for (let row = 2; row >= 0; row--) {
        const base = M.h - row * px(34);
        for (let i = 0, x = -px(10) + row * px(23); x < M.w; i++) {
          const w = px(34) + Math.round(hash1(i * 3 + row * 97, seed) * px(30)), h = px(30) + Math.round(hash1(i * 5 + row * 31, seed) * px(26));
          const top = base - h, ramp = RAMPS[Math.floor(hash1(i * 7 + row * 13, seed) * RAMPS.length)];
          if (hash1(i * 11 + row, seed + 5) < 0.12) { x += w; continue; }
          const lit = ramp === LIME ? 9 : 5;                 // masse chiare: le dà profondità la foschia, non il dettaglio
          paintSurface(M, shapeRect(x, top, w, h), formFlat({ origin: [x, top] }), stuff(ramp, lit, 'grain', [px(20), px(6)], seed + i + row * 50, { detail, wear: 0.1 }));
          M.brush({ occ: 0 });
          M.rect(x, top - 2, w, 2, ARDESIA[3]);              // la linea del tetto d'ardesia
          M.rect(x, top, 2, h, ramp[lit - 2]);
          for (let wy = top + px(10); wy < base - px(12); wy += px(16))   // poche finestre, in colonna, senza persiane
            for (let wx = x + px(8); wx < x + w - px(8); wx += px(14)) {
              if (hash1(wx * 13 + wy, seed) < 0.55) continue;
              M.rect(wx, wy, 2, 3, ramp[lit - 3]);
            }
          x += w + (hash1(i + row * 3, seed) < 0.3 ? px(6) : 0);
        }
      }
      for (let i = 0, x = px(260); x < M.w - px(40); i++, x += px(900) + Math.round(hash1(i, seed) * px(300))) {
        const w = px(20), h = Math.round(M.h * 0.62), top = M.h - h;
        paintSurface(M, shapeRect(x, top, w, h), formFlat({ origin: [x, top] }), stuff(LIME, 6, 'courses', [px(10), px(6)], seed + i, { detail }));
        M.brush({ occ: 0 });
        M.rect(x + px(6), top + px(10), px(8), px(12), STONE[1]);
        M.rect(x + px(9), top + px(12), px(2), px(5), YEL[1]);
        const cx = x + w / 2, R = w / 2 + 2;
        for (let y = 0; y < R; y++) { const hw = Math.round(Math.sqrt(R * R - y * y)); M.rect(Math.round(cx - hw), top - y, hw * 2, 1, y % 3 === 0 ? YEL[2] : TEAL[4]); }
        M.rect(Math.round(cx), top - R - px(6), 1, px(6), STONE[4]); M.rect(Math.round(cx) - 1, top - R - px(4), 3, 1, STONE[4]);
      }
      bakeOcclusion(M);
    },
  };
}

/** @param {Level} L @param {number} seed */
function farStage(L, seed) {
  if (L.def.day) return farDay(L, seed);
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
  if (L.def.day) return midDay(L, seed);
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

/** le darsene: il muro che scende in acqua, l'acqua, parabordi, bitte, luci di navigazione, la scaletta
 * @param {any} P @param {any} s @param {Level} L @param {number} seed @param {number[]} wallRamp @param {number[]} waterRamp
 * @param {number} waterBody @param {number} waterLine */
function paintDarsene(P, s, L, seed, wallRamp, waterRamp, waterBody, waterLine) {
  // le darsene: muro di banchina che scende in acqua con la riga delle alghe, parabordi di gomma appesi, bitte con la
  // cima tesa di traverso, ferri d'armatura che spuntano dal cemento rotto, la scaletta arrugginita dove c'è
  for (const gp of L.gaps) {
    const x0 = gp.x0 * 8, x1 = (gp.x0 + gp.w) * 8, top = gp.rl * 8, water = top + WATER_D;
    // il muro di fondo della darsena: cemento scuro che scende fino all'acqua, la riga delle alghe, i colatoi
    paintSurface(P, shapeRect(x0, top + 2, x1 - x0, water - top - 1), formFlat({ origin: [x0, top] }), stuff(wallRamp, 3, 'courses', [px(10), px(5)], seed + gp.x0, { occ: 0 }), { z: Z.WALL });
    P.brush({ z: Z.WALL - 0.01, occ: 0 });
    P.rect(x0, water - 4, x1 - x0, 4, TEAL[1]); P.rect(x0, water - 5, x1 - x0, 1, TEAL[2]);
    for (let k = x0 + 5; k < x1 - 3; k += 11) P.rect(k, water - 8 - Math.floor(hash1(k, seed) * 6), 1, 4 + Math.floor(hash1(k + 1, seed) * 4), TEAL[2]);
    paintSurface(P, shapeRect(x0, water, x1 - x0, s.h - water), formFlat(),
      { ramp: waterRamp, body: waterBody, occ: 255, light: { reflect: 0.7, receive: 0.4, gloss: 0.9 } }, { z: Z.SURFACE });
    P.brush({ z: Z.SURFACE, occ: 255 }); P.rect(x0, water, x1 - x0, 1, waterRamp[waterLine]);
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
  // i magazzini sul fondo, con portoni bui (occ 0: lampioni e insegne ci stendono la loro luce)
  L.def.walls.forEach(([x, w, h], i) => paintMagazzino(P, x, w, h, floorY, seed, i));
  paintDarsene(P, s, L, seed, STONE, TEAL, 1, 4);
  paintShared(P, L, seed);
}

/** Il magazzino del porto, di notte: fronte di mattoni coi pilastri in rilievo (prendono il lampione sul fianco che
 * lo guarda), cornicione, timpano con la lamiera ondulata, il fianco in ombra, il portone di carico con la serranda a
 * metà e la trave d'acciaio, le finestrelle alte (una rotta, una accesa) e il pluviale. Il portone resta buio (occ 0):
 * lampioni e insegne ci stendono la loro luce @param {any} P @param {number} x @param {number} w @param {number} h
 * @param {number} floorY @param {number} seed @param {number} i */
function paintMagazzino(P, x, w, h, floorY, seed, i) {
  const y = floorY - h, ZW = Z.WALL, ZN = Z.WALL - 0.012, r = (/** @type {number} */ a) => hash1(i * 53 + a * 11, seed + 707);
  const wall = shapeEdge(shapeRect(x, y, w, h), { kind: 'chip', sides: 'top', seed: seed + x });
  paintSurface(P, wall, formFlat({ origin: [x, y] }), stuff(STONE, 4, 'courses', [px(16), px(6)], seed + x, { occ: 0, wear: 0.2 }), { z: ZW });
  // il fianco sinistro, girato via dalla camera: un passo più scuro e la normale verso sinistra
  const SW = 5;
  paintSurface(P, shapeRect(x - SW, y + 4, SW, h - 4), formPlane({ origin: [x - SW, y], axes: [1, 0, 0, 1], normal: [-0.85, 0] }),
    stuff(STONE, 3, 'courses', [px(16), px(6)], seed + x + 1, { occ: 0 }), { z: ZW });
  // il timpano: un tetto a due falde di lamiera ondulata sopra il cornicione
  const rh = Math.max(8, Math.round(w * 0.07));
  P.brush({ z: ZW, occ: 0 });
  buildRoof(P, { x: x - 3, y: y - rh, w: w + 6, h: rh, kind: 'pitched', ramp: STONE.slice(2, 12), rows: 'plank', pitch: 3, seed: seed + x, eave: 1, cap: 1 });
  // il cornicione: una fascia di mattoni a sbalzo, in luce sopra, in ombra sotto
  band(P, x - 2, y, w + 4, 1, STONE[9], 0, -0.8, ZN); band(P, x - 2, y + 1, w + 4, 2, STONE[6], 0, 0, ZN);
  band(P, x - 1, y + 3, w + 2, 1, STONE[2], 0, 0.7, ZN);
  // i pilastri: ogni ~56 px una lesena di mattoni che sporge, coi due spigoli che guardano ai lati
  const n = Math.max(2, Math.round(w / 56)), d0 = x + Math.round(w * 0.3) - 4, d1 = d0 + px(30) + 8;   // (il portone)
  for (let k = 0; k <= n; k++) {
    const px0 = Math.round(x + (w - 6) * k / n);
    if (px0 + 6 > d0 && px0 < d1) continue;                                              // niente pilastro sul portone
    band(P, px0, y + 4, 6, h - 4, STONE[5], 0, 0, ZN + 0.004);
    band(P, px0, y + 4, 1, h - 4, STONE[7], -0.7, 0, ZN + 0.004); band(P, px0 + 5, y + 4, 1, h - 4, STONE[3], 0.7, 0, ZN + 0.004);
    for (let cy = y + 8; cy < floorY - 2; cy += 6) band(P, px0, cy, 6, 1, STONE[3], 0, 0.4, ZN + 0.003);
  }
  // le finestrelle alte sotto la gronda: vetri scuri a griglia, una rotta (il buco più nero), una accesa
  const wy = y + 10, ww = 10, wh = 7;
  for (let k = 0; k < n; k++) {
    const cx = Math.round(x + (w - 6) * (k + 0.5) / n) + 3;
    for (const dx of [-12, 2]) {
      const wx = cx + dx, v = r(k * 2 + (dx > 0 ? 1 : 0));
      if (wx < x + 8 || wx + ww > x + w - 8) continue;
      band(P, wx - 1, wy - 1, ww + 2, 1, STONE[2], 0, 0.6, ZW - 0.002);            // l'architrave in ombra
      if (v < 0.12) { P.brush({ z: ZW - 0.003, occ: 0, emis: 160 }); P.rect(wx, wy, ww, wh, WARM[1]); P.rect(wx + 1, wy + 1, ww - 2, 2, WARM[2]); P.brush({ emis: 0 }); }
      else { P.brush({ z: ZW - 0.003, occ: 0 }); P.rect(wx, wy, ww, wh, STONE[v < 0.3 ? 0 : 1]); }
      P.brush({ z: ZW - 0.004, occ: 0 });
      for (let q = wx + 3; q < wx + ww; q += 3) P.rect(q, wy, 1, wh, STONE[3]);
      P.rect(wx, wy + 3, ww, 1, STONE[3]);
      if (v >= 0.12 && v < 0.3) { P.rect(wx + 4, wy + 1, 2, 3, STONE[0]); }          // il vetro rotto
      band(P, wx - 1, wy + wh, ww + 2, 1, STONE[8], 0, -0.7, ZN);                     // il davanzale
    }
  }
  // il portone di carico: il vano buio, la trave d'acciaio sopra, la serranda ondulata tirata su a metà
  const dx = x + Math.round(w * 0.3), dw = px(30), dh = px(42);
  P.brush({ z: ZW - 0.002, occ: 0 });
  P.rect(dx, floorY - dh, dw, dh, STONE[1]);
  const sh = Math.round(dh * (0.35 + r(9) * 0.25));                                     // la serranda a metà
  for (let q = 0; q < sh; q++) band(P, dx, floorY - dh + q, dw, 1, STONE[q % 3 === 0 ? 4 : 6], 0, q % 3 === 0 ? 0.45 : -0.25, ZW - 0.004);
  band(P, dx, floorY - dh + sh, dw, 1, STONE[8], 0, 0.3, ZW - 0.004);                  // il bordo della serranda
  band(P, dx - 3, floorY - dh - 3, dw + 6, 1, RUST[5], 0, -0.8, ZN); band(P, dx - 3, floorY - dh - 2, dw + 6, 2, RUST[3], 0, 0, ZN);
  band(P, dx - 3, floorY - dh, dw + 6, 1, RUST[1], 0, 0.7, ZN);
  band(P, dx - 2, floorY - dh, 2, dh, STONE[7], -0.6, 0, ZN); band(P, dx + dw, floorY - dh, 2, dh, STONE[3], 0.6, 0, ZN);   // gli stipiti
  // il pluviale lungo lo spigolo destro
  band(P, x + w - 4, y + 2, 1, h - 2, STONE[8], -0.6, 0, ZN - 0.002); band(P, x + w - 3, y + 2, 1, h - 2, STONE[4], 0.6, 0, ZN - 0.002);
  P.brush({ z: ZW, occ: 0, nx: 0, ny: 0, emis: 0 });
}

/** Il capannone della centrale: pannelli di cemento con le lesene in rilievo, il fianco, le finestre a nastro spente
 * coi davanzali e l'architrave in ombra, il tetto a shed (falde in luce, vetrate buie verso nord) @param {any} P
 * @param {any} s @param {number} x @param {number} w @param {number} h @param {number} base @param {number} seed */
function paintCapannone(P, s, x, w, h, base, seed) {
  const y = base - h, ZW = Z.WALL, ZN = Z.WALL - 0.012;
  paintSurface(P, shapeEdge(shapeRect(x, y, w, s.h - y), { kind: 'chip', sides: 'top', seed: seed + x }), formFlat({ origin: [x, y] }),
    stuff(STONE, 3, 'courses', [px(22), px(14)], seed + x, { occ: 0, wear: 0.25 }), { z: ZW });
  const SW = 5;
  paintSurface(P, shapeRect(x - SW, y + 3, SW, s.h - y - 3), formPlane({ origin: [x - SW, y], axes: [1, 0, 0, 1], normal: [-0.85, 0] }),
    stuff(STONE, 2, 'courses', [px(22), px(14)], seed + x + 1, { occ: 0 }), { z: ZW });
  // il tetto a shed: denti con la falda lunga in luce e la vetrata verticale buia
  const tw = 22, th = 9;
  P.brush({ z: ZW, occ: 0 });
  for (let tx = x - 2; tx < x + w; tx += tw) {
    const tww = Math.min(tw, x + w + 2 - tx);
    for (let q = 0; q < th; q++) {
      const run = Math.round(tww * (q + 1) / th), yy = y - th + (th - 1 - q);
      band(P, tx + tww - run, yy, Math.max(0, run - 3), 1, STONE[q === th - 1 ? 8 : 5 + (q & 1)], 0.25, -0.75, ZW - 0.003);
    }
    band(P, tx + tww - 3, y - th, 3, th, STONE[1], 0, 0, ZW - 0.004);                    // la vetrata, buia
    band(P, tx + tww - 3, y - th, 3, 1, STONE[6], 0, -0.6, ZW - 0.005);
  }
  band(P, x - 2, y, w + 4, 1, STONE[8], 0, -0.8, ZN); band(P, x - 2, y + 1, w + 4, 1, STONE[2], 0, 0.7, ZN);
  // le lesene fra i pannelli
  for (let k = x + 30; k < x + w - 6; k += 48) {
    band(P, k, y + 2, 4, s.h - y - 2, STONE[4], 0, 0, ZN + 0.004);
    band(P, k, y + 2, 1, s.h - y - 2, STONE[6], -0.7, 0, ZN + 0.004); band(P, k + 3, y + 2, 1, s.h - y - 2, STONE[2], 0.7, 0, ZN + 0.004);
  }
  // le finestre a nastro: vetri spenti a montanti, l'architrave in ombra, il davanzale in luce
  for (let wy = y + 30; wy < base - 24; wy += 22) {
    band(P, x + 8, wy - 1, w - 16, 1, STONE[1], 0, 0.6, ZW - 0.002);
    P.brush({ z: ZW - 0.003, occ: 0 });
    P.rect(x + 8, wy, w - 16, 7, STONE[1]);
    for (let k = x + 8; k < x + w - 8; k += 10) P.rect(k, wy, 1, 7, STONE[4]);
    band(P, x + 7, wy + 7, w - 14, 1, STONE[7], 0, -0.75, ZN);
  }
}

/** una pila di cassette del pesce (legno e plastica blu) sopra un blocco della griglia
 * @param {any} P @param {number} x @param {number} y @param {number} w @param {number} h @param {number} seed */
function paintCrates(P, x, y, w, h, seed) {
  paintBox(P, x, y, w, h, Z.SURFACE - 0.01, WOOD, seed, OCC_CAST);
  P.brush({ z: Z.SURFACE - 0.012, occ: OCC_CAST });
  for (let cy = y, r = 0; cy < y + h; cy += 8, r++)
    for (let cx = x + ((r & 1) ? 4 : 0), k = 0; cx < x + w - 2; cx += 16, k++) {
      const cw = Math.min(16, x + w - cx), blue = hash1(cx * 7 + cy, seed) < 0.4, ramp = blue ? SEA : WOOD;
      P.rect(cx, cy, cw, 8, ramp[blue ? 5 : 4]);
      P.rect(cx, cy, cw, 1, ramp[blue ? 8 : 6]); P.rect(cx, cy + 7, cw, 1, ramp[2]); P.rect(cx, cy, 1, 8, ramp[2]);
      if (cw > 8) P.rect(cx + Math.round(cw / 2) - 2, cy + 2, 4, 2, ramp[1]);        // la maniglia
    }
}

// ---- Le case del porto dei pescatori: una SCHIERA LIGURE (Camogli). Case alte e strette accostate, intonaco nei
//      colori forti della riviera, tetti d'ardesia, cornici e finte finestre dipinte, persiane verdi, portici e
//      botteghe al piano terra. Volumi veri: cornicione, gronda, marcapiano, davanzali, timpani e balconi hanno la loro
//      normale e il fianco di una casa più alta della vicina guarda a sinistra, lontano dal sole basso: li modella la
//      luce del motore, mai un'ombra dipinta. Una sola funzione pura (schiera) decide le case, e la leggono la pittura,
//      le insegne e le stoffe: non possono andare fuori registro.

/** altezza del piano terra (botteghe, portici) e delle sue aperture, in px */
const GH = 46, DOOR_H = 30;
/** l'intonaco delle case, nell'ordine dell'indice `ci` di schiera(): [rampa, passo del corpo] */
const LIG_MURI = () => [[ROSSO_LIG, 4], [OCHRE, 4], [ARANCIO_LIG, 4], [ROSE, 4], [SALVIA, 4], [LIME, 9]];

/** @typedef {{ x: number, w: number, h: number, k: number, ci: number, fh: number, floors: number, cols: number, cx: number[], r: (a: number) => number }} Casa */

/** La schiera ligure di un blocco [x, w, h]: case strette e alte, accostate, ognuna coi suoi piani e le sue colonne di
 * finestre. Funzione pura del blocco (nessun rng del gioco) @param {number} x @param {number} w @param {number} h
 * @param {number} i @returns {Casa[]} */
function schiera(x, w, h, i) {
  /** @type {Casa[]} */ const out = [];
  let cx = x, k = 0, prev = -1;
  while (cx < x + w - 1) {
    const kk = k, r = (/** @type {number} */ a) => hash1(i * 97 + kk * 13 + a * 7, 811);
    const left = x + w - cx;
    let hw = 36 + Math.round(r(1) * 22);
    if (left <= 64) hw = left; else if (left - hw < 32) hw = Math.round(left / 2);
    const hh = Math.round(clamp(h + (r(2) - 0.4) * 44, 96, 150));
    let ci = Math.floor(r(3) * 6);
    if (ci === prev) ci = (ci + 1 + Math.floor(r(4) * 5)) % 6;
    prev = ci;
    const fh = 21 + Math.floor(r(5) * 4), floors = Math.max(2, Math.floor((hh - GH - 8) / fh)), cols = hw >= 52 ? 3 : 2;
    const m = Math.round(hw * 0.2), xs = [];
    for (let j = 0; j < cols; j++) xs.push(Math.round(cx + m + ((hw - 2 * m) * (j + 0.5)) / cols));
    out.push({ x: cx, w: hw, h: hh, k, ci, fh, floors, cols, cx: xs, r });
    cx += hw; k++;
  }
  return out;
}

/** dove stendere il bucato in una schiera: fra la prima e l'ultima finestra di una casa a più piani, al davanzale del
 * secondo piano @param {Casa[]} cs @param {number} floorY */
function bucatoDi(cs, floorY) {
  const c = cs.find((q) => q.floors >= 3 && q.r(11) < 0.7) || cs.find((q) => q.floors >= 2) || cs[0];
  return { x0: c.cx[0] - 2, x1: c.cx[c.cols - 1] + 2, y: floorY - GH - c.fh - 2 };
}

/** una fascia con la sua normale (cornicione, marcapiano, davanzale, balcone) @param {any} P */
function band(P, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ c, /** @type {number} */ nx, /** @type {number} */ ny, /** @type {number} */ z) {
  P.brush({ z, occ: 0, nx, ny }); P.rect(x, y, w, h, c); P.brush({ nx: 0, ny: 0 });
}

/** le persiane chiuse in un vano [x, y, w, h]: stecche (una fila su due guarda in giù, un passo più scura) e la
 * fessura fra le due ante @param {any} P */
function persiane(P, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ z, painted = false) {
  for (let j = 0; j < h; j++) {
    const slat = (j & 1) === 1;
    band(P, x, y + j, w, 1, VERDE_P[slat ? 2 : 3 + (painted ? 1 : 0)], 0, slat && !painted ? 0.45 : 0, z);
  }
  band(P, x + (w >> 1), y, 1, h, VERDE_P[1], 0, 0, z - 0.001);
}

/** Una casa della schiera. Il fronte guarda chi gioca (intonaco con la grana e la salsedine), il resto sono
 * superfici con la loro normale: la luce le distingue @param {any} P @param {Casa} c @param {Casa | null} prev
 * @param {number} floorY @param {number} seed @param {number[] | null} shop la bottega [x0, x1]: la casa che ci sta
 * sopra lascia a lei il piano terra */
function paintCasaLigure(P, c, prev, floorY, seed, shop) {
  const [ramp, body] = LIG_MURI()[c.ci], top = floorY - c.h, x = c.x, w = c.w, ZW = Z.WALL, ZD = Z.WALL - 0.006, ZN = Z.WALL - 0.012;
  const CREAM = LIME, cr = ramp === LIME ? 6 : 10;                 // cornici color calce (sulla casa bianca: grigie)
  // il fronte: intonaco con la grana, un poco di usura; occ 0 (è un fondo: lampioni e sole ci stendono la luce)
  paintSurface(P, shapeRect(x, top, w, c.h), formFlat({ origin: [x, top] }), stuff(ramp, body, 'grain', [px(20), px(5)], seed + x, { occ: 0, wear: 0.15 }), { z: ZW });
  // il fianco, dove la casa supera la vicina di sinistra (o apre la schiera): guarda a sinistra, lontano dal sole
  const exp = prev ? c.h - prev.h : c.h;
  if (exp > 3) {
    const sw = 4, sy = top, sh = exp;
    paintSurface(P, shapeRect(x - sw, sy, sw, sh), formPlane({ origin: [x - sw, sy], axes: [1, 0, 0, 1], normal: [-0.8, 0] }),
      stuff(ramp, body, 'grain', [px(20), px(5)], seed + x + 1, { occ: 0, wear: 0.15 }), { z: ZW });
    band(P, x - sw, sy, sw, 1, ramp[body + 1], -0.5, -0.6, ZD);
  }
  // le lesene dipinte agli spigoli e lo zoccolo con la salsedine (pittura sul muro: solo colore)
  P.brush({ z: ZD, occ: 0 });
  if (c.r(6) < 0.35) for (const lx of [x, x + w - 3]) { P.rect(lx, top + 4, 3, c.h - 4 - GH, CREAM[cr]); P.rect(lx + (lx === x ? 3 : -1), top + 4, 1, c.h - 4 - GH, ramp[body - 1]); }
  // zoccolo, scrostature e crepa stanno SUL piano del muro (a pari profondità vince l'ultima pittura): un vano più
  // indietro dipinto dopo, sopra di loro, deve passare il test di profondità
  P.brush({ z: ZW, occ: 0 });
  for (let i = 0; i < w; i++) {
    const zh = 4 + Math.round(hash1(x + i, seed + 3) * 2 + Math.sin((x + i) * 0.21) * 1.5);
    P.rect(x + i, floorY - zh, 1, zh, ramp[body - 1]);
    if (hash1(x + i, seed + 4) < 0.18) P.rect(x + i, floorY - zh - 2, 1, 2, ramp[body - 1]);
  }
  // le scrostature: l'intonaco caduto lascia la pietra (una o due chiazze irregolari, il labbro in alto in ombra)
  for (let q = 0; q < (c.r(12) < 0.5 ? 1 : 0); q++) {
    const pw = 5 + Math.floor(c.r(13 + q) * 7), ph = 3 + Math.floor(c.r(15 + q) * 4);
    const pxx = x + 4 + Math.floor(c.r(17 + q) * (w - pw - 8)), pyy = top + 10 + Math.floor(c.r(19 + q) * (c.h - GH - 20));
    for (let j = 0; j < ph; j++) {
      const a = Math.round(hash1(j + q * 9, seed + x) * 2), b = Math.round(hash1(j + q * 9 + 5, seed + x) * 2);
      band(P, pxx + a, pyy + j, pw - a - b, 1, LIME[j === 0 ? 3 : 5 + ((j + a) & 1)], 0, j === 0 ? 0.5 : 0, ZW);
    }
  }
  // una crepa che scende da un davanzale
  if (c.r(21) < 0.35) {
    let qx = c.cx[0] + 3, qy = floorY - GH - c.fh + 18;
    P.brush({ z: ZW, occ: 0 });
    for (let j = 0; j < 10 + Math.floor(c.r(22) * 8); j++) { P.rect(qx, qy + j, 1, 1, ramp[body - 2]); if (hash1(j, seed + x + 9) < 0.35) qx += hash1(j, seed + x + 10) < 0.5 ? -1 : 1; }
  }
  // il cornicione: modanatura in luce sopra, la gola in ombra sotto, i dentelli
  band(P, x - 1, top, w + 2, 1, CREAM[cr + 1], 0, -0.8, ZN);
  band(P, x - 1, top + 1, w + 2, 1, CREAM[cr], 0, 0, ZN);
  band(P, x, top + 2, w, 1, CREAM[cr - 3], 0, 0.7, ZN);
  for (let i = 1; i < w - 1; i += 3) band(P, x + i, top + 3, 2, 1, CREAM[cr - 1], 0, 0.3, ZN);
  band(P, x, top + 4, w, 1, ramp[body - 1], 0, 0.6, ZD);           // l'ombra della gronda sull'intonaco
  // il marcapiano sopra le botteghe
  band(P, x, floorY - GH - 2, w, 1, CREAM[cr + 1], 0, -0.7, ZN);
  band(P, x, floorY - GH - 1, w, 1, CREAM[cr - 2], 0, 0.6, ZN);
  // i piani: finestre allineate per colonna, ognuna di un tipo, con la cornice dipinta e il davanzale vero
  for (let f = 1; f <= c.floors; f++) {
    const yb = floorY - GH - (f - 1) * c.fh, wy = yb - c.fh + 5, ww = 7, wh = 12;
    if (wy < top + 7) break;
    for (let j = 0; j < c.cols; j++) {
      const wx = c.cx[j] - (ww >> 1), v = hash1(c.k * 31 + f * 7 + j, seed + x + 77);
      const kind = v < 0.1 ? 'finta' : v < 0.14 ? 'murata' : v < 0.44 ? 'chiusa' : v < 0.64 ? 'socchiusa' : 'aperta';
      // la cornice dipinta (bianca, col filetto scuro) e, al piano nobile, il timpano in rilievo
      // (un anello, non un rettangolo pieno: il vano sta più indietro e la cornice piena lo coprirebbe)
      P.brush({ z: ZD, occ: 0 });
      P.rect(wx - 2, wy - 2, ww + 4, 2, CREAM[cr]); P.rect(wx - 2, wy, 2, wh, CREAM[cr]); P.rect(wx + ww, wy, 2, wh, CREAM[cr]);
      P.rect(wx - 2, wy - 2, ww + 4, 1, CREAM[cr - 2]);
      if (f === 1) { band(P, wx - 3, wy - 4, ww + 6, 1, CREAM[cr + 1], 0, -0.7, ZN); band(P, wx - 2, wy - 3, ww + 4, 1, CREAM[cr - 3], 0, 0.6, ZN); }
      if (kind === 'murata') { P.rect(wx, wy, ww, wh, ramp[body]); P.rect(wx + 1, wy + 1, ww - 2, wh - 2, ramp[body - 1]); continue; }
      if (kind === 'finta') {                                    // la finestra dipinta: persiane piatte, un'ombra finta
        persiane(P, wx, wy, ww, wh, ZD - 0.001, true);
        P.brush({ z: ZD - 0.001, occ: 0 }); P.rect(wx, wy, ww, 1, VERDE_P[1]); P.rect(wx + ww, wy + 1, 1, wh, ramp[body - 2]);
      } else if (kind === 'chiusa') persiane(P, wx, wy, ww, wh, ZW - 0.002);
      else {                                                     // il vano: vetro scuro, il capo in ombra, la croce
        for (let q = 0; q < wh; q++) band(P, wx, wy + q, ww, 1, q === 0 ? STONE[1] : STONE[2 + (q > wh / 2 ? 1 : 0)], 0, q === 0 ? 0.5 : 0, ZW - 0.002);
        band(P, wx + (ww >> 1), wy + 1, 1, wh - 1, STONE[4], 0, 0, ZW - 0.003); band(P, wx, wy + (wh >> 1), ww, 1, STONE[4], 0, 0, ZW - 0.003);
        if (kind === 'aperta') {                                 // le ante aperte, stese sul muro ai due lati
          for (const sx of [wx - 3, wx + ww]) for (let q = 0; q < wh; q++) band(P, sx, wy + q, 3, 1, VERDE_P[(q & 1) ? 2 : 3], sx < wx ? -0.2 : 0.2, 0, ZN);
        } else {                                                 // socchiusa: un'anta chiusa, l'altra girata verso di noi
          persiane(P, wx, wy, ww >> 1, wh, ZW - 0.004);
          for (let q = 0; q < wh; q++) band(P, wx + ww, wy + q, 2, 1, VERDE_P[(q & 1) ? 3 : 4], 0.6, 0, ZN);
        }
      }
      band(P, wx - 1, wy + wh, ww + 2, 1, CREAM[cr + 1], 0, -0.7, ZN);   // il davanzale
      // i balconi: al piano nobile metà delle finestre, ai piani alti qualcuno; soletta in luce, ombra sotto, mensole
      // e ringhiera di ferro aperta (il muro si vede fra le bacchette), qualche vaso di gerani
      if ((f === 1 && hash1(j + c.k * 5, seed + x + 88) < 0.5) || (f === 2 && hash1(j + c.k * 3, seed + x + 89) < 0.2)) {
        const by = wy + wh + 1, bx = wx - 5, bw = ww + 10;
        band(P, bx, by, bw, 1, CREAM[cr + 1], 0, -0.85, ZN - 0.002);
        band(P, bx, by + 1, bw, 1, CREAM[cr - 3], 0, 0.7, ZN - 0.002);
        band(P, bx + 2, by + 2, 2, 2, CREAM[cr - 2], 0, 0.6, ZN - 0.002); band(P, bx + bw - 4, by + 2, 2, 2, CREAM[cr - 2], 0, 0.6, ZN - 0.002);
        P.brush({ z: ZN - 0.004, occ: 0 });
        P.rect(bx, by - 7, bw, 1, STONE[2]);
        for (let rx = bx; rx < bx + bw; rx += 2) P.rect(rx, by - 6, 1, 6, STONE[(rx >> 1) % 3 ? 2 : 3]);
        if (hash1(j + f, seed + x + 90) < 0.6) for (let fx = bx + 1; fx < bx + bw - 3; fx += 5) {
          P.rect(fx, by - 10, 3, 3, RUST[4]); P.rect(fx - 1, by - 13, 5, 3, hash1(fx, seed) < 0.6 ? RED[2] : GREEN[1]);
          if (hash1(fx, seed + 1) < 0.5) P.rect(fx + 1, by - 14, 2, 1, RED[3]);
        }
      }
    }
  }
  // il sottotetto: una fila di finestrelle quadrate sotto il cornicione, sulle case che hanno spazio
  const attic = floorY - GH - c.floors * c.fh;
  if (attic - top >= 12) for (const ax of c.cx) { band(P, ax - 2, top + 6, 4, 4, STONE[2], 0, 0, ZW - 0.002); band(P, ax - 2, top + 6, 4, 1, STONE[1], 0, 0.5, ZW - 0.003); band(P, ax - 3, top + 10, 6, 1, CREAM[cr + 1], 0, -0.7, ZN); }
  // il pluviale lungo uno spigolo: due px di lamiera, quello verso il sole in luce
  if (c.r(23) < 0.5) {
    const dx = x + w - 3;
    band(P, dx, top + 3, 1, c.h - 3, STONE[5], -0.6, 0, ZN); band(P, dx + 1, top + 3, 1, c.h - 3, STONE[8], 0.6, 0, ZN);
    for (let by = top + 12; by < floorY - 4; by += 22) band(P, dx - 1, by, 4, 1, STONE[4], 0, -0.5, ZN);
  }
  // il piano terra: portico ad archi, portone di legno con la finestrella o saracinesca (la bottega la fa la schiera)
  const g = shop && c.x < shop[1] && c.x + c.w > shop[0] ? -1 : c.r(7), fy = floorY;
  if (g < 0) { /* la bottega */ } else if (g < 0.45) {                                                // il portico: archi tondi, il buio dentro
    const n = w >= 50 ? 2 : 1, aw = Math.min(16, Math.floor((w - 8) / n) - 4);
    for (let a = 0; a < n; a++) {
      const ax = Math.round(x + ((w - n * aw) / (n + 1)) * (a + 1) + a * aw), R = aw / 2;
      for (let yy = 0; yy < DOOR_H; yy++) {
        const dy = DOOR_H - yy, half = dy > DOOR_H - R ? Math.round(Math.sqrt(Math.max(0, R * R - (dy - (DOOR_H - R)) ** 2))) : R;
        const x0 = Math.round(ax + R - half), x1 = Math.round(ax + R + half), y = fy - dy;
        if (x1 <= x0) continue;
        band(P, x0, y, x1 - x0, 1, STONE[yy < 6 ? 1 : 2], 0, yy < 3 ? 0.4 : 0, ZW - 0.002);
      }
      band(P, Math.round(ax + R) - 1, fy - DOOR_H - 1, 3, 2, CREAM[cr + 1], 0, -0.4, ZN);   // la chiave dell'arco
    }
  } else if (g < 0.8) {                                          // il portone ad arco e una finestrella con l'inferriata
    const dw = 12, dx = x + Math.round(w * 0.22), R = dw / 2, dh = DOOR_H - 2;
    for (let yy = 0; yy < dh; yy++) {
      const dy = dh - yy, half = dy > dh - R ? Math.round(Math.sqrt(Math.max(0, R * R - (dy - (dh - R)) ** 2))) : R;
      const x0 = dx + R - half, x1 = dx + R + half;
      for (let xx = x0; xx < x1; xx++) band(P, xx, fy - dy, 1, 1, WOOD[(xx - dx) % 4 === 0 ? 1 : yy < 3 ? 2 : 3], 0, 0, ZW - 0.002);
    }
    band(P, dx - 1, fy - dh - 1, dw + 2, 1, CREAM[cr + 1], 0, -0.5, ZN);
    band(P, dx + 3, fy - 14, 1, 1, YEL[2], 0, 0, ZN);              // il pomolo d'ottone
    const wx = dx + dw + 6;
    if (wx + 8 < x + w - 3) { band(P, wx, fy - 24, 8, 8, STONE[2], 0, 0, ZW - 0.002); P.brush({ z: ZN, occ: 0 }); for (let q = wx + 1; q < wx + 8; q += 2) P.rect(q, fy - 24, 1, 8, STONE[4]); band(P, wx - 1, fy - 16, 10, 1, CREAM[cr + 1], 0, -0.7, ZN); }
  } else {                                                       // la saracinesca abbassata: lamiera ondulata
    const sx = x + 5, sw = w - 10;
    for (let yy = 0; yy < DOOR_H - 4; yy++) band(P, sx, fy - DOOR_H + 4 + yy, sw, 1, STONE[(yy % 3) === 0 ? 5 : 7], 0, (yy % 3) === 0 ? 0.4 : -0.2, ZW - 0.002);
    band(P, sx - 1, fy - DOOR_H + 3, sw + 2, 1, STONE[3], 0, 0.5, ZN);
  }
  // il tetto d'ardesia che sporge, la gronda, e un comignolo intonacato
  const rh = 6 + Math.floor(c.r(24) * 4);
  P.brush({ z: ZW, occ: 0 });
  buildRoof(P, { x: x - 2, y: top - rh, w: w + 4, h: rh, kind: exp > 3 && c.r(25) < 0.6 ? 'hip' : 'slope', top: [2, 1], ramp: ARDESIA, rows: 'shingle', pitch: 2, tab: 3, seed: seed + x, eave: 1, cap: 1 });
  if (c.r(26) < 0.7) {
    const kx = x + 6 + Math.floor(c.r(27) * (w - 16)), kh = 7 + Math.floor(c.r(28) * 5);
    paintBox(P, kx, top - rh - kh + 3, 5, kh, ZW - 0.02, ramp, seed + x + 5, 0, 'grain');
    band(P, kx - 1, top - rh - kh + 2, 7, 1, ARDESIA[6], 0, -0.7, ZW - 0.025); band(P, kx - 1, top - rh - kh + 3, 7, 1, ARDESIA[3], 0, 0.5, ZW - 0.025);
  }
  P.brush({ z: ZW, occ: 0, nx: 0, ny: 0 });
}

/** Una schiera intera: le case da sinistra a destra, poi la bottega sotto l'insegna (vetrina buia larga quanto
 * l'insegna, coi pilastri dove finisce una casa) @param {any} P @param {number} x @param {number} w @param {number} h
 * @param {number} i @param {number} floorY @param {number} seed @param {any} sign */
function paintSchiera(P, x, w, h, i, floorY, seed, sign) {
  const cs = schiera(x, w, h, i), bx0 = sign ? sign.x - 4 : 0, bx1 = sign ? sign.x + sign.w + 4 : 0;
  cs.forEach((c, k) => paintCasaLigure(P, c, k ? cs[k - 1] : null, floorY, seed, sign ? [bx0, bx1] : null));
  if (!sign) return;
  const ZW = Z.WALL - 0.003;
  for (let yy = 0; yy < DOOR_H; yy++) band(P, bx0, floorY - DOOR_H + yy, bx1 - bx0, 1, STONE[yy < 2 ? 1 : yy < 12 ? 2 : 3], 0, yy < 2 ? 0.5 : 0, ZW);
  const mid = Math.round((bx0 + bx1) / 2);                       // la porta a vetri in mezzo e le vetrine ai lati
  band(P, mid - 5, floorY - DOOR_H + 3, 10, DOOR_H - 3, STONE[4], 0, 0, ZW - 0.001); band(P, mid - 4, floorY - DOOR_H + 4, 8, DOOR_H - 4, STONE[2], 0, 0, ZW - 0.002);
  band(P, mid, floorY - DOOR_H + 4, 1, DOOR_H - 4, STONE[4], 0, 0, ZW - 0.003);
  for (const c of cs) for (const bx of [c.x, c.x + c.w - 3]) if (bx > bx0 + 2 && bx < bx1 - 4) band(P, bx, floorY - DOOR_H, 3, DOOR_H, LIG_MURI()[c.ci][0][LIG_MURI()[c.ci][1]], 0, 0, ZW - 0.004);
  band(P, bx0 - 1, floorY - DOOR_H - 1, bx1 - bx0 + 2, 1, LIME[11], 0, -0.5, Z.WALL - 0.012);
}

/** un banco del mercato del pesce: gambe, bancone col ghiaccio e il pesce, la tenda a strisce (dove si rimbalza)
 * @param {any} P @param {number} x0 @param {number} x1 @param {number} ty @param {number} floorY @param {number} k */
function paintStall(P, x0, x1, ty, floorY, k) {
  const w = x1 - x0, cy = floorY - px(18), A = k % 2 ? RED : SEA;
  P.brush({ z: Z.PROP + 0.004, occ: 0 });
  P.rect(x0 + 1, ty, 2, floorY - ty, WOOD[2]); P.rect(x1 - 3, ty, 2, floorY - ty, WOOD[2]);
  P.rect(x0, cy, w, 3, WOOD[5]); P.rect(x0 + 2, cy + 3, w - 4, floorY - cy - 3, WOOD[3]);
  for (let bx = x0 + 6; bx < x1 - 4; bx += 7) P.rect(bx, cy + 3, 1, floorY - cy - 3, WOOD[1]);
  P.rect(x0 + 2, cy - 2, w - 4, 2, SEA[9]);                                                  // il ghiaccio
  for (let fx = x0 + 4; fx < x1 - 8; fx += 7) {                                              // il pesce
    const red = hash1(fx + k, 77) < 0.3, c = red ? RED[2] : STONE[12];
    P.rect(fx, cy - 4, 5, 2, c); P.rect(fx + 5, cy - 5, 1, 1, c); P.rect(fx + 5, cy - 3, 1, 1, c); P.rect(fx + 1, cy - 4, 1, 1, STONE[1]);
  }
  for (let x = x0 - 2; x < x1 + 2; x++) {                                                    // la tenda a strisce
    const c = ((x - x0 + 64) >> 2) & 1 ? A[A === RED ? 2 : 6] : LIME[11];
    P.rect(x, ty, 1, 3, c); P.rect(x, ty + 3, 1, 1, LIME[4]);
  }
}

/** la banchina del porto dei pescatori @param {any} P @param {any} s @param {Level} L @param {number} seed */
function paintPescatori(P, s, L, seed) {
  const body = shapeMask(s.solid, s.w, s.h), crust = shapeFn(0, 0, s.w, s.h, (x, y) => (s.solid[y * s.w + x] && s.up[y * s.w + x] <= 2 ? 1 : 0));
  paintSurface(P, body, formRelief({ surface: s, round: px(8), bumps: [[0.02 / S.k, S.len(2)], [0.06 / S.k, S.len(1.5)]], seed }),
    { ramp: LIME, body: 5, pattern: patternOf('courses', { cell: [px(26), px(12)], seed: seed + 1 }), occ: 255, seed: seed + 1 }, { z: Z.SURFACE });
  paintSurface(P, crust, formPlane({ pitch: 60 }), { ramp: LIME, body: 10, occ: 255, light: { reflect: 0.2, receive: 0.8, gloss: 0.3 } }, { z: Z.SURFACE, ztest: false });
  const floorY = L.roofMin;
  P.brush({ z: Z.SURFACE - 0.005, occ: 255 });                                               // gli anelli d'ormeggio
  for (let x = 20; x < s.w - 4; x += 64) {
    if (!s.solid[(floorY + 8) * s.w + x] || s.solid[(floorY - 1) * s.w + x]) continue;
    P.rect(x, floorY + 3, 4, 1, RUST[3]); P.rect(x, floorY + 4, 1, 3, RUST[3]); P.rect(x + 3, floorY + 4, 1, 3, RUST[3]); P.rect(x, floorY + 7, 4, 1, RUST[3]);
  }
  L.def.walls.forEach(([x, w, h], i) => paintSchiera(P, x, w, h, i, floorY, seed, L.signs[i]));
  L.blocks.forEach(([b0, bw, bh, top], i) => paintCrates(P, b0 * 8, top * 8, bw * 8, bh * 8, seed + 50 + i));
  paintDarsene(P, s, L, seed, LIME, SEA, 5, 9);
  L.stalls.forEach(([x0, x1, ty], i) => paintStall(P, x0, x1, ty, floorY, i));
  P.brush({ z: Z.PROP, occ: 0 });                                                            // i pali delle reti
  for (const [n0, nw] of L.def.nets || []) for (const x of [n0 * 8 + 1, (n0 + nw) * 8 - 3]) { P.rect(x, floorY - px(46), 2, px(46), WOOD[3]); P.rect(x - 1, floorY - px(46), 4, 1, WOOD[5]); }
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
    paintCapannone(P, s, x, w, h, base, seed);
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
  const dark = !!L.def.dark, day = !!L.def.day;
  for (const sg of L.signs) paintSign(P, sg, dark, day);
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
    P.brush({ z: Z.PROP, occ: 0, emis: dark || day ? 0 : 230 });
    P.rect(x + px(6), y - px(57), 3, 3, dark ? STONE[3] : day ? LIME[9] : WARM[3]);       // al buio il vetro lo disegna il gioco (si spegne a colpi)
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
    layers: stackOf(L.id).layers,
    stages: [
      farStage(L, seed),
      midStage(L, seed),
      {
        name: 'surface', paint(ctx) {
          const P = ctx.layers.surface, s = /** @type {NonNullable<typeof ctx.surface>} */ (ctx.surface);
          if (L.id === 'porto') paintPorto(P, s, L, seed); else if (L.id === 'pescatori') paintPescatori(P, s, L, seed);
          else if (L.id === 'tetti') paintTetti(P, s, L, seed); else paintCentrale(P, s, L, seed);
        },
      },
      {
        name: 'fore', paint(ctx) {                     // inchiostro di cornice negli angoli bassi
          const N = ctx.layers.fore, w = Math.round(N.w * 0.06), tall = Math.round(N.h * 0.12);
          if (!L.def.day) for (let x0 = 0; x0 < N.w; x0 += px(700)) {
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
  if (id === 'pescatori') return withUrlEnv(STACK_DAY.apply({   // golden hour: sole basso a destra, ombra viola, foschia calda
    palette: 'pescatori',
    sky: { top: hexToLinear(0x4a4a86), bottom: hexToLinear(0xf0a880),
      glow: { x: 0.82, y: 0.6, radius: 0.5, color: hexToLinear(0xffe0b0), levels: 3, dither: 0.2 } },
    ambient: { near: [0.2, 0.17, 0.25], far: [0.34, 0.26, 0.3] },
    sun: { dir: [-0.82, 0.57], color: [1, 0.7, 0.42], intensity: 1.3, wrap: 0.5, cast: { floor: 0.55, floorFar: 0.6 } },
    gi: { sky: [0.14, 0.11, 0.13], skyBelow: 0.12, emissiveGain: 1.2 },
    rim: { plane: true, gain: 1.6 },
    areas: [],
    bloom: { threshold: 0.92, intensity: 1.3, radius: S.len(10) },
    lights: { wobble: 0.2, dither: 0.02, budget: 10, spark: { levels: 0, wobble: 0.35 } },
    grade: { dither: 0.03, ditherFar: 0.05 },               // le cuciture fra le fasce del cielo un po' più larghe
    litClamp: 1, emissiveGain: 0.5,
  }));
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

// ---- 4. Le figure. L'eroina è un createHero (corsa, salto, atterraggio, sciarpa) alta 34 px, con il blaster come
//    parte della figura: le mani vanno dove mira, l'arma esce dalla mano. I soldati sono createBiped dello stesso kit.
const HERO_H = 34;
/** direzione di mira in spazio di riposo della figura (u avanti, v su), letta da `add` mentre la figura si costruisce */
const AIM = { u: 1, v: 0 };
/** quanto l'arma è tirata indietro dal rinculo (px di riposo), letto da `add` */
const KICK = { k: 0 };
/** l'arma lungo la direzione di mira, dalla mano vicina: calcio, corpo, canna (in px di riposo, scala di H)
 * @param {any} fig @param {any} J @param {{ u: number, v: number }} aim @param {number} H @param {any} part @param {any} dark @param {number} kick */
function drawGun(fig, J, aim, H, part, dark, kick) {
  const k = H / 34, hu = J.handU[0] - aim.u * kick * k, hv = J.handV[0] - aim.v * kick * k;
  fig.capsule(hu - aim.u * 4 * k, hv - aim.v * 4 * k, hu + aim.u * 7 * k, hv + aim.v * 7 * k, 1.6 * k, 1.4 * k, part);
  fig.capsule(hu + aim.u * 6 * k, hv + aim.v * 6 * k, hu + aim.u * 11 * k, hv + aim.v * 11 * k, 0.8 * k, 0.8 * k, dark);
  fig.capsule(hu + aim.u * 1 * k + aim.v * 1.5 * k, hv + aim.v * 1 * k - aim.u * 1.5 * k, hu + aim.u * 1 * k + aim.v * 3 * k, hv + aim.v * 1 * k - aim.u * 3 * k, 0.8 * k, 0.8 * k, dark);
}
const HERO_FIG = createHero({ H: HERO_H, skin: SKIN.slice(1, 6), top: RUST.slice(3, 9), legs: STONE.slice(2, 7),
  hair: STONE.slice(0, 4), brow: STONE[0], outline: STONE[0], head: 0.3, z: Z.HERO, name: 'hero', belt: true,
  face: true, cloth: { joint: 'neck', ramp: CYAN.slice(0, 4), n: 7 },
  parts: { gun: { ramp: STONE.slice(3, 9), layer: 'front' }, gunDark: { ramp: STONE.slice(1, 5), layer: 'front' } },
  add(fig, J, layer) { if (layer === 'front') drawGun(fig, J, AIM, HERO_H, fig.part.gun, fig.part.gunDark, KICK.k); } });

const TROOP_H = 32;
/** @param {number} i */
function makeTrooper(i) {
  const aim = { u: 1, v: 0 }, st = { gun: true };
  const R = createBiped({ H: TROOP_H, skin: SKIN.slice(0, 5), top: OLIVE, legs: STONE.slice(1, 6), hair: OLIVE.slice(0, 4),
    outline: STONE[0], head: 0.27, z: Z.ACTOR, build: 1.15, belt: true, name: 'trooper' + i,
    parts: { gun: { ramp: STONE.slice(2, 8), layer: 'front' }, gunDark: { ramp: STONE.slice(1, 4), layer: 'front' },
      visor: { ramp: RED.slice(0, 4), layer: 'head' } },
    add(fig, J, layer) {
      if (layer === 'front' && st.gun) drawGun(fig, J, aim, TROOP_H, fig.part.gun, fig.part.gunDark, 0);
      if (layer === 'head') fig.capsule(J.headU + J.headR * 0.2, J.headV + 0.5, J.headU + J.headR * 0.95, J.headV + 0.5, 1.2, 1.2, fig.part.visor);
    } });
  return { R, aim, st };
}


const BRIDGE = {
  boom: { puff: [px(46), S.len(140), 0.7], disturb: [px(40), S.len(160)] },
  hit: { burst: ['sparks', 6, -90] },
  land: { burst: ['dust', 5, -90] },
};

const MAXB = 160, MAXP = 96, MAXD = 64;
/** sensazione dei comandi (giro del 14/12, skill platformer-jump-feel): salto dal muro e scivolata sul muro */
const FEEL_EXTRA = { WALL_JUMP_X: 160, WALL_JUMP_Y: 265, WALL_SLIDE_MAX: 85, WALL_REACH: 3 };
/** caduta più pesante, ma solo a tasto di salto LASCIATO: chi tiene premuto fa lo stesso arco di prima (i salti
 * lunghi dei livelli restano uguali), chi lascia scende secco */
const FALL_HEAVY = { GRAV: 900, MULT: 1.5, MAX: 300, MAX_HEAVY: 370 };
const ST_BOLT = makeStyle({ z: Z.FRONT, occ: 0, emis: 170, emisGI: 0, outline: null, shade: 'flat' });
const ST_ENEMY = makeStyle({ z: Z.ACTOR, occ: 0, emis: 0, emisGI: null, outline: STONE[0], shade: 'round' });
const ST_ENEMY_B = makeStyle({ z: Z.ACTOR, occ: 0, emis: 0, emisGI: null, outline: STONE[0], shade: 'bevel' });
const ST_ENEMY_F = makeStyle({ z: Z.ACTOR - 0.004, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' });
const ST_EYE = makeStyle({ z: Z.ACTOR - 0.01, occ: 0, emis: 255, emisGI: 0, outline: null, shade: 'flat' });
const ST_SMOKE = makeStyle({ z: Z.FRONT + 0.01, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'round' });
const ST_HOT = makeStyle({ z: Z.FRONT, occ: 0, emis: 255, emisGI: 0, outline: null, shade: 'flat' });
const ST_CHUNK = makeStyle({ z: Z.ACTOR, occ: 0, emis: 0, emisGI: null, outline: STONE[0], shade: 'bevel' });
const ST_WOOD = makeStyle({ z: Z.PROP, occ: 0, emis: 0, emisGI: null, outline: STONE[0], shade: 'bevel' });
const ST_ROPE = makeStyle({ z: Z.PROP, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' });
const ST_LAMP = makeStyle({ z: Z.PROP - 0.01, occ: 0, emis: 255, emisGI: 0, outline: null, shade: 'flat' });

const NULL_INPUT = { down: () => false, pressed: () => false, buffered: () => false, consume: () => {}, axisX: () => 0, axisY: () => 0 };
const TMP = new Float64Array(2);

const RUMBLE = { on: true };
/** un colpo di vibrazione su tutti i pad collegati (Chrome: dual-rumble) @param {number} strong @param {number} weak @param {number} ms */
function rumble(strong, weak, ms) {
  if (!RUMBLE.on) return;                               // lo sfondo del menu non fa vibrare il pad
  try {
    const nav = /** @type {any} */ (globalThis).navigator;
    for (const p of (nav && nav.getGamepads ? nav.getGamepads() : []) || []) {
      p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak });
    }
  } catch { /* nessun pad o nessuna vibrazione */ }
}

/** @param {Level} L @param {any} app @param {any} env @param {number} startScore
 * @param {{ demo?: boolean, quiet?: boolean }} [opts] demo = gioca il pilota (sfondo del menu), quiet = suoni bassi */
function createGame(L, app, env, startScore, opts = {}) {
  const W = app.width, H = app.height, seed = app.seed, demo = opts.demo ?? !!app.param('demo', false);
  const weather = String(app.param('weather', L.def.day ? '' : 'rain'));
  const world = createMoverWorld(createTilemap(L.grid, { walls: false }));
  const map = world.tilemap;
  const cam = createCamera({ viewW: W, viewH: H, seed });
  cam.setScene({ pxW: L.worldW, pxH: L.worldH });
  const troopers = L.def.troopers.map((_, i) => makeTrooper(i));
  const play = opts.quiet
    ? (/** @type {string} */ id, /** @type {any} */ o) => app.audio?.play?.(id, { ...(o || {}), gain: ((o && o.gain) ?? 1) * 0.18 })
    : (/** @type {string} */ id, /** @type {any} */ o) => app.audio?.play?.(id, o);
  RUMBLE.on = !opts.quiet;
  const water = !!L.def.water, dark = !!L.def.dark, day = !!L.def.day, GUST = L.def.gusts || null;
  // al buio: quali lampioni sono ancora accesi (restano spenti anche dopo una morte), e la luce di base da far
  // lampeggiare coi fulmini
  const deadInit = (/** @type {number} */ t) => !(L.def.deadLamps || []).includes(t);
  const lampAlive = L.lamps.map(deadInit);
  /** @type {{ i: number, x: number, y: number, gx: number, gy: number, lamp: any }[]} */
  let lampObjs = [];
  const E = /** @type {any} */ (env);
  const envBase = dark && E.sun && E.ambient && E.sky ? { sun: E.sun.intensity, near: [...E.ambient.near], far: [...E.ambient.far], top: [...E.sky.top], bottom: [...E.sky.bottom] } : null;
  // le zattere: piattaforme che galleggiano nella darsena, un solido mobile attraversabile dal basso
  // (al porto dei pescatori sono gozzi ormeggiati, più larghi, con l'albero e una piccola vela di stoffa)
  const rafts = L.gaps.filter((gp) => gp.deco.raft || gp.deco.boat).map((gp, i) => {
    const bw = gp.deco.boat ? 32 : 24, x0 = gp.x0 * 8 + 3, x1 = (gp.x0 + gp.w) * 8 - bw - 3, wy = gp.rl * 8 + WATER_D;
    return { gp, x0, x1, wy, bw, boat: !!gp.deco.boat, ph: i * 2.1, sail: /** @type {any} */ (null), solid: world.addSolid(Math.round((x0 + x1) / 2), wy - 4, bw, 4, { oneWay: true }) };
  });
  const buoys = L.gaps.filter((gp) => gp.deco.buoy).map((gp, i) => ({ x: (gp.x0 + gp.w / 2) * 8, wy: gp.rl * 8 + WATER_D, green: gp.deco.buoy === 'green', ph: i * 1.3 }));
  const g = {
    ctl: /** @type {any} */ (null), pilot: /** @type {any} */ (null), life: /** @type {any} */ (null),
    ps: /** @type {any} */ (null), wind: /** @type {any} */ (null), col: /** @type {any} */ (null), em: /** @type {any} */ (null),
    bridge: /** @type {any} */ (null), cam,
    // proiettili, fumo e rottami: strutture di array (niente allocazioni per tick)
    bx: new Float32Array(MAXB), by: new Float32Array(MAXB), bvx: new Float32Array(MAXB), bvy: new Float32Array(MAXB),
    bt: new Float32Array(MAXB), bo: new Uint8Array(MAXB), bw: new Uint8Array(MAXB), bn: 0,
    sx: new Float32Array(MAXP), sy: new Float32Array(MAXP), svx: new Float32Array(MAXP), svy: new Float32Array(MAXP),
    st: new Float32Array(MAXP), sl: new Float32Array(MAXP), sr: new Float32Array(MAXP), sn: 0,
    dx: new Float32Array(MAXD), dy: new Float32Array(MAXD), dvx: new Float32Array(MAXD), dvy: new Float32Array(MAXD),
    dt: new Float32Array(MAXD), ds: new Uint8Array(MAXD), dn: 0,
    enemies: /** @type {any[]} */ ([]), booms: /** @type {any[]} */ ([]), falls: /** @type {any[]} */ ([]), feath: /** @type {number[][]} */ ([]), ripples: /** @type {number[][]} */ ([]),
    hp: 5, inv: 0, cool: 0, flash: 0, score: startScore, spawnX: 40, deaths: 0, won: false, wonT: 0, tick: 0, t: 0,
    weapon: 0, items: /** @type {any[]} */ ([]), msg: '', msgT: 0, falling: false,
    ax: 1, ay: 0, stop: 0, kneel: false, kneelK: 0, kick: 0, sink: 0, sinkY: 0, paused: false, titleT: 3, stepPh: 0, next: false,
    // al buio: razzi, quanto è illuminata l'eroina, fulmini, archi elettrici
    flares: 3, flareList: /** @type {any[]} */ ([]), flareCd: 0, light: 0, seen: true, reveal: 0, spot: 0,
    flashK: 0, flashSeq: -1, ltT: 4, thunderT: 0, bolt: /** @type {number[] | null} */ (null), arcs: /** @type {any[]} */ ([]),
    // animazioni: morte dell'eroina (-1 = viva), colpita, scivolata, girata, gesti da ferma; soldati a terra, fucili
    dying: -1, dieMode: 0, dieThud: false, dieLand: -1, hurtT: 0, slide: 0, slideDir: 1, turnT: 0, turnFrom: 1, lastFacing: 1, idleT: 0, gest: 0, gestKind: 1,
    corpses: /** @type {any[]} */ ([]), guns: /** @type {any[]} */ ([]), splashes: /** @type {number[][]} */ ([]),
    // il vento a raffiche (porto dei pescatori): forza 0..1, verso, preavviso 0..1; il rimbalzo sulle tende
    gustK: 0, gustDir: 1, gustWarn: 0, gustN: -1, trampo: /** @type {any} */ (null), bounceT: 0,
  };
  const rng = (() => { let s = seed * 9301 + 49297; return () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296); })();
  // un secondo generatore per ciò che si vede soltanto (schizzi, fumo, rottami dei soldati): così gli effetti non
  // spostano i tempi del gioco
  const rngFx = (() => { let s = seed * 7919 + 104729; return () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296); })();
  const EV = { x: 0, y: 0, dir: 1 };
  const emitEv = (/** @type {string} */ t, /** @type {number} */ x, /** @type {number} */ y) => { EV.x = x; EV.y = y; app.events.emit(t, EV); };

  function spawnEnemies() {
    g.enemies.length = 0;
    if (String(app.param('nemici', '1')) === '0') { g.items.length = 0; return; }   // per le prove delle animazioni
    L.def.drones.forEach(([x, h], i) => {
      let base = L.roofY(x); if (base < 0) base = L.roofMin;
      g.enemies.push({ kind: 'drone', x, y: base - h, by: base - h, hp: 3, t: i * 0.7, cd: 1 + (i % 3) * 0.5, hitT: 0, dead: false });
    });
    for (const x of L.def.turrets) g.enemies.push({ kind: 'turret', x, y: L.topY(x), hp: 4, t: 0, cd: 1.2, hitT: 0, dead: false, aim: -1 });
    for (const [x, h] of L.def.capsules || []) {
      let base = L.roofY(x); if (base < 0) base = L.roofMin;
      g.enemies.push({ kind: 'capsule', x, x0: x, y: base - h, by: base - h, hp: 1, t: 0, hitT: 0, dead: false, wake: false });
    }
    for (const [x0, x1, h] of L.def.searchers || []) {
      const by = L.roofMin - h;
      g.enemies.push({ kind: 'searcher', x: x0, x0, x1, y: by, by, dir: 1, hp: 6, t: 0, cd: 1, hitT: 0, dead: false, ang: 0, alarm: 0, burst: 0, len: 100, alert: 0 });
    }
    for (const [x, h] of L.def.gulls || []) {           // gabbiani-drone: girano alti, poi si buttano in picchiata
      let base = L.roofY(x); if (base < 0) base = L.roofMin;
      g.enemies.push({ kind: 'gull', x, x0: x, y: base - h, by: base - h, hp: 2, t: (x % 97) / 15, st: 0, stT: 0, tx: 0, ty: 0, vx: 0, vy: 0, cd: 1.5, hitT: 0, dead: false, flap: 0 });
    }
    for (const gp of L.gaps) if (gp.deco.diver) {        // sommozzatori: escono dall'acqua dal lato senza scaletta
      const wy = gp.rl * 8 + WATER_D, x = gp.deco.ladder < 0 ? (gp.x0 + gp.w) * 8 - 9 : gp.x0 * 8 + 9;
      g.enemies.push({ kind: 'diver', x, y: wy + 12, wy, hp: 3, t: 0, st: 0, stT: 0, cd: 1 + (gp.x0 % 3), hitT: 0, dead: false, under: true, aim: 1, shot: false });
    }
    g.items.length = 0;
    for (const tx of L.def.flares || []) g.items.push({ kind: 'flare', x: tx * 8 + 4, y: L.topY(tx * 8 + 4) - 5, vy: 0, fixed: true, t: 0, life: 1e9 });
    for (const [tx, row] of L.def.hearts || []) g.items.push({ kind: 'heart', x: tx * 8 + 4, y: row * 8 - 8, vy: 0, fixed: true, t: 0, life: 1e9 });
    for (const tp of troopers) tp.st.gun = true;
    spawnBoss();
    L.def.troopers.forEach(([x0, x1], i) =>
      g.enemies.push({ kind: 'trooper', x: (x0 + x1) / 2, y: L.roofY((x0 + x1) / 2), x0, x1, dir: i % 2 ? 1 : -1, hp: 4, t: 0, cd: 0.8, hitT: 0, dead: false, fig: troopers[i], stride: 0, shooting: 0, flinch: 0 }));
  }

  /** la stoffa del porto dei pescatori (verlet del motore, presa dal vento e spostata da chi passa e dalle esplosioni):
   * bandierine della festa e bucato sulle facciate, la frangia delle tende del mercato, le reti stese, le vele dei gozzi */
  function addCloth() {
    const fy = L.roofMin, FLAGS = [RED[2], LIME[11], SEA[6], YEL[2], GREEN[1]];
    const SHEETS = [[0x9a8470, 0xd8c098, 0xfff0d0, 0xffffff], [0x7a3a4a, 0xc87a7a, 0xf0b0a0, 0xffe0d0], [0x163e62, 0x2a6e94, 0x62a8c0, 0xc0e6ea], [0x7a4a24, 0xc88a40, 0xf0c070, 0xfff0c0]];
    L.def.walls.forEach(([x, w, h], i) => {
      // le case della schiera: le bandierine sotto il cornicione della più bassa, il bucato fra le finestre di una
      const cs = schiera(x, w, h, i), top = fy - Math.min(...cs.map((c) => c.h)) + 12, bk = bucatoDi(cs, fy);
      /** @type {any[]} */ const riders = [];
      for (let u = 0.06, k = 0; u < 0.95; u += 9 / w, k++) riders.push({ u, kind: 'flag', len: 4, color: FLAGS[(k + i) % FLAGS.length] });
      if (i % 2 === 0) g.life.add(createSpan({ x0: x + 3, y0: top, x1: x + w - 3, y1: top + 1, sag: 6, sim: true, riders, colors: [0x40495c, 0x7d889c], seed: seed + i }));
      const ly = bk.y, lx0 = bk.x0, lx1 = bk.x1, sag = 4;
      g.life.add(createSpan({ x0: lx0, y0: ly, x1: lx1, y1: ly + 2, sag, colors: [0x40495c, 0x7d889c], seed: seed + i + 50 }));
      for (let k = 0, u = 0.12; u < 0.9; k++, u += 0.24) {
        const sw = 8 + ((i + k) % 3) * 2, sh = 9 + ((i * 3 + k) % 4) * 2, sx = Math.round(lx0 + (lx1 - lx0) * u - sw / 2), sy = Math.round(ly + 2 * u + sag * 4 * u * (1 - u));
        g.life.add(createNet({ preset: 'banner', x: sx, y: sy, w: sw, h: sh, cols: 4, rows: 4, stripes: 1, colors: SHEETS[(i + k) % SHEETS.length], seed: seed + i * 9 + k }));
      }
    });
    L.stalls.forEach(([x0, x1, ty], i) => g.life.add(createNet({ preset: 'banner', x: x0 - 2, y: ty + 4, w: x1 - x0 + 4, h: 5, cols: Math.round((x1 - x0) / 4), rows: 2,
      stripes: Math.round((x1 - x0) / 8), colors: i % 2 ? [0xa01818, 0xff4830, 0xfff0d0, 0xffffff] : [0x163e62, 0x2a6e94, 0xfff0d0, 0xffffff], seed: seed + 300 + i })));
    for (const [n0, nw] of L.def.nets || []) g.life.add(createNet({ preset: 'net', x: n0 * 8 + 3, y: fy - px(44), w: nw * 8 - 8, h: px(32), colors: [0x3a2414, 0x6a4626, 0x9c7046, 0xcca478], seed: seed + n0 }));
    for (const rf of rafts) if (rf.boat) rf.sail = g.life.add(createNet({ preset: 'sail', x: rf.solid.x + 13, y: rf.solid.y - 27, w: 14, h: 17, cols: 5, rows: 6,
      colors: [0x8a6a4a, 0xc8a878, 0xf0dcb0, 0xfff4dc], seed: seed + rf.gp.x0 }));
  }

  // ---------------------------------------------------------------------------------------------------------------
  // IL BOSS del porto dei pescatori: il peschereccio corazzato. Entra dal mare nella bocca del porto, poi tre punti
  // deboli uno dopo l'altro, e il resto dello scafo è corazzato (i colpi rimbalzano):
  //  1. il CANNONE a prua: palle che volano alte e poi rimbalzano sulla banchina (un segno rosso dice dove cadono;
  //     si schivano andando verso la barca o saltandole quando rimbalzano);
  //  2. la GRU: lancia le reti, che si aprono in volo e cadono dove c'è il segno;
  //  3. la PLANCIA: via le persiane, la mitragliatrice spara ad altezza d'uomo (un laser rosso la annuncia: in
  //     ginocchio passa sopra) e la prua sbatte contro la banchina sollevando un'onda sul bordo.
  // I punti deboli stanno in g.enemies come 'bosspart': colpi, mira e pilota li vedono come gli altri nemici.
  const BOSS = L.def.boss || null;
  /** l'input del pilota durante il boss (stessa forma degli altri input del platformer) */
  const BP = {
    x: 0, jump: false, jumpP: false, kneel: false, hold: 0,
    down(/** @type {string} */ k) { return k === 'left' ? this.x < 0 : k === 'right' ? this.x > 0 : k === 'jump' ? this.jump : false; },
    pressed(/** @type {string} */ k) { return k === 'jump' && this.jumpP; },
    buffered(/** @type {string} */ k) { return k === 'jump' && this.jumpP; },
    consume(/** @type {string} */ k) { if (k === 'jump') this.jumpP = false; },
    axisX() { return this.x; }, axisY() { return 0; },
  };
  const BALL_G = 420, NET_G = 300, MG_Y = -24;          // gravità di palle e reti; la quota dei colpi della mitragliatrice sul suolo
  function spawnBoss() {
    if (g.boss && g.boss.wall) world.removeSolid(g.boss.wall);
    if (/** @type {any} */ (cam).locked) cam.clearLock({ blend: 0 });
    g.boss = null;
    if (!BOSS) return;
    if (BOSS.kind === 'trasformatore') { g.boss = mechSpawn(); mechPlace(g.boss); return; }
    const gp = /** @type {any} */ (L.gaps.find((q) => q.deco.boss));
    const wy = gp.rl * 8 + WATER_D;
    const part = (/** @type {string} */ name, /** @type {number} */ dx, /** @type {number} */ dy, /** @type {number} */ hw, /** @type {number} */ hh, /** @type {number} */ hp) =>
      ({ kind: 'bosspart', name, dx, dy, x: BOSS.x + dx, y: wy - 28 + dy, hw, hh, hp, hp0: hp, t: 0, hitT: 0, dead: false });
    g.boss = {
      st: 'wait', t: 0, stT: 0, phase: 0, x: BOSS.x + 360, wy, D: wy - 28, bob: 0, tilt: 0, sink: 0, surge: 0, recoil: 0,
      parts: [part('CANNONE', -58, -15, 12, 11, 40), part('GRU', -11, -13, 10, 12, 48), part('PLANCIA', 34, -19, 13, 12, 56)],
      atk: '', atkT: 2, charge: 0, burst: 0, boom: -2.36, balls: /** @type {any[]} */ ([]), nets: /** @type {any[]} */ ([]),
      mgN: 0, mgT: 0, alt: 0, wave: -1, wall: /** @type {any} */ (null), dieT: 0, boomT: 0, shut: 1, nameT: 0, gone: false,
    };
  }
  /** la quota del ponte alla x di bordo lx (dondolio, rollio, affondamento) */
  const deckY = (/** @type {any} */ b, /** @type {number} */ lx) => b.D + b.bob + lx * b.tilt + b.sink;
  const bossHp = (/** @type {any} */ b) => b.parts.reduce((s, /** @type {any} */ p) => s + (p.dead ? 0 : Math.max(0, p.hp)), 0);
  const bossHp0 = (/** @type {any} */ b) => b.parts.reduce((s, /** @type {any} */ p) => s + p.hp0, 0);
  /** il colpo dell'eroina in (x, y) batte sulla corazza? (lo scafo sempre, le sovrastrutture finché non tocca a loro) */
  function bossArmor(/** @type {number} */ x, /** @type {number} */ y) {
    const b = g.boss;
    if (!b || b.st === 'wait' || b.gone) return false;
    if (BOSS.kind === 'trasformatore') return b.st !== 'dead' && mechArmor(b, x, y);
    const lx = x - b.x, ly = y - deckY(b, lx);
    if (lx > -78 && lx < 74 && ly > -5 && ly < 30) return true;                 // lo scafo
    if (b.phase < 1 && lx > -70 && lx < -46 && ly > -26 && ly < 0) return true;   // il cannone, finché la barca entra
    if (b.phase < 2 && lx > -22 && lx < 0 && ly > -30 && ly < 0) return true;     // la cabina della gru
    if (b.phase < 3 && lx > 14 && lx < 58 && ly > -46 && ly < 0) return true;     // la plancia con le persiane
    return false;
  }
  function bossPartDown(/** @type {any} */ e) {
    const b = g.boss;
    explode(e.x, e.y, 1);
    g.score += 500; g.msg = e.name + ({ GRU: ' DISTRUTTA', PLANCIA: ' DISTRUTTA', ISOLATORI: ' DISTRUTTI' }[/** @type {string} */ (e.name)] || ' DISTRUTTO'); g.msgT = 1.6;
    cam.addTrauma(0.55); rumble(0.7, 0.9, 320);
    for (let k = 0; k < 8 && g.dn < MAXD; k++) {
      const i = g.dn++, an = -Math.PI / 2 + (rng() - 0.5) * 2.6, v = 100 + rng() * 140;
      g.dx[i] = e.x; g.dy[i] = e.y; g.dvx[i] = Math.cos(an) * v; g.dvy[i] = Math.sin(an) * v; g.dt[i] = 0; g.ds[i] = 1 + Math.floor(rng() * 3);
    }
    b.atk = ''; b.atkT = 1.8; b.charge = 0; b.burst = 0; b.mgN = 0;
    b.phase++;
    if (b.phase <= 3) {
      const np = b.parts[b.phase - 1]; g.enemies.push(np);
      dropItem('heart', BOSS.arena[0] + 170, L.topY(BOSS.arena[0] + 170) - 60);   // un cuore sulla banchina (in acqua andrebbe perso)
      if (b.phase === 3) {                                // le persiane della plancia saltano via
        b.shut = 0; play('hit_metal', { x: np.x, y: np.y, gain: 1 });
        for (let k = 0; k < 6 && g.dn < MAXD; k++) {
          const i = g.dn++; g.dx[i] = np.x + (rng() - 0.5) * 20; g.dy[i] = np.y; g.dvx[i] = -40 - rng() * 120; g.dvy[i] = -90 - rng() * 90; g.dt[i] = 0; g.ds[i] = 2;
        }
      }
    } else { b.st = 'dying'; b.stT = 0; b.boomT = 0; }
  }
  /** la palla del cannone: un arco alto che cade dove sta l'eroina (con un po' di errore) */
  function bossFireBall() {
    const b = g.boss, a = g.ctl.anim, c = b.parts[0];
    const x0 = c.x - 12, y0 = c.y - 6, tx = clamp(a.x + (rng() - 0.5) * 30, BOSS.arena[0] + 10, BOSS.x - 110), ty = L.topY(tx) - 3;
    const vy = -(185 + rng() * 40), t = (-vy + Math.sqrt(vy * vy + 2 * BALL_G * (ty - y0))) / BALL_G;
    b.balls.push({ x: x0, y: y0, vx: (tx - x0) / t, vy, n: 0, lx: tx, t: 0 });
    b.recoil = 1;
    g.ps.burst(g.em.fire, x0, y0, 10); g.ps.burst(g.em.smoke, x0 - 2, y0 - 2, 4);
    play('explosion', { x: x0, y: y0, gain: 0.5 }); cam.addTrauma(0.18); rumble(0.3, 0.3, 120);
  }
  /** la rete: lanciata dalla punta del braccio della gru, si apre in volo, cade sul segno */
  function bossThrowNet(/** @type {number} */ off) {
    const b = g.boss, a = g.ctl.anim, tip = craneTip(b);
    const tx = clamp(a.x + off, BOSS.arena[0] + 14, BOSS.x - 100), ty = L.topY(tx) - 2, T = 1.05;
    b.nets.push({ x: tip[0], y: tip[1], vx: (tx - tip[0]) / T, vy: (ty - tip[1] - 0.5 * NET_G * T * T) / T, lx: tx, t: 0, st: 0, stT: 0 });
    play('jump', { x: tip[0], y: tip[1], gain: 0.7 });
  }
  /** la punta del braccio della gru in px di mondo */
  const craneTip = (/** @type {any} */ b) => {
    const px0 = b.x - 11, py0 = deckY(b, -11) - 30;
    return [px0 + Math.cos(b.boom) * 80, py0 + Math.sin(b.boom) * 80];
  };
  function bossStep(/** @type {number} */ dt) {
    if (BOSS.kind === 'trasformatore') { mechStep(dt); return; }
    const b = g.boss, a = g.ctl.anim;
    b.t += dt; b.stT += dt; b.nameT = Math.max(0, b.nameT - dt);
    if (b.st === 'wait') {
      if (a.x > BOSS.trigger && g.dying < 0) {
        b.st = 'enter'; b.stT = 0; b.nameT = 4.5;
        cam.setLock(BOSS.arena[0], BOSS.arena[1]);
        b.wall = world.addSolid(BOSS.arena[0] - 16, 0, 8, L.worldH);
        for (const e of g.enemies) if (!e.dead && e.kind !== 'bosspart' && e.x > BOSS.arena[0] - 20) { e.dead = true; if (e.kind === 'trooper') killTrooper(e); else if (e.kind === 'gull') downGull(e); else explode(e.x, eyY(e), 0); }   // l'arena è del boss
        play('alarm', { x: a.x + 200, y: b.D, gain: 0.9 });
      }
      return;
    }
    b.bob = Math.round(Math.sin(b.t * 1.3) * 1.5);
    b.tilt = b.st === 'dying' || b.st === 'dead' ? b.tilt : Math.sin(b.t * 0.9) * 0.012;
    b.recoil = Math.max(0, b.recoil - dt * 4);
    if (b.st === 'enter') {                               // entra dal mare, rallentando: scia e sirena
      const u = Math.min(1, b.stT / 4.5), e = 1 - (1 - u) ** 3;
      b.x = BOSS.x + 360 * (1 - e);
      if (g.tick % 3 === 0) g.ps.burst(g.em.splash, b.x - 76, b.wy - 1, 2);
      if (Math.abs(b.stT - 2.4) < dt / 2) play('alarm', { x: b.x, y: b.D, gain: 0.7 });
      if (u >= 1) { b.st = 'fight'; b.stT = 0; b.phase = 1; b.atkT = 1.4; g.enemies.push(b.parts[0]); }
    } else b.x = BOSS.x - b.surge;
    for (const p of b.parts) { p.x = b.x + p.dx; p.y = deckY(b, p.dx) + p.dy; }
    // il fumo: dal fumaiolo sempre, dal pezzo ferito a metà vita, dai rottami dei pezzi abbattuti
    if (g.tick % 9 === 0) g.ps.burst(g.em.smoke, b.x + 65, deckY(b, 65) - 64, 1);
    for (const p of b.parts) {
      const hurt = !p.dead && p.hp < p.hp0 / 2 && b.phase >= 1;
      if ((p.dead || hurt) && (g.tick + p.dx) % (p.dead ? 7 : 11) === 0) g.ps.burst(g.em.smoke, p.x + (rngFx() - 0.5) * 8, p.y - 4, 1);
      if (p.dead && (g.tick + p.dx * 3) % 23 === 0) g.ps.burst(g.em.fire, p.x, p.y, 2);
    }
    if (b.st === 'fight') {
      b.atkT -= dt;
      const ph = b.phase, c = b.parts[ph - 1], angry = c.hp < c.hp0 / 2;
      if (ph === 1) {
        if (!b.atk && b.atkT <= 0) { b.atk = 'cannon'; b.charge = 0; b.burst = angry ? 2 : 1; }
        if (b.atk === 'cannon') {
          b.charge += dt;
          if (b.charge > (b.burst === 1 && angry ? 0.4 : 0.8)) {
            bossFireBall(); b.burst--; b.charge = 0;
            if (b.burst <= 0) { b.atk = ''; b.atkT = angry ? 1.6 : 2.3; }
          }
        }
      } else if (ph === 2) {
        const rest = -2.36;
        if (!b.atk && b.atkT <= 0) { b.atk = 'net'; b.charge = 0; b.burst = angry ? 2 : 1; }
        if (b.atk === 'net') {                            // il braccio si tira indietro, poi scatta in avanti e lancia
          b.charge += dt;
          b.boom = rest + 0.45 * Math.min(1, b.charge / 0.6);
          if (b.charge > 0.7) {
            bossThrowNet(b.burst === 2 ? -56 : b.burst === 1 && angry ? 40 : 0); b.burst--; b.charge = 0.25; b.boom = rest - 0.35;
            if (b.burst <= 0) { b.atk = ''; b.atkT = angry ? 1.8 : 2.5; }
          }
        } else b.boom += (rest - b.boom) * Math.min(1, dt * 4);
      } else if (ph === 3) {
        if (!b.atk && b.atkT <= 0) { b.atk = b.alt++ % 3 === 2 ? 'ram' : 'mg'; b.charge = 0; b.mgN = angry ? 7 : 5; b.mgT = 0; }
        if (b.atk === 'mg') {                             // il laser rosso, poi la raffica orizzontale
          b.charge += dt;
          if (b.charge > 0.85) {
            b.mgT -= dt;
            if (b.mgT <= 0 && b.mgN > 0) {
              const wx = c.x - 16, wy2 = L.topY(BOSS.arena[0] + 100) + MG_Y;
              fire(wx, wy2, -270, 0, 1); b.mgN--; b.mgT = 0.09; g.ps.burst(g.em.fire, wx, wy2, 2);
            }
            if (b.mgN <= 0) { b.atk = ''; b.atkT = angry ? 1.3 : 1.9; }
          }
        } else if (b.atk === 'ram') {                     // nero dal fumaiolo e sirena, poi la prua sbatte: l'onda sul bordo
          b.charge += dt;
          if (b.charge < 0.9) { b.surge = -6 * (b.charge / 0.9); if (g.tick % 3 === 0) g.ps.burst(g.em.smoke, b.x + 65, deckY(b, 65) - 64, 2); if (Math.abs(b.charge - dt) < dt) play('alarm', { x: b.x, y: b.D, gain: 0.8 }); }
          else if (b.charge < 1.2) b.surge = -6 + 24 * ((b.charge - 0.9) / 0.3);
          else if (b.charge < 1.6) {
            if (b.wave < 0) { b.wave = 0; cam.addTrauma(0.45); rumble(0.6, 0.6, 260); play('splash', { x: b.x - 60, y: b.wy, gain: 1 }); }
          } else { b.surge = Math.max(0, b.surge - dt * 18); if (b.surge <= 0) { b.atk = ''; b.atkT = angry ? 1.2 : 1.8; } }
        }
      }
    }
    // l'onda della prua: corre sul bordo della banchina e torna in mare
    if (b.wave >= 0) {
      b.wave += dt;
      const edge = BOSS.x - 108, wx = edge - 60 * Math.min(1, b.wave / 0.4);
      if (g.tick % 2 === 0) g.ps.burst(g.em.splash, wx + rngFx() * (edge - wx), L.topY(wx) - 2, 3);
      if (b.wave < 0.7 && a.grounded && a.x > wx - 4 && a.x < edge + 4) hurtHero(edge + 30);
      if (b.wave > 1.0) b.wave = -1;
    }
    // le palle: volano, rimbalzano sulla banchina (sempre più basse), in acqua fanno uno spruzzo
    for (let i = b.balls.length - 1; i >= 0; i--) {
      const bl = b.balls[i]; bl.t += dt; bl.vy += BALL_G * dt;
      const nx = bl.x + bl.vx * dt; let ny = bl.y + bl.vy * dt;
      const top = L.topY(nx), gp = gapAt(nx);
      let gone = false;
      if (gp && ny > gp.rl * 8 + WATER_D) { g.ps.burst(g.em.splash, nx, gp.rl * 8 + WATER_D, 10); play('splash', { x: nx, y: ny, gain: 0.6 }); gone = true; }
      else if (top > 0 && bl.vy > 0 && ny >= top - 3) {
        ny = top - 3; bl.vy *= -0.62; bl.vx *= 0.9; bl.n++;
        g.ps.burst(g.em.dust, nx, top, 4); play('land', { x: nx, y: top, gain: 0.6 }); cam.addTrauma(0.06);
        if (bl.n >= 4) { explode(nx, ny, 0); gone = true; }
      }
      if (nx < BOSS.arena[0] - 6) { explode(nx, ny, 0); gone = true; }
      if (!gone && g.sink <= 0 && g.dying < 0 && Math.abs(nx - a.x) < 8 && ny > a.y - (g.kneel ? 18 : 30) && ny < a.y + 2) { hurtHero(nx); explode(nx, ny, 0); gone = true; }
      if (gone) { b.balls.splice(i, 1); continue; }
      bl.x = nx; bl.y = ny;
    }
    // le reti: in volo si aprono; a terra restano un attimo, poi la gru le tira via
    for (let i = b.nets.length - 1; i >= 0; i--) {
      const n = b.nets[i]; n.t += dt;
      if (n.st === 0) {
        n.vy += NET_G * dt; n.x += n.vx * dt; n.y += n.vy * dt;
        const top = L.topY(n.x);
        if (top > 0 && n.vy > 0 && n.y >= top - 2) {
          n.y = top - 2; n.st = 1; n.stT = 0;
          g.ps.burst(g.em.dust, n.x, top, 6); play('land', { x: n.x, y: top, gain: 0.8 });
          if (g.sink <= 0 && Math.abs(a.x - n.x) < 19) hurtHero(n.x + (a.x < n.x ? 20 : -20));
        }
        if (n.y > L.worldH) { b.nets.splice(i, 1); continue; }
      } else if (n.st === 1) { n.stT += dt; if (n.stT > 1.0) { n.st = 2; n.stT = 0; } }
      else { n.stT += dt; const tip = craneTip(b); n.x += (tip[0] - n.x) * Math.min(1, dt * 5); n.y += (tip[1] - n.y) * Math.min(1, dt * 5); if (n.stT > 0.8 || b.phase !== 2) { b.nets.splice(i, 1); continue; } }
    }
    if (b.st === 'dying') {                               // l'agonia: esplosioni a catena lungo lo scafo, poi affonda di prua
      b.boomT -= dt;
      if (b.boomT <= 0) {
        b.boomT = 0.2 + rng() * 0.12;
        const lx = -70 + rng() * 140, big = rng() < 0.3;
        explode(b.x + lx, deckY(b, lx) - rng() * 30, big ? 1 : 0); if (!big) g.stop = 0; else g.stop = 2;
      }
      if (b.stT > 1.4) { b.sink += dt * (4 + b.stT * 3); b.tilt = Math.max(-0.12, b.tilt - dt * 0.03); }
      if (g.tick % 2 === 0) g.ps.burst(g.em.smoke, b.x + (rngFx() - 0.5) * 100, deckY(b, 0) - 10, 1);
      if (b.stT > 4.4) {
        b.st = 'dead'; b.stT = 0;
        for (const [dx, dy] of [[-30, -10], [10, -20], [40, -6]]) explode(b.x + dx, b.D + dy, 1);
        g.ps.burst(g.em.splash, b.x, b.wy, 40); play('splash', { x: b.x, y: b.wy, gain: 1 });
        g.score += 3000; g.msg = 'PESCHERECCIO AFFONDATO  +3000'; g.msgT = 3;
        b.balls.length = 0; b.nets.length = 0;
        if (b.wall) { world.removeSolid(b.wall); b.wall = null; }
        cam.clearLock();
      }
    } else if (b.st === 'dead') {
      b.sink += dt * 14;
      if (b.sink > 50 && !b.gone) { b.gone = true; g.ps.burst(g.em.bubbles, b.x, b.wy + 4, 12); }
      if (!b.gone && g.tick % 4 === 0) g.ps.burst(g.em.bubbles, b.x + (rngFx() - 0.5) * 90, b.wy + 3, 1);
    }
  }
  /** il pilota contro il boss: sta a distanza di tiro, si sposta dal segno delle palle e delle reti, salta le palle
   * che rimbalzano verso di lei, in ginocchio sotto la mitragliatrice, lontana dal bordo quando la prua carica */
  function bossPilotThink(/** @type {number} */ dt) {
    if (BOSS.kind === 'trasformatore') { mechPilot(dt); return; }
    const b = g.boss, a = g.ctl.anim, x0 = BOSS.arena[0] + 8, edge = BOSS.x - 112;
    BP.jumpP = false; BP.kneel = false; BP.hold = Math.max(0, BP.hold - dt); BP.jump = BP.hold > 0;
    let tx = b.phase >= 3 ? edge - 50 : edge - 70;
    for (const bl of b.balls) {
      if (bl.n === 0 && Math.abs(a.x - bl.lx) < 30) tx = bl.lx + 38 < edge - 6 ? bl.lx + 38 : bl.lx - 40;
      if (bl.n >= 1 && bl.vx < 0 && bl.x - a.x > 2 && bl.x - a.x < 44 && a.grounded) { BP.jumpP = true; BP.hold = 0.3; BP.jump = true; }
    }
    for (const n of b.nets) if (n.st === 0 && Math.abs(a.x - n.lx) < 34) tx = n.lx - 46 > x0 ? n.lx - 46 : n.lx + 46;
    if (b.atk === 'mg' && b.charge > 0.35 && b.mgN > 0) BP.kneel = true;
    if (b.atk === 'ram' || b.wave >= 0) tx = Math.min(tx, edge - 80);
    tx = clamp(tx, x0, edge - 6);
    BP.x = BP.kneel || Math.abs(tx - a.x) < 4 ? 0 : Math.sign(tx - a.x);
    if (BP.x === 0 && !BP.kneel && a.facing < 0 && b.st === 'fight') BP.x = 1;   // si gira verso la barca
    // una cassa davanti: la salta
    if (BP.x !== 0 && a.grounded && map.rectSolid(Math.floor(a.x + BP.x * 9), Math.floor(a.y - 10), 1, 1)) { BP.jumpP = true; BP.hold = 0.4; BP.jump = true; }
  }
  function drawBoss(/** @type {any} */ r) {
    if (BOSS.kind === 'trasformatore') { mechDraw(r); return; }
    const b = g.boss;
    if (b.st === 'wait' || b.gone) return;
    const bb = r.batch, X = Math.round(b.x), wy = b.wy;
    /** rettangolo in coordinate di bordo (ly 0 = il ponte, lx 0 = il centro), tagliato alla linea dell'acqua */
    const R = (/** @type {number} */ lx, /** @type {number} */ ly, /** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ c) => {
      const y = Math.round(deckY(b, lx + w / 2)) + ly, hh = Math.min(h, wy + 1 - y);
      if (hh > 0) bb.rect(X + lx, y, w, hh, c);
    };
    const Y = (/** @type {number} */ lx, /** @type {number} */ ly) => Math.round(deckY(b, lx)) + ly;
    const [cannon, crane, bridge] = b.parts;
    // lo scafo: colonne di 2 px, prua alta e slanciata, poppa tonda. Falchetta grigia col corrimano, la fascia corazzata
    // a piastre rivettate, sotto la vernice blu col nome, l'opera viva rossa a pelo d'acqua; colature di ruggine
    bb.style(ST_ENEMY_F);
    for (let lx = -78; lx < 74; lx += 2) {
      const top = lx < -62 ? -4 - Math.round((-62 - lx) * 0.45) : -4;
      const bot = lx < -66 ? Math.round((lx + 80) * 2.4) : lx > 66 ? Math.round((74 - lx) * 4) + 6 : 32;
      if (bot <= top) continue;
      R(lx, top, 2, bot - top, SEA[1]);
      R(lx, top, 2, 1, STONE[10]); R(lx, top + 1, 2, Math.max(1, -top - 1), STONE[6]);   // la falchetta
      R(lx, 0, 2, 1, STONE[3]);
      R(lx, 1, 2, 11, STONE[5]); R(lx, 1, 2, 1, STONE[8]); R(lx, 12, 2, 1, STONE[2]);     // la fascia corazzata
      if (((lx + 78) % 16) === 0) R(lx, 1, 1, 11, STONE[3]);
      if (((lx + 78) % 4) === 0) { R(lx, 3, 1, 1, STONE[9]); R(lx, 10, 1, 1, STONE[9]); }   // i rivetti
      R(lx, 13, 2, 1, SEA[3]);                                                             // il filetto chiaro
      if (bot > 22) R(lx, 23, 2, Math.min(9, bot - 23), RED[1]);                         // l'opera viva rossa
      if (bot > 22) R(lx, 23, 2, 1, RED[2]);
    }
    for (const sx of [-50, -22, 6, 30, 56]) { R(sx, 12, 1, 6 + (sx & 3), RUST[3]); R(sx + 1, 13, 1, 4, RUST[2]); R(sx - 1, 12, 3, 1, STONE[1]); }   // ombrinali e ruggine
    for (const sx of [-34, 14, 44]) R(sx, 2, 1, 5, RUST[2]);
    R(-72, 3, 4, 4, STONE[0]); R(-71, 4, 2, 2, STONE[3]);
    for (let k = 0; k < 7; k++) R(-71 + (k & 1), 7 + k * 3, 2, 2, RUST[2]);                // la cubia e la catena dell'ancora
    {                                                    // il nome a prua, in bianco sul blu: LIBECCIO
      let cx = -58;
      for (const ch of 'LIBECCIO') {
        const gl = glyph(ch);
        for (let row = 0; row < gl.length; row++) for (let col = 0; col < gl[row].length; col++) if (gl[row][col] === '#') R(cx + col, 16 + row, 1, 1, STONE[15]);
        cx += gl[0].length + 1;
      }
    }
    // le reti ammucchiate fra il cannone e la gru, con i galleggianti arancio
    bb.style(ST_WOOD);
    R(-42, -6, 16, 6, WOOD[2]); R(-40, -8, 11, 2, WOOD[3]); R(-38, -9, 6, 1, WOOD[3]);
    for (const k of [-40, -35, -31]) R(k, -5 + (k & 1), 2, 2, OCHRE[4]);
    // il fumaiolo: rosso con la fascia bianca e la cima nera
    bb.style(ST_ENEMY_B);
    R(60, -64, 11, 64, RED[1]); R(60, -52, 11, 4, STONE[14]); R(60, -64, 11, 5, STONE[1]); R(61, -63, 2, 60, RED[2]);
    // la plancia: bianca, le finestre (con le persiane d'acciaio finché non saltano), l'albero col radar e le bandierine
    const lit3 = bridge.hitT > 0 && !bridge.dead;
    R(14, -44, 44, 44, bridge.dead ? STONE[3] : lit3 ? STONE[17] : STONE[13]);
    R(14, -44, 44, 1, STONE[15]);
    R(12, -48, 48, 4, STONE[5]); R(12, -48, 48, 1, STONE[8]);
    for (let k = 0; k < 4; k++) {
      const wx = 18 + k * 10;
      if (b.shut) { R(wx, -25, 8, 10, STONE[6]); R(wx, -25, 8, 1, STONE[9]); R(wx + 1, -23, 1, 1, STONE[9]); R(wx + 6, -17, 1, 1, STONE[9]); }
      else if (bridge.dead) R(wx, -25, 8, 10, STONE[0]);
      else { R(wx, -25, 8, 10, SEA[1]); R(wx + 1, -24, 3, 1, SEA[5]); R(wx + 1, -23, 1, 2, SEA[4]); }
    }
    R(14, -11, 44, 1, STONE[10]);
    R(18, -10, 8, 10, STONE[9]); R(19, -9, 6, 9, STONE[7]); R(24, -5, 1, 1, YEL[2]);      // la porta
    bb.style(ST_ENEMY_F);
    R(44, -10, 7, 7, RED[2]); R(46, -8, 3, 3, STONE[13]); R(44, -7, 7, 1, STONE[14]);      // il salvagente
    R(38, -86, 1, 38, STONE[7]); R(31, -78, 15, 1, STONE[7]); R(33, -70, 11, 1, STONE[6]);  // l'albero e le crocette
    const rad = Math.round(Math.abs(Math.cos(b.t * 2.2)) * 9) + 1;
    R(38 - rad, -89, rad * 2, 2, STONE[11]); R(37, -88, 3, 2, STONE[5]);                   // il radar che gira (visto di taglio)
    for (let k = 0; k < 5; k++) R(40 + k * 3, -77 + k * 2 + Math.round(Math.sin(b.t * 6 + k) * 0.7), 3, 2, [RED[2], YEL[2], STONE[14], SEA[4], RED[2]][k]);
    if (b.st !== 'dying' && ((b.t * 2) % 1) < 0.5) {    // la luce di via sull'albero
      bb.style(ST_LAMP); R(37, -92, 3, 2, YEL[3]);
      r.addLight({ x: X + 38, y: Y(38, -91), color: hexToLinear(0xffc060), intensity: 1.1, radius: 40, kind: 'point', gi: 0.2 });
    }
    // la gru: cabina gialla con la finestra e le strisce di pericolo, il braccio a traliccio, il cavo con la rete appesa
    const lit2 = crane.hitT > 0 && !crane.dead;
    bb.style(ST_ENEMY_B);
    R(-22, -30, 22, 30, crane.dead ? STONE[2] : lit2 ? STONE[17] : OCHRE[3]);
    bb.style(ST_ENEMY_F);
    if (!crane.dead) {
      R(-22, -30, 22, 1, OCHRE[5]);
      R(-18, -25, 10, 7, b.phase >= 2 ? RED[1] : SEA[2]); R(-17, -24, 3, 1, SEA[5]);
      for (let k = -22; k < 0; k += 4) R(k, -5, 2, 5, STONE[1]);
    } else R(-18, -25, 10, 7, STONE[0]);
    {
      const px0 = X - 11, py0 = Y(-11, -30), boom = crane.dead ? -1.75 : b.boom, L2 = crane.dead ? 54 : 80;
      const tx = px0 + Math.cos(boom) * L2, ty = py0 + Math.sin(boom) * L2, nx = -Math.sin(boom) * 4, ny = Math.cos(boom) * 4;
      bb.style(ST_ENEMY_F);
      const cb = crane.dead ? STONE[3] : YEL[1], cd = crane.dead ? STONE[2] : OCHRE[2];
      bb.line(px0, py0, Math.round(tx), Math.round(ty), 1, cb);
      bb.line(Math.round(px0 + nx), Math.round(py0 + ny), Math.round(tx + nx), Math.round(ty + ny), 1, cb);
      for (let k = 0; k < 10; k++) {                    // le diagonali del traliccio
        const u0 = k / 10, u1 = (k + 1) / 10, s0 = k & 1 ? 1 : 0, s1 = 1 - s0;
        bb.line(Math.round(px0 + (tx - px0) * u0 + nx * s0), Math.round(py0 + (ty - py0) * u0 + ny * s0), Math.round(px0 + (tx - px0) * u1 + nx * s1), Math.round(py0 + (ty - py0) * u1 + ny * s1), 1, cd);
      }
      bb.style(ST_ROPE); bb.line(px0 + 2, py0 - 1, Math.round(tx + nx * 0.5), Math.round(ty + ny * 0.5), 1, STONE[6]);   // il tirante
      const holding = b.phase <= 2 && !crane.dead && !(b.atk === 'net' && b.charge < 0.3 && b.nets.some((n) => n.st === 0));
      if (holding) {                                    // la rete appesa al gancio, pronta
        bb.style(ST_ROPE); bb.line(Math.round(tx), Math.round(ty), Math.round(tx), Math.round(ty) + 14, 1, STONE[6]);
        bb.style(ST_WOOD); bb.rect(Math.round(tx) - 5, Math.round(ty) + 14, 10, 8, WOOD[2]);
        for (let k = -4; k < 5; k += 3) bb.rect(Math.round(tx) + k, Math.round(ty) + 15, 1, 6, WOOD[4]);
        bb.rect(Math.round(tx) - 4, Math.round(ty) + 21, 2, 2, OCHRE[4]); bb.rect(Math.round(tx) + 2, Math.round(ty) + 21, 2, 2, OCHRE[4]);
      }
      if (b.phase >= 2 && !crane.dead) { bb.style(ST_EYE); bb.rect(px0 - 1, py0 - 2, 3, 3, b.atk === 'net' && ((g.tick >> 2) & 1) ? RED[4] : RED[2]); r.addLight({ x: px0, y: py0 - 2, color: RED_L, intensity: 0.8, radius: 30, kind: 'spark' }); }
    }
    // il cannone a prua: base corazzata, cupola, la canna punta l'eroina; carico = bocca arancio che si accende
    {
      const cx = X - 58, cy = Y(-58, -15), a = g.ctl.anim, lit = cannon.hitT > 0 && !cannon.dead;
      bb.style(ST_ENEMY_B);
      R(-71, -9, 26, 9, STONE[6]); R(-71, -9, 26, 1, STONE[9]);
      for (let k = -69; k < -46; k += 4) R(k, -5, 1, 1, STONE[3]);
      if (!cannon.dead) {
        const ang = b.phase >= 1 ? Math.atan2(-60, Math.max(20, cx - a.x)) : -0.3, len = 19 - Math.round(b.recoil * 5);
        const ex = cx - Math.cos(ang) * len, ey = cy + Math.sin(ang) * len;
        bb.style(ST_ENEMY);
        bb.circle(cx, cy, 8, lit ? STONE[17] : STONE[9]);
        bb.style(ST_ENEMY_B);
        bb.line(cx, cy, Math.round(ex), Math.round(ey), 4, lit ? STONE[16] : STONE[5]);
        bb.rect(Math.round(ex) - 3, Math.round(ey) - 3, 5, 5, STONE[8]);
        bb.style(ST_EYE); bb.rect(cx + 1, cy - 3, 2, 2, RED[2]);
        if (b.atk === 'cannon') {
          const k = Math.min(1, b.charge / 0.8);
          bb.style(ST_HOT); bb.rect(Math.round(ex) - 2, Math.round(ey) - 1, 3, 3, k > 0.6 ? YEL[3] : WARM[2]);
          r.addLight({ x: ex, y: ey, color: hexToLinear(0xff8030), intensity: 0.6 + 1.8 * k, radius: 34 + 34 * k, kind: 'point', gi: 0.2 });
        }
      } else { bb.style(ST_CHUNK); R(-66, -14, 14, 6, STONE[1]); R(-70, -16, 6, 2, STONE[2]); }
    }
    // la mitragliatrice nella finestra centrale della plancia: la vampa mentre spara
    if (b.phase === 3 && !bridge.dead) {
      const mx = X + 18, my = L.topY(BOSS.arena[0] + 100) + MG_Y;
      bb.style(ST_ENEMY_B); bb.rect(mx - 6, my - 1, 8, 2, STONE[3]);
      if (b.atk === 'mg' && b.charge > 0.85 && b.mgN > 0 && (g.tick & 2)) {
        r.fx.style({ blend: 'add', lit: false, gain: 2, z: 0 }); r.fx.glow(mx - 8, my, 4, WARM[3], 0.9);
        r.addLight({ x: mx - 8, y: my, color: hexToLinear(0xffa040), intensity: 2, radius: 60, kind: 'point', gi: 0 });
      }
    }
    // i fuochi sui pezzi abbattuti
    for (const p of b.parts) if (p.dead && b.st !== 'dead') {
      r.addLight({ x: p.x, y: p.y, color: hexToLinear(0xff7020), intensity: 0.8 + 0.3 * Math.sin(b.t * 17 + p.dx), radius: 40, kind: 'point', gi: 0.3 });
    }
    // le palle: nere, con il riflesso e la miccia che sfavilla
    bb.style(ST_ENEMY);
    for (const bl of b.balls) {
      const x = Math.round(bl.x), y = Math.round(bl.y);
      bb.circle(x, y, 3, STONE[2]); bb.style(ST_ENEMY_F); bb.rect(x - 1, y - 2, 1, 1, STONE[10]); bb.style(ST_EYE); bb.rect(x + 1, y - 4, 1, 1, (g.tick >> 1) & 1 ? YEL[3] : WARM[2]); bb.style(ST_ENEMY);
      r.addLight({ x, y: y - 4, color: hexToLinear(0xffb040), intensity: 0.5, radius: 14, kind: 'spark' });
    }
    // le reti: un rombo di maglie che si allarga in volo; a terra una stuoia piatta coi piombi
    for (const n of b.nets) {
      const x = Math.round(n.x), y = Math.round(n.y);
      bb.style(ST_ROPE);
      if (n.st === 0 || n.st === 2) {
        const w = n.st === 0 ? Math.round(4 + 16 * Math.min(1, n.t / 0.6)) : 6, h = Math.round(w * 0.6);
        for (let k = -w; k <= w; k += 3) { bb.line(x + k, y - h, x + k + h, y, 1, WOOD[3]); bb.line(x + k, y - h, x + k - h, y, 1, WOOD[3]); }
        bb.style(ST_CHUNK); for (let k = -w; k <= w; k += 6) bb.rect(x + k, y, 2, 2, STONE[3]);
      } else {
        for (let k = -18; k <= 18; k += 2) bb.rect(x + k, y - 1 - ((k >> 1) & 1), 1, 3, WOOD[3]);
        bb.rect(x - 18, y, 37, 1, WOOD[2]);
        bb.style(ST_CHUNK); for (let k = -18; k <= 18; k += 6) bb.rect(x + k, y + 1, 2, 1, STONE[3]);
      }
    }
    // i segni: dove cadono palla e rete (rossi, lampeggiano), il laser della mitragliatrice, l'onda della prua
    r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
    const blink = (g.tick >> 2) & 1 ? 0.9 : 0.45;
    const mark = (/** @type {number} */ x, /** @type {number} */ w) => {
      const y = L.topY(x) - 1;
      r.fx.rect(x - w, y, 4, 1, RED[2], blink); r.fx.rect(x + w - 3, y, 4, 1, RED[2], blink);
      r.fx.rect(x - w, y - 3, 1, 3, RED[2], blink); r.fx.rect(x + w, y - 3, 1, 3, RED[2], blink);
    };
    for (const bl of b.balls) if (bl.n === 0) mark(Math.round(bl.lx), 8);
    for (const n of b.nets) if (n.st === 0) mark(Math.round(n.lx), 18);
    if (b.atk === 'mg' && b.mgN > 0) {
      const my = L.topY(BOSS.arena[0] + 100) + MG_Y, mx = X + 12;
      r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0 });
      r.fx.rect(BOSS.arena[0], my, mx - BOSS.arena[0], 1, RED[2], b.charge < 0.85 ? 0.25 + 0.5 * blink : 0.15);
    }
    if (b.wave >= 0) {
      const edge = BOSS.x - 108, wx = Math.round(edge - 60 * Math.min(1, b.wave / 0.4)), top = L.topY(edge - 4), al = 0.85 * (1 - Math.max(0, b.wave - 0.5) / 0.5);
      r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
      for (let x = wx; x < edge + 4; x++) {
        const h = Math.round(4 + 8 * Math.sin(Math.PI * (x - wx) / (edge + 4 - wx)) + Math.sin(x * 0.7 + g.t * 20));
        r.fx.rect(x, top - h, 1, h, (x + g.tick) % 5 ? STONE[14] : SEA[6], al);
      }
    }
  }

  // ---------------------------------------------------------------------------------------------------------------
  // IL BOSS della centrale: IL TRASFORMATORE. Nel piazzale buio un trasformatore si alza su due gambe idrauliche.
  // Si gioca con la luce: il mech si vede dove lo illuminano i lampioni, i razzi, i lampi e le sue stesse scariche.
  //  1. il FARO sulla mascella: spazza il piazzale col fascio; se ti prende spara raffiche di plasma. Da vicino pesta:
  //     un'onda d'urto corre a terra nei due versi (si salta);
  //  2. gli ISOLATORI sulle spalle (si colpiscono in diagonale da terra): si caricano e fanno cadere tre fulmini sui
  //     punti dove strisciano le scintille, uno è dove sei tu;
  //  3. il NUCLEO, scoperto quando salta la piastra: il mech salta dove sei (l'ombra rossa dice dove atterra) e
  //     all'atterraggio fa l'onda; il nucleo spara a mezza altezza (in ginocchio passa sopra).
  // Quando cade, la corrente torna: tutti i lampioni del livello si riaccendono.
  const mechBB = (/** @type {any} */ b) => b.gy - 26 + b.crouch - b.lift;     // il fondo del corpo
  function mechSpawn() {
    const x = BOSS.x;
    const part = (/** @type {string} */ name, /** @type {number} */ hw, /** @type {number} */ hh, /** @type {number} */ hp) =>
      ({ kind: 'bosspart', name, x, y: 0, hw, hh, hp, hp0: hp, t: 0, hitT: 0, dead: false });
    return {
      st: 'wait', t: 0, stT: 0, phase: 0, x, f: -1, gy: L.topY(x), crouch: 26, lift: 0, walk: 0, turnT: 0, side: -1,
      parts: [part('FARO', 8, 13, 40), part('ISOLATORI', 9, 10, 44), part('NUCLEO', 9, 11, 50)],
      atk: '', atkT: 2, charge: 0, cd: 0, burst: 0, ang: 0.3, alarm: 0, len: 200, stomp: 0, stompLeg: 1,
      waves: /** @type {any[]} */ ([]), spots: /** @type {number[]} */ ([]), strikeT: -1, jump: /** @type {any} */ (null), coreT: 1.5,
      boomT: 0, shut: 1, nameT: 0, gone: false, wall: /** @type {any} */ (null), arcs: /** @type {number[][]} */ ([]), hiss: 0,
    };
  }
  function mechPlace(/** @type {any} */ b) {
    const BB = mechBB(b), BT = BB - 46;
    const [eye, ins, core] = b.parts;
    eye.x = b.x + b.f * 31; eye.y = BB + 6;
    ins.x = b.x + b.side * 38; ins.y = BT + 4;
    core.x = b.x + b.f * 24; core.y = BB - 5;
  }
  function mechArmor(/** @type {any} */ b, /** @type {number} */ x, /** @type {number} */ y) {
    const BB = mechBB(b), BT = BB - 46;
    if (Math.abs(x - b.x) < 31 && y > BT - 14 && y < BB + 5) return true;
    if (y >= BB && y < b.gy && (Math.abs(x - b.x + 14) < 4 || Math.abs(x - b.x - 14) < 4)) return true;
    return false;
  }
  /** l'onda d'urto a terra: parte dai piedi del mech e corre nei due versi */
  function mechQuake(/** @type {any} */ b, /** @type {number} */ big) {
    b.waves.push({ x: b.x - 16, d: -1, t: 0 }, { x: b.x + 16, d: 1, t: 0 });
    g.ps.burst(g.em.dust, b.x - 14, b.gy, 8); g.ps.burst(g.em.dust, b.x + 14, b.gy, 8);
    play('land', { x: b.x, y: b.gy, gain: 1 }); play('explosion', { x: b.x, y: b.gy, gain: 0.35 * big });
    cam.addTrauma(0.3 + 0.25 * big); rumble(0.5, 0.7, 220);
  }
  function mechStep(/** @type {number} */ dt) {
    const b = g.boss, a = g.ctl.anim, A0 = BOSS.arena[0] + 36, A1 = BOSS.arena[1] - 36;
    b.t += dt; b.stT += dt; b.nameT = Math.max(0, b.nameT - dt);
    if (b.st === 'wait') {
      if (a.x > BOSS.trigger && g.dying < 0) {
        b.st = 'enter'; b.stT = 0; b.nameT = 4.5;
        cam.setLock(BOSS.arena[0], BOSS.arena[1]);
        b.wall = world.addSolid(BOSS.arena[0] - 16, 0, 8, L.worldH);
        for (const e of g.enemies) if (!e.dead && e.kind !== 'bosspart' && e.x > BOSS.arena[0] - 20) { e.dead = true; if (e.kind === 'trooper') killTrooper(e); else if (e.kind === 'gull') downGull(e); else explode(e.x, eyY(e), 0); }   // l'arena è del boss
        g.flashSeq = 0; g.thunderT = 0.5; g.ltT = 6;      // un lampo: lo si vede per la prima volta
        play('zap', { x: b.x, y: b.gy - 40, gain: 1 });
      }
      return;
    }
    const BB0 = mechBB(b);
    // le scariche fra gli isolatori in cima (si vedono al buio)
    if (b.st !== 'dead' && g.tick % (b.st === 'dying' ? 2 : 7) === 0) {
      const x0 = b.x - 14 + Math.floor(rngFx() * 2) * 14, y0 = BB0 - 46 - 15;
      b.arcs.push([x0, y0, x0 + 7, y0 - 4 - rngFx() * 5, x0 + 14, y0, 0]);
      if (b.arcs.length > 5) b.arcs.shift();
    }
    for (const ar of b.arcs) ar[6] += dt;
    if (b.st === 'enter') {                               // si alza: le gambe si stendono, il faro si accende
      b.crouch = 26 * Math.max(0, 1 - b.stT / 3);
      if (g.tick % 5 === 0) g.ps.burst(g.em.steam, b.x + (rngFx() - 0.5) * 40, b.gy - 6, 1);
      if (Math.abs(b.stT - 1.6) < dt / 2) play('alarm', { x: b.x, y: b.gy - 40, gain: 0.8 });
      if (b.stT >= 3.4) { b.st = 'fight'; b.stT = 0; b.phase = 1; b.atkT = 1.2; g.enemies.push(b.parts[0]); }
      mechPlace(b);
      return;
    }
    if (b.st === 'fight') {
      const ph = b.phase, c = b.parts[ph - 1], angry = c.hp < c.hp0 / 2, dx = a.x - b.x;
      // si gira verso di te (con un attimo di ritardo) e cammina avanti, mai fuori dal piazzale
      const want = Math.sign(dx) || b.f;
      if (want !== b.f && !b.jump) { b.turnT += dt; if (b.turnT > 0.5) { b.f = want; b.turnT = 0; } } else b.turnT = 0;
      if (Math.abs(dx) > 30) b.side = Math.sign(dx);
      let vx = 0;
      if (!b.jump && b.atk !== 'stomp' && b.atk !== 'leap') {
        const keep = ph === 2 ? 104 : 96;
        if (Math.abs(dx) > keep + 10 && Math.sign(dx) === b.f) vx = b.f * (angry ? 34 : 24);
      }
      b.x = clamp(b.x + vx * dt, A0, A1); b.walk += Math.abs(vx) * dt;
      if (vx && Math.floor(b.walk / 18) !== Math.floor((b.walk - Math.abs(vx) * dt) / 18)) { play('land', { x: b.x, y: b.gy, gain: 0.45 }); cam.addTrauma(0.05); }
      b.atkT -= dt; b.alarm = Math.max(0, b.alarm - dt); b.cd -= dt;
      // pestare: chi gli sta troppo vicino (in tutte le fasi, tranne mentre salta)
      if (!b.atk && b.atkT <= 0 && Math.abs(dx) < 62 && !b.jump) { b.atk = 'stomp'; b.charge = 0; }
      if (b.atk === 'stomp') {
        b.charge += dt; b.stomp = Math.min(1, b.charge / 0.5);
        if (b.charge > 0.55) { b.stomp = 0; mechQuake(b, 0.6); b.atk = ''; b.atkT = 1.2; }
      }
      if (ph === 1) {                                     // il faro: spazza, se ti prende spara a raffiche di tre
        const eye = b.parts[0], sx = eye.x + b.f * 3, sy = eye.y;
        const wantA = b.alarm > 0 ? Math.atan2(Math.max(4, a.y - 16 - sy), Math.max(10, Math.abs(a.x - sx))) : 0.32 + Math.sin(b.t * 0.9) * 0.3;
        b.ang += clamp(wantA - b.ang, -1.4 * dt, 1.4 * dt);
        const ux = b.f * Math.cos(b.ang), uy = Math.sin(b.ang);
        let len = 230;
        for (let t = 6; t < 230; t += 4) if (map.rectSolid(Math.floor(sx + ux * t), Math.floor(sy + uy * t), 1, 1)) { len = t; break; }
        b.len = len;
        const hx = a.x - sx, hy = a.y - 14 - sy, along = hx * ux + hy * uy, across = Math.abs(hx * uy - hy * ux);
        if (along > 0 && along < len + 8 && across < 6 + along * 0.22 && g.sink <= 0 && g.dying < 0) {
          if (b.alarm <= 0) { play('alarm', { x: sx, y: sy, gain: 0.7 }); g.msg = 'SCOPERTA!'; g.msgT = 1.2; }
          b.alarm = 1.6; g.spot = 0.3;
        }
        if (b.alarm > 0 && b.cd <= 0 && b.atk !== 'stomp') {
          const ddx = a.x - sx, ddy = a.y - 27 - sy, d = Math.hypot(ddx, ddy) || 1;   // alla testa: in ginocchio passa sopra
          fire(sx, sy, ddx / d * 165, ddy / d * 165, 1); b.burst++; b.cd = b.burst % 3 ? 0.17 : (angry ? 1.0 : 1.4);
        }
      } else if (ph === 2) {                              // gli isolatori: tre fulmini dove strisciano le scintille
        if (!b.atk && b.atkT <= 0) {
          b.atk = 'storm'; b.charge = 0; b.strikeT = -1;
          const hx = clamp(a.x, BOSS.arena[0] + 12, BOSS.arena[1] - 12);
          b.spots = [hx, hx - 46, hx + 46].map((x) => clamp(x, BOSS.arena[0] + 8, BOSS.arena[1] - 8));
          if (angry) b.spots.push(clamp(hx + (rng() < 0.5 ? -92 : 92), BOSS.arena[0] + 8, BOSS.arena[1] - 8));
          play('zap', { x: b.x, y: BB0 - 40, gain: 0.5 });
        }
        if (b.atk === 'storm') {
          b.charge += dt;
          if (b.charge > 1.0 && b.strikeT < 0) {
            b.strikeT = 0; if (g.flashSeq < 0) g.flashSeq = 0.16; g.reveal = 0.5;
            play('zap', { x: a.x, y: a.y, gain: 1 }); cam.addTrauma(0.3); rumble(0.4, 0.5, 160);
            for (const s of b.spots) {
              g.ps.burst(g.em.sparks, s, L.topY(s), 10);
              if (g.dying < 0 && Math.abs(a.x - s) < 11) hurtHero(s + (a.x < s ? 20 : -20));
            }
          }
          if (b.strikeT >= 0) { b.strikeT += dt; if (b.strikeT > 0.3) { b.atk = ''; b.atkT = angry ? 1.6 : 2.2; b.strikeT = -1; b.spots.length = 0; } }
        }
      } else if (ph === 3) {                              // il nucleo: salta dove sei; spara a mezza altezza
        if (!b.atk && b.atkT <= 0 && !b.jump) { b.atk = 'leap'; b.charge = 0; b.lx = clamp(a.x, A0, A1); }
        if (b.atk === 'leap') {
          b.charge += dt;
          if (!b.jump) {
            b.crouch = 12 * Math.min(1, b.charge / 0.6);
            if (g.tick % 3 === 0) g.ps.burst(g.em.steam, b.x + (rngFx() - 0.5) * 50, b.gy - 4, 1);
            if (b.charge > 0.75) { b.jump = { x0: b.x, x1: b.lx, t: 0 }; play('jump', { x: b.x, y: b.gy, gain: 1 }); play('slide', { x: b.x, y: b.gy, gain: 0.8 }); }
          } else {
            const J = b.jump, T = 0.95; J.t += dt;
            const u = Math.min(1, J.t / T);
            b.x = J.x0 + (J.x1 - J.x0) * u; b.lift = Math.sin(Math.PI * u) * 92; b.crouch = 12 * (1 - Math.min(1, u * 4));
            if (u >= 1) {
              b.lift = 0; b.jump = null; b.crouch = 8; mechQuake(b, 1);
              if (g.dying < 0 && Math.abs(a.x - b.x) < 34 && a.y > b.gy - 60) hurtHero(b.x);
              b.atk = ''; b.atkT = angry ? 2.2 : 2.9; b.coreT = Math.max(b.coreT, 0.9); b.burst = 0;   // prima passano le onde, poi spara
            }
          }
        } else b.crouch = Math.max(0, b.crouch - dt * 20);
        b.coreT -= dt;
        if (!b.jump && b.atk !== 'leap' && b.coreT <= 0) {
          const core = b.parts[2];
          fire(core.x + b.f * 8, core.y, b.f * 190, 0, 1); play('zap', { x: core.x, y: core.y, gain: 0.3 });
          b.burst = (b.burst + 1) % 3; b.coreT = b.burst ? 0.16 : (angry ? 1.1 : 1.6);
        }
      }
    }
    mechPlace(b);
    // le onde d'urto: corrono a terra e si spengono; ti prendono se sei coi piedi per terra
    for (let i = b.waves.length - 1; i >= 0; i--) {
      const w = b.waves[i]; w.t += dt; w.x += w.d * 200 * dt;
      if (g.tick % 2 === 0) g.ps.burst(g.em.dust, w.x, L.topY(w.x), 1);
      if (w.t > 1.2 || w.x < BOSS.arena[0] || w.x > BOSS.arena[1]) { b.waves.splice(i, 1); continue; }
      if (g.dying < 0 && a.grounded && Math.abs(a.x - w.x) < 7) { hurtHero(w.x - w.d * 10); b.waves.splice(i, 1); }
    }
    if (b.st === 'dying') {                               // scariche, esplosioni, poi si accascia
      if (b.jump) { b.jump = null; b.atk = ''; }
      if (b.lift > 0) { b.lift = Math.max(0, b.lift - dt * 260); if (b.lift === 0) mechQuake(b, 1); }
      b.boomT -= dt;
      if (b.boomT <= 0) {
        b.boomT = 0.18 + rng() * 0.12;
        const big = rng() < 0.3, BB = mechBB(b);
        explode(b.x + (rng() - 0.5) * 60, BB - rng() * 50, big ? 1 : 0); g.stop = big ? 2 : 0;
        if (rng() < 0.5) { if (g.flashSeq < 0) g.flashSeq = 0.3; play('zap', { x: b.x, y: BB, gain: 0.5 }); }
      }
      if (b.stT > 1.6) b.crouch = Math.min(30, b.crouch + dt * 10);
      if (b.stT > 4.4) {
        b.st = 'dead'; b.stT = 0;
        for (const [dx, dy] of [[-20, -30], [16, -14], [0, -50]]) explode(b.x + dx, mechBB(b) + dy, 1);
        g.score += 3000; g.msg = 'LA CORRENTE TORNA  +3000'; g.msgT = 3;
        b.waves.length = 0; b.spots.length = 0;
        for (const lo of lampObjs) if (!lampAlive[lo.i]) { lampAlive[lo.i] = true; lo.lamp.ignite(); }
        g.flashSeq = 0; play('alarm', { x: b.x, y: b.gy, gain: 0.5 });
        if (b.wall) { world.removeSolid(b.wall); b.wall = null; }
        cam.clearLock();
      }
    } else if (b.st === 'dead') {
      if (g.tick % 6 === 0) g.ps.burst(g.em.smoke, b.x + (rngFx() - 0.5) * 40, mechBB(b) - 30, 1);
      if (g.tick % 37 === 0) g.ps.burst(g.em.sparks, b.x + (rngFx() - 0.5) * 50, mechBB(b) - 20, 3);
    }
  }
  /** il pilota contro il trasformatore: davanti al faro, in diagonale sotto gli isolatori, lontano da dove atterra;
   * salta le onde, si sposta dalle scintille, in ginocchio quando il nucleo spara */
  function mechPilot(/** @type {number} */ dt) {
    const b = g.boss, a = g.ctl.anim, A0 = BOSS.arena[0] + 10, A1 = BOSS.arena[1] - 10;
    BP.jumpP = false; BP.kneel = false; BP.hold = Math.max(0, BP.hold - dt); BP.jump = BP.hold > 0;
    const side = a.x < b.x ? -1 : 1;
    let tx = b.phase === 2 ? b.x + side * 97 : b.x + side * 104;   // fase 2: in diagonale (45°) sulla spalla dalla sua parte
    if (tx < A0 || tx > A1) tx = b.x - (tx - b.x);
    if (b.atk === 'storm' && b.strikeT < 0) for (const s of b.spots) if (Math.abs(a.x - s) < 16) tx = s + (a.x >= s ? 24 : -24);
    if (b.atk === 'leap') { const lx = b.jump ? b.jump.x1 : b.lx; if (Math.abs(a.x - lx) < 70) tx = lx + (a.x >= lx ? 80 : -80); if (tx < A0 || tx > A1) tx = lx - (tx - lx); }
    for (const w of b.waves) if (a.grounded && (a.x - w.x) * w.d > 0 && Math.abs(a.x - w.x) < 30) { BP.jumpP = true; BP.hold = 0.3; BP.jump = true; }
    if (b.phase === 3 && !b.jump && b.atk !== 'leap' && b.coreT < 0.35 && Math.abs(a.x - b.x) > 40) BP.kneel = true;
    if (b.phase === 1 && b.alarm > 0 && b.atk !== 'stomp' && Math.abs(a.x - b.x) > 48) BP.kneel = true;
    for (let i = 0; i < g.bn; i++) if (g.bo[i] === 1 && (g.bx[i] - a.x) * g.bvx[i] < 0 && Math.abs(g.bx[i] - a.x) < 90 && g.by[i] < a.y - 18 && g.by[i] > a.y - 34) BP.kneel = true;   // un colpo in arrivo all'altezza della testa
    tx = clamp(tx, A0, A1);
    if (BP.jump) BP.kneel = false;                        // saltare l'onda conta più che stare giù
    BP.x = BP.kneel || Math.abs(tx - a.x) < 4 ? 0 : Math.sign(tx - a.x);
    if (BP.x === 0 && !BP.kneel && b.st === 'fight' && a.facing !== -side) BP.x = -side;   // si gira verso il mech
  }
  function mechDraw(/** @type {any} */ r) {
    const b = g.boss;
    if (b.st === 'wait' && !near2(b.x)) return;
    const bb = r.batch, X = Math.round(b.x), f = b.f, gy = b.gy, BB = Math.round(mechBB(b)), BT = BB - 46;
    const [eye, ins, core] = b.parts, dead = b.st === 'dead';
    // le gambe: coscia e stinco (ginocchio all'indietro), il pistone idraulico, il piede a piastra; il passo alterna
    for (const s of [-1, 1]) {
      const p = b.walk / 9 + (s > 0 ? Math.PI : 0), hipX = X + s * 14, hipY = BB - 4;
      let fx = hipX + Math.round(Math.sin(p) * 5), fy = gy - Math.max(0, Math.round(Math.cos(p) * 3));
      if (b.walk === 0 || b.jump) { fx = hipX; fy = gy; }
      if (b.atk === 'stomp' && s === f) fy = gy - Math.round(b.stomp * 12);
      if (b.lift > 0) fy = Math.min(fy, BB + 20);
      const kx = (hipX + fx) / 2 - f * 7, ky = (hipY + fy) / 2 - 1;
      bb.style(ST_ENEMY_B);
      bb.line(hipX, hipY, Math.round(kx), Math.round(ky), 6, STONE[4]);
      bb.line(Math.round(kx), Math.round(ky), fx, fy - 2, 5, STONE[5]);
      bb.style(ST_ENEMY_F); bb.line(hipX + f * 3, hipY + 2, fx + f * 2, fy - 4, 1, STONE[11]);   // lo stelo del pistone
      bb.style(ST_ENEMY_B); bb.rect(fx - 7, fy - 3, 14, 3, STONE[3]); bb.rect(Math.round(kx) - 3, Math.round(ky) - 3, 6, 6, STONE[6]);
    }
    // il corpo: la cassa del trasformatore con le alette di raffreddamento, il coperchio, il cartello di pericolo
    bb.style(ST_ENEMY_B);
    bb.rect(X - 30, BT, 60, 46, dead ? STONE[2] : STONE[4]);
    bb.rect(X - 32, BT - 3, 64, 4, STONE[6]);
    bb.style(ST_ENEMY_F);
    for (let k = -26; k < 26; k += 3) if (k * f < 8) bb.rect(X + k, BT + 5, 1, 36, (k & 1) ? STONE[2] : STONE[6]);   // le alette sul retro
    bb.rect(X - 30, BT + 2, 60, 1, STONE[7]); bb.rect(X - 30, BB - 2, 60, 2, STONE[2]);
    {                                                    // il triangolo giallo col fulmine
      const tx = X + f * 12, ty = BT + 10;
      for (let k = 0; k < 9; k++) bb.rect(tx - (k >> 1), ty + k, (k >> 1) * 2 + 1, 1, YEL[2]);
      bb.rect(tx, ty + 3, 1, 2, STONE[0]); bb.rect(tx - 1, ty + 5, 2, 1, STONE[0]); bb.rect(tx - 1, ty + 6, 1, 2, STONE[0]);
    }
    // gli isolatori in cima: pile di dischi di porcellana coi cappucci di metallo
    for (const k of [-14, 0, 14]) {
      for (let d = 0; d < 5; d++) bb.rect(X + k - (d & 1 ? 2 : 3), BT - 4 - d * 3, d & 1 ? 5 : 7, 2, d & 1 ? RUST[5] : RUST[6]);
      bb.rect(X + k - 1, BT - 18, 3, 3, STONE[9]);
    }
    // gli isolatori delle spalle (il punto debole della fase 2): un braccio corto e una pila di dischi che punta in alto e fuori
    for (const s of [-1, 1]) {
      const sx = X + s * 38, sy = BT + 4, live = !ins.dead, lit = ins.hitT > 0 && live, hot = b.atk === 'storm' && live;
      bb.style(ST_ENEMY_B); bb.rect(s < 0 ? X - 36 : X + 30, sy + 2, 6, 5, STONE[5]);
      if (live) {
        bb.style(hot ? ST_EYE : ST_ENEMY_F);
        for (let d = 0; d < 4; d++) bb.rect(sx - 4 + s * d, sy + 4 - d * 4, 8, 2, lit ? STONE[17] : hot ? CYAN[(d + (g.tick >> 2)) % 3 + 1] : RUST[5 + (d & 1)]);
        bb.style(ST_ENEMY_B); bb.rect(sx - 2 + s * 4, sy - 11, 4, 3, STONE[9]);
        if (hot) r.addLight({ x: sx, y: sy - 4, color: hexToLinear(0x60c0ff), intensity: 0.8 + b.charge, radius: 46, kind: 'point', gi: 0.3 });
      } else { bb.style(ST_CHUNK); bb.rect(sx - 3, sy + 1, 5, 4, STONE[1]); }
    }
    // la mascella col faro (fase 1), la piastra e il nucleo (fase 3)
    bb.style(ST_ENEMY_B);
    bb.rect(f > 0 ? X + 22 : X - 36, BB - 2, 14, 14, eye.dead ? STONE[2] : STONE[5]);
    if (!eye.dead && b.st !== 'wait' && !dead) {
      const lit = eye.hitT > 0, al = b.alarm > 0;
      bb.style(ST_EYE); bb.rect(eye.x - 3, eye.y - 3, 6, 6, lit ? STONE[17] : al ? RED[3] : b.st === 'enter' && b.stT < 1.6 ? STONE[3] : YEL[3]);
      if (b.phase === 1 && b.st === 'fight') {
        const sx = eye.x + f * 3, sy = eye.y, ux = f * Math.cos(b.ang), uy = Math.sin(b.ang), ex = sx + ux * b.len, ey = sy + uy * b.len;
        r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0 });
        r.fx.band(sx, sy, ex, ey, 4, 8 + b.len * 0.42, al ? RED[2] : STONE[14], 0.1);
        r.fx.band(sx, sy, ex, ey, 2, 3 + b.len * 0.16, al ? RED[3] : STONE[16], 0.12);
        r.addLight({ x: ex, y: ey - 5, color: al ? RED_L : SEARCH_L, intensity: 2.4, radius: 56, kind: 'point', soft: true, aspect: 0.6, gi: 0.3, important: true, name: 'faro' });
      }
    } else if (eye.dead && !dead && g.tick % 9 < 2) { bb.style(ST_EYE); bb.rect(eye.x - 1, eye.y, 2, 2, CYAN[3]); }
    if (b.shut) { bb.style(ST_ENEMY_B); bb.rect(core.x - 7, core.y - 8, 14, 14, STONE[6]); bb.style(ST_ENEMY_F); for (const [u, v] of [[-5, -6], [4, -6], [-5, 4], [4, 4]]) bb.rect(core.x + u, core.y + v, 1, 1, STONE[10]); }
    else if (!core.dead && !dead) {
      const pulse = 0.5 + 0.5 * Math.sin(b.t * 9), lit = core.hitT > 0;
      bb.style(ST_ENEMY_B); bb.rect(core.x - 7, core.y - 8, 14, 14, STONE[1]);
      bb.style(ST_HOT); bb.circle(core.x, core.y, 5, lit ? STONE[17] : pulse > 0.5 ? YEL[3] : WARM[2]);
      r.addLight({ x: core.x, y: core.y, color: hexToLinear(0xff9030), intensity: 1.4 + pulse, radius: 70, kind: 'point', gi: 0.4 });
    }
    // le luci d'ingombro rosse sul coperchio
    if (!dead && b.st !== 'wait' && (g.tick >> 4) & 1) {
      bb.style(ST_EYE); bb.rect(X - 31, BT - 5, 2, 2, RED[3]); bb.rect(X + 29, BT - 5, 2, 2, RED[3]);
      r.addLight({ x: X, y: BT - 6, color: RED_L, intensity: 0.7, radius: 50, kind: 'point', gi: 0.2 });
    }
    // gli archi fra gli isolatori in cima, i fulmini sui punti, le scintille che strisciano prima
    bb.style(ST_BOLT);
    if (!dead) for (const ar of b.arcs) if (ar[6] < 0.12) { bb.line(ar[0], ar[1], Math.round(ar[2]), Math.round(ar[3]), 1, CYAN[3]); bb.line(Math.round(ar[2]), Math.round(ar[3]), ar[4], ar[5], 1, CYAN[2]); r.addLight({ x: ar[2], y: ar[3], color: hexToLinear(0x80d0ff), intensity: 0.9, radius: 40, kind: 'spark' }); }
    if (b.atk === 'storm') {
      r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0 });
      for (const s of b.spots) {
        const y = L.topY(s);
        if (b.strikeT < 0) {
          for (let k = 0; k < 4; k++) r.fx.rect(Math.round(s + (hash1(k + g.tick, 7) - 0.5) * 18), y - 1 - (k & 1), 1, 1, CYAN[3], 0.5 + 0.5 * b.charge);
          r.fx.rect(s - 10, y - 1, 20, 1, CYAN[1], 0.25 + 0.3 * b.charge);
        } else {
          let px0 = ins.x, py0 = ins.y - 10;
          bb.style(ST_BOLT);
          for (let k = 1; k <= 6; k++) {
            const u = k / 6, nx = Math.round(ins.x + (s - ins.x) * u + (k < 6 ? (hash1(k * 13 + s, g.tick >> 1) - 0.5) * 16 : 0)), ny = Math.round(py0 + (y - (ins.y - 10)) * u);
            bb.line(Math.round(px0), Math.round(py0 + 0), nx, ny, 2, k & 1 ? CYAN[3] : STONE[17]); px0 = nx; py0 = ny;
          }
          r.addLight({ x: s, y: y - 20, color: hexToLinear(0xa0e0ff), intensity: 3, radius: 90, kind: 'point', gi: 0.4 });
        }
      }
    }
    // l'ombra rossa dove atterra, e le onde d'urto
    r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
    if (b.atk === 'leap') {
      const lx = Math.round(b.jump ? b.jump.x1 : b.lx), y = L.topY(lx) - 1, bl = (g.tick >> 2) & 1 ? 0.9 : 0.45;
      r.fx.rect(lx - 30, y, 6, 1, RED[2], bl); r.fx.rect(lx + 25, y, 6, 1, RED[2], bl); r.fx.rect(lx - 30, y - 3, 1, 3, RED[2], bl); r.fx.rect(lx + 30, y - 3, 1, 3, RED[2], bl);
      r.fx.rect(lx - 22, y, 45, 1, STONE[0], 0.6);
    }
    r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0 });
    for (const w of b.waves) {
      const x = Math.round(w.x), y = L.topY(x), al = 0.9 * (1 - w.t / 1.2);
      r.fx.rect(x - 2, y - 7, 4, 7, CYAN[2], al * 0.5); r.fx.rect(x - 1, y - 9, 2, 9, STONE[16], al * 0.6);
      r.addLight({ x, y: y - 6, color: hexToLinear(0x80c0ff), intensity: 0.8 * al, radius: 30, kind: 'spark' });
    }
  }
  const near2 = (/** @type {number} */ x) => Math.abs(x - g.ctl.anim.x) < W;

  function reset(full = true) {
    if (full) g.spawnX = Number(app.param('start', 40)) || 40;   // ?start=x: si parte da lì (prove e video)
    else if (g.boss && g.boss.st !== 'wait' && g.boss.st !== 'dead') g.spawnX = BOSS.arena[0] + 16;   // durante il boss si rinasce nell'arena
    if (g.bridge) g.bridge.dispose();
    env.areas.length = 0;
    // salto dal muro (Jump Lab / Celeste): in aria contro un muro, salto = calcio via dal muro; premendo contro il
    // muro mentre si cade si scivola piano
    g.ctl = createPlatformer(world, g.spawnX, L.roofY(g.spawnX) - 40, { feel: { BODY_W: 10, BODY_H: 26, ...FEEL_EXTRA },
      onEvent: (t, e) => {
        if (t === 'land' && e) {
          for (const [x0, x1, ty] of L.stalls) if (e.x >= x0 - 3 && e.x <= x1 + 3 && Math.abs(e.y - ty) < 3) g.trampo = { x: e.x, y: ty, speed: e.speed };
          if (e.speed > 200) emitEv('land', g.ctl.anim.x, g.ctl.anim.y);
          else if (e.speed > 80 && g.ps) g.ps.burst(g.em.dust, g.ctl.anim.x, g.ctl.anim.y, 2);
          play('land', { x: g.ctl.anim.x, y: g.ctl.anim.y, gain: clamp(e.speed / 380, 0.35, 1) });
        }
        if (t === 'jump') { play('jump', { x: g.ctl.anim.x, y: g.ctl.anim.y }); if (g.ps) g.ps.burst(g.em.dust, g.ctl.anim.x, g.ctl.anim.y, 3); }
        if (t === 'walljump' && e) {
          play('jump', { x: g.ctl.anim.x, y: g.ctl.anim.y });
          if (g.ps) g.ps.burst(g.em.dust, g.ctl.anim.x - e.dir * 5, g.ctl.anim.y - 10, 5);
          rumble(0.1, 0.3, 60);
        }
      } });
    g.pilot = demo ? createPilot(g.ctl, [{ to: L.goalX + 6 }], {}) : null;
    g.wind = createWind({ x: S.len(day ? 12 : 14), gust: S.len(22), seed });
    g.ps = createParticles({ capacity: 512, seed });
    g.em = defineEmitters(g.ps, {
      dust: { colors: [STONE[9], STONE[6]] },
      sparks: { colors: [CYAN[3], CYAN[2], CYAN[1]] },
      fire: { preset: 'sparks', colors: [WARM[3], YEL[3], WARM[1], RUST[5]], life: [0.3, 0.9], speed: [60, 190] },
      splash: { preset: 'sparks', colors: [TEAL[7], TEAL[5], STONE[13]], life: [0.3, 0.8], speed: [50, 160] },
      bubbles: { preset: 'bubbles', colors: [TEAL[6], STONE[13]] },
      steam: { preset: 'steam', colors: [STONE[11], STONE[9]], life: [2.2, 3.6], speed: [16, 30], size: [3, 6] },
      drip: { preset: 'drip', colors: [STONE[12]] },
      glint: { preset: 'sparks', colors: [RED[3], RED[2], WARM[3]], life: [0.25, 0.6], speed: [40, 110] },
      smoke: { preset: 'steam', colors: [STONE[5], STONE[3]], life: [1.0, 1.8], speed: [10, 22], size: [2, 4] },
    });
    g.col = createCollider({ tilemap: map });
    g.life = createLife({ wind: g.wind, particles: g.ps, events: app.events, collider: g.col, emit: g.em, view: [W, H], seed });
    if (full) L.lamps.forEach((t, i) => { lampAlive[i] = deadInit(t); });
    lampObjs = L.lamps.map((t, i) => {
      const x = t * 8 + 4 + px(7), y = L.roofY(t * 8 + 4) - px(55), flick = dark && (L.def.flickerLamps || []).includes(t);
      const lamp = g.life.add(createLamp({ x, y, color: SODIUM, intensity: 1.7, radius: px(150), model: flick ? 'neon' : 'steady', lit: lampAlive[i] && !day }));
      return { i, x, y, gx: t * 8 + 4 + px(6) + 1, gy: L.roofY(t * 8 + 4) - px(57) + 1, lamp };
    });
    if (!dark && !day) for (const sg of L.signs) if (sg !== L.signs[L.def.flickerSign ?? -1]) g.life.add(createLamp({ x: sg.x + sg.w / 2, y: sg.y + 6, color: sg.light, intensity: 0.8, radius: px(78), model: 'steady' }));
    g.life.add(createLamp({ x: L.goalX + 1, y: L.roofY(L.goalX) - px(42), color: hexToLinear(0x60ffc0), intensity: 1.4, radius: px(90), model: 'steady' }));
    if (water) for (const gp of L.gaps) {                 // le luci di navigazione: rosso a sinistra, verde a destra
      g.life.add(createLamp({ x: gp.x0 * 8 - 3, y: gp.rl * 8 - 20, color: RED_L, intensity: 1.1, radius: px(62), model: 'steady' }));
      g.life.add(createLamp({ x: (gp.x0 + gp.w) * 8 + 3, y: gp.rl * 8 - 20, color: GREEN_L, intensity: 1.1, radius: px(62), model: 'steady' }));
    }
    if (L.id === 'tetti') {                               // la lampadina sopra la porta di ogni casotto
      for (const [b0, bw, bh, top] of L.blocks) if (bh >= 3) g.life.add(createLamp({ x: b0 * 8 + Math.round(bw * 8 * 0.3) + 4, y: top * 8 + bh * 8 - 18, color: SODIUM, intensity: 0.9, radius: px(60), model: 'steady' }));
    }
    if (water) for (let x = px(20); x < L.worldW - px(40); x += px(170) + Math.round(hash1(x, seed) * px(90))) {
      let ok = true;
      for (const gp of L.gaps) if (x + px(40) > gp.x0 * 8 - 20 && x < (gp.x0 + gp.w) * 8 + 16) ok = false;
      for (const [b0, bw] of L.blocks) if (x + px(40) > b0 * 8 && x < (b0 + bw) * 8) ok = false;
      if (ok) g.life.add(createBlades({ x, y: L.roofY(x), w: px(40), colors: day ? OLIVE.slice(1, 6) : TEAL.slice(1, 6), preset: 'grass', seed: seed + x }));
    }
    if (weather) g.life.add(createWeather(g.ps, { kind: weather, view: [W, H], colors: [STONE[13], STONE[10]], seed }));
    g.life.add(createCloudDrift({ x: 0, y: Math.round(H * 0.04), w: W * 3, h: Math.round(H * 0.2), count: 12, speed: S.len(9), kind: 'mix', size: [px(26), px(60)],
      colors: day ? [ROSE[5], WARM[2], LIME[11]] : [STONE[2], STONE[3], STONE[4]], plane: STACK.planes[1], seed }));
    // al tramonto: lunghe nuvole sottili nella fascia lilla, a un passo o due dal cielo, accese dal sole basso
    if (day) g.life.add(createCloudDrift({ x: 0, y: Math.round(H * 0.2), w: W * 3, h: Math.round(H * 0.3), count: 18, speed: S.len(4), kind: 'wisp',
      size: [px(90), px(220)], colors: [SKY_DAY[6], SKY_DAY[9], SKY_DAY[12]], plane: STACK.planes[1], seed: seed + 77 }));
    if (day) addCloth();
    g.bridge = bridgeLife(app.events, g.life, BRIDGE);
    g.dying = -1; g.hurtT = 0; g.slide = 0; g.turnT = 0; g.idleT = 0; g.gest = 0; g.guns.length = 0; g.splashes.length = 0;
    if (full) g.corpses.length = 0;
    g.flareList.length = 0; g.arcs.length = 0; g.flares = full ? 3 : Math.max(g.flares, 2); g.reveal = 0; g.spot = 0;
    g.bn = 0; g.sn = 0; g.dn = 0; g.booms.length = 0; g.falls.length = 0; g.feath.length = 0; g.hp = 5; g.inv = 1; g.cool = 0; g.flash = 0; g.stop = 0; g.sink = 0; g.kneel = false; g.kneelK = 0; g.weapon = 0; g.falling = false;
    if (full) { g.deaths = 0; g.won = false; spawnEnemies(); }
    HERO_FIG.reset(g.ctl.anim.x, g.ctl.anim.y, 1);
    cam.snap(g.ctl.body);
  }

  /** @param {number} x @param {number} y @param {number} vx @param {number} vy @param {number} owner 0 eroina, 1 nemico @param {number} [kind] 0 blaster, 1 ventaglio */
  function fire(x, y, vx, vy, owner, kind = 0) {
    if (g.bn >= MAXB) return;
    const i = g.bn++;
    g.bx[i] = x; g.by[i] = y; g.bvx[i] = vx; g.bvy[i] = vy; g.bt[i] = 0; g.bo[i] = owner; g.bw[i] = kind;
    if (owner) play('enemy_shot', { x, y });
  }
  function killBullet(/** @type {number} */ i) {
    const j = --g.bn;
    g.bx[i] = g.bx[j]; g.by[i] = g.by[j]; g.bvx[i] = g.bvx[j]; g.bvy[i] = g.bvy[j]; g.bt[i] = g.bt[j]; g.bo[i] = g.bo[j]; g.bw[i] = g.bw[j];
  }
  /** un'esplosione: palla di fuoco a gradini, onda d'urto, fumo che sale ed è illuminato dalla scena, rottami, scintille */
  function explode(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ big) {
    g.booms.push({ x, y, t: 0, big });
    const nS = big ? 11 : 5;
    for (let k = 0; k < nS && g.sn < MAXP; k++) {
      const i = g.sn++, a = rng() * Math.PI * 2, v = 10 + rng() * (big ? 45 : 25);
      g.sx[i] = x + Math.cos(a) * 3; g.sy[i] = y + Math.sin(a) * 3; g.svx[i] = Math.cos(a) * v; g.svy[i] = Math.sin(a) * v * 0.6 - 18;
      g.st[i] = -rng() * 0.12; g.sl[i] = 0.65 + rng() * 0.65; g.sr[i] = (big ? 3.2 : 2.4) + rng() * 2.2;
    }
    for (let k = 0; k < (big ? 8 : 4) && g.dn < MAXD; k++) {
      const i = g.dn++, a = -Math.PI / 2 + (rng() - 0.5) * 2.4, v = 90 + rng() * 120;
      g.dx[i] = x; g.dy[i] = y; g.dvx[i] = Math.cos(a) * v; g.dvy[i] = Math.sin(a) * v; g.dt[i] = 0; g.ds[i] = 1 + Math.floor(rng() * 3);
    }
    g.ps.burst(g.em.fire, x, y, big ? 26 : 12);
    emitEv('boom', x, y);
    play('explosion', { x, y, gain: big ? 1 : 0.7 });
    const near = 1 - clamp(Math.abs(x - g.ctl.anim.x) / 300, 0, 1);
    if (near > 0) rumble(0.7 * near, 0.4 * near, big ? 260 : 150);
    cam.addTrauma(big ? 0.5 : 0.25);
    g.stop = big ? 4 : 2;                               // un attimo di fermo: il colpo pesa
  }
  /** il gabbiano-drone abbattuto: è un uccello, non una bomba. Uno sbuffo di piume che il vento si porta via, due
   * scintille del meccanismo e il corpo che cade avvitandosi fino alla banchina o in acqua */
  function downGull(/** @type {any} */ e) {
    feathers(e.x, e.y, 12); g.ps.burst(g.em.sparks, e.x, e.y, 3);
    g.falls.push({ x: e.x, y: e.y, vx: (e.vx || 0) * 0.3 + (e.x % 2 ? 18 : -18), vy: -40, t: 0 });
    play('hit_metal', { x: e.x, y: e.y }); cam.addTrauma(0.06);
  }
  /** uno sbuffo di piume: si aprono a ventaglio, poi planano dondolando col vento. Le muove il gioco con un caso suo
   * (hash1), non col caso del gioco; le disegna l'fx NON illuminato (dal G-buffer uscivano color fango) */
  function feathers(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ n) {
    for (let k = 0; k < n && g.feath.length < 60; k++) {
      const h = hash1(g.tick * 7 + k, 4242), a = -Math.PI / 2 + (h - 0.5) * 2.8, v = 25 + hash1(g.tick + k * 13, 4243) * 45;
      g.feath.push([x, y, Math.cos(a) * v, Math.sin(a) * v, 0, 1.3 + hash1(k, g.tick) * 1.2, k]);
    }
  }
  /** il tratto (x0, y0) → (x1, y1) passa dentro il rettangolo centrato in (cx, cy) di mezze misure hw, hh? */
  function segHit(/** @type {number} */ x0, /** @type {number} */ y0, /** @type {number} */ x1, /** @type {number} */ y1, /** @type {number} */ cx, /** @type {number} */ cy, /** @type {number} */ hw, /** @type {number} */ hh) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3));
    for (let s = 1; s <= n; s++) if (Math.abs(x0 + (x1 - x0) * s / n - cx) < hw && Math.abs(y0 + (y1 - y0) * s / n - cy) < hh) return true;
    return false;
  }
  /** un lampione colpito: il vetro scoppia, la luce si spegne e resta spenta */
  function breakLamp(/** @type {any} */ lo) {
    lampAlive[lo.i] = false; lo.lamp.douse();
    g.ps.burst(g.em.fire, lo.gx, lo.gy, 8); g.ps.burst(g.em.sparks, lo.gx, lo.gy, 5);
    for (let k = 0; k < 4 && g.dn < MAXD; k++) { const i = g.dn++; g.dx[i] = lo.gx; g.dy[i] = lo.gy; g.dvx[i] = (rng() - 0.5) * 120; g.dvy[i] = -40 - rng() * 80; g.dt[i] = 0; g.ds[i] = 0; }
    play('lamp_break', { x: lo.gx, y: lo.gy }); g.score += 25;
  }
  function throwFlare() {
    const a = g.ctl.anim;
    g.flares--; g.flareCd = 0.5;
    g.flareList.push({ x: a.x + a.facing * 6, y: a.y - 22, vx: a.facing * 160 + a.vx * 0.4, vy: -150, burn: 12, rest: false, t: 0 });
    if (g.flareList.length > 4) g.flareList.shift();
    play('flare', { x: a.x, y: a.y });
  }
  /** un oggetto che cade dal nemico abbattuto e resta a terra 12 s @param {string} kind @param {number} x @param {number} y */
  function dropItem(kind, x, y) { g.items.push({ kind, x, y, vy: -110, fixed: false, t: 0, life: 12 }); }
  function hurtHero(/** @type {number} */ fromX) {
    if (g.inv > 0 || g.won || g.sink > 0) return;
    g.hp--; g.inv = 1.3; g.kneel = false;
    g.ctl.vx = (g.ctl.anim.x < fromX ? -1 : 1) * 140; g.ctl.vy = -160;
    cam.addTrauma(0.35);
    emitEv('hit', g.ctl.anim.x, g.ctl.anim.y - 14);
    play('hurt', { x: g.ctl.anim.x, y: g.ctl.anim.y });
    rumble(1, 0.6, 220);
    if (g.hp <= 0) { g.ctl.vx = (g.ctl.anim.x < fromX ? -1 : 1) * 175; g.ctl.vy = -210; die('hit'); } else g.hurtT = 0.28;
  }
  /** la morte: 'hit' la spinta la butta indietro, atterra in ginocchio e si accascia in avanti; 'zap' i cavi la scuotono e crolla;
   * 'water' e 'void' (affondata, caduta fuori dal mondo) ripartono subito */
  function die(/** @type {string} */ kind = 'hit') {
    if (kind === 'water' || kind === 'void') { g.deaths++; reset(false); return; }
    if (g.dying >= 0) return;
    g.dying = 0; g.dieMode = kind === 'zap' ? 1 : 0; g.inv = 99; g.dieThud = false;  g.dieLand = -1; g.kneel = false; g.slide = 0; g.hurtT = 0;
    rumble(1, 0.8, 380); cam.addTrauma(0.4);
  }
  /** un soldato abbattuto: sussulta all'indietro, cade in ginocchio, crolla a faccia in giù; il fucile vola via */
  function killTrooper(/** @type {any} */ e) {
    const away = Math.sign(e.x - g.ctl.anim.x) || 1;
    g.corpses.push({ e, t: 0, away, thud: false });
    e.fig.st.gun = false;
    g.guns.push({ x: e.x + away * 4, y: e.y - 16, vx: away * (50 + rngFx() * 40), vy: -130 - rngFx() * 50, t: 0, rest: false, bounces: 0 });
    g.ps.burst(g.em.sparks, e.x, e.y - 18, 6);
  }

  /** dove esce il colpo: la punta dell'arma della figura, in px di mondo (dopo la build) */
  const MUZ = { x: 0, y: 0 };
  function muzzle() {
    const J = HERO_FIG.R.J, k = HERO_H / 34;
    HERO_FIG.R.at(J.handU[0] + AIM.u * (12 - KICK.k) * k, J.handV[0] + AIM.v * (12 - KICK.k) * k, TMP);
    MUZ.x = Math.round(HERO_FIG.x + TMP[0]); MUZ.y = Math.round(HERO_FIG.y + TMP[1]);
    return MUZ;
  }
  /** mani verso la mira: la vicina tiene l'arma, la lontana la sostiene un po' più avanti
   * @param {any} R @param {{ u: number, v: number }} aim @param {number} H */
  function aimArms(R, aim, H) {
    const J = R.J, p = R.pose, reach = 0.3 * H;
    p.hands[0] = J.shU[0] + aim.u * reach * 0.75; p.hands[1] = J.shV[0] + aim.v * reach * 0.75 - 1;
    p.hands[2] = J.shU[0] + aim.u * reach * 1.15; p.hands[3] = J.shV[0] + aim.v * reach * 1.15 - 1;
  }
  const setAim = (/** @type {{ u: number, v: number }} */ aim, /** @type {number} */ ax, /** @type {number} */ ay) => {
    const k = ax && ay ? 0.7071 : 1; aim.u = (ax ? 1 : 0) * k; aim.v = -ay * k;
  };

  /**
   * Le pose che il kit non ha, sopra quelle dei suoi stati (che a ogni tick riscrivono piedi, mani, piegamenti e vista):
   * la girata che passa per la vista di fronte, i gesti da ferma, il colpo, la scivolata, la morte.
   * @param {number} dt @param {any} a @param {any} R @param {boolean} wantFire @param {boolean} lock
   */
  function heroPose(dt, a, R, wantFire, lock) {
    const p = R.pose, H = HERO_H, f = a.facing, PI = Math.PI;
    let yaw = NaN;
    if (f !== g.lastFacing) { g.turnT = 0.14; g.turnFrom = g.lastFacing; g.lastFacing = f; }
    if (g.turnT > 0) {                                   // la girata: tre passi tenuti, a metà di fronte a noi
      g.turnT -= dt;
      const q = Math.min(4, Math.floor((1 - g.turnT / 0.14) * 4) + 1) / 4;
      if (q < 1 && g.dying < 0 && g.slide <= 0) yaw = g.turnFrom > 0 ? PI * q : PI * (1 - q);
    }
    // da ferma un po': ogni 5 s un gesto, a turno si scrolla la pioggia o si guarda intorno
    const idle = g.dying < 0 && a.grounded && Math.abs(a.vx) < 4 && !wantFire && !g.kneel && g.slide <= 0 && !lock && g.hurtT <= 0 && !g.won;
    g.idleT = idle ? g.idleT + dt : 0;
    if (idle && g.idleT > 4 && g.gest <= 0 && (g.idleT - 4) % 5 < dt) { g.gest = 1; g.gestKind ^= 1; }
    if (!idle) g.gest = 0;
    if (g.gest > 0) {
      g.gest -= dt;
      const t = 1 - g.gest;
      if (g.gestKind === 0) {
        if (t < 0.6) {
          const sh = (Math.floor(t * 16) & 1) ? 1 : -1;
          p.lean = 0.13 * sh; p.nod = 0.3 * sh; p.bob = (Math.floor(t * 16) & 2) ? 1 : 0;
          if (g.tick % 3 === 0) g.ps.burst(g.em.drip, a.x + sh * 5, a.y - 27, 2);
        }
      } else {
        const side = f > 0 ? 0 : PI, front = PI / 2;
        if (t < 0.15 || (t >= 0.55 && t < 0.7)) yaw = (side + front) / 2; else if (t < 0.55) yaw = front;
        if (t >= 0.7 && t < 0.92) p.look = -1;
      }
    }
    if (g.hurtT > 0) { g.hurtT -= dt; p.lean = -0.16 * f; p.nod = 0.3; p.bow = -0.12; p.crouch = Math.max(p.crouch, 3); }
    if (g.slide > 0) {                                   // la scivolata: tallone avanti, peso indietro, bassa
      p.legs = 'free'; p.crouch = 0.3 * H; p.lean = -0.12 * f; p.bow = -0.15; p.toe = 0;
      p.feet[0] = 0.3 * H; p.feet[1] = 0; p.feet[2] = 0.02 * H; p.feet[3] = 0;
    }
    if (g.dying >= 0) {
      yaw = NaN; p.hands.fill(NaN);
      if (g.dieMode === 1) {                             // folgorata: scossa a scatti, poi crolla in ginocchio
        const sh = (g.tick >> 1) & 1 ? 1 : -1;
        if (g.dying < 0.75) { p.lean = 0.1 * sh; p.nod = 0.25 * sh; p.bow = 0.1; }
        else { p.legs = 'kneel'; p.bow = 1.1; p.crouch = 0; p.feet.fill(NaN); p.toe = 0; }
      } else if (!a.grounded) { p.lean = -0.2 * f; p.bow = -0.4; p.nod = -0.3; p.toe = 1; }
      else {                                             // atterra in ginocchio, poi si accascia in avanti
        if (g.dieLand < 0) g.dieLand = g.dying;
        const k = g.dying - g.dieLand;
        p.legs = 'kneel'; p.lean = 0; p.toe = 0; p.air = 0; p.crouch = 0; p.feet.fill(NaN);
        if (k < 0.28) { p.bow = 0.35; p.nod = -0.2; }
        else { p.bow = 1.25; p.nod = 0.7; }
        if (k >= 0.28 && !g.dieThud) { g.dieThud = true; play('body_fall', { x: a.x, y: a.y }); g.ps.burst(g.em.dust, a.x, a.y, 6); cam.addTrauma(0.15); }
      }
    }
    p.yaw = yaw;
    R.build();
    if (g.dying < 0) { aimArms(R, AIM, HERO_H); R.build(); }
    // la sciarpa il kit la aggancia al collo della SUA posa: un passo minimo la riporta sul collo di questa
    HERO_FIG.cloth?.follow(R, a.x, a.y, 1e-4, a.vx, a.vy);
  }

  // l'input visto dal platformer: in ginocchio o col tasto di mira libera i passi sono bloccati, ma una pressione
  // nel verso opposto gira comunque l'eroina (passa un solo tick: si gira senza spostarsi)
  const HOLD = {
    src: /** @type {any} */ (null), block: false, turn: 0,
    down(/** @type {string} */ a) { if (this.block && (a === 'left' || a === 'right')) return this.turn === (a === 'left' ? -1 : 1); return this.src.down(a); },
    pressed(/** @type {string} */ a) { if (this.block && (a === 'left' || a === 'right')) return false; return this.src.pressed(a); },
    buffered(/** @type {string} */ a, /** @type {number} */ s) { return this.src.buffered(a, s); },
    consume(/** @type {string} */ a) { this.src.consume(a); },
    axisX() { return this.block ? this.turn : this.src.axisX(); },
    axisY() { return this.src.axisY(); },
  };

  const eyY = (/** @type {any} */ e) => (e.kind === 'bosspart' ? e.y : e.kind === 'drone' || e.kind === 'capsule' || e.kind === 'gull' ? e.y : e.kind === 'diver' ? e.y - 2 : e.kind === 'turret' ? e.y - 8 : e.y - TROOP_H * 0.6);
  /** il pilota automatico: c'è una direzione delle 8 il cui colpo, dalla canna, arriva libero al nemico? */
  const SOL = { ax: 0, ay: 0 };
  function solution(/** @type {any} */ e) {
    if (e.under) return null;
    const a = g.ctl.anim, m0x = a.x + a.facing * 12, m0y = a.y - HERO_H * 0.62;
    const dx = e.x - a.x, dy = eyY(e) - m0y;
    if (Math.hypot(dx, dy) > 210 || dy > 8) return null;
    const ang = Math.atan2(-dy, Math.abs(dx)), fx = Math.sign(dx) || a.facing;
    SOL.ax = ang > 1.18 ? 0 : fx; SOL.ay = ang > 0.39 ? -1 : 0;
    const mx = SOL.ax ? a.x + SOL.ax * 12 : m0x, my = SOL.ay ? m0y - 8 : m0y;
    const k = SOL.ax && SOL.ay ? 0.7071 : 1, vx = SOL.ax * k, vy = SOL.ay * k;
    for (let t = 0; t < 230; t += 3) {
      const x = mx + vx * t, y = my + vy * t;
      if (Math.abs(x - e.x) < 9 && Math.abs(y - eyY(e)) < 10) return SOL;
      if (map.rectSolid(Math.floor(x), Math.floor(y), 1, 1)) return null;
    }
    return null;
  }
  const losClear = (/** @type {number} */ x0, /** @type {number} */ y0, /** @type {number} */ x1, /** @type {number} */ y1) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4);
    for (let i = 1; i < n; i++) if (map.rectSolid(Math.floor(x0 + (x1 - x0) * i / n), Math.floor(y0 + (y1 - y0) * i / n), 1, 1)) return false;
    return true;
  };
  /** in che vuoto sta questa x (o null) */
  const gapAt = (/** @type {number} */ x) => { for (const gp of L.gaps) if (x >= gp.x0 * 8 && x < (gp.x0 + gp.w) * 8) return gp; return null; };

  function step(/** @type {number} */ dt, /** @type {any} */ input) {
    if (input && input.pressed('pause') && !g.won) { g.paused = !g.paused; app.audio?.setLowpass?.(g.paused ? 'pause' : 'off'); }
    if (g.paused) return;
    g.tick++; g.t += dt; g.titleT = Math.max(0, g.titleT - dt);
    if (g.stop > 0) { g.stop--; cam.shake(dt); return; }   // fermo d'impatto: solo la scossa continua
    const ctl = g.ctl, a = ctl.anim;
    // le zattere: dondolano e vanno piano avanti e indietro nella darsena
    for (const r of rafts) {
      r.ph += dt;
      r.solid.moveTo(r.x0 + (r.x1 - r.x0) * (0.5 + 0.5 * Math.sin(r.ph * 0.35)), r.wy - 4 + Math.round(Math.sin(r.ph * 1.7)));
      if (r.sail) r.sail.moveTo(Math.round(r.solid.x) + 13, Math.round(r.solid.y) - 27);
    }
    world.update(dt);
    // affondare: l'eroina caduta in acqua non si comanda più, solo bolle; poi si riparte dal lampione
    if (g.sink > 0) {
      g.sink -= dt;
      if (g.tick % 6 === 0) g.ps.burst(g.em.bubbles, a.x + (rng() - 0.5) * 8, g.sinkY + 4, 1);
      if (g.sink <= 0) die('water');
      g.life.update(dt, cam); g.ps.update(dt, g.col, g.wind.sample); cam.update(dt, ctl.body);
      return;
    }
    const dying = g.dying >= 0;
    if (dying) {
      g.dying += dt;
      if (g.dieMode === 1 && g.tick % 4 === 0) {         // folgorata: scintille e archi le corrono addosso
        g.ps.burst(g.em.sparks, a.x + (rngFx() - 0.5) * 10, a.y - 8 - rngFx() * 16, 2);
        g.arcs.push({ pts: [a.x - 9, a.y - 4 - rngFx() * 8, a.x - 2, a.y - 14 - rngFx() * 8, a.x + 4, a.y - 6, a.x + 10, a.y - 18 - rngFx() * 8], t: 0, x: a.x, y: a.y - 12 });
      }
      if (g.dying > (g.dieMode ? 1.1 : 1.7)) { g.deaths++; reset(false); return; }
    }
    const bossPilot = !!(g.pilot && g.boss && (g.boss.st === 'enter' || g.boss.st === 'fight' || g.boss.st === 'dying'));
    if (bossPilot && !dying) bossPilotThink(dt);
    let fight = false;                                    // in demo il pilota si ferma a combattere, poi riparte
    if (g.pilot) for (const e of g.enemies) if (!e.dead && (e.x - a.x) * a.facing > -10 && Math.abs(e.x - a.x) < 160 && ctl.grounded && solution(e)) fight = true;
    if (g.pilot && !fight && !dying && !bossPilot) g.pilot.update(dt);
    // ginocchio (giù da fermi a terra) e mira libera (C / Shift / LB): i passi si bloccano
    const live = input && !g.pilot && !dying;
    const ix = live ? input.axisX() : 0, iy = live ? input.axisY() : 0;
    const lock = !!(live && input.down('dash'));
    // la scivolata: giù mentre corre; passa sotto i colpi, si può sparare in avanti
    if (live && g.slide <= 0 && a.grounded && Math.abs(a.vx) > 70 && input.pressed('down') && !ctl.body.onLadder) {
      g.slide = 0.42; g.slideDir = Math.sign(a.vx); play('slide', { x: a.x, y: a.y }); g.ps.burst(g.em.dust, a.x, a.y, 4);
    }
    if (g.slide > 0) { g.slide -= dt; if (!a.grounded || dying) g.slide = 0; }
    g.kneel = !!(live && g.slide <= 0 && iy > 0 && a.grounded && a.state !== 'climb' && !ctl.body.onLadder && !(ctl.body.ladderBelowX === ctl.body.ladderBelowX))
      || (bossPilot && BP.kneel && a.grounded);
    if (live) { HOLD.src = input; HOLD.block = g.kneel || (lock && a.grounded); HOLD.turn = ix !== 0 && ix !== a.facing ? ix : 0; }
    if (g.slide > 0) { ctl.vx = g.slideDir * (90 + 240 * (g.slide / 0.42)); if (g.tick % 3 === 0) g.ps.burst(g.em.dust, a.x - g.slideDir * 4, a.y, 1); }
    const src = dying || g.slide > 0 ? NULL_INPUT : g.pilot ? (bossPilot ? BP : fight ? NULL_INPUT : g.pilot.input) : (input ? HOLD : NULL_INPUT);
    const heavy = !a.grounded && a.vy > 0 && !src.down('jump');
    ctl.feel.GRAVITY = heavy ? FALL_HEAVY.GRAV * FALL_HEAVY.MULT : FALL_HEAVY.GRAV;
    ctl.feel.MAX_FALL = heavy ? FALL_HEAVY.MAX_HEAVY : FALL_HEAVY.MAX;
    if (!(dying && g.dieMode === 1)) ctl.update(dt, src);
    if (GUST) {                                           // le raffiche: preavviso (le bandierine si tendono), poi spinta
      const T = g.t + 3, n = Math.floor(T / GUST.period), ph = T - n * GUST.period, s0 = GUST.period - GUST.len, w0 = s0 - GUST.warn;
      g.gustDir = n % 2 ? 1 : -1;
      g.gustK = ph >= s0 ? Math.max(0, Math.min(1, (ph - s0) / GUST.len * 5, (1 - (ph - s0) / GUST.len) * 4)) : 0;
      g.gustWarn = ph >= w0 && ph < s0 ? (ph - w0) / GUST.warn : 0;
      g.wind.baseX = S.len(12) * (1 - g.gustK) + g.gustDir * (S.len(95) * g.gustK + S.len(30) * g.gustWarn);
      g.wind.gust = S.len(22) + S.len(30) * g.gustK;
      if (g.gustWarn > 0 && g.gustN !== n) { g.gustN = n; play('fall', { x: a.x, y: a.y - 30, gain: 0.25 }); }
      if (g.gustK > 0 && !dying && g.sink <= 0)
        ctl.vx = clamp(ctl.vx + g.gustDir * GUST.push * g.gustK * dt * (a.grounded ? 0.25 : 1), -210, 210);
    }
    if (g.trampo) {                                       // la tenda del banco: col salto tenuto si vola, se no si rimbalza piano
      const held = src.down('jump'), v = held ? 440 : g.trampo.speed * 0.55;
      if (held || v > 150) {
        ctl.vy = -v; g.bounceT = 0.25;
        g.life.impact(g.trampo.x, g.trampo.y + 4, 16, 220);
        g.ps.burst(g.em.dust, g.trampo.x, g.trampo.y, 3);
        play('jump', { x: g.trampo.x, y: g.trampo.y, gain: 0.8 });
      }
      g.trampo = null;
    }
    g.bounceT = Math.max(0, g.bounceT - dt);
    // mira a 8 direzioni: su = verticale, su + direzione = diagonale; in aria anche giù; ferma = libera
    let wantFire = false;
    g.ax = a.facing; g.ay = 0;
    if (demo) {
      let best = 1e9, bx = 0, by = 0;
      for (const e of g.enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.x - a.x, eyY(e) - a.y);
        if (d >= best || (e.x - a.x) * a.facing < -12) continue;
        const sol = solution(e);
        if (!sol) continue;
        best = d; wantFire = true; bx = sol.ax; by = sol.ay;
      }
      if (wantFire) { g.ax = bx; g.ay = by; }
    } else if (live) {
      wantFire = input.down('attack');
      if (g.kneel) { g.ax = a.facing; g.ay = 0; }
      else if (lock) { g.ay = iy; g.ax = ix !== 0 ? a.facing : iy !== 0 ? 0 : a.facing; if (a.grounded && iy > 0 && !ix) g.ay = 0; }
      else if (iy < 0) { g.ay = -1; g.ax = ix !== 0 ? a.facing : 0; }
      else if (iy > 0 && !a.grounded) { g.ay = 1; g.ax = ix !== 0 ? a.facing : 0; }
    }
    if (g.slide > 0) { g.ay = 0; g.ax = a.facing; }
    if (dying) wantFire = false;
    setAim(AIM, g.ax, g.ay);
    g.inv = Math.max(0, g.inv - dt);
    // la figura: gli stati del kit, poi il ginocchio (le gambe piegate, il busto basso) e le braccia sulla mira
    HERO_FIG.update(dt, a, g.wind.sample);
    g.kneelK = clamp(g.kneelK + (g.kneel ? dt : -dt) * 12, 0, 1);
    const R = HERO_FIG.R;
    if (g.kneelK > 0.5) { R.pose.feet.fill(NaN); R.pose.toe = 0; R.pose.legs = 'kneel'; R.pose.crouch = 7 * g.kneelK; R.pose.bow = 0.3; R.pose.lean = 0; R.pose.sy = 1; R.build(); }
    else if (g.kneelK > 0) { R.pose.crouch = Math.max(R.pose.crouch, 0.2 * HERO_H * g.kneelK); R.build(); }
    g.kick = Math.max(0, g.kick - dt * 30); KICK.k = g.kick;
    aimArms(R, AIM, HERO_H); R.build();
    heroPose(dt, a, R, wantFire, lock);
    // passi: un suono a ogni appoggio del ciclo di corsa
    if (a.state === 'run' && a.grounded) {
      const ph = Math.floor(HERO_FIG.states.phase * 2);
      if (ph !== g.stepPh) { g.stepPh = ph; play('step', { x: a.x, y: a.y }); }
    }
    g.cool -= dt;
    if (wantFire && g.cool <= 0 && !g.won && !dying) {
      const m = muzzle();
      g.reveal = 0.4;                                      // la vampa la fa vedere
      if (g.weapon === 1) {                                // il ventaglio: cinque globi di plasma a raggiera, corti
        const base = Math.atan2(g.ay, g.ax);
        for (const d of [-0.4, -0.2, 0, 0.2, 0.4]) fire(m.x, m.y, Math.cos(base + d) * 290, Math.sin(base + d) * 290, 0, 1);
        g.cool = 0.22; g.flash = 4; g.kick = 3;
        play('shot_spread', { x: m.x, y: m.y });
      } else {
        const k = g.ax && g.ay ? 0.7071 : 1;
        fire(m.x, m.y, g.ax * 340 * k, g.ay * 340 * k, 0);
        g.cool = 0.12; g.flash = 3; g.kick = 2;
        play('shot', { x: m.x, y: m.y });
      }
    }
    if (g.flash > 0) g.flash--;
    // proiettili
    const kneelTop = a.y - 18;                             // in ginocchio si offre meno: il busto sta sotto i 18 px
    for (let i = g.bn - 1; i >= 0; i--) {
      // il tratto percorso in questo passo: il colpo si controlla lungo tutto il tratto, non solo dove arriva.
      // Al primo passo il tratto parte dal corpo dell'eroina: a bruciapelo la canna sta già oltre il nemico.
      let ox = g.bx[i], oy = g.by[i];
      if (g.bt[i] === 0 && g.bo[i] === 0) {
        const sp = Math.hypot(g.bvx[i], g.bvy[i]) || 1, back = Math.abs(ox - a.x) + 3;
        ox -= g.bvx[i] / sp * back; oy -= g.bvy[i] / sp * back;
      }
      g.bt[i] += dt; g.bx[i] += g.bvx[i] * dt; g.by[i] += g.bvy[i] * dt;
      const x = g.bx[i], y = g.by[i];
      const wall = map.rectSolid(Math.floor(x), Math.floor(y), 1, 1);
      if (g.bt[i] > (g.bw[i] ? 0.62 : 1.6) || x < 0 || x > L.worldW || y < -20 || y > L.worldH || wall) {
        if (wall) { g.ps.burst(g.em.sparks, x, y, 3); if (g.bo[i] === 0) play('hit_metal', { x, y, gain: 0.5 }); }
        killBullet(i); continue;
      }
      if (water && g.bvy[i] > 0) {                         // un colpo verso il basso che finisce in acqua: uno spruzzo
        const gp = gapAt(x);
        if (gp && y > gp.rl * 8 + WATER_D) { g.ps.burst(g.em.splash, x, gp.rl * 8 + WATER_D, 4); killBullet(i); continue; }
      }
      if (g.bo[i] === 0 && dark) {                        // al buio i lampioni si spengono a colpi
        let broke = false;
        for (const lo of lampObjs) if (lampAlive[lo.i] && segHit(ox, oy, x, y, lo.gx, lo.gy, 3, 3)) { breakLamp(lo); broke = true; break; }
        if (broke) { killBullet(i); continue; }
      }
      if (g.bo[i] === 0) {
        let hit = false;
        for (const e of g.enemies) {
          if (e.dead || e.under) continue;
          const hw = e.hw ?? (e.kind === 'trooper' ? 6 : 9), hh = e.hh ?? (e.kind === 'trooper' ? 15 : 9), cy = e.kind === 'trooper' ? e.y - TROOP_H * 0.5 : eyY(e);
          if (segHit(ox, oy, x, y, e.x, cy, hw, hh)) {
            e.hp--; e.hitT = 0.1; e.flinch = 0.12; e.alert = 2.5; hit = true;
            // il colpo spinge: un piccolo rinculo lungo la direzione del proiettile (smorzato nel passo dei nemici)
            e.kbx = (e.kbx || 0) + Math.sign(g.bvx[i]) * (e.kind === 'turret' || e.kind === 'bosspart' ? 0 : e.kind === 'trooper' ? 40 : 70);
            e.kby = (e.kby || 0) + Math.sign(g.bvy[i]) * (e.kind === 'drone' || e.kind === 'capsule' || e.kind === 'searcher' ? 50 : 0);
            cam.addTrauma(0.04);
            g.ps.burst(g.em.sparks, x, y, 4);
            play('hit_metal', { x, y });
            if (e.hp <= 0) {
              e.dead = true;
              if (e.kind === 'capsule') { g.score += 50; explode(e.x, cy, 0); dropItem('spread', e.x, cy); }
              else if (e.kind === 'bosspart') bossPartDown(e);
              else {
                g.score += e.kind === 'drone' ? 100 : e.kind === 'turret' || e.kind === 'gull' ? 150 : e.kind === 'searcher' ? 300 : e.kind === 'diver' ? 250 : 200;
                if (e.kind === 'trooper') { killTrooper(e); g.stop = Math.max(g.stop, 3); cam.addTrauma(0.18); rumble(0.2, 0.4, 90); }
                else if (e.kind === 'diver') { g.ps.burst(g.em.splash, e.x, e.wy, 16); g.ps.burst(g.em.bubbles, e.x, e.wy + 4, 6); play('splash', { x: e.x, y: e.wy }); g.stop = Math.max(g.stop, 3); cam.addTrauma(0.15); }
                else if (e.kind === 'gull') downGull(e);
                else explode(e.x, cy, 1);
                if (rng() < 0.25) dropItem('heart', e.x, cy - 4);   // ogni tanto un nemico lascia un cuore
                else if (dark && rng() < 0.3) dropItem('flare', e.x, cy - 4);   // al buio anche dei razzi
              }
            }
            break;
          }
        }
        if (!hit && g.boss && bossArmor(x, y)) {          // la corazza: il colpo rimbalza con una scintilla
          g.ps.burst(g.em.sparks, x, y, 2); if ((g.tick & 3) === 0) play('hit_metal', { x, y, gain: 0.35 }); hit = true;
        }
        if (hit) { killBullet(i); continue; }
      } else {
        const hb = ctl.body, top = g.kneel || g.slide > 0 ? kneelTop + 4 * (g.slide > 0 ? 1 : 0) : hb.y - 4;
        if (x >= hb.x && x < hb.x + hb.w && y >= top && y < hb.y + hb.h) { killBullet(i); hurtHero(x); }
      }
    }
    if (dark) {
      // quanto è illuminata: lampioni accesi, razzi, lampi, la vampa dei suoi spari, il faro, le esplosioni vicine
      const hx = a.x, hy = a.y - 16; let lv = 0;
      for (const lo of lampObjs) if (lampAlive[lo.i]) { const d = Math.hypot(hx - lo.x, (hy - lo.y) * 0.7); lv += 1.3 * Math.max(0, 1 - d / 100) ** 1.5; }
      for (const f of g.flareList) { const d = Math.hypot(hx - f.x, hy - f.y); lv += 1.5 * Math.max(0, 1 - d / 100) ** 1.5 * Math.min(1, f.burn / 1.5); }
      lv += g.flashK * 1.2 + (g.reveal > 0 ? 1 : 0) + (g.spot > 0 ? 1 : 0);
      for (const bm of g.booms) if (bm.t < 0.4 && Math.hypot(bm.x - hx, bm.y - hy) < 130) lv += 1;
      g.light = lv; g.seen = lv > 0.3;
      g.reveal = Math.max(0, g.reveal - dt); g.spot = Math.max(0, g.spot - dt);
      // i razzi: E / Y li lancia; in demo il pilota ne lancia uno quando ha un nemico davanti
      g.flareCd = Math.max(0, g.flareCd - dt);
      let throwIt = !!(input && !g.pilot && input.pressed('interact'));
      if (g.pilot && g.flareCd <= 0) for (const e of g.enemies) if (!e.dead && (e.x - a.x) * a.facing > 70 && (e.x - a.x) * a.facing < 190) { throwIt = true; break; }
      if (throwIt && g.flares > 0 && g.flareCd <= 0) { throwFlare(); if (g.pilot) g.flareCd = 10; }
      for (let i = g.flareList.length - 1; i >= 0; i--) {
        const f = g.flareList[i]; f.t += dt; f.burn -= dt;
        if (f.burn <= 0 || f.y > L.worldH + 10) { g.flareList.splice(i, 1); continue; }
        if (!f.rest) {
          f.vy = Math.min(300, f.vy + 520 * dt);
          const nx = f.x + f.vx * dt, ny = f.y + f.vy * dt;
          if (map.rectSolid(Math.floor(nx), Math.floor(f.y), 1, 1)) f.vx *= -0.4; else f.x = nx;
          if (f.vy > 0 && map.rectSolid(Math.floor(f.x), Math.floor(ny + 1), 1, 1)) {
            if (f.vy < 90) { f.rest = true; f.vy = 0; f.vx = 0; f.y = Math.floor((ny + 1) / 8) * 8 - 1; } else { f.vy *= -0.35; f.vx *= 0.55; }
          } else f.y = ny;
        }
        if (g.tick % 3 === 0) g.ps.burst(g.em.fire, f.x, f.y - 1, 1);
        if (g.tick % 13 === 0) g.ps.burst(g.em.steam, f.x, f.y - 3, 1);
      }
      // i fulmini: un lampo doppio ogni 5-12 s, il tuono dopo; la luce di tutta la scena sale e torna giù
      g.ltT -= dt;
      if (g.ltT <= 0) {
        g.ltT = 5 + rng() * 7; g.flashSeq = 0; g.thunderT = 0.3 + rng() * 1.3;
        const c = /** @type {any} */ (cam), cx = (c.x ?? a.x - W / 2), cy = (c.y ?? a.y - H / 2);
        let x = cx + 40 + rng() * (W - 80), y = cy - 10; const pts = [x, y];
        while (y < cy + H * 0.55) { y += 8 + rng() * 10; x += (rng() - 0.5) * 18; pts.push(x, y); }
        g.bolt = pts;
      }
      if (g.flashSeq >= 0) {
        const t = (g.flashSeq += dt);
        g.flashK = t < 0.07 ? 1 : t < 0.13 ? 0.15 : t < 0.2 ? 0.85 : Math.max(0, 0.85 - (t - 0.2) * 2.4);
        if (t > 0.6) { g.flashSeq = -1; g.flashK = 0; }
      }
      if (g.thunderT > 0 && (g.thunderT -= dt) <= 0) { play('thunder', { gain: 0.9 }); rumble(0.25, 0.5, 450); cam.addTrauma(0.1); }
      if (envBase) {
        const k = g.flashK;
        E.sun.intensity = envBase.sun * (1 + 7 * k);
        for (let j = 0; j < 3; j++) {
          E.ambient.near[j] = envBase.near[j] * (1 + 5 * k); E.ambient.far[j] = envBase.far[j] * (1 + 5 * k);
          E.sky.top[j] = envBase.top[j] * (1 + 16 * k); E.sky.bottom[j] = envBase.bottom[j] * (1 + 12 * k);
        }
      }
      // gli archi elettrici sul fondo delle fosse vicine (ognuno accende la fossa per un istante)
      for (const gp of L.gaps) {
        const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8;
        if (Math.abs(X0 - a.x) > 300 || gp.deco.pipe) continue;
        if (rng() < dt * 0.6) {
          const y = L.worldH - 12 - rng() * 8, x0 = X0 + 8 + rng() * 8, x1 = X1 - 6 - rng() * 8, pts = [x0, y];
          for (let k = 1; k < 7; k++) pts.push(x0 + (x1 - x0) * k / 7, y + (rng() - 0.5) * 12);
          pts.push(x1, y + (rng() - 0.5) * 4);
          g.arcs.push({ pts, t: 0, x: (x0 + x1) / 2, y });
          play('zap', { x: (x0 + x1) / 2, y, gain: 0.6 });
        }
      }
      for (let i = g.arcs.length - 1; i >= 0; i--) if ((g.arcs[i].t += dt) > 0.16) g.arcs.splice(i, 1);
    }
    // nemici
    const heroY = a.y - (g.kneel ? 12 : HERO_H * 0.55);
    for (const e of g.enemies) {
      if (e.dead) continue;
      e.t += dt; e.hitT = Math.max(0, e.hitT - dt);
      if (e.kind === 'bosspart') continue;
      if (e.kbx || e.kby) {                               // rinculo del colpo, che si spegne in un decimo di secondo
        const nx = e.x + (e.kbx || 0) * dt;
        if (e.kind !== 'trooper' || (nx > e.x0 - 6 && nx < e.x1 + 6)) e.x = nx;
        if (e.kind !== 'trooper' && e.by !== undefined) e.by += (e.kby || 0) * dt;
        e.kbx = (e.kbx || 0) * Math.exp(-dt * 14); e.kby = (e.kby || 0) * Math.exp(-dt * 14);
        if (Math.abs(e.kbx) < 1 && Math.abs(e.kby) < 1) { e.kbx = 0; e.kby = 0; }
      }
      const dx = a.x - e.x, dy = heroY - e.y, near = Math.abs(dx) < 240;
      // al buio ti vede solo se sei in luce, se l'hai colpito da poco o se gli sei addosso
      e.alert = Math.max(0, (e.alert || 0) - dt);
      const vis = !dark || g.seen || e.alert > 0 || Math.hypot(dx, dy) < 50;
      // una macchina a metà vita fuma e ogni tanto sputa scintille
      const maxHp = e.kind === 'drone' ? 3 : e.kind === 'turret' ? 4 : e.kind === 'searcher' ? 6 : e.kind === 'gull' ? 2 : 0;
      if (maxHp && e.hp <= maxHp / 2) {
        const ey = eyY(e), ph = g.tick + (e.x | 0);
        if (ph % 8 === 0) g.ps.burst(g.em.smoke, e.x + (rngFx() - 0.5) * 6, ey - 5, 1);
        if (ph % 41 === 0) g.ps.burst(g.em.sparks, e.x + (rngFx() - 0.5) * 8, ey, 3);
      }
      if (e.kind === 'gull') {
        e.flap += dt * (e.st === 2 ? 3 : 9); e.cd -= dt; e.stT += dt;
        if (e.st === 0) {                                   // il giro largo, alto sulla banchina
          e.x = e.x0 + Math.sin(e.t * 0.7) * 70; e.y = e.by + Math.round(Math.sin(e.t * 1.9) * 4);
          if (near && e.cd <= 0 && Math.abs(dx) < 60 && dy > 30 && g.sink <= 0 && !dying) { e.st = 1; e.stT = 0; play('alarm', { x: e.x, y: e.y, gain: 0.35 }); }
        } else if (e.st === 1) {                            // il telegrafo: si ferma a mezz'aria, ali alte, occhio acceso
          if (e.stT > 0.5) {
            e.st = 2; e.stT = 0; e.tx = a.x; e.ty = a.y - 12;
            const d = Math.hypot(e.tx - e.x, e.ty - e.y) || 1; e.vx = (e.tx - e.x) / d * 230; e.vy = (e.ty - e.y) / d * 230;
          }
        } else if (e.st === 2) {                            // la picchiata
          e.x += e.vx * dt; e.y += e.vy * dt;
          if (e.stT > 1.1 || e.y > e.ty + 8 || map.rectSolid(Math.floor(e.x), Math.floor(e.y + 4), 1, 1)) { e.st = 3; e.stT = 0; }
          if (Math.abs(a.x - e.x) < 9 && Math.abs(a.y - 14 - e.y) < 14) hurtHero(e.x);
        } else {                                            // risale al suo giro
          const tx = e.x0 + Math.sin(e.t * 0.7) * 70;
          e.x += clamp(tx - e.x, -70, 70) * dt; e.y = Math.max(e.by, e.y - 90 * dt);
          if (e.y <= e.by + 1 && Math.abs(tx - e.x) < 4) { e.st = 0; e.cd = 2.4; }
        }
        continue;
      }
      if (e.kind === 'diver') {
        e.cd -= dt; e.stT += dt;
        if (e.st === 0) {                                   // sott'acqua: solo bolle
          e.under = true; e.y = e.wy + 12;
          if ((g.tick + (e.x | 0)) % 11 === 0) g.ps.burst(g.em.bubbles, e.x + (rngFx() - 0.5) * 6, e.wy + 2, 1);
          if (Math.abs(dx) < 200 && e.cd <= 0 && g.sink <= 0) { e.st = 1; e.stT = 0; g.ps.burst(g.em.splash, e.x, e.wy, 8); play('splash', { x: e.x, y: e.wy, gain: 0.4 }); }
        } else if (e.st === 1) {                            // emerge
          e.under = e.stT < 0.2; e.y = e.wy + 12 - 18 * Math.min(1, e.stT / 0.4);
          if (e.stT >= 0.4) { e.st = 2; e.stT = 0; }
        } else if (e.st === 2) {                            // fuori: mira e tira l'arpione
          e.under = false; e.y = e.wy - 6 + Math.round(Math.sin(g.t * 3));
          e.aim = Math.sign(dx) || e.aim;
          if (e.stT > 0.6 && !e.shot) {
            const ty = a.y - 16 - e.y, d = Math.hypot(dx, ty) || 1;
            fire(e.x + e.aim * 8, e.y + 1, (dx / d) * 160, (ty / d) * 160, 1); e.shot = true;
          }
          if (e.stT > 1.6) { e.st = 3; e.stT = 0; }
        } else {                                            // torna sotto
          e.y = e.wy - 6 + 18 * Math.min(1, e.stT / 0.35); e.under = e.stT > 0.15;
          if (e.stT >= 0.35) { e.st = 0; e.shot = false; e.cd = 2.2; g.ps.burst(g.em.splash, e.x, e.wy, 5); }
        }
        continue;
      }
      if (e.kind === 'capsule') {
        if (Math.abs(dx) < 230) e.wake = true;
        if (e.wake && e.x < e.x0 + 320) e.x += 32 * dt;
        e.y = e.by + Math.round(Math.sin(e.t * 2.6) * 9);
        continue;
      }
      if (e.kind === 'drone') {
        if (near && vis) e.x += clamp(dx - Math.sign(dx) * 70, -30, 30) * dt;
        e.y = e.by + Math.round(Math.sin(e.t * 2.1) * 5);
        e.cd -= dt;
        if (near && vis && e.cd <= 0) {
          const d = Math.hypot(dx, dy) || 1;
          fire(e.x, e.y + 5, (dx / d) * 120, (dy / d) * 120, 1);
          e.cd = 1.7;
        }
        if (Math.abs(dx) < 10 && Math.abs(a.y - 14 - e.y) < 18) hurtHero(e.x);
      } else if (e.kind === 'searcher') {
        // il drone vedetta: pattuglia spazzando col faro; se ti prende dentro il cono suona l'allarme, ti tiene nel
        // fascio, ti insegue e spara a raffiche di tre. Mentre ti tiene, sei in piena luce per tutti.
        e.alarm = Math.max(0, e.alarm - dt);
        if (e.alarm > 0) e.x += clamp(dx, -50, 50) * dt;
        else { e.x += e.dir * 34 * dt; if (e.x < e.x0) { e.x = e.x0; e.dir = 1; } else if (e.x > e.x1) { e.x = e.x1; e.dir = -1; } }
        e.y = e.by + Math.round(Math.sin(e.t * 1.7) * 3);
        const want = e.alarm > 0 ? Math.atan2(a.x - e.x, Math.max(10, a.y - 16 - e.y)) : Math.sin(e.t * 0.8) * 0.6;
        e.ang += clamp(want - e.ang, -1.6 * dt, 1.6 * dt);
        const sx = e.x, sy = e.y + 7, ux = Math.sin(e.ang), uy = Math.cos(e.ang);
        let len = 240;
        for (let t = 8; t < 240; t += 4) if (map.rectSolid(Math.floor(sx + ux * t), Math.floor(sy + uy * t), 1, 1)) { len = t; break; }
        e.len = len;
        const hx = a.x - sx, hy = a.y - 14 - sy, along = hx * ux + hy * uy, across = Math.abs(hx * uy - hy * ux);
        if (along > 0 && along < len + 6 && across < 5 + along * 0.2 && g.sink <= 0) {
          if (e.alarm <= 0) { play('alarm', { x: e.x, y: e.y }); g.msg = 'SCOPERTA!'; g.msgT = 1.2; }
          e.alarm = 2.2; g.spot = 0.3;
        }
        e.cd -= dt;
        if (e.alarm > 0 && e.cd <= 0) {
          const d = Math.hypot(dx, dy) || 1;
          fire(e.x, e.y + 6, (dx / d) * 150, (dy / d) * 150, 1);
          e.burst++; e.cd = e.burst % 3 ? 0.18 : 1.3;
        }
      } else if (e.kind === 'turret') {
        e.aim = Math.sign(dx) || e.aim;
        e.cd -= dt;
        if (vis && Math.abs(dx) < 230 && Math.abs(a.y - e.y) < 40 && e.cd <= 0) { fire(e.x + e.aim * 11, e.y - 10, e.aim * 160, 0, 1); e.cd = 1.4; }
      } else {
        // il soldato pattuglia; se ti vede si ferma, si gira e spara all'altezza del petto (orizzontale o in diagonale)
        const sees = vis && Math.abs(dx) < 210 && Math.abs(a.y - e.y) < 90 && losClear(e.x, e.y - 20, a.x, a.y - 16);
        e.cd -= dt; e.flinch = Math.max(0, e.flinch - dt);
        if (sees) {
          e.dir = Math.sign(dx) || e.dir; e.shooting = 0.4;
          const up = a.y < e.y - 40 ? -1 : 0;
          setAim(e.fig.aim, 1, up);
          if (e.cd <= 0 && e.flinch <= 0) {
            const k = up ? 0.7071 : 1;
            e.fig.R.at(e.fig.R.J.handU[0] + e.fig.aim.u * 12, e.fig.R.J.handV[0] + e.fig.aim.v * 12, TMP);
            fire(e.x + TMP[0], e.y + TMP[1] - 2, e.dir * 150 * k, up * 150 * k, 1);
            e.cd = 1.3; e.recoil = 0.1;
          }
        } else {
          e.shooting = Math.max(0, e.shooting - dt);
          setAim(e.fig.aim, 1, 0);
          if (e.shooting <= 0) {
            e.x += e.dir * 28 * dt; e.stride += 28 * dt / (TROOP_H * 0.75);
            if (e.x < e.x0) { e.x = e.x0; e.dir = 1; } else if (e.x > e.x1) { e.x = e.x1; e.dir = -1; }
          }
        }
        e.recoil = Math.max(0, (e.recoil || 0) - dt);
        const R = e.fig.R, p = R.pose;
        // colpito: un sussulto all'indietro; mentre spara il rinculo gli spinge indietro le spalle
        p.legs = e.shooting > 0 ? 'stand' : 'walk'; p.stride = e.stride % 1; p.turn = e.dir;
        p.lean = e.flinch > 0 ? -0.14 * e.dir : e.recoil > 0.05 ? -0.06 * e.dir : e.shooting > 0 ? 0 : 0.06 * e.dir;
        R.build(); aimArms(R, e.fig.aim, TROOP_H); R.build();
        if (Math.abs(dx) < 9 && Math.abs(a.y - e.y) < 20) hurtHero(e.x);
      }
    }
    if (g.boss) bossStep(dt);
    // gli oggetti: quelli lasciati dai nemici cadono e si posano (nel vuoto o in acqua si perdono); si raccolgono passandoci
    g.msgT = Math.max(0, g.msgT - dt);
    for (let i = g.items.length - 1; i >= 0; i--) {
      const it = g.items[i]; it.t += dt;
      if (!it.fixed) {
        it.vy = Math.min(260, it.vy + 520 * dt);
        const ny = it.y + it.vy * dt;
        if (it.vy > 0 && map.rectSolid(Math.floor(it.x), Math.floor(ny + 4), 1, 1)) { it.vy = 0; it.y = Math.floor((ny + 4) / 8) * 8 - 4; } else it.y = ny;
        if (water) { const gp = gapAt(it.x); if (gp && it.y > gp.rl * 8 + WATER_D) { g.ps.burst(g.em.splash, it.x, gp.rl * 8 + WATER_D, 3); it.t = 1e9; } }
      }
      if (it.t > it.life || it.y > L.worldH + 20) { g.items.splice(i, 1); continue; }
      if (!dying && Math.abs(it.x - a.x) < 11 && it.y > a.y - 36 && it.y < a.y + 6) {
        g.items.splice(i, 1);
        g.ps.burst(g.em.glint, it.x, it.y, 10);
        if (it.kind === 'heart') { if (g.hp < 5) { g.hp++; g.msg = '+1 VITA'; } else { g.score += 100; g.msg = '+100'; } play('pickup_heart', { x: it.x, y: it.y }); rumble(0.1, 0.4, 90); }
        else if (it.kind === 'flare') { g.flares = Math.min(5, g.flares + 2); g.msg = '+2 RAZZI'; play('pickup_weapon', { x: it.x, y: it.y }); rumble(0.2, 0.4, 100); }
        else { g.weapon = 1; g.msg = 'ARMA: VENTAGLIO'; play('pickup_weapon', { x: it.x, y: it.y }); rumble(0.3, 0.6, 160); }
        g.msgT = 1.8;
      }
    }
    for (let i = g.booms.length - 1; i >= 0; i--) { g.booms[i].t += dt; if (g.booms[i].t > 0.7) g.booms.splice(i, 1); }
    for (let i = g.feath.length - 1; i >= 0; i--) {        // le piume: frenano, poi planano col vento dondolando
      const f = g.feath[i];
      f[4] += dt; if (f[4] > f[5]) { g.feath.splice(i, 1); continue; }
      f[2] += ((g.wind.at(f[0], f[1]) * 0.5 - f[2]) * 2.2 + Math.sin(f[4] * 7 + f[6]) * 40) * dt;
      f[3] += (26 - f[3] * 2.2) * dt; f[0] += f[2] * dt; f[1] += f[3] * dt;
    }
    for (let i = g.falls.length - 1; i >= 0; i--) {        // i gabbiani abbattuti cadono
      const f = g.falls[i], fy = L.roofY(f.x);
      f.t += dt; f.vy += 320 * dt; f.vx *= 1 - 1.5 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
      if (fy >= 0 && f.y >= fy - 2) { feathers(f.x, fy - 3, 5); g.falls.splice(i, 1); }
      else if (f.t > 3) g.falls.splice(i, 1);
    }
    // i soldati abbattuti: sussulto all'indietro, in ginocchio, a faccia in giù; dopo 2 s lampeggiano e spariscono
    for (let i = g.corpses.length - 1; i >= 0; i--) {
      const c = g.corpses[i], e = c.e, R = e.fig.R, p = R.pose, H = TROOP_H;
      c.t += dt;
      if (c.t > 2.6) { g.corpses.splice(i, 1); continue; }
      if (c.t < 0.36) e.x += c.away * 46 * dt * (1 - c.t / 0.36);
      p.hands.fill(NaN); p.feet.fill(NaN); p.seat = NaN; p.turn = -c.away; p.look = 0; p.lean = 0; p.bow = 0; p.crouch = 0; p.nod = 0; p.toe = 0;
      if (c.t < 0.14) { p.legs = 'stand'; p.lean = 0.24 * c.away; p.nod = -0.35; }
      else if (c.t < 0.38) { p.legs = 'kneel'; p.bow = 0.5; p.nod = 0.35; }
      else {
        p.legs = 'free'; p.crouch = 0.42 * H; p.bow = 1.4; p.feet[0] = -0.1 * H; p.feet[1] = 0.05 * H; p.feet[2] = 0.1 * H; p.feet[3] = 0.05 * H;
        if (!c.thud) { c.thud = true; play('body_fall', { x: e.x, y: e.y }); g.ps.burst(g.em.dust, e.x - c.away * 8, e.y, 5); }
      }
      R.build();
    }
    // i fucili che volano via: girano, rimbalzano due volte e restano a terra
    for (let i = g.guns.length - 1; i >= 0; i--) {
      const gn = g.guns[i]; gn.t += dt;
      if (gn.t > 2.6) { g.guns.splice(i, 1); continue; }
      if (gn.rest) continue;
      gn.vy = Math.min(320, gn.vy + 560 * dt);
      const nx = gn.x + gn.vx * dt, ny = gn.y + gn.vy * dt;
      if (map.rectSolid(Math.floor(nx), Math.floor(gn.y), 1, 1)) gn.vx *= -0.4; else gn.x = nx;
      if (gn.vy > 0 && map.rectSolid(Math.floor(gn.x), Math.floor(ny + 1), 1, 1)) {
        gn.bounces++; play('gun_drop', { x: gn.x, y: gn.y, gain: gn.bounces > 1 ? 0.5 : 1 });
        if (gn.bounces >= 2) { gn.rest = true; gn.y = Math.floor((ny + 1) / 8) * 8 - 1; } else { gn.vy *= -0.35; gn.vx *= 0.5; }
      } else gn.y = ny;
      if (gn.y > L.worldH + 20) gn.t = 99;
    }
    // la pioggia che schizza sul suolo in vista (le corone si vedono solo dove c'è luce)
    if (weather) {
      const c = /** @type {any} */ (cam), cx = (c.x ?? a.x - W / 2);
      for (let k = 0; k < 3 && g.splashes.length < 70; k++) {
        const x = Math.floor(cx + rngFx() * W), y = L.topY(x);
        if (y > 0) g.splashes.push([x, y, 0]);
      }
      for (let i = g.splashes.length - 1; i >= 0; i--) if ((g.splashes[i][2] += dt) > 0.16) g.splashes.splice(i, 1);
    }
    // fumo: sale, si allarga, rallenta; rottami: cadono e rimbalzano sulla banchina
    for (let i = g.sn - 1; i >= 0; i--) {
      g.st[i] += dt;
      if (g.st[i] > g.sl[i]) { const j = --g.sn; g.sx[i] = g.sx[j]; g.sy[i] = g.sy[j]; g.svx[i] = g.svx[j]; g.svy[i] = g.svy[j]; g.st[i] = g.st[j]; g.sl[i] = g.sl[j]; g.sr[i] = g.sr[j]; continue; }
      if (g.st[i] < 0) continue;
      g.svx[i] *= 1 - 2.2 * dt; g.svy[i] = g.svy[i] * (1 - 2.2 * dt) - 22 * dt;
      g.sx[i] += (g.svx[i] + g.wind.at(g.sx[i], g.sy[i]) * 0.6) * dt; g.sy[i] += g.svy[i] * dt;
    }
    for (let i = g.dn - 1; i >= 0; i--) {
      g.dt[i] += dt; g.dvy[i] += 520 * dt;
      const nx = g.dx[i] + g.dvx[i] * dt, ny = g.dy[i] + g.dvy[i] * dt;
      if (map.rectSolid(Math.floor(nx), Math.floor(ny), 1, 1)) { g.dvy[i] *= -0.35; g.dvx[i] *= 0.6; } else { g.dx[i] = nx; g.dy[i] = ny; }
      if (g.dt[i] > 2.2) { const j = --g.dn; g.dx[i] = g.dx[j]; g.dy[i] = g.dy[j]; g.dvx[i] = g.dvx[j]; g.dvy[i] = g.dvy[j]; g.dt[i] = g.dt[j]; g.ds[i] = g.ds[j]; }
    }
    // la pioggia sull'acqua delle darsene: cerchi che si allargano
    if (water && weather) {
      if (g.tick % 3 === 0) for (const gp of L.gaps) {
        const x0 = gp.x0 * 8, x1 = (gp.x0 + gp.w) * 8;
        if (Math.abs(x0 - a.x) < 300 && g.ripples.length < 40) g.ripples.push([x0 + 2 + rng() * (x1 - x0 - 4), gp.rl * 8 + WATER_D, 0]);
      }
      for (let i = g.ripples.length - 1; i >= 0; i--) { g.ripples[i][2] += dt; if (g.ripples[i][2] > 0.5) g.ripples.splice(i, 1); }
    }
    if (!water) for (const gp of L.gaps) {
      const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8;
      if (Math.abs(X0 - a.x) > 300) continue;
      if ((g.tick + gp.x0 * 7) % 14 === 0) g.ps.burst(g.em.steam, X0 + 8 + rng() * (X1 - X0 - 10), L.worldH - 18, 1);
      if ((g.tick + gp.x0 * 13) % 47 === 0) g.ps.burst(g.em.drip, rng() < 0.5 ? X0 - 3 : X1 + 3, (rng() < 0.5 ? gp.rl : gp.rr) * 8 + 4, 1);
    }
    if (!water && !g.falling && !a.grounded && gapAt(a.x) && a.y > L.roofMin + 40) { g.falling = true; play('fall', { x: a.x, y: a.y }); }
    // checkpoint ai lampioni, caduta in acqua o nel vicolo, traguardo
    for (const t of L.lamps) if (a.x > t * 8 && t * 8 > g.spawnX) g.spawnX = t * 8;
    if (water) {
      const gp = gapAt(a.x);
      if (gp && a.y > gp.rl * 8 + WATER_D + 2) {
        g.sink = 0.9; g.sinkY = gp.rl * 8 + WATER_D; g.ps.burst(g.em.splash, a.x, g.sinkY, 22);
        play('splash', { x: a.x, y: g.sinkY }); rumble(0.5, 0.8, 200); cam.addTrauma(0.2);
        return;
      }
    }
    if (dark && gapAt(a.x) && a.y > L.worldH - 14 && g.dying < 0) {        // sul fondo della fossa: i cavi scoperti
      g.ps.burst(g.em.sparks, a.x, a.y - 10, 24);
      g.arcs.push({ pts: [a.x - 14, a.y - 4, a.x - 6, a.y - 16, a.x, a.y - 6, a.x + 7, a.y - 18, a.x + 14, a.y - 5], t: 0, x: a.x, y: a.y - 10 });
      play('zap', { x: a.x, y: a.y }); die('zap'); return;
    }
    if (a.y > L.worldH + 30) { die('void'); return; }
    if (!g.won && a.x >= L.goalX - 4 && (!g.boss || g.boss.st === 'dead')) {
      g.won = true; g.wonT = 0; g.score += Math.max(0, 500 - g.deaths * 50);
      app.audio?.stinger?.('win');
    }
    if (g.won) g.wonT += dt;
    g.life.actor(ctl.body, a.vx, a.vy);
    g.life.update(dt, cam);
    g.ps.update(dt, g.col, g.wind.sample);
    cam.update(dt, ctl.body);
  }

  /** il gabbiano-drone: corpo bianco, ali a spezzata che battono (raccolte in picchiata), becco giallo, occhio rosso */
  function drawGull(/** @type {any} */ r, /** @type {any} */ e, /** @type {boolean} */ lit) {
    const b = r.batch, x = Math.round(e.x), y = Math.round(e.y);
    const dir = e.st === 2 ? Math.sign(e.vx) || 1 : Math.cos(e.t * 0.7) >= 0 ? 1 : -1;
    const lift = e.st === 1 ? 5 : e.st === 2 ? -2 : Math.round(Math.sin(e.flap) * 4), span = e.st === 2 ? 6 : 10;
    const W1 = lit ? 0xffffff : LIME[11];
    b.style(ST_ENEMY_F);
    for (const s of [-1, 1]) {
      b.line(x + s, y - 1, x + s * (span * 0.55), y - 1 - lift, 2, W1);
      b.line(x + s * Math.round(span * 0.55), y - 1 - lift, x + s * span, y + 1 - lift, 1, STONE[4]);
    }
    b.style(ST_ENEMY);
    b.rect(x - 4, y - 1, 8, 3, W1); b.rect(x - 3, y + 2, 6, 1, STONE[8]);
    b.rect(x + dir * 4 - 1, y - 3, 3, 3, W1);
    b.rect(x + dir * 6 + (dir < 0 ? -1 : 0), y - 2, 2, 1, YEL[2]);
    b.rect(x - dir * 6 - (dir < 0 ? 1 : 0), y, 2, 1, STONE[4]);
    b.style(ST_EYE); b.rect(x + dir * 4, y - 2, 1, 1, e.st === 1 || lit ? RED[4] : RED[2]);
    if (e.st === 1) r.addLight({ x: x + dir * 4, y: y - 2, color: RED_L, intensity: 0.9, radius: 22, kind: 'spark' });
  }

  /** il sommozzatore: testa e spalle fuori dall'acqua (si taglia alla linea del mare), maschera, aeratore, arpione */
  function drawDiver(/** @type {any} */ r, /** @type {any} */ e, /** @type {boolean} */ lit) {
    if (e.st === 0) return;
    const b = r.batch, x = Math.round(e.x), y = Math.round(e.y), wy = e.wy, d = e.aim;
    const clip = (/** @type {number} */ rx, /** @type {number} */ ry, /** @type {number} */ rw, /** @type {number} */ rh, /** @type {number} */ c) => {
      const h = Math.min(rh, wy - ry); if (h > 0) b.rect(rx, ry, rw, h, c);
    };
    b.style(ST_ENEMY);
    const suit = lit ? STONE[12] : STONE[1];
    clip(x - 6, y + 3, 12, 10, suit); clip(x - 3, y - 4, 7, 8, suit);
    b.style(ST_ENEMY_F);
    clip(x - 2 + (d > 0 ? 1 : 0), y - 2, 4, 2, CYAN[2]); clip(x - 3, y - 3, 7, 1, YEL[2]);
    clip(x - d * 4, y - 8, 1, 6, YEL[2]);
    clip(d > 0 ? x + 3 : x - 13, y + 2, 10, 2, STONE[5]); clip(d > 0 ? x + 13 : x - 15, y + 2, 2, 1, STONE[12]);
    if (e.st === 2 && e.stT > 0.35 && !e.shot) { b.style(ST_EYE); b.rect(d > 0 ? x + 14 : x - 15, y + 1, 1, 1, RED[3]); }
  }

  function drawDrone(/** @type {any} */ r, /** @type {any} */ e, /** @type {boolean} */ lit) {
    const b = r.batch, x = Math.round(e.x), y = e.y, look = Math.sign(g.ctl.anim.x - e.x) || 1;
    // bracci dei rotori e motori alle punte
    b.style(ST_ENEMY_B);
    b.rect(x - 12, y - 4, 24, 2, STONE[4]);
    b.rect(x - 14, y - 6, 5, 4, STONE[6]); b.rect(x + 9, y - 6, 5, 4, STONE[6]);
    // le eliche: due tratti chiari che cambiano lunghezza a scatti (la rotazione vista di taglio)
    const ph = (g.tick >> 1) & 3, half = [6, 3, 1, 3][ph];
    b.style(ST_ENEMY_F);
    b.rect(x - 11 - half, y - 8, half * 2 + 1, 1, STONE[11]); b.rect(x + 11 - half, y - 8, half * 2 + 1, 1, STONE[11]);
    // scafo: un guscio arrotondato con una piastra scura sopra e il cannoncino sotto
    b.style(ST_ENEMY);
    b.ellipse(x, y, 8, 6, 0, lit ? STONE[16] : STONE[8]);
    b.style(ST_ENEMY_F);
    b.rect(x - 5, y - 5, 10, 2, lit ? STONE[15] : STONE[4]);
    b.rect(x - 1 + look * 3, y + 5, 3, 3, STONE[3]);
    b.rect(x - 4, y + 2, 8, 1, YEL[2]);                 // una striscia gialla di pericolo
    // l'occhio: lente scura con l'iride rossa che guarda verso l'eroina
    b.rect(x - 3 + look * 2, y - 2, 6, 4, STONE[1]);
    b.style(ST_EYE); b.rect(x - 1 + look * 3, y - 1, 2, 2, RED[2]); b.pixel(x + look * 3, y - 1, RED[4]);
    r.addLight({ x: x + look * 3, y: y, color: RED_L, intensity: 1.0, radius: 40, kind: 'spark' });
  }
  /** il drone vedetta: scafo più grosso, rotore in alto, il faro sotto; il fascio è un cono nella pioggia che finisce
   * in una pozza di luce dove tocca; rosso quando ha dato l'allarme */
  function drawSearcher(/** @type {any} */ r, /** @type {any} */ e, /** @type {boolean} */ lit) {
    const b = r.batch, x = Math.round(e.x), y = Math.round(e.y), al = e.alarm > 0;
    const ph = (g.tick >> 1) & 3, half = [10, 6, 2, 6][ph];
    b.style(ST_ENEMY_F); b.rect(x - half, y - 9, half * 2 + 1, 1, STONE[11]); b.rect(x, y - 8, 1, 2, STONE[5]);
    b.style(ST_ENEMY); b.ellipse(x, y - 2, 11, 5, 0, lit ? STONE[16] : STONE[7]);
    b.style(ST_ENEMY_B); b.rect(x - 13, y - 3, 4, 3, STONE[5]); b.rect(x + 9, y - 3, 4, 3, STONE[5]); b.rect(x - 3, y + 2, 6, 4, STONE[4]);
    b.style(ST_ENEMY_F); b.rect(x - 8, y - 1, 16, 1, al ? RED[2] : YEL[1]);
    const sx = e.x, sy = e.y + 7, ux = Math.sin(e.ang), uy = Math.cos(e.ang), ex = sx + ux * e.len, ey = sy + uy * e.len;
    b.style(ST_EYE); b.rect(x - 1, y + 5, 3, 2, al ? RED[3] : STONE[17]);
    r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0 });
    r.fx.band(sx, sy, ex, ey, 3, 6 + e.len * 0.4, al ? RED[2] : STONE[14], 0.1);
    r.fx.band(sx, sy, ex, ey, 2, 3 + e.len * 0.16, al ? RED[3] : STONE[16], 0.1);
    r.addLight({ x: ex, y: ey - 5, color: al ? RED_L : SEARCH_L, intensity: 2.2, radius: 50, kind: 'point', soft: true, aspect: 0.6, gi: 0.3, important: true, name: 'faro' });
    r.addLight({ x: sx + ux * e.len * 0.5, y: sy + uy * e.len * 0.5, color: al ? RED_L : SEARCH_L, intensity: 0.6, radius: 30, kind: 'point', soft: true, gi: 0 });
  }
  /** la capsula: un guscio con due alette che battono e la lettera dell'arma che porta */
  function drawCapsule(/** @type {any} */ r, /** @type {any} */ e, /** @type {boolean} */ lit) {
    const b = r.batch, x = Math.round(e.x), y = e.y, up = ((g.tick >> 2) & 1) ? -2 : 1;
    b.style(ST_ENEMY_F);
    b.rect(x - 11, y - 1 + up, 5, 1, STONE[12]); b.rect(x - 9, y + up, 3, 1, STONE[9]);
    b.rect(x + 6, y - 1 + up, 5, 1, STONE[12]); b.rect(x + 6, y + up, 3, 1, STONE[9]);
    b.style(ST_ENEMY);
    b.ellipse(x, y, 7, 4, 0, lit ? STONE[17] : STONE[12]);
    b.style(ST_ENEMY_F); b.rect(x - 6, y + 2, 12, 1, RUST[5]);
    r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
    const rows = glyph('S');
    for (let rr = 0; rr < 5; rr++) for (let c = 0; c < 3; c++) if (rows[rr][c] === '#') r.fx.pixel(x - 1 + c, y - 2 + rr, YEL[3], 1);
    r.addLight({ x, y, color: YEL_L, intensity: 0.9, radius: 34, kind: 'spark' });
  }
  /** un cuore (pixel, dopo la luce) o il contenitore dell'arma; lampeggiano negli ultimi 3 secondi */
  const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
  function drawItems(/** @type {any} */ r) {
    r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
    for (const it of g.items) {
      if (it.life - it.t < 3 && ((g.tick >> 2) & 1)) continue;
      const bob = it.fixed || it.vy === 0 ? Math.round(Math.sin(g.t * 3 + it.x) * 1.5) : 0, x = Math.round(it.x), y = Math.round(it.y) + bob;
      if (it.kind === 'flare') {                        // la scatola dei razzi: due bastoncini rossi col tappo
        r.fx.rect(x - 5, y - 2, 11, 5, STONE[2], 1);
        for (const dy of [-1, 1]) { r.fx.rect(x - 4, y + dy, 8, 1, RED[2], 1); r.fx.pixel(x + 4, y + dy, YEL[3], 1); }
        r.addLight({ x, y, color: FLARE_L, intensity: 0.7, radius: 26, kind: 'point', gi: 0 });
      } else if (it.kind === 'heart') {
        for (let rr = 0; rr < 6; rr++) for (let c = 0; c < 7; c++) if (HEART[rr][c] === '#') r.fx.pixel(x - 3 + c, y - 3 + rr, (rr === 1 && c === 1) || (rr === 1 && c === 2) ? RED[4] : rr > 3 ? RED[1] : RED[2], 1);
        r.addLight({ x, y, color: RED_L, intensity: 0.9, radius: 32, kind: 'point', gi: 0 });
      } else {
        r.fx.rect(x - 5, y - 4, 11, 9, STONE[3], 1); r.fx.rect(x - 4, y - 3, 9, 7, STONE[1], 1);
        const rows = glyph('S');
        for (let rr = 0; rr < 5; rr++) for (let c = 0; c < 3; c++) if (rows[rr][c] === '#') r.fx.pixel(x - 1 + c, y - 2 + rr, YEL[3], 1);
        r.addLight({ x, y, color: YEL_L, intensity: 1.2, radius: 40, kind: 'point', gi: 0 });
      }
    }
  }
  function drawTurret(/** @type {any} */ r, /** @type {any} */ e, /** @type {boolean} */ lit) {
    const b = r.batch, x = Math.round(e.x), y = e.y, f = e.aim;
    b.style(ST_ENEMY_B);
    b.rect(x - 10, y - 4, 20, 4, lit ? STONE[16] : STONE[6]);            // piastra di base imbullonata
    b.style(ST_ENEMY_F);
    for (let k = -8; k <= 8; k += 4) b.pixel(x + k, y - 3, STONE[10]);
    for (let k = -9; k < 9; k += 2) b.rect(x + k, y - 5, 1, 1, ((k >> 1) & 1) ? YEL[2] : STONE[1]);
    b.style(ST_ENEMY);
    b.circle(x, y - 9, 6, lit ? STONE[16] : STONE[11]);                 // cupola
    b.style(ST_ENEMY_B);
    b.rect(f > 0 ? x + 3 : x - 13, y - 11, 10, 3, STONE[5]);             // canna con il freno di bocca
    b.rect(f > 0 ? x + 12 : x - 14, y - 12, 2, 5, STONE[7]);
    b.style(ST_EYE); b.rect(x - 1 + f, y - 12, 2, 2, RED[2]);
    r.addLight({ x: x + f, y: y - 11, color: RED_L, intensity: 0.8, radius: 34, kind: 'spark' });
  }

  const LP = { x: 0, y: 0 };
  /** un riflesso spezzato sul suolo bagnato: due righe di trattini che tremolano, solo sulla crosta del suolo */
  function wetGlint(/** @type {any} */ r, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ color, /** @type {number} */ al) {
    const ph = Math.floor(g.t * 7);
    for (let row = 0; row < 2; row++) for (let k = -w; k < w; k += 2) {
      if (hash1(k * 7 + row * 131 + ph * 17 + (x | 0), 3) < 0.45) continue;
      r.fx.rect(Math.round(x + k), y + row, 2, 1, color, al * (1 - Math.abs(k) / w) * (row ? 0.5 : 1));
    }
  }
  /** la scena che respira: schizzi di pioggia, riflessi sul bagnato, l'insegna che sfarfalla, le luci d'ostacolo che
   * lampeggiano sul piano medio, la biancheria che ondeggia col vento */
  function drawAmbient(/** @type {any} */ r) {
    const a = g.ctl.anim, b = r.batch, c = r.camera, near = (/** @type {number} */ x) => Math.abs(x - a.x) < W * 0.7;
    // schizzi: corone di tre fotogrammi, illuminate dalla scena (al buio non si vedono)
    r.fx.style({ blend: 'alpha', lit: true, gain: 1, z: 0 });
    for (const [x, y, t] of g.splashes) {
      const f = Math.floor(t / 0.054);
      if (f === 0) r.fx.pixel(x, y - 1, STONE[16], 0.8);
      else if (f === 1) { r.fx.pixel(x - 1, y - 2, STONE[16], 0.7); r.fx.pixel(x + 1, y - 2, STONE[16], 0.7); }
      else { r.fx.pixel(x - 2, y - 1, STONE[14], 0.5); r.fx.pixel(x + 2, y - 1, STONE[14], 0.5); }
    }
    // l'insegna che sfarfalla: un secondo ogni 6,5 s si spegne a scatti (coperta), e la sua luce con lei
    const fk = L.def.flickerSign, sg = !dark && fk !== undefined ? L.signs[fk] : null;
    let signOff = false;
    if (sg) {
      const cyc = (g.t + 2.1) % 6.5;
      signOff = cyc < 1.1 && (Math.floor(cyc * 13) % 3 !== 1);
      if (signOff) { r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: Z.WALL - 0.021 }); r.fx.rect(sg.x - 1, sg.y - 1, sg.w + 2, sg.h + 2, STONE[1], 0.93); }
      else r.addLight({ x: sg.x + sg.w / 2, y: sg.y + 6, color: sg.light, intensity: 0.8, radius: px(78), kind: 'point' });
    }
    // le luci d'ostacolo sul piano medio: accese 1 s, spente 0,6 s, ognuna col suo passo
    const par = STACK.planes[0].parallax;
    r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: STACK.planes[0].z - 0.01 });
    for (const [lx, ly] of L.blinks) {
      if ((g.t + lx * 0.0137) % 1.6 < 1.0) continue;
      liveFromLayer(LP, lx, ly, par, c);
      if (LP.x < c.x - 4 || LP.x > c.x + W + 4) continue;
      r.fx.rect(LP.x, LP.y, 2, 2, STONE[2], 1);
    }
    // riflessi sul suolo bagnato: lampioni, insegne, il faro dell'uscita, i razzi
    r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0, on: [Z.SURFACE - 0.04, Z.SURFACE + 0.04] });
    if (!day) L.lamps.forEach((t, i) => {
      const x = t * 8 + 4 + px(7);
      if (!near(x) || (dark && !lampAlive[i])) return;
      const y = L.topY(x); if (y > 0) wetGlint(r, x, y, 12, WARM[2], 0.55);
    });
    if (!dark && !day) for (const q of L.signs) {
      if (q === sg && signOff) continue;
      const x = q.x + q.w / 2, y = L.topY(x);
      if (near(x) && y > 0) wetGlint(r, x, y, Math.max(10, q.w / 2), q.ramp[2], 0.35);
    }
    if (!day && near(L.goalX)) wetGlint(r, L.goalX + 1, L.topY(L.goalX + 1), 10, TEAL[6], 0.45);
    for (const f of g.flareList) if (f.rest) wetGlint(r, f.x, Math.round(f.y) + 1, 14, RED[3], 0.5 * Math.min(1, f.burn / 1.5));
    r.fx.style({ on: null });                            // lo stile è appiccicoso: senza, proiettili e vampe finirebbero solo sul suolo
    // nell'acqua delle darsene, sotto le luci di navigazione e le boe: strisce spezzate che scendono
    if (water) {
      r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0 });
      const ph = Math.floor(g.t * 6);
      for (const gp of L.gaps) {
        const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, wy = gp.rl * 8 + WATER_D;
        if (!near(X0)) continue;
        r.fx.streak(X0 + 3, wy + 2, 12, 1, RED[2], 0.55, gp.x0, ph); r.fx.streak(X1 - 3, wy + 2, 12, 1, GREEN[2], 0.55, gp.x0 + 7, ph);
      }
      for (const bu of buoys) if (((g.t + bu.ph) % 1.6) < 0.5) r.fx.streak(bu.x, bu.wy + 2, 10, 1, (bu.green ? GREEN : RED)[2], 0.6, bu.ph * 9, ph);
      if (day) for (const gp of L.gaps) {                // il sole basso sull'acqua: scaglie che si accendono e scorrono
        const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, wy = gp.rl * 8 + WATER_D;
        if (!near(X0)) continue;
        for (let k = 0; k < 9; k++) {
          if (((g.t * 2.3 + k * 0.37) % 1.4) > 0.8) continue;
          const x = X0 + 2 + ((k * 37 + g.t * (6 + k)) % (X1 - X0 - 6)), y = wy + 2 + (k % 4) * 3;
          r.fx.rect(Math.round(x), y, 2 + (k % 3), 1, k % 3 ? WARM[2] : WARM[3], 0.7);
        }
      }
    }
    if (GUST && (g.gustK > 0.05 || g.gustWarn > 0.3)) {   // le strisce del vento: più fitte e lunghe nella raffica
      r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0 });
      // poche strisce leggere nella fascia alta dell'aria: la raffica la dicono la manica a vento, le bandierine tese e il
      // bucato; le strisce piene sullo schermo intero coprivano case e nemici
      const k = Math.max(g.gustK, g.gustWarn * 0.3), n = Math.round(2 + 6 * k);
      for (let i = 0; i < n; i++) {
        const sp = 220 + (i % 5) * 40, len = Math.round(4 + 10 * k + (i % 3) * 3);
        const x = c.x + ((((i * 97 + g.t * sp * g.gustDir) % (W + 60)) + W + 60) % (W + 60)) - 30, y = c.y + 16 + ((i * 53) % Math.round(H * 0.4));
        r.fx.rect(Math.round(x), y, len, 1, LIME[10], 0.07 + 0.12 * k);
      }
    }
    // la biancheria sui vicoli dei tetti: il filo si tende e si allenta, i panni dondolano in fondo
    if (L.id === 'tetti') for (const gp of L.gaps) {
      if (!gp.deco.wash || !near(gp.x0 * 8)) continue;
      const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, tl = gp.rl * 8, tr = gp.rr * 8;
      b.style(ST_ROPE);
      for (let k = 0; k < 2; k++) {
        const y0 = tl + 10 + k * 22, y1 = tr + 12 + k * 22;
        const w = clamp(g.wind.at((X0 + X1) / 2, y0) * 0.05, -2.5, 2.5) + Math.sin(g.t * 1.4 + k * 1.7 + gp.x0) * 0.9;
        const sag = 6 + Math.round(Math.abs(w) * 0.7), n = Math.round((X1 - X0 + 3) / 3);
        let lx = X0 - 2, ly = y0;
        for (let i = 1; i <= n; i++) {
          const t = i / n, x = X0 - 2 + (X1 + 3 - X0) * t, y = y0 + (y1 - y0) * t + sag * 4 * t * (1 - t);
          b.line(Math.round(lx), Math.round(ly), Math.round(x), Math.round(y), 1, STONE[7]); lx = x; ly = y;
        }
        for (let i = 0; i < 4; i++) {
          if (hash1(gp.x0 * 5 + i + k * 9, seed) < 0.25) continue;
          const t = (i + 0.7) / 4.4, x = Math.round(X0 + (X1 - X0) * t), y = Math.round(y0 + (y1 - y0) * t + sag * 4 * t * (1 - t));
          const cw = 4 + (i & 1), ch = 5 + (i % 3), top = Math.ceil(ch / 2), col = [MAG[1], CYAN[0], YEL[1], STONE[8], RED[1]][(gp.x0 + i + k) % 5];
          b.rect(x - 2, y + 1, cw, top, col);
          b.rect(x - 2 + Math.round(w * (0.5 + 0.15 * (i & 1))), y + 1 + top, cw, ch - top, col);
        }
      }
    }
  }

  function draw(/** @type {any} */ r) {
    const a = g.ctl.anim, b = r.batch;
    g.life.draw(b, 0, r.camera);
    // le zattere (un pallet di assi con un bidone) e le boe di navigazione che lampeggiano
    for (const rf of rafts) {
      const x = Math.round(rf.solid.x), y = Math.round(rf.solid.y);
      if (rf.boat) {                                     // il gozzo: scafo bianco a fascia blu, prua alta, l'albero
        b.style(ST_WOOD);
        b.rect(x - 2, y - 2, rf.bw + 4, 2, WOOD[4]);
        b.rect(x, y, rf.bw, 4, LIME[11]); b.rect(x + 2, y + 4, rf.bw - 4, 2, LIME[9]); b.rect(x + 5, y + 6, rf.bw - 10, 1, LIME[6]);
        b.rect(x, y + 1, rf.bw, 1, SEA[5]);
        b.rect(x + rf.bw, y - 5, 2, 7, LIME[11]); b.rect(x - 2, y - 3, 2, 5, LIME[11]);
        b.rect(x + rf.bw - 6, y + 2, 2, 1, RED[2]);                     // l'occhio della prua
        b.rect(x + 12, y - 28, 1, 28, WOOD[3]); b.rect(x + 11, y - 28, 3, 1, WOOD[5]);
        b.style(ST_ROPE); b.line(x + 12, y - 27, x + rf.bw, y - 4, 1, STONE[7]);
        continue;
      }
      b.style(ST_WOOD);
      b.rect(x, y, 24, 3, WOOD[4]); b.rect(x + 1, y + 3, 22, 2, WOOD[2]);
      b.style(ST_ENEMY_F); for (let k = x + 5; k < x + 24; k += 6) b.rect(k, y, 1, 3, WOOD[1]);
      b.style(ST_WOOD); b.rect(x + 17, y - 7, 5, 7, RUST[4]); b.rect(x + 17, y - 5, 5, 1, RUST[6]);
    }
    for (const bu of buoys) {
      const bob = Math.round(Math.sin(g.t * 1.6 + bu.ph) * 1.5), x = Math.round(bu.x), y = bu.wy + bob;
      const ramp = bu.green ? GREEN : RED;
      b.style(ST_WOOD);
      b.rect(x - 4, y - 3, 9, 4, ramp[1]); b.rect(x - 2, y - 9, 5, 6, ramp[1]); b.rect(x - 2, y - 6, 5, 1, STONE[13]);
      b.rect(x, y - 13, 1, 4, STONE[6]);
      if (((g.t + bu.ph) % 1.6) < 0.5) {                 // la lanterna lampeggia e accende l'acqua intorno
        b.style(ST_LAMP); b.rect(x - 1, y - 15, 3, 2, ramp[3]);
        r.addLight({ x, y: y - 14, color: bu.green ? GREEN_L : RED_L, intensity: 1.6, radius: 60, kind: 'point', gi: 0.4 });
      }
    }
    if (g.sink <= 0 && (g.dying >= 0 || g.inv <= 0 || (g.tick >> 2) % 2 === 0)) HERO_FIG.draw(r);   // lampeggia mentre è invulnerabile
    // la spia del blaster: una luce fredda che la segue e la stacca dal fondo buio
    if (g.sink <= 0) r.addLight({ x: a.x + a.facing * 7, y: a.y - (g.kneel ? 12 : 19), color: BLUE_L, intensity: dark ? 0.35 : 0.55, radius: dark ? 28 : 38, kind: 'point', gi: 0 });
    g.life.draw(b, 1);
    drawAmbient(r);
    for (const c of g.corpses) if (c.t < 2 || ((g.tick >> 2) & 1) === 0) c.e.fig.R.draw(r, Math.round(c.e.x), c.e.y);
    b.style(ST_CHUNK);                                   // i fucili caduti: girano in aria, poi restano piatti
    for (const gn of g.guns) {
      if (gn.t > 2 && (g.tick >> 2) & 1) continue;
      const x = Math.round(gn.x), y = Math.round(gn.y);
      if (gn.rest || ((g.tick >> 2) & 1)) { b.rect(x - 4, y - 1, 8, 2, STONE[5]); b.rect(x - 4, y + 1, 2, 1, STONE[3]); }
      else b.line(x - 3, y - 3, x + 3, y + 2, 2, STONE[5]);
    }
    if (g.boss) drawBoss(r);
    for (const f of g.falls) {                              // il gabbiano che cade: ali chiuse, si avvita
      const b = r.batch, x = Math.round(f.x), y = Math.round(f.y), d = Math.floor(f.t * 9) % 4, sx = d < 2 ? 1 : -1, up = d % 2;
      b.style(ST_ENEMY);
      b.rect(x - 4, y - 1, 8, 3, LIME[11]); b.rect(x - 3, y + 2, 6, 1, STONE[8]);
      b.rect(x + sx * 3 - 1, y - 2 - up, 3, 2, LIME[11]); b.rect(x + sx * 5, y - 1 - up, 2, 1, YEL[2]);
      b.rect(x - sx * 2, y - 3 + up * 4, 4, 1, STONE[6]);
    }
    for (const e of g.enemies) {
      if (e.dead) continue;
      const lit = e.hitT > 0;
      if (e.kind === 'capsule') drawCapsule(r, e, lit);
      else if (e.kind === 'searcher') drawSearcher(r, e, lit);
      else if (e.kind === 'drone') drawDrone(r, e, lit);
      else if (e.kind === 'gull') drawGull(r, e, lit);
      else if (e.kind === 'diver') drawDiver(r, e, lit);
      else if (e.kind === 'turret') drawTurret(r, e, lit);
      else if (e.kind === 'bosspart') { /* lo disegna drawBoss */ }
      else {
        e.fig.R.draw(r, Math.round(e.x), e.y);
        e.fig.R.at(e.fig.R.J.headU + e.fig.R.J.headR * 0.6, e.fig.R.J.headV + 0.5, TMP);
        b.style(ST_EYE); b.rect(Math.round(e.x + TMP[0]) - 1, Math.round(e.y + TMP[1]), 2, 1, lit ? RED[4] : RED[2]);
        r.addLight({ x: e.x + TMP[0], y: e.y + TMP[1], color: RED_L, intensity: 0.6, radius: 26, kind: 'spark' });
        if (e.recoil > 0.05) {
          e.fig.R.at(e.fig.R.J.handU[0] + e.fig.aim.u * 13, e.fig.R.J.handV[0] + e.fig.aim.v * 13, TMP);
          r.addLight({ x: e.x + TMP[0], y: e.y + TMP[1], color: RED_L, intensity: 2, radius: 60, kind: 'point', gi: 0 });
          r.fx.style({ blend: 'add', lit: false, gain: 2, z: 0 }); r.fx.glow(e.x + TMP[0], e.y + TMP[1], 4, RED[3], 0.9);
        }
      }
    }
    if (dark) {
      // i vetri dei lampioni ancora accesi (quelli rotti restano scuri, dipinti)
      b.style(ST_LAMP);
      for (const lo of lampObjs) if (lampAlive[lo.i]) b.rect(lo.gx - 1, lo.gy - 1, 3, 3, WARM[3]);
      // le fosse dei cavi segnalate: al buio il vuoto ha lo stesso blu del suolo e non si vedrebbe
      for (const gp of L.gaps) {
        const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, yl = gp.rl * 8, yr = gp.rr * 8;
        if (X1 < r.camera.x - 20 || X0 > r.camera.x + W + 20) continue;
        // il ronzio dei cavi in fondo: un bagliore azzurro che sale e si spegne verso l'alto (solo nel vuoto, dietro al suolo)
        const top = Math.min(yl, yr), hh = L.worldH - top, hum = 0.85 + 0.15 * Math.sin(g.t * 7 + gp.x0);
        // prima la bocca: il fondale visto attraverso la fossa si scurisce (i capannoni dietro sembravano una pedana)
        r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: Z.SURFACE + 0.01 });
        for (let y = top; y < L.worldH; y += 2) r.fx.rect(X0, y, X1 - X0, 2, STONE[0], 0.85 - 0.35 * (y - top) / hh);
        r.fx.style({ blend: 'add' });
        for (let y = top + 4; y < L.worldH; y += 2) {
          const u = (y - top) / hh;
          r.fx.rect(X0, y, X1 - X0, 2, CYAN[2], 0.22 * u * u * hum);
        }
        r.addLight({ x: (X0 + X1) / 2, y: L.worldH - 6, color: BLUE_L, intensity: 0.9 * hum, radius: 70, kind: 'point', gi: 0.3 });
        // nastro catarifrangente sui due bordi (giallo e nero) e una lampeggiante ambra per lato
        r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
        for (let k = 0; k < 14; k++) {
          const col = ((k >> 1) & 1) ? STONE[1] : YEL[2];
          r.fx.rect(X0 - 14 + k, yl, 1, 2, col, 0.9); r.fx.rect(X1 + k, yr, 1, 2, col, 0.9);
        }
        for (const [bx, by, ph] of [[X0 - 3, yl, 0], [X1 + 2, yr, 0.5]]) {
          b.style(ST_ROPE); b.rect(bx, by - 7, 1, 7, STONE[6]);
          if ((g.t * 1.4 + ph + gp.x0 * 0.1) % 1 < 0.5) {
            b.style(ST_LAMP); b.rect(bx - 1, by - 9, 3, 2, YEL[3]);
            r.addLight({ x: bx, y: by - 9, color: SODIUM, intensity: 1.3, radius: 46, kind: 'point', gi: 0.2 });
          } else { b.style(ST_ROPE); b.rect(bx - 1, by - 9, 3, 2, RUST[2]); }
        }
      }
      // i razzi: il bastoncino, la fiamma rossa che sfrigola e la sua luce (cala negli ultimi secondi)
      for (const f of g.flareList) {
        const k = Math.min(1, f.burn / 1.5), fl = 1 + 0.12 * Math.sin(Math.floor(g.t * 12) * 2.7);
        r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
        r.fx.rect(Math.round(f.x) - 2, Math.round(f.y), 5, 1, RED[1], 1);
        r.fx.style({ blend: 'add', lit: false, gain: 2, z: 0 });
        r.fx.pixel(Math.round(f.x) + 2, Math.round(f.y) - 1, WARM[4], k); r.fx.glow(f.x + 2, f.y - 1, 4, RED[3], 0.6 * k);
        r.addLight({ x: f.x, y: f.y - 4, color: FLARE_L, intensity: 2.4 * k * fl, radius: 120, kind: 'point', gi: 0.4, important: true, name: 'razzo' });
      }
      // il fulmine nel cielo (dietro a tutto quello che non è cielo)
      if (g.bolt && g.flashK > 0.3) {
        r.fx.style({ blend: 'add', lit: false, gain: 2, z: 0.95 });
        const P2 = g.bolt;
        for (let k = 0; k + 3 < P2.length; k += 2) { r.fx.line(P2[k], P2[k + 1], P2[k + 2], P2[k + 3], 3, STONE[14], 0.25); r.fx.line(P2[k], P2[k + 1], P2[k + 2], P2[k + 3], 1, STONE[17], 1); }
      }
      // gli archi elettrici nelle fosse
      for (const ac of g.arcs) {
        r.fx.style({ blend: 'add', lit: false, gain: 2, z: 0 });
        const P2 = ac.pts;
        for (let k = 0; k + 3 < P2.length; k += 2) { r.fx.line(P2[k], P2[k + 1], P2[k + 2], P2[k + 3], 1, CYAN[4], 1); r.fx.line(P2[k], P2[k + 1] - 1, P2[k + 2], P2[k + 3] - 1, 1, CYAN[2], 0.5); }
        r.addLight({ x: ac.x, y: ac.y - 6, color: BLUE_L, intensity: 2.6, radius: 80, kind: 'point', gi: 0 });
      }
    }
    const skyCut = L.roofMin - 90;
    b.style(ST_BOLT);                                    // proiettili emissivi, con una piccola luce che corre con loro
    for (let i = 0; i < g.bn; i++) {
      const x = Math.round(g.bx[i]), y = Math.round(g.by[i]);
      if (g.bo[i] === 0 && g.bw[i] === 1) {              // il ventaglio: globi di plasma arancio con la scia
        r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
        const vv = Math.hypot(g.bvx[i], g.bvy[i]) || 1, ux = g.bvx[i] / vv, uy = g.bvy[i] / vv;
        r.fx.pixel(Math.round(x - ux * 3), Math.round(y - uy * 3), RUST[6], 0.8); r.fx.pixel(Math.round(x - ux * 5), Math.round(y - uy * 5), RUST[4], 0.5);
        r.fx.rect(x - 1, y - 1, 2, 2, YEL[3], 1); r.fx.pixel(x, y, WARM[4], 1);
        if ((i & 1) === 0 && y > skyCut) r.addLight({ x, y, color: BOOM_L, intensity: 0.7, radius: 20, kind: 'spark' });
      } else if (g.bo[i] === 0) {                        // i colpi dell'eroina: tracce disegnate dopo la luce (niente aloni piatti)
        r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
        const sx = Math.sign(g.bvx[i]), sy = Math.sign(g.bvy[i]);
        if (sx && sy) { for (let k = 0; k < 5; k++) r.fx.pixel(x - sx * k, y - sy * k, k ? CYAN[2] : CYAN[4], 1); }
        else if (sy) { r.fx.rect(x, sy < 0 ? y + 1 : y - 5, 1, 5, CYAN[2], 1); r.fx.pixel(x, y, CYAN[4], 1); }
        else { r.fx.rect(sx > 0 ? x - 7 : x + 1, y, 7, 1, CYAN[2], 1); r.fx.pixel(x, y, CYAN[4], 1); }
        if (i < 24 && y > skyCut) r.addLight({ x, y, color: BLUE_L, intensity: 0.8, radius: 22, kind: 'spark' });
      } else {
        b.rect(x - 1, y - 1, 3, 3, RED[3]);
        if (i < 40 && y > skyCut) r.addLight({ x, y, color: RED_L, intensity: 0.9, radius: 24, kind: 'spark' });
      }
    }
    if (g.flash > 0) {                                   // vampa del colpo: una luce vera che si accende sui muri
      const m = muzzle();
      r.addLight({ x: m.x, y: m.y, color: g.weapon ? BOOM_L : BLUE_L, intensity: 2.4, radius: 80, kind: 'point', gi: 0 });
      r.fx.style({ blend: 'add', lit: false, gain: 2, z: 0 }); r.fx.glow(m.x, m.y, g.weapon ? 7 : 5, g.weapon ? YEL[3] : CYAN[3], 0.9);
    }
    // esplosioni: flash stellare iniziale, nucleo caldo intagliato, onda d'urto, luce che decade
    for (const bm of g.booms) {
      const t = bm.t, k = Math.max(0, 1 - t / 0.7), s = bm.big ? 1 : 0.6;
      r.addLight({ x: bm.x, y: bm.y, color: BOOM_L, intensity: 4 * k * k, radius: 170 * s * (0.5 + 0.5 * k), kind: 'point', gi: 0.7 });
      if (t < 0.06) {
        r.fx.style({ blend: 'add', lit: false, gain: 2.4, z: 0 });
        r.fx.star(bm.x, bm.y, Math.round(13 * s), WARM[4], 0.95, 2);
      }
      if (t < 0.30) {
        const step = Math.min(3, Math.floor(t / 0.075)), rad = Math.round((4 + step * 2.5) * s);
        if (t < 0.16) { b.style(ST_HOT); b.circle(bm.x, bm.y, rad, [WARM[4], YEL[3], WARM[2]][Math.min(2, step)]); }
        r.fx.style({ blend: 'add', lit: false, gain: 2.2, z: 0 });
        r.fx.veilStyle({ levels: 3, cell: 10, grain: 0.78, edge: 0.65, dither: 0.25, seed: (bm.x | 0) * 13 });
        r.fx.veil(bm.x, bm.y, rad * 1.45, rad * 1.35, [WARM[4], YEL[3], WARM[2], RUST[6]][step], 0.95 * (1 - t / 0.30), 0, -t * 18);
        r.fx.glow(bm.x, bm.y, rad * 1.7, WARM[3], 0.65 * (1 - t / 0.30));
      }
      if (t < 0.25) { r.fx.style({ blend: 'add', lit: false, gain: 1.5, z: 0 }); r.fx.ring(bm.x, bm.y, 6 + t * 260 * s, 1, WARM[2], 0.7 * (1 - t / 0.25), 0.6); }
    }
    // fumo: volumi pixel-art scolpiti dal rumore (con rim-light verso la scena e dissolvenza a dither)
    for (let i = 0; i < g.sn; i++) {
      const t = g.st[i];
      if (t < 0) continue;
      const u = t / g.sl[i], rad = Math.max(2.5, g.sr[i] * (u < 0.45 ? 1 + u * 1.45 : 1.65 * (1 - (u - 0.45) * 0.35)));
      if (t < 0.14) {
        r.fx.style({ blend: 'add', lit: false, gain: 1.7, z: Z.FRONT + 0.01 });
        r.fx.veilStyle({ levels: 3, cell: 9, grain: 0.75, edge: 0.6, dither: 0.25, shade: 0, seed: i * 31 });
        r.fx.veil(g.sx[i], g.sy[i], rad * 1.15, rad * 1.15, t < 0.07 ? YEL[3] : RUST[7], 0.9 * (1 - t / 0.14), t * 4, -t * 10);
      } else {
        const fade = u < 0.35 ? 0.85 : 0.85 * (1 - (u - 0.35) / 0.65);
        r.fx.style({ blend: 'alpha', lit: true, absorb: 0.68, gain: 1, z: Z.FRONT + 0.01 });
        r.fx.veilStyle({ levels: 3, cell: 11, grain: 0.72 + u * 0.25, edge: 0.58, dither: 0.25, shade: 0.45, light: [-0.35, 0.85], seed: i * 31 });
        r.fx.veil(g.sx[i], g.sy[i], rad * 1.25, rad * 1.15, STONE[u < 0.35 ? 7 : u < 0.65 ? 5 : 4], fade, t * 5, -t * 8);
      }
    }
    b.style(ST_CHUNK);                                   // rottami metallici
    for (let i = 0; i < g.dn; i++) b.rect(Math.round(g.dx[i]), Math.round(g.dy[i]), g.ds[i] + 1, g.ds[i], STONE[5]);
    // cerchi della pioggia sull'acqua
    r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
    for (const [x, y, t] of g.ripples) { const w = 1 + Math.round(t * 10); r.fx.rect(Math.round(x) - w, y, w * 2 + 1, 1, TEAL[6], 0.6 * (1 - t / 0.5)); }
    // la superficie dell'acqua delle darsene: un'onda lenta che corre, con la cresta chiara
    if (water) for (const gp of L.gaps) {
      const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, wy = gp.rl * 8 + WATER_D;
      if (Math.abs(X0 - a.x) > 320) continue;
      for (let x = X0; x < X1; x++) {
        const w = Math.sin(x * 0.33 + g.t * 2.4) + 0.5 * Math.sin(x * 0.71 - g.t * 3.1), yy = wy + Math.round(w * 0.8);
        r.fx.pixel(x, yy - 1, w > 0.9 ? TEAL[7] : TEAL[5], w > 0.9 ? 0.9 : 0.55);
        r.fx.rect(x, yy, 1, 3, TEAL[2], 0.35);
      }
    }
    // nei vicoli: la nebbia che sale dal fondo e inghiotte la strada; sotto, i fari delle macchine che passano
    if (L.id === 'tetti') for (const gp of L.gaps) {
      const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, top = Math.min(gp.rl, gp.rr) * 8 + 6, hh = L.worldH - top;
      if (Math.abs(X0 - a.x) > 320) continue;
      r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
      for (let y = top; y < L.worldH; y += 2) {
        const u = (y - top) / hh, al = Math.min(0.95, 0.3 + 0.2 * u + 0.9 * u * u);
        r.fx.rect(X0 + 1, y, X1 - X0 - 2, 2, u < 0.4 ? STONE[1] : STONE[0], al);
      }
    }
    if (L.id === 'tetti') for (const gp of L.gaps) {
      const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, y = L.worldH - 6;
      if (Math.abs(X0 - a.x) > 320) continue;
      for (let k = 0; k < 2; k++) {
        const span = X1 - X0 + 60, dir = k ? -1 : 1, s = ((g.t * (70 + 20 * k) + gp.x0 * 37 + k * 90) % span);
        const cx = dir > 0 ? X0 - 30 + s : X1 + 30 - s;
        if (cx < X0 - 4 || cx > X1 + 4) continue;
        const head = k ? RED[2] : WARM[3];
        r.fx.style({ blend: 'add', lit: false, gain: 2, z: 0 });
        r.fx.rect(Math.round(cx), y, 3, 1, head, 0.6); r.fx.glow(cx, y, 6, head, 0.35);
        r.addLight({ x: cx, y: y - 2, color: k ? RED_L : SODIUM, intensity: 1.6, radius: 50, kind: 'point', gi: 0.5 });
      }
    }
    g.ps.drawInto(b, r.fx);
    if (g.feath.length) {                                   // le piume del gabbiano: un trattino che si gira planando
      r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
      for (const f of g.feath) {
        const t = f[4] / f[5], al = t > 0.75 ? (1 - t) * 4 : 1, side = Math.sin(f[4] * 7 + f[6]) > 0;
        r.fx.rect(Math.round(f[0]), Math.round(f[1]), side ? 2 : 1, side ? 1 : 2, f[6] % 3 ? LIME[11] : STONE[12], al);
      }
    }
    drawItems(r);
    g.life.drawFx(r.fx);
    g.life.lights(r);
    g.life.areas(env);
    r.setScreenShake?.(cam.shakeX, cam.shakeY);
  }

  reset(true);
  return { g, step, draw, reset };
}

// ---- 5. Scena e app: una scena per livello; a fine livello si passa al successivo (dopo l'ultimo si ricomincia).
const theme = createUiTheme({ text: STONE[16], textHi: WARM[3], textDim: STONE[10], accent: CYAN[2] });
/** @param {any} app @param {{ level?: number, score?: number, mode?: 'single' | 'campagna', attract?: boolean }} [data]
 * mode: 'single' = un livello scelto dal menu (alla fine: iniziali e classifica), 'campagna' = tutti di fila;
 * senza mode (prove, ?level=, ?demo=1) si va avanti in giro come prima. attract = sfondo del menu (gioca da solo). */
function gameScene(app, data) {
  const idx = clamp(data && data.level !== undefined ? data.level : Number(app.param('level', 1)) - 1, 0, LEVELS.length - 1);
  const L = makeLevel(LEVELS[idx]);
  const env = makeEnv(L.id);
  const B = bake(L, app.seed, [app.width, app.height]);
  const attract = !!(data && data.attract), mode = data && data.mode;
  const G = createGame(L, app, env, (data && data.score) || 0, attract ? { demo: true, quiet: true } : {});
  const demo = attract || !!app.param('demo', false);
  let pauseSel = 0;
  return {
    camera: G.g.cam,
    enter() {
      app.renderer?.setEnvironment(env);
      app.renderer?.preloadPalette('porto');
      app.setLayers(B);
      app.audio?.setScene?.(L.id);
    },
    update(/** @type {number} */ dt) {
      const g = G.g;
      if (attract) {                                      // sfondo del menu: a fine livello si ricomincia
        if (g.won && g.wonT > 4) G.reset(true);
        G.step(dt, null);
        return;
      }
      // pausa: RIPRENDI / TORNA AL MENU (solo quando si e' partiti dal menu)
      if (g.paused && mode && !g.won) {
        const inp = app.input;
        if (inp.pressed('up') || inp.pressed('down')) pauseSel = 1 - pauseSel;
        if (inp.pressed('confirm') || inp.pressed('jump')) {
          if (pauseSel === 1) { app.audio?.setLowpass?.('off'); app.switchTo('menu', { page: 'livelli' }); return; }
          g.paused = false; app.audio?.setLowpass?.('off'); return;
        }
      } else pauseSel = 0;
      if (g.won && g.wonT > 3 && !g.next && (demo ? g.wonT > 4 : app.input.pressed('jump') || app.input.pressed('attack') || app.input.pressed('pause'))) {
        g.next = true;
        const last = idx + 1 >= LEVELS.length;
        if (mode === 'single') app.switchTo('menu', { page: 'nome', livello: L.id, punti: g.score, nomeLivello: L.name });
        else if (mode === 'campagna' && last) app.switchTo('menu', { page: 'nome', livello: 'campagna', punti: g.score, nomeLivello: 'CAMPAGNA' });
        // dopo i tetti l'intermezzo in auto (fuga.js), che porta alla centrale
        else if (LEVELS[idx].id === 'tetti') app.switchTo('fuga', { score: g.score, mode });
        else app.switchTo('game', { level: (idx + 1) % LEVELS.length, score: !last ? g.score : 0, mode });
      }
      G.step(dt, app.input);
    },
    time(/** @type {number} */ t) { G.reset(true); for (let i = 0, n = Math.round(t / STEP); i < n; i++) G.step(STEP, null); },
    render(/** @type {any} */ r) { G.draw(r); },
    drawUi(/** @type {any} */ ui) {
      const g = G.g;
      if (attract) return;                                // il menu disegna da se'
      panel(ui, 4, 4, 128, 15, theme.panels.tag);
      uiText(ui, 'VITA', 8, 8, theme);
      for (let i = 0; i < 5; i++) ui.rect(34 + i * 7, 8, 5, 6, i < g.hp ? RED[2] : STONE[3], 1);
      uiText(ui, String(g.score).padStart(5, '0'), 92, 8, theme);
      panel(ui, 136, 4, 66, 15, theme.panels.tag);
      uiText(ui, g.weapon ? 'VENTAGLIO' : 'BLASTER', 140, 8, theme);
      if (L.def.dark) {                                   // i razzi rimasti e se ti vedono
        panel(ui, 206, 4, 56, 15, theme.panels.tag);
        uiText(ui, 'RAZZI ' + g.flares, 210, 8, theme);
        panel(ui, 266, 4, 62, 15, theme.panels.tag);
        uiText(ui, g.seen ? 'VISTA!' : 'NASCOSTA', 270, 8, theme, { color: g.seen ? RED[2] : STONE[10] });
        if (g.titleT > 0 && !g.won) {
          const h = 'AL BUIO NON TI VEDONO  -  E / Y: RAZZO';
          panel(ui, app.width / 2 - 104, 60, 208, 15, theme.panels.tag);
          uiText(ui, h, app.width / 2 - h.length * 2.5, 64, theme);
        }
      }
      if (g.msgT > 0 && !g.won) uiText(ui, g.msg, app.width / 2 - g.msg.length * 2.5, L.def.dark && g.titleT > 0 ? 80 : 62, theme);
      if (L.def.gusts) {                                  // la manica a vento: verso e forza della raffica, rossa quando arriva
        const k = Math.max(g.gustK, g.gustWarn * 0.5), on = g.gustK > 0.05, warn = g.gustWarn > 0;
        panel(ui, 206, 4, 70, 15, theme.panels.tag);
        uiText(ui, 'VENTO', 210, 8, theme, { color: on ? RED[2] : warn && (g.tick >> 3) & 1 ? YEL[2] : STONE[10] });
        const cx = 256, len = Math.round(4 + 14 * k), d = on || warn ? g.gustDir : 1;
        ui.rect(d > 0 ? cx : cx - len, 10, len, 3, on ? RED[2] : warn ? YEL[2] : STONE[8], 1);
        ui.rect(d > 0 ? cx + len : cx - len - 2, 9, 2, 5, on ? RED[3] : STONE[10], 1);
        if (g.titleT > 0 && !g.won) {
          const h = 'ATTENTA AL VENTO  -  SULLE TENDE SI RIMBALZA';
          panel(ui, app.width / 2 - 118, 60, 236, 15, theme.panels.tag);
          uiText(ui, h, app.width / 2 - h.length * 2.5, 64, theme);
        }
      }
      let left = 0; for (const e of g.enemies) if (!e.dead && e.kind !== 'capsule' && e.kind !== 'bosspart') left++;
      uiText(ui, 'NEMICI ' + left, app.width - 62, 8, theme);
      if (g.boss && g.boss.st !== 'wait' && g.boss.st !== 'dead') {   // la barra del boss, in basso, con le tacche dei tre pezzi
        const b = g.boss, tot = b.parts.reduce((/** @type {number} */ s2, /** @type {any} */ q) => s2 + q.hp0, 0);
        const hp = b.parts.reduce((/** @type {number} */ s2, /** @type {any} */ q) => s2 + (q.dead ? 0 : Math.max(0, q.hp)), 0);
        const bw = 220, bx = Math.round(app.width / 2 - bw / 2), by = app.height - 16;
        panel(ui, bx - 5, by - 13, bw + 10, 25, theme.panels.tag);
        const part = b.st === 'fight' ? b.parts[b.phase - 1] : null;
        uiText(ui, L.def.boss.name + (part ? '  -  ' + part.name : ''), bx, by - 9, theme, { color: RED[3] });
        ui.rect(bx, by + 2, bw, 6, STONE[2], 1);
        const fill = b.st === 'enter' ? Math.min(1, b.stT / 4) : hp / tot;
        ui.rect(bx, by + 2, Math.round(bw * fill), 6, b.parts.some((/** @type {any} */ q) => q.hitT > 0) ? STONE[16] : RED[2], 1);
        let acc = 0;
        for (let i = 0; i < b.parts.length - 1; i++) { acc += b.parts[i].hp0; ui.rect(bx + Math.round(bw * (1 - acc / tot)), by + 1, 1, 8, STONE[12], 1); }
        if (b.nameT > 0 && ((g.tick >> 3) & 1 || b.nameT < 2.5)) {
          const h = '! ' + L.def.boss.name + ' !';
          panel(ui, app.width / 2 - h.length * 2.5 - 8, 84, h.length * 5 + 16, 17, theme.panels.window);
          uiText(ui, h, app.width / 2 - h.length * 2.5, 89, theme, { color: RED[3] });
        }
      }
      if (g.titleT > 0 && !g.won) {
        const lbl = 'LIVELLO ' + ({ porto: 1, tetti: 2, centrale: 3, pescatori: 5 }[L.id] ?? idx + 1) + ' - ' + L.name;
        panel(ui, app.width / 2 - 70, 40, 140, 17, theme.panels.window);
        uiText(ui, lbl, app.width / 2 - lbl.length * 2.5, 45, theme);
      }
      if (g.paused && mode) {
        panel(ui, app.width / 2 - 60, app.height / 2 - 24, 120, 46, theme.panels.window);
        uiText(ui, 'PAUSA', app.width / 2, app.height / 2 - 18, theme, { align: 'center', color: CYAN[2] });
        uiText(ui, (pauseSel === 0 ? '> ' : '  ') + 'RIPRENDI', app.width / 2 - 44, app.height / 2 - 4, theme, { color: pauseSel === 0 ? WARM[3] : STONE[12] });
        uiText(ui, (pauseSel === 1 ? '> ' : '  ') + 'TORNA AL MENU', app.width / 2 - 44, app.height / 2 + 8, theme, { color: pauseSel === 1 ? WARM[3] : STONE[12] });
      } else if (g.paused) {
        panel(ui, app.width / 2 - 40, app.height / 2 - 12, 80, 20, theme.panels.window);
        uiText(ui, 'PAUSA', app.width / 2 - 13, app.height / 2 - 6, theme);
      }
      if (g.won) {
        const last = idx + 1 >= LEVELS.length;
        panel(ui, app.width / 2 - 90, app.height / 2 - 20, 180, 36, theme.panels.window);
        uiText(ui, last ? 'MISSIONE COMPIUTA' : 'LIVELLO SUPERATO', app.width / 2 - 46, app.height / 2 - 14, theme);
        const tail = mode === 'single' || (mode === 'campagna' && last) ? '   SALTA = CLASSIFICA' : last ? '   SALTA = DA CAPO' : '   SALTA = AVANTI';
        uiText(ui, 'PUNTI ' + g.score + tail, app.width / 2, app.height / 2, theme, { align: 'center' });
      }
    },
    inspect() {
      const g = G.g, a = g.ctl.anim; let alive = 0, near = '';
      for (const e of g.enemies) if (!e.dead) { alive++; if (Math.abs(e.x - a.x) < 220) near += e.kind[0] + Math.round(e.x - a.x) + ' '; }
      return { level: L.id, boss: g.boss ? g.boss.st + ':' + g.boss.phase + ':' + g.boss.parts.map((q) => q.dead ? 0 : q.hp).join('/') + ':' + g.boss.atk + (g.boss.jump ? 'J' : '') + ':' + Math.round(g.boss.x) + (g.boss.waves ? ':w' + g.boss.waves.map((w) => Math.round(w.x)).join(',') : '') : '', x: a.x, y: a.y, hp: g.hp, score: g.score, deaths: g.deaths, won: g.won, bullets: g.bn, alive, near, kneel: g.kneel, weapon: g.weapon, items: g.items.length,
        flares: g.flares, seen: g.seen, light: Math.round(g.light * 100) / 100, flash: g.flashK, dying: Math.round(g.dying * 100) / 100, corpses: g.corpses.length };
    },
    boxes() { const a = G.g.ctl.anim; return [{ name: 'hero', role: 'hero', state: HERO_FIG.states.state, x: a.x - 10, y: a.y - HERO_H - 4, w: 20, h: HERO_H + 4 }]; },
  };
}

// i tasti: quelli del preset platformer, più P per la pausa; il pad Xbox: A salta, X / RB / RT / B sparano,
// LB / LT = fermo e mira libera, Start = pausa e avanti
const PAD = { 12: ['up'], 13: ['down'], 14: ['left'], 15: ['right'], 0: ['jump', 'confirm'], 1: ['attack', 'cancel'], 2: ['attack'],
  3: ['interact'], 5: ['attack'], 7: ['attack'], 4: ['dash'], 6: ['dash'], 9: ['pause', 'confirm'] };
// le voci del menu: i livelli web (indice in LEVELS), l'intermezzo, i livelli Godot (aperti dal server)
/** @type {import('./menu.js').Voce[]} */
const VOCI = [
  { key: 'campagna', label: 'CAMPAGNA', kind: 'campagna', note: 'PORTO, TETTI, FUGA, CENTRALE E PESCATORI DI FILA' },
  { key: 'porto', label: '1  IL PORTO', kind: 'web', level: 0 },
  { key: 'tetti', label: '2  I TETTI', kind: 'web', level: 1 },
  { key: 'fuga', label: '   LA FUGA (IN AUTO)', kind: 'fuga' },
  { key: 'centrale', label: '3  LA CENTRALE', kind: 'web', level: 2, note: 'AL BUIO NON TI VEDONO' },
  { key: 'faro', label: '4  IL FARO', kind: 'godot', godot: 'faro', note: 'IN GINOCCHIO QUANDO ARRIVA L\'ONDA' },
  { key: 'pescatori', label: '5  IL PORTO DEI PESCATORI', kind: 'web', level: 3, note: 'IL VENTO SPINGE, LE TENDE FANNO RIMBALZARE' },
  { key: 'giungla', label: '6  LA GIUNGLA', kind: 'godot', godot: 'giungla' },
];
const isMobile = typeof navigator !== 'undefined' && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
globalThis.__setLoadProgress?.(14, 'Inizializzazione motore…');
const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('view'));
const app = await createApp({
  canvas, ...FRAME, seed: 7,
  onProgress: (p, msg) => globalThis.__setLoadProgress?.(p, msg),
  scenes: {
    game: (/** @type {any} */ a, /** @type {any} */ d) => gameScene(a, d),
    menu: createMenu({ theme, panel, uiText, voci: VOCI, gameScene, attractLevels: [0, 1, 2, 3],
      colors: { hi: WARM[3], dim: STONE[10], accent: CYAN[2], red: RED[2], ink: STONE[0], gold: YEL[3] } }),
    fuga: createFuga({ STONE, RUST, TEAL, WARM, CYAN, RED, YEL, MAG, GREEN, BRICK, SODIUM, RED_L, BOOM_L, BLUE_L, YEL_L, MAG_L, CYAN_L, GREEN_L, STACK, theme, glyph, rumble }),
  },
  // il menu, salvo che l'indirizzo chieda un livello, la demo o l'intermezzo (prove e video), o ?menu=0
  initial: (() => {
    const q = new URLSearchParams(globalThis.location?.search ?? '');
    if (q.get('fuga')) return 'fuga';
    if (q.get('level') || q.get('demo') || q.get('menu') === '0' || globalThis.__PX_NODE_RUN__ && !q.get('menu')) return 'game';
    return 'menu';
  })(),
  input: { preset: 'platformer', padButtons: PAD },
  // tutti i livelli usano rim.plane: lo shader senza l'altro ramo si compila anche in Direct3D 11 (Chrome di serie su
  // Windows); con entrambi il compilatore HLSL andava in stack overflow («link failed for composite»)
  rendererOptions: { depth: STACK.depth, rimPlaneOnly: true, ...(isMobile ? { quality: 'low' } : {}) },
  audio: { manifestUrl: 'audio/manifest.json', storageKey: 'rungun.audio' },
});
addEventListener('keydown', (e) => {                    // F = schermo intero (Esc per uscire)
  if (e.code === 'KeyF') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); }
});
app.start();
if (typeof globalThis.__hideLoading === 'function') globalThis.__hideLoading();
else document.getElementById('loading')?.remove();
canvas.focus();
