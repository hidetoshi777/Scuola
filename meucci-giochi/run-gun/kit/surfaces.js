// @ts-check
// kit/surfaces.js — Canonical <=16 MAT material registry + composable normal-mapped painters (0 new GLSL).
// Zero-bundler ESM; runs in both Browser and Node.

import { materialId, materialCount, MAT_MAX } from '../engine/gfx/material.js';
import { Z } from '../engine/gfx/depth.js';
import { bakeReflection } from '../engine/gfx/reflect.js';
import {
  Plate,
  skyGradient, cloudField, starField,
  shapeRect, shapePoly,
  formFlat, formPlane, formBevel, formRelief, formRidged, formFacet,
  patternOf, paintSurface,
  quantNormal, castKeyShade,
  bakeRim, bakeOcclusion,
  inkPost, inkRope, inkCoil, frameMember, frameRock,
} from '../engine/paint/index.js';

/**
 * Canonical game-wide LightProps presets (12 total, well under the <= 16 target and MAT_MAX = 32 cap).
 * Invariant: EVERY flat-surface preset (`PLAIN`, `WET_ASPHALT`, `WET_PATCH`, `PUDDLE`, `CANVAS_TRANSL`, `FOLIAGE`)
 * strictly carries `gloss: 0` so `formFlat` never draws hard circular gloss discs under lamps.
 */
export const MAT_SPEC = Object.freeze({
  PLAIN:         Object.freeze({ receive: 1,      gloss: 0,      transl: 0,     reflect: 0,      unlit: false }),
  UNLIT:         Object.freeze({ receive: 1,      gloss: 0,      transl: 0,     reflect: 0,      unlit: true  }),
  WET_ASPHALT:   Object.freeze({ receive: 0.75,   gloss: 0,      transl: 0,     reflect: 0.5625, unlit: false }),
  WET_PATCH:     Object.freeze({ receive: 0.75,   gloss: 0,      transl: 0,     reflect: 0.375,  unlit: false }),
  PUDDLE:        Object.freeze({ receive: 0.4375, gloss: 0,      transl: 0,     reflect: 0.875,  unlit: false }),
  WATER_DOCK:    Object.freeze({ receive: 0.4375, gloss: 0.25,   transl: 0,     reflect: 0.75,   unlit: false }),
  METAL_MATTE:   Object.freeze({ receive: 1.125,  gloss: 0.25,   transl: 0,     reflect: 0.125,  unlit: false }),
  METAL_CHROME:  Object.freeze({ receive: 1.25,   gloss: 0.5625, transl: 0,     reflect: 0.3125, unlit: false }),
  GLASS_DARK:    Object.freeze({ receive: 0.5,    gloss: 0.5,    transl: 0,     reflect: 0.5,    unlit: false }),
  PORCELAIN:     Object.freeze({ receive: 1.125,  gloss: 0.4375, transl: 0,     reflect: 0.1875, unlit: false }),
  CANVAS_TRANSL: Object.freeze({ receive: 1,      gloss: 0,      transl: 0.375, reflect: 0,      unlit: false }),
  FOLIAGE:       Object.freeze({ receive: 1,      gloss: 0,      transl: 0.25,  reflect: 0,      unlit: false }),
});

/** Preset names safe to pair with `formFlat()` (guaranteed `gloss === 0`). */
export const FLAT_SAFE_MATS = Object.freeze(['PLAIN', 'UNLIT', 'WET_ASPHALT', 'WET_PATCH', 'PUDDLE', 'CANVAS_TRANSL', 'FOLIAGE']);

/**
 * Resolve a MAT preset name or LightProps object, enforcing `gloss: 0` when `flat` is true.
 * @param {keyof typeof MAT_SPEC | import('../engine/gfx/material.js').LightProps | undefined} mat
 * @param {boolean} [flat]
 */
export function resolveMatSpec(mat, flat = false) {
  const spec = typeof mat === 'string'
    ? (/** @type {Record<string, any>} */ (MAT_SPEC)[mat] ?? MAT_SPEC.PLAIN)
    : (mat || MAT_SPEC.PLAIN);
  if (flat && spec.gloss && spec.gloss > 0) {
    return { ...spec, gloss: 0 };
  }
  return spec;
}

