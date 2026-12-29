// ---------- atlante dei pennelli (identico a src/render.js) e palcoscenico WebGL2 ----------
function brushAtlas(){const W=256,H=64,L=24,d=new Uint8Array(W*H*4*L);let o=0;
  for(let l=0;l<L;l++){const dab=l>=12&&l<16,dry=l>=8&&l<12,tap=l>=16&&l<20,sol=l>=20,sd=l*17.3,hh=new Float32Array(W*H),al=new Float32Array(W*H),N=dab?13:dry?22:sol?24:19;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=(x+.5)/W,v=(y+.5)/H*2-1;const wob=.05*noise(u*3,sd)+.03*noise(u*9,sd+4),vv=v+(sol?wob*.3:wob);
      const br=noise((vv+.18*noise(vv*2.3,sd))*N*.5+sd,u*1.6,l)*.6+noise((vv+.12*noise(vv*3.1,sd+5))*N+sd*2,u*3.2,l)*.4;
      if(tap){const halfw=Math.pow(Math.sin(Math.PI*clamp((u-.03)/.94)),.62)*(1-.52*u)*1.04;const e=Math.min(sstep(.02,.07,u),1-sstep(.92,.98,u),sstep(0,.16,halfw-Math.abs(vv)));al[y*W+x]=e;hh[y*W+x]=clamp(.45+br*.35+.22*(1-Math.abs(vv)/(halfw+.01)))*e}
      else{const st=sol?.03+.03*vv*vv:.030+.09*vv*vv+.05*Math.abs(noise(vv*7,sd+1))+.03*Math.abs(noise(vv*20,sd+2)),en=sol?.04+.06*Math.abs(noise(vv*9,sd+7))+.04*vv*vv:(dab?.05:.06)+(dry?.42:.20)*Math.abs(noise(vv*9,sd+7))+.10*Math.abs(noise(vv*24,sd+8))+.10*vv*vv;
        let halfw=sol?.92:dab?Math.sqrt(Math.max(0,1-Math.pow(Math.abs(u*2-1),2.3)))*.95:Math.min(1,.55+Math.sqrt(u*4))*.9*(1-.30*Math.pow(u,3));
        let e=Math.min(sstep(0,.025,u-st),sstep(0,.03,1-en-u),sstep(0,.10,halfw-Math.abs(vv)));
        const dr=sol?.14*sstep(.65,1,u):(dry?1.15:.55)*sstep(dry?.25:.55,1,u)+(dry?.28:0);e*=sstep(-.12,.10,br+.62-dr*(dab?.3:1)-.12);
        const rim=sstep(.30,.02,halfw-Math.abs(vv))*.28+sstep(.10,.0,1-en-u)*.25;
        al[y*W+x]=e;hh[y*W+x]=clamp(.45+br*.42+rim+.08*noise(u*5,vv*3,l))*e}}
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const g=(a,b)=>hh[clamp(b,0,H-1)*W+clamp(a,0,W-1)];const gx=(g(x+2,y)-g(x-2,y))*1.1,gy=(g(x,y+1)-g(x,y-1))*1.5;
      d[o++]=g(x,y)*255;d[o++]=clamp(gx*.5+.5)*255;d[o++]=clamp(gy*.5+.5)*255;d[o++]=al[y*W+x]*255}}
  return{W,H,L,d}}

