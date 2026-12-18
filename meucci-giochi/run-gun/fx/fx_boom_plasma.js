// @ts-check
// Compact plasma/energy explosion (112x96, 0.9s) for drones, searchers, and Il Trasformatore core/isolators.
// Adapted from Sprite Fusion's open-source energy (https://www.spritefusion.com/pixel-art-vfx/energy),
// MIT License, Copyright (c) 2026 Hugo Duprez, and pixelfx explosions/plasma-explosion (MIT).
// Uses cyan-blue + warm-gold/cyan biome-safe accent by default (pass violet accent only in night levels if desired).
import { Particles, Lights, P, Rng, rng, fit, band, bolt, forks, flare, clamp, smooth, ease, noise, TAU, WHITE } from '../vendor/pixelfx/core/index.js';

export const meta = {
  name: 'Plasma explosion (compact)',
  desc: 'Crisp 0.9s energy blast for drones and electric bosses: white flash, hollowing plasma shell, tilted shock ring and crackling arcs.',
  tags: ['explosion', 'plasma', 'energy', 'electric', 'drone', 'one-shot'],
  size: [112, 96],
  origin: [56, 48],
  duration: 0.9,
  loop: false,
  fps: 30,
  hasBack: true,
  options: {
    palette: ['#081028', '#142668', '#224eb8', '#3c8ce8', '#78ceff', '#c8f2ff', '#ffffff'],
    accent: ['#0a2636', '#185c7a', '#2ca4cc', '#7ce6ff', '#e4fcff'],
    size: 1,
    seed: 7,
  },
};

const BALL = 0.34;

/** @param {number} t @param {number} s */
function shellR(t, s) {
  return (4 + 18 * ease.outCubic(clamp(t / BALL))) * s;
}

/** @param {any} p @param {number[][]} path @param {number[]} C @param {number[]} V @param {number} k */
function drawArc(p, path, C, V, k) {
  if (k <= 0.05) return;
  for (let i = 1; i < path.length; i++) {
    const [ax, ay] = path[i - 1], [bx, by] = path[i];
    p.glowLine(ax, ay, bx, by, 4, V[2], 0.16 * k);
    p.line(ax + 1, ay, bx + 1, by, C[4], k * 0.78);
    p.line(ax, ay, bx, by, i < path.length * 0.6 ? WHITE : C[5], Math.min(1, k * 1.3));
  }
}

/** @param {any} p @param {number} t @param {number[]} C @param {number[]} V @param {number} s @param {boolean} back */
function drawTilted(p, t, C, V, s, back) {
  const u = (t - 0.02) / 0.36;
  if (u <= 0 || u >= 1) return;
  band(p, 0, 2, (8 + 38 * ease.outCubic(u)) * s, 0.28, Math.max(1, 3 * (1 - u)), 1.1 - u, [V[1], V[2], C[4], C[5]], (g) => (Math.sin(g) < 0) === back, u < 0.18);
}