/**
 * Register all canonical MAT presets into the engine's global material table (idempotent across scenes).
 * Asserts total presets <= 16 and engine table well under MAT_MAX = 32.
 * @returns {Readonly<Record<keyof typeof MAT_SPEC, number>>}
 */
export function registerCanonicalMaterials() {
  const entries = Object.entries(MAT_SPEC);
  if (entries.length > 16) {
    throw new RangeError(`kit/surfaces: canonical MAT_SPEC exceeds 16 presets (${entries.length})`);
  }
  /** @type {Record<string, number>} */
  const ids = {};
  for (const [name, props] of entries) {
    ids[name] = materialId(props);
  }
  if (materialCount() > MAT_MAX) {
    throw new RangeError(`kit/surfaces: engine materialCount ${materialCount()} exceeds MAT_MAX ${MAT_MAX}`);
  }
  return /** @type {Readonly<Record<keyof typeof MAT_SPEC, number>>} */ (Object.freeze(ids));
}

/** Lazily-resolved canonical material IDs (safe to read in any scene; registers <= 12 rows total). */
export const MAT = registerCanonicalMaterials();

/**
 * 1. Dedicated `z: 1.0` sky painter: undulating dithered `skyGradient` + optional `cloudField` + optional `starField`.
 * Eliminates large flat sky slabs (`largestFlat <= 2.5%`).
 * @param {import('../engine/gfx/pixelbuf.js').PixelBuf} pb
 * @param {{
 *   tones: ArrayLike<number>,
 *   seed?: number,
 *   seam?: number,
 *   warp?: number,
 *   curve?: number,
 *   glow?: { x: number, y: number, r: number, ry?: number, steps?: number, toward?: 'bright'|'dark'|'end'|'start' },
 *   clouds?: { top: number, bottom: number, palette: ArrayLike<number>, cover?: number, cell?: number[], light?: number[], belly?: number, soft?: number } | null,
 *   stars?: { colors: ArrayLike<number>, top?: number, bottom?: number, density?: number, bright?: number, emis?: number } | null,
 * }} opts
 */
export function paintSkyLayer(pb, opts) {
  const seed = opts.seed ?? 7;
  const W = pb.w, H = pb.h;
  pb.brush({ z: 1.0, occ: 0, emis: 0, nx: 0, ny: 0, mat: MAT_SPEC.UNLIT });
  skyGradient(pb, 0, 0, W, H, opts.tones, {
    seed,
    seam: opts.seam ?? 6,
    warp: opts.warp ?? 5,
    curve: opts.curve ?? 1,
    glow: opts.glow,
  });

  if (opts.stars && opts.stars.colors && opts.stars.colors.length) {
    const sy0 = opts.stars.top ?? 0;
    const sy1 = opts.stars.bottom ?? Math.round(H * 0.62);
    starField(pb, 0, sy0, W, Math.max(1, sy1 - sy0), opts.stars.colors, {
      seed: seed + 17,
      density: opts.stars.density ?? 16,
      bright: opts.stars.bright ?? 0.08,
      emis: opts.stars.emis ?? 75,
    });
  }

  if (opts.clouds && opts.clouds.palette && opts.clouds.palette.length >= 3) {
    const c = opts.clouds;
    const P = new Plate(W, H);
    cloudField(P, {
      top: c.top,
      bottom: c.bottom,
      cover: c.cover ?? 0.42,
      cell: c.cell ?? [72, 18],
      light: c.light ?? [-1, -0.45],
      belly: c.belly ?? 3,
      soft: c.soft ?? 0.65,
      tones: { shade: 1, body: 2, lit: 3, rim: c.palette.length >= 4 ? 4 : 3 },
      seed: seed + 41,
    });
    P.flush(pb, c.palette);
  }
}

