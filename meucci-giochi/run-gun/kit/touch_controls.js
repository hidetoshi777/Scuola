// @ts-check
// Responsive zero-bloat multitouch overlay for Run & Gun (landscape 844x390 & portrait 390x844).
// - STRICT: zero CSS blur filters over WebGL canvas; crisp pixel-art translucent borders/fills.
// - Respects LOOK.md safe zones: bottom corners only (dpad <=24% W, cluster <=28% W), 60% center clear,
//   zero overlap with top HUD strip (<=11% H) or bottom-center boss bar.
// - Feeds `engine/core/input.js` via `input.script.hold/release/tap` without breaking keyboard/gamepad.
// Zero-bundler relative ESM; Node-import-safe (zero DOM access at import time).

const STYLE_ID = 'rungun-touch-controls-style';

/**
 * Resolve the concrete action name on `input` from a prioritized alias list
 * (lets one touch layout drive both platformer `attack`/`dash` and topdown `primary`/`secondary`).
 * @param {any} input
 * @param {readonly string[]} candidates
 * @returns {string | null}
 */
function resolveAction(input, candidates) {
  if (!input) return candidates[0] ?? null;
  if (typeof input.has === 'function') {
    for (const c of candidates) if (input.has(c)) return c;
    return null;
  }
  return candidates[0] ?? null;
}

/**
 * Quantize a normalized D-pad offset `(nx, ny)` in `[-1..1]` into 8-way cardinal/diagonal flags.
 * Uses 22.5 deg sectors with a deadzone so diagonals feel crisp without accidental misfires.
 * @param {number} nx
 * @param {number} ny
 * @param {number} [deadzone]
 */
export function quantizePad8Way(nx, ny, deadzone = 0.24) {
  const mag = Math.hypot(nx, ny);
  if (mag < deadzone) return { left: false, right: false, up: false, down: false };
  // 8 sectors of 45 deg (PI/4), shifted by 22.5 deg (PI/8)
  const ang = Math.atan2(ny, nx);
  const sector = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
  // 0:E, 1:SE, 2:S, 3:SW, 4:W, 5:NW, 6:N, 7:NE
  return {
    right: sector === 0 || sector === 1 || sector === 7,
    down: sector === 1 || sector === 2 || sector === 3,
    left: sector === 3 || sector === 4 || sector === 5,
    up: sector === 5 || sector === 6 || sector === 7,
  };
}

/**
 * @typedef {{ x: number, y: number, w: number, h: number }} Rect
 */

/**
 * Compute pixel bounding boxes for touch control zones and verify safe-zone compliance.
 * Pure & Node-testable for both mobile landscape (`844x390`) and portrait (`390x844`).
 *
 * @param {number} vw viewport width px
 * @param {number} vh viewport height px
 * @param {{ top?: number, right?: number, bottom?: number, left?: number }} [safe]
 */
