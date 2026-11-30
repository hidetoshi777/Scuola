import { PinballPhysics, PLUNGER_ZONES } from './physics.js';
import { PinballScene3D } from './scene3d.js?v=4';
import { PinballAudio } from './audio.js';
import { MISSIONS } from './rules.js';
import { BUMPERS, DROP_TARGETS, RAMPS, SCOOP } from './table-layout.js';

const STORE_KEY = 'patty-pinball-best:v1';

const canvas = document.getElementById('pinball-canvas');
const stageEl = document.getElementById('game-stage');
const hudScore = document.getElementById('hud-score');
const hudMult = document.getElementById('hud-mult');
const hudBalls = document.getElementById('hud-balls');
const hudFever = document.getElementById('hud-fever');
const hudBallSave = document.getElementById('hud-ballsave');
const hudMulti = document.getElementById('hud-multi');
const hudMultiText = document.getElementById('hud-multi-text');
const hudMission = document.getElementById('hud-mission');
const hudMissionName = document.getElementById('hud-mission-name');
const hudMissionInfo = document.getElementById('hud-mission-info');
const plungerZones = [...document.querySelectorAll('.plunger-zone')];
for (const el of plungerZones) {
  const z = PLUNGER_ZONES.find(q => q.letter === el.dataset.letter);
  el.style.bottom = `${z.from * 100}%`;
  el.style.height = `${(z.to - z.from) * 100}%`;
}
const calloutEl = document.getElementById('callout');
const floatingPopups = document.getElementById('floating-popups');
const plungerMeter = document.getElementById('plunger-meter');
const plungerFill = document.getElementById('plunger-fill');
const startBest = document.getElementById('start-best');
const gameoverSummary = document.getElementById('gameover-summary');

const patLeds = [
  document.getElementById('led-P'),
  document.getElementById('led-A'),
  document.getElementById('led-T'),
];
const biscuitLeds = [
  document.getElementById('led-B0'),
  document.getElementById('led-B1'),
  document.getElementById('led-B2'),
];

const startDialog = document.getElementById('start-dialog');
const pauseDialog = document.getElementById('pause-dialog');
const gameoverDialog = document.getElementById('gameover-dialog');

const btnMute = document.getElementById('btn-mute');
const btnFs = document.getElementById('btn-fs');
const btnPause = document.getElementById('btn-pause');
const deskBtnMute = document.getElementById('desk-btn-mute');
const deskBtnFs = document.getElementById('desk-btn-fs');
const deskBtnPause = document.getElementById('desk-btn-pause');
const deskScore = document.getElementById('desk-score');
const deskBest = document.getElementById('desk-best');
const deskMult = document.getElementById('desk-mult');
const deskBalls = document.getElementById('desk-balls');
const deskFever = document.getElementById('desk-fever');
const deskBallSave = document.getElementById('desk-ballsave');
const deskMulti = document.getElementById('desk-multi');
const deskMultiText = document.getElementById('desk-multi-text');
const deskLockStatus = document.getElementById('desk-lock-status');
const deskMissionsList = document.getElementById('desk-missions-list');
const deskModeNote = document.getElementById('desk-mode-note');
const deskShotItems = [...document.querySelectorAll('#desk-shots-list .shot-item')];
const deskPatLeds = [
  document.getElementById('desk-led-P'),
  document.getElementById('desk-led-A'),
  document.getElementById('desk-led-T'),
];
const deskBiscuitLeds = [
  document.getElementById('desk-led-B0'),
  document.getElementById('desk-led-B1'),
  document.getElementById('desk-led-B2'),
];
const touchLeft = document.getElementById('touch-left');
const touchRight = document.getElementById('touch-right');
const touchLaunch = document.getElementById('touch-launch');
const touchNudge = document.getElementById('touch-nudge');

const sim = new PinballPhysics();
const scene3d = new PinballScene3D(canvas);
const audio = new PinballAudio();

try {
  sim.highScore = Number(localStorage.getItem(STORE_KEY)) || 0;
} catch {}
startBest.textContent = sim.highScore.toLocaleString('it-IT');
if (deskBest) deskBest.textContent = sim.highScore.toLocaleString('it-IT');

let calloutTimer = null;
let calloutPrio = 0;
let calloutUntil = 0;
function showCallout(text, ms = 1250, prio = 0) {
  const now = performance.now();
  if (prio < calloutPrio && now < calloutUntil) return;
  calloutPrio = prio;
  calloutUntil = now + ms;
  calloutEl.textContent = text;
  calloutEl.classList.toggle('is-big', prio >= 2);
  calloutEl.classList.add('is-visible');
  clearTimeout(calloutTimer);
  calloutTimer = setTimeout(() => { calloutEl.classList.remove('is-visible'); calloutPrio = 0; }, ms);
}