class Stage {
  constructor(cv, o = {}) {
    this.cv = cv;
    this.low = !!o.low;
    this.SH = this.low ? 2048 : 4096;
    this.stale = true;
    this.cur = null;
    this.islA = null;
    this.islB = null;
    this.bufCache = new Map();
    this.vaoCache = new Map();
    this.shadowDirty = true;

    const gl = this.gl = cv.getContext('webgl2', {
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('WebGL2 non disponibile');

    const prog = (vs, fs) => {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const h = gl.createShader(t);
        gl.shaderSource(h, s);
        gl.compileShader(h);
        if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) {
          throw new Error(gl.getShaderInfoLog(h) + '\n' + s.split('\n').slice(0, 6).join('\n'));
        }
        gl.attachShader(p, h);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(p));
      }
      const u = {};
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const a = gl.getActiveUniform(p, i).name;
        u[a.replace('[0]', '')] = gl.getUniformLocation(p, a);
      }
      return { p, u };
    };

    this.pi = prog(VS_ISOLA, FS_ISOLA);
    this.pp = prog(VS_PAPER_I, FS_PAPER_I);
    this.pc = prog(VS_CLOUD, FS_CLOUD);

    const a = o.atlas || brushAtlas();
    this.br = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.br);
    gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, a.W, a.H, a.L, 0, gl.RGBA, gl.UNSIGNED_BYTE, a.d);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    const T = gl.TEXTURE_2D_ARRAY;
    gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const ax = gl.getExtension('EXT_texture_filter_anisotropic');
    if (ax) gl.texParameterf(T, ax.TEXTURE_MAX_ANISOTROPY_EXT, 8);

    this.sh = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.sh);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, this.SH, this.SH);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
      [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ]) gl.texParameteri(gl.TEXTURE_2D, k, v);

    this.fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.sh, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    this.quadB = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadB);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    this.vq = gl.createVertexArray();
    gl.bindVertexArray(this.vq);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadB);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    this.initClouds();
  }

  initClouds() {
    const gl = this.gl;
    // 2 nuvole soffici fatte di pennellate tonde (layer 12..15 dell'atlante)
    const perCloud = 72;
    const total = perCloud * 2;
    const floats = 9; // off(3) + sz(2) + meta(4)
    const data = new Float32Array(total * floats);
    seed(4207);
    let o = 0;
    const lobes = [
      [-1.05, -0.08, 0.0, 0.72],
      [-0.45, 0.22, 0.12, 0.85],
      [0.15, 0.30, -0.08, 0.92],
      [0.75, 0.16, 0.08, 0.78],
      [1.22, -0.10, -0.04, 0.62],
    ];
    for (let cid = 0; cid < 2; cid++) {
      for (let i = 0; i < perCloud; i++) {
        const lb = lobes[i % lobes.length];
        const ang = rnd() * Math.PI * 2;
        const rad = Math.sqrt(rnd()) * lb[3];
        const ox = lb[0] + Math.cos(ang) * rad * 1.15;
        const oy = lb[1] + Math.sin(ang) * rad * 0.58 + (rnd() - 0.5) * 0.12;
        const oz = lb[2] + (rnd() - 0.5) * 0.65;
        const sx = 0.58 + rnd() * 0.52;
        const sy = 0.42 + rnd() * 0.36;
        const shade = clamp(0.45 + oy * 1.15 + (rnd() - 0.5) * 0.25, 0, 1);
        const br = 12 + ((rnd() * 4) | 0);
        const rot = (rnd() - 0.5) * 0.65;
        data[o++] = ox; data[o++] = oy; data[o++] = oz;
        data[o++] = sx; data[o++] = sy;
        data[o++] = shade; data[o++] = br; data[o++] = cid; data[o++] = rot;
      }
    }
    this.cloudCount = total;
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadB);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    const stride = floats * 4;
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 12);
    gl.vertexAttribDivisor(2, 1);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, stride, 20);
    gl.vertexAttribDivisor(3, 1);
    gl.bindVertexArray(null);
    this.cloudVao = v;
  }

  fit() {
    const w = innerWidth;
    const h = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = Math.max(1, Math.round(w * dpr));
    const H = Math.max(1, Math.round(h * dpr));
    if (this.cv.width !== W) this.cv.width = W;
    if (this.cv.height !== H) this.cv.height = H;
    this.stale = false;
  }

  getBuf(index, island) {
    let b = this.bufCache.get(index);
    if (!b) {
      const gl = this.gl;
      b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, island.data, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
      this.bufCache.set(index, b);
    }
    return b;
  }

  bindIslandAttribs(buf, baseLoc) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    const stride = FL * 4;
    const atF = (loc, n, off) => {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, n, gl.FLOAT, false, stride, off);
      gl.vertexAttribDivisor(loc, 1);
    };
    const atU = (loc, off) => {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribIPointer(loc, 4, gl.UNSIGNED_INT, stride, off);
      gl.vertexAttribDivisor(loc, 1);
    };
    atF(baseLoc + 0, 3, 0);   // aP
    atF(baseLoc + 1, 3, 12);  // aN
    atF(baseLoc + 2, 3, 24);  // aT
    atF(baseLoc + 3, 2, 36);  // aS
    atU(baseLoc + 4, 44);     // aU (L, C, R, K impacchettati)
    atF(baseLoc + 5, 4, 60);  // aX
  }

  getVao(idxA, islA, idxB, islB) {
    const key = `${idxA}:${idxB}`;
    let v = this.vaoCache.get(key);
    if (!v) {
      const gl = this.gl;
      const bufA = this.getBuf(idxA, islA);
      const bufB = this.getBuf(idxB, islB);
      v = gl.createVertexArray();
      gl.bindVertexArray(v);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quadB);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      this.bindIslandAttribs(bufA, 1);
      this.bindIslandAttribs(bufB, 7);
      gl.bindVertexArray(null);
      this.vaoCache.set(key, v);
    }
    return v;
  }

  setIsland(index, island) {
    this.islA = island;
    this.islB = island;
    this.cur = island;
    this.curVao = this.getVao(index, island, index, island);
    this.shadowDirty = true;
    const m = island.meta;
    const c = [0, 0.8, 0];
    this.LVP = M.mul(M.ortho(6.6, 5.2, 1, 26), M.look(V.add(c, V.mul(m.SUN, 13)), c, [0, 1, 0]));
    this.view({ mode: 0, prog: 0 });
  }

  setPair(idxA, islA, idxB, islB) {
    this.islA = islA;
    this.islB = islB;
    this.cur = islB;
    this.curVao = this.getVao(idxA, islA, idxB, islB);
    this.shadowDirty = true;
    const m = islB.meta;
    const c = [0, 0.8, 0];
    this.LVP = M.mul(M.ortho(6.6, 5.2, 1, 26), M.look(V.add(c, V.mul(m.SUN, 13)), c, [0, 1, 0]));
  }

  view(state = { mode: 0, prog: 0, top: 0 }) {
    if (!this.islA) return;
    const mA = this.islA.meta;
    const mB = (this.islB || this.islA).meta;
    const t = state.mode === 0 ? 0 : sstep(0, 1, state.prog || 0);
    const top = clamp(state.top || 0, 0, 1);
    let eye = V.mix(mA.EYE, mB.EYE, t);
    let aim = V.mix(mA.AIM, mB.AIM, t);
    const fA = mA.FRAME || [1.24, 0.075];
    const fB = mB.FRAME || [1.24, 0.075];
    const FR0 = lerp(fA[0], fB[0], t);
    const FR1 = lerp(fA[1], fB[1], t);
    const asp = innerWidth / Math.max(1, innerHeight);
    let z = asp < 1 ? 1.04 : Math.min(FR0, 1 + (asp - 1) * 0.9);
    // Nella stampa dalle nuvole allontana leggermente la camera per mostrare le nuvole in alto
    if (state.mode === 1) {
      z *= 1.0 - 0.17 * Math.sin((state.prog || 0) * Math.PI);
    } else if (state.mode === 2) {
      z *= 1.0 - 0.08 * Math.sin((state.prog || 0) * Math.PI);
    }
    let lift = FR1 * z * Math.min(1, asp);
    if (top > 0.001) {
      const topEye = [aim[0], 21.5, aim[2] + 0.85];
      const topAim = [aim[0], 0.15, aim[2]];
      eye = V.mix(eye, topEye, top);
      aim = V.mix(aim, topAim, top);
      z = lerp(z, z * 1.08, top);
      lift = lerp(lift, 0, top);
    }
    const h0 = Math.tan((16 * Math.PI) / 180) / z;
    const h = asp < 1 ? h0 / asp : h0;
    this.curEye = eye;
    this.VP = M.mul(M.persp(2 * Math.atan(h), asp, 5, 40), M.look(eye, aim, [0, 1, 0]));
    for (let c = 0; c < 4; c++) {
      this.VP[1 + 4 * c] -= lift * this.VP[3 + 4 * c];
    }
  }

  setMetaUniforms(suffix, island) {
    const gl = this.gl;
    const u = this.pi.u;
    const m = island.meta;
    gl.uniform3fv(u['uSun' + suffix], m.SUN);
    gl.uniform3fv(u['uEye' + suffix], m.EYE);
    gl.uniform1f(u['uScale' + suffix], island.strokeScale);
    const G = m.glow;
    gl.uniform4f(u['uGlow' + suffix], G ? G[0] : 0, G ? G[1] : 0, G ? G[2] : 0, G ? G[3] : 0);
    const D = m.door;
    gl.uniform4f(u['uDoor' + suffix], D ? D[0] : 0, D ? D[1] : 0, D ? D[2] : 0, D ? D[3] : 0);
    const H = m.shut;
    gl.uniform4f(u['uShut' + suffix], H ? H[0] : 0, H ? H[1] : 0, H ? H[2] : 0, H ? H[3] : 0);
  }

  draw(state = { mode: 0, prog: 0, dir: 1, time: 0, cloud1: [0, 0, 0, 0], cloud2: [0, 0, 0, 0] }) {
    if (this.stale) this.fit();
    this.view(state);
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.cv.width, this.cv.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.depthMask(false);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.pp.p);
    gl.uniform2f(this.pp.u.uRes, this.cv.width, this.cv.height);
    gl.bindVertexArray(this.vq);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.depthMask(true);

    if (!this.islA || !this.curVao) return;
    const islB = this.islB || this.islA;
    const mode = state.mode || 0;
    const prog = state.prog || 0;
    const cl1 = state.cloud1 || [0, 0, 0, 0];
    const cl2 = state.cloud2 || [0, 0, 0, 0];

    const u = this.pi.u;
    gl.useProgram(this.pi.p);
    gl.uniformMatrix4fv(u.uVP, false, this.VP);
    gl.uniformMatrix4fv(u.uLVP, false, this.LVP);
    gl.uniform1i(u.uMode, mode);
    gl.uniform1f(u.uProg, prog);
    gl.uniform1f(u.uDir, state.dir || 1);
    gl.uniform1f(u.uTime, state.time || 0);
    gl.uniform1i(u.uOctaves, this.low ? 1 : 2);
    gl.uniform4f(u.uCloud1, cl1[0], cl1[1], cl1[2], cl1[3]);
    gl.uniform4f(u.uCloud2, cl2[0], cl2[1], cl2[2], cl2[3]);
    gl.uniform1i(u.uBr, 2);
    gl.uniform1i(u.uShadow, 1);
    this.setMetaUniforms('A', this.islA);
    this.setMetaUniforms('B', islB);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.br);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);

    if (this.shadowDirty) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
      gl.viewport(0, 0, this.SH, this.SH);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform1i(u.uPass, 1);
      gl.bindVertexArray(this.curVao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, islB.n);
      this.shadowDirty = false;
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.sh);
    gl.viewport(0, 0, this.cv.width, this.cv.height);
    gl.uniform1i(u.uPass, 0);
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.bindVertexArray(this.curVao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.islA.n);
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);

    // Nuvole-testina soffici in alto durante la stampa dalle nuvole
    if (mode === 1 && (cl1[3] > 0.01 || cl2[3] > 0.01)) {
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(this.pc.p);
      gl.uniformMatrix4fv(this.pc.u.uVP, false, this.VP);
      gl.uniform3fv(this.pc.u.uEye, this.curEye || islB.meta.EYE);
      gl.uniform4f(this.pc.u.uCloud1, cl1[0], cl1[1], cl1[2], cl1[3]);
      gl.uniform4f(this.pc.u.uCloud2, cl2[0], cl2[1], cl2[2], cl2[3]);
      gl.uniform1i(this.pc.u.uBr, 2);
      gl.bindVertexArray(this.cloudVao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.cloudCount);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.enable(gl.DEPTH_TEST);
    }

    gl.bindVertexArray(null);
    gl.activeTexture(gl.TEXTURE0);
  }
}
