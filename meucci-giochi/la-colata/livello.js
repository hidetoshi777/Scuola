// @ts-check
// I LIVELLI: la montagna in sezione, tutto in px di un quadro 640 x 360. Solo dati e funzioni pure: li leggono la pittura, il gioco e le prove.
export const W = 640, H = 360, MARE = 304;

/** @typedef {{ x: number, w: number, muro?: number, tetto?: number, campanile?: boolean, ponte?: number, nome: string }} Casa */
const LIVELLI_GREZZI = [
  { nome: 'LA PRIMA COLATA', gelo: 0.6, cielo: 'tramonto', consiglio: ['SOTTO IL PENDIO C\'E\' UNA GALLERIA', 'CHE PORTA AL MARE'],
    // il profilo del suolo, da sinistra (retro del vulcano) a destra (mare)
    profilo: [[0, 124], [22, 96], [42, 66], [50, 74], [56, 90], [70, 90], [76, 80], [82, 77], [96, 92], [122, 112], [150, 130], [182, 146], [214, 151],
      [240, 150], [258, 160], [284, 180], [312, 194], [338, 202], [366, 206], [388, 204], [410, 212], [432, 223], [444, 226], [560, 226], [566, 232], [572, 262], [580, 304], [594, 324], [616, 336], [640, 342]],
    piani: [[52, 74], [436, 562]], piazze: [[440, 562]], mare: [[572, 640]],
    // le grotte: strisce spezzate con un raggio per nodo [x, y, r]
    grotte: [[[168, 208, 9], [196, 206, 15], [232, 210, 14], [262, 216, 8]], [[318, 250, 9], [350, 260, 11], [400, 270, 8], [452, 276, 9], [520, 284, 8], [592, 296, 10]]],
    condotto: { x: 60, y: 97 }, bocche: [{ x: 59, y: 70, w: 9, h: 3, vx: 14, vy: -70, spread: 26, portata: 0.26, da: 0 }],
    case: [{ nome: 'CASA ROSSA', x: 450, w: 28, muro: 16, tetto: 9 }, { nome: 'CHIESA', x: 490, w: 26, muro: 22, tetto: 12, campanile: true }, { nome: 'CASA DEL PORTO', x: 530, w: 24, muro: 14, tetto: 8 }],
    alberi: [[226, 9], [296, 8], [352, 10], [378, 9], [418, 8]],
    regole: { attesa: 25, eruzione: 70, quiete: 15, scavo: 1500, terra: 260, cariche: 3, acqua: 1200 } },

  { nome: 'DUE VERSANTI', cielo: 'notte', consiglio: ['LA LAVA SCENDE DA TUTTE E DUE LE PARTI:', 'DECIDI DOVE FERMARLA E DOVE PORTARLA'],
    profilo: [[0, 342], [14, 324], [26, 304], [34, 262], [40, 236], [48, 230], [150, 230], [162, 224], [186, 204], [214, 190], [236, 160], [262, 120], [286, 84], [296, 78], [302, 90], [318, 90], [324, 78], [334, 82],
      [358, 118], [384, 150], [410, 164], [434, 168], [456, 186], [480, 214], [494, 226], [596, 226], [602, 236], [608, 270], [614, 304], [626, 328], [640, 338]],
    piani: [[298, 322], [44, 154], [490, 598]], piazze: [[48, 152], [492, 598]], mare: [[0, 32], [608, 640]],
    grotte: [[[186, 246, 10], [160, 262, 11], [110, 274, 9], [60, 284, 8], [18, 294, 9]], [[392, 208, 12], [414, 232, 24], [444, 262, 26], [440, 292, 24], [396, 304, 16]]],
    condotto: { x: 306, y: 97 }, bocche: [{ x: 305, y: 70, w: 9, h: 3, vx: 0, vy: -70, spread: 34, portata: 0.17, da: 0 }],
    case: [{ nome: 'CASA AL MARE', x: 56, w: 26, muro: 15, tetto: 8 }, { nome: 'CASA BASSA', x: 104, w: 30, muro: 15, tetto: 9 }, { nome: 'CHIESA', x: 508, w: 26, muro: 22, tetto: 12, campanile: true }, { nome: 'CASA GIALLA', x: 554, w: 28, muro: 16, tetto: 9 }],
    alberi: [[172, 8], [204, 9], [402, 9], [430, 8], [92, 7]],
    regole: { attesa: 30, eruzione: 53, quiete: 15, scavo: 2200, terra: 300, cariche: 3, acqua: 1500 } },

  { nome: 'IL VIADOTTO', gelo: 0.35, cielo: 'alba', consiglio: ['LA FORRA SI RIEMPIE E IL VIADOTTO BRUCIA:', 'SFONDA IL FONDO VERSO LA GROTTA'],
    profilo: [[0, 110], [20, 84], [38, 62], [46, 70], [52, 88], [66, 88], [72, 78], [80, 76], [98, 96], [130, 122], [164, 142], [200, 154], [236, 164], [262, 170], [274, 184], [284, 212], [292, 228], [304, 232], [326, 232], [336, 224], [344, 202], [352, 187],
      [372, 182], [400, 180], [424, 184], [446, 190], [560, 190], [568, 200], [576, 250], [584, 304], [600, 326], [640, 340]],
    piani: [[48, 70], [300, 330], [444, 562]], piazze: [[446, 562]], mare: [[576, 640]],
    grotte: [[[352, 306, 12], [396, 312, 15], [450, 314, 15], [510, 308, 12], [592, 298, 10]]],
    condotto: { x: 56, y: 95 }, bocche: [{ x: 55, y: 68, w: 9, h: 3, vx: 14, vy: -70, spread: 26, portata: 0.34, da: 0 }],
    case: [{ nome: 'VIADOTTO', x: 246, w: 140, ponte: 138 }, { nome: 'STAZIONE', x: 460, w: 34, muro: 15, tetto: 8 }, { nome: 'CHIESA', x: 516, w: 26, muro: 22, tetto: 12, campanile: true }],
    alberi: [[150, 8], [214, 8], [408, 9], [436, 8]],
    regole: { attesa: 25, eruzione: 98, quiete: 26, scavo: 1700, terra: 260, cariche: 3, acqua: 1200 } },

  { nome: 'IL TEMPORALE', gelo: 0.7, cielo: 'tempesta', pioggia: 0.0045, consiglio: ['PIOVE: LA LAVA RALLENTA. MA IL FIANCO', 'FUMA, E LI\' SI APRIRA\' UNA SECONDA BOCCA'],
    profilo: [[0, 118], [20, 92], [40, 68], [48, 76], [54, 92], [68, 92], [74, 82], [82, 80], [104, 104], [134, 124], [170, 134], [206, 140], [236, 158], [262, 176], [300, 184], [336, 188], [364, 200], [392, 216], [420, 222], [560, 222], [568, 234], [574, 268], [582, 304], [598, 326], [640, 340]],
    piani: [[50, 72], [418, 562]], piazze: [[424, 562]], mare: [[574, 640]],
    grotte: [[[120, 186, 11], [156, 196, 15], [196, 206, 12]], [[286, 236, 10], [320, 248, 13], [366, 262, 11], [430, 272, 9], [510, 284, 9], [592, 296, 10]]],
    condotto: { x: 58, y: 99 }, bocche: [{ x: 57, y: 72, w: 9, h: 3, vx: 14, vy: -70, spread: 26, portata: 0.24, da: 0 }, { x: 226, y: 140, w: 7, h: 3, vx: 12, vy: -60, spread: 26, portata: 0.28, da: 18 }],
    case: [{ nome: 'FATTORIA', x: 432, w: 32, muro: 15, tetto: 10 }, { nome: 'CHIESA', x: 482, w: 26, muro: 22, tetto: 12, campanile: true }, { nome: 'CASA DEL PORTO', x: 528, w: 24, muro: 14, tetto: 8 }],
    alberi: [[178, 8], [286, 9], [326, 9], [352, 8]],
    regole: { attesa: 25, eruzione: 75, quiete: 15, scavo: 1700, terra: 260, cariche: 3, acqua: 0 } },

  { nome: 'ZAFFERANA 1992', cielo: 'giorno', consiglio: ['LA LAVA CORRE IN UN TUNNEL E NON SI FREDDA.', 'NEL 1992 LO FECERO SALTARE CON L\'ESPLOSIVO'],
    profilo: [[0, 100], [20, 76], [36, 56], [44, 64], [50, 82], [64, 82], [70, 72], [78, 70], [98, 92], [124, 116], [150, 138], [168, 152], [180, 158], [192, 142], [214, 132], [250, 128], [290, 134], [330, 144], [368, 158], [396, 180], [410, 204], [420, 210], [450, 218], [470, 224], [562, 224], [570, 238], [576, 270], [584, 304], [600, 326], [640, 340]],
    piani: [[46, 68], [468, 564]], piazze: [[470, 564]], mare: [[576, 640]],
    // il tunnel di lava, che sbuca sopra il paese, e sotto la valle che lo puo' ingoiare
    grotte: [[[176, 160, 9], [210, 170, 9], [260, 178, 9], [320, 188, 9], [370, 197, 9], [410, 204, 9]], [[216, 246, 14], [250, 262, 26], [300, 272, 30], [350, 276, 26], [384, 284, 16]]],
    condotto: { x: 54, y: 89 }, bocche: [{ x: 53, y: 62, w: 9, h: 3, vx: 14, vy: -70, spread: 26, portata: 0.3, da: 0 }],
    case: [{ nome: 'CASA ALTA', x: 478, w: 24, muro: 16, tetto: 9 }, { nome: 'CHIESA MADRE', x: 510, w: 26, muro: 22, tetto: 12, campanile: true }, { nome: 'CASA BIANCA', x: 542, w: 20, muro: 14, tetto: 8 }],
    alberi: [[222, 9], [254, 10], [300, 9], [344, 9], [440, 8]],
    regole: { attesa: 30, eruzione: 90, quiete: 15, scavo: 900, terra: 400, cariche: 5, acqua: 1500 } },
];