function spawnScorePopup(x, z, text, color = '#fff6c9') {
  if (!floatingPopups) return;
  const pt = scene3d.projectToScreen(x, 0.6, z);
  const el = document.createElement('span');
  el.className = 'score-popup';
  el.textContent = text;
  el.style.left = `${Math.round(pt.x)}px`;
  el.style.top = `${Math.round(pt.y)}px`;
  el.style.color = color;
  floatingPopups.appendChild(el);
  if (floatingPopups.childElementCount > 10) {
    floatingPopups.firstElementChild?.remove();
  }
  el.addEventListener('animationend', () => el.remove(), { once: true });
}

function saveHighScore() {
  try {
    localStorage.setItem(STORE_KEY, String(sim.highScore));
  } catch {}
}

function startNewMatch() {
  audio.unlock();
  sim.startMatch();
  showCallout('Tira la molla e lancia!');
  updateHud();
}

function pauseMatch() {
  if (sim.phase !== 'playing') return;
  sim.phase = 'paused';
  sim.setFlipper('left', false);
  sim.setFlipper('right', false);
  if (!pauseDialog.open) pauseDialog.showModal();
}

function openGameOver() {
  saveHighScore();
  gameoverSummary.textContent = `Hai totalizzato ${sim.score.toLocaleString('it-IT')} punti (Record: ${sim.highScore.toLocaleString('it-IT')}).`;
  if (!gameoverDialog.open) gameoverDialog.showModal();
}

// Listener native <dialog> con reset di returnValue per modern-web-guidance
startDialog.addEventListener('close', () => {
  const choice = startDialog.returnValue;
  startDialog.returnValue = '';
  if (choice === 'play' || sim.phase === 'title') {
    startNewMatch();
  }
});

pauseDialog.addEventListener('close', () => {
  const choice = pauseDialog.returnValue;
  pauseDialog.returnValue = '';
  if (choice === 'restart') {
    startNewMatch();
  } else if (sim.phase === 'paused') {
    sim.phase = 'playing';
  }
});

gameoverDialog.addEventListener('close', () => {
  const choice = gameoverDialog.returnValue;
  gameoverDialog.returnValue = '';
  if (choice === 'replay' || sim.phase === 'gameover') {
    startNewMatch();
  }
});

// Input tastiera
const LEFT_KEYS = new Set(['ArrowLeft', 'KeyA', 'KeyZ', 'ShiftLeft']);
const RIGHT_KEYS = new Set(['ArrowRight', 'KeyD', 'Slash', 'ShiftRight']);
const LAUNCH_KEYS = new Set(['Space', 'ArrowDown', 'Enter']);

window.addEventListener('keydown', e => {
  if (LEFT_KEYS.has(e.code) || RIGHT_KEYS.has(e.code) || LAUNCH_KEYS.has(e.code) || ['ArrowUp', 'KeyW', 'KeyT'].includes(e.code)) {
    e.preventDefault();
  }
  audio.unlock();

  if (e.repeat) return;

  if (sim.phase === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
    if (startDialog.open) startDialog.close('play');
    else startNewMatch();
    return;
  }

  if (e.code === 'KeyP') {
    if (sim.phase === 'playing') pauseMatch();
    else if (sim.phase === 'paused' && pauseDialog.open) pauseDialog.close('resume');
    return;
  }

  if (e.code === 'KeyR' && sim.phase !== 'title') {
    if (pauseDialog.open) pauseDialog.close('restart');
    else if (gameoverDialog.open) gameoverDialog.close('replay');
    else startNewMatch();
    return;
  }

  if (sim.phase !== 'playing') return;

  if (LEFT_KEYS.has(e.code)) {
    sim.setFlipper('left', true);
    touchLeft.classList.add('is-active');
  }
  if (RIGHT_KEYS.has(e.code)) {
    sim.setFlipper('right', true);
    touchRight.classList.add('is-active');
  }
  if (LAUNCH_KEYS.has(e.code) && sim.restingBall) {
    sim.setPlungerCharge(true);
    touchLaunch.classList.add('is-active');
  }
  if (e.code === 'KeyT' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    sim.nudge(0);
  }
});

window.addEventListener('keyup', e => {
  if (LEFT_KEYS.has(e.code)) {
    sim.setFlipper('left', false);
    touchLeft.classList.remove('is-active');
  }
  if (RIGHT_KEYS.has(e.code)) {
    sim.setFlipper('right', false);
    touchRight.classList.remove('is-active');
  }
  if (LAUNCH_KEYS.has(e.code)) {
    sim.setPlungerCharge(false);
    touchLaunch.classList.remove('is-active');
  }
});

window.addEventListener('blur', () => {
  sim.setFlipper('left', false);
  sim.setFlipper('right', false);
  sim.setPlungerCharge(false);
});

// Controlli Touch / Pointer
function bindHold(el, onDown, onUp) {
  el.addEventListener('pointerdown', e => {
    e.preventDefault();
    audio.unlock();
    el.classList.add('is-active');
    onDown();
  });
  const release = () => {
    el.classList.remove('is-active');
    onUp();
  };
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('pointerleave', release);
}

bindHold(touchLeft, () => sim.setFlipper('left', true), () => sim.setFlipper('left', false));
bindHold(touchRight, () => sim.setFlipper('right', true), () => sim.setFlipper('right', false));
bindHold(touchLaunch, () => sim.setPlungerCharge(true), () => sim.setPlungerCharge(false));

