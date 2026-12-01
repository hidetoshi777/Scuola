// Fisica 3D su piano inclinato per NEON 2049 — unità SI (metri, s), 960 Hz (8 sub-step a 120 Hz)

export class PinballPhysics {
  constructor(layout) {
    this.layout = layout;
    this.ballRadius = layout.table.ballRadius; // 0.0145 m
    this.pitchRad = (layout.table.pitchDeg * Math.PI) / 180;
    this.gravitySlope = (5 / 7) * 9.81 * Math.sin(this.pitchRad);
    this.fixedDt = 1 / 120;
    this.substeps = 8;

    this.balls = [];
    this.nextBallId = 1;
    this.events = [];

    this.leftPressed = false;
    this.rightPressed = false;
    this.tilted = false;

    this.flippers = layout.flippers.map(f => ({
      ...f,
      angle: (f.restAngleDeg * Math.PI) / 180,
      prevAngle: (f.restAngleDeg * Math.PI) / 180,
      omega: 0,
      restAngle: (f.restAngleDeg * Math.PI) / 180,
      activeAngle: (f.activeAngleDeg * Math.PI) / 180,
    }));

    this.dropTargets = layout.dropTargets.map(dt => ({
      ...dt,
      up: true,
    }));

    this.plungerPull = 0; // 0..1
    this.spinnerAngle = 0;
    this.spinnerOmega = 0;
    this.spinnerHalfAccum = 0;

    // Pendolo Tilt
    this.tiltX = 0;
    this.tiltZ = 0;
    this.tiltVx = 0;
    this.tiltVz = 0;
    this.tiltEnergy = 0;
    this.tiltWarnings = 0;
    this.nudgeCooldown = 0;

    this._buildStaticSegments();
  }

  _buildStaticSegments() {
    this.wallSegments = this.layout.walls.map(w => {
      const dx = w.x2 - w.x1;
      const dz = w.z2 - w.z1;
      const len = Math.hypot(dx, dz) || 1;
      return {
        id: w.id,
        kind: w.kind,
        x1: w.x1,
        z1: w.z1,
        x2: w.x2,
        z2: w.z2,
        nx: -dz / len,
        nz: dx / len,
        halfW: (w.w || 0.008) * 0.5,
      };
    });

    this.slingEdges = [];
    for (const sl of this.layout.slingshots) {
      const pts = sl.pts;
      for (let i = 0; i < 3; i++) {
        const [x1, z1] = pts[i];
        const [x2, z2] = pts[(i + 1) % 3];
        const dx = x2 - x1;
        const dz = z2 - z1;
        const len = Math.hypot(dx, dz) || 1;
        let nx = -dz / len;
        let nz = dx / len;
        // Normal verso l'esterno del triangolo
        const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3;
        const cz = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
        const mx = (x1 + x2) * 0.5;
        const mz = (z1 + z2) * 0.5;
        if ((mx - cx) * nx + (mz - cz) * nz < 0) {
          nx = -nx;
          nz = -nz;
        }
        this.slingEdges.push({
          slingId: sl.id,
          color: sl.color,
          active: i === sl.activeEdge,
          kickSpeed: sl.kickSpeed,
          x1,
          z1,
          x2,
          z2,
          nx,
          nz,
        });
      }
    }
  }

  resetTable() {
    this.balls = [];
    this.events = [];
    this.tilted = false;
    this.tiltX = 0;
    this.tiltZ = 0;
    this.tiltVx = 0;
    this.tiltVz = 0;
    this.tiltEnergy = 0;
    this.tiltWarnings = 0;
    this.spinnerOmega = 0;
    this.spinnerHalfAccum = 0;
    this.resetDropTargets();
  }

  resetDropTargets() {
    for (const dt of this.dropTargets) dt.up = true;
  }

  spawnBallInLane(jitterSeed = 0) {
    const p = this.layout.plunger;
    const jx = jitterSeed ? (Math.sin(jitterSeed * 12.9898) * 0.0012) : 0;
    const ball = this._createBall(p.x + jx, this.ballRadius, p.restZ - this.ballRadius - 0.0005, 0, 0);
    this.balls.push(ball);
    return ball;
  }

