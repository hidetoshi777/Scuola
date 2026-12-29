// ---------- lettura delle pennellate da iframe nascosti e campionamento a N fisso ----------
const FL = 24;

function patchSrcdoc(html, opts) {
  const qs = opts && opts.low ? '?fast&mute&low' : '?fast&mute';
  return html.replace(
    'new URLSearchParams(location.search)',
    `new URLSearchParams("${qs}")`
  );
}

function waitFrames(win, count) {
  return new Promise((resolve) => {
    let left = count;
    const tick = () => {
      if (--left <= 0) resolve();
      else win.requestAnimationFrame(tick);
    };
    win.requestAnimationFrame(tick);
  });
}

function waitReady(win, timeoutMs) {
  return new Promise((resolve, reject) => {
    const start = performance.now();
    const check = () => {
      try {
        const s = win.__s;
        if (
          s &&
          s.ready &&
          s.P &&
          s.P.chunks &&
          s.P.chunks.length > 0 &&
          s.P.chunks.every((c) => c.born >= 1)
        ) {
          resolve();
          return;
        }
      } catch (e) {
        reject(e);
        return;
      }
      if (performance.now() - start > timeoutMs) {
        reject(new Error('Timeout attesa quadro in iframe nascosto'));
        return;
      }
      setTimeout(check, 35);
    };
    check();
  });
}

async function readPainting(html, opts = {}) {
  const t0 = performance.now();
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.tabIndex = -1;
  iframe.style.cssText =
    'position:fixed;left:-9999px;top:0;width:64px;height:64px;border:0;opacity:0;pointer-events:none;';
  iframe.srcdoc = patchSrcdoc(html, opts);
  document.body.appendChild(iframe);

  const cleanup = () => {
    try {
      const w = iframe.contentWindow;
      if (w) {
        try { w.postMessage('bye', '*'); } catch (_) {}
        try { if (w.__s && w.__s.bye) w.__s.bye(); } catch (_) {}
      }
    } catch (_) {}
    iframe.remove();
  };

  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Timeout load iframe')), 15000);
      iframe.onload = () => { clearTimeout(timer); resolve(); };
      iframe.onerror = (e) => { clearTimeout(timer); reject(e); };
    });

    const w = iframe.contentWindow;
    if (!w) throw new Error('iframe.contentWindow non disponibile');

    await waitReady(w, 25000);
    await waitFrames(w, 2);

    const s = w.__s;
    const P = s.P;
    const gl = P.gl;

    const meta = w.eval(
      '({SUN,EYE,AIM,BOX,LOWLAND,FRAME:typeof FRAME!="undefined"?FRAME:[1.24,0.075],SEA:typeof SEA!="undefined"?SEA:-99})'
    );
    const st = s.show.compose();
    meta.door = st.door ? [st.door[0], st.door[1], st.door[2], st.door[3]] : null;
    meta.shut = st.shut ? [st.shut[0], st.shut[1], st.shut[2], st.shut[3]] : null;
    meta.glow = st.glow ? [st.glow[0], st.glow[1], st.glow[2], st.glow[3]] : null;

    const snow = s.show.snow;
    const snowData = {
      nx: meta.BOX.nx,
      nz: meta.BOX.nz,
      h: new Float32Array(snow.h),
      f: new Float32Array(snow.f),
    };

    const chunks = [];
    let rawStatic = 0;
    gl.bindVertexArray(null);
    for (const c of P.chunks) {
      if (!c.sn || !c.s || !c.s.buf) continue;
      const out = new Float32Array(c.sn * FL);
      gl.bindBuffer(gl.ARRAY_BUFFER, c.s.buf);
      gl.getBufferSubData(gl.ARRAY_BUFFER, 0, out);
      chunks.push({ f: out, n: c.sn });
      rawStatic += c.sn;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    const totalStatic = P.total || 0;
    const dy = s.show.dy;
    const rawDyn = dy ? dy.n : 0;
    const totalDyn = rawDyn;
    let dynBuf = null;
    if (rawDyn > 0) {
      dynBuf = new Float32Array(rawDyn * FL);
      const srcU32 = new Uint32Array(dy.f.buffer, dy.f.byteOffset, rawDyn * FL);
      const dstU32 = new Uint32Array(dynBuf.buffer);
      dstU32.set(srcU32);
    }

    const readMs = Math.round(performance.now() - t0);
    cleanup();

    return {
      chunks,
      dyn: dynBuf,
      rawStatic,
      totalStatic,
      rawDyn,
      totalDyn,
      readMs,
      meta,
      snow: snowData,
    };
  } catch (err) {
    cleanup();
    throw err;
  }
}