touchNudge.addEventListener('click', () => {
  audio.unlock();
  sim.nudge(0);
});

// Tap diretto sul lato destro/sinistro del canvas per giocare comodamente anche senza premere esattamente i bottoni
canvas.addEventListener('pointerdown', e => {
  if (sim.phase !== 'playing') return;
  audio.unlock();
  if (sim.restingBall) {
    sim.setPlungerCharge(true);
    return;
  }
  const rect = canvas.getBoundingClientRect();
  const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
  if (relX < 0.5) sim.setFlipper('left', true);
  else sim.setFlipper('right', true);
});
window.addEventListener('pointerup', () => {
  if (sim.plungerCharging) sim.setPlungerCharge(false);
  sim.setFlipper('left', false);
  sim.setFlipper('right', false);
});

function toggleMute() {
  audio.unlock();
  audio.setMuted(!audio.muted);
  const icon = audio.muted ? '🔇' : '🔊';
  btnMute.textContent = icon;
  if (deskBtnMute) deskBtnMute.textContent = icon;
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
}

btnMute.addEventListener('click', toggleMute);
btnPause.addEventListener('click', pauseMatch);
btnFs.addEventListener('click', toggleFullscreen);
deskBtnMute?.addEventListener('click', toggleMute);
deskBtnPause?.addEventListener('click', pauseMatch);
deskBtnFs?.addEventListener('click', toggleFullscreen);

window.addEventListener('resize', () => scene3d.resize());

