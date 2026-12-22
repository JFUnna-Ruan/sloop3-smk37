/* SLOOP 3 - SMK-37 · DX7 voice picker: the audition synth. A port of the FM6 engine of Sloop3-Smk37 (engine/fm6.c, GPL-3.0):
 * the 32 algorithms, the four-rate / four-level envelopes in the log domain, keyboard level and rate scaling, velocity,
 * ratio or fixed frequency, detune, feedback, the pitch envelope and the LFO. 44.1 kHz, blocks of 64. */
const BLOCK = 64, SR = 44100, ISR = 1 / SR;
const bits = a => a.reduce((m, o) => m | (1 << (o - 1)), 0);
const AL = (mods, car, fbo, fbs) => ({ mod: mods.map(bits), car: bits(car), fbo, fbs });
const ALGS = [
  AL([[2],[],[4],[5],[6],[]], [1,3], 6, 6), AL([[2],[],[4],[5],[6],[]], [1,3], 2, 2),
  AL([[2],[3],[],[5],[6],[]], [1,4], 6, 6), AL([[2],[3],[],[5],[6],[]], [1,4], 6, 4),
  AL([[2],[],[4],[],[6],[]], [1,3,5], 6, 6), AL([[2],[],[4],[],[6],[]], [1,3,5], 6, 5),
  AL([[2],[],[4,5],[],[6],[]], [1,3], 6, 6), AL([[2],[],[4,5],[],[6],[]], [1,3], 4, 4), AL([[2],[],[4,5],[],[6],[]], [1,3], 2, 2),
  AL([[2],[3],[],[5,6],[],[]], [1,4], 3, 3), AL([[2],[3],[],[5,6],[],[]], [1,4], 6, 6),
  AL([[2],[],[4,5,6],[],[],[]], [1,3], 2, 2), AL([[2],[],[4,5,6],[],[],[]], [1,3], 6, 6),
  AL([[2],[],[4],[5,6],[],[]], [1,3], 6, 6), AL([[2],[],[4],[5,6],[],[]], [1,3], 2, 2),
  AL([[2,3,5],[],[4],[],[6],[]], [1], 6, 6), AL([[2,3,5],[],[4],[],[6],[]], [1], 2, 2),
  AL([[2,3,4],[],[],[5],[6],[]], [1], 3, 3),
  AL([[2],[3],[],[6],[6],[]], [1,4,5], 6, 6), AL([[3],[3],[],[5,6],[],[]], [1,2,4], 3, 3), AL([[3],[3],[],[6],[6],[]], [1,2,4,5], 3, 3),
  AL([[2],[],[6],[6],[6],[]], [1,3,4,5], 6, 6), AL([[],[3],[],[6],[6],[]], [1,2,4,5], 6, 6), AL([[],[],[6],[6],[6],[]], [1,2,3,4,5], 6, 6),
  AL([[],[],[],[6],[6],[]], [1,2,3,4,5], 6, 6), AL([[],[3],[],[5,6],[],[]], [1,2,4], 6, 6), AL([[],[3],[],[5,6],[],[]], [1,2,4], 3, 3),
  AL([[2],[],[4],[5],[],[]], [1,3,6], 5, 5), AL([[],[],[4],[],[6],[]], [1,2,3,5], 6, 6), AL([[],[],[4],[5],[],[]], [1,2,3,6], 5, 5),
  AL([[],[],[],[],[6],[]], [1,2,3,4,5], 6, 6), AL([[],[],[],[],[],[]], [1,2,3,4,5,6], 6, 6) ];
