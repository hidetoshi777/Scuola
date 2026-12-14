/** Hologram flash overlays for NEON 2049 protocol unlocks. */

export const CLIPS = {
  MEMORY_MAKER: {
    id: 'MEMORY_MAKER',
    src: './assets/holo/joy.png',
    title: 'JOY // MEMORY LINK',
    sub: '',
    accent: '#ff3fa4',
    durationMs: 1600,
    duration: 1600,
  },
  LAS_VEGAS_DUST: {
    id: 'LAS_VEGAS_DUST',
    src: './assets/holo/vegas.jpg',
    title: 'VEGAS // DUST ARCHIVE',
    sub: '',
    accent: '#ff9338',
    durationMs: 1600,
    duration: 1600,
  },
  SEA_WALL: {
    id: 'SEA_WALL',
    src: './assets/holo/sea-wall.jpg',
    title: 'SEA WALL // STORM FRONT',
    sub: '',
    accent: '#28d8ff',
    durationMs: 1600,
    duration: 1600,
  },
  TRIAD_NEXUS: {
    id: 'TRIAD_NEXUS',
    src: './assets/holo/memory-orb.jpg',
    title: 'NEXUS-9 // LINK OK',
    sub: '',
    accent: '#ffd166',
    durationMs: 1900,
    duration: 1900,
  },
};

const PHASES = ['is-forming', 'is-stable', 'is-tearing', 'is-dissolving'];

export function protocolHasHolo(id) {
  return Object.prototype.hasOwnProperty.call(CLIPS, id);
}

function clipDuration(clip) {
  const ms = clip?.durationMs ?? clip?.duration ?? 1600;
  return Math.max(900, Number(ms) || 1600);
}

function clearPhaseClasses(el) {
  if (!el) return;
  el.classList.remove(...PHASES, 'is-active');
}