function handleEvents(events) {
  for (const ev of events) {
    if (ev.type === 'flipper') audio.flipper();
    else if (ev.type === 'flipperHit') {
      audio.flipperHit();
      scene3d.spawnSparks(ev.x, ev.z, 0xfff3c4, 6);
    } else if (ev.type === 'bumper') {
      audio.bumper(ev.combo);
      const colors = [0xff3ea5, 0xffbe3b, 0x4fd1c5];
      scene3d.spawnSparks(ev.x, ev.z, colors[ev.index] ?? 0xffbe3b, 12);
      scene3d.triggerRecoil(ev.x < 0 ? 0.22 : -0.22, -0.35, 0.45);
      spawnScorePopup(ev.x, ev.z, `+${ev.points}`, ev.index === 0 ? '#ff9ee0' : '#ffe494');
      if (ev.combo >= 3) {
        scene3d.triggerPattyJump(0.65);
        showCallout(`${ev.label} ×${ev.combo}! +${ev.points}`);
      }
    } else if (ev.type === 'slingshot') {
      audio.slingshot();
      scene3d.spawnSparks(ev.x, ev.z, 0xff9f2e, 8);
      scene3d.triggerRecoil(ev.x < 0 ? 0.28 : -0.28, -0.3, 0.55);
      spawnScorePopup(ev.x, ev.z, `+${ev.points}`, '#ffb86b');
    } else if (ev.type === 'launch') {
      audio.launch(ev.power);
      scene3d.spawnSparks(ev.x, ev.z, 0x4fd1c5, 10);
      showCallout('In gioco!');
    } else if (ev.type === 'rollover') {
      audio.rollover(ev.index);
      scene3d.spawnSparks(ev.x, ev.z, 0xffbe3b, 6);
      spawnScorePopup(ev.x, ev.z, `${ev.letter} +${ev.points}`, '#ffe066');
    } else if (ev.type === 'multiplierUp') {
      audio.multiplierUp();
      scene3d.triggerPattyJump(0.95);
      scene3d.spawnSparks(ev.x, ev.z, 0xffbe3b, 16);
      showCallout(`P-A-T! Moltiplicatore ${ev.multiplier}× (+${ev.points})`);
    } else if (ev.type === 'dropTarget') {
      audio.dropTarget();
      scene3d.spawnSparks(ev.x, ev.z, 0xffd166, 9);
      spawnScorePopup(ev.x, ev.z, `+${ev.points}`, '#ffd166');
      showCallout(`Biscotto! +${ev.points}`);
    } else if (ev.type === 'feverStart') {
      audio.feverStart();
      scene3d.triggerPattyJump(1.25);
      scene3d.triggerRecoil(0, -0.85, 1.25);
      scene3d.spawnSparks(ev.x, ev.z, 0xff3ea5, 22);
      spawnScorePopup(ev.x, ev.z, 'FEVER 2×!', '#ff70c8');
      showCallout('ELEFANTINO FEVER 2×!');
    } else if (ev.type === 'spinner') {
      audio.spinner();
      scene3d.spawnSparks(ev.x, ev.z, 0x4fd1c5, 8);
      spawnScorePopup(ev.x, ev.z, `+${ev.points}`, '#81f0e6');
    } else if (ev.type === 'rampEnter') {
      audio.rampEnter();
    } else if (ev.type === 'rampMade') {
      audio.rampMade();
      scene3d.triggerPattyJump(0.8);
      scene3d.triggerRecoil(0, -0.45, -0.65);
      scene3d.spawnSparks(ev.x, ev.z, ev.index === 0 ? 0xff3ea5 : 0x4fd1c5, 16);
      spawnScorePopup(ev.x, ev.z, `+${ev.points}`, ev.index === 0 ? '#ff9ee0' : '#81f0e6');
      showCallout(`${ev.label}! +${ev.points}`);
    } else if (ev.type === 'rampFail') {
      audio.rampFail();
      showCallout('Troppo piano: la rampa ti rimanda giù!');
    } else if (ev.type === 'scoop') {
      audio.scoop();
      scene3d.triggerPattyJump(1.0);
      scene3d.spawnSparks(ev.x, ev.z, 0xffe066, 14);
      spawnScorePopup(ev.x, ev.z, `+${ev.points}`, '#ffe066');
      showCallout(`Nella cuccia di Patty! +${ev.points}`);
    } else if (ev.type === 'scoopEject') {
      audio.scoopEject();
      scene3d.spawnSparks(ev.x, ev.z, 0xfff3c4, 8);
    } else if (ev.type === 'orbit') {
      audio.orbit();
      scene3d.spawnSparks(ev.x, ev.z, 0xffbe3b, 10);
      spawnScorePopup(ev.x, ev.z, `+${ev.points}`, '#ffe494');
      showCallout(`Giro del giardino! +${ev.points}`);
    } else if (ev.type === 'ballSave') {
      audio.ballSave();
      scene3d.triggerPattyJump(0.9);
      showCallout('ZAMPA SALVA! Rilancio!');
    } else if (ev.type === 'nudge') {
      scene3d.triggerRecoil(0, -0.75, 1.35);
      showCallout(ev.warning >= 2 ? 'ATTENZIONE: ancora una spinta ed è TILT!' : 'Occhio al TILT!', 1250, 1);
    } else if (ev.type === 'skillShot') {
      audio.skillShot();
      scene3d.lightShow('jackpot');
      scene3d.spawnSparks(ev.x, ev.z, 0xff3ea5, 18);
      spawnScorePopup(ev.x, ev.z, `+${ev.points}`, '#ff9ee0');
      showCallout(`TIRO DI PRECISIONE «${ev.letter}»! +${ev.points}`, 2000, 2);
    } else if (ev.type === 'lockLit') {
      audio.lockLit();
      showCallout('Cuccia aperta: porta una pallina a Patty!', 1800, 1);
    } else if (ev.type === 'ballLocked') {
      audio.ballLocked();
      scene3d.triggerPattyJump(1.0);
      scene3d.lightShow('mission');
      showCallout(`Pallina ${ev.locks} in cuccia!`, 1800, 2);
    } else if (ev.type === 'multiballStart') {
      audio.multiballStart();
      scene3d.triggerPattyJump(1.4);
      scene3d.triggerRecoil(0, -0.9, 1.35);
      scene3d.lightShow('multiball');
      showCallout('MULTIBALL! Tre palline in giardino!', 2600, 3);
    } else if (ev.type === 'ballReleased') {
      audio.scoopEject();
    } else if (ev.type === 'jackpot') {
      audio.jackpot();
      scene3d.triggerPattyJump(1.2);
      scene3d.triggerRecoil(0, -0.85, 1.25);
      scene3d.lightShow('jackpot');
      scene3d.spawnSparks(ev.x, ev.z, 0xffe066, 24);
      spawnScorePopup(ev.x, ev.z, `JACKPOT +${ev.points}`, '#ffe066');
      showCallout(`JACKPOT! +${ev.points.toLocaleString('it-IT')}`, 2200, 3);
    } else if (ev.type === 'superJackpotLit') {
      showCallout('SUPER JACKPOT acceso nella Cuccia!', 1800, 2);
    } else if (ev.type === 'superJackpot') {
      audio.jackpot();
      audio.multiballStart();
      scene3d.triggerPattyJump(1.6);
      scene3d.triggerRecoil(0, -1.0, 1.5);
      scene3d.lightShow('multiball');
      spawnScorePopup(ev.x, ev.z, `SUPER +${ev.points}`, '#ff9ee0');
      showCallout(`SUPER JACKPOT! +${ev.points.toLocaleString('it-IT')}`, 2600, 3);
    } else if (ev.type === 'ballLost') {
      audio.drain();
    } else if (ev.type === 'multiballEnd') {
      showCallout('Fine del multiball', 1400, 1);
    } else if (ev.type === 'missionReady') {
      audio.lockLit();
      showCallout(`Missione pronta nella Cuccia: ${ev.name}`, 1800, 1);
    } else if (ev.type === 'missionStart') {
      audio.missionStart();
      scene3d.lightShow('mission');
      showCallout(`${ev.name}! ${ev.help}`, 2600, 2);
    } else if (ev.type === 'missionProgress') {
      audio.rollover(ev.progress);
      spawnScorePopup(ev.x, ev.z, `${ev.progress}/${ev.goal}`, '#ffe066');
    } else if (ev.type === 'missionComplete') {
      audio.missionComplete();
      scene3d.triggerPattyJump(1.3);
      scene3d.lightShow('jackpot');
      showCallout(`${ev.name}: FATTO! +${ev.points.toLocaleString('it-IT')}`, 2400, 3);
    } else if (ev.type === 'missionFail') {
      audio.rampFail();
      showCallout(`${ev.name}: ${ev.reason}`, 1600, 1);
    } else if (ev.type === 'extraBall') {
      audio.extraBall();
      scene3d.triggerPattyJump(1.2);
      showCallout('PALLA EXTRA!', 2400, 3);
    } else if (ev.type === 'wizardStart') {
      audio.multiballStart();
      scene3d.lightShow('wizard');
      showCallout('PATTY REGINA DELLA CASA! Tutti i tiri valgono!', 3000, 3);
    } else if (ev.type === 'wizardShot') {
      audio.jackpot();
      spawnScorePopup(ev.x, ev.z, `+${ev.points}`, '#ff9ee0');
    } else if (ev.type === 'wizardEnd') {
      showCallout('Fine del regno di Patty: si ricomincia!', 2000, 2);
    } else if (ev.type === 'bonus') {
      if (ev.tilted) showCallout('TILT: bonus perso', 2200, 3);
      else if (ev.points > 0) showCallout(`Bonus ${ev.base.toLocaleString('it-IT')} × ${ev.multiplier} = ${ev.points.toLocaleString('it-IT')}`, 2400, 3);
    } else if (ev.type === 'tilt') {
      audio.tilt();
      showCallout('TILT! Flipper bloccati!');
    } else if (ev.type === 'drain') {
      audio.drain();
      scene3d.lightShow('drain');
      setTimeout(() => showCallout(`Palline rimaste: ${ev.ballsLeft}`, 1400, 1), 2400);
    } else if (ev.type === 'gameover') {
      audio.drain();
      openGameOver();
    }
  }
}

