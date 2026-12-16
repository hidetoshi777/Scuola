// @ts-check
// Foglio sprite per la prova Godot: l'eroina, il soldato e il drone del run & gun disegnati da pixelcore in pose fisse,
// una per cella 64x64 (elenco in frames.json). Le figure sono copiate da run_gun/main.js (createHero / createBiped con
// le stesse rampe e lo stesso blaster): il gioco non viene toccato. shot.mjs cattura le viste albedo, normal, emissive
// e depth; tools/estrai_sprite.py le taglia in fogli con trasparenza per Godot.
import { createApp, setFrame, Z, rampFrom, buildPalette, registerPalette, createHero, createBiped, makeStyle, sheetEnv }
  from '../../run_gun/engine/pixelcore.js';

const DEF = await (await fetch('./frames.json')).json();
const [CW, CH] = DEF.cell, [RX, RY] = DEF.root, COLS = DEF.cols;
const ROWS = Math.ceil(DEF.frames.length / COLS);
const FRAME = { width: CW * COLS, height: CH * ROWS };
setFrame(FRAME.width, FRAME.height);

// ---- le rampe del gioco (run_gun/main.js)
const STONE = rampFrom([0x07080d, 0x1d2230, 0x40495c, 0x7d889c, 0xc7d0dc], 18);
const RUST = rampFrom([0x1a0c0a, 0x4a2018, 0x8a3c22, 0xc0683a, 0xe8a070], 9);
const SKIN = rampFrom([0x4a2a1e, 0x9a5c40, 0xd8a07c, 0xf4d2b4], 6);
const CYAN = rampFrom([0x0a3a48, 0x20a0c0, 0x80f0ff, 0xe8ffff], 5);
const RED = rampFrom([0x3a0808, 0xa01818, 0xff4830, 0xffc0a0], 5);
const YEL = rampFrom([0x3a2a04, 0xb08010, 0xffd040, 0xfff2b8], 5);
const OLIVE = rampFrom([0x101408, 0x2e3a1c, 0x56683a, 0x92a468], 6);
registerPalette('foglio', buildPalette({ ramps: [STONE, RUST, SKIN, CYAN, RED, YEL, OLIVE] }));

// ---- le figure, come nel gioco
const HERO_H = 34, TROOP_H = 32;
const AIM = { u: 1, v: 0 }, KICK = { k: 0 };
function drawGun(fig, J, aim, H, part, dark, kick) {
  const k = H / 34, hu = J.handU[0] - aim.u * kick * k, hv = J.handV[0] - aim.v * kick * k;
  fig.capsule(hu - aim.u * 4 * k, hv - aim.v * 4 * k, hu + aim.u * 7 * k, hv + aim.v * 7 * k, 1.6 * k, 1.4 * k, part);
  fig.capsule(hu + aim.u * 6 * k, hv + aim.v * 6 * k, hu + aim.u * 11 * k, hv + aim.v * 11 * k, 0.8 * k, 0.8 * k, dark);
  fig.capsule(hu + aim.u * 1 * k + aim.v * 1.5 * k, hv + aim.v * 1 * k - aim.u * 1.5 * k, hu + aim.u * 1 * k + aim.v * 3 * k, hv + aim.v * 1 * k - aim.u * 3 * k, 0.8 * k, 0.8 * k, dark);
}
const GUN = { on: true };
const HERO = createHero({ H: HERO_H, skin: SKIN.slice(1, 6), top: RUST.slice(3, 9), legs: STONE.slice(2, 7),
  hair: STONE.slice(0, 4), brow: STONE[0], outline: STONE[0], head: 0.3, z: Z.HERO, belt: true,
  face: true, cloth: { joint: 'neck', ramp: CYAN.slice(0, 4), n: 7 },
  parts: { gun: { ramp: STONE.slice(3, 9), layer: 'front' }, gunDark: { ramp: STONE.slice(1, 5), layer: 'front' } },
  add(fig, J, layer) { if (layer === 'front' && GUN.on) drawGun(fig, J, AIM, HERO_H, fig.part.gun, fig.part.gunDark, KICK.k); } });
