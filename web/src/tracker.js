/* SPDX-License-Identifier: GPL-3.0-only
 * SLOOP 3 - SMK-37 editor only: the TRACKER page (in the way of OctaMED / FastTracker II): the song as rows of steps, a column
 * for each of the five tracks (note, velocity), the notes typed with the PC keyboard. It reads and writes the same
 * patterns the sequencer page does (patRead / patWrite); what a cell cannot show (length, condition, ratchet, locks) is kept. */
words({
  tab_tracker: 'Tracker', trSrc: 'Show', trPlay: '▶ playing', trLine: 'line', trOct: 'Octave', trStep: 'Step', trLen: 'Length', trVel: 'Vel',
  trFollow: 'follow', trNeed: 'Connect the keyboard to see the song as a tracker.', trSteps: 'steps',
  trHelp: 'Click a cell, then type. NOTE column: the keys Z S X D C V G B H N J M are C to B (the row above, Q 2 W 3 E R 5 T 6 Y 7 U, one octave up); on the drums the keys 0-9 A-F pick the pad. VEL column: two hex digits (01-7F). DELETE clears, the arrows and Tab move, PageUp / PageDown jump 16 rows, NumPad + and − change the octave, Ctrl+Z undoes. The three small fields at the right of each track hold the other notes of a chord (up to four per step). A track shorter than the longest repeats under it, dimmed, after a dashed line (these rows are not editable). A ~ marks a note off the step grid, a + more than four notes in the step: these stay as they are. The page and the sequencer are the same patterns.'
}, {
  tab_tracker: 'Tracker', trSrc: 'Voir', trPlay: '▶ en cours', trLine: 'ligne', trOct: 'Octave', trStep: 'Pas', trLen: 'Longueur', trVel: 'Vél',
  trFollow: 'suivre', trNeed: 'Connecte le clavier pour voir la song en tracker.', trSteps: 'pas',
  trHelp: 'Clique une cellule, puis tape. Colonne NOTE : les touches Z S X D C V G B H N J M sont do à si (la rangée du dessus, Q 2 W 3 E R 5 T 6 Y 7 U, une octave plus haut) ; à la batterie, les touches 0-9 A-F choisissent le pad. Colonne VEL : deux chiffres hexa (01-7F). SUPPR efface, les flèches et Tab déplacent, PageHaut / PageBas sautent 16 lignes, + et − du pavé changent l\'octave, Ctrl+Z annule. Un ~ marque une note hors grille, un + plus d\'une note dans le pas : elles restent telles quelles. Cette page et le séquenceur sont les mêmes patterns.'
}, {
  tab_tracker: 'Tracker', trSrc: 'Ver', trPlay: '▶ sonando', trLine: 'línea', trOct: 'Octava', trStep: 'Salto', trLen: 'Duración', trVel: 'Vel',
  trFollow: 'seguir', trNeed: 'Conecta el teclado para ver la canción en modo tracker.', trSteps: 'pasos',
  trHelp: 'Haz clic en una celda y escribe. Columna NOTA: las teclas Z S X D C V G B H N J M son do a si (la fila de arriba, Q 2 W 3 E R 5 T 6 Y 7 U, una octava más aguda); en la batería, las teclas 0-9 A-F eligen el pad. Columna VEL: dos dígitos hexadecimales (01-7F). SUPR borra, las flechas y Tab se mueven, AvPág / RePág saltan 16 filas, + y − del teclado numérico cambian la octava, Ctrl+Z deshace. Una ~ marca una nota fuera de la cuadrícula, un + más de una nota en el paso: se quedan como están. Esta página y el secuenciador son los mismos patterns.'
});
Object.assign(T.de, { tab_tracker: 'Tracker', trSrc: 'Zeigen', trPlay: '▶ läuft', trLine: 'Zeile', trOct: 'Oktave', trStep: 'Sprung', trLen: 'Länge', trVel: 'Vel', trFollow: 'folgen', trNeed: 'Verbinde das Keyboard, um den Song als Tracker zu sehen.', trSteps: 'Steps',
  trHelp: 'Zelle anklicken und tippen. Spalte NOTE: die Tasten Z S X D C V G B H N J M sind C bis H (die Reihe darüber, Q 2 W 3 E R 5 T 6 Y 7 U, eine Oktave höher); bei den Drums wählen 0-9 A-F das Pad. Spalte VEL: zwei Hex-Ziffern (01-7F). ENTF löscht, Pfeile und Tab bewegen, Bild auf/ab springen 16 Zeilen, Ziffernblock + und − ändern die Oktave, Strg+Z macht rückgängig. Ein ~ markiert eine Note neben dem Raster, ein + mehr als eine Note im Step: sie bleiben, wie sie sind. Diese Seite und der Sequencer sind dieselben Patterns.' });
