// @ts-check
// starter_main.js — 2D Pixel Game Model Template (Run & Gun Reference Kit on patched pixelcore 0.2.0).
//
// Zero-bundler relative ESM template wiring the full reusable `kit/` catalog:
//   - Palette & contrast guard:     kit/palettes.js (`createBiomePalette`, `paletteBudget`, `HERO_IVORY`, `SCARF_CYAN`)
//   - Lighting invariants & mobile: kit/lighting_presets.js (`createBiomeStack`, `makeBiomeEnv`, `applyBiomeEnv`, `detectMobile`)
//   - Canonical <=16 MAT painters:  kit/surfaces.js (`MAT`, `paintSkyLayer`, `paintQuaySlab`, `paintMasonryWall`, `paintBgDepth`, `paintForeFrame`)
//   - Celeste platformer feel:      kit/jump_feel.js (`RUN_GUN_FEEL`, `computeFallGravity`, `clearInputBuffers`)
//   - Single-build actor & aim:     kit/actor_kit.js (`createActorRig`, `computeAim8Way`, `createTelegraph`)
//   - Pooled combat & entities:     kit/combat.js (`createProjectilePool`, `WEAPONS`) + kit/entities.js (`createEntityRegistry`, `createEntityManager`)
//   - PixelFX, Feel, Audio, Score:  kit/fx_manager.js, kit/feel_bridge.js, kit/audio_director.js, kit/score_loop.js
//   - HUD Chrome & Mobile Touch:    kit/ui_chrome.js, kit/touch_controls.js
//
// Clone this file + `kit/` + patched `engine/` + `index.html` to start a new 2D pixel game that passes
// `tools/playtest.mjs`, `tools/pagella.mjs`, `rigid.mjs --noair`, and 3-backend GPU (Vulkan/D3D11/SwiftShader) out of the box.

import {
  createApp, STEP, setFrame, bakeScene, parseGrid, Z,
  rampFrom, hexToLinear, hash1, clamp, shapeRect,
  createTilemap, createMoverWorld, createPlatformer, createCamera,
  createWind, createParticles, defineEmitters, createCollider, createLife, createLamp, createWeather,
  createUiTheme, uiText,
} from './engine/pixelcore.js';

import { HERO_IVORY, SCARF_CYAN, createBiomePalette, paletteBudget } from './kit/palettes.js';
import { createBiomeStack, makeBiomeEnv, applyBiomeEnv, detectMobile } from './kit/lighting_presets.js';
import { MAT, paintSkyLayer, paintQuaySlab, paintMasonryWall, paintBgDepth, paintForeFrame } from './kit/surfaces.js';
import { RUN_GUN_FEEL, computeFallGravity, clearInputBuffers } from './kit/jump_feel.js';
import { createActorRig, computeAim8Way, createTelegraph } from './kit/actor_kit.js';
import { createProjectilePool, computeCoreHurtbox, WEAPONS } from './kit/combat.js';
import { createEntityRegistry, createEntityManager } from './kit/entities.js';
import { createFxManager, createFxRng } from './kit/fx_manager.js';
import { createFeelBridge } from './kit/feel_bridge.js';
import { createAudioDirector } from './kit/audio_director.js';
import { createScoreLoop } from './kit/score_loop.js';
import { createTouchControls } from './kit/touch_controls.js';
import { drawBeveledPanel, drawCentered, drawHeartRow, drawWeaponBadge, FONT_UI } from './kit/ui_chrome.js';

// ---- 1. Frame, Mobile Detection & Palette (<= 240/256 verified) ---------------------------------
const FRAME = { width: 480, height: 270 };
const S = setFrame(FRAME.width, FRAME.height);
const px = S.px;
const isMobile = detectMobile();

const STONE = rampFrom([0x0a0d14, 0x262e3d, 0x586478, 0x9aa6b8, 0xe4eaf2], 18);
const BRICK = rampFrom([0x201014, 0x522220, 0x8a3a2e, 0xc46444], 10);
const WARM = rampFrom([0x7a4418, 0xd88e38, 0xffd080, 0xfff6e0], 5);
const SKY = rampFrom([0x060a14, 0x0e182c, 0x1c2c48, 0x324664], 12);
const SODIUM_L = hexToLinear(0xffb458);
// the 'night-rain' moon key (its sun colour, linear) and ambient: the stone that the lamps don't reach
const MOON_L = [0.45, 0.55, 0.85];
const AMB_NEAR = [0.06, 0.065, 0.09], AMB_FAR = [0.12, 0.13, 0.19];
const AMB_TWILIGHT = AMB_NEAR.map((a, i) => a + MOON_L[i] * 0.2);