// la coda della sciarpa la muove Godot (fisica): nel foglio resta solo il nodo al collo, che dice dove agganciarla
HERO.cloth.draw = () => {};
const TAIM = { u: 1, v: 0 }, TST = { gun: true };
const TROOP = createBiped({ H: TROOP_H, skin: SKIN.slice(0, 5), top: OLIVE, legs: STONE.slice(1, 6), hair: OLIVE.slice(0, 4),
  outline: STONE[0], head: 0.27, z: Z.ACTOR, build: 1.15, belt: true,
  parts: { gun: { ramp: STONE.slice(2, 8), layer: 'front' }, gunDark: { ramp: STONE.slice(1, 4), layer: 'front' },
    visor: { ramp: RED.slice(0, 4), layer: 'head' } },
  add(fig, J, layer) {
    if (layer === 'front' && TST.gun) drawGun(fig, J, TAIM, TROOP_H, fig.part.gun, fig.part.gunDark, 0);
    if (layer === 'head') fig.capsule(J.headU + J.headR * 0.2, J.headV + 0.5, J.headU + J.headR * 0.95, J.headV + 0.5, 1.2, 1.2, fig.part.visor);
  } });

function aimArms(R, aim, H) {
  const J = R.J, p = R.pose, reach = 0.3 * H;
  p.hands[0] = J.shU[0] + aim.u * reach * 0.75; p.hands[1] = J.shV[0] + aim.v * reach * 0.75 - 1;
  p.hands[2] = J.shU[0] + aim.u * reach * 1.15; p.hands[3] = J.shV[0] + aim.v * reach * 1.15 - 1;
}
const AIMS = { F: [1, 0], UF: [1, -1], U: [0, -1], DF: [1, 1], D: [0, 1], N: [1, 0] };
function setAim(aim, code) {
  const [ax, ay] = AIMS[code]; const k = ax && ay ? 0.7071 : 1; aim.u = (ax ? 1 : 0) * k; aim.v = -ay * k;
}

