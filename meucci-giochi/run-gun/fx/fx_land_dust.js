// @ts-check
// Compact dual dust ring (96x40, 0.55s) for heavy player landings, slides, and Il Trasformatore stomps/leaps.
// Adapted from Sprite Fusion's open-source explosion/impact dust rings, MIT License, Copyright (c) 2026 Hugo Duprez,
// and pixelfx impacts/heavy-landing (MIT). Splits far/near halves across drawBack / draw so it wraps around feet!
import { Particles, P, Rng, fit, band, ease, TAU, WHITE, mix } from '../vendor/pixelfx/core/index.js';
import { stone, dustRing } from '../vendor/pixelfx/fx/impacts/_lib.js';

export const meta = {
  name: 'Heavy landing dust (compact)',
  desc: 'Snappy 0.55s dual dust ring and hopping pebbles split behind/in front of feet for hard landings and mech stomps.',
  tags: ['impact', 'landing', 'stomp', 'dust', 'ground', 'one-shot'],
  size: [96, 40],
  origin: [48, 30],
  duration: 0.55,
  loop: false,
  fps: 30,
  hasBack: true,
  options: {
    palette: ['#181c26', '#2a3040', '#444d62', '#68738a', '#929db2', '#bcc6d6', '#e2e8f0'],
    stone: '#4a5268',
    scale: 1,
    seed: 14,
  },
};

/** @param {any} o */
export function create(o) {
  const C = fit(o.palette, 7);
  const st = stone(o.stone);
  const S = Math.max(0.5, Math.min(1.25, o.scale ?? 1));
  const R = new Rng(o.seed);
  const floor = () => 0;
  const D = meta.duration;

  const back = new Particles({ rng: R, ground: floor });
  const front = new Particles({ rng: R, ground: floor });
  const DUST = mix(st.dust, C[5], 0.45);
  const LIT = mix(DUST, WHITE, 0.3);
  const PH = R.range(0, TAU);

  // Two quick outward dust bursts + upward kick at heels (instant pop on impact frame 0)
  for (let i = 0; i < 12; i++) {
    const g = (i / 12) * TAU + R.range(-0.12, 0.12);
    const v = R.range(70, 130) * S;
    const far = Math.sin(g) < 0;
    (far ? back : front).spawn(
      P.DUST,
      Math.cos(g) * 5,
      Math.sin(g) * 0.8 - 1,
      Math.cos(g) * v,
      Math.sin(g) * v * 0.16 - R.range(6, 16),
      R.range(0.24, 0.44),
      R.chance(0.45) ? LIT : DUST,
      R.range(2.2, 3.6) * S,
      i < 8 ? 0 : R.range(0.01, 0.03),
    );
  }
  for (let i = 0; i < 6; i++) {
    const s = R.sign();
    (i % 2 ? front : back).spawn(
      P.DUST,
      s * R.range(2, 7),
      -R.range(1, 3),
      s * R.range(12, 32) * S,
      -R.range(16, 40) * S,
      R.range(0.28, 0.46),
      R.chance(0.5) ? LIT : DUST,
      R.range(2.2, 3.6) * S,
      R.range(0.01, 0.06),
    );
  }
  // Hopping pebbles / grit
  for (let i = 0; i < 10; i++) {
    const s = R.sign(), a = -Math.PI / 2 + s * R.range(0.35, 1.25), v = R.range(45, 125) * S;
    front.spawn(P.GRIT, s * R.range(2, 6), -1, Math.cos(a) * v, Math.sin(a) * v, R.range(0.24, 0.46), R.pick([st.light, st.body, st.lip]), R.chance(0.25) ? 2 : 1);
  }

  let t = 0;

  /** @param {any} p @param {boolean} far */
  const drawRings = (p, far) => {
    const specs = [
      [0.0, 0.28, 30 * S, 3.2 * S, 0.72, 1],
      [0.08, 0.42, 22 * S, 4.2 * S, 0.68, 0],
    ];
    for (const [t0, dur, r1, w, k0, edge] of specs) {
      const g = (t - t0) / dur;
      if (g < 0 || g >= 1) continue;
      const r = 7 + r1 * ease.outCubic(g);
      dustRing(p, 0, 0, r, w * (1 + g * 0.7), k0 * Math.pow(1 - g, 1.25) * Math.min(1, 0.45 + g / 0.08), DUST, {
        sy: 0.2,
        ph: PH + t0 * 10,
        brk: g * 0.85,
        half: far ? -1 : 1,
        maxY: 8,
      });
      if (edge && g < 0.7) {
        band(p, 0, 0.5, r + 1.5, 0.2, Math.max(1, 2 * (1 - g)), 1.05 - g / 0.7, [st.body, st.light, LIT, WHITE], (a) => (Math.sin(a) < 0) === far);
      }
    }
  };

  return {
    update(/** @type {number} */ dt) {
      t += dt;
      back.update(dt);
      front.update(dt);
      for (const ps of [back, front]) {
        const L = ps.list;
        for (let i = L.length - 1; i >= 0; i--) {
          const q = L[i];
          if (q.x < -45 || q.x > 45 || q.y < -28 || q.y > 8 || t > D - 0.03) L.splice(i, 1);
        }
      }
    },
    drawBack(/** @type {any} */ p) {
      if (t >= D) return;
      drawRings(p, true);
      back.draw(p);
    },
    draw(/** @type {any} */ p) {
      if (t >= D) return;
      drawRings(p, false);
      front.draw(p);
    },
  };
}
