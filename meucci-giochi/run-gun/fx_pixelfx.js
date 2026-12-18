// @ts-check
/**
 * Effetti di pixelfx dentro Run & Gun (giro 2 della grafica).
 *
 * pixelfx disegna ogni effetto in un suo piccolo fotogramma (`createFrame`): due piani da 32 bit, il colore
 * (ABGR con alfa) e la luce (additiva). Qui ogni effetto vivo ha il suo fotogramma, grande quanto l'effetto
 * (`meta.size`), con l'origine dell'effetto (`meta.origin`) messa nel punto del mondo dove nasce. A ogni disegno:
 *  - i pixel di colore vanno nello strato fx del motore in `blend: 'alpha'`, NON illuminati (come le piume: dal
 *    G-buffer uscirebbero color fango);
 *  - quelli di luce in `blend: 'add'`;
 *  - le file di pixel uguali diventano un solo rettangolo, così un effetto costa poche decine di chiamate.
 * Regole:
 *  - al massimo `max` effetti insieme (12): il più vecchio lascia il posto;
 *  - il seme viene dal chiamante (hash del tick), mai dal caso del gioco: la demo resta identica;
 *  - gli effetti avanzano nel passo fisso del gioco (`update(STEP)`), non nel disegno.
 * La libreria è in `vendor/pixelfx/` (MIT, vedi NOTICE.md), copiata senza modifiche.
 */
import { createFrame, clearFrame, createFx } from './vendor/pixelfx/core/index.js';
import * as muzzlePistol from './vendor/pixelfx/fx/projectiles/muzzle-pistol.js';
import * as hitSpark from './vendor/pixelfx/fx/impacts/hit-spark.js';
import * as splash from './vendor/pixelfx/fx/water/splash.js';
import * as collectBurst from './vendor/pixelfx/fx/pickups/collect-burst.js';
import * as heartLost from './vendor/pixelfx/fx/ui/heart-lost.js';
import * as blaster from './fx_blaster.js';

export const FX = { muzzlePistol, blaster, hitSpark, splash, collectBurst, heartLost };

/** ABGR (pixelfx) → 0xRRGGBB (motore) */
const rgbOf = (/** @type {number} */ c) => ((c & 255) << 16) | (c & 0xff00) | ((c >>> 16) & 255);

/**
 * Rifà le file di pixel di un effetto: [x, y, n, colore, alfa] per il colore, poi [x, y, n, luce, 1] per la luce.
 * La luce si arrotonda a passi di 8 per canale (a occhio identica): i bagliori sfumati fanno file molto più lunghe.
 * @param {any} e
 */
function bake(e) {
  const f = e.f, W = f.w, C = f.color, L = f.light, R = e.runs;
  clearFrame(f); e.fx.draw(f);
  let n = 0;
  for (let y = 0; y < f.h; y++) {
    for (let x = 0; x < W;) {
      const c = C[y * W + x];
      if (!(c >>> 24)) { x++; continue; }
      let k = 1; while (x + k < W && C[y * W + x + k] === c) k++;
      R[n++] = x; R[n++] = y; R[n++] = k; R[n++] = rgbOf(c); R[n++] = (c >>> 24) / 255;
      x += k;
    }
  }
  e.nc = n;
  for (let y = 0; y < f.h; y++) {
    for (let x = 0; x < W;) {
      const l = L[y * W + x] & 0xf8f8f8;
      if (!l) { x++; continue; }
      let k = 1; while (x + k < W && (L[y * W + x + k] & 0xf8f8f8) === l) k++;
      R[n++] = x; R[n++] = y; R[n++] = k; R[n++] = rgbOf(l); R[n++] = 1;
      x += k;
    }
  }
  e.n = n;
}

/**
 * @param {{ max?: number }} [o]
 */
export function createPixelFx(o = {}) {
  const max = o.max ?? 12;
  /** @type {{ fx: any, f: any, x: number, y: number, ox: number, oy: number, alpha: number, fr: number, runs: number[], n: number, nc: number }[]} */
  const live = [];
  return {
    get count() { return live.length; },
    /**
     * Fa nascere un effetto con la sua origine in (x, y) del mondo (o dello schermo, per gli effetti dell'interfaccia).
     * @param {any} mod modulo dell'effetto (FX.*) @param {number} x @param {number} y
     * @param {Record<string, any>} [opts] opzioni dell'effetto (palette, flip, seed, height…) @param {number} [alpha]
     */
    spawn(mod, x, y, opts = {}, alpha = 1) {
      if (max <= 0) return;
      if (live.length >= max) live.shift();
      const [w, h] = mod.meta.size, [ox, oy] = mod.meta.origin;
      const f = createFrame(w, h);
      live.push({ fx: createFx(mod, { ...opts, x: ox, y: oy }), f, x: Math.round(x), y: Math.round(y), ox, oy, alpha, fr: -1, runs: [], n: 0, nc: 0 });
    },
    /** @param {number} dt */
    update(dt) {
      for (let i = live.length - 1; i >= 0; i--) { live[i].fx.update(dt); if (live[i].fx.done()) live.splice(i, 1); }
    },
    clear() { live.length = 0; },
    /**
     * Disegna tutti gli effetti nello strato fx (`r.fx` nel mondo, `ui` nell'interfaccia).
     * @param {any} layer @param {{ ui?: boolean }} [o]
     */
    draw(layer, o = {}) {
      for (const e of live) {
        // pixelfx anima a 30 fotogrammi al secondo: il fotogramma si rifà solo quando ne scatta uno nuovo, e le sue
        // file di pixel restano in cache (il disegno di pixelfx, nuvole di fumo e bagliori, è la parte che costa)
        const fr = Math.floor(e.fx.t * 30);
        if (fr !== e.fr) { e.fr = fr; bake(e); }
        if (!o.ui) layer.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
        const X = e.x - e.ox, Y = e.y - e.oy, R = e.runs;
        for (let i = 0; i < e.nc; i += 5) layer.rect(X + R[i], Y + R[i + 1], R[i + 2], 1, R[i + 3], R[i + 4] * e.alpha);
        if (o.ui || e.nc === e.n) continue;             // l'interfaccia non ha la luce additiva: basta il colore
        layer.style({ blend: 'add', lit: false, gain: 1, z: 0 });
        for (let i = e.nc; i < e.n; i += 5) layer.rect(X + R[i], Y + R[i + 1], R[i + 2], 1, R[i + 3], e.alpha);
      }
    },
  };
}