export function computeTouchLayout(vw, vh, safe = {}) {
  const sL = Math.max(0, safe.left ?? 8);
  const sR = Math.max(0, safe.right ?? 8);
  const sT = Math.max(0, safe.top ?? 6);
  const sB = Math.max(0, safe.bottom ?? 8);
  const landscape = vw >= vh;

  // D-pad: bottom-left, <= 24% width in landscape (<= 40% in portrait), square
  const padSize = Math.round(
    landscape
      ? Math.max(96, Math.min(138, vw * 0.20, vh * 0.35))
      : Math.max(104, Math.min(144, vw * 0.36, vh * 0.20)),
  );
  /** @type {Rect} */
  const dpad = { x: sL + 6, y: vh - sB - padSize - 6, w: padSize, h: padSize };

  // Action cluster: bottom-right, <= 28% width in landscape
  const clusterW = Math.round(
    landscape
      ? Math.max(128, Math.min(204, vw * 0.25))
      : Math.max(140, Math.min(188, vw * 0.46)),
  );
  const clusterH = Math.round(
    landscape
      ? Math.max(102, Math.min(142, vh * 0.36))
      : Math.max(112, Math.min(148, vh * 0.20)),
  );
  /** @type {Rect} */
  const cluster = { x: vw - sR - clusterW - 6, y: vh - sB - clusterH - 6, w: clusterW, h: clusterH };

  // Compact top-right Pause & Fullscreen icon pills (sits cleanly at far top-right edge)
  const pillW = 68;
  const pillH = 28;
  /** @type {Rect} */
  const topRight = { x: vw - sR - pillW - 4, y: sT + 4, w: pillW, h: pillH };

  // Fitted 16:9 playfield canvas rect (matches index.html letterboxing on both landscape & portrait)
  const aspect = 16 / 9;
  const cw = vw / vh > aspect ? Math.round(vh * aspect) : vw;
  const ch = vw / vh > aspect ? vh : Math.round(vw / aspect);
  /** @type {Rect} */
  const canvas = { x: Math.round((vw - cw) * 0.5), y: Math.round((vh - ch) * 0.5), w: cw, h: ch };

  // Reference protected zones from LOOK.md for automated overlap assertions
  const hudH = Math.round(ch * 0.11);
  const topHud = { x: canvas.x, y: canvas.y, w: Math.max(0, Math.min(cw, topRight.x - canvas.x - 4)), h: hudH };
  const bossBar = {
    x: canvas.x + Math.round(cw * 0.26),
    y: canvas.y + ch - Math.round(ch * 0.10),
    w: Math.round(cw * 0.48),
    h: Math.round(ch * 0.08),
  };
  const centerClear = {
    x: canvas.x + Math.round(cw * 0.20),
    y: canvas.y + Math.round(ch * 0.14),
    w: Math.round(cw * 0.56),
    h: Math.round(ch * 0.72),
  };

  return { landscape, vw, vh, canvas, dpad, cluster, topRight, topHud, bossBar, centerClear };
}

/**
 * Axis-aligned rectangle overlap check (strictly > 0 area).
 * @param {Rect} a @param {Rect} b
 */
export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/**
 * Pure multitouch state machine mapping pointer IDs to `engine/core/input.js` actions.
 * Works identically in Node tests and live DOM Pointer Events without interfering with keyboard/gamepad.
 *
 * @param {{
 *   input?: any,
 *   onPause?: () => void,
 *   onFullscreen?: () => void,
 *   deadzone?: number,
 * }} [opts]
 */
