// Regole e progressione di gioco per NEON 2049 (ispirazione neo-noir originale)

export const MODES = [
  { id: 'MEMORY_MAKER', name: 'Memory Maker · Ana Stelline', sub: 'Ricordi nello Scoop Wallace & Rampa Rain (2×)' },
  { id: 'LAS_VEGAS_DUST', name: 'Las Vegas 2049 · Deckard', sub: 'Completa BASELINE (C-E-L-S) e Rampa Las Vegas' },
  { id: 'SEA_WALL', name: 'Sea Wall · Luv Chase', sub: 'Fai girare lo Spinner LAPD e colpisci i bumper' },
];

export class Rules2049 {
  constructor() {
    this.best = 0;
    this.resetMatch();
  }

  resetMatch() {
    this.state = 'ATTRACT'; // ATTRACT | READY | PLAYING | PAUSED | GAMEOVER
    this.score = 0;
    this.ballsRemaining = 3;
    this.ballNumber = 1;
    this.multiplier = 1;
    this.rollovers = { K: false, D: false, '6': false };
    this.skillShotLane = 'D';
    this.skillShotTimer = 0;
    this.ballSaveTimer = 0;

    this.baselineRemaining = new Set(['C', 'E', 'L', 'S']);
    this.baselineCompletions = 0;
    this.baselineHurryUpTimer = 0;
    this.baselineHurryUpValue = 0;

    this.locks = 0;
    this.lockLit = false;
    this.multiballActive = false;
    this.jackpots = 0;
    this.superJackpotLit = false;

    this.rampShots = 0;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.lastRampId = null;

    this.modeIdx = 0;
    this.completedProtocols = new Set();
    this.protocolProgress = {
      MEMORY_MAKER: 0, // 2 colpi tra Scoop Wallace e Rampa Rain
      LAS_VEGAS_DUST: 0, // 3 progressi tra target BASELINE e Rampa Las Vegas
      SEA_WALL: 0, // 6 colpi combinati tra Bumper VK e Spinner LAPD
    };
    this.callout = { title: 'NEON 2049', sub: 'Premi Spazio o GIOCA per iniziare', color: '#ff9338', timer: 0 };
  }

  startNewMatch() {
    this.resetMatch();
    this.state = 'READY';
    this.ballSaveTimer = 12.0;
    this.skillShotTimer = 8.0;
    this.skillShotLane = 'D';
    this.setCallout('PALLINA 1', 'Skill Shot su corsia D lampeggiante!', '#ff9338', 3.5);
  }

  onBallLaunched() {
    if (this.state === 'READY') this.state = 'PLAYING';
    if (this.ballSaveTimer <= 0.5) this.ballSaveTimer = 11.0;
    if (this.skillShotTimer <= 0) this.skillShotTimer = 5.0;
  }

  rotateRollovers(dir) {
    const order = ['K', 'D', '6'];
    const cur = order.map(k => this.rollovers[k]);
    if (dir > 0) {
      this.rollovers[order[0]] = cur[2];
      this.rollovers[order[1]] = cur[0];
      this.rollovers[order[2]] = cur[1];
      const idx = order.indexOf(this.skillShotLane);
      this.skillShotLane = order[(idx + 1) % 3];
    } else {
      this.rollovers[order[0]] = cur[1];
      this.rollovers[order[1]] = cur[2];
      this.rollovers[order[2]] = cur[0];
      const idx = order.indexOf(this.skillShotLane);
      this.skillShotLane = order[(idx + 2) % 3];
    }
  }

  setCallout(title, sub, color = '#ff9338', dur = 2.6) {
    this.callout = { title, sub, color, timer: dur };
  }

  addPoints(base) {
    const mult = this.multiballActive ? Math.max(2, this.multiplier) : this.multiplier;
    const pts = Math.round(base * mult);
    this.score += pts;
    if (this.score > this.best) this.best = this.score;
    return pts;
  }

  update(dt) {
    if (this.state !== 'PLAYING') return;
    if (this.ballSaveTimer > 0) this.ballSaveTimer = Math.max(0, this.ballSaveTimer - dt);
    if (this.skillShotTimer > 0) this.skillShotTimer = Math.max(0, this.skillShotTimer - dt);
    if (this.baselineHurryUpTimer > 0) {
      this.baselineHurryUpTimer = Math.max(0, this.baselineHurryUpTimer - dt);
      this.baselineHurryUpValue = Math.max(10000, Math.round(55000 * (this.baselineHurryUpTimer / 14)));
    }
    if (this.comboTimer > 0) {
      this.comboTimer = Math.max(0, this.comboTimer - dt);
      if (this.comboTimer === 0) {
        this.comboCount = 0;
        this.lastRampId = null;
      }
    }
    if (this.callout.timer > 0) {
      this.callout.timer = Math.max(0, this.callout.timer - dt);
    }
  }