function sampleSnow(snow, box, x, z) {
  const u = clamp((x - box.x0) / (box.x1 - box.x0), 0.004, 0.996) * (snow.nx - 1);
  const v = clamp((z - box.z0) / (box.z1 - box.z0), 0.004, 0.996) * (snow.nz - 1);
  const i0 = Math.min(snow.nx - 2, Math.floor(u));
  const j0 = Math.min(snow.nz - 2, Math.floor(v));
  const fu = u - i0;
  const fv = v - j0;
  const k00 = j0 * snow.nx + i0;
  const k10 = k00 + 1;
  const k01 = k00 + snow.nx;
  const k11 = k01 + 1;
  const h =
    (snow.h[k00] * (1 - fu) + snow.h[k10] * fu) * (1 - fv) +
    (snow.h[k01] * (1 - fu) + snow.h[k11] * fu) * fv;
  const f =
    (snow.f[k00] * (1 - fu) + snow.f[k10] * fu) * (1 - fv) +
    (snow.f[k01] * (1 - fu) + snow.f[k11] * fu) * fv;
  return [h, f];
}

function sampleStrokes(extracted, N, seedVal = 1337) {
  const { chunks, dyn, meta, snow } = extracted;
  const box = meta.BOX;
  const lowLand = meta.LOWLAND !== undefined ? meta.LOWLAND : 9;

  const sources = [];
  let totalCount = 0;
  for (const ch of chunks) {
    if (ch.n > 0) {
      sources.push({ f: ch.f, u8: new Uint8Array(ch.f.buffer), u32: new Uint32Array(ch.f.buffer), n: ch.n, isDyn: false });
      totalCount += ch.n;
    }
  }
  if (dyn && extracted.rawDyn > 0) {
    sources.push({
      f: dyn,
      u8: new Uint8Array(dyn.buffer),
      u32: new Uint32Array(dyn.buffer),
      n: extracted.rawDyn,
      isDyn: true,
    });
    totalCount += extracted.rawDyn;
  }

  const weights = new Float32Array(totalCount);
  const srcIndex = new Uint16Array(totalCount);
  const localIndex = new Uint32Array(totalCount);
  const visArr = new Float32Array(totalCount);

  let idx = 0;
  let visCount = 0;
  let totalWeight = 0;

  for (let si = 0; si < sources.length; si++) {
    const src = sources[si];
    const f = src.f;
    const u8 = src.u8;
    for (let j = 0; j < src.n; j++) {
      const i = j * FL;
      const b = i * 4;
      const px = f[i];
      const pz = f[i + 2];
      const sx = f[i + 9];
      const sy = f[i + 10];
      const k = u8[b + 56];
      const sdy = u8[b + 53] / 255;
      const ax0 = f[i + 15];
      const ax1 = f[i + 16];

      let vis = 1;
      if (k === 1 || k === 7) {
        const sr = sampleSnow(snow, box, px, pz)[0];
        vis = ax0 < lowLand ? sstep(0.015, 0.085, sr + (sdy - 0.5) * 0.05) : 1;
        if (k === 1) vis *= 1 - ax1;
        if (k === 7) vis *= sstep(0.235, 0.36, sr + (sdy - 0.5) * 0.12);
      } else if (k === 2) {
        const [sr, sg] = sampleSnow(snow, box, px, pz);
        vis = sstep(sdy * 0.8 + 0.12 - 0.13, sdy * 0.8 + 0.12 + 0.13, sg) * (sr >= 0.2 ? 0 : 1);
      } else if (k === 8) {
        const [sr, sg] = sampleSnow(snow, box, px, pz);
        vis = (1 - sstep(0.02, 0.07, sr)) * (1 - sstep(0.3, 0.75, sg));
      } else if (k === 11 || k === 12) {
        const [sr, sg] = sampleSnow(snow, box, px, pz);
        const g = sstep(ax0, ax0 + 0.34, 1 - sg) * (1 - sstep(0.05, 0.13, sr));
        vis = sstep(0.03, 0.3, g);
      } else if (k === 6) {
        // I pesci sono in coordinate locali a [0,0,0]: se non trasformati spunterebbero al centro.
        vis = 0;
      } else if (k === 10) {
        vis = ax0;
      } else if (k === 3 || k === 4) {
        const sr = sampleSnow(snow, box, px, pz)[0];
        if (sr > 0.09) vis = 0;
      }

      srcIndex[idx] = si;
      localIndex[idx] = j;
      visArr[idx] = vis;

      if (vis >= 0.05) {
        const w = Math.max(1e-5, Math.abs(sx * sy) * vis);
        weights[idx] = w;
        totalWeight += w;
        visCount++;
      } else {
        weights[idx] = 0;
      }
      idx++;
    }
  }

  const outF = new Float32Array(N * FL);
  const outU32 = new Uint32Array(outF.buffer);
  const outU8 = new Uint8Array(outF.buffer);

  seed(seedVal);
  const step = totalWeight / N;
  let target = rnd() * step;
  let cum = 0;
  let ptr = 0;
  let lastPicked = -1;

  for (let o = 0; o < N; o++) {
    while (ptr < totalCount - 1 && cum + weights[ptr] < target) {
      cum += weights[ptr];
      ptr++;
    }
    while (ptr < totalCount - 1 && weights[ptr] <= 0) {
      ptr++;
    }
    const chosen = weights[ptr] > 0 ? ptr : Math.max(0, lastPicked);
    const repeated = chosen === lastPicked;
    lastPicked = chosen;

    const src = sources[srcIndex[chosen]];
    const sOff = localIndex[chosen] * FL;
    const dOff = o * FL;

    // Copia esatta a 32 bit interi per non alterare i 4 byte RGBA impacchettati.
    for (let d = 0; d < FL; d++) {
      outU32[dOff + d] = src.u32[sOff + d];
    }

    let px = outF[dOff];
    let py = outF[dOff + 1];
    let pz = outF[dOff + 2];
    const k = outU8[dOff * 4 + 56];

    if (repeated) {
      px += (rnd() - 0.5) * 0.016;
      pz += (rnd() - 0.5) * 0.016;
      outF[dOff] = px;
      outF[dOff + 2] = pz;
    }

    if (k === 1 || k === 7) {
      const e = 0.055;
      const sr = sampleSnow(snow, box, px, pz)[0];
      const hx = sampleSnow(snow, box, px + e, pz)[0] - sampleSnow(snow, box, px - e, pz)[0];
      const hz = sampleSnow(snow, box, px, pz + e)[0] - sampleSnow(snow, box, px, pz - e)[0];
      const gx = -hx / (2 * e);
      const gz = -hz / (2 * e);

      py += sr;
      outF[dOff + 1] = py;

      let nx = outF[dOff + 3];
      let ny = Math.max(outF[dOff + 4], 0.2);
      let nz = outF[dOff + 5];
      nx = outF[dOff + 3] / ny + gx * 1.1;
      ny = 1;
      nz = outF[dOff + 5] / Math.max(outF[dOff + 4], 0.2) + gz * 1.1;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      outF[dOff + 3] = nx; outF[dOff + 4] = ny; outF[dOff + 5] = nz;

      let tx = outF[dOff + 6];
      let ty = outF[dOff + 7];
      let tz = outF[dOff + 8];
      const dt = tx * nx + ty * ny + tz * nz;
      tx -= nx * dt; ty -= ny * dt; tz -= nz * dt;
      const tl = Math.hypot(tx, ty, tz) || 1;
      outF[dOff + 6] = tx / tl; outF[dOff + 7] = ty / tl; outF[dOff + 8] = tz / tl;
    } else if (k === 2) {
      outF[dOff + 1] = py + 0.004;
    } else if (k === 8) {
      outF[dOff + 1] = py + 0.006;
    }

    target += step;
  }

  const strokeScale = clamp(Math.sqrt(Math.max(1, visCount) / N) * 0.62, 1.0, 1.85);
  const sorted = sortStrokes(outF, N, meta);

  return {
    data: sorted,
    n: N,
    visCount,
    rawStatic: extracted.rawStatic,
    totalStatic: extracted.totalStatic,
    rawDyn: extracted.rawDyn,
    totalDyn: extracted.totalDyn,
    readMs: extracted.readMs,
    meta,
    strokeScale,
  };
}