  spawnExtraBall(x = 0.012, z = -0.145, vx = -0.25, vz = 1.25) {
    const ball = this._createBall(x, this.ballRadius, z, vx, vz);
    ball.scoopCooldown = 0.9;
    this.balls.push(ball);
    return ball;
  }

  placeBall(x, z, vx = 0, vz = 0) {
    if (this.balls.length === 0) this.spawnBallInLane();
    const b = this.balls[0];
    b.x = x;
    b.y = this.ballRadius;
    b.z = z;
    b.vx = vx;
    b.vz = vz;
    b.onRamp = null;
    b.scoopHold = 0;
    b.scoopCooldown = 0.25;
  }

  _createBall(x, y, z, vx, vz) {
    return {
      id: this.nextBallId++,
      x,
      y,
      z,
      vx,
      vz,
      spinY: 0,
      quat: [0, 0, 0, 1],
      onRamp: null,
      rampCooldown: 0,
      scoopHold: 0,
      scoopCooldown: 0,
      insideRollovers: new Set(),
      prevOrbitDelta: null,
      stallTimer: 0,
      lastDistCheckX: x,
      lastDistCheckZ: z,
    };
  }

  setFlippers(left, right) {
    this.leftPressed = !!left && !this.tilted;
    this.rightPressed = !!right && !this.tilted;
  }

  launchPlunger(pullRatio = 0.88) {
    const p = this.layout.plunger;
    const speed = p.minSpeed + (p.maxSpeed - p.minSpeed) * Math.max(0.15, Math.min(1, pullRatio));
    let launched = false;
    for (const b of this.balls) {
      if (b.x > 0.222 && b.z > 0.34 && !b.onRamp) {
        b.vz = -speed;
        b.vx += (Math.sin(b.id * 7.3 + pullRatio * 19) * 0.03);
        launched = true;
      }
    }
    if (launched) {
      this.events.push({ type: 'launch', strength: pullRatio });
    }
    this.plungerPull = 0;
    return launched;
  }

  nudge(dirX = 0, dirZ = -1) {
    if (this.nudgeCooldown > 0 || this.tilted) return false;
    this.nudgeCooldown = 0.18;
    const len = Math.hypot(dirX, dirZ) || 1;
    const nx = dirX / len;
    const nz = dirZ / len;
    for (const b of this.balls) {
      if (!b.onRamp && b.scoopHold <= 0) {
        b.vx += nx * 0.34;
        b.vz += nz * 0.24;
      }
    }
    this.tiltVx += nx * 1.45;
    this.tiltVz += nz * 1.15;
    this.tiltEnergy += 1.05;
    if (this.tiltEnergy >= 2.8) {
      this.tilted = true;
      this.leftPressed = false;
      this.rightPressed = false;
      this.events.push({ type: 'tilt' });
    } else if (this.tiltEnergy >= 1.15) {
      this.tiltWarnings += 1;
      this.events.push({ type: 'tiltWarning', count: this.tiltWarnings });
    }
    return true;
  }

  step(dt = this.fixedDt) {
    const steps = Math.max(1, Math.round(dt / this.fixedDt));
    for (let s = 0; s < steps; s++) {
      this._stepFixed(this.fixedDt);
    }
  }