  _advanceProtocol(protoId, amount, cues) {
    if (this.completedProtocols.has(protoId)) return;
    this.protocolProgress[protoId] = (this.protocolProgress[protoId] || 0) + amount;
    const thresholds = { MEMORY_MAKER: 2, LAS_VEGAS_DUST: 3, SEA_WALL: 6 };
    if (this.protocolProgress[protoId] >= thresholds[protoId]) {
      this.completedProtocols.add(protoId);
      cues.protocolUnlocked = protoId;
      const bonus = this.addPoints(35000);
      const labels = {
        MEMORY_MAKER: ['PROTOCOLLO MEMORY SBLOCCATO!', `Nuovo inserto STELLINE attivo sul piano! (+${bonus.toLocaleString('it-IT')})`, '#ffd166'],
        LAS_VEGAS_DUST: ['PROTOCOLLO VEGAS SBLOCCATO!', `Nuovo inserto DECKARD attivo sul piano! (+${bonus.toLocaleString('it-IT')})`, '#ff9338'],
        SEA_WALL: ['PROTOCOLLO SEA WALL SBLOCCATO!', `Nuovo inserto LAPD K attivo sul piano! (+${bonus.toLocaleString('it-IT')})`, '#28d8ff'],
      };
      const [t, s, c] = labels[protoId];
      if (this.completedProtocols.size === 3) {
        cues.triadComplete = true;
        const masterPts = this.addPoints(100000);
        this.multiplier = Math.min(8, this.multiplier + 2);
        this.setCallout('TRIADE NEXUS-9 COMPLETA!', `Tutti i 3 inserti segreti attivi! +${masterPts.toLocaleString('it-IT')}`, '#ff3fa4', 4.2);
      } else {
        this.setCallout(t, s, c, 3.6);
        const nextIdx = MODES.findIndex(m => !this.completedProtocols.has(m.id));
        if (nextIdx >= 0) this.modeIdx = nextIdx;
      }
      cues.lightShow = { name: 'skill', dur: 1.5 };
    }
  }