// Ordine comune tra quadri: proietta ogni pennellata nella vista quadrata standard
// e ordina a fasce orizzontali dall'alto verso il basso (poi da sinistra a destra).
// Garantisce coerenza spaziale nel passaggio lineare, costruzione naturale dall'alto
// nella stampa dalle nuvole e gruppi di colori vicini nel vortice.
function sortStrokes(outF, N, meta) {
  const FR = meta.FRAME || [1.24, 0.075];
  const z = 1.0;
  const lift = FR[1] * z;
  const t = Math.tan((16 * Math.PI) / 180) / z;
  const VP = M.mul(M.persp(2 * Math.atan(t), 1.0, 5, 40), M.look(meta.EYE, meta.AIM, [0, 1, 0]));
  for (let c = 0; c < 4; c++) {
    VP[1 + 4 * c] -= lift * VP[3 + 4 * c];
  }

  const BANDS = 48;
  const keys = new Float32Array(N);
  const order = new Uint32Array(N);
  for (let i = 0; i < N; i++) {
    const o = i * FL;
    const x = outF[o];
    const y = outF[o + 1];
    const z0 = outF[o + 2];
    const vx = VP[0] * x + VP[4] * y + VP[8] * z0 + VP[12];
    const vy = VP[1] * x + VP[5] * y + VP[9] * z0 + VP[13];
    const vw = VP[3] * x + VP[7] * y + VP[11] * z0 + VP[15] || 1;
    const sx = clamp(vx / vw, -1.5, 1.5);
    const sy = vy / vw;
    const row = clamp(Math.floor((1 - sy) * 0.5 * BANDS), 0, BANDS - 1);
    keys[i] = row * 4.0 + sx + 1.5;
    order[i] = i;
  }

  order.sort((a, b) => keys[a] - keys[b]);

  const srcU32 = new Uint32Array(outF.buffer);
  const dstF = new Float32Array(N * FL);
  const dstU32 = new Uint32Array(dstF.buffer);
  for (let i = 0; i < N; i++) {
    const sOff = order[i] * FL;
    const dOff = i * FL;
    for (let d = 0; d < FL; d++) {
      dstU32[dOff + d] = srcU32[sOff + d];
    }
  }
  return dstF;
}