export function createTouchState(opts = {}) {
  const input = opts.input ?? null;
  const onPause = opts.onPause ?? null;
  const onFullscreen = opts.onFullscreen ?? null;
  const deadzone = opts.deadzone ?? 0.24;

  const ACT_FIRE = resolveAction(input, ['attack', 'primary']);
  const ACT_JUMP = resolveAction(input, ['jump', 'confirm']);
  const ACT_LOCK = resolveAction(input, ['dash', 'secondary']);
  const ACT_SPEC = resolveAction(input, ['interact']);
  const ACT_PAUSE = resolveAction(input, ['pause']);

  /** @type {Record<string, string | null>} */
  const roleToAction = {
    jump: ACT_JUMP,
    fire: ACT_FIRE,
    lock: ACT_LOCK,
    spec: ACT_SPEC,
  };

  /** pointerId -> { role: string, dirs?: { left: boolean, right: boolean, up: boolean, down: boolean } } */
  const pointers = new Map();
  /** Currently held action names owned by touch controls */
  const held = new Set();
  let autoFire = false;
  let enabled = true;

  /** Reconcile desired actions against `input.script.hold/release` (only touches actions owned by touch!). */
  function syncInput() {
    const want = new Set();
    if (enabled) {
      for (const p of pointers.values()) {
        if (p.role === 'dpad' && p.dirs) {
          if (p.dirs.left) want.add('left');
          if (p.dirs.right) want.add('right');
          if (p.dirs.up) want.add('up');
          if (p.dirs.down) want.add('down');
        } else {
          const act = roleToAction[p.role];
          if (act) want.add(act);
        }
      }
      if (autoFire && ACT_FIRE) want.add(ACT_FIRE);
    }

    // Release actions no longer held by touch
    for (const act of held) {
      if (!want.has(act)) {
        held.delete(act);
        input?.script?.release?.(act);
      }
    }
    // Hold newly active actions
    for (const act of want) {
      if (!held.has(act)) {
        held.add(act);
        input?.script?.hold?.(act);
      }
    }
  }

  const state = {
    get autoFire() { return autoFire; },
    get enabled() { return enabled; },
    get activePointers() { return pointers.size; },
    /** Read-only snapshot of currently held touch action names */
    heldActions() { return Array.from(held); },

    /**
     * @param {number | string} id pointer identifier
     * @param {'dpad' | 'jump' | 'fire' | 'lock' | 'spec' | 'auto' | 'pause' | 'fs'} role
     * @param {number} [nx] normalized D-pad X (-1..1)
     * @param {number} [ny] normalized D-pad Y (-1..1)
     */
    pointerDown(id, role, nx = 0, ny = 0) {
      if (!enabled) return;
      if (role === 'auto') {
        autoFire = !autoFire;
        syncInput();
        return;
      }
      if (role === 'pause') {
        if (ACT_PAUSE) input?.script?.tap?.(ACT_PAUSE, 1);
        onPause?.();
        return;
      }
      if (role === 'fs') {
        onFullscreen?.();
        return;
      }
      if (role === 'dpad') {
        pointers.set(id, { role: 'dpad', dirs: quantizePad8Way(nx, ny, deadzone) });
      } else {
        pointers.set(id, { role });
      }
      syncInput();
    },

    /**
     * Update D-pad thumb position while held.
     * @param {number | string} id
     * @param {number} nx
     * @param {number} ny
     */
    pointerMove(id, nx, ny) {
      const p = pointers.get(id);
      if (!p || p.role !== 'dpad') return;
      p.dirs = quantizePad8Way(nx, ny, deadzone);
      syncInput();
    },

    /** @param {number | string} id */
    pointerUp(id) {
      if (pointers.delete(id)) syncInput();
    },

    /** @param {number | string} id */
    pointerCancel(id) {
      if (pointers.delete(id)) syncInput();
    },

    /** @param {boolean} [flag] */
    setAutoFire(flag) {
      autoFire = !!flag;
      syncInput();
      return autoFire;
    },

    toggleAutoFire() {
      autoFire = !autoFire;
      syncInput();
      return autoFire;
    },

    /** @param {boolean} flag */
    setEnabled(flag) {
      enabled = !!flag;
      if (!enabled) pointers.clear();
      syncInput();
    },

    /** Release all active touch pointers and auto-fire safely (scene switch / blur). */
    releaseAll() {
      pointers.clear();
      autoFire = false;
      syncInput();
    },
  };

  return state;
}

/**
 * CSS stylesheet for touch overlay.
 * STRICT: zero CSS blur filters anywhere; pure translucent pixel borders/fills.
 */
export const TOUCH_CSS = `
.rg-touch-root {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 40;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  font-family: monospace;
  display: none;
}
.rg-touch-root.rg-touch-on {
  display: block;
}
.rg-touch-btn, .rg-touch-pad {
  position: fixed;
  pointer-events: auto;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  box-sizing: border-box;
  border: 2px solid rgba(152, 242, 255, 0.45);
  background: rgba(10, 14, 24, 0.50);
  color: rgba(244, 240, 232, 0.92);
  font-weight: 700;
  letter-spacing: 0.04em;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  margin: 0;
  outline: none;
}
.rg-touch-btn.rg-active, .rg-touch-btn:active {
  background: rgba(56, 200, 220, 0.36);
  border-color: rgba(152, 242, 255, 0.92);
}
.rg-touch-btn[data-role="fire"] {
  border-color: rgba(255, 168, 72, 0.65);
}
.rg-touch-btn[data-role="fire"].rg-active {
  background: rgba(255, 168, 72, 0.38);
}
.rg-touch-btn[data-role="jump"] {
  border-color: rgba(120, 240, 180, 0.65);
}
.rg-touch-btn[data-role="jump"].rg-active {
  background: rgba(120, 240, 180, 0.34);
}
.rg-touch-btn[data-role="auto"].rg-on {
  background: rgba(255, 180, 56, 0.42);
  border-color: rgba(255, 224, 120, 0.95);
  color: #fff8e0;
}
.rg-touch-pad {
  border-radius: 6px;
}
.rg-touch-knob {
  width: 34%;
  height: 34%;
  border: 2px solid rgba(152, 242, 255, 0.72);
  background: rgba(56, 200, 220, 0.28);
  border-radius: 4px;
  pointer-events: none;
  transform: translate(0px, 0px);
}
.rg-touch-cluster {
  position: fixed;
  pointer-events: none;
}
.rg-touch-top {
  position: fixed;
  pointer-events: none;
  display: flex;
  gap: 6px;
}
.rg-touch-top .rg-touch-btn {
  position: static;
  width: 31px;
  height: 26px;
  font-size: 11px;
  border-radius: 4px;
}
`;