Object.assign(T.it, { tab_tracker: 'Tracker', trSrc: 'Mostra', trPlay: '▶ in riproduzione', trLine: 'riga', trOct: 'Ottava', trStep: 'Salto', trLen: 'Durata', trVel: 'Vel', trFollow: 'segui', trNeed: 'Collega la tastiera per vedere il brano come tracker.', trSteps: 'step',
  trHelp: 'Clicca una cella e scrivi. Colonna NOTA: i tasti Z S X D C V G B H N J M sono do-si (la riga sopra, Q 2 W 3 E R 5 T 6 Y 7 U, un\'ottava più su); sulla batteria 0-9 A-F scelgono il pad. Colonna VEL: due cifre esadecimali (01-7F). CANC cancella, frecce e Tab spostano, Pag su / giù saltano 16 righe, + e − del tastierino cambiano l\'ottava, Ctrl+Z annulla. Una ~ indica una nota fuori griglia, un + più note nello step: restano come sono. Questa pagina e il sequencer sono gli stessi pattern.' });
Object.assign(T.pt, { tab_tracker: 'Tracker', trSrc: 'Ver', trPlay: '▶ tocando', trLine: 'linha', trOct: 'Oitava', trStep: 'Salto', trLen: 'Duração', trVel: 'Vel', trFollow: 'seguir', trNeed: 'Conecte o teclado para ver a música como tracker.', trSteps: 'passos',
  trHelp: 'Clique numa célula e digite. Coluna NOTA: as teclas Z S X D C V G B H N J M são dó a si (a fileira de cima, Q 2 W 3 E R 5 T 6 Y 7 U, uma oitava acima); na bateria, 0-9 A-F escolhem o pad. Coluna VEL: dois dígitos hexadecimais (01-7F). DELETE apaga, setas e Tab movem, Page Up / Down saltam 16 linhas, + e − do teclado numérico mudam a oitava, Ctrl+Z desfaz. Um ~ marca uma nota fora da grade, um + mais de uma nota no passo: ficam como estão. Esta página e o sequenciador são os mesmos patterns.' });
Object.assign(T.ru, { tab_tracker: 'Трекер', trSrc: 'Показать', trPlay: '▶ играет', trLine: 'строка', trOct: 'Октава', trStep: 'Шаг', trLen: 'Длина', trVel: 'Вел', trFollow: 'следить', trNeed: 'Подключите клавиатуру, чтобы увидеть песню в виде трекера.', trSteps: 'шагов',
  trHelp: 'Щёлкните ячейку и печатайте. Столбец NOTE: клавиши Z S X D C V G B H N J M — это до–си (ряд выше, Q 2 W 3 E R 5 T 6 Y 7 U, на октаву выше); на барабанах 0-9 A-F выбирают пад. Столбец VEL: две шестнадцатеричные цифры (01-7F). DELETE стирает, стрелки и Tab двигают, PageUp / PageDown прыгают на 16 строк, NumPad + и − меняют октаву, Ctrl+Z отменяет. ~ — нота вне сетки, + — несколько нот в шаге: они остаются как есть. Эта страница и секвенсор — одни и те же паттерны.' });
Object.assign(T.zh, { tab_tracker: 'Tracker', trSrc: '显示', trPlay: '▶ 正在播放', trLine: '行', trOct: '八度', trStep: '步进', trLen: '长度', trVel: '力度', trFollow: '跟随', trNeed: '连接键盘后才能以 Tracker 方式查看歌曲。', trSteps: '步',
  trHelp: '点击单元格后输入。NOTE 列：Z S X D C V G B H N J M 键对应 C 到 B（上一排 Q 2 W 3 E R 5 T 6 Y 7 U 高一个八度）；鼓轨上 0-9 A-F 选择打击垫。VEL 列：两位十六进制数（01-7F）。DELETE 清除，方向键和 Tab 移动，PageUp / PageDown 跳 16 行，小键盘 + 和 − 改变八度，Ctrl+Z 撤销。~ 表示不在步进网格上的音符，+ 表示一步里有多个音符：它们保持原样。本页与音序器使用的是同一批 pattern。' });
Object.assign(T.ja, { tab_tracker: 'トラッカー', trSrc: '表示', trPlay: '▶ 再生中', trLine: '行', trOct: 'オクターブ', trStep: '移動幅', trLen: '長さ', trVel: 'ベロ', trFollow: '追従', trNeed: 'キーボードを接続すると、曲をトラッカー形式で見られます。', trSteps: 'ステップ',
  trHelp: 'セルをクリックして入力します。NOTE列：Z S X D C V G B H N J M キーがドからシ（上の段 Q 2 W 3 E R 5 T 6 Y 7 U は1オクターブ上）。ドラムでは 0-9 A-F でパッドを選びます。VEL列：16進2桁（01-7F）。DELETEで消去、矢印とTabで移動、PageUp / PageDownで16行ジャンプ、テンキーの + と − でオクターブ変更、Ctrl+Zで元に戻します。~ はグリッド外のノート、+ は1ステップに複数のノートを示し、そのまま残ります。このページとシーケンサーは同じパターンを使います。' });