  _stepFixed(dt) {
    if (this.nudgeCooldown > 0) this.nudgeCooldown = Math.max(0, this.nudgeCooldown - dt);

    // Decadimento pendolo tilt
    const axTilt = -22.0 * this.tiltX - 3.6 * this.tiltVx;
    const azTilt = -22.0 * this.tiltZ - 3.6 * this.tiltVz;
    this.tiltVx += axTilt * dt;
    this.tiltVz += azTilt * dt;
    this.tiltX += this.tiltVx * dt;
    this.tiltZ += this.tiltVz * dt;
    this.tiltEnergy = Math.max(0, this.tiltEnergy - dt * 0.42);

    // Rotazione spinner
    if (Math.abs(this.spinnerOmega) > 0.2) {
      const dAng = this.spinnerOmega * dt;
      this.spinnerAngle += dAng;
      this.spinnerHalfAccum += Math.abs(dAng);
      while (this.spinnerHalfAccum >= Math.PI) {
        this.spinnerHalfAccum -= Math.PI;
        this.events.push({
          type: 'spinner',
          x: this.layout.spinner.x,
          z: this.layout.spinner.z,
        });
      }
      this.spinnerOmega *= Math.exp(-3.4 * dt);
    } else {
      this.spinnerOmega = 0;
    }

    const subDt = dt / this.substeps;
    for (let k = 0; k < this.substeps; k++) {
      this._stepSub(subDt);
    }

    // Controllo drenaggio, blocco corsia lancio e visual quat update
    const drained = [];
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      if (b.z > 0.562) {
        drained.push(b);
        this.balls.splice(i, 1);
      } else {
        this._advanceBallRotation(b, dt);
      }
    }
    for (const db of drained) {
      this.events.push({ type: 'drain', ballId: db.id, x: db.x, z: db.z });
    }
  }

  _advanceBallRotation(b, dt) {
    const speed = Math.hypot(b.vx, b.vz);
    if (speed < 1e-4) return;
    // Asse di rotolamento orizzontale perpendicolare a (vx, vz)
    const ax = b.vz / speed;
    const az = -b.vx / speed;
    const angle = (speed * dt) / this.ballRadius;
    const half = angle * 0.5;
    const s = Math.sin(half);
    const dq = [ax * s, 0, az * s, Math.cos(half)];
    b.quat = mulQuat(dq, b.quat);
  }

  _stepSub(dt) {
    // Aggiorna flipper solenoide
    for (const fl of this.flippers) {
      fl.prevAngle = fl.angle;
      const pressed = fl.id === 'left' ? this.leftPressed : this.rightPressed;
      const target = pressed ? fl.activeAngle : fl.restAngle;
      const diff = target - fl.angle;
      const maxRate = pressed ? fl.riseSpeed : fl.fallSpeed;
      const step = Math.sign(diff) * Math.min(Math.abs(diff), maxRate * dt);
      fl.angle += step;
      fl.omega = step / dt;
    }

    const r = this.ballRadius;
    const sc = this.layout.scoop;

    for (const b of this.balls) {
      if (b.rampCooldown > 0) b.rampCooldown = Math.max(0, b.rampCooldown - dt);
      if (b.scoopCooldown > 0) b.scoopCooldown = Math.max(0, b.scoopCooldown - dt);

      // Palla catturata nello scoop Wallace
      if (b.scoopHold > 0) {
        b.scoopHold -= dt;
        b.x = sc.x;
        b.z = sc.z;
        b.y = r * 0.6;
        b.vx = 0;
        b.vz = 0;
        if (b.scoopHold <= 0) {
          b.y = r;
          b.vx = sc.ejectVx + (Math.sin(b.id * 5.7) * 0.04);
          b.vz = sc.ejectVz;
          b.scoopCooldown = 1.05;
          this.events.push({ type: 'scoopEject', id: sc.id, x: sc.x, z: sc.z });
        }
        continue;
      }

      // Palla su rampa 3D
      if (b.onRamp) {
        const ramp = b.onRamp.ramp;
        b.onRamp.t += dt / ramp.duration;
        if (!b.onRamp.scored && b.onRamp.t >= 0.45) {
          b.onRamp.scored = true;
          this.events.push({ type: 'rampMade', id: ramp.id, color: ramp.color, x: b.x, z: b.z });
        }
        if (b.onRamp.t >= 1.0) {
          const endPt = ramp.pts[ramp.pts.length - 1];
          b.x = endPt[0];
          b.y = r;
          b.z = endPt[2];
          b.vx = ramp.exitVx;
          b.vz = ramp.exitVz;
          b.onRamp = null;
          b.rampCooldown = 0.55;
        } else {
          const pos = sampleCatmullPath(ramp.pts, b.onRamp.t);
          const nextPos = sampleCatmullPath(ramp.pts, Math.min(1, b.onRamp.t + 0.02));
          b.x = pos[0];
          b.y = pos[1] + r;
          b.z = pos[2];
          b.vx = (nextPos[0] - pos[0]) / (ramp.duration * 0.02);
          b.vz = (nextPos[2] - pos[2]) / (ramp.duration * 0.02);
        }
        continue;
      }

      // Gravità sul piano inclinato + resistenza al rotolamento realistica
      b.vz += this.gravitySlope * dt;
      const drag = Math.exp(-0.15 * dt);
      b.vx *= drag;
      b.vz *= drag;

      // Clamping velocità massima leggibile a occhio nudo (~0.35 s per l'intero campo)
      const spd = Math.hypot(b.vx, b.vz);
      if (spd > 3.25) {
        b.vx *= 3.25 / spd;
        b.vz *= 3.25 / spd;
      }

      b.x += b.vx * dt;
      b.z += b.vz * dt;
      b.y = r;

      // Sostegno dinamico sulla faccia anteriore della punta del plunger (segue anche la trazione della molla!)
      const pl = this.layout.plunger;
      const tipZ = pl.restZ + this.plungerPull * (pl.maxPull || 0.028);
      if (b.x > 0.226 && b.z + r > tipZ && b.z < 0.525) {
        b.z = tipZ - r;
        if (b.vz > 0) b.vz = -b.vz * 0.16;
      }

      // Muri statici
      for (const seg of this.wallSegments) {
        const rest = seg.kind === 'arch' ? 0.74 : 0.56;
        this._collideBallSegment(b, seg.x1, seg.z1, seg.x2, seg.z2, r + seg.halfW, rest);
      }

      // One-way gate sopra corsia lancio
      const g = this.layout.oneWayGate;
      const dotAllow = b.vx * g.allowNx + b.vz * g.allowNz;
      if (dotAllow < 0) {
        this._collideBallSegment(b, g.x1, g.z1, g.x2, g.z2, r + 0.004, 0.52);
      }

      // Colonnine tornite (posts)
      for (const p of this.layout.posts) {
        this._collideBallCircle(b, p.x, p.z, r + p.r, 0.72, 0);
      }

      // Slingshot (triangoli con lato attivo)
      for (const se of this.slingEdges) {
        const hit = this._collideBallSegment(b, se.x1, se.z1, se.x2, se.z2, r + 0.003, se.active && !this.tilted ? 1.0 : 0.65);
        if (hit && se.active && !this.tilted) {
          const away = b.vx * se.nx + b.vz * se.nz;
          if (away < se.kickSpeed) {
            b.vx = se.nx * se.kickSpeed + (Math.sin(b.id * 3.1 + b.z * 21) * 0.12);
            b.vz = se.nz * se.kickSpeed;
          }
          this.events.push({ type: 'slingshot', id: se.slingId, x: b.x, z: b.z, color: se.color });
        }
      }

      // 3 Bumper Voight-Kampff
      for (const bm of this.layout.bumpers) {
        const hit = this._collideBallCircle(
          b,
          bm.x,
          bm.z,
          r + bm.r,
          0.90,
          this.tilted ? 0 : bm.kickSpeed,
        );
        if (hit && !this.tilted) {
          this.events.push({ type: 'bumper', id: bm.id, x: bm.x, z: bm.z, color: bm.color });
        }
      }

      // Drop Targets BASELINE
      for (const dtObj of this.dropTargets) {
        if (!dtObj.up) continue;
        const tx = -dtObj.nz;
        const tz = dtObj.nx;
        const hw = dtObj.width * 0.5;
        const x1 = dtObj.x - tx * hw;
        const z1 = dtObj.z - tz * hw;
        const x2 = dtObj.x + tx * hw;
        const z2 = dtObj.z + tz * hw;
        const hit = this._collideBallSegment(b, x1, z1, x2, z2, r + dtObj.thickness * 0.5, 0.78);
        if (hit) {
          dtObj.up = false;
          this.events.push({ type: 'dropTarget', id: dtObj.id, label: dtObj.label, x: dtObj.x, z: dtObj.z, color: dtObj.color });
        }
      }

      // Flipper a solenoide
      for (const fl of this.flippers) {
        this._collideBallFlipper(b, fl);
      }

      // Rollovers K-D-6
      for (const ro of this.layout.rollovers) {
        const dist = Math.hypot(b.x - ro.x, b.z - ro.z);
        if (dist < ro.r) {
          if (!b.insideRollovers.has(ro.id)) {
            b.insideRollovers.add(ro.id);
            this.events.push({ type: 'rollover', id: ro.id, label: ro.label, x: ro.x, z: ro.z });
          }
        } else if (dist > ro.r * 1.45) {
          b.insideRollovers.delete(ro.id);
        }
      }

      // Orbit Spinner trigger
      const sp = this.layout.spinner;
      if (Math.abs(b.x - sp.x) < sp.width * 0.55) {
        const d = b.z - sp.z;
        if (b.prevOrbitDelta !== null && Math.sign(d) !== Math.sign(b.prevOrbitDelta) && Math.abs(d) < 0.03) {
          const kickOmega = Math.max(12, Math.min(68, Math.abs(b.vz) * 26));
          this.spinnerOmega = (b.vz < 0 ? 1 : -1) * kickOmega;
        }
        b.prevOrbitDelta = d;
      } else {
        b.prevOrbitDelta = null;
      }

      // Ingresso rampe
      if (b.rampCooldown <= 0) {
        for (const rmp of this.layout.ramps) {
          const dist = Math.hypot(b.x - rmp.entryX, b.z - rmp.entryZ);
          if (dist < rmp.entryRadius && b.vz < rmp.minEntryVz) {
            b.onRamp = { ramp: rmp, t: 0, scored: false };
            break;
          }
        }
        if (b.onRamp) continue;
      }

      // Ingresso scoop Wallace Monolith
      if (b.scoopCooldown <= 0 && !this.tilted) {
        const distSc = Math.hypot(b.x - sc.x, b.z - sc.z);
        if (distSc < sc.r && Math.hypot(b.vx, b.vz) < 2.8) {
          b.scoopHold = sc.holdSec;
          this.events.push({ type: 'scoopCapture', id: sc.id, x: sc.x, z: sc.z });
        }
      }
    }

    // Collisioni palla-palla in Multiball
    for (let i = 0; i < this.balls.length; i++) {
      const a = this.balls[i];
      if (a.onRamp || a.scoopHold > 0) continue;
      for (let j = i + 1; j < this.balls.length; j++) {
        const b = this.balls[j];
        if (b.onRamp || b.scoopHold > 0) continue;
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const dist = Math.hypot(dx, dz);
        const minD = 2 * r;
        if (dist > 1e-6 && dist < minD) {
          const nx = dx / dist;
          const nz = dz / dist;
          const pen = (minD - dist) * 0.5;
          a.x -= nx * pen;
          a.z -= nz * pen;
          b.x += nx * pen;
          b.z += nz * pen;
          const rvx = b.vx - a.vx;
          const rvz = b.vz - a.vz;
          const vn = rvx * nx + rvz * nz;
          if (vn < 0) {
            const imp = -(1 + 0.92) * vn * 0.5;
            a.vx -= imp * nx;
            a.vz -= imp * nz;
            b.vx += imp * nx;
            b.vz += imp * nz;
          }
        }
      }
    }
  }

  _collideBallCircle(b, cx, cz, minDist, restitution, kickSpeed) {
    const dx = b.x - cx;
    const dz = b.z - cz;
    const dist = Math.hypot(dx, dz);
    if (dist >= minDist || dist < 1e-7) return false;
    const nx = dx / dist;
    const nz = dz / dist;
    b.x = cx + nx * minDist;
    b.z = cz + nz * minDist;
    const vn = b.vx * nx + b.vz * nz;
    if (vn < 0) {
      b.vx -= (1 + restitution) * vn * nx;
      b.vz -= (1 + restitution) * vn * nz;
    }
    if (kickSpeed > 0) {
      const curOut = b.vx * nx + b.vz * nz;
      if (curOut < kickSpeed) {
        b.vx = nx * kickSpeed + (b.vx - curOut * nx) * 0.45;
        b.vz = nz * kickSpeed + (b.vz - curOut * nz) * 0.45;
      }
    }
    return true;
  }

  _collideBallSegment(b, x1, z1, x2, z2, minDist, restitution) {
    const vx = x2 - x1;
    const vz = z2 - z1;
    const len2 = vx * vx + vz * vz;
    if (len2 < 1e-9) return false;
    let t = ((b.x - x1) * vx + (b.z - z1) * vz) / len2;
    t = Math.max(0, Math.min(1, t));
    const px = x1 + vx * t;
    const pz = z1 + vz * t;
    const dx = b.x - px;
    const dz = b.z - pz;
    const dist = Math.hypot(dx, dz);
    if (dist >= minDist || dist < 1e-7) return false;
    const nx = dx / dist;
    const nz = dz / dist;
    b.x = px + nx * minDist;
    b.z = pz + nz * minDist;
    const vn = b.vx * nx + b.vz * nz;
    if (vn < 0) {
      b.vx -= (1 + restitution) * vn * nx;
      b.vz -= (1 + restitution) * vn * nz;
      return true;
    }
    return false;
  }

  _collideBallFlipper(b, fl) {
    const dirX = Math.cos(fl.angle);
    const dirZ = Math.sin(fl.angle);
    const dx = b.x - fl.pivotX;
    const dz = b.z - fl.pivotZ;
    let t = (dx * dirX + dz * dirZ) / fl.length;
    t = Math.max(0, Math.min(1, t));
    const px = fl.pivotX + dirX * fl.length * t;
    const pz = fl.pivotZ + dirZ * fl.length * t;
    const rFl = fl.baseRadius * (1 - t) + fl.tipRadius * t;
    const minDist = this.ballRadius + rFl;

    const cdx = b.x - px;
    const cdz = b.z - pz;
    const dist = Math.hypot(cdx, cdz);
    if (dist >= minDist || dist < 1e-7) return;

    const nx = cdx / dist;
    const nz = cdz / dist;
    b.x = px + nx * minDist;
    b.z = pz + nz * minDist;

    // Velocità superficiale del punto di contatto sulla paletta
    const rpx = px - fl.pivotX;
    const rpz = pz - fl.pivotZ;
    const vflX = -fl.omega * rpz;
    const vflZ = fl.omega * rpx;

    const rvx = b.vx - vflX;
    const rvz = b.vz - vflZ;
    const vn = rvx * nx + rvz * nz;
    if (vn < 0) {
      const rest = Math.abs(fl.omega) > 1.5 ? 0.56 : 0.42;
      const imp = -(1 + rest) * vn;
      b.vx += imp * nx;
      b.vz += imp * nz;
      if (Math.abs(fl.omega) > 5) {
        const boost = Math.hypot(vflX, vflZ) * 0.34;
        b.vx += nx * boost;
        b.vz += nz * boost;
        const sp = Math.hypot(b.vx, b.vz);
        if (sp > 2.95) {
          b.vx *= 2.95 / sp;
          b.vz *= 2.95 / sp;
        }
        this.events.push({ type: 'flipperHit', id: fl.id, x: px, z: pz });
      }
    }
  }

  consumeEvents() {
    if (this.events.length === 0) return [];
    const out = this.events;
    this.events = [];
    return out;
  }
}

export function sampleCatmullPath(pts, tGlobal) {
  const nSeg = pts.length - 1;
  const scaled = Math.max(0, Math.min(nSeg - 1e-6, tGlobal * nSeg));
  const i = Math.floor(scaled);
  const t = scaled - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[Math.min(nSeg, i + 2)];
  const t2 = t * t;
  const t3 = t2 * t;
  return [
    0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
    0.5 * ((2 * p1[2]) + (-p0[2] + p2[2]) * t + (2 * p0[2] - 5 * p1[2] + 4 * p2[2] - p3[2]) * t2 + (-p0[2] + 3 * p1[2] - 3 * p2[2] + p3[2]) * t3),
  ];
}

function mulQuat(a, b) {
  const ax = a[0], ay = a[1], az = a[2], aw = a[3];
  const bx = b[0], by = b[1], bz = b[2], bw = b[3];
  return [
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz,
  ];
}