/**
 * 2. Masonry-aligned quay/dock/concrete ground slab: bevelled coping cap + structured `courses` body +
 * subtle `formFacet` stone cuts (replaces noisy Voronoi blotches; achieves > 40% live normals).
 * @param {import('../engine/gfx/pixelbuf.js').PixelBuf} pb
 * @param {{ x: number, y: number, w: number, h: number }} rect
 * @param {{
 *   ramp: number[],
 *   body?: number,
 *   capHeight?: number,
 *   capBody?: number,
 *   courseCell?: number[],
 *   facetCell?: number[],
 *   facetTilt?: number,
 *   wear?: number,
 *   occ?: number,
 *   z?: number,
 *   mat?: keyof typeof MAT_SPEC | import('../engine/gfx/material.js').LightProps,
 *   seed?: number,
 * }} opts
 */
export function paintQuaySlab(pb, rect, opts) {
  const { x, y, w, h } = rect;
  if (w <= 0 || h <= 0) return;
  const seed = opts.seed ?? 11;
  const z = opts.z ?? Z.SURFACE;
  const occ = opts.occ ?? 1;
  const capH = Math.min(h, opts.capHeight ?? 4);
  const body = opts.body ?? 4;
  const light = resolveMatSpec(opts.mat ?? 'PLAIN', false);

  // Main masonry course body with gentle faceted stone normals
  const bodyY = y + capH;
  const bodyH = Math.max(0, h - capH);
  if (bodyH > 0) {
    const sh = shapeRect(x, bodyY, w, bodyH);
    const baseForm = formBevel(sh, { width: 1 });
    const stoneForm = formFacet(baseForm, {
      cell: opts.facetCell ?? [14, 10],
      tilt: opts.facetTilt ?? 0.32,
      shear: 0.12,
      seed,
    });
    paintSurface(pb, sh, stoneForm, {
      ramp: opts.ramp,
      body,
      pattern: patternOf('courses', { cell: opts.courseCell ?? [14, 7], seed }),
      wear: opts.wear ?? 0.28,
      occ,
      seed,
      light,
    }, { z });
  }

  // Bevelled top coping slab (catches key light crisply along walkable edge)
  if (capH > 0) {
    const capShape = shapeRect(x, y, w, capH);
    paintSurface(pb, capShape, formBevel(capShape, { width: Math.max(1, Math.min(2, capH - 1)) }), {
      ramp: opts.ramp,
      body: opts.capBody ?? Math.min(opts.ramp.length - 1, body + 2),
      pattern: patternOf('courses', { cell: [Math.max(8, (opts.courseCell?.[0] ?? 14)), capH], seed: seed + 3 }),
      wear: (opts.wear ?? 0.28) * 0.6,
      occ,
      seed: seed + 3,
      light,
    }, { z: z - 0.004 });
  }
}

/**
 * 3. Normal-mapped architectural facade or corrugated roof using `formBevel` + optional `formRidged`.
 * @param {import('../engine/gfx/pixelbuf.js').PixelBuf} pb
 * @param {{ x: number, y: number, w: number, h: number }} rect
 * @param {{
 *   ramp: number[],
 *   body?: number,
 *   pattern?: string,
 *   cell?: number[],
 *   bevelWidth?: number,
 *   ridged?: { along?: 'u' | 'v', period?: number, profile?: 'round' | 'saw' | 'step' | 'vee', tilt?: number, depth?: number } | null,
 *   wear?: number,
 *   occ?: number,
 *   z?: number,
 *   mat?: keyof typeof MAT_SPEC | import('../engine/gfx/material.js').LightProps,
 *   seed?: number,
 * }} opts
 */
export function paintMasonryWall(pb, rect, opts) {
  const { x, y, w, h } = rect;
  if (w <= 0 || h <= 0) return;
  const seed = opts.seed ?? 23;
  const sh = shapeRect(x, y, w, h);
  let form = formBevel(sh, { width: opts.bevelWidth ?? 2 });
  if (opts.ridged) {
    form = formRidged(form, {
      along: opts.ridged.along ?? 'v',
      period: opts.ridged.period ?? 5,
      profile: opts.ridged.profile ?? 'round',
      tilt: opts.ridged.tilt ?? 0.55,
      depth: opts.ridged.depth ?? 1,
      seed,
    });
  }
  const light = resolveMatSpec(opts.mat ?? 'PLAIN', false);
  paintSurface(pb, sh, form, {
    ramp: opts.ramp,
    body: opts.body ?? 4,
    pattern: patternOf(opts.pattern ?? 'courses', { cell: opts.cell ?? [12, 6], seed }),
    wear: opts.wear ?? 0.25,
    occ: opts.occ ?? 0,
    seed,
    light,
  }, { z: opts.z ?? Z.WALL });
}

