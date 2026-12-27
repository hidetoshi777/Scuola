// @ts-check
// GLI ALBERI: disegnati a ogni quadro dietro la roccia, cosi' lava e acqua ci passano davanti invece di farci una diga.
// Il vento piega la chioma a px interi; la lava ai piedi li accende, bruciano per qualche secondo e resta il tronco nero.
import { hash2, hexToLinear } from './engine/pixelcore.js';

/** @param {{ x: number, y: number, r: number }[]} lista @param {{ z: number, tronco: number[], chioma: number[], brace: number[], frutti: number }} o */
export function creaAlberi(lista, o) {
  const tutti = lista.map((a, n) => {
    /** ciuffi, dal fondo della chioma alla cima: [dx, dy, larghezza, altezza, tono, quando brucia 0..1] @type {number[][]} */ const ciuffi = [], cy = -a.r - 7;
    for (let y = -a.r; y <= a.r; y += 2) for (let x = -a.r - 3; x <= a.r + 3; x += 3) {
      const d = Math.hypot(x / (a.r + 3), y / a.r) + (hash2(x, y, n + 5) - 0.5) * 0.35; if (d > 0.95) continue;
      const luce = (-x * 0.5 - y) / a.r + (hash2(x >> 2, y >> 1, n + 9) - 0.5) * 1.1;
      ciuffi.push([x, cy + y, hash2(x, y, n) > 0.5 ? 4 : 3, 2, luce > 0.75 ? 3 : luce > 0.05 ? 2 : luce > -0.7 ? 1 : 0, Math.min(1, 0.55 * (y + a.r) / (2 * a.r) + 0.45 * hash2(x, y, n + 2))]);
    }
    const frutti = [0, 1, 2, 3].map((i) => [Math.round((hash2(i, 1, n) - 0.5) * a.r * 1.5), cy + Math.round((hash2(i, 2, n) - 0.4) * a.r * 1.1)]);
    return { ...a, ciuffi, frutti, fuoco: -1 };
  });
  return { tutti,
    riparti() { for (const a of tutti) a.fuoco = -1; },
    vivi: () => tutti.filter((a) => a.fuoco < 0).length,
    /** @param {number} dt @param {(x: number, y: number) => boolean} brucia @param {(a: any) => void} fiamma */
    passo(dt, brucia, fiamma) { for (const a of tutti) { if (a.fuoco >= 0) { a.fuoco += dt; if (a.fuoco < 4) fiamma(a); } else for (let d = -5; d <= 5; d += 2) if (brucia(a.x + d, a.y - 2) || brucia(a.x + d, a.y - 9)) { a.fuoco = 0; break; } } },
    /** @param {any} r @param {(x: number, y: number) => number} vento px di piega in cima @param {number} t */
    disegna(r, vento, t) {
      const b = r.batch;
      for (const a of tutti) {
        const arso = a.fuoco < 0 ? 0 : a.fuoco / 3.4, piega = Math.round(vento(a.x, a.y - 20)), alto = a.r + 2;
        b.style({ z: o.z, occ: 0, nx: -0.4, ny: -0.2, emis: 0 });
        b.rect(a.x - 1, a.y - alto, 3, alto + 1, arso > 0.5 ? o.brace[0] : o.tronco[1]); b.rect(a.x - 1, a.y - alto, 1, alto, arso > 0.5 ? o.brace[1] : o.tronco[2]); b.rect(a.x - 2, a.y - 1, 5, 2, arso > 0.5 ? o.brace[0] : o.tronco[0]);
        if (arso > 0.6) { b.rect(a.x - 4, a.y - alto - 3, 1, 4, o.brace[0]); b.rect(a.x - 3, a.y - alto + 1, 2, 1, o.brace[0]); b.rect(a.x + 3, a.y - alto - 5, 1, 6, o.brace[0]); b.rect(a.x, a.y - alto - 6, 1, 6, o.brace[0]); }
        for (const [dx, dy, w, h, tono, quando] of a.ciuffi) {
          if (arso > quando + 0.18) continue; const acceso = arso > quando, q = Math.round(piega * Math.min(1, (-dy - 6) / (a.r * 2)));
          if (acceso) b.style({ z: o.z - 0.002, occ: 0, emis: 150, nx: 0, ny: 0 }); else b.style({ z: o.z - 0.001, occ: 0, emis: 0, nx: dx / (a.r + 4) * 0.8, ny: Math.max(-0.9, (dy + a.r + 7) / a.r * 0.8) });
          b.rect(a.x + dx + q, a.y + dy, w, h, acceso ? o.brace[3 + ((Math.floor(t * 10) + dx) & 1)] : o.chioma[tono]);
        }
        if (arso === 0) { b.style({ z: o.z - 0.003, occ: 0, emis: 0, nx: 0, ny: -0.4 }); for (const [dx, dy] of a.frutti) b.rect(a.x + dx + piega, a.y + dy, 2, 2, o.frutti); }
        else if (arso < 1.1) r.addLight({ x: a.x, y: a.y - a.r - 6, color: hexToLinear(0xff8030), radius: 46, intensity: 0.7, kind: 'point' });
      }
    } };
}
