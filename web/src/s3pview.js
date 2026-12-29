/* SPDX-License-Identifier: GPL-3.0-only
 * SLOOP 3 - SMK-37 editor only (tools/mkeditor.py --smk37): a PREVIEW of a project file (.s3p), read here in the page
 * (nothing is sent): the tempo, which tracks have notes, each track's sound and engine, the patterns used, the song.
 * The layout is app/project.c's (format 1..17): the header, 8 track blocks, the patterns (their headers only), the song,
 * then the sections added by each format up to the sound ids. */
words({
  prevSend: 'SEND TO THE SMK-37', prevP: 'PREVIEW…', prevTitle: 'Project preview', prevHelp: 'Pick a project file (.s3p) to see what is in it, before it goes to the keyboard: tempo, tracks with notes, each track\'s sound, patterns, song. Nothing is sent. ⇧ FILE also shows this summary before it asks.',
  prevCols: ['Track', 'Sound', 'Engine', 'Patterns', 'Notes'], prevSum: '{bpm} BPM · {n} of 5 tracks with notes · {p} patterns · {ev} notes', prevSong: 'Song: {n} entries', prevMute: 'muted', prevEdit: 'edited', prevOwn: '+{n} own sounds',
  prevBad: 'This is not a SLOOP 3 project file.', prevNew: 'A newer format (v{v}) than this page reads: the summary may be incomplete.', prevNone: '(no notes)', prevFile: 'File: {f}, {k} KB, format {v}', prevClear: 'CLEAR PREVIEW', prevNoNames: 'Connect to see the sounds\' names.'
}, {
  prevSend: 'ENVOYER AU SMK-37', prevP: 'APERÇU…', prevTitle: 'Aperçu du projet', prevHelp: 'Choisis un fichier de projet (.s3p) pour voir ce qu\'il contient, avant de l\'envoyer au clavier : tempo, pistes avec des notes, son de chaque piste, patterns, song. Rien n\'est envoyé. ⇧ FICHIER montre aussi ce résumé avant de demander.',
  prevCols: ['Piste', 'Son', 'Moteur', 'Patterns', 'Notes'], prevSum: '{bpm} BPM · {n} pistes sur 5 avec des notes · {p} patterns · {ev} notes', prevSong: 'Song : {n} entrées', prevMute: 'muette', prevEdit: 'modifié', prevOwn: '+{n} sons propres',
  prevBad: 'Ce n\'est pas un fichier de projet SLOOP 3.', prevNew: 'Un format plus récent (v{v}) que celui que cette page lit : le résumé peut être incomplet.', prevNone: '(pas de notes)', prevFile: 'Fichier : {f}, {k} Ko, format {v}', prevClear: 'EFFACER L\'APERÇU', prevNoNames: 'Connecte-toi pour voir les noms des sons.'
}, {
  prevSend: 'MANDAR AL SMK-37', prevP: 'VISTA PREVIA…', prevTitle: 'Vista previa del proyecto', prevHelp: 'Elige un archivo de proyecto (.s3p) para ver qué lleva, antes de mandarlo al teclado: tempo, pistas con notas, el sonido de cada pista, patrones, canción. No se envía nada. ⇧ ARCHIVO también muestra este resumen antes de preguntar.',
  prevCols: ['Pista', 'Sonido', 'Motor', 'Patrones', 'Notas'], prevSum: '{bpm} BPM · {n} de 5 pistas con notas · {p} patrones · {ev} notas', prevSong: 'Canción: {n} entradas', prevMute: 'silenciada', prevEdit: 'editado', prevOwn: '+{n} sonidos propios',
  prevBad: 'No es un archivo de proyecto de SLOOP 3.', prevNew: 'Un formato más nuevo (v{v}) que el que lee esta página: el resumen puede estar incompleto.', prevNone: '(sin notas)', prevFile: 'Archivo: {f}, {k} KB, formato {v}', prevClear: 'QUITAR LA VISTA PREVIA', prevNoNames: 'Conecta para ver los nombres de los sonidos.'
});
Object.assign(T.de, {
  prevSend: 'AN DIE SMK-37 SENDEN', prevP: 'VORSCHAU…', prevTitle: 'Projektvorschau', prevHelp: 'Wähle eine Projektdatei (.s3p), um zu sehen, was darin ist, bevor sie an die Tastatur geht: Tempo, Spuren mit Noten, Sound jeder Spur, Patterns, Song. Es wird nichts gesendet. ⇧ DATEI zeigt diese Übersicht auch vor der Rückfrage.',
  prevCols: ['Spur', 'Sound', 'Engine', 'Patterns', 'Noten'], prevSum: '{bpm} BPM · {n} von 5 Spuren mit Noten · {p} Patterns · {ev} Noten', prevSong: 'Song: {n} Einträge', prevMute: 'stumm', prevEdit: 'geändert', prevOwn: '+{n} eigene Sounds',
  prevBad: 'Das ist keine SLOOP-3-Projektdatei.', prevNew: 'Ein neueres Format (v{v}), als diese Seite liest: die Übersicht kann unvollständig sein.', prevNone: '(keine Noten)', prevFile: 'Datei: {f}, {k} KB, Format {v}', prevClear: 'VORSCHAU LÖSCHEN', prevNoNames: 'Verbinde dich, um die Namen der Sounds zu sehen.'
});
Object.assign(T.it, {
  prevSend: 'INVIA ALLA SMK-37', prevP: 'ANTEPRIMA…', prevTitle: 'Anteprima del progetto', prevHelp: 'Scegli un file di progetto (.s3p) per vedere cosa contiene, prima di mandarlo alla tastiera: tempo, tracce con note, suono di ogni traccia, pattern, song. Non viene inviato nulla. ⇧ FILE mostra questo riepilogo anche prima di chiedere.',
  prevCols: ['Traccia', 'Suono', 'Motore', 'Pattern', 'Note'], prevSum: '{bpm} BPM · {n} tracce su 5 con note · {p} pattern · {ev} note', prevSong: 'Song: {n} voci', prevMute: 'muta', prevEdit: 'modificato', prevOwn: '+{n} suoni propri',
  prevBad: 'Questo non è un file di progetto di SLOOP 3.', prevNew: 'Un formato più recente (v{v}) di quello che legge questa pagina: il riepilogo può essere incompleto.', prevNone: '(nessuna nota)', prevFile: 'File: {f}, {k} KB, formato {v}', prevClear: 'RIMUOVI ANTEPRIMA', prevNoNames: 'Connettiti per vedere i nomi dei suoni.'
});
Object.assign(T.pt, {
  prevSend: 'ENVIAR PARA O SMK-37', prevP: 'PRÉ-VISUALIZAR…', prevTitle: 'Pré-visualização do projeto', prevHelp: 'Escolhe um ficheiro de projeto (.s3p) para ver o que leva, antes de o mandar ao teclado: andamento, pistas com notas, o som de cada pista, padrões, canção. Não se envia nada. ⇧ FICHEIRO também mostra este resumo antes de perguntar.',
  prevCols: ['Pista', 'Som', 'Motor', 'Padrões', 'Notas'], prevSum: '{bpm} BPM · {n} de 5 pistas com notas · {p} padrões · {ev} notas', prevSong: 'Canção: {n} entradas', prevMute: 'silenciada', prevEdit: 'editado', prevOwn: '+{n} sons próprios',
  prevBad: 'Não é um ficheiro de projeto do SLOOP 3.', prevNew: 'Um formato mais novo (v{v}) do que esta página lê: o resumo pode estar incompleto.', prevNone: '(sem notas)', prevFile: 'Ficheiro: {f}, {k} KB, formato {v}', prevClear: 'LIMPAR A PRÉ-VISUALIZAÇÃO', prevNoNames: 'Liga para ver os nomes dos sons.'
});
Object.assign(T.ru, {
  prevSend: 'ОТПРАВИТЬ НА SMK-37', prevP: 'ПРОСМОТР…', prevTitle: 'Просмотр проекта', prevHelp: 'Выберите файл проекта (.s3p), чтобы увидеть, что в нём, до отправки на клавиатуру: темп, дорожки с нотами, звук каждой дорожки, паттерны, песня. Ничего не отправляется. ⇧ ФАЙЛ тоже показывает эту сводку перед вопросом.',
  prevCols: ['Дорожка', 'Звук', 'Движок', 'Паттерны', 'Ноты'], prevSum: '{bpm} BPM · {n} из 5 дорожек с нотами · паттернов: {p} · нот: {ev}', prevSong: 'Песня: записей {n}', prevMute: 'выключена', prevEdit: 'изменён', prevOwn: '+{n} своих звуков',
  prevBad: 'Это не файл проекта SLOOP 3.', prevNew: 'Формат новее (v{v}), чем читает эта страница: сводка может быть неполной.', prevNone: '(нет нот)', prevFile: 'Файл: {f}, {k} КБ, формат {v}', prevClear: 'УБРАТЬ ПРОСМОТР', prevNoNames: 'Подключитесь, чтобы увидеть названия звуков.'
});
Object.assign(T.zh, {
  prevSend: '发送到 SMK-37', prevP: '预览…', prevTitle: '工程预览', prevHelp: '选择一个工程文件（.s3p），在发送到键盘之前查看其中内容：速度、有音符的轨道、每条轨道的音色、模式、歌曲。不会发送任何内容。⇧ 文件 在询问前也会显示此摘要。',
  prevCols: ['轨道', '音色', '引擎', '模式', '音符'], prevSum: '{bpm} BPM · 5 条轨道中有 {n} 条有音符 · {p} 个模式 · {ev} 个音符', prevSong: '歌曲：{n} 项', prevMute: '已静音', prevEdit: '已编辑', prevOwn: '+{n} 个专属音色',
  prevBad: '这不是 SLOOP 3 工程文件。', prevNew: '格式（v{v}）比本页能读取的更新：摘要可能不完整。', prevNone: '（没有音符）', prevFile: '文件：{f}，{k} KB，格式 {v}', prevClear: '清除预览', prevNoNames: '连接后可看到音色名称。'
});
Object.assign(T.ja, {
  prevSend: 'SMK-37 に送る', prevP: 'プレビュー…', prevTitle: 'プロジェクトのプレビュー', prevHelp: 'プロジェクトファイル（.s3p）を選ぶと、キーボードに送る前に中身を確認できます。テンポ、ノートのあるトラック、各トラックの音色、パターン、ソング。何も送信されません。⇧ ファイル でも確認の前にこの概要を表示します。',
  prevCols: ['トラック', '音色', 'エンジン', 'パターン', 'ノート'], prevSum: '{bpm} BPM · 5 トラック中 {n} トラックにノート · パターン {p} · ノート {ev}', prevSong: 'ソング：{n} 件', prevMute: 'ミュート', prevEdit: '編集済み', prevOwn: '+{n} 個の専用音色',
  prevBad: 'SLOOP 3 のプロジェクトファイルではありません。', prevNew: 'このページが読める形式（v{v}）より新しい形式です。概要が不完全な場合があります。', prevNone: '（ノートなし）', prevFile: 'ファイル：{f}、{k} KB、形式 {v}', prevClear: 'プレビューを消す', prevNoNames: '接続すると音色名が表示されます。'
});