/**
 * 4. Background depth mass (`bg1`/`bg2`) painter: builds faceted/relief normals + rigid `bakeRim({ plane: true })`
 * + optional `castKeyShade` so far/mid silhouettes stay strictly rigid and carry >= 50% live normals.
 * @param {import('../engine/gfx/pixelbuf.js').PixelBuf} pb
 * @param {import('../engine/paint/form-shape.js').Shape} shape
 * @param {{
 *   ramp: number[],
 *   body?: number,
 *   mode?: 'relief' | 'plane',
 *   plane?: { pitch?: number, yaw?: number, roll?: number, tilt?: number },
 *   relief?: { round?: number, bulge?: number, bumps?: ReadonlyArray<readonly [number, number]>, ledges?: any, tilt?: ReadonlyArray<number> },
 *   pattern?: string,
 *   cell?: number[],
 *   detail?: number,
 *   wear?: number,
 *   rim?: { dir?: number[], color: number, width?: number, flank?: number, steps?: number, minThick?: number, amount?: number } | null,
 *   keyShade?: { surface: any, dir?: number[], reach?: number, levels?: number } | null,
 *   seed?: number,
 * }} opts
 */
export function paintBgDepth(pb, shape, opts) {
  const seed = opts.seed ?? 31;
  const rel = opts.relief || {};
  const form = opts.mode === 'plane'
    ? formPlane({ origin: [shape.x, shape.y], ...(opts.plane || { yaw: -18, tilt: 0.55 }) })
    : formRelief({
        shape,
        round: rel.round ?? 8,
        bulge: rel.bulge,
        bumps: rel.bumps ?? [[0.06, 3.6], [0.15, 1.3]],
        ledges: rel.ledges,
        tilt: rel.tilt,
        seed,
      });

  paintSurface(pb, shape, form, {
    ramp: opts.ramp,
    body: opts.body ?? 3,
    pattern: opts.pattern ? patternOf(opts.pattern, { cell: opts.cell ?? [16, 8], seed }) : undefined,
    detail: opts.detail,
    wear: opts.wear ?? 0.15,
    occ: 0,
    seed,
    light: MAT_SPEC.PLAIN,
  });

  if (opts.keyShade && opts.keyShade.surface) {
    castKeyShade(pb, opts.keyShade.surface, {
      dir: opts.keyShade.dir,
      reach: opts.keyShade.reach ?? 36,
      levels: opts.keyShade.levels ?? 2,
    });
  }

  if (opts.rim) {
    bakeRim(pb, {
      dir: opts.rim.dir ?? [0.4, 0.9],
      color: opts.rim.color,
      plane: true,
      width: opts.rim.width ?? 1,
      flank: opts.rim.flank ?? 6,
      steps: opts.rim.steps ?? 2,
      minThick: opts.rim.minThick ?? 6,
      amount: opts.rim.amount ?? 0.65,
      x: shape.x,
      y: shape.y,
      w: shape.w,
      h: shape.h,
      seed,
    });
  }
}

/**
 * 5. Multi-tone foreground framing silhouettes (`fore` layer, 10-20% frame coverage, 2-3 ink tones).
 * Replaces flat 1-color corner wedges with bollards (`inkPost`), mooring lines (`inkRope`), coils (`inkCoil`),
 * beams (`frameMember`), or faceted rock (`frameRock`).
 * @param {import('../engine/gfx/pixelbuf.js').PixelBuf} pb
 * @param {Array<
 *   | { kind: 'post', x: number, y: number, w: number, h: number, cap?: number, rope?: number, light?: number }
 *   | { kind: 'rope', x0: number, y0: number, x1: number, y1: number, width?: number, sag?: number, light?: number }
 *   | { kind: 'coil', x: number, y: number, w: number, h: number, turns?: number, light?: number }
 *   | { kind: 'member', x0: number, y0: number, x1: number, y1: number, width: number, joints?: number, bolts?: number }
 *   | { kind: 'rock', x: number, y: number, w: number, h: number, from?: 'bottom'|'top'|'left'|'right', n?: number }
 * >} items
 * @param {{ inks: ArrayLike<number>, ramp?: ArrayLike<number>, unlit?: boolean, seed?: number, occ?: number }} opts
 */