/* PLAY / STOP on the sequencer and the tracker pages (as on LIVE: the keyboard's own PLAY) */
const TRB = [];
function playBtn() { const b = button('▶ ' + L('play'), () => act(5, 2), 'grn'); b.classList.add('trplay'); TRB.push(b); b.textContent = LV && LV.playing ? '■ ' + L('stop') : '▶ ' + L('play'); b.classList.toggle('on', !!(LV && LV.playing)); return b; }
liveHooks.push(st => { for (const b of TRB) if (b.isConnected) { b.classList.toggle('on', !!st.playing); b.textContent = st.playing ? '■ ' + L('stop') : '▶ ' + L('play'); } });
{ const ds = drawSeq; drawSeq = function () { ds(); const r = $('tab_seq').firstChild; if (r) r.insertBefore(playBtn(), r.firstChild); }; }
const TR = { src: 'play', P: {}, r: 0, c: 0, f: 0, oct: 4, step: 1, len: 1, vel: 100, follow: true, buf: -1, hist: [], cells: [], ph: [], tm: {} };
const TR_SEMI = { KeyZ: 0, KeyS: 1, KeyX: 2, KeyD: 3, KeyC: 4, KeyV: 5, KeyG: 6, KeyB: 7, KeyH: 8, KeyN: 9, KeyJ: 10, KeyM: 11, Comma: 12, KeyL: 13, Period: 14, Semicolon: 15, Slash: 16,
  KeyQ: 12, Digit2: 13, KeyW: 14, Digit3: 15, KeyE: 16, KeyR: 17, Digit5: 18, KeyT: 19, Digit6: 20, KeyY: 21, Digit7: 22, KeyU: 23, KeyI: 24, Digit9: 25, KeyO: 26, Digit0: 27, KeyP: 28 };
