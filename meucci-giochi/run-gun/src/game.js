// @ts-check
// Simulazione e rendering di un livello Run & Gun (`createGame`).
// Extracted 1:1 from main.js (Phase 0 Strangler split — zero behavior change).

import {
  Z, hexToLinear, hash1, clamp, addAreaLight,
  createParticles, createTilemap, createMoverWorld, createPlatformer, createPilot, createCamera,
  createWind, createLife, bridgeLife, createCollider, defineEmitters, createBlades, createLamp, createWeather,
  createCloudDrift, liveFromLayer, createSpan, createNet, createCritters, createAmbience,
} from '../engine/pixelcore.js';
import { createFxManager, impactFrame, fxSeed, palettesForBiome } from '../kit/fx_manager.js';
import * as fxBlasterCentered from '../fx/fx_blaster_centered.js';
import * as fxBoomMech from '../fx/fx_boom_mech.js';
import * as fxBoomPlasma from '../fx/fx_boom_plasma.js';
import * as fxRicochet from '../fx/fx_ricochet.js';
import * as fxLandDust from '../fx/fx_land_dust.js';
import * as hitSparkFx from '../vendor/pixelfx/fx/impacts/hit-spark.js';
import * as splashFx from '../vendor/pixelfx/fx/water/splash.js';
import { computeAim8Way } from '../kit/actor_kit.js';
import { createFeelBridge } from '../kit/feel_bridge.js';
import { createAudioDirector } from '../kit/audio_director.js';
import { createScoreLoop, saveScoreWithRank } from '../kit/score_loop.js';
import { shouldLightNightProp } from '../kit/lighting_presets.js';
import {
  drawBeveledPanel, drawCentered, drawHeartRow, drawWeaponBadge, drawFlarePips, drawBossBar,
  FONT_UI, FONT_TINY, measure,
} from '../kit/ui_chrome.js';
import {
  RUN_GUN_FEEL, SLIDE_FEEL, computeFallGravity, shouldStartSlide, resolveSlideCancel,
  heroHurtbox, pointInHurtbox, clearInputBuffers,
} from '../kit/jump_feel.js';
import {
  S, px, isMobile, WATER_D, STACK,
  STONE, RUST, TEAL, WARM, CYAN, RED, MAG, YEL, OLIVE, WOOD, GREEN, SCARF_CYAN,
  SKY_NIGHT, SKY_STORM, LIME, SEA, ROSE, SKY_DAY,
  FLARE_L, SODIUM, BLUE_L, RED_L, BOOM_L, GREEN_L,
  PFX_BLASTER, PFX_WATER,
  ST_BOLT, ST_ENEMY_F, ST_HOT, ST_CHUNK, ST_WOOD, ST_ROPE, ST_LAMP,
} from './palette.js';
import { schiera, bucatoDi } from './painters/index.js';
import {
  HERO_H, AIM, KICK, HERO_FIG, setHeroGround, NULL_INPUT, RUMBLE, rumble,
  muzzle, setAim, createHoldInput, hurtHero as hurtHeroFn, die as dieFn, heroPose,
} from './entities/hero.js';
import {
  TROOP_H, makeTrooper, eyY, downGull as downGullFn, killTrooper as killTrooperFn,
  spawnEnemies as spawnEnemiesFn, stepEnemies, stepCorpsesAndGuns,
  drawCorpsesAndGuns, drawFalls, drawEnemies,
} from './entities/enemies.js';
import { dropItem as dropItemFn, throwFlare as throwFlareFn, stepItems, drawItems } from './entities/items.js';
import {
  peschereccioSpawn, peschereccioArmor, bossPartDown,
  peschereccioStep, peschereccioPilot, peschereccioDraw,
} from './entities/boss_peschereccio.js';
import {
  mechSpawn, mechPlace, mechArmor, mechStep, mechPilot, mechDraw,
} from './entities/boss_trasformatore.js';

const BRIDGE = {
  boom: { puff: [px(46), S.len(140), 0.7], disturb: [px(40), S.len(160)] },
  hit: { burst: ['sparks', 6, -90] },
  land: { burst: ['dust', 5, -90] },
};

const MAXB = 160, MAXP = 96, MAXD = 64;

/** @param {any} L @param {any} app @param {any} env @param {number} startScore
 * @param {{ demo?: boolean, quiet?: boolean }} [opts] demo = gioca il pilota (sfondo del menu), quiet = suoni bassi */
