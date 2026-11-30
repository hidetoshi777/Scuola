import {
  TABLE,
  WALL_SEGMENTS,
  ONE_WAY_GATE,
  FLIPPERS,
  BUMPERS,
  SLINGSHOTS,
  ROLLOVERS,
  DROP_TARGETS,
  ORBIT_SPINNER,
  ORBIT_SENSORS,
  RAMPS,
  SCOOP,
} from './table-layout.js';
import { GameRules } from './rules.js';

const GRAVITY_Z = 13.8;
const MAX_SPEED = 24.5;
const SUBSTEPS = 8;
const FLIPPER_UP_SPEED = 24.0;
const FLIPPER_DOWN_SPEED = 15.0;
const BALL_SAVE_DURATION = 8.0;
const FEVER_DURATION = 15.0;
// Rampe: accelerazione lungo il percorso dovuta alla pendenza (dy/ds) e attrito del binario
const RAMP_G = 75.0;
const RAMP_FRICTION = 1.8;
const ORBIT_COOLDOWN = 1.0;
// attrito di rotolamento: 0,997 a fotogramma = -16% di velocità al secondo (col 0,992 era -38%: i tiri lunghi morivano a metà tavolo)
const ROLL_DAMP = 0.997;
// multiball: palline risputate dalla Cuccia una alla volta, a questo intervallo
const RELEASE_GAP = 0.9;
export const MAX_BALLS = 3;

// Molla «a scala»: la parte centrale della carica si allarga sulle velocità che fanno cadere la pallina
// nelle corsie P-A-T (misurate col banco il 30/11: T 22,9-23,25 · A 23,3-23,65 · P 23,9-24,05).
// Così il tiro di precisione è una questione di dosare la carica, non di fortuna.
export const PLUNGER_CURVE = [
  [0.0, 16.5], [0.25, 22.9], [0.4, 23.22], [0.45, 23.36], [0.6, 23.6], [0.66, 23.92], [0.78, 24.03], [0.84, 24.4], [1.0, 31.0],
];
export const PLUNGER_ZONES = [
  { letter: 'T', from: 0.25, to: 0.4 },
  { letter: 'A', from: 0.45, to: 0.6 },
  { letter: 'P', from: 0.66, to: 0.78 },
];
export function launchSpeed(p) {
  const c = PLUNGER_CURVE;
  for (let i = 1; i < c.length; i++) {
    if (p <= c[i][0]) {
      const u = (p - c[i - 1][0]) / (c[i][0] - c[i - 1][0]);
      return c[i - 1][1] + (c[i][1] - c[i - 1][1]) * u;
    }
  }
  return c[c.length - 1][1];
}

// Percorsi delle rampe precalcolati: lunghezza 3D cumulata per campionare posizione e pendenza
const RAMP_TRACKS = RAMPS.map(rp => {
  const pts = rp.path.map(([x, y, z]) => ({ x, y, z }));
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    cum.push(cum[i - 1] + Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z));
  }
  return { pts, cum, length: cum[cum.length - 1] };
});

export function sampleRamp(idx, s) {
  const tr = RAMP_TRACKS[idx];
  const ss = Math.max(0, Math.min(tr.length, s));
  let i = 1;
  while (i < tr.cum.length - 1 && tr.cum[i] < ss) i++;
  const a = tr.pts[i - 1], b = tr.pts[i];
  const segLen = Math.max(1e-6, tr.cum[i] - tr.cum[i - 1]);
  const u = (ss - tr.cum[i - 1]) / segLen;
  return {
    x: a.x + (b.x - a.x) * u,
    y: a.y + (b.y - a.y) * u,
    z: a.z + (b.z - a.z) * u,
    tx: (b.x - a.x) / segLen,
    ty: (b.y - a.y) / segLen,
    tz: (b.z - a.z) / segLen,
  };
}

export function rampLength(idx) {
  return RAMP_TRACKS[idx].length;
}

function newBall(fields = {}) {
  return {
    x: TABLE.shooterLaneCenterX,
    z: TABLE.plungerRestZ - TABLE.ballRadius - 0.08,
    y: 0,
    vx: 0,
    vz: 0,
    inShooter: true,
    onRamp: null,   // { idx, s, v } mentre percorre una rampa
    captured: 0,    // secondi che restano nella Cuccia
    ...fields,
  };
}