  handleEvent(ev, phys) {
    const cues = {
      flashers: [],
      lightShow: null,
      spawnMultiball: 0,
      relaunchSaved: false,
      advanceBall: false,
      protocolUnlocked: null,
      triadComplete: false,
    };

    if (ev.type === 'launch') {
      this.onBallLaunched();
      return cues;
    }

    if (ev.type === 'tiltWarning') {
      this.setCallout('AVVISO TILT', `Attenzione (${ev.count}/2): oscillazione pendolo!`, '#ff4866', 2.0);
      return cues;
    }

    if (ev.type === 'tilt') {
      this.ballSaveTimer = 0;
      this.setCallout('OFF BASELINE // RETIRED', 'Flipper disattivati fino al drenaggio', '#ff2d55', 4.0);
      cues.lightShow = { name: 'tilt', dur: 1.6 };
      return cues;
    }

    if (ev.type === 'bumper') {
      const pts = this.addPoints(1250);
      cues.flashers.push({ x: ev.x, z: ev.z, color: ev.color, strength: 1.0 });
      if (this.callout.timer <= 0.1) {
        this.setCallout('VOIGHT-KAMPFF', `+${pts.toLocaleString('it-IT')} punti`, ev.color, 1.2);
      }
      this._advanceProtocol('SEA_WALL', 1, cues);
      return cues;
    }

    if (ev.type === 'slingshot') {
      this.addPoints(650);
      cues.flashers.push({ x: ev.x, z: ev.z, color: ev.color, strength: 0.75 });
      return cues;
    }

    if (ev.type === 'spinner') {
      this.addPoints(800);
      this._advanceProtocol('SEA_WALL', 1, cues);
      return cues;
    }

    if (ev.type === 'rollover') {
      const label = ev.label;
      if (this.skillShotTimer > 0 && label === this.skillShotLane) {
        this.skillShotTimer = 0;
        const pts = this.addPoints(25000);
        this.multiplier = Math.min(8, this.multiplier + 1);
        this.setCallout('OFFICER KD6-3.7 · SKILL SHOT!', `+${pts.toLocaleString('it-IT')} · Moltiplicatore ${this.multiplier}×`, '#28d8ff', 2.8);
        cues.lightShow = { name: 'skill', dur: 1.2 };
      }
      this.rollovers[label] = true;
      this.addPoints(1500);
      if (this.rollovers.K && this.rollovers.D && this.rollovers['6']) {
        this.rollovers = { K: false, D: false, '6': false };
        const steps = [1, 2, 4, 6, 8];
        const curIdx = steps.indexOf(this.multiplier);
        if (curIdx < steps.length - 1) this.multiplier = steps[curIdx + 1];
        const bonus = this.addPoints(12000);
        this.setCallout(`CORSA K-D-6 · ${this.multiplier}×`, `Moltiplicatore potenziato! +${bonus.toLocaleString('it-IT')}`, '#f4c063', 2.6);
        cues.lightShow = { name: 'kd6', dur: 1.1 };
      }
      return cues;
    }

    if (ev.type === 'dropTarget') {
      this.baselineRemaining.delete(ev.label);
      const pts = this.addPoints(3500);
      cues.flashers.push({ x: ev.x, z: ev.z, color: '#ff9338', strength: 0.9 });
      if (this.baselineRemaining.size === 0) {
        this.baselineCompletions += 1;
        this.lockLit = true;
        this.baselineHurryUpTimer = 14.0;
        this.baselineHurryUpValue = 55000;
        phys.resetDropTargets();
        this.baselineRemaining = new Set(['C', 'E', 'L', 'S']);
        const bpts = this.addPoints(18000);
        this.setCallout('CONSTANT K · BASELINE OK!', `Reliquia 6·10·21: LOCK acceso allo Scoop! +${bpts.toLocaleString('it-IT')}`, '#ff9338', 3.4);
        cues.lightShow = { name: 'baseline', dur: 1.4 };
      } else {
        const phrases = ['CELLS', 'INTERLINKED', 'WITHIN CELLS'];
        const stepPhrase = phrases[Math.min(2, 3 - this.baselineRemaining.size)];
        this.setCallout(`${stepPhrase} · ${ev.label}`, `Test BASELINE: restano ${this.baselineRemaining.size} target (+${pts})`, '#ff9338', 1.5);
      }
      this._advanceProtocol('LAS_VEGAS_DUST', this.baselineRemaining.size === 4 ? 2 : 1, cues);
      return cues;
    }

    if (ev.type === 'rampMade') {
      this.rampShots += 1;
      const isCrossCombo = this.comboTimer > 0 && this.lastRampId && this.lastRampId !== ev.id;
      this.comboCount = isCrossCombo ? this.comboCount + 1 : 1;
      this.comboTimer = 9.0;
      this.lastRampId = ev.id;

      let base = 15000 * this.comboCount;
      if (this.multiballActive) {
        base = 50000;
        this.jackpots += 1;
        if (this.jackpots % 2 === 0) this.superJackpotLit = true;
      } else if (this.rampShots % 2 === 0) {
        this.lockLit = true;
      }
      const pts = this.addPoints(base);
      cues.flashers.push({ x: ev.x, z: ev.z, color: ev.color, strength: 1.3 });
      cues.lightShow = { name: ev.id === 'las_vegas' ? 'vegas' : 'rain', dur: 1.0 };

      if (this.multiballActive) {
        this.setCallout(`JACKPOT RAMPA ${this.comboCount}×!`, `+${pts.toLocaleString('it-IT')} · ${this.superJackpotLit ? 'SUPER JACKPOT sullo Scoop!' : 'Continua sulle rampe!'}`, ev.color, 2.8);
      } else {
        const name = ev.id === 'las_vegas' ? 'LAS VEGAS 2049' : 'SEA WALL // RAIN';
        const comboStr = this.comboCount > 1 ? ` · COMBO ${this.comboCount}×!` : '';
        this.setCallout(`${name}${comboStr}`, `+${pts.toLocaleString('it-IT')}${this.lockLit ? ' · LOCK ACCESO!' : ''}`, ev.color, 2.6);
      }
      this._advanceProtocol(ev.id === 'las_vegas' ? 'LAS_VEGAS_DUST' : 'MEMORY_MAKER', 1, cues);
      return cues;
    }

    if (ev.type === 'scoopCapture') {
      this._advanceProtocol('MEMORY_MAKER', 1, cues);
      cues.flashers.push({ x: ev.x, z: ev.z, color: '#f4c063', strength: 1.4 });
      if (this.multiballActive && this.superJackpotLit) {
        this.superJackpotLit = false;
        const pts = this.addPoints(120000);
        this.setCallout('SUPER JACKPOT WALLACE!', `+${pts.toLocaleString('it-IT')} · Archivi sbloccati!`, '#f4c063', 3.4);
        cues.lightShow = { name: 'blackout', dur: 1.8 };
        return cues;
      }
      if (this.baselineHurryUpTimer > 0) {
        const pts = this.addPoints(this.baselineHurryUpValue);
        this.baselineHurryUpTimer = 0;
        this.setCallout('HURRY-UP WALLACE INCASSATO!', `+${pts.toLocaleString('it-IT')}`, '#ff9338', 2.6);
      }
      if (!this.multiballActive && (this.lockLit || this.locks === 0)) {
        this.locks += 1;
        this.lockLit = false;
        if (this.locks >= 2) {
          this.locks = 0;
          this.multiballActive = true;
          this.ballSaveTimer = Math.max(this.ballSaveTimer, 14.0);
          const pts = this.addPoints(40000);
          this.setCallout('BLACKOUT 2049 · EMP!', `3-Ball Multiball — Colpisci le rampe! (+${pts.toLocaleString('it-IT')})`, '#28d8ff', 4.2);
          cues.spawnMultiball = 2;
          cues.lightShow = { name: 'blackout', dur: 2.2 };
          return cues;
        }
        const pts = this.addPoints(16000);
        this.setCallout(`RELIQUIA 6·10·21 BLOCCATA`, `Lock ${this.locks}/2 nello Scoop Wallace (+${pts.toLocaleString('it-IT')})`, '#ff3fa4', 3.0);
        cues.lightShow = { name: 'lock', dur: 1.2 };
        return cues;
      }
      this.modeIdx = (this.modeIdx + 1) % MODES.length;
      const pts = this.addPoints(10000);
      const m = MODES[this.modeIdx];
      this.setCallout(`WALLACE ARCHIVE · ${m.name}`, `${m.sub} (+${pts.toLocaleString('it-IT')})`, '#f4c063', 2.8);
      return cues;
    }

    if (ev.type === 'drain') {
      if (phys.balls.length > 0) {
        if (phys.balls.length <= 1 && this.multiballActive) {
          this.multiballActive = false;
          this.superJackpotLit = false;
          this.setCallout('BLACKOUT TERMINATO', 'Torna a caricare i Lock sullo Scoop', '#28d8ff', 2.4);
        }
        return cues;
      }

      if (this.ballSaveTimer > 0 && !phys.tilted) {
        this.ballSaveTimer = 0;
        cues.relaunchSaved = true;
        this.setCallout('BALL SAVE ATTIVO!', 'Pallina salvata — rilancio in corso', '#ff9338', 2.5);
        cues.lightShow = { name: 'save', dur: 1.0 };
        return cues;
      }

      // Fine pallina
      this.multiballActive = false;
      this.superJackpotLit = false;
      this.comboCount = 0;
      this.comboTimer = 0;
      this.rollovers = { K: false, D: false, '6': false };

      if (this.ballsRemaining > 1) {
        this.ballsRemaining -= 1;
        this.ballNumber += 1;
        this.multiplier = 1;
        this.state = 'READY';
        this.ballSaveTimer = 12.0;
        this.skillShotTimer = 8.0;
        cues.advanceBall = true;
        this.setCallout(`PALLINA ${this.ballNumber}`, 'Tira la molla (Spazio / ↓) per iniziare!', '#ff9338', 3.2);
      } else {
        this.ballsRemaining = 0;
        this.state = 'GAMEOVER';
        this.setCallout('MISSIONE CONCLUSA', `Punteggio finale: ${this.score.toLocaleString('it-IT')}`, '#f4c063', 5.0);
      }
      return cues;
    }

    return cues;
  }