function updateHud() {
  hudScore.textContent = sim.score.toLocaleString('it-IT').padStart(6, '0');
  hudMult.textContent = `${sim.multiplier}×`;
  hudBalls.textContent = '●'.repeat(Math.max(0, sim.ballsLeft)) + '○'.repeat(Math.max(0, 3 - sim.ballsLeft));
  hudFever.hidden = sim.feverTime <= 0;
  hudBallSave.hidden = !(sim.ballSaveTime > 0 && !sim.shooterBall);

  const st = sim.rules.status || {};
  if (st.multiball) {
    hudMulti.hidden = false;
    hudMulti.classList.add('is-active');
    hudMulti.classList.remove('is-locks');
    hudMultiText.textContent = `MULTIBALL ${st.ballsInPlay}`;
  } else if (st.locks > 0 || st.lockLit) {
    hudMulti.hidden = false;
    hudMulti.classList.remove('is-active');
    hudMulti.classList.add('is-locks');
    hudMultiText.textContent = `🐾 ${st.locks}/2${st.lockLit ? ' · CUCCIA APERTA' : ''}`;
  } else {
    hudMulti.hidden = true;
  }
  if (st.wizard) {
    hudMission.hidden = false;
    hudMission.classList.add('is-wizard');
    hudMissionName.textContent = 'Patty regina della casa';
    hudMissionInfo.textContent = `${Math.ceil(st.wizard.time)}s`;
  } else if (st.mission) {
    hudMission.hidden = false;
    hudMission.classList.remove('is-wizard');
    hudMissionName.textContent = st.mission.name;
    hudMissionInfo.textContent = `${st.mission.progress}/${st.mission.goal} · ${Math.ceil(st.mission.time)}s`;
  } else {
    hudMission.hidden = true;
  }

  plungerMeter.hidden = !(sim.phase === 'playing' && sim.restingBall);
  plungerFill.style.height = `${Math.round(sim.plungerPower * 100)}%`;
  for (const el of plungerZones) el.classList.toggle('is-target', 'PAT'[st.skillTarget] === el.dataset.letter);

  for (let i = 0; i < 3; i++) {
    patLeds[i].classList.toggle('is-lit', sim.rolloverLit[i]);
    biscuitLeds[i].classList.toggle('is-lit', sim.dropDown[i]);
    deskPatLeds[i]?.classList.toggle('is-lit', sim.rolloverLit[i]);
    deskBiscuitLeds[i]?.classList.toggle('is-lit', sim.dropDown[i]);
  }

  if (deskScore) {
    deskScore.textContent = sim.score.toLocaleString('it-IT').padStart(6, '0');
    deskBest.textContent = sim.highScore.toLocaleString('it-IT');
    deskMult.textContent = `${sim.multiplier}×`;
    deskBalls.textContent = hudBalls.textContent;
    deskFever.hidden = hudFever.hidden;
    deskBallSave.hidden = hudBallSave.hidden;
    deskMulti.hidden = hudMulti.hidden;
    deskMulti.className = hudMulti.className;
    deskMultiText.textContent = hudMultiText.textContent;

    if (deskLockStatus) {
      deskLockStatus.textContent = st.multiball
        ? 'MULTIBALL!'
        : st.lockLit
          ? `CUCCIA APERTA (${st.locks}/2)`
          : `Cuccia ${st.locks || 0}/2`;
    }

    if (deskMissionsList) {
      const doneArr = st.missionsDone || [];
      deskMissionsList.replaceChildren();
      for (let i = 0; i < MISSIONS.length; i++) {
        const def = MISSIONS[i];
        const li = document.createElement('li');
        const active = st.mission && st.mission.name === def.name;
        const done = Boolean(doneArr[i]);
        li.className = `mission-item${done ? ' is-done' : ''}${active ? ' is-active' : ''}`;
        const nameEl = document.createElement('span');
        nameEl.textContent = def.name;
        const statusEl = document.createElement('small');
        statusEl.textContent = done
          ? '✓'
          : active
            ? `${st.mission.progress}/${st.mission.goal} · ${Math.ceil(st.mission.time)}s`
            : '·';
        li.append(nameEl, statusEl);
        deskMissionsList.appendChild(li);
      }
      if (st.wizard) {
        const wiz = document.createElement('li');
        wiz.className = 'mission-item is-active';
        const wn = document.createElement('span');
        wn.textContent = 'Patty regina della casa';
        const wt = document.createElement('small');
        wt.textContent = `${Math.ceil(st.wizard.time)}s`;
        wiz.append(wn, wt);
        deskMissionsList.appendChild(wiz);
      }
    }

    if (deskModeNote) {
      deskModeNote.textContent = st.wizard ? 'Regina!' : st.multiball ? 'Jackpot!' : st.mission ? 'Missione' : 'Gioca';
    }
    const lights = sim.rules.lights || {};
    for (const el of deskShotItems) {
      const mode = lights[el.dataset.shot] || 'off';
      el.className = `shot-item${mode !== 'off' ? ` is-${mode}` : ''}`;
    }
  }
}