const TR_NN = ['C-', 'C#', 'D-', 'D#', 'E-', 'F-', 'F#', 'G-', 'G#', 'A-', 'A#', 'B-'];
const trNote = n => TR_NN[n % 12] + (Math.floor(n / 12) - 1);
const trHex = n => n.toString(16).toUpperCase().padStart(2, '0');
const trDrum = c => SHOWN[c] === DRUM_T;
function trPt(t) { return TR.src === 'play' ? 255 : ((SONG.e[TR.src] || { pat: [] }).pat[t] || 0); }
function trRows() { let m = 16; for (const t of SHOWN) if (TR.P[t]) m = Math.max(m, TR.P[t].steps); return m; }
async function trLoad() {
  if (!info) return;
  try { await songRead(); if (TR.src !== 'play' && !SONG.e[TR.src]) TR.src = 'play';
    for (const t of SHOWN) TR.P[t] = await patRead(t, trPt(t));
    TR.hist = []; trDraw();
  } catch (e) { fail(e); }
}
function drawTracker() {
  const P = $('tab_tracker'); P.innerHTML = '';
  if (!info) { card(P, L('tab_tracker'), L('trNeed')); return; }
  const c = card(P, L('tab_tracker'), '', L('trHelp'), 'wide');
  const row = el('div', 'tools'), num = (v, mn, mx, f) => { const i = el('input', 'num'); i.type = 'number'; i.min = mn; i.max = mx; i.value = v; i.onchange = () => { i.value = f(clamp(+i.value | 0, mn, mx)); }; return i; };
  const src = select([['play', L('trPlay')], ...SONG.e.map((e, i) => [i, L('trLine') + ' ' + (i + 1) + ' · ' + L('bar') + ' ' + (e.bar + 1)])], TR.src, v => { TR.src = v === 'play' ? 'play' : +v; trLoad(); });
  const oc = num(TR.oct, 0, 9, v => TR.oct = v), st = num(TR.step, 0, 16, v => TR.step = v), ln = num(TR.len, 1, 16, v => TR.len = v), vl = num(TR.vel, 1, 127, v => TR.vel = v);
  TR.octIn = oc;
  const fl = el('label', 'dim'), fc = el('input'); fc.type = 'checkbox'; fc.checked = TR.follow; fc.onchange = () => TR.follow = fc.checked; fl.append(fc, ' ' + L('trFollow'));
  row.append(playBtn(), el('span', 'dim', L('trSrc')), src, el('span', 'dim', L('trOct')), oc, el('span', 'dim', L('trStep')), st, el('span', 'dim', L('trLen')), ln, el('span', 'dim', L('trVel')), vl, fl, button('↻', trLoad, 'sm'), TR.vbtn = button(TR.view === 'score' ? L('trTracker') : L('trScore'), () => trView(TR.view === 'score' ? 'trk' : 'score'), 'sm'));
  c.appendChild(row);
  TR.box = el('div', 'trk'); TR.box.tabIndex = 0; c.appendChild(TR.box); TR.sbox = el('div', 'trk tsc'); c.appendChild(TR.sbox);
  TR.box.addEventListener('pointerdown', ev => { const d = ev.target.closest('[data-r]'); if (!d) return; TR.r = +d.dataset.r; TR.c = +d.dataset.c; TR.f = +d.dataset.f; TR.buf = -1; trSel(); TR.box.focus({ preventScroll: true }); });
  trDraw(); trView(TR.view || 'trk');
}
/* the notes of the step (row r) of track column c, the lowest first; a track shorter than the longest repeats (rep) */
const TR_NF = 5;                                        /* the fields of a track: note, velocity, three more notes (a chord) */
function trHere(c, r) { const P = TR.P[SHOWN[c]]; if (!P) return []; const rr = r % P.steps; return P.notes.filter(n => Math.floor(n.at / 96) === rr).sort((a, b) => a.at - b.at || a.note - b.note); }
function trTxt(c, n) { return trDrum(c) ? PADS[n.note & 15].replace(' ', '').slice(0, 4) : trNote(n.note); }
/* what the cell shows: [5 texts, class, repeated?, first row of a repetition?] */
function trCell(c, r) {
  const t = SHOWN[c], P = TR.P[t]; if (!P) return [['---', '--', '', '', ''], 'e', false, false];
  const rep = r >= P.steps, rr = r % P.steps, top = rep && rr === 0, here = trHere(c, r);
  if (!here.length) {
    let sus = false; if (!trDrum(c)) for (const n of P.notes) { const s0 = Math.floor(n.at / 96); if (s0 < rr && n.at + n.len > rr * 96 + 1) { sus = true; break; } }
    return [sus ? ['···', '', '', '', ''] : ['---', '--', '', '', ''], sus ? 's' : 'e', rep, top];
  }
  const m = here[0], flag = here.length > 4 ? '+' : here.some(n => n.at % 96) ? '~' : '';
  return [[trTxt(c, m) + flag, trHex(m.vel), here[1] ? trTxt(c, here[1]) : '', here[2] ? trTxt(c, here[2]) : '', here[3] ? trTxt(c, here[3]) : ''], 'n', rep, top];
}
function trDraw() {
  const box = TR.box; if (!box) return; const keep = box.scrollTop; box.innerHTML = ''; TR.cells = []; TR.ph = [];
  const rows = trRows(), hd = el('div', 'trr trh'); hd.appendChild(el('span', 'trn', ' '));
  SHOWN.forEach((t, c) => { const P = TR.P[t], s = el('span', 'trt'); s.style.color = TCOL[t]; const line = TR.src === 'play' ? null : SONG.e[TR.src], mu = line && (line.mute >> t & 1);
    s.textContent = trkName(t) + (P ? ' P' + (P.pt + 1) + ' · ' + P.steps : '') + (mu ? ' M' : ''); s.style.opacity = mu ? 0.5 : 1; hd.appendChild(s); });
  box.appendChild(hd);
  for (let r = 0; r < rows; r++) {
    const rw = el('div', 'trr' + (r % 16 === 0 ? ' bar' : r % 4 === 0 ? ' beat' : '')); rw.appendChild(el('span', 'trn', trHex(r)));
    TR.cells[r] = [];
    for (let c = 0; c < SHOWN.length; c++) {
      const [tx, k, rep, top] = trCell(c, r), cell = el('span', 'trt ' + k + (rep ? ' rep' : '') + (top ? ' top' : '')), fs = [];
      for (let f = 0; f < TR_NF; f++) { const x = el('span', 'f' + f, tx[f]); x.dataset.r = r; x.dataset.c = c; x.dataset.f = f; cell.appendChild(x); fs.push(x); }
      rw.appendChild(cell); TR.cells[r][c] = fs;
    }
    box.appendChild(rw);
  }
  box.scrollTop = keep; trSel(); if (TR.view === 'score') scoreDraw();
}
function trSel() {
  for (const e of TR.box.querySelectorAll('.cur')) e.classList.remove('cur');
  const r = clamp(TR.r, 0, trRows() - 1); TR.r = r; const e = TR.cells[r] && TR.cells[r][TR.c] && TR.cells[r][TR.c][TR.f]; if (!e) return;
  e.classList.add('cur'); const b = TR.box, y = e.parentElement.parentElement.offsetTop;
  if (y < b.scrollTop + 24) b.scrollTop = y - 24; else if (y + 24 > b.scrollTop + b.clientHeight) b.scrollTop = y + 24 - b.clientHeight + 18;
}
function trRefresh(c, r) { const [tx, k, rep, top] = trCell(c, r), fs = TR.cells[r][c]; fs.forEach((x, f) => x.textContent = tx[f]); fs[0].parentElement.className = 'trt ' + k + (rep ? ' rep' : '') + (top ? ' top' : ''); }
function trSend(t) { clearTimeout(TR.tm[t]); TR.tm[t] = setTimeout(async () => { try { const P = TR.P[t]; await patWrite(t, P.pt, P.steps, P.notes); } catch (e) { fail(e); } }, 200); }
function trSnap(t) { TR.hist.push([t, JSON.stringify(TR.P[t].notes)]); if (TR.hist.length > 60) TR.hist.shift(); }
function trEdit(fn) {                                   /* one change to the notes of the cursor's step (not in a repetition) */
  const c = TR.c, t = SHOWN[c], P = TR.P[t]; if (!P || TR.r >= P.steps) return false;
  trSnap(t); const ok = fn(P, trHere(c, TR.r)); if (ok === false) { TR.hist.pop(); return false; }
  P.notes.sort((a, b) => a.at - b.at || a.note - b.note); trRefresh(c, TR.r); trSend(t); return true;
}
const trIdx = () => TR.f >= 2 ? TR.f - 1 : 0;           /* which note of the step the field is: the lowest, or the 2nd, 3rd, 4th */
function trPut(note, ev) {                              /* a note (or a pad) typed into the field */
  const c = TR.c, t = SHOWN[c], dr = trDrum(c), k = trIdx();
  const ok = trEdit((P, here) => {
    const old = here[k];
    if (old) old.note = note;
    else { if (P.notes.length >= 128 || here.some(n => n.note === note)) return false; const m = here[0];
      P.notes.push({ at: TR.r * 96, len: m ? m.len : dr ? 72 : TR.len * 96, note, vel: m ? m.vel : TR.vel, cond: 0, rat: m ? m.rat : 1 }); }
  });
  if (ok) { noteOut(t, note, TR.vel, 1); setTimeout(() => noteOut(t, note, 0, 0), dr ? 120 : 150); TR.r = clamp(TR.r + TR.step, 0, trRows() - 1); TR.buf = -1; trSel(); }
}
function trMove(dr, dc) {
  TR.r = clamp(TR.r + dr, 0, trRows() - 1); TR.buf = -1;
  if (dc) { TR.f += dc; if (TR.f >= TR_NF) { TR.f = 0; TR.c = (TR.c + 1) % SHOWN.length; } else if (TR.f < 0) { TR.f = TR_NF - 1; TR.c = (TR.c + SHOWN.length - 1) % SHOWN.length; } }
  trSel();
}
function trKey(ev) {
  if (tab !== 'tracker' || !TR.box || TR.view === 'score' || /INPUT|SELECT|TEXTAREA/.test((ev.target && ev.target.tagName) || '')) return;
  if (ev.altKey) return; const k = ev.key, cd = ev.code;
  if ((ev.ctrlKey || ev.metaKey) && (k === 'z' || k === 'Z')) { ev.preventDefault(); const h = TR.hist.pop(); if (h) { TR.P[h[0]].notes = JSON.parse(h[1]); trDraw(); trSend(h[0]); } return; }
  if (ev.ctrlKey || ev.metaKey) return;
  const go = (dr, dc) => { ev.preventDefault(); trMove(dr, dc); };
  if (k === 'ArrowDown') return go(1, 0); if (k === 'ArrowUp') return go(-1, 0); if (k === 'PageDown') return go(16, 0); if (k === 'PageUp') return go(-16, 0);
  if (k === 'ArrowRight') return go(0, 1); if (k === 'ArrowLeft') return go(0, -1);
  if (k === 'Tab') { ev.preventDefault(); TR.c = (TR.c + (ev.shiftKey ? SHOWN.length - 1 : 1)) % SHOWN.length; TR.f = 0; TR.buf = -1; return trSel(); }
  if (k === 'Home') { ev.preventDefault(); TR.r = 0; return trSel(); } if (k === 'End') { ev.preventDefault(); TR.r = trRows() - 1; return trSel(); }
  if (cd === 'NumpadAdd' || cd === 'NumpadSubtract') { ev.preventDefault(); TR.oct = clamp(TR.oct + (cd === 'NumpadAdd' ? 1 : -1), 0, 9); if (TR.octIn) TR.octIn.value = TR.oct; return; }
  const adv = () => { TR.r = clamp(TR.r + TR.step, 0, trRows() - 1); TR.buf = -1; trSel(); };
  if (k === 'Delete' || k === 'Backspace') { ev.preventDefault(); if (trEdit((P, here) => { const n = here[trIdx()]; if (!n) return false; P.notes.splice(P.notes.indexOf(n), 1); })) adv(); return; }
  if (TR.f !== 1) {
    if (trDrum(TR.c)) { if (/^[0-9a-fA-F]$/.test(k)) { ev.preventDefault(); trPut(parseInt(k, 16), ev); } return; }
    if (cd in TR_SEMI && !ev.shiftKey) { ev.preventDefault(); const note = 12 * (TR.oct + 1) + TR_SEMI[cd]; if (note <= 127) trPut(note, ev); }
  } else if (/^[0-9a-fA-F]$/.test(k)) {                /* the velocity: two hex digits, for all the notes of the step */
    ev.preventDefault(); const d = parseInt(k, 16);
    if (TR.buf < 0) { TR.buf = d; trEdit((P, here) => { if (!here.length) return false; for (const n of here) n.vel = clamp(d || 1, 1, 127); }); }
    else { const v = clamp(TR.buf * 16 + d, 1, 127); TR.buf = -1; if (trEdit((P, here) => { if (!here.length) return false; for (const n of here) n.vel = v; })) adv(); }
  }
}
if (typeof window !== 'undefined') window.addEventListener('keydown', trKey);
/* playing, a track's pattern changes (the song moves on a bar): the page reads the new ones by itself (SEGUIR) */
let trBusy = 0, trLast = 0;
async function trSync() {
  if (trBusy || Date.now() - trLast < 1500) return; trBusy = 1; trLast = Date.now();   /* (never more than one read of the five tracks every 1.5 s: it asks the keyboard little) */
  try { for (const t of SHOWN) TR.P[t] = await patRead(t, 255); TR.hist = []; trDraw(); } catch (e) {} finally { trBusy = 0; }
}
liveHooks.push(st => {
  if (typeof tab === 'undefined' || tab !== 'tracker' || !TR.cells.length) return;
  if (TR.src === 'play' && TR.follow && st.playing && !trBusy && SHOWN.some(t => st.t[t] && TR.P[t] && st.t[t].cur !== TR.P[t].pt)) trSync();
  for (const e of TR.ph) e.classList.remove('ph'); TR.ph = [];
  const rows = trRows(); let g = -1;                    /* the row of the longest track: the others repeat under it */
  const lt = SHOWN.find(t => TR.P[t] && TR.P[t].steps === rows); if (lt !== undefined) { const k = st.t[lt]; if (k && k.step !== 255 && k.cur === TR.P[lt].pt && k.step < rows) g = k.step; }
  let first = null;
  SHOWN.forEach((t, c) => { const k = st.t[t], P = TR.P[t]; if (!k || !P || k.step === 255 || k.cur !== P.pt || k.step >= P.steps) return;
    let r = g >= 0 && g % P.steps === k.step ? g : k.step; const cell = TR.cells[r] && TR.cells[r][c]; if (!cell) return;
    const e = cell[0].parentElement; e.classList.add('ph'); TR.ph.push(e); if (first === null) first = e; });
  if (TR.follow && first) { const b = TR.box, y = first.parentElement.offsetTop; if (y < b.scrollTop + 24 || y + 40 > b.scrollTop + b.clientHeight) b.scrollTop = Math.max(0, y - 80); }
});
/* the sound page and the lists of names: if they came back empty (a read that failed or was cut short), read them again now */
async function namesEnsure() {
  if (!info || !P2() || (NAMES.presets.length && NAMES.kinds.length && NAMES.presets[0].name && NAMES.kinds[0].name)) return;   /* (empty, or listed without their names) */
  try { await retryBusy(() => readNames(), 20); if (NAMES.presets.length && NAMES.presets[0].name && tab === 'sound') { drawSound(); soundLoad(); } } catch (e) { fail(e); }
}

