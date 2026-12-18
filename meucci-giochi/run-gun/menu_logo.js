// @ts-check
/**
 * Il logo di Run & Gun (giro 2 della grafica): «RUN & GUN» in lettere di metallo, cotte UNA volta in un'immagine e
 * disegnate sulla UI come una maschera di un bit per colore (ui.bitmap). Al posto del testo scalato di prima.
 *
 * Come si cuoce:
 *  - forma: le lettere del font grassetto del motore ingrandite 4 volte, inclinate in avanti (corsivo a gradini di
 *    4 righe) e con gli spigoli esterni smussati di un pixel, così non sembrano un testo scalato;
 *  - faccia: metallo cromato, cielo freddo in alto e riflesso caldo del sodio in basso separati da una linea scura
 *    (l'orizzonte del cromo), più chiaro vicino al bordo alto;
 *  - smusso: due pixel lungo il bordo, chiari dove il bordo guarda in alto a sinistra e scuri dall'altra parte;
 *  - contorno scuro di un pixel e ombra portata in basso a destra;
 *  - graffi sottili, due fori di proiettile (alone scuro, bordo strappato chiaro) e gocce di pioggia appese al bordo
 *    alto delle lettere.
 * Vivo: un riflesso bianco passa in diagonale ogni 4,5 s; all'ingresso il logo cade dall'alto, rimbalza e il colpo
 * d'arrivo lascia un lampo bianco. Il caso viene da un hash fisso: il logo è sempre lo stesso.
 */
import { FONT_BOLD, scaleFont, stampText, measure } from './engine/ui/font.js';

const S = 5;                                            // ingrandimento delle lettere disegnate a mano
const SLANT = 4;                                        // una colonna di inclinazione ogni SLANT righe
const PAD = 6;
// le lettere, disegnate a mano a tratti doppi (6 × 7 celle): il font del motore ingrandito veniva sottile e la «&»
// sembrava un «8:». La «&» la fa il font grassetto a 3×, più piccola e in mezzo, come nei loghi da sala giochi
const GLYPH = {
  R: ['#####.', '##..##', '##..##', '#####.', '##.##.', '##..##', '##..##'],
  U: ['##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '.####.'],
  N: ['##..##', '###.##', '######', '##.###', '##..##', '##..##', '##..##'],
  G: ['.#####', '##....', '##....', '##.###', '##..##', '##..##', '.####.'],
};
const WORDS = ['RUN', 'GUN'], AMP_GAP = 40;            // spazio fra le parole, dove sta la «&»
/** hash intero → 0..1 */
const h01 = (/** @type {number} */ a, /** @type {number} */ b) => {
  let x = (a * 374761393 + b * 668265263) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
};
const lerpC = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ t) => {
  const k = Math.max(0, Math.min(1, t));
  const r = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k, bl = (a & 255) + ((b & 255) - (a & 255)) * k;
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(bl);
};
/** un colore da una rampa, a gradini (niente sfumature continue: resta pixel art) */
const ramp = (/** @type {number[]} */ R, /** @type {number} */ t) => R[Math.max(0, Math.min(R.length - 1, Math.round(t * (R.length - 1))))];

// le rampe: cielo freddo del cromo, il caldo del sodio sotto l'orizzonte, i bordi
const SKY = [0x4a5f7a, 0x6f88a6, 0x9ab3cc, 0xc6dbea, 0xeef6fb];
const WARMR = [0x5a2a12, 0x8a4418, 0xc0661c, 0xe89a2e, 0xffd070];
const HORIZON = 0x1a2030, OUTLINE = 0x07080d, HI = 0xffffff, LO = 0x2a1a14, DROP = 0x9fe6ff;

/**
 * @returns {{ w: number, h: number, spans: number[][], masks: Mask[] }}
 *  spans: per riga le coppie [x0, x1) della faccia (per il riflesso) ·
 *  masks: una maschera di un bit per ogni coppia colore/alfa
 */