/** @param {any} o */
export function create(o) {
  const C = fit(o.palette, 7);
  const V = fit(o.accent, 5);
  const S = clamp(o.size ?? 1, 0.55, 1.2);
  const R = new Rng(o.seed);
  const ps = new Particles({ rng: R, ground: () => 999, sparks: [C[6], C[5], C[4], V[3]] });
  const lights = new Lights();

  lights.add(0, 0, 44 * S, C[4], 0.85, 0.42);
  lights.add(0, 0, 22 * S, WHITE, 0.85, 0.08);
  lights.add(0, 0, 34 * S, V[2], 0.45, 0.65);

  for (let i = 0; i < Math.round(24 * S); i++) {
    const a = R.range(0, TAU), sp = R.range(80, 220) * S;
    ps.spawn(P.MOTE, Math.cos(a) * 3, Math.sin(a) * 3, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.14, 0.30), R.pick([C[6], C[5], C[4], V[3]]), R.range(0.7, 1.1));
  }
  for (let i = 0; i < Math.round(14 * S); i++) {
    const a = R.range(0, TAU), sp = R.range(24, 82) * S;
    ps.spawn(P.FLAKE, Math.cos(a) * 6, Math.sin(a) * 6, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.35, 0.72), R.pick([C[5], V[3], V[4]]), R.range(0.6, 1.4));
  }

  const D = meta.duration;
  let t = 0;

  return {
    update(/** @type {number} */ dt) {
      t += dt;
      if (t > 0.08 && t < 0.55 && R.chance(24 * dt)) {
        const a = R.range(0, TAU), r = shellR(Math.min(t, BALL), S);
        ps.spawn(P.STAR, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * R.range(8, 28), Math.sin(a) * R.range(8, 28), R.range(0.18, 0.32), R.chance(0.5) ? C[5] : V[4], R.range(0.6, 1.5));
      }
      ps.update(dt);
      lights.update(dt);
      const L = ps.list;
      for (let i = L.length - 1; i >= 0; i--) {
        const q = L[i];
        if (q.x < -52 || q.x > 52 || q.y < -44 || q.y > 44 || t > D - 0.04) L.splice(i, 1);
      }
    },
    drawBack(/** @type {any} */ p) {
      if (t >= D) return;
      drawTilted(p, t, C, V, S, true);
    },
    draw(/** @type {any} */ p) {
      if (t >= D) return;
      if (t < BALL) {
        const u = t / BALL, r = shellR(t, S), hollow = smooth(0.32, 1, u), boil = Math.floor(t * 20);
        p.shade(-r - 2, -r - 2, r + 2, r + 2, (/** @type {number} */ x, /** @type {number} */ y, /** @type {any} */ out) => {
          const d = Math.hypot(x, y), a = Math.atan2(y, x), edge = r * (1 + 0.1 * noise(a * 3 + boil * 0.7, 3));
          if (d > edge) return;
          const v = d / edge;
          if (v < hollow * 0.92) return;
          const n = noise(a * 4 + d * 0.25 + boil * 0.5, 5), w = v + n * 0.14;
          const fil = Math.abs(Math.sin(a * 5 + d * 0.32 - t * 14 + n * 2.5)) < 0.11;
          out.k = 0.24 * (1 - u);
          if (v > 0.9) return V[2];
          if (fil && v > 0.3) return u < 0.5 ? WHITE : C[5];
          return w < 0.32 - u * 0.25 ? WHITE : w < 0.52 ? C[5] : w < 0.72 ? C[4] : w < 0.86 ? (u < 0.5 ? C[3] : V[3]) : V[2];
        });
        p.glow(0, 0, r * 1.5 + 4, C[4], 0.55 * (1 - u));
      }
      if (t < 0.06) p.circle(0, 0, (7 - t * 50) * S, WHITE);
      if (t < 0.18) flare(p, 0, 0, 30 * S * Math.pow(1 - t / 0.18, 1.3), 1 - t / 0.18, C);
      const u1 = t / 0.30;
      if (u1 < 1) {
        const r = (6 + 33 * ease.outCubic(u1)) * S;
        p.ring(0, 0, r, Math.max(1, 2.4 * (1 - u1)), u1 < 0.25 ? WHITE : C[5], 1.1 - u1);
        p.glowRing(0, 0, r, 4, C[4], 0.3 * (1 - u1));
      }
      const left = 1 - smooth(0.10, 0.58, t), strike = Math.floor(t * 18);
      if (left > 0) {
        const r = rng(o.seed, strike, 17), n = 2 + Math.round(3 * left);
        for (let i = 0; i < n; i++) {
          const a = r.range(0, TAU), L = r.range(16, 36) * S * (0.45 + 0.55 * left);
          const path = bolt(r, 0, 0, Math.cos(a) * L, Math.sin(a) * L, { jag: 0.28, depth: 3 });
          drawArc(p, path, C, V, 0.75 * left);
          if (r.chance(0.45)) for (const fk of forks(r, path, { count: 1, len: 10 * S, jag: 0.35 })) drawArc(p, fk, C, V, 0.45 * left);
        }
      }
      drawTilted(p, t, C, V, S, false);
      ps.draw(p);
      lights.draw(p);
    },
  };
}