const ST_ENEMY = makeStyle({ z: Z.ACTOR, occ: 0, emis: 0, emisGI: null, outline: STONE[0], shade: 'round' });
const ST_ENEMY_B = makeStyle({ z: Z.ACTOR, occ: 0, emis: 0, emisGI: null, outline: STONE[0], shade: 'bevel' });
const ST_ENEMY_F = makeStyle({ z: Z.ACTOR - 0.004, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' });
const ST_EYE = makeStyle({ z: Z.ACTOR - 0.01, occ: 0, emis: 255, emisGI: 0, outline: null, shade: 'flat' });
function drawDrone(r, x, y, ph) {
  const b = r.batch, look = 1;
  b.style(ST_ENEMY_B);
  b.rect(x - 12, y - 4, 24, 2, STONE[4]);
  b.rect(x - 14, y - 6, 5, 4, STONE[6]); b.rect(x + 9, y - 6, 5, 4, STONE[6]);
  const half = [6, 3, 1, 3][ph];
  b.style(ST_ENEMY_F);
  b.rect(x - 11 - half, y - 8, half * 2 + 1, 1, STONE[11]); b.rect(x + 11 - half, y - 8, half * 2 + 1, 1, STONE[11]);
  b.style(ST_ENEMY);
  b.ellipse(x, y, 8, 6, 0, STONE[8]);
  b.style(ST_ENEMY_F);
  b.rect(x - 5, y - 5, 10, 2, STONE[4]);
  b.rect(x - 1 + look * 3, y + 5, 3, 3, STONE[3]);
  b.rect(x - 4, y + 2, 8, 1, YEL[2]);
  b.rect(x - 3 + look * 2, y - 2, 6, 4, STONE[1]);
  b.style(ST_EYE); b.rect(x - 1 + look * 3, y - 1, 2, 2, RED[2]); b.pixel(x + look * 3, y - 1, RED[4]);
}

/** la posa dell'eroina: stati del kit, poi ginocchio / scivolata / colpo / morte e braccia sulla mira (main.js) */
function poseHero(f, x, y) {
  const R = HERO.R, p = R.pose, H = HERO_H;
  GUN.on = f.aim !== 'N'; KICK.k = 0;
  setAim(AIM, f.aim);
  HERO.reset(x, y, 1);
  HERO.states.pose(f.st, f.k, 1);
  if ('air' in p) p.air = ['rise', 'apex', 'fall'].includes(f.st) ? 30 : 0;
  R.build();
  if (f.extra === 'kneel') { p.feet.fill(NaN); p.toe = 0; p.legs = 'kneel'; p.crouch = 7; p.bow = 0.3; p.lean = 0; p.sy = 1; R.build(); }
  if (f.aim !== 'N') { aimArms(R, AIM, H); R.build(); }
  if (f.extra === 'slide') { p.legs = 'free'; p.crouch = 0.3 * H; p.lean = -0.12; p.bow = -0.15; p.toe = 0;
    p.feet[0] = 0.3 * H; p.feet[1] = 0; p.feet[2] = 0.02 * H; p.feet[3] = 0; }
  if (f.extra === 'hurt') { p.lean = -0.16; p.nod = 0.3; p.bow = -0.12; p.crouch = Math.max(p.crouch, 3); }
  if (f.extra === 'die0') { p.hands.fill(NaN); p.lean = -0.2; p.bow = -0.4; p.nod = -0.3; }
  if (f.extra === 'die1') { p.hands.fill(NaN); p.feet.fill(NaN); p.toe = 0; p.legs = 'kneel'; p.crouch = 0; p.bow = 0.5; p.nod = 0.4; }
  if (f.extra === 'die2') { p.hands.fill(NaN); p.feet.fill(NaN); p.toe = 0; p.legs = 'kneel'; p.crouch = 0; p.bow = 1.25; p.nod = 0.5; }
  R.build();
  // la sciarpa: lasciata assestare come in corsa (vento da davanti) o ferma
  const vx = f.st === 'run' || f.extra === 'slide' ? 120 : 0, vy = f.st === 'rise' ? -150 : f.st === 'fall' ? 150 : 0;
  if (HERO.cloth) { HERO.cloth.reset(); for (let i = 0; i < 90; i++) HERO.cloth.follow(R, x, y, 1 / 60, vx, vy); }
  // la bocca dell'arma, rispetto ai piedi
  const T = new Float64Array(2), J = R.J, k = H / 34;
  R.at(J.handU[0] + AIM.u * 12 * k, J.handV[0] + AIM.v * 12 * k, T);
  return [Math.round(T[0]), Math.round(T[1])];
}
function poseTroop(f) {
  const R = TROOP, p = R.pose;
  TST.gun = f.aim !== 'N'; setAim(TAIM, 'F');
  p.yaw = NaN; p.turn = 1; p.look = 0; p.nod = 0; p.bow = 0; p.crouch = 0; p.toe = 0; p.seat = NaN;
  p.feet.fill(NaN); p.hands.fill(NaN);
  p.legs = f.st === 'walk' ? 'walk' : 'stand'; p.stride = f.k;
  p.lean = f.extra === 'flinch' ? -0.14 : f.extra === 'recoil' ? -0.06 : f.st === 'walk' ? 0.06 : 0;
  if (f.extra === 'die0') { p.lean = -0.18; p.nod = -0.3; }
  if (f.extra === 'die1') { p.legs = 'kneel'; p.bow = 0.5; p.nod = 0.4; }
  if (f.extra === 'die2') { p.legs = 'kneel'; p.bow = 1.3; p.nod = 0.6; }
  R.build();
  if (TST.gun) { aimArms(R, TAIM, TROOP_H); R.build(); }
}

const MUZZLE = {};
const scene = (/** @type {any} */ app) => ({
  camera: { x: 0, y: 0 },
  enter() {
    app.renderer.setEnvironment({ palette: 'foglio', ...sheetEnv({ key: [-0.55, -0.83] }) });
    app.renderer.preloadPalette('foglio');
  },
  render(/** @type {any} */ r) {
    DEF.frames.forEach((f, i) => {
      const col = i % COLS, row = Math.floor(i / COLS), x = col * CW + RX, y = row * CH + RY;
      if (f.fig === 'hero') { MUZZLE[f.n] = poseHero(f, x, y); HERO.draw(r); }
      else if (f.fig === 'troop') { poseTroop(f); TROOP.draw(r, x, y); }
      else drawDrone(r, x, y - 20, f.k);
    });
  },
  drawUi() {},
  time() {},
  inspect: () => ({ frames: DEF.frames.length, cols: COLS, rows: ROWS, muzzle: MUZZLE }),
});

const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), ...FRAME, seed: 1,
  scenes: { main: scene }, initial: 'main' });
app.start();
