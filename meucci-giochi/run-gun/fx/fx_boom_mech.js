// @ts-check
// Compact mechanical explosion (112x96, 1.2s) for turrets, barrels, Fuga vehicles/drones, and boss weak points.
// Adapted from Sprite Fusion's open-source explosion (https://www.spritefusion.com/pixel-art-vfx/explosion),
// MIT License, Copyright (c) 2026 Hugo Duprez, and pixelfx explosions/small-explosion (MIT).
import { Particles, Bits, Lights, P, PF, B, Rng, fit, band, clamp, smooth, ease, TAU, WHITE, rgb } from '../vendor/pixelfx/core/index.js';
import { stone, rock, rockShape, SOOT } from '../vendor/pixelfx/fx/impacts/_lib.js';

export const meta = {
  name: 'Mechanical explosion (compact)',
  desc: 'Snappy 1.2s blast for turrets, barrels and boss parts: white hero flash, fire cooling to smoke, sparks, shock ring and tumbling debris.',
  tags: ['explosion', 'fire', 'smoke', 'debris', 'mech', 'one-shot'],
  size: [112, 96],
  origin: [56, 70],
  duration: 1.2,
  loop: false,
  fps: 30,
  hasBack: true,
  options: {
    palette: ['#2a0c08', '#6a1810', '#b82c18', '#e8581c', '#ff8c28', '#ffc43c', '#ffe888', '#ffffff'],
    stone: '#4a5268',
    size: 1,
    seed: 7,
  },
};

