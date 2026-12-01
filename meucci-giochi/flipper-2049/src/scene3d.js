import * as THREE from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
import { EffectComposer } from '../vendor/EffectComposer.js';
import { RenderPass } from '../vendor/RenderPass.js';
import { UnrealBloomPass } from '../vendor/UnrealBloomPass.js';
import { OutputPass } from '../vendor/OutputPass.js';
import { RectAreaLightUniformsLib } from '../vendor/RectAreaLightUniformsLib.js';

const MAX_BALLS = 3;

function modeLevel(mode, t) {
  if (mode === 'on') return 1.25;
  if (mode === 'slow') return 0.35 + 0.95 * (0.5 + 0.5 * Math.sin(t * 5.6));
  if (mode === 'blink') return Math.sin(t * 18) > 0 ? 1.65 : 0.16;
  if (mode === 'fast') return Math.sin(t * 42) > 0 ? 2.15 : 0.22;
  return 0.08;
}

export class Scene2049 {
  constructor(canvas, layout) {
    this.canvas = canvas;
    this.layout = layout;
    this.onReadyChange = null;

    this.readyFlags = {
      backdrop: false,
      playfield: false,
      cabinet: false,
      hardware: false,
      toys: false,
    };

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    RectAreaLightUniformsLib.init();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x06080c);
    this.scene.fog = new THREE.FogExp2(0x06080c, 0.045);