/* a project file's summary; null when it is not one */
function s3pInfo(b) {
  if (b.length < 16) return null;
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength), n = b.length;
  if (dv.getUint32(0, true) !== 0x4A504247) return null;                       /* "GBPJ" */
  const ver = b[4], R = { ver, size: n, bpm: dv.getFloat32(5, true), trk: [], pats: [], songN: 0, ok: true };
  if (ver < 1) return null;
  const np = ver >= 12 ? 48 : ver >= 5 ? 24 : 16;
  let o = 9;
  const u16o = p => (p + 2 <= n ? dv.getUint16(p, true) : 0), more = k => o + k <= n;
  for (let t = 0; t < 8; t++) {
    if (!more(4 + 4 * np + 16 + 3)) { R.ok = false; break; }
    const eng = b[o]; o += 4 + 4 * np + 16;
    R.trk.push({ eng, mute: b[o] & 1, cur: b[o + 2], ev: 0, pats: 0, own: 0, id: -1, edited: false }); o += 3;
  }
  if (R.ok) {
    const count = u16o(o); o += 2;
    const evb = ver >= 2 ? 8 : 6;
    for (let c = 0; c < count && R.ok; c++) {
      if (!more(7)) { R.ok = false; break; }
      const t = b[o], i = b[o + 1], steps = u16o(o + 2), ne = u16o(o + 4), nl = ver >= 2 ? b[o + 6] : 0;
      o += ver >= 2 ? 7 : 6;
      if (ver >= 15) { const nb = u16o(o + 1); o += 3 + nb + nl * 3; } else o += ne * evb + nl * 3;
      if (o > n) { R.ok = false; break; }
      R.pats.push({ t, i, steps, ne });
      if (t < 8 && R.trk[t]) { R.trk[t].ev += ne; if (ne) R.trk[t].pats++; }
    }
  }
  const skip = k => { if (R.ok && o + k <= n) o += k; else R.ok = false; };
  if (R.ok && ver >= 2) { const sn = u16o(o); R.songN = sn; skip(4 + sn * 11); }
  if (R.ok && ver >= 3) { skip(9); if (R.ok) { for (let t = 0; t < 8; t++) if (b[o + t] !== 0xFF) R.trk[t].id = b[o + t]; skip(8); } }
  if (R.ok && ver >= 4) skip(9);
  if (R.ok && ver >= 5) skip(40);
  if (R.ok && ver >= 6) skip(12);
  if (R.ok && ver >= 7) skip(89);
  if (R.ok && ver >= 8) skip(272);
  if (R.ok && ver >= 9) skip(16);
  if (R.ok && ver >= 10) skip(8);
  if (R.ok && ver >= 11) for (let t = 0; t < 5 && R.ok; t++) {
    const m = u16o(o); skip(2);
    for (let i = 0; i < 16 && R.ok; i++) if ((m >> i) & 1) { skip((ver >= 13 ? 56 : ver >= 12 ? 55 : 31) + (t === 3 ? 34 : 0)); R.trk[t].own++; }
  }
  if (R.ok && ver >= 13) {
    skip(80);
    if (R.ok && o + 16 <= n) for (let t = 0; t < 8; t++) { const v = u16o(o + 2 * t); if (v !== 0xFFFF) { R.trk[t].id = v & 0x7FFF; R.trk[t].edited = !!(v & 0x8000); } }
  }
  return R;
}
const s3pFmt = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k] !== undefined ? o[k] : m);
const s3pName = tk => {
  const p = tk.id >= 0 ? NAMES.presets.find(x => x.i === tk.id) : null;
  return p ? p.name : tk.id >= 0 ? '#' + tk.id : '';
};
/* the rows in the order the keyboard shows them (the 4 synths, then the drums) */
const s3pRows = R => SHOWN.filter(t => R.trk[t]).map(t => ({ t, tk: R.trk[t] }));
function s3pSummary(R) {
  const used = s3pRows(R).filter(r => r.tk.ev > 0);
  return { n: used.length, p: R.pats.filter(p => p.ne > 0 && p.t < 5).length, ev: used.reduce((a, r) => a + r.tk.ev, 0), used };
}
/* the text put before the question when a project file is about to replace the keyboard's */
function s3pText(f) {
  const R = s3pInfo(f); if (!R) return '';
  const S = s3pSummary(R);
  return '\n\n' + s3pFmt(L('prevSum'), { bpm: R.bpm.toFixed(R.bpm % 1 ? 1 : 0), n: S.n, p: S.p, ev: S.ev }) + '\n' +
    S.used.map(r => trkName(r.t) + ': ' + (s3pName(r.tk) || ENGINES[r.tk.eng] || '?')).join('\n');
}
let S3P_LAST = null;
function s3pCard(P) {
  const c = card(P, L('prevTitle'), '', L('prevHelp'), 'wide'), { f, name } = S3P_LAST, R = s3pInfo(f);
  if (!R) { c.appendChild(el('div', 'bad', L('prevBad'))); }
  else {
    const S = s3pSummary(R);
    c.appendChild(el('div', 'dim', s3pFmt(L('prevFile'), { f: name, k: (f.length / 1024).toFixed(1), v: R.ver })));
    const h = el('div', '', s3pFmt(L('prevSum'), { bpm: R.bpm.toFixed(R.bpm % 1 ? 1 : 0), n: S.n, p: S.p, ev: S.ev }) + (R.songN ? ' · ' + s3pFmt(L('prevSong'), { n: R.songN }) : ''));
    h.style.cssText = 'font-weight:700;margin:6px 0'; c.appendChild(h);
    const tb = el('table', 'tbl'); tb.style.cssText = 'border-collapse:collapse;width:100%;max-width:760px';
    const hr = el('tr'); for (const x of L('prevCols')) { const th = el('th', 'dim', x); th.style.cssText = 'text-align:left;padding:3px 10px 3px 0'; hr.appendChild(th); } tb.appendChild(hr);
    for (const { t, tk } of s3pRows(R)) {
      const tr = el('tr'), nm = s3pName(tk);
      const cells = [trkName(t) + (tk.mute ? ' (' + L('prevMute') + ')' : ''),
        (nm || '?') + (tk.edited ? ' · ' + L('prevEdit') : '') + (tk.own ? ' · ' + s3pFmt(L('prevOwn'), { n: tk.own }) : ''),
        ENGINES[tk.eng] || '?', tk.ev ? String(tk.pats) : '', tk.ev ? String(tk.ev) : L('prevNone')];
      cells.forEach((x, i) => { const td = el('td', tk.ev ? '' : 'dim', x); td.style.cssText = 'padding:3px 10px 3px 0' + (i === 0 ? ';font-weight:700' : ''); tr.appendChild(td); });
      tb.appendChild(tr);
    }
    c.appendChild(tb);
    try { const TP = tlRead(f); if (TP) tlCard(c, TP); } catch (e) { /* no timeline for a file this page cannot read */ }
    if (!NAMES.presets.length) c.appendChild(el('div', 'dim', L('prevNoNames')));
    if (R.ver > 17) c.appendChild(el('div', 'warn', s3pFmt(L('prevNew'), { v: R.ver })));
  }
  const r = el('div', 'tools'); r.style.marginTop = '8px';
  if (R && !S3P_LAST.live) { const sb = button(L('prevSend'), async () => {
    if (!confirm(L('sureP'))) return;
    try { await fileWrite(0, 0, f); await retryBusy(() => refreshInfo(), 80); log(L('wrote'), 'ok');
      if (R.songN > 0) { try { await songRead(); if (!SONG.play) { await layerKey(BTN.SAVE, WHITE_KEY[12]); await songRead(); } if (SONG.play) log(L('songOn'), 'ok'); } catch (e2) { /* the song mode stays as it was */ } }
    } catch (e) { fail(e); }
  }, 'pri'); sb.disabled = !info; r.appendChild(sb); }
  r.appendChild(button(L('prevClear'), () => { S3P_LAST = null; drawProjects(); }, 'sm')); c.appendChild(r);
}
/* the PROJECTS page: each button of the saved project with what it does beside it (a grid), and what the top buttons do */
function s3pSlot(c, g, d, a, b, o, pv) {
  g.style.display = 'block'; d.style.cssText = 'width:100%;max-width:none;box-sizing:border-box';
  const gr = el('div'); gr.style.cssText = 'display:flex;flex-direction:column;gap:2px;margin-top:8px';
  for (const [btn, k] of [[a, 'projD1'], [b, 'projD2'], [o, 'projD3'], [pv, 'projD4'], [button(L('midiB'), midiToProject, 'sm'), 'projD5'], [button(L('sloopB'), sloopSongToProject, 'sm'), 'projD6'], [button(L('tlLive'), tlLive, 'sm'), 'projD7']]) {
    const t = el('div', 'dim', L(k)); t.style.cssText = 'font-size:12px;margin:0 0 8px 4px'; btn.style.alignSelf = 'flex-start'; gr.append(btn, t);
  }
  d.appendChild(gr); g.appendChild(d);
}
function s3pTop(c) { const t = el('div', 'dim', L('projTop')); t.style.cssText = 'white-space:pre-line;font-size:12px;margin:6px 0 8px'; c.appendChild(t); }