export function createGame(L, app, env, startScore, opts = {}) {
  const W = app.width, H = app.height, seed = app.seed, demo = opts.demo ?? !!app.param('demo', false);
  const weather = String(app.param('weather', L.def.day ? '' : 'rain'));
  const world = createMoverWorld(createTilemap(L.grid, { walls: false }));
  const map = world.tilemap;
  const cam = createCamera({ viewW: W, viewH: H, seed });
  cam.setScene({ pxW: L.worldW, pxH: L.worldH });
  const troopers = L.def.troopers.map((/** @type {any} */ _, /** @type {number} */ i) => makeTrooper(i));
  const play = opts.quiet
    ? (/** @type {string} */ id, /** @type {any} */ o) => app.audio?.play?.(id, { ...(o || {}), gain: ((o && o.gain) ?? 1) * 0.18 })
    : (/** @type {string} */ id, /** @type {any} */ o) => app.audio?.play?.(id, o);
  RUMBLE.on = !opts.quiet;
  const audioDir = opts.quiet
    ? null
    : createAudioDirector(app.audio, {
      sceneMusic: { porto: 'music', tetti: 'music', centrale: 'music', pescatori: 'music_day', fuga: 'music' },
    });
  const feel = createFeelBridge({
    app,
    cam,
    loop: opts.quiet ? null : app.loop,
    audio: opts.quiet ? null : app.audio,
    rumble: opts.quiet ? false : (spec) => rumble(spec.strong, spec.weak, spec.ms),
  });
  const scoreLoop = createScoreLoop({ initialScore: startScore });
  const water = !!L.def.water, dark = !!L.def.dark, day = !!L.def.day, GUST = L.def.gusts || null;
  const deadInit = (/** @type {number} */ t) => !(L.def.deadLamps || []).includes(t);
  const lampAlive = L.lamps.map(deadInit);
  /** @type {{ i: number, x: number, y: number, gx: number, gy: number, lamp: any }[]} */
  let lampObjs = [];
  const E = /** @type {any} */ (env);
  const envBase = dark && E.sun && E.ambient && E.sky ? { sun: E.sun.intensity, near: [...E.ambient.near], far: [...E.ambient.far], top: [...E.sky.top], bottom: [...E.sky.bottom] } : null;
  const rafts = L.gaps.filter((/** @type {any} */ gp) => gp.deco.raft || gp.deco.boat).map((/** @type {any} */ gp, /** @type {number} */ i) => {
    const bw = gp.deco.boat ? 32 : 24, x0 = gp.x0 * 8 + 3, x1 = (gp.x0 + gp.w) * 8 - bw - 3, wy = gp.rl * 8 + WATER_D;
    return { gp, x0, x1, wy, bw, boat: !!gp.deco.boat, ph: i * 2.1, sail: /** @type {any} */ (null), solid: world.addSolid(Math.round((x0 + x1) / 2), wy - 4, bw, 4, { oneWay: true }) };
  });
  const buoys = L.gaps.filter((/** @type {any} */ gp) => gp.deco.buoy).map((/** @type {any} */ gp, /** @type {number} */ i) => ({ x: (gp.x0 + gp.w / 2) * 8, wy: gp.rl * 8 + WATER_D, green: gp.deco.buoy === 'green', ph: i * 1.3 }));
  const pfxKill = String(app.param('pfx', '1')) === '0';
  const biomeId = env.palette || L.id;
  const biomePals = palettesForBiome(biomeId);
  const pfx = createFxManager({ biome: biomeId, isMobile, max: pfxKill ? 0 : (isMobile ? 8 : 14), seed: seed * 17 + 13 });
  const pfxUi = createFxManager({ biome: biomeId, isMobile, max: pfxKill ? 0 : 4, seed: seed * 29 + 7 });
  if (!pfxKill) pfx.prewarm([[64, 64, 3], [72, 56, 2], [96, 40, 2], [96, 96, 2], [112, 96, 2]]);
  const rng = (() => { let s = seed * 9301 + 49297; return () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296); })();
  const rngFx = (() => { let s = seed * 7919 + 104729; return () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296); })();
  const impFrame = { x: 0, y: 0, t: 0, frames: 0 };
  /** @param {number} x @param {number} y @param {number} [frames] */
  const triggerImpactFrame = (x, y, frames = 2) => {
    impFrame.x = x; impFrame.y = y; impFrame.t = 0;
    impFrame.frames = Math.max(impFrame.frames, Math.max(1, frames | 0));
  };

  const g = {
    pfx, fxMgr: pfx, pfxUi, rngFx, impFrame, triggerImpactFrame, muzT: 0,
    ctl: /** @type {any} */ (null), pilot: /** @type {any} */ (null), life: /** @type {any} */ (null),
    ps: /** @type {any} */ (null), wind: /** @type {any} */ (null), col: /** @type {any} */ (null), em: /** @type {any} */ (null),
    bridge: /** @type {any} */ (null), boss: /** @type {any} */ (null), cam,
    bx: new Float32Array(MAXB), by: new Float32Array(MAXB), bvx: new Float32Array(MAXB), bvy: new Float32Array(MAXB),
    bt: new Float32Array(MAXB), bo: new Uint8Array(MAXB), bw: new Uint8Array(MAXB), bn: 0,
    sx: new Float32Array(MAXP), sy: new Float32Array(MAXP), svx: new Float32Array(MAXP), svy: new Float32Array(MAXP),
    st: new Float32Array(MAXP), sl: new Float32Array(MAXP), sr: new Float32Array(MAXP), sn: 0,
    dx: new Float32Array(MAXD), dy: new Float32Array(MAXD), dvx: new Float32Array(MAXD), dvy: new Float32Array(MAXD),
    dt: new Float32Array(MAXD), ds: new Uint8Array(MAXD), dn: 0,
    enemies: /** @type {any[]} */ ([]), booms: /** @type {any[]} */ ([]), falls: /** @type {any[]} */ ([]), feath: /** @type {number[][]} */ ([]), ripples: /** @type {number[][]} */ ([]),
    hp: 5, inv: 0, cool: 0, flash: 0, score: startScore, spawnX: 40, deaths: 0, won: false, wonT: 0, tick: 0, t: 0,
    weapon: 0, items: /** @type {any[]} */ ([]), msg: '', msgT: 0, falling: false,
    ax: 1, ay: 0, stop: 0, kneel: false, kneelK: 0, kick: 0, recoilT: 0, prevVx: 0, wallJumpTrailT: 0,
    sink: 0, sinkY: 0, paused: false, titleT: 3, stepPh: 0, next: false,
    flares: 3, flareList: /** @type {any[]} */ ([]), flareCd: 0, light: 0, seen: true, reveal: 0, spot: 0,
    flashK: 0, flashSeq: -1, ltT: 4, thunderT: 0, bolt: /** @type {number[] | null} */ (null), arcs: /** @type {any[]} */ ([]),
    dying: -1, dieMode: 0, dieThud: false, dieLand: -1, hurtT: 0, slide: 0, slideDir: 1, turnT: 0, turnFrom: 1, lastFacing: 1, idleT: 0, gest: 0, gestKind: 1,
    corpses: /** @type {any[]} */ ([]), guns: /** @type {any[]} */ ([]), splashes: /** @type {number[][]} */ ([]),
    gustK: 0, gustDir: 1, gustWarn: 0, gustN: -1, trampo: /** @type {any} */ (null), bounceT: 0, awningDip: /** @type {any} */ (null),
    hitFlashT: 0, scoreLoop, audioDir, feel, rank: /** @type {string | null} */ (null),
    rankSummary: /** @type {any} */ (null), totalEnemies: 0, hurtbox: { x: 0, y: 0, w: 6, h: 20 },
    birdFlocks: /** @type {any[]} */ ([]), amb: /** @type {any} */ (null), ambByType: /** @type {any[] | null} */ (null), ambBound: false,
  };
  const AIM_OUT = { ax: 1, ay: 0, angle: 0, muzzleDir: { x: 1, y: 0, u: 1, v: 0 } };
  const GRAV_OUT = { gravity: 900, maxFall: 300 };
  const HERO_ANIM = { x: 0, y: 0, vx: 0, vy: 0, facing: 1, grounded: true, state: 'idle' };
  const HERO_OVERLAY = {
    trail: false,
    dt: 1 / 60,
    wantFire: false,
    lock: false,
    apply(/** @type {any} */ R, /** @type {any} */ _S, /** @type {any} */ anim) {
      heroPose(ctx, HERO_OVERLAY.dt, anim, R, HERO_OVERLAY.wantFire, HERO_OVERLAY.lock);
    },
  };
  const FX_PS_ALPHA = Object.freeze({ blend: 'alpha', lit: false, gain: 1, z: 0, air: false });
  const FX_PS_ADD = Object.freeze({ blend: 'add', lit: false, gain: 1.4, z: 0, air: false });
  const FX_AMB_ALPHA = Object.freeze({ blend: 'alpha', lit: false, gain: 1, z: 0, air: true });
  const FX_AMB_ADD = Object.freeze({ blend: 'add', lit: false, gain: 1, z: 0, air: true });
  const VENT_STEAM_DESC = Object.freeze({
    angle: -90, spread: 24, speed: [14, 26], life: [1.8, 3.0], gravity: -10, drag: 0.9, wind: 2.0,
    size: [2.5, 5.5], colors: [STONE[11], STONE[9]], alpha: [0, 0.42, 0.22, 0], blend: 'alpha',
  });
  const addKill = (/** @type {number} */ pts, /** @type {{ x?: number, y?: number, color?: number } | undefined} */ pos = undefined) => {
    const res = scoreLoop.addKill(pts, pos);
    g.score = scoreLoop.score;
    return res;
  };
  const addBonus = (/** @type {number} */ pts, /** @type {any} */ o = undefined) => {
    const res = scoreLoop.addBonus(pts, o);
    g.score = scoreLoop.score;
    return res;
  };
  const scatterBirds = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r) => {
    for (let i = 0; i < g.birdFlocks.length; i++) g.birdFlocks[i].scatter(x, y, r);
  };
  const EV = { x: 0, y: 0, dir: 1 };
  const emitEv = (/** @type {string} */ t, /** @type {number} */ x, /** @type {number} */ y) => { EV.x = x; EV.y = y; app.events.emit(t, EV); };
  const BOSS = L.def.boss || null;
  const BP = {
    x: 0, jump: false, jumpP: false, kneel: false, hold: 0,
    down(/** @type {string} */ k) { return k === 'left' ? this.x < 0 : k === 'right' ? this.x > 0 : k === 'jump' ? this.jump : false; },
    pressed(/** @type {string} */ k) { return k === 'jump' && this.jumpP; },
    buffered(/** @type {string} */ k) { return k === 'jump' && this.jumpP; },
    consume(/** @type {string} */ k) { if (k === 'jump') this.jumpP = false; },
    axisX() { return this.x; }, axisY() { return 0; },
  };
  const HOLD = createHoldInput();

  const losClear = (/** @type {number} */ x0, /** @type {number} */ y0, /** @type {number} */ x1, /** @type {number} */ y1) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4);
    for (let i = 1; i < n; i++) if (map.rectSolid(Math.floor(x0 + (x1 - x0) * i / n), Math.floor(y0 + (y1 - y0) * i / n), 1, 1)) return false;
    return true;
  };
  const gapAt = (/** @type {number} */ x) => { for (const gp of L.gaps) if (x >= gp.x0 * 8 && x < (gp.x0 + gp.w) * 8) return gp; return null; };
  const near2 = (/** @type {number} */ x) => Math.abs(x - g.ctl.anim.x) < W;

  /** @param {number} x @param {number} y @param {number} vx @param {number} vy @param {number} owner @param {number} [kind] */
  function fire(x, y, vx, vy, owner, kind = 0) {
    if (g.bn >= MAXB) return;
    const i = g.bn++;
    g.bx[i] = x; g.by[i] = y; g.bvx[i] = vx; g.bvy[i] = vy; g.bt[i] = 0; g.bo[i] = owner; g.bw[i] = kind;
    if (owner) play('enemy_shot', { x, y });
  }
  function pfxHit(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ vx, /** @type {number} */ kind) {
    g.pfx.spawn(hitSparkFx, x, y + 12, { flip: vx > 0, height: 12, seed: fxSeed(g.tick, 977), ...(kind ? {} : { palette: PFX_BLASTER }) }, 0.85);
  }
  function killBullet(/** @type {number} */ i) {
    const j = --g.bn;
    g.bx[i] = g.bx[j]; g.by[i] = g.by[j]; g.bvx[i] = g.bvx[j]; g.bvy[i] = g.bvy[j]; g.bt[i] = g.bt[j]; g.bo[i] = g.bo[j]; g.bw[i] = g.bw[j];
  }
  function explode(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ big, /** @type {{ noFeel?: boolean, hitstop?: number, plasma?: boolean }} */ o = {}) {
    g.booms.push({ x, y, t: 0, big });
    const nS = big ? 11 : 5;
    for (let k = 0; k < nS && g.sn < MAXP; k++) {
      const i = g.sn++, a = rng() * Math.PI * 2, v = 10 + rng() * (big ? 45 : 25);
      g.sx[i] = x + Math.cos(a) * 3; g.sy[i] = y + Math.sin(a) * 3; g.svx[i] = Math.cos(a) * v; g.svy[i] = Math.sin(a) * v * 0.6 - 18;
      g.st[i] = -rng() * 0.12; g.sl[i] = 0.65 + rng() * 0.65; g.sr[i] = (big ? 3.2 : 2.4) + rng() * 2.2;
    }
    for (let k = 0; k < (big ? 8 : 4) && g.dn < MAXD; k++) {
      const i = g.dn++, a = -Math.PI / 2 + (rng() - 0.5) * 2.4, v = 90 + rng() * 120;
      g.dx[i] = x; g.dy[i] = y; g.dvx[i] = Math.cos(a) * v; g.dvy[i] = Math.sin(a) * v; g.dt[i] = 0; g.ds[i] = 1 + Math.floor(rng() * 3);
    }
    g.ps.burst(g.em.fire, x, y, big ? 26 : 12);
    const bSeed = fxSeed(g.tick, (Math.round(x) * 31) ^ Math.round(y));
    if (o.plasma || !big) {
      g.pfx.spawn(fxBoomPlasma, x, y, { palette: biomePals.plasma, accent: biomePals.plasmaAccent, seed: bSeed }, big ? 0.92 : 0.72);
    } else {
      g.pfx.spawn(fxBoomMech, x, y + 10, { palette: biomePals.fire, seed: bSeed }, 0.92);
    }
    scatterBirds(x, y, big ? 200 : 140);
    emitEv('boom', x, y);
    play('explosion', { x, y, gain: big ? 1 : 0.7 });
    if (!o.noFeel) {
      const near = 1 - clamp(Math.abs(x - g.ctl.anim.x) / 300, 0, 1);
      feel.trigger(big ? 'spreadKill' : 'blasterKill', {
        x,
        y,
        hitstop: o.hitstop !== undefined ? o.hitstop : (big ? 4 : 2),
        trauma: big ? 0.45 : 0.22,
        scale: Math.max(0.35, near),
      });
      audioDir?.duckFor?.(big ? 'explosion' : { musicAmount: 0.82, ambAmount: 0.72, hold: 0.12, attack: 0.03, release: 0.25 });
    }
  }
  function segHit(/** @type {number} */ x0, /** @type {number} */ y0, /** @type {number} */ x1, /** @type {number} */ y1, /** @type {number} */ cx, /** @type {number} */ cy, /** @type {number} */ hw, /** @type {number} */ hh) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3));
    for (let s = 1; s <= n; s++) if (Math.abs(x0 + (x1 - x0) * s / n - cx) < hw && Math.abs(y0 + (y1 - y0) * s / n - cy) < hh) return true;
    return false;
  }
  function breakLamp(/** @type {any} */ lo) {
    lampAlive[lo.i] = false; lo.lamp.douse();
    g.ps.burst(g.em.fire, lo.gx, lo.gy, 8); g.ps.burst(g.em.sparks, lo.gx, lo.gy, 5);
    for (let k = 0; k < 4 && g.dn < MAXD; k++) { const i = g.dn++; g.dx[i] = lo.gx; g.dy[i] = lo.gy; g.dvx[i] = (rng() - 0.5) * 120; g.dvy[i] = -40 - rng() * 80; g.dt[i] = 0; g.ds[i] = 0; }
    play('lamp_break', { x: lo.gx, y: lo.gy });
    addBonus(25, { x: lo.gx, y: lo.gy - 4, stealth: true });
  }

  /** Contesto condiviso con i moduli entità */
  const ctx = {
    L, app, env, g, cam, world, map, W, H, BOSS, BP, water, dark, day, GUST,
    lampAlive, getLampObjs: () => lampObjs, play, rng, rngFx, emitEv,
    feel, audioDir, scoreLoop, addKill, addBonus,
    fire, explode, losClear, gapAt, near2, MAXD,
    dropItem: (/** @type {string} */ k, /** @type {number} */ x, /** @type {number} */ y) => dropItemFn(g, k, x, y),
    hurtHero: (/** @type {number} */ fx) => hurtHeroFn(ctx, fx),
    die: (/** @type {string} */ k = 'hit') => dieFn(ctx, k),
    killTrooper: (/** @type {any} */ e) => killTrooperFn(ctx, e),
    downGull: (/** @type {any} */ e) => downGullFn(ctx, e),
    reset: (/** @type {boolean} */ full = true) => reset(full),
  };

  function spawnBoss() {
    if (g.boss && g.boss.wall) world.removeSolid(g.boss.wall);
    if (/** @type {any} */ (cam).locked) cam.clearLock({ blend: 0 });
    g.boss = null;
    if (!BOSS) return;
    if (BOSS.kind === 'trasformatore') { g.boss = mechSpawn(ctx); mechPlace(g.boss); return; }
    g.boss = peschereccioSpawn(ctx);
  }
  function bossArmor(/** @type {number} */ x, /** @type {number} */ y) {
    const b = g.boss;
    if (!b || b.st === 'wait' || b.gone) return false;
    if (BOSS.kind === 'trasformatore') return b.st !== 'dead' && mechArmor(b, x, y);
    return peschereccioArmor(b, x, y);
  }
  function bossStep(/** @type {number} */ dt) {
    if (BOSS.kind === 'trasformatore') mechStep(ctx, dt);
    else peschereccioStep(ctx, dt);
  }
  function bossPilotThink(/** @type {number} */ dt) {
    if (BOSS.kind === 'trasformatore') mechPilot(ctx, dt);
    else peschereccioPilot(ctx, dt);
  }
  function drawBoss(/** @type {any} */ r) {
    if (BOSS.kind === 'trasformatore') mechDraw(ctx, r);
    else peschereccioDraw(ctx, r);
  }

  function addCloth() {
    const fy = L.roofMin, FLAGS = [RED[2], LIME[11], SEA[6], YEL[2], GREEN[1]];
    const SHEETS = [[0x9a8470, 0xd8c098, 0xfff0d0, 0xffffff], [0x7a3a4a, 0xc87a7a, 0xf0b0a0, 0xffe0d0], [0x163e62, 0x2a6e94, 0x62a8c0, 0xc0e6ea], [0x7a4a24, 0xc88a40, 0xf0c070, 0xfff0c0]];
    L.def.walls.forEach((/** @type {number[]} */ [x, w, h], /** @type {number} */ i) => {
      const cs = schiera(x, w, h, i), top = fy - Math.min(...cs.map((c) => c.h)) + 12, bk = bucatoDi(cs, fy);
      /** @type {any[]} */ const riders = [];
      for (let u = 0.06, k = 0; u < 0.95; u += 9 / w, k++) riders.push({ u, kind: 'flag', len: 4, color: FLAGS[(k + i) % FLAGS.length] });
      if (i % 2 === 0) g.life.add(createSpan({ x0: x + 3, y0: top, x1: x + w - 3, y1: top + 1, sag: 6, sim: true, riders, colors: [0x40495c, 0x7d889c], seed: seed + i }));
      const ly = bk.y, lx0 = bk.x0, lx1 = bk.x1, sag = 4;
      g.life.add(createSpan({ x0: lx0, y0: ly, x1: lx1, y1: ly + 2, sag, colors: [0x40495c, 0x7d889c], seed: seed + i + 50 }));
      for (let k = 0, u = 0.12; u < 0.9; k++, u += 0.24) {
        const sw = 8 + ((i + k) % 3) * 2, sh = 9 + ((i * 3 + k) % 4) * 2, sx = Math.round(lx0 + (lx1 - lx0) * u - sw / 2), sy = Math.round(ly + 2 * u + sag * 4 * u * (1 - u));
        g.life.add(createNet({ preset: 'banner', x: sx, y: sy, w: sw, h: sh, cols: 4, rows: 4, stripes: 1, colors: SHEETS[(i + k) % SHEETS.length], seed: seed + i * 9 + k }));
      }
    });
    L.stalls.forEach((/** @type {number[]} */ [x0, x1, ty], /** @type {number} */ i) => g.life.add(createNet({ preset: 'banner', x: x0 - 2, y: ty + 4, w: x1 - x0 + 4, h: 5, cols: Math.round((x1 - x0) / 4), rows: 2,
      stripes: Math.round((x1 - x0) / 8), colors: i % 2 ? [0xa01818, 0xff4830, 0xfff0d0, 0xffffff] : [0x163e62, 0x2a6e94, 0xfff0d0, 0xffffff], seed: seed + 300 + i })));
    for (const [n0, nw] of L.def.nets || []) g.life.add(createNet({ preset: 'net', x: n0 * 8 + 3, y: fy - px(44), w: nw * 8 - 8, h: px(32), colors: [0x3a2414, 0x6a4626, 0x9c7046, 0xcca478], seed: seed + n0 }));
    for (const rf of rafts) if (rf.boat) rf.sail = g.life.add(createNet({ preset: 'sail', x: rf.solid.x + 13, y: rf.solid.y - 27, w: 14, h: 17, cols: 5, rows: 6,
      colors: [0x8a6a4a, 0xc8a878, 0xf0dcb0, 0xfff4dc], seed: seed + rf.gp.x0 }));
  }

  function addLivingWorld() {
    g.birdFlocks.length = 0;
    g.amb = null;
    g.ambByType = null;
    g.ambBound = false;

    // Critters: harbor birds on porto/pescatori roofs (scatter on gunfire/explosions)
    if (L.id === 'porto' || L.id === 'pescatori') {
      const birdCols = day ? [LIME[11], STONE[9], YEL[2]] : [STONE[8], STONE[5], STONE[12]];
      for (let x = 150; x < L.worldW - 180; x += 310) {
        if (gapAt(x) || gapAt(x + 28)) continue;
        const ry = L.roofY(x);
        if (ry <= 0) continue;
        const fl = g.life.add(createCritters({
          x, y: ry, count: 3, spacing: 11, preset: 'birds', colors: birdCols,
          scare: 64, seed: seed + (x | 0),
        }));
        g.birdFlocks.push(fl);
      }
    }
    // Dock fish in pescatori water gaps
    if (L.id === 'pescatori') {
      for (const gp of L.gaps) {
        const x0 = gp.x0 * 8 + 14, w = gp.w * 8 - 28, wy = gp.rl * 8 + WATER_D + 6;
        if (w < 24) continue;
        g.life.add(createCritters({
          x: x0, y: wy, count: Math.min(4, Math.max(2, Math.floor(w / 24))), spacing: 16,
          preset: 'fish', colors: [TEAL[5], TEAL[7], LIME[10]], scare: 48, roam: 8, seed: seed + gp.x0 * 19,
        }));
      }
    }
    // Lamp moths around lit streetlamps in tetti & centrale
    if (L.id === 'tetti' || L.id === 'centrale') {
      for (let i = 0; i < lampObjs.length; i += 2) {
        const lo = lampObjs[i];
        if (!lampAlive[lo.i]) continue;
        g.life.add(createCritters({
          x: lo.gx, y: lo.gy + 2, count: 3, spacing: 5, preset: 'insects',
          colors: [WARM[3], WARM[2], WARM[4]], emis: 120, roam: 7, scare: 40, seed: seed + 500 + i * 17,
        }));
      }
    }

    // Ambience: lamp rain-mist, tetti vent steam, pescatori sunset dust shafts (all drawn air: true for rigid.mjs --noair)
    /** @type {any[]} */
    const rows = [];
    if (day) {
      for (let x = 180; x < L.worldW - 140; x += 340) {
        const y1 = L.roofMin + 12;
        rows.push({ source: 'shaft', x, w: 38, y0: Math.max(16, y1 - 150), y1, slant: 0.25, emit: 'motes', rate: 3.5, colors: [WARM[3], WARM[2]] });
      }
    } else {
      for (let i = 0; i < lampObjs.length; i += 2) {
        const lo = lampObjs[i];
        if (!lampAlive[lo.i]) continue;
        rows.push({ source: 'light', lamp: lo.lamp, r: px(64), emit: 'motes', rate: 2.8, colors: [WARM[2], STONE[13]] });
      }
      if (L.id === 'tetti') {
        for (let i = 0; i < L.blocks.length; i += 2) {
          const [b0, bw, _bh, top] = L.blocks[i];
          const vx = (b0 + bw * 0.5) * 8, vy = top * 8 - 2;
          rows.push({ source: 'emitter', x: vx, y: vy, emit: VENT_STEAM_DESC, puff: [2, 2.2, 4.4], mask: false, _alpha: true });
        }
      }
    }
    if (rows.length > 0) {
      g.amb = g.life.add(createAmbience(g.ps, rows, { seed: seed + 911 }));
      g.ambRows = rows;
      g.ambByType = [];
    }
  }

  function reset(full = true) {
    clearInputBuffers(app.input);
    setHeroGround((x) => L.topY(x));
    if (full) g.spawnX = Number(app.param('start', 40)) || 40;
    else if (g.boss && g.boss.st !== 'wait' && g.boss.st !== 'dead') g.spawnX = BOSS.arena[0] + 16;
    if (g.bridge) g.bridge.dispose();
    env.areas.length = 0;
    g.ctl = createPlatformer(world, g.spawnX, L.roofY(g.spawnX) - 40, { feel: { ...RUN_GUN_FEEL },
      onEvent: (t, e) => {
        if (t === 'land' && e) {
          for (const [x0, x1, ty] of L.stalls) if (e.x >= x0 - 3 && e.x <= x1 + 3 && Math.abs(e.y - ty) < 3) g.trampo = { x: e.x, y: ty, x0, x1, speed: e.speed };
          if (e.hard || e.speed > 200) {
            emitEv('land', g.ctl.anim.x, g.ctl.anim.y);
            feel.trigger('hardLand', { x: g.ctl.anim.x, y: g.ctl.anim.y });
            g.pfx.spawn(fxLandDust, g.ctl.anim.x, g.ctl.anim.y, { palette: biomePals.dust, seed: fxSeed(g.tick, 419) }, 0.9);
          } else if (e.speed > 80 && g.ps) g.ps.burst(g.em.dust, g.ctl.anim.x, g.ctl.anim.y, 2);
          play('land', { x: g.ctl.anim.x, y: g.ctl.anim.y, gain: clamp(e.speed / 380, 0.35, 1) });
        }
        if (t === 'jump') { play('jump', { x: g.ctl.anim.x, y: g.ctl.anim.y }); if (g.ps) g.ps.burst(g.em.dust, g.ctl.anim.x, g.ctl.anim.y, 3); }
        if (t === 'walljump' && e) {
          play('jump', { x: g.ctl.anim.x, y: g.ctl.anim.y });
          if (g.ps) g.ps.burst(g.em.dust, g.ctl.anim.x - e.dir * 5, g.ctl.anim.y - 10, 5);
          g.wallJumpTrailT = 0.14;
          HERO_FIG.captureAfterimage();
          rumble(0.1, 0.3, 60);
        }
      } });
    g.pilot = demo ? createPilot(g.ctl, [{ to: L.goalX + 6 }], {}) : null;
    g.wind = createWind({ x: S.len(day ? 12 : 14), gust: S.len(22), seed });
    g.ps = createParticles({ capacity: 512, seed });
    g.em = defineEmitters(g.ps, {
      dust: { colors: [STONE[9], STONE[6]] },
      sparks: { colors: [CYAN[3], CYAN[2], CYAN[1]] },
      fire: { preset: 'sparks', colors: [WARM[3], YEL[3], WARM[1], RUST[5]], life: [0.3, 0.9], speed: [60, 190] },
      splash: { preset: 'sparks', colors: [TEAL[7], TEAL[5], STONE[13]], life: [0.3, 0.8], speed: [50, 160] },
      bubbles: { preset: 'bubbles', colors: [TEAL[6], STONE[13]] },
      steam: { preset: 'steam', colors: [STONE[11], STONE[9]], life: [2.2, 3.6], speed: [16, 30], size: [3, 6] },
      drip: { preset: 'drip', colors: [STONE[12]] },
      glint: { preset: 'sparks', colors: [RED[3], RED[2], WARM[3]], life: [0.25, 0.6], speed: [40, 110] },
      smoke: { preset: 'steam', colors: [STONE[5], STONE[3]], life: [1.0, 1.8], speed: [10, 22], size: [2, 4] },
    });
    g.col = createCollider({ tilemap: map });
    g.life = createLife({ wind: g.wind, particles: g.ps, events: app.events, collider: g.col, emit: g.em, view: [W, H], seed });
    if (full) L.lamps.forEach((/** @type {number} */ t, /** @type {number} */ i) => { lampAlive[i] = deadInit(t); });
    const allowNightLights = shouldLightNightProp(env);
    lampObjs = L.lamps.map((/** @type {number} */ t, /** @type {number} */ i) => {
      const x = t * 8 + 4 + px(7), y = L.roofY(t * 8 + 4) - px(55), flick = dark && (L.def.flickerLamps || []).includes(t);
      const lamp = g.life.add(createLamp({ x, y, color: SODIUM, intensity: 1.08, radius: px(150), model: flick ? 'neon' : 'steady', lit: lampAlive[i] && allowNightLights }));
      return { i, x, y, gx: t * 8 + 4 + px(6) + 1, gy: L.roofY(t * 8 + 4) - px(57) + 1, lamp };
    });
    g.life.add(createLamp({ x: L.goalX + 1, y: L.roofY(L.goalX) - px(42), color: hexToLinear(0x60ffc0), intensity: day ? 0.35 : 0.95, radius: px(90), model: 'steady' }));
    if (water && allowNightLights) for (const gp of L.gaps) {
      g.life.add(createLamp({ x: gp.x0 * 8 - 3, y: gp.rl * 8 - 20, color: RED_L, intensity: 1.05, radius: px(62), model: 'steady' }));
      g.life.add(createLamp({ x: (gp.x0 + gp.w) * 8 + 3, y: gp.rl * 8 - 20, color: GREEN_L, intensity: 1.05, radius: px(62), model: 'steady' }));
    }
    if (L.id === 'tetti') {
      for (const [b0, bw, bh, top] of L.blocks) if (bh >= 3) g.life.add(createLamp({ x: b0 * 8 + Math.round(bw * 8 * 0.3) + 4, y: top * 8 + bh * 8 - 18, color: SODIUM, intensity: 0.9, radius: px(60), model: 'steady' }));
    }
    if (water) for (let x = px(20); x < L.worldW - px(40); x += px(170) + Math.round(hash1(x, seed) * px(90))) {
      let ok = true;
      for (const gp of L.gaps) if (x + px(40) > gp.x0 * 8 - 20 && x < (gp.x0 + gp.w) * 8 + 16) ok = false;
      for (const [b0, bw] of L.blocks) if (x + px(40) > b0 * 8 && x < (b0 + bw) * 8) ok = false;
      if (ok) g.life.add(createBlades({ x, y: L.roofY(x), w: px(40), colors: day ? OLIVE.slice(1, 6) : TEAL.slice(1, 6), preset: 'grass', seed: seed + x }));
    }
    if (weather) g.life.add(createWeather(g.ps, { kind: weather, view: [W, H], colors: [STONE[13], STONE[10]], seed }));
    g.life.add(createCloudDrift({ x: 0, y: Math.round(H * 0.04), w: W * 3, h: Math.round(H * 0.2), count: 12, speed: S.len(9), kind: 'mix', size: [px(26), px(60)],
      colors: day ? [ROSE[5], WARM[2], LIME[11]] : [STONE[2], STONE[3], STONE[4]], plane: STACK.planes[1], seed }));
    if (day) g.life.add(createCloudDrift({ x: 0, y: Math.round(H * 0.2), w: W * 3, h: Math.round(H * 0.3), count: 18, speed: S.len(4), kind: 'wisp',
      size: [px(90), px(220)], colors: [SKY_DAY[6], SKY_DAY[9], SKY_DAY[12]], plane: STACK.planes[1], seed: seed + 77 }));
    else if (L.id === 'porto' || L.id === 'centrale') {
      const R = L.id === 'porto' ? SKY_NIGHT : SKY_STORM;
      g.life.add(createCloudDrift({ x: 0, y: Math.round(H * 0.12), w: W * 3, h: Math.round(H * 0.32), count: 16, speed: S.len(5), kind: 'wisp',
        size: [px(80), px(200)], colors: L.id === 'porto' ? [R[3], R[5], R[7]] : [R[2], R[4], R[5]], plane: STACK.planes[1], seed: seed + 77 }));
    }
    if (day) addCloth();
    addLivingWorld();
    g.bridge = bridgeLife(app.events, g.life, BRIDGE);
    g.dying = -1; g.hurtT = 0; g.hitFlashT = 0; g.recoilT = 0; g.prevVx = 0; g.wallJumpTrailT = 0; g.awningDip = null;
    g.impFrame.frames = 0; g.impFrame.t = 0;
    g.slide = 0; g.turnT = 0; g.idleT = 0; g.gest = 0; g.guns.length = 0; g.splashes.length = 0;
    if (full) g.corpses.length = 0;
    g.flareList.length = 0; g.arcs.length = 0; g.flares = full ? 3 : Math.max(g.flares, 2); g.reveal = 0; g.spot = 0;
    g.bn = 0; g.sn = 0; g.dn = 0; g.booms.length = 0; g.falls.length = 0; g.feath.length = 0; g.pfx.clear(); g.pfxUi.clear(); g.hp = 5; g.inv = 1; g.cool = 0; g.flash = 0; g.stop = 0; g.sink = 0; g.kneel = false; g.kneelK = 0; g.weapon = 0; g.falling = false;
    if (full) {
      g.deaths = 0; g.won = false; g.rank = null; g.rankSummary = null;
      scoreLoop.reset(startScore); g.score = scoreLoop.score;
      audioDir?.exitBoss?.({ fade: 0.5 });
      spawnEnemiesFn(ctx, troopers, spawnBoss);
      g.totalEnemies = g.enemies.filter((e) => !e.dead && e.kind !== 'capsule' && e.kind !== 'bosspart').length;
    }
    HERO_FIG.reset(g.ctl.anim.x, g.ctl.anim.y, 1);
    cam.snap(g.ctl.body);
  }

  const SOL = { ax: 0, ay: 0 };
  function solution(/** @type {any} */ e) {
    if (e.under) return null;
    const a = g.ctl.anim, m0x = a.x + a.facing * 12, m0y = a.y - HERO_H * 0.62;
    const dx = e.x - a.x, dy = eyY(e) - m0y;
    if (Math.hypot(dx, dy) > 210 || dy > 8) return null;
    const ang = Math.atan2(-dy, Math.abs(dx)), fx = Math.sign(dx) || a.facing;
    SOL.ax = ang > 1.18 ? 0 : fx; SOL.ay = ang > 0.39 ? -1 : 0;
    const mx = SOL.ax ? a.x + SOL.ax * 12 : m0x, my = SOL.ay ? m0y - 8 : m0y;
    const k = SOL.ax && SOL.ay ? 0.7071 : 1, vx = SOL.ax * k, vy = SOL.ay * k;
    for (let t = 0; t < 230; t += 3) {
      const x = mx + vx * t, y = my + vy * t;
      if (Math.abs(x - e.x) < 9 && Math.abs(y - eyY(e)) < 10) return SOL;
      if (map.rectSolid(Math.floor(x), Math.floor(y), 1, 1)) return null;
    }
    return null;
  }

  function frozenStep(/** @type {number} */ dt) {
    g.pfx.update(dt);
    g.pfxUi.update(dt);
    if (g.impFrame.frames > 0) {
      g.impFrame.t++;
      if (g.impFrame.t >= g.impFrame.frames) g.impFrame.frames = 0;
    }
    audioDir?.update(dt);
    cam.shake(dt);
  }

  function step(/** @type {number} */ dt, /** @type {any} */ input) {
    if (input && input.pressed('pause') && !g.won) {
      g.paused = !g.paused;
      if (audioDir) audioDir.setPause(g.paused);
      else app.audio?.setLowpass?.(g.paused ? 'pause' : 'off');
    }
    if (g.paused) return;
    g.tick++; g.t += dt; g.titleT = Math.max(0, g.titleT - dt);
    if (g.hitFlashT > 0) g.hitFlashT--;
    if (g.impFrame.frames > 0) {
      g.impFrame.t++;
      if (g.impFrame.t >= g.impFrame.frames) g.impFrame.frames = 0;
    }
    g.pfxUi.update(dt);
    audioDir?.update(dt);
    scoreLoop.update(dt);
    g.pfx.update(dt);
    const ctl = g.ctl, a = ctl.anim;
    for (const r of rafts) {
      r.ph += dt;
      r.solid.moveTo(r.x0 + (r.x1 - r.x0) * (0.5 + 0.5 * Math.sin(r.ph * 0.35)), r.wy - 4 + Math.round(Math.sin(r.ph * 1.7)));
      if (r.sail) r.sail.moveTo(Math.round(r.solid.x) + 13, Math.round(r.solid.y) - 27);
    }
    world.update(dt);
    if (g.sink > 0) {
      g.sink -= dt; g.pfx.update(dt);
      if (g.tick % 6 === 0) g.ps.burst(g.em.bubbles, a.x + (rng() - 0.5) * 8, g.sinkY + 4, 1);
      if (g.sink <= 0) { ctx.die('water'); feel.tick(); return; }
      g.life.update(dt, cam); g.ps.update(dt, g.col, g.wind.sample); cam.update(dt, ctl.body);
      feel.tick();
      return;
    }
    const dying = g.dying >= 0;
    if (dying) {
      g.dying += dt;
      if (g.dieMode === 1 && g.tick % 4 === 0) {
        g.ps.burst(g.em.sparks, a.x + (rngFx() - 0.5) * 10, a.y - 8 - rngFx() * 16, 2);
        g.arcs.push({ pts: [a.x - 9, a.y - 4 - rngFx() * 8, a.x - 2, a.y - 14 - rngFx() * 8, a.x + 4, a.y - 6, a.x + 10, a.y - 18 - rngFx() * 8], t: 0, x: a.x, y: a.y - 12 });
      }
      if (g.dying > (g.dieMode ? 1.1 : 1.7)) { g.deaths++; scoreLoop.onPlayerDeath(); reset(false); feel.tick(); return; }
    }
    const bossPilot = !!(g.pilot && g.boss && (g.boss.st === 'enter' || g.boss.st === 'fight' || g.boss.st === 'dying'));
    if (bossPilot && !dying) bossPilotThink(dt);
    let fight = false;
    if (g.pilot) for (const e of g.enemies) if (!e.dead && (e.x - a.x) * a.facing > -10 && Math.abs(e.x - a.x) < 160 && ctl.grounded && solution(e)) fight = true;
    if (g.pilot && !fight && !dying && !bossPilot) g.pilot.update(dt);
    const live = !!(input && !g.pilot && !dying);
    const ix = live ? input.axisX() : 0, iy = live ? input.axisY() : 0;
    const lock = !!(live && input.down('dash'));
    const jumpBuf = !!(live && input.buffered('jump', ctl.feel.INPUT_BUFFER));
    const jumpDownOrBuffered = !!(live && (input.down('jump') || jumpBuf));

    // Slide start (aim-lock or running down+jump on one-way catwalk bypasses slide)
    if (shouldStartSlide({
      live, lock, slide: g.slide, grounded: a.grounded, vx: a.vx,
      downPressed: !!(live && input.pressed('down')),
      onLadder: ctl.body.onLadder, onOneWay: ctl.body.onOneWay, jumpDownOrBuffered,
    })) {
      g.slide = SLIDE_FEEL.DURATION; g.slideDir = Math.sign(a.vx);
      play('slide', { x: a.x, y: a.y }); g.ps.burst(g.em.dust, a.x, a.y, 4);
    }
    // Slide jump-cancel / one-way catwalk drop-through cancel
    const slideCancel = resolveSlideCancel({ live, slide: g.slide, grounded: a.grounded, iy, onOneWay: ctl.body.onOneWay, jumpBuffered: jumpBuf });
    if (slideCancel !== 'none') {
      g.slide = 0;
      if (slideCancel === 'jump') ctl.vx = Math.sign(ctl.vx || g.slideDir) * Math.min(Math.abs(ctl.vx), SLIDE_FEEL.JUMP_CANCEL_CAP_VX);
    }
    if (g.slide > 0) { g.slide -= dt; if (!a.grounded || dying) g.slide = 0; }
    const wantDrop = !!(live && iy > 0 && a.grounded && ctl.body.onOneWay && jumpBuf);
    // Lock checked BEFORE kneel: holding lock stands tall for Lock + Down-Diagonal aim
    g.kneel = !!(live && !lock && !wantDrop && g.slide <= 0 && iy > 0 && a.grounded && a.state !== 'climb' && !ctl.body.onLadder && !(ctl.body.ladderBelowX === ctl.body.ladderBelowX))
      || (bossPilot && BP.kneel && a.grounded);
    if (live) { HOLD.src = input; HOLD.block = g.kneel || (lock && a.grounded); HOLD.turn = ix !== 0 && ix !== a.facing ? ix : 0; }
    if (g.slide > 0) { ctl.vx = g.slideDir * (SLIDE_FEEL.BASE_SPEED + SLIDE_FEEL.BURST_SPEED * (g.slide / SLIDE_FEEL.DURATION)); if (g.tick % 3 === 0) g.ps.burst(g.em.dust, a.x - g.slideDir * 4, a.y, 1); }
    const src = dying || g.slide > 0 ? NULL_INPUT : g.pilot ? (bossPilot ? BP : fight ? NULL_INPUT : g.pilot.input) : (input ? HOLD : NULL_INPUT);
    const fg = computeFallGravity(a.grounded, a.vy, src.down('jump'), GRAV_OUT);
    ctl.feel.GRAVITY = fg.gravity;
    ctl.feel.MAX_FALL = fg.maxFall;
    if (!(dying && g.dieMode === 1)) ctl.update(dt, src);
    if (GUST) {
      const T = g.t + 3, n = Math.floor(T / GUST.period), ph = T - n * GUST.period, s0 = GUST.period - GUST.len, w0 = s0 - GUST.warn;
      g.gustDir = n % 2 ? 1 : -1;
      g.gustK = ph >= s0 ? Math.max(0, Math.min(1, (ph - s0) / GUST.len * 5, (1 - (ph - s0) / GUST.len) * 4)) : 0;
      g.gustWarn = ph >= w0 && ph < s0 ? (ph - w0) / GUST.warn : 0;
      g.wind.baseX = S.len(12) * (1 - g.gustK) + g.gustDir * (S.len(95) * g.gustK + S.len(30) * g.gustWarn);
      g.wind.gust = S.len(22) + S.len(30) * g.gustK;
      if (g.gustWarn > 0 && g.gustN !== n) { g.gustN = n; play('slide', { x: a.x, y: a.y - 30, gain: 0.32, pitch: 0.65 }); }
      if (g.gustK > 0 && !dying && g.sink <= 0)
        ctl.vx = clamp(ctl.vx + g.gustDir * GUST.push * g.gustK * dt * (a.grounded ? 0.25 : 1), -210, 210);
    }
    if (g.trampo) {
      const held = src.down('jump'), v = held ? 440 : g.trampo.speed * 0.55;
      if (held || v > 150) {
        ctl.vy = -v; g.bounceT = 0.25;
        g.awningDip = { x0: g.trampo.x0, x1: g.trampo.x1, ty: g.trampo.y, t: 0 };
        g.life.impact(g.trampo.x, g.trampo.y + 4, 16, 220);
        g.ps.burst(g.em.dust, g.trampo.x, g.trampo.y, 4);
        play('jump', { x: g.trampo.x, y: g.trampo.y, gain: 0.8 });
      }
      g.trampo = null;
    }
    g.bounceT = Math.max(0, g.bounceT - dt);
    if (g.awningDip) { g.awningDip.t += dt; if (g.awningDip.t > 0.45) g.awningDip = null; }
    let wantFire = false;
    g.ax = a.facing; g.ay = 0;
    if (demo) {
      let best = 1e9, bx = 0, by = 0;
      for (const e of g.enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.x - a.x, eyY(e) - a.y);
        if (d >= best || (e.x - a.x) * a.facing < -12) continue;
        const sol = solution(e);
        if (!sol) continue;
        best = d; wantFire = true; bx = sol.ax; by = sol.ay;
      }
      if (wantFire) { g.ax = bx; g.ay = by; }
    } else if (live) {
      wantFire = input.down('attack');
      computeAim8Way({ ix, iy, facing: a.facing, lock, kneel: g.kneel, grounded: a.grounded, slide: g.slide > 0 }, AIM_OUT);
      g.ax = AIM_OUT.ax; g.ay = AIM_OUT.ay;
    }
    if (g.slide > 0) { g.ay = 0; g.ax = a.facing; }
    if (dying) wantFire = false;
    setAim(AIM, g.ax, g.ay);
    g.inv = Math.max(0, g.inv - dt);
    g.kneelK = clamp(g.kneelK + (g.kneel ? dt : -dt) * 12, 0, 1);
    g.kick = Math.max(0, g.kick - dt * 30); KICK.k = g.kick;
    g.recoilT = Math.max(0, g.recoilT - dt);
    g.wallJumpTrailT = Math.max(0, g.wallJumpTrailT - dt);
    // Single-build hero update: kneel + gestures + recoil + aimArmsOnPose run BEFORE ONE R.build()
    HERO_ANIM.x = a.x; HERO_ANIM.y = a.y; HERO_ANIM.vx = a.vx; HERO_ANIM.vy = a.vy;
    HERO_ANIM.facing = a.facing; HERO_ANIM.grounded = a.grounded;
    HERO_ANIM.state = g.slide > 0 ? 'slide' : a.state;
    HERO_OVERLAY.trail = g.wallJumpTrailT > 0;
    HERO_OVERLAY.dt = dt;
    HERO_OVERLAY.wantFire = wantFire;
    HERO_OVERLAY.lock = lock;
    HERO_FIG.update(dt, HERO_ANIM, HERO_OVERLAY, g.wind.sample);

    // Footstep dust / wet rain splashes on run contacts
    if (a.state === 'run' && a.grounded) {
      const ph = Math.floor(HERO_FIG.states.phase * 2);
      if (ph !== g.stepPh) {
        g.stepPh = ph;
        play('step', { x: a.x, y: a.y });
        g.ps.burst(weather === 'rain' ? g.em.splash : g.em.dust, a.x - a.facing * 2, a.y, 2);
      }
    }
    // Direction-reversal skid dust
    if (a.grounded && Math.abs(g.prevVx) > 65 && ix !== 0 && Math.sign(ix) !== Math.sign(g.prevVx)) {
      g.ps.burst(g.em.dust, a.x + Math.sign(g.prevVx) * 4, a.y, 4);
    }
    // Wall-slide friction sparks
    if (ctl.wallSliding && a.vy > 15 && (g.tick % 4 === 0)) {
      g.ps.burst(g.em.sparks, a.x + a.facing * 5, a.y - 16, 2);
    }
    g.prevVx = a.vx;

    g.cool -= dt;
    if (wantFire && g.cool <= 0 && !g.won && !dying) {
      const m = muzzle();
      g.reveal = 0.4;
      g.recoilT = g.weapon ? 0.11 : 0.08;
      // 8-way centered-origin PixelFX muzzle flash (including straight up ax===0; plasma spread has zero brass shell)
      if (g.t - g.muzT >= (g.weapon ? 0.18 : 0.10)) {
        g.muzT = g.t;
        g.pfx.spawn(fxBlasterCentered, m.x, m.y, {
          angle: Math.atan2(g.ay, g.ax),
          mode: g.weapon ? 'spread' : 'blaster',
          palette: g.weapon ? biomePals.spread : biomePals.blaster,
          seed: fxSeed(g.tick, 811),
        }, 0.92);
      }
      scatterBirds(m.x, m.y, 140);
      if (g.weapon === 1) {
        const base = Math.atan2(g.ay, g.ax);
        for (const d of [-0.4, -0.2, 0, 0.2, 0.4]) fire(m.x, m.y, Math.cos(base + d) * 290, Math.sin(base + d) * 290, 0, 1);
        g.cool = 0.22; g.flash = 4; g.kick = 3;
        cam.kick(-g.ax * 1.4, -g.ay * 1.0);
        play('shot_spread', { x: m.x, y: m.y });
      } else {
        const k = g.ax && g.ay ? 0.7071 : 1;
        fire(m.x, m.y, g.ax * 340 * k, g.ay * 340 * k, 0);
        g.cool = 0.12; g.flash = 3; g.kick = 2;
        play('shot', { x: m.x, y: m.y });
      }
    }
    if (g.flash > 0) g.flash--;
    const hbHero = heroHurtbox(a, g.kneel, g.slide, g.hurtbox);
    for (let i = g.bn - 1; i >= 0; i--) {
      let ox = g.bx[i], oy = g.by[i];
      if (g.bt[i] === 0 && g.bo[i] === 0) {
        const sp = Math.hypot(g.bvx[i], g.bvy[i]) || 1, back = Math.abs(ox - a.x) + 3;
        ox -= g.bvx[i] / sp * back; oy -= g.bvy[i] / sp * back;
      }
      g.bt[i] += dt; g.bx[i] += g.bvx[i] * dt; g.by[i] += g.bvy[i] * dt;
      const x = g.bx[i], y = g.by[i];
      const wall = map.rectSolid(Math.floor(x), Math.floor(y), 1, 1);
      if (g.bt[i] > (g.bw[i] ? 0.62 : 1.6) || x < 0 || x > L.worldW || y < -20 || y > L.worldH || wall) {
        if (wall) {
          g.ps.burst(g.em.sparks, x, y, 3);
          if (g.bo[i] === 0) { play('hit_metal', { x, y, gain: 0.5 }); pfxHit(x, y, g.bvx[i], g.bw[i]); }
        }
        killBullet(i); continue;
      }
      if (water && g.bvy[i] > 0) {
        const gp = gapAt(x);
        if (gp && y > gp.rl * 8 + WATER_D) { g.ps.burst(g.em.splash, x, gp.rl * 8 + WATER_D, 4); killBullet(i); continue; }
      }
      if (g.bo[i] === 0 && dark) {
        let broke = false;
        for (const lo of lampObjs) if (lampAlive[lo.i] && segHit(ox, oy, x, y, lo.gx, lo.gy, 3, 3)) { breakLamp(lo); broke = true; break; }
        if (broke) { killBullet(i); continue; }
      }
      if (g.bo[i] === 0) {
        let hit = false;
        for (const e of g.enemies) {
          if (e.dead || e.under) continue;
          const hw = e.hw ?? (e.kind === 'trooper' ? 6 : 9), hh = e.hh ?? (e.kind === 'trooper' ? 15 : 9), cy = e.kind === 'trooper' ? e.y - TROOP_H * 0.5 : eyY(e);
          if (segHit(ox, oy, x, y, e.x, cy, hw, hh)) {
            e.hp--; e.hitT = 0.1; e.flinch = 0.12; e.alert = 2.5; hit = true;
            e.kbx = (e.kbx || 0) + Math.sign(g.bvx[i]) * (e.kind === 'turret' || e.kind === 'bosspart' ? 0 : e.kind === 'trooper' ? 40 : 70);
            e.kby = (e.kby || 0) + Math.sign(g.bvy[i]) * (e.kind === 'drone' || e.kind === 'capsule' || e.kind === 'searcher' ? 50 : 0);
            const hitDir = Math.sign(g.bvx[i]) || 1;
            g.ps.burst(g.em.sparks, x, y, 4); pfxHit(x, y, g.bvx[i], g.bw[i]);
            play('hit_metal', { x, y });
            if (e.hp <= 0) {
              e.dead = true;
              const killPreset = g.bw[i] ? 'spreadKill' : 'blasterKill';
              if (e.kind === 'capsule') { addBonus(50, { x: e.x, y: cy - 6 }); explode(e.x, cy, 0, { plasma: true }); ctx.dropItem('spread', e.x, cy); }
              else if (e.kind === 'bosspart') {
                bossPartDown(ctx, e);
                const allDead = !!(g.boss && g.boss.parts && g.boss.parts.every((/** @type {any} */ q) => q.dead));
                triggerImpactFrame(e.x, cy, allDead ? 3 : 2);
              }
              else {
                const pts = e.kind === 'drone' ? 100 : e.kind === 'turret' || e.kind === 'gull' ? 150 : e.kind === 'searcher' ? 300 : e.kind === 'diver' ? 250 : 200;
                addKill(pts, { x: e.x, y: cy - 6 });
                if (e.kind === 'trooper') { ctx.killTrooper(e); feel.trigger(killPreset, { x: e.x, y: cy, dir: hitDir }); }
                else if (e.kind === 'diver') { g.ps.burst(g.em.splash, e.x, e.wy, 16); g.pfx.spawn(splashFx, e.x, e.wy, { stone: false, palette: PFX_WATER, seed: fxSeed(g.tick, 503) }, 0.7); g.ps.burst(g.em.bubbles, e.x, e.wy + 4, 6); play('splash', { x: e.x, y: e.wy }); feel.trigger(killPreset, { x: e.x, y: e.wy, dir: hitDir }); }
                else if (e.kind === 'gull') { ctx.downGull(e); feel.trigger(killPreset, { x: e.x, y: cy, dir: hitDir, hitstop: 1 }); }
                else { explode(e.x, cy, 1, { noFeel: true, plasma: e.kind === 'drone' || e.kind === 'searcher' }); feel.trigger(killPreset, { x: e.x, y: cy, dir: hitDir, trauma: 0.28 }); audioDir?.duckFor?.('explosion'); }
                if (rng() < 0.25) ctx.dropItem('heart', e.x, cy - 4);
                else if (dark && rng() < 0.3) ctx.dropItem('flare', e.x, cy - 4);
              }
            } else {
              feel.trigger(g.bw[i] ? 'spreadHit' : 'blasterHit', { x, y, dir: hitDir });
            }
            break;
          }
        }
        if (!hit && g.boss && bossArmor(x, y)) {
          g.ps.burst(g.em.sparks, x, y, 2);
          g.pfx.spawn(fxRicochet, x, y, { flip: g.bvx[i] > 0, angle: Math.atan2(-g.bvy[i], -g.bvx[i]) * 0.25, seed: fxSeed(g.tick, 937 + i) }, 0.85);
          feel.trigger('armorRicochet', { x, y, dir: Math.sign(g.bvx[i]) || 1 });
          if ((g.tick & 3) === 0) play('hit_metal', { x, y, gain: 0.35, pitch: 1.35 });
          hit = true;
        }
        if (hit) { killBullet(i); continue; }
      } else {
        if (pointInHurtbox(x, y, hbHero)) { killBullet(i); ctx.hurtHero(x); }
      }
    }
    if (dark) {
      const hx = a.x, hy = a.y - 16; let lv = 0;
      for (const lo of lampObjs) if (lampAlive[lo.i]) { const d = Math.hypot(hx - lo.x, (hy - lo.y) * 0.7); lv += 1.3 * Math.max(0, 1 - d / 100) ** 1.5; }
      for (const f of g.flareList) { const d = Math.hypot(hx - f.x, hy - f.y); lv += 1.5 * Math.max(0, 1 - d / 100) ** 1.5 * Math.min(1, f.burn / 1.5); }
      lv += g.flashK * 1.2 + (g.reveal > 0 ? 1 : 0) + (g.spot > 0 ? 1 : 0);
      for (const bm of g.booms) if (bm.t < 0.4 && Math.hypot(bm.x - hx, bm.y - hy) < 130) lv += 1;
      g.light = lv; g.seen = lv > 0.3;
      g.reveal = Math.max(0, g.reveal - dt); g.spot = Math.max(0, g.spot - dt);
      g.flareCd = Math.max(0, g.flareCd - dt);
      let throwIt = !!(input && !g.pilot && input.pressed('interact'));
      if (g.pilot && g.flareCd <= 0) for (const e of g.enemies) if (!e.dead && (e.x - a.x) * a.facing > 70 && (e.x - a.x) * a.facing < 190) { throwIt = true; break; }
      if (throwIt && g.flares > 0 && g.flareCd <= 0) { throwFlareFn(ctx); if (g.pilot) g.flareCd = 10; }
      for (let i = g.flareList.length - 1; i >= 0; i--) {
        const f = g.flareList[i]; f.t += dt; f.burn -= dt;
        if (f.burn <= 0 || f.y > L.worldH + 10) { g.flareList.splice(i, 1); continue; }
        if (!f.rest) {
          f.vy = Math.min(300, f.vy + 520 * dt);
          const nx = f.x + f.vx * dt, ny = f.y + f.vy * dt;
          if (map.rectSolid(Math.floor(nx), Math.floor(f.y), 1, 1)) f.vx *= -0.4; else f.x = nx;
          if (f.vy > 0 && map.rectSolid(Math.floor(f.x), Math.floor(ny + 1), 1, 1)) {
            if (f.vy < 90) { f.rest = true; f.vy = 0; f.vx = 0; f.y = Math.floor((ny + 1) / 8) * 8 - 1; } else { f.vy *= -0.35; f.vx *= 0.55; }
          } else f.y = ny;
        }
        if (g.tick % 3 === 0) g.ps.burst(g.em.fire, f.x, f.y - 1, 1);
        if (g.tick % 13 === 0) g.ps.burst(g.em.steam, f.x, f.y - 3, 1);
      }
      g.ltT -= dt;
      if (g.ltT <= 0) {
        g.ltT = 5 + rng() * 7; g.flashSeq = 0; g.thunderT = 0.3 + rng() * 1.3;
        const c = /** @type {any} */ (cam), cx = (c.x ?? a.x - W / 2), cy = (c.y ?? a.y - H / 2);
        let x = cx + 40 + rng() * (W - 80), y = cy - 10; const pts = [x, y];
        while (y < cy + H * 0.55) { y += 8 + rng() * 10; x += (rng() - 0.5) * 18; pts.push(x, y); }
        g.bolt = pts;
      }
      if (g.flashSeq >= 0) {
        const t = (g.flashSeq += dt);
        g.flashK = t < 0.07 ? 1 : t < 0.13 ? 0.15 : t < 0.2 ? 0.85 : Math.max(0, 0.85 - (t - 0.2) * 2.4);
        if (t > 0.6) { g.flashSeq = -1; g.flashK = 0; }
      }
      if (g.thunderT > 0 && (g.thunderT -= dt) <= 0) { play('thunder', { gain: 0.9 }); rumble(0.25, 0.5, 450); cam.addTrauma(0.1); }
      if (envBase) {
        const k = g.flashK;
        E.sun.intensity = envBase.sun * (1 + 7 * k);
        for (let j = 0; j < 3; j++) {
          E.ambient.near[j] = envBase.near[j] * (1 + 5 * k); E.ambient.far[j] = envBase.far[j] * (1 + 5 * k);
          E.sky.top[j] = envBase.top[j] * (1 + 16 * k); E.sky.bottom[j] = envBase.bottom[j] * (1 + 12 * k);
        }
      }
      for (const gp of L.gaps) {
        const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8;
        if (Math.abs(X0 - a.x) > 300 || gp.deco.pipe) continue;
        if (rng() < dt * 0.6) {
          const y = L.worldH - 12 - rng() * 8, x0 = X0 + 8 + rng() * 8, x1 = X1 - 6 - rng() * 8, pts = [x0, y];
          for (let k = 1; k < 7; k++) pts.push(x0 + (x1 - x0) * k / 7, y + (rng() - 0.5) * 12);
          pts.push(x1, y + (rng() - 0.5) * 4);
          g.arcs.push({ pts, t: 0, x: (x0 + x1) / 2, y });
          play('zap', { x: (x0 + x1) / 2, y, gain: 0.6 });
        }
      }
      for (let i = g.arcs.length - 1; i >= 0; i--) if ((g.arcs[i].t += dt) > 0.16) g.arcs.splice(i, 1);
    }
    stepEnemies(ctx, dt, dying);
    if (g.boss) bossStep(dt);
    stepItems(ctx, dt, dying);
    for (let i = g.booms.length - 1; i >= 0; i--) { g.booms[i].t += dt; if (g.booms[i].t > 0.7) g.booms.splice(i, 1); }
    stepCorpsesAndGuns(ctx, dt);
    if (weather) {
      const c = /** @type {any} */ (cam), cx = (c.x ?? a.x - W / 2);
      for (let k = 0; k < 3 && g.splashes.length < 70; k++) {
        const x = Math.floor(cx + rngFx() * W), y = L.topY(x);
        if (y > 0) g.splashes.push([x, y, 0]);
      }
      for (let i = g.splashes.length - 1; i >= 0; i--) if ((g.splashes[i][2] += dt) > 0.16) g.splashes.splice(i, 1);
    }
    for (let i = g.sn - 1; i >= 0; i--) {
      g.st[i] += dt;
      if (g.st[i] > g.sl[i]) { const j = --g.sn; g.sx[i] = g.sx[j]; g.sy[i] = g.sy[j]; g.svx[i] = g.svx[j]; g.svy[i] = g.svy[j]; g.st[i] = g.st[j]; g.sl[i] = g.sl[j]; g.sr[i] = g.sr[j]; continue; }
      if (g.st[i] < 0) continue;
      g.svx[i] *= 1 - 2.2 * dt; g.svy[i] = g.svy[i] * (1 - 2.2 * dt) - 22 * dt;
      g.sx[i] += (g.svx[i] + g.wind.at(g.sx[i], g.sy[i]) * 0.6) * dt; g.sy[i] += g.svy[i] * dt;
    }
    for (let i = g.dn - 1; i >= 0; i--) {
      g.dt[i] += dt; g.dvy[i] += 520 * dt;
      const nx = g.dx[i] + g.dvx[i] * dt, ny = g.dy[i] + g.dvy[i] * dt;
      if (map.rectSolid(Math.floor(nx), Math.floor(ny), 1, 1)) { g.dvy[i] *= -0.35; g.dvx[i] *= 0.6; } else { g.dx[i] = nx; g.dy[i] = ny; }
      if (g.dt[i] > 2.2) { const j = --g.dn; g.dx[i] = g.dx[j]; g.dy[i] = g.dy[j]; g.dvx[i] = g.dvx[j]; g.dvy[i] = g.dvy[j]; g.dt[i] = g.dt[j]; g.ds[i] = g.ds[j]; }
    }
    if (water && weather) {
      if (g.tick % 3 === 0) for (const gp of L.gaps) {
        const x0 = gp.x0 * 8, x1 = (gp.x0 + gp.w) * 8;
        if (Math.abs(x0 - a.x) < 300 && g.ripples.length < 40) g.ripples.push([x0 + 2 + rng() * (x1 - x0 - 4), gp.rl * 8 + WATER_D, 0]);
      }
      for (let i = g.ripples.length - 1; i >= 0; i--) { g.ripples[i][2] += dt; if (g.ripples[i][2] > 0.5) g.ripples.splice(i, 1); }
    }
    if (!water) for (const gp of L.gaps) {
      const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8;
      if (Math.abs(X0 - a.x) > 300) continue;
      if ((g.tick + gp.x0 * 7) % 14 === 0) g.ps.burst(g.em.steam, X0 + 8 + rng() * (X1 - X0 - 10), L.worldH - 18, 1);
      if ((g.tick + gp.x0 * 13) % 47 === 0) g.ps.burst(g.em.drip, rng() < 0.5 ? X0 - 3 : X1 + 3, (rng() < 0.5 ? gp.rl : gp.rr) * 8 + 4, 1);
    }
    if (!water && !g.falling && !a.grounded && gapAt(a.x) && a.y > L.roofMin + 40) { g.falling = true; play('fall', { x: a.x, y: a.y }); }
    for (const t of L.lamps) if (a.x > t * 8 && t * 8 > g.spawnX) g.spawnX = t * 8;
    if (water) {
      const gp = gapAt(a.x);
      if (gp && a.y > gp.rl * 8 + WATER_D + 2) {
        g.sink = 0.9; g.sinkY = gp.rl * 8 + WATER_D; g.ps.burst(g.em.splash, a.x, g.sinkY, 22); g.pfx.spawn(splashFx, a.x, g.sinkY, { stone: false, palette: PFX_WATER, seed: fxSeed(g.tick, 509) }, 0.85);
        play('splash', { x: a.x, y: g.sinkY }); rumble(0.5, 0.8, 200); cam.addTrauma(0.2);
        feel.tick();
        return;
      }
    }
    if (dark && gapAt(a.x) && a.y > L.worldH - 14 && g.dying < 0) {
      g.ps.burst(g.em.sparks, a.x, a.y - 10, 24);
      g.arcs.push({ pts: [a.x - 14, a.y - 4, a.x - 6, a.y - 16, a.x, a.y - 6, a.x + 7, a.y - 18, a.x + 14, a.y - 5], t: 0, x: a.x, y: a.y - 10 });
      play('zap', { x: a.x, y: a.y }); ctx.die('zap'); feel.tick(); return;
    }
    if (a.y > L.worldH + 30) { ctx.die('void'); feel.tick(); return; }
    audioDir?.lowHpTick?.(g.hp, dt, { active: !dying && !g.won && g.sink <= 0 });
    if (!g.won && a.x >= L.goalX - 4 && (!g.boss || g.boss.st === 'dead')) {
      g.won = true; g.wonT = 0;
      addBonus(Math.max(0, 500 - g.deaths * 50));
      const parTimes = /** @type {Record<string, number>} */ ({ porto: 55, tetti: 60, centrale: 115, pescatori: 95 });
      g.rankSummary = scoreLoop.summarize({ parTime: parTimes[L.id] ?? 90, totalEnemies: g.totalEnemies });
      g.rank = g.rankSummary.rank;
      audioDir?.duckFor?.('stinger');
      app.audio?.stinger?.('win');
      if (!demo && !opts.quiet) {
        let savedName = 'ROS';
        try {
          const raw = globalThis.localStorage?.getItem('rungun.punteggi');
          if (raw) { const p = JSON.parse(raw); if (p && p.ultimo_nome) savedName = p.ultimo_nome; }
        } catch { /* ignore */ }
        saveScoreWithRank({ livello: L.id, nome: savedName, punti: g.score, rank: g.rankSummary.rank }).catch(() => {});
      }
    }
    if (g.won) g.wonT += dt;
    g.life.actor(ctl.body, a.vx, a.vy);
    g.life.update(dt, cam);
    g.ps.update(dt, g.col, g.wind.sample);
    const canPeek = live && a.grounded && Math.abs(a.vx) < 4 && !wantFire && !lock && g.slide <= 0
      && !ctl.body.onLadder && !(ctl.body.ladderBelowX === ctl.body.ladderBelowX) && !g.won;
    /** @type {any} */ (ctl.body).camLook = canPeek ? iy : 0;
    /** @type {any} */ (ctl.body).camHoldLook = g.hurtT > 0 || dying;
    cam.update(dt, ctl.body);
    feel.tick();
  }

  const LP = { x: 0, y: 0 };
  function wetGlint(/** @type {any} */ r, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ color, /** @type {number} */ al) {
    const ph = Math.floor(g.t * 7);
    for (let row = 0; row < 2; row++) for (let k = -w; k < w; k += 2) {
      if (hash1(k * 7 + row * 131 + ph * 17 + (x | 0), 3) < 0.45) continue;
      r.fx.rect(Math.round(x + k), y + row, 2, 1, color, al * (1 - Math.abs(k) / w) * (row ? 0.5 : 1));
    }
  }
  function drawAmbient(/** @type {any} */ r) {
    const a = g.ctl.anim, b = r.batch, c = r.camera, near = (/** @type {number} */ x) => Math.abs(x - a.x) < W * 0.7;
    r.fx.style({ blend: 'alpha', lit: true, gain: 1, z: 0, air: true });
    for (const [x, y, t] of g.splashes) {
      const f = Math.floor(t / 0.054);
      if (f === 0) r.fx.pixel(x, y - 1, STONE[16], 0.8);
      else if (f === 1) { r.fx.pixel(x - 1, y - 2, STONE[16], 0.7); r.fx.pixel(x + 1, y - 2, STONE[16], 0.7); }
      else { r.fx.pixel(x - 2, y - 1, STONE[14], 0.5); r.fx.pixel(x + 2, y - 1, STONE[14], 0.5); }
    }
    r.fx.style({ air: false });
    const fk = L.def.flickerSign, sg = !dark && fk !== undefined ? L.signs[fk] : null;
    let signOff = false;
    if (sg) {
      const cyc = (g.t + 2.1) % 6.5;
      signOff = cyc < 1.1 && (Math.floor(cyc * 13) % 3 !== 1);
      if (signOff) { r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: Z.WALL - 0.021 }); r.fx.rect(sg.x - 1, sg.y - 1, sg.w + 2, sg.h + 2, STONE[1], 0.93); }
    }
    if (!dark && shouldLightNightProp(env)) {
      for (const q of L.signs) {
        if (q === sg && signOff) continue;
        if (q.x + q.w < c.x - 80 || q.x > c.x + W + 80) continue;
        addAreaLight(r, { shape: 'rect', x: q.x, y: q.y, w: q.w, h: q.h, edges: 'tb', offset: 2, samples: 2, color: q.light, intensity: 0.32, radius: px(64), soft: true, gi: 0.45 });
      }
    }
    const par = STACK.planes[0].parallax;
    r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: STACK.planes[0].z - 0.01 });
    for (const [lx, ly] of L.blinks) {
      if ((g.t + lx * 0.0137) % 1.6 < 1.0) continue;
      liveFromLayer(LP, lx, ly, par, c);
      if (LP.x < c.x - 4 || LP.x > c.x + W + 4) continue;
      r.fx.rect(LP.x, LP.y, 2, 2, STONE[2], 1);
    }
    r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0, on: [Z.SURFACE - 0.04, Z.SURFACE + 0.04] });
    if (!day) L.lamps.forEach((/** @type {number} */ t, /** @type {number} */ i) => {
      const x = t * 8 + 4 + px(7);
      if (!near(x) || (dark && !lampAlive[i])) return;
      const y = L.topY(x); if (y > 0) wetGlint(r, x, y, 12, WARM[2], 0.55);
    });
    if (!dark && !day) for (const q of L.signs) {
      if (q === sg && signOff) continue;
      const x = q.x + q.w / 2, y = L.topY(x);
      if (near(x) && y > 0) wetGlint(r, x, y, Math.max(10, q.w / 2), q.ramp[2], 0.35);
    }
    if (!day && near(L.goalX)) wetGlint(r, L.goalX + 1, L.topY(L.goalX + 1), 10, TEAL[6], 0.45);
    for (const f of g.flareList) if (f.rest) wetGlint(r, f.x, Math.round(f.y) + 1, 14, RED[3], 0.5 * Math.min(1, f.burn / 1.5));
    r.fx.style({ on: null });
    if (water) {
      r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0 });
      const ph = Math.floor(g.t * 6);
      if (shouldLightNightProp(env)) {
        for (const gp of L.gaps) {
          const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, wy = gp.rl * 8 + WATER_D;
          if (!near(X0)) continue;
          r.fx.streak(X0 + 3, wy + 2, 12, 1, RED[2], 0.55, gp.x0, ph); r.fx.streak(X1 - 3, wy + 2, 12, 1, GREEN[2], 0.55, gp.x0 + 7, ph);
        }
        for (const bu of buoys) if (((g.t + bu.ph) % 1.6) < 0.5) r.fx.streak(bu.x, bu.wy + 2, 10, 1, (bu.green ? GREEN : RED)[2], 0.6, bu.ph * 9, ph);
      }
      if (day) for (const gp of L.gaps) {
        const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, wy = gp.rl * 8 + WATER_D;
        if (!near(X0)) continue;
        for (let k = 0; k < 9; k++) {
          if (((g.t * 2.3 + k * 0.37) % 1.4) > 0.8) continue;
          const x = X0 + 2 + ((k * 37 + g.t * (6 + k)) % (X1 - X0 - 6)), y = wy + 2 + (k % 4) * 3;
          r.fx.rect(Math.round(x), y, 2 + (k % 3), 1, k % 3 ? WARM[2] : WARM[3], 0.7);
        }
      }
    }
    if (GUST && (g.gustK > 0.05 || g.gustWarn > 0.3)) {
      r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0, air: true });
      const k = Math.max(g.gustK, g.gustWarn * 0.3), n = Math.round(2 + 6 * k);
      for (let i = 0; i < n; i++) {
        const sp = 220 + (i % 5) * 40, len = Math.round(4 + 10 * k + (i % 3) * 3);
        const x = c.x + ((((i * 97 + g.t * sp * g.gustDir) % (W + 60)) + W + 60) % (W + 60)) - 30, y = c.y + 16 + ((i * 53) % Math.round(H * 0.4));
        r.fx.rect(Math.round(x), y, len, 1, LIME[10], 0.07 + 0.12 * k);
      }
      r.fx.style({ air: false });
    }
    if (L.id === 'tetti') for (const gp of L.gaps) {
      if (!gp.deco.wash || !near(gp.x0 * 8)) continue;
      const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, tl = gp.rl * 8, tr = gp.rr * 8;
      b.style(ST_ROPE);
      for (let k = 0; k < 2; k++) {
        const y0 = tl + 10 + k * 22, y1 = tr + 12 + k * 22;
        const w = clamp(g.wind.at((X0 + X1) / 2, y0) * 0.05, -2.5, 2.5) + Math.sin(g.t * 1.4 + k * 1.7 + gp.x0) * 0.9;
        const sag = 6 + Math.round(Math.abs(w) * 0.7), n = Math.round((X1 - X0 + 3) / 3);
        let lx = X0 - 2, ly = y0;
        for (let i = 1; i <= n; i++) {
          const t = i / n, x = X0 - 2 + (X1 + 3 - X0) * t, y = y0 + (y1 - y0) * t + sag * 4 * t * (1 - t);
          b.line(Math.round(lx), Math.round(ly), Math.round(x), Math.round(y), 1, STONE[7]); lx = x; ly = y;
        }
        for (let i = 0; i < 4; i++) {
          if (hash1(gp.x0 * 5 + i + k * 9, seed) < 0.25) continue;
          const t = (i + 0.7) / 4.4, x = Math.round(X0 + (X1 - X0) * t), y = Math.round(y0 + (y1 - y0) * t + sag * 4 * t * (1 - t));
          const cw = 4 + (i & 1), ch = 5 + (i % 3), top = Math.ceil(ch / 2), col = [MAG[1], CYAN[0], YEL[1], STONE[8], RED[1]][(gp.x0 + i + k) % 5];
          b.rect(x - 2, y + 1, cw, top, col);
          b.rect(x - 2 + Math.round(w * (0.5 + 0.15 * (i & 1))), y + 1 + top, cw, ch - top, col);
        }
      }
    }
  }

  function draw(/** @type {any} */ r) {
    const a = g.ctl.anim, b = r.batch;
    g.life.draw(b, 0, r.camera);
    for (const rf of rafts) {
      const x = Math.round(rf.solid.x), y = Math.round(rf.solid.y);
      if (rf.boat) {
        b.style(ST_WOOD);
        b.rect(x - 2, y - 2, rf.bw + 4, 2, WOOD[4]);
        b.rect(x, y, rf.bw, 4, LIME[11]); b.rect(x + 2, y + 4, rf.bw - 4, 2, LIME[9]); b.rect(x + 5, y + 6, rf.bw - 10, 1, LIME[6]);
        b.rect(x, y + 1, rf.bw, 1, SEA[5]);
        b.rect(x + rf.bw, y - 5, 2, 7, LIME[11]); b.rect(x - 2, y - 3, 2, 5, LIME[11]);
        b.rect(x + rf.bw - 6, y + 2, 2, 1, RED[2]);
        b.rect(x + 12, y - 28, 1, 28, WOOD[3]); b.rect(x + 11, y - 28, 3, 1, WOOD[5]);
        b.style(ST_ROPE); b.line(x + 12, y - 27, x + rf.bw, y - 4, 1, STONE[7]);
        continue;
      }
      b.style(ST_WOOD);
      b.rect(x, y, 24, 3, WOOD[4]); b.rect(x + 1, y + 3, 22, 2, WOOD[2]);
      b.style(ST_ENEMY_F); for (let k = x + 5; k < x + 24; k += 6) b.rect(k, y, 1, 3, WOOD[1]);
      b.style(ST_WOOD); b.rect(x + 17, y - 7, 5, 7, RUST[4]); b.rect(x + 17, y - 5, 5, 1, RUST[6]);
    }
    for (const bu of buoys) {
      const bob = Math.round(Math.sin(g.t * 1.6 + bu.ph) * 1.5), x = Math.round(bu.x), y = bu.wy + bob;
      const ramp = bu.green ? GREEN : RED;
      b.style(ST_WOOD);
      b.rect(x - 4, y - 3, 9, 4, ramp[1]); b.rect(x - 2, y - 9, 5, 6, ramp[1]); b.rect(x - 2, y - 6, 5, 1, STONE[13]);
      b.rect(x, y - 13, 1, 4, STONE[6]);
      if (((g.t + bu.ph) % 1.6) < 0.5) {
        b.style(ST_LAMP); b.rect(x - 1, y - 15, 3, 2, ramp[3]);
        if (shouldLightNightProp(env)) r.addLight({ x, y: y - 14, color: bu.green ? GREEN_L : RED_L, intensity: 1.1, radius: 56, kind: 'point', gi: 0.35 });
      }
    }
    // PixelFX back pass (scorch, behind-actor shockwaves & smoke wrap behind hero/enemies/bosses)
    g.pfx.draw(r.fx, 'back');
    // Awning spring dip visual feedback on Pescatori market stalls
    if (g.awningDip) {
      const ad = g.awningDip, dip = Math.round(Math.sin(ad.t * 28) * Math.exp(-ad.t * 8) * 3.5);
      if (dip !== 0) {
        r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: Z.PROP - 0.01 });
        r.fx.rect(ad.x0 + 2, ad.ty + dip, Math.max(4, ad.x1 - ad.x0 - 4), 2, WARM[3], 0.75);
      }
    }
    if (g.sink <= 0) {
      const invTicks = g.dying < 0 && g.inv > 0 ? Math.ceil(g.inv * 60) : 0;
      HERO_FIG.draw(r, {
        hitTicks: g.hitFlashT,
        invTicks,
        flashColor: WARM[4],
        tintColor: SCARF_CYAN[3],
        tintMix: 0.45,
        pulsePeriod: 4,
        afterimageRamp: SCARF_CYAN.slice(0, 4),
        afterimageAlpha: 0.42,
      });
    }
    if (g.sink <= 0 && shouldLightNightProp(env)) r.addLight({ x: a.x + a.facing * 7, y: a.y - (g.kneel ? 12 : 19), color: BLUE_L, intensity: dark ? 0.35 : 0.55, radius: dark ? 28 : 38, kind: 'point', gi: 0 });
    g.life.draw(b, 1);
    drawAmbient(r);
    drawCorpsesAndGuns(g, r);
    if (g.boss) drawBoss(r);
    drawFalls(g, r);
    drawEnemies(g, r);
    if (dark) {
      b.style(ST_LAMP);
      for (const lo of lampObjs) if (lampAlive[lo.i]) b.rect(lo.gx - 1, lo.gy - 1, 3, 3, WARM[3]);
      for (const gp of L.gaps) {
        const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, yl = gp.rl * 8, yr = gp.rr * 8;
        if (X1 < r.camera.x - 20 || X0 > r.camera.x + W + 20) continue;
        const top = Math.min(yl, yr), hh = L.worldH - top, hum = 0.85 + 0.15 * Math.sin(g.t * 7 + gp.x0);
        r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: Z.SURFACE + 0.01, air: true });
        for (let y = top; y < L.worldH; y += 2) r.fx.rect(X0, y, X1 - X0, 2, STONE[0], 0.85 - 0.35 * (y - top) / hh);
        r.fx.style({ blend: 'add', air: true });
        for (let y = top + 4; y < L.worldH; y += 2) {
          const u = (y - top) / hh;
          r.fx.rect(X0, y, X1 - X0, 2, CYAN[2], 0.22 * u * u * hum);
        }
        r.addLight({ x: (X0 + X1) / 2, y: L.worldH - 6, color: BLUE_L, intensity: 0.9 * hum, radius: 70, kind: 'point', gi: 0.3 });
        r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0, air: false });
        for (let k = 0; k < 14; k++) {
          const col = ((k >> 1) & 1) ? STONE[1] : YEL[2];
          r.fx.rect(X0 - 14 + k, yl, 1, 2, col, 0.9); r.fx.rect(X1 + k, yr, 1, 2, col, 0.9);
        }
        for (const [bx, by, ph] of [[X0 - 3, yl, 0], [X1 + 2, yr, 0.5]]) {
          b.style(ST_ROPE); b.rect(bx, by - 7, 1, 7, STONE[6]);
          if ((g.t * 1.4 + ph + gp.x0 * 0.1) % 1 < 0.5) {
            b.style(ST_LAMP); b.rect(bx - 1, by - 9, 3, 2, YEL[3]);
            r.addLight({ x: bx, y: by - 9, color: SODIUM, intensity: 1.3, radius: 46, kind: 'point', gi: 0.2 });
          } else { b.style(ST_ROPE); b.rect(bx - 1, by - 9, 3, 2, RUST[2]); }
        }
      }
      for (const f of g.flareList) {
        const k = Math.min(1, f.burn / 1.5), fl = 1 + 0.12 * Math.sin(Math.floor(g.t * 12) * 2.7);
        r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
        r.fx.rect(Math.round(f.x) - 2, Math.round(f.y), 5, 1, RED[1], 1);
        r.fx.style({ blend: 'add', lit: false, gain: 2, z: 0 });
        r.fx.pixel(Math.round(f.x) + 2, Math.round(f.y) - 1, WARM[4], k); r.fx.glow(f.x + 2, f.y - 1, 4, RED[3], 0.6 * k);
        r.addLight({ x: f.x, y: f.y - 4, color: FLARE_L, intensity: 1.65 * k * fl, radius: 120, kind: 'point', gi: 0.4, important: true, name: 'razzo' });
      }
      if (g.bolt && g.flashK > 0.3) {
        r.fx.style({ blend: 'add', lit: false, gain: 2, z: 0.95, air: true });
        const P2 = g.bolt;
        for (let k = 0; k + 3 < P2.length; k += 2) { r.fx.line(P2[k], P2[k + 1], P2[k + 2], P2[k + 3], 3, STONE[14], 0.25); r.fx.line(P2[k], P2[k + 1], P2[k + 2], P2[k + 3], 1, STONE[17], 1); }
        r.fx.style({ air: false });
      }
      for (const ac of g.arcs) {
        r.fx.style({ blend: 'add', lit: false, gain: 2, z: 0, air: true });
        const P2 = ac.pts;
        for (let k = 0; k + 3 < P2.length; k += 2) { r.fx.line(P2[k], P2[k + 1], P2[k + 2], P2[k + 3], 1, CYAN[4], 1); r.fx.line(P2[k], P2[k + 1] - 1, P2[k + 2], P2[k + 3] - 1, 1, CYAN[2], 0.5); }
        r.addLight({ x: ac.x, y: ac.y - 6, color: BLUE_L, intensity: 2.6, radius: 80, kind: 'point', gi: 0 });
      }
      if (g.arcs.length) r.fx.style({ air: false });
    }
    const skyCut = L.roofMin - 90;
    b.style(ST_BOLT);
    for (let i = 0; i < g.bn; i++) {
      const x = Math.round(g.bx[i]), y = Math.round(g.by[i]);
      if (g.bo[i] === 0 && g.bw[i] === 1) {
        r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
        const vv = Math.hypot(g.bvx[i], g.bvy[i]) || 1, ux = g.bvx[i] / vv, uy = g.bvy[i] / vv;
        r.fx.pixel(Math.round(x - ux * 3), Math.round(y - uy * 3), RUST[6], 0.8); r.fx.pixel(Math.round(x - ux * 5), Math.round(y - uy * 5), RUST[4], 0.5);
        r.fx.rect(x - 1, y - 1, 2, 2, YEL[3], 1); r.fx.pixel(x, y, WARM[4], 1);
        if ((i & 1) === 0 && y > skyCut) r.addLight({ x, y, color: BOOM_L, intensity: 0.7, radius: 20, kind: 'spark' });
      } else if (g.bo[i] === 0) {
        r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
        const sx = Math.sign(g.bvx[i]), sy = Math.sign(g.bvy[i]);
        if (sx && sy) { for (let k = 0; k < 5; k++) r.fx.pixel(x - sx * k, y - sy * k, k ? CYAN[2] : CYAN[4], 1); }
        else if (sy) { r.fx.rect(x, sy < 0 ? y + 1 : y - 5, 1, 5, CYAN[2], 1); r.fx.pixel(x, y, CYAN[4], 1); }
        else { r.fx.rect(sx > 0 ? x - 7 : x + 1, y, 7, 1, CYAN[2], 1); r.fx.pixel(x, y, CYAN[4], 1); }
        if (i < 24 && y > skyCut) r.addLight({ x, y, color: BLUE_L, intensity: 0.8, radius: 22, kind: 'spark' });
      } else {
        b.rect(x - 1, y - 1, 3, 3, RED[3]);
        if (i < 40 && y > skyCut) r.addLight({ x, y, color: RED_L, intensity: 0.9, radius: 24, kind: 'spark' });
      }
    }
    if (g.flash > 0) {
      const m = muzzle();
      r.addLight({ x: m.x, y: m.y, color: g.weapon ? BOOM_L : BLUE_L, intensity: 2.4, radius: 80, kind: 'point', gi: 0 });
      r.fx.style({ blend: 'add', lit: false, gain: 2, z: 0 }); r.fx.glow(m.x, m.y, g.weapon ? 7 : 5, g.weapon ? YEL[3] : CYAN[3], 0.9);
    }
    for (const bm of g.booms) {
      const t = bm.t, k = Math.max(0, 1 - t / 0.7), s = bm.big ? 1 : 0.6;
      r.addLight({ x: bm.x, y: bm.y, color: BOOM_L, intensity: 4 * k * k, radius: 170 * s * (0.5 + 0.5 * k), kind: 'point', gi: 0.7 });
      if (t < 0.06) {
        r.fx.style({ blend: 'add', lit: false, gain: 2.4, z: 0 });
        r.fx.star(bm.x, bm.y, Math.round(13 * s), WARM[4], 0.95, 2);
      }
      if (t < 0.30) {
        const step = Math.min(3, Math.floor(t / 0.075)), rad = Math.round((4 + step * 2.5) * s);
        if (t < 0.16) { b.style(ST_HOT); b.circle(bm.x, bm.y, rad, [WARM[4], YEL[3], WARM[2]][Math.min(2, step)]); }
        r.fx.style({ blend: 'add', lit: false, gain: 2.2, z: 0 });
        r.fx.veilStyle({ levels: 3, cell: 10, grain: 0.78, edge: 0.65, dither: 0.25, seed: (bm.x | 0) * 13 });
        r.fx.veil(bm.x, bm.y, rad * 1.45, rad * 1.35, [WARM[4], YEL[3], WARM[2], RUST[6]][step], 0.95 * (1 - t / 0.30), 0, -t * 18);
        r.fx.glow(bm.x, bm.y, rad * 1.7, WARM[3], 0.65 * (1 - t / 0.30));
      }
      if (t < 0.25) { r.fx.style({ blend: 'add', lit: false, gain: 1.5, z: 0 }); r.fx.ring(bm.x, bm.y, 6 + t * 260 * s, 1, WARM[2], 0.7 * (1 - t / 0.25), 0.6); }
    }
    for (let i = 0; i < g.sn; i++) {
      const t = g.st[i];
      if (t < 0) continue;
      const u = t / g.sl[i], rad = Math.max(2.5, g.sr[i] * (u < 0.45 ? 1 + u * 1.45 : 1.65 * (1 - (u - 0.45) * 0.35)));
      if (t < 0.14) {
        r.fx.style({ blend: 'add', lit: false, gain: 1.7, z: Z.FRONT + 0.01 });
        r.fx.veilStyle({ levels: 3, cell: 9, grain: 0.75, edge: 0.6, dither: 0.25, shade: 0, seed: i * 31 });
        r.fx.veil(g.sx[i], g.sy[i], rad * 1.15, rad * 1.15, t < 0.07 ? YEL[3] : RUST[7], 0.9 * (1 - t / 0.14), t * 4, -t * 10);
      } else {
        const fade = u < 0.35 ? 0.85 : 0.85 * (1 - (u - 0.35) / 0.65);
        r.fx.style({ blend: 'alpha', lit: true, absorb: 0.68, gain: 1, z: Z.FRONT + 0.01 });
        r.fx.veilStyle({ levels: 3, cell: 11, grain: 0.72 + u * 0.25, edge: 0.58, dither: 0.25, shade: 0.45, light: [-0.35, 0.85], seed: i * 31 });
        r.fx.veil(g.sx[i], g.sy[i], rad * 1.25, rad * 1.15, STONE[u < 0.35 ? 7 : u < 0.65 ? 5 : 4], fade, t * 5, -t * 8);
      }
    }
    b.style(ST_CHUNK);
    for (let i = 0; i < g.dn; i++) b.rect(Math.round(g.dx[i]), Math.round(g.dy[i]), g.ds[i] + 1, g.ds[i], STONE[5]);
    r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
    for (const [x, y, t] of g.ripples) { const w = 1 + Math.round(t * 10); r.fx.rect(Math.round(x) - w, y, w * 2 + 1, 1, TEAL[6], 0.6 * (1 - t / 0.5)); }
    if (water) for (const gp of L.gaps) {
      const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, wy = gp.rl * 8 + WATER_D;
      if (Math.abs(X0 - a.x) > 320) continue;
      for (let x = X0; x < X1; x++) {
        const w = Math.sin(x * 0.33 + g.t * 2.4) + 0.5 * Math.sin(x * 0.71 - g.t * 3.1), yy = wy + Math.round(w * 0.8);
        r.fx.pixel(x, yy - 1, w > 0.9 ? TEAL[7] : TEAL[5], w > 0.9 ? 0.9 : 0.55);
        r.fx.rect(x, yy, 1, 3, TEAL[2], 0.35);
      }
    }
    if (L.id === 'tetti') {
      for (const gp of L.gaps) {
        const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, top = Math.min(gp.rl, gp.rr) * 8 + 6, hh = L.worldH - top;
        if (Math.abs(X0 - a.x) > 320) continue;
        r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0, air: true });
        for (let y = top; y < L.worldH; y += 2) {
          const u = (y - top) / hh, al = Math.min(0.95, 0.3 + 0.2 * u + 0.9 * u * u);
          r.fx.rect(X0 + 1, y, X1 - X0 - 2, 2, u < 0.4 ? STONE[1] : STONE[0], al);
        }
      }
      for (const gp of L.gaps) {
        const X0 = gp.x0 * 8, X1 = (gp.x0 + gp.w) * 8, y = L.worldH - 6;
        if (Math.abs(X0 - a.x) > 320) continue;
        for (let k = 0; k < 2; k++) {
          const span = X1 - X0 + 60, dir = k ? -1 : 1, s = ((g.t * (70 + 20 * k) + gp.x0 * 37 + k * 90) % span);
          const cx = dir > 0 ? X0 - 30 + s : X1 + 30 - s;
          if (cx < X0 - 4 || cx > X1 + 4) continue;
          const head = k ? RED[2] : WARM[3];
          r.fx.style({ blend: 'add', lit: false, gain: 2, z: 0, air: true });
          r.fx.rect(Math.round(cx), y, 3, 1, head, 0.6); r.fx.glow(cx, y, 6, head, 0.35);
          r.addLight({ x: cx, y: y - 2, color: k ? RED_L : SODIUM, intensity: 1.6, radius: 50, kind: 'point', gi: 0.5 });
        }
      }
      r.fx.style({ air: false });
    }
    if (g.amb && !g.ambBound && g.amb.types && g.amb.types.length > 0 && g.amb.types[0] >= 0) {
      g.ambBound = true;
      for (let i = 0; i < g.amb.types.length; i++) {
        const tid = g.amb.types[i];
        if (tid >= 0) g.ambByType[tid] = g.ambRows?.[i]?._alpha ? FX_AMB_ALPHA : FX_AMB_ADD;
      }
    }
    if (g.amb && g.ambByType) {
      g.ps.drawInto(b, r.fx, { ...g.amb.styles, alpha: FX_PS_ALPHA, add: FX_PS_ADD, byType: g.ambByType });
      r.fx.style({ air: false });
    } else {
      g.ps.drawInto(b, r.fx, { alpha: FX_PS_ALPHA, add: FX_PS_ADD });
    }
    if (g.feath.length) {
      r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
      for (const f of g.feath) {
        const t = f[4] / f[5], al = t > 0.75 ? (1 - t) * 4 : 1, side = Math.sin(f[4] * 7 + f[6]) > 0;
        r.fx.rect(Math.round(f[0]), Math.round(f[1]), side ? 2 : 1, side ? 1 : 2, f[6] % 3 ? LIME[11] : STONE[12], al);
      }
    }
    drawItems(g, r);
    // PixelFX front pass (muzzle flashes, hit sparks, ricochets, front boom cores)
    g.pfx.draw(r.fx, 'front');
    if (g.impFrame.frames > 0) {
      const prog = clamp(g.impFrame.t / Math.max(1, g.impFrame.frames), 0, 1);
      impactFrame(r.fx, g.impFrame.x, g.impFrame.y, prog, { color: WARM[4], accent: CYAN[3] });
    }
    g.life.drawFx(r.fx);
    g.life.lights(r);
    g.life.areas(env);
    r.setScreenShake?.(cam.shakeX, cam.shakeY);
  }

  const HUD_COLORS = {
    bg: STONE[0], border: 0x05060b, hi: STONE[8], lo: STONE[2], rivet: STONE[13],
    text: STONE[16], textHi: WARM[3], textDim: STONE[10], accent: CYAN[2],
    red: RED[2], redDark: RED[0], gold: YEL[3], empty: STONE[3],
  };

  /** HUD & overlay renderer using `kit/ui_chrome.js` + `scoreLoop` popups/combo/rank (exact measure() centering).
   * @param {any} ui
   * @param {{ idx?: number, mode?: string | null, pauseSel?: number, attract?: boolean, last?: boolean }} [uiOpts]
   */
  function drawUi(ui, uiOpts = {}) {
    if (uiOpts.attract) return;
    const idx = uiOpts.idx ?? 0;
    const mode = uiOpts.mode ?? null;
    const pauseSel = uiOpts.pauseSel ?? 0;
    const last = !!uiOpts.last;

    // World-space floating score / combo popups (projected cleanly into crisp screen UI space)
    for (let i = 0; i < scoreLoop.popups.length; i++) {
      const p = scoreLoop.popups[i];
      const sx = p.x - cam.x;
      const sy = p.y - cam.y;
      if (sx < -24 || sx > W + 24 || sy < 20 || sy > H - 12) continue;
      const al = p.age > p.life * 0.65 ? Math.max(0, 1 - (p.age - p.life * 0.65) / (p.life * 0.35)) : 1;
      drawCentered(ui, p.text, sx, sy, FONT_TINY, p.color, { alpha: al });
    }

    // Top-left HP hearts + score panel (mobile-safe y=4..19)
    drawBeveledPanel(ui, 4, 4, 122, 15, { bg: HUD_COLORS.bg, border: HUD_COLORS.border, hi: HUD_COLORS.hi, lo: HUD_COLORS.lo });
    drawHeartRow(ui, 8, 9, g.hp, 5, { gap: 2, tick: g.tick, fill: RED[2], shade: RED[0], glint: WARM[3], empty: STONE[3] });
    g.pfxUi.draw(ui, { ui: true });
    const scoreStr = String(g.score).padStart(6, '0');
    drawCentered(ui, scoreStr, 92, 8, FONT_UI, STONE[16]);

    // Active combo multiplier badge + decay bar directly beneath score
    if (scoreLoop.multiplier > 1 && !g.won) {
      const cw = 44;
      drawBeveledPanel(ui, 70, 21, cw, 11, { bg: HUD_COLORS.bg, border: HUD_COLORS.border, hi: YEL[3], lo: HUD_COLORS.lo, accentTop: YEL[3] });
      drawCentered(ui, 'x' + scoreLoop.multiplier + ' ' + scoreLoop.chain, 70 + cw / 2, 23, FONT_TINY, YEL[3]);
      const fw = Math.max(1, Math.round((cw - 4) * scoreLoop.comboFrac));
      ui.rect(72, 30, fw, 1, CYAN[2], 0.95);
    }

    // Weapon badge
    const ww = drawWeaponBadge(ui, 130, 4, g.weapon, { colors: HUD_COLORS });
    let nextX = 130 + ww + 4;

    if (L.def.dark) {
      const fw = drawFlarePips(ui, nextX, 4, g.flares, 5, { colors: HUD_COLORS });
      nextX += fw + 4;
      const stLbl = g.seen ? 'VISTA!' : 'NASCOSTA';
      const sw = Math.max(54, measure(stLbl, FONT_UI) + 12);
      drawBeveledPanel(ui, nextX, 4, sw, 15, { bg: HUD_COLORS.bg, border: HUD_COLORS.border, hi: HUD_COLORS.hi, lo: HUD_COLORS.lo, accentTop: g.seen ? RED[2] : null });
      drawCentered(ui, stLbl, nextX + sw / 2, 8, FONT_UI, g.seen ? RED[2] : STONE[10]);
      if (g.titleT > 0 && !g.won) {
        const h = 'AL BUIO NON TI VEDONO  -  E / Y: RAZZO';
        const hw = measure(h, FONT_UI) + 16;
        drawBeveledPanel(ui, Math.round(W / 2 - hw / 2), 60, hw, 15, { bg: HUD_COLORS.bg, border: HUD_COLORS.border, hi: HUD_COLORS.hi, lo: HUD_COLORS.lo });
        drawCentered(ui, h, W / 2, 64, FONT_UI, STONE[16]);
      }
    }

    if (L.def.gusts) {
      const k = Math.max(g.gustK, g.gustWarn * 0.5), on = g.gustK > 0.05, warn = g.gustWarn > 0;
      drawBeveledPanel(ui, nextX, 4, 70, 15, { bg: HUD_COLORS.bg, border: HUD_COLORS.border, hi: HUD_COLORS.hi, lo: HUD_COLORS.lo, accentTop: on ? RED[2] : warn ? YEL[2] : null });
      drawCentered(ui, 'VENTO', nextX + 20, 8, FONT_UI, on ? RED[2] : warn && (g.tick >> 3) & 1 ? YEL[2] : STONE[10]);
      const cx = nextX + 50, len = Math.round(4 + 14 * k), d = on || warn ? g.gustDir : 1;
      ui.rect(d > 0 ? cx : cx - len, 10, len, 3, on ? RED[2] : warn ? YEL[2] : STONE[8], 1);
      ui.rect(d > 0 ? cx + len : cx - len - 2, 9, 2, 5, on ? RED[3] : STONE[10], 1);
      if (g.titleT > 0 && !g.won) {
        const h = 'ATTENTA AL VENTO  -  SULLE TENDE SI RIMBALZA';
        const hw = measure(h, FONT_UI) + 16;
        drawBeveledPanel(ui, Math.round(W / 2 - hw / 2), 60, hw, 15, { bg: HUD_COLORS.bg, border: HUD_COLORS.border, hi: HUD_COLORS.hi, lo: HUD_COLORS.lo });
        drawCentered(ui, h, W / 2, 64, FONT_UI, STONE[16]);
      }
    }

    if (g.msgT > 0 && !g.won) {
      drawCentered(ui, g.msg, W / 2, L.def.dark && g.titleT > 0 ? 80 : 62, FONT_UI, WARM[3]);
    }

    // Remaining enemies badge (top-right, cleanly inside mobile 844x390 safe zone)
    let left = 0;
    for (const e of g.enemies) if (!e.dead && e.kind !== 'capsule' && e.kind !== 'bosspart') left++;
    const nemStr = 'NEMICI ' + left;
    const nw = measure(nemStr, FONT_UI) + 10;
    const nx = W - nw - 6;
    drawBeveledPanel(ui, nx, 4, nw, 15, { bg: HUD_COLORS.bg, border: HUD_COLORS.border, hi: HUD_COLORS.hi, lo: HUD_COLORS.lo });
    drawCentered(ui, nemStr, nx + nw / 2, 8, FONT_UI, STONE[16]);

    // Boss segmented health bar & intro banner
    if (g.boss && g.boss.st !== 'wait' && g.boss.st !== 'dead') {
      const b = g.boss;
      const bw = 220, bx = Math.round(W / 2 - bw / 2), by = H - 16;
      const part = b.st === 'fight' ? b.parts[b.phase - 1] : null;
      drawBossBar(ui, bx, by, bw, {
        name: L.def.boss.name,
        partName: part ? part.name : undefined,
        parts: b.parts,
        fillOverride: b.st === 'enter' ? Math.min(1, b.stT / 4) : null,
      }, { colors: HUD_COLORS });
      if (b.nameT > 0 && ((g.tick >> 3) & 1 || b.nameT < 2.5)) {
        const h = '! ' + L.def.boss.name + ' !';
        const hw = measure(h, FONT_UI) + 20;
        drawBeveledPanel(ui, Math.round(W / 2 - hw / 2), 84, hw, 17, { bg: HUD_COLORS.bg, border: HUD_COLORS.border, hi: RED[2], lo: HUD_COLORS.lo, rivets: true });
        drawCentered(ui, h, W / 2, 89, FONT_UI, RED[3]);
      }
    }

    // Level title card
    if (g.titleT > 0 && !g.won) {
      const lbl = 'LIVELLO ' + (/** @type {Record<string, number>} */ ({ porto: 1, tetti: 2, centrale: 3, pescatori: 5 })[L.id] ?? idx + 1) + ' - ' + L.name;
      const lw = Math.max(140, measure(lbl, FONT_UI) + 20);
      drawBeveledPanel(ui, Math.round(W / 2 - lw / 2), 40, lw, 17, { bg: HUD_COLORS.bg, border: HUD_COLORS.border, hi: CYAN[2], lo: HUD_COLORS.lo, rivets: true });
      drawCentered(ui, lbl, W / 2, 45, FONT_UI, WARM[3]);
    }

    // Pause menu
    if (g.paused && mode) {
      drawBeveledPanel(ui, Math.round(W / 2 - 64), Math.round(H / 2 - 24), 128, 48, { bg: HUD_COLORS.bg, border: HUD_COLORS.border, hi: CYAN[2], lo: HUD_COLORS.lo, rivets: true });
      drawCentered(ui, 'PAUSA', W / 2, H / 2 - 18, FONT_UI, CYAN[2]);
      drawCentered(ui, (pauseSel === 0 ? '> ' : '  ') + 'RIPRENDI', W / 2, H / 2 - 4, FONT_UI, pauseSel === 0 ? WARM[3] : STONE[12]);
      drawCentered(ui, (pauseSel === 1 ? '> ' : '  ') + 'TORNA AL MENU', W / 2, H / 2 + 8, FONT_UI, pauseSel === 1 ? WARM[3] : STONE[12]);
    } else if (g.paused) {
      drawBeveledPanel(ui, Math.round(W / 2 - 40), Math.round(H / 2 - 12), 80, 20, { bg: HUD_COLORS.bg, border: HUD_COLORS.border, hi: CYAN[2], lo: HUD_COLORS.lo, rivets: true });
      drawCentered(ui, 'PAUSA', W / 2, H / 2 - 6, FONT_UI, WARM[3]);
    }

    // Level complete summary + S/A/B/C rank medal
    if (g.won) {
      const winTitle = last ? 'MISSIONE COMPIUTA' : 'LIVELLO SUPERATO';
      const rankLbl = g.rank ? 'GRADO ' + g.rank + '   PUNTI ' + g.score : 'PUNTI ' + g.score;
      const tail = mode === 'single' || (mode === 'campagna' && last) ? 'SALTA = CLASSIFICA' : last ? 'SALTA = DA CAPO' : 'SALTA = AVANTI';
      const boxW = Math.max(190, measure(rankLbl, FONT_UI) + 28, measure(tail, FONT_UI) + 28);
      drawBeveledPanel(ui, Math.round(W / 2 - boxW / 2), Math.round(H / 2 - 26), boxW, 52, {
        bg: HUD_COLORS.bg, border: HUD_COLORS.border, hi: g.rank === 'S' ? YEL[3] : CYAN[2], lo: HUD_COLORS.lo, rivets: true,
      });
      drawCentered(ui, winTitle, W / 2, H / 2 - 20, FONT_UI, WARM[3]);
      drawCentered(ui, rankLbl, W / 2, H / 2 - 6, FONT_UI, g.rank === 'S' ? YEL[3] : g.rank === 'A' ? CYAN[2] : STONE[16]);
      drawCentered(ui, tail, W / 2, H / 2 + 10, FONT_UI, STONE[12]);
    }
  }

  function enter() {
    setHeroGround((x) => L.topY(x));
    app.renderer?.setEnvironment?.(env);
    if (env.palette) app.renderer?.preloadPalette?.(env.palette);
    audioDir?.enterScene?.(L.id);
  }

  function exit() {
    audioDir?.resetDuck?.();
    audioDir?.setPause?.(false);
    feel.dispose();
  }

  reset(true);
  return { g, step, frozenStep, draw, drawUi, enter, exit, reset };
}