    this.cameraMode = 'play';
    this.camBasePos = new THREE.Vector3(0.0, 1.06, 1.06);
    this.camBaseTarget = new THREE.Vector3(0.0, 0.01, 0.01);
    this.camCurPos = this.camBasePos.clone();
    this.camCurTarget = this.camBaseTarget.clone();
    this.camTargetFov = 40;
    this.camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.08, 40);
    this.camParallax = { x: 0, z: 0 };
    this.recoil = { x: 0, y: 0, z: 0 };
    this.recoilVel = { x: 0, y: 0, z: 0 };

    this.voltageSag = 0;
    this.lightShow = null;
    this.flashers = [];
    this.rainDrops = [];
    this.trailHistory = [[], [], []];

    this.ballMeshes = [];
    this.trailMeshes = [];
    this.bumperMeshes = new Map();
    this.bumperPulses = new Map();
    this.flipperMeshes = new Map();
    this.dropMeshes = new Map();
    this.insertHalos = new Map();
    this.spinnerMesh = null;
    this.plungerMesh = null;
    this.backdropMesh = null;
    this.dmdCtx = null;
    this.dmdTex = null;
    this.dmdLastSig = '';

    this._setupLights();
    this._buildBackdropAndFloor();
    this._buildPlayfieldAndGlass();
    this._buildBallsAndTrails();
    this._buildInsertHalos();
    this._buildFlasherPool();
    this._buildRainParticles();
    this._buildDMD();
    this._setupPostProcessing();
    this._loadModels();
    this.resize();
  }

  get isReady() {
    return Object.values(this.readyFlags).every(Boolean);
  }

  _markReady(key) {
    this.readyFlags[key] = true;
    this.onReadyChange?.();
  }

  _setupLights() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();
    new THREE.TextureLoader().load(
      './assets/env_2049.webp?v=1',
      tex => {
        tex.mapping = THREE.EquirectangularReflectionMapping;
        tex.colorSpace = THREE.SRGBColorSpace;
        const rt = pmrem.fromEquirectangular(tex);
        this.scene.environment = rt.texture;
        this.scene.environmentIntensity = 0.65;
        tex.dispose();
        pmrem.dispose();
      },
      undefined,
      () => {
        const re = new RoomEnvironment();
        this.scene.environment = pmrem.fromScene(re, 0.04).texture;
        this.scene.environmentIntensity = 0.24;
        re.dispose();
        pmrem.dispose();
      },
    );

    // Luce ambiente volutamente bassa: comandano neon, flasher e inserti
    this.hemi = new THREE.HemisphereLight(0x7c94b0, 0x18100c, 0.18);
    this.scene.add(this.hemi);

    this.keyLight = new THREE.DirectionalLight(0xffe6cc, 0.46);
    this.keyLight.position.set(0.55, 1.9, 1.15);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.bias = -0.0015;
    this.keyLight.shadow.normalBias = 0.015;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 0.4;
    this.keyLight.shadow.camera.far = 4.5;
    this.keyLight.shadow.camera.left = -0.5;
    this.keyLight.shadow.camera.right = 0.5;
    this.keyLight.shadow.camera.top = 0.85;
    this.keyLight.shadow.camera.bottom = -0.85;
    this.scene.add(this.keyLight);

    // 4 RectAreaLight reali per riflessi lineari su clearcoat, cromo e pallina
    this.neonAmber = new THREE.RectAreaLight(0xff8c32, 4.4, 0.72, 0.025);
    this.neonAmber.position.set(-0.254, 0.068, 0.06);
    this.neonAmber.lookAt(0.0, 0.0, 0.06);
    this.scene.add(this.neonAmber);

    this.neonCyan = new THREE.RectAreaLight(0x28d8ff, 4.4, 0.72, 0.025);
    this.neonCyan.position.set(0.210, 0.068, 0.06);
    this.neonCyan.lookAt(0.0, 0.0, 0.06);
    this.scene.add(this.neonCyan);

    this.neonTop = new THREE.RectAreaLight(0xffb454, 2.8, 0.54, 0.14);
    this.neonTop.position.set(0.0, 0.40, -0.52);
    this.neonTop.lookAt(0.0, 0.0, -0.08);
    this.scene.add(this.neonTop);

    this.neonMagenta = new THREE.RectAreaLight(0xff3fa4, 4.8, 0.30, 0.07);
    this.neonMagenta.position.set(-0.02, 0.12, 0.34);
    this.neonMagenta.lookAt(-0.02, 0.0, 0.08);
    this.scene.add(this.neonMagenta);

    // Luce calda mirata su coin door & frontale mobile
    this.frontFill = new THREE.SpotLight(0xffd7a8, 1.65, 3.4, 0.65, 0.72, 1.0);
    this.frontFill.position.set(-0.22, 0.25, 1.48);
    this.frontFill.target.position.set(0.0, -0.22, 0.56);
    this.scene.add(this.frontFill);
    this.scene.add(this.frontFill.target);
  }

  _buildBackdropAndFloor() {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(
      './assets/backdrop_2049.webp?v=1',
      () => this._markReady('backdrop'),
      undefined,
      () => this._markReady('backdrop'),
    );
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      color: 0xffffff,
      fog: false,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.backdropMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    this.backdropMesh.renderOrder = -20;
    this.scene.add(this.backdropMesh);

    // Ombra morbida sotto il mobile e le gambe
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(2, 3, 5, 0.88)');
    g.addColorStop(0.55, 'rgba(2, 3, 5, 0.42)');
    g.addColorStop(1, 'rgba(2, 3, 5, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const shTex = new THREE.CanvasTexture(c);
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 1.55),
      new THREE.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.82, depthWrite: false }),
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(0, -0.82, 0.0);
    this.scene.add(sh);
  }

  _buildPlayfieldAndGlass() {
    let pending = 3;
    const onPart = () => {
      pending -= 1;
      if (pending <= 0) this._markReady('playfield');
    };
    const loader = new THREE.TextureLoader();
    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    const albedo = loader.load('./assets/playfield_2049_albedo.webp?v=1', onPart, undefined, onPart);
    albedo.colorSpace = THREE.SRGBColorSpace;
    albedo.anisotropy = maxAniso;

    const normal = loader.load('./assets/playfield_2049_normal.webp?v=1', onPart, undefined, onPart);
    normal.anisotropy = maxAniso;

    const rough = loader.load('./assets/playfield_2049_roughness.webp?v=1');
    rough.anisotropy = maxAniso;

    const emissive = loader.load('./assets/playfield_2049_emissive.webp?v=1', onPart, undefined, onPart);
    emissive.colorSpace = THREE.SRGBColorSpace;
    emissive.anisotropy = maxAniso;

    this.pfMat = new THREE.MeshPhysicalMaterial({
      map: albedo,
      normalMap: normal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: rough,
      roughness: 1.0,
      metalness: 0.08,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: emissive,
      emissiveIntensity: 0.92,
      clearcoat: 0.96,
      clearcoatRoughness: 0.05,
      clearcoatNormalMap: normal,
      clearcoatNormalScale: new THREE.Vector2(0.16, 0.16),
      envMapIntensity: 0.58,
    });

    const pf = new THREE.Mesh(
      new THREE.PlaneGeometry(this.layout.table.width, this.layout.table.length),
      this.pfMat,
    );
    pf.rotation.x = -Math.PI / 2;
    pf.receiveShadow = true;
    this.scene.add(pf);

    // Vetro protettivo ottico inclinato con leggero riflesso diagonale
    const gc = document.createElement('canvas');
    gc.width = 256;
    gc.height = 256;
    const gctx = gc.getContext('2d');
    gctx.fillStyle = 'rgba(0,0,0,0)';
    gctx.fillRect(0, 0, 256, 256);
    const gg = gctx.createLinearGradient(0, 20, 256, 236);
    gg.addColorStop(0.0, 'rgba(255,255,255,0)');
    gg.addColorStop(0.42, 'rgba(255,255,255,0)');
    gg.addColorStop(0.50, 'rgba(180,232,255,0.065)');
    gg.addColorStop(0.56, 'rgba(255,212,165,0.035)');
    gg.addColorStop(0.64, 'rgba(255,255,255,0)');
    gg.addColorStop(1.0, 'rgba(255,255,255,0)');
    gctx.fillStyle = gg;
    gctx.fillRect(0, 0, 256, 256);
    const glassTex = new THREE.CanvasTexture(gc);
    glassTex.colorSpace = THREE.SRGBColorSpace;
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(this.layout.table.width - 0.008, this.layout.table.length - 0.02),
      new THREE.MeshBasicMaterial({
        map: glassTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    glass.rotation.x = -Math.PI / 2;
    glass.position.y = 0.076;
    glass.renderOrder = 8;
    this.scene.add(glass);
  }

  _buildBallsAndTrails() {
    const r = this.layout.table.ballRadius;
    const ballGeo = new THREE.SphereGeometry(r, 28, 22);
    const ballMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f8ff,
      metalness: 0.98,
      roughness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.35,
    });

    const trailGeo = new THREE.SphereGeometry(r * 0.65, 12, 10);
    for (let i = 0; i < MAX_BALLS; i++) {
      const m = new THREE.Mesh(ballGeo, ballMat);
      m.castShadow = true;
      m.visible = false;
      this.scene.add(m);
      this.ballMeshes.push(m);

      const segs = [];
      for (let s = 0; s < 7; s++) {
        const tm = new THREE.Mesh(
          trailGeo,
          new THREE.MeshBasicMaterial({
            color: i === 0 ? 0xff9f44 : 0x28d8ff,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        );
        tm.visible = false;
        this.scene.add(tm);
        segs.push(tm);
      }
      this.trailMeshes.push(segs);
    }
  }

  _buildInsertHalos() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0.0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.42)');
    g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const haloTex = new THREE.CanvasTexture(c);
    haloTex.colorSpace = THREE.SRGBColorSpace;

    for (const ins of this.layout.inserts) {
      const sz = ins.kind === 'emblem' ? 0.095 : ins.kind === 'chevron' ? 0.052 : 0.038;
      const mat = new THREE.MeshBasicMaterial({
        map: haloTex,
        color: new THREE.Color(ins.color),
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(ins.x, 0.0016, ins.z);
      mesh.renderOrder = 3;
      this.scene.add(mesh);
      this.insertHalos.set(ins.id, mesh);
    }
  }

  _buildFlasherPool() {
    for (let i = 0; i < 4; i++) {
      const pl = new THREE.PointLight(0xffffff, 0, 0.42, 1.4);
      pl.position.set(0, 0.06, 0);
      this.scene.add(pl);
      this.flashers.push({ light: pl, life: 0, maxLife: 0.22, peak: 1.0 });
    }
  }

  _buildRainParticles() {
    // Pioggia mantenuta sulle vetrate di backdrop_2049.webp per evitare barrette sospese davanti al mobile
  }

  _buildDMD() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 220;
    this.dmdCtx = c.getContext('2d');
    this.dmdTex = new THREE.CanvasTexture(c);
    this.dmdTex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({
      map: this.dmdTex,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.230, 0.090), mat);
    mesh.position.set(0.0, 0.175, -0.557);
    this.scene.add(mesh);
    this.updateDMD(0, 'NEON 2049', 'BASELINE // SECTOR 7', 1, 1);
  }

  updateDMD(score, title, sub, mult, ballNum) {
    if (!this.dmdCtx || !this.dmdTex) return;
    const sig = `${score}|${title}|${sub}|${mult}|${ballNum}`;
    if (sig === this.dmdLastSig) return;
    this.dmdLastSig = sig;
    const ctx = this.dmdCtx;
    ctx.fillStyle = '#07090d';
    ctx.fillRect(0, 0, 512, 220);

    // Sottile griglia scanline da terminale
    ctx.strokeStyle = 'rgba(40, 216, 255, 0.09)';
    ctx.lineWidth = 1;
    for (let y = 0; y < 220; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
    ctx.strokeStyle = '#c48f3e';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 504, 212);

    ctx.fillStyle = '#ffaa44';
    ctx.font = '700 62px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(score || 0).padStart(6, '0'), 256, 84);

    ctx.fillStyle = '#4de2ff';
    ctx.font = '700 22px "Orbitron", "Segoe UI", sans-serif';
    ctx.fillText(String(title || 'NEON 2049').slice(0, 28), 256, 134);

    ctx.fillStyle = 'rgba(235, 220, 195, 0.85)';
    ctx.font = '600 18px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(`BALL ${ballNum}  ·  ${mult}X  ·  ${String(sub || '').slice(0, 22)}`, 256, 180);

    this.dmdTex.needsUpdate = true;
  }

  _setupPostProcessing() {
    try {
      const w = this.canvas.clientWidth || window.innerWidth || 1280;
      const h = this.canvas.clientHeight || window.innerHeight || 720;
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      // Bloom HDR selettivo: fioriscono solo i neon e gli inserti ad alta emissione
      this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.28, 0.34, 1.12);
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());
    } catch {
      this.composer = null;
      this.bloomPass = null;
    }
  }

  _loadModels() {
    const loader = new GLTFLoader();

    loader.load(
      './assets/cabinet_2049.glb?v=1',
      gltf => {
        gltf.scene.traverse(o => {
          if (o.isMesh) {
            o.receiveShadow = true;
            o.castShadow = true;
            if (o.name === 'Backbox_Marquee_Face' && o.material) {
              o.material.emissiveIntensity = 1.65;
            }
          }
        });
        this.scene.add(gltf.scene);
        this._markReady('cabinet');
      },
      undefined,
      () => this._markReady('cabinet'),
    );

    loader.load(
      './assets/table_hardware_2049.glb?v=1',
      gltf => {
        gltf.scene.traverse(o => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
          }
        });
        this.scene.add(gltf.scene);
        this._markReady('hardware');
      },
      undefined,
      () => this._markReady('hardware'),
    );

    loader.load(
      './assets/dynamic_toys_2049.glb?v=1',
      gltf => {
        const byName = new Map();
        gltf.scene.traverse(o => {
          if (o.name) byName.set(o.name, o);
        });

        const prep = root => {
          root.traverse(c => {
            if (c.isMesh) {
              c.castShadow = true;
              c.receiveShadow = true;
            }
          });
        };

        // 3 Bumper Voight-Kampff
        const bNames = ['Toy_Bumper_Amber', 'Toy_Bumper_Cyan', 'Toy_Bumper_Magenta'];
        this.layout.bumpers.forEach((bm, idx) => {
          const tpl = byName.get(bNames[idx % bNames.length]);
          if (tpl) {
            const inst = tpl.clone();
            inst.position.set(bm.x, 0.0, bm.z);
            prep(inst);
            this.scene.add(inst);
            this.bumperMeshes.set(bm.id, inst);
            this.bumperPulses.set(bm.id, 0);
          }
        });

        // 2 Flipper
        for (const fl of this.layout.flippers) {
          const tpl = byName.get(fl.id === 'left' ? 'Toy_Flipper_L' : 'Toy_Flipper_R');
          if (tpl) {
            const inst = tpl.clone();
            inst.position.set(fl.pivotX, 0.0, fl.pivotZ);
            prep(inst);
            this.scene.add(inst);
            this.flipperMeshes.set(fl.id, inst);
          }
        }

        // 4 Drop Target BASELINE
        const dtTpl = byName.get('Toy_DropTarget');
        if (dtTpl) {
          for (const dt of this.layout.dropTargets) {
            const inst = dtTpl.clone();
            inst.position.set(dt.x, 0.0, dt.z);
            inst.rotation.y = Math.atan2(dt.nx, dt.nz);
            prep(inst);
            this.scene.add(inst);
            this.dropMeshes.set(dt.id, inst);
          }
        }

        // Spinner Blade
        const spTpl = byName.get('Toy_SpinnerBlade');
        if (spTpl) {
          const inst = spTpl.clone();
          inst.position.set(this.layout.spinner.x, 0.0, this.layout.spinner.z);
          prep(inst);
          this.scene.add(inst);
          this.spinnerMesh = inst;
        }

        // Plunger
        const plTpl = byName.get('Toy_Plunger');
        if (plTpl) {
          const inst = plTpl.clone();
          inst.position.set(this.layout.plunger.x, 0.0, this.layout.plunger.restZ);
          prep(inst);
          this.scene.add(inst);
          this.plungerMesh = inst;
        }

        this._markReady('toys');
      },
      undefined,
      () => this._markReady('toys'),
    );
  }

  triggerFlasher(x, z, colorHex, strength = 1.0) {
    this.voltageSag = Math.min(0.42, this.voltageSag + 0.14 * strength);
    let slot = this.flashers.find(f => f.life <= 0);
    if (!slot) slot = this.flashers[0];
    slot.light.color.set(colorHex);
    slot.light.position.set(x, 0.065, z);
    slot.peak = 1.45 * strength;
    slot.life = slot.maxLife;
  }

  triggerBumperPulse(id) {
    this.bumperPulses.set(id, 1.0);
  }

  triggerRecoil(ix, iy, iz) {
    this.recoilVel.x += ix;
    this.recoilVel.y += iy;
    this.recoilVel.z += iz;
  }

  triggerLightShow(name, dur = 1.2) {
    this.lightShow = { name, t: 0, dur };
  }

  setCameraMode(mode, instant = false) {
    if (mode === 'play' || mode === 'cabinet' || mode === 'show') {
      this.cameraMode = mode;
      this.applyCameraPreset(instant);
    }
  }

  cycleCameraMode() {
    const order = ['play', 'cabinet', 'show'];
    const labels = { play: 'Gioco', cabinet: 'Intero', show: '3/4' };
    const next = order[(order.indexOf(this.cameraMode) + 1) % order.length];
    this.setCameraMode(next, false);
    return labels[next];
  }

  applyCameraPreset(instant = false) {
    const aspect = this.camera.aspect || 1.6;
    const mobile = aspect < 0.85;
    if (this.cameraMode === 'cabinet') {
      if (mobile) {
        this.camTargetFov = THREE.MathUtils.clamp(47 + (0.85 - aspect) * 26, 47, 58);
        this.camBasePos.set(0.0, 1.52, 1.56);
        this.camBaseTarget.set(0.0, 0.03, -0.05);
      } else {
        this.camTargetFov = 44;
        this.camBasePos.set(0.0, 1.54, 1.62);
        this.camBaseTarget.set(0.0, 0.02, -0.05);
      }
    } else if (this.cameraMode === 'show') {
      if (mobile) {
        this.camTargetFov = THREE.MathUtils.clamp(49 + (0.85 - aspect) * 26, 49, 60);
        this.camBasePos.set(0.18, 1.56, 1.62);
        this.camBaseTarget.set(0.0, 0.02, -0.05);
      } else {
        this.camTargetFov = 44;
        this.camBasePos.set(0.26, 1.58, 1.68);
        this.camBaseTarget.set(0.0, 0.00, -0.05);
      }
    } else {
      // Visuale predefinita 'play': dritta in asse e ravvicinata sul piano di gioco
      if (mobile) {
        this.camTargetFov = THREE.MathUtils.clamp(50 + (0.85 - aspect) * 28, 50, 62);
        this.camBasePos.set(0.0, 1.26, 1.24);
        this.camBaseTarget.set(0.0, 0.02, 0.00);
      } else {
        this.camTargetFov = 40;
        this.camBasePos.set(0.0, 1.06, 1.06);
        this.camBaseTarget.set(0.0, 0.01, 0.01);
      }
    }
    if (instant) {
      this.camCurPos.copy(this.camBasePos);
      this.camCurTarget.copy(this.camBaseTarget);
      this.camera.fov = this.camTargetFov;
      this.camera.updateProjectionMatrix();
    }
  }

  setQaCamera(mode) {
    if (mode === 'closeup') {
      this.camBasePos.set(0.0, 0.88, 0.94);
      this.camBaseTarget.set(-0.01, 0.02, -0.08);
      this.camTargetFov = 40;
      this.camCurPos.copy(this.camBasePos);
      this.camCurTarget.copy(this.camBaseTarget);
      this.camera.fov = 40;
      this.camera.updateProjectionMatrix();
    } else {
      if (mode === 'play' || mode === 'cabinet' || mode === 'show') {
        this.cameraMode = mode;
      }
      this.applyCameraPreset(true);
    }
  }

  update(dt, tSec, phys, lightsMap) {
    // Aggiorna palle + rotazione quaternion + scia
    for (let i = 0; i < MAX_BALLS; i++) {
      const m = this.ballMeshes[i];
      const b = phys.balls[i];
      if (!b) {
        m.visible = false;
        this.trailHistory[i].length = 0;
        for (const tm of this.trailMeshes[i]) tm.visible = false;
        continue;
      }
      m.visible = true;
      m.position.set(b.x, b.y, b.z);
      m.quaternion.set(b.quat[0], b.quat[1], b.quat[2], b.quat[3]);

      const spd = Math.hypot(b.vx, b.vz);
      const hist = this.trailHistory[i];
      hist.unshift({ x: b.x, y: b.y, z: b.z });
      if (hist.length > 7) hist.pop();
      const showTrail = spd > 1.25 || b.onRamp;
      for (let s = 0; s < this.trailMeshes[i].length; s++) {
        const tm = this.trailMeshes[i][s];
        const hp = hist[s + 1];
        if (!showTrail || !hp) {
          tm.visible = false;
        } else {
          tm.visible = true;
          tm.position.set(hp.x, hp.y, hp.z);
          const fade = 1 - s / 7;
          tm.scale.setScalar(0.72 * fade);
          tm.material.opacity = 0.24 * fade;
        }
      }
    }

    // Flippers
    for (const fl of phys.flippers) {
      const mesh = this.flipperMeshes.get(fl.id);
      if (mesh) mesh.rotation.y = -fl.angle;
    }

    // Drop targets
    for (const dtObj of phys.dropTargets) {
      const mesh = this.dropMeshes.get(dtObj.id);
      if (mesh) {
        const targetY = dtObj.up ? 0.0 : -0.024;
        mesh.position.y += (targetY - mesh.position.y) * Math.min(1, dt * 22);
      }
    }

    // Spinner & Plunger
    if (this.spinnerMesh) {
      this.spinnerMesh.rotation.x = phys.spinnerAngle;
    }
    if (this.plungerMesh) {
      this.plungerMesh.position.z = this.layout.plunger.restZ + phys.plungerPull * this.layout.plunger.maxPull;
    }

    // Bumper pulse
    for (const [id, mesh] of this.bumperMeshes.entries()) {
      let pulse = this.bumperPulses.get(id) || 0;
      if (pulse > 0) {
        pulse = Math.max(0, pulse - dt * 6.5);
        this.bumperPulses.set(id, pulse);
      }
      const s = 1 + pulse * 0.16;
      mesh.scale.set(s, 1 + pulse * 0.10, s);
    }

    // Insert halos & light show
    if (this.lightShow) {
      this.lightShow.t += dt;
      if (this.lightShow.t >= this.lightShow.dur) this.lightShow = null;
    }
    for (const [id, halo] of this.insertHalos.entries()) {
      const mode = lightsMap?.[id] || 'off';
      let level = modeLevel(mode, tSec);
      if (this.lightShow) {
        level = Math.max(level, 0.8 + 0.9 * (0.5 + 0.5 * Math.sin(this.lightShow.t * 28 + halo.position.z * 9)));
      }
      halo.material.opacity = Math.min(0.88, 0.08 + level * 0.32);
      const sc = 0.92 + level * 0.14;
      halo.scale.setScalar(sc);
    }

    // Flasher decay & Voltage Sag (calo di tensione GI sui colpi)
    if (this.voltageSag > 0) {
      this.voltageSag = Math.max(0, this.voltageSag - dt * 2.6);
    }
    const giScale = 1 - this.voltageSag;
    this.hemi.intensity = 0.18 * giScale;
    this.keyLight.intensity = 0.46 * giScale;
    this.neonAmber.intensity = 4.4 * (0.78 + 0.22 * giScale);
    this.neonCyan.intensity = 4.4 * (0.78 + 0.22 * giScale);

    for (const f of this.flashers) {
      if (f.life > 0) {
        f.life = Math.max(0, f.life - dt);
        const k = f.life / f.maxLife;
        f.light.intensity = f.peak * k * k;
      } else {
        f.light.intensity = 0;
      }
    }

    // Pioggia neon esterna ai lati del mobile
    for (const rd of this.rainDrops) {
      rd.mesh.position.y -= rd.speed * dt;
      if (rd.mesh.position.y < -0.75) rd.mesh.position.y = 1.15;
    }

    // Parallasse morbido sulla palla + rinculo elastico camera
    const focus = phys.balls[0];
    const targetPx = focus ? THREE.MathUtils.clamp(focus.x * 0.085, -0.028, 0.028) : 0;
    const targetPz = focus ? THREE.MathUtils.clamp(focus.z * 0.045, -0.025, 0.025) : 0;
    this.camParallax.x += (targetPx - this.camParallax.x) * Math.min(1, dt * 4.5);
    this.camParallax.z += (targetPz - this.camParallax.z) * Math.min(1, dt * 4.5);

    const kSpring = 155;
    const cDamp = 16;
    for (const ax of ['x', 'y', 'z']) {
      const a = -kSpring * this.recoil[ax] - cDamp * this.recoilVel[ax];
      this.recoilVel[ax] += a * dt;
      this.recoil[ax] += this.recoilVel[ax] * dt;
    }

    const camLerp = Math.min(1, dt * 8.0);
    this.camCurPos.lerp(this.camBasePos, camLerp);
    this.camCurTarget.lerp(this.camBaseTarget, camLerp);
    if (Math.abs(this.camera.fov - this.camTargetFov) > 0.02) {
      this.camera.fov += (this.camTargetFov - this.camera.fov) * camLerp;
      this.camera.updateProjectionMatrix();
    }

    this.camera.position.set(
      this.camCurPos.x + this.camParallax.x + this.recoil.x + phys.tiltX * 0.28,
      this.camCurPos.y + this.recoil.y,
      this.camCurPos.z + this.camParallax.z + this.recoil.z + phys.tiltZ * 0.22,
    );
    this.camera.lookAt(
      this.camCurTarget.x + this.camParallax.x * 0.35 + phys.tiltX * 0.14,
      this.camCurTarget.y,
      this.camCurTarget.z + this.camParallax.z * 0.35 + phys.tiltZ * 0.12,
    );

    // Mantieni lo sfondo sempre perpendicolare davanti alla camera dietro il mobile
    if (this.backdropMesh) {
      const dir = new THREE.Vector3();
      this.camera.getWorldDirection(dir);
      const dist = 6.5;
      this.backdropMesh.position.copy(this.camera.position).addScaledVector(dir, dist);
      this.backdropMesh.lookAt(this.camera.position);
      const hVis = 2 * dist * Math.tan((this.camera.fov * Math.PI) / 360);
      const wVis = hVis * this.camera.aspect;
      const imgAspect = 16 / 9;
      let sx = wVis * 1.04;
      let sy = hVis * 1.04;
      if (wVis / hVis < imgAspect) {
        sx = sy * imgAspect;
      } else {
        sy = sx / imgAspect;
      }
      this.backdropMesh.scale.set(sx, sy, 1);
    }

    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  resize() {
    const rect = this.canvas.parentElement?.getBoundingClientRect() || { width: window.innerWidth, height: window.innerHeight };
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(320, Math.floor(rect.height));
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.applyCameraPreset(true);
    this.renderer.setSize(w, h, false);
    if (this.composer) this.composer.setSize(w, h);
    if (this.bloomPass) this.bloomPass.setSize(w, h);
  }
}
