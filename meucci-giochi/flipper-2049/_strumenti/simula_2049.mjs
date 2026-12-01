import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PinballPhysics } from '../src/physics.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const layout = JSON.parse(fs.readFileSync(path.join(here, '../src/layout.json'), 'utf8'));

const N_BALLS = Number(process.argv[2] || 500);
const SEED = Number(process.argv[3] || 42);

function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(SEED);
const durations = [];
let jams = 0;
let outOfBounds = 0;
const counts = {
  bumpers: 0,
  slingshots: 0,
  rollovers: 0,
  dropTargets: 0,
  ramps: 0,
  scoop: 0,
  spinner: 0,
};
const drainSides = { left: 0, center: 0, right: 0 };

for (let i = 0; i < N_BALLS; i++) {
  const phys = new PinballPhysics(layout);
  phys.spawnBallInLane(i + SEED * 17);
  phys.launchPlunger(0.68 + rng() * 0.30);

  let lastCheckX = phys.balls[0].x;
  let lastCheckZ = phys.balls[0].z;
  let stallSec = 0;
  let tSim = 0;
  const maxSec = 180;
  const dt = phys.fixedDt;

  let leftHold = 0;
  let rightHold = 0;
  let leftCool = 0;
  let rightCool = 0;

  while (phys.balls.length > 0 && tSim < maxSec) {
    const b = phys.balls[0];

    // Bot reattivo nella fascia di tiro dei flipper con rilascio dopo il colpo (niente cradle infinito)
    const nearLeft = b.z > 0.380 && b.z < 0.485 && b.x < 0.002 && b.x > -0.155 && b.vz >= -0.05;
    const nearRight = b.z > 0.380 && b.z < 0.485 && b.x > -0.044 && b.x < 0.115 && b.vz >= -0.05;

    if (nearLeft && leftHold <= 0 && leftCool <= 0) {
      leftHold = 0.18;
      leftCool = 0.28;
    }
    if (nearRight && rightHold <= 0 && rightCool <= 0) {
      rightHold = 0.18;
      rightCool = 0.28;
    }
    if (b.vz < -0.15) {
      if (b.x < -0.01) leftHold = 0;
      else rightHold = 0;
    }

    const leftDown = leftHold > 0;
    const rightDown = rightHold > 0;
    if (leftHold > 0) leftHold -= dt;
    if (rightHold > 0) rightHold -= dt;
    if (leftCool > 0) leftCool -= dt;
    if (rightCool > 0) rightCool -= dt;

    phys.setFlippers(leftDown, rightDown);
    phys.step(dt);
    tSim += dt;

    for (const ev of phys.consumeEvents()) {
      if (ev.type === 'bumper') counts.bumpers++;
      else if (ev.type === 'slingshot') counts.slingshots++;
      else if (ev.type === 'rollover') counts.rollovers++;
      else if (ev.type === 'dropTarget') counts.dropTargets++;
      else if (ev.type === 'rampMade') counts.ramps++;
      else if (ev.type === 'scoopCapture') counts.scoop++;
      else if (ev.type === 'spinner') counts.spinner++;
      else if (ev.type === 'drain') {
        if (ev.x < -0.12) drainSides.left++;
        else if (ev.x > 0.08) drainSides.right++;
        else drainSides.center++;
      }
    }

    if (phys.balls.length > 0) {
      const cur = phys.balls[0];
      if (Math.abs(cur.x) > 0.30 || cur.z < -0.58 || cur.z > 0.62) {
        outOfBounds++;
        break;
      }
      if (!cur.onRamp && cur.scoopHold <= 0) {
        const moved = Math.hypot(cur.x - lastCheckX, cur.z - lastCheckZ);
        if (moved < 0.004) {
          stallSec += dt;
          if (stallSec > 4.0) {
            jams++;
            break;
          }
        } else {
          stallSec = 0;
          lastCheckX = cur.x;
          lastCheckZ = cur.z;
        }
      }
    }
  }
  durations.push(tSim);
}

durations.sort((a, b) => a - b);
const avg = durations.reduce((s, v) => s + v, 0) / durations.length;
const med = durations[Math.floor(durations.length / 2)];
console.log(JSON.stringify({
  palline: N_BALLS,
  durata_media_s: Number(avg.toFixed(2)),
  durata_mediana_s: Number(med.toFixed(2)),
  incastri: jams,
  fuori_tavolo: outOfBounds,
  scoli: drainSides,
  colpi: counts,
}, null, 2));