const PAL = createBiomePalette({
  id: 'starter_model',
  ramps: [STONE, BRICK, WARM, SKY, [...HERO_IVORY], [...SCARF_CYAN]],
  mix: [
    { name: 'stone_sodium', ramp: STONE.slice(2, 13), color: SODIUM_L, factors: [0.45, 1.05], steps: 6 },
    // the brick wall under the same lamp, over moon + ambient: the glow near the flame reaches ~2.4× the lamp colour, and
    // every tone of the glow needs a neighbour in the same ramp to dither with (else the gradient breaks into rings)
    { name: 'brick_sodium', ramp: BRICK, color: SODIUM_L, factors: [0.5, 1.2, 2.4], steps: 6, fill: AMB_TWILIGHT },
    // stone in shadow: lit only by the moon, over the near / far ambient
    { name: 'stone_moon', ramp: STONE.slice(2, 13), color: MOON_L, factors: [0.25, 0.5], steps: 6, fill: AMB_NEAR },
    { name: 'stone_moon_far', ramp: STONE.slice(2, 13), color: MOON_L, factors: [0.5], steps: 6, fill: AMB_FAR },
    // stone where the lamp's falloff meets the moon (the quay floor): weak sodium over moon + ambient
    { name: 'stone_twilight', ramp: STONE.slice(2, 13), color: SODIUM_L, factors: [0.12, 0.25, 0.4, 0.6], steps: 6, fill: AMB_TWILIGHT },
  ],
  register: true,
});
paletteBudget(PAL.colors, { warn: 240, max: 256, strict: true });

// ---- 2. Layer Stack (with z: 1.0 sky) & Biome LightEnv (mobile penumbra gated) ------------------
const STACK = createBiomeStack('night-rain', { includeSky: true });
// the scene's own palette (built above), in place of the mood's default ('porto')
const ENV = makeBiomeEnv('night-rain', { stack: STACK, isMobile, env: { palette: PAL.id } });

// ---- 3. Minimal Data-Driven Level Layout --------------------------------------------------------
function makeStarterLayout() {
  const cols = 120, rows = 34, ground = 28;
  /** @type {string[]} */
  const lines = [];
  for (let y = 0; y < rows; y++) {
    let row = '';
    for (let x = 0; x < cols; x++) {
      if (y >= ground) row += '#';
      else if (y === ground - 6 && x >= 24 && x < 42) row += '-';       // one-way catwalk
      else if (y === ground - 10 && x >= 56 && x < 72) row += '-';      // upper catwalk
      else if (x >= 84 && x < 92 && y >= ground - 5) row += '#';        // climbable block
      else row += '.';
    }
    lines.push(row);
  }
  return {
    id: 'starter_model',
    name: 'STARTER HARBOR',
    grid: parseGrid(lines),
    worldW: cols * 8,
    worldH: rows * 8,
    floorY: ground * 8,
    spawn: { x: 72, y: ground * 8 },
    lamps: [160, 420, 680],
    drones: [{ x: 340, y: 150 }, { x: 600, y: 136 }],
  };
}

