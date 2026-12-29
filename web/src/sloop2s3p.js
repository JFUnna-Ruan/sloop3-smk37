/* SPDX-License-Identifier: GPL-3.0-only
 * SLOOP 3 editors: a SLOOP 2.8 song file (.sloopsong, its projects "FUN6"/"FUN5" and the song order) turned into a project
 * file (.s3p), here in the page (nothing is sent): it goes to the PROJECT PREVIEW. The same reading as the keyboard's own
 * import of SLOOP 2.8 (app/sloopimport.c, which tests/ checks against this): the sections A..D as patterns 1..4, the
 * tempo, swing, each track's mix, mute, DIV, GATE, transpose, arpeggiator, the effects, the song. Written as format 7, so
 * each track gets its engine's default sound (the sound's own values, the locks and the drum kit are not carried: pick them
 * on the keyboard). Written for this project. */
const S2_ENG = [0, 2, 4, 3, 11, 7, 8, 5, 12, 10, 9, 6];          /* SLOOP's engines (its order) as ours (VA FM PD LOFI SAMPLE VOICE TRIO WHEEL GRAIN FM6 PHYS NOISE) */
const S2_AMODE = [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11, 12, 13, 14], S2_ARATE = [0, 1, 3, 5, 2, 4];
const S2_DLY = [7, 4, 1, 0, 2, 0, 6, 3, 8], S2_DIV = [6, 4, 2, 0, 3, 1, 7, 8, 9];
function s2Project(d) {                                          /* the 3816 / 3840 bytes of a project: null if it is not one */
  const u32 = i => (d[i] | d[i + 1] << 8 | d[i + 2] << 16 | d[i + 3] << 24) >>> 0;
  const v6 = d.length === 3816 && u32(0) === 0x46554E36, v5 = d.length === 3840 && u32(0) === 0x46554E35;
  if (!v6 && !v5) return null;
  let h = 0x811C9DC5; for (let i = 0; i < d.length - 4; i++) h = Math.imul(h ^ d[i], 16777619) >>> 0;
  if (u32(4) !== d.length || u32(d.length - 4) !== h) return null;
  return { d, v5 };
}
function s2Parse(bytes) {                                        /* a .sloopsong: { work, secs[], order } */
  let j; try { j = JSON.parse(new TextDecoder().decode(bytes)); } catch (e) { return null; }
  if (!j || j.format !== 'sloop-song' || !Array.isArray(j.objects)) return null;
  const b64 = s => { const t = atob(s), o = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) o[i] = t.charCodeAt(i); return o; };
  const ob = {}; for (const o of j.objects) { try { const p = s2Project(b64(o.data)); if (p) ob[o.id] = p; } catch (e) { /* not a project */ } }
  const ids = Object.keys(ob).map(Number).sort((a, b) => a - b);
  const work = ob[7] || ob[0] || null, secs = ids.filter(i => i !== 7 && i !== 0).slice(0, 4).map(i => ob[i]);
  const src = work || secs[0]; if (!src) return null;
  return { work, secs, src, order: j.order ? b64(j.order) : null, name: j.name || '' };
}
function s2Build(S) {
  const rd16 = (b, i) => (b[i] | b[i + 1] << 8) << 16 >> 16, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const src = S.src.d, g = 8, v5 = S.src.v5;
  const trk = (p, t) => p.d.subarray(76 + t * (p.v5 ? 940 : 934)), par = (tk, id) => rd16(tk, 2 * id);
  const velOf = (lv, v) => lv === 1 ? 40 : lv === 2 ? 70 : lv === 3 ? 127 : (v > 0 ? cl(v, 1, 127) : 100);
  const pattern = (p, t) => {                                    /* app/sloopimport.c pattern_of */
    const tk = trk(p, t), st = tk.subarray(p.v5 ? 124 : 134), mf = tk.subarray(p.v5 ? 764 : 774), fl5 = tk.subarray(924);
    const len = cl(par(tk, 29), 1, 64), ev = [];
    for (let s = 0; s < len; s++) {
      const x = st.subarray(10 * s);
      let micro = p.v5 ? (mf[s] << 24 >> 24) : ((mf[s] & 63) >= 32 ? (mf[s] & 63) - 64 : (mf[s] & 63));
      const fc = p.v5 ? (fl5[s >> 2] >> (2 * (s & 3))) & 3 : mf[s] >> 6, cond = fc === 1 ? 1 : fc === 2 ? 2 : 0;
      micro = cl(micro, -32, 31);
      let tick = s * 96 + Math.trunc(micro * 96 / 64); if (tick < 0) tick += len * 96;
      if (t === 3) {
        for (let l = 0; l < 16 && ev.length < 128; l++) {
          if (!((x[l >> 3] >> (l & 7)) & 1)) continue;
          const lv = (x[2 + (l >> 2)] >> (2 * (l % 4))) & 3, ra = ((x[6 + (l >> 2)] >> (2 * (l % 4))) & 3) + 1;
          ev.push({ tick, len: 72, note: l, vel: velOf(lv, 100), cond, rat: ra });
        }
        continue;
      }
      if (x[5] !== 0 || x[4] === 0) continue;
      let j = s + 1; while (j < len && st[10 * j + 5] === 1) j++;
      for (let k = 0; k < x[4] && k < 4 && ev.length < 128; k++) {
        const lv = (x[8] >> (2 * k)) & 3, ra = ((x[9] >> (2 * k)) & 3) + 1, fl = (x[6] & 1 ? 0x20 : 0) | (x[6] & 2 ? 0x10 : 0);
        ev.push({ tick, len: (j - s) * 96, note: x[k] & 127, vel: velOf(lv, x[7]), cond, rat: ra | fl });
      }
    }
    ev.sort((a, b) => a.tick - b.tick);
    return { steps: len, ev };
  };
  const secs = S.secs.length ? S.secs : [S.work];
  const out = [], w8 = v => out.push(v & 255), w16 = v => { w8(v); w8(v >> 8); };
  const wf = v => { const b = new Uint8Array(4); new DataView(b.buffer).setFloat32(0, v, true); out.push(...b); };
  const bpm = cl(rd16(src, g), 40, 240), eng = [], tkS = [];
  for (let t = 0; t < 4; t++) {
    const tk = trk(S.src, t), e = tk[v5 ? 122 : 132];
    eng.push(t === 3 ? 1 : e < 12 ? S2_ENG[e] : e === 12 ? 13 : 0); tkS.push(tk);
  }
  [0x47, 0x42, 0x50, 0x4A].forEach(w8); w8(7); wf(bpm);
  for (let t = 0; t < 8; t++) {
    const tk = t < 4 ? tkS[t] : null;
    w8(t < 4 ? eng[t] : 0); w8(8); w8(1); w8(0); for (let i = 0; i < 24; i++) wf(0);
    if (t < 3) { wf(cl(par(tk, 0), 0, 127) / 127); wf(0.5 + cl(par(tk, 39), -64, 63) / 128); wf(cl(par(tk, 35), 0, 127) / 127); wf(cl(par(tk, 36), 0, 127) / 127); }
    else if (t === 3) { wf(cl(rd16(src, g + 50), 0, 127) / 127); wf(0.5); wf(cl(src[73], 0, 127) / 127); wf(cl(rd16(src, g + 52), 0, 127) / 127); }   /* (the drums: GLO > DRUMS; loaded 3 times lower, as the importer does) */
    else { wf(0.5); wf(0.5); wf(0); wf(0.1); }
    w8(t < 4 ? par(tk, 40) !== 0 : 0); w8(0); w8(0);
  }
  const pats = []; let any = false;
  for (let t = 0; t < 4; t++) secs.forEach((p, i) => { const q = pattern(p, t); if (q.ev.length || q.steps !== 16) { pats.push([t, i, q]); any = true; } });
  w16(pats.length);
  for (const [t, i, p] of pats) {
    w8(t); w8(i); w16(p.steps); w16(p.ev.length); w8(0);
    for (const e of p.ev) { w16(e.tick); w16(e.len); w8(e.note); w8(e.vel); w8(e.cond); w8(e.rat); }
  }
  /* the song: its settings' bytes 48..: how many entries (16 at most), then each its section and bars */
  const ent = []; let total = 0;
  if (S.order && S.secs.length) {
    const a = S.order, cnt = Math.min(a[0] || 0, 16);
    for (let i = 0; i < cnt && 5 + 2 * i < a.length; i++) {
      const sc = a[4 + 2 * i], bars = a[5 + 2 * i];
      if (sc > 3 || !S.secs[sc] || bars < 1 || bars > 64) continue;
      let mute = 0; for (let t = 0; t < 4; t++) if (par(trk(S.secs[sc], t), 40)) mute |= 1 << t;
      const last = ent[ent.length - 1];
      if (!(last && last.sc === sc && last.mute === mute)) ent.push({ bar: total, sc, mute });
      total += bars;
    }
  }
  if (!ent.length) total = 0;
  w16(ent.length); w16(total);
  for (const e of ent) { w16(e.bar); w8(e.mute); for (let t = 0; t < 8; t++) w8(t < 5 ? e.sc : 0); }
  w8(S2_DLY[cl(rd16(src, g + 8), 0, 8)]); wf(cl(rd16(src, g + 10), 0, 120) * (0.95 / 120)); wf(0.3 + cl(rd16(src, g + 16), 0, 127) * (0.67 / 127)); for (let t = 0; t < 8; t++) w8(0xFF);   /* 3: the delay's time, its and the reverb's feedback */
  w8(cl(rd16(src, g + 2), 0, 100));                              /* 4: swing (the project's, then each track's) */
  for (let t = 0; t < 8; t++) w8(t < 4 ? cl(par(tkS[t], 31), 0, 100) : 0);
  for (let t = 0; t < 8; t++) { for (let i = 0; i < 4; i++) w8(0); w8(t < 3 ? 64 + cl(par(tkS[t], 28), -24, 24) : 64); }   /* 5: harmony (none), the transpose */
  const pc = v => Math.floor(cl(v, 0, 127) / 127 * 100 + 0.5);
  w8(pc(rd16(src, g + 54))); w8(pc(rd16(src, g + 56)));          /* 6: dust, duck, the master filter, fade, the track filters */
  w8(Math.floor(cl(rd16(src, g + 58), -64, 63) / 64 * 100 + 100.5)); w8(0); for (let t = 0; t < 8; t++) w8(100);
  for (let t = 0; t < 8; t++) {                                  /* 7: each track's DIV, GATE, chorus send, arpeggiator */
    const tk = t < 4 ? tkS[t] : null;
    w8(t < 4 ? S2_DIV[cl(par(tk, 30), 0, 8)] : 2); w8(t < 4 ? cl(Math.trunc(par(tk, 32) * 100 / 64), 10, 200) : 100);
    w8(t < 3 ? Math.floor(cl(par(tk, 34), 0, 127) / 127 * 100 + 0.5) : 0);
    if (t < 3) {
      const am = cl(par(tk, 17), 0, 14), pr = cl(Math.trunc(par(tk, 22) * 100 / 127), 0, 100);
      w8(S2_AMODE[am]); w8(S2_ARATE[cl(par(tk, 18), 0, 5)]); w8(cl(par(tk, 19), 1, 4)); w8(cl(Math.trunc(par(tk, 20) * 100 / 127), 5, 100)); w8(cl(par(tk, 21), 0, 100));
      w8(pr || 100); w8(par(tk, 23) !== 0 && (am || (src[74] & 0x40)) ? 1 : 0); w8(par(tk, 24) !== 0 ? 1 : 0);
    } else for (let i = 0; i < 8; i++) w8(0);
  }
  w8(Math.floor(cl(rd16(src, g + 22), 0, 127) / 127 * 100 + 0.5));   /* the chorus depth */
  return { f: new Uint8Array(out), info: { sections: S.secs.length, notes: pats.reduce((a, p) => a + p[2].ev.length, 0), bars: total, bpm, entries: ent.length, name: S.name } };
}
function sloopSongToProject() {
  pick((d, nm) => {
    try {
      const S = s2Parse(d); if (!S) { log(L('s2Bad'), 'bad'); return; }
      const B = s2Build(S), i = B.info, base = (S.name || nm || 'song').replace(/\.[^.]*$/, '').replace(/[\\/:*?"<>|]/g, '-') || 'song';
      S3P_LAST = { f: B.f, name: base + '.s3p' };
      log(s3pFmt(L('s2Done'), { n: i.notes, s: i.sections, b: i.bars, bpm: i.bpm }), 'ok');
      drawProjects();
    } catch (e) { fail(e); }
  }, '.sloopsong,.json');
}
