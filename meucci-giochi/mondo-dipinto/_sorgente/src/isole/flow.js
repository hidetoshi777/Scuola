// ---------- regia delle transizioni tra isole (Tappe 3-8: nuvole, vortice, vista dall'alto, audio, movimento ridotto) ----------
class Flow {
  constructor(stage, loader, onUpdate, opts = {}) {
    this.stage = stage;
    this.loader = loader;
    this.onUpdate = onUpdate || (() => {});
    this.sound = opts.sound || null;
    this.reducedMotion = !!opts.reducedMotion;
    this.mode = 0;       // 0 ferma, 1 stampa dalle nuvole, 2 vortice di colore, 3 semplice
    this.prog = 0;
    this.dir = 1;
    this.top = 0;        // 0 vista obliqua, 1 vista dall'alto
    this.topTarget = 0;
    this.topRaf = 0;
    this.fromIdx = 0;
    this.toIdx = 0;
    this.active = false;
    this.lastEffect = 2; // la prima transizione sceglie 1 (nuvole), poi alterna 2 (vortice)
    this.rafId = 0;
    this.fadeTimer = 0;
    this.tStart = 0;
    this.duration = 6.5;
    this.durations = { 1: 6.5, 2: 4.6, 3: 2.2 };
  }

  // Posizione delle due nuvole-testina durante la stampa dalle nuvole
  cloudsAt(prog) {
    const fadeIn = sstep(0.03, 0.14, prog);
    const fadeOut = 1.0 - sstep(0.86, 0.97, prog);
    const a = fadeIn * fadeOut;
    const sweep = clamp((prog - 0.14) / 0.70, 0, 1);
    const zBase = lerp(-3.0, 0.8, sweep);
    const x1 = Math.sin(sweep * Math.PI * 5.0 - 0.5) * 3.15;
    const x2 = Math.sin(sweep * Math.PI * 5.0 + 1.85) * 2.95;
    const y1 = 4.65 + Math.sin(prog * 14.0) * 0.08;
    const y2 = 4.95 + Math.cos(prog * 11.5) * 0.08;
    return {
      cloud1: [x1, y1, zBase - 0.35, a],
      cloud2: [x2, y2, zBase + 0.35, a],
    };
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (this.fadeTimer) {
      clearTimeout(this.fadeTimer);
      this.fadeTimer = 0;
    }
    if (this.sound) this.sound.silence();
    this.active = false;
  }

  nextEffect() {
    this.lastEffect = this.lastEffect === 1 ? 2 : 1;
    return this.lastEffect;
  }

  stateAt(mode, prog, dir, timeSec) {
    const cl = mode === 1 ? this.cloudsAt(prog) : { cloud1: [0, 0, 0, 0], cloud2: [0, 0, 0, 0] };
    return {
      mode,
      prog,
      dir,
      top: this.top,
      time: timeSec,
      cloud1: cl.cloud1,
      cloud2: cl.cloud2,
    };
  }

  setTopView(on, instant = false) {
    this.topTarget = on ? 1 : 0;
    if (this.topRaf) {
      cancelAnimationFrame(this.topRaf);
      this.topRaf = 0;
    }
    if (instant || this.reducedMotion) {
      this.top = this.topTarget;
      if (!this.active) this.stage.draw(this.stateAt(this.mode, this.prog, this.dir, 0));
      return Promise.resolve(this.top);
    }
    const startVal = this.top;
    const targetVal = this.topTarget;
    if (Math.abs(targetVal - startVal) < 0.001) return Promise.resolve(this.top);
    const t0 = performance.now();
    const dur = 850;
    return new Promise((resolve) => {
      const tick = (now) => {
        const u = clamp((now - t0) / dur, 0, 1);
        this.top = lerp(startVal, targetVal, sstep(0, 1, u));
        if (!this.active) this.stage.draw(this.stateAt(0, 0, 1, 0));
        if (u >= 1) {
          this.top = targetVal;
          this.topRaf = 0;
          resolve(this.top);
          return;
        }
        this.topRaf = requestAnimationFrame(tick);
      };
      this.topRaf = requestAnimationFrame(tick);
    });
  }

