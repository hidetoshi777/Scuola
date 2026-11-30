// Regole del Flipper di Patty (fase B, 30/11/2026). Lavorano sugli eventi della fisica e decidono:
//  - tiro di precisione al lancio (una corsia P-A-T lampeggia: passarci = 5.000);
//  - blocchi nella Cuccia: le rampe accendono il blocco, tre palline «in cuccia» = multiball a 3 palline;
//  - multiball: le rampe valgono JACKPOT, prese entrambe la Cuccia vale SUPER JACKPOT;
//  - quattro missioni a tempo che partono dalla Cuccia, poi il finale «Patty regina della casa»;
//  - palla extra alla seconda missione; bonus di fine pallina (perso col TILT).
// Le luci (`lights`, `status`) dicono al giocatore che tiro fare: scene3d.js le disegna.

export const SHOTS = ['orbitLeft', 'rampLeft', 'scoop', 'rampRight', 'orbitRight', 'drops'];

export const MISSIONS = [
  { id: 'biscotto', name: 'Ruba il biscotto', help: 'Abbatti 3 biscotti', goal: 3 },
  { id: 'giardino', name: 'Giro del giardino', help: 'Fai 2 giri nelle orbite', goal: 2 },
  { id: 'scale', name: 'Su e giù per le scale', help: 'Rampe alternate: segui la luce', goal: 2 },
  { id: 'gatto', name: 'Caccia al gatto', help: 'Colpisci il tiro acceso: il gatto scappa!', goal: 2 },
];

export const RULES = {
  skillShot: 5000,
  skillCycle: 0.55,       // secondi fra un cambio di corsia e l'altro mentre la pallina è sulla molla
  skillWindow: 4.0,       // dopo il lancio, tempo per arrivare nella corsia giusta
  lockGoalStart: 1,       // rampe per accendere il blocco (cresce di 1 a ogni multiball, fino a 3)
  locksForMultiball: 2,   // palline in cuccia per il multiball
  multiballExtra: 2,      // palline che escono dalla Cuccia (in tutto 3 in gioco)
  multiballSave: 12,
  jackpotStart: 10000,
  jackpotStep: 2500,
  superJackpot: 25000,
  missionTime: 45,
  missionBase: 5000,
  catMove: 6.0,
  wizardTime: 40,
  wizardShot: 5000,
  bonus: { ramps: 500, orbits: 300, scoops: 400, drops: 200, missions: 2500 },
};

const shotOf = ev => {
  if (ev.type === 'rampMade' || ev.type === 'orbit') return ev.shot;
  if (ev.type === 'scoop') return 'scoop';
  if (ev.type === 'dropTarget') return 'drops';
  return null;
};

export class GameRules {
  constructor(sim) {
    // reset() lo chiama la fisica in resetMatch(), quando l'elenco delle palline esiste già
    this.sim = sim;
    this.lights = {};
    this.status = {};
    this.out = [];
  }

  reset() {
    this.locks = 0;
    this.lockLit = false;
    this.lockProgress = 0;
    this.lockGoal = RULES.lockGoalStart;
    this.mb = { active: false, jackpots: 0, jackpotLit: { rampLeft: false, rampRight: false }, superLit: false };
    this.missionIdx = 0;
    this.missionDone = MISSIONS.map(() => false);
    this.missionsDone = 0;
    this.mission = null;
    this.missionReady = true;
    this.wizard = null;
    this.extraBallGiven = false;
    this.lights = {};
    this.status = {};
    this.onBallStart();
  }

  onBallStart() {
    this.perBall = { ramps: 0, orbits: 0, scoops: 0, drops: 0, missions: 0 };
    this.tilted = false;
    this.skill = { target: Math.floor(Math.random() * 3), timer: 0, armed: false, window: 0 };
    this.computeLights();
  }

  push(ev) {
    this.out.push(ev);
  }

  update(dt, events) {
    this.out = events;
    for (const ev of [...events]) this.handle(ev);
    this.tick(dt);
    this.computeLights();
  }