const LUT = [0, 5, 9, 13, 17, 20, 23, 25, 27, 29, 31, 33, 35, 37, 39, 41, 42, 43, 45, 46];
const scaleLevel = l => l >= 20 ? 28 + l : LUT[l < 0 ? 0 : l];
const VD = [0, 70, 86, 97, 106, 114, 121, 126, 132, 138, 142, 148, 152, 156, 160, 163, 166, 170, 173, 174, 178, 181, 184, 186, 189, 190, 194, 196, 198, 200, 202, 205, 206, 209, 211, 214, 216, 218, 220, 222, 224, 225, 227, 229, 230, 232, 233, 235, 237, 238, 240, 241, 242, 243, 244, 246, 246, 248, 249, 250, 251, 252, 253, 254];
const velScale = (vel, sens) => { const v = VD[(vel < 0 ? 0 : vel > 127 ? 127 : vel) >> 1] - 239; return ((sens * v + 7) >> 3) * 16; };
const EXPS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 14, 16, 19, 23, 27, 33, 39, 47, 56, 66, 80, 94, 110, 126, 142, 158, 174, 190, 206, 222, 238, 250];
const scaleCurve = (group, depth, curve) => { const s = curve === 0 || curve === 3 ? (group * depth * 329) >> 12 : (EXPS[group > 32 ? 32 : group] * depth * 329) >> 15; return curve < 2 ? -s : s; };
const scaleKbd = (note, o) => { const off = note - o.bp - 17; return off >= 0 ? scaleCurve(Math.trunc((off + 1) / 3), o.rd, o.rc) : scaleCurve(Math.trunc(-(off - 1) / 3), o.ld, o.lc); };
const scaleRate = (note, sens) => { let x = Math.trunc(note / 3) - 7; x = x < 0 ? 0 : x > 31 ? 31 : x; return (sens * x) >> 3; };
const LFO_HZ = [0.062541, 0.125031, 0.312393, 0.43712, 0.62461, 0.750694, 0.93633, 1.125302, 1.249609, 1.436782, 1.560915, 1.752081, 1.875117, 2.062494, 2.247191, 2.374451, 2.560492, 2.686728, 2.873976, 2.99895, 3.188013, 3.36984, 3.500175, 3.682224, 3.812065, 4.0008, 4.186202, 4.310716, 4.50126, 4.623209, 4.814636, 4.93048, 5.121901, 5.315191, 5.434783, 5.617346, 5.750431, 5.946717, 6.062811, 6.248438, 6.431695, 6.564264, 6.74946, 6.868132, 7.052186, 7.25058, 7.375719, 7.556294, 7.687577, 7.877738, 7.993605, 8.181967, 8.372405, 8.504848, 8.685079, 8.810573, 8.986341, 9.122423, 9.300595, 9.500285, 9.607994, 9.798158, 9.950249, 10.117361, 11.251125, 11.384335, 12.562814, 13.676149, 13.904338, 15.092062, 16.366612, 16.638935, 17.869907, 19.193858, 19.425019, 20.833333, 21.034918, 22.50225, 24.003841, 24.260068, 25.746653, 27.173913, 27.578599, 29.052876, 30.693677, 31.191516, 32.658393, 34.31709, 34.674064, 36.416606, 38.197097, 38.550501, 40.387722, 40.749796, 42.625746, 44.326241, 44.883303, 46.772685, 48.590865, 49.261084];
const PMS = [0, 0.04, 0.08, 0.13, 0.22, 0.36, 0.6, 1.0], AMS = [0, 0.3, 0.7, 1.4];
const c99 = x => x > 99 ? 99 : x;
function parsePatch(m) {                                   /* a packed voice (128 bytes) as the engine's patch */
  const p = { op: [], pr: [], pl: [] };
  for (let k = 0; k < 6; k++) {
    const b = 17 * (5 - k), o = { r: [], l: [] };
    for (let j = 0; j < 4; j++) { o.r[j] = c99(m[b + j]); o.l[j] = c99(m[b + 4 + j]); }
    o.bp = c99(m[b + 8]); o.ld = c99(m[b + 9]); o.rd = c99(m[b + 10]); o.lc = m[b + 11] & 3; o.rc = (m[b + 11] >> 2) & 3;
    o.rs = m[b + 12] & 7; o.det = (m[b + 12] >> 3) & 15; o.ams = m[b + 13] & 3; o.kvs = (m[b + 13] >> 2) & 7; o.ol = c99(m[b + 14]);
    o.mode = m[b + 15] & 1; o.fc = (m[b + 15] >> 1) & 31; o.ff = c99(m[b + 16]); if (o.det > 14) o.det = 7;
    p.op[k] = o;
  }
  for (let j = 0; j < 4; j++) { p.pr[j] = c99(m[102 + j]); p.pl[j] = c99(m[106 + j]); }
  p.alg = (m[110] & 31) + 1; p.fb = m[111] & 7; p.oks = (m[111] >> 3) & 1;
  p.lfs = c99(m[112]); p.lfd = c99(m[113]); p.lpmd = c99(m[114]); p.lamd = c99(m[115]);
  p.lks = m[116] & 1; p.lfw = (m[116] >> 1) & 7; p.lpms = (m[116] >> 4) & 7; p.trnsp = m[117] > 48 ? 24 : m[117];
  if (p.lfw > 5) p.lfw = 0;
  return p;
}
const peSemis = l => { const s = (l - 50) / 50; return s * (12 + 36 * s * s); };
class Voice {
  constructor() { this.live = false; this.ph = new Uint32Array(6); this.lev = new Float64Array(6); this.tgt = new Float64Array(6); this.inc = new Float64Array(6);
    this.eix = new Uint8Array(6); this.rising = new Uint8Array(6); this.g = new Float64Array(6); this.out = new Float64Array(6); this.ol = new Int32Array(6); this.rs = new Int32Array(6);
    this.fb0 = 0; this.fb1 = 0; this.dc = 0; this.pe = 0; this.peT = 0; this.peInc = 0; this.peIx = 0; this.down = false; this.note = -1; this.age = 0; }
}
class Fm6 extends AudioWorkletProcessor {
  constructor(opts) {
    super(); this.p = parsePatch(new Uint8Array(128)); this.vs = []; for (let i = 0; i < 14; i++) this.vs.push(new Voice()); this.clock = 0;
    this.L = { ph: 0, held: 0, v: 0, d: 1, t: 0, rnd: 1 }; this.buf = new Float64Array(BLOCK); this.master = 2.2;
    this.port.onmessage = e => { const m = e.data;
      if (m.t === 'patch') { this.p = parsePatch(m.v); for (const v of this.vs) if (v.live) this.release(v); }
      else if (m.t === 'on') this.noteOn(m.n, m.vel); else if (m.t === 'off') { for (const v of this.vs) if (v.live && v.down && v.note === m.n) this.release(v); }
      else if (m.t === 'panic') for (const v of this.vs) { v.live = false; } };
    const po = opts && opts.processorOptions; if (po && po.patch) { this.p = parsePatch(new Uint8Array(po.patch)); if (po.note >= 0) this.noteOn(po.note, po.vel || 0.8); }   /* (a test, or an offline render) */
  }
  advance(v, k, ix) {                                            /* env_advance */
    const o = this.p.op[k]; v.eix[k] = ix; if (ix >= 4) return;
    const actual = ((scaleLevel(o.l[ix]) >> 1) << 6) + v.ol[k] - 4256;
    v.tgt[k] = actual < 16 ? 16 : actual; v.rising[k] = v.tgt[k] > v.lev[k] ? 1 : 0;
    let q = ((o.r[ix] * 41) >> 6) + v.rs[k]; q = q > 63 ? 63 : q;
    v.inc[k] = ((4 + (q & 3)) << (2 + 6 + (q >> 2))) / 65536;
  }
  envStep(v, k) {
    const ix = v.eix[k]; if (!(ix < 3 || (ix < 4 && !v.down))) return;
    if (v.rising[k]) { if (v.lev[k] < 1716) v.lev[k] = 1716; v.lev[k] += Math.trunc(17 - v.lev[k] / 256) * v.inc[k]; if (v.lev[k] >= v.tgt[k]) { v.lev[k] = v.tgt[k]; this.advance(v, k, ix + 1); } }
    else { v.lev[k] -= v.inc[k]; if (v.lev[k] <= v.tgt[k]) { v.lev[k] = v.tgt[k]; this.advance(v, k, ix + 1); } }
  }
  peAdvance(v, ix) { v.peIx = ix; if (ix >= 4) return; v.peT = peSemis(this.p.pl[ix]); v.peInc = 0.004 * Math.pow(2, this.p.pr[ix] * 0.12); }
  noteOn(note, velf) {
    let v = this.vs.find(x => !x.live) || this.vs.reduce((a, b) => a.age < b.age ? a : b);
    const p = this.p, vel = Math.round(velf * 127), nn = note + p.trnsp - 24;
    v.ph.fill(0); v.lev.fill(0); v.g.fill(0); v.out.fill(0); v.fb0 = v.fb1 = v.dc = 0; v.pe = peSemis(p.pl[3]);
    for (let k = 0; k < 6; k++) { const o = p.op[k]; let ol = scaleLevel(o.ol) + scaleKbd(nn, o); ol = ol > 127 ? 127 : ol; ol = (ol << 5) + velScale(vel, o.kvs); v.ol[k] = ol < 0 ? 0 : ol; v.rs[k] = scaleRate(nn, o.rs); this.advance(v, k, 0); }
    this.peAdvance(v, 0); v.down = true; v.live = true; v.note = note; v.age = ++this.clock;
    if (p.lks) { this.L.ph = 0; this.L.t = 0; }
  }
  release(v) { v.down = false; for (let k = 0; k < 6; k++) this.advance(v, k, 3); this.peAdvance(v, 3); }
  lfoBlock() {                                                   /* fm6_block's LFO */
    const p = this.p, L = this.L; L.ph += LFO_HZ[p.lfs % 100] * BLOCK * ISR;
    if (L.ph >= 1) { L.ph -= Math.trunc(L.ph); L.rnd = (Math.imul(L.rnd, 1664525) + 1013904223) | 0; L.held = L.rnd / 2147483648; }
    const ph = L.ph; let v;
    switch (p.lfw) { case 0: v = ph < 0.5 ? 4 * ph - 1 : 3 - 4 * ph; break; case 1: v = 1 - 2 * ph; break; case 2: v = 2 * ph - 1; break; case 3: v = ph < 0.5 ? 1 : -1; break; case 4: v = Math.sin(2 * Math.PI * ph); break; default: v = L.held; }
    L.v = v; const dl = p.lfd / 99, dsec = dl * dl * 4; L.t += BLOCK; const tt = L.t * ISR;
    L.d = dsec <= 0 ? 1 : tt < dsec ? 0 : Math.min(1, (tt - dsec) / (0.5 * dsec + 0.01));
  }
  render(v, out) {                                               /* fm6_render */
    const p = this.p, A = ALGS[p.alg - 1], L = this.L;
    if (v.peIx < 4 || v.pe !== v.peT) { const d = v.peT - v.pe;
      if (Math.abs(d) <= v.peInc) { v.pe = v.peT; if (v.peIx < 3 || (v.peIx === 3 && !v.down)) this.peAdvance(v, v.peIx + 1); } else v.pe += d > 0 ? v.peInc : -v.peInc; }
    const pitch = v.note + (p.trnsp - 24) + v.pe + L.v * L.d * (p.lpmd / 99) * PMS[p.lpms & 7] * 12;
    const base = 440 * Math.pow(2, (pitch - 69) / 12), fbk = p.fb ? Math.pow(2, p.fb - 8) : 0;
    const amu = 0.5 * (L.v + 1) * L.d * (p.lamd / 99);
    const inc = new Array(6), g0 = new Array(6), dg = new Array(6); let alive = false;
    for (let k = 0; k < 6; k++) {
      const o = p.op[k]; this.envStep(v, k); let f;
      if (o.mode) f = Math.pow(2, ((o.fc & 3) * 100 + o.ff) * 0.0332193 + (o.det - 7) * 0.0008);
      else { const lf = 3.031 + pitch / 12; f = base * (o.fc ? o.fc : 0.5) * (1 + o.ff * 0.01) * Math.pow(2, (o.det - 7) * 0.0209 * Math.pow(2, -0.571 * lf) / 7 * lf); }
      inc[k] = Math.floor(Math.min(f * ISR, 0.49) * 4294967296) >>> 0;
      const lv = v.lev[k] - 3584 - AMS[o.ams & 3] * amu * 256, g = lv < -3600 ? 0 : Math.pow(2, lv / 256);
      g0[k] = v.g[k]; dg[k] = (g - v.g[k]) / BLOCK; v.g[k] = g;
      if (((A.car >> k) & 1) && (v.eix[k] < 4 || g > 0.0002 || g0[k] > 0.0002)) alive = true;
    }
    const y = Array.from(v.out); let f0 = v.fb0, f1 = v.fb1, dc = v.dc; const fo = A.fbo - 1, fs = A.fbs - 1;
    for (let i = 0; i < BLOCK; i++) {
      let s = 0;
      for (let k = 5; k >= 0; k--) {
        let inp = 0; const mm = A.mod[k];
        for (let j = k + 1; j < 6; j++) if ((mm >> j) & 1) inp += y[j];
        if (k === fo && fbk > 0) inp += 0.5 * (f0 + f1) * fbk;
        inp -= Math.trunc(inp);
        const ph = (v.ph[k] + (((inp * 1073741824) | 0) << 2)) >>> 0, g = g0[k] + dg[k] * (i + 1);
        y[k] = Math.sin(ph * 1.4629180792671596e-9) * g; v.ph[k] = (v.ph[k] + inc[k]) >>> 0;
        if ((A.car >> k) & 1) s += y[k];
      }
      f1 = f0; f0 = y[fs]; const x = s - dc; dc += x / 1024; out[i] += x * 0.125;
    }
    for (let k = 0; k < 6; k++) v.out[k] = y[k]; v.fb0 = Math.abs(f0) < 1e-20 ? 0 : f0; v.fb1 = Math.abs(f1) < 1e-20 ? 0 : f1; v.dc = Math.abs(dc) < 1e-20 ? 0 : dc;
    if (!alive) v.live = false;
  }
  process(inputs, outputs) {
    const o = outputs[0], n = o[0].length;
    for (let b = 0; b < n; b += BLOCK) {
      this.buf.fill(0); this.lfoBlock(); for (const v of this.vs) if (v.live) this.render(v, this.buf);
      for (let i = 0; i < BLOCK; i++) { const s = Math.tanh(this.buf[i] * this.master); for (let c = 0; c < o.length; c++) o[c][b + i] = s * 0.8; }
    }
    return true;
  }
}
registerProcessor('fm6', Fm6);
