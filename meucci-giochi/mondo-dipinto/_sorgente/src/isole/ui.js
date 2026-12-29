// ---------- comandi, auto-play, tutte le isole, vista dall'alto e ingresso nel quadro vero (Tappe 6 e 8) ----------
class IsoleUI {
  constructor(opts) {
    this.titles = opts.titles;
    this.pages = opts.pages;
    this.flow = opts.flow;
    this.sound = opts.sound;
    this.low = !!opts.low;
    this.mute = !!opts.mute;
    this.reducedMotion = !!opts.reducedMotion;
    this.onNavigate = opts.onNavigate;
    this.onJump = opts.onJump;
    this.getCur = opts.getCur;
    this.isInParent = window.parent !== window;

    this.autoPlaying = false;
    this.autoTimer = 0;
    this.topView = false;
    this.playFrame = null;
    this.removeTimer = 0;
    this.gridOpen = false;

    this.nav = document.getElementById('nav');
    this.titleEl = document.getElementById('title');
    this.infoEl = document.getElementById('info');
    this.btnPrev = document.getElementById('btn-prev');
    this.btnPlay = document.getElementById('btn-play');
    this.btnNext = document.getElementById('btn-next');
    this.btnView = document.getElementById('btn-view');
    this.btnGrid = document.getElementById('btn-grid');
    this.btnEnter = document.getElementById('btn-enter');
    this.btnFs = document.getElementById('btn-fs');
    this.btnMenu = document.getElementById('btn-menu');
    this.gridPanel = document.getElementById('grid-panel');
    this.gridList = document.getElementById('grid-list');
    this.backBtn = document.getElementById('back');

    this.bind();
    this.buildGrid();
  }

  bind() {
    if (this.btnMenu && !this.isInParent) this.btnMenu.hidden = true;
    if (this.btnFs && !document.fullscreenEnabled) this.btnFs.hidden = true;

    this.btnPrev.onclick = () => { this.sound.unlock(); this.stopAuto(); this.onNavigate(this.getCur() - 1); };
    this.btnNext.onclick = () => { this.sound.unlock(); this.stopAuto(); this.onNavigate(this.getCur() + 1); };
    this.btnPlay.onclick = () => { this.sound.unlock(); this.toggleAuto(); };
    this.btnView.onclick = () => { this.sound.unlock(); this.toggleTopView(); };
    this.btnGrid.onclick = () => { this.sound.unlock(); this.toggleGrid(); };
    this.btnEnter.onclick = () => { this.sound.unlock(); this.enter(); };
    if (this.btnFs) this.btnFs.onclick = () => this.toggleFullscreen();
    if (this.btnMenu) this.btnMenu.onclick = () => this.goMenu();

    this.backBtn.onclick = () => this.exit();

    // Sblocco audio compatibile con tocco su telefono
    const unlock = () => this.sound.unlock();
    for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click']) {
      addEventListener(ev, unlock, { passive: true });
    }

    // Messaggio 'home' inviato dal quadro giocabile (targa o Escape)
    addEventListener('message', (e) => {
      if (this.playFrame && e.source === this.playFrame.contentWindow && e.data === 'home') {
        this.exit();
      }
    });

    // Chiudi overlay cliccando fuori dalla scheda interna
    this.gridPanel.addEventListener('click', (e) => {
      if (e.target === this.gridPanel) this.toggleGrid(false);
    });

