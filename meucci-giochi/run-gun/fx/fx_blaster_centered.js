// @ts-check
// Compact 8-way angle-safe muzzle flash for Run & Gun (blaster & plasma spread).
// Adapted from Sprite Fusion's open-source muzzle-flash (https://www.spritefusion.com/pixel-art-vfx/muzzle-flash),
// MIT License, Copyright (c) 2026 Hugo Duprez, and pixelfx projectiles/muzzle-pistol (MIT).
// Centered origin [32, 32] with height = 0 lets Painter.place(x, y, flip, angle) rotate cleanly across all 8 aim directions.
import { Particles, P, Rng, rng, fit, WHITE } from '../vendor/pixelfx/core/index.js';
import { flashShape, flash } from '../vendor/pixelfx/fx/projectiles/_lib.js';

export const meta = {
  name: 'Blaster centered (8-way)',
  desc: 'Compact centered-origin muzzle flash supporting all 8 aim angles for plasma blaster and spread-gun.',
  tags: ['projectile', 'muzzle', 'blaster', 'spread', '8-way', 'one-shot'],
  size: [64, 64],
  origin: [32, 32],
  duration: 0.36,
  loop: false,
  fps: 30,
  hasBack: false,
  options: {
    palette: ['#0a1a2a', '#103a5a', '#1a6a9a', '#2a9ad0', '#45c0f0', '#86e0ff', '#c8f4ff', '#e8fcff', '#ffffff'],
    mode: 'blaster', // 'blaster' | 'spread'
    height: 0,
    seed: 3,
  },
};

const F1 = 1 / 30;

/** @param {any} o */
export function create(o) {
  const F = fit(o.palette, 9);
  const spread = o.mode === 'spread';
  const R = new Rng(o.seed);
  // No local ground plane so rotated flashes (up / diagonal / down) don't bounce sparks off a tilted floor
  const ps = new Particles({ rng: R, ground: () => 999, sparks: [F[7], F[6], F[4], F[3]] });
  const shapeSeed = R.int(0, 1e6);
  const tilt = R.range(-0.06, 0.06);

  const nSparks = spread ? 9 : 5;
  const cone = spread ? 0.52 : 0.28;
  for (let i = 0; i < nSparks; i++) {
    const a = R.range(-cone, cone);
    const sp = R.range(spread ? 110 : 120, spread ? 250 : 240);
    ps.spawn(P.SPARK, 2, 0, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.05, 0.14));
  }
  const nEmbers = spread ? 7 : 4;
  for (let i = 0; i < nEmbers; i++) {
    const a = R.range(-cone * 1.15, cone * 1.15);
    const sp = R.range(38, spread ? 130 : 105);
    ps.spawn(P.EMBER, 2, 0, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.14, 0.30), F[5]);
  }

  let t = 0;
  return {
    update(/** @type {number} */ dt) {
      t += dt;
      ps.update(dt);
      // Hard-cull particles near canvas edge so rotated effects never clip
      const L = ps.list;
      for (let i = L.length - 1; i >= 0; i--) {
        const q = L[i];
        if (Math.abs(q.x) > 29 || Math.abs(q.y) > 29) L.splice(i, 1);
      }
    },
    draw(/** @type {any} */ p) {
      if (t >= meta.duration) return;
      const pop = Math.exp(-(t + 0.006) / (spread ? 0.042 : 0.032));
      if (t < 2 * F1) {
        const f = t < F1 ? 1 : 2;
        const L = flashShape(rng(shapeSeed), f, spread
          ? { size: 1.05, spike: [13, 18], diag: [9, 13], cross: [6, 9], back: [2.5, 4] }
          : { size: 0.92, spike: [11, 16], diag: [5, 9], cross: [3.5, 6], back: [2, 4] });
        flash(p, 0, 0, tilt, L, f === 1 ? [WHITE, F[7], F[6], F[3]] : [F[7], F[6], F[4], F[2]], f + o.seed);
      }
      // Spread-gun secondary wide plasma fan on frames 1-3
      if (spread && t < 3 * F1) {
        const k = 1 - t / (3 * F1);
        for (const a of [-0.38, 0.38]) {
          p.line(2, 0, 2 + Math.cos(a) * (12 * k + 4), Math.sin(a) * (12 * k + 4), F[6], k);
        }
      }
      ps.draw(p);
      if (pop > 0.03) {
        p.glow(3, 0, spread ? 22 : 18, F[4], (spread ? 0.8 : 0.68) * pop);
        p.glow(2, 0, spread ? 9 : 6, WHITE, 0.45 * pop);
      }
    },
  };
}