export function bakeLogo() {
  const cw = 6 * S, gap = S, wordW = 3 * cw + 2 * gap, tw = wordW * 2 + AMP_GAP, th = 7 * S;
  const sl = Math.ceil(th / SLANT);
  const W = tw + sl + PAD * 2 + 4, H = th + PAD * 2 + 4;
  // 1) la maschera delle lettere: ogni cella è un blocco S × S, gli spigoli esterni dei blocchi smussati a triangolo
  //    di 2 px, poi tutto inclinato in avanti (le righe alte spostate a destra)
  const M = new Uint8Array(W * H);
  const put = (/** @type {number} */ x, /** @type {number} */ y) => {
    const xx = x + PAD + Math.floor((th - 1 - y) / SLANT), yy = y + PAD;
    if (xx >= 0 && yy >= 0 && xx < W && yy < H) M[yy * W + xx] = 1;
  };
  WORDS.forEach((word, wi) => {
    [...word].forEach((ch, li) => {
      const g = GLYPH[/** @type {'R'} */ (ch)], ox = wi * (wordW + AMP_GAP) + li * (cw + gap);
      const on = (/** @type {number} */ c, /** @type {number} */ r) => r >= 0 && r < 7 && c >= 0 && c < 6 && g[r][c] === '#';
      for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) {
        if (!on(c, r)) continue;
        const up = on(c, r - 1), dn = on(c, r + 1), lf = on(c - 1, r), rt = on(c + 1, r);
        for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
          // smusso: nell'angolo del blocco dove entrambi i vicini mancano, via un triangolo (i + j < 2)
          if (!up && !lf && i + j < 2) continue;
          if (!up && !rt && (S - 1 - i) + j < 2) continue;
          if (!dn && !lf && i + (S - 1 - j) < 2) continue;
          if (!dn && !rt && (S - 1 - i) + (S - 1 - j) < 2) continue;
          put(ox + c * S + i, r * S + j);
        }
      }
    });
  });
  // la «&»: font grassetto a 3×, centrata fra le parole e un po' più in basso
  const amp = scaleFont(FONT_BOLD, 3), aw = measure('&', amp);
  stampText({ put: (x, y) => put(Math.round(x) + wordW + ((AMP_GAP - aw) >> 1), Math.round(y) + th - 21 - 3) }, '&', 0, 0, { font: amp, color: 1 });
  const at = (/** @type {Uint8Array} */ A, /** @type {number} */ x, /** @type {number} */ y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : A[y * W + x]);
  const M2 = M;
  // 2) distanza dal bordo (fino a 3) per smusso e faccia
  const D = new Int8Array(W * H).fill(-1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (M2[y * W + x]) {
    let d = 0;
    for (; d < 3; d++) {
      let edge = false;
      for (let j = -d - 1; j <= d + 1 && !edge; j++) for (let i = -d - 1; i <= d + 1 && !edge; i++) if (!at(M2, x + i, y + j)) edge = true;
      if (edge) break;
    }
    D[y * W + x] = d;
  }
  // 3) i colori
  const C = new Int32Array(W * H).fill(-1), A = new Float32Array(W * H);
  // il bordo alto di ogni colonna di lettera (per le gocce) e la riga dell'orizzonte
  const top = PAD, hz = PAD + Math.round(th * 0.52);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, d = D[i];
    if (d < 0) {
      // contorno (vicino alla lettera) e ombra portata (+2, +3)
      let near = false;
      for (let j = -1; j <= 1 && !near; j++) for (let k = -1; k <= 1 && !near; k++) if (at(M2, x + k, y + j)) near = true;
      if (near) { C[i] = OUTLINE; A[i] = 1; } else if (at(M2, x - 2, y - 3) || at(M2, x - 3, y - 3) || at(M2, x - 2, y - 2)) { C[i] = OUTLINE; A[i] = 0.55; }
      continue;
    }
    const v = (y - top) / th;
    let c = y < hz ? ramp(SKY, 1 - (v / 0.52) * 0.85) : y === hz ? HORIZON : ramp(WARMR, (v - 0.52) / 0.48 * 0.9 + 0.1);
    if (y === hz + 1) c = WARMR[1];
    if (d < 2) {
      // lo smusso: chiaro dove il bordo guarda in alto a sinistra, scuro in basso a destra
      const lit = !at(M2, x, y - 1 - d) || !at(M2, x - 1 - d, y), shade = !at(M2, x, y + 1 + d) || !at(M2, x + 1 + d, y);
      if (lit && !shade) c = d === 0 ? HI : lerpC(c, HI, 0.55);
      else if (shade && !lit) c = d === 0 ? LO : lerpC(c, LO, 0.5);
    }
    C[i] = c; A[i] = 1;
  }
  // graffi: trattini diagonali chiari sulla faccia
  for (let k = 0; k < 26; k++) {
    let x = Math.floor(h01(k, 11) * W), y = PAD + 2 + Math.floor(h01(k, 12) * (th - 4)); const len = 2 + Math.floor(h01(k, 13) * 4);
    for (let s = 0; s < len; s++, x++, y -= s & 1) { const i = y * W + x; if (D[i] >= 2) C[i] = lerpC(C[i], HI, 0.6); }
  }
  // due fori di proiettile: su una U e sulla G (a un terzo e a tre quarti della scritta)
  for (const [fx, fy] of [[0.27, 0.36], [0.83, 0.64]]) {
    const cx = Math.round(PAD + sl / 2 + tw * fx), cy = Math.round(PAD + th * fy);
    if (!at(M2, cx, cy)) continue;                     // il foro solo dove c'è metallo
    for (let j = -3; j <= 3; j++) for (let k = -3; k <= 3; k++) {
      const x = cx + k, y = cy + j, i = y * W + x, r = Math.hypot(k, j);
      if (x < 0 || y < 0 || x >= W || y >= H || C[i] < 0 || D[i] < 0) continue;
      if (r < 1.3) C[i] = OUTLINE;
      else if (r < 2.2) C[i] = (k + j > 0) ? lerpC(C[i], HI, 0.7) : 0x30343c;
      else if (r < 3.2 && h01(x, y) < 0.5) C[i] = lerpC(C[i], LO, 0.45);
    }
  }
  // gocce di pioggia appese al bordo alto: un pixel chiaro sul bordo e una goccia di due sotto
  for (let x = 0; x < W; x++) for (let y = 1; y < H - 3; y++) {
    const i = y * W + x;
    if (D[i] === 0 && !at(M2, x, y - 1) && at(M2, x, y + 3) && h01(x, 77) < 0.09) {
      C[i] = HI; C[i + W] = DROP; C[i + 2 * W] = lerpC(DROP, 0x3a6a88, 0.5);
    }
  }
  // 4) una maschera per colore (la UI le disegna come un quad ciascuna), le righe della faccia per il riflesso
  const masks = masksOf(C, A, W, H);
  /** @type {number[][]} */ const spans = [];
  for (let y = 0; y < H; y++) {
    /** @type {number[]} */ const sp = [];
    for (let x = 0; x < W;) {
      if (D[y * W + x] < 0) { x++; continue; }
      let n = 1; while (x + n < W && D[y * W + x + n] >= 0) n++;
      sp.push(x, x + n); x += n;
    }
    spans.push(sp);
  }
  return { w: W, h: H, spans, masks };
}