    // Scorciatoie tastiera
    addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      const onBtn = tag === 'BUTTON' || tag === 'A';
      if (e.key === 'Escape') {
        if (this.playFrame) { e.preventDefault(); this.exit(); }
        else if (this.gridOpen) { e.preventDefault(); this.toggleGrid(false); }
        else if (this.isInParent) { e.preventDefault(); this.goMenu(); }
        return;
      }
      if (this.playFrame) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); this.sound.unlock(); this.stopAuto(); this.onNavigate(this.getCur() - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); this.sound.unlock(); this.stopAuto(); this.onNavigate(this.getCur() + 1); }
      else if (e.key === ' ' && !onBtn) { e.preventDefault(); this.sound.unlock(); this.toggleAuto(); }
      else if (e.key === 'Enter' && !onBtn && !this.gridOpen) { e.preventDefault(); this.sound.unlock(); this.enter(); }
      else if ((e.key === 'v' || e.key === 'V') && !onBtn) { e.preventDefault(); this.toggleTopView(); }
    });

    document.addEventListener('fullscreenchange', () => this.syncFs());
  }

  buildGrid() {
    this.gridList.innerHTML = '';
    this.titles.forEach((t, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'grid-item';
      b.dataset.i = String(i);
      b.innerHTML = `<span class="grid-num">${i + 1}/6</span><span class="grid-title">${t}</span>`;
      b.onclick = () => {
        this.sound.unlock();
        this.stopAuto();
        this.toggleGrid(false);
        this.onJump(i);
      };
      this.gridList.appendChild(b);
    });
    if (this.isInParent) {
      const m = document.createElement('button');
      m.type = 'button';
      m.className = 'grid-item grid-menu';
      m.textContent = 'Torna al menu dei quadri';
      m.onclick = () => this.goMenu();
      this.gridList.appendChild(m);
    }
  }

  syncGridActive() {
    const cur = this.getCur();
    for (const el of this.gridList.querySelectorAll('.grid-item[data-i]')) {
      el.classList.toggle('active', Number(el.dataset.i) === cur);
    }
  }

  toggleGrid(force) {
    const next = force === undefined ? !this.gridOpen : !!force;
    this.gridOpen = next;
    this.gridPanel.hidden = !next;
    this.btnGrid.setAttribute('aria-expanded', String(next));
    if (next) this.syncGridActive();
  }

  setTopView(on, instant = false) {
    this.topView = !!on;
    this.btnView.setAttribute('aria-pressed', String(this.topView));
    this.btnView.title = this.topView ? 'Vista obliqua (V)' : 'Vista dall’alto (V)';
    this.btnView.textContent = this.topView ? '⬡' : '◎';
    return this.flow.setTopView(this.topView, instant);
  }

  toggleTopView() {
    return this.setTopView(!this.topView, false);
  }

  toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        const p = document.documentElement.requestFullscreen();
        if (p && p.catch) p.catch(() => {});
      } else {
        const p = document.exitFullscreen();
        if (p && p.catch) p.catch(() => {});
      }
    } catch (_) {}
  }

  syncFs() {
    if (!this.btnFs) return;
    const on = !!document.fullscreenElement;
    this.btnFs.setAttribute('aria-pressed', String(on));
    this.btnFs.title = on ? 'Esci da schermo intero' : 'Schermo intero';
  }

  toggleAuto() {
    if (this.autoPlaying) this.stopAuto();
    else this.startAuto();
  }

  startAuto() {
    this.autoPlaying = true;
    this.btnPlay.textContent = '❚❚';
    this.btnPlay.setAttribute('aria-label', 'Pausa riproduzione');
    this.btnPlay.setAttribute('aria-pressed', 'true');
    this.scheduleAuto(1800);
  }

  stopAuto() {
    this.autoPlaying = false;
    if (this.autoTimer) {
      clearTimeout(this.autoTimer);
      this.autoTimer = 0;
    }
    this.btnPlay.textContent = '▶';
    this.btnPlay.setAttribute('aria-label', 'Riproduci in sequenza');
    this.btnPlay.setAttribute('aria-pressed', 'false');
  }

  scheduleAuto(delayMs = 3600) {
    if (this.autoTimer) clearTimeout(this.autoTimer);
    if (!this.autoPlaying || this.playFrame) return;
    this.autoTimer = setTimeout(async () => {
      this.autoTimer = 0;
      if (!this.autoPlaying || this.playFrame) return;
      await this.onNavigate(this.getCur() + 1);
      if (this.autoPlaying && !this.playFrame) this.scheduleAuto(3600);
    }, delayMs);
  }

  updateLabel(idx, statusText) {
    this.titleEl.textContent = `${idx + 1}/${this.titles.length} · ${this.titles[idx]}`;
    this.infoEl.textContent = statusText || '';
    if (this.gridOpen) this.syncGridActive();
  }

  patchPlaySrc(html) {
    const parts = [];
    if (this.mute) parts.push('mute');
    if (this.low) parts.push('low');
    if (!parts.length) return html;
    const qs = '?' + parts.join('&');
    return html.replace(
      'new URLSearchParams(location.search)',
      `new URLSearchParams("${qs}")`
    );
  }

  // Tappa 6: apre il quadro giocabile vero sopra il palcoscenico
  enter() {
    if (this.playFrame) return;
    if (this.removeTimer) {
      clearTimeout(this.removeTimer);
      this.removeTimer = 0;
    }
    this.stopAuto();
    this.flow.stop();
    this.sound.silence();
    this.toggleGrid(false);

    const idx = this.getCur();
    const f = document.createElement('iframe');
    f.id = 'play-frame';
    f.title = this.titles[idx];
    f.allow = 'autoplay';
    f.srcdoc = this.patchPlaySrc(this.pages[idx]);
    document.body.insertBefore(f, this.backBtn);
    this.playFrame = f;

    this.nav.hidden = true;
    this.backBtn.hidden = false;

    f.onload = () => {
      if (this.playFrame !== f) return;
      requestAnimationFrame(() => {
        f.classList.add('on');
        try { f.focus(); } catch (_) {}
      });
    };
  }

  // Torna alla galleria delle isole liberando subito il contesto WebGL2 extra
  exit() {
    if (!this.playFrame) return;
    const f = this.playFrame;
    this.playFrame = null;
    f.classList.remove('on');
    this.backBtn.hidden = true;
    this.nav.hidden = false;

    const kill = () => {
      try {
        const w = f.contentWindow;
        if (w) {
          try { w.postMessage('bye', '*'); } catch (_) {}
          try { if (w.__s && w.__s.bye) w.__s.bye(); } catch (_) {}
        }
      } catch (_) {}
      f.remove();
    };

    if (this.reducedMotion) {
      kill();
    } else {
      this.removeTimer = setTimeout(() => {
        this.removeTimer = 0;
        kill();
      }, 460);
    }
  }

  goMenu() {
    this.stopAuto();
    this.flow.stop();
    this.sound.silence();
    if (this.playFrame) this.exit();
    if (this.isInParent) {
      parent.postMessage('home', '*');
    }
  }
}
