// @ts-check
// La vampa del blaster: `projectiles/muzzle-pistol` di pixelfx (vendor/pixelfx, MIT) senza fumo e senza bossolo,
// che su un'arma al plasma non hanno senso. Restano il lampo a punte con il nucleo bianco, le scintille, le braci e
// la luce. Le ricette del lampo e delle scintille vengono da Sprite Fusion
// (https://www.spritefusion.com/pixel-art-vfx/muzzle-flash), MIT License, Copyright (c) 2026 Hugo Duprez.
import { Particles, P, Rng, rng, fit, WHITE } from './vendor/pixelfx/core/index.js';
import { flashShape, flash } from './vendor/pixelfx/fx/projectiles/_lib.js';

export const meta = {
  name: 'Blaster shot',
  desc: 'Muzzle-pistol without smoke and casing: a spiky white-cored flash, sparks and embers, a pop of light.',
  size: [96, 72],
  origin: [44, 66],
  duration: 0.5,
  loop: false,
  fps: 30,
  options: {
    palette: ['#0a1a2a', '#103a5a', '#1a6a9a', '#2a9ad0', '#45c0f0', '#86e0ff', '#c8f4ff', '#e8fcff', '#ffffff'],
    height: 26,
    seed: 3,
  },
};

const F1 = 1 / 30;

/** @param {any} o */
export function create(o) {
  const F = fit(o.palette, 9), MY = -o.height, R = new Rng(o.seed);
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [F[7], F[6], F[4], F[3]] });
  const shapeSeed = R.int(0, 1e6), tilt = R.range(-0.05, 0.05);
  for (let i = 0; i < 6; i++) {
    const a = R.range(-0.3, 0.3), sp = R.range(180, 400);
    ps.spawn(P.SPARK, 3, MY, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.06, 0.16));
  }
  for (let i = 0; i < 5; i++) {
    const a = R.range(-0.35, 0.25), sp = R.range(60, 160);
    ps.spawn(P.EMBER, 3, MY, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.25, 0.45), F[5]);
  }
  let t = 0;
  return {
    update(/** @type {number} */ dt) { t += dt; ps.update(dt); },
    draw(/** @type {any} */ p) {
      const pop = Math.exp(-(t + 0.008) / 0.035);
      if (t < 2 * F1) {
        const f = t < F1 ? 1 : 2, L = flashShape(rng(shapeSeed), f, { size: 1.15, spike: [15, 22], diag: [7, 12], cross: [4.5, 8], back: [3, 5.5] });
        flash(p, 0, MY, tilt, L, f === 1 ? [WHITE, F[7], F[6], F[3]] : [F[7], F[6], F[4], F[2]], f + o.seed);
      }
      ps.draw(p);
      p.glow(4, MY, 30, F[4], 0.85 * pop);
      p.glow(2, MY, 8, WHITE, 0.5 * pop);
    },
  };
}
