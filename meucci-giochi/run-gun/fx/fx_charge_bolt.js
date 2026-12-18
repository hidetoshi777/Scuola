// @ts-check
// Compact electric storm charge-up (96x96, 1.0s) for Il Trasformatore shoulder isolator telegraph & release.
// Adapted from Sprite Fusion's open-source energy charge (https://www.spritefusion.com/pixel-art-vfx/energy),
// MIT License, Copyright (c) 2026 Hugo Duprez, and pixelfx lightning/charge-up (MIT).
import { Particles, Lights, P, Rng, rng, fit, bolt, flare, clamp, ease, TAU, WHITE } from '../vendor/pixelfx/core/index.js';

export const meta = {
  name: 'Storm charge-up (compact)',
  desc: '1.0s electric charge telegraph: spiralling streaks, contracting pulse rings, whipping arcs and sharp release burst.',
  tags: ['lightning', 'electric', 'charge', 'telegraph', 'boss', 'one-shot'],
  size: [96, 96],
  origin: [48, 48],
  duration: 1.0,
  loop: false,
  fps: 30,
  hasBack: true,
  options: {
    palette: ['#0c122e', '#182c78', '#2854c8', '#448ef4', '#78ccff', '#c4eeff', '#eefaff', '#ffffff'],
    sparks: ['#ffffff', '#c8f8ff', '#7ff3ff', '#1ab8e6'],
    charge: 0.76,
    seed: 4,
  },
};

/** @param {any} p @param {number[][]} path @param {number[]} C @param {number} k */
function drawArc(p, path, C, k) {
  if (k <= 0.05) return;
  for (let i = 1; i < path.length; i++) {
    const [ax, ay] = path[i - 1], [bx, by] = path[i];
    p.glowLine(ax, ay, bx, by, 4, C[3], 0.18 * k);
    p.line(ax + 1, ay, bx + 1, by, C[4], 0.75 * k);
    p.line(ax, ay, bx, by, i < path.length * 0.65 ? WHITE : C[5], Math.min(1, 1.2 * k));
  }
}

/** @param {any} o */
export function create(o) {
  const C = fit(o.palette, 8);
  const R = new Rng(o.seed);
  const D = meta.duration;
  const REL = clamp(o.charge ?? 0.76, 0.35, D - 0.18);
  const ps = new Particles({ rng: R, ground: () => 999, sparks: o.sparks });
  const lights = new Lights();

  /** @type {{ x: number, y: number, t: number, seed: number }[]} */
  const arcs = [];
  /** @type {number[]} */
  let beats = [];
  let t = 0;
  let released = false;
  let phase = 0;

  return {
    update(/** @type {number} */ dt) {
      t += dt;
      const k = clamp(t / REL);
      const e = k * k;

      if (t < REL) {
        for (let acc = (38 + 165 * e) * dt; acc > 0; acc--) {
          if (acc < 1 && !R.chance(acc)) break;
          const a = R.range(0, TAU), d = R.range(18, 40) * (1 - 0.3 * k), life = R.range(0.11, 0.19), sp = (d / life) * 0.92;
          ps.spawn(
            P.MOTE,
            Math.cos(a) * d,
            Math.sin(a) * d,
            -Math.cos(a) * sp - Math.sin(a) * sp * 0.38,
            -Math.sin(a) * sp + Math.cos(a) * sp * 0.38,
            life,
            R.pick([C[7], C[6], C[5]]),
            1,
          );
        }
        if (k > 0.18 && R.chance((3 + 18 * e) * dt)) {
          const a = R.range(0, TAU), d = R.range(14, 34);
          arcs.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, t, seed: R.int(0, 1e6) });
        }
        phase += (2.0 + 12 * e) * dt;
        if (phase >= 1) { phase -= 1; beats.push(t); }
      } else if (!released) {
        released = true;
        lights.add(0, 0, 44, C[4], 0.85, 0.22);
        lights.add(0, 0, 20, WHITE, 0.85, 0.06);
        for (let i = 0; i < 26; i++) {
          const a = R.range(0, TAU), sp = R.range(95, 230);
          ps.spawn(P.SPARK, 0, 0, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.08, 0.20), R.pick([C[7], C[6], C[5]]), R.range(0.8, 1.3));
        }
      }

      beats = beats.filter((b) => t - b < 0.18);
      for (let i = arcs.length - 1; i >= 0; i--) if (t - arcs[i].t > 0.065) arcs.splice(i, 1);
      ps.update(dt);
      lights.update(dt);
      const L = ps.list;
      for (let i = L.length - 1; i >= 0; i--) {
        const q = L[i];
        if (q.x < -45 || q.x > 45 || q.y < -45 || q.y > 45 || t > D - 0.03) L.splice(i, 1);
      }
    },
    drawBack(/** @type {any} */ p) {
      if (t >= D) return;
      const k = clamp(t / REL);
      if (t < REL) p.glow(0, 0, 28, C[3], 0.35 * k * k);
      ps.draw(p, 'back');
    },
    draw(/** @type {any} */ p) {
      if (t >= D) return;
      const f = Math.floor(t * 30 + 1e-4);
      if (t < REL) {
        const k = clamp(t / REL), e = k * k;
        const jit = k > 0.8 ? (f % 2 ? 1 : -1) : 0;
        const pr = 0.5 + 0.5 * Math.sin(phase * TAU);
        // Contracting pulse rings
        for (const b of beats) {
          const q = (t - b) / 0.18;
          p.ring(jit, 0, 3 + 18 * (1 - ease.inQuad(q)) * (0.5 + k), 1, q > 0.6 ? C[6] : C[4], 0.4 + 0.6 * q);
        }
        // Inward whipping arcs
        for (const ar of arcs) {
          const ak = 1 - (t - ar.t) / 0.065;
          drawArc(p, bolt(rng(ar.seed), ar.x, ar.y, jit, 0, { jag: 0.32, depth: 3 }), C, ak);
        }
        // Swelling crackling core
        const r = 2 + (4 + 2.5 * pr) * k;
        p.circle(jit, 0, r + 1.2, C[3], 0.75 + 0.25 * k);
        p.circle(jit, 0, r, C[5], 0.9);
        p.circle(jit, 0, r * 0.58, WHITE, 1);
        p.glow(jit, 0, 14 + 20 * e, C[4], 0.35 + 0.55 * e);
      } else {
        // Release burst (REL .. D)
        const u = clamp((t - REL) / (D - REL));
        if (u < 0.35) p.circle(0, 0, 9 * (1 - u / 0.35), WHITE);
        if (u < 0.75) flare(p, 0, 0, 34 * (1 - u / 0.75), 1 - u / 0.75, C);
        if (u < 0.9) {
          const r = 6 + 34 * ease.outCubic(u / 0.9);
          p.ring(0, 0, r, Math.max(1, 2.5 * (1 - u / 0.9)), u < 0.3 ? WHITE : C[5], 1 - u / 0.9);
        }
        if (u < 0.7) {
          const r = rng(o.seed, f, 31);
          for (let i = 0; i < 4; i++) {
            const a = (i / 4) * TAU + r.range(-0.3, 0.3);
            const L = 18 + 22 * (1 - u);
            drawArc(p, bolt(r, 0, 0, Math.cos(a) * L, Math.sin(a) * L, { jag: 0.3, depth: 3 }), C, 1 - u / 0.7);
          }
        }
      }
      ps.draw(p, 'front');
      lights.draw(p);
    },
  };
}