  async go(fromIdx, toIdx, forcedMode) {
    this.stop();
    const dir = toIdx >= fromIdx ? 1 : -1;
    this.fromIdx = fromIdx;
    this.toIdx = toIdx;
    this.dir = dir;

    const [islA, islB] = await Promise.all([this.loader(fromIdx), this.loader(toIdx)]);

    // Movimento ridotto: dissolvenza pulita sulla carta (~0,8 s) senza volo di pennellate né suoni forti
    if (this.reducedMotion && !forcedMode) {
      this.active = true;
      this.mode = 3;
      this.prog = 0;
      const cv = this.stage.cv;
      this.onUpdate({ phase: 'start', mode: 3, fromIdx, toIdx, prog: 0, reduced: true });
      cv.style.transition = 'opacity 0.38s ease';
      cv.style.opacity = '0';
      return new Promise((resolve) => {
        this.fadeTimer = setTimeout(() => {
          this.stage.setIsland(toIdx, islB);
          this.stage.draw(this.stateAt(0, 0, 1, 0));
          cv.style.transition = 'opacity 0.42s ease';
          cv.style.opacity = '1';
          this.fadeTimer = setTimeout(() => {
            this.fadeTimer = 0;
            this.active = false;
            this.mode = 0;
            this.prog = 0;
            cv.style.transition = '';
            this.onUpdate({ phase: 'end', mode: 0, fromIdx, toIdx, prog: 1, reduced: true });
            resolve(true);
          }, 420);
        }, 380);
      });
    }

    const mode = forcedMode || this.nextEffect();
    this.mode = mode;
    this.prog = 0;
    this.duration = this.durations[mode] || 5.0;

    this.stage.setPair(fromIdx, islA, toIdx, islB);
    this.active = true;
    this.tStart = performance.now();
    this.onUpdate({ phase: 'start', mode, fromIdx, toIdx, prog: 0 });

    return new Promise((resolve) => {
      const tick = (now) => {
        if (!this.active) {
          resolve(false);
          return;
        }
        const elapsed = (now - this.tStart) / 1000;
        this.prog = clamp(elapsed / this.duration, 0, 1);
        this.stage.draw(this.stateAt(this.mode, this.prog, this.dir, elapsed));
        if (this.sound) this.sound.update(this.mode, this.prog, this.reducedMotion);
        if (this.prog >= 1) {
          this.stop();
          this.mode = 0;
          this.prog = 0;
          this.stage.setIsland(toIdx, islB);
          this.stage.draw(this.stateAt(0, 0, 1, elapsed));
          this.onUpdate({ phase: 'end', mode: 0, fromIdx, toIdx, prog: 1 });
          resolve(true);
          return;
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    });
  }

  // Hook sincrono per ispezionare o fotografare un istante preciso in Playwright
  async freezeAt(fromIdx, toIdx, mode, prog, dir = 1) {
    this.stop();
    const [islA, islB] = await Promise.all([this.loader(fromIdx), this.loader(toIdx)]);
    this.fromIdx = fromIdx;
    this.toIdx = toIdx;
    this.mode = mode;
    this.prog = clamp(prog, 0, 1);
    this.dir = dir;
    if (mode === 0) {
      this.stage.setIsland(fromIdx, islA);
    } else {
      this.stage.setPair(fromIdx, islA, toIdx, islB);
    }
    const st = this.stateAt(mode, this.prog, dir, this.prog * (this.durations[mode] || 5.0));
    this.stage.draw(st);
    this.onUpdate({ phase: 'freeze', mode, fromIdx, toIdx, prog: this.prog });
    return st;
  }
}
