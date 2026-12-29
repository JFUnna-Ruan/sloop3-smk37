/* SPDX-License-Identifier: GPL-3.0-only
 * SLOOP 3 editors: the song of a project (.s3p) as a TIMELINE (a row for each track, a block for each song entry with its
 * pattern's notes), and the song exported as a MIDI file (.mid). Both read the project file here in the page (nothing is sent),
 * and show in the PROJECT PREVIEW. The layout read is app/project.c's (format 1..17, packed patterns of 15+).
 * Written for this project; the idea of a timeline view of a SLOOP song is the one seen in another SLOOP variant's web page. */
const TL_NUM = [2, 3, 1, 3, 1, 3, 1, 1, 1, 1], TL_DEN = [1, 2, 1, 4, 2, 8, 4, 8, 16, 32];   /* seq/seq.c: a DIV's time = tick × DEN / NUM */
const TL_BAR = 1536;                                                    /* a bar: 16 steps of 96 ticks, 384 ticks a quarter note */
const TL_COL = ['#4d7cf0', '#4cc36d', '#f0c040', '#f07030', '#b070e0'];
const TL_GM = [36, 35, 38, 39, 42, 46, 44, 37, 40, 41, 45, 49, 51, 70, 63, 56];   /* the 16 drum pads as General MIDI drums */
function tlRead(b) {                                                    /* a project's notes and song; null when it is not one */
  if (b.length < 16) return null;
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength), n = b.length;
  if (dv.getUint32(0, true) !== 0x4A504247) return null;
  const ver = b[4]; if (ver < 1 || ver > 17) return null;
  const P = { ver, bpm: dv.getFloat32(5, true), pats: [[], [], [], [], []], cur: [0, 0, 0, 0, 0], mute: [0, 0, 0, 0, 0], ent: [], len: 0, div: [2, 2, 2, 2, 2], gate: [100, 100, 100, 100, 100] };
  const np = ver >= 12 ? 48 : ver >= 5 ? 24 : 16;
  let o = 9;
  const u8 = () => (o < n ? b[o++] : (o++, 0)), u16 = () => { const v = o + 2 <= n ? dv.getUint16(o, true) : 0; o += 2; return v; };
  for (let t = 0; t < 8; t++) { o += 4 + 4 * np + 16; if (t < 5 && o + 3 <= n) { P.mute[t] = b[o] & 1; P.cur[t] = b[o + 2]; } o += 3; }
  const count = u16(), evb = ver >= 2 ? 8 : 6;
  for (let c = 0; c < count; c++) {
    if (o + 6 > n) return null;
    const t = u8(), i = u8(), steps = u16(), ne = u16(), nl = ver >= 2 ? u8() : 0, ev = [];
    if (ver >= 15) {
      const md = u8(), nb = u16(), end = o + nb;
      if (md === 0) for (let e = 0; e < ne; e++) { const k = o + 8 * e; ev.push({ tick: dv.getUint16(k, true), len: dv.getUint16(k + 2, true), note: b[k + 4] & 127, vel: b[k + 5] & 127, cond: b[k + 6], rat: b[k + 7] }); }
      else {
        let pt = 0, pv = 100, pl = 94, pn = 60, q = o;
        const rv = () => { let v = 0; for (let s = 0; s < 21; s += 7) { const x = b[q++]; v |= (x & 127) << s; if (!(x & 128)) return v; } return 0; };
        const gd = cc => { const v = cc >> 2; return (cc & 3) === 0 ? v * 96 : (cc & 3) === 1 ? v * 96 - 2 : v; };
        for (let e = 0; e < ne && q < end; e++) {
          const f = b[q++], note = (f & 15) === 15 ? b[q++] : pn + (f & 15) - 7;
          const tk = pt + ((f & 0x80) && e ? 0 : gd(rv())), vel = f & 0x40 ? b[q++] : pv, len = f & 0x20 ? gd(rv()) : pl;
          let cond = 0, rat = 1; if (f & 0x10) { cond = b[q++]; rat = b[q++]; }
          ev.push({ tick: tk, len, note: note & 127, vel: vel & 127, cond, rat }); pt = tk; pv = vel; pl = len; pn = note;
        }
      }
      o = end + nl * 3;
    } else {
      for (let e = 0; e < ne; e++) { const k = o + evb * e; ev.push({ tick: dv.getUint16(k, true), len: dv.getUint16(k + 2, true), note: b[k + 4] & 127, vel: b[k + 5] & 127, cond: ver >= 2 ? b[k + 6] : 0, rat: ver >= 2 ? b[k + 7] : 1 }); }
      o += ne * evb + nl * 3;
    }
    if (o > n) return null;
    if (t < 5 && i < 8) P.pats[t][i] = { steps, ev: ev.sort((a, c2) => a.tick - c2.tick) };
  }
  if (ver >= 2) {
    const sn = u16(); P.len = u16();
    for (let k = 0; k < sn && o + 11 <= n; k++) { const bar = u16(), mute = u8(), pat = []; for (let t = 0; t < 8; t++) pat.push(u8()); P.ent.push({ bar, mute, pat }); }
  }
  if (ver >= 3) o += 17; if (ver >= 4) o += 9; if (ver >= 5) o += 40; if (ver >= 6) o += 12;
  if (ver >= 7 && o + 88 <= n) for (let t = 0; t < 5; t++) { P.div[t] = Math.min(b[o + 11 * t], 9); P.gate[t] = b[o + 11 * t + 1] || 100; }
  return P;
}
/* the song as blocks: rows[track] = clips { bar, bars, pat, ev, plen, mute } (bars in bars, fractions allowed); total bars */
function tlModel(P) {
  const rows = [[], [], [], [], []], plen = (t, p) => p.steps * 96 * TL_DEN[P.div[t]] / TL_NUM[P.div[t]];
  let total = 0;
  if (P.ent.length) {
    const ent = P.ent.slice().sort((a, b) => a.bar - b.bar);
    ent.forEach((e, k) => {
      const end = k + 1 < ent.length ? ent[k + 1].bar : Math.max(P.len, e.bar + 1);
      if (end <= e.bar) return;
      for (let t = 0; t < 5; t++) { const p = P.pats[t][e.pat[t]]; if (p && p.ev.length) rows[t].push({ bar: e.bar, bars: end - e.bar, pat: e.pat[t], ev: p.ev, pl: plen(t, p), mute: (e.mute >> t) & 1, e: k }); }
      total = Math.max(total, end);
    });
  } else {
    for (let t = 0; t < 5; t++) { const p = P.pats[t][P.cur[t]]; if (p && p.ev.length) { const bars = plen(t, p) / TL_BAR; rows[t].push({ bar: 0, bars, pat: P.cur[t], ev: p.ev, pl: plen(t, p), mute: P.mute[t], e: 0 }); total = Math.max(total, bars); } }
    total = Math.max(1, Math.ceil(total));
  }
  return { rows, total, song: P.ent.length > 0 };
}
const tlT = M => SHOWN.filter(t => t < 5 && M.rows[t].length);       /* (the tracks with something to show, in the keyboard's order) */
function tlDraw(P, M) {                                                 /* a canvas: the bar ruler, a row for each track, the clips with their notes */
  const PX = 26, RH = 54, HH = 24, LW = 0, W = Math.max(300, Math.ceil(M.total * PX) + 2), TT = tlT(M), H = HH + TT.length * RH, dpr = window.devicePixelRatio || 1;
  const cv = el('canvas'); cv.width = W * dpr; cv.height = H * dpr; cv.style.cssText = 'width:' + W + 'px;height:' + H + 'px;display:block';
  const g = cv.getContext('2d'); g.scale(dpr, dpr); g.font = '11px sans-serif'; g.textBaseline = 'middle';
  const css = getComputedStyle(document.body), fg = css.color || '#ddd';
  g.fillStyle = 'rgba(128,128,128,.12)'; g.fillRect(0, 0, W, H);
  for (let b = 0; b <= M.total; b++) {
    const x = LW + b * PX + 0.5; g.strokeStyle = b % 4 === 0 ? 'rgba(128,128,128,.55)' : 'rgba(128,128,128,.22)'; g.beginPath(); g.moveTo(x, b % 4 === 0 ? 2 : HH - 6); g.lineTo(x, H); g.stroke();
    if (b % 4 === 0 && b < M.total) { g.fillStyle = fg; g.globalAlpha = .75; g.fillText(String(b + 1), x + 3, HH / 2); g.globalAlpha = 1; }
  }
  TT.forEach((t, ri) => {
    const y0 = HH + ri * RH, col = TL_COL[ri % 5]; g.strokeStyle = 'rgba(128,128,128,.3)'; g.beginPath(); g.moveTo(0, y0 + .5); g.lineTo(W, y0 + .5); g.stroke();
    for (const c of M.rows[t]) {
      const x0 = LW + c.bar * PX + 1, w = c.bars * PX - 2; if (w < 2) continue;
      const lo = Math.min(...c.ev.map(e => e.note)), hi = Math.max(...c.ev.map(e => e.note)), top = y0 + 14, hh = RH - 20;
      g.globalAlpha = c.mute ? .35 : 1; g.fillStyle = col; g.fillRect(x0, y0 + 3, w, 5);
      g.fillStyle = 'rgba(0,0,0,.32)'; g.fillRect(x0, y0 + 8, w, RH - 12); g.fillStyle = col; g.globalAlpha = (c.mute ? .35 : 1) * .2; g.fillRect(x0, y0 + 8, w, RH - 12); g.globalAlpha = c.mute ? .35 : 1;
      g.save(); g.beginPath(); g.rect(x0, y0 + 8, w, RH - 12); g.clip(); g.fillStyle = '#fff';
      for (let s = 0; s * c.pl < c.bars * TL_BAR; s++) for (const e of c.ev) {
        const k = (s * c.pl + e.tick * TL_DEN[P.div[t]] / TL_NUM[P.div[t]]) / TL_BAR * PX; if (k > w) break;
        const y = t === 3 ? top + hh * (e.note & 15) / 15 : top + hh * (hi === lo ? .5 : 1 - (e.note - lo) / (hi - lo)), l = Math.max(2, Math.min(e.len * TL_DEN[P.div[t]] / TL_NUM[P.div[t]] / TL_BAR * PX, 40));
        g.globalAlpha = (c.mute ? .35 : 1) * .9; g.fillRect(x0 + k, y - 1, l, 2);
      }
      g.restore(); g.globalAlpha = c.mute ? .6 : 1; g.fillStyle = fg; if (w > 18) g.fillText('P' + (c.pat + 1), x0 + 3, y0 + 8 + 8); g.globalAlpha = 1;
    }
  });
  return cv;
}
function tlCard(c, P) {                                                 /* the timeline and its MIDI button, in a card of the preview */
  const M = tlModel(P); if (M.rows.every(r => !r.length)) return;
  const h = el('div', '', L('tlTitle')); h.style.cssText = 'font-weight:700;margin:12px 0 4px'; c.appendChild(h);
  const box = el('div'); box.style.cssText = 'display:flex;gap:8px;align-items:stretch;max-width:100%';
  const lab = el('div'); lab.style.cssText = 'flex:0 0 auto;padding-top:24px;font-size:12px';
  tlT(M).forEach((t, ri) => { const d = el('div', '', trkName(t)); d.style.cssText = 'height:54px;line-height:54px;font-weight:700;padding-right:6px;white-space:nowrap;border-left:4px solid ' + TL_COL[ri % 5] + ';padding-left:6px'; lab.appendChild(d); });
  const sc = el('div'); sc.style.cssText = 'overflow-x:auto;flex:1 1 auto;min-width:0'; sc.appendChild(tlDraw(P, M));
  box.append(lab, sc); c.appendChild(box);
  c.appendChild(el('div', 'dim', L(M.song ? 'tlHelpS' : 'tlHelp')));
  const r = el('div', 'tools'); r.style.marginTop = '6px'; r.appendChild(button(L('tlMidi'), () => tlExport(P), 'sm')); c.appendChild(r);
}
/* ---- the song as a MIDI file: type 1, 384 ticks a quarter note, a conductor track then a track for each with notes (the drums on channel 10) */
function tlMidi(P) {
  const M = tlModel(P), trks = [], vl = v => { const o = [v & 127]; while ((v >>= 7)) o.unshift((v & 127) | 128); return o; };
  const bytes = a => Array.from(a), meta = (ty, d) => [0xFF, ty, ...vl(d.length), ...d];
  const us = Math.round(60000000 / Math.min(Math.max(P.bpm || 120, 20), 400));
  const cond = [0, ...meta(0x51, [us >> 16 & 255, us >> 8 & 255, us & 255]), 0, ...meta(0x58, [4, 2, 24, 8])];
  { let at = 0; for (const x of (P.secs || []).slice().sort((a, b) => a.s - b.s)) { const tk = x.s * TL_BAR; cond.push(...vl(tk - at), ...meta(0x06, bytes(new TextEncoder().encode(x.name))));  at = tk; } cond.push(0, ...meta(0x2F, [])); }
  trks.push(cond);
  for (let t = 0; t < 5; t++) {
    if (!M.rows[t].length) continue;
    const ch = t === 3 ? 9 : t < 3 ? t : 3, ev = [];                   /* [tick, 0 off | 1 on, note, vel] */
    const num = TL_NUM[P.div[t]], den = TL_DEN[P.div[t]], gate = P.gate[t];
    for (const c of M.rows[t]) {
      if (c.mute) continue;
      const a0 = c.bar * TL_BAR, a1 = (c.bar + c.bars) * TL_BAR;
      for (let s = 0; a0 + s * c.pl < a1; s++) for (const e of c.ev) {
        const nr = Math.min(Math.max(e.rat & 7, 1), 4), gap = 96 / nr;
        let l = nr > 1 ? (e.len < gap ? e.len : Math.floor(gap * 3 / 4)) : e.len; if (gate !== 100) l = Math.max(4, Math.floor(l * gate / 100));
        const note = t === 3 ? TL_GM[e.note & 15] : e.note;
        for (let h = 0; h < nr; h++) {
          const on = Math.round(a0 + s * c.pl + (e.tick + h * gap) * den / num); if (on >= a1) continue;
          const off = Math.min(Math.max(Math.round(a0 + s * c.pl + (e.tick + h * gap + l) * den / num), on + 1), a1);
          const vel = Math.max(1, Math.min(127, Math.floor(e.vel * (8 - h) / 8)));
          ev.push([on, 1, note, vel], [off, 0, note, 0]);
        }
      }
    }
    ev.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    const nm = Array.from(new TextEncoder().encode(trkName(t))), tr = [0, ...meta(0x03, nm)];
    let last = 0; for (const [tk, on, note, vel] of ev) { tr.push(...vl(tk - last), (on ? 0x90 : 0x80) | ch, note, on ? vel : 0); last = tk; }
    tr.push(0, ...meta(0x2F, [])); trks.push(tr);
  }
  const out = [0x4D, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, 0, trks.length, 1, 0x80];     /* 384 = 0x0180 */
  for (const tr of trks) out.push(0x4D, 0x54, 0x72, 0x6B, tr.length >>> 24 & 255, tr.length >> 16 & 255, tr.length >> 8 & 255, tr.length & 255, ...tr);
  return new Uint8Array(out);
}
async function tlExport(P) {
  try {
    const base = (S3P_LAST && S3P_LAST.name ? S3P_LAST.name : 'sloop3').replace(/\.[^.]*$/, '') + '.mid';
    const t = await askSave(base, '.mid', 'MIDI'); if (!t) return;
    const nm = await putSave(t, tlMidi(P)); log(nm + ' ✓', 'ok');
  } catch (e) { fail(e); }
}
async function tlLive() {                                               /* the project now on the keyboard, to the preview */
  try { const f = await fileRead(2, 0); S3P_LAST = { f, name: 'keyboard', live: true }; drawProjects(); } catch (e) { fail(e); }
}