/** @param {any} L */
function crea(L) {
  /** quota del suolo alla colonna x @param {number} x */
  const suolo = (x) => {
    const P = L.profilo; let i = 1; while (i < P.length - 1 && P[i][0] < x) i++;
    const [x0, y0] = P[i - 1], [x1, y1] = P[i], u = (x - x0) / (x1 - x0), liscio = L.piani.some((/** @type {number[]} */ [a, b]) => x >= a && x <= b);
    return Math.round(y0 + (y1 - y0) * u + (liscio ? 0 : 1.6 * Math.sin(x * 0.31) + 1.2 * Math.sin(x * 0.13 + 2)));
  };
  /** dentro una grotta @param {number} x @param {number} y */
  const vuoto = (x, y) => {
    for (const nodi of L.grotte) for (let i = 1; i < nodi.length; i++) {
      const [ax, ay, ar] = nodi[i - 1], [bx, by, br] = nodi[i], dx = bx - ax, dy = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      if (Math.hypot(x - ax - dx * u, y - ay - dy * u) < ar + (br - ar) * u + 1.5 * Math.sin(x * 0.23 + y * 0.4) + Math.sin(x * 0.51)) return true;
    }
    return false;
  };
  const C = L.condotto, incondotto = (/** @type {number} */ x, /** @type {number} */ y) => x >= C.x && x < C.x + 7 && y >= C.y - 7;
  return { ...L, suolo, vuoto, roccia: (/** @type {number} */ x, /** @type {number} */ y) => y >= suolo(x) && !vuoto(x, y) && !incondotto(x, y),
    /** qui il magma non si raffredda: condotto, cratere, bocche */
    calda: (/** @type {number} */ x, /** @type {number} */ y) => (x >= C.x - 1 && x < C.x + 8 && y >= C.y - 8) || L.bocche.some((/** @type {any} */ b) => (x - b.x - b.w / 2) ** 2 + (y - b.y - 12) ** 2 < (b.da ? 14 : 24) ** 2),
    piazza: (/** @type {number} */ x) => L.piazze.some((/** @type {number[]} */ [a, b]) => x >= a && x < b),
    case: L.case.map((/** @type {any} */ c) => (c.ponte ? { ...c, y: c.ponte + 5, alto: 5 } : { ...c, y: suolo(c.x + c.w / 2), alto: c.campanile ? 56 : c.muro + c.tetto })),
    alberi: L.alberi.map((/** @type {number[]} */ [x, r]) => ({ x, r, y: suolo(x) })) };
}
export const LIVELLI = LIVELLI_GREZZI.map(crea);
