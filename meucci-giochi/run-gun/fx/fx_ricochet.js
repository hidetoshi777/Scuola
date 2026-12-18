// @ts-check
// Compact armor/wall ricochet sparks (72x56, 0.45s) for boss armored hull deflects and glancing wall hits.
// Adapted from Sprite Fusion's open-source impact (https://www.spritefusion.com/pixel-art-vfx/impact),
// MIT License, Copyright (c) 2026 Hugo Duprez, and pixelfx impacts/ricochet (MIT).
import { Particles, Lights, P, Rng, fit, WHITE } from '../vendor/pixelfx/core/index.js';
import { stone, spikes, star } from '../vendor/pixelfx/fx/impacts/_lib.js';

export const meta = {
  name: 'Armor ricochet (compact)',
  desc: 'Crisp 0.45s glancing star, skipping tracer streak and metallic spark spray for armored boss hits.',
  tags: ['impact', 'ricochet', 'armor', 'sparks', 'directional', 'one-shot'],
  size: [72, 56],
  origin: [20, 40],
  duration: 0.45,
  loop: false,
  fps: 30,
  hasBack: false,
  options: {
    palette: ['#2a1008', '#8a2810', '#d45418', '#ff8c28', '#ffd058', '#fff0a4', '#ffffff'],
    stone: '#4a5268',
    seed: 8,
  },
};

const OUT = -0.34;
const SPEED = 340;

/** @param {any} p @param {number} hx @param {number} hy @param {number} a @param {number} L @param {number[]} C @param {number} k */
function tracer(p, hx, hy, a, L, C, k = 1) {
  const c = Math.cos(a), s = Math.sin(a);
  for (let d = 0; d <= L; d += 0.5) {
    const u = d / L;
    p.dot(hx - c * d, hy - s * d, u < 0.16 ? WHITE : u < 0.48 ? C[5] : u < 0.78 ? C[4] : C[2], u < 0.45 ? 1 : k * (1.2 - u));
  }
  p.glow(hx, hy, 6, C[4], 0.55 * k);
}

/** @param {any} o */
export function create(o) {
  const C = fit(o.palette, 7);
  const st = stone(o.stone);
  const R = new Rng(o.seed);
  const ps = new Particles({ rng: R, ground: () => 12, sparks: [C[6], C[5], C[4], C[2]] });
  const lights = new Lights();

  const sp = spikes(R, 7, OUT, { len: [5, 8], w: [1.2, 1.7], fwd: 2.0, back: 0.45 });
  for (const s of sp) {
    if (Math.sin(s.a) > 0.25) s.len *= 0.35;
  }

  lights.add(0, -1, 24, C[4], 0.65, 0.18);
  lights.add(0, -1, 10, WHITE, 0.65, 0.05);

  for (let i = 0; i < 12; i++) {
    const low = i < 7;
    const a = OUT + (low ? R.range(-0.28, 0.18) : R.range(-0.85, 0.2));
    const v = R.range(130, 290) * (low ? 1 : 0.72);
    ps.spawn(P.SPARK, R.range(-1, 2), -1, Math.cos(a) * v, Math.sin(a) * v, R.range(0.10, 0.28), WHITE, 1, low ? R.range(0, 0.03) : 0);
  }
  for (let i = 0; i < 4; i++) {
    const a = -Math.PI / 2 + R.range(-0.3, 0.9), v = R.range(45, 110);
    ps.spawn(P.GRIT, R.range(0, 3), -1, Math.cos(a) * v, Math.sin(a) * v, R.range(0.22, 0.38), R.pick([st.light, st.body, st.lip]), 1);
  }

  const D = meta.duration;
  let t = 0;

  return {
    update(/** @type {number} */ dt) {
      t += dt;
      ps.update(dt);
      lights.update(dt);
      const L = ps.list;
      for (let i = L.length - 1; i >= 0; i--) {
        const q = L[i];
        if (q.x < -18 || q.x > 50 || q.y < -38 || q.y > 14 || t > D - 0.03) L.splice(i, 1);
      }
    },
    draw(/** @type {any} */ p) {
      if (t >= D) return;
      if (t < 0.035) star(p, 0, -1, sp, 1, 1, [C[2], C[5], C[4], WHITE], 1, 1.8);
      else if (t < 0.07) star(p, 0, -1, sp, 1.2, 0.55, [C[1], C[4], C[3], C[5]], 1, 1.6);

      if (t < 0.14) {
        const head = 3 + t * SPEED;
        const k = 1 - t / 0.14;
        if (head < 48) tracer(p, Math.cos(OUT) * head, -1 + Math.sin(OUT) * head, OUT, Math.min(head - 1, 14 + t * 90), C, k);
      }

      // Tight metallic deflect ring
      const g = (t - 0.01) / 0.14;
      if (g >= 0 && g < 1) {
        const r = 3 + 9 * (1 - Math.pow(1 - g, 3));
        const c = g < 0.35 ? C[5] : C[4];
        for (let j = 0, n = Math.ceil(r * Math.PI * 1.2); j <= n; j++) {
          const a = -Math.PI + (j / n) * Math.PI;
          p.dot(Math.cos(a) * r, -1 + Math.sin(a) * r, c, 1.05 - g);
        }
      }

      const pop = Math.exp(-t / 0.04);
      if (pop > 0.03) {
        p.glow(0, -1, 16, C[3], 0.7 * pop);
        p.glow(0, -1, 6, WHITE, 0.45 * pop);
      }
      ps.draw(p);
      lights.draw(p);
    },
  };
}
