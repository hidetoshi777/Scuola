import { PinballPhysics } from './physics.js?v=12';
import { Rules2049, MODES } from './rules.js?v=12';
import { Scene2049 } from './scene3d.js?v=38';
import { Audio2049 } from './audio.js?v=14';
import { HoloClipPlayer, protocolHasHolo } from './holo-clip.js?v=10';

const BEST_KEY = 'neon-2049-best:v1';

async function boot() {
  const layout = await fetch('./src/layout.json?v=14').then(r => {
    if (!r.ok) throw new Error(`HTTP ${r.status} su layout.json`);
    return r.json();
  });

  const canvas = document.getElementById('pinball-canvas');
  const phys = new PinballPhysics(layout);
  const rules = new Rules2049();
  try {
    const savedBest = Number(localStorage.getItem(BEST_KEY) || '0');
    if (Number.isFinite(savedBest)) rules.best = savedBest;
  } catch { /* ignore */ }

  const scene = new Scene2049(canvas, layout);
  const audio = new Audio2049();
  let holoFreeze = false;
  const holo = new HoloClipPlayer(document.getElementById('holo-clip'), {
    onLock: (locked) => {
      holoFreeze = locked;
      if (locked) {
        leftHeld = false;
        rightHeld = false;
        launchCharging = false;
        phys.setFlippers?.(false, false);
        phys.plungerPull = 0;
      }
    },
  });
  holo.prefetchAll();

  try {
    const previewId = new URLSearchParams(location.search).get('holo');
    if (previewId && protocolHasHolo(previewId)) {
      setTimeout(() => holo.play(previewId), 700);
    }
  } catch { /* ignore */ }

  // DOM refs
  const el = id => document.getElementById(id);
  const dom = {
    deskScore: el('desk-score'),
    mobScore: el('mob-score'),
    deskBest: el('desk-best'),
    deskMult: el('desk-mult'),
    mobMult: el('mob-mult'),
    deskBalls: el('desk-balls'),
    mobBalls: el('mob-balls'),
    deskLocks: el('desk-locks'),
    flagSave: el('flag-save'),
    flagLock: el('flag-lock'),
    flagMulti: el('flag-multi'),
    calloutTitle: el('callout-title'),
    calloutSub: el('callout-sub'),
    calloutToast: el('callout-toast'),
    toastTitle: el('toast-title'),
    toastSub: el('toast-sub'),
    startDlg: el('start-dialog'),
    gameoverDlg: el('gameover-dialog'),
    gameoverSummary: el('gameover-summary'),
    modeItems: [...document.querySelectorAll('.mode-item')],
    ledK: el('led-K'),
    ledD: el('led-D'),
    led6: el('led-6'),
    ledC: el('led-C'),
    ledE: el('led-E'),
    ledL: el('led-L'),
    ledS: el('led-S'),
    shotVegas: el('shot-vegas'),
    shotRain: el('shot-rain'),
    shotScoop: el('shot-scoop'),
    shotBaseline: el('shot-baseline'),
    loadScreen: el('loading-screen'),
    loadFill: el('load-bar-fill'),
    loadStep: el('load-step'),
    loadPct: el('load-pct'),
  };

  function updateLoadingUI() {
    if (!dom.loadScreen) return;
    const p = scene.getLoadProgress();
    if (dom.loadFill) dom.loadFill.style.width = `${Math.max(4, p.pct)}%`;
    if (dom.loadStep) dom.loadStep.textContent = p.step;
    if (dom.loadPct) dom.loadPct.textContent = `${p.pct}%`;
    if (p.ready && !dom.loadScreen.classList.contains('is-done')) {
      dom.loadScreen.classList.add('is-done');
      setTimeout(() => {
        if (dom.loadScreen) dom.loadScreen.hidden = true;
      }, 380);
    }
  }
  scene.onReadyChange = updateLoadingUI;
  updateLoadingUI();

  let leftHeld = false;
  let rightHeld = false;
  let launchCharging = false;
  let paused = false;
  let acc = 0;
  let lastT = performance.now();
  let tSec = 0;
  let shownScore = 0;
  let scorePopUntil = 0;

  function formatScore(v) {
    return String(Math.floor(v || 0)).padStart(6, '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function saveBest() {
    try {
      localStorage.setItem(BEST_KEY, String(rules.best));
    } catch { /* ignore */ }
  }

  function startMatch() {
    audio.unlock();
    dom.startDlg?.close();
    dom.gameoverDlg?.close();
    paused = false;
    holo.stop();
    holoFreeze = false;
    phys.resetTable();
    phys.spawnBallInLane();
    rules.startNewMatch();
    shownScore = 0;
    scorePopUntil = 0;
    scene.syncUnlockedProtocols(rules.completedProtocols);
    syncUI();
  }

  function triggerLaunch(strength = 0.90) {
    if (holoFreeze) return;
    audio.unlock();
    if (rules.state === 'ATTRACT' || rules.state === 'GAMEOVER') {
      startMatch();
    }
    if (phys.launchPlunger(strength)) {
      scene.triggerRecoil(0, 0.008, 0.015);
      audio.playPlunger(strength);
    }
  }

  function setFlipperState(side, down) {
    if (holoFreeze) {
      leftHeld = false;
      rightHeld = false;
      phys.setFlippers(false, false);
      return;
    }
    audio.unlock();
    if (side === 'left') {
      if (down && !leftHeld) {
        rules.rotateRollovers(-1);
        audio.playFlipper(true);
      } else if (!down && leftHeld) {
        audio.playFlipper(false);
      }
      leftHeld = !!down;
    } else {
      if (down && !rightHeld) {
        rules.rotateRollovers(1);
        audio.playFlipper(true);
      } else if (!down && rightHeld) {
        audio.playFlipper(false);
      }
      rightHeld = !!down;
    }
    phys.setFlippers(leftHeld, rightHeld);
  }

  function processEvents() {
    for (const ev of phys.consumeEvents()) {
      const cues = rules.handleEvent(ev, phys);

      if (ev.type === 'bumper') {
        const shiftedColor = scene.triggerBumperPulse(ev.id) || ev.color;
        scene.spawnImpactFX(ev.x, ev.z, shiftedColor, 10, true);
        scene.triggerFlasher(ev.x, ev.z, shiftedColor, 0.85);
        scene.triggerRecoil(0, -0.005, 0.006);
        audio.playBumper();
      } else if (ev.type === 'slingshot') {
        const slingCol = scene.triggerSlingshotPulse(ev.id) || ev.color;
        scene.spawnImpactFX(ev.x, ev.z, slingCol, 8, false);
        scene.triggerFlasher(ev.x, ev.z, slingCol, 0.72);
        scene.triggerRecoil((ev.x < 0 ? 1 : -1) * 0.004, 0, 0.005);
        audio.playSlingshot();
      } else if (ev.type === 'dropTarget') {
        scene.spawnImpactFX(ev.x, ev.z, '#ff9338', 11, true);
        scene.triggerRecoil(0, -0.003, 0.004);
        audio.playDropTarget();
        if (rules.baselineRemaining.size === 4) {
          scene.setHologramText('BASELINE OK', 'LOCK ACCESO');
          audio.playHornSwell();
        } else {
          scene.setHologramText('BASELINE', `BERSAGLIO ${ev.label}`);
        }
      } else if (ev.type === 'rampMade') {
        scene.spawnImpactFX(ev.x, ev.z, ev.color, 14, true);
        scene.triggerHazePulse(ev.id === 'las_vegas' ? 'vegas' : 'rain');
        scene.triggerRampChaser(ev.id);
        scene.setHologramText(ev.id === 'las_vegas' ? 'LAS VEGAS 2049' : 'SEA WALL', `COMBO ${rules.comboCount}×`);
        scene.triggerRecoil(0, -0.008, 0.010);
        audio.playRamp();
      } else if (ev.type === 'scoopCapture') {
        scene.spawnImpactFX(ev.x, ev.z, '#f4c063', 14, true);
        scene.spawnSteamBurst(ev.x, ev.z, '#96e2ff', 5, 0.11);
        scene.triggerHazePulse('caustics');
        scene.setHologramText('6 · 10 · 21', rules.multiballActive ? 'BLACKOUT 2049' : `WALLACE LOCK ${rules.locks}/2`);
        scene.triggerRecoil(0, -0.008, 0.010);
        // Niente rimbombo DONGGG sullo Scoop: solo aggancio pneumatico breve e sfumato!
        audio.playScoop(false);
      } else if (ev.type === 'scoopEject') {
        scene.spawnSteamBurst(ev.x, ev.z, '#ffd166', 4, 0.10);
        audio.playScoop(true);
      } else if (ev.type === 'spinner') {
        scene.spawnImpactFX(ev.x, ev.z, '#ffaa44', 3, false);
        audio.playSpinner();
      } else if (ev.type === 'flipperHit') {
        const hitCol = scene.triggerFlipperHit(ev.id);
        if (hitCol) scene.spawnImpactFX(ev.x, ev.z, hitCol, 5, false);
      }

      if (cues.protocolUnlocked) {
        scene.unlockProtocolInsert(cues.protocolUnlocked);
        audio.playHornSwell();
        if (protocolHasHolo(cues.protocolUnlocked)) {
          holo.play(cues.protocolUnlocked);
        }
        if (cues.triadComplete) {
          holo.play('TRIAD_NEXUS');
        }
      }

      for (const fl of cues.flashers) {
        scene.triggerFlasher(fl.x, fl.z, fl.color, fl.strength);
      }
      if (cues.lightShow) {
        scene.triggerLightShow(cues.lightShow.name, cues.lightShow.dur);
        if (cues.lightShow.name === 'blackout') scene.triggerHazePulse('blackout');
      }
      if (cues.spawnMultiball > 0) {
        audio.playMultiball();
        audio.playHornSwell();
        scene.triggerHazePulse('blackout');
        scene.setHologramText('BLACKOUT 2049', 'EMP // 3-BALL MULTIBALL');
        for (let i = 0; i < cues.spawnMultiball; i++) {
          phys.spawnExtraBall(0.012 + (i === 0 ? -0.04 : 0.04), -0.145, i === 0 ? -0.35 : 0.35, 1.35 + i * 0.25);
        }
      }
      if (cues.relaunchSaved) {
        phys.spawnBallInLane();
        phys.launchPlunger(0.85);
      }
      if (cues.advanceBall) {
        phys.spawnBallInLane();
      }
      if (rules.state === 'GAMEOVER') {
        saveBest();
        if (dom.gameoverSummary) {
          dom.gameoverSummary.textContent = `Punteggio finale: ${rules.score.toLocaleString('it-IT')} · Record: ${rules.best.toLocaleString('it-IT')}`;
        }
        dom.gameoverDlg?.showModal();
      }
    }
  }

  function syncUI() {
    const dispScore = Math.round(shownScore);
    const sc = formatScore(dispScore);
    const bst = formatScore(rules.best);
    const dots = '●'.repeat(Math.max(0, rules.ballsRemaining)) + '○'.repeat(Math.max(0, 3 - rules.ballsRemaining));
    const popActive = performance.now() < scorePopUntil;
    if (dom.deskScore) {
      dom.deskScore.textContent = sc;
      dom.deskScore.classList.toggle('score-pop', popActive);
    }
    if (dom.mobScore) {
      dom.mobScore.textContent = sc;
      dom.mobScore.classList.toggle('score-pop', popActive);
    }
    if (dom.deskBest) dom.deskBest.textContent = bst;
    if (dom.deskMult) dom.deskMult.textContent = `${rules.multiplier}×`;
    if (dom.mobMult) dom.mobMult.textContent = `${rules.multiplier}×`;
    if (dom.deskBalls) dom.deskBalls.textContent = dots;
    if (dom.mobBalls) dom.mobBalls.textContent = dots;
    if (dom.deskLocks) dom.deskLocks.textContent = `LOCK ${rules.locks}/2`;

    if (dom.flagSave) dom.flagSave.hidden = rules.ballSaveTimer <= 0;
    if (dom.flagLock) dom.flagLock.hidden = !rules.lockLit && rules.locks === 0;
    if (dom.flagMulti) dom.flagMulti.hidden = !rules.multiballActive;

    const lights = rules.getLightsState();
    const bindLed = (node, mode) => {
      if (!node) return;
      node.classList.toggle('on', mode === 'on' || mode === 'slow');
      node.classList.toggle('blink', mode === 'blink' || mode === 'fast');
    };
    bindLed(dom.ledK, lights.ins_k);
    bindLed(dom.ledD, lights.ins_d);
    bindLed(dom.led6, lights.ins_6);

    for (const [key, node] of [['C', dom.ledC], ['E', dom.ledE], ['L', dom.ledL], ['S', dom.ledS]]) {
      if (node) node.classList.toggle('on', rules.baselineRemaining.has(key));
    }

    const activeModeId = MODES[rules.modeIdx]?.id;
    for (const li of dom.modeItems) {
      li.classList.toggle('active', li.dataset.mode === activeModeId);
      li.classList.toggle('done', rules.completedProtocols.has(li.dataset.mode));
    }

    dom.shotVegas?.classList.toggle('lit', lights.ins_vegas_arrow === 'fast' || lights.ins_vegas_arrow === 'blink');
    dom.shotRain?.classList.toggle('lit', lights.ins_rain_arrow === 'fast' || lights.ins_rain_arrow === 'blink');
    dom.shotScoop?.classList.toggle('lit', lights.ins_scoop === 'fast' || lights.ins_scoop === 'blink');
    dom.shotBaseline?.classList.toggle('lit', lights.ins_baseline === 'blink');

    if (dom.calloutTitle) dom.calloutTitle.textContent = rules.callout.title;
    if (dom.calloutSub) dom.calloutSub.textContent = rules.callout.sub;
    if (dom.calloutToast) {
      const showToast = rules.callout.timer > 0 && window.innerWidth <= 1060;
      dom.calloutToast.hidden = !showToast;
      if (showToast) {
        dom.toastTitle.textContent = rules.callout.title;
        dom.toastSub.textContent = rules.callout.sub;
      }
    }

    scene.updateDMD(dispScore, rules.callout.title, rules.callout.sub, rules.multiplier, rules.ballNumber, dispScore === rules.score);
    scene.setHoloProgress(rules.completedProtocols, rules.baselineRemaining, rules.locks, rules.lockLit, rules.multiballActive);
  }

  // Eventi tastiera
  window.addEventListener('keydown', e => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    if (holoFreeze && (e.code === 'KeyA' || e.code === 'ArrowLeft' || e.code === 'KeyZ'
      || e.code === 'KeyD' || e.code === 'ArrowRight' || e.code === 'Slash'
      || e.code === 'Space' || e.code === 'ArrowDown'
      || e.code === 'KeyX' || e.code === 'ShiftLeft' || e.code === 'ShiftRight')) {
      return;
    }
    if (e.code === 'KeyA' || e.code === 'ArrowLeft' || e.code === 'KeyZ') setFlipperState('left', true);
    else if (e.code === 'KeyD' || e.code === 'ArrowRight' || e.code === 'Slash') setFlipperState('right', true);
    else if (e.code === 'Space' || e.code === 'ArrowDown') {
      if (rules.state === 'ATTRACT' || rules.state === 'GAMEOVER') startMatch();
      launchCharging = true;
    } else if (e.code === 'KeyX' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      if (phys.nudge(Math.sin(tSec * 9) >= 0 ? 1 : -1, -0.7)) {
        scene.triggerRecoil(0.014, 0, 0.014);
        audio.playDropTarget();
      }
    } else if (e.code === 'KeyP') {
      if (!holoFreeze) paused = !paused;
    } else if (e.code === 'KeyM') {
      toggleMute();
    } else if (e.code === 'KeyC') {
      cycleCamera();
    }
  });

  window.addEventListener('keyup', e => {
    if (e.code === 'KeyA' || e.code === 'ArrowLeft' || e.code === 'KeyZ') setFlipperState('left', false);
    else if (e.code === 'KeyD' || e.code === 'ArrowRight' || e.code === 'Slash') setFlipperState('right', false);
    else if (e.code === 'Space' || e.code === 'ArrowDown') {
      if (launchCharging) {
        triggerLaunch(Math.max(0.55, phys.plungerPull));
        launchCharging = false;
      }
    }
  });

  function toggleMute() {
    audio.unlock();
    audio.setMuted(!audio.muted);
    const ico = audio.muted ? '🔇' : '🔊';
    if (el('btn-mute')) el('btn-mute').textContent = ico;
    if (el('mob-mute-btn')) el('mob-mute-btn').textContent = ico;
  }

  function cycleCamera() {
    const label = scene.cycleCameraMode();
    rules.setCallout(`VISUALE · ${label.toUpperCase()}`, 'Premi C per cambiare inquadratura', '#28d8ff', 1.8);
    syncUI();
  }

  el('btn-cam')?.addEventListener('click', cycleCamera);
  el('mob-cam-btn')?.addEventListener('click', cycleCamera);
  el('btn-mute')?.addEventListener('click', toggleMute);
  el('mob-mute-btn')?.addEventListener('click', toggleMute);
  el('btn-pause')?.addEventListener('click', () => { paused = !paused; });
  el('mob-pause-btn')?.addEventListener('click', () => { paused = !paused; });
  el('btn-fs')?.addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  });
  el('btn-start-side')?.addEventListener('click', startMatch);
  el('dlg-play-btn')?.addEventListener('click', startMatch);
  el('dlg-replay-btn')?.addEventListener('click', startMatch);

  // Controlli Touch
  const bindTouchHold = (btnId, onDown, onUp) => {
    const b = el(btnId);
    if (!b) return;
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); onDown(); });
    b.addEventListener('pointerup', e => { e.preventDefault(); onUp(); });
    b.addEventListener('pointercancel', e => { e.preventDefault(); onUp(); });
  };
  bindTouchHold('touch-left', () => setFlipperState('left', true), () => setFlipperState('left', false));
  bindTouchHold('touch-right', () => setFlipperState('right', true), () => setFlipperState('right', false));
  bindTouchHold('touch-launch', () => { launchCharging = true; }, () => { if (launchCharging) { triggerLaunch(Math.max(0.65, phys.plungerPull)); launchCharging = false; } });
  el('touch-nudge')?.addEventListener('click', () => {
    if (phys.nudge(0, -1)) scene.triggerRecoil(0, 0, 0.015);
  });

  window.addEventListener('resize', () => scene.resize());

  // Pallina ferma in corsia di attesa finché l'utente avvia
  phys.spawnBallInLane();
  rules.startNewMatch();
  syncUI();

  // Loop principale
  let lastFrameError = '';
  function frame(now) {
    // Il prossimo fotogramma si prenota per primo: un errore in un effetto
    // (audio, scena) non deve mai più congelare il tavolo.
    requestAnimationFrame(frame);
    try {
      frameBody(now);
    } catch (err) {
      const msg = String(err && err.message || err);
      if (msg !== lastFrameError) {
        lastFrameError = msg;
        console.error('NEON 2049 frame error:', err);
      }
    }
  }

  function frameBody(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;
    if (!paused && !holoFreeze && scene.isReady) {
      tSec += dt;
      if (launchCharging) {
        phys.plungerPull = Math.min(1, phys.plungerPull + dt * 1.45);
      }
      acc += dt;
      while (acc >= phys.fixedDt) {
        phys.step(phys.fixedDt);
        processEvents();
        rules.update(phys.fixedDt);
        acc -= phys.fixedDt;
      }
      let maxSpd = 0;
      let anyOnTable = false;
      for (const b of phys.balls) {
        if (!b.onRamp && b.scoopHold <= 0) {
          anyOnTable = true;
          const sp = Math.hypot(b.vx, b.vz);
          if (sp > maxSpd) maxSpd = sp;
        }
      }
      audio.updateRoll(maxSpd, anyOnTable);
      if (shownScore !== rules.score) {
        if (rules.score < shownScore) {
          shownScore = rules.score;
        } else {
          const diff = rules.score - shownScore;
          const step = Math.max(1, Math.ceil(diff * Math.min(1, dt * 16)));
          shownScore = Math.min(rules.score, shownScore + step);
          scorePopUntil = now + 180;
        }
      }
      syncUI();
    }
    scene.attract = rules.state === 'ATTRACT' || rules.state === 'GAMEOVER';
    scene.update(dt, tSec, phys, rules.getLightsState());
  }
  requestAnimationFrame(frame);

  // API QA & Self-Tests
  window.__pinball2049 = {
    getState: () => ({
      ready: scene.isReady,
      readyFlags: { ...scene.readyFlags },
      state: rules.state,
      score: rules.score,
      best: rules.best,
      ballsRemaining: rules.ballsRemaining,
      ballNumber: rules.ballNumber,
      multiplier: rules.multiplier,
      multiballActive: rules.multiballActive,
      locks: rules.locks,
      rampShots: rules.rampShots,
      mode: MODES[rules.modeIdx]?.id,
      balls: phys.balls.map(b => ({ id: b.id, x: b.x, y: b.y, z: b.z, vx: b.vx, vz: b.vz })),
    }),
    sendAction: act => {
      if (!act || !act.type) return false;
      if (act.type === 'start') { startMatch(); return true; }
      if (act.type === 'launch') { triggerLaunch(act.strength ?? 0.90); return true; }
      if (act.type === 'place') { phys.placeBall(act.x, act.z, act.vx ?? 0, act.vz ?? 0); return true; }
      if (act.type === 'flipper') { setFlipperState(act.side || 'left', !!act.down); return true; }
      if (act.type === 'nudge') { return phys.nudge(act.dx ?? 0, act.dz ?? -1); }
      if (act.type === 'multiball') {
        rules.multiballActive = true;
        phys.spawnExtraBall(-0.04, -0.08, -0.35, 1.35);
        phys.spawnExtraBall(0.03, -0.05, 0.35, 1.25);
        scene.triggerFlasher(-0.02, -0.15, '#28d8ff', 1.4);
        scene.triggerHazePulse('blackout');
        scene.spawnImpactFX(0.012, -0.145, '#f4c063', 18, true);
        scene.setHologramText('BLACKOUT 2049', 'EMP // 3-BALL MULTIBALL');
        scene.triggerLightShow('blackout', 2.0);
        syncUI();
        return true;
      }
      if (act.type === 'unlockProtocols') {
        const list = act.ids || ['MEMORY_MAKER', 'LAS_VEGAS_DUST', 'SEA_WALL'];
        for (const pid of list) {
          rules.completedProtocols.add(pid);
          scene.unlockProtocolInsert(pid);
          if (protocolHasHolo(pid)) holo.play(pid);
        }
        if (rules.completedProtocols.size >= 3) {
          holo.play('TRIAD_NEXUS');
        }
        syncUI();
        return true;
      }
      if (act.type === 'showHolo') {
        const id = act.id || 'MEMORY_MAKER';
        return holo.play(id);
      }
      if (act.type === 'qaCamera') {
        scene.setQaCamera(act.mode || 'default');
        return true;
      }
      return false;
    },
    runSelfTests: () => {
      const results = [];
      const add = (name, ok, detail = '') => results.push({ name, ok: !!ok, detail });

      // 1. Asset ready
      add('assetsReady', scene.isReady, JSON.stringify(scene.readyFlags));

      // 2. Flipper solenoide
      {
        const p = new PinballPhysics(layout);
        p.spawnExtraBall(-0.075, 0.425, 0.0, 0.45);
        p.setFlippers(true, false);
        let hit = false;
        for (let i = 0; i < 30; i++) {
          p.step();
          if (p.balls[0] && p.balls[0].vz < -0.5) hit = true;
        }
        add('flipperSolenoid', hit && p.flippers[0].angle < 0, `angle=${p.flippers[0].angle.toFixed(2)}`);
      }

      // 3. Rampa veloce ok / lenta respinta
      {
        const p = new PinballPhysics(layout);
        const rmp = layout.ramps[0];
        p.spawnExtraBall(rmp.entryX, rmp.entryZ + 0.02, 0, -2.2);
        let made = false;
        for (let i = 0; i < 160; i++) {
          p.step();
          if (p.consumeEvents().some(e => e.type === 'rampMade')) made = true;
        }
        const pSlow = new PinballPhysics(layout);
        pSlow.spawnExtraBall(rmp.entryX, rmp.entryZ + 0.02, 0, -0.2);
        let madeSlow = false;
        for (let i = 0; i < 60; i++) {
          pSlow.step();
          if (pSlow.consumeEvents().some(e => e.type === 'rampMade')) madeSlow = true;
        }
        add('rampFastMadeSlowFails', made && !madeSlow, `fast=${made}, slow=${madeSlow}`);
      }

      // 4. Scoop cattura ed espulsione
      {
        const p = new PinballPhysics(layout);
        const sc = layout.scoop;
        p.spawnExtraBall(sc.x, sc.z, 0, -0.4);
        p.balls[0].scoopCooldown = 0;
        let cap = false, eject = false;
        for (let i = 0; i < 140; i++) {
          p.step();
          for (const ev of p.consumeEvents()) {
            if (ev.type === 'scoopCapture') cap = true;
            if (ev.type === 'scoopEject') eject = true;
          }
        }
        add('scoopCapturesAndEjects', cap && eject, `cap=${cap}, eject=${eject}`);
      }

      // 5. Skill shot K-D-6
      {
        const p = new PinballPhysics(layout);
        const r = new Rules2049();
        r.startNewMatch();
        r.onBallLaunched();
        const target = r.skillShotLane;
        const ro = layout.rollovers.find(x => x.label === target);
        p.spawnExtraBall(ro.x, ro.z, 0, 0.2);
        for (let i = 0; i < 10; i++) {
          p.step();
          for (const ev of p.consumeEvents()) r.handleEvent(ev, p);
        }
        add('skillShotOnLitLane', r.score >= 25000 && r.multiplier >= 2, `score=${r.score}, mult=${r.multiplier}`);
      }

      // 6. Drop targets BASELINE C-E-L-S
      {
        const p = new PinballPhysics(layout);
        const r = new Rules2049();
        r.startNewMatch();
        for (const dtObj of layout.dropTargets) {
          p.spawnExtraBall(dtObj.x + 0.02, dtObj.z, -1.8, -0.3);
          for (let i = 0; i < 25; i++) {
            p.step();
            for (const ev of p.consumeEvents()) r.handleEvent(ev, p);
          }
          p.balls = [];
        }
        add('baselineDropTargets', r.baselineCompletions >= 1 && r.lockLit, `comp=${r.baselineCompletions}, lock=${r.lockLit}`);
      }

      // 7. Multiball Blackout 2049
      {
        const p = new PinballPhysics(layout);
        const r = new Rules2049();
        r.startNewMatch();
        r.onBallLaunched();
        r.lockLit = true;
        const c1 = r.handleEvent({ type: 'scoopCapture', id: 'wallace_monolith', x: 0, z: -0.145 }, p);
        r.lockLit = true;
        const c2 = r.handleEvent({ type: 'scoopCapture', id: 'wallace_monolith', x: 0, z: -0.145 }, p);
        add('blackoutMultiball', c1.spawnMultiball === 0 && r.multiballActive && c2.spawnMultiball === 2, `multi=${r.multiballActive}, spawn=${c2.spawnMultiball}`);
      }

      // 8. Pendolo tilt
      {
        const p = new PinballPhysics(layout);
        p.spawnBallInLane();
        let sawTilt = false;
        for (let i = 0; i < 4; i++) {
          p.nudgeCooldown = 0;
          p.nudge(1, -1);
          if (p.consumeEvents().some(e => e.type === 'tilt')) sawTilt = true;
        }
        add('tiltPendulum', sawTilt && p.tilted, `tilted=${p.tilted}`);
      }

      const passed = results.filter(x => x.ok).length;
      return { passed, total: results.length, results };
    },
  };
}

boot().catch(err => {
  console.error('NEON 2049 boot error:', err);
});