  handle(ev) {
    const sim = this.sim;
    switch (ev.type) {
      case 'launch':
        this.skill.armed = true;
        this.skill.window = RULES.skillWindow;
        break;
      case 'laneEnter':
        if (this.skill.armed) {
          this.skill.armed = false;
          if (ev.index === this.skill.target) {
            const pts = sim.addRaw(RULES.skillShot);
            this.push({ type: 'skillShot', letter: ev.letter, points: pts, x: ev.x, z: ev.z });
          }
        }
        break;
      case 'tilt':
        this.tilted = true;
        break;
      case 'multiplierUp':
      case 'feverStart':
        if (!this.mission && !this.wizard && !this.missionReady) {
          this.missionReady = true;
          this.push({ type: 'missionReady', name: MISSIONS[this.missionIdx].name });
        }
        break;
      case 'multiballEnd':
        this.mb.active = false;
        this.mb.superLit = false;
        this.mb.jackpotLit = { rampLeft: false, rampRight: false };
        this.lockGoal = Math.min(3, this.lockGoal + 1);
        break;
      case 'ballEnd':
        this.endBall(ev);
        break;
      case 'drain':
        this.onBallStart();
        break;
      default:
        break;
    }

    if (ev.type === 'rampMade') this.perBall.ramps += 1;
    if (ev.type === 'orbit') this.perBall.orbits += 1;
    if (ev.type === 'dropTarget') this.perBall.drops += 1;

    const shot = shotOf(ev);
    if (!shot) return;

    if (ev.type === 'scoop') {
      this.perBall.scoops += 1;
      this.onScoop(ev);
      return;
    }
    // multiball: jackpot sulle rampe
    if (this.mb.active && (shot === 'rampLeft' || shot === 'rampRight') && this.mb.jackpotLit[shot]) {
      this.mb.jackpotLit[shot] = false;
      const pts = sim.addRaw(RULES.jackpotStart + RULES.jackpotStep * this.mb.jackpots);
      this.mb.jackpots += 1;
      this.push({ type: 'jackpot', points: pts, x: ev.x, z: ev.z });
      if (!this.mb.jackpotLit.rampLeft && !this.mb.jackpotLit.rampRight) {
        this.mb.superLit = true;
        this.push({ type: 'superJackpotLit' });
      }
    } else if (!this.mb.active && !this.lockLit && ev.type === 'rampMade') {
      this.lockProgress += 1;
      if (this.lockProgress >= this.lockGoal) {
        this.lockLit = true;
        this.push({ type: 'lockLit', locks: this.locks });
      }
    }
    this.shotHit(shot, ev);
  }

  onScoop(ev) {
    const sim = this.sim;
    const hold = s => { if (ev.ball) ev.ball.captured = Math.max(ev.ball.captured, s); };
    if (this.mb.active) {
      if (this.mb.superLit) {
        this.mb.superLit = false;
        this.mb.jackpotLit = { rampLeft: true, rampRight: true };
        const pts = sim.addRaw(RULES.superJackpot);
        hold(1.9);
        this.push({ type: 'superJackpot', points: pts, x: ev.x, z: ev.z });
      }
      this.shotHit('scoop', ev);
      return;
    }
    if (this.lockLit) {
      this.lockLit = false;
      this.lockProgress = 0;
      this.locks += 1;
      hold(1.9);
      if (this.locks >= RULES.locksForMultiball) {
        this.startMultiball();
      } else {
        this.push({ type: 'ballLocked', locks: this.locks, x: ev.x, z: ev.z });
      }
      return;
    }
    if (!this.mission && !this.wizard && this.missionReady) {
      hold(2.2);
      this.startMission();
      return;
    }
    this.shotHit('scoop', ev);
  }

  startMultiball() {
    const sim = this.sim;
    this.locks = 0;
    this.mb = { active: true, jackpots: this.mb.jackpots, jackpotLit: { rampLeft: true, rampRight: true }, superLit: false };
    const extra = sim.releaseFromScoop(RULES.multiballExtra);
    sim.ballSaveTime = Math.max(sim.ballSaveTime, RULES.multiballSave);
    this.push({ type: 'multiballStart', balls: 1 + extra });
  }

  startMission() {
    const def = MISSIONS[this.missionIdx];
    this.missionReady = false;
    const lit = def.id === 'biscotto' ? ['drops']
      : def.id === 'giardino' ? ['orbitLeft', 'orbitRight']
        : def.id === 'scale' ? ['rampLeft']
          : [this.randomShot(null)];
    this.mission = { def, progress: 0, time: RULES.missionTime, lit, catTimer: RULES.catMove };
    this.push({ type: 'missionStart', name: def.name, help: def.help, index: this.missionIdx });
  }

  randomShot(not) {
    const tra = SHOTS.filter(s => s !== not);
    return tra[Math.floor(Math.random() * tra.length)];
  }

  shotHit(shot, ev) {
    const sim = this.sim;
    if (this.wizard) {
      const pts = sim.addScore(RULES.wizardShot);
      this.push({ type: 'wizardShot', points: pts, x: ev.x, z: ev.z });
      return;
    }
    const m = this.mission;
    if (!m || !m.lit.includes(shot)) return;
    m.progress += 1;
    if (m.def.id === 'scale') m.lit = [shot === 'rampLeft' ? 'rampRight' : 'rampLeft'];
    if (m.def.id === 'gatto') { m.lit = [this.randomShot(shot)]; m.catTimer = RULES.catMove; }
    if (m.progress >= m.def.goal) this.completeMission(ev);
    else this.push({ type: 'missionProgress', name: m.def.name, progress: m.progress, goal: m.def.goal, x: ev.x, z: ev.z });
  }