/**
 * Detect whether touch controls should start visible (`?touch=1`, `?touch=0`, coarse pointer, or mobile UA).
 * @param {string} [search]
 */
export function shouldAutoShowTouch(search = undefined) {
  const g = /** @type {any} */ (globalThis);
  const qs = search !== undefined ? search : (g.location ? g.location.search : '');
  if (/[?&]touch=1(&|$)/.test(qs)) return true;
  if (/[?&]touch=0(&|$)/.test(qs)) return false;
  if (g.matchMedia && g.matchMedia('(pointer: coarse)').matches) return true;
  if (g.navigator && (g.navigator.maxTouchPoints > 0 || /Android|iPhone|iPad|iPod|Mobile/i.test(g.navigator.userAgent || ''))) {
    return true;
  }
  return false;
}

/**
 * Create & mount the responsive multitouch overlay (safe no-op DOM in Node, full state machine everywhere).
 *
 * @param {{
 *   input?: any,
 *   onPause?: () => void,
 *   onFullscreen?: () => void,
 *   mount?: HTMLElement | null,
 *   forceShow?: boolean,
 *   deadzone?: number,
 * }} [opts]
 */
export function createTouchControls(opts = {}) {
  const defaultFs = () => {
    const doc = /** @type {any} */ (globalThis.document);
    if (!doc) return;
    try {
      if (doc.fullscreenElement) doc.exitFullscreen?.();
      else doc.documentElement?.requestFullscreen?.();
    } catch { /* ignore fullscreen rejection */ }
  };

  const state = createTouchState({
    input: opts.input,
    onPause: opts.onPause,
    onFullscreen: opts.onFullscreen ?? defaultFs,
    deadzone: opts.deadzone,
  });

  let visible = opts.forceShow === true || shouldAutoShowTouch();
  state.setEnabled(visible);

  const doc = typeof globalThis !== 'undefined' ? /** @type {any} */ (globalThis.document) : null;
  const win = typeof globalThis !== 'undefined' ? /** @type {any} */ (globalThis.window) : null;

  if (!doc || !win) {
    return {
      state,
      element: null,
      get visible() { return visible; },
      show() { visible = true; state.setEnabled(true); },
      hide() { visible = false; state.setEnabled(false); },
      setVisible(/** @type {boolean} */ v) { visible = !!v; state.setEnabled(visible); },
      isVisible() { return visible; },
      setAutoFire(/** @type {boolean} */ v) { return state.setAutoFire(v); },
      getLayout(vw = 844, vh = 390) { return computeTouchLayout(vw, vh); },
      releaseAll() { state.releaseAll(); },
      destroy() { state.releaseAll(); },
    };
  }

  // Inject deduplicated stylesheet (zero CSS blur filters!)
  if (!doc.getElementById(STYLE_ID)) {
    const style = doc.createElement('style');
    style.id = STYLE_ID;
    style.textContent = TOUCH_CSS;
    doc.head.appendChild(style);
  }

  const root = doc.createElement('div');
  root.className = 'rg-touch-root' + (visible ? ' rg-touch-on' : '');
  root.setAttribute('aria-label', 'Touch Controls');

  // Left virtual 8-way D-pad
  const pad = doc.createElement('div');
  pad.className = 'rg-touch-pad';
  pad.dataset.role = 'dpad';
  const knob = doc.createElement('div');
  knob.className = 'rg-touch-knob';
  pad.appendChild(knob);
  root.appendChild(pad);

  // Right action cluster (JUMP, FIRE, LOCK, SPEC, AUTO)
  const cluster = doc.createElement('div');
  cluster.className = 'rg-touch-cluster';
  /** @type {Record<string, HTMLElement>} */
  const btns = {};
  const specs = [
    ['fire', 'FIRE'],
    ['jump', 'JUMP'],
    ['lock', 'LOCK'],
    ['spec', 'SPEC'],
    ['auto', 'AUTO'],
  ];
  for (const [role, label] of specs) {
    const el = doc.createElement('button');
    el.type = 'button';
    el.className = 'rg-touch-btn';
    el.dataset.role = role;
    el.textContent = label;
    cluster.appendChild(el);
    btns[role] = el;
  }
  root.appendChild(cluster);

  // Top-right compact Pause & Fullscreen pills
  const topBar = doc.createElement('div');
  topBar.className = 'rg-touch-top';
  for (const [role, label] of [['pause', '||'], ['fs', 'FS']]) {
    const el = doc.createElement('button');
    el.type = 'button';
    el.className = 'rg-touch-btn';
    el.dataset.role = role;
    el.textContent = label;
    topBar.appendChild(el);
    btns[role] = el;
  }
  root.appendChild(topBar);

  (opts.mount || doc.body).appendChild(root);

  let padPointerId = /** @type {number | null} */ (null);
  let padRect = { left: 0, top: 0, width: 100, height: 100 };

  function applyLayout() {
    const L = computeTouchLayout(win.innerWidth || 844, win.innerHeight || 390);
    pad.style.left = `${L.dpad.x}px`;
    pad.style.top = `${L.dpad.y}px`;
    pad.style.width = `${L.dpad.w}px`;
    pad.style.height = `${L.dpad.h}px`;

    cluster.style.left = `${L.cluster.x}px`;
    cluster.style.top = `${L.cluster.y}px`;
    cluster.style.width = `${L.cluster.w}px`;
    cluster.style.height = `${L.cluster.h}px`;

    const cw = L.cluster.w;
    const ch = L.cluster.h;
    const bigW = Math.round(cw * 0.45);
    const bigH = Math.round(ch * 0.48);
    const smW = Math.round(cw * 0.30);
    const smH = Math.round(ch * 0.34);

    // Bottom row: JUMP (left) + FIRE (right)
    placeBtn(btns.jump, L.cluster.x, L.cluster.y + ch - bigH, bigW, bigH, 13);
    placeBtn(btns.fire, L.cluster.x + cw - bigW, L.cluster.y + ch - bigH, bigW, bigH, 13);
    // Top row: LOCK (left), SPEC (mid), AUTO (right)
    placeBtn(btns.lock, L.cluster.x, L.cluster.y, smW, smH, 11);
    placeBtn(btns.spec, L.cluster.x + Math.round((cw - smW) * 0.5), L.cluster.y, smW, smH, 11);
    placeBtn(btns.auto, L.cluster.x + cw - smW, L.cluster.y, smW, smH, 10);

    topBar.style.left = `${L.topRight.x}px`;
    topBar.style.top = `${L.topRight.y}px`;
    return L;
  }

  /** @param {HTMLElement} el @param {number} x @param {number} y @param {number} w @param {number} h @param {number} fs */
  function placeBtn(el, x, y, w, h, fs) {
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.style.fontSize = `${fs}px`;
    el.style.borderRadius = '6px';
  }

  /** @param {number} cx @param {number} cy */
  function updateKnob(cx, cy) {
    const r = Math.max(1, padRect.width * 0.5);
    const nx = Math.max(-1, Math.min(1, (cx - (padRect.left + r)) / r));
    const ny = Math.max(-1, Math.min(1, (cy - (padRect.top + r)) / r));
    knob.style.transform = `translate(${Math.round(nx * r * 0.45)}px, ${Math.round(ny * r * 0.45)}px)`;
    return [nx, ny];
  }

  /** @param {any} e */
  function onPadDown(e) {
    e.preventDefault();
    padRect = pad.getBoundingClientRect();
    padPointerId = e.pointerId;
    try { pad.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    const [nx, ny] = updateKnob(e.clientX, e.clientY);
    state.pointerDown(e.pointerId, 'dpad', nx, ny);
  }
  /** @param {any} e */
  function onPadMove(e) {
    if (e.pointerId !== padPointerId) return;
    e.preventDefault();
    const [nx, ny] = updateKnob(e.clientX, e.clientY);
    state.pointerMove(e.pointerId, nx, ny);
  }
  /** @param {any} e */
  function onPadUp(e) {
    if (e.pointerId !== padPointerId) return;
    padPointerId = null;
    knob.style.transform = 'translate(0px, 0px)';
    state.pointerUp(e.pointerId);
  }

  pad.addEventListener('pointerdown', onPadDown);
  pad.addEventListener('pointermove', onPadMove);
  pad.addEventListener('pointerup', onPadUp);
  pad.addEventListener('pointercancel', onPadUp);

  /** @type {Array<[HTMLElement, string, Function]>} */
  const btnHandlers = [];
  for (const [role, el] of Object.entries(btns)) {
    const down = (/** @type {any} */ e) => {
      e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      el.classList.add('rg-active');
      state.pointerDown(e.pointerId, /** @type {any} */ (role));
      if (role === 'auto') el.classList.toggle('rg-on', state.autoFire);
    };
    const up = (/** @type {any} */ e) => {
      el.classList.remove('rg-active');
      state.pointerUp(e.pointerId);
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    btnHandlers.push([el, 'pointerdown', down], [el, 'pointerup', up], [el, 'pointercancel', up]);
  }

  // Auto-show on first touch pointer event anywhere on window
  const onWinPointerDown = (/** @type {any} */ e) => {
    if (e.pointerType === 'touch' && !visible && !/[?&]touch=0(&|$)/.test(win.location?.search || '')) {
      controls.show();
    }
  };
  const onBlur = () => {
    padPointerId = null;
    knob.style.transform = 'translate(0px, 0px)';
    for (const el of Object.values(btns)) el.classList.remove('rg-active', 'rg-on');
    state.releaseAll();
  };

  win.addEventListener('pointerdown', onWinPointerDown, { passive: true });
  win.addEventListener('resize', applyLayout);
  win.addEventListener('blur', onBlur);
  applyLayout();

  const controls = {
    state,
    element: root,
    get visible() { return visible; },
    show() {
      visible = true;
      root.classList.add('rg-touch-on');
      state.setEnabled(true);
      applyLayout();
    },
    hide() {
      visible = false;
      root.classList.remove('rg-touch-on');
      state.setEnabled(false);
    },
    setVisible(/** @type {boolean} */ v) { if (v) controls.show(); else controls.hide(); },
    isVisible() { return visible; },
    setAutoFire(/** @type {boolean} */ v) {
      const next = state.setAutoFire(v);
      btns.auto?.classList.toggle('rg-on', next);
      return next;
    },
    getLayout(vw = win.innerWidth || 844, vh = win.innerHeight || 390) {
      return computeTouchLayout(vw, vh);
    },
    releaseAll() { onBlur(); },
    destroy() {
      onBlur();
      pad.removeEventListener('pointerdown', onPadDown);
      pad.removeEventListener('pointermove', onPadMove);
      pad.removeEventListener('pointerup', onPadUp);
      pad.removeEventListener('pointercancel', onPadUp);
      for (const [el, ev, fn] of btnHandlers) el.removeEventListener(ev, /** @type {any} */ (fn));
      win.removeEventListener('pointerdown', onWinPointerDown);
      win.removeEventListener('resize', applyLayout);
      win.removeEventListener('blur', onBlur);
      root.remove();
    },
  };

  return controls;
}