// Motore 2D visto dall'alto. Gestisce fino a MAX_BALLS palline (multiball): `balls` è l'elenco,
// `ball` è la prima (quella che leggono HUD, collaudi e telecamera). Le regole di gioco (missioni,
// blocchi, jackpot, bonus) stanno in rules.js e lavorano sugli eventi emessi qui.
export class PinballPhysics {
  constructor() {
    this.highScore = 0;
    this.rules = new GameRules(this);
    this.resetMatch();
  }

  resetMatch() {
    this.phase = 'title'; // 'title' | 'playing' | 'paused' | 'gameover'
    this.score = 0;
    this.ballsLeft = 3;
    this.ballsPlayed = 1;
    this.multiplier = 1;
    this.feverTime = 0;
    this.feverCount = 0;
    this.ballSaveTime = 0;
    this.bumperHits = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.comboMax = 0;

    this.rolloverLit = [false, false, false];
    this.dropDown = [false, false, false];
    this.bumperFlash = [0, 0, 0];
    this.slingFlash = [0, 0];
    this.slingCooldown = [0, 0];
    this.spinnerAngle = 0;
    this.spinnerCooldown = 0;
    this.rolloverCooldown = [0, 0, 0];
    this.orbitCooldown = ORBIT_SENSORS.map(() => 0);
    this.rampsMade = 0;
    this.scoopsMade = 0;
    this.orbitsMade = 0;
    // Lampi degli inserti davanti ai tiri (id di SHOT_INSERTS -> secondi rimasti)
    this.shotFlash = {};

    this.leftPressed = false;
    this.rightPressed = false;
    this.flipperAngles = FLIPPERS.map(f => f.restAngle);
    this.flipperOmegas = [0, 0];

    this.plungerCharging = false;
    this.plungerPower = 0;
    this.nudgeCount = 0;
    this.nudgeWindow = 0;
    this.tiltTime = 0;
    this.shake = 0;
    this.pendingRelease = 0;
    this.releaseTimer = 0;

    this.events = [];
    this.balls = [];
    this.spawnBall();
    this.rules.reset();
  }

  // Inizio di una pallina: una sola, sulla molla
  spawnBall() {
    this.balls = [newBall()];
    this.ball = this.balls[0];
    this.plungerCharging = false;
    this.plungerPower = 0;
    this.ballSaveTime = 0;
    this.tiltTime = 0;
    this.nudgeCount = 0;
    this.pendingRelease = 0;
    this.releaseTimer = 0;
  }

  get shooterBall() {
    return this.balls.find(b => b.inShooter) || null;
  }

  // la molla agisce solo sulla pallina ferma sopra di lei (non su quella che sta già salendo nel canale)
  get restingBall() {
    const b = this.shooterBall;
    return b && Math.abs(b.vz) < 0.5 && b.z > TABLE.plungerRestZ - 1.0 ? b : null;
  }

  get multiballActive() {
    return this.balls.length + this.pendingRelease > 1;
  }

  // Le regole chiedono altre palline: escono dalla Cuccia una alla volta
  releaseFromScoop(n) {
    const posto = MAX_BALLS - this.balls.length - this.pendingRelease;
    const k = Math.max(0, Math.min(n, posto));
    if (k > 0 && this.pendingRelease === 0) this.releaseTimer = RELEASE_GAP * 0.6;
    this.pendingRelease += k;
    return k;
  }

  startMatch() {
    this.resetMatch();
    this.phase = 'playing';
    this.rules.onBallStart();
  }

  setFlipper(side, down) {
    const prev = side === 'left' ? this.leftPressed : this.rightPressed;
    if (side === 'left') this.leftPressed = Boolean(down);
    else this.rightPressed = Boolean(down);

    if (this.phase === 'playing' && !prev && down && this.tiltTime <= 0) {
      this.events.push({ type: 'flipper', side });
      // Lane-change sulle corsie P-A-T come nei veri flipper
      this.rotateRollovers(side === 'left' ? -1 : 1);
    }
  }

  rotateRollovers(dir) {
    const lit = this.rolloverLit;
    if (dir > 0) {
      this.rolloverLit = [lit[2], lit[0], lit[1]];
    } else {
      this.rolloverLit = [lit[1], lit[2], lit[0]];
    }
  }

  setPlungerCharge(charging) {
    if (this.phase !== 'playing') return;
    if (!this.restingBall) { this.plungerCharging = false; this.plungerPower = 0; return; }
    if (charging) {
      this.plungerCharging = true;
    } else if (this.plungerCharging) {
      const power = this.plungerPower;
      this.plungerCharging = false;
      this.plungerPower = 0;
      this.launchBall(power);
    }
  }