  completeMission(ev) {
    const sim = this.sim;
    const m = this.mission;
    const idx = MISSIONS.indexOf(m.def);
    const pts = sim.addScore(RULES.missionBase * (idx + 1) + Math.round(m.time) * 100);
    this.mission = null;
    this.missionDone[idx] = true;
    this.missionsDone += 1;
    this.perBall.missions += 1;
    this.push({ type: 'missionComplete', name: m.def.name, points: pts, x: ev?.x ?? 0, z: ev?.z ?? 0 });
    if (this.missionsDone >= 2 && !this.extraBallGiven) {
      this.extraBallGiven = true;
      sim.ballsLeft += 1;
      this.push({ type: 'extraBall', ballsLeft: sim.ballsLeft });
    }
    const prossima = MISSIONS.findIndex((_, i) => !this.missionDone[i]);
    if (prossima < 0) {
      this.wizard = { time: RULES.wizardTime };
      this.push({ type: 'wizardStart' });
    } else {
      this.missionIdx = prossima;
    }
  }

  endBall(ev) {
    const sim = this.sim;
    if (this.mission) {
      this.push({ type: 'missionFail', name: this.mission.def.name, reason: 'pallina persa' });
      this.mission = null;
      this.missionReady = true; // la stessa missione riparte con la pallina dopo
    }
    this.mb.active = false;
    this.lockLit = false;
    const b = RULES.bonus, p = this.perBall;
    const base = p.ramps * b.ramps + p.orbits * b.orbits + p.scoops * b.scoops + p.drops * b.drops + p.missions * b.missions;
    const points = this.tilted ? 0 : sim.addRaw(base * ev.multiplier);
    this.push({ type: 'bonus', points, base, multiplier: ev.multiplier, tilted: this.tilted, parts: { ...p } });
  }

  tick(dt) {
    const sim = this.sim;
    // tiro di precisione: la corsia accesa gira finché la pallina è sulla molla
    if (sim.shooterBall && !this.skill.armed) {
      this.skill.timer += dt;
      if (this.skill.timer >= RULES.skillCycle) {
        this.skill.timer = 0;
        this.skill.target = (this.skill.target + 1) % 3;
      }
    }
    if (this.skill.armed) {
      this.skill.window -= dt;
      if (this.skill.window <= 0) this.skill.armed = false;
    }
    if (this.mission) {
      const m = this.mission;
      m.time -= dt;
      if (m.def.id === 'gatto') {
        m.catTimer -= dt;
        if (m.catTimer <= 0) { m.lit = [this.randomShot(m.lit[0])]; m.catTimer = RULES.catMove; }
      }
      if (m.time <= 0) {
        this.mission = null;
        this.push({ type: 'missionFail', name: m.def.name, reason: 'tempo scaduto' });
      }
    }
    if (this.wizard) {
      this.wizard.time -= dt;
      if (this.wizard.time <= 0) {
        this.wizard = null;
        this.missionDone = MISSIONS.map(() => false);
        this.missionIdx = 0;
        this.missionReady = true;
        this.push({ type: 'wizardEnd' });
      }
    }
  }

  // Modi degli inserti: off | on | slow | blink | fast
  computeLights() {
    const L = Object.fromEntries(SHOTS.map(s => [s, 'off']));
    if (this.wizard) {
      for (const s of SHOTS) L[s] = 'fast';
    } else if (this.mb.active) {
      if (this.mb.jackpotLit.rampLeft) L.rampLeft = 'fast';
      if (this.mb.jackpotLit.rampRight) L.rampRight = 'fast';
      if (this.mb.superLit) L.scoop = 'fast';
    } else {
      if (this.mission) for (const s of this.mission.lit) L[s] = 'blink';
      if (this.lockLit) L.scoop = 'on';
      else if (this.missionReady && !this.mission) L.scoop = 'slow';
      if (!this.lockLit && !this.mission) {
        if (L.rampLeft === 'off') L.rampLeft = 'on';
        if (L.rampRight === 'off') L.rampRight = 'on';
      }
    }
    this.lights = L;
    const m = this.mission;
    this.status = {
      locks: this.locks,
      lockLit: this.lockLit,
      lockProgress: this.lockProgress,
      lockGoal: this.lockGoal,
      multiball: this.mb.active,
      ballsInPlay: this.sim.balls.length,
      missionsDone: [...this.missionDone],
      missionReady: this.missionReady,
      mission: m ? { name: m.def.name, help: m.def.help, progress: m.progress, goal: m.def.goal, time: Math.max(0, m.time) } : null,
      wizard: this.wizard ? { time: Math.max(0, this.wizard.time) } : null,
      skillTarget: this.sim.shooterBall || this.skill.armed ? this.skill.target : null,
    };
  }
}