// Loop principale
let lastTime = performance.now();
let frameTick = 0;
function loop(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;

  if (sim.phase === 'playing') {
    frameTick += 1;
    const events = sim.step(dt);
    if (events.length) {
      handleEvents(events);
      saveHighScore();
    }
    updateHud();
  }

  scene3d.render(sim, dt, now / 1000);
  requestAnimationFrame(loop);
}

// Contratto OpenGame QA & playtesting
window.__omGame = {
  start() {
    if (startDialog.open) startDialog.close('play');
    else if (sim.phase !== 'playing') startNewMatch();
  },
  getState() {
    return {
      phase: sim.phase,
      running: sim.phase === 'playing',
      tick: frameTick,
      selfId: 'player-1',
      players: {
        'player-1': {
          x: Number(sim.ball.x.toFixed(3)),
          z: Number(sim.ball.z.toFixed(3)),
          connected: true,
        },
      },
      score: sim.score,
      highScore: sim.highScore,
      ballsLeft: sim.ballsLeft,
      multiplier: sim.multiplier,
      feverTime: Number(sim.feverTime.toFixed(2)),
      ball: {
        x: Number(sim.ball.x.toFixed(3)),
        z: Number(sim.ball.z.toFixed(3)),
        vx: Number(sim.ball.vx.toFixed(3)),
        vz: Number(sim.ball.vz.toFixed(3)),
        y: Number((sim.ball.y || 0).toFixed(3)),
        inShooter: sim.ball.inShooter,
        onRamp: sim.ball.onRamp ? sim.ball.onRamp.idx : null,
        inScoop: sim.ball.captured > 0,
      },
      rampsMade: sim.rampsMade,
      scoopsMade: sim.scoopsMade,
      orbitsMade: sim.orbitsMade,
      ballsInPlay: sim.balls.length,
      rules: {
        locks: sim.rules.status.locks,
        lockLit: sim.rules.status.lockLit,
        multiball: sim.rules.status.multiball,
        mission: sim.rules.status.mission ? sim.rules.status.mission.name : null,
        missionsDone: sim.rules.status.missionsDone,
        lights: { ...sim.rules.lights },
      },
      rollovers: [...sim.rolloverLit],
      dropDown: [...sim.dropDown],
      pattyLoaded: scene3d.pattyLoaded,
      toysLoaded: scene3d.toysLoaded,
      cabinetLoaded: scene3d.cabinetLoaded,
      backdropLoaded: scene3d.backdropLoaded,
      playfieldLoaded: scene3d.playfieldLoaded,
      ready: scene3d.pattyLoaded && scene3d.toysLoaded && scene3d.cabinetLoaded && scene3d.backdropLoaded && scene3d.playfieldLoaded,
      result: sim.phase === 'gameover' ? 'ended' : null,
    };
  },
  getStats() {
    return {
      tick: frameTick,
      score: sim.score,
      highScore: sim.highScore,
      bumperHits: sim.bumperHits,
      comboMax: sim.comboMax,
      feverCount: sim.feverCount,
      ballsPlayed: sim.ballsPlayed,
      rampsMade: sim.rampsMade,
      scoopsMade: sim.scoopsMade,
      orbitsMade: sim.orbitsMade,
      pattyLoaded: scene3d.pattyLoaded,
    };
  },
  sendAction(action) {
    if (!action || typeof action !== 'object') return false;
    if (action.type === 'start') {
      if (startDialog.open) startDialog.close('play');
      else if (sim.phase !== 'playing') startNewMatch();
      return true;
    }
    if (action.type === 'restart') {
      if (pauseDialog.open) pauseDialog.close('restart');
      else if (gameoverDialog.open) gameoverDialog.close('replay');
      else startNewMatch();
      return true;
    }
    if (action.type === 'launch') {
      if (sim.phase !== 'playing') this.sendAction({ type: 'start' });
      return sim.launchBall(action.power ?? 0.9);
    }
    if (action.type === 'place') {
      // collaudo: pallina in un punto preciso con una velocità (fuori dal canale di lancio)
      if (sim.phase !== 'playing') this.sendAction({ type: 'start' });
      Object.assign(sim.ball, { x: action.x, z: action.z, vx: action.vx ?? 0, vz: action.vz ?? 0, y: 0, inShooter: false, onRamp: null, captured: 0 });
      return true;
    }
    if (action.type === 'qaRules') {
      // collaudo: imposta lo stato delle regole (es. { lockLit: true, locks: 1 } per provare il multiball)
      Object.assign(sim.rules, action.set || {});
      return true;
    }
    if (action.type === 'flipLeft') {
      sim.setFlipper('left', action.down ?? true);
      return true;
    }
    if (action.type === 'flipRight') {
      sim.setFlipper('right', action.down ?? true);
      return true;
    }
    return false;
  },
  runSelfTests() {
    const tests = [];
    const probe = new PinballPhysics();
    probe.startMatch();

    // 1. Lancio dal plunger entra nel playfield
    const launched = probe.launchBall(0.92);
    for (let i = 0; i < 180; i++) probe.step(1 / 60);
    tests.push({
      name: 'launchEntersPlayfield',
      passed: launched && !probe.ball.inShooter,
      expected: 'inShooter === false within 3s of launch',
      actual: { launched, inShooter: probe.ball.inShooter, x: probe.ball.x, z: probe.ball.z },
    });

    // 2. Collisione bumper incrementa score e respinge
    const pBumper = new PinballPhysics();
    pBumper.startMatch();
    pBumper.ball.inShooter = false;
    pBumper.ball.x = BUMPERS[0].x;
    pBumper.ball.z = BUMPERS[0].z + 1.0;
    pBumper.ball.vx = 0;
    pBumper.ball.vz = -6.0;
    for (let i = 0; i < 20; i++) pBumper.step(1 / 60);
    tests.push({
      name: 'bumperScoresAndRebounds',
      passed: pBumper.score >= 250 && pBumper.bumperHits >= 1,
      expected: 'score >= 250 and bumperHits >= 1',
      actual: { score: pBumper.score, bumperHits: pBumper.bumperHits },
    });

    // 3. Flipper colpisce pallina verso l'alto
    const pFlip = new PinballPhysics();
    pFlip.startMatch();
    pFlip.ball.inShooter = false;
    pFlip.ball.x = -1.15;
    pFlip.ball.z = 6.22;
    pFlip.ball.vx = 0;
    pFlip.ball.vz = 3.0;
    pFlip.setFlipper('left', true);
    let minVz = 99;
    for (let i = 0; i < 15; i++) {
      pFlip.step(1 / 60);
      minVz = Math.min(minVz, pFlip.ball.vz);
    }
    tests.push({
      name: 'flipperHitsUpward',
      passed: minVz < -3.5,
      expected: 'ball velocity vz < -3.5 after flipper strike',
      actual: { minVz: Number(minVz.toFixed(2)) },
    });

    // 4. Abbattimento 3 drop target attiva Elefantino Fever
    const pDrop = new PinballPhysics();
    pDrop.startMatch();
    pDrop.ball.inShooter = false;
    pDrop.dropDown = [true, true, false];
    // il terzo biscotto, colpito dal davanti (da destra)
    const t2 = DROP_TARGETS[2];
    pDrop.ball.x = (t2.x1 + t2.x2) / 2 + t2.nx * 0.6;
    pDrop.ball.z = (t2.z1 + t2.z2) / 2 + t2.nz * 0.6;
    pDrop.ball.vx = -t2.nx * 6.0;
    pDrop.ball.vz = -t2.nz * 6.0;
    for (let i = 0; i < 25; i++) pDrop.step(1 / 60);
    tests.push({
      name: 'dropTargetsTriggerFever',
      passed: pDrop.feverTime > 0 && pDrop.feverCount === 1,
      expected: 'feverTime > 0 and feverCount === 1',
      actual: { feverTime: pDrop.feverTime, feverCount: pDrop.feverCount },
    });

    // 5. Rampa: un tiro veloce nell'imbocco la percorre tutta, uno lento torna indietro
    const rampaProva = power => {
      const pr = new PinballPhysics();
      pr.startMatch();
      pr.ball.inShooter = false;
      const m = RAMPS[0].mouth;
      pr.ball.x = (m.xa + m.xb) / 2;
      pr.ball.z = m.zLine + 0.3;
      pr.ball.vx = 0;
      pr.ball.vz = -power;
      let made = false, failed = false;
      for (let i = 0; i < 240 && !made && !failed; i++) {
        for (const e of pr.step(1 / 60)) {
          if (e.type === 'rampMade') made = true;
          if (e.type === 'rampFail') failed = true;
        }
      }
      return { made, failed };
    };
    const forte = rampaProva(20), debole = rampaProva(7);
    tests.push({
      name: 'rampFastMadeSlowFails',
      passed: forte.made && debole.failed,
      expected: 'v=20 -> rampMade, v=7 -> rampFail',
      actual: { forte, debole },
    });

    // 6. Cuccia: prende la pallina dal davanti e la risputa verso un flipper
    const pScoop = new PinballPhysics();
    pScoop.startMatch();
    pScoop.ball.inShooter = false;
    pScoop.ball.x = SCOOP.x;
    pScoop.ball.z = SCOOP.zFront + 0.4;
    pScoop.ball.vx = 0;
    pScoop.ball.vz = -6;
    let preso = false, sputato = false;
    for (let i = 0; i < 180; i++) {
      for (const e of pScoop.step(1 / 60)) {
        if (e.type === 'scoop') preso = true;
        if (e.type === 'scoopEject') sputato = true;
      }
    }
    tests.push({
      name: 'scoopCapturesAndEjects',
      passed: preso && sputato && pScoop.ball.z > SCOOP.zFront,
      expected: 'scoop + scoopEject, pallina di nuovo davanti alla cuccia',
      actual: { preso, sputato, z: Number(pScoop.ball.z.toFixed(2)) },
    });

    // 7. Tiro di precisione: corsia T accesa, molla nella fascia T
    const pSk = new PinballPhysics();
    pSk.startMatch();
    pSk.step(1 / 60);
    pSk.rules.skill.target = 2;
    pSk.launchBall(0.32);
    let skill = false;
    for (let i = 0; i < 300 && !skill; i++) for (const e of pSk.step(1 / 60)) if (e.type === 'skillShot') skill = true;
    tests.push({ name: 'skillShotOnLitLane', passed: skill, expected: 'skillShot con T accesa e carica 0,32', actual: { skill } });

    // 8. Blocco: con la Cuccia aperta e una pallina già dentro, la seconda avvia il multiball a 3 palline
    const pMb = new PinballPhysics();
    pMb.startMatch();
    pMb.rules.lockLit = true;
    pMb.rules.locks = 1;
    Object.assign(pMb.ball, { inShooter: false, x: SCOOP.x, z: SCOOP.zFront + 0.4, vx: 0, vz: -6 });
    let mbStart = false, maxBalls = 1;
    for (let i = 0; i < 480; i++) {
      for (const e of pMb.step(1 / 60)) if (e.type === 'multiballStart') mbStart = true;
      maxBalls = Math.max(maxBalls, pMb.balls.length);
    }
    tests.push({ name: 'lockStartsMultiball', passed: mbStart && maxBalls === 3, expected: 'multiballStart e 3 palline in gioco', actual: { mbStart, maxBalls } });

    // 9. Missione: la Cuccia la avvia, tre biscotti la completano
    const pMi = new PinballPhysics();
    pMi.startMatch();
    Object.assign(pMi.ball, { inShooter: false, x: SCOOP.x, z: SCOOP.zFront + 0.4, vx: 0, vz: -6 });
    let avviata = false;
    for (let i = 0; i < 60 && !avviata; i++) for (const e of pMi.step(1 / 60)) if (e.type === 'missionStart') avviata = true;
    const fuori = [];
    pMi.rules.out = fuori;
    for (let k = 0; k < 3; k++) pMi.rules.handle({ type: 'dropTarget', index: k, x: -3, z: 0.5 });
    const completata = fuori.some(e => e.type === 'missionComplete');
    tests.push({ name: 'missionStartsAndCompletes', passed: avviata && completata, expected: 'missionStart dalla Cuccia, missionComplete con 3 biscotti', actual: { avviata, completata } });

    // 10. Drain senza ball-save decrementa ballsLeft
    const pDrain = new PinballPhysics();
    pDrain.startMatch();
    pDrain.ball.inShooter = false;
    pDrain.ballSaveTime = 0;
    pDrain.ball.x = -0.35;
    pDrain.ball.z = 8.7;
    pDrain.ball.vz = 5;
    pDrain.step(1 / 60);
    tests.push({
      name: 'drainDecrementsBallsLeft',
      passed: pDrain.ballsLeft === 2,
      expected: 'ballsLeft === 2',
      actual: { ballsLeft: pDrain.ballsLeft },
    });

    return tests;
  },
};

updateHud();
const params = new URLSearchParams(window.location.search);
if (params.has('autostart')) {
  startNewMatch();
  // Lancia automaticamente in modalità autostart/cover così la pallina è subito viva sul tavolo
  sim.launchBall(0.88);
} else {
  startDialog.showModal();
}

requestAnimationFrame(loop);