  launchBall(power = 0.85) {
    const b = this.restingBall;
    if (!b) return false;
    const p = Math.max(0.0, Math.min(1.0, power));
    b.vz = -launchSpeed(p);
    b.vx = (Math.random() - 0.5) * 0.12;
    this.ballSaveTime = Math.max(this.ballSaveTime, BALL_SAVE_DURATION);
    this.events.push({ type: 'launch', power: p, x: b.x, z: b.z });
    return true;
  }

  nudge(dirX = 0) {
    if (this.phase !== 'playing' || this.tiltTime > 0) return false;
    const libere = this.balls.filter(b => !b.inShooter && !b.onRamp && !(b.captured > 0));
    if (!libere.length) return false;
    if (this.nudgeWindow <= 0) this.nudgeCount = 0;
    this.nudgeCount += 1;
    this.nudgeWindow = 2.5;
    this.shake = Math.min(1, this.shake + 0.55);

    if (this.nudgeCount >= 3) {
      this.tiltTime = 2.8;
      this.leftPressed = false;
      this.rightPressed = false;
      this.events.push({ type: 'tilt', x: libere[0].x, z: libere[0].z });
      return true;
    }

    for (const b of libere) {
      b.vx += dirX * 1.9 + (Math.random() - 0.5) * 0.8;
      b.vz -= 2.1;
    }
    this.events.push({ type: 'nudge', warning: this.nudgeCount, x: libere[0].x, z: libere[0].z });
    return true;
  }

  addScore(basePoints) {
    const feverMult = this.feverTime > 0 ? 2 : 1;
    const total = Math.round(basePoints * this.multiplier * feverMult);
    this.score += total;
    if (this.score > this.highScore) this.highScore = this.score;
    return total;
  }

  // Punti già calcolati dalle regole (bonus, jackpot): niente moltiplicatori sopra
  addRaw(points) {
    this.score += Math.round(points);
    if (this.score > this.highScore) this.highScore = this.score;
    return Math.round(points);
  }