// ---- 4. Composable Normal-Mapped Surface Bake (MAT <= 16, gloss: 0 on formFlat) -----------------
/** @param {ReturnType<typeof makeStarterLayout>} L @param {number} seed */
function bakeStarter(L, seed) {
  return bakeScene({
    seed,
    view: [FRAME.width, FRAME.height],
    grid: L.grid,
    layers: STACK.layers,
    stages: [
      {
        name: 'sky',
        paint(ctx) {
          if (ctx.layers.sky) {
            paintSkyLayer(ctx.layers.sky, {
              tones: SKY,
              seed,
              stars: { colors: [STONE[14], STONE[17]], bottom: Math.round(ctx.layers.sky.h * 0.55) },
              clouds: { top: 8, bottom: Math.round(ctx.layers.sky.h * 0.55), palette: SKY.slice(1, 6), cover: 0.36 },
            });
          }
        },
      },
      {
        name: 'far',
        paint(ctx) {
          const F = ctx.layers.far;
          const sh = shapeRect(0, Math.round(F.h * 0.45), F.w, Math.round(F.h * 0.55));
          paintBgDepth(F, sh, { ramp: STONE, body: 5, rim: { color: STONE[10] }, seed: seed + 1 });
        },
      },
      {
        name: 'mid',
        paint(ctx) {
          const M = ctx.layers.mid;
          for (let i = 0, x = 24; x < M.w - 40; i++) {
            const w = 36 + Math.round(hash1(i, seed) * 28);
            const h = 76 + Math.round(hash1(i + 17, seed) * 58);
            paintBgDepth(M, shapeRect(x, M.h - h, w, h), {
              ramp: STONE, body: 6, pattern: 'courses', rim: { color: STONE[11] }, seed: seed + 10 + i,
            });
            x += w + 18 + Math.round(hash1(i + 41, seed) * 32);
          }
        },
      },
      {
        name: 'surface',
        paint(ctx) {
          const P = ctx.layers.surface;
          paintMasonryWall(P, { x: 110, y: L.floorY - 96, w: 180, h: 96 }, { ramp: BRICK, body: 5, seed: seed + 3, z: Z.WALL });
          paintMasonryWall(P, { x: 480, y: L.floorY - 110, w: 160, h: 110 }, { ramp: STONE, body: 5, seed: seed + 7, z: Z.WALL });
          paintQuaySlab(P, { x: 0, y: L.floorY, w: L.worldW, h: L.worldH - L.floorY }, { ramp: STONE, body: 7, seed: seed + 11, z: Z.SURFACE });
          // Catwalk beams (canonical MAT.METAL_MATTE)
          P.brush({ z: Z.PROP, occ: 0, mat: MAT.METAL_MATTE });
          P.rect(24 * 8, (28 - 6) * 8, 18 * 8, 3, STONE[9]);
          P.rect(56 * 8, (28 - 10) * 8, 16 * 8, 3, STONE[9]);
        },
      },
      {
        name: 'fore',
        paint(ctx) {
          const F = ctx.layers.fore;
          paintForeFrame(F, [
            { kind: 'post', x: 10, y: F.h - 46, w: 14, h: 46, rope: 4 },
            { kind: 'post', x: F.w - 28, y: F.h - 52, w: 16, h: 52, rope: 5 },
          ], { inks: STONE.slice(0, 3), seed: seed + 99 });
        },
      },
    ],
  });
}

// ---- 5. Pluggable Archetype Example (kit/entities.js) -------------------------------------------
const REGISTRY = createEntityRegistry();
REGISTRY.register('drone', {
  spawn(spec) {
    return {
      x: spec.x, y: spec.y, w: 14, h: 12, hp: 3, maxHp: 3, team: 1,
      state: { baseY: spec.y, t: 0, tel: createTelegraph({ windup: 0.32, active: 0.08, recovery: 1.2 }) },
    };
  },
  update(ent, dt) {
    if (ent.dead) { ent.remove = true; return; }
    ent.state.t += dt;
    ent.y = ent.state.baseY + Math.sin(ent.state.t * 2.4) * 6;
    ent.state.tel.update(dt);
  },
  draw(ent, r) {
    if (ent.dead) return;
    const col = ent.hitFlash > 0 ? WARM[4] : STONE[12];
    r.fx.style({ blend: 'alpha', lit: false, z: Z.ACTOR });
    r.fx.rect(Math.round(ent.x), Math.round(ent.y), ent.w, ent.h, col, 1);
    r.fx.rect(Math.round(ent.x + 5), Math.round(ent.y + 4), 4, 3, SCARF_CYAN[3], 1);
  },
  onDie(ent, _hit, ctx) {
    ctx?.scoreLoop?.addKill(150, { x: ent.x + ent.w * 0.5, y: ent.y });
    ctx?.feel?.trigger('blasterKill');
  },
});

// ---- 6. Playable Starter Scene ------------------------------------------------------------------
const theme = createUiTheme({ text: STONE[16], textHi: WARM[4], textDim: STONE[10], accent: SCARF_CYAN[2] });
/** @type {ReturnType<typeof createTouchControls> | null} */
let touchControls = null;
/** @type {ReturnType<typeof createAudioDirector> | null} */
let audioDirector = null;