/**
 * Disegna il logo centrato in cx, col bordo alto a y. t = secondi da quando il menu è aperto.
 * @param {any} ui @param {ReturnType<typeof bakeLogo>} L @param {number} cx @param {number} y @param {number} t
 */
export function drawLogo(ui, L, cx, y, t) {
  // ingresso: cade dall'alto in 0,35 s, rimbalza due volte
  const T0 = 0.35;
  let dy = 0;
  if (t < T0) dy = -(1 - (t / T0) ** 2) * (y + L.h);
  else if (t < T0 + 0.18) dy = -Math.sin(((t - T0) / 0.18) * Math.PI) * 6;
  else if (t < T0 + 0.3) dy = -Math.sin(((t - T0 - 0.18) / 0.12) * Math.PI) * 2;
  const X = Math.round(cx - L.w / 2), Y = Math.round(y + dy);
  drawMasks(ui, L, X, Y);
  // il lampo dell'arrivo
  if (t >= T0 && t < T0 + 0.12) {
    const a = 1 - (t - T0) / 0.12;
    for (let j = 0; j < L.h; j++) { const sp = L.spans[j]; for (let k = 0; k < sp.length; k += 2) ui.rect(X + sp[k], Y + j, sp[k + 1] - sp[k], 1, 0xffffff, 0.85 * a); }
  }
  // il riflesso: una banda diagonale che attraversa la faccia ogni 4,5 s (larga 5 px, più una sottile dietro)
  const ph = (t - 1) % 4.5;
  if (t > 1 && ph < 0.9) {
    const s = -L.h + (ph / 0.9) * (L.w + L.h * 2);
    for (let j = 0; j < L.h; j++) {
      const sp = L.spans[j], b0 = s - j * 0.6;
      for (const [o, w, al] of [[0, 5, 0.5], [8, 2, 0.3]]) {
        const a0 = Math.round(b0 + o), a1 = a0 + w;
        for (let k = 0; k < sp.length; k += 2) {
          const x0 = Math.max(a0, sp[k]), x1 = Math.min(a1, sp[k + 1]);
          if (x1 > x0) ui.rect(X + x0, Y + j, x1 - x0, 1, 0xffffff, al);
        }
      }
    }
  }
}