export function paintForeFrame(pb, items, opts) {
  const seed = opts.seed ?? 47;
  const unlit = opts.unlit ?? true;
  const ramp = opts.ramp ?? opts.inks;
  pb.brush({ occ: opts.occ ?? 0, emis: 0 });

  items.forEach((it, idx) => {
    const s = seed + idx * 19;
    if (it.kind === 'post') {
      inkPost(pb, it.x, it.y, it.w, it.h, {
        inks: opts.inks,
        cap: it.cap ?? 3,
        rope: it.rope ?? 0,
        light: it.light ?? -1,
        unlit,
        seed: s,
      });
    } else if (it.kind === 'rope') {
      inkRope(pb, it.x0, it.y0, it.x1, it.y1, it.width ?? 3, {
        inks: opts.inks,
        sag: it.sag ?? 12,
        light: it.light ?? -1,
        unlit,
        seed: s,
      });
    } else if (it.kind === 'coil') {
      inkCoil(pb, it.x, it.y, it.w, it.h, {
        inks: opts.inks,
        turns: it.turns,
        light: it.light ?? -1,
        unlit,
        seed: s,
      });
    } else if (it.kind === 'member') {
      frameMember(pb, it.x0, it.y0, it.x1, it.y1, it.width, {
        ramp,
        body: 1,
        joints: it.joints ?? 18,
        bolts: it.bolts ?? 0,
        unlit,
        seed: s,
      });
    } else if (it.kind === 'rock') {
      frameRock(pb, {
        x: it.x,
        y: it.y,
        w: it.w,
        h: it.h,
        from: it.from ?? 'bottom',
        n: it.n ?? 6,
        ramp,
        body: 1,
        unlit,
        seed: s,
      });
    }
  });
}

/**
 * 6. Dock/harbor water surface with subtle wave normals (`MAT.WATER_DOCK`) and baked broken reflections
 * (`bakeReflection`) mirrored from `src` above `srcY`.
 * @param {import('../engine/gfx/pixelbuf.js').PixelBuf} dst
 * @param {import('../engine/gfx/pixelbuf.js').PixelBuf} src
 * @param {{ x: number, y: number, w: number, h: number }} rect
 * @param {{
 *   ramp: number[],
 *   body?: number,
 *   srcY?: number,
 *   tone?: (c: number) => number,
 *   gap?: number,
 *   jitter?: number,
 *   stretch?: number,
 *   emis?: number,
 *   z?: number,
 *   seed?: number,
 * }} opts
 */
export function paintWaterDock(dst, src, rect, opts) {
  const { x, y, w, h } = rect;
  if (w <= 0 || h <= 0) return 0;
  const seed = opts.seed ?? 61;
  const z = opts.z ?? Z.WATER ?? (Z.SURFACE + 0.02);
  const sh = shapeRect(x, y, w, h);
  const waveForm = formRidged(formFlat({ origin: [x, y] }), {
    along: 'u',
    period: 5,
    profile: 'round',
    tilt: 0.28,
    depth: 0,
    jitter: 0.35,
    seed,
  });
  paintSurface(dst, sh, waveForm, {
    ramp: opts.ramp,
    body: opts.body ?? 2,
    pattern: patternOf('streaks', { cell: [16, 3], seed }),
    wear: 0.12,
    occ: 0,
    seed,
    light: MAT_SPEC.WATER_DOCK,
  }, { z });

  dst.brush({ z: z - 0.002, occ: 0, mat: MAT_SPEC.WATER_DOCK });
  return bakeReflection(dst, src, {
    axis: 'y',
    line: opts.srcY ?? y,
    x,
    y,
    w,
    h,
    tone: opts.tone,
    gap: opts.gap ?? 0.48,
    jitter: opts.jitter ?? 2,
    row: 1,
    stretch: opts.stretch ?? 0.85,
    emis: opts.emis ?? 0.45,
    seed,
    mode: 'put',
    side: 'past',
  });
}

const DEFAULT_BLENDER_TILT = Object.freeze([0.3, 0.6, 0.85]);

