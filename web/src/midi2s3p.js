/* SPDX-License-Identifier: GPL-3.0-only
 * SLOOP 3 editors: a MIDI file (.mid) turned into a project file (.s3p), here in the page (nothing is sent). It goes to the
 * PROJECT PREVIEW, from where it is sent to the keyboard or kept as a file. The project is written as format 7 (tempo,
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
  const bpm0 = 60000000 / (M.tempo || 500000), rawBars = Math.ceil(last / barTk);
  let f = 1;                                                /* a long song: its time packed f times tighter, the tracks' DIV set to 1/f (they run f times slower): it fits whole, at its own tempo */
  while (f < 8 && Math.ceil(rawBars / f) > 64) f *= 2;
  if (f > 1) for (const u of use) for (const e of u.g.ev) { e.at = Math.round(e.at / f); if (!u.g.dr) e.len = Math.max(8, Math.round(e.len / f)); }
  last = 0; for (const u of use) for (const e of u.g.ev) last = Math.max(last, e.at + 1);
  const bars = Math.max(1, Math.ceil(last / barTk)), maxB = Math.max(1, Math.floor(128 / barSteps)), cutBars = bars > 64;
  const nb = Math.min(bars, 64), byBar = {};                /* each track's notes by bar */
  for (const u of use) { const a = Array.from({ length: nb }, () => []); for (const e of u.g.ev) { const b = Math.floor(e.at / barTk); if (b < nb) a[b].push(e); } byBar[u.t] = a; }
  /* a plan: the song cut into chunks [from, to) (the same for every track), each track's chunks made patterns, equal ones shared */
  const make = cuts => {
    const per = {}; let drop = 0, ok = true, done = nb;
    for (const u of use) per[u.t] = { uniq: [], idx: [] };
    for (let c = 0; c < cuts.length && ok; c++) {
      const [s0, e0] = cuts[c], add = {};
      for (const u of use) {
        const ev = []; for (let b = s0; b < e0; b++) for (const e of byBar[u.t][b]) ev.push({ ...e, at: e.at - s0 * barTk });
        ev.sort((x, y) => x.at - y.at || x.note - y.note);
        const key = e0 - s0 + '|' + ev.map(e => e.at + ',' + e.len + ',' + e.note + ',' + e.vel).join(';'), P = per[u.t];
        let j = P.uniq.findIndex(x => x.key === key);
        if (j < 0) { if (P.uniq.length >= 8) { ok = false; break; } add[u.t] = { key, ev, steps: (e0 - s0) * barSteps }; j = P.uniq.length; }
        else add[u.t] = null;
        add['i' + u.t] = j;
      }
      if (!ok) { done = s0; break; }
      for (const u of use) { const P = per[u.t]; if (add[u.t]) { P.uniq.push(add[u.t]); drop += Math.max(0, add[u.t].ev.length - 128); } P.idx.push(add['i' + u.t]); }
    }
    return { cuts: cuts.filter(c => c[0] < done), per, drop, done, cut: !ok };
  };
  let best = null;
  for (const C of [1, 2, 4, 8]) {                            /* equal chunks of C bars: the repeats are shared */
    if (C > maxB) continue;
    const cuts = []; for (let b = 0; b < nb; b += C) cuts.push([b, Math.min(nb, b + C)]);
    const r = make(cuts); r.C = C; if (!best || (!r.cut && best.cut) || (r.cut === best.cut && r.drop < best.drop)) best = r;
  }
  if (best.drop || best.cut) {                               /* a dense song: chunks as long as 128 notes a track and 8 bars allow */
    const cuts = []; let s0 = 0;
    while (s0 < nb) { let e0 = s0 + 1;
      while (e0 < nb && e0 - s0 < maxB && use.every(u => { let n = 0; for (let b = s0; b <= e0; b++) n += byBar[u.t][b].length; return n <= 128; })) e0++;
      cuts.push([s0, e0]); s0 = e0; }
    const r = make(cuts); r.C = 0; if ((!r.cut && best.cut) || (r.cut === best.cut && r.drop < best.drop)) best = r;
  }
  const { per, cuts } = best, out = [], w8 = v => out.push(v & 255), w16 = v => { w8(v); w8(v >> 8); };
  const wf = v => { const b = new Uint8Array(4); new DataView(b.buffer).setFloat32(0, v, true); out.push(...b); };
  [0x47, 0x42, 0x50, 0x4A].forEach(w8); w8(7); wf(Math.max(30, Math.min(300, Math.round(bpm0 * 10) / 10)));
  for (let t = 0; t < 8; t++) {
    w8(t === 3 ? 1 : 0); w8(8); w8(1); w8(0); for (let i = 0; i < 24; i++) wf(0);
    wf(t === 3 ? 1.0 : 0.5); wf(0.5); wf(0); wf(0.1); w8(0); w8(0); w8(0);
  }
  const pats = []; for (const u of use) per[u.t].uniq.forEach((p, i) => pats.push([u.t, i, p]));
  w16(pats.length);
  for (const [t, i, p] of pats) {
    const ev = p.ev.slice(0, 128); w8(t); w8(i); w16(p.steps); w16(ev.length); w8(0);
    for (const e of ev) { w16(e.at); w16(Math.max(1, Math.min(e.len, p.steps * 96 - e.at))); w8(e.note); w8(e.vel); w8(0); w8(1); }
  }
  const ent = []; let prev = '', total = 0;
  cuts.forEach(([s0, e0], c) => {
    const pat = [0, 1, 2, 3, 4].map(t => per[t] ? per[t].idx[c] : 0), k = pat.join(',');
    if (k !== prev) ent.push([s0, pat]); prev = k; total = e0;
  });
  w16(ent.length); w16(total * f);
  for (const [bar, pat] of ent) { w16(bar * f); w8(0); for (let t = 0; t < 8; t++) w8(t < 5 ? pat[t] : 0); }
  w8(0xFF); wf(0.45); wf(0.82); for (let t = 0; t < 8; t++) w8(0xFF);          /* 3: the effects as they come, no sound named */
  w8(0); for (let t = 0; t < 8; t++) w8(0);                                    /* 4: swing */
  for (let t = 0; t < 8; t++) { w8(0); w8(0); w8(0); w8(0); w8(64); }          /* 5: harmony (none, transpose 0) */
  w8(0); w8(0); w8(100); w8(0); for (let t = 0; t < 8; t++) w8(100);           /* 6: dust, duck, the master filter, fade; the track filters (100: none) */
  const DIVS = { 1: 2, 2: 4, 4: 6, 8: 7 };                                      /* 7: DIV 1/16, 1/8, 1/4, 1/2 of a step: the tracks run f times slower */
  for (let t = 0; t < 8; t++) { w8(DIVS[f]); w8(100); w8(0); for (let i = 0; i < 8; i++) w8(0); }
  w8(0);
  return { f: new Uint8Array(out), info: { n: use.reduce((a, u) => a + u.g.ev.length, 0), tracks: use.length, bars: total * f, C: best.C, dropped: best.drop, cut: best.cut || cutBars, fast: f, bpm: Math.round(bpm0 * 10) / 10 } };
}
function midiToProject() {
  pick((d, nm) => {
    try {
      const M = m2Parse(d); if (!M || !M.notes.length) { log(L('m2Bad'), 'bad'); return; }
      const B = m2Build(M); if (!B) { log(L('m2Bad'), 'bad'); return; }
      const i = B.info, base = (nm || 'song').replace(/\.[^.]*$/, '').replace(/[\\/:*?"<>|]/g, '-') || 'song';
      S3P_LAST = { f: B.f, name: base + '.s3p' };
      log(s3pFmt(L('m2Done'), { n: i.n, t: i.tracks, b: i.bars, c: i.C, bpm: i.bpm }) + (i.dropped ? ' ' + s3pFmt(L('m2Drop'), { d: i.dropped }) : '') + (i.fast > 1 ? ' ' + s3pFmt(L('m2Fast'), { f: i.fast }) : '') + (i.cut ? ' ' + L('m2Cut') : ''), i.dropped || i.cut ? 'warn' : 'ok');
      drawProjects();
    } catch (e) { fail(e); }
  }, '.mid,.midi');
}