/* ---------------------------------------------------------------- the SCORE view (the Tracker page's other face): the
 * synth tracks' notes as a grand staff, a bar at a time (16 steps). Read only. A note shows as long as the gap to the next
 * onset (a pedalled arpeggio reads as sixteenths), the rest of the gap as rests; notes of one beat are beamed. */
words({ trScore: 'Score', trTracker: 'Tracker', trScoreNote: 'Synth tracks, middle C and up on the top staff. Drums are not shown. Colours are the tracks.' },
  { trScore: 'Partition', trTracker: 'Tracker', trScoreNote: 'Pistes synthé, do central et au-dessus sur la portée du haut. La batterie n\'est pas affichée. Les couleurs sont les pistes.' },
  { trScore: 'Partitura', trTracker: 'Tracker', trScoreNote: 'Pistas de sintetizador, do central y más agudo en el pentagrama de arriba. La batería no se muestra. Los colores son las pistas.' });
Object.assign(T.de, { trScore: 'Notenbild', trTracker: 'Tracker' }); Object.assign(T.it, { trScore: 'Spartito', trTracker: 'Tracker' }); Object.assign(T.pt, { trScore: 'Partitura', trTracker: 'Tracker' });
Object.assign(T.ru, { trScore: 'Ноты', trTracker: 'Трекер' }); Object.assign(T.zh, { trScore: '乐谱', trTracker: 'Tracker' }); Object.assign(T.ja, { trScore: '楽譜', trTracker: 'トラッカー' });
const SC = { cw: 24, hs: 4, lead: 46, tT: 46, bT: 130 };            /* a step's width, half a staff space, the clef's room, the staves' tops */
const SC_LET = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6], SC_ACC = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0], SC_CLS = [1, 2, 3, 4, 6, 8, 12, 16];
const scD = m => (Math.floor(m / 12) - 1) * 7 + SC_LET[m % 12];
function sv(tag, at, par) { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, at[k]); if (par) par.appendChild(e); return e; }
function scEvents(rows) {                                          /* [treble, bass]: each a list of {s, notes:[{note,t}], dur, rest?} over all steps */
  const all = [[], []];
  for (const t of SHOWN) { if (t === DRUM_T) continue; const P = TR.P[t]; if (!P || !P.steps) continue;
    for (let o = 0; o < rows; o += P.steps) for (const n of P.notes) { const s = Math.round(n.at / 96) + o; if (s >= rows || Math.round(n.at / 96) >= P.steps) continue;
      all[n.note >= 60 ? 0 : 1].push({ s, note: n.note, t, len: Math.max(1, n.len / 96) }); } }
  return all.map(list => {
    const by = new Map(); for (const x of list) { if (!by.has(x.s)) by.set(x.s, []); by.get(x.s).push(x); }
    const ons = [...by.keys()].sort((a, b) => a - b), ev = [];
    ons.forEach((s, i) => { const g = by.get(s), nx = i + 1 < ons.length ? ons[i + 1] : rows, bar = Math.floor(s / 16) * 16 + 16;
      let d = Math.min(Math.max(...g.map(x => x.len)), nx - s, bar - s); let c = SC_CLS[0]; for (const k of SC_CLS) if (k <= d + 0.01) c = k;
      ev.push({ s, notes: g.sort((a, b) => a.note - b.note), dur: c, gap: Math.min(nx, bar) - s }); });
    return ev;
  });
}
function scRests(ev, from, to) {                                   /* the staff's events of a bar with the rests between them: [{s, dur, rest}] */
  const out = []; let p = from;
  const fill = (a, b) => { while (a < b) { let k = 16; for (const z of [16, 8, 4, 2, 1]) if (a % z === 0 && a + z <= b) { k = z; break; } out.push({ s: a, dur: k, rest: true, notes: [] }); a += k; } };
  for (const e of ev) { if (e.s < from || e.s >= to) continue; fill(p, e.s); out.push(e); p = e.s + e.dur; if (e.gap > e.dur) { fill(p, e.s + e.gap); p = e.s + e.gap; } }
  fill(p, to); return out;
}
function scBar(par, evs, bar, rows, curStep) {
  const from = bar * 16, to = Math.min(rows, from + 16), W = SC.lead + (to - from) * SC.cw + 8, H = 208, hs = SC.hs;
  const svg = sv('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, class: 'scb' }, par);
  const INK = '#e8e3f5', LINE = '#8d86a8';
  sv('text', { x: SC.lead, y: 14, fill: '#7a7396', 'font-size': 11 }, svg).textContent = '' + (bar + 1);
  const staves = [SC.tT, SC.bT];
  staves.forEach((top, k) => {
    for (let i = 0; i < 5; i++) sv('line', { x1: 4, x2: W - 4, y1: top + i * 2 * hs, y2: top + i * 2 * hs, stroke: LINE, 'stroke-width': 1 }, svg);
    const cl = sv('text', { x: 8, y: top + (k ? 17 : 27), fill: INK, 'font-size': k ? 28 : 40, 'font-family': '"Segoe UI Symbol","Noto Music","Apple Symbols","DejaVu Sans",serif' }, svg); cl.textContent = k ? '\u{1D122}' : '\u{1D11E}';
  });
  sv('line', { x1: 4, x2: 4, y1: SC.tT, y2: SC.bT + 8 * hs, stroke: LINE }, svg); sv('line', { x1: W - 4, x2: W - 4, y1: SC.tT, y2: SC.bT + 8 * hs, stroke: LINE }, svg);
  [0, 1].forEach(k => {
    const top = staves[k], bot = top + 8 * hs, base = k ? 18 : 30;     /* the bottom line: E4 (treble), G2 (bass) */
    const yOf = m => bot - (scD(m) - base) * hs, list = scRests(evs[k], from, to);
    const X = s => SC.lead + (s - from) * SC.cw + SC.cw / 2;
    const items = [];                                               /* the notes drawn, to beam */
    for (const e of list) {
      const x = X(e.s);
      if (e.rest) { const mid = top + 4 * hs, c = e.dur;
        if (c >= 16) sv('rect', { x: x - 6, y: top + 2 * hs, width: 12, height: 4, fill: INK }, svg);
        else if (c >= 8) sv('rect', { x: x - 6, y: mid - 4, width: 12, height: 4, fill: INK }, svg);
        else if (c >= 4) sv('path', { d: `M${x - 3},${mid - 12} L${x + 3},${mid - 6} L${x - 3},${mid} L${x + 3},${mid + 7}`, stroke: INK, 'stroke-width': 2.2, fill: 'none', 'stroke-linejoin': 'round' }, svg);
        else { const n = c >= 2 ? 1 : 2; for (let i = 0; i < n; i++) { sv('circle', { cx: x - 2, cy: mid - 8 + i * 6, r: 2, fill: INK }, svg); sv('line', { x1: x + 3, y1: mid - 9 + i * 6, x2: x - 2, y2: mid + 8, stroke: INK, 'stroke-width': 1.6 }, svg); }
        }
        items.push({ rest: true }); continue; }
      const ys = e.notes.map(n => yOf(n.note)), pos = e.notes.map(n => (bot - yOf(n.note)) / hs), avg = pos.reduce((a, b) => a + b, 0) / pos.length;
      const up = avg < 4, shift = []; e.notes.forEach((n, i) => shift[i] = i && pos[i] - pos[i - 1] === 1 && !shift[i - 1] ? 1 : 0);
      e.notes.forEach((n, i) => { const y = ys[i], hx = x + (shift[i] ? (up ? 8 : -8) : 0), open = e.dur >= 8;
        for (let p = -2; p >= Math.min(pos[i], -2) && pos[i] <= -2; p -= 2) if (p >= pos[i]) sv('line', { x1: hx - 8, x2: hx + 8, y1: bot - p * hs, y2: bot - p * hs, stroke: LINE }, svg);
        for (let p = 10; pos[i] >= 10 && p <= pos[i]; p += 2) sv('line', { x1: hx - 8, x2: hx + 8, y1: bot - p * hs, y2: bot - p * hs, stroke: LINE }, svg);
        sv('ellipse', { cx: hx, cy: y, rx: e.dur >= 16 ? 5.6 : 4.8, ry: 3.6, transform: e.dur >= 16 ? '' : `rotate(-20 ${hx} ${y})`, fill: open ? '#09080e' : TCOL[n.t], stroke: TCOL[n.t], 'stroke-width': open ? 1.8 : 1 }, svg);
        if (SC_ACC[n.note % 12]) { const a = sv('text', { x: hx - 15 - (i % 2 ? 0 : 0), y: y + 4, fill: INK, 'font-size': 13 }, svg); a.textContent = '\u266F'; }
        if (e.dur === 3 || e.dur === 6 || e.dur === 12) sv('circle', { cx: hx + 9, cy: (pos[i] % 2 === 0) ? y - hs : y, r: 1.5, fill: INK }, svg); });
      const it = { x, up, top: Math.min(...ys), bot: Math.max(...ys), dur: e.dur, s: e.s };
      if (e.dur < 16) { const sx = x + (up ? 4.4 : -4.4); it.sx = sx; it.line = sv('line', { x1: sx, x2: sx, y1: up ? it.bot : it.top, y2: up ? it.top - 28 : it.bot + 28, stroke: INK, 'stroke-width': 1.2 }, svg); }
      items.push(it);
    }
    /* beams: the notes of a beat in a row (eighths, sixteenths, dotted eighths) */
    let g = [];
    const flush = () => { if (g.length === 1) { const a = g[0], nf = a.dur === 1 ? 2 : 1; for (let i = 0; i < nf; i++) { const y0 = a.up ? a.top - 28 + i * 5 : a.bot + 28 - i * 5, d = a.up ? 1 : -1;
          sv('path', { d: `M${a.sx},${y0} q ${6 * (a.up ? 1 : 1)},${5 * d} 5,${14 * d}`, stroke: INK, 'stroke-width': 1.6, fill: 'none' }, svg); } }
      else if (g.length > 1) { const up = g.filter(a => a.up).length * 2 >= g.length, d = up ? 1 : -1;
        const by = up ? Math.min(...g.map(a => a.top)) - 28 : Math.max(...g.map(a => a.bot)) + 28;
        for (const a of g) { a.up = up; a.sx = a.x + (up ? 4.4 : -4.4); a.line.setAttribute('x1', a.sx); a.line.setAttribute('x2', a.sx); a.line.setAttribute('y1', up ? a.bot : a.top); a.line.setAttribute('y2', by); }
        sv('line', { x1: g[0].sx, x2: g[g.length - 1].sx, y1: by, y2: by, stroke: INK, 'stroke-width': 3 }, svg);
        for (let i = 0; i < g.length;) { if (g[i].dur !== 1) { i++; continue; } let j = i; while (j + 1 < g.length && g[j + 1].dur === 1) j++;
          const y2 = by + d * 5.5; if (j > i) sv('line', { x1: g[i].sx, x2: g[j].sx, y1: y2, y2, stroke: INK, 'stroke-width': 3 }, svg);
          else { const a = g[i], toR = i + 1 < g.length ? 1 : -1; sv('line', { x1: a.sx, x2: a.sx + 7 * toR, y1: y2, y2, stroke: INK, 'stroke-width': 3 }, svg); } i = j + 1; } }
      g = []; };
    for (const it of items) { if (it.rest || it.dur >= 4 || it.dur === 1 && false) { flush(); continue; }
      if (g.length && Math.floor(g[g.length - 1].s / 4) !== Math.floor(it.s / 4)) flush(); g.push(it); }
    flush();
  });
  if (curStep >= from && curStep < to) { const x = SC.lead + (curStep - from) * SC.cw + SC.cw / 2; sv('line', { x1: x, x2: x, y1: SC.tT - 14, y2: SC.bT + 8 * hs + 14, stroke: '#ffd23c', 'stroke-width': 2, opacity: .7, class: 'scph' }, svg); }
  return svg;
}
function scoreDraw() {
  const box = TR.sbox; if (!box) return; const keep = box.scrollTop; box.innerHTML = '';
  const rows = trRows(), evs = scEvents(rows);
  const bars = Math.ceil(rows / 16); for (let b = 0; b < bars; b++) scBar(box, evs, b, rows, TR.sstep == null ? -1 : TR.sstep);
  box.appendChild(el('div', 'dim scnote', L('trScoreNote'))); box.scrollTop = keep;
}
function trView(v) {
  TR.view = v; if (!TR.box || !TR.sbox) return;
  TR.box.style.display = v === 'score' ? 'none' : ''; TR.sbox.style.display = v === 'score' ? '' : 'none';
  if (TR.vbtn) TR.vbtn.textContent = v === 'score' ? L('trTracker') : L('trScore');
  if (v === 'score') scoreDraw();
}
liveHooks.push(st => {                                              /* the playhead in the score: the step of the longest track */
  if (typeof tab === 'undefined' || tab !== 'tracker' || TR.view !== 'score' || !TR.sbox) return;
  const rows = trRows(), lt = SHOWN.find(t => TR.P[t] && TR.P[t].steps === rows); let g = -1;
  if (st.playing && lt !== undefined) { const k = st.t[lt]; if (k && k.step !== 255 && k.cur === TR.P[lt].pt && k.step < rows) g = k.step; }
  if (g === TR.sstep) return; TR.sstep = g;
  for (const l of TR.sbox.querySelectorAll('.scph')) l.remove();
  if (g >= 0) { const svgs = TR.sbox.querySelectorAll('svg.scb'), b = Math.floor(g / 16), s = svgs[b]; if (s) { const x = SC.lead + (g - b * 16) * SC.cw + SC.cw / 2; sv('line', { x1: x, x2: x, y1: SC.tT - 14, y2: SC.bT + 8 * SC.hs + 14, stroke: '#ffd23c', 'stroke-width': 2, opacity: .7, class: 'scph' }, s);
    if (TR.follow) { const y = s.offsetTop; if (y < TR.sbox.scrollTop || y + s.clientHeight > TR.sbox.scrollTop + TR.sbox.clientHeight) TR.sbox.scrollTop = Math.max(0, y - 10); } } }
});