/**
 * 7. Paint a 3-pass Blender asset (`{ w, h, ax, ay, id, tint, nx, ny, dz }`) into a PixelBuf, with optional
 * horizontal mirroring (`flipX: true` mirrors X, mirrors anchor, and negates `nx` so lighting flips physically!).
 * Compatible with `assets/cisterna_blender.js`, `assets/peschereccio_blender.js`, and `assets/trasformatore_blender.js`.
 * @param {import('../engine/gfx/pixelbuf.js').PixelBuf} surface
 * @param {{ w: number, h: number, ax: number, ay: number, id: ArrayLike<number>, tint: ArrayLike<number>, nx: ArrayLike<number>, ny: ArrayLike<number>, dz: ArrayLike<number> }} asset
 * @param {number} x anchor x in surface px
 * @param {number} y anchor y in surface px
 * @param {{
 *   mats: Record<number, { ramp: number[], body: number, wear?: number, mat?: keyof typeof MAT_SPEC | import('../engine/gfx/material.js').LightProps }>,
 *   z?: number,
 *   flipX?: boolean,
 *   occ?: number,
 *   tilt?: readonly number[],
 *   seed?: number,
 * }} opts
 */
export function paintBlenderAsset(surface, asset, x, y, opts) {
  const W = asset.w | 0, H = asset.h | 0;
  const flipX = !!opts.flipX;
  const axEff = flipX ? (W - 1 - asset.ax) : asset.ax;
  const x0 = Math.round(x - axEff);
  const y0 = Math.round(y - asset.ay);
  const tilt = opts.tilt ?? DEFAULT_BLENDER_TILT;
  const z = opts.z ?? Z.PROP;
  const occ = opts.occ ?? 0;
  const seed = opts.seed ?? x;

  // Build mask in destination pixel order (mirrored if flipX)
  const m = new Uint8Array(W * H);
  if (flipX) {
    for (let j = 0; j < H; j++) {
      const row = j * W;
      for (let i = 0; i < W; i++) {
        m[row + i] = asset.id[row + (W - 1 - i)];
      }
    }
  } else {
    for (let q = 0, n = W * H; q < n; q++) m[q] = asset.id[q];
  }

  const shape = { x: x0, y: y0, w: W, h: H, m, f: null };
  const form = {
    kind: flipX ? 'blender-flip' : 'blender',
    free: false,
    at(/** @type {number} */ px, /** @type {number} */ py, /** @type {any} */ F) {
      const i = px - x0, j = py - y0;
      if (i < 0 || j < 0 || i >= W || j >= H) return false;
      const srcI = flipX ? (W - 1 - i) : i;
      const q = j * W + srcI;
      if (!asset.id[q]) return false;
      // Quantize canonical normal FIRST, then negate nx when flipX so sector boundary ties mirror symmetrically!
      const n = quantNormal(asset.nx[q] / 127, asset.ny[q] / 127, 8, /** @type {number[]} */ (tilt), true);
      F.u = srcI; F.v = j; F.du = 1; F.dv = 1;
      F.nx = flipX ? -n.nx : n.nx; F.ny = n.ny;
      F.ux = 1; F.uy = 0; F.vx = 0; F.vy = 1;
      F.k = 1; F.dz = asset.dz[q];
      return true;
    },
    to(/** @type {number} */ u, /** @type {number} */ v, /** @type {number[]} */ out) {
      out[0] = x0 + (flipX ? (W - 1 - u) : u);
      out[1] = y0 + v;
      out[2] = 1;
      return true;
    },
  };

  for (const [idStr, mm] of Object.entries(opts.mats || {})) {
    const partId = Number(idStr);
    const light = resolveMatSpec(mm.mat ?? 'PLAIN', false);
    const tint = (/** @type {any} */ F) => asset.tint[F.v * W + F.u] || 0;
    paintSurface(
      surface,
      /** @type {any} */ (shape),
      /** @type {any} */ (form),
      { ramp: mm.ramp, body: mm.body, pattern: tint, wear: mm.wear ?? 0, seed, occ, light },
      { z, part: partId }
    );
  }
}

export { bakeOcclusion, shapeRect, shapePoly };
