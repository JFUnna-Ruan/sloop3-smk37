/* SPDX-License-Identifier: GPL-3.0-only
 * SLOOP 3 editors: a MIDI file (.mid) turned into a project file (.s3p), here in the page (nothing is sent). It goes to the
 * PROJECT PREVIEW, from where it is sent to the keyboard or kept as a file. The project is written as format 2 (tempo,
 * the 5 tracks, the patterns, the song): the keyboard gives each track its engine's default sound, to be changed after.
 * Channel 10 becomes the drums (GM drums onto the 16 pads); the 4 busiest other channels become tracks 1-4. */
const M2_LANE = (() => { const m = {}; const add = (l, ...ns) => ns.forEach(n => { m[n] = l; });
  add(0, 36); add(1, 35); add(2, 38); add(8, 40); add(3, 39); add(7, 37); add(4, 42); add(6, 44); add(5, 46);
  add(9, 41, 43, 45); add(10, 47, 48, 50); add(11, 49, 52, 55, 57); add(12, 51, 53, 59); add(13, 54, 69, 70, 82);
  add(14, 60, 61, 62, 63, 64, 65); add(15, 56, 67, 68, 75, 76, 77); return m; })();
function m2Parse(d) {
  const rd = (i, n) => { let v = 0; for (let k = 0; k < n; k++) v = v * 256 + d[i + k]; return v; };
  if (d.length < 14 || String.fromCharCode(...d.slice(0, 4)) !== 'MThd') return null;
  const ntr = rd(10, 2), div = rd(12, 2); if (!div || (div & 0x8000)) return null;
  let i = 8 + rd(4, 4); const R = { div, notes: [], tempo: 0, num: 0, den: 4, end: 0 };
  for (let t = 0; t < ntr && i + 8 <= d.length; t++) {
    if (String.fromCharCode(...d.slice(i, i + 4)) !== 'MTrk') break;
    const end = Math.min(d.length, i + 8 + rd(i + 4, 4)); let p = i + 8, tick = 0, run = 0; const on = {};
    while (p < end) {
      let v = 0, b; do { b = d[p++]; v = v * 128 + (b & 127); } while (b & 128 && p < end); tick += v;
      let st = d[p]; if (st & 128) p++; else st = run;
      if (st === 0xFF) {
        const ty = d[p++]; let l = 0; do { b = d[p++]; l = l * 128 + (b & 127); } while (b & 128 && p < end);
        if (ty === 0x51 && l >= 3 && !R.tempo) R.tempo = (d[p] << 16 | d[p + 1] << 8 | d[p + 2]) || 0;
        if (ty === 0x58 && l >= 2 && !R.num) { R.num = d[p] || 4; R.den = 1 << d[p + 1]; }
        p += l; continue;
      }
      if (st === 0xF0 || st === 0xF7) { let l = 0; do { b = d[p++]; l = l * 128 + (b & 127); } while (b & 128 && p < end); p += l; continue; }
      if (!(st & 128)) break;
      run = st; const ty = st & 0xF0, ch = st & 15, a = d[p++], c = ty === 0xC0 || ty === 0xD0 ? 0 : d[p++];
      if (ty === 0x90 && c) { const k = ch * 128 + a, o = on[k]; if (o) R.notes.push({ ...o, len: tick - o.at }); on[k] = { at: tick, note: a, vel: c, ch, tr: t }; }
      else if (ty === 0x80 || (ty === 0x90 && !c)) { const o = on[ch * 128 + a]; if (o) { R.notes.push({ ...o, len: tick - o.at }); delete on[ch * 128 + a]; } }
    }
    for (const k in on) R.notes.push({ ...on[k], len: Math.max(1, tick - on[k].at) });
    R.end = Math.max(R.end, tick); i = end;
  }
  return R;
}
/* the notes of m (from m2Parse) as a project file; {f, info} or null. info: n notes, tracks, bars, C (bars a pattern), dropped */
function m2Build(M) {
  const K = 384 / M.div, num = M.num || 4, den = M.den || 4, barSteps = Math.max(1, Math.round(16 * num / den)), barTk = barSteps * 96;
  const vmax = Math.max(1, ...M.notes.map(n => n.vel)), vk = vmax < 100 ? 100 / vmax : 1;
  const groups = {};                                        /* by track and channel; the drums apart */
  for (const n of M.notes) {
    const dr = n.ch === 9, key = dr ? 'D' : n.tr + ':' + n.ch, g = groups[key] || (groups[key] = { dr, key, ev: [], first: n.at });
    let note = n.note;
    if (dr) { note = M2_LANE[n.note]; if (note === undefined) continue; }
    g.ev.push({ at: Math.round(n.at * K), len: dr ? 48 : Math.max(12, Math.round(n.len * K)), note, vel: Math.max(1, Math.min(127, Math.round(n.vel * vk))) });
  }
  const gs = Object.values(groups).filter(g => g.ev.length), drums = gs.find(g => g.dr);
  const syn = gs.filter(g => !g.dr).sort((a, b) => b.ev.length - a.ev.length).slice(0, 4).sort((a, b) => a.first - b.first);
  const use = [], TRK = [0, 1, 2, 4];                       /* SLOOP's track numbers: the 4 synths, the drums are 3 */
  syn.forEach((g, i) => use.push({ t: TRK[i], g })); if (drums) use.push({ t: 3, g: drums });
  if (!use.length) return null;
  let last = 0; for (const u of use) for (const e of u.g.ev) last = Math.max(last, e.at + 1);
  const bars = Math.max(1, Math.min(64, Math.ceil(last / barTk)));
  let best = null;
  for (const C of [1, 2, 4, 8]) {
    if (C * barSteps > 128) continue;
    const nch = Math.ceil(bars / C), per = {}; let ok = true, drop = 0;
    for (const u of use) {
      const ch = Array.from({ length: nch }, () => []);
      for (const e of u.g.ev) { const b = Math.floor(e.at / (C * barTk)); if (b < nch) ch[b].push(e); }
      const uniq = [], idx = [];
      for (const c of ch) {
        c.sort((a, b) => a.at - b.at || a.note - b.note);
        const key = c.map(e => e.at % (C * barTk) + ',' + e.len + ',' + e.note + ',' + e.vel).join(';'); let j = uniq.findIndex(x => x.key === key);
        if (j < 0) { j = uniq.length; uniq.push({ key, ev: c }); drop += Math.max(0, c.length - 128); }
        idx.push(j);
      }
      if (uniq.length > 8) ok = false;
      per[u.t] = { uniq, idx };
    }
    if (ok && (!best || drop < best.drop)) best = { C, nch, per, drop };
  }
  if (!best) {                                              /* nothing repeats enough: 8 patterns of the longest size, the rest left out */
    const C = Math.max(1, Math.min(8, Math.floor(128 / barSteps))), nch = Math.min(8, Math.ceil(bars / C)), per = {}; let drop = 0;
    for (const u of use) {
      const ch = Array.from({ length: nch }, () => []);
      for (const e of u.g.ev) { const b = Math.floor(e.at / (C * barTk)); if (b < nch) ch[b].push(e); }
      per[u.t] = { uniq: ch.map(c => { c.sort((a, b) => a.at - b.at || a.note - b.note); drop += Math.max(0, c.length - 128); return { ev: c }; }), idx: ch.map((_, i) => i) };
    }
    best = { C, nch, per, drop, cut: true };
  }
  const { C, nch, per } = best, cs = C * barSteps, out = [], w8 = v => out.push(v & 255), w16 = v => { w8(v); w8(v >> 8); };
  const wf = v => { const b = new Uint8Array(4); new DataView(b.buffer).setFloat32(0, v, true); out.push(...b); };
  [0x47, 0x42, 0x50, 0x4A].forEach(w8); w8(2); wf(Math.round(600000000 / (M.tempo || 500000)) / 10);
  for (let t = 0; t < 8; t++) {
    w8(t === 3 ? 1 : 0); w8(8); w8(1); w8(0); for (let i = 0; i < 16; i++) wf(0);
    wf(t === 3 ? 1.0 : 0.5); wf(0.5); wf(0); wf(0.1); w8(0); w8(0); w8(0);
  }
  const pats = []; let tot = 0;
  for (const u of use) per[u.t].uniq.forEach((p, i) => { pats.push([u.t, i, p.ev.slice(0, 128).map(e => ({ ...e, at: e.at % (C * barTk) }))]); });
  w16(pats.length);
  for (const [t, i, ev] of pats) {
    w8(t); w8(i); w16(cs); w16(ev.length); w8(0);
    for (const e of ev) { w16(e.at); w16(Math.min(e.len, cs * 96 - e.at)); w8(e.note); w8(e.vel); w8(0); w8(1); tot++; }
  }
  const ent = []; let prev = '';
  for (let b = 0; b < nch; b++) {
    const pat = [0, 1, 2, 3, 4].map(t => per[t] ? per[t].idx[b] : 0), k = pat.join(',');
    if (k !== prev) ent.push([b * C, pat]); prev = k;
  }
  w16(ent.length); w16(nch * C);
  for (const [bar, pat] of ent) { w16(bar); w8(0); for (let t = 0; t < 8; t++) w8(t < 5 ? pat[t] : 0); }
  return { f: new Uint8Array(out), info: { n: use.reduce((a, u) => a + u.g.ev.length, 0), tracks: use.length, bars: nch * C, C, dropped: best.drop, cut: !!best.cut, more: gs.length - use.length - (drums ? 0 : 0), bpm: Math.round(600000000 / (M.tempo || 500000)) / 10 } };
}
function midiToProject() {
  pick((d, nm) => {
    try {
      const M = m2Parse(d); if (!M || !M.notes.length) { log(L('m2Bad'), 'bad'); return; }
      const B = m2Build(M); if (!B) { log(L('m2Bad'), 'bad'); return; }
      const i = B.info, base = (nm || 'song').replace(/\.[^.]*$/, '').replace(/[\\/:*?"<>|]/g, '-') || 'song';
      S3P_LAST = { f: B.f, name: base + '.s3p' };
      log(s3pFmt(L('m2Done'), { n: i.n, t: i.tracks, b: i.bars, c: i.C, bpm: i.bpm }) + (i.dropped ? ' ' + s3pFmt(L('m2Drop'), { d: i.dropped }) : '') + (i.cut ? ' ' + L('m2Cut') : ''), i.dropped || i.cut ? 'warn' : 'ok');
      drawProjects();
    } catch (e) { fail(e); }
  }, '.mid,.midi');
}