  // Gli eventi dei comandi (flipper, lancio) arrivano FRA un passo e l'altro: la lista non si azzera
  // all'inizio del passo (così si perdevano, e il «clac» dei flipper non suonava mai) ma dopo la consegna.
  step(dt) {
    if (this.phase !== 'playing') return this.consegna();

    const clampedDt = Math.min(dt, 1 / 30);

    // Timer di stato
    if (this.feverTime > 0) this.feverTime = Math.max(0, this.feverTime - clampedDt);
    if (this.ballSaveTime > 0 && !this.shooterBall) {
      this.ballSaveTime = Math.max(0, this.ballSaveTime - clampedDt);
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= clampedDt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    if (this.nudgeWindow > 0) this.nudgeWindow = Math.max(0, this.nudgeWindow - clampedDt);
    if (this.tiltTime > 0) this.tiltTime = Math.max(0, this.tiltTime - clampedDt);
    if (this.spinnerCooldown > 0) this.spinnerCooldown = Math.max(0, this.spinnerCooldown - clampedDt);
    for (let i = 0; i < 3; i++) {
      this.bumperFlash[i] = Math.max(0, this.bumperFlash[i] - clampedDt * 4.5);
      this.rolloverCooldown[i] = Math.max(0, this.rolloverCooldown[i] - clampedDt);
    }
    for (let i = 0; i < 2; i++) {
      this.slingFlash[i] = Math.max(0, this.slingFlash[i] - clampedDt * 5.0);
      this.slingCooldown[i] = Math.max(0, this.slingCooldown[i] - clampedDt);
    }
    this.shake = Math.max(0, this.shake - clampedDt * 3.5);
    for (let i = 0; i < this.orbitCooldown.length; i++) this.orbitCooldown[i] = Math.max(0, this.orbitCooldown[i] - clampedDt);
    for (const k of Object.keys(this.shotFlash)) {
      this.shotFlash[k] -= clampedDt;
      if (this.shotFlash[k] <= 0) delete this.shotFlash[k];
    }
    this.spinnerAngle += clampedDt * (this.spinnerCooldown > 0 ? 22 : 1.5);

    if (this.plungerCharging && this.shooterBall) {
      this.plungerPower = Math.min(1, this.plungerPower + clampedDt * 1.15);
    }

    const subDt = clampedDt / SUBSTEPS;
    for (let s = 0; s < SUBSTEPS && this.phase === 'playing'; s++) {
      this.stepSub(subDt);
    }

    this.rules.update(clampedDt, this.events);
    return this.consegna();
  }

  consegna() {
    const out = this.events;
    this.events = [];
    return out;
  }

  stepSub(dt) {
    // Aggiorna angoli flipper
    for (let i = 0; i < FLIPPERS.length; i++) {
      const f = FLIPPERS[i];
      const active = this.tiltTime <= 0 && (i === 0 ? this.leftPressed : this.rightPressed);
      const target = active ? f.activeAngle : f.restAngle;
      const diff = target - this.flipperAngles[i];
      const maxRate = active ? FLIPPER_UP_SPEED : FLIPPER_DOWN_SPEED;
      const stepAng = Math.sign(diff) * Math.min(Math.abs(diff), maxRate * dt);
      this.flipperOmegas[i] = dt > 0 ? stepAng / dt : 0;
      this.flipperAngles[i] += stepAng;
    }

    // Palline del multiball in coda: escono dalla Cuccia
    if (this.pendingRelease > 0) {
      this.releaseTimer -= dt;
      if (this.releaseTimer <= 0) {
        this.pendingRelease -= 1;
        this.releaseTimer = RELEASE_GAP;
        const b = newBall({ inShooter: false, x: SCOOP.x, z: (SCOOP.zBack + SCOOP.captureZ) / 2, captured: 1e-4 });
        this.balls.push(b);
        this.events.push({ type: 'ballReleased', count: this.balls.length, x: b.x, z: b.z });
      }
    }

    for (const b of [...this.balls]) {
      if (this.phase !== 'playing') break;
      this.ball = b;
      this.stepBall(dt);
    }
    this.collideBalls();
    this.ball = this.balls[0];
  }

  stepBall(dt) {
    const ball = this.ball;
    const r = TABLE.ballRadius;

    // Pallina sulla rampa: segue il binario 3D, fuori da tutte le collisioni del piano
    if (ball.onRamp) {
      this.stepRamp(dt);
      return;
    }
    // Pallina nella Cuccia: ferma finché non viene risputata
    if (ball.captured > 0) {
      ball.captured -= dt;
      if (ball.captured <= 0) {
        ball.captured = 0;
        // verso un flipper, a turno: mai dritta fra i due
        this.scoopSide = 1 - (this.scoopSide || 0);
        const [tx, tz] = SCOOP.ejectTargets[this.scoopSide];
        ball.x = SCOOP.x;
        ball.z = SCOOP.ejectZ;
        const ex = tx - ball.x, ez = tz - ball.z, el = Math.hypot(ex, ez);
        ball.vx = (ex / el) * SCOOP.ejectSpeed;
        ball.vz = (ez / el) * SCOOP.ejectSpeed;
        this.events.push({ type: 'scoopEject', x: ball.x, z: ball.z });
      }
      return;
    }

    // In shooter lane a riposo sulla molla
    const plungerTopZ = TABLE.plungerRestZ + this.plungerPower * 0.72 - r;
    if (ball.inShooter && ball.z >= plungerTopZ - 0.01 && ball.vz >= 0) {
      ball.z = plungerTopZ;
      ball.vz = 0;
      ball.vx *= 0.85;
      ball.x = Math.max(TABLE.shooterDividerX + r + 0.02, Math.min(4.92 - r - 0.02, ball.x));
      return;
    }

    // Integrazione velocità & posizione
    ball.vz += GRAVITY_Z * dt;
    const damp = Math.pow(ROLL_DAMP, dt * 60);
    ball.vx *= damp;
    ball.vz *= damp;

    const speed = Math.hypot(ball.vx, ball.vz);
    if (speed > MAX_SPEED) {
      const k = MAX_SPEED / speed;
      ball.vx *= k;
      ball.vz *= k;
    }

    const prevZ = ball.z;
    ball.x += ball.vx * dt;
    ball.z += ball.vz * dt;

    if (!ball.inShooter) {
      // Imbocco delle rampe: la pallina che passa la linea salendo entra nel binario
      for (let i = 0; i < RAMPS.length; i++) {
        const m = RAMPS[i].mouth;
        if (prevZ > m.zLine && ball.z <= m.zLine && ball.vz < 0 && ball.x > m.xa && ball.x < m.xb) {
          ball.onRamp = { idx: i, s: 0, v: Math.hypot(ball.vx, ball.vz) * 0.94 };
          this.events.push({ type: 'rampEnter', index: i, x: ball.x, z: ball.z });
          this.stepRamp(0);
          return;
        }
      }
      // Cuccia: entrata dal davanti fra le pareti (una pallina sola alla volta)
      const occupata = this.balls.some(o => o !== ball && o.captured > 0);
      if (!occupata && Math.abs(ball.x - SCOOP.x) < SCOOP.halfW - 0.05 && ball.z < SCOOP.captureZ && ball.z > SCOOP.zBack) {
        ball.captured = SCOOP.holdTime;
        ball.x = SCOOP.x;
        ball.z = (SCOOP.zBack + SCOOP.captureZ) / 2;
        ball.vx = 0;
        ball.vz = 0;
        this.scoopsMade += 1;
        this.shotFlash.scoop = 1.2;
        const pts = this.addScore(SCOOP.score);
        // `ball` va alle regole: un blocco o l'avvio di una missione allungano la sosta
        this.events.push({ type: 'scoop', points: pts, x: ball.x, z: ball.z, ball });
        return;
      }
    }

    if (ball.inShooter && ball.x < TABLE.shooterDividerX - r * 0.5) {
      ball.inShooter = false;
    }

    // Pareti & guide statiche
    for (let i = 0; i < WALL_SEGMENTS.length; i++) {
      const seg = WALL_SEGMENTS[i];
      this.collideSegment(seg.x1, seg.z1, seg.x2, seg.z2, 0.04, seg.restitution);
    }

    // Gate unidirezionale sulla shooter lane
    if (!ball.inShooter) {
      this.collideSegment(ONE_WAY_GATE.x1, ONE_WAY_GATE.z1, ONE_WAY_GATE.x2, ONE_WAY_GATE.z2, 0.04, 0.55);
    }

    // Slingshot (triangoli con kicker su un lato)
    for (let i = 0; i < SLINGSHOTS.length; i++) {
      const sl = SLINGSHOTS[i];
      const v = sl.vertices;
      const k = sl.kicker;
      // il calcio scatta solo sul lato attivo, lontano dalle punte, e con una pausa: niente raffiche
      const kdx = k.x2 - k.x1, kdz = k.z2 - k.z1;
      const kt = ((ball.x - k.x1) * kdx + (ball.z - k.z1) * kdz) / (kdx * kdx + kdz * kdz);
      const latoAttivo = (ball.x - k.x1) * k.nx + (ball.z - k.z1) * k.nz > 0 && kt > 0.06 && kt < 0.94;
      if (this.collideSegment(k.x1, k.z1, k.x2, k.z2, 0.06, 0.9)) {
        if (this.tiltTime <= 0 && latoAttivo && this.slingCooldown[i] <= 0) {
          this.slingCooldown[i] = 0.15;
          ball.vx += k.nx * k.impulse;
          ball.vz += k.nz * k.impulse;
          this.slingFlash[i] = 1;
          const pts = this.addScore(k.score);
          this.events.push({ type: 'slingshot', index: i, points: pts, x: ball.x, z: ball.z });
        }
      }
      this.collideSegment(v[0].x, v[0].z, v[1].x, v[1].z, 0.05, 0.55);
      this.collideSegment(v[1].x, v[1].z, v[2].x, v[2].z, 0.05, 0.55);
    }

    // Drop target («Biscotti»)
    for (let i = 0; i < DROP_TARGETS.length; i++) {
      if (this.dropDown[i]) continue;
      const t = DROP_TARGETS[i];
      // cade solo se colpito dal davanti: da dietro fa da muro
      const davanti = (ball.x - (t.x1 + t.x2) / 2) * t.nx + (ball.z - (t.z1 + t.z2) / 2) * t.nz > 0;
      if (this.collideSegment(t.x1, t.z1, t.x2, t.z2, 0.08, 0.8) && davanti) {
        this.shotFlash.drops = 0.6;
        this.dropDown[i] = true;
        const pts = this.addScore(t.score);
        this.events.push({ type: 'dropTarget', index: i, points: pts, x: ball.x, z: ball.z });
        if (this.dropDown.every(Boolean)) {
          this.feverTime = FEVER_DURATION;
          this.feverCount += 1;
          const bonus = this.addScore(1500);
          this.dropDown = [false, false, false];
          this.events.push({ type: 'feverStart', points: bonus, x: ball.x, z: ball.z });
        }
      }
    }

    // Pop Bumper
    for (let i = 0; i < BUMPERS.length; i++) {
      const b = BUMPERS[i];
      const dx = ball.x - b.x;
      const dz = ball.z - b.z;
      const dist = Math.hypot(dx, dz);
      const minD = r + b.r;
      if (dist < minD && dist > 1e-6) {
        const nx = dx / dist;
        const nz = dz / dist;
        ball.x = b.x + nx * (minD + 0.01);
        ball.z = b.z + nz * (minD + 0.01);
        if (this.tiltTime <= 0) {
          // piccolo angolo casuale: due bumper non si rimandano la pallina all'infinito sulla stessa retta
          const kick = b.impulse + Math.random() * 0.8;
          const tw = (Math.random() - 0.5) * 0.32, c = Math.cos(tw), sn = Math.sin(tw);
          ball.vx = (nx * c - nz * sn) * kick;
          ball.vz = (nx * sn + nz * c) * kick;
          this.bumperFlash[i] = 1;
          this.bumperHits += 1;
          this.combo += 1;
          this.comboTimer = 2.6;
          if (this.combo > this.comboMax) this.comboMax = this.combo;
          this.shake = Math.min(1, this.shake + 0.25);
          const pts = this.addScore(b.score + Math.min(this.combo, 8) * 25);
          this.events.push({ type: 'bumper', index: i, label: b.label, points: pts, combo: this.combo, x: b.x, z: b.z });
        } else {
          const vn = ball.vx * nx + ball.vz * nz;
          if (vn < 0) {
            ball.vx -= 1.4 * vn * nx;
            ball.vz -= 1.4 * vn * nz;
          }
        }
      }
    }

    // Flipper (capsula rastremata rotante con contributo tangenziale)
    for (let i = 0; i < FLIPPERS.length; i++) {
      this.collideFlipper(i);
    }

    // Rollover P-A-T
    for (let i = 0; i < ROLLOVERS.length; i++) {
      if (this.rolloverCooldown[i] > 0) continue;
      const ro = ROLLOVERS[i];
      if (Math.hypot(ball.x - ro.x, ball.z - ro.z) < ro.r + r * 0.5) {
        this.rolloverCooldown[i] = 0.65;
        // la corsia passata conta sempre per il tiro di precisione, anche se era già accesa
        this.events.push({ type: 'laneEnter', index: i, letter: ro.id, x: ro.x, z: ro.z });
        if (!this.rolloverLit[i]) {
          this.rolloverLit[i] = true;
          const pts = this.addScore(150);
          this.events.push({ type: 'rollover', index: i, letter: ro.id, points: pts, x: ro.x, z: ro.z });
          if (this.rolloverLit.every(Boolean)) {
            this.multiplier = Math.min(5, this.multiplier + 1);
            this.rolloverLit = [false, false, false];
            const bonus = this.addScore(500);
            this.events.push({ type: 'multiplierUp', multiplier: this.multiplier, points: bonus, x: ro.x, z: ro.z });
          }
        }
      }
    }

    // Orbit Spinner destro
    if (this.spinnerCooldown <= 0 && !ball.inShooter) {
      const distSp = Math.hypot(ball.x - ORBIT_SPINNER.x, ball.z - ORBIT_SPINNER.z);
      if (distSp < ORBIT_SPINNER.r && Math.hypot(ball.vx, ball.vz) > 4.0) {
        this.spinnerCooldown = 0.7;
        const pts = this.addScore(ORBIT_SPINNER.score);
        this.events.push({ type: 'spinner', points: pts, x: ORBIT_SPINNER.x, z: ORBIT_SPINNER.z });
      }
    }

    // Orbite: fatte quando la pallina scende dall'altra parte
    for (let i = 0; i < ORBIT_SENSORS.length; i++) {
      const os = ORBIT_SENSORS[i];
      if (this.orbitCooldown[i] > 0 || ball.inShooter) continue;
      if (Math.hypot(ball.x - os.x, ball.z - os.z) < os.r && ball.vz * os.dir > 2.5) {
        this.orbitCooldown[i] = ORBIT_COOLDOWN;
        this.orbitsMade += 1;
        // scende a sinistra = è entrata dall'orbita destra, e viceversa
        const shot = i === 0 ? 'orbitRight' : 'orbitLeft';
        this.shotFlash[shot] = 1.0;
        const pts = this.addScore(os.score);
        this.events.push({ type: 'orbit', side: os.id, shot, points: pts, x: ball.x, z: ball.z });
      }
    }

    // Scolo
    if (ball.z > TABLE.drainZ) this.drainBall(ball);
  }

  drainBall(ball) {
    const altre = this.balls.filter(o => o !== ball);
    if (altre.length > 0 || this.pendingRelease > 0) {
      // multiball: la pallina esce di scena; con la Zampa Salva ne ritorna una dalla Cuccia
      this.balls = altre;
      if (this.ballSaveTime > 0) {
        this.pendingRelease += 1;
        this.events.push({ type: 'ballSave', multiball: true });
      } else {
        this.events.push({ type: 'ballLost', remaining: altre.length + this.pendingRelease });
        if (altre.length + this.pendingRelease === 1) this.events.push({ type: 'multiballEnd' });
      }
      if (this.balls.length === 0) {
        // nessuna pallina sul tavolo ma una in coda nella Cuccia: esce subito (l'elenco non resta mai vuoto)
        this.pendingRelease -= 1;
        this.releaseTimer = RELEASE_GAP;
        this.balls.push(newBall({ inShooter: false, x: SCOOP.x, z: (SCOOP.zBack + SCOOP.captureZ) / 2, captured: 0.4 }));
        this.events.push({ type: 'ballReleased', count: 1, x: SCOOP.x, z: SCOOP.ejectZ });
      }
      return;
    }
    if (this.ballSaveTime > 0) {
      this.spawnBall();
      this.launchBall(0.88);
      this.ballSaveTime = 0;
      this.events.push({ type: 'ballSave' });
      return;
    }
    // fine della pallina: le regole contano il bonus col moltiplicatore che c'era
    this.events.push({ type: 'ballEnd', multiplier: this.multiplier, tilted: this.tiltTime > 0 });
    this.ballsLeft -= 1;
    if (this.ballsLeft <= 0) {
      this.phase = 'gameover';
      this.events.push({ type: 'gameover', score: this.score });
    } else {
      this.ballsPlayed += 1;
      this.multiplier = 1;
      this.combo = 0;
      this.spawnBall();
      this.events.push({ type: 'drain', ballsLeft: this.ballsLeft });
    }
  }

  // Urti fra palline (stessa massa): solo quelle sul piano
  collideBalls() {
    const libere = this.balls.filter(b => !b.onRamp && !(b.captured > 0));
    const d0 = TABLE.ballRadius * 2;
    for (let i = 0; i < libere.length; i++) {
      for (let j = i + 1; j < libere.length; j++) {
        const a = libere[i], b = libere[j];
        const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
        if (d >= d0 || d < 1e-6) continue;
        const nx = dx / d, nz = dz / d, pen = (d0 - d) / 2;
        a.x -= nx * pen; a.z -= nz * pen;
        b.x += nx * pen; b.z += nz * pen;
        const rel = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz;
        if (rel < 0) {
          const j2 = -(1 + 0.9) * rel / 2;
          a.vx -= j2 * nx; a.vz -= j2 * nz;
          b.vx += j2 * nx; b.vz += j2 * nz;
        }
      }
    }
  }

  stepRamp(dt) {
    const ball = this.ball;
    const st = ball.onRamp;
    const L = rampLength(st.idx);
    let p = sampleRamp(st.idx, st.s);
    if (dt > 0) {
      st.v += (-RAMP_G * p.ty - RAMP_FRICTION * Math.sign(st.v || 1)) * dt; // p.ty = dy/ds
      st.v = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, st.v));
      st.s += st.v * dt;
    }
    const rp = RAMPS[st.idx];
    if (st.s <= 0 && st.v < 0) {
      // non ce l'ha fatta: torna giù dall'imbocco
      p = sampleRamp(st.idx, 0);
      const h = Math.hypot(p.tx, p.tz) || 1;
      ball.onRamp = null;
      ball.y = 0;
      ball.x = p.x;
      ball.z = rp.mouth.zLine + 0.06;
      ball.vx = -(p.tx / h) * Math.abs(st.v);
      ball.vz = -(p.tz / h) * Math.abs(st.v);
      this.events.push({ type: 'rampFail', index: st.idx, x: ball.x, z: ball.z });
      return;
    }
    if (st.s >= L) {
      p = sampleRamp(st.idx, L);
      const h = Math.hypot(p.tx, p.tz) || 1;
      const v = Math.min(9.5, Math.abs(st.v));
      ball.onRamp = null;
      ball.y = 0;
      ball.x = p.x;
      ball.z = p.z;
      ball.vx = (p.tx / h) * v;
      ball.vz = (p.tz / h) * v;
      this.rampsMade += 1;
      const shot = st.idx === 0 ? 'rampLeft' : 'rampRight';
      this.shotFlash[shot] = 1.4;
      const pts = this.addScore(rp.score);
      this.events.push({ type: 'rampMade', index: st.idx, shot, label: rp.label, points: pts, x: ball.x, z: ball.z });
      return;
    }
    p = sampleRamp(st.idx, st.s);
    const h = Math.hypot(p.tx, p.tz) || 1;
    ball.x = p.x;
    ball.y = p.y;
    ball.z = p.z;
    ball.vx = (p.tx / h) * st.v;
    ball.vz = (p.tz / h) * st.v;
  }

  collideSegment(x1, z1, x2, z2, thickness, restitution) {
    const ball = this.ball;
    const vx = x2 - x1;
    const vz = z2 - z1;
    const len2 = vx * vx + vz * vz;
    if (len2 < 1e-8) return false;

    const t = Math.max(0, Math.min(1, ((ball.x - x1) * vx + (ball.z - z1) * vz) / len2));
    const cx = x1 + vx * t;
    const cz = z1 + vz * t;
    const dx = ball.x - cx;
    const dz = ball.z - cz;
    const dist = Math.hypot(dx, dz);
    const minD = TABLE.ballRadius + thickness;

    if (dist < minD && dist > 1e-6) {
      const nx = dx / dist;
      const nz = dz / dist;
      ball.x = cx + nx * (minD + 0.002);
      ball.z = cz + nz * (minD + 0.002);

      const vn = ball.vx * nx + ball.vz * nz;
      if (vn < 0) {
        ball.vx -= (1 + restitution) * vn * nx;
        ball.vz -= (1 + restitution) * vn * nz;
        return true;
      }
    }
    return false;
  }

  collideFlipper(idx) {
    const ball = this.ball;
    const f = FLIPPERS[idx];
    const ang = this.flipperAngles[idx];
    const omega = this.flipperOmegas[idx];
    const tipX = f.pivotX + Math.cos(ang) * f.length;
    const tipZ = f.pivotZ + Math.sin(ang) * f.length;

    const vx = tipX - f.pivotX;
    const vz = tipZ - f.pivotZ;
    const len2 = vx * vx + vz * vz;
    const t = Math.max(0, Math.min(1, ((ball.x - f.pivotX) * vx + (ball.z - f.pivotZ) * vz) / len2));

    const cx = f.pivotX + vx * t;
    const cz = f.pivotZ + vz * t;
    const flipR = f.radiusBase * (1 - t) + f.radiusTip * t;
    const minD = TABLE.ballRadius + flipR;

    const dx = ball.x - cx;
    const dz = ball.z - cz;
    const dist = Math.hypot(dx, dz);

    if (dist < minD && dist > 1e-6) {
      const nx = dx / dist;
      const nz = dz / dist;
      ball.x = cx + nx * (minD + 0.005);
      ball.z = cz + nz * (minD + 0.005);

      // Velocità del punto di contatto sul flipper dovuta alla rotazione: v = omega x r
      const rx = cx - f.pivotX;
      const rz = cz - f.pivotZ;
      const surfVx = -omega * rz;
      const surfVz = omega * rx;

      const relVx = ball.vx - surfVx;
      const relVz = ball.vz - surfVz;
      const relVn = relVx * nx + relVz * nz;

      if (relVn < 0) {
        const restitution = Math.abs(omega) > 1 ? 0.65 : 0.42;
        ball.vx -= (1 + restitution) * relVn * nx;
        ball.vz -= (1 + restitution) * relVn * nz;
        // Leggera spinta extra sui colpi attivi per tiri puliti verso l'alto
        if (Math.abs(omega) > 5 && nz < -0.15) {
          ball.vx += surfVx * 0.25;
          ball.vz += surfVz * 0.25;
          this.events.push({ type: 'flipperHit', side: f.id, x: cx, z: cz });
        }
      }
    }
  }
}