  getLightsState() {
    const activeMode = MODES[this.modeIdx];
    const hurry = this.baselineHurryUpTimer > 0;
    const lockBlink = this.lockLit || this.locks === 1;
    return {
      ins_vegas_arrow: this.multiballActive ? 'fast' : this.comboTimer > 0 && this.lastRampId === 'rain_district' ? 'blink' : 'slow',
      ins_rain_arrow: this.multiballActive ? 'fast' : this.comboTimer > 0 && this.lastRampId === 'las_vegas' ? 'blink' : 'slow',
      ins_orbit_arrow: activeMode.id === 'SEA_WALL' ? 'blink' : 'slow',
      ins_scoop: this.superJackpotLit ? 'fast' : hurry ? 'blink' : 'on',
      ins_lock: this.lockLit ? 'fast' : lockBlink ? 'slow' : 'off',
      ins_baseline: this.baselineRemaining.size <= 2 ? 'blink' : 'slow',
      ins_k: this.skillShotTimer > 0 && this.skillShotLane === 'K' ? 'fast' : this.rollovers.K ? 'on' : 'off',
      ins_d: this.skillShotTimer > 0 && this.skillShotLane === 'D' ? 'fast' : this.rollovers.D ? 'on' : 'off',
      ins_6: this.skillShotTimer > 0 && this.skillShotLane === '6' ? 'fast' : this.rollovers['6'] ? 'on' : 'off',
      ins_m2: this.multiplier >= 2 ? 'on' : 'off',
      ins_m4: this.multiplier >= 4 ? 'on' : 'off',
      ins_m6: this.multiplier >= 6 ? 'on' : 'off',
      ins_blackout: this.multiballActive ? 'fast' : this.locks > 0 ? 'slow' : 'off',
      ins_save: this.ballSaveTimer > 3 ? 'on' : this.ballSaveTimer > 0 ? 'fast' : 'off',
    };
  }
}