export class HoloClipPlayer {
  /**
   * @param {HTMLElement|null} root #holo-clip overlay
   * @param {{ onLock?: (locked: boolean) => void }} [hooks]
   */
  constructor(root, hooks = {}) {
    this.root = root;
    this.onLock = typeof hooks.onLock === 'function' ? hooks.onLock : null;
    this.figure = root?.querySelector('.holo-clip-figure') || null;
    this.stack = root?.querySelector('.holo-clip-stack') || null;
    this.img = root?.querySelector('.holo-clip-img') || null;
    this.ghostCyan = root?.querySelector('.holo-clip-ghost-cyan') || null;
    this.ghostMagenta = root?.querySelector('.holo-clip-ghost-magenta') || null;
    this.titleEl = root?.querySelector('.holo-clip-title') || null;
    this.subEl = root?.querySelector('.holo-clip-sub') || null;
    this.strips = [...(root?.querySelectorAll('.holo-clip-strip') || [])];
    this.queue = [];
    this.playing = false;
    this._locked = false;
    this._timers = [];
    this._raf = 0;
    this._prewarmed = false;
    this._prefetch = new Map();
    this._reduced = typeof matchMedia === 'function'
      && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  prefetchAll() {
    for (const clip of Object.values(CLIPS)) {
      if (this._prefetch.has(clip.src)) continue;
      const img = new Image();
      img.decoding = 'async';
      img.src = clip.src;
      const dec = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
      this._prefetch.set(clip.src, img);
      if (clip.id === 'SEA_WALL' && !this._prewarmed && this.root) {
        dec.finally(() => {
          if (this._prewarmed || this.playing || !this.root) return;
          this._prewarmed = true;
          if (this.img && !this.img.getAttribute('src')) this.img.src = clip.src;
          this.root.classList.add('is-prewarm');
          requestAnimationFrame(() => requestAnimationFrame(() => {
            this.root?.classList.remove('is-prewarm');
          }));
        });
      }
    }
  }

  _setLocked(locked) {
    if (this._locked === locked) return;
    this._locked = locked;
    this.onLock?.(locked);
  }

  /**
   * Enqueue one or more clip ids; starts drain if idle.
   * @param {...string} ids
   */
  play(id, ...moreIds) {
    if (!this.root) return false;
    const ids = [id, ...moreIds].filter(Boolean);
    let queued = 0;
    for (const clipId of ids) {
      if (!protocolHasHolo(clipId)) continue;
      this.queue.push(clipId);
      queued += 1;
    }
    if (queued === 0) return false;
    this._setLocked(true);
    if (!this.playing) this._drain();
    return true;
  }

  /** Clear queue and stop current playback. */
  stop() {
    this.queue.length = 0;
    this._clearTimers();
    this.playing = false;
    clearPhaseClasses(this.root);
    if (this.root) {
      this.root.classList.remove('is-prewarm');
      this.root.setAttribute('aria-hidden', 'true');
    }
    this._setLocked(false);
  }

  _clearTimers() {
    for (const t of this._timers) clearTimeout(t);
    this._timers.length = 0;
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
  }

  _schedule(fn, ms) {
    const t = setTimeout(fn, ms);
    this._timers.push(t);
    return t;
  }

  _setGhostSrc(src) {
    const url = `url("${src}")`;
    if (this.ghostCyan) this.ghostCyan.style.backgroundImage = url;
    if (this.ghostMagenta) this.ghostMagenta.style.backgroundImage = url;
    for (const strip of this.strips) {
      strip.style.backgroundImage = url;
    }
  }

  _setPhase(phase) {
    if (!this.root) return;
    clearPhaseClasses(this.root);
    this.root.classList.add('is-active', phase);
  }

  _drain() {
    if (this.playing) return;
    const next = this.queue.shift();
    if (!next) {
      this._setLocked(false);
      return;
    }
    const clip = CLIPS[next];
    if (!clip) {
      this._drain();
      return;
    }
    this._runClip(clip);
  }

  _runClip(clip) {
    this.playing = true;
    this._clearTimers();
    this._setLocked(true);

    const accent = clip.accent || '#28d8ff';
    this.root.style.setProperty('--holo-accent', accent);
    this.root.dataset.theme = clip.id || '';

    if (this.img) {
      this.img.src = clip.src;
      this.img.alt = clip.title;
    }
    if (this.titleEl) this.titleEl.textContent = clip.title;
    if (this.subEl) {
      this.subEl.textContent = clip.sub || '';
      this.subEl.hidden = !clip.sub;
    }

    this.root.classList.remove('is-prewarm');
    this.root.removeAttribute('hidden');
    this.root.setAttribute('aria-hidden', 'false');

    const total = clipDuration(clip);
    if (this._reduced) {
      this._setPhase('is-stable');
      this._schedule(() => {
        this._setPhase('is-dissolving');
        this._schedule(() => this._finish(), 280);
      }, Math.min(700, total));
      return;
    }

    // Flash corto: form → breve hold → tear → dissolve dominante
    const formMs = Math.round(total * 0.18);
    const tearMs = Math.round(total * 0.22);
    const dissolveMs = Math.round(total * 0.45);
    const stableMs = Math.max(100, total - formMs - tearMs - dissolveMs);

    this._raf = requestAnimationFrame(() => {
      this._raf = 0;
      this._setPhase('is-forming');
    });
    this._schedule(() => {
      this._setPhase('is-stable');
      this._schedule(() => {
        this._setPhase('is-tearing');
        this._schedule(() => {
          this._setPhase('is-dissolving');
          this._schedule(() => this._finish(), dissolveMs);
        }, tearMs);
      }, stableMs);
    }, formMs);
  }

  _finish() {
    this._clearTimers();
    clearPhaseClasses(this.root);
    if (this.root) {
      this.root.classList.remove('is-prewarm');
      this.root.setAttribute('aria-hidden', 'true');
    }
    this.playing = false;
    this._drain();
  }
}