/** @param {any} o */
export function create(o) {
  const F = fit(o.palette, 8);
  const S = clamp(o.size ?? 1, 0.55, 1.25);
  const RAD = 12 * S;
  const st = stone(o.stone);
  const R = new Rng(o.seed);
  const floor = () => 0;
  const Y = -RAD * 0.45;
  const ps = new Particles({ rng: R, ground: floor, sparks: [F[7], F[6], F[4], F[3]] });
  const bits = new Bits({ ground: floor });
  const lights = new Lights();

  lights.add(0, Y, RAD * 3.0, F[4], 0.72, 0.48);
  lights.add(0, Y, RAD * 1.4, WHITE, 0.75, 0.08);

  // Core fireballs cooling into dark smoke puffs
  for (let i = 0; i < 4; i++) {
    ps.spawn(P.FIRE, R.range(-2, 2), Y + R.range(-2, 2), R.range(-14, 14), R.range(-30, -8), R.range(0.14, 0.24), 0, R.range(RAD * 0.36, RAD * 0.52));
  }
  for (let i = 0; i < Math.round(14 * S); i++) {
    const a = R.range(0, TAU), d = R.range(0, RAD * 0.45), sp = R.range(24, 110) * S;
    ps.spawn(P.FIRE, Math.cos(a) * d, Y + Math.sin(a) * d, Math.cos(a) * sp, Math.sin(a) * sp * 0.75 - 24, R.range(0.28, 0.58), 0, R.range(RAD * 0.22, RAD * 0.40), 0, R.chance(0.45) ? PF.SMOKES : 0);
  }
  for (let i = 0; i < Math.round(9 * S); i++) {
    const a = R.range(0, TAU), d = R.range(0, RAD * 0.55);
    ps.spawn(P.SMOKE, Math.cos(a) * d, Y + Math.sin(a) * d, Math.cos(a) * 24, -R.range(26, 60), R.range(0.65, 1.05), rgb(72, 68, 82), R.range(4.2, 6.8) * S, R.range(0.04, 0.16));
  }
  // Fast radial sparks + lingering embers
  for (let i = 0; i < Math.round(24 * S); i++) {
    const a = R.range(0, TAU), sp = R.range(70, 210) * S;
    ps.spawn(P.SPARK, 0, Y, Math.cos(a) * sp, Math.sin(a) * sp - 35, R.range(0.12, 0.36));
  }
  for (let i = 0; i < Math.round(12 * S); i++) {
    const a = R.range(0, TAU), sp = R.range(20, 75);
    ps.spawn(P.EMBER, Math.cos(a) * RAD * 0.35, Y + Math.sin(a) * RAD * 0.35, Math.cos(a) * sp, Math.sin(a) * sp - 36, R.range(0.45, 0.95), F[4]);
  }
  // Tumbling metal/stone chunks
  for (let i = 0; i < Math.round(7 * S); i++) {
    bits.add({
      kind: B.CHUNK,
      x: R.range(-4, 4),
      y: Y,
      vx: R.range(-85, 85) * S,
      vy: -R.range(75, 165) * S,
      g: 0.9,
      drag: 0.45,
      bounce: 0.38,
      life: R.range(0.55, 0.95),
      a: R.range(0, TAU),
      va: R.range(-18, 18),
      s: R.chance(0.35) ? 2 : 1,
      pts: rockShape(R, 5),
    });
  }

  const D = meta.duration;
  let t = 0;

  return {
    update(/** @type {number} */ dt) {
      t += dt;
      bits.update(dt);
      ps.update(dt);
      lights.update(dt);
      // Keep everything cleanly inside [112, 96] with origin [56, 70]
      const L = ps.list;
      for (let i = L.length - 1; i >= 0; i--) {
        const q = L[i];
        if (q.x < -52 || q.x > 52 || q.y < -66 || q.y > 22 || t > D - 0.04) L.splice(i, 1);
      }
      const BL = bits.list;
      for (let i = BL.length - 1; i >= 0; i--) {
        const b = BL[i];
        if (b.x < -52 || b.x > 52 || b.y < -66 || b.y > 22 || t > D - 0.04) BL.splice(i, 1);
      }
    },
    drawBack(/** @type {any} */ p) {
      if (t >= D) return;
      // Brief glowing scorch fading cleanly before D
      const sFade = 1 - smooth(D - 0.45, D - 0.08, t);
      if (sFade > 0.01) {
        const rx = 14 * S * Math.min(1, t / 0.06);
        const heat = clamp(1 - t / 0.55);
        for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
          const d = Math.abs(x) / Math.max(1, rx);
          p.dot(x, 0, heat > 0.35 && d < 0.6 ? F[4] : SOOT, sFade * (1 - d * 0.6));
        }
      }
      ps.draw(p, 'back');
      const k = t / 0.32;
      if (k < 1) {
        band(p, 0, 0.5, 42 * S * ease.outCubic(k), 0.18, Math.max(1, 2.6 * (1 - k)), 1.05 - k, [st.body, st.light, F[4], F[6]], (g) => Math.sin(g) < 0);
      }
    },
    draw(/** @type {any} */ p) {
      if (t >= D) return;
      const k = t / 0.32;
      if (k < 1) {
        band(p, 0, 0.5, 42 * S * ease.outCubic(k), 0.18, Math.max(1, 2.6 * (1 - k)), 1.05 - k, [st.body, st.light, F[4], F[6]], (g) => Math.sin(g) >= 0);
      }
      for (const b of bits.list) rock(p, b, st);
      ps.draw(p, 'front');
      // 2-frame white hero flash
      if (t < 0.065) {
        const kf = 1 - t / 0.065;
        const r = RAD * (0.85 + 0.25 * kf);
        p.circle(0, Y, r + 1, F[3]);
        p.circle(0, Y, r, kf > 0.45 ? F[6] : F[5]);
        p.circle(0, Y, r * 0.58, kf > 0.45 ? WHITE : F[6]);
      }
      // Snappy shock ring in air (bounded inside 112x96 with origin [56, 70])
      if (t < 0.24) {
        const u = t / 0.24;
        const r = RAD * 0.4 + RAD * 1.75 * ease.outCubic(u);
        p.ring(0, Y, r, Math.max(1, 2.2 * (1 - u)), u < 0.3 ? WHITE : F[5], 1.05 - u);
      }
      lights.draw(p);
    },
  };
}