/** @param {any} app */
function starterScene(app) {
  const L = makeStarterLayout();
  const baked = bakeStarter(L, app.seed);
  const world = createMoverWorld(createTilemap(L.grid, { walls: false }));
  const cam = createCamera({ viewW: app.width, viewH: app.height, seed: app.seed });
  cam.setScene({ pxW: L.worldW, pxH: L.worldH });

  const heroRig = createActorRig({
    figure: {
      H: 34,
      skin: [0x6e4a38, 0x9c6e54, 0xc89878, 0xe8c4a6, 0xfae0c8],
      top: [...HERO_IVORY],
      legs: STONE.slice(1, 6),
      hair: STONE.slice(1, 5),
      outline: STONE[0],
      z: Z.HERO,
    },
    cloth: { joint: 'neck', ramp: SCARF_CYAN.slice(0, 4), n: 7 },
    ground: () => L.floorY,
  });

  const ctl = createPlatformer(world, L.spawn.x, L.spawn.y - RUN_GUN_FEEL.BODY_H, { feel: RUN_GUN_FEEL });
  const pool = createProjectilePool(128);
  const ents = createEntityManager(REGISTRY);
  const fxMgr = createFxManager({ max: isMobile ? 6 : 12 });
  const rngFx = createFxRng(app.seed ^ 0x51a7);
  const scoreLoop = createScoreLoop();
  const feel = createFeelBridge({ app, cam, audio: app.audio });

  const wind = createWind({ x: S.len(12), gust: S.len(18), seed: app.seed });
  const ps = createParticles({ capacity: 256, seed: app.seed });
  const emit = defineEmitters(ps, { dust: { colors: [STONE[12], STONE[9]] }, sparks: { colors: [WARM[4], WARM[2]] } });
  const col = createCollider({ tilemap: world.tilemap });
  const life = createLife({ wind, particles: ps, events: app.events, collider: col, emit, view: [app.width, app.height], seed: app.seed });
  for (const lx of L.lamps) {
    life.add(createLamp({ x: lx, y: L.floorY - 46, color: SODIUM_L, intensity: 1.05, radius: px(120), model: 'steady' }));
  }
  life.add(createWeather(ps, { kind: 'rain', view: [app.width, app.height], colors: [STONE[15], STONE[11]], seed: app.seed }));

  const st = { hp: 5, weapon: 'blaster', fireCd: 0, tick: 0, aim: { ax: 1, ay: 0, angle: 0 } };
  const ctx = { scoreLoop, feel, fxMgr, rngFx };

  function reset() {
    ctl.place(L.spawn.x, L.spawn.y - RUN_GUN_FEEL.BODY_H);
    clearInputBuffers(app.input);
    heroRig.reset(L.spawn.x, L.spawn.y, 1);
    pool.clear();
    ents.clear();
    for (const d of L.drones) ents.spawn('drone', d, ctx);
    scoreLoop.reset();
    st.hp = 5; st.fireCd = 0; st.tick = 0;
    cam.snap({ x: ctl.anim.x - 5, y: ctl.anim.y - 34, w: 10, h: 34, vx: 0, onGround: true });
  }
  reset();

  return {
    camera: cam,
    enter() {
      applyBiomeEnv(app.renderer, ENV);
      app.setLayers(baked);
      app.feel = feel;
      audioDirector?.enterScene(L.id);
      touchControls?.show?.();
    },
    exit() {
      app.feel = null;
      audioDirector?.resetDuck();
      touchControls?.releaseAll();
    },
    frozenUpdate(/** @type {number} */ dt) {
      cam.update(dt, { x: ctl.anim.x - 5, y: ctl.anim.y - 34, w: 10, h: 34, vx: ctl.anim.vx, onGround: ctl.anim.grounded });
    },
    update(/** @type {number} */ dt) {
      st.tick++;
      const inp = app.input;
      const g = computeFallGravity(ctl.anim.grounded, ctl.anim.vy, !!inp?.down('jump'));
      ctl.feel.GRAVITY = g.gravity;
      ctl.feel.MAX_FALL = g.maxFall;
      ctl.update(dt, inp);

      const aim = computeAim8Way({
        ix: inp ? inp.axisX() : 0,
        iy: inp ? inp.axisY() : 0,
        facing: ctl.anim.facing || 1,
        grounded: ctl.anim.grounded,
        lock: !!(inp && inp.down('dash')),
        kneel: !!(inp && inp.axisY() > 0 && ctl.anim.grounded && !inp.down('dash')),
      });
      st.aim.ax = aim.ax; st.aim.ay = aim.ay; st.aim.angle = Math.atan2(aim.ay, aim.ax);

      st.fireCd = Math.max(0, st.fireCd - dt);
      if (inp && inp.down('attack') && st.fireCd <= 0) {
        const w = WEAPONS[st.weapon];
        pool.fireWeapon(w, ctl.anim.x + aim.ax * 10, ctl.anim.y - 18 + aim.ay * 8, st.aim.angle, { owner: 0 });
        st.fireCd = w.cooldown;
        app.audio?.play?.(w.sfx || 'shot', { x: ctl.anim.x, y: ctl.anim.y });
      }

      pool.step(dt, {
        isSolid: (x, y) => world.tilemap.solidAt(x, y),
        targets: ents.entities,
        onTargetHit: (ent, hx, hy, damage) => {
          ents.hitEntity(ent, damage, { x: hx, y: hy }, ctx);
          return true;
        },
        bounds: { x0: 0, y0: -32, x1: L.worldW, y1: L.worldH + 32 },
      });

      ents.updateAll(dt, ctx);
      heroRig.update(dt, ctl.anim, wind.sample);
      fxMgr.update(dt);
      scoreLoop.update(dt);
      audioDirector?.update(dt);
      life.update(dt, cam);
      ps.update(dt, col, wind.sample);
      cam.update(dt, { x: ctl.anim.x - 5, y: ctl.anim.y - 34, w: 10, h: 34, vx: ctl.anim.vx, onGround: ctl.anim.grounded });
    },
    time(/** @type {number} */ t) {
      reset();
      for (let i = 0, n = Math.round(t / STEP); i < n; i++) this.update(STEP);
    },
    render(/** @type {any} */ r) {
      fxMgr.draw(r.fx, 'back');
      heroRig.draw(r);
      ents.drawAll(r, ctx);
      r.fx.style({ blend: 'add', lit: false, gain: 2, z: Z.FRONT });
      pool.forEachActive((_i, bx, by) => { r.fx.rect(Math.round(bx - 2), Math.round(by - 1), 4, 2, SCARF_CYAN[3], 1); });
      fxMgr.draw(r.fx, 'front');
      r.fx.style({ air: true });
      ps.drawInto(r.batch, r.fx);
      life.drawFx(r.fx);
      r.fx.style({ air: false });
      life.lights(r);
      life.areas(ENV);
      r.setScreenShake?.(cam.shakeX, cam.shakeY);
    },
    drawUi(/** @type {any} */ ui) {
      drawBeveledPanel(ui, 4, 4, 128, 15, { bg: 0x0b0e16, accentTop: SCARF_CYAN[2] });
      uiText(ui, 'VITA', 8, 8, theme);
      drawHeartRow(ui, 32, 8, st.hp, 5, { gap: 1, tick: st.tick });
      uiText(ui, String(scoreLoop.score).padStart(5, '0'), 94, 8, theme);
      drawWeaponBadge(ui, 136, 4, st.weapon === 'spread' ? 1 : 0);
      drawCentered(ui, L.name, app.width >> 1, 8, FONT_UI, STONE[12]);
      for (const p of scoreLoop.popups) {
        drawCentered(ui, p.text, Math.round(p.x - cam.x), Math.round(p.y - cam.y), FONT_UI, p.color);
      }
    },
    inspect() {
      const hb = computeCoreHurtbox(ctl.anim.x, ctl.anim.y, false);
      return { x: ctl.anim.x, y: ctl.anim.y, hp: st.hp, score: scoreLoop.score, drones: ents.aliveCount(), bullets: pool.count, hurtbox: hb };
    },
    boxes() {
      return [{ name: 'hero', role: 'hero', state: heroRig.states.state, x: ctl.anim.x - 10, y: ctl.anim.y - 38, w: 20, h: 38 }];
    },
  };
}

// ---- 7. App Boot (Zero-Bundler ESM, Patched Engine, Audio Director, Touch Controls) -------------
const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('view'));
const app = await createApp({
  canvas, ...FRAME, seed: 7,
  scenes: { starter: starterScene },
  initial: 'starter',
  input: { preset: 'platformer' },
  rendererOptions: { depth: STACK.depth, rimPlaneOnly: true, ...(isMobile ? { quality: 'low' } : {}) },
  audio: { manifest: {}, storageKey: 'starter.audio' },
});
audioDirector = createAudioDirector(app.audio, { storageKey: 'starter.audio' });
touchControls = createTouchControls({ input: app.input });
app.start();
canvas?.focus?.();