/** @typedef {{ bits: Uint8Array, color: number, alpha: number }} Mask */

/**
 * Un'immagine a colori come maschere di un bit, una per colore (e alfa): la UI del motore disegna solo rettangoli e
 * maschere di un bit, e una maschera è un solo quad. Il logo sono ~50 maschere invece di ~3.000 rettangoli.
 * @param {Int32Array} C colori 0xRRGGBB, -1 = vuoto @param {Float32Array | null} A alfa (null = 1) @param {number} w @param {number} h
 * @returns {Mask[]}
 */
export function masksOf(C, A, w, h) {
  /** @type {Map<string, Mask>} */
  const by = new Map();
  for (let i = 0; i < w * h; i++) {
    if (C[i] < 0) continue;
    const a = A ? A[i] : 1, k = C[i] + '/' + a;
    let m = by.get(k);
    if (!m) by.set(k, (m = { bits: new Uint8Array(w * h), color: C[i], alpha: a }));
    m.bits[i] = 1;
  }
  return [...by.values()];
}

/** @param {any} ui @param {{ w: number, h: number, masks: Mask[] }} img @param {number} x @param {number} y @param {number} [alpha] */
export function drawMasks(ui, img, x, y, alpha = 1) {
  for (const m of img.masks) ui.bitmap(m.bits, img.w, img.h, x, y, m.color, m.alpha * alpha);
}

/**
 * Le miniature dei livelli (assets/anteprime/<voce>.png, 128 × 72, al massimo 24 colori): caricate una volta, nel
 * browser. Fuori dal browser (node-run) non ci sono e il menu ne fa a meno.
 * @type {Map<string, { w: number, h: number, masks: Mask[] } | null | 'carica'>}
 */
const THUMBS = new Map();
/** @param {string} key @returns {{ w: number, h: number, masks: Mask[] } | null} */
export function thumb(key) {
  const t = THUMBS.get(key);
  if (t === 'carica') return null;
  if (t !== undefined) return t;
  if (typeof createImageBitmap !== 'function' || typeof OffscreenCanvas !== 'function') { THUMBS.set(key, null); return null; }
  THUMBS.set(key, 'carica');
  fetch(new URL('./assets/anteprime/' + key + '.png', import.meta.url))
    .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
    .then((b) => createImageBitmap(b))
    .then((bm) => {
      const cv = new OffscreenCanvas(bm.width, bm.height), cx = /** @type {OffscreenCanvasRenderingContext2D} */ (cv.getContext('2d'));
      cx.drawImage(bm, 0, 0);
      const d = cx.getImageData(0, 0, bm.width, bm.height).data, C = new Int32Array(bm.width * bm.height);
      for (let i = 0; i < C.length; i++) C[i] = d[i * 4 + 3] < 128 ? -1 : (d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2];
      THUMBS.set(key, { w: bm.width, h: bm.height, masks: masksOf(C, null, bm.width, bm.height) });
    })
    .catch(() => THUMBS.set(key, null));
  return null;
}
